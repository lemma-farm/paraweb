import { readFile } from 'node:fs/promises';
import createPolyFEM from '../public/polyfem-engine/polyfem.mjs';
import { simulatePolyfem } from '../playground/polyfem.js';

const wasmBinary = await readFile(new URL('../public/polyfem-engine/polyfem.wasm', import.meta.url));
export function run(scene) {
  return simulatePolyfem(scene, undefined, options => createPolyFEM({ ...options, wasmBinary }));
}
