import { maxDrawnSpeed, maxVelocityComponent } from './velocity-arrows.js';
import './style.css';
import { renderSearchLine } from './search-line.js';
import { highlightBounds, newtonPaths, newtonPose } from './newton-path.js';
import { renderConvergence, updateRange } from './convergence.js';
import { centerOfMass, centerOfMassWeights } from './center-of-mass.js';
import { createBoard } from './board.js';
import {
  appendVertex,
  commitTriangle,
  deleteVertices,
  triangleAt,
  removeTriangle,
} from './edit-mesh.js';
import { readState, writeState, paramLimits } from './state.js';
import {
  setVelocityMultiplier,
  setDragVector,
  clearDragVector,
} from './packed-state.js';
import { startSimulation } from './run.js';

const $ = (id) => document.getElementById(id);
const modes = ['rest', 'initial', 'velocity', 'force', 'settings', 'replay'];
const tools = ['move', 'add', 'face', 'remove-element'];
const labels = {
  steps: 'Number of steps',
  dt: 'Step size (s)',
  young: 'E (Young’s modulus)',
  poisson: 'ν (Poisson’s ratio)',
  gravity: 'Gravity',
  dHat: 'Barrier distance',
  kappa: 'Barrier stiffness',
  maxNewton: 'Max Newton iterations',
  tolerance: 'Newton tolerance',
  armijo: 'Armijo coefficient',
  shrink: 'Backtrack factor',
  maxTrials: 'Max line-search trials',
};
const neoHookeanBase = 'W(F) = (μ/2)(tr(FᵀF) − 2) − μ log(det F)';
const materialFormulas = {
  'square-of-trace': neoHookeanBase + ' + (λ/2)[log(det F)]²',
  'trace-of-square': neoHookeanBase + ' + (λ/8) tr([log(FᵀF)]²)',
  'squared-strain-log': 'W(F) = ‖FᵀF − I‖<sub>F</sub>² + μ log(det F)',
  'squared-strain-neg-log': 'W(F) = ‖FᵀF − I‖<sub>F</sub>² − μ log(det F)',
  'balanced-squared-strain': 'W(F) = ‖FᵀF − I‖<sub>F</sub>² + (μ/2)[tr(FᵀF) − 2 − 2 log(det F)]',
};
const materialNotes = {
  'squared-strain-neg-log': 'The log barrier resists collapse. Stress at F = I is −μI.',
  'balanced-squared-strain': 'Trace and log stresses cancel at every rigid rotation.',
  'squared-strain-log': 'This saved scene uses the original positive log. Its energy decreases without bound as a triangle collapses.',
};
const hints = {
  rest: 'Drag a vertex to edit the rest mesh.',
  initial: 'Drag a vertex to set its starting position. Select Pinned to hold it there.',
  velocity:
    'Select a vertex to inspect its velocity. Drag a free vertex or its arrow tip to set velocity. Arrows show the velocity at 1×.',
  force: 'Drag a vertex or arrow tip to set its constant force. You can also enter the force components below.',
  replay:
    'Drag the canvas to pan. Use Highlighted Newton step to move the mesh along its vertex paths.',
  add: 'Click empty space to add a vertex.',
  face: 'Click three corners. Nearby vertices snap into place.',
  'remove-element': 'Hover to preview removal. Click a triangle, or click a vertex to remove it and its attached triangles.',
};
const numeric = (n) =>
  Number.isFinite(n) ? Number(n.toPrecision(5)).toString() : '—';
const clamp = (n, low, high) =>
  Math.max(low, Math.min(high, Number.isInteger(n) ? n : low));
const option = (text, value) => new Option(text, String(value));
// Older links keep their original material until the user chooses a current one.
const legacyMaterials = {
  'trace-of-square': 'Spectral · saved scene',
  'squared-strain-log': 'Squared strain + positive log · saved scene',
};
let scene,
  mode = 'rest',
  tool = 'move',
  selected = -1,
  picks = [];
let result = null,
  savedReplay = false,
  job = null,
  step = 0,
  iter = 0,
  trial = 0,
  detail = false,
  range = null,
  lineSteps = false,
  newtonRange = null,
  highlight = null,
  timer = null,
  playback = '';
let trackCoM = false, massWeights = null;
const status = (message) => {
  $('status').textContent = message;
};
const canReplay = () => Boolean(result || savedReplay);
const solveLabel = () => scene.params.statics ? 'Solve equilibrium' : 'Run simulation';
const persist = () =>
  writeState(scene, {
    mode,
    step,
    iteration: iter,
    trial,
    detail,
    range,
    lineSteps,
    newtonRange,
    highlight,
    trackCoM: trackCoM || undefined,
    savedReplay: canReplay(),
    selected,
    tool,
    picks: [...picks],
    camera: board.getCamera(),
  });
function pointArray() {
  if (mode === 'force') return scene.forces ?? scene.rest.map(() => [0, 0]);
  if (mode === 'velocity') return scene.velocities;
  return mode === 'rest' ? scene.rest : scene.initial;
}
const record = () =>
  step > 0 ? (result?.steps[step - 1] ?? result?.failure) : null;
const iterations = () => record()?.iterations ?? [];
const chosenIter = () => (lineSteps && detail ? iterations()[iter] : null);
const visibleUpdates = () => newtonRange ?? [0, iterations().length - 1];
function poseBounds() {
  const [first, last] = visibleUpdates();
  return last < first ? [0, 0] : highlightBounds(record(), first, last);
}
function activePose() {
  const [first, last] = poseBounds();
  return clamp(highlight ?? last, first, last);
}
function orderedTrials() {
  const [first, last] = visibleUpdates();
  return iterations().slice(first, last + 1).flatMap((iteration, i) =>
    iteration.trials.map((_, j) => [first + i, j]),
  );
}
function validRange(value, count) {
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    !value.every(Number.isSafeInteger) ||
    !count
  )
    return null;
  const first = clamp(value[0], 0, count - 1);
  const last = clamp(value[1], first, count - 1);
  return first === 0 && last === count - 1 ? null : [first, last];
}
function visibleTrials() {
  const all = orderedTrials();
  return range ? all.slice(range[0], range[1] + 1) : all;
}
function changeRange(first, last) {
  halt();
  const all = orderedTrials();
  range = validRange([first, last], all.length);
  if (range && detail) {
    const index = all.findIndex(([i, j]) => i === iter && j === trial);
    [iter, trial] = all[clamp(index, ...range)];
  }
  refreshReplay();
  board.draw();
  persist();
}
function changeNewtonRange(first, last) {
  halt();
  const pose = activePose();
  newtonRange = validRange([first, last], iterations().length);
  highlight = clamp(pose, ...poseBounds());
  range = null;
  if (iter < first || iter > last) {
    iter = clamp(iter, first, last);
    trial = 0;
  }
  redrawReplay();
}
function redrawReplay() {
  refreshReplay();
  board.draw();
  persist();
}
function boardState() {
  let points = mode === 'rest' ? scene.rest : scene.initial;
  let paths = [];
  if (mode === 'replay') {
    const frame = record();
    points = frame?.positions ?? scene.initial;
    if (frame?.iterations.length) {
      points = newtonPose(frame, activePose());
      paths = newtonPaths(frame, ...visibleUpdates(), lineSteps, range, detail ? [iter, trial] : null);
    }
  }
  return {
    scene,
    mode,
    tool,
    picks,
    selected,
    points,
    focus: trackCoM && mode === 'replay' && result ? centerOfMass(scene, points, massWeights) : null,
    paths,
    result,
  };
}
function halt() {
  clearInterval(timer);
  timer = null;
  playback = '';
  $('play').textContent = 'Play steps';
  $('trace-play').textContent = lineSteps ? 'Play search' : 'Play Newton steps';
}
function invalidate() {
  halt();
  $('share-status').textContent = '';
  if (job) {
    job.cancel();
    job = null;
  }
  result = null;
  range = newtonRange = highlight = null;
  savedReplay = false;
  step = iter = trial = 0;
  detail = false;
  if (mode === 'replay') mode = 'initial';
  status('');
}
function updateCoordinates() {
  const p = pointArray()[selected];
  const limit = mode === 'velocity' ? maxVelocityComponent : 100000;
  for (const id of ['x', 'y']) {
    $(id).min = -limit;
    $(id).max = limit;
  }
  const velocity = mode === 'velocity';
  const force = mode === 'force';
  $('vertex-speed-row').hidden = !velocity && !force;
  $('vector-label').textContent = force ? 'Force magnitude' : 'Speed';
  const magnitude = !p ? null : velocity && scene.pinned.includes(selected) ? 0 : Math.hypot(...p);
  $('vertex-speed').value = magnitude === null ? '—' : numeric(magnitude) + (velocity ? ' units/s' : '');
  $('x').value = p?.[0] ?? '';
  $('y').value = p?.[1] ?? '';
  const locked =
    mode === 'replay' ||
    !p ||
    (mode === 'velocity' && scene.pinned.includes(selected));
  $('x').disabled = $('y').disabled = locked;
  const quantity = force ? 'force' : velocity ? 'velocity (scaled)' : 'position';
  $('x-label').textContent = 'X ' + quantity;
  $('y-label').textContent = 'Y ' + quantity;
}
function refresh() {
  const statics = Boolean(scene.params.statics);
  if (statics && mode === 'velocity') mode = 'force';
  const settings = mode === 'settings';
  $('canvas-panel').hidden = settings;
  $('settings-panel').hidden = !settings;
  document.querySelectorAll('[data-mode]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    b.disabled = b.dataset.mode === 'velocity' && statics;
    const hint = b.nextElementSibling;
    if (hint?.getAttribute('role') === 'tooltip') {
      const tab = b.parentElement;
      tab.tabIndex = b.disabled ? 0 : -1;
      if (b.disabled) tab.setAttribute('aria-describedby', hint.id);
      else tab.removeAttribute('aria-describedby');
    }
  });
  document
    .querySelectorAll('[data-tool]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.tool === tool)),
    );
  $('mesh-toolbar').hidden = mode !== 'rest';
  $('cancel-face').hidden = !picks.length;
  $('mesh-panel').hidden = mode === 'replay' || settings;
  $('remove').hidden = $('clear').hidden = mode !== 'rest';
  $('remove').disabled = selected < 0;
  $('pin-label').hidden = mode === 'replay';
  $('velocity-multiplier-label').hidden = mode !== 'velocity';
  const scale = scene.velocityMultiplier ?? 1;
  $('velocity-multiplier').value = Math.log2(scale);
  $('velocity-multiplier-value').textContent = scale + '×';
  $('velocity-multiplier').setAttribute('aria-valuetext', scale + '×');
  const maximumSpeed = maxDrawnSpeed * scale;
  $('velocity-multiplier-note').textContent =
    'A vector of length 1 (vertex to canvas edge) corresponds to ' + maximumSpeed +
    ' units/s. Shorter arrows use a logarithmic scale.';
  $('pin').disabled = selected < 0;
  $('pin').checked = scene.pinned.includes(selected);
  $('vertex').replaceChildren(
    ...scene.rest.map((_, i) => option('Vertex ' + (i + 1) + (scene.pinned.includes(i) ? ' · Pinned' : ''), i)),
  );
  $('vertex').value = selected;
  $('vertex').disabled = mode === 'replay' || !scene.rest.length;
  updateCoordinates();
  $('pin-key').hidden = !scene.pinned.length;
  $('pin-count').textContent = scene.pinned.length + ' pinned';
  $('size').textContent =
    scene.rest.length + ' vertices · ' + scene.triangles.length + ' triangles';
  let hint = hints[mode] ?? '';
  if (mode === 'rest' && tool !== 'move') hint = hints[tool];
  if (mode === 'rest' && tool === 'face' && picks.length)
    hint =
      'Choose corner ' + (picks.length + 1) + ' of 3. Press Escape to cancel.';
  if (mode === 'force' && scene.pinned.includes(selected)) hint = 'This vertex is pinned. Its force is stored and takes effect on motion when the pin is released.';
  $('hint').textContent = hint;
  $('statics').checked = statics;
  $('dynamics').checked = !statics;
  $('static-note').hidden = !statics;
  $('time-parameters').hidden = statics;
  const action = $('run');
  action.disabled = Boolean(job);
  if (job) action.textContent = statics ? 'Solving…' : 'Running…';
  else action.textContent = canReplay() ? 'Replay' : solveLabel();
  if (canReplay()) action.setAttribute('aria-pressed', String(mode === 'replay'));
  else action.removeAttribute('aria-pressed');
  $('replay-heading').textContent = statics ? 'Static equilibrium' : 'Simulation replay';
  $('step-label').textContent = statics ? 'Configuration' : 'Time step';
  $('play').hidden = statics;
  $('track-com').hidden = mode !== 'replay' || !result;
  $('track-com').setAttribute('aria-pressed', String(trackCoM));
  for (const name of Object.keys(labels))
    $('param-' + name).value = scene.params[name];
  $('density-value').value = String(scene.params.density);
  $('param-collision').checked = scene.params.collision;
  const selfCollision = scene.params.selfCollision ?? scene.params.collision;
  $('param-selfCollision').checked = selfCollision;
  $('collision-parameters').hidden = !scene.params.collision && !selfCollision;
  const { young, poisson, logPenalty = 'square-of-trace' } = scene.params;
  const youngPerMu = 2 * (1 + poisson);
  const mu = young / youngPerMu;
  const materialSelect = $('log-penalty');
  const savedOption = materialSelect.querySelector('option:disabled');
  if (savedOption?.value !== logPenalty) {
    savedOption?.remove();
    if (legacyMaterials[logPenalty]) {
      const legacy = option(legacyMaterials[logPenalty], logPenalty);
      legacy.disabled = true;
      materialSelect.append(legacy);
    }
  }
  materialSelect.value = logPenalty;
  $('log-formula').innerHTML = materialFormulas[logPenalty];
  $('material-note').textContent = materialNotes[logPenalty] ?? '';
  $('material-note').hidden = !materialNotes[logPenalty];
  const usesLambda = logPenalty === 'square-of-trace' || logPenalty === 'trace-of-square';
  $('material-parameters').hidden = $('material-coefficients').hidden = !usesLambda;
  $('shear-parameter').hidden = usesLambda;
  const shearInput = $('param-mu');
  shearInput.min = paramLimits.young[0] / youngPerMu;
  shearInput.max = paramLimits.young[1] / youngPerMu;
  shearInput.value = mu;
  $('mu-value').value = numeric(mu);
  $('lambda-value').value = numeric(2 * mu * poisson / (1 - 2 * poisson));
  $('backend').value = scene.backend;
  const parity = result?.parity;
  $('parity-status').hidden = !parity;
  if (parity) {
    $('parity-status').textContent =
      parity.message ||
      (parity.equal
        ? 'Both solver traces match.'
        : 'The solver traces differ.');
    $('parity-status').classList.toggle('mismatch', !parity.equal);
  }
  $('cancel').hidden = !job;
  $('replay-panel').hidden = mode !== 'replay' || !result;
  if (mode === 'replay' && result) refreshReplay();
  board.draw();
}
function refreshReplay() {
  const frame = record(),
    all = iterations(),
    iteration = chosenIter();
  const failure = frame && frame === result.failure;
  const [first, last] = visibleUpdates();
  const [minPose, maxPose] = poseBounds();
  const pose = activePose();
  $('newton-controls').hidden = $('trace-controls').hidden = !all.length;
  $('newton-only').setAttribute('aria-pressed', String(!lineSteps));
  $('newton-lines').setAttribute('aria-pressed', String(lineSteps));
  $('trial-key').hidden = $('iteration-label').hidden = $('trial-label').hidden = !lineSteps;
  if (all.length) {
    updateRange($('newton-window'), first, last, all.length - 1, changeNewtonRange, 'Newton update');
    const slider = $('highlight');
    slider.min = minPose;
    slider.max = maxPose;
    slider.value = pose;
    slider.disabled = minPose === maxPose;
    const label = pose ? 'After update ' + pose : '0 · Starting mesh';
    $('highlight-value').textContent = label;
    slider.setAttribute('aria-valuetext', label);
  }
  const visible = visibleTrials();
  const visibleIterations = new Set(visible.map(([i]) => i));
  const visibleTrialNumbers = visible
    .filter(([i]) => i === iter)
    .map(([, j]) => j);
  $('step').max = result.steps.length + (result.failure ? 1 : 0);
  $('step').value = step;
  if (scene.params.statics) {
    $('step-value').textContent = !step ? 'Initial' : failure ? 'Last iterate' : 'Equilibrium';
    $('time').textContent = '';
  } else {
    $('step-value').textContent = failure ? 'Failed step ' + step : step + ' / ' + result.steps.length;
    $('time').textContent = (failure ? 'Attempt at ' : 't = ') + numeric(step * scene.params.dt) + ' s';
  }
  $('iteration').replaceChildren(
    option('No trial selected', -1),
    ...all.flatMap((_, i) =>
      i >= first && i <= last && (!range || visibleIterations.has(i))
        ? [option('Iteration ' + (i + 1), i)]
        : [],
    ),
  );
  $('iteration').disabled = !all.length;
  $('iteration').value = iteration ? iter : -1;
  $('trial').replaceChildren(
    ...(iteration ? visibleTrialNumbers : []).map((j) =>
      option(j + 1 + ' · α ' + numeric(iteration.trials[j].alpha), j),
    ),
  );
  $('trial').value = trial;
  $('trial').disabled = !iteration?.trials.length;
  $('trace-play').disabled = lineSteps ? !visible.length : maxPose === minPose;
  if (playback !== 'trace') $('trace-play').textContent = lineSteps ? 'Play search' : 'Play Newton steps';
  $('play').disabled = !result.steps.length;
  renderSearchLine(
    $('search-line'),
    iteration,
    trial,
    (index) => {
      halt();
      showTrial(iter, index);
    },
    scene.params.armijo,
    (j) => !range || visibleTrialNumbers.includes(j),
  );
  renderConvergence(
    $('convergence'),
    frame,
    { range, iteration: iter, trial, detail, newtonRange: [first, last], lineSteps, highlight: pose, highlightMax: maxPose },
    changeRange,
    (i, j) => {
      halt();
      showTrial(i, j);
    },
  );
  $('trace-hint').textContent = failure
    ? frame.reason
    : frame
      ? all.length +
        (all.length === 1 ? ' Newton iteration' : ' Newton iterations')
      : scene.params.statics ? 'Initial positions' : 'Initial positions and velocities';
  const attempt = iteration?.trials[trial];
  $('trace-summary').textContent = attempt
    ? [
        attempt.accepted ? 'Accepted' : 'Rejected',
        attempt.reason,
        'α = ' + numeric(attempt.alpha),
        ...(Number.isFinite(attempt.energy)
          ? ['Energy ' + numeric(attempt.energy)]
          : []),
      ]
        .filter(Boolean)
        .join(' · ')
    : iteration
      ? 'Direction computed at the Newton iterate.'
      : '';
}
function moveVertex(i, value, dragged = false) {
  const limit = mode === 'velocity' ? maxVelocityComponent : 100000;
  if (
    i < 0 ||
    !value.every((x) => Number.isFinite(x) && Math.abs(x) <= limit)
  ) {
    status('Enter values between −' + limit + ' and ' + limit + '.');
    return;
  }
  if (mode === 'rest') {
    const original = scene.rest[i];
    if (original.every((x, d) => x === scene.initial[i][d]))
      scene.initial[i] = [...value];
    clearDragVector(scene, 'initial', i);
  }
  if (mode === 'velocity' && scene.pinned.includes(i)) return;
  if (dragged && ['initial', 'velocity', 'force'].includes(mode)) {
    try {
      setDragVector(scene, mode, i, value);
    } catch (error) {
      status(error.message);
      return;
    }
  } else {
    if (mode !== 'rest') clearDragVector(scene, mode, i);
    if (mode === 'force') scene.forces ??= scene.rest.map(() => [0, 0]);
    pointArray()[i] = value;
  }
  invalidate();
  updateCoordinates();
  $('replay-panel').hidden = true;
  board.draw();
}
function togglePin(i) {
  invalidate();
  if (scene.pinned.includes(i))
    scene.pinned = scene.pinned.filter((v) => v !== i);
  else {
    scene.pinned.push(i);
    scene.velocities[i] = [0, 0];
    clearDragVector(scene, 'velocity', i);
  }
}
function selectAfterRemoval(mapping) {
  selected = mapping.get(selected) ?? Math.min(selected, scene.rest.length - 1);
  picks = [];
}
function pick(i, p, action = 'pick') {
  if (i >= 0) selected = i;
  if (action === 'pick' && mode === 'rest') {
    try {
      if (
        (tool === 'add' || tool === 'face') &&
        i < 0 &&
        p.some((x) => Math.abs(x) > 100000)
      )
        throw Error('Vertices must lie within ±100000 on both axes.');
      if (tool === 'add' && i < 0) {
        if (scene.rest.length >= 24)
          throw Error('A scene supports up to 24 vertices.');
        invalidate();
        selected = appendVertex(
          scene,
          p.map((x) => +x.toFixed(5)),
        );
      } else if (tool === 'face') {
        const corner = i >= 0 ? i : p.map((x) => +x.toFixed(5));
        const repeat = picks.some((c) =>
          Array.isArray(corner)
            ? Array.isArray(c) && c.every((x, k) => x === corner[k])
            : c === corner,
        );
        if (repeat) throw Error('Choose a different corner.');
        if (picks.length === 2) {
          const ids = commitTriangle(scene, [...picks, corner]);
          invalidate();
          selected = ids.at(-1);
          picks = [];
        } else picks.push(corner);
      } else if (tool === 'remove-element') {
        const face = i < 0 ? triangleAt(scene, p) : -1;
        if (face < 0 && i < 0) return;
        invalidate();
        selectAfterRemoval(i >= 0 ? deleteVertices(scene, [i]) : removeTriangle(scene, face));
      }
    } catch (error) {
      status(error.message);
    }
  }
  refresh();
  persist();
}
const board = createBoard(
  $('canvas'),
  boardState,
  pick,
  (i, p) => moveVertex(i, p, true),
  () => {
    refresh();
    persist();
  },
);
function setStep(next) {
  if (step !== next) range = newtonRange = highlight = null;
  step = next;
  iter = trial = 0;
  detail = false;
  refreshReplay();
  board.draw();
  persist();
}
function showTrial(i, j) {
  if (
    range &&
    !visibleTrials().some(
      ([iteration, trial]) => iteration === i && trial === j,
    )
  )
    return;
  iter = i;
  trial = j;
  detail = true;
  refreshReplay();
  board.draw();
  persist();
}
function changeMode(value) {
  halt();
  if (value === 'replay' && !result && savedReplay) {
    run({
      step,
      iteration: iter,
      trial,
      detail,
      range,
      lineSteps,
      newtonRange,
      highlight,
      camera: board.getCamera(),
    });
    return;
  }
  const switchingCanvasModes = mode !== 'settings' && value !== 'settings';
  mode = value;
  if (switchingCanvasModes) picks = [];
  refresh();
  persist();
}
for (const button of document.querySelectorAll('[data-mode]'))
  button.onclick = () => changeMode(button.dataset.mode);
function cancelCorners() {
  picks = [];
  refresh();
  persist();
}
$('cancel-face').onclick = cancelCorners;
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && picks.length) cancelCorners();
});
for (const button of document.querySelectorAll('[data-tool]'))
  button.onclick = () => {
    tool = button.dataset.tool;
    picks = [];
    refresh();
    persist();
  };
$('vertex').onchange = () => {
  selected = Number($('vertex').value);
  refresh();
  persist();
};
for (const id of ['x', 'y'])
  $(id).onchange = () => {
    const values = [$('x').valueAsNumber, $('y').valueAsNumber];
    moveVertex(selected, values);
    refresh();
    persist();
  };
$('pin').onchange = () => {
  if (selected < 0) return;
  togglePin(selected);
  refresh();
  persist();
};
$('remove').onclick = () => {
  if (selected < 0) return;
  invalidate();
  selectAfterRemoval(deleteVertices(scene, [selected]));
  refresh();
  persist();
};
$('clear').onclick = () => {
  if (
    scene.rest.length &&
    !window.confirm('Clear every vertex and triangle in this scene?')
  )
    return;
  invalidate();
  for (const key of ['rest', 'initial', 'velocities', 'triangles', 'pinned'])
    scene[key] = [];
  delete scene.forces;
  delete scene.dragData;
  selected = -1;
  picks = [];
  tool = 'face';
  refresh();
  persist();
};
for (const [name, label] of Object.entries(labels)) {
  const wrapper = document.createElement('label'),
    input = document.createElement('input');
  input.id = 'param-' + name;
  input.type = 'number';
  input.step = ['steps', 'maxNewton', 'maxTrials'].includes(name) ? '1' : 'any';
  const limits = paramLimits[name];
  if (limits) {
    input.min = limits[0];
    input.max = limits[1];
  }
  wrapper.append(label, input);
  let group = 'parameters';
  if (['steps', 'dt'].includes(name)) group = 'time-parameters';
  if (['young', 'poisson'].includes(name)) group = 'material-parameters';
  if (name === 'gravity') group = 'physics-parameters';
  if (['dHat', 'kappa'].includes(name)) group = 'collision-parameters';
  $(group).append(wrapper);
  input.onchange = () => {
    if (!input.checkValidity() || !Number.isFinite(input.valueAsNumber)) {
      input.reportValidity();
      input.value = scene.params[name];
      return;
    }
    invalidate();
    scene.params[name] = input.valueAsNumber;
    refresh();
    persist();
  };
}
$('param-mu').onchange = ({currentTarget: input}) => {
  const youngPerMu = 2 * (1 + scene.params.poisson);
  if (!input.reportValidity()) {
    input.value = scene.params.young / youngPerMu;
    return;
  }
  // Existing scene links and all solver backends store the equivalent E and ν.
  const [min, max] = paramLimits.young;
  const young = Math.max(min, Math.min(max, input.valueAsNumber * youngPerMu));
  if (young === scene.params.young) return;
  invalidate();
  scene.params.young = young;
  refresh();
  persist();
};
for (const id of ['statics', 'dynamics']) {
  $(id).onchange = () => {
    invalidate();
    if ($('statics').checked) scene.params.statics = true;
    else delete scene.params.statics;
    refresh();
    persist();
  };
}
$('log-penalty').onchange = () => {
  invalidate();
  const material = $('log-penalty').value;
  if (material === 'square-of-trace') delete scene.params.logPenalty;
  else scene.params.logPenalty = material;
  refresh();
  persist();
};
$('backend').onchange = () => {
  invalidate();
  scene.backend = $('backend').value;
  refresh();
  persist();
};
$('velocity-multiplier').oninput = () => {
  try {
    setVelocityMultiplier(scene, 2 ** $('velocity-multiplier').valueAsNumber);
    invalidate();
  } catch (error) {
    status(error.message);
  }
  refresh();
  persist();
};
// Older links used one switch for both ground and self-contact.
for (const name of ['collision', 'selfCollision']) {
  $('param-' + name).onchange = () => {
    invalidate();
    scene.params.collision = $('param-collision').checked;
    scene.params.selfCollision = $('param-selfCollision').checked;
    refresh();
    persist();
  };
}
$('track-com').onclick = () => {
  trackCoM = !trackCoM;
  refresh();
  persist();
};
$('fit').onclick = () => {
  board.fit();
  persist();
};
$('zoom-in').onclick = () => {
  board.zoom(0.5);
  persist();
};
$('zoom-out').onclick = () => {
  board.zoom(2);
  persist();
};
$('step').oninput = () => {
  halt();
  setStep(Number($('step').value));
};
for (const [id, showLines] of [['newton-only', false], ['newton-lines', true]]) {
  $(id).onclick = () => {
    halt();
    lineSteps = showLines;
    if (showLines && !detail) {
      const firstTrial = visibleTrials()[0];
      if (firstTrial) [iter, trial] = firstTrial;
      detail = Boolean(firstTrial);
    }
    redrawReplay();
  };
}
$('highlight').oninput = () => {
  halt();
  highlight = clamp($('highlight').valueAsNumber, ...poseBounds());
  redrawReplay();
};
$('iteration').onchange = () => {
  halt();
  const index = Number($('iteration').value);
  if (index < 0) {
    detail = false;
    redrawReplay();
  }
  else showTrial(index, visibleTrials().find(([i]) => i === index)?.[1] ?? 0);
};
$('trial').onchange = () => {
  halt();
  showTrial(iter, Number($('trial').value));
};
$('play').onclick = () => {
  const wasPlaying = playback === 'steps';
  halt();
  if (wasPlaying) return;
  if (step >= result.steps.length) setStep(0);
  playback = 'steps';
  $('play').textContent = 'Pause steps';
  timer = setInterval(() => {
    if (step >= result.steps.length) {
      halt();
      return;
    }
    setStep(step + 1);
  }, 120);
};
$('trace-play').onclick = () => {
  const wasPlaying = playback === 'trace';
  halt();
  if (wasPlaying) return;
  if (!lineSteps) {
    const [first, last] = poseBounds();
    highlight = activePose() >= last ? first : activePose();
    playback = 'trace';
    $('trace-play').textContent = 'Pause Newton steps';
    redrawReplay();
    timer = setInterval(() => {
      if (highlight >= last) return halt();
      highlight++;
      redrawReplay();
    }, 480);
    return;
  }
  const sequence = visibleTrials();
  if (!sequence.length) return;
  let index = detail
    ? sequence.findIndex(([i, j]) => i === iter && j === trial)
    : -1;
  if (index < 0 || index === sequence.length - 1) {
    index = 0;
    highlight = sequence[index][0];
    showTrial(...sequence[index]);
  }
  playback = 'trace';
  $('trace-play').textContent = 'Pause search';
  timer = setInterval(() => {
    if (++index >= sequence.length) return halt();
    highlight = sequence[index][0];
    showTrial(...sequence[index]);
  }, 480);
};
async function run(restoreView = null) {
  halt();
  $('share-status').textContent = '';
  job?.cancel();
  result = null;
  range = newtonRange = highlight = null;
  savedReplay = false;
  step = iter = trial = 0;
  detail = false;
  if (mode === 'replay') mode = 'initial';
  let active;
  try {
    active = startSimulation(scene, (completed) => {
      if (job === active)
        status(scene.params.statics ? 'Solving equilibrium…' : 'Solving step ' + completed + ' / ' + scene.params.steps + '…');
    });
    job = active;
    status(scene.params.statics ? 'Solving equilibrium…' : 'Running simulation…');
    refresh();
    const output = await active.promise;
    if (job !== active) return;
    result = output;
    massWeights = centerOfMassWeights(scene);
    mode = 'replay';
    step = clamp(
      restoreView?.step ??
        (result.failure
          ? result.steps.length + 1
          : Math.min(1, result.steps.length)),
      0,
      result.steps.length + (result.failure ? 1 : 0),
    );
    iter = clamp(
      restoreView?.iteration ?? 0,
      0,
      Math.max(0, iterations().length - 1),
    );
    trial = clamp(
      restoreView?.trial ?? 0,
      0,
      Math.max(0, (iterations()[iter]?.trials.length ?? 0) - 1),
    );
    detail = Boolean(restoreView?.detail && iterations().length);
    newtonRange = validRange(restoreView?.newtonRange, iterations().length);
    if (iterations().length) {
      const current = clamp(iter, ...visibleUpdates());
      if (current !== iter) trial = 0;
      iter = current;
      const legacyPose = detail && restoreView?.lineSteps === undefined
        ? iter + Number(Boolean(iterations()[iter].trials[trial]?.accepted)) : null;
      const savedPose = Number.isSafeInteger(restoreView?.highlight) ? restoreView.highlight : legacyPose;
      highlight = savedPose === null ? null : clamp(savedPose, ...poseBounds());
    }
    const allTrials = orderedTrials();
    range = validRange(restoreView?.range, allTrials.length);
    if (detail && range) {
      const index = allTrials.findIndex(([i, j]) => i === iter && j === trial);
      [iter, trial] = allTrials[clamp(index, ...range)];
    }
    status(
      scene.params.statics
        ? (result.failure ? 'Static solve stopped · ' + result.failure.reason : 'Static equilibrium solved.')
        : result.failure
        ? 'Stopped at step ' +
            result.failure.step +
            ' · ' +
            result.failure.reason
        : result.steps.length +
            (result.steps.length === 1
              ? ' step completed.'
              : ' steps completed.'),
    );
    if (!board.restoreCamera(restoreView?.camera)) board.draw();
    persist();
  } catch (error) {
    if (active && job !== active) return;
    status(error.message || String(error));
  } finally {
    if (!active || job === active) {
      job = null;
      refresh();
    }
  }
}
$('run').onclick = () => {
  if (canReplay()) changeMode('replay');
  else run();
};
$('cancel').onclick = () => {
  job?.cancel();
  job = null;
  status('Run cancelled.');
  refresh();
  persist();
};
async function copySceneLink(url, message) {
  try {
    await navigator.clipboard.writeText(url);
    $('share-status').textContent = message;
  } catch {
    window.prompt('Copy this scene link', url);
  }
}
$('share').onclick = () => {
  $('share-status').textContent = '';
  const url = persist();
  if (canReplay()) return copySceneLink(url, 'Scene link copied.');
  $('share-reason').textContent = job
    ? 'The simulation is still running. You can wait for the results or copy a link to the current inputs.'
    : 'These inputs have no matching simulation results. Run the simulation first, or copy a draft link.';
  $('copy-draft').onclick = () => {
    $('share-warning').close();
    copySceneLink(url, 'Draft link copied.');
  };
  $('share-warning').showModal();
};
function restore() {
  halt();
  $('share-warning').close();
  job?.cancel();
  job = null;
  result = null;
  const state = readState();
  scene = state.scene;
  const v = state.view ?? {};
  $('share-status').textContent = v.savedReplay === false && v.mode !== 'replay'
    ? 'This scene has no saved run. Select ' + solveLabel() + ' to see its results.'
    : '';
  savedReplay = v.savedReplay === true;
  trackCoM = v.trackCoM === true;
  mode = modes.includes(v.mode) && v.mode !== 'replay' ? v.mode : 'rest';
  selected = scene.rest.length
    ? clamp(v.selected ?? 0, 0, scene.rest.length - 1)
    : -1;
  tool = v.tool === 'remove-face' ? 'remove-element' : tools.includes(v.tool) ? v.tool : 'move';
  step = v.step;
  iter = v.iteration;
  trial = v.trial;
  detail = Boolean(v.detail);
  lineSteps = v.lineSteps === true || (v.lineSteps === undefined && Boolean(v.detail || v.range));
  newtonRange = Array.isArray(v.newtonRange) ? v.newtonRange : null;
  highlight = Number.isSafeInteger(v.highlight) ? v.highlight : null;
  range = Array.isArray(v.range) ? v.range : null;
  picks =
    Array.isArray(v.picks) &&
    ['rest', 'settings'].includes(mode) &&
    tool === 'face'
      ? v.picks
          .filter((c) =>
            Array.isArray(c)
              ? c.length === 2 &&
                c.every((x) => Number.isFinite(x) && Math.abs(x) <= 100000)
              : Number.isInteger(c) && c >= 0 && c < scene.rest.length,
          )
          .slice(0, 2)
      : [];
  refresh();
  if (!board.restoreCamera(v.camera)) board.fit();
  status(state.warning ?? '');
  if (!location.hash) persist();
  if (v.mode === 'replay') run(v);
}
let restoreTimer;
function queueRestore() {
  clearTimeout(restoreTimer);
  restoreTimer = setTimeout(restore, 0);
}
window.addEventListener('popstate', queueRestore);
window.addEventListener('hashchange', queueRestore);
restore();
