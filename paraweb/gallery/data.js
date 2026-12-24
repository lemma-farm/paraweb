import { encodeState } from '../playground/state.js';
import { playgroundVersion } from '../playground/release.js';
import { experiments, windows } from './families.js';
import { focus, spin } from './transfer/scenes.js';
import { neighbor } from './neighbors.js';
import { sample, tip } from './scenes.js';

// The generated CSV files contain only identifiers, numbers and empty cells.
export function parse(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const keys = header.split(',');
  return lines.map(line => Object.fromEntries(line.split(',').map((v,i) =>
    [keys[i], v === '' ? null : Number.isFinite(+v) ? +v : v])));
}

const cases = new Map([...experiments(), ...windows()].map(o => [o.key, o.scene]));

export function setup(row, half = false) {
  let scene, { step, iteration = 0, trial = 0 } = row;
  let detail = true;
  if (row.key) {
    scene = cases.get(row.key);
    if (row.target || row.family === 'radial') detail = false;
  } else if (row.family === 'focus' || row.family === 'spin') {
    const { material, parameter, q, angle, aspect, subdivisions, alpha } = row;
    scene = q ? spin(material, parameter, q) : focus(material, parameter, angle, aspect, subdivisions);
    step = q ? 1 : subdivisions+1;
    trial = alpha ? Math.round(-Math.log2(alpha)) : 0;
  } else if (row.case) {
    scene = tip(row.material, 1, 3/(1000*Math.sqrt(30)), 500, { height:row.H, speed:-row.v });
    scene.rest[0][0] = -row.width/2;
    scene.rest[1][0] = row.width/2;
    scene.initial = structuredClone(scene.rest);
    scene.velocities[2][0] = row.u;
    scene.params.tolerance = 1e-9;
    step = Math.round(row.t/scene.params.dt);
    detail = false;
  } else if (row.name) {
    scene = neighbor(row.name, row.material, row.radius, row.i, row.mode, half ? 2 : 1);
  } else {
    scene = sample(row.shape, row.i, row.material);
    scene.params.tolerance = 1e-6;
    if (half) { scene.params.steps *= 2; scene.params.dt /= 2; }
  }
  if (row.stopped) { step = row.completed+1; trial = iteration = 0; }
  if (half) { step *= 2; detail = false; iteration = trial = 0; }
  return { scene, view: { mode:'replay', step, iteration, trial, detail, lineSteps:detail } };
}

export function replay(row, half = false) {
  const {scene, view} = setup(row,half);
  return '../' + playgroundVersion + '/' + encodeState(scene,view);
}

export function paired(rows, model, field, threshold, low) {
  const groups = [[],[],[],[]], byId = new Map();
  for (const row of rows) {
    if (row.material === 'balanced') byId.set([row.name ?? row.shape,row.i].join('-'),row);
  }
  const bad = v => low ? v <= threshold : v >= threshold;
  for (const a of rows) {
    if (a.material !== model) continue;
    const b = byId.get([a.name ?? a.shape,a.i].join('-'));
    if (!b || [a,b].some(r => r.stopped || r[field] == null)) continue;
    const group = (bad(a[field]) ? 0 : 2) + (bad(b[field]) ? 0 : 1);
    groups[group].push([a,b]);
  }
  return groups;
}
