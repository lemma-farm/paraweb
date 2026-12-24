import { gunzipSync } from 'fflate';
import { setup } from './data.js';
import { traceKey, collection } from './archive.js';
import { gradient, chordMin } from './measure.js';
import { fmt } from './plot.js';

const packs = import.meta.glob('./stored/*.bin',{eager:true,query:'?url',import:'default'});
const cache = new Map();
export function archive(group) {
  if (!cache.has(group)) cache.set(group,(async()=>{
    const res = await fetch(packs['./stored/'+group+'.bin']);
    if (!res.ok) throw Error('Stored preview unavailable');
    return JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(await res.arrayBuffer()))));
  })());
  return cache.get(group);
}

const labels = {matched:'Neo-Hookean',axial:'Neo · ν = 0.3',balanced:'Corrected strain'};
const color = m=>m==='balanced'?'#bc451c':'#1859b4';
const fraction = x=>x>0 && x<1 && Number.isInteger(Math.log2(x)) ?
  '1/'+(1/x).toLocaleString('en-US') : fmt(x);
const clamp = (x,hi)=>Math.max(0,Math.min(x,hi));
function triangleArea(scene,points) {
  return Math.min(...scene.triangles.map(t=>{
    const [a,b,c,d]=gradient(points,scene.rest,t);
    return a*d-b*c;
  }));
}

export function clip(row, record, half=false, resolution='at1000') {
  const {scene} = setup(row,half);
  const initial = scene.initial;
  const frame = (points,n,alpha)=>({points,n,alpha,J:triangleArea(scene,points)});
  function decode(values) {
    let i=1;
    return initial.map((p,j)=>scene.pinned.includes(j)?p:[values[i++],values[i++]]);
  }
  let dt=scene.params.dt;
  let frames;
  if (row.case) {
    const ref=record[resolution];
    dt=ref.dt;
    frames=ref.states.map(([n,x,y])=>frame([initial[0],initial[1],[x,y]],n));
  } else {
    frames=[frame(initial,0),...record.map((step,i)=>frame(decode(step.at(-1)),i+1))];
  }
  function newton(n) {
    if (n>=frames.length || n<=0) return [frames[clamp(n,frames.length-1)]];
    return [frames[n-1],...record[n-1].filter(v=>v[0]!=null).map((v,j)=>({
      ...frame(decode(v),j+1,v[0]), full:v[0]<1?v.at(-1):null,
    }))];
  }
  return {scene,frames,row,dt,newton};
}

function eventStep(clips,metric,fine) {
  const [a,b] = clips.map(c=>c.row);
  if (a.case) return Math.max(...clips.map(c=>c.frames.length-1));
  if (a.family==='radial') return b.flip??a.flip??b.saddle??a.saddle??a.n;
  if (a.family==='focus') return a.subdivisions+1;
  if (a.family==='depth'||a.family==='kick'||a.family==='window') return b.step;
  if (a.family==='spin'||a.family==='flat') return 1;
  if (metric==='minJ' || metric==='chord' || (metric==='difference' && fine) ||
      (!metric && Math.min(a.minJ,b.minJ)<.01)) {
    let best=Infinity, step=1;
    for (const [j,{frames,scene}] of clips.entries()) {
      for (let i=1;i<frames.length;i++) {
        let score=frames[i].J;
        if (metric==='chord' || metric==='difference') {
          const other=metric==='chord' ? frames[i-1] : fine[j].frames[2*i];
          if (!other) continue;
          score=Math.min(...scene.triangles.map(t=>{
            const A=gradient(other.points,scene.rest,t);
            const B=gradient(frames[i].points,scene.rest,t);
            return metric==='chord' ? chordMin(A,B) : -Math.hypot(...A.map((v,k)=>v-B[k]));
          }));
        }
        if (score<best) { best=score; step=i; }
      }
    }
    return step;
  }
  const harder = a.alpha < b.alpha ? a : b;
  if (harder.alpha < 1) return harder.step;
  return clips[0].frames.length-1;
}

// Draw the actual P1 mesh at a saved pose. All materials share the same
// camera. Arcs are never interpolated across a failed or flipped step.
function camera(clips,tracks,w,h) {
  const bounds = [Infinity,Infinity,-Infinity,-Infinity];
  const zoom = clips[0].row.family==='window' ? .65/(5*clips[0].row.x) : 1;
  for (const [j,line] of tracks.entries()) {
    const dilation=clips[j].row.scale??1;
    for (const {points} of line) for(const [x,y] of points) {
      bounds[0]=Math.min(bounds[0],x/dilation);
      bounds[1]=Math.min(bounds[1],y*zoom/dilation);
      bounds[2]=Math.max(bounds[2],x/dilation);
      bounds[3]=Math.max(bounds[3],y*zoom/dilation);
    }
  }
  const [l,b,r,t]=bounds, s=.81*Math.min(w/(r-l),h/(t-b));
  return clips.map(({row})=>([x,y])=>[
    +(w/2+s*(x/(row.scale??1)-(l+r)/2)).toFixed(2),
    +(h/2-s*(y*zoom/(row.scale??1)-(t+b)/2)).toFixed(2),
  ]);
}

function drawing(clip,line,i,project,w,h,tiny) {
  const {scene,row}=clip, ink=color(row.material);
  const pts=line[i].points.map(project);
  const path=p=>scene.triangles.map(t=>'M'+t.map(k=>p[k]).join('L')+'Z').join(' ');
  const start=line[0].points.map(project);
  const r=tiny?3.5:4;
  const trails=start.map(([x,y],j)=>{
    if (scene.pinned.includes(j)) return '';
    const p=line.slice(0,i+1).map(f=>project(f.points[j]));
    return '<polyline points="'+p.join(' ')+'" fill="none" stroke="'+ink+'" opacity=".65" stroke-width="1.25" stroke-dasharray="3 3"/>';
  }).join('');
  const nodes=pts.map(([x,y],j)=>scene.pinned.includes(j)
    ?`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="#263c4f" stroke="white"/>`
    :`<circle cx="${x}" cy="${y}" r="${j===0?r+1:r}" fill="${j===0?ink:'white'}" stroke="${ink}" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${labels[row.material]} mesh, sample ${i}">
    <path d="${path(start)}" fill="#657c8b0a" stroke="#79909e" stroke-width="1.3" stroke-dasharray="4 4"/>
    ${trails}<path d="${path(pts)}" fill="${ink}" fill-opacity=".19" stroke="${ink}" stroke-linejoin="round" stroke-width="${tiny?2:2.4}"/>${nodes}</svg>`;
}

function makeScene(clips,tracks,tiny=false) {
  const [w,h]=tiny?[170,144]:[340,190];
  const cameras=camera(clips,tracks,w,h);
  return (j,i)=>drawing(clips[j],tracks[j],clamp(i,tracks[j].length-1),cameras[j],w,h,tiny);
}

// Use stored samples at their actual times. The independent oblique
// references span different durations, so synchronize by fraction to turn.
function sampleIndices(clips,tracks,k,last,reference) {
  return tracks.map(line=>{
    if(!reference) return clamp(k,line.length-1);
    const target = line.at(-1).n*k/Math.max(1,last);
    const i=line.findIndex(f=>f.n>target);
    return i<0?line.length-1:Math.max(0,i-1);
  });
}

export function thumbnail(target,clips,hover=true) {
  const lines=clips.map(c=>c.frames);
  const paint=makeScene(clips,lines,true);
  const last=Math.max(...lines.map(l=>l.length))-1;
  const chosen=eventStep(clips);
  const render=k=>{
    const indices=sampleIndices(clips,lines,k,last,clips[0].row.case);
    target.innerHTML=indices.map((i,j)=>paint(j,i)).join('');
  };
  render(chosen);
  if(!last || !hover || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const parent=target.closest('a,button');
  let timer;
  function stop() { clearInterval(timer); render(chosen); }
  parent.onpointerenter=()=>{
    clearInterval(timer);
    let i=0;
    const n=Math.min(40,last);
    timer=setInterval(()=>{
      if (!target.isConnected || i>n) return stop();
      render(Math.round(i++*last/n));
    },Math.max(50,1500/(n+1)));
  };
  parent.onpointerleave=stop;
  parent.onpointercancel=stop;
}

let playing=false, timer, version=0;
export function stopPreview() {
  version++;
  clearInterval(timer);
  playing=false;
}

export async function preview(element,rows,options={}) {
  const playAgain=playing;
  stopPreview();
  const ticket=version;
  const group=collection(rows[0]);
  if (!element.children.length) element.textContent='Opening saved frames…';
  const records=await archive(group);
  if (version!==ticket || !element.isConnected) return;
  const ref=group==='oblique';
  const canRefine=group==='survey'||rows[0].mode==='joint';
  const load=half=>rows.map(r=>clip(r,records[traceKey(r,half)],half,options.resolution));
  const coarse=load(false), fine=canRefine ? load(true) : null;
  const event=eventStep(coarse,options.metric,fine);
  let half=false, direction=false, clips, step, k, tracks, paint, last;
  element.innerHTML=`<section class="motion">
    <div class="movie-top"><span class="eyebrow">${ref?'Saved reference · to first turn':'Saved PolyFEM solution'}</span>
    <div class="toggles">${ref?'':`<button data-physical aria-pressed="true">Motion</button><button data-newton aria-pressed="false">Newton</button>`}
    ${canRefine?'<button data-half aria-pressed="false">Half h</button>':''}</div></div>
    <div class="screens">${rows.map(r=>`<div class="screen"><div class="screen-head"><span class="key ${r.material}">${labels[r.material]}</span><output></output></div><div class="mesh"></div><small></small><div class="trial" hidden></div></div>`).join('')}</div>
    <div class="transport"><button data-play>Play</button><button data-back aria-label="Previous frame">‹</button><input type="range" min="0" step="1" aria-label="Saved frame"><button data-next aria-label="Next frame">›</button>
    <button data-event>${ref?'At turn':'Key frame'}</button></div>
    <div class="movie-info"></div></section>`;
  const $=q=>element.querySelector(q);
  const screens=element.querySelectorAll('.screen'), range=$('input');
  const status=$('.movie-info');
  function pause() {
    clearInterval(timer);
    playing=false;
    $('[data-play]').textContent='Play';
  }
  function show(frameIndex) {
    k=clamp(frameIndex,last);
    range.value=k;
    const indices=sampleIndices(clips,tracks,k,last,ref);
    screens.forEach((screen,j)=>{
      const i=indices[j], f=tracks[j][i], c=clips[j];
      screen.querySelector('.mesh').innerHTML=paint(j,i);
      screen.querySelector('output').textContent=direction?
        (i?'α '+fraction(f.alpha):'Start'):'J '+fmt(f.J);
      const trial=screen.querySelector('.trial');
      trial.hidden=!direction;
      if (direction) {
        const d=f.full, scale=c.row.scale??1;
        trial.textContent=!i?'Before the first update.' : !d?'Full move accepted.' :
          (d.J<=0?'Full move would invert or flatten a triangle (J = '+fmt(d.J)+'). ':
            d.reason==='insufficient decrease'?'Full move failed the energy test. ':'Full move rejected. ')+
          'Largest vertex move shrank from '+fmt(d.travel/scale)+' to '+fmt(d.travel*f.alpha/scale)+'.';
      }
      const short=i<k && !ref;
      const label=direction ? 'Update '+i+' / '+(tracks[j].length-1) :
        'Step '+f.n+' · t '+fmt(f.n*c.dt/(c.row.scale??1));
      const stopped=!direction && !ref && f.n===c.frames.length-1 && c.frames.length<=c.scene.params.steps;
      screen.querySelector('small').textContent=label+(stopped?' · stopped':short?' · held':'');
    });
    const extra = rows[0].family==='window'?' · vertical display ×'+fmt(.65/(5*rows[0].x)):'';
    status.textContent=ref?'Reference samples aligned by progress to first turn · J is relative area':
      direction?'Accepted Newton updates at physical step '+step+' · α is the fraction taken'+extra :
      'J is relative area · dashed outline is the starting mesh · squares are pins'+extra;
  }
  function setMode(newton,initial=false) {
    pause();
    if(newton && !direction) step=Math.max(1,k);
    direction=newton;
    if (!initial) options.onMode?.(newton);
    tracks=clips.map(c=>direction?c.newton(step):c.frames);
    paint=makeScene(clips,tracks);
    last=Math.max(...tracks.map(l=>l.length))-1;
    range.max=last;
    for(const selector of ['[data-back]','[data-next]','[data-play]','input']) $(selector).disabled=!last;
    if(!ref) {
      $('[data-newton]').setAttribute('aria-pressed',String(direction));
      $('[data-physical]').setAttribute('aria-pressed',String(!direction));
    }
    // Show the strongest significant cut within the selected physical step.
    let index=1, alpha=1;
    if(direction) for(const line of tracks) for(const [i,f] of line.entries()) {
      if(f.full?.significant && f.alpha<alpha) {alpha=f.alpha; index=i;}
    }
    show(direction ? index : initial ? event*(half?2:1) : step);
  }
  function reset() {
    clips=half ? fine : coarse;
    setMode(false,true);
  }
  function play() {
    if (playing) return pause();
    if (!last) return;
    if(k===last) show(0);
    playing=true;
    $('[data-play]').textContent='Pause';
    const stride=Math.max(1,Math.floor(last/180));
    timer=setInterval(()=>{
      if (!element.isConnected) return pause();
      show(k+stride);
      if(k===last) pause();
    },Math.min(800,Math.max(30,4200*stride/last)));
  }
  $('[data-play]').onclick=play;
  range.oninput=()=>{ pause();show(+range.value); };
  $('[data-back]').onclick=()=>{pause();show(k-1);};
  $('[data-next]').onclick=()=>{pause();show(k+1);};
  $('[data-event]').onclick=()=>{pause();if(direction) setMode(false); show(event*(half?2:1));};
  if(!ref) {
    $('[data-newton]').onclick=()=>setMode(true);
    $('[data-physical]').onclick=()=>{if(direction)setMode(false);};
  }
  if(canRefine) $('[data-half]').onclick=e=>{
    const restore=direction, time=(direction ? step : k)/(half ? 2 : 1);
    half=!half;
    e.target.setAttribute('aria-pressed',String(half));
    reset();
    show(Math.round(time*(half ? 2 : 1)));
    if (restore) setMode(true);
  };
  reset();
  if (options.newton && !ref) setMode(true,true);
  if(playAgain) {show(0);play();}
}
