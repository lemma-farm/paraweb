// Compare actual JS primitives. Object.is distinguishes signed zero. Traversing the
// trace preserves nulls and avoids rounding or flattening values through JSON.
export function compareTraces(a, b) {
  function difference(x, y, path) {
    if (Object.is(x, y)) return null;
    if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') {
      const show = (v) => (Object.is(v, -0) ? '-0' : String(v));
      return `${path} differs (${show(x)} / ${show(y)})`;
    }
    const keys = Object.keys(x);
    if (Array.isArray(x) !== Array.isArray(y) || keys.length !== Object.keys(y).length)
      return path + ' has different fields or lengths';
    for (const key of keys) {
      if (!Object.hasOwn(y, key)) return path + '.' + key + ' is missing';
      const diff = difference(x[key], y[key], path + '.' + key);
      if (diff) return diff;
    }
    return null;
  }
  const problem = difference(a, b, 'trace');
  return problem
    ? { equal: false, message: problem }
    : {
        equal: true,
        message: 'Exact match across all recorded steps, Newton iterations and line-search trials.',
      };
}
