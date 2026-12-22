import { maxVectorComponent } from './velocity-arrows.js';
import { packState, scenePrefix, unpackState } from './packed-state.js';

const backends = ['polyfem', 'polyfem-js', 'polyfem-compare', 'wasm', 'js', 'compare'];
const modes = ['rest', 'initial', 'velocity', 'force', 'settings', 'replay'];
export const paramLimits = {
  dt: [0.0001, 0.2],
  steps: [1, 1000],
  young: [0.01, 100000],
  poisson: [0, 0.49],
  gravity: [0, 100],
  dHat: [0.001, 2],
  kappa: [0.001, 1000000],
  maxNewton: [1, 50],
  tolerance: [1e-10, 0.1],
  armijo: [1e-6, 0.25],
  shrink: [0.1, 0.9],
  maxTrials: [1, 40],
};

// Omitted fields in v1 links always use this baseline.
function v1SceneDefaults() {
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
      gravity: 0,
      groundY: 0,
      dHat: 0.08,
      kappa: 200,
      maxNewton: 35,
      tolerance: 1e-6,
      collision: true,
      selfCollision: true,
      statics: false,
      refineLineSearch: false,
      armijo: 0.0001,
      shrink: 0.5,
      maxTrials: 40,
    },
  };
}

export function defaultScene() {
  const scene = v1SceneDefaults();
  scene.params.collision = false;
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
    const limit = points === scene.velocities || points === scene.forces ? maxVectorComponent : 1e5;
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
  if (scene.params.logPenalty !== undefined && !['squared-strain-neg-log', 'balanced-squared-strain'].includes(scene.params.logPenalty))
    throw new Error('Unknown elastic material.');
  if (scene.params.density !== 1) throw new Error('Density must be one.');
  if (scene.params.groundY !== 0) throw new Error('Ground height must be zero.');
  if (scene.params.refineLineSearch !== undefined && typeof scene.params.refineLineSearch !== 'boolean')
    throw new Error('Invalid 1D minimization setting.');
  if (typeof scene.params.statics !== 'boolean')
    throw new Error('Invalid simulation mode.');
  if (typeof scene.params.collision !== 'boolean' ||
      typeof scene.params.selfCollision !== 'boolean')
    throw new Error('Invalid collision setting.');
}

function checkView(view) {
  if (!view || !modes.includes(view.mode)) throw new Error('Invalid editor or replay mode.');
  for (const key of ['step', 'iteration', 'trial']) {
    if (!Number.isSafeInteger(view[key]) || view[key] < 0) throw new Error('Invalid replay selection.');
  }
}

export function encodeState(scene, view) {
  checkScene(scene);
  checkView(view);
  return packState(scene, view, v1SceneDefaults(), defaultView());
}

export function readState(hash = location.hash) {
  const fallback = { scene: defaultScene(), view: defaultView() };
  if (!hash) return fallback;
  try {
    if (!hash.startsWith(scenePrefix)) throw new Error('Unrecognized scene link.');
    const { scene, view } = unpackState(hash.slice(scenePrefix.length), v1SceneDefaults(), fallback.view);
    checkScene(scene);
    checkView(view);
    return { scene, view };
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
