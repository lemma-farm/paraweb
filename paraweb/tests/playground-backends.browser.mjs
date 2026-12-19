// With the dev server running, execute in its browser console:
// await (await import('/tests/playground-backends.browser.mjs')).checkBrowserBackends()
import { compareTraces } from '../playground/compare.js';
import { simulate } from '../playground/solver.js';
import { simulateWasm } from '../playground/wasm.js';
import { fixtures } from './playground-backend-fixtures.mjs';

export async function collectRun(solver, scene) {
  const progress = [];
  try {
    const result = await solver(structuredClone(scene), (count) =>
      progress.push(count),
    );
    return { result, progress };
  } catch (error) {
    return { error: error.message, progress };
  }
}

export async function checkBrowserBackends() {
  const summary = [];
  for (const fixture of fixtures()) {
    const js = await collectRun(simulate, fixture.scene);
    const wasm = await collectRun(simulateWasm, fixture.scene);
    const comparison = compareTraces(js, wasm);
    if (!comparison.equal)
      throw Error(`${fixture.name}: ${comparison.message}`);
    if (fixture.invalid && !js.error)
      throw Error(`${fixture.name}: expected invalid input`);
    if (!fixture.invalid) {
      if (js.error) throw Error(`${fixture.name}: ${js.error}`);
      if (
        js.result.failure?.reason !== fixture.failure ||
        (!fixture.failure &&
          js.result.steps.length !== (fixture.scene.params.statics ? 1 : fixture.scene.params.steps))
      ) {
        throw Error(`${fixture.name}: unexpected termination`);
      }
    }
    const steps = js.result?.steps ?? [];
    const traced = js.result?.failure ? [...steps, js.result.failure] : steps;
    const iterations = traced.flatMap((s) => s.iterations);
    summary.push({
      scene: fixture.name,
      steps: steps.length,
      iterations: iterations.length,
      trials: iterations.reduce((n, it) => n + it.trials.length, 0),
    });
  }
  return summary;
}
