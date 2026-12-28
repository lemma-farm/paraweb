import assert from 'node:assert/strict';
import {optimize,methods} from './engine.mjs';
import {charts} from './charts.js';
import {chart,checkNewton} from './check-chart.mjs';
import {sample} from '../scenes.js';
import {run} from '../engine.mjs';
import {cases} from './cases.mjs';
import {gradient,chordMin} from '../measure.js';

// Independent of the C++ constraint assembly. Verify the actual vertices in
// input order, including moving translations and nonzero Dirichlet lifts.
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(y)),x+' versus '+y);
function check(scene,it,method,limit) {
  for(const i of scene.pinned) for(const v of it.direction[i]) near(v,0);
  if(charts.includes(method)) {
    if(!it.update) return;
    const alpha=it.trials.find(t=>t.accepted).alpha;
    const ref=chart(scene,it.start,it.direction,method,alpha);
    for(const [i,p] of ref.entries()) p.forEach((v,k)=>near(v,it.start[i][k]+it.update[i][k]));
    it={...it,direction:it.update};
  }
  for(const tri of scene.triangles) {
    const [a,b,c,d]=gradient(it.direction,it.start,tri);
    const [u,v,w,z]=gradient(it.start,scene.rest,tri);
    const newA=[(1+a)*u+b*w,(1+a)*v+b*z,c*u+(1+d)*w,c*v+(1+d)*z];
    const pos=i=>it.start[i].map((p,j)=>p+it.direction[i][j]);
    const apply=([x,y])=>[newA[0]*x+newA[1]*y,newA[2]*x+newA[3]*y];
    const bNext=pos(tri[0]).map((x,j)=>x-apply(scene.rest[tri[0]])[j]);
    for(const i of tri) apply(scene.rest[i]).forEach((x,j)=>near(x+bNext[j],pos(i)[j]));
    if(method==='newton') continue;
    const min=chordMin([1,0,0,1],[1+a,b,c,1+d]);
    if(charts.includes(method)) {
      assert.ok(min>0);
      if(method.endsWith('-floor')) assert.ok(min>=1-limit-1e-6);
      continue;
    }
    if(['area','pressure','fraction','safety'].includes(method)) {
      assert.ok(min>=1-limit-1e-6,method+' area ratio '+min);
    } else {
      assert.ok((Math.hypot(a-d,b+c)-a-d)/2<=limit+1e-6);
      assert.ok(min>=(1-limit)**2-1e-6);
    }
    if(['norm','local-norm'].includes(method)) assert.ok(Math.hypot(a,b,c,d)<=limit+1e-6);
    if(method==='hybrid') assert.ok(Math.hypot(a,b,c,d)<=1.5+1e-6);
  }
}
let count=0,comparisons=0;
for(const law of ['matched','balanced']) for(const shape of ['tip','hinge','free','square','strip','fan']) {
  const s=sample(shape,1,law);
  s.params.dt=.005;
  s.params.steps=1;
  const {trace}=await optimize(s,'exp');
  checkNewton(s,trace.steps[0].iterations[0],'exp');
}
console.log('Verified the pullback Newton equations for 12 initial poses.');
const selected=process.argv.slice(2);
const variants=selected.length?[...new Set(['newton',...selected])]:methods;
const seen=new Set();
for(const group of ['timing','analytic']) for(const {scene,family,material} of cases(group)) {
  const name=family+material;
  if(seen.has(name)) continue;
  seen.add(name);
  const control=await run(scene);
  for(const method of variants) {
    const {trace,stats}=await optimize(scene,method,.8);
    if(method==='newton') {
      assert.deepEqual(trace,control);
      comparisons++;
    }
    assert.ok(stats.solves>0 && stats.ms>0);
    for(const step of [...trace.steps,...(trace.failure?[trace.failure]:[])]) {
      for(const it of step.iterations) {
        check(scene,it,method,.8);
        count++;
      }
    }
  }
  console.log(name,comparisons,count);
}
console.log('Verified',comparisons,'whole upstream traces and',count,'directions.');
process.exitCode=0;
