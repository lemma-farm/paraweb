import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {run} from '../engine.mjs';
import {measure,deformationDifference} from '../measure.js';
import {planarScene,examples} from './scenes.js';

async function record(type,value,material,post) {
  const fine=post&&value===examples[type].start&&['slot','coil'].includes(type);
  const runs=[];
  let previous;
  for(const factor of fine?[1,2,4,8,16,32]:[1,2,4]) {
    const scene=planarScene(type,value,material,factor,post);
    const trace=await run(scene);
    if(trace.failure) throw Error(trace.failure.reason);
    const {completed,alpha,peak,minJ,chord,iteration,step,trial}=measure(scene,trace);
    const change=previous?deformationDifference(scene,previous,trace):null;
    previous=trace;
    const frames=trace.steps.map(p=>p.positions);
    runs.push({factor,frames,alpha,peak,minJ,chord,iteration,step,trial,change});
    console.log(type,value,material,factor,post,completed,
      ...[minJ,chord,alpha,peak,change].map(v=>v==null?'-':+v.toPrecision(4)));
  }
  return {type,value,material,post,runs};
}

const results=[];
for(const [type,meta] of Object.entries(examples)) {
  for(const post of type==='coil'?[true,false]:[true]) {
    for(const value of meta.values) for(const material of ['matched','balanced']) {
      results.push(await record(type,value,material,post));
    }
  }
}
const data=JSON.stringify(results,(_,v)=>typeof v==='number'?+v.toPrecision(9):v);
writeFileSync(new URL('./results.bin',import.meta.url),gzipSync(data,{level:9}));
