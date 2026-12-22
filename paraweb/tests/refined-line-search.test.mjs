import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { defaultScene, readState } from '../playground/state.js';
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

// Shared v1 replay of a pinned triangle pulled nearly through its base.
const loadedTriangleLink = '#scene=v1.012d8f316ec3300c45d18b74d0fc2d90942591197b0d4343503893d31a6e92a2287abe5e2bb4e0e9814ffa9fd2ebcb6fd8c2699a068a6c89141489544bc3445146ada51bd3b11ba232263766c5526b08b73d4c60c83e5d7c72ac0e77bbb88693223c5c88c752c650a25785773786cb79f99ac119b7edee2c9d7efadd0bc236afcbf927783b23435010ae9f8f39a0c2d7282689d5b8a45239b34af1e7624891d884848d524eaa1e1ba35f3049e2dfa92cb9c1f0715f16301d9bf9a01c3e75b6bfb7f5ff09';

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

  test(name + ' samples both sides after an inverted trial in the shared v1 scene', async () => {
    const { scene, warning } = readState(loadedTriangleLink);
    assert.equal(warning, undefined);
    assert.equal(scene.params.refineLineSearch, true);
    const plain = { ...scene, params: { ...scene.params, refineLineSearch: false } };
    const off = await wasm(plain);
    assert.deepEqual(await js(plain), off);
    const ordinary = (off.steps[0] ?? off.failure).iterations[0];
    const oldWinner = ordinary.trials.find(t => t.accepted);
    assert.equal(oldWinner.alpha, 1 / 64);
    assert.ok(ordinary.trials.every(t => !t.reason.startsWith('refinement')));

    const on = await wasm(scene);
    assert.deepEqual(await js(scene), on);
    const frame = on.steps[0] ?? on.failure;
    const it = frame.iterations[0];
    assert.deepEqual(it.start, ordinary.start);
    assert.deepEqual(it.direction, ordinary.direction);
    assert.equal(it.trials.find(t => t.alpha === 1 / 32).energy, null);
    const probes = it.trials.filter(t => t.reason.startsWith('refinement'));
    assert.deepEqual(probes.slice(0, 2).map(t => t.alpha), [1 / 128, 3 / 128]);
    assert.equal(new Set(it.trials.map(t => t.alpha)).size, it.trials.length);
    assert.deepEqual(it.trials.filter(t => t.accepted).map(t => t.alpha), [3 / 128]);
    const winner = it.trials.find(t => t.accepted);
    assert.ok(Math.abs(winner.energy + 898.1760769344) < 1e-6);
    assert.ok(winner.energy < oldWinner.energy);
    if (name === 'PolyFEM') {
      const flank = probes[2];
      assert.equal(flank.reason, 'refinement outward');
      assert.ok(flank.alpha > winner.alpha && flank.alpha < 1 / 32);
      assert.ok(flank.energy > winner.energy);
    }
    assert.equal(it.trials.find(t => t.alpha === 1 / 64).energy, oldWinner.energy);

    const [path] = newtonPaths(frame, 0, 0, true, null, null);
    const endpoint = trialPositions(it, winner.alpha);
    assert.deepEqual(path.marks.filter(m => m.accepted).map(m => m.points), [endpoint]);
    assert.deepEqual(path.end, frame.iterations[1].start);
    endpoint.forEach((v, j) => v.forEach((x, d) => assert.ok(Math.abs(x - path.end[j][d]) < 1e-10)));
    // Two pinned base vertices make signed area affine along the Newton line.
    // Positive area at both ends verifies the triangle never inverted on the path.
    for (const positions of [it.start, ...it.trials.filter(t => t.energy !== null)
      .map(t => trialPositions(it, t.alpha))]) {
      const [a, b, c] = positions;
      assert.deepEqual([a, b], scene.initial.slice(0, 2));
      const signedArea2 = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      assert.ok(signedArea2 > 0);
    }
  });

  test(name + ' checks the extended sweep when the shared triangle is aimed at the floor', async () => {
    const { scene } = readState(loadedTriangleLink);
    const point = ([x, y]) => [y, 0.34 - x];
    const vector = ([x, y]) => [y, -x];
    scene.rest = scene.rest.map(point);
    scene.initial = scene.initial.map(point);
    scene.forces = scene.forces.map(vector);
    scene.velocities = scene.velocities.map(vector);
    delete scene.dragData;
    Object.assign(scene.params, { collision: true, dHat: 0.001, refineLineSearch: false });

    const plain = await wasm(scene);
    const ordinary = (plain.steps[0] ?? plain.failure).iterations[0];
    const base = ordinary.trials.find(t => t.accepted);
    assert.equal(base.alpha, 1 / 64);
    assert.equal(ordinary.trials.find(t => t.alpha === 1 / 32).energy, null);
    const contactAlpha = -ordinary.start[2][1] / ordinary.direction[2][1];
    assert.ok(contactAlpha > base.alpha && contactAlpha < 3 / 128);
    assert.ok(trialPositions(ordinary, base.alpha).every(([, y]) => y > scene.params.dHat));

    scene.params.refineLineSearch = true;
    const refined = await wasm(scene);
    assert.deepEqual(await js(scene), refined);
    const it = (refined.steps[0] ?? refined.failure).iterations[0];
    assert.deepEqual(it.direction, ordinary.direction);
    const right = it.trials.find(t => t.reason.startsWith('refinement upper'));
    assert.ok(right, 'the extended sweep must test the upper side');
    if (name === 'PolyFEM') {
      assert.ok(right.alpha > base.alpha && right.alpha < contactAlpha,
        'the upstream CCD certificate should shorten the upper probe before impact');
      assert.ok(Number.isFinite(right.energy));
      assert.equal(right.accepted, true);
      assert.ok(right.energy < base.energy);
    } else {
      assert.equal(right.alpha, 3 / 128);
      assert.equal(right.energy, null);
      assert.equal(right.accepted, false);
    }
    assert.equal(it.trials.filter(t => t.accepted).length, 1);
    for (const t of it.trials) {
      if (t.accepted) assert.ok(Number.isFinite(t.energy));
      if (t.energy !== null) assert.ok(t.alpha < contactAlpha, 'finite-energy trial crossed the ground');
    }
  });

  for (const speed of [6, 9]) {
    test(name + ' enforces continuous ground contact at downward speed ' + speed, async () => {
      const scene = fallingTriangle();
      scene.velocities.forEach(v => { v[1] = -speed; });
      const plain = await wasm(scene);
      const plainFirst = plain.steps[0].iterations[0].trials;
      const frame = await refinedPair(scene, js, wasm);
      const first = frame.iterations[0].trials;
      const [blocked, baseline, lower] = first;
      assert.equal(blocked.alpha, 1);
      assert.equal(blocked.accepted, false);
      assert.equal(blocked.energy, null);
      assert.ok(baseline.alpha < blocked.alpha);
      assert.equal(baseline.reason, 'Armijo candidate');
      assert.equal(lower.alpha, baseline.alpha / 2);
      if (name === 'PolyFEM') {
        // At this low barrier stiffness the upstream ordinary search immediately
        // accepts the shortened CCD step, giving an independent cap for refinement.
        assert.equal(plainFirst[0].reason, 'CCD bound');
        const cap = plainFirst.find(t => t.accepted).alpha;
        assert.ok(cap < 1 && cap > 0);
        assert.equal(baseline.alpha, cap);
        assert.ok(first.filter(t => t.reason.startsWith('refinement')).every(t => t.alpha <= cap));
      } else {
        const upper = first.find(t => t.alpha === 0.75);
        assert.ok(upper);
        if (speed === 6) {
          assert.equal(upper.accepted, true);
        } else {
          assert.equal(upper.energy, null);
          assert.equal(upper.accepted, false);
          assert.match(upper.reason, /invalid/);
        }
      }
      for (const it of frame.iterations) {
        for (const trial of it.trials.filter(t => t.energy !== null)) {
          const positions = trialPositions(it, trial.alpha);
          assert.ok(positions.every(([, y]) => y > 0), 'finite-energy trial penetrated the floor');
        }
      }
    });
  }
}
