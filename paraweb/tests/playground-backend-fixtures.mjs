// Shared by Node and browser parity checks. All scenes are intentionally small.
import { defaultScene } from '../playground/state.js';

function sceneFrom(rest, triangles, params = {}) {
  return {
    rest,
    initial: structuredClone(rest),
    triangles,
    pinned: [],
    velocities: rest.map(() => [0, 0]),
    params: { ...defaultScene().params, steps: 8, ...params },
  };
}

function impact(params = {}) {
  const scene = sceneFrom(
    [
      [-0.25, 0.35],
      [0.25, 0.35],
      [0, 0.8],
    ],
    [[0, 1, 2]],
    {
      dt: 0.04,
      dHat: 0.12,
      kappa: 2000,
      steps: 7,
      ...params,
    },
  );
  scene.velocities.forEach((v) => {
    v[1] = -5;
  });
  return scene;
}

function twoBodies() {
  const scene = sceneFrom(
    [
      [-0.8, 1],
      [-0.4, 1],
      [-0.6, 1.35],
      [0.4, 1],
      [0.8, 1],
      [0.6, 1.35],
    ],
    [
      [0, 1, 2],
      [3, 4, 5],
    ],
    { dt: 0.07, steps: 6, gravity: 0, dHat: 0.09, kappa: 1500, maxNewton: 50 },
  );
  scene.pinned = [3, 4, 5];
  scene.velocities.slice(0, 3).forEach((v) => {
    v[0] = 10;
  });
  return scene;
}

// Two tips of one connected U-shaped sheet lie inside the contact distance.
// Only the two vertices at the top of the right arm are free.
function foldedSheet() {
  const rest = [1, 1.2, 1.6].flatMap(y => [0, 0.2, 0.26, 0.46].map(x => [x, y]));
  const triangles = [[0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7],
    [2, 7, 6], [4, 5, 9], [4, 9, 8], [6, 7, 11], [6, 11, 10]];
  const scene = sceneFrom(rest, triangles, { dt: 0.025, steps: 2, gravity: 0,
    dHat: 0.09, kappa: 20, maxNewton: 50 });
  scene.pinned = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return scene;
}

export function contactFixtures() {
  const probes = [];
  for (const selfCollision of [false, true]) {
    const collision = !selfCollision;
    const mode = collision ? 'ground only' : 'self-contact only';
    const falling = impact({ steps: 2, collision, selfCollision });
    const sliding = twoBodies();
    Object.assign(sliding.params, { steps: 2, collision, selfCollision });
    const folded = foldedSheet();
    Object.assign(folded.params, { collision, selfCollision });
    probes.push(
      { name: 'falling triangle, ' + mode, scene: falling, feature: 'ground' },
      { name: 'disconnected triangles, ' + mode, scene: sliding, feature: 'disconnected' },
      { name: 'two arms of one sheet, ' + mode, scene: folded, feature: 'connected' },
    );
  }
  return probes;
}

export function loadedTriangle(statics) {
  const scene = sceneFrom([[0, 0], [1, 0], [0, 1]], [[0, 1, 2]], {
    statics, steps: 3, dt: 0.05, gravity: 3, density: 3, young: 30,
    poisson: 0.25, collision: false, maxNewton: 30, tolerance: 1e-10,
  });
  if (statics) {
    scene.pinned = [0, 1];
    // The displaced apex is the requested starting iterate. At equilibrium
    // F is simple shear of 1/4. The vertical tip load cancels gravity.
    scene.initial[2] = [-0.125, 0.875];
    scene.forces = [[90, -13], [50, 20], [1.5, 1.5]];
    scene.velocities[2] = [3, -4];
  } else {
    // All vertices have mass 1/2. Uniform acceleration keeps the triangle rigid.
    scene.forces = scene.rest.map(() => [1, 0.5]);
    scene.velocities = scene.rest.map(() => [0.25, 0.75]);
  }
  return scene;
}

function largePatch() {
  const points = [],
    faces = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 6; x++) {
      points.push([x / 4, 1 + y / 4]);
      if (x > 0 && y > 0) {
        const i = 6 * y + x;
        faces.push([i - 7, i - 6, i], [i - 7, i, i - 1]);
      }
    }
  }
  const scene = sceneFrom(points, faces, { steps: 3 });
  scene.pinned = [18, 23];
  scene.velocities[0] = [1, -3];
  return scene;
}

function seededPatch(seed) {
  let state = seed;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const scene = defaultScene();
  scene.params.steps = 9;
  scene.params.dt = 0.01 + 0.03 * random();
  scene.params.poisson = 0.1 + 0.32 * random();
  scene.params.young = 30 + 320 * random();
  scene.params.shrink = 0.3 + 0.4 * random();
  for (const [i, p] of scene.initial.entries()) {
    p[0] += 0.03 * (random() - 0.5);
    p[1] += 0.03 * (random() - 0.5);
    scene.velocities[i] = [random() - 0.5, -2 - 3 * random()];
  }
  return scene;
}

export function fixtures() {
  const pinned = impact();
  pinned.pinned = [0];
  const fixed = impact();
  fixed.pinned = [0, 1, 2];
  const inverted = impact();
  [inverted.initial[0], inverted.initial[1]] = [
    inverted.initial[1],
    inverted.initial[0],
  ];
  const malformed = impact();
  malformed.triangles[0][1] = 99;
  const clockwise = impact();
  clockwise.triangles[0].reverse();
  const squeeze = impact({ collision: false, dt: 0.1, steps: 3 });
  squeeze.pinned = [0, 1];
  squeeze.velocities[2] = [0, -100];
  return [
    { name: 'default drop', scene: defaultScene() },
    ...contactFixtures(),
    { name: 'static loaded shear', scene: loadedTriangle(true) },
    { name: 'dynamic uniform nodal force and gravity', scene: loadedTriangle(false) },
    { name: 'negative-log squared strain impact', scene: impact({ young: 2.6, logPenalty: 'squared-strain-neg-log' }) },
    { name: 'balanced squared strain impact', scene: impact({ young: 2.6, logPenalty: 'balanced-squared-strain' }) },
    { name: 'squared strain impact', scene: impact({ young: 2.6, logPenalty: 'squared-strain-log' }) },
    { name: 'spectral log impact', scene: impact({ logPenalty: 'trace-of-square' }) },
    {
      name: 'ground barrier',
      scene: impact(),
      contact: 'Ground contact',
      crossesGround: false,
    },
    {
      name: 'collision disabled',
      scene: impact({ collision: false }),
      crossesGround: true,
    },
    { name: 'one pinned vertex', scene: pinned },
    { name: 'all vertices fixed', scene: fixed },
    { name: 'clockwise triangle', scene: clockwise },
    {
      name: 'moving and fixed triangular bodies',
      scene: twoBodies(),
      contact: 'Continuous contact bound',
    },
    {
      name: 'triangle inversion backtracking',
      scene: squeeze,
      contact: 'Triangle inversion',
    },
    { name: '24-vertex 30-triangle patch', scene: largePatch() },
    {
      name: 'Newton iteration limit',
      scene: impact({ maxNewton: 1, tolerance: 1e-10 }),
      failure: 'Newton iteration limit reached',
    },
    {
      name: 'line search exhausted',
      scene: impact({ maxTrials: 1 }),
      failure: 'Line search exhausted',
    },
    { name: 'inverted input', scene: inverted, invalid: true },
    { name: 'invalid triangle index', scene: malformed, invalid: true },
    ...[1, 17, 93, 412, 2097, 7319, 55555, 20261217].map((seed) => ({
      name: `seed ${seed}`,
      scene: seededPatch(seed),
    })),
  ];
}
