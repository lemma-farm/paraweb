import { prepareScene, trialRecord } from './solver.js';

const stepReasons = [
  'Residual tolerance reached',
  'Nonfinite incremental potential',
  'Newton iteration limit reached',
  'Could not factor the Newton system',
  'Could not obtain a descent direction',
  'Line search exhausted',
];
const trialReasons = [
  'Armijo accepted',
  'Triangle inversion',
  'Ground contact',
  'Continuous contact bound',
  'Insufficient decrease',
];

let modulePromise;
async function loadSolver() {
  const response = await fetch(new URL('./native/solver.wasm', import.meta.url));
  if (!response.ok) throw new Error(`Could not load WebAssembly solver (HTTP ${response.status}).`);
  return WebAssembly.compile(await response.arrayBuffer());
}

// Pass bytes explicitly for offline numerical tests. Browser workers cache the compiled
// module and instantiate fresh memory for each run, including runs after cancellation.
export async function simulateWasm(scene, onProgress, wasmBytes) {
  if (scene.rest.length > 24 || scene.triangles.length > 40) {
    throw new Error('The playground supports up to 24 vertices and 40 triangles.');
  }
  const { model, x, v } = prepareScene(scene);
  const { params: p, n } = model;
  const steps = [];
  let iterations = [];
  let failure = null;
  let native;
  function points(pointer) {
    const data = new Float64Array(native.memory.buffer, pointer, 2 * n);
    return Array.from({ length: n }, (_, i) => [data[2 * i], data[2 * i + 1]]);
  }
  const imports = {
    env: {
      log: Math.log,
      hypot: Math.hypot,
      pow: Math.pow,
      iteration(position, direction, energy, residual, shift, slope) {
        iterations.push({
          start: points(position),
          direction: points(direction),
          trials: [],
          energy,
          residual,
          shift,
          slope,
        });
      },
      trial(alpha, status, energy, probe, selected) {
        const obstruction = status > 0 && status < 4 ? trialReasons[status] : null;
        const trial = trialRecord(alpha, energy, obstruction, status === 0, probe);
        trial.accepted = Boolean(selected);
        iterations.at(-1).trials.push(trial);
      },
      step(position, velocity, status, residual, index) {
        const step = {
          positions: points(position),
          iterations,
          converged: status === 0,
          reason: stepReasons[status],
          residual: Number.isFinite(residual) ? residual : null,
        };
        if (step.converged) {
          step.velocities = points(velocity);
          steps.push(step);
          onProgress?.(index);
        } else {
          failure = { ...step, step: index };
        }
        iterations = [];
      },
    },
  };
  let module;
  if (wasmBytes) {
    module = await WebAssembly.compile(wasmBytes);
  } else {
    modulePromise ??= loadSolver().catch((error) => {
      modulePromise = undefined;
      throw error;
    });
    module = await modulePromise;
  }
  const instance = await WebAssembly.instantiate(module, imports);
  native = instance.exports;
  if (
    !native.configure(
      n,
      model.free.length,
      model.elements.length,
      model.candidates.length,
      p.dt,
      p.young,
      p.poisson,
      p.gravity,
      p.groundY,
      p.dHat,
      p.kappa,
      p.tolerance,
      p.armijo,
      p.shrink,
      p.collision !== false,
      p.maxNewton,
      p.maxTrials,
      { 'balanced-squared-strain': 3, 'squared-strain-neg-log': 4 }[p.logPenalty] ?? 0,
      p.statics === true,
      p.refineLineSearch === true,
    )
  ) {
    throw new Error('Scene exceeds the WebAssembly solver capacity.');
  }
  const buffer = native.memory.buffer;
  new Float64Array(buffer, native.positions(), x.length).set(x);
  new Float64Array(buffer, native.velocities(), v.length).set(v);
  new Float64Array(buffer, native.masses(), n).set(model.mass);
  new Float64Array(buffer, native.forces(), x.length).set(model.loads);
  new Float64Array(buffer, native.rest_positions(), x.length).set(model.rest);
  new Int32Array(buffer, native.free_indices(), model.free.length).set(model.free);
  new Int32Array(buffer, native.contact_indices(), 3 * model.candidates.length).set(model.candidates.flat());
  model.elements.forEach(({ ids, area, det, gx, gy }, i) =>
    native.set_element(i, ...ids, area, det, ...gx, ...gy),
  );
  native.solve(p.steps);
  return { steps, failure };
}
