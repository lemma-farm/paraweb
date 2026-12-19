// The unscaled speed spans the positive E4M3FN range. Measure arrow
// length as a fraction of the available canvas in its actual direction.
export const maxDrawnSpeed = 448;
export const maxVelocityComponent = maxDrawnSpeed * 4096;
const padding = 6;
const logRange = Math.log1p(maxDrawnSpeed);

function distanceToEdge([x, y], dx, dy, width, height, corner) {
  function axisLimit(position, direction, size) {
    if (direction === 0) return Infinity;
    const edge = direction > 0 ? size - padding : padding;
    return (edge - position) / direction;
  }
  let limit = Math.min(axisLimit(x, dx, width), axisLimit(y, dy, height));
  // The desktop inspector covers the top-right corner of the board.
  if (corner) {
    if (dx > 0 && x <= corner.left) {
      const t = (corner.left - x) / dx;
      if (y + t * dy <= corner.bottom) limit = Math.min(limit, t - padding);
    }
    if (dy < 0 && y >= corner.bottom) {
      const t = (corner.bottom - y) / dy;
      if (x + t * dx >= corner.left) limit = Math.min(limit, t - padding);
    }
  }
  return Math.max(0, limit);
}

export function velocityTip(origin, velocity, multiplier, width, height, corner) {
  const speed = Math.hypot(...velocity);
  if (!speed) return origin;
  const dx = velocity[0] / speed;
  const dy = -velocity[1] / speed;
  const fraction = Math.log1p(Math.min(maxDrawnSpeed, speed / multiplier)) / logRange;
  const length = fraction * distanceToEdge(origin, dx, dy, width, height, corner);
  return [origin[0] + dx * length, origin[1] + dy * length];
}

export function velocityAtTip(origin, tip, multiplier, width, height, corner) {
  const x = tip[0] - origin[0], y = tip[1] - origin[1];
  const distance = Math.hypot(x, y);
  if (!distance) return [0, 0];
  const dx = x / distance, dy = y / distance;
  const limit = distanceToEdge(origin, dx, dy, width, height, corner);
  if (!limit) return [0, 0];
  const fraction = Math.min(1, distance / limit);
  const speed = (fraction === 1 ? maxDrawnSpeed : Math.expm1(fraction * logRange)) * multiplier;
  return [dx * speed, -dy * speed];
}
