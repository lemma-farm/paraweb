import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { simulate } from '../playground/solver.js';
import { simulatePolyfem } from '../playground/polyfem.js';
import createPolyFEM from '../public/polyfem-engine/polyfem.mjs';
import { contactFixtures } from './playground-backend-fixtures.mjs';

const wasmBinary = await readFile(new URL('../public/polyfem-engine/polyfem.wasm', import.meta.url));
const full = scene => simulatePolyfem(scene, undefined, options => createPolyFEM({ ...options, wasmBinary }));
for (const [label, run] of [['compact', simulate], ['PolyFEM', full]]) {
  for (const { name, scene, feature } of contactFixtures()) {
    test(label + ' contact trajectory for ' + name, async () => {
      const result = await run(scene);
      assert.equal(result.failure, null);
      const positions = result.steps.at(-1).positions;
      if (feature === 'ground') {
        // The falling triangle crosses y=0 after two unconstrained steps.
        assert.equal(positions[0][1] > 0, scene.params.collision);
      } else if (feature === 'disconnected') {
        // The moving right corner reaches x=1 without contact. The fixed
        // triangle's left corner at x=0.4 blocks it during the second step.
        assert.equal(positions[1][0] < 0.4, scene.params.selfCollision);
      } else {
        // The free tip starts at rest. Repulsion from the fixed arm opens the gap.
        assert.equal(positions[10][0] > scene.initial[10][0] + 0.01, scene.params.selfCollision);
      }
    });
  }
}
