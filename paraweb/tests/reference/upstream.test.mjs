import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { simulatePolyfem } from '../../playground/polyfem.js';

const engine = new URL('../../public/polyfem-engine/', import.meta.url);
const referenceCases = [];
for (const name of ['polyfem-upstream.json', 'polyfem-spectral.json', 'polyfem-squared-strain.json', 'polyfem-loads.json', 'polyfem-balanced.json', 'polyfem-negative-log.json']) {
  const { cases } = JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
  referenceCases.push(...cases);
}
const [{ default: createPolyFEM }, wasmBinary] = await Promise.all([
  import(new URL('polyfem.mjs', engine)),
  readFile(new URL('polyfem.wasm', engine)),
]);

for (const fixture of referenceCases) {
  test(`upstream PolyFEM Wasm vs desktop CLI for ${fixture.id}`, async (t) => {
    const progress = [];
    const result = await simulatePolyfem(
      fixture.scene,
      (n) => progress.push(n),
      (options) => createPolyFEM({ ...options, wasmBinary }),
    );
    assert.equal(result.failure, null);
    assert.deepEqual(
      progress,
      fixture.frames.slice(1).map((f) => f.step),
    );
    assert.equal(result.steps.length, fixture.frames.length - 1);
    let largestError = 0;
    for (const native of fixture.frames.slice(1)) {
      const current = result.steps[native.step - 1];
      assert.ok(current.converged, `Step ${native.step} failed to converge`);
      const error = Math.max(
        ...native.positions.flatMap((p, i) =>
          p.map((v, d) => Math.abs(v - current.positions[i][d])),
        ),
      );
      largestError = Math.max(largestError, error);
      assert.ok(error < 1e-6, `Step ${native.step} position error ${error}`);
      const alphas = current.iterations.flatMap((it) =>
        it.trials.filter((t) => t.accepted).map((t) => t.alpha),
      );
      assert.equal(
        alphas.length,
        native.acceptedAlphas.length,
        `Step ${native.step} accepted search steps`,
      );
      for (const [j, alpha] of alphas.entries()) {
        assert.ok(
          Math.abs(alpha - native.acceptedAlphas[j]) < 1e-6,
          `Step ${native.step}, Newton iteration ${j + 1}: accepted α ${alpha}, native α ${native.acceptedAlphas[j]}`,
        );
      }
    }
    t.diagnostic(`Maximum absolute nodal coordinate error: ${largestError}`);
  });
}
