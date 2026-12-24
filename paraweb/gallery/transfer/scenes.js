import { radial } from '../scenes.js';

// Spin after isotropic compression. Choose h close to cancellation of the
// rotational curvature for the matched neo-Hookean material only.
export function spin(material, epsilon, q = 0.5) {
  const h = 1 / Math.sqrt(90 * (1 + epsilon));
  const scene = radial(material, 1, h, 1, 0, 0.25);
  scene.initial = scene.rest.map(point => point.map(x => q * x));
  scene.params.tolerance = 1e-8;
  return scene;
}

// The first predictor is p R(angle) X, with X the starting rest position.
export function focus(material, p, angle = 0.2, aspect = 1, subdivisions = 1) {
  const h = 0.1;
  const scene = radial(material, 1, h / subdivisions, 2 * subdivisions, 0);
  scene.rest = scene.rest.map(([x, y]) => [x * aspect, y]);
  scene.initial = structuredClone(scene.rest);
  const c = p * Math.cos(angle) - 1, s = p * Math.sin(angle);
  scene.velocities = scene.rest.map(([x, y]) => [(c*x - s*y)/h, (s*x + c*y)/h]);
  scene.params.tolerance = 1e-9;
  return scene;
}
