import { maxVelocityComponent } from './velocity-arrows.js';
import { inflateSync } from 'fflate';
import { clearDragVector, packState, unpackState } from './packed-state.js';

// Changing the solver model or the interpretation of a saved field requires a new link version.
const prefix = '#ipc2=';
const legacyPrefix = '#ipc1=';
const backends = ['polyfem', 'polyfem-js', 'polyfem-compare', 'wasm', 'js', 'compare'];
const maxBytes = 32 * 1024;
const modes = ['rest', 'initial', 'velocity', 'force', 'settings', 'replay', 'source'];
export const paramLimits = {
  dt: [0.0001, 0.2],
  steps: [1, 120],
  young: [0.01, 100000],
  poisson: [0, 0.49],
  density: [0.01, 1000],
  gravity: [0, 100],
  groundY: [-100, 100],
  dHat: [0.001, 2],
  kappa: [0.001, 1000000],
  maxNewton: [1, 50],
  tolerance: [1e-10, 0.1],
  armijo: [1e-6, 0.25],
  shrink: [0.1, 0.9],
  maxTrials: [1, 40],
};

// These defaults are part of the v3 wire format. Keep them stable when adding presets.
function v3Scene() {
  const rest = [
    [-0.64, 0.14],
    [0.47, 0.22],
    [0.36, 1.03],
    [-0.58, 0.93],
  ];
  return {
    backend: 'polyfem',
    rest,
    initial: rest.map((point) => point.slice()),
    velocities: [
      [0.55, -6],
      [0.35, -6.4],
      [0.35, -6.4],
      [0.55, -6],
    ],
    triangles: [
      [0, 1, 2],
      [0, 2, 3],
    ],
    pinned: [],
    params: {
      dt: 0.025,
      steps: 45,
      young: 90,
      poisson: 0.3,
      density: 1,
      gravity: 9.81,
      groundY: 0,
      dHat: 0.08,
      kappa: 200,
      maxNewton: 35,
      tolerance: 1e-6,
      collision: true,
      armijo: 0.0001,
      shrink: 0.5,
      maxTrials: 40,
    },
  };
}

export function defaultScene() {
  const scene = v3Scene();
  scene.params.gravity = 0;
  return scene;
}

function defaultView() {
  return { mode: 'rest', step: 0, iteration: 0, trial: 0, detail: false };
}

// Editing drafts may have isolated nodes, empty connectivity or infeasible geometry.
// The solver performs the physical checks when the user runs the scene.
function checkScene(scene) {
  if (!backends.includes(scene.backend)) throw new Error('Unknown solver backend.');
  const count = scene.rest?.length;
  const fields = [scene.rest, scene.initial, scene.velocities];
  if (scene.forces !== undefined) fields.push(scene.forces);
  for (const points of fields) {
    const limit = points === scene.velocities ? maxVelocityComponent : 1e5;
    if (
      !Array.isArray(points) ||
      points.length !== count ||
      count > 24 ||
      !points.every(
        (p) => Array.isArray(p) && p.length === 2 && p.every((v) => Number.isFinite(v) && Math.abs(v) <= limit),
      )
    ) {
      throw new Error('Invalid node coordinates, velocities or forces.');
    }
  }
  const validIndex = (i) => Number.isInteger(i) && i >= 0 && i < count;
  if (
    !Array.isArray(scene.triangles) ||
    scene.triangles.length > 40 ||
    !scene.triangles.every((t) => Array.isArray(t) && t.length === 3 && t.every(validIndex)) ||
    !Array.isArray(scene.pinned) ||
    !scene.pinned.every(validIndex)
  ) {
    throw new Error('Invalid triangle or fixed-node index.');
  }
  for (const [name, [min, max]] of Object.entries(paramLimits)) {
    const value = scene.params?.[name];
    if (
      !Number.isFinite(value) ||
      value < min ||
      value > max ||
      (['steps', 'maxNewton', 'maxTrials'].includes(name) && !Number.isInteger(value))
    ) {
      throw new Error(`Invalid parameter ${name}.`);
    }
  }
  if (scene.params.logPenalty !== undefined && !['trace-of-square', 'squared-strain-log', 'squared-strain-neg-log', 'balanced-squared-strain'].includes(scene.params.logPenalty))
    throw new Error('Unknown elastic material.');
  if (scene.params.statics !== undefined && typeof scene.params.statics !== 'boolean')
    throw new Error('Invalid simulation mode.');
  if (typeof scene.params.collision !== 'boolean' ||
      (scene.params.selfCollision !== undefined && typeof scene.params.selfCollision !== 'boolean'))
    throw new Error('Invalid collision setting.');
}

export function encodeState(scene, view) {
  const savedScene = scene.backend === undefined ? { ...scene, backend: 'js' } : scene;
  return packState(savedScene, view, v3Scene(), defaultView());
}

// Keep old contact experiments at the same distance from the newly fixed ground.
function restoreGround(scene, view) {
  const height = scene.params.groundY;
  scene.params.groundY = 0;
  if (!height || !scene.params.collision) return;
  if ([...scene.rest, ...scene.initial].some(([, y]) => Math.abs(y - height) > 1e5)) {
    // At the editor boundary a translated mesh would no longer be shareable.
    view.savedReplay = false;
    if (view.mode === 'replay') view.mode = 'initial';
    return 'The ground is now at y = 0. The mesh was already at the coordinate limit, so its positions were kept. Run again to update the results.';
  }
  const shift = ([x, y]) => [x, y - height];
  scene.rest = scene.rest.map(shift);
  scene.initial = scene.initial.map(shift);
  // Rounding after a translation may make an old compact offset inexact.
  for (const i of Object.keys(scene.dragData?.initial ?? {})) clearDragVector(scene, 'initial', i);
  if (Array.isArray(view.camera) && view.camera.length === 3) view.camera[1] -= height;
  if (Array.isArray(view.picks)) view.picks = view.picks.map(p => Array.isArray(p) ? shift(p) : p);
}

export function readState(hash = location.hash) {
  const fallback = { scene: defaultScene(), view: defaultView() };
  if (!hash) return fallback;
  try {
    let scene, view;
    if (hash.startsWith('#ipc3=') || hash.startsWith('#ipc4=')) {
      ({ scene, view } = unpackState(hash.slice(6), v3Scene(), defaultView(), hash.startsWith('#ipc4=')));
    } else {
      const legacy = hash.startsWith(legacyPrefix);
      if (!legacy && !hash.startsWith(prefix)) throw new Error('Unknown link version.');
      const encoded = hash.slice(legacy ? legacyPrefix.length : prefix.length);
      if (encoded.length > maxBytes * 1.4 || !/^[a-zA-Z0-9_-]+$/.test(encoded))
        throw new Error('Invalid link encoding.');
      const bytes = Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
        c.charCodeAt(0),
      );
      const data = inflateSync(bytes, new Uint8Array(maxBytes + 1));
      if (data.length > maxBytes) throw new Error('Scene exceeds the size limit.');
      ({ scene, view } = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data)));
      if (legacy && scene.backend === undefined) scene.backend = 'js';
    }
    for (const name of ['armijo', 'shrink', 'maxTrials']) {
      if (scene.params[name] === undefined) scene.params[name] = fallback.scene.params[name];
    }
    checkScene(scene);
    if (!view || !modes.includes(view.mode)) throw new Error('Invalid editor or replay mode.');
    for (const key of ['step', 'iteration', 'trial']) {
      if (!Number.isSafeInteger(view[key]) || view[key] < 0) throw new Error('Invalid replay selection.');
    }
    const warning = restoreGround(scene, view);
    return { scene, view: { ...defaultView(), ...view }, ...(warning && { warning }) };
  } catch (error) {
    return { ...fallback, warning: `Could not open this scene. ${error.message}` };
  }
}

let timer;
let pending;
let credits = 12;
let lastUpdate = 0;

function updateAddress() {
  clearTimeout(timer);
  timer = undefined;
  if (!pending) return;
  const now = performance.now();
  credits = Math.min(12, credits + (now - lastUpdate) / 400);
  lastUpdate = now;
  // Apply discrete edits immediately and coalesce fast playback below browser history quotas.
  if (credits < 1) {
    timer = setTimeout(updateAddress, Math.ceil((1 - credits) * 400));
    return;
  }
  if (location.href !== pending) {
    history.replaceState(null, '', pending);
    credits -= 1;
  }
  pending = undefined;
}

export function writeState(scene, view) {
  const url = new URL(location.href);
  url.hash = encodeState(scene, view);
  pending = url.href;
  if (!timer) updateAddress();
  return url.href;
}

if (typeof window !== 'undefined') {
  function discardPending() {
    clearTimeout(timer);
    timer = undefined;
    pending = undefined;
  }
  window.addEventListener('popstate', discardPending);
  window.addEventListener('hashchange', discardPending);
}
