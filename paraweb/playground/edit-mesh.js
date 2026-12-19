export function appendVertex(scene, point) {
  const index = scene.rest.length;
  scene.rest.push([...point]);
  scene.initial.push([...point]);
  scene.velocities.push([0, 0]);
  scene.forces?.push([0, 0]);
  return index;
}

function signedArea2(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

export function triangleAt(scene, point) {
  return scene.triangles.findIndex((indices) => {
    const [a, b, c] = indices.map((i) => scene.rest[i]);
    if (Math.abs(signedArea2(a, b, c)) < 1e-10) return false;
    const signs = [
      signedArea2(a, b, point),
      signedArea2(b, c, point),
      signedArea2(c, a, point),
    ];
    return signs.every((v) => v >= 0) || signs.every((v) => v <= 0);
  });
}

// Pending corners hold either an existing vertex index or a new world position.
// Validate all three before allocating vertices so a cancelled face leaves no debris.
export function commitTriangle(scene, corners) {
  const points = corners.map((c) => (Array.isArray(c) ? c : scene.rest[c]));
  const area = signedArea2(...points);
  if (Math.abs(area) < 1e-10)
    throw Error('Choose three non-collinear corners.');
  if (scene.triangles.some((t) => t.every((i) => corners.includes(i))))
    throw Error('This triangle already exists.');
  if (
    scene.triangles.length >= 40 ||
    scene.rest.length + corners.filter(Array.isArray).length > 24
  )
    throw Error('A scene supports up to 24 vertices and 40 triangles.');
  const indices = corners.map((c) =>
    Array.isArray(c) ? appendVertex(scene, c) : c,
  );
  if (area < 0) indices.reverse();
  scene.triangles.push(indices);
  return indices;
}

export function deleteVertices(scene, indices) {
  const removed = new Set(indices);
  const oldToNew = new Map();
  scene.rest.forEach((_, i) => {
    if (!removed.has(i)) oldToNew.set(i, oldToNew.size);
  });
  for (const key of ['rest', 'initial', 'velocities'])
    scene[key] = scene[key].filter((_, i) => !removed.has(i));
  if (scene.forces) scene.forces = scene.forces.filter((_, i) => !removed.has(i));
  for (const key of ['initial', 'velocity', 'force']) {
    const group = scene.dragData?.[key];
    if (!group) continue;
    const keep = Object.entries(group).filter(([i]) => oldToNew.has(Number(i)));
    if (keep.length)
      scene.dragData[key] = Object.fromEntries(
        keep.map(([i, value]) => [oldToNew.get(Number(i)), value]),
      );
    else delete scene.dragData[key];
  }
  if (scene.dragData && !Object.keys(scene.dragData).length)
    delete scene.dragData;
  scene.triangles = scene.triangles
    .filter((t) => t.every((i) => !removed.has(i)))
    .map((t) => t.map((i) => oldToNew.get(i)));
  scene.pinned = scene.pinned
    .filter((i) => !removed.has(i))
    .map((i) => oldToNew.get(i));
  return oldToNew;
}

export function removeTriangle(scene, index) {
  const [triangle] = scene.triangles.splice(index, 1);
  const retained = new Set(scene.triangles.flat());
  return deleteVertices(
    scene,
    triangle.filter((i) => !retained.has(i)),
  );
}
