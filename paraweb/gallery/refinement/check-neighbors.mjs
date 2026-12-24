import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { tip } from '../scenes.js';
import { run } from '../engine.mjs';
import { parse } from '../data.js';

const samples = parse(readFileSync(new URL('./neighbors.csv', import.meta.url), 'utf8'));
const h = 3/(1000*Math.sqrt(30));
for (const { material, i, r, H, width, u, v, q, at1000 } of samples.filter(s => s.i < 2)) {
  const scene = tip(material, 1, h, 500, { height:H, speed:-v });
  scene.rest[0][0] = -width/2;
  scene.rest[1][0] = width/2;
  scene.initial = structuredClone(scene.rest);
  scene.velocities[2][0] = u;
  scene.params.tolerance = 1e-9;
  const { steps, failure } = await run(scene);
  assert.equal(failure, null, failure?.reason);
  const turn = steps.findIndex(s => s.velocities[2][1] >= 0);
  assert.ok(turn > 0);
  const ratio = steps[turn-1].positions[2][1] / H / q;
  console.log(material, i, r, ratio, at1000);
  assert.ok(Math.abs(ratio / at1000 - 1) < 0.01);
}
