// Small-mesh, frictionless 2D incremental potential contact. Unit sheet thickness.
// All derivatives below are evaluated in world coordinates. Linear solves omit pinned DOFs.
const cross = (a, b, c, d) => a * d - b * c;
const pairs = (x) => Array.from({ length: x.length / 2 }, (_, i) => [x[2 * i], x[2 * i + 1]]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const area2 = (x, a, b, c) =>
  cross(x[2 * b] - x[2 * a], x[2 * b + 1] - x[2 * a + 1], x[2 * c] - x[2 * a], x[2 * c + 1] - x[2 * a + 1]);

function geometry(scene) {
  const { rest, initial, velocities, triangles, pinned } = scene;
  if (scene.params.logPenalty !== undefined && !['balanced-squared-strain', 'squared-strain-neg-log'].includes(scene.params.logPenalty))
    throw new Error('Unknown elastic material.');
  const params = { armijo: 1e-4, shrink: 0.5, maxTrials: 40, ...scene.params };
  params.selfCollision ??= true;
  const n = rest.length;
  for (const array of [rest, initial, velocities]) {
    if (array.length !== n || !array.every((v) => v.length === 2 && v.every(Number.isFinite))) {
      throw new Error('Every vertex needs finite rest and initial coordinates and a velocity.');
    }
  }
  if (scene.forces !== undefined && (!Array.isArray(scene.forces) || scene.forces.length !== n ||
      !scene.forces.every(v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite))))
    throw new Error('Each vertex needs a finite two-component force.');
  if (!triangles.length || n < 3) throw new Error('Add at least one triangle.');
  for (const key of [
    'dt',
    'steps',
    'young',
    'poisson',
    'density',
    'gravity',
    'groundY',
    'dHat',
    'kappa',
    'maxNewton',
    'tolerance',
  ]) {
    if (!Number.isFinite(params[key])) throw new Error('Invalid parameter: ' + key);
  }
  for (const key of ['dt', 'steps', 'young', 'density', 'dHat', 'kappa', 'maxNewton', 'tolerance']) {
    if (params[key] <= 0) throw new Error(key + ' must be positive.');
  }
  if (
    !Number.isInteger(params.steps) ||
    !Number.isInteger(params.maxNewton) ||
    params.poisson < 0 ||
    params.poisson >= 0.5
  )
    throw new Error('Use integer iteration counts and a Poisson ratio in [0, 0.5).');
  if (!Number.isFinite(params.armijo) || params.armijo < 1e-6 || params.armijo > 0.25)
    throw new Error('Armijo coefficient must be between 0.000001 and 0.25.');
  if (!Number.isFinite(params.shrink) || params.shrink < 0.1 || params.shrink > 0.9)
    throw new Error('Backtracking factor must be between 0.1 and 0.9.');
  if (!Number.isInteger(params.maxTrials) || params.maxTrials < 1 || params.maxTrials > 40)
    throw new Error('Select between 1 and 40 line-search trials.');
  if (pinned.some((i) => !Number.isInteger(i) || i < 0 || i >= n)) throw new Error('Invalid pinned vertex.');
  const fixed = new Set(pinned);
  const free = Array.from({ length: 2 * n }, (_, i) => i).filter((i) => !fixed.has(i >> 1));
  const mass = new Float64Array(n);
  const edges = new Map();
  const elements = [];
  const triangleKeys = new Set();
  for (const ids of triangles) {
    if (
      ids.length !== 3 ||
      new Set(ids).size !== 3 ||
      ids.some((i) => !Number.isInteger(i) || i < 0 || i >= n)
    ) {
      throw new Error('A triangle must reference three distinct vertices.');
    }
    const key = ids
      .slice()
      .sort((i, j) => i - j)
      .join(',');
    if (triangleKeys.has(key)) throw new Error('Remove the duplicate triangle.');
    triangleKeys.add(key);
    const [a, b, c] = ids.map((i) => rest[i]);
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      vx = c[0] - a[0],
      vy = c[1] - a[1];
    const det = cross(ux, uy, vx, vy);
    if (Math.abs(det) <= 1e-12) throw new Error('A rest triangle has zero or near-zero area.');
    const area = Math.abs(det) / 2;
    const gx = [(uy - vy) / det, vy / det, -uy / det],
      gy = [(vx - ux) / det, -vx / det, ux / det];
    const dofs = ids.flatMap((i) => [2 * i, 2 * i + 1]);
    elements.push({ ids, area, det, gx, gy, dofs });
    ids.forEach((v, i) => {
      mass[v] += (params.density * area) / 3;
      const w = ids[(i + 1) % 3];
      const id = Math.min(v, w) * n + Math.max(v, w);
      const edge = edges.get(id) ?? { a: v, b: w, uses: 0 };
      if (++edge.uses > 2) throw new Error('Only manifold triangle edges are supported.');
      edges.set(id, edge);
    });
  }
  if (mass.some((m) => m === 0)) throw new Error('Include every vertex in a triangle before running.');
  const candidates = [];
  if (params.selfCollision) {
    const boundary = [...edges.values()].filter((e) => e.uses === 1);
    const vertices = new Set(boundary.flatMap((e) => [e.a, e.b]));
    for (const p of vertices)
      for (const { a, b } of boundary) {
        if (p !== a && p !== b) candidates.push([p, a, b]);
      }
  }
  const loads = new Float64Array(2 * n);
  for (const i of free) {
    loads[i] = scene.forces?.[i >> 1]?.[i % 2] ?? 0;
    if (params.statics && i % 2) loads[i] -= mass[i >> 1] * params.gravity;
  }
  return { params, mass, elements, candidates, free, n, loads, rest: Float64Array.from(rest.flat()) };
}

function checkLayout(x, model, name) {
  for (const { ids, det } of model.elements) {
    if (area2(x, ...ids) / det <= 1e-10) throw new Error(name + ' has an inverted or degenerate triangle.');
  }
  if (!model.params.selfCollision) return;
  // Separating-axis test: touching along mesh seams is allowed, overlapping interiors are not.
  for (let i = 0; i < model.elements.length; ++i)
    for (let j = 0; j < i; ++j) {
      const A = model.elements[i].ids,
        B = model.elements[j].ids;
      const separated = [A, B].some((ids) =>
        ids.some((p, k) => {
          const q = ids[(k + 1) % 3];
          const nx = x[2 * q + 1] - x[2 * p + 1],
            ny = x[2 * p] - x[2 * q];
          const project = (v) => nx * (x[2 * v] - x[2 * p]) + ny * (x[2 * v + 1] - x[2 * p + 1]);
          const u = A.map(project),
            v = B.map(project);
          return Math.max(...u) <= Math.min(...v) || Math.max(...v) <= Math.min(...u);
        }),
      );
      if (!separated) throw new Error(name + ' has overlapping triangles.');
    }
}

// C2 IPC barrier on normalized squared distance q / h². Scale by h² so
// stiffness multiplies a quantity with units of length squared.
function barrier(q, h2, stiffness) {
  const s = q / h2, z = s - 1, l = Math.log(s);
  const ratio = 1 / s;
  // Match IPC Toolkit's scalar barrier(d, 1) and its first two derivatives,
  // including evaluation order. The native backend calls the original C++ functions.
  return [
    (stiffness * h2) * (-(z * z) * l),
    stiffness * ((1 - s) * (2 * l - ratio + 1)),
    (stiffness / h2) * ((ratio + 2) * ratio - 2 * l - 3),
  ];
}

function distance(x, p, a, b) {
  const ex = x[2 * b] - x[2 * a],
    ey = x[2 * b + 1] - x[2 * a + 1];
  const ax = x[2 * p] - x[2 * a],
    ay = x[2 * p + 1] - x[2 * a + 1];
  const len = ex * ex + ey * ey;
  const t = len ? clamp01((ax * ex + ay * ey) / len) : 0;
  const rx = ax - t * ex,
    ry = ay - t * ey;
  return { ex, ey, len, t, rx, ry, q: rx * rx + ry * ry };
}

// Differentiate S = FᵀF − I along each nodal displacement. A symmetric
// off-diagonal entry occurs twice in the Frobenius inner product.
function squaredStrainEnergy(a, b, c, d, J, logJ, mu, logPenalty, w, gx, gy, dofs, g, H) {
  const xx = a * a + c * c - 1, xy = a * b + c * d, yy = b * b + d * d - 1;
  const traceWeight = logPenalty === 'balanced-squared-strain' ? mu / 2 : 0;
  const energy = w * (xx * xx + 2 * xy * xy + yy * yy + traceWeight * (xx + yy) - mu * logJ);
  if (!g) return energy;
  const strain = [], logDet = [];
  for (let r = 0; r < 6; r++) {
    const i = r >> 1, x = gx[i], y = gy[i];
    const fx = r % 2 ? c : a, fy = r % 2 ? d : b;
    const dxx = 2 * fx * x, dxy = fx * y + fy * x, dyy = 2 * fy * y;
    strain.push([dxx, dxy, dyy]);
    logDet.push((r % 2 ? a * y - b * x : d * x - c * y) / J);
    g[dofs[r]] += w * (2 * (xx * dxx + 2 * xy * dxy + yy * dyy) + traceWeight * (dxx + dyy) - mu * logDet[r]);
  }
  for (let r = 0; r < 6; r++) {
    const i = r >> 1, [rx, rxy, ry] = strain[r];
    for (let s = 0; s < 6; s++) {
      const j = s >> 1, [sx, sxy, sy] = strain[s];
      const curvature = (r % 2 === s % 2)
        ? gx[i] * (xx * gx[j] + xy * gy[j]) + gy[i] * (xy * gx[j] + yy * gy[j]) : 0;
      // d² log(det F)[A,B] = −tr(F⁻¹ A F⁻¹ B).
      const logH = -logDet[2 * i + s % 2] * logDet[2 * j + r % 2];
      const traceH = r % 2 === s % 2 ? 2 * (gx[i] * gx[j] + gy[i] * gy[j]) : 0;
      H[dofs[r]][dofs[s]] += w * (2 * (rx * sx + 2 * rxy * sxy + ry * sy) + 4 * curvature + traceWeight * traceH - mu * logH);
    }
  }
  return energy;
}

// In statics the physical potential is unscaled. Backward Euler scales it by dt² and adds inertia.
// g and H are the gradient and Hessian of this same scalar incremental potential.
function evaluate(x, predicted, model, derivatives) {
  const { params: p, mass, elements, candidates, n, loads, rest } = model;
  const loadScale = p.statics ? 1 : p.dt * p.dt;
  const g = derivatives ? new Float64Array(2 * n) : null;
  const H = derivatives ? Array.from({ length: 2 * n }, () => new Float64Array(2 * n)) : null;
  let energy = 0;
  for (let i = 0; i < 2 * n; ++i) {
    const m = p.statics ? 0 : mass[i >> 1],
      delta = x[i] - predicted[i];
    energy += 0.5 * m * delta * delta;
    // A constant world-space force does work on displacement from the rest mesh.
    if (loads[i]) energy -= loadScale * loads[i] * (x[i] - rest[i]);
    if (g) {
      g[i] = m * delta - loadScale * loads[i];
      H[i][i] = m;
    }
  }
  const mu = p.young / (2 * (1 + p.poisson)),
    lambda = (2 * mu * p.poisson) / (1 - 2 * p.poisson);
  for (const { area, gx, gy, dofs } of elements) {
    let a = 0,
      b = 0,
      c = 0,
      d = 0;
    // F = Ds Dm^-1. Use deformed edge differences to cancel rigid translations.
    for (let i = 1; i < 3; i++) {
      const edgeX = x[dofs[2 * i]] - x[dofs[0]];
      const edgeY = x[dofs[2 * i + 1]] - x[dofs[1]];
      a += edgeX * gx[i];
      b += edgeX * gy[i];
      c += edgeY * gx[i];
      d += edgeY * gy[i];
    }
    const J = a * d - b * c;
    if (!(J > 0)) return { energy: Infinity };
    const logJ = Math.log(J),
      w = p.statics ? area : area * p.dt * p.dt;
    if (p.logPenalty) {
      energy += squaredStrainEnergy(a, b, c, d, J, logJ, mu, p.logPenalty, w, gx, gy, dofs, g, H);
      continue;
    }
    // ||F||² - 2 det(F) = (a - d)² + (b + c)², including for large rotations.
    const shear = 0.5 * ((a - d) ** 2 + (b + c) ** 2);
    const density = mu * (shear + (J - 1 - logJ)) + 0.5 * lambda * logJ * logJ;
    energy += w * density;
    if (!g) continue;
    const L = (lambda * logJ - mu) / J,
      L2 = (lambda + mu - lambda * logJ) / (J * J);
    const dJ = gx.flatMap((v, i) => [d * v - c * gy[i], a * gy[i] - b * v]);
    for (let r = 0; r < 6; r++) {
      const i = r >> 1,
        y = r % 2;
      const Fgrad = y ? c * gx[i] + d * gy[i] : a * gx[i] + b * gy[i];
      g[dofs[r]] += w * (mu * Fgrad + L * dJ[r]);
      for (let s = 0; s < 6; s++) {
        const j = s >> 1;
        const material =
          y === s % 2
            ? mu * (gx[i] * gx[j] + gy[i] * gy[j])
            : L * (y ? -1 : 1) * cross(gx[i], gy[i], gx[j], gy[j]);
        H[dofs[r]][dofs[s]] += w * (material + L2 * dJ[r] * dJ[s]);
      }
    }
  }
  const h2 = p.dHat * p.dHat,
    stiffness = p.statics ? p.kappa : p.kappa * p.dt * p.dt;
  if (p.collision !== false) {
    for (let i = 1; i < 2 * n; i += 2) {
      const gap = x[i] - p.groundY;
      if (!(gap > 0)) return { energy: Infinity };
      if (gap >= p.dHat) continue;
      const [v, d1, d2] = barrier(gap * gap, h2, stiffness);
      energy += v;
      if (g) {
        g[i] += 2 * gap * d1;
        H[i][i] += 4 * gap * gap * d2 + 2 * d1;
      }
    }
  }
  for (const [v, a, b] of candidates) {
    const { ex, ey, len, t, rx, ry, q } = distance(x, v, a, b);
    if (q >= h2) continue;
    if (!(q > 0)) return { energy: Infinity };
    // Each nonincident boundary vertex/edge pair contributes one barrier.
    // At an endpoint the closest point's barycentric coordinate is fixed.
    // In the interior, eliminate its tangential derivative by a Schur complement.
    const interior = t > 0 && t < 1;
    const [value, d1, d2] = barrier(q, h2, stiffness);
    energy += value;
    if (!g) continue;
    const ids = [2 * v, 2 * v + 1, 2 * a, 2 * a + 1, 2 * b, 2 * b + 1];
    const weights = [1, t - 1, -t],
      slopes = [0, 1, -1];
    const dq = weights.flatMap((w) => [2 * w * rx, 2 * w * ry]);
    const mixed = weights.flatMap((w, i) => [2 * (slopes[i] * rx - w * ex), 2 * (slopes[i] * ry - w * ey)]);
    for (let r = 0; r < 6; r++) {
      g[ids[r]] += d1 * dq[r];
      for (let s = 0; s < 6; s++) {
        const isotropic = r % 2 === s % 2 ? 2 * weights[r >> 1] * weights[s >> 1] : 0;
        const curvature = isotropic - (interior ? (mixed[r] * mixed[s]) / (2 * len) : 0);
        H[ids[r]][ids[s]] += d2 * dq[r] * dq[s] + d1 * curvature;
      }
    }
  }
  return { energy, g, H };
}

// Every point of the moving segment has relative speed bounded by the maximum
// relative endpoint speed. Advancing by less than distance / speed cannot cross it.
function segmentTrajectoryClear(x, dx, alpha, p, a, b) {
  const relative = (i) => [dx[2 * i] - dx[2 * p], dx[2 * i + 1] - dx[2 * p + 1]];
  const [vax, vay] = relative(a),
    [vbx, vby] = relative(b);
  const speed = Math.max(Math.hypot(vax, vay), Math.hypot(vbx, vby));
  if (!speed) return true;
  let time = 0;
  for (let k = 0; k < 64; ++k) {
    const ax = x[2 * a] - x[2 * p] + time * vax,
      ay = x[2 * a + 1] - x[2 * p + 1] + time * vay;
    const bx = x[2 * b] - x[2 * p] + time * vbx,
      by = x[2 * b + 1] - x[2 * p + 1] + time * vby;
    const ex = bx - ax,
      ey = by - ay,
      l2 = ex * ex + ey * ey;
    const t = l2 ? clamp01(-(ax * ex + ay * ey) / l2) : 0;
    const gap = Math.hypot(ax + t * ex, ay + t * ey);
    const safe = (0.9 * gap) / speed;
    if (safe >= alpha - time) return true;
    if (time + safe <= time) return false;
    time += safe;
  }
  return false;
}

function pathObstruction(x, dx, alpha, model) {
  for (const {
    ids: [a, b, c],
    det,
  } of model.elements) {
    // J(t) = constant + linear*t + quadratic*t². Test its minimum over the entire interval.
    const C = area2(x, a, b, c) / det,
      A = area2(dx, a, b, c) / det;
    const B =
      (cross(
        dx[2 * b] - dx[2 * a],
        dx[2 * b + 1] - dx[2 * a + 1],
        x[2 * c] - x[2 * a],
        x[2 * c + 1] - x[2 * a + 1],
      ) +
        cross(
          x[2 * b] - x[2 * a],
          x[2 * b + 1] - x[2 * a + 1],
          dx[2 * c] - dx[2 * a],
          dx[2 * c + 1] - dx[2 * a + 1],
        )) /
      det;
    const minimumAt = A > 0 ? Math.max(0, Math.min(alpha, -B / (2 * A))) : alpha;
    if (C + minimumAt * (B + minimumAt * A) <= 1e-10) return 'Triangle inversion';
  }
  if (model.params.collision !== false) {
    for (let i = 1; i < x.length; i += 2) {
      if (x[i] + alpha * dx[i] <= model.params.groundY) return 'Ground contact';
    }
  }
  for (const [p, a, b] of model.candidates) {
    if (!segmentTrajectoryClear(x, dx, alpha, p, a, b)) return 'Continuous contact bound';
  }
  return null;
}

// A diagonal shift restores positive definiteness when a strained element or
// contact term has negative curvature. Retain the actual solved direction for replay.
function newtonDirection(g, H, free) {
  const n = free.length,
    scale = Math.max(1, ...free.map((i) => Math.abs(H[i][i])));
  let shift = 0;
  for (let attempt = 0; attempt < 20; attempt++) {
    const L = Array.from({ length: n }, () => new Float64Array(n));
    let ok = true;
    for (let i = 0; i < n && ok; i++)
      for (let j = 0; j <= i; j++) {
        let v = H[free[i]][free[j]];
        for (let k = 0; k < j; k++) v -= L[i][k] * L[j][k];
        if (i === j) {
          v += shift;
          if (!(v > 0) || !Number.isFinite(v)) {
            ok = false;
            break;
          }
          L[i][j] = Math.sqrt(v);
        } else L[i][j] = v / L[j][j];
      }
    if (ok) {
      const y = new Float64Array(n),
        direction = new Float64Array(g.length);
      for (let i = 0; i < n; i++) {
        let v = -g[free[i]];
        for (let j = 0; j < i; j++) v -= L[i][j] * y[j];
        y[i] = v / L[i][i];
      }
      for (let i = n - 1; i >= 0; i--) {
        let v = y[i];
        for (let j = i + 1; j < n; j++) v -= L[j][i] * direction[free[j]];
        direction[free[i]] = v / L[i][i];
      }
      return { direction, shift };
    }
    shift = shift ? shift * 10 : scale * 1e-8;
  }
  return null;
}

// A negative probe index denotes ordinary backtracking.
export function trialRecord(alpha, value, obstruction, armijoOK, probe = -1) {
  let reason;
  if (probe < 0) reason = obstruction ?? (armijoOK ? 'Armijo accepted' : 'Insufficient decrease');
  else {
    reason = ['Armijo candidate', 'refinement lower', 'refinement upper', 'refinement outward'][probe];
    if (obstruction) reason += ': invalid';
    else if (!Number.isFinite(value)) reason += ': nonfinite energy';
    else if (!armijoOK) reason += ': insufficient decrease';
  }
  return { alpha, accepted: armijoOK, reason, energy: Number.isFinite(value) ? value : null };
}

// Keep the initial spacing when checking for a better point beyond the winner.
// Zero is an energy anchor only. Previously rejected steps can bound the search.
function refineStep(trials, baseline, upper, energy, tryStep) {
  baseline.reason = 'Armijo candidate';
  const zero = { alpha: 0, energy, accepted: false };
  const bound = upper ?? baseline.alpha;
  function sample(alpha, probe) {
    if (alpha === 0) return zero;
    const known = trials.find(t => Math.abs(alpha - t.alpha) <= 8 * Number.EPSILON * Math.max(alpha, t.alpha));
    if (known) return known;
    const t = tryStep(alpha, probe);
    trials.push(t);
    return t;
  }
  const lower = sample(baseline.alpha / 2, 1);
  let best = lower.accepted && lower.energy < baseline.energy ? lower : baseline;
  if (upper !== null) {
    const right = sample((baseline.alpha + upper) / 2, 2);
    if (right.accepted && right.energy < best.energy) best = right;
  }
  let left = zero, right = null;
  for (const t of trials) {
    if (t.alpha < best.alpha && t.alpha > left.alpha) left = t;
    if (t.alpha <= bound && t.alpha > best.alpha && (!right || t.alpha < right.alpha)) right = t;
  }
  const leftEnergy = left.energy ?? Infinity, rightEnergy = right?.energy ?? Infinity;
  const preferRight = right && (rightEnergy < leftEnergy ||
    (rightEnergy === leftEnergy && right.accepted && !left.accepted));
  const delta = best.alpha - (preferRight ? right.alpha : left.alpha);
  for (;;) {
    const alpha = Math.min(bound, Math.max(0, best.alpha + delta));
    const next = sample(alpha, 3);
    if (!next.accepted || next.energy >= best.energy) break;
    best = next;
  }
  for (const t of trials) t.accepted = t === best;
  return best;
}

function solveStep(previous, velocity, model) {
  const { params: p, free } = model;
  const predicted = previous.slice();
  if (!p.statics) {
    for (const i of free) predicted[i] += p.dt * velocity[i] - (i % 2 ? p.dt * p.dt * p.gravity : 0);
  }
  let x = previous.slice();
  const iterations = [];
  const result = (converged, reason, residual) => ({
    positions: pairs(x),
    iterations,
    converged,
    reason,
    residual,
  });
  for (let it = 0; it <= p.maxNewton; it++) {
    const { energy, g, H } = evaluate(x, predicted, model, true);
    if (!Number.isFinite(energy) || !g) return result(false, 'Nonfinite incremental potential', null);
    const residual = Math.max(0, ...free.map((i) => Math.abs(g[i])));
    if (residual <= p.tolerance) return result(true, 'Residual tolerance reached', residual);
    if (it === p.maxNewton) return result(false, 'Newton iteration limit reached', residual);
    const solved = newtonDirection(g, H, free);
    if (!solved) return result(false, 'Could not factor the Newton system', residual);
    const { direction, shift } = solved,
      slope = dot(g, direction);
    if (!Number.isFinite(slope) || slope >= 0)
      return result(false, 'Could not obtain a descent direction', residual);
    const trials = [];
    iterations.push({ start: pairs(x), direction: pairs(direction), trials, energy, residual, shift, slope });
    function tryStep(alpha, probe) {
      const obstruction = pathObstruction(x, direction, alpha, model);
      const value = obstruction ? NaN : evaluate(x.map((v, i) => v + alpha * direction[i]), predicted, model, false).energy;
      const armijoOK = Number.isFinite(value) && value <= energy + alpha * (p.armijo * slope);
      return trialRecord(alpha, value, obstruction, armijoOK, probe);
    }
    let accepted = false, upper = null;
    for (let backtrack = 0, alpha = 1; backtrack < p.maxTrials; backtrack++, alpha *= p.shrink) {
      const baseline = tryStep(alpha, -1);
      trials.push(baseline);
      if (!baseline.accepted) {
        // An invalid endpoint still bounds the interval; each interior probe
        // checks its own path from the current Newton iterate.
        upper = alpha;
        continue;
      }
      const best = p.refineLineSearch === true ? refineStep(trials, baseline, upper, energy, tryStep) : baseline;
      x = x.map((v, i) => v + best.alpha * direction[i]);
      accepted = true;
      break;
    }
    if (!accepted) return result(false, 'Line search exhausted', residual);
  }
}

// A frictionless floor can supply only an upward resultant. Internal forces
// cancel over a connected body (or over all bodies when self-contact couples them).
function checkStaticSupports(scene, model) {
  const { params, loads, n } = model;
  const groups = Array.from({ length: n }, (_, i) => params.selfCollision ? 0 : i);
  if (!params.selfCollision) {
    for (const [a, b, c] of scene.triangles) {
      const first = groups[a], second = groups[b], third = groups[c];
      for (let i = 0; i < n; i++)
        if (groups[i] === second || groups[i] === third) groups[i] = first;
    }
  }
  const supported = new Set(scene.pinned.map(i => groups[i]));
  for (const group of new Set(groups)) {
    if (supported.has(group)) continue;
    let x = 0, y = 0, count = 0;
    for (let i = 0; i < n; i++) {
      if (groups[i] !== group) continue;
      x += loads[2 * i];
      y += loads[2 * i + 1];
      count++;
    }
    const tol = count * params.tolerance;
    if (Math.abs(x) > tol || (params.collision !== false ? y : Math.abs(y)) > tol)
      throw new Error('Static load has an unsupported resultant. Pin the loaded body or balance its forces.');
  }
}

export function prepareScene(scene) {
  const model = geometry(scene);
  if (model.params.statics) checkStaticSupports(scene, model);
  const x = Float64Array.from(scene.initial.flat()),
    v = Float64Array.from(scene.velocities.flat());
  checkLayout(Float64Array.from(scene.rest.flat()), model, 'Rest mesh');
  checkLayout(x, model, 'Initial mesh');
  if (scene.params.collision !== false && scene.initial.some((p) => p[1] <= scene.params.groundY))
    throw new Error('Move all initial vertices above the ground.');
  for (const [p, a, b] of model.candidates) {
    if (distance(x, p, a, b).q <= 1e-24) throw new Error('Separate coincident initial contact features.');
  }
  for (const i of scene.pinned) {
    v[2 * i] = 0;
    v[2 * i + 1] = 0;
  }
  return { model, x, v };
}

export function simulate(scene, onProgress) {
  const prepared = prepareScene(scene);
  const { model } = prepared;
  let { x, v } = prepared;
  const steps = [];
  const count = model.params.statics ? 1 : model.params.steps;
  for (let i = 0; i < count; i++) {
    const step = solveStep(x, v, model);
    if (!step.converged) return { steps, failure: { ...step, step: i + 1 } };
    const next = Float64Array.from(step.positions.flat());
    v = model.params.statics ? new Float64Array(x.length) : next.map((value, k) => (value - x[k]) / model.params.dt);
    step.velocities = pairs(v);
    x = next;
    steps.push(step);
    onProgress?.(steps.length);
  }
  return { steps, failure: null };
}
