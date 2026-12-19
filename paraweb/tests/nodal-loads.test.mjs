import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { simulate } from '../playground/solver.js';
import { simulateWasm } from '../playground/wasm.js';
import { simulatePolyfem } from '../playground/polyfem.js';
import createPolyFEMJS from '../public/polyfem-engine/polyfem-js.mjs';
import createPolyFEM from '../public/polyfem-engine/polyfem.mjs';
import { loadedTriangle } from './playground-backend-fixtures.mjs';

const wasmBinary = await readFile(new URL('../public/polyfem-engine/polyfem.wasm', import.meta.url));
const compact = await readFile(new URL('../playground/native/solver.wasm', import.meta.url));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} vs ${b}`);

for (const [label, run] of [
  ['compact JS', simulate],
  ['compact C', (s, progress) => simulateWasm(s, progress, compact)],
  ['PolyFEM JS', (s, progress) => simulatePolyfem(s, progress, createPolyFEMJS)],
  ['PolyFEM Wasm', (s, progress) => simulatePolyfem(s, progress, options => createPolyFEM({ ...options, wasmBinary }))],
]) {
  test(label + ' starts static Newton replay at the initial mesh and balances nodal loads', async () => {
    const scene = loadedTriangle(true);
    for (const [dt, velocity] of [[0.05, [3, -4]], [0.17, [-8, 2]]]) {
      scene.params.dt = dt;
      scene.velocities[2] = velocity;
      const progress = [];
      const result = await run(scene, n => progress.push(n));
      assert.equal(result.failure, null);
      assert.deepEqual(progress, [1]);
      assert.equal(result.steps.length, 1);
      const step = result.steps[0];
      // On a unit right triangle the force for shear s is area * μ * s.
      // Here area=1/2, μ=12 and tip load=1.5, giving s=1/4.
      near(step.positions[2][0], 0.25);
      near(step.positions[2][1], 1);
      assert.deepEqual(step.positions.slice(0, 2), scene.initial.slice(0, 2));
      step.velocities.flat().forEach(x => near(x, 0));
      step.iterations[0].start.forEach((v, i) => v.forEach((x, d) => near(x, scene.initial[i][d])));
      for (const iteration of step.iterations) {
        assert.ok(Number.isFinite(iteration.energy));
        assert.ok(Number.isFinite(iteration.residual));
        assert.ok(iteration.trials.some(trial => trial.accepted));
      }
      const last = step.iterations.at(-1), alpha = last.trials.find(t => t.accepted).alpha;
      last.start.forEach((v, i) => v.forEach((x, d) => near(x + alpha * last.direction[i][d], step.positions[i][d])));
    }
  });

  test(label + ' advances a uniformly loaded free body by backward Euler', async () => {
    const scene = loadedTriangle(false);
    const progress = [];
    const result = await run(scene, n => progress.push(n));
    assert.equal(result.failure, null);
    assert.deepEqual(progress, [1, 2, 3]);
    const dt = scene.params.dt;
    // Each nodal mass is 1/2. Force (1,1/2) plus gravity gives a=(2,−2).
    result.steps.forEach((step, index) => {
      const n = index + 1;
      step.positions.forEach((p, i) => p.forEach((x, k) => {
        const a = [2, -2][k], v0 = scene.velocities[i][k];
        near(step.velocities[i][k], v0 + n * dt * a);
        near(x, scene.initial[i][k] + n * dt * v0 + n * (n + 1) / 2 * dt ** 2 * a);
      }));
    });
  });
}
