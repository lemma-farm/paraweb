import assert from 'node:assert/strict';
import test from 'node:test';
import { simulate } from '../playground/solver.js';

function drop(params) {
  const rest = [[0, 0.14], [0.5, 0.14], [0.2, 0.6]];
  return simulate({
    rest, initial: rest, triangles: [[0, 1, 2]], pinned: [],
    velocities: rest.map(() => [0, -6]),
    params: {
      steps: 1, dt: 0.025, density: 1, young: 90, poisson: 0.3,
      dHat: 0.08, kappa: 200, groundY: 0, gravity: 9.81,
      maxNewton: 35, tolerance: 1e-6, ...params,
    },
  });
}

test('backtracking uses the configured shrink factor and records the physical trial', () => {
  for (const [params, expected] of [[{}, 0.5], [{ shrink: 0.25 }, 0.25]]) {
    const { steps, failure } = drop(params);
    assert.equal(failure, null);
    const iteration = steps[0].iterations[0];
    const [full, reduced] = iteration.trials;
    assert.deepEqual([full.alpha, full.accepted, full.reason], [1, false, 'Ground contact']);
    assert.equal(reduced.alpha, expected);
    assert.equal(reduced.accepted, true);
    assert.ok(reduced.energy <= iteration.energy + 1e-4 * reduced.alpha * iteration.slope);
  }
});

test('one trial rejects the ground-crossing step without advancing the simulation', () => {
  const { steps, failure } = drop({ maxTrials: 1, shrink: 0.25 });
  assert.equal(steps.length, 0);
  assert.equal(failure.reason, 'Line search exhausted');
  assert.deepEqual(failure.iterations[0].trials.map((trial) => trial.alpha), [1]);
});
