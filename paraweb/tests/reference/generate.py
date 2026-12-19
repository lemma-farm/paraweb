"""Regenerate the two small native PolyFEM reference trajectories from VTU fields."""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import meshio
import numpy as np


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
REVISION = "76205bfd1247570abbb9e552347b8b44cc62b0b2"


def fixture(impact):
    y = 0.15 if impact else 0
    rest = [[0, y], [1, y], [0.5, 1 + y]]
    scene = {
        "backend": "wasm", "rest": rest, "initial": rest,
        "velocities": [[0, -2]] * 3 if impact else [[0, 0], [0, 0], [0.7, -2.5]],
        "triangles": [[0, 1, 2]], "pinned": [] if impact else [0, 1],
        "params": {
            "dt": 0.025, "steps": 8, "young": 90, "poisson": 0.3,
            "density": 1, "gravity": 0, "groundY": 0, "dHat": 0.08,
            "kappa": 200, "collision": impact, "selfCollision": impact, "maxNewton": 50,
            "tolerance": 1e-9, "armijo": 0.0001, "shrink": 0.5, "maxTrials": 40,
        },
    }
    return scene


def write_native_inputs(folder, scene):
    p = scene["params"]
    impact = p["collision"]
    mesh = folder / "sheet.obj"
    mesh.write_text("".join(f"v {x} {y} 0\n" for x, y in scene["rest"]) + "f 1 2 3\n")
    solid = {"mesh": mesh.name, "volume_selection": 1}
    geometry = [solid]
    boundary = {}
    if impact:
        # A long horizontal obstacle edge spans all projections of the moving triangle.
        (folder / "ground.obj").write_text("v -3 0 0\nv 3 0 0\nv 0 -5 0\nf 1 3 2\n")
        geometry.append({"mesh": "ground.obj", "is_obstacle": True})
    else:
        solid["surface_selection"] = [{"id": 8, "box": [[-0.01, -0.01], [1.01, 0.01]]}]
        boundary["dirichlet_boundary"] = [{"id": 8, "value": [0, 0]}]
    mu = p["young"] / (2 * (1 + p["poisson"]))
    lame = 2 * mu * p["poisson"] / (1 - 2 * p["poisson"])
    config = {
        "geometry": geometry, "space": {"discr_order": 1},
        "materials": {"type": "NeoHookean", "lambda": lame, "mu": mu, "rho": p["density"]},
        "time": {"dt": p["dt"], "time_steps": p["steps"], "integrator": "ImplicitEuler"},
        "boundary_conditions": boundary,
        "initial_conditions": {"velocity": [
            {"id": 1, "value": [0, -2] if impact else ["0.7*y", "-2.5*y"]},
        ]},
        "contact": {"enabled": impact, "dhat": p["dHat"], "friction_coefficient": 0,
                    "use_convergent_formulation": False},
        "solver": {"linear": {"solver": "Eigen::SparseLU"}, "advanced": {"lump_mass_matrix": True},
                   "nonlinear": {"grad_norm_tol": 1e-11},
                   "contact": {"barrier_stiffness": p["kappa"] / p["dHat"]**2}},
        "output": {"directory": "output", "json": "stats.json"},
    }
    path = folder / "input.json"
    path.write_text(json.dumps(config, indent=2))
    return path


def native_frames(binary, folder, scene, write_inputs=write_native_inputs):
    folder.mkdir(parents=True, exist_ok=True)
    inputs = write_inputs(folder, scene)
    out = folder / "output"
    with (folder / "native.log").open("w") as stream:
        subprocess.run([binary, "-j", inputs, "--max_threads", "1", "-o", out],
                       stdout=stream, stderr=subprocess.STDOUT, check=True)
    frames = []
    rest = np.array(scene["rest"])
    for step in range(scene["params"]["steps"] + 1):
        field = meshio.read(out / f"step_{step}.vtu")
        coords = field.points[:, :2]
        indices = [np.linalg.norm(coords - point, axis=1).argmin() for point in rest]
        np.testing.assert_allclose(coords[indices], rest, atol=1e-7, rtol=0)
        positions = rest + field.point_data["solution"][indices, :2]
        frames.append({"step": step, "time": step * scene["params"]["dt"],
                       "positions": positions.tolist()})
    return frames


def browser_positions(scene):
    script = """import {simulate} from './playground/solver.js';
const scene=JSON.parse(await new Response(process.stdin).text());
const result=simulate(scene);
if(result.failure)throw new Error(JSON.stringify(result.failure));
console.log(JSON.stringify([scene.initial,...result.steps.map(s=>s.positions)]));"""
    # Reads scene JSON from stdin; only the comparison uses browser-solver coordinates.
    run = subprocess.run(["node", "--input-type=module", "-e", script],
                         cwd=ROOT / "paraweb", input=json.dumps(scene), capture_output=True,
                         check=True, text=True)
    return json.loads(run.stdout)


def generate(binary, workspace, target):
    cases = []
    for case_id, impact in [("clamped-triangle", False), ("ground-impact", True)]:
        scene = fixture(impact)
        frames = native_frames(binary, workspace / case_id, scene)
        computed = browser_positions(scene)
        for frame, points in zip(frames, computed, strict=True):
            frame["maxAbsError"] = float(np.max(np.abs(np.array(frame["positions"]) - points)))
        error = max(f["maxAbsError"] for f in frames)
        print(f"{case_id}: maximum coordinate error {error:.6g}")
        cases.append({"id": case_id, "scene": scene, "frames": frames,
                      "maxAbsError": error, "tolerance": 1e-6})
    target.write_text(json.dumps({"revision": REVISION, "cases": cases}, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--binary", type=Path, default=ROOT / ".tools/polyfem-build/PolyFEM_bin")
    parser.add_argument("--keep-inputs", type=Path, help="Keep exact CLI inputs, native log and VTU outputs")
    parser.add_argument("--output", type=Path, default=HERE / "polyfem-trajectories.json")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temporary:
        generate(args.binary.resolve(), (args.keep_inputs or Path(temporary)).resolve(), args.output)
