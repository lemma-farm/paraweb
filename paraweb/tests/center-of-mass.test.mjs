import assert from 'node:assert/strict';
import test from 'node:test';
import { centerOfMass, centerOfMassWeights } from '../playground/center-of-mass.js';

function patch() {
  // Areas 1 and 2 give relative nodal masses (1, 3, 3, 2).
  return { rest: [[0, 0], [2, 0], [0, 1], [2, 2]], triangles: [[0, 1, 2], [1, 3, 2]] };
}

function near(actual, expected) {
  assert.ok(actual, 'Expected a finite result');
  assert.equal(actual.length, expected.length);
  expected.forEach((value, i) => assert.ok(Math.abs(actual[i] - value) < 1e-12,
    'Expected ' + value + ', got ' + actual[i]));
}

test('camera weights are the lumped masses of the rest triangles regardless of winding', () => {
  const mesh = patch();
  for (const reverse of [false, true]) {
    if (reverse) mesh.triangles[1].reverse();
    near(centerOfMassWeights(mesh), [1 / 9, 3 / 9, 3 / 9, 2 / 9]);
    near(centerOfMass(mesh, mesh.rest), [10 / 9, 7 / 9]);
  }
});

test('tracked position uses the same rest masses through translation and deformation', () => {
  const mesh = patch();
  const original = structuredClone(mesh);
  const weights = centerOfMassWeights(mesh);
  const deformed = [[0, 1], [3, 0], [1, 4], [2, 5]];
  const translated = deformed.map(([x, y]) => [x - 3.5, y + 7]);
  near(centerOfMass(mesh, deformed, weights), [16 / 9, 23 / 9]);
  near(centerOfMass(mesh, translated, weights), [16 / 9 - 3.5, 23 / 9 + 7]);
  assert.deepEqual(mesh, original);
});

test('isolated vertices and zero-area triangles carry no mass', () => {
  const mesh = patch();
  mesh.rest.push([4, 0], [-12, 100]);
  mesh.triangles.push([0, 1, 4]);
  near(centerOfMassWeights(mesh), [1 / 9, 3 / 9, 3 / 9, 2 / 9, 0, 0]);
  near(centerOfMass(mesh, mesh.rest), [10 / 9, 7 / 9]);
});

test('empty, massless, or invalid meshes have no trackable center', () => {
  for (const mesh of [
    { rest: [], triangles: [] },
    { rest: [[0, 0], [1, 0], [2, 0]], triangles: [[0, 1, 2]] },
    { rest: [[0, 0], [1, 0], [0, 1]], triangles: [[0, 1, 10]] },
    { rest: [[NaN, 0], [1, 0], [0, 1]], triangles: [[0, 1, 2]] },
  ]) {
    assert.equal(centerOfMassWeights(mesh), null);
    assert.equal(centerOfMass(mesh, mesh.rest), null);
  }
});

test('partial and nonfinite replay positions have no trackable center', () => {
  const mesh = patch();
  const points = structuredClone(mesh.rest);
  assert.equal(centerOfMass(mesh, points.slice(1)), null);
  points[2][1] = Infinity;
  assert.equal(centerOfMass(mesh, points), null);
});
