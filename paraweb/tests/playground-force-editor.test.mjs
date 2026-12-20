import assert from 'node:assert/strict';
import test from 'node:test';
import { appendVertex, deleteVertices } from '../playground/edit-mesh.js';
import { setDragVector, setVelocityMultiplier } from '../playground/packed-state.js';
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
