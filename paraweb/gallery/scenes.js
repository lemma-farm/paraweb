import { defaultScene } from '../playground/state.js';

export const materials = {
  balanced: 'Squared strain + trace − log J',
  matched: 'Neo-Hookean · matched tangent',
  axial: 'Neo-Hookean · matched axial stiffness',
  neo: 'Neo-Hookean · equal μ',
};

function dynamic(material, mu, dt, steps, rest, triangles, pinned) {
  const scene = defaultScene();
  Object.assign(scene, { rest, triangles, pinned, initial: structuredClone(rest),
    velocities: rest.map(() => [0, 0]) });
  const poisson = material === 'matched' ? 0 : 0.3;
  const shear = material === 'matched' ? 4 + mu : material === 'axial' ? (8 + 2 * mu) / 3.5 : mu;
  Object.assign(scene.params, { dt, steps, young: 2 * (1 + poisson) * shear, poisson,
    selfCollision: false, collision: false, tolerance: 1e-10, maxNewton: 50 });
  if (material === 'balanced') scene.params.logPenalty = 'balanced-squared-strain';
  return scene;
}

export function tip(material, mu, dt, steps, { speed = 0, height = 1, q = 1, stretch = 1 } = {}) {
  const scene = dynamic(material, mu, dt, steps, [[-0.5, 0], [0.5, 0], [0, height]], [[0, 1, 2]], [0, 1]);
  scene.initial = [[-0.5 * stretch, 0], [0.5 * stretch, 0], [0, height * q]];
  scene.velocities[2][1] = -speed;
  return scene;
}

export function radial(material, mu, dt, steps, speed, spin = 0) {
  const r = 1 / Math.sqrt(3);
  const scene = dynamic(material, mu, dt, steps, [[0, r], [-0.5, -r / 2], [0.5, -r / 2]], [[0, 1, 2]], []);
  scene.velocities = scene.rest.map(([x, y]) => [(-speed*x - spin*y)/r, (-speed*y + spin*x)/r]);
  return scene;
}

// Matched draws across energies. The index alone fixes the geometry and velocity.
export const shapes = ['tip', 'hinge', 'free', 'square', 'fan', 'strip'];
export function sample(shape, index, material) {
  let seed = 1931 + shapes.indexOf(shape) * 10000 + index;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  }
  for (let i = 0; i < 5; i++) random();
  const pick = values => values[Math.floor(random() * values.length)];
  const dt = pick([0.025, 0.05, 0.1, 0.15, 0.2]);
  const mu = pick([0.01, 0.05, 0.1, 0.5, 1, 3]);
  const speed = pick([0.5, 1, 2, 3, 4, 6, 8]);
  const height = pick([0.25, 0.5, 0.75, 1]);
  const box = [[0, 0], [1, 0], [1, height], [0, height]];
  const [rest, triangles, pinned] = {
    tip: [[[0, 0], [1, 0], [0.5, height]], [[0, 1, 2]], [0, 1]],
    hinge: [[[0, 0], [1, 0], [0.5, height]], [[0, 1, 2]], [0]],
    free: [[[0, 0], [1, 0], [0.5, height]], [[0, 1, 2]], []],
    square: [box, [[0, 1, 2], [0, 2, 3]], [0, 1]],
    fan: [[...box, [0.5, height/2]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], [0, 1]],
    strip: [[...box, [0.125, 0], [0.125, height]], [[0, 4, 5], [0, 5, 3], [4, 1, 2], [4, 2, 5]], [0, 3]],
  }[shape];
  const scene = dynamic(material, mu, dt, 6, rest, triangles, pinned);
  if (index % 2) {
    const a = 0.5 + 0.6 * random(), b = 0.35 + 0.75 * random(), shear = random() - 0.5;
    scene.initial = rest.map(([x, y]) => [a*x + shear*y, b*y]);
  }
  scene.velocities = rest.map((_, i) => {
    const t = 2 * Math.PI * random();
    return pinned.includes(i) ? [0, 0] : [speed * Math.cos(t), speed * Math.sin(t)];
  });
  return scene;
}
