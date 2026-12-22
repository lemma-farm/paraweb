// At 1× the full arrow represents the largest finite E4M3FN magnitude.
export const maxDrawnSpeed = 448;
export const maxVectorComponent = maxDrawnSpeed * 4096;
export function vectorMultiplier(scene, mode) {
  if (mode === 'force') return scene.forceMultiplier ?? 1;
  return mode === 'velocity' ? scene.velocityMultiplier ?? 1 : 1;
}

const padding = 6;
const logRange = Math.log1p(maxDrawnSpeed);

// A pan translates a glyph. Its scale depends only on the drawing area's size.
function fullArrowLength(width, height) {
  return Math.max(0, Math.min(width, height) / 2 - padding);
}

export function velocityTip(origin, velocity, multiplier, width, height) {
  const speed = Math.hypot(...velocity);
  if (!speed) return origin;
  const dx = velocity[0] / speed;
  const dy = -velocity[1] / speed;
  const fraction = Math.log1p(Math.min(maxDrawnSpeed, speed / multiplier)) / logRange;
  const length = fraction * fullArrowLength(width, height);
  return [origin[0] + dx * length, origin[1] + dy * length];
}

export function velocityAtTip(origin, tip, multiplier, width, height) {
  const x = tip[0] - origin[0], y = tip[1] - origin[1];
  const distance = Math.hypot(x, y);
  if (!distance) return [0, 0];
  const dx = x / distance, dy = y / distance;
  const limit = fullArrowLength(width, height);
  if (!limit) return [0, 0];
  const fraction = Math.min(1, distance / limit);
  const speed = (fraction === 1 ? maxDrawnSpeed : Math.expm1(fraction * logRange)) * multiplier;
  return [dx * speed, -dy * speed];
}
