import {writeFileSync} from 'node:fs';
import {run} from '../engine.mjs';
import {distance} from '../neighbors.js';
import {measure} from '../measure.js';
import {examples,planarScene} from './scenes.js';
import {diagnostics} from './stats.js';

import {perturb} from './perturb.js';

for(const study of process.argv.length>2 ? process.argv.slice(2) : [...Object.keys(examples),'no-post']) {
  const control=study==='no-post';
  const type=control?'coil':study;
  const results=[];
  for(let index=control?-1:0;index<24;index++) {
    for(const material of ['matched','balanced']) for(const factor of [1,2]) {
      const base=planarScene(type,examples[type].start,material,factor);
      const scene=index<0?structuredClone(base):perturb(base,index,type);
      const limits=distance(base,scene);
      // Removing the post after perturbation preserves every random draw
      // on the tape, including the draws after the zero-velocity pins.
      if(control) {
        const tape=planarScene(type,examples[type].start,material,factor,false);
        for(const k of ['rest','initial','velocities']) tape[k]=scene[k].slice(0,tape.rest.length);
        Object.assign(scene,tape);
      }
      const trace=await run(scene);
      const {completed,alpha,peak,minJ,chord}=measure(scene,trace);
      const data=control?[]:trace.steps.map(p=>diagnostics(type,scene,p.positions));
      const row={index,material,factor,...limits,completed,alpha,peak,minJ,chord,reason:trace.failure?.reason};
      if(type==='coil'&&!control) row.both=data.filter(({gaps})=>Math.max(gaps.strip.d,gaps.post.d)<scene.params.dHat).length;
      if(type==='slot') row.depth=Math.max(...data.map(x=>x.depth));
      if(type==='ring') row.angle=Math.max(...data.map(x=>x.angle));
      if(type==='press') row.height=Math.min(...data.map(x=>x.thickness));
      results.push(row);
      console.log(type,index,material,factor,completed,peak,row.reason??'');
    }
  }
  const data=JSON.stringify(results,(_,v)=>typeof v==='number'?+v.toPrecision(8):v);
  writeFileSync(new URL('./'+study+'.json',import.meta.url),data+'\n');
}
