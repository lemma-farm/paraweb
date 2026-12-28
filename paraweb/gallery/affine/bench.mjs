import {appendFileSync,mkdirSync,existsSync,readFileSync} from 'node:fs';
import {cases} from './cases.mjs';
import {methods,optimize} from './engine.mjs';
import {gradient,measure,chordMin} from '../measure.js';
import {diagnostics} from '../planar/stats.js';
import {sample} from '../scenes.js';

const [groups='analytic',list='all',shard='0',shards='1',repeats='1',name='run']=process.argv.slice(2);
const variants=list==='all'?methods:list.split(',');
if(!variants.includes('newton')) throw Error('Include newton for paired comparison');
const dir=new URL('../../../.tools/affine/'+name+'/',import.meta.url);
mkdirSync(dir,{recursive:true});
const path=new URL(shard+'.jsonl',dir);
const done=new Set(existsSync(path)?readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s).id):[]);

function difference(s,a,b,factor=1) {
  if(a.failure||b.failure) return null;
  let gap=0,position=0;
  a.steps.forEach((frame,i)=>{
    const x=frame.positions,y=b.steps[factor*(i+1)-1].positions;
    for(const t of s.triangles) {
      const A=gradient(x,s.rest,t), B=gradient(y,s.rest,t);
      gap=Math.max(gap,Math.hypot(...A.map((v,k)=>v-B[k])));
    }
    for(let j=0;j<x.length;j++) position=Math.max(position,Math.hypot(x[j][0]-y[j][0],x[j][1]-y[j][1]));
  });
  return {gap,position};
}

function summarize({scene:s,family},result,base,fine) {
  const {trace,stats}=result;
  const {minJ,chord}=measure(s,trace);
  let directions=0,trials=0,updates=0,peak=0,alpha=1,compression=0,arc=1,ccd=0,residual=0;
  for(const frame of [...trace.steps,...(trace.failure?[trace.failure]:[])]) {
    directions+=frame.iterations.length;
    peak=Math.max(peak,frame.iterations.length);
    residual=Math.max(residual,frame.residual||0);
    for(const it of frame.iterations) {
      trials+=it.trials.length;
      ccd+=it.trials.filter(t=>t.reason==='CCD bound').length;
      const accepted=it.trials.find(t=>t.accepted);
      if(!accepted) continue;
      updates++;
      if(it.residual>1e-6) alpha=Math.min(alpha,accepted.alpha);
      for(const tri of s.triangles) {
        const [a,b,c,d]=gradient(it.update??it.direction,it.start,tri);
        compression=Math.max(compression,(Math.hypot(a-d,b+c)-a-d)/2);
        arc=Math.min(arc,chordMin([1,0,0,1],[1+a,b,c,1+d]));
      }
    }
  }
  const metrics={...stats,completed:trace.steps.length,directions,peak,trials,updates,alpha,compression,arc,ccd,residual,
    minJ,chord,fail:trace.failure?.reason??null,...difference(s,trace,base)};
  if(fine) metrics.fine=difference(s,trace,fine,4)?.gap??null;
  if(family==='slot') metrics.depth=Math.max(0,...trace.steps.map(p=>diagnostics('slot',s,p.positions).depth));
  if(family==='coil') metrics.both=trace.steps.filter(p=>{
    const {post,strip}=diagnostics('coil',s,p.positions).gaps;
    return Math.max(post.d,strip.d)<s.params.dHat;
  }).length;
  return metrics;
}
function median(arr) {
  arr.sort((a,b)=>a-b);
  return (arr[Math.floor(arr.length/2)]+arr[Math.floor((arr.length-1)/2)])/2;
}
async function solve(s,variant) {
  const [method,limit]=variant.split(':');
  return optimize(s,method,limit?+limit:.8);
}
const all=groups.split(',').flatMap(g=>[...cases(g)]);
// Each worker uses the same wasm for all variants. Warm the module, then
// rotate and reverse the execution order within each case and repetition.
for(const v of variants) await solve(sample('fan',0,'balanced'),v);
for(const [i,c] of all.entries()) {
  if(i%+shards!==+shard||done.has(c.id)) continue;
  const {scene,material,id,group,family}=c;
  const row={id,group,family,material,steps:scene.params.steps,triangles:scene.triangles.length,h:scene.params.dt,
    tolerance:scene.params.tolerance,runs:{}};
  const runs={},timings={};
  for(let k=0;k<+repeats;k++) {
    const order=[...variants];
    order.push(...order.splice(0,(k+i)%order.length));
    if((k+i)%2) order.reverse();
    for(const v of order) {
      const r=await solve(scene,v);
      if(!runs[v]) runs[v]=r;
      else if(r.stats.hessians!==runs[v].stats.hessians||r.trace.steps.length!==runs[v].trace.steps.length)
        throw Error('Nondeterministic result: '+id+' '+v);
      (timings[v]??=[]).push([r.stats.ms,r.stats.wall]);
    }
  }
  let fine;
  if(process.env.AFFINE_FINE==='1') {
    const fs=structuredClone(scene);
    fs.params.steps*=4;
    fs.params.dt/=4;
    fine=(await optimize(fs)).trace;
  }
  for(const v of variants) {
    const m=summarize(c,runs[v],runs.newton.trace,fine);
    m.ms=median(timings[v].map(a=>a[0]));
    m.wall=median(timings[v].map(a=>a[1]));
    if(runs.exp) {
      const pair=difference(scene,runs[v].trace,runs.exp.trace);
      m.toExp=pair?Math.max(pair.gap,pair.position):null;
    }
    if(+repeats>1) m.samples=timings[v];
    row.runs[v]=m;
  }
  appendFileSync(path,JSON.stringify(row,(_,v)=>typeof v==='number'?+v.toPrecision(9):v)+'\n');
  console.log(i,id,row.runs.newton.hessians);
}
// Some Emscripten CLI exits set the Node process status. An observed
// non-converged solve is a recorded benchmark result, not a harness error.
process.exitCode=0;
