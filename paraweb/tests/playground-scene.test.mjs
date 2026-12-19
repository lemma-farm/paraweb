import assert from 'node:assert/strict';
import test from 'node:test';
import { simulate } from '../playground/solver.js';
import { defaultScene, encodeState, readState } from '../playground/state.js';

test('new scenes use zero gravity and shared scenes keep their gravity', () => {
  const { scene, view } = readState('');
  assert.equal(scene.params.gravity, 0);
  assert.equal(readState(encodeState(scene, view)).scene.params.gravity, 0);
  scene.params.gravity = 7.5;
  assert.equal(readState(encodeState(scene, view)).scene.params.gravity, 7.5);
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

test('editor links use unit density and ground at zero', () => {
  const { scene, view } = readState('');
  assert.equal(scene.params.groundY, 0);
  assert.equal(scene.params.density, 1);
  scene.params.groundY = -2;
  assert.throws(() => encodeState(scene, view), /ground height/i);
  scene.params.groundY = 0;
  scene.params.density = 2;
  assert.throws(() => encodeState(scene, view), /density/i);
});

test('editor links support exactly the current elastic material choices', () => {
  const { scene, view } = readState('');
  for (const material of ['squared-strain-neg-log', 'balanced-squared-strain']) {
    scene.params.logPenalty = material;
    assert.deepEqual(readState(encodeState(scene, view)), { scene, view });
  }
  for (const material of ['trace-of-square', 'squared-strain-log']) {
    scene.params.logPenalty = material;
    assert.throws(() => encodeState(scene, view), /material/);
  }
});
