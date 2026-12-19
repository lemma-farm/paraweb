import { strict as assert } from 'node:assert';
import test from 'node:test';
import { defaultScene, encodeState, readState } from '../playground/state.js';
import {
  clearDragVector,
  fromE4M3,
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
  assert.deepEqual(scene.initial[0], [-0.1234, 0.5678]);
  setVelocityMultiplier(scene, 4);
  const link = encodeState(scene, view);
  assert.match(link, /^#ipc3=[a-f0-9]+$/);
  assert.deepEqual(readState(link), { scene, view });
  assert.deepEqual(scene.initial[2], [Math.PI, 0.9876543219876543]);
  clearDragVector(scene, 'velocity', 1);
  const v = scene.velocities[1];
  setDragVector(scene, 'initial', 0, [3210, -9876]);
  assert.deepEqual(readState(encodeState(scene, view)).scene.initial[0], [3210, -9876]);
  assert.deepEqual(scene.velocities[1], v);
});
test('old scaled offsets open at the saved mesh positions and can be edited directly', () => {
  const {scene} = readState('#ipc3=015367a8562a56b232d1514a56b28a36d53188d5512a07b20c749432f3324b321373947440a2b50c067a00');
  assert.deepEqual(scene.initial[0], [1.3599999999999999, 1.8900000000000001]);
  setDragVector(scene, 'initial', 0, [2.34567, 1.23456]);
  assert.deepEqual(readState(encodeState(scene, view)).scene.initial[0], [2.34567, 1.23456]);
});
test('invalid range change is atomic and corrupt payloads report an error', () => {
  const scene = defaultScene();
  scene.velocities[0] = [100000, 0];
  const before = structuredClone(scene);
  assert.throws(() => setVelocityMultiplier(scene, 4096));
  assert.deepEqual(scene, before);
  assert.ok(readState('#ipc3=01ffffee').warning);
});

test('full-length velocity has the same maximum speed at any heading, on the wire and in the solver', () => {
  for (const dir of [[1, 0], [1, 1], [-3, 5], [-1, -7], [4, -1]]) {
    const scene = defaultScene();
    const length = Math.hypot(...dir);
    setDragVector(scene, 'velocity', 0, dir.map(x => 448 * x / length));
    setVelocityMultiplier(scene, 4096);
    assert.ok(Math.abs(Math.hypot(...scene.velocities[0]) - 448 * 4096) < 1e-9);
    assert.deepEqual(readState(encodeState(scene, view)).scene, scene);
  }
  const old = defaultScene();
  old.dragData = { velocity: { 0: [0x7e, 0xfe] } };
  old.velocities[0] = [448, -448];
  const restored = readState(encodeState(old, view));
  assert.deepEqual(restored.scene, old);
});

test('independent ground and self-contact flags survive shared links', () => {
  for (const collision of [false, true]) {
    for (const selfCollision of [false, true]) {
      const scene = defaultScene();
      Object.assign(scene.params, { collision, selfCollision });
      assert.deepEqual(readState(encodeState(scene, view)).scene, scene);
    }
  }
});

test('legacy contact links preserve the former joint ground and mesh setting', () => {
  for (const [link, enabled] of [
    ['#ipc3=0014007b2263223a5b352c302c31312c66616c73655d7d', false],
    ['#ipc3=000b007b2263223a5b352c305d7d', true],
  ]) {
    const { scene, warning } = readState(link);
    assert.ok(!warning);
    const p = scene.params;
    assert.equal(p.collision, enabled);
    assert.equal(p.selfCollision ?? p.collision, enabled);
  }
});

test('links preserve static mode, nodal forces and the dynamic initial velocities', () => {
  const scene = defaultScene();
  scene.params.statics = true;
  scene.forces = scene.rest.map((_, i) => [i / 8, (1 - i) / 4]);
  scene.velocities[0] = [3, -4];
  assert.deepEqual(readState(encodeState(scene, view)).scene, scene);
});
