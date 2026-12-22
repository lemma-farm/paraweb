import assert from 'node:assert/strict';
import test from 'node:test';
import { velocityAtTip, velocityTip } from '../playground/velocity-arrows.js';

test('the full velocity range fits the available canvas and preserves direction', () => {
  for (const [width, height] of [[320, 510], [780, 400]]) {
    const origin = [width / 2, height / 2];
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
    assert.deepEqual(velocityTip(origin, dragged, 1, width, height), [origin[0] + Math.min(width, height) / 2 - 6, origin[1]]);
  }
});

test('panning translates each tip with its vertex and preserves the force inferred by dragging', () => {
  const size = [600, 400], vector = [36, -48], multiplier = 8;
  const tip = velocityTip([0, 0], vector, multiplier, ...size);
  for (const origin of [[300, 100], [570, 360], [-30, -10]]) {
    const translated = tip.map((v, i) => v + origin[i]);
    assert.deepEqual(velocityTip(origin, vector, multiplier, ...size), translated);
    const restored = velocityAtTip(origin, translated, multiplier, ...size);
    assert(restored.every((v, i) => Math.abs(v - vector[i]) < 1e-10));
  }
});
