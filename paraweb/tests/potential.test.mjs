import test from 'node:test';
import assert from 'node:assert/strict';
import {H, potential, contour, levels, staticTriangle} from '../gallery/potential.js';
import {run} from '../gallery/engine.mjs';
import {encodeState, readState} from '../playground/state.js';

const close=(actual,expected,tol=1e-10)=>assert.ok(
  Math.abs(actual-expected)<=tol*Math.max(1,Math.abs(expected)), actual+' vs '+expected);

test('both static potentials agree with the upstream PolyFEM energy and slope', async ()=>{
  for(const law of ['neo','balanced']) {
    const state={law,young:9,poisson:.3,x:.32,y:.48};
    const field=potential(state);
    const {scene,warning}=readState(encodeState(staticTriangle(state),
      {mode:'initial',step:0,iteration:0,trial:0,detail:false}));
    assert.equal(warning,undefined);
    assert.deepEqual(scene.pinned,[0,1]);
    assert.equal(scene.params.statics,true);
    assert.equal(scene.params.logPenalty,law==='neo'?undefined:'balanced-squared-strain');
    for(let i=0;i<3;i++) {
      const [x,y]=scene.rest[i], [u,v]=scene.rest[(i+1)%3];
      close(Math.hypot(u-x,v-y),1);
    }
    const {steps,failure}=await run(scene);
    assert.equal(failure,null);
    for(const it of steps[0].iterations) {
      const [x,y]=it.start[2], [dx,dy]=it.direction[2];
      const [gx,gy]=field.gradient(x,y);
      close(it.energy,field.energy(x,y));
      close(it.slope,gx*dx+gy*dy);
    }
  }
});

const view=(x,y,z=1)=>({left:x-1.25/z,right:x+1.25/z,bottom:y-.9/z,top:y+.9/z,scale:300*z});

test('static contours are symmetric isopotentials even at extreme zoom and material settings',()=>{
  for(const law of ['neo','balanced']) for(const poisson of [0,.49]) for(const young of [.01,100000]) {
    const field=potential({young,poisson,law});
    assert.equal(field.energy(0,H),0);
    assert.equal(field.energy(0,0),Infinity);
    assert.equal(field.energy(.5,-.7),Infinity);
    for(const box of [view(0,.78),view(0,H,10000),view(0,.000067,10000),view(-.3,1.3,10000)]) {
      const values=levels(field,box);
      assert.ok(values.length>8 && values.length<60);
      for(const [i,u] of values.entries()) {
        assert.ok(u>0 && (!i||u>values[i-1]));
        const points=contour(field,u,box);
        assert.ok(points.length>1);
        for(const [x,y] of points) {
          assert.ok(y>0 && x>=0);
          close(field.energy(x,y)/u,1,1e-8);
          close(field.energy(-x,y)/u,1,1e-8);
        }
      }
    }
  }
});

test('zoom near collapse maintains physical screen gaps as energy increments grow',()=>{
  const field=potential({young:90,poisson:.3,law:'neo'});
  const box=view(0,.000067,10000);
  const values=levels(field,box,22);
  const tips=values.map(u=>contour(field,u,box)[0]);
  for(let i=1;i<tips.length;i++) {
    assert.equal(tips[i][0],0);
    const gap=box.scale*(tips[i-1][1]-tips[i][1]);
    assert.ok(gap>=19 && gap<=25,'screen gap '+gap);
  }
  assert.ok(values.at(-1)-values.at(-2)>5*(values[1]-values[0]));
});

test('varying E at fixed ν rescales the neo-Hookean labels while preserving geometry',()=>{
  const box=view(0,.78);
  const maps=[9,90].map(young=>potential({young,poisson:.3,law:'neo'}));
  const [a,b]=maps.map(field=>levels(field,box));
  assert.equal(a.length,b.length);
  for(const [i,u] of a.entries()) {
    close(b[i],10*u);
    close(maps[0].width(u,H),maps[1].width(b[i],H));
  }
});
