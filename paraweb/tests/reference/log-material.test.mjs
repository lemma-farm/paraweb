import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { defaultScene, encodeState, readState } from '../../playground/state.js';
import { simulate } from '../../playground/solver.js';
import { simulateWasm } from '../../playground/wasm.js';
import { simulatePolyfem } from '../../playground/polyfem.js';
import createPolyFEM from '../../public/polyfem-engine/polyfem.mjs';

const wasmBinary = await readFile(new URL('../../public/polyfem-engine/polyfem.wasm', import.meta.url));
const compact = await readFile(new URL('../../playground/native/solver.wasm', import.meta.url));
const { cases: [fixture] } = JSON.parse(await readFile(new URL('./polyfem-spectral.json', import.meta.url)));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);

test('both log penalties preserve their selection in links', () => {
  for (const scene of [defaultScene(), fixture.scene]) {
    const view = { mode: 'replay', step: 1, iteration: 0, trial: 0, detail: true };
    assert.deepEqual(readState(encodeState(scene, view)).scene, scene);
  }
});

for (const [label, sx, sy, angle] of [
  ['area-preserving stretch', 1.25, 0.8, 0],
  ['equal principal stretches', 1.2, 1.2, 0],
  ['rotated near-equal stretches', 1.2, 1.200001, 0.31],
]) {
  test('log energies and spectral Newton direction for ' + label, async () => {
    const scene = structuredClone(fixture.scene);
    const p = scene.params;
    p.steps = 1;
    const c = Math.cos(angle), s = Math.sin(angle);
    scene.initial = [[0, 0], [c * sx, s * sx], [-s * sy, c * sy]];
    const mu = p.young / (2 * (1 + p.poisson));
    const lambda = 2 * mu * p.poisson / (1 - 2 * p.poisson);
    const logX = Math.log(sx), logY = Math.log(sy);
    const weight = p.dt ** 2 / 2; // Unit right triangle.
    const mass = p.density / 6;
    for (const spectral of [false, true]) {
      if (spectral) p.logPenalty = 'trace-of-square';
      else delete p.logPenalty;
      const penalty = spectral ? logX ** 2 + logY ** 2 : (logX + logY) ** 2;
      const expected = weight * (mu / 2 * (sx ** 2 + sy ** 2 - 2 - 2 * (logX + logY)) + lambda / 2 * penalty);
      const js = simulate(scene);
      assert.deepEqual(js, await simulateWasm(scene, undefined, compact));
      const upstream = await simulatePolyfem(scene, undefined, opts => createPolyFEM({ ...opts, wasmBinary }));
      for (const result of [js, upstream]) {
        assert.equal(result.failure, null);
        const first = result.steps[0].iterations[0];
        near(first.energy, expected);
        if (!spectral) continue;
        // Principal-axis derivatives are uncoupled for the spectral material.
        const delta = t => -weight * (mu * (t - 1/t) + lambda * Math.log(t)/t) /
          (mass + weight * (mu * (1 + 1/t**2) + lambda * (1 - Math.log(t))/t**2));
        const direction = [[0, 0], [c * delta(sx), s * delta(sx)], [-s * delta(sy), c * delta(sy)]];
        direction.forEach((v, i) => v.forEach((x, d) => near(first.direction[i][d], x)));
      }
    }
  });
}
