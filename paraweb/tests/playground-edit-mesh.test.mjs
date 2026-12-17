import assert from 'node:assert/strict';
import test from 'node:test';
import {
  appendVertex,
  commitTriangle,
  removeTriangle,
  triangleAt,
} from '../playground/edit-mesh.js';

function blank() {
  return { rest: [], initial: [], velocities: [], pinned: [], triangles: [] };
}

test('adding a triangle reuses snapped IDs and commits new vertices atomically', () => {
  const mesh = blank();
  appendVertex(mesh, [0, 0]);
  assert.throws(
    () => commitTriangle(mesh, [0, [1, 0], [2, 0]]),
    /non-collinear/,
  );
  assert.equal(mesh.rest.length, 1);
  commitTriangle(mesh, [0, [0, 1], [1, 0]]);
  assert.equal(mesh.rest.length, 3);
  assert.deepEqual(mesh.initial, mesh.rest);
  assert.deepEqual(mesh.triangles, [[2, 1, 0]]);
  assert.throws(() => commitTriangle(mesh, [0, 2, 1]), /already exists/);
});

test('removing a face keeps shared nodes, separate drafts, pins and packed vectors indexed correctly', () => {
  const mesh = blank();
  commitTriangle(mesh, [
    [0, 0],
    [1, 0],
    [0, 1],
  ]);
  commitTriangle(mesh, [1, [1, 1], 2]);
  appendVertex(mesh, [3, 3]);
  mesh.pinned = [2];
  mesh.dragData = {
    initial: { 0: [1, 2], 3: [3, 4] },
    velocity: { 1: [5, 6] },
  };
  assert.equal(triangleAt(mesh, [0.2, 0.2]), 0);
  assert.equal(triangleAt(mesh, [2, 2]), -1);
  removeTriangle(mesh, 0);
  assert.deepEqual(mesh.rest, [
    [1, 0],
    [0, 1],
    [1, 1],
    [3, 3],
  ]);
  assert.deepEqual(mesh.triangles, [[0, 2, 1]]);
  assert.deepEqual(mesh.pinned, [1]);
  assert.deepEqual(mesh.dragData, {
    initial: { 2: [3, 4] },
    velocity: { 0: [5, 6] },
  });
  removeTriangle(mesh, 0);
  assert.deepEqual(mesh.rest, [[3, 3]]);
  assert.deepEqual(mesh.triangles, []);
  assert.equal(mesh.dragData, undefined);
});
