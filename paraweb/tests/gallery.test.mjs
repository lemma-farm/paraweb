import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readState } from '../playground/state.js';
import { gunzipSync } from 'node:zlib';
import { collection, traceKey } from '../gallery/archive.js';
import { stories, storyRows } from '../gallery/stories.js';
import { parse, paired, replay, setup } from '../gallery/data.js';
import { chordMin, gradient } from '../gallery/measure.js';
import { law, turningPoint } from '../gallery/families.js';
import { centers, distance, neighbor } from '../gallery/neighbors.js';
import { focus } from '../gallery/transfer/scenes.js';
import { run } from '../gallery/engine.mjs';

const load = name => parse(readFileSync(new URL('../gallery/' + name + '.csv', import.meta.url), 'utf8'));
const survey = load('survey'), nearby = load('nearby'), families = load('families');
const transfer = load('transfer/results'), oblique = load('refinement/neighbors');

test('rest stiffness and energy ordering along the pinned vertical path', () => {
  for (const mu of [1,4,12]) {
    for (const m of ['matched','balanced','axial']) {
      const { W,d,dd } = law(m,mu,1);
      assert.equal(W,0);
      assert.equal(d,0);
      assert.ok(Math.abs(dd-(8+2*mu)) < 1e-12);
    }
    const [b,n,a] = ['balanced','matched','axial'].map(m=>turningPoint(m,mu,5));
    assert.ok(b<n && n<a);
  }
  for (const r of families.filter(r=>r.family==='depth')) {
    assert.equal(r.stopped,0);
    assert.ok(Math.abs(law(r.material,r.mu,r.target).W-r.speed**2/6)<1e-6);
  }
});

test('half-turn chord has zero determinant between positive endpoints', () => {
  const I = [1,0,0,1];
  assert.ok(Math.abs(chordMin(I,[-.5,0,0,-.5]))<1e-14);
  assert.equal(chordMin(I,[0,-1,1,0]),.5);
});

test('perturbations bound every triangle and reuse offsets across both materials', () => {
  for (const name of Object.keys(centers)) {
    const base=neighbor(name,'matched',0,0);
    for (const radius of [.1,.2]) for (let i=0;i<48;i++) {
      const a=neighbor(name,'matched',radius,i), b=neighbor(name,'balanced',radius,i);
      const {shape,strain}=distance(base,a);
      assert.ok(shape<=radius && strain<=radius);
      for (const k of ['rest','initial','velocities','forces']) assert.deepEqual(a[k],b[k]);
      for (const k of ['velocities','forces']) {
        for (const [j,v] of (base[k]??[]).entries()) {
          const delta = v.map((x,d)=>a[k][j][d]-x);
          assert.ok(Math.hypot(...delta)<=radius*Math.hypot(...v)+1e-14);
        }
      }
    }
  }
});

test('paired counts censor failed solves only when the metric requires them', () => {
  assert.deepEqual([survey.length,nearby.length,families.length,transfer.length,oblique.length],
    [2304,2896,1401,462,512]);
  assert.deepEqual(paired(survey,'matched','difference',.25,false).map(g=>g.length),[213,30,42,481]);
  assert.deepEqual(paired(survey,'matched','alpha',.5,true).map(g=>g.length),[42,8,154,563]);
  assert.ok(oblique.filter(r=>r.case==='depth').every(r=>r.at075<1.1 && r.at085>1.1));
});

test('all gallery samples decode to dynamic upstream v1 scenes', () => {
  for (const r of [...survey,...nearby,...families,...transfer,...oblique]) {
    const url = replay(r);
    assert.ok(url.startsWith('../v1/#scene=v1.'));
    const { warning, scene, view } = readState(url.slice(url.indexOf('#')));
    assert.equal(warning, undefined);
    assert.equal(scene.backend,'polyfem');
    assert.equal(scene.params.statics,false);
    assert.equal(scene.params.logPenalty, r.material==='balanced'?'balanced-squared-strain':undefined);
    assert.ok(view.step>=1 && view.step<=scene.params.steps);
  }
});

test('zero and opposite twists are measured on both PolyFEM materials', async () => {
  for (const m of ['matched','balanced']) {
    for (const angle of [-.2,0,.2]) {
      const {steps,failure} = await run(focus(m,1e-5,angle));
      assert.equal(failure,null);
      const row = transfer.find(r=>r.material===m && r.parameter===1e-5 && r.angle===angle &&
        r.aspect===1 && r.subdivisions===1);
      const [a,b,c,d] = gradient(steps[0].positions,focus(m,1e-5,angle).rest,[0,1,2]);
      assert.ok(Math.abs(Math.atan2(c-b,a+d)-angle)<2e-6);
      assert.equal(steps[1].iterations[0].trials.find(t=>t.accepted).alpha,row.alpha);
      assert.ok(angle===0 ? row.alpha>=.5 : row.alpha<=1/8192);
    }
  }
});

test('radial diagnosis distinguishes positive endpoint area from a valid reversal', () => {
  const rows = families.filter(r=>r.family==='radial' && r.spin===0 && r.x===10);
  const b = rows.filter(r=>r.material==='balanced');
  assert.equal(b.length,8);
  assert.ok(b.every(r=>r.flip && r.before>0 && r.after<0 && r.minJ>0 && Math.abs(r.chord)<1e-12));
  assert.equal(b.at(-1).flip,39);
  assert.equal(rows.find(r=>r.material==='matched' && r.n===1).saddle,1);
  assert.ok(families.filter(r=>r.spin>0).every(r=>!r.saddle && !r.flip));
});

const archive = group => JSON.parse(gunzipSync(readFileSync(
  new URL('../gallery/stored/'+group+'.bin',import.meta.url))));
const corpus={families,transfer,survey,nearby,oblique};

test('stored PolyFEM movies have every completed frame and the correct free vertices', () => {
  let total=0;
  for (const [group,rows] of Object.entries({families,transfer,survey,nearby})) {
    const records=archive(group);
    const keys=new Set();
    for (const row of rows) {
      for (const half of group==='survey'||row.mode==='joint'?[false,true]:[false]) {
        const {scene}=setup(row,half), key=traceKey(row,half), record=records[key];
        keys.add(key);
        assert.equal(collection(row),group);
        assert.ok(record,key);
        if (!half) assert.equal(record.length,row.completed??row.stepsCompleted,key);
        if (half && !row.fineStopped) assert.equal(record.length,scene.params.steps,key);
        const size=1+2*(scene.rest.length-scene.pinned.length);
        for (const step of record) {
          assert.ok(step.length>0);
          for (const v of step) {
            assert.ok(v[0]===null || v[0]>0 && v[0]<=1);
            const cut=v[0]!==null && v[0]<1;
            assert.equal(v.length,size+(cut?1:0),key);
            assert.ok(v.slice(1,size).every(Number.isFinite),key);
            if (cut) {
              assert.ok(Number.isFinite(v.at(-1).J) && v.at(-1).travel>0,key);
              assert.ok(v.at(-1).reason,key);
            }
          }
        }
        total++;
      }
    }
    assert.equal(keys.size,Object.keys(records).length);
  }
  assert.equal(total,10919);
});

test('saved oblique samples reach the reported turn on all three grids', () => {
  const records=archive('oblique');
  assert.equal(Object.keys(records).length,oblique.length);
  for (const row of oblique) {
    for (const grid of ['at1000','at075','at085']) {
      const {states,dt}=records[traceKey(row)][grid];
      assert.ok(dt>0);
      assert.equal(states[0][0],0);
      assert.ok(states.every(([n,x,y],i)=>Number.isFinite(x) && y>0 && (!i||states[i-1][0]<n)));
      assert.ok(Math.abs(states.at(-1)[2]/row.H/row.q/row[grid]-1)<1e-6);
    }
  }
});

test('featured pairs use exactly the physical poses from their archived runs', () => {
  const covers=archive('covers'),packs={};
  assert.equal(covers.length,stories.length);
  for (const [i,story] of stories.entries()) {
    for (const [j,row] of storyRows(story,corpus).entries()) {
      const group=collection(row);
      const full=(packs[group]??=archive(group))[traceKey(row)];
      const physical=row.case ? {at1000:full.at1000} : full.map(step=>[step.at(-1)]);
      assert.deepEqual(covers[i][j],[row,physical],story.title);
    }
  }
});

test('shortest significant Newton update distinguishes inversion from insufficient decrease', () => {
  const records=archive('survey');
  const hard=paired(survey,'matched','alpha',.125,true).flat(2).filter(r=>r.alpha<=.125);
  for (const [material,n,inverted] of [['matched',4,1],['balanced',78,72]]) {
    const rows=hard.filter(r=>r.material===material);
    assert.equal(rows.length,n);
    const moves=rows.map(r=>records[traceKey(r)][r.step-1].find(v=>v[0]===r.alpha && v.at(-1).significant).at(-1));
    assert.equal(moves.filter(d=>d.J<0 && d.reason==='invalid or nonfinite').length,inverted);
    assert.equal(moves.filter(d=>d.J>0 && d.reason==='insufficient decrease').length,n-inverted);
  }
  const neighbors=archive('nearby');
  for (const [name,n] of [['square',94],['strip',189]]) {
    const rows=nearby.filter(r=>r.name===name && r.mode==='joint' && r.radius && r.alpha<=.125);
    assert.equal(rows.length,n);
    for (const row of rows) {
      const step=neighbors[traceKey(row)][row.step-1];
      assert.ok(step.some(v=>v[0]===row.alpha && v.at(-1).significant && v.at(-1).J<0));
    }
  }
});
