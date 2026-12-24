import { neighborhoods } from './neighbors.js';
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { run } from './engine.mjs';
import { shapes, sample, materials } from './scenes.js';

const dir = new URL('../../.tools/search/', import.meta.url);

export function* survey() {
  for (let i = 0; i < 128; i++) {
    for (const shape of shapes) {
      for (const material of Object.keys(materials)) {
        yield { key: [shape, i, material].join('-'), scene: sample(shape, i, material), shape, i, material };
      }
    }
  }
}

export function read(key) {
  return JSON.parse(gunzipSync(readFileSync(new URL(key + '.gz', dir))));
}

export async function collect(cases, start, stride) {
  mkdirSync(dir, { recursive: true });
  let index = 0;
  for (const { key, scene } of cases) {
    if (index++ % stride !== start) continue;
    const file = new URL(key + '.gz', dir);
    if (existsSync(file)) continue;
    const trace = await run(scene);
    writeFileSync(file, gzipSync(JSON.stringify(trace)));
    console.log(key, trace.steps.length, trace.failure?.reason ?? '');
  }
}

// Pair the same initial conditions over the same time interval at ordinary tolerance.
export function* resolution() {
  for (const { key, scene, material } of survey()) {
    if (material === 'neo') continue;
    for (const factor of [1, 2]) {
      const params = { ...scene.params, tolerance: 1e-6,
        steps: scene.params.steps * factor, dt: scene.params.dt / factor };
      yield { key: key + '-r' + factor, scene: { ...scene, params } };
    }
  }
}


export function* robustness() {
  for (const obj of neighborhoods()) {
    yield obj;
    if (obj.mode === 'joint') {
      const { key, scene } = obj;
      const params = { ...scene.params, dt: scene.params.dt/2, steps: scene.params.steps*2 };
      yield { key: key + '-half', scene: { ...scene, params } };
    }
  }
}
