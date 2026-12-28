import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {encodeState,readState} from '../playground/state.js';
import {run} from '../gallery/engine.mjs';
import {measure} from '../gallery/measure.js';
import {examples,planarScene} from '../gallery/planar/scenes.js';
import {diagnostics} from '../gallery/planar/stats.js';

const load=file=>readFileSync(new URL('../gallery/planar/'+file,import.meta.url));
const records=JSON.parse(gunzipSync(load('results.bin')));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,[x,y].join(' ≠ '));
const laws=['matched','balanced'];

test('all saved planar runs preserve pins, area signs, physical time and v1 scene links',()=>{
  let count=0;
  for(const [type,meta] of Object.entries(examples)) for(const value of meta.values) {
    for(const post of type==='coil'?[true,false]:[true]) for(const material of laws) {
      const record=records.find(r=>r.type===type&&r.value===value&&r.material===material&&r.post===post);
      const fine=post&&value===meta.start&&['slot','coil'].includes(type);
      assert.deepEqual(record.runs.map(r=>r.factor),fine?[1,2,4,8,16,32]:[1,2,4]);
      for(const r of record.runs) {
        count++;
        const scene=planarScene(type,value,material,r.factor,post);
        const view={mode:'replay',step:r.step,iteration:r.iteration,trial:r.trial,detail:false};
        // v1 treats signed zero as zero.
        assert.deepEqual(readState(encodeState(scene,view)),JSON.parse(JSON.stringify({scene,view})));
        assert.equal(scene.params.logPenalty,material==='matched'?undefined:'balanced-squared-strain');
        assert.equal(r.frames.length,scene.params.steps);
        near(scene.params.dt*r.frames.length,meta.time);
        assert.ok(r.chord>0&&r.minJ>0&&r.peak>0&&r.alpha>0&&r.alpha<=1);
        assert.ok(r.step>0&&r.step<=r.frames.length);
        const minima=r.frames.map(points=>{
          assert.equal(points.length,scene.rest.length);
          for(const j of scene.pinned) points[j].forEach((v,k)=>near(v,scene.initial[j][k]));
          return diagnostics(type,scene,points).min;
        });
        near(Math.min(...minima),r.minJ);
      }
    }
  }
  assert.equal(count,144);
});

test('the 0.44 slot separates Newton effort from trajectory sensitivity',()=>{
  const data=records.filter(r=>r.type==='slot'&&r.value===.44);
  const [a,b]=data.map(({material,runs})=>runs.map(({frames})=>{
    const s=planarScene('slot',.44,material);
    return Math.max(...frames.map(p=>diagnostics('slot',s,p).depth));
  }));
  assert.ok(a.every((v,i)=>v>b[i]));
  assert.ok(a[5]>1.9*a[4]);
  assert.ok(data[0].runs.slice(-2).every(r=>r.peak===2));
});

test('the fast strip approaches itself and the post simultaneously on every coarse frame',()=>{
  for(const material of laws) {
    const {runs}=records.find(r=>r.type==='coil'&&r.value===6&&r.post&&r.material===material);
    const s=planarScene('coil',6,material);
    const counts=runs.map(r=>r.frames.filter(p=>{
      const {post,strip}=diagnostics('coil',s,p).gaps;
      return Math.max(post.d,strip.d)<s.params.dHat;
    }).length);
    assert.deepEqual(counts,material==='matched'?[24,8,17,28,18,22]:[24,15,22,9,20,46]);
  }
});

test('nearby paired trials reproduce the gallery comparisons within shape and strain bounds',()=>{
  for(const type of [...Object.keys(examples),'no-post']) {
    const rows=JSON.parse(load(type+'.json')).filter(x=>x.index>=0);
    const meta=examples[type]??examples.coil;
    assert.equal(rows.length,96);
    for(const row of rows) {
      assert.equal(row.completed,meta.steps*row.factor);
      assert.ok(row.shape<=.15&&row.strain<=.15&&!row.reason);
    }
    if(type==='no-post') {
      const windings=JSON.parse(load('coil.json'));
      assert.deepEqual(rows.map(x=>[x.strain,x.shape]),windings.map(x=>[x.strain,x.shape]));
    }
    const pairs=rows.filter(x=>x.material==='matched').map(a=>[a,rows.find(b=>
      b.material==='balanced'&&a.index===b.index&&a.factor===b.factor)]);
    for(const [a,b] of pairs) {
      assert.equal(a.strain,b.strain);
      assert.equal(a.shape,b.shape);
      if(type==='press') assert.ok(a.height>b.height);
      if(type==='slot') assert.ok(a.depth>b.depth&&a.minJ>b.minJ);
      if(type==='ring') assert.ok(a.angle>b.angle);
    }
    const coarse=pairs.filter(([a])=>a.factor===1);
    if(type==='coil') {
      assert.ok(coarse.flat().every(x=>x.peak>=17));
      assert.equal(coarse.filter(pair=>pair.every(x=>x.both===24)).length,6);
    }
    if(type==='no-post') for(const i of [0,1]) {
      const peaks=coarse.map(pair=>pair[i].peak).sort((a,b)=>a-b);
      assert.equal((peaks[11]+peaks[12])/2,21);
    }
  }
});

test('the upstream engine reproduces the stored press for both materials',async()=>{
  for(const material of laws) {
    const record=records.find(r=>r.type==='press'&&r.value===6&&r.material===material);
    const scene=planarScene('press',6,material);
    const trace=await run(scene);
    assert.equal(trace.failure,null);
    const stats=measure(scene,trace);
    for(const key of ['minJ','peak','alpha']) near(stats[key],record.runs[0][key]);
  }
});
