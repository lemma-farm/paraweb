import {defaultScene} from '../../playground/state.js';

// The only mobile vertex is the bottom tip of the upper triangle.
// In the fixed-predictor experiment adjust v to keep X0+h*v invariant.
export function cornerScene(material,h,side=0,kick=false) {
  const s=defaultScene();
  s.rest=[[.5,1.1],[-.5,1.1],[0,.1],[-.5,-1],[.5,-1],[0,0]];
  s.initial=structuredClone(s.rest);
  s.pinned=[0,1,3,4,5];
  s.triangles=[[0,1,2],[3,4,5]];
  s.velocities=s.rest.map(()=>[0,0]);
  s.velocities[2]=[0,-2];
  if(side && kick) s.velocities[2][0]=side*.001;
  if(side && !kick) {
    const x=side*.001, y=.05;
    s.initial[2]=[x,y];
    s.velocities[2]=[-x/h,(.1-2*h-y)/h];
  }
  const corrected=material==='balanced';
  Object.assign(s.params,{dt:h,steps:1,maxNewton:50,kappa:200,dHat:.05,young:corrected?2.6:10,
    poisson:corrected ? .3 : 0,collision:false,selfCollision:true,tolerance:1e-10});
  if(corrected) s.params.logPenalty='balanced-squared-strain';
  return s;
}
