import assert from 'node:assert/strict';
import test from 'node:test';
import { fullArrowLength, vectorAtTip, vectorTip } from '../playground/velocity-arrows.js';

test('the full velocity range fits the available canvas and preserves direction', () => {
  for (const [width, height] of [[320, 510], [780, 400]]) {
    const origin = [width / 2, height / 2];
    const limit = fullArrowLength('velocity', width, height, 400);
    for (const base of [[0, 0], [1 / 512, -1 / 512], [1, 0], [-4, 2], [40, -415], [448 / Math.SQRT2, 448 / Math.SQRT2]]) {
      const expected = vectorTip(origin, base, 1, limit);
      assert(expected[0] >= 6 - 1e-10 && expected[0] <= width - 6 + 1e-10);
      assert(expected[1] >= 6 - 1e-10 && expected[1] <= height - 6 + 1e-10);
      for (const multiplier of [1 / 8, 1, 32]) {
        const velocity = base.map(v => multiplier * v);
        const point = vectorTip(origin, velocity, multiplier, limit);
        assert.deepEqual(point, expected);
        const restored = vectorAtTip(origin, point, multiplier, limit);
        assert(restored.every((v, i) => Math.abs(v - velocity[i]) < 1e-8));
      }
    }
    const dragged = vectorAtTip(origin, [width * 4, origin[1]], 1, limit);
    assert.deepEqual(dragged.map(Math.abs), [448, 0]);
    assert.deepEqual(vectorTip(origin, dragged, 1, limit), [origin[0] + Math.min(width, height) / 2 - 6, origin[1]]);
  }
});

test('panning translates each tip with its vertex and preserves the force inferred by dragging', () => {
  const limit = fullArrowLength('force', 600, 400, 180), vector = [36, -48], multiplier = 8;
  const tip = vectorTip([0, 0], vector, multiplier, limit);
  for (const origin of [[300, 100], [570, 360], [-30, -10]]) {
    const translated = tip.map((v, i) => v + origin[i]);
    assert.deepEqual(vectorTip(origin, vector, multiplier, limit), translated);
    const restored = vectorAtTip(origin, translated, multiplier, limit);
    assert(restored.every((v, i) => Math.abs(v - vector[i]) < 1e-10));
  }
});

test('force arrows scale with mesh zoom and the same mesh-space drag gives the same force', () => {
  const origin = [280, 160], force = [24, 32], multiplier = 2;
  for (const [width, height] of [[320, 510], [780, 400]]) {
    for (const pixelsPerUnit of [70, 140, 280]) {
      const length = fullArrowLength('force', width, height, pixelsPerUnit);
      assert.equal(length, pixelsPerUnit);
      const tip = vectorTip(origin, force, multiplier, length);
      const fraction = Math.log1p(20) / Math.log1p(448);
      const expected = [origin[0] + 0.6 * fraction * pixelsPerUnit, origin[1] - 0.8 * fraction * pixelsPerUnit];
      assert(tip.every((x, i) => Math.abs(x - expected[i]) < 1e-10));
      const restored = vectorAtTip(origin, expected, multiplier, length);
      assert(restored.every((x, i) => Math.abs(x - force[i]) < 1e-10));
    }
  }
});
