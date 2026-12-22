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

const view = { mode: 'replay', step: 4, iteration: 2, trial: 1, detail: true, range: [3, 7], lineSteps: true, newtonRange: [1, 4], highlight: 3, trackCoM: true, savedReplay: true };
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
  assert.match(link, /^#scene=v1\.[a-f0-9]+$/);
  assert.deepEqual(readState(link), { scene, view });
  assert.deepEqual(scene.initial[2], [Math.PI, 0.9876543219876543]);
  clearDragVector(scene, 'velocity', 1);
  const v = scene.velocities[1];
  setDragVector(scene, 'initial', 0, [3210, -9876]);
  assert.deepEqual(readState(encodeState(scene, view)).scene.initial[0], [3210, -9876]);
  assert.deepEqual(scene.velocities[1], v);
});
test('exact offsets use unit coordinates and preserve drag edits', () => {
  const scene = defaultScene();
  scene.rest[0] = [1, 2];
  setDragVector(scene, 'initial', 0, [0.5, 2.25]);
  assert.deepEqual(scene.dragData.initial[0], [toE4M3(-0.5), toE4M3(0.25)]);
  assert.deepEqual(readState(encodeState(scene, view)).scene, scene);
});
test('invalid range change is atomic and corrupt payloads report an error', () => {
  const scene = defaultScene();
  scene.velocities[0] = [100000, 0];
  const before = structuredClone(scene);
  assert.throws(() => setVelocityMultiplier(scene, 4096));
  assert.deepEqual(scene, before);
  assert.ok(readState('#scene=v1.01ffffee').warning);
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

test('retired links do not load as current scenes', () => {
  assert.match(readState('#scene=0002007b7d').warning, /Unrecognized scene link/);
  assert.match(readState('#scene=v2.0002007b7d').warning, /Unrecognized scene link/);
  for (const prefix of ['ipc1', 'ipc2', 'ipc3', 'ipc4']) {
    const restored = readState('#' + prefix + '=0002007b7d');
    assert.match(restored.warning, /Unrecognized scene link/);
    assert.deepEqual(restored.scene, defaultScene());
  }
});

test('unsupported header fields and vector tags report invalid scene data', () => {
  const raw = header => Buffer.from(JSON.stringify(header));
  function link(header, tail = []) {
    const bytes = raw(header);
    return '#scene=v1.' + Buffer.concat([Buffer.from([0, bytes.length, 0]), bytes, Buffer.from(tail)]).toString('hex');
  }
  assert.match(readState(link({s: 4})).warning, /header/);
  assert.match(readState(link({}, [128, 1, 0])).warning, /packed node vector/);
});

test('links preserve static mode, nodal forces and the dynamic initial velocities', () => {
  const scene = defaultScene();
  scene.params.statics = true;
  scene.forces = scene.rest.map((_, i) => [i / 8, (1 - i) / 4]);
  scene.velocities[0] = [3, -4];
  assert.deepEqual(readState(encodeState(scene, view)).scene, scene);
});

test('1D minimization is opt-in and saved with the scene', () => {
  const scene = defaultScene();
  assert.equal(scene.params.refineLineSearch, false);
  scene.params.refineLineSearch = true;
  assert.deepEqual(readState(encodeState(scene, view)), { scene, view });
  scene.params.refineLineSearch = 1;
  assert.throws(() => encodeState(scene, view), /Invalid 1D minimization/);
});
