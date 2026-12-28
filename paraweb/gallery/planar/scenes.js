import {defaultScene} from '../../playground/state.js';

export const examples={
  press:{title:'Flat press',label:'Impact speed',values:[3,6,9,15],start:6,steps:24,time:.4,marker:2,
    setup:'A falling elastic plate crushes a block against the floor. Both bodies can deform.'},
  slot:{title:'Squeeze through a slot',label:'Opening width',values:[.32,.39,.44,.49,.55,.62],start:.44,steps:18,time:.35,marker:4,
    setup:'A plate moving at speed 6 hits a block of width 0.7 above two fixed supports. Watch the bottom midpoint enter the opening.'},
  ring:{title:'Twist a ring',label:'Tangential speed',values:[3,6,12,20],start:12,steps:12,time:.36,marker:0,
    setup:'Clamp the outer hexagon. Kick the inner rim counterclockwise. The highlighted spoke shows how much the material shears.'},
  coil:{title:'Tighten a winding',label:'Tangential speed',values:[1,2,4,6],start:6,steps:24,time:.5,marker:19,
    setup:'A narrow strip starts curled 340° around a square post. Anchor the first end and kick the rest inward and around the post.'},
};

export function planarScene(type,value,material,factor=1,post=true) {
  const {steps,time}=examples[type];
  const s=defaultScene();
  const corrected=material==='balanced';
  Object.assign(s.params,{dt:time/(factor*steps),steps:factor*steps,maxNewton:50,kappa:200,
    dHat:type==='coil' ? .026 : type==='slot' ? .025 : .04,young:corrected?2.6:10,
    poisson:corrected ? .3 : 0,collision:type==='press',selfCollision:true,tolerance:1e-6});
  if(corrected) s.params.logPenalty='balanced-squared-strain';
  s.rest=[]; s.triangles=[]; s.velocities=[]; s.initial=[];
  function point(rest,velocity,fixed=false,initial=rest) {
    if(fixed) s.pinned.push(s.rest.length);
    s.rest.push(rest); s.velocities.push(velocity); s.initial.push([...initial]);
  }
  function block(x,y,w,h,vy=0,fixed=false) {
    const j=s.rest.length;
    for(const [u,v] of [[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]) point([x+u,y+v],[0,vy],fixed);
    s.triangles.push([j,j+1,j+2],[j,j+2,j+3]);
  }
  if(type==='press') {
    block(0,.06,.7,.6);
    block(0,.82,2.4,.45,-value);
  }
  if(type==='slot') {
    for(let i=0;i<=4;i++) {
      for(let j=0;j<2;j++) point([-.35+.7*i/4,.06+j*.48],[0,0]);
      const m=i*2;
      if(i<4) s.triangles.push([m,m+2,m+3],[m,m+3,m+1]);
    }
    block(-.6-value/2,-.25,1.2,.25,0,true);
    block(.6+value/2,-.25,1.2,.25,0,true);
    block(0,.625,1.25,.4,-6);
  }
  if(type==='ring') {
    for(const r of [.32,1]) for(let j=0;j<6;j++) {
      const t=2*Math.PI*j/6, x=Math.cos(t), y=Math.sin(t);
      point([r*x,r*y],r===1?[0,0]:[-value*y,value*x],r===1);
      const next=(j+1)%6;
      if(r<1) s.triangles.push([j,j+6,next+6],[j,next+6,next]);
    }
  }
  if(type==='coil') {
    // Match each rest segment to its centerline chord in the starting coil.
    const w=.075;
    let lastX=0,lastY=0,length=0;
    for(let i=0;i<=9;i++) {
      const u=i/9,t=340*Math.PI*u/180,x=Math.cos(t),y=Math.sin(t),r=.34+.16*u;
      if(i) length+=Math.hypot((r+w/2)*x-lastX,(r+w/2)*y-lastY);
      lastX=(r+w/2)*x; lastY=(r+w/2)*y;
      for(let j=0;j<2;j++) point([1+j*w,length],i?[value*(-y-1.2*x),value*(x-1.2*y)]:[0,0],
        !i,[(r+j*w)*x,(r+j*w)*y]);
      const m=2*i;
      if(i<9) s.triangles.push([m,m+1,m+3],[m,m+3,m+2]);
    }
    if(post) block(0,-.2,.4,.4,0,true);
  }
  return s;
}
