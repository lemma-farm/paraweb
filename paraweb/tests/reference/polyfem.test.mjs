import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { simulate } from '../../playground/solver.js';
import { simulateWasm } from '../../playground/wasm.js';

const reference = JSON.parse(
  await readFile(
    new URL('./polyfem-trajectories.json', import.meta.url),
    'utf8',
  ),
);
const bytes = await readFile(
  new URL('../../playground/native/solver.wasm', import.meta.url),
);
const backends = [
  ['compact JavaScript', simulate],
  ['compact C/WebAssembly', (scene) => simulateWasm(scene, undefined, bytes)],
];

for (const fixture of reference.cases) {
  for (const [label, solve] of backends) {
    test(`${label} matches native PolyFEM positions for ${fixture.id}`, async () => {
      const result = await solve(structuredClone(fixture.scene));
      assert.equal(result.failure, null);
      const positions = [
        fixture.scene.initial,
        ...result.steps.map((step) => step.positions),
      ];
      assert.equal(positions.length, fixture.frames.length);
      for (const frame of fixture.frames) {
        const points = positions[frame.step];
        const maxError = Math.max(
          ...frame.positions.flatMap((p, i) =>
            p.map((value, d) => Math.abs(points[i][d] - value)),
          ),
        );
        assert.ok(
          maxError <= fixture.tolerance,
          `Step ${frame.step} at t=${frame.time}: coordinate error ${maxError} exceeds ${fixture.tolerance}`,
        );
      }
      if (fixture.id === 'ground-impact') {
        const heights = positions.map((frame) =>
          Math.min(...frame.map(([, y]) => y)),
        );
        assert.ok(Math.min(...heights) > fixture.scene.params.groundY);
        assert.ok(Math.min(...heights) < fixture.scene.params.dHat);
        assert.ok(heights.at(-1) > Math.min(...heights));
      }
    });
  }
}
