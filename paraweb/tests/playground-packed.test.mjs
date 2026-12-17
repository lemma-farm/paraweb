import { strict as assert } from 'node:assert';
import test from 'node:test';
import { defaultScene, encodeState, readState } from '../playground/state.js';
import {
  clearDragVector,
  fromE4M3,
  setDragScale,
  setDragVector,
  setVelocityMultiplier,
  toE4M3,
} from '../playground/packed-state.js';

const view = { mode: 'replay', step: 4, iteration: 2, trial: 1, detail: true, range: [3, 7], lineSteps: true, newtonRange: [1, 4], highlight: 3 };
test('E4M3FN bytes round-trip with ties to even, including subnormals and signed zero', () => {
  for (let b = 0; b < 256; b++) {
    if ((b & 127) === 127) assert.throws(() => fromE4M3(b));
    else assert.equal(toE4M3(fromE4M3(b)), b);
  }
  assert.equal(toE4M3(1 + 1 / 16), toE4M3(1));
  assert.equal(toE4M3(1 + 3 / 16), toE4M3(1.25));
  assert.throws(() => toE4M3(449));
});
test('hex scene preserves quantized drag vectors, typed coordinates, scale and replay interval', () => {
  const scene = defaultScene();
  setDragVector(scene, 'initial', 0, [-0.1234, 0.5678]);
  setDragVector(scene, 'velocity', 1, [0.33333, -0.12345]);
  scene.initial[2] = [Math.PI, 0.9876543219876543];
  setDragScale(scene, 0.5);
  setVelocityMultiplier(scene, 4);
  const link = encodeState(scene, view);
  assert.match(link, /^#ipc3=[a-f0-9]+$/);
  assert.deepEqual(readState(link), { scene, view });
  assert.deepEqual(scene.initial[2], [Math.PI, 0.9876543219876543]);
  clearDragVector(scene, 'velocity', 1);
  const v = scene.velocities[1];
  setDragScale(scene, 2);
  assert.deepEqual(scene.velocities[1], v);
});
test('invalid range change is atomic and corrupt payloads report an error', () => {
  const scene = defaultScene();
  setDragVector(scene, 'velocity', 0, [448, 0]);
  const before = structuredClone(scene);
  assert.throws(() => setVelocityMultiplier(scene, 4096));
  assert.deepEqual(scene, before);
  assert.ok(readState('#ipc3=01ffffee').warning);
});
