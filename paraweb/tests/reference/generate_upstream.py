"""Generate desktop PolyFEM traces using exactly the web adapter's CLI input files."""
import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from generate import HERE, ROOT, REVISION, fixture, native_frames


def write_translated_inputs(folder, scene):
    script = """import {polyfemFiles} from './playground/polyfem-input.js';
const scene = JSON.parse(await new Response(process.stdin).text());
console.log(JSON.stringify(polyfemFiles(scene)));"""
    run = subprocess.run(["node", "--input-type=module", "-e", script],
                         cwd=ROOT / "paraweb", input=json.dumps(scene), text=True,
                         stdout=subprocess.PIPE, check=True)
    for name, content in json.loads(run.stdout).items():
        (folder / name).write_text(content)
    return folder / "input.json"


def disconnected_patch():
    scene = fixture(False)
    scene["params"].update(steps=5, gravity=9.81, density=3.7)
    scene.update({
        "rest": [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5], [2, 0], [3, 0], [2.5, 1]],
        "initial": [[0.03, 0.01], [1.04, -0.01], [1.01, 1.02], [-0.03, 0.99],
                    [0.53, 0.55], [2.11, -0.02], [3.11, -0.02], [2.61, 0.98]],
        "velocities": [[0.2, 0.3], [-0.1, -0.3], [0.08, 0.9], [-0.7, -0.46],
                       [0, 0], [0.7, -0.4], [0.7, -0.4], [0.7, -0.4]],
        "triangles": [[2, 3, 4], [1, 2, 4], [5, 6, 7], [0, 1, 4], [3, 0, 4]],
        "pinned": [4],
    })
    return scene


def check_detached_motion(scene, frames):
    # The detached triangle translates rigidly with the backward-Euler gravity trajectory.
    dt = scene["params"]["dt"]
    gravity = np.array([0, -scene["params"]["gravity"]])
    for frame in frames:
        step = frame["step"]
        predicted = (np.array(scene["initial"][5:]) + step * dt * np.array(scene["velocities"][5:])
                     + step * (step + 1) / 2 * dt**2 * gravity)
        np.testing.assert_allclose(frame["positions"][5:], predicted, rtol=0, atol=1e-10)
        np.testing.assert_allclose(frame["positions"][4], scene["initial"][4], rtol=0, atol=1e-12)


def record_alphas(folder, frames):
    choices = [[]]
    pending = []
    for line in (folder / "native.log").read_text().splitlines():
        if "Line search finished" in line:
            pending.append(float(re.search(r"final_step_size=([^)]+)", line).group(1)))
        elif "[SparseNewton][Armijo] Finished:" in line:
            expected = int(re.search(r"\(iters=(\d+)", line).group(1))
            if len(pending) != expected:
                raise RuntimeError(f"Native trace has {len(pending)} accepted alphas for {expected} iterations")
            choices.append(pending)
            pending = []
    for frame, alphas in zip(frames, choices, strict=True):
        frame["acceptedAlphas"] = alphas


def spectral_stretch():
    scene = fixture(False)
    scene.update(rest=[[0, 0], [1, 0], [0, 1]], initial=[[0, 0], [1.25, 0], [0, 0.8]],
                 pinned=[0], velocities=[[0, 0]] * 3)
    scene["params"].update(steps=5, gravity=0, collision=False, logPenalty="trace-of-square")
    return scene


def squared_strain_shear():
    scene = spectral_stretch()
    scene.update(initial=[[0, 0], [1, 0], [0.25, 0.875]], pinned=[0, 1])
    scene["params"].update(young=2.6, logPenalty="squared-strain-log")
    return scene


def balanced_scenes():
    shear = squared_strain_shear()
    shear["params"]["logPenalty"] = "balanced-squared-strain"
    rotation = squared_strain_shear()
    rotation["params"].update(logPenalty="balanced-squared-strain", steps=2)
    rotation.update(initial=[[2, 1], [2, 2], [1, 1]], pinned=[])
    return [("balanced-strain-shear", shear), ("balanced-rigid-rotation", rotation)]


def negative_log_rest():
    scene = squared_strain_shear()
    scene["initial"] = scene["rest"]
    scene["params"].update(logPenalty="squared-strain-neg-log", steps=2)
    return scene


def loaded_scenes():
    script = """import {loadedTriangle} from './tests/playground-backend-fixtures.mjs';
console.log(JSON.stringify([loadedTriangle(true), loadedTriangle(false)]));"""
    loaded = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", script], cwd=ROOT / "paraweb", text=True))
    return list(zip(["static-loaded-shear", "dynamic-loaded-translation"], loaded, strict=True))


def static_frames(binary, folder, scene):
    folder.mkdir(parents=True, exist_ok=True)
    inputs = write_translated_inputs(folder, scene)
    out = folder / "output"
    with (folder / "native.log").open("w") as stream:
        subprocess.run([binary, "-j", inputs, "--max_threads", "1", "-o", out],
                       stdout=stream, stderr=subprocess.STDOUT, check=True)
    # PolyFEM writes static displacements in input-node order. Frame zero
    # stores the supplied starting iterate. Frame one is the equilibrium.
    displacements = np.loadtxt(out / "solution.txt")
    positions = np.asarray(scene["rest"]) + displacements
    return [{"step": 0, "positions": scene["initial"]},
            {"step": 1, "positions": positions.tolist()}]


def generate(binary, workspace, target, material):
    impact = fixture(True)
    impact["params"]["dt"] = 0.055
    impact["velocities"] = [[0, -4]] * 3
    scenes = [("clamped-triangle", fixture(False)), ("ground-impact", fixture(True)),
              ("ccd-ground-impact", impact), ("interior-pin-and-detached-island", disconnected_patch())]
    if material == "spectral":
        scenes = [("spectral-area-preserving-stretch", spectral_stretch())]
    elif material == "squared-strain":
        scenes = [("squared-strain-shear", squared_strain_shear())]
    elif material == "balanced":
        scenes = balanced_scenes()
    elif material == "negative-log":
        scenes = [("negative-log-prestress", negative_log_rest())]
    elif material == "loads":
        scenes = loaded_scenes()
    cases = []
    for name, scene in scenes:
        scene["backend"] = "polyfem"
        folder = workspace / name
        if scene["params"].get("statics"):
            frames = static_frames(binary, folder, scene)
        else:
            frames = native_frames(binary, folder, scene, write_translated_inputs)
        record_alphas(folder, frames)
        if name == "interior-pin-and-detached-island":
            check_detached_motion(scene, frames)
        if name == "negative-log-prestress":
            assert frames[1]["positions"][2][1] > scene["initial"][2][1]
        if name == "balanced-rigid-rotation":
            for frame in frames[1:]:
                np.testing.assert_allclose(frame["positions"], scene["initial"], atol=1e-12, rtol=0)
                assert frame["acceptedAlphas"] == []
        if name == "balanced-strain-shear":
            free_x, free_y = frames[1]["positions"][2]
            assert 0 < free_x < scene["initial"][2][0]
            assert scene["initial"][2][1] < free_y < 1
        if name == "ccd-ground-impact":
            assert any(a < 1 for f in frames for a in f["acceptedAlphas"])
        cases.append({"id": name, "scene": scene, "frames": frames})
        print(f"{name}: {len(frames)-1} steps, {sum(len(f['acceptedAlphas']) for f in frames)} native directions")
    target.write_text(json.dumps({"revision": REVISION, "cases": cases}, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--binary", type=Path, default=ROOT / ".tools/polyfem-build/PolyFEM_bin")
    parser.add_argument("--keep-inputs", type=Path)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--spectral", action="store_const", dest="material", const="spectral")
    group.add_argument("--squared-strain", action="store_const", dest="material", const="squared-strain")
    group.add_argument("--balanced", action="store_const", dest="material", const="balanced")
    group.add_argument("--negative-log", action="store_const", dest="material", const="negative-log")
    group.add_argument("--loads", action="store_const", dest="material", const="loads")
    parser.set_defaults(material="upstream")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temporary:
        target = args.output or HERE / f"polyfem-{args.material}.json"
        generate(args.binary.resolve(), (args.keep_inputs or Path(temporary)).resolve(), target, args.material)
