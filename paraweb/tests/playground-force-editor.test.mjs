import assert from 'node:assert/strict';
import test from 'node:test';
import { appendVertex, deleteVertices } from '../playground/edit-mesh.js';
import { setDragVector, setVectorMultiplier, setVelocityMultiplier } from '../playground/packed-state.js';
import { defaultScene, encodeState, readState } from '../playground/state.js';

test('force arrows stay on their vertices across renumbering and shared links', () => {
  const scene = defaultScene();
  const view = { mode: 'force', step: 0, iteration: 0, trial: 0, detail: false };
  setDragVector(scene, 'force', 2, [-3, 4]);
  const load = [...scene.forces[2]];
  const added = appendVertex(scene, [2, 2]);
  assert.deepEqual(scene.forces[added], [0, 0]);
  scene.forces[added] = [Math.PI, -0.5];
  setVelocityMultiplier(scene, 4);
  deleteVertices(scene, [1]);
  assert.deepEqual(scene.forces[1], load);
  assert.deepEqual(scene.forces[added - 1], [Math.PI, -0.5]);
  assert.deepEqual(Object.keys(scene.dragData.force), ['1']);
  const hash = encodeState(scene, view);
  assert.match(hash, /^#scene=v1\./);
  const restored = readState(hash);
  assert.deepEqual(restored.scene, scene);
  assert.equal(restored.view.mode, 'force');
  assert.match(encodeState(defaultScene(), { ...view, mode: 'rest' }), /^#scene=v1\./);
});

test('v1 force multipliers scale dragged and typed loads independently of velocity', () => {
  const link = '#scene=v1.01d363a8564a53b28a36d431d0d135d2338dd5514a06722d75d212738a5381bc7220cf4047292dbf28395529b6d6c1830100';
  const { scene, view } = readState(link);
  assert.deepEqual(scene.forces.slice(0, 2), [[4, 0], [0, -2.5]]);
  const velocities = structuredClone(scene.velocities);
  const codes = structuredClone(scene.dragData.force);
  setVectorMultiplier(scene, 'force', 8);
  assert.deepEqual(scene.forces.slice(0, 2), [[32, 0], [0, -20]]);
  assert.deepEqual(scene.dragData.force, codes);
  assert.deepEqual(scene.velocities, velocities);
  assert.equal(scene.velocityMultiplier, undefined);
  assert.deepEqual(readState(encodeState(scene, view)), { scene, view });
  setVectorMultiplier(scene, 'force', 1);
  assert.equal(encodeState(scene, view), link);
});

test('a force multiplier can be set before drawing and survive a failed rescale', () => {
  const { scene, view } = readState('');
  setVectorMultiplier(scene, 'force', 4096);
  assert.equal(scene.forces, undefined);
  assert.deepEqual(readState(encodeState(scene, view)), { scene, view });
  setDragVector(scene, 'force', 0, [448 * 4096, 0]);
  assert.deepEqual(readState(encodeState(scene, view)).scene.forces[0], [448 * 4096, 0]);
  setVectorMultiplier(scene, 'force', 1);
  scene.forces[1] = [100000, 0];
  const before = structuredClone(scene);
  assert.throws(() => setVectorMultiplier(scene, 'force', 4096), /outside/);
  assert.deepEqual(scene, before);
});
