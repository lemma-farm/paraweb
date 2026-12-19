import { simulate } from './solver.js';
import { simulateWasm } from './wasm.js';
import { compareTraces } from './compare.js';
import { simulatePolyfem } from './polyfem.js';

self.onmessage = async ({ data: scene }) => {
  const progress = (completed) => self.postMessage({ type: 'progress', completed });
  try {
    let result;
    switch (scene.backend) {
      case 'polyfem':
      case 'polyfem-js':
      case 'polyfem-compare': {
        const run = async (js, callback) => {
          const filename = js ? 'polyfem-js.mjs' : 'polyfem.mjs';
          // Version both halves of the module so a cached older engine cannot receive a new material.
          const asset = (name) => new URL('../polyfem-engine/' + name + '?build=squared-strain-barriers-1', self.location.href).href;
          const { default: createPolyFEM } = await import(/* @vite-ignore */ asset(filename));
          return simulatePolyfem(scene, callback, options => createPolyFEM({ ...options, locateFile: asset }));
        };
        result = await run(scene.backend === 'polyfem-js', progress);
        if (scene.backend === 'polyfem-compare') result.parity = compareTraces(result, await run(true));
        break;
      }
      case 'wasm':
        result = await simulateWasm(scene, progress);
        break;
      case 'compare':
        result = await simulateWasm(scene, progress);
        result.parity = compareTraces(result, simulate(scene));
        break;
      case 'js':
        result = simulate(scene, progress);
        break;
      default:
        throw Error('Unknown solver backend.');
    }
    self.postMessage({ type: 'result', result });
  } catch (error) {
    self.postMessage({ type: 'error', message: error.message || 'Simulation failed.' });
  }
};
