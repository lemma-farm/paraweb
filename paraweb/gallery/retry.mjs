import { collect, read, robustness } from './batch.mjs';

function* failed() {
  for (const { key, scene } of robustness()) {
    if (!read(key).failure) continue;
    for (const factor of [1, 2, 4]) {
      const params = { ...scene.params, tolerance: 1e-6,
        dt: scene.params.dt/factor, steps: scene.params.steps*factor };
      yield { key: key+'-retry'+(factor===1?'':factor), scene: { ...scene, params } };
    }
  }
}
await collect(failed(), 0, 1);
