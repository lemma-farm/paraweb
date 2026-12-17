// Update i starts at pose i. Only an accepted trial advances the Newton mesh.
export function trialPositions(iteration, alpha) {
  return iteration.start.map((point, i) =>
    point.map((x, d) => x + alpha * iteration.direction[i][d]),
  );
}

export function newtonPose(frame, index) {
  const next = frame.iterations[index];
  if (next) return next.start;
  const last = frame.iterations.at(-1);
  if (!last || frame.converged) return frame.positions;
  const accepted = last.trials.find(t => t.accepted);
  return accepted ? trialPositions(last, accepted.alpha) : last.start;
}

export function highlightBounds(frame, first, last) {
  return [first, last + Number(frame.iterations[last].trials.some(t => t.accepted))];
}

export function newtonPaths(frame, first, last, withTrials, visibleTrials, selected) {
  const paths = [];
  let ordinal = 0;
  for (let i = first; i <= last; i++) {
    const iteration = frame.iterations[i];
    const accepted = iteration.trials.find(t => t.accepted);
    const end = accepted ? newtonPose(frame, i + 1) : iteration.start;
    const marks = [];
    let furthest = accepted?.alpha ?? 0;
    for (const [j, t] of iteration.trials.entries()) {
      if (withTrials && (!visibleTrials || (ordinal >= visibleTrials[0] && ordinal <= visibleTrials[1]))) {
        marks.push({
          points: trialPositions(iteration, t.alpha),
          accepted: t.accepted,
          selected: selected?.[0] === i && selected[1] === j,
        });
        furthest = Math.max(furthest, t.alpha);
      }
      ordinal++;
    }
    const extension = furthest > (accepted?.alpha ?? 0) ? trialPositions(iteration, furthest) : null;
    paths.push({ start: iteration.start, end, extension, marks });
  }
  return paths;
}
