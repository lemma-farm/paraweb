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
