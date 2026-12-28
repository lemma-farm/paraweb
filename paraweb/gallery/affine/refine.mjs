import {writeFileSync} from 'node:fs';
import {cases} from './cases.mjs';
import {optimize} from './engine.mjs';
import {measure,gradient} from '../measure.js';

// At the same h, will giving Newton more iterations recover the same answer?
// Also compare the physical trajectory with independent finer time grids.
function gap(scene,a,b,factor) {
  if(a.failure||b.failure) return null;
  let peak=0;
  a.steps.forEach((s,i)=>{
    const x=s.positions,y=b.steps[(i+1)*factor-1].positions;
    for(const t of scene.triangles) {
      const A=gradient(x,scene.rest,t),B=gradient(y,scene.rest,t);
      peak=Math.max(peak,Math.hypot(...A.map((v,k)=>v-B[k])));
    }
  });
  return peak;
}
const data=[];
const selected=[...cases('local')].filter(c=>c.family==='strip43');
selected.push(...[...cases('survey')].filter(c=>/^survey\.strip\.(13|43|102)\./.test(c.id)));
for(const {id,scene,material} of selected) {
  if(material!=='balanced') continue;
  const row={id};
  const base=(await optimize(scene,'newton')).trace;
  const local=(await optimize(scene,'pressure')).trace;
  const high=structuredClone(scene);
  high.params.maxNewton=200;
  const longer=(await optimize(high,'newton')).trace;
  row.ordinary=base.steps.length;
  row.corrected=local.steps.length;
  row.long=longer.steps.length;
  row.peak=measure(high,longer).peak;
  row.sameTimeGap=gap(scene,local,longer,1);
  row.grids=[];
  for(const factor of [1,2,4,8]) {
    const fine=structuredClone(scene);
    fine.params.dt/=factor;
    fine.params.steps*=factor;
    const trace=factor===1?base:(await optimize(fine,'newton')).trace;
    const {completed,chord,minJ}=measure(fine,trace);
    const projected=factor===1?local:(await optimize(fine,'pressure')).trace;
    const projectedStats=measure(fine,projected);
    row.grids.push({factor,completed,chord,minJ,localGap:gap(scene,local,trace,factor),
      newtonGap:gap(scene,base,trace,factor),projected:projected.steps.length,
      projectedChord:projectedStats.chord,projectedGap:gap(scene,local,projected,factor),
      sameGridGap:factor===1?gap(scene,base,projected,1):gap(fine,trace,projected,1)});
  }
  console.log(id,row.ordinary,row.corrected,row.long,row.peak,row.sameTimeGap);
  data.push(row);
}
writeFileSync(new URL('./refinement.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
process.exitCode=0;
