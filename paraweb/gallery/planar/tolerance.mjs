import {writeFileSync} from 'node:fs';
import {run} from '../engine.mjs';
import {measure} from '../measure.js';
import {planarScene} from './scenes.js';
import {diagnostics} from './stats.js';

const results=[];
for(const material of ['matched','balanced']) {
  for(const factor of [16,32]) for(const tolerance of [1e-8,1e-9]) {
    const scene=planarScene('slot',.44,material,factor);
    scene.params.tolerance=tolerance;
    const trace=await run(scene);
    if(trace.failure) throw Error(trace.failure.reason);
    const {peak,completed,minJ}=measure(scene,trace);
    const depth=Math.max(...trace.steps.map(x=>diagnostics('slot',scene,x.positions).depth));
    results.push({material,factor,tolerance,completed,depth,peak,minJ});
    console.log(material,factor,tolerance,completed,depth,peak,minJ);
  }
}
writeFileSync(new URL('./tolerance.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
