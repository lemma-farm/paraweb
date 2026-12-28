import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {chordMin,gradient} from '../gallery/measure.js';
import {charts,multiplier,products} from '../gallery/affine/charts.js';
import {compare,groups,labels,sharedCases} from '../gallery/affine/results.js';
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
            if(charts.includes(method)) {
              assert.ok(chordMin([1,0,0,1],[a,b,c,d])>0);
              if(method.endsWith('-floor')) assert.ok(chordMin([1,0,0,1],[a,b,c,d])>.2-1e-5);
            } else if(method==='area'||method==='pressure') {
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
    contacts:192,local:192,speed:144,limits:330,timing:40,replicas:144,repeat:144,recovery:50};
  for(const group of Object.keys(groups)) {
    const rows=records.filter(r=>r.group===group);
    assert.equal(rows.length,sizes[group.replace(/^(chart|guarded)-/,'')]);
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
        if(r.runs.exp) {
          if(v.fail||r.runs.exp.fail) assert.equal(v.toExp,null);
          else assert.ok(v.toExp>=0&&Number.isFinite(v.toExp));
        }
        if(['timing','speed','repeat'].includes(group)) assert.equal(v.samples.length,group==='timing'?5:3);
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

test('powers of the Taylor step share curvature and delay the scalar rebound',()=>{
  const number=method=>multiplier(method,-4);
  assert.equal(number('poly2'),5);
  assert.equal(number('poly8'),1/16);
  assert.equal(products('cube'),products('poly8'));
  assert.equal(products('s16'),5);
  assert.equal(products('s64'),7);
  for(const method of charts) {
    if(method==='straight') continue;
    const h=.001;
    assert.equal(multiplier(method,0),1);
    assert.ok(Math.abs((multiplier(method,h)+multiplier(method,-h)-2)/h**2-1)<1e-6);
  }
  const error=m=>Math.abs(number(m)-Math.exp(-4));
  for(const [a,b] of [['cube','poly8'],['poly8','s16'],['s16','s64']]) assert.ok(error(b)<error(a));
});

test('the curved Hessian removes a large spin direction that survives a path-only change',()=>{
  const {runs}=stories.spin.matched;
  const trials=m=>runs[m].steps[0].iterates.reduce((n,it)=>n+it.n,0);
  assert.equal(trials('newton'),33);
  assert.equal(trials('path'),134);
  for(const m of charts.filter(k=>!['path','straight'].includes(k))) {
    assert.equal(trials(m),5);
    assert.ok(runs[m].steps[0].iterates.every(it=>it.alpha===1));
    for(const [j,p] of runs[m].steps[0].final.entries()) {
      const q=runs.newton.steps[0].final[j];
      assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6);
    }
  }
});

test('a faithful approximation can reproduce a failure on one pinned triangle',()=>{
  const {runs}=stories.hinge.balanced;
  for(const m of ['newton','poly2','poly8']) assert.ok(!runs[m].fail);
  for(const m of ['exp','s64']) {
    assert.ok(runs[m].fail);
    assert.equal(runs[m].steps.length,2);
  }
  const hard=records.filter(r=>r.group==='chart-hard');
  assert.equal(hard.filter(r=>r.runs.exp.fail).length,16);
  assert.ok(hard.every(r=>!r.runs.exp.fail||r.material==='balanced'));
  const joint=hard.filter(r=>r.runs.s64.toExp!=null);
  assert.equal(joint.length,128);
  assert.ok(joint.every(r=>r.runs.s64.toExp<=.001));
  assert.equal(joint.filter(r=>r.runs.s64.hessians===r.runs.exp.hessians).length,124);
});

test('survey work comparisons share a denominator and the retest covers all exponential stops',()=>{
  const survey=records.filter(r=>r.group==='chart-survey');
  const stops=survey.filter(r=>r.runs.exp.fail);
  assert.equal(stops.length,25);
  assert.ok(stops.every(r=>r.material==='balanced'));
  const shared=sharedCases(survey);
  assert.equal(shared.length,1498);
  assert.equal(compare(shared,'newton').after.directions,24249);
  assert.equal(compare(shared,'pressure').after.directions,23947);
  assert.equal(compare(shared,'exp').after.directions,32537);
  const retry=records.filter(r=>r.group==='recovery'&&r.material==='balanced');
  assert.deepEqual(retry.map(r=>r.id.replace('recovery.','survey.')).sort(),stops.map(r=>r.id).sort());
  assert.equal(retry.filter(r=>r.runs['exp-floor'].fail).length,20);
  assert.ok(retry.every(r=>!r.runs.pressure.fail));
});

test('the hinge rebound and strip stall survive nearby shape and velocity perturbations',()=>{
  for(const [family,counts] of [['hinge',[0,0,1,14,18,15]],['strip',[24,24,24,24,24,24]]]) {
    const rows=records.filter(r=>r.group==='replicas'&&r.family===family);
    const methods=['poly2','cube','poly8','s16','s64','exp'];
    const stops=law=>methods.map(m=>rows.filter(r=>r.material===law&&r.runs[m].fail).length);
    assert.deepEqual(stops('balanced'),counts);
    assert.deepEqual(stops('matched'),counts.map(()=>0));
    assert.ok(rows.every(r=>!r.runs.newton.fail&&!r.runs.pressure.fail));
  }
});
