import {gradient} from '../measure.js';

// For the winding track the gap to the post separately from the gap
// between parts of the tape at least three stations apart.
function pointEdge(p,a,b) {
  const x=b[0]-a[0], y=b[1]-a[1];
  const t=Math.min(1,Math.max(0,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));
  const closest=[a[0]+t*x,a[1]+t*y];
  return {p,closest,d:Math.hypot(p[0]-closest[0],p[1]-closest[1])};
}

export function coilGaps(points) {
  const edge=[0,2,4,6,8,10,12,14,16,18,19,17,15,13,11,9,7,5,3,1];
  const gaps={post:{d:Infinity},strip:{d:Infinity}};
  function check(k,i,j,l) {
    const gap=pointEdge(points[i],points[j],points[l]);
    if(gap.d<gaps[k].d) gaps[k]=gap;
  }
  for(const [a,i] of edge.entries()) {
    const end=edge[(a+1)%edge.length];
    for(let j=20;j<points.length;j++) {
      check('post',i,j,j===23?20:j+1);
      check('post',j,i,end);
    }
    const far=j=>Math.abs((i>>1)-(j>>1))>=3;
    for(const [b,j] of edge.entries()) {
      const l=edge[(b+1)%edge.length];
      if(far(j)&&far(l)) check('strip',i,j,l);
    }
  }
  return gaps;
}

export function diagnostics(type,scene,points) {
  const ratios=scene.triangles.map(t=>{
    const [a,b,c,d]=gradient(points,scene.rest,t);
    return a*d-b*c;
  });
  const result={ratios,min:Math.min(...ratios)};
  if(type==='press') result.thickness=(points[2][1]+points[3][1]-points[0][1]-points[1][1])/2;
  if(type==='slot') result.depth=Math.max(0,...points.slice(0,10).map(p=>-p[1]));
  if(type==='ring') result.angle=Math.atan2(points[0][1],points[0][0])*180/Math.PI;
  if(type==='coil') {
    result.gaps=coilGaps(points);
  }
  return result;
}
