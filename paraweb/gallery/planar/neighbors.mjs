import {writeFileSync} from 'node:fs';
import {run} from '../engine.mjs';
import {distance} from '../neighbors.js';
import {measure} from '../measure.js';
import {examples,planarScene} from './scenes.js';
import {diagnostics} from './stats.js';

function perturb(base,index,type) {
  let seed=Math.imul(index+1,2654435761)^78321;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2**32;
  }
  function disk(radius) {
    const t=2*Math.PI*random(), r=radius*Math.sqrt(random());
    return [r*Math.cos(t),r*Math.sin(t)];
  }
  const scene=structuredClone(base);
  scene.velocities=base.velocities.map(v=>{
    const d=disk(.15*Math.hypot(...v));
    return v.map((x,j)=>x+d[j]);
  });
  const fields=['rest','initial'];
  const offsets=fields.map(k=>base[k].map((_,i)=>base.pinned.includes(i)?[0,0]:disk(1)));
  function move(scale) {
    for(const [a,k] of fields.entries()) {
      scene[k]=base[k].map((p,i)=>p.map((x,j)=>x+scale*offsets[a][i][j]));
    }
  }
  // Also limit absolute motion to protect the small initial gaps.
  let lo=0, hi=type==='coil'?.01:.02;
  const bound=.15*Math.sqrt(random());
  for(let n=0;n<28;n++) {
    const mid=(lo+hi)/2;
    move(mid);
    const {shape,strain}=distance(base,scene);
    if(Math.max(shape,strain)<=bound) lo=mid;
    else hi=mid;
  }
  move(lo);
  return scene;
}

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
