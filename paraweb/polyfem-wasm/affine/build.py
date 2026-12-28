"""Relink the pinned browser build in an isolated directory. Never patch the default engine."""
import concurrent.futures
import os
from pathlib import Path
import shlex
import subprocess

here = Path(__file__).resolve().parent
tools = Path(os.environ.get("POLYFEM_TOOLS", here.parents[2] / ".tools")).resolve()
build = tools / "polyfem-web/build"
out = tools / "affine"
out.mkdir(exist_ok=True)
ninja = tools / "build-env/bin/ninja"
commands = subprocess.check_output([ninja if ninja.exists() else "ninja", "-C", build, "-t",
                                    "commands", "polyfem.mjs"], text=True).splitlines()

def edit(source, anchor, replacement):
    if source.count(anchor) != 1:
        raise ValueError(f'Unexpected upstream revision at {anchor}')
    return source.replace(anchor, replacement)

def compile_unit(name):
    line, = [line for line in commands if "/nonlinear/" in line and line.endswith("/" + name + ".cpp") and "/linear/Solver.cpp" not in line]
    args = shlex.split(line)
    original = Path(args[-1])
    target = out / original.name
    obj = out / (target.name + ".o")
    src = original.read_text()
    if name == 'Newton':
        src = edit(src, 'namespace polysolve::nonlinear\n{', '#include "affine.hpp"\nnamespace polysolve::nonlinear\n{')
        src = edit(src, 'polysolve::StiffnessMatrix hessian;', 'polysolve::StiffnessMatrix hessian;\n        ++affine::stats.hessians;')
        src = edit(src, 'linear_solver->factorize(hessian);', '++affine::stats.factors;\n                linear_solver->factorize(hessian);')
        anchor = 'compute_hessian(objFunc, x, hessian);'
        pos = src.index(anchor)
        src = src[:pos] + src[pos:].replace(anchor, anchor + """
            affine::pullback(objFunc,x,grad,hessian,name()=="SparseNewton");""", 1)
        anchor = 'const double residual = objFunc.grad_norm(hessian * direction + grad, norm_type);'
        pos = src.index(anchor)
        src = src[:pos] + src[pos:].replace(anchor, anchor + '''
        // The residual above measures the assembled Newton system. The constrained
        // direction is checked for descent and searched by the upstream solver.
        if (std::isfinite(residual) && residual <= residual_tolerance)
            affine::modify(objFunc, x, grad, hessian, *linear_solver, direction);
        ''', 1)
    elif name in ['LineSearch','Backtracking']:
        src = '#include "hooks.hpp"\n' + src
        if name == 'LineSearch':
            anchor = '            step_size = default_init_step_size;'
            src = edit(src, anchor, anchor + """
            if (affine::curved()) {
                const double a = compute_descent_step_size(x, delta_x, objFunc, false,
                    initial_energy, initial_grad, step_size);
                if (cur_iter < current_max_step_size_iter() && a > current_min_step_size()) return a;
                objFunc.solution_changed(x);
                return NaN;
            }""")
        else:
            anchor = '            m_trial_x = x + step_size * delta_x;'
            src = edit(src, anchor, """
            if (affine::curved()) {
                double energy = NAN;
                const char *why = affine::candidate(objFunc,x,delta_x,step_size,m_trial_x,energy);
                if (!why && criteria(delta_x, objFunc, use_grad_norm, old_energy, old_grad,
                                     m_trial_x, energy, step_size)) {
                    affine::accept(m_trial_x);
                    playground_trial(step_size,true,"accepted",energy);
                    break;
                }
                rejected(step_size,why ? why : "insufficient decrease",energy);
                objFunc.solution_changed(x);
                continue;
            }
""" + anchor)
    else:
        src = edit(src, 'x1 = x + rate * delta_x;', """
                if (affine::curved()) {
                    x1 = affine::endpoint();
                    delta_x = (x1-x)/rate;
                } else x1 = x + rate * delta_x;""")
        src = edit(src, 'namespace polysolve::nonlinear\n{', '#include "hooks.hpp"\nnamespace polysolve::nonlinear\n{')
        src = edit(src, 'void Solver::minimize(Problem &objFunc, TVector &x)\n    {',
                   'void Solver::minimize(Problem &objFunc, TVector &x)\n    {\n        affine::SolveClock benchmark;')
        src = edit(src, 'update_direction_successful = compute_update_direction(objFunc, x, grad, delta_x);',
                   '''affine::start_direction();
                update_direction_successful = compute_update_direction(objFunc, x, grad, delta_x);
                if (update_direction_successful)
                    affine::fallback(objFunc, x, delta_x);''')
    target.write_text(src)
    args = args[:args.index('-MD')] + ['-I', str(original.parent), '-I', str(here),
                                       '-c', str(target), '-o', str(obj)]
    subprocess.run(args, cwd=build, check=True)
    return str(obj)

with concurrent.futures.ThreadPoolExecutor(4) as pool:
    objects = list(pool.map(compile_unit, ['Newton', 'Solver', 'LineSearch', 'Backtracking']))
line, = [line for line in commands if ' -o polyfem.mjs ' in line]
args = shlex.split(line)
args = args[next(i for i, a in enumerate(args) if Path(a).name == 'em++'):]
if '&&' in args:
    args = args[:args.index('&&')]
args[args.index('-o') + 1] = str(out / 'polyfem.mjs')
# The original archive members remain unreferenced once our
# explicit object files have provided those same definitions.
k = args.index('libpolyfem.a')
args[k:k] = objects
subprocess.run(args, cwd=build, check=True)
print(out / 'polyfem.wasm')
