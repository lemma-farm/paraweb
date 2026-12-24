import assert from 'node:assert/strict';
import { law, turningPoint } from '../families.js';

const end = 3 / Math.sqrt(30);
const mu = 1;

// q + 3h² W'(q) increases from -∞ to +∞ and is 1 at q = 1.
function root(material, a, q, b) {
  let lo = 0, hi = Math.max(1, b);
  let x = b > 0 ? b : q;
  for (let j = 0; j < 64; j++) {
    const { d, dd } = law(material, mu, x);
    const r = x - b + a*d;
    if (Math.abs(r) <= 8 * Number.EPSILON * (x + Math.abs(b))) return x;
    if (r > 0) hi = x;
    else lo = x;
    const next = x - r / (1 + a*dd);
    x = lo < next && next < hi ? next : (lo + hi)/2;
  }
  throw Error('Unresolved backward Euler step');
}

// Independent positive root for neo-Hookean elasticity with λ = 0.
function quadratic(a, b) {
  const B = 5*a, A = 1 + B;
  const disc = Math.sqrt(b*b + 4*A*B);
  return b < 0 ? 2*B/(disc-b) : (b+disc)/(2*A);
}

function solve(material, speed, n, check = false) {
  const h = end/n, a = 3*h*h;
  let q = 1, v = -speed, minimum = 1, energy = speed*speed/6;
  for (let i = 0; i < n; i++) {
    const b = q + h*v;
    q = check ? quadratic(a, b) : root(material, a, q, b);
    const { W, d } = law(material, mu, q);
    // The impulse formula avoids differencing two nearly equal heights.
    v -= 3*h*d;
    minimum = Math.min(minimum, q);
    const next = W + v*v/6;
    assert.ok(next <= energy + 1e-12);
    energy = next;
  }
  return minimum;
}

function measure(material, target) {
  const { W, dd } = law(material, mu, target);
  const speed = Math.sqrt(6*W), tau = 1/Math.sqrt(3*dd);
  const { W: goalEnergy, d } = law(material, mu, 1.1*target);
  const bound = Math.sqrt(6*(W - goalEnergy))/(-3*d);
  const ratio = n => solve(material, speed, n) / target;

  // Bracket one crossing. Sampling the turn on the grid introduces small
  // oscillations, so the passing count need not be the first ever pass.
  let fail = Math.max(1, Math.floor(end/bound)), pass = 2*fail;
  assert.ok(ratio(fail) > 1.1);
  while (ratio(pass) > 1.1) {
    fail = pass;
    pass *= 2;
  }
  while (pass - fail > 1) {
    const mid = Math.floor((pass + fail)/2);
    if (ratio(mid) > 1.1) fail = mid;
    else pass = mid;
  }
  const h = end/pass;
  const ratioFail = ratio(fail), ratioPass = ratio(pass);
  assert.ok(ratioFail > 1.1 && ratioPass <= 1.1 && ratioPass >= 1 && h <= bound);
  if (material === 'matched') {
    for (const [n, r] of [[fail, ratioFail], [pass, ratioPass]]) {
      assert.ok(Math.abs(solve(material, speed, n, true)/target - r) < 1e-7);
    }
  }
  return { material, target, speed, tau, bound, pass, h, relativeStep: h/tau,
    ratioFail, ratioPass, ratio1000: ratio(1000) };
}

const rows = [];
for (const material of ['balanced', 'matched', 'axial']) {
  for (const q of [0.1, 0.03, 0.01, 0.003, 0.001, 0.0003, 0.0001]) {
    rows.push(measure(material, q));
  }
}

// Shift speeds independently of the depth grid and check transfer either
// side of the apparent transition, including at the unperturbed speeds.
const fine = [], coarse = [];
for (const { material, speed, target } of rows) {
  if (material === 'axial' || target > 0.01) continue;
  for (const factor of [0.95, 1, 1.05]) {
    const v = speed * factor, q = turningPoint(material, mu, v);
    const tau = 1/Math.sqrt(3*law(material, mu, q).dd);
    const test = r => solve(material, v, Math.round(end / (r*tau))) / q;
    fine.push(test(0.075));
    coarse.push(test(0.085));
  }
}
console.error('0.075 τ', fine.length, Math.min(...fine), Math.max(...fine));
console.error('0.085 τ', coarse.length, Math.min(...coarse), Math.max(...coarse));
assert.ok(Math.max(...fine) < 1.1 && Math.min(...coarse) > 1.1);

if (process.argv.includes('--check-polyfem')) {
  const { readFileSync } = await import('node:fs');
  const csv = readFileSync(new URL('../families.csv', import.meta.url), 'utf8');
  const [header, ...lines] = csv.trim().split('\n');
  const columns = header.split(',');
  const peak = [];
  for (const line of lines) {
    const values = line.split(',');
    const read = key => values[columns.indexOf(key)];
    if (read('family') !== 'depth') continue;
    assert.equal(+read('stopped'), 0);
    const material = read('material'), q = +read('target');
    const speed = Math.sqrt(6*law(material, mu, q).W);
    const expected = solve(material, speed, +read('n'));
    peak.push(Math.abs(+read('minJ')/expected - 1));
  }
  console.error('PolyFEM runs, max relative minimum-height discrepancy', peak.length, Math.max(...peak));
  assert.equal(peak.length, rows.length * 8);
  assert.ok(Math.max(...peak) < 0.01);
}
console.log(JSON.stringify(rows, null, 2));
