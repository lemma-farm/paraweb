import assert from 'node:assert/strict';
import test from 'node:test';
import { createBoard } from '../playground/board.js';

test('a failed Newton replay preserves a wide camera and fits the accepted mesh', t => {
  globalThis.ResizeObserver = class { observe() {} };
  globalThis.window = {devicePixelRatio: 1};
  t.after(() => {
    delete globalThis.ResizeObserver;
    delete globalThis.window;
  });
  const scene = { rest: [[-1, 0], [1, 0], [0, 1]], triangles: [[0, 1, 2]], pinned: [], params: {} };
  scene.initial = scene.rest;
  const path = { start: scene.rest, end: scene.initial, extension: [[-4e8, 1.8e9], [1, 0], [0, 1]], marks: [] };
  const state = { scene, points: scene.initial, picks: [], result: {steps: []}, mode: 'replay', paths: [path] };
  const context = new Proxy({}, {get: () => () => {}});
  const board = createBoard({clientWidth: 800, clientHeight: 450, getContext: () => context, addEventListener() {}}, () => state);
  const wide = [-193054162.11898386, 906427576.5915865, 4450922081.933548];
  assert(board.restoreCamera(wide));
  board.zoom(0.5);
  assert.deepEqual(board.getCamera(), [wide[0], wide[1], wide[2] / 2]);
  board.zoom(2);
  assert.deepEqual(board.getCamera(), wide);
  board.fit();
  assert.deepEqual(board.getCamera(), [0, 0.5, 2.64]);
  state.result.steps.push({positions: [[Infinity, NaN]]});
  board.fit();
  assert.deepEqual(board.getCamera(), [0, 0.5, 2.64]);
  assert(board.restoreCamera(board.getCamera()));
});

test('tracking follows a replay pose, preserves a shared pan offset and releases the camera in place', t => {
  globalThis.ResizeObserver = class { observe() {} };
  globalThis.window = {devicePixelRatio: 1};
  t.after(() => {
    delete globalThis.ResizeObserver;
    delete globalThis.window;
  });
  const scene = { rest: [[0, 0], [3, 0], [0, 3]], triangles: [[0, 1, 2]], pinned: [], params: {} };
  scene.initial = scene.rest;
  const state = { scene, points: scene.rest, mode: 'replay', picks: [], paths: [], focus: null };
  const ctx = new Proxy({}, {get: () => () => {}});
  const board = createBoard({clientWidth: 800, clientHeight: 450, getContext: () => ctx, addEventListener() {}}, () => state);
  assert(board.restoreCamera([7, -4, 6]));
  state.focus = [1, 1];
  board.draw();
  assert.deepEqual(board.getCamera(), [1, 1, 6]);

  // A tracked link stores the absolute camera after panning.
  assert(board.restoreCamera([3, -1, 6]));
  state.focus = [5, 3];
  board.zoom(0.5);
  assert.deepEqual(board.getCamera(), [7, 1, 3]);
  board.draw();
  assert.deepEqual(board.getCamera(), [7, 1, 3]);
  state.focus = null;
  board.draw();
  assert.deepEqual(board.getCamera(), [7, 1, 3]);
});
