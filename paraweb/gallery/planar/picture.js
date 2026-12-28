import {examples} from './scenes.js';

// Keep both laws on a common scale with equal horizontal and vertical units.
export function camera(frames) {
  const points=frames.flat();
  function extent(i) {
    const values=points.map(p=>p[i]);
    const a=Math.min(...values), b=Math.max(...values);
    return [(a+b)/2,b-a];
  }
  const [x,w]=extent(0),[y,h]=extent(1);
  const k=Math.min(426/w,258/h);
  return ([u,v])=>[230+k*(u-x),145-k*(v-y)].map(n=>+n.toFixed(2));
}

export function picture(type,scene,frames,idx,stats,project,material,mini=false) {
  const {title,marker}=examples[type];
  const points=frames[idx].map(project);
  const blue=material==='matched';
  const ink=blue?'#1556a4':'#9f411f';
  const pinned=new Set(scene.pinned);
  const floorY=project([0,0])[1];
  const floor=type==='press'?`<path d="M0 ${floorY}H460V290H0Z" fill="#d2dee5" stroke="#516878" stroke-width="2"/>`:'';
  const mesh=scene.triangles.map((tri,k)=>{
    const fixed=tri.every(i=>pinned.has(i));
    const plate=(type==='press'||type==='slot')&&k>=scene.triangles.length-2;
    const fill=fixed?'#d1dce3':plate?(blue?'#75ade6':'#e99b72'):(blue?'#c2e0fc':'#ffdac1');
    return `<polygon points="${tri.map(i=>points[i]).join(' ')}" fill="${fill}" stroke="${fixed?'#4c6879':ink}"/>`;
  }).join('');
  const [x,y]=points[marker];
  const trail=frames.slice(0,idx+1).map(pts=>project(pts[marker])).join(' ');
  const tracks=`<polyline points="${trail}" stroke="${ink}" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
    <circle cx="${x}" cy="${y}" r="5" fill="${ink}" stroke="#fff" stroke-width="1.5"/>`;
  const spoke=type==='ring'?`<path d="M${x} ${y}L${points[6]}" stroke="${ink}" stroke-width="5"/>`:'';
  const pins=scene.pinned.map(i=>`<rect x="${points[i][0]-3}" y="${points[i][1]-3}" width="6" height="6" fill="#30495d"/>`).join('');
  let contacts='';
  for(const gap of Object.values(stats?.gaps??{})) {
    if(gap.d>=scene.params.dHat) continue;
    const [u,v]=project(gap.p.map((p,i)=>(p+gap.closest[i])/2));
    contacts+=`<circle cx="${u}" cy="${v}" r="7" stroke="white" fill="none" stroke-width="5"/>
      <circle cx="${u}" cy="${v}" r="7" stroke="#007467" fill="none" stroke-width="3"/>`;
  }
  return `<svg viewBox="0 0 460 290" role="img" aria-label="${title}, step ${idx}">${floor}
    <g stroke-width="${mini?9:1.75}" stroke-linejoin="round">${mesh}</g>
    ${mini?'':pins+spoke+tracks+contacts}</svg>`;
}
