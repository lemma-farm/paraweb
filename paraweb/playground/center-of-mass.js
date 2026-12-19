// For constant density and thickness each P1 triangle contributes a third of its
// rest mass to each vertex. The common factors cancel when normalizing.
export function centerOfMassWeights({ rest, triangles }) {
  const weights = new Float64Array(rest.length);
  for (const triangle of triangles) {
    if (!Array.isArray(triangle) || triangle.length !== 3 ||
        !triangle.every(i => Number.isInteger(i) && i >= 0 && i < rest.length)) return null;
    const [a, b, c] = triangle.map(i => rest[i]);
    if (![a, b, c].every(p => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1]))) return null;
    const area2 = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
    for (const i of triangle) weights[i] += area2;
  }
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (!(total > 0) || !Number.isFinite(total)) return null;
  return weights.map(w => w / total);
}

export function centerOfMass(scene, positions, weights = centerOfMassWeights(scene)) {
  if (!weights || positions?.length !== weights.length) return null;
  let x = 0, y = 0;
  for (let i = 0; i < weights.length; i++) {
    if (weights[i] === 0) continue;
    const p = positions[i];
    if (!Number.isFinite(p?.[0]) || !Number.isFinite(p?.[1])) return null;
    x += weights[i] * p[0];
    y += weights[i] * p[1];
  }
  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
}
