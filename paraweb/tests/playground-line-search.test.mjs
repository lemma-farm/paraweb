import assert from 'node:assert/strict';
import test from 'node:test';
import { highlightBounds, newtonPaths, newtonPose, trialPositions } from '../playground/newton-path.js';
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

test('the Newton mesh follows accepted poses while rejected trials lie on the search line', () => {
  const frame = drop({}).steps[0];
  const first = frame.iterations[0];
  const [path] = newtonPaths(frame, 0, 0, true, null, [0, 0]);
  assert.deepEqual(highlightBounds(frame, 0, 0), [0, 1]);
  assert.deepEqual(newtonPose(frame, 0), first.start);
  assert.deepEqual(newtonPose(frame, 1), frame.iterations[1].start);
  assert.deepEqual(newtonPose(frame, frame.iterations.length), frame.positions);
  assert.deepEqual(path.end, frame.iterations[1].start);
  assert.deepEqual(path.extension, trialPositions(first, 1));
  assert.deepEqual(path.marks.map(m => [m.selected, m.accepted]), [[true, false], [false, true]]);
  assert.deepEqual(path.marks[1].points, path.end);
  const [clean] = newtonPaths(frame, 0, 0, false, null, null);
  assert.deepEqual(clean.marks, []);
  assert.equal(clean.extension, null);
  const [filtered] = newtonPaths(frame, 0, 0, true, [1, 1], null);
  assert.equal(filtered.extension, null);
  assert.equal(filtered.marks.length, 1);
  const [second] = newtonPaths(frame, 1, 1, true, [0, 0], [1, 0]);
  assert.deepEqual(second.start, frame.iterations[1].start);
  assert.equal(second.marks.length, 1);
  assert.equal(second.marks[0].selected, true);
});

test('a rejected final update has trial markers but introduces no new mesh pose', () => {
  const frame = drop({ maxTrials: 1 }).failure;
  assert.deepEqual(highlightBounds(frame, 0, 0), [0, 0]);
  const [path] = newtonPaths(frame, 0, 0, true, null, [0, 0]);
  assert.deepEqual(path.start, path.end);
  assert.deepEqual(newtonPose(frame, 1), path.start);
  assert.ok(path.extension);
  assert.equal(path.marks[0].accepted, false);
});
