// Stable trace IDs shared with the batch generators.
export function traceKey(r, half=false) {
  if (r.key) return r.key;
  if (r.case) return [r.case,r.r,r.i,r.material].join('/');
  if (r.family==='focus') return ['focus',r.material,r.parameter,r.angle,r.aspect,r.subdivisions].join('_');
  if (r.family==='spin') return ['spin',r.material,r.parameter,r.q].join('_');
  if (r.name) return [r.name,r.mode,r.radius,r.i,r.material].join('-')+(half?'-half':'');
  return [r.shape,r.i,r.material,half?'r2':'r1'].join('-');
}

export function collection(r) {
  return r.case ? 'oblique' : r.name ? 'nearby' : r.key ? 'families' : r.family ? 'transfer' : 'survey';
}
