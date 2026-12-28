import {distance} from '../neighbors.js';

export function perturb(base,index,type) {
  let seed=Math.imul(index+1,2654435761)^78321;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2**32;
  }
  function disk(radius) {
    const t=2*Math.PI*random(), r=radius*Math.sqrt(random());
    return [r*Math.cos(t),r*Math.sin(t)];
  }
  const scene=structuredClone(base);
  scene.velocities=base.velocities.map(v=>{
    const d=disk(.15*Math.hypot(...v));
    return v.map((x,j)=>x+d[j]);
  });
  const fields=['rest','initial'];
  const offsets=fields.map(k=>base[k].map((_,i)=>base.pinned.includes(i)?[0,0]:disk(1)));
  function move(scale) {
    for(const [a,k] of fields.entries()) {
      scene[k]=base[k].map((p,i)=>p.map((x,j)=>x+scale*offsets[a][i][j]));
    }
  }
  // Also limit absolute motion to protect the small initial gaps.
  let lo=0, hi=type==='coil'?.01:.02;
  const bound=.15*Math.sqrt(random());
  for(let n=0;n<28;n++) {
    const mid=(lo+hi)/2;
    move(mid);
    const {shape,strain}=distance(base,scene);
    if(Math.max(shape,strain)<=bound) lo=mid;
    else hi=mid;
  }
  move(lo);
  return scene;
}
