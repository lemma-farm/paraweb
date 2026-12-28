import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {chordMin,gradient} from '../gallery/measure.js';
import {compare,groups,labels} from '../gallery/affine/results.js';
import {encodeState,readState} from '../playground/state.js';
import {run} from '../gallery/engine.mjs';

const load=name=>JSON.parse(gunzipSync(readFileSync(new URL('../gallery/affine/'+name+'.bin',import.meta.url))));
const stories=load('stories');
const records=load('bench');

test('affine replay poses agree at all shared vertices and satisfy the relative bounds',()=>{
  let count=0;
  for(const laws of Object.values(stories)) for(const {scene,runs} of Object.values(laws)) {
    const view={mode:'replay',step:1,iteration:0,trial:0,detail:false};
    assert.equal(readState(encodeState(scene,view)).warning,undefined);
    assert.ok(!scene.params.logPenalty||scene.params.logPenalty==='balanced-squared-strain');
    for(const [method,result] of Object.entries(runs)) {
      if(!result.fail) assert.equal(result.steps.length,scene.params.steps);
      for(const frame of result.steps) {
        const path=frame.iterates.map(it=>it.x);
        if(frame.final) path.push(frame.final);
        assert.ok(path.length>0);
        for(const x of path) for(const j of scene.pinned) {
          for(const k of [0,1]) assert.ok(Math.abs(x[j][k]-scene.initial[j][k])<1e-8);
        }
        if(method==='newton') continue;
        for(let i=1;i<path.length;i++) {
          const X=path[i-1], Y=path[i];
          for(const tri of scene.triangles) {
            const [a,b,c,d]=gradient(Y,X,tri);
            const first=tri[0];
            const tx=Y[first][0]-a*X[first][0]-b*X[first][1];
            const ty=Y[first][1]-c*X[first][0]-d*X[first][1];
            for(const j of tri) {
              assert.ok(Math.abs(tx+a*X[j][0]+b*X[j][1]-Y[j][0])<1e-6);
              assert.ok(Math.abs(ty+c*X[j][0]+d*X[j][1]-Y[j][1])<1e-6);
            }
            if(method==='area'||method==='pressure') {
              assert.ok(chordMin([1,0,0,1],[a,b,c,d])>=.2-1e-5);
            } else {
              assert.ok((a+d-Math.hypot(a-d,b+c))/2>=.2-1e-5);
            }
            count++;
          }
        }
      }
    }
  }
  assert.ok(count>1000);
});

test('the first sliding step reproduces upstream and distinguishes area from relative shear',async()=>{
  const {scene,runs}=stories.sliding.balanced;
  const trace=await run(scene);
  assert.equal(trace.failure,null);
  assert.equal(trace.steps[0].iterations.length,runs.newton.steps[0].iterates.length);
  assert.equal(runs.area.steps.length,6);
  assert.equal(runs.pressure.steps.length,6);
  assert.ok(runs.cap.fail);
  assert.equal(runs.cap.steps.length,1);
  assert.equal(runs.cap.steps[0].final,null);
});

test('avoiding the radial half-turn does not certify a minimum',()=>{
  for(const {runs} of Object.values(stories.collapse)) {
    assert.equal(runs.newton.radial.flip,1);
    assert.equal(runs.area.radial.flip,null);
    assert.equal(runs.area.radial.saddle,1);
  }
});

test('the strip recovery agrees with the higher-budget Newton run',()=>{
  const {long,runs}=stories.release.balanced;
  assert.equal(long.steps[3].iterates.length,103);
  assert.equal(runs.pressure.steps[3].iterates.length,16);
  assert.ok(runs.newton.fail);
  for(const [i,t] of long.steps.entries()) {
    const x=runs.pressure.steps[i].final;
    for(const [j,p] of t.final.entries()) assert.ok(Math.hypot(p[0]-x[j][0],p[1]-x[j][1])<1e-4);
  }
  assert.ok(stories.skip.balanced.runs.pressure.chord<0);
});

test('benchmark populations, pair accounting, and work counters are consistent',()=>{
  const sizes={survey:1536,hard:144,strict:144,analytic:186,planar:132,nearby:384,
    contacts:192,local:192,speed:144,limits:330,timing:40};
  for(const group of Object.keys(groups)) {
    const rows=records.filter(r=>r.group===group);
    assert.equal(rows.length,sizes[group]);
    assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
    assert.equal(rows.filter(r=>r.material==='balanced').length,rows.length/2);
    for(const method of Object.keys(rows[0].runs)) {
      assert.ok(labels[method]);
      const s=compare(rows,method);
      assert.equal(s.same+s.different+s.lost+s.rescued+s.bothFail,s.total);
      for(const r of rows) {
        const v=r.runs[method];
        assert.ok(v.ms>0&&v.ms<=v.wall&&v.extra>=0&&v.hessians>0);
        if(!v.fail) assert.equal(v.completed,r.steps);
        if(method!=='newton') assert.ok(v.arc>0);
        if(group==='timing'||group==='speed') assert.equal(v.samples.length,group==='timing'?5:3);
      }
    }
  }
  const survey=records.filter(r=>r.group==='survey');
  assert.equal(compare(survey,'pressure').failed,0);
  assert.equal(compare(survey,'pressure').different,1);
  assert.equal(compare(survey,'cap').failed,32);
});

test('the 24 perturbed strips compare the same time interval on every grid',()=>{
  const results=JSON.parse(readFileSync(new URL('../gallery/affine/refinement.json',import.meta.url)));
  const strips=results.filter(row=>row.id.startsWith('local.strip43.'));
  assert.equal(strips.length,24);
  for(const s of strips) {
    assert.equal(s.long,6);
    assert.ok(s.sameTimeGap<1e-4);
  }
  for(const [i,n] of [13,12,6,3].entries()) {
    const rows=strips.map(s=>s.grids[i]);
    assert.ok(rows.every(r=>r.factor===2**i&&r.projected===6*r.factor));
    assert.equal(rows.filter(r=>r.completed===6*r.factor).length,n);
    assert.equal(rows.filter(r=>r.projectedChord<=0).length,[4,4,7,1][i]);
  }
});
