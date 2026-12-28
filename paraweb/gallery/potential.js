import { tip } from './scenes.js';

// Side length one, horizontal base fixed at (±1/2, 0). The apex (x, y)
// gives F = [[1,s],[0,q]], s=x/H, q=y/H. All energies include rest area.
export const H = Math.sqrt(3)/2;
export const area = H/2;
export function potential({young, poisson, law}) {
  const mu = young/(2*(1+poisson));
  const squared = law === 'balanced';
  const lambda = squared ? 0 : 2*mu*poisson/(1-2*poisson);

  // The trace correction is important close to rest. Avoid cancellation
  // between two terms of order q-1 there.
  function vertical(q) {
    if (q<=0) return Infinity;
    const d=q-1, l=Math.log(q);
    const strain=Math.abs(d)<1e-4 ? d*d*(1+d*(-1/3+d/4)) : d+d*d/2-l;
    return mu*strain + (squared ? (d*(q+1))**2 : lambda*l*l/2);
  }
  // W is a quadratic in s² for corrected squared strain, linear for neo.
  const coefficient = q=>mu/2+(squared ? 2*q*q : 0);
  function energy(x,y) {
    const s2=(x/H)**2, q=y/H;
    return area*(vertical(q)+s2*(coefficient(q)+(squared ? s2 : 0)));
  }
  function gradient(x,y) {
    const s=x/H, q=y/H;
    const dx = mu*s + (squared ? 4*s*(q*q+s*s) : 0);
    const dy = mu*(q-1/q) + (squared ? 4*q*(s*s+q*q-1) : lambda*Math.log(q)/q);
    return [area/H*dx,area/H*dy];
  }
  // Invert analytically on the right half of the symmetric contour.
  function width(level,y) {
    const q=y/H, a=coefficient(q), b=(level-energy(0,y))/area;
    if (b<0) return NaN;
    return H*Math.sqrt(squared ? 2*b/(a+Math.sqrt(a*a+4*b)) : b/a);
  }
  return {mu,lambda,energy,gradient,width};
}

// Integrate dU / |∇U| in screen pixels, using samples ordered by U. Averaging
// over many screen points makes this a typical normal distance. It cannot
// be identical along an entire contour when the gradient varies on that line.
export function levels(field,box,spacing=22) {
  const {left,right,bottom,top,scale}=box;
  const samples=[];
  const pitch=5/scale;
  const add=(x,y)=>{
    const g=field.gradient(x,y);
    samples.push([field.energy(x,y),Math.hypot(...g)/scale]);
  };
  const lower=Math.max(.5/scale,bottom);
  if (top<=lower) return [];
  for (let y=lower;y<=top;y+=pitch) {
    for (let x=left;x<=right;x+=pitch) add(x,y);
  }
  add(Math.max(left,Math.min(right,0)),Math.max(lower,Math.min(top,H)));
  samples.sort((a,b)=>a[0]-b[0]);
  const result=[];
  let distance=0, next=spacing*.7;
  for (let i=1;i<samples.length;i++) {
    const [u0,g0]=samples[i-1], [u1,g1]=samples[i];
    if (u1===u0) continue;
    const delta=2*(u1-u0)/(g0+g1);
    while (distance+delta>=next) {
      // Interpolate the gradient across the gap. This is exact for a
      // quadratic along a straight normal starting at its minimum.
      const t=(next-distance)/delta;
      result.push(u0+delta*t*(g0+(g1-g0)*t/2));
      next+=spacing;
    }
    distance+=delta;
  }
  return result;
}

// φ(q)=W(0,q) is monotone on either side of q=1. Find the two ends of
// the contour, then resolve its curved sections to subpixel accuracy.
// Reflect the resulting polyline about x=0 for the left side.
export function contour(field,level,box) {
  const {bottom,top,scale}=box;
  function end(bound) {
    if (field.energy(0,bound)<=level) return bound;
    let outside=bound, inside=H;
    for(let i=0;i<55;i++) {
      const mid=(outside+inside)/2;
      if(field.energy(0,mid)>level) outside=mid;
      else inside=mid;
    }
    return inside;
  }
  // Clip just above the singular edge. In the soft corrected material
  // some contours reach the axis only at heights smaller than exp(-1000).
  const floor=Math.max(.0001/scale,bottom);
  const lo=floor>=H ? floor : end(floor);
  const hi=top<=H ? top : end(top);
  if (lo>=hi) return [];
  function point(y) { return [field.width(level,y),y]; }
  const first=lo>floor ? [0,lo] : point(lo);
  const last=hi<top ? [0,hi] : point(hi);
  if (!Number.isFinite(first[0]+last[0])) return [];
  const points=[first];
  function segment(a,b,depth) {
    const mid=point((a[1]+b[1])/2);
    const dx=b[0]-a[0], dy=b[1]-a[1];
    const error=Math.abs(mid[0]-(a[0]+b[0])/2)*dy/Math.hypot(dx,dy);
    if (depth<26 && (error*scale>.12 || dy*scale>9)) {
      segment(a,mid,depth+1);
      segment(mid,b,depth+1);
    } else points.push(b);
  }
  segment(first,last,0);
  return points;
}

export function staticTriangle({young,poisson,law,x,y}) {
  const scene=tip(law,young/(2*(1+poisson)),.025,1,{height:H});
  Object.assign(scene.params,{young,poisson,statics:true,tolerance:1e-8});
  scene.initial[2]=[x,y];
  return scene;
}
