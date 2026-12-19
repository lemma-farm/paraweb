// Run after building the full upstream assets. The optional argument selects
// their directory (default: paraweb/public/polyfem-engine). --corpus also runs
// the seeded, invalid-input and topology fixtures without a desktop recording.
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { parseArgs } from 'node:util';
import { compareTraces } from '../../playground/compare.js';
import { simulatePolyfem } from '../../playground/polyfem.js';
import { fixtures } from '../playground-backend-fixtures.mjs';
import { collectRun } from '../playground-backends.browser.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { corpus: { type: 'boolean' } },
});
const dir = positionals[0]
  ? pathToFileURL(resolve(positionals[0]) + '/')
  : new URL('../../public/polyfem-engine/', import.meta.url);
const referenceCases = [];
for (const name of ['polyfem-upstream.json', 'polyfem-spectral.json', 'polyfem-squared-strain.json', 'polyfem-loads.json', 'polyfem-balanced.json', 'polyfem-negative-log.json']) {
  const { cases } = JSON.parse(await readFile(new URL(name, import.meta.url), 'utf8'));
  referenceCases.push(...cases);
}
const wasmBytes = await readFile(new URL('polyfem.wasm', dir));
const nativeWasm = globalThis.WebAssembly;

async function run(factory, fixture, bytes) {
  const events = [],
    progress = [];
  const result = await simulatePolyfem(
    fixture.scene,
    (n) => progress.push(n),
    (options) =>
      factory({
        ...options,
        ...(bytes ? { wasmBinary: bytes } : {}),
        onPolyFEMTrace(event) {
          events.push(event);
          options.onPolyFEMTrace(event);
        },
      }),
  );
  assert.equal(result.failure, null, JSON.stringify(result.failure));
  assert.equal(result.steps.length + 1, fixture.frames.length);
  const requiresNewton = fixture.frames.some((frame) => frame.acceptedAlphas.length);
  for (const type of ['iteration', 'trial']) {
    assert.equal(events.some((e) => e.type === type), requiresNewton,
      `${fixture.id}: unexpected presence or absence of ${type} events`);
  }
  assert.ok(
    events.some((e) => e.type === 'status'),
    'missing upstream terminal gradient',
  );
  let maxError = 0;
  for (const [i, frame] of fixture.frames.entries()) {
    const positions = i ? result.steps[i - 1].positions : fixture.scene.initial;
    for (const [v, p] of frame.positions.entries()) {
      for (const [d, x] of p.entries())
        maxError = Math.max(maxError, Math.abs(positions[v][d] - x));
    }
    if (i) {
      const accepted = result.steps[i - 1].iterations.flatMap((it) =>
        it.trials.filter((t) => t.accepted).map((t) => t.alpha),
      );
      assert.equal(
        accepted.length,
        frame.acceptedAlphas.length,
        `Step ${i} accepted trial count`,
      );
      accepted.forEach((value, j) =>
        assert.ok(
          Math.abs(value - frame.acceptedAlphas[j]) < 1e-6,
          `Step ${i}, iteration ${j + 1}: accepted α differs from desktop PolyFEM`,
        ),
      );
    }
  }
  assert.ok(maxError < 1e-6, `max coordinate error ${maxError} exceeds 1e-6`);
  return { events, result, progress, maxError };
}

const outputs = [];
const corpusOutputs = new Map();
for (const [label, module, bytes] of [
  ['WebAssembly', 'polyfem.mjs', wasmBytes],
  ['JavaScript', 'polyfem-js.mjs', null],
]) {
  try {
    if (!bytes) globalThis.WebAssembly = undefined;
    const start = performance.now();
    const { default: factory } = await import(new URL(module, dir));
    const importMs = performance.now() - start;
    const script = await stat(new URL(module, dir));
    console.log(
      `${label}: ${script.size + (bytes?.length ?? 0)} bytes, imported in ${importMs.toFixed(1)} ms`,
    );
    for (const [index, fixture] of referenceCases.entries()) {
      const before = performance.now();
      const runResult = await run(factory, fixture, bytes);
      console.log(
        `${fixture.id}: ${(performance.now() - before).toFixed(1)} ms, ${runResult.result.steps.length} steps, ` +
          `${runResult.events.filter((e) => e.type === 'trial').length} upstream trials, max native error ${runResult.maxError}`,
      );
      if (bytes) outputs.push(runResult);
      else {
        const check = compareTraces(outputs[index], runResult);
        assert.ok(check.equal, `${fixture.id}: ${check.message}`);
      }
    }
    if (values.corpus) {
      for (const fixture of fixtures()) {
        const output = await collectRun(
          (scene, progress) =>
            simulatePolyfem(scene, progress, (options) =>
              factory(bytes ? { ...options, wasmBinary: bytes } : options),
            ),
          fixture.scene,
        );
        if (fixture.invalid) assert.ok(output.error, fixture.name);
        else assert.ok(output.result, `${fixture.name}: ${output.error}`);
        if (bytes) corpusOutputs.set(fixture.name, output);
        else {
          const check = compareTraces(corpusOutputs.get(fixture.name), output);
          assert.ok(check.equal, `${fixture.name}: ${check.message}`);
        }
      }
    }
  } finally {
    globalThis.WebAssembly = nativeWasm;
  }
}
console.log(
  'Full upstream engines match exactly in all recorded events and all replay fields.',
);
if (values.corpus)
  console.log(`Extended corpus: ${corpusOutputs.size} matching upstream runs.`);
