import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {run} from '../gallery/engine.mjs';
import {cornerScene} from '../gallery/contact/scene.js';

const rows=JSON.parse(readFileSync(new URL('../gallery/contact/results.json',import.meta.url)));

test('three initial iterates preserve one predictor and show the contact bifurcation',()=>{
  assert.equal(rows.length,12);
  for(const {h,material,starts} of rows) {
    for(const [i,r] of starts.entries()) {
      const scene=cornerScene(material,h,i-1);
      const [x,y]=scene.initial[2].map((v,j)=>v+h*scene.velocities[2][j]);
      assert.ok(Math.hypot(x,y-(.1-2*h))<1e-14);
      assert.deepEqual(r.path[0],scene.initial[2]);
      assert.ok(r.residual<1e-10);
      assert.ok(r.curvature[1]>0);
      assert.equal(r.curvature[0]<0,h>.05 && i===1);
    }
    const [left,c,right]=starts;
    assert.ok(Math.abs(left.energy-right.energy)<1e-12);
    if(h<=.05) {
      assert.ok(starts.every(r=>Math.abs(r.path.at(-1)[0])<1e-8));
      assert.ok(Math.abs(left.energy-c.energy)<1e-12);
    } else {
      assert.ok(left.energy<c.energy);
      assert.ok(left.path.at(-1)[0]<-.04 && right.path.at(-1)[0]>.04);
    }
  }
});

test('both contact laws reproduce the center and the two types of off-axis runs',async()=>{
  for(const {h,material,starts,kicks} of rows.filter(r=>r.kicks)) {
    for(const [side,kick] of [[0,false],[1,false],[1,true]]) {
      const expected=(kick?kicks:starts)[side+1];
      const {steps,failure}=await run(cornerScene(material,h,side,kick));
      assert.equal(failure,null);
      const step=steps[0];
      assert.ok(step.positions[2].every((v,k)=>Math.abs(v-expected.path.at(-1)[k])<1e-9));
      const last=step.iterations.at(-1).trials.find(t=>t.accepted);
      assert.ok(Math.abs(last.energy-expected.energy)<1e-12);
    }
  }
});
