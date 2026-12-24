// Save actual iterates in a browser-sized archive. One record per physical
// step, with the accepted Newton positions in order and the final pose last.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { read } from './batch.mjs';
import { parse, setup } from './data.js';
import { traceKey } from './archive.js';
import { gradient } from './measure.js';

const path = name => new URL(name,import.meta.url);
const round = x => +x.toPrecision(8);
const oblique = readFileSync(path('../../.tools/oblique-poses.txt'),'utf8').trim().split('\n');
let index = 0;
function reference(row) {
  const runs = {};
  for (const key of ['at075','at085','at1000']) {
    const [dt,...values] = oblique[index++].split(' ').map(Number);
    const states = [];
    for(let i=0;i<values.length;i+=3) {
      const [n,x,q] = values.slice(i,i+3);
      states.push([n,round(x*row.H),round(q*row.H)]);
    }
    assert.ok(Math.abs(states.at(-1)[2]/row.H/row.q/row[key]-1)<1e-6);
    runs[key] = { dt:dt*row.H, states };
  }
  return runs;
}

function pack(row,half) {
  const {scene} = setup(row,half);
  const trace = read(traceKey(row,half));
  assert.equal(trace.steps.length+(trace.failure ? 1 : 0)>0,true);
  if (!half) assert.equal(trace.steps.length,row.completed??row.stepsCompleted);
  const free = scene.rest.map((_,i)=>i).filter(i=>!scene.pinned.includes(i));
  const pose = points => free.flatMap(i=>points[i].map(round));
  return trace.steps.map(frame=>{
    const moves = frame.iterations.filter(it=>it.trials.some(t=>t.accepted));
    if (!moves.length) return [[null,...pose(frame.positions)]];
    return moves.map((it,j)=>{
      const alpha=it.trials.find(t=>t.accepted).alpha;
      const state=[alpha,...pose(moves[j+1]?.start ?? frame.positions)];
      if (alpha<1) {
        assert.equal(it.trials[0].alpha,1);
        const full=it.start.map((p,k)=>p.map((x,l)=>x+it.direction[k][l]));
        const areas=scene.triangles.map(t=>{
          const [a,b,c,d]=gradient(full,scene.rest,t);
          return a*d-b*c;
        });
        const travel=Math.max(...it.direction.map(v=>Math.hypot(...v)));
        state.push({J:round(Math.min(...areas)),travel:round(travel),
          reason:it.trials[0].reason,significant:it.residual>1e-6});
      }
      return state;
    });
  });
}

mkdirSync(path('stored/'),{recursive:true});
for (const [group,source] of Object.entries({
  transfer:'transfer/results',families:'families',survey:'survey',nearby:'nearby',oblique:'refinement/neighbors',
})) {
  const poses = {};
  for (const row of parse(readFileSync(path(source+'.csv'),'utf8'))) {
    poses[traceKey(row)] = row.case ? reference(row) : pack(row,false);
    if (group==='survey' || row.mode==='joint') poses[traceKey(row,true)] = pack(row,true);
  }
  const bytes = gzipSync(JSON.stringify(poses),{level:6});
  console.log(group,Object.keys(poses).length,bytes.length);
  writeFileSync(path('stored/'+group+'.bin'),bytes);
}
