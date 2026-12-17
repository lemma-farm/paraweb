import './style.css';
import { renderSearchLine } from './search-line.js';
import { renderConvergence } from './convergence.js';
import { renderSource } from './source.js';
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
  setDragScale,
  setVelocityMultiplier,
  setDragVector,
  clearDragVector,
} from './packed-state.js';
import { startSimulation } from './run.js';

const $ = (id) => document.getElementById(id);
const modes = ['rest', 'initial', 'velocity', 'replay', 'source'];
const tools = ['move', 'add', 'face', 'remove-face'];
const labels = {
  dt: 'Time step (s)',
  steps: 'Time steps',
  young: 'Young’s modulus',
  poisson: 'Poisson ratio',
  density: 'Density',
  gravity: 'Gravity',
  groundY: 'Ground height',
  dHat: 'Barrier distance',
  kappa: 'Barrier stiffness',
  maxNewton: 'Max Newton iterations',
  tolerance: 'Newton tolerance',
  armijo: 'Armijo coefficient',
  shrink: 'Backtrack factor',
  maxTrials: 'Max line-search trials',
};
const hints = {
  rest: 'Drag a vertex to edit the rest mesh.',
  initial: 'Drag vertices to set their starting positions.',
  velocity:
    'Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show 0.22 seconds of travel.',
  replay:
    'Scrub the timeline or select a Newton iteration to inspect its search direction.',
  add: 'Click empty space to add a vertex.',
  face: 'Click three corners. Nearby vertices snap into place.',
  'remove-face': 'Click inside a triangle to remove it.',
};
const numeric = (n) =>
  Number.isFinite(n) ? Number(n.toPrecision(5)).toString() : '—';
const clamp = (n, low, high) =>
  Math.max(low, Math.min(high, Number.isInteger(n) ? n : low));
const option = (text, value) => new Option(text, String(value));
let scene,
  mode = 'rest',
  tool = 'move',
  initialPin = false,
  selected = -1,
  picks = [];
let result = null,
  savedReplay = false,
  sourceRendered = false,
  job = null,
  step = 0,
  iter = 0,
  trial = 0,
  detail = false,
  range = null,
  timer = null,
  playback = '';
const status = (message) => {
  $('status').textContent = message;
};
const persist = () =>
  writeState(scene, {
    mode,
    step,
    iteration: iter,
    trial,
    detail,
    range,
    savedReplay: Boolean(result) || savedReplay,
    selected,
    tool,
    initialPin,
    picks: [...picks],
    camera: board.getCamera(),
    settings: $('settings').open,
  });
const pointArray = () =>
  mode === 'velocity'
    ? scene.velocities
    : mode === 'rest'
      ? scene.rest
      : scene.initial;
const record = () =>
  step > 0 ? (result?.steps[step - 1] ?? result?.failure) : null;
const iterations = () => record()?.iterations ?? [];
const chosenIter = () => (detail ? iterations()[iter] : null);
function orderedTrials() {
  return iterations().flatMap((iteration, i) =>
    iteration.trials.map((_, j) => [i, j]),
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
function boardState() {
  const iteration = mode === 'replay' ? chosenIter() : null;
  let points = mode === 'rest' ? scene.rest : scene.initial;
  if (mode === 'replay') {
    points = record()?.positions ?? scene.initial;
    if (iteration) {
      const alpha = iteration.trials[trial]?.alpha ?? 0;
      points = iteration.start.map((p, i) =>
        p.map((x, d) => x + alpha * iteration.direction[i][d]),
      );
    }
  }
  return {
    scene,
    mode,
    tool,
    initialPin,
    picks,
    selected,
    points,
    iteration,
    result,
  };
}
function halt() {
  clearInterval(timer);
  timer = null;
  playback = '';
  $('play').textContent = 'Play steps';
  $('trace-play').textContent = 'Play search';
}
function invalidate() {
  halt();
  if (job) {
    job.cancel();
    job = null;
  }
  result = null;
  range = null;
  savedReplay = false;
  step = iter = trial = 0;
  detail = false;
  if (mode === 'replay') mode = 'initial';
  status('');
}
function updateCoordinates() {
  const p = pointArray()[selected];
  $('x').value = p?.[0] ?? '';
  $('y').value = p?.[1] ?? '';
  const locked =
    mode === 'replay' ||
    !p ||
    (mode === 'velocity' && scene.pinned.includes(selected));
  $('x').disabled = $('y').disabled = locked;
  $('x-label').textContent = mode === 'velocity' ? 'X velocity' : 'X position';
  $('y-label').textContent = mode === 'velocity' ? 'Y velocity' : 'Y position';
}
function refresh() {
  const source = mode === 'source';
  $('source-panel').hidden = !source;
  for (const selector of ['.artboard', '.caption', '.inspector'])
    document.querySelector(selector).hidden = source;
  if (source && !sourceRendered) {
    renderSource($('source-panel'));
    sourceRendered = true;
  }
  document.querySelectorAll('[data-mode]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    b.disabled = b.dataset.mode === 'replay' && !result && !savedReplay;
  });
  document
    .querySelectorAll('[data-tool]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.tool === tool)),
    );
  $('tools').hidden = mode !== 'rest';
  $('editor-heading').hidden = !['rest', 'initial', 'velocity'].includes(mode);
  $('initial-tools').hidden = mode !== 'initial';
  document
    .querySelectorAll('[data-initial-tool]')
    .forEach((button) =>
      button.setAttribute(
        'aria-pressed',
        String((button.dataset.initialTool === 'pin') === initialPin),
      ),
    );
  $('cancel-face').hidden = !picks.length;
  $('mesh-panel').hidden = mode === 'replay';
  $('remove').hidden = $('clear').hidden = mode !== 'rest';
  $('remove').disabled = selected < 0;
  $('pin-label').hidden = mode === 'replay';
  $('drag-scale-label').hidden = mode !== 'initial';
  $('velocity-multiplier-label').hidden = mode !== 'velocity';
  for (const [id, scale] of [
    ['drag-scale', scene.dragScale ?? 1],
    ['velocity-multiplier', scene.velocityMultiplier ?? 1],
  ]) {
    $(id).value = Math.log2(scale);
    $(id + '-value').textContent = scale + '×';
    $(id).setAttribute('aria-valuetext', scale + '×');
  }
  $('pin').disabled = selected < 0;
  $('pin').checked = scene.pinned.includes(selected);
  $('vertex').replaceChildren(
    ...scene.rest.map((_, i) => option('Vertex ' + (i + 1), i)),
  );
  $('vertex').value = selected;
  $('vertex').disabled = mode === 'replay' || !scene.rest.length;
  updateCoordinates();
  $('size').textContent =
    scene.rest.length + ' vertices · ' + scene.triangles.length + ' triangles';
  let hint = hints[mode] ?? '';
  if (mode === 'rest' && tool !== 'move') hint = hints[tool];
  if (mode === 'rest' && tool === 'face' && picks.length)
    hint =
      'Choose corner ' + (picks.length + 1) + ' of 3. Press Escape to cancel.';
  if (mode === 'initial' && initialPin)
    hint = 'Click a vertex to pin or unpin it at its initial position.';
  $('hint').textContent = hint;
  for (const name of Object.keys(labels))
    $('param-' + name).value = scene.params[name];
  $('param-collision').checked = scene.params.collision;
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
  $('run').disabled = Boolean(job);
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
  const visible = visibleTrials();
  const visibleIterations = new Set(visible.map(([i]) => i));
  const visibleTrialNumbers = visible
    .filter(([i]) => i === iter)
    .map(([, j]) => j);
  $('step').max = result.steps.length + (result.failure ? 1 : 0);
  $('step').value = step;
  $('step-value').textContent = failure
    ? 'Failed step ' + step
    : step + ' / ' + result.steps.length;
  $('time').textContent = failure
    ? 'Attempt at ' + numeric(step * scene.params.dt) + ' s'
    : 't = ' + numeric(step * scene.params.dt) + ' s';
  $('iteration').replaceChildren(
    option('Step result', -1),
    ...all.flatMap((_, i) =>
      !range || visibleIterations.has(i)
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
  $('trace-play').disabled = !visible.length;
  $('play').disabled = !result.steps.length;
  $('legend').hidden = !iteration;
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
    { range, iteration: iter, trial, detail },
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
      : 'Initial positions and velocities';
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
  if (
    i < 0 ||
    !value.every((x) => Number.isFinite(x) && Math.abs(x) <= 100000)
  ) {
    status('Enter coordinates and velocities between −100000 and 100000.');
    return;
  }
  if (mode === 'rest') {
    const original = scene.rest[i];
    if (original.every((x, d) => x === scene.initial[i][d]))
      scene.initial[i] = [...value];
    clearDragVector(scene, 'initial', i);
  }
  if (mode === 'velocity' && scene.pinned.includes(i)) return;
  if (dragged && ['initial', 'velocity'].includes(mode)) {
    try {
      setDragVector(scene, mode, i, value);
    } catch (error) {
      status(error.message);
      return;
    }
  } else {
    if (mode !== 'rest') clearDragVector(scene, mode, i);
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
  if (action === 'pin') togglePin(i);
  else if (action === 'pick' && mode === 'rest') {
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
      } else if (tool === 'remove-face') {
        const face = triangleAt(scene, p);
        if (face < 0) throw Error('Click inside a triangle.');
        invalidate();
        selectAfterRemoval(removeTriangle(scene, face));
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
  if (step !== next) range = null;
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
      camera: board.getCamera(),
    });
    return;
  }
  const wasSource = mode === 'source';
  mode = value;
  if (!wasSource && value !== 'source') picks = [];
  refresh();
  if (!wasSource && value !== 'source') board.fit();
  persist();
}
for (const button of document.querySelectorAll('[data-mode]'))
  button.onclick = () => changeMode(button.dataset.mode);
for (const button of document.querySelectorAll('[data-initial-tool]'))
  button.onclick = () => {
    initialPin = button.dataset.initialTool === 'pin';
    refresh();
    persist();
  };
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
  $('parameters').append(wrapper);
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
$('backend').onchange = () => {
  invalidate();
  scene.backend = $('backend').value;
  refresh();
  persist();
};
for (const [id, setScale] of [
  ['drag-scale', setDragScale],
  ['velocity-multiplier', setVelocityMultiplier],
]) {
  $(id).oninput = () => {
    try {
      setScale(scene, 2 ** $(id).valueAsNumber);
      invalidate();
    } catch (error) {
      status(error.message);
    }
    refresh();
    persist();
  };
}
const collisionLabel = document.createElement('label');
collisionLabel.className = 'check';
collisionLabel.style.display = 'flex';
const collision = document.createElement('input');
collision.type = 'checkbox';
collision.id = 'param-collision';
collisionLabel.append(collision, 'Collision');
$('parameters').prepend(collisionLabel);
collision.onchange = () => {
  invalidate();
  scene.params.collision = collision.checked;
  refresh();
  persist();
};
$('fit').onclick = () => {
  board.fit();
  persist();
};
$('zoom-in').onclick = () => {
  board.zoom(0.8);
  persist();
};
$('zoom-out').onclick = () => {
  board.zoom(1.25);
  persist();
};
$('settings').ontoggle = () => {
  if (scene) persist();
};
$('step').oninput = () => {
  halt();
  setStep(Number($('step').value));
};
$('iteration').onchange = () => {
  halt();
  const index = Number($('iteration').value);
  if (index < 0) setStep(step);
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
  const sequence = visibleTrials();
  if (!sequence.length) return;
  let index = detail
    ? sequence.findIndex(([i, j]) => i === iter && j === trial)
    : -1;
  if (index < 0 || index === sequence.length - 1) {
    index = 0;
    showTrial(...sequence[index]);
  }
  playback = 'trace';
  $('trace-play').textContent = 'Pause search';
  timer = setInterval(() => {
    if (++index < sequence.length) showTrial(...sequence[index]);
    else halt();
  }, 480);
};
async function run(restoreView = null) {
  halt();
  job?.cancel();
  result = null;
  range = null;
  savedReplay = false;
  step = iter = trial = 0;
  detail = false;
  if (mode === 'replay' || mode === 'source') mode = 'initial';
  let active;
  try {
    active = startSimulation(scene, (completed) => {
      if (job === active)
        status('Solving step ' + completed + ' / ' + scene.params.steps + '…');
    });
    job = active;
    status('Running simulation…');
    refresh();
    const output = await active.promise;
    if (job !== active) return;
    result = output;
    if (mode !== 'source') mode = 'replay';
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
    const allTrials = orderedTrials();
    range = validRange(restoreView?.range, allTrials.length);
    if (detail && range) {
      const index = allTrials.findIndex(([i, j]) => i === iter && j === trial);
      [iter, trial] = allTrials[clamp(index, ...range)];
    }
    status(
      result.failure
        ? 'Stopped at step ' +
            result.failure.step +
            ' · ' +
            result.failure.reason
        : result.steps.length +
            (result.steps.length === 1
              ? ' step completed.'
              : ' steps completed.'),
    );
    if (!board.restoreCamera(restoreView?.camera) && mode !== 'source')
      board.fit();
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
$('run').onclick = () => run();
$('cancel').onclick = () => {
  job?.cancel();
  job = null;
  status('Run cancelled.');
  refresh();
  persist();
};
$('share').onclick = async () => {
  const url = persist();
  try {
    await navigator.clipboard.writeText(url);
    status('Scene link copied.');
  } catch {
    window.prompt('Copy this scene link', url);
  }
};
function restore() {
  halt();
  job?.cancel();
  job = null;
  result = null;
  const state = readState();
  scene = state.scene;
  const v = state.view ?? {};
  savedReplay = v.savedReplay === true;
  mode = modes.includes(v.mode) && v.mode !== 'replay' ? v.mode : 'rest';
  selected = scene.rest.length
    ? clamp(v.selected ?? 0, 0, scene.rest.length - 1)
    : -1;
  tool = tools.includes(v.tool) ? v.tool : 'move';
  initialPin = v.initialPin === true;
  step = v.step;
  iter = v.iteration;
  trial = v.trial;
  detail = Boolean(v.detail);
  range = Array.isArray(v.range) ? v.range : null;
  picks =
    Array.isArray(v.picks) &&
    ['rest', 'source'].includes(mode) &&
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
  $('settings').open = v.settings === true;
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
