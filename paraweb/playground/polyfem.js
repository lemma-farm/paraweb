import { polyfemFiles } from './polyfem-input.js';

// The module delivers upstream displacements in basis order. Convert them to
// editor coordinates only here. Obstacle degrees of freedom follow the mesh.
export async function simulatePolyfem(scene, progress, createPolyFEM) {
  const files = polyfemFiles(scene);
  const stepCount = scene.params.statics ? 1 : scene.params.steps;
  // PolyFEM's reduced system is empty when every node is constrained.
  // This case has a unique prescribed trajectory and requires no minimization.
  if (new Set(scene.pinned).size === scene.rest.length) {
    const steps = Array.from({ length: stepCount }, (_, i) => {
      const result = {
        positions: scene.initial.map((v) => [...v]),
        velocities: scene.rest.map(() => [0, 0]),
        converged: true,
        iterations: [],
        reason: 'All degrees of freedom are fixed',
        residual: 0,
      };
      progress?.(i + 1);
      return result;
    });
    return { steps, failure: null };
  }
  let order,
    iterations = [],
    failure = null,
    previous = scene.initial;
  const steps = [];
  let message = '',
    status = null;
  function points(values, displacement) {
    if (!order || order.length < scene.rest.length) throw Error('Missing PolyFEM node ordering.');
    return scene.rest.map((p, i) =>
      p.map((v, k) => {
        const x = values[2 * order[i] + k];
        if (!Number.isFinite(x)) throw Error('Invalid PolyFEM trace coordinate.');
        return displacement ? v + x : x;
      }),
    );
  }
  function trace(event) {
    switch (event.type) {
      case 'ordering':
        order = event.inputToNode;
        break;
      case 'begin':
        status = null;
        iterations = [];
        break;
      case 'iteration':
        iterations.push({
          start: points(event.start, true),
          direction: points(event.direction, false),
          energy: event.energy,
          residual: event.residual,
          slope: event.slope,
          shift: null,
          trials: [],
        });
        break;
      case 'trial':
        iterations
          .at(-1)
          ?.trials.push({
            alpha: event.alpha,
            accepted: event.accepted,
            reason: event.reason,
            energy: Number.isFinite(event.energy) ? event.energy : null,
          });
        break;
      case 'status':
        status = event;
        break;
      case 'step': {
        const positions = points(event.solution, true);
        const step = {
          positions,
          iterations,
          converged: status?.converged !== false,
          reason: status?.reason || (scene.params.statics ? 'PolyFEM completed the static solve' : 'PolyFEM completed the time step'),
          residual: status?.residual ?? null,
        };
        if (!step.converged) {
          failure = { ...step, step: steps.length + 1 };
          break;
        }
        step.velocities = positions.map((point, i) =>
          scene.params.statics ? [0, 0] : point.map((v, k) => (v - previous[i][k]) / scene.params.dt),
        );
        steps.push(step);
        previous = positions;
        progress?.(steps.length);
        iterations = [];
        break;
      }
    }
  }
  const engine = await createPolyFEM({
    noInitialRun: true,
    onPolyFEMTrace: trace,
    print(line) {
      if (/\[(?:error|critical)\]/.test(line)) message = line;
    },
    printErr(line) {
      if (line.trim()) message = line;
    },
  });
  engine.FS.mkdir('/scene');
  for (const [name, content] of Object.entries(files)) engine.FS.writeFile('/scene/' + name, content);
  let error;
  try {
    const status = engine.callMain(['-j', '/scene/input.json', '-o', '/scene/frames', '--max_threads', '1']);
    if (status) error = 'PolyFEM exited with status ' + status;
  } catch (e) {
    error = e?.message || String(e);
  }
  if (!failure && (error || steps.length !== stepCount)) {
    const reason = message || error || 'PolyFEM ended before completing the requested steps.';
    if (!order) throw Error(reason);
    failure = {
      step: steps.length + 1,
      converged: false,
      reason,
      positions: iterations.at(-1)?.start || previous,
      iterations,
      residual: iterations.at(-1)?.residual ?? null,
    };
  }
  return { steps, failure };
}
