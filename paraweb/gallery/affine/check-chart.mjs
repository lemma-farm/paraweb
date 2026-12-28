// Independent reference. Form the Taylor series then multiply entire
// matrices, rather than recursing on the nonlinear increment as in C++.
import {formulas} from './charts.js';
import {gradient} from '../measure.js';
import assert from 'node:assert/strict';
const I=[1,0,0,1];
const times=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h];
const plus=(a,b)=>a.map((x,i)=>x+b[i]);
const scale=(a,k)=>a.map(x=>k*x);
function matrix(m,z) {
  m=m.replace(/-floor$/,'');
  if(m==='straight') return plus(I,z);
  let [degree,n]=formulas[m];
  if(m==='exp') {
    degree=20;
    n=2**Math.max(0,Math.ceil(Math.log2(2*Math.hypot(...z))));
  }
  let p=I,w=I;
  for(let i=1;i<=degree;i++) {
    w=scale(times(w,z),1/(i*n));
    p=plus(p,w);
  }
  if(m==='exp') {
    for(let i=1;i<n;i*=2) p=times(p,p);
    return p;
  }
  let power=I;
  for(let i=0;i<n;++i) power=times(power,p);
  return power;
}
function area(x,[a,b,c]) {
  const v=plus(x[b],scale(x[a],-1)), w=plus(x[c],scale(x[a],-1));
  return Math.abs(v[0]*w[1]-v[1]*w[0])/2;
}
export function chart(scene,x,d,m,t) {
  const sum=d.map(()=>[0,0]),weights=d.map(()=>0);
  for(const tri of scene.triangles) {
    const w=area(scene.rest,tri);
    const pin=tri.find(i=>scene.pinned.includes(i));
    const at=p=>pin==null?scale(tri.map(i=>p[i]).reduce(plus),1/3):p[pin];
    const center=at(x),next=plus(center,scale(at(d),t));
    const [a,b,c,f]=matrix(m,scale(gradient(d,x,tri),t));
    for(const i of tri) {
      const [u,v]=plus(x[i],scale(center,-1));
      const y=plus(next,[a*u+b*v,c*u+f*v]);
      sum[i]=plus(sum[i],scale(y,w));
      weights[i]+=w;
    }
  }
  return x.map((p,i)=>scene.pinned.includes(i)?p:scale(sum[i],1/weights[i]));
}

// Independently differentiate the composed incremental potential on a
// contact-free dynamic mesh. At the first Newton solve test g + H d = 0
// one coordinate at a time, including the derivative of the chart itself.
function potential(s,x) {
  const {young,poisson,dt,density,logPenalty}=s.params;
  assert.equal(s.params.gravity,0);
  assert.ok(!poisson||logPenalty==='balanced-squared-strain');
  const mu=young/(2*(1+poisson));
  let f=0;
  for(const tri of s.triangles) {
    const [a,b,c,d]=gradient(x,s.rest,tri);
    const u=a*a+c*c-1,v=b*b+d*d-1,w=a*b+c*d;
    let val=mu*(.5*(u+v)-Math.log(a*d-b*c));
    if(logPenalty) val+=u*u+v*v+2*w*w;
    for(const j of tri) for(const k of [0,1])
      val+=density/6*((x[j][k]-s.initial[j][k])/dt-s.velocities[j][k])**2;
    f+=area(s.rest,tri)*val;
  }
  return f;
}
export function checkNewton(scene,it,m) {
  const x=it.start,d=it.direction;
  for(let i=0;i<x.length;i++) if(!scene.pinned.includes(i)) for(let k=0;k<2;k++) {
    function evalAt(a,b) {
      const q=d.map(p=>scale(p,a));
      q[i][k]+=b;
      return potential(scene,chart(scene,x,q,m,1));
    }
    function derivatives(h) {
      return [(evalAt(0,h)-evalAt(0,-h))/(2*h),
        (evalAt(h,h)-evalAt(-h,h)-evalAt(h,-h)+evalAt(-h,-h))/(4*h*h)];
    }
    const coarse=derivatives(.002),fine=derivatives(.001);
    const [g,Hd]=fine.map((v,j)=>(4*v-coarse[j])/3);
    assert.ok(Math.abs(g+Hd)<1e-6*Math.max(1,Math.abs(g)),[m,i,k,g,Hd].join(' '));
  }
}
