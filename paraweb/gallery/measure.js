// det(F) along a straight segment is quadratic. Endpoints alone miss a
// half-turn through zero. This diagnostic is about the interpolated chord.
export function gradient(points, rest, [i, j, k]) {
  const edges = p => [p[j][0]-p[i][0], p[k][0]-p[i][0], p[j][1]-p[i][1], p[k][1]-p[i][1]];
  const [a,b,c,d] = edges(rest), [e,f,g,h] = edges(points);
  return [e*d-f*c, f*a-e*b, g*d-h*c, h*a-g*b].map(v => v/(a*d-b*c));
}

const det = ([a,b,c,d]) => a*d-b*c;

export function chordMin(A, B) {
  const a = det(B.map((b, i) => b-A[i])), c = det(A), b = det(B)-a-c;
  if (a > 0 && b < 0 && -b < 2*a) return c - b*b/(4*a);
  return Math.min(c, det(B));
}

export function deformationDifference(scene, coarse, fine) {
  if (fine.failure || coarse.failure) return null;
  let peak = 0;
  for (const [i, frame] of coarse.steps.entries()) {
    for (const t of scene.triangles) {
      const a = gradient(frame.positions, scene.rest, t);
      const b = gradient(fine.steps[2*i+1].positions, scene.rest, t);
      peak = Math.max(peak, Math.hypot(...a.map((v, k) => v-b[k])));
    }
  }
  return peak;
}

export function measure(scene, trace) {
  const { steps, failure } = trace;
  let previous = scene.initial;
  let alpha = 1, rawAlpha = 1, minJ = Infinity, chord = Infinity, peak = 0, updates = 0, trials = 0;
  let residual = 0, step = 1, iteration = 0, trial = 0;
  for (const [i, frame] of steps.entries()) {
    residual = Math.max(residual, frame.residual);
    for (const t of scene.triangles) {
      const end = gradient(frame.positions, scene.rest, t);
      minJ = Math.min(minJ, det(end));
      chord = Math.min(chord, chordMin(gradient(previous, scene.rest, t), end));
    }
    previous = frame.positions;
    peak = Math.max(peak, frame.iterations.length);
    for (const [j, it] of frame.iterations.entries()) {
      trials += it.trials.length;
      const k = it.trials.findIndex(t => t.accepted);
      if (k === -1) continue;
      updates++;
      const a = it.trials[k].alpha;
      rawAlpha = Math.min(rawAlpha, a);
      if (it.residual > 1e-6 && a < alpha) {
        alpha = a;
        step = i+1;
        iteration = j;
        trial = k;
      }
    }
  }
  return { completed: steps.length, stopped: Number(Boolean(failure)), residual, updates, peak,
    trials, alpha, rawAlpha, step, iteration, trial, minJ, chord };
}

// For zero-spin equilateral data the trajectory stays in the radial subspace.
// At a stationary scale c the angular curvature has the sign of b*c, where
// b is the signed predictor. The result is only valid on that subspace.
export function radialEvents(scene, trace) {
  let prev = 1, predictor = 1-scene.params.dt*Math.sqrt(3)*Math.hypot(...scene.velocities[0]);
  let flip = null, saddle = null, before = null, after = null;
  for (const [i, frame] of trace.steps.entries()) {
    const [a,b,c,d] = gradient(frame.positions,scene.rest,scene.triangles[0]);
    if (Math.max(Math.abs(a-d),Math.abs(b),Math.abs(c))>1e-6) {
      return {flip,saddle,before,after,departure:i+1};
    }
    const scale = (a+d)/2;
    if (!flip && prev*scale < 0) {
      flip = i+1;
      before = prev;
      after = scale;
    }
    if (!saddle && predictor*scale < 0) saddle = i+1;
    predictor = 2*scale-prev;
    prev = scale;
  }
  return {flip,saddle,before,after,departure:null};
}
