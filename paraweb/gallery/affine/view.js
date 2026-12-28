import {gunzipSync} from 'fflate';
import {fmt} from '../plot.js';
import {camera} from '../planar/picture.js';
import {gradient} from '../measure.js';
import {labels,groups,compare} from './results.js';
import {encodeState} from '../../playground/state.js';
import {playgroundVersion} from '../../playground/release.js';
import storiesURL from './stories.bin?url';
import benchURL from './bench.bin?url';
import csv from './summary.csv?url';
import refinements from './refinement.json';
import './style.css';

const stories={
  release:['A strip gets unstuck','pressure','balanced',2,
    'Under corrected strain, Newton stalls at step 4. With a higher limit it takes 103 directions on that step. Local area correction takes 16 and reaches nearly the same motion. Among 24 nearby runs, upstream stops 11 times at the usual limit of 50. Local area correction completes all 24.'],
  branch:['One strip, two paths','pressure','balanced',1,
    'At step 1 with corrected strain both solves finish, yet the free corners land in different places. The largest difference in deformation gradient reaches 0.493. A different path also occurs in 15 of 24 nearby corrected-strain runs.'],
  skip:['A hidden inversion','pressure','balanced',1,
    'With corrected strain the local area correction finishes a run that upstream abandons. Each Newton update keeps positive area. A straight line between two physical frames still inverts a triangle. This example needs a time-step check.'],
  sliding:['Slide over a fixed base','cap','balanced',2,
    'The triangle has a fixed base. As the tip gets close to that base, sliding it sideways produces enormous relative shear. With corrected strain, the compression cap slows the slide until the solver runs out of iterations. Choose Area floor to let the tip slide.'],
  collapse:['Radial collapse','area','matched',0,
    'All three velocities point at the center. Upstream Newton can jump through zero area to a half-turn. The relative bound keeps the triangle upright in this solve, but that stationary point is a saddle in the rotation direction. Try a smaller physical step in the radial collapse study.'],
  coil:['Wind a strip','ridge','balanced',19,
    'A clamped strip coils around a post. Relative damping adds a cost for changing the current shape. For corrected strain it saves 24 Hessian assemblies over the full run. Check how many extra matrix factorizations it takes.'],
  slot:['Squeeze into a slot','pressure','matched',4,
    'An elastic plate squeezes a block through a 0.39 opening. Local area correction uses the existing factorization to move the most threatened triangle. For neo-Hookean, see step 10. The two paths reach nearly the same pose in 38 and 33 directions.'],
  apex:['Soft apex','hybrid','balanced',2,
    'With corrected strain a nearly zero Hessian produces a huge upward direction. An area floor allows expansion, so it leaves the long line search alone. A full map bound cuts the direction before the search starts.'],
  focus:['Converging vertices','hybrid','matched',0,
    'The first predictor almost collapses the mesh. The next Newton direction is mostly rotation. A first-order bound on compression barely sees this direction. A bound on the entire map also limits spin.'],
};
const laws={balanced:'Corrected squared strain',matched:'Neo-Hookean'};
const options=(choices,selected)=>Object.entries(choices).map(([v,label])=>
  `<option value="${v}" ${v===selected?'selected':''}>${label}</option>`).join('');
const sum=(values,f)=>values.reduce((s,v)=>s+f(v),0);

async function fetchJSON(url) {
  const response=await fetch(url);
  if(!response.ok) throw Error(response.statusText);
  return JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(await response.arrayBuffer()))));
}

function trianglePicture(scene,marker,path,i,project,ink,fill) {
  const x=path[i];
  const points=x.map(project);
  const pinned=new Set(scene.pinned);
  const mesh=scene.triangles.map(tri=>{
    const fixed=tri.every(j=>pinned.has(j));
    return `<polygon points="${tri.map(j=>points[j]).join(' ')}" fill="${fixed?'#d9e3ea':fill}" stroke="${fixed?'#516779':ink}"/>`;
  }).join('');
  const outline=scene.triangles.map(tri=>`<polygon points="${tri.map(j=>project(path[0][j])).join(' ')}"/>`).join('');
  const trail=path.slice(0,i+1).map(pts=>project(pts[marker]));
  const [u,v]=points[marker];
  const pins=scene.pinned.map(j=>`<rect x="${points[j][0]-3}" y="${points[j][1]-3}" width="6" height="6" fill="#30495d"/>`).join('');
  return `<svg viewBox="0 0 460 290" role="img" aria-label="Newton iterate ${i}">
    <g stroke-width="1.7" stroke-linejoin="round">${mesh}</g>
    <g fill="none" stroke="#607886" stroke-width="1.5" stroke-dasharray="4 4">${outline}</g>
    <polyline points="${trail.join(' ')}" stroke="${ink}" stroke-width="2.4" fill="none"/>
    ${trail.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.8" fill="${ink}"/>`).join('')}
    ${pins}<circle cx="${u}" cy="${v}" r="6" fill="${ink}" stroke="white" stroke-width="2"/>
  </svg>`;
}

function status(run) {
  if(run.fail) return 'Stopped at step '+run.steps.length;
  if(run.radial?.flip) return 'Half-turn through zero';
  if(run.radial?.saddle) return 'Stationary saddle';
  return 'Completed';
}

function totals(method,run) {
  const trialCount=sum(run.steps,s=>sum(s.iterates,it=>it.n));
  return `<div class="screen">
    <div class="screen-head"><b>${labels[method]}</b><span>${status(run)}</span></div>
    <div class="mesh"></div>
    <div class="af-residual"></div>
    <output></output>
    <div class="af-counts">
      <span>Hessians <b>${run.hessians}</b></span>
      <span>LU factors <b>${run.factors}</b></span>
      <span>Trials <b>${trialCount}</b></span>
      <span>Extra solves <b>${run.extra}</b></span>
    </div></div>`;
}
const pct=x=>x==null?'—':(100*x).toFixed(1)+'%';

function report(host,rows,group,filter) {
  const selection=rows.filter(r=>r.group===group&&(filter==='both'||r.material===filter));
  const stats=Object.keys(selection[0].runs).map(m=>compare(selection,m));
  host.innerHTML=`<p>${selection.length} runs per method. Upstream Newton stopped early in ${stats[0].failed}.
    ${group==='timing'?'Times use the median of five repeats.':group==='speed'?'Times use the median of three repeats.':'These are single runs. Use Five-repeat timings to compare speed.'}</p>
    <div class="scroll fine"><table><thead><tr>
      <th>Optimizer</th><th>Stops</th><th>Rescued</th><th>Lost</th><th>Differ</th><th>Close</th>
      <th>Hessians</th><th>LU factors</th><th>Extra solves</th><th>Trials</th><th>Time</th>
    </tr></thead><tbody>${stats.map(s=>`<tr>
      <td>${labels[s.method]}</td><td>${s.failed}</td><td>${s.rescued}</td><td>${s.lost}</td><td>${s.different}</td><td>${s.same}</td>
      <td>${pct(s.ratio.hessians)}</td><td>${pct(s.ratio.factors)}</td><td>${s.after.extra}</td>
      <td>${pct(s.ratio.trials)}</td><td>${pct(s.ratio.ms)}</td></tr>`).join('')}</tbody></table></div>
    <p class="foot">Rescued and lost count changes in completion relative to upstream. Close pairs both finish and stay within 0.001 in vertex position and deformation gradient throughout. Differ counts the other pairs that both finish. Percentages compare totals on each row’s close pairs with upstream on the same scenes. Extra solves are absolute counts using additional right-hand sides. Lower percentages mean less work.</p>`;
}

export async function mount(root,query) {
  const safe=(obj,key,fallback)=>Object.hasOwn(obj,query.get(key))?query.get(key):fallback;
  let key=safe(stories,'demo','release');
  let law=safe(laws,'law',stories[key][2]);
  let method=query.get('method'),extended=query.get('budget')==='200';
  let group=safe(groups,'group','speed'),filter=safe({both:'',...laws},'filter','both');
  root.innerHTML=`<a href="./">← All experiments</a>
    <h1>Newton steps in moving triangles</h1>
    <p>How much can we squash a triangle that’s already flat? Try a relative limit on each Newton update. Both sides solve the same physical time step.</p>
    <article>
      <div class="controls">
        <label>Experiment<select id="af-demo">${options(Object.fromEntries(Object.entries(stories).map(([k,v])=>[k,v[0]])),key)}</select></label>
        <label>Material<select id="af-law">${options(laws,law)}</select></label>
        <label>Compare with<select id="af-method"></select></label>
        <label>Physical step<select id="af-step"></select></label>
        <label id="af-budget-label" hidden>Newton limit on left<select id="af-budget"><option value="50">50</option><option value="200">200</option></select></label>
        <a id="af-replay">Replay with limit 50 ↗</a>
      </div>
      <div class="motion">
        <div class="screens"></div>
        <div class="transport">
          <button data-play>Play</button><button data-back aria-label="Previous Newton update">‹</button>
          <input type="range" min="0" aria-label="Newton update">
          <button data-next aria-label="Next Newton update">›</button>
          <output></output>
        </div>
        <div class="movie-info">Dashed outlines show the start of this physical step. Curves show the gradient infinity norm before each direction on one shared logarithmic scale. Counts cover the whole run, including failed attempts.</div>
      </div>
      <p class="note"></p>
      <section id="af-refinement"></section>
      <details><summary>What changes in the solver?</summary>
        <p>For each triangle, the affine map AX + b becomes (I + E)AX + b + δb. Every shared vertex has one displacement. Eliminating the matching constraints gives the ordinary Newton equation. A relative bound or penalty changes that equation or the proposed step.</p>
        <p>The compression cap keeps the smallest eigenvalue of the symmetric part of E above −0.8. The area floor keeps det(I + tE) at least 0.2 along the entire update. It allows arbitrarily large simple shear. Both limits use the current triangle as reference.</p>
        <p>The local variants correct the most threatened triangle with up to six projections. The Hessian variants reuse the Newton factorization. Relative damping adds a penalty proportional to the sum of squared relative changes, weighted by rest area. Every variant still goes through PolySolve’s descent test and Armijo search, with continuous collision checks in the contact scenes.</p>
        <p>Each update can remain safe while the straight line between physical frames crosses zero area. A small final gradient can also occur at a saddle. The 200-direction comparison raises only the upstream budget. The experimental solver keeps its limit of 50. The method controls optimization within one time step. Physical accuracy needs a separate time refinement study.</p>
      </details>
    </article>
    <article>
      <h2>Which changes pay off?</h2>
      <p class="insight">The local area correction finished all 1,536 survey runs. On the difficult subset it used 7.7% fewer Hessians and 25.6% fewer line-search trials on close pairs. On the full survey the savings shrank to 1.8% and 6.9%. Changing the search direction also changed the trajectory in 50 of 192 perturbed contact runs.</p>
      <div class="controls">
        <label>Benchmark<select id="af-group">${options(groups,group)}</select></label>
        <label>Material subset<select id="af-filter">${options({both:'Both materials',...laws},filter)}</select></label>
      </div>
      <div class="af-report">Loading measurements…</div>
      <p class="foot">Wall time inside PolySolve includes trace callbacks and excludes CLI setup. CPU load affects these measurements. The targeted subsets overlap the survey. Each benchmark stands on its own.</p>
      <p class="af-download"><a href="${csv}" download="summary.csv">Summary CSV ↓</a> · <a href="${benchURL}" download="affine.json.gz">Runs and timings ↓</a> · <a href="https://github.com/lemma-farm/paraweb/tree/main/paraweb/gallery/affine">Methods and source ↗</a></p>
    </article>`;
  const el=sel=>root.querySelector(sel);
  const strip=refinements.filter(x=>x.id.startsWith('local.strip43.'));
  const table=strip[0].grids.map(({factor},i)=>{
    const grid=strip.map(x=>x.grids[i]);
    const n=6*factor;
    const a=grid.filter(x=>x.completed===n).length;
    const b=grid.filter(x=>x.projected===n).length;
    const bad=grid.filter(x=>x.projected===n&&x.projectedChord<=0).length;
    return `<tr><th>${i?'h/'+factor:'h'}</th><td>${a} / 24</td><td>${b} / 24</td><td>${bad} / ${b}</td></tr>`;
  }).join('');
  el('#af-refinement').innerHTML=`<h3>Halve the physical time step</h3>
    <p>These 24 nearby strips have small shape and velocity changes. The first two columns count completed runs under the same limit of 50. The last counts local correction runs where straight interpolation between physical frames would collapse a triangle.</p>
    <div class="scroll fine"><table><thead><tr><th>Step</th><th>Newton</th><th>Local area correction</th><th>Cross zero</th></tr></thead><tbody>${table}</tbody></table></div>
    <p>At h, raising the upstream limit to 200 lets all 24 finish. Its deformation gradients then agree with local correction to within 0.0001. The interpolation check shows why completion alone cannot certify the motion.</p>`;
  const data=await fetchJSON(storiesURL);
  let rows,idx,max,timer,pair,step,project,scene,lo,hi;
  const slider=el('input'),play=el('[data-play]');
  function persist() {
    const params=new URLSearchParams({case:'affine',demo:key,law,method,step:step+1,group,filter});
    if(extended) params.set('budget','200');
    history.replaceState(null,'','?'+params);
  }
  function stop() {
    clearInterval(timer);
    timer=null;
    play.textContent='Play';
  }
  function show(next) {
    idx=Math.min(max,Math.max(0,next));
    slider.value=idx;
    el('.transport output').textContent='Update '+idx+' / '+max;
    el('[data-back]').disabled=!idx;
    el('[data-next]').disabled=idx===max;
    if(idx===max) stop();
    for(const [j,screen] of root.querySelectorAll('.screen').entries()) {
      const {path,residuals}=pair[j];
      const i=Math.min(idx,path.length-1);
      screen.querySelector('.mesh').innerHTML=trianglePicture(scene,stories[key][3],path,i,project,
        j?'#00695e':'#1859ae',j?'#bcebe2':'#bfdcfb');
      const area=Math.min(...scene.triangles.map(t=>{
        const [a,b,c,d]=gradient(path[i],scene.rest,t);
        return a*d-b*c;
      }));
      // Each residual was measured before the direction was taken.
      const dots=residuals.map((v,k)=>[14+432*k/Math.max(1,max),7+50*(hi-Math.log10(Math.max(v,1e-16)))/(hi-lo)]);
      const [x,y]=dots[Math.min(i,dots.length-1)]??[14,7];
      screen.querySelector('.af-residual').innerHTML=`<svg viewBox="0 0 460 72" role="img" aria-label="Log residual versus Newton direction">
        <path d="M14 7H446M14 32H446M14 57H446" fill="none" stroke="#d4dee8" stroke-dasharray="3 3"/>
        <polyline stroke="currentColor" fill="none" points="${dots.join(' ')}" stroke-width="2.2"/>
        <circle cx="${x}" cy="${y}" r="4" fill="currentColor"/></svg>`;
      screen.querySelector('output').textContent=`Update ${i} · Min J ${fmt(area)}`;
    }
  }
  function render(selectedStep) {
    stop();
    const entry=data[key][law];
    scene=entry.scene;
    const methods=Object.fromEntries(Object.keys(entry.runs).slice(1).map(m=>[m,labels[m]]));
    if(!Object.hasOwn(methods,method)) method=stories[key][1];
    el('#af-method').innerHTML=options(methods,method);
    el('#af-law').value=law;
    if(!entry.long) extended=false;
    el('#af-budget-label').hidden=!entry.long;
    el('#af-budget').value=extended?'200':'50';
    const baseline=extended?entry.long:entry.runs.newton;
    const end=Math.min(baseline.steps.length,entry.runs[method].steps.length);
    const sizes=baseline.steps.slice(0,end).map(s=>s.iterates.length);
    step=Number.isInteger(selectedStep)&&selectedStep>=0&&selectedStep<end?
      selectedStep:key==='focus'?1:key==='branch'?0:sizes.indexOf(Math.max(...sizes));
    el('#af-step').innerHTML=sizes.map((_,i)=>`<option value="${i}" ${i===step?'selected':''}>${i+1} / ${scene.params.steps}</option>`).join('');
    pair=['newton',method].map(m=>{
      const run=m==='newton'?baseline:entry.runs[m],frame=run.steps[step];
      const path=frame.iterates.map(it=>it.x);
      if(frame.final) path.push(frame.final);
      return {path,residuals:frame.iterates.map(it=>it.residual),html:totals(m,run)};
    });
    const logs=pair.flatMap(p=>p.residuals.map(r=>Math.log10(Math.max(1e-16,r))));
    hi=Math.ceil(Math.max(...logs));
    lo=Math.min(hi-1,Math.floor(Math.min(...logs)));
    project=camera(pair.flatMap(p=>p.path));
    el('.screens').innerHTML=pair.map(p=>p.html).join('');
    const range='Residual scale from 10^'+lo+' to 10^'+hi;
    for(const plot of root.querySelectorAll('.af-residual')) plot.title=range;
    el('.note').textContent=stories[key][4];
    if(law==='matched'&&['release','branch','skip','apex'].includes(key))
      el('.note').textContent='The large effect in this example occurs with corrected squared strain. Switch materials to see how the same initial conditions behave under that law.';
    el('#af-refinement').hidden=key!=='release'||law!=='balanced';
    const current=entry.runs[method];
    if(!current.changed) el('.note').textContent+=' Here the selected limit never activates.';
    const stepText=pair.map(p=>p.residuals.length).join(' vs ');
    el('.movie-info').textContent='Step '+(step+1)+' took '+stepText+' search directions. Dashed outlines mark the start. Curves show the gradient norm before each direction on a shared log scale. Counts above cover the full run, including failed attempts.';
    el('#af-replay').hidden=extended;
    el('#af-replay').href='../'+playgroundVersion+'/'+encodeState(scene,{mode:'replay',step:step+1,iteration:0,trial:0,detail:false});
    slider.max=max=Math.max(...pair.map(p=>p.path.length))-1;
    show(max);
    persist();
  }
  play.onclick=()=>{
    if(timer) return stop();
    if(idx===max) show(0);
    play.textContent='Pause';
    timer=setInterval(()=>show(idx+1),Math.max(95,3600/max));
  };
  slider.oninput=()=>{stop();show(+slider.value);};
  el('[data-back]').onclick=()=>{stop();show(idx-1);};
  el('[data-next]').onclick=()=>{stop();show(idx+1);};
  el('#af-demo').onchange=e=>{
    key=e.target.value;
    method=stories[key][1];
    law=stories[key][2];
    render();
  };
  el('#af-law').onchange=e=>{law=e.target.value;render();};
  el('#af-method').onchange=e=>{method=e.target.value;render(step);};
  el('#af-budget').onchange=e=>{extended=e.target.value==='200';render(step);};
  el('#af-step').onchange=e=>render(+e.target.value);
  const update=()=>{
    group=el('#af-group').value;
    filter=el('#af-filter').value;
    persist();
    if(rows) report(el('.af-report'),rows,group,filter);
  };
  el('#af-group').onchange=el('#af-filter').onchange=update;
  render(+query.get('step')-1);
  rows=await fetchJSON(benchURL);
  update();
}
