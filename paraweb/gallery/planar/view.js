import {gunzipSync} from 'fflate';
import {encodeState} from '../../playground/state.js';
import {playgroundVersion} from '../../playground/release.js';
import {fmt} from '../plot.js';
import {examples,planarScene} from './scenes.js';
import {diagnostics} from './stats.js';
import {camera,picture} from './picture.js';
import archive from './results.bin?url';
import './style.css';

const names={matched:'Neo-Hookean',balanced:'Corrected squared strain'};
const metric={
  press:['Block height','thickness','Minimum height'],
  slot:['Depth','depth','Maximum depth'],
  ring:['Turn','angle','Maximum turn'],
  coil:['Strip gap',null,'Frames near both'],
};
const insights={
  press:`<b>Look at how little height is left.</b> At speed 6 the block shrinks below 6% of its starting height under both laws on the coarse grid. The sides can still spread. Try the slot to see what happens when the block has to stretch through a narrow opening.`,
  slot:`<b>More compression, less extrusion.</b> At width 0.44 corrected strain loses more local area, yet neo-Hookean reaches farther down the slot. Stretching a long thin tongue costs energy that grows quartically with stretch in corrected strain. Try changing the width to 0.39.`,
  ring:`<b>The ring twists easily.</b> Even at speed 20 the worst step takes at most nine Newton directions on these grids. There’s room for the inner rim to shrink as it turns. Winding a strip adds the possibility of one layer blocking another.`,
  coil:`<b>Watch the green circles.</b> Each marks a gap below 0.026, either between distant parts of the strip or between strip and post. At speed 6 both gaps stay small for all 24 coarse steps with the post. Halve the step and the strip comes loose. Remove the post and the strip can still get in its own way.`,
};
const nearby={
  press:'At speed 6 the corrected block reached a smaller height in all 24 pairs at both h and h/2.',
  slot:'At width 0.44 neo-Hookean reached farther down the slot and corrected strain reached a smaller area ratio in all 24 pairs at both h and h/2.',
  ring:'At speed 12 the inner marker turned farther under neo-Hookean in all 24 pairs at both h and h/2.',
  coil:'At speed 6 with the post, the busiest step took at least 17 Newton directions in all 24 pairs under both laws at h. Only 6 pairs stayed close to both surfaces throughout under both laws. Removing the post still gave a median peak of 21 directions for each law.',
};

function readout(type,d,post) {
  if(type==='coil') {
    const {strip,post:obstacle}=d.gaps;
    return 'Strip '+fmt(strip.d)+(post?' · Post '+fmt(obstacle.d):'');
  }
  return metric[type][0]+' '+fmt(d[metric[type][1]])+(type==='ring'?'°':'');
}

function panel(type,entry,factor) {
  const {value,material,runs,post}=entry;
  const scene=planarScene(type,value,material,factor,post);
  const run=runs.find(r=>r.factor===factor);
  if(run.frames.length!==scene.params.steps) throw Error('Incomplete saved trajectory.');
  const frames=[scene.initial,...run.frames];
  const data=frames.map(points=>diagnostics(type,scene,points));
  const {step,iteration,trial}=run;
  const url='../'+playgroundVersion+'/'+encodeState(scene,{mode:'replay',step,iteration,trial,detail:false});
  const summary=type==='coil'?data.slice(1).filter(({gaps})=>
    gaps.strip.d<scene.params.dHat&&(!post||gaps.post.d<scene.params.dHat)).length+'/'+run.frames.length
    :fmt((type==='press'?Math.min:Math.max)(...data.map(d=>d[metric[type][1]])))+(type==='ring'?'°':'');
  const label=type==='coil'&&!post?'Frames near itself':metric[type][2];
  const html=`<div class="screen">
    <div class="screen-head"><span class="key ${material}">${names[material]}</span><output></output></div>
    <div class="mesh"></div>
    <div class="totals">
      <span>${label} <b>${summary}</b></span><span>Min area ratio <b>${fmt(run.minJ)}</b></span>
      <span>Peak Newton <b>${run.peak}</b></span><span>Min α <b>${fmt(run.alpha)}</b></span>
    </div>
    <a href="${url}">Replay in v1 ↗</a>
  </div>`;
  return {scene,material,frames,data,html};
}

function button(key,value,label,selected) {
  return `<button data-${key}="${value}" aria-pressed="${value===selected}">${label}</button>`;
}

function thumbnail(type) {
  const {start,title}=examples[type];
  const s=planarScene(type,start,'matched');
  const frames=[s.initial];
  return picture(type,s,frames,0,null,camera(frames),'matched',true)+
    `<span>${title}<small>${s.triangles.length} triangles</small></span>`;
}

export async function mount(root,query) {
  let type=Object.hasOwn(examples,query.get('demo'))?query.get('demo'):'slot';
  let value=examples[type].values.includes(+query.get('value'))?+query.get('value'):examples[type].start;
  let factor=+query.get('grid')||1;
  let post=type!=='coil'||query.get('post')!=='0';
  root.innerHTML=`<a href="./">← All experiments</a>
    <h1>Press and wring in 2D</h1>
    <p>A press fits in a plane. We can study two parts of wringing cloth in 2D by twisting a ring and winding a strip.</p>
    <div class="demos"></div>
    <article>
      <p class="setup">Loading saved solutions…</p>
      <div class="motion" hidden>
        <div class="movie-top"></div>
        <div class="screens"></div>
        <div class="transport">
          <button data-play>Play</button><button data-back aria-label="Previous step">‹</button>
          <input type="range" min="0" aria-label="Physical step">
          <button data-next aria-label="Next step">›</button>
          <output></output>
        </div>
        <div class="movie-info"></div>
      </div>
      <p class="note"></p>
      <h3>What survived small changes?</h3>
      <p class="nearby"></p>
      <details>
        <summary>How the tests work</summary>
        <p>These are 2D elastic solids with frictionless IPC contact. We give them an initial velocity and let them move freely except at fixed points. The strip has a straight rest shape and starts curled under strain. Its inward kick is 1.2 times its tangential speed. The model omits cloth bending and out-of-plane motion.</p>
        <p>The laws have identical linear stiffness at rest. Neo-Hookean has G = 5 and ν = 0. Corrected squared strain has μ = 1 and includes the trace correction. PolyFEM uses implicit Euler with Newton and Armijo line search. Halving the step doubles the number of frames over the same duration. Finer grids through h/32 are saved for the 0.44 slot and the speed 6 winding with the post. Other settings go to h/4.</p>
        <p>Block height averages the vertical heights of the two sides. Slot depth measures the lowest block vertex below the top of the supports. The ring angle follows one inner vertex. For the strip we track gaps to the post and to another part of the strip at least three segments away. The green circles indicate proximity, which can occur while surfaces are sliding apart.</p>
        <p>Peak Newton counts directions in the busiest physical step. Min α is the smallest accepted fraction of a direction above a residual of 10⁻⁶. Min area ratio is the lowest triangle area relative to rest in any saved step. A converged solve can still be sensitive to time resolution.</p>
        <p>For each default setting we tried 24 paired perturbations at h and h/2. Each moving vertex gets a uniform velocity offset in a disk of radius 15% of its speed. We perturb the free vertices in both meshes, bounding local shape and squared stretch changes by 15%. Both laws get the same perturbation.</p>
        <p><a href="${archive}" download="planar.json.gz">Download saved trajectories ↓</a> · <a href="https://github.com/lemma-farm/paraweb/tree/main/paraweb/gallery/planar">Source and perturbation data ↗</a></p>
      </details>
    </article>`;
  const response=await fetch(archive);
  if(!response.ok) throw Error(response.statusText);
  const results=JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(await response.arrayBuffer()))));
  const el=sel=>root.querySelector(sel);
  const play=el('[data-play]'), slider=el('input');
  let active,project,index,count,timer,atPreview;

  function stop() {
    clearInterval(timer);
    timer=null;
    play.textContent='Play';
  }
  function show(next) {
    index=Math.max(0,Math.min(next,count));
    slider.value=index;
    el('[data-back]').disabled=index===0;
    el('[data-next]').disabled=index===count;
    el('.transport output').textContent=`${index} / ${count} · ${(index*examples[type].time/count).toFixed(3)} s`;
    // Keep the winding legible near the post, even when it later uncoils.
    if(type==='coil') project=camera([active[0].scene.initial,...active.map(p=>p.frames[index])]);
    for(const [i,screen] of root.querySelectorAll('.screen').entries()) {
      const {scene,material,frames,data}=active[i];
      screen.querySelector('.mesh').innerHTML=picture(type,scene,frames,index,data[index],project,material);
      screen.querySelector('output').textContent=readout(type,data[index],post);
    }
    if(index===count) stop();
  }

  function render(fraction) {
    stop();
    const meta=examples[type];
    const records=results.filter(entry=>entry.type===type&&entry.value===value&&entry.post===post);
    const grids=records[0].runs.map(r=>r.factor);
    if(!grids.includes(factor)) factor=factor>grids.at(-1)?grids.at(-1):1;
    active=records.map(entry=>panel(type,entry,factor));
    if(type!=='coil') project=camera([active[0].scene.initial,...records.flatMap(entry=>entry.runs.flatMap(r=>r.frames))]);
    count=meta.steps*factor;
    slider.max=count;
    el('.demos').innerHTML=Object.keys(examples).map(t=>button('type',t,thumbnail(t),type)).join('');
    el('.setup').textContent=post?meta.setup:'The square post is gone. The strip keeps its anchor, initial shape, kick and self-contact.';
    el('.movie-top').innerHTML=`<div class="toggles"><b>${meta.label}</b>
      ${meta.values.map(v=>button('value',v,v,value)).join('')}</div>
      ${type==='coil'?`<div class="toggles">${button('post',1,'Post',+post)}${button('post',0,'No post',+post)}</div>`:''}
      <div class="toggles"><b>Time step</b>${grids.map(f=>button('factor',f,f===1?'h':'h/'+f,factor)).join('')}</div>`;
    el('.screens').innerHTML=active.map(p=>p.html).join('');
    el('.movie-info').textContent=`${active[0].scene.triangles.length} triangles · Δt = ${fmt(meta.time/count)} s · The dot tracks one vertex. Totals cover the full run.${type==='coil'?' Both views zoom together.':''}`;
    el('.note').innerHTML=insights[type];
    if(grids.length>3) {
      const message=type==='slot'
        ? 'Try h/16 and h/32. The neo-Hookean depth jumps from 0.458 to 0.916. Both runs take at most two Newton directions per step. With a tighter tolerance of 10⁻⁹ the jump persists, from 0.459 to 0.922.'
        : 'On the finest grid both gaps are small in only 22 of 768 frames for neo-Hookean and 46 of 768 for corrected strain.';
      el('.note').insertAdjacentHTML('beforeend','<br><b>Is the motion resolved?</b> '+message);
    }
    el('.nearby').textContent=nearby[type];
    el('.motion').hidden=false;
    atPreview=fraction==null;
    if(atPreview) {
      const values=active[0].data.map(d=>type==='coil'?-d.min:type==='press'?-d.thickness:d[metric[type][1]]);
      show(values.indexOf(Math.max(...values)));
    } else show(Math.round(count*fraction));
    const params=new URLSearchParams({case:'planar',demo:type,value,grid:factor});
    if(!post) params.set('post','0');
    history.replaceState(null,'','?'+params);
  }
  function seek(next) {
    stop();
    atPreview=false;
    show(next);
  }
  slider.oninput=()=>seek(+slider.value);
  el('[data-back]').onclick=()=>seek(index-1);
  el('[data-next]').onclick=()=>seek(index+1);
  play.onclick=()=>{
    if(timer) return stop();
    if(atPreview||index===count) show(0);
    atPreview=false;
    play.textContent='Pause';
    const start=performance.now(), initial=index;
    timer=setInterval(()=>{
      const next=initial+Math.floor(count*(performance.now()-start)/4000);
      if(next>index) show(next);
    },16);
  };
  root.onclick=e=>{
    const button=e.target.closest('button[aria-pressed]');
    if(!button) return;
    const d=button.dataset;
    const fraction=index/count;
    if(d.type) {
      type=d.type;
      value=examples[type].start;
      post=true;
    }
    if(d.value) value=+d.value;
    if(d.factor) factor=+d.factor;
    if(d.post) post=d.post==='1';
    const preview=atPreview;
    render(d.type?null:fraction);
    atPreview=!!d.type||preview;
    el('button[aria-pressed=true][data-'+Object.keys(d)[0]+']').focus({preventScroll:true});
  };
  render();
}
