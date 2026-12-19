import assert from 'node:assert/strict';
import test from 'node:test';
import { simulate } from '../playground/solver.js';
import { defaultScene, encodeState, readState } from '../playground/state.js';

test('new scenes use zero gravity and shared scenes keep their gravity', () => {
  const { scene, view } = readState('');
  assert.equal(scene.params.gravity, 0);
  assert.equal(readState(encodeState(scene, view)).scene.params.gravity, 0);
  // An empty v3 payload uses the original scene parameters.
  assert.equal(readState('#ipc3=0002007b7d').scene.params.gravity, 9.81);
});

test('links round-trip fixed nodes, collision settings and a selected Newton trial', () => {
  const scene = defaultScene();
  scene.pinned = [2];
  scene.params.collision = false;
  scene.initial[2] = [0.35, 1.01];
  const view = { mode: 'replay', step: 1, iteration: 2, trial: 1, detail: true, camera: [0, 0.8, 3] };
  assert.deepEqual(readState(encodeState(scene, view)), { scene, view });

  const { steps, failure } = simulate(scene);
  assert.equal(failure, null);
  for (const step of steps) {
    assert.deepEqual(step.positions[2], scene.initial[2]);
    assert.deepEqual(step.velocities[2], [0, 0]);
  }
});

test('the ground affects the motion only when collision is enabled', () => {
  const scene = defaultScene();
  scene.params.steps = 7;
  const lowest = (enabled) => {
    scene.params.collision = enabled;
    const { steps, failure } = simulate(scene);
    assert.equal(failure, null);
    return Math.min(...steps.flatMap((step) => step.positions.map((p) => p[1])));
  };
  assert.ok(lowest(true) > scene.params.groundY);
  assert.ok(lowest(false) < scene.params.groundY);
});

test('older raised-ground links keep contact distances, forces and framing at y = 0', () => {
  const scene = defaultScene();
  scene.params.groundY = -2;
  scene.forces = scene.rest.map(() => [1, 2]);
  const view = { mode: 'rest', step: 0, iteration: 0, trial: 0, detail: false,
    camera: [1, 2, 3], tool: 'face', picks: [0, [0.25, 0.5]], savedReplay: true };
  const migrated = readState(encodeState(scene, view));
  assert.equal(migrated.scene.params.groundY, 0);
  for (const field of ['rest', 'initial'])
    assert.deepEqual(migrated.scene[field], scene[field].map(([x, y]) => [x, y + 2]));
  assert.deepEqual(migrated.scene.forces, scene.forces);
  assert.deepEqual(migrated.scene.velocities, scene.velocities);
  assert.deepEqual(migrated.view, { ...view, camera: [1, 4, 3], picks: [0, [0.25, 2.5]] });
  assert.deepEqual(readState(encodeState(migrated.scene, migrated.view)), migrated);
  scene.params.collision = false;
  assert.deepEqual(readState(encodeState(scene, view)).scene.rest, scene.rest);
});

test('ground migration at the coordinate limit keeps the mesh editable as a draft', () => {
  const scene = defaultScene();
  scene.params.groundY = -1;
  scene.rest[0][1] = 100000;
  const view = { mode: 'replay', step: 1, iteration: 0, trial: 0, detail: false, savedReplay: true };
  const migrated = readState(encodeState(scene, view));
  assert.equal(migrated.scene.params.groundY, 0);
  assert.deepEqual(migrated.scene.rest, scene.rest);
  assert.equal(migrated.view.mode, 'initial');
  assert.equal(migrated.view.savedReplay, false);
  assert.match(migrated.warning, /Run again/);
});
