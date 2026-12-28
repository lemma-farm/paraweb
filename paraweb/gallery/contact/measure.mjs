import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {run} from '../engine.mjs';
import {cornerScene} from './scene.js';

async function measure(scene) {
  const {steps,failure}=await run(scene);
  assert.equal(failure?.reason,undefined);
  const step=steps[0];
  const moves=step.iterations.filter(it=>it.trials.some(t=>t.accepted));
  const energy=moves.at(-1).trials.find(t=>t.accepted).energy;
  const path=[...moves.map(it=>it.start[2]),step.positions[2]];
  return {path,energy,residual:step.residual};
}

// Probe the original incremental objective with PolyFEM at a different
// starting pose. Unit density, lumped mass, zero friction, fixed rest and predictor.
async function hessian(scene,solution,delta) {
  const h=scene.params.dt;
  const target=scene.initial[2].map((x,i)=>x+h*scene.velocities[2][i]);
  const [x,y]=solution.path.at(-1);
  async function at(i,j) {
    const probe=structuredClone(scene);
    probe.initial[2]=[x+i*delta,y+j*delta];
    probe.velocities[2]=target.map((v,k)=>(v-probe.initial[2][k])/h);
    const {steps,failure}=await run(probe);
    const energy=(steps[0]??failure).iterations[0].energy;
    assert.ok(Number.isFinite(energy));
    return energy;
  }
  const xx=(await at(1,0)+await at(-1,0)-2*solution.energy)/delta**2;
  const yy=(await at(0,1)+await at(0,-1)-2*solution.energy)/delta**2;
  const xy=(await at(1,1)-await at(-1,1)-await at(1,-1)+await at(-1,-1))/(4*delta**2);
  const diff=Math.hypot(xx-yy,2*xy);
  return [(xx+yy-diff)/2,(xx+yy+diff)/2];
}

const data=[];
for (const h of [.1,.05,.04,.06,.075,.08]) {
  for(const material of ['matched','balanced']) {
    const row={h,material,starts:[]};
    for (const side of [-1,0,1]) {
      const scene=cornerScene(material,h,side);
      const solution=await measure(scene);
      row.starts.push(solution);
      if (side===-1) continue; // mirrored slopes on the left
      const a=await hessian(scene,solution,1e-5), b=await hessian(scene,solution,5e-6);
      console.log(material,h,side,solution.path.at(-1),a,b);
      assert.ok(a.every((v,i)=>Math.abs(v-b[i])<.001));
      solution.curvature=b;
    }
    const [left,center,right]=row.starts;
    assert.ok(Math.abs(left.energy-right.energy)<1e-12);
    assert.ok(Math.abs(left.path.at(-1)[0]+right.path.at(-1)[0])<1e-8);
    left.curvature=right.curvature;
    if(h===.1) row.kicks=[await measure(cornerScene(material,h,-1,true)),center,
      await measure(cornerScene(material,h,1,true))];
    data.push(row);
  }
}
writeFileSync(new URL('./results.json',import.meta.url),
  JSON.stringify(data.sort((a,b)=>a.h-b.h),(_,v)=>typeof v==='number'?+v.toPrecision(11):v,1)+'\n');
