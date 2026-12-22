// At 1× the full arrow represents the largest finite E4M3FN magnitude.
export const maxDrawnSpeed = 448;
export const maxVectorComponent = maxDrawnSpeed * 4096;
export function vectorMultiplier(scene, mode) {
  if (mode === 'force') return scene.forceMultiplier ?? 1;
  return mode === 'velocity' ? scene.velocityMultiplier ?? 1 : 1;
}

const padding = 6;
const logRange = Math.log1p(maxDrawnSpeed);

// A full force arrow spans one mesh unit. Velocity uses the drawing area.
export function fullArrowLength(mode, width, height, pixelsPerUnit) {
  if (mode === 'force') return pixelsPerUnit;
  return Math.max(0, Math.min(width, height) / 2 - padding);
}

export function vectorTip(origin, vector, multiplier, maxLength) {
  const speed = Math.hypot(...vector);
  if (!speed) return origin;
  const dx = vector[0] / speed;
  const dy = -vector[1] / speed;
  const fraction = Math.log1p(Math.min(maxDrawnSpeed, speed / multiplier)) / logRange;
  const length = fraction * maxLength;
  return [origin[0] + dx * length, origin[1] + dy * length];
}

export function vectorAtTip(origin, tip, multiplier, maxLength) {
  const x = tip[0] - origin[0], y = tip[1] - origin[1];
  const distance = Math.hypot(x, y);
  if (!distance) return [0, 0];
  const dx = x / distance, dy = y / distance;
  if (!maxLength) return [0, 0];
  const fraction = Math.min(1, distance / maxLength);
  const speed = (fraction === 1 ? maxDrawnSpeed : Math.expm1(fraction * logRange)) * multiplier;
  return [dx * speed, -dy * speed];
}
