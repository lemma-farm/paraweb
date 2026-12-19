import assert from 'node:assert/strict';
import test from 'node:test';
import { velocityAtTip, velocityTip } from '../playground/velocity-arrows.js';

test('the full velocity range fits the available canvas and preserves direction', () => {
  for (const [width, height] of [[320, 510], [780, 400]]) {
    const origin = [width * 0.26, height * 0.65];
    for (const base of [[0, 0], [1 / 512, -1 / 512], [1, 0], [-4, 2], [40, -415], [448 / Math.SQRT2, 448 / Math.SQRT2]]) {
      const expected = velocityTip(origin, base, 1, width, height);
      assert(expected[0] >= 6 - 1e-10 && expected[0] <= width - 6 + 1e-10);
      assert(expected[1] >= 6 - 1e-10 && expected[1] <= height - 6 + 1e-10);
      for (const multiplier of [1 / 8, 1, 32]) {
        const velocity = base.map(v => multiplier * v);
        const point = velocityTip(origin, velocity, multiplier, width, height);
        assert.deepEqual(point, expected);
        const restored = velocityAtTip(origin, point, multiplier, width, height);
        assert(restored.every((v, i) => Math.abs(v - velocity[i]) < 1e-8));
      }
    }
    const dragged = velocityAtTip(origin, [width * 4, origin[1]], 1, width, height);
    assert.deepEqual(dragged.map(Math.abs), [448, 0]);
    assert.deepEqual(velocityTip(origin, dragged, 1, width, height), [width - 6, origin[1]]);
  }
});

test('arrows can use the space beneath the inspector and stop at either covered edge', () => {
  const corner = {left: 600, bottom: 190};
  for (const [origin, vector, tip] of [
    [[300, 100], [448, 0], [594, 100]],
    [[700, 300], [0, 448], [700, 196]],
    [[300, 300], [448, 0], [794, 300]],
  ]) {
    assert.deepEqual(velocityTip(origin, vector, 1, 800, 400, corner), tip);
    const velocity = velocityAtTip(origin, tip, 1, 800, 400, corner);
    assert.deepEqual(velocity.map(Math.abs), vector);
  }
});
