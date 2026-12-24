import { neighborhoods, distance, neighbor } from './neighbors.js';
import { writeFileSync } from 'node:fs';
import { read, survey } from './batch.mjs';
import { experiments, windows, turningPoint } from './families.js';
import { measure, deformationDifference, gradient, radialEvents } from './measure.js';

function save(name, records) {
  const cols = Object.keys(records[0]);
  const lines = records.map(obj => cols.map(col => {
    const v = obj[col];
    if (typeof v === 'string') return v;
    return Number.isFinite(v) ? +v.toPrecision(10) : '';
  }).join(','));
  writeFileSync(new URL(name + '.csv', import.meta.url), [cols.join(','), ...lines, ''].join('\n'));
  console.log(name, records.length);
}

const cases = [];
for (const { key, scene, material, mu, family, x, n, offset, spin, scale = 1 } of [...experiments(), ...windows()]) {
  const trace = read(key);
  const vertical = ['depth', 'kick', 'window'].includes(family);
  const speed = family === 'radial' ? Math.hypot(x, spin) : -scene.velocities[2][1];
  const target = family === 'kick' ? turningPoint(material, mu, speed) : vertical ? x : null;
  const stats = measure(scene, trace);
  if (vertical && trace.steps.length) {
    const heights = trace.steps.map(t => t.positions[2][1]);
    stats.step = 1 + heights.indexOf(Math.min(...heights));
    stats.iteration = stats.trial = 0;
  }
  const radial = family==='radial' && spin===0 ? radialEvents(scene,trace) : {};
  if (family==='radial') {
    stats.step = radial.flip ?? radial.saddle ?? radial.departure ?? 1;
    stats.iteration = stats.trial = 0;
  }
  const first = trace.steps[0];
  const F = first && gradient(first.positions, scene.rest, scene.triangles[0]);
  cases.push({ key, family, material, mu, x, offset, spin, n, scale, h: scene.params.dt/scale,
    speed, ...stats, target, ratio: target && stats.minJ / target,
    firstAlpha: first?.iterations[0]?.trials.find(t => t.accepted)?.alpha,
    firstC: F && (F[0]+F[3])/2, firstD: F && (F[2]-F[1])/2,
    flip: radial.flip, saddle: radial.saddle, before: radial.before, after: radial.after, departure: radial.departure });
}
save('families', cases);

const pairs = [], strict = [];
for (const { key, scene, shape, i, material } of survey()) {
  const { young, poisson, dt } = scene.params;
  const base = { shape, i, material, triangles: scene.triangles.length, h: dt,
    speed: Math.max(...scene.velocities.map(v => Math.hypot(...v))), mu: young / (2*(1+poisson)), poisson };
  const hard = read(key);
  strict.push({ ...base, ...measure(scene, hard),
    failureGradient: hard.failure?.iterations.at(-1)?.residual });
  if (material === 'neo') continue;
  const coarse = read(key + '-r1'), fine = read(key + '-r2');
  pairs.push({ ...base, ...measure(scene, coarse), fineStopped: Number(Boolean(fine.failure)),
    difference: deformationDifference(scene, coarse, fine) });
}
save('survey', pairs);
save('strict', strict);


const nearby = [];
for (const { key, name, mode, radius, i, material, scene } of neighborhoods()) {
  const run = read(key);
  const fine = mode === 'joint' && read(key + '-half');
  const base = neighbor(name, material, 0, 0);
  const failed = run.failure ? key : fine?.failure ? key + '-half' : null;
  const retry = factor => failed ? Number(Boolean(read(failed + '-retry' + factor).failure)) : null;
  nearby.push({ name, mode, radius, i, material, ...distance(base,scene), ...measure(scene,run),
    retryStopped: retry(''), retryHalfStopped: retry(2), retryQuarterStopped: retry(4),
    fineStopped: fine ? Number(Boolean(fine.failure)) : null,
    difference: fine ? deformationDifference(scene,run,fine) : null });
}
save('nearby', nearby);
