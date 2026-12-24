import assert from 'node:assert/strict';
import { collect, read } from '../batch.mjs';
import { gradient } from '../measure.js';
import { spin, focus } from './scenes.js';

function* cases() {
  for (const material of ['matched','balanced']) {
    for (const parameter of [0.1, 0.01, 1e-4, 1e-6, 1e-8]) {
      for (const q of [0.495, 0.5, 0.505])
        yield { material, family:'spin', parameter, q, scene:spin(material, parameter, q), key:['spin',material,parameter,q].join('_') };
    }
    for (const parameter of [0.1,0.01,0.001,0.0001,0.00001,0]) {
      for (const angle of parameter ? [-0.3,-0.2,-0.1,0,0.1,0.2,0.3] : [0]) {
        for (const [aspect,subdivisions] of [[.9,1],[1,1],[1.1,1],[1,2],[1,4],[1,8]]) {
          yield { material, family:'focus', parameter, angle, aspect, subdivisions,
            scene:focus(material,parameter,angle,aspect,subdivisions),
            key:['focus',material,parameter,angle,aspect,subdivisions].join('_') };
        }
      }
    }
  }
}

if (process.argv[2] !== 'report') {
  await collect(cases(), Number(process.argv[2] ?? 0), Number(process.argv[3] ?? 1));
  process.exit(0);
}

console.log('material,family,parameter,q,angle,aspect,subdivisions,stepsCompleted,firstStepUpdates,peakUpdates,startResidual,alpha,smallestAlpha,maxFinalResidual,rotation1,rotation2');

for (const { material, key, scene, family, parameter, q, angle, aspect, subdivisions = 1 } of cases()) {
  const { steps, failure } = read(key);
  function rotation(frame) {
    if (!frame) return null;
    const [a,b,c,d] = gradient(frame.positions,scene.rest,scene.triangles[0]);
    return Math.atan2(c-b,a+d);
  }
  if (failure) console.error({ material, parameter, subdivisions, step: failure.step,
    reason: failure.reason, lastResidual: failure.iterations.at(-1)?.residual });
  const updates = steps.map(s => s.iterations.length);
  const hot = steps[family === 'spin' ? 0 : subdivisions]?.iterations[0];
  if (hot && parameter && angle && aspect === 1 && subdivisions === 1) {
    // At the second step the tangential correction divided by the current
    // radius is sin(angle)/p, up to the first step's stopping tolerance.
    const [x, y] = steps[0].positions[0];
    const [u, v] = hot.direction[0];
    const angular = (x*v - y*u) / (x*x + y*y);
    assert.ok(Math.abs(angular * parameter / Math.sin(angle) - 1) < 0.01);
  }
  const accepted = it => it.trials.find(t => t.accepted)?.alpha;
  const smallest = Math.min(1, ...steps.flatMap(s => s.iterations.filter(it => it.residual > 1e-6).map(it=>accepted(it) ?? 1)));
  console.log([material, family, parameter, q, angle, aspect, subdivisions, steps.length, updates[0],
    Math.max(0, ...updates), hot?.residual, hot && accepted(hot), smallest,
    Math.max(0, ...steps.map(s => s.residual)), rotation(steps[subdivisions-1]),
    rotation(steps[2*subdivisions-1])].join(','));
}
