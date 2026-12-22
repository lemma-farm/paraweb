import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { defaultScene } from '../playground/state.js';
import { newtonPaths, trialPositions } from '../playground/newton-path.js';
import { simulate } from '../playground/solver.js';
import { simulateWasm } from '../playground/wasm.js';
import { simulatePolyfem } from '../playground/polyfem.js';
import createPolyFEMJS from '../public/polyfem-engine/polyfem-js.mjs';
import createPolyFEM from '../public/polyfem-engine/polyfem.mjs';

const compact = await readFile(new URL('../playground/native/solver.wasm', import.meta.url));
const wasmBinary = await readFile(new URL('../public/polyfem-engine/polyfem.wasm', import.meta.url));
const pairs = [
  ['compact', simulate, scene => simulateWasm(scene, undefined, compact)],
  ['PolyFEM', scene => simulatePolyfem(scene, undefined, createPolyFEMJS),
    scene => simulatePolyfem(scene, undefined, options => createPolyFEM({ ...options, wasmBinary }))],
];

function tipStretch(force, armijo) {
  const scene = defaultScene();
  scene.rest = [[0, 0], [1, 0], [0, 1]];
  scene.initial = structuredClone(scene.rest);
  scene.triangles = [[0, 1, 2]];
  scene.pinned = [0, 1];
  scene.velocities = scene.rest.map(() => [0, 0]);
  scene.forces = [[0, 0], [0, 0], [0, force]];
  Object.assign(scene.params, { statics: true, logPenalty: 'balanced-squared-strain',
    young: 2.6, poisson: 0.3, collision: false, selfCollision: false, gravity: 0,
    armijo, shrink: 0.25, steps: 1 });
  return scene;
}

function fallingTriangle() {
  const scene = defaultScene();
  scene.rest = [[0, 0.14], [0.5, 0.14], [0.2, 0.6]];
  scene.initial = structuredClone(scene.rest);
  scene.triangles = [[0, 1, 2]];
  scene.pinned = [];
  scene.velocities = scene.rest.map(() => [0, -6]);
  Object.assign(scene.params, { steps: 1, dt: 0.025, selfCollision: false, collision: true,
    gravity: 0, kappa: 0.1, shrink: 0.5 });
  return scene;
}

async function refinedPair(scene, js, wasm) {
  scene.params.refineLineSearch = true;
  const result = await wasm(scene);
  assert.deepEqual(await js(scene), result);
  assert.equal(result.failure, null);
  const frame = result.steps[0];
  for (const [i, it] of frame.iterations.entries()) {
    const seen = new Set();
    for (const trial of it.trials) {
      if (trial.reason.startsWith('refinement'))
        assert.ok(!seen.has(trial.alpha), 'refinement sampled a cached alpha twice');
      seen.add(trial.alpha);
    }
    const winners = it.trials.filter(t => t.accepted);
    assert.equal(winners.length, 1, 'one accepted trial per Newton update');
    const predicted = trialPositions(it, winners[0].alpha);
    const actual = frame.iterations[i + 1]?.start ?? frame.positions;
    predicted.forEach((v, j) => v.forEach((x, d) =>
      assert.ok(Math.abs(x - actual[j][d]) < 1e-8, 'next pose must use the winning alpha')));
    const [path] = newtonPaths(frame, i, i, true, null, null);
    assert.deepEqual(path.end, actual);
    assert.deepEqual(path.marks.filter(m => m.accepted).map(m => m.points), [predicted]);
  }
  return frame;
}

for (const [name, js, wasm] of pairs) {
  test(name + ' disabling refinement preserves the original Armijo trace', async () => {
    const scene = tipStretch(3.5, 0.2);
    delete scene.params.refineLineSearch;
    const baseline = await wasm(scene);
    assert.deepEqual(await js(scene), baseline);
    assert.deepEqual(baseline.steps[0].iterations[0].trials.map(t => [t.alpha, t.accepted]),
      [[1, false], [0.25, true]]);
    scene.params.refineLineSearch = false;
    assert.deepEqual(await wasm(scene), baseline);
    assert.deepEqual(await js(scene), baseline);
  });

  // Moving the Armijo threshold changes the bracket without changing the
  // objective or direction. Reducing the force instead makes the full step best.
  for (const [label, force, armijo, alphas, winner, shrink = 0.25] of [
    ['backtracked upper midpoint wins', 3.5, 0.2, [1, 0.25, 0.125, 0.625], 0.625],
    ['outward probe improves and the next flank stops it', 14, 1e-4, [1, 0.25, 0.125, 0.625, 0.375, 0.5], 0.375],
    ['outward probe improves toward smaller alpha', 3.4, 0.2, [1, 0.75, 0.375, 0.875, 0.625, 0.5], 0.625, 0.75],
    ['full step loses to lower midpoint', 3.5, 1e-4, [1, 0.5], 0.5],
    ['full step remains best', 0.1, 1e-4, [1, 0.5], 1],
  ]) {
    test(name + ' refinement: ' + label, async () => {
      const scene = tipStretch(force, armijo);
      scene.params.shrink = shrink;
      const frame = await refinedPair(scene, js, wasm);
      const { trials, start, direction, energy, slope } = frame.iterations[0];
      assert.deepEqual(trials.map(t => t.alpha), alphas);
      const candidates = alphas.length > 2 ? trials.slice(1) : trials;
      const labels = ['Armijo candidate', 'refinement lower', 'refinement upper',
        'refinement outward', 'refinement outward'];
      assert.deepEqual(candidates.map(t => t.reason), labels.slice(0, candidates.length));
      if (candidates.length === 5) {
        const [base, left, right, improvement, stop] = candidates;
        const neighbor = left.energy < right.energy ? left : right;
        assert.ok(base.energy < neighbor.energy);
        assert.ok(improvement.energy < base.energy && stop.energy > improvement.energy);
        const spacing = base.alpha - neighbor.alpha;
        assert.equal(improvement.alpha - base.alpha, spacing);
        assert.equal(stop.alpha - improvement.alpha, spacing);
      }
      const accepted = trials.find(t => t.accepted);
      assert.equal(accepted.alpha, winner);
      assert.ok(accepted.energy <= energy + armijo * winner * slope);
      // The moving tip stays on the y-axis. For this unit reference triangle
      // μ=1 and F=diag(1,y), giving this independent scalar objective.
      for (const trial of trials) {
        const y = start[2][1] + trial.alpha * direction[2][1];
        const strain = y * y - 1;
        const e = (strain ** 2 + strain / 2 - Math.log(y)) / 2 - force * (y - 1);
        assert.ok(Math.abs(trial.energy - e) < 1e-10);
        assert.ok(accepted.energy <= trial.energy);
      }
    });
  }

  test(name + ' exhausted backtracking skips refinement on that Newton direction', async () => {
    const scene = tipStretch(14, 1e-4);
    Object.assign(scene.params, { maxTrials: 1, refineLineSearch: true });
    const result = await wasm(scene);
    assert.deepEqual(await js(scene), result);
    // PolyFEM can retry with regularized directions. The original, failed
    // search still must have exactly its one ordinary evaluation.
    const first = (result.failure ?? result.steps[0]).iterations[0];
    assert.deepEqual(first.trials.map(t => [t.alpha, t.accepted]), [[1, false]]);
    assert.match(first.trials[0].reason, /insufficient decrease/i);
  });

  test(name + ' refinement stays below the first collision-safe step', async () => {
    const scene = fallingTriangle();
    const frame = await refinedPair(scene, js, wasm);
    const first = frame.iterations[0].trials;
    assert.equal(first.length, 3);
    const [blocked, baseline, lower] = first;
    assert.equal(blocked.alpha, 1);
    assert.equal(blocked.accepted, false);
    assert.equal(blocked.energy, null);
    assert.ok(baseline.alpha < blocked.alpha);
    assert.equal(baseline.reason, 'Armijo candidate');
    assert.match(lower.reason, /^refinement lower/);
    assert.equal(lower.alpha, baseline.alpha / 2);
    for (const it of frame.iterations) {
      for (const trial of it.trials.filter(t => t.energy !== null)) {
        const positions = trialPositions(it, trial.alpha);
        assert.ok(positions.every(([, y]) => y > 0), 'finite-energy trial penetrated the floor');
      }
    }
  });
}
