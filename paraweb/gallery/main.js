import { preview, stopPreview } from './motion.js';
import { shapeNames, showGallery, pairTitle, pairId, observation, rank, pairBrowser } from './browse.js';
import { parse, replay, paired } from './data.js';
import { draw, fmt } from './plot.js';
import { centers } from './neighbors.js';
import { shapes } from './scenes.js';
import refinement from './refinement/results.json';
import families from './families.csv?url';
import transfer from './transfer/results.csv?url';
import survey from './survey.csv?url';
import nearby from './nearby.csv?url';
import strict from './strict.csv?url';
import oblique from './refinement/neighbors.csv?url';

const $ = id => document.getElementById(id);
const article = $('experiment');
const downloads = { families, transfer, survey, nearby, strict, oblique };
const panels = {
  survey:['Mesh survey','768 pairs','M4 5H40V39H4Z M4 5 40 39 M4 39 40 5 M22 5V39'],
  nearby:['Perturbations','Eight centers','M6 36 22 5 38 36Z M2 33 17 7 42 39Z M5 40 26 3 35 33Z'],
  oblique:['Off-axis kicks','Rebound accuracy','M4 35 22 6 40 35Z M22 6 29 28 21 24 M29 28 33 20'],
  focus:['Converging vertices','Shared backtracking','M22 4 4 36H40Z M22 4V20 M4 36 17 26 M40 36 27 26'],
  kick:['Same kick','Rebound depth','M3 36 22 5 41 36Z M22 6V28m-5-5 5 5 5-5'],
  depth:['Same depth','Time resolution','M3 36 22 5 41 36Z M3 36 22 29 41 36 M22 29V15m-4 4 4-4 4 4'],
  window:['At the turn','Local time scale','M3 35 22 25 41 35Z M5 10Q22 38 39 10m-7 1 7-1-1 7'],
  spin:['Compressed spin','Neo-Hookean','M10 28 21 9 32 28Z M4 22A18 18 0 0 0 39 25l-5 4m5-4 1 7'],
  flat:['Soft apex','Squared strain','M3 34 22 7 41 34Z M10 34 22 26 34 34 M22 26V15'],
  radial:['Radial collapse','Unphysical flips','M3 36 22 4 41 36Z M3 13 22 41 41 13Z'],
};
const names = { matched:'Neo-Hookean', axial:'Neo · ν = 0.3', balanced:'Corrected strain' };
const key = m => `<span class="key ${m}">${names[m]}</span>`;
const note = s => `<p class="note">${s}</p>`;
const foot = s => `<p class="foot">${s}</p>`;
const title = (heading, text) => `<div class="top"><h2>${heading}</h2><a href="#downloads">Measurements ↓</a></div><p>${text}</p>`;
const timeGrid = [8,16,32,64,128,256,512,1000];
const introductions = {
  focus:['Aiming for the same point','Give each corner a velocity so its first predicted position is a rotated copy of the triangle, reduced by a factor p. As p shrinks, the rotation becomes almost undetermined.'],
  kick:['An identical kick can hide a very different rebound','Pin the base and kick the apex straight down at speed V. Both materials start with the same vertical frequency ω. Compare the computed minimum height with the exact turn q*.'],
  depth:['How small must the time step be?','Choose a different speed for each material to reach the same exact height q*. A ratio of 1 is exact. Above 1.1 the mesh turns more than 10% too high.'],
  window:['Zoom in on the reversal','Start on the exact inbound orbit at five times the turning height. Simulate eight local time units τ, where τ = 1/√(3W″(q*)). Compare both materials at the same h/τ.'],
  spin:['A soft rotation in one material','Shrink the equilateral triangle to scale q, then give each vertex tangential speed 0.25. Choose h = 1/√(90(1 + ε)). Change q by 1% to check the sensitivity.'],
  flat:['A tiny step from zero speed','Pin the compressed base and release the apex from rest. The two initial curvatures for corrected strain are both ε at the tuned height. The condition number is exactly one, yet the Newton direction grows like 1/ε.'],
  radial:['A half-turn or a saddle?','Shoot the corners of a free equilateral triangle inward. With zero spin, exact dynamics preserve a positive scale. The solver can stop at an unstable positive scale or jump to a half-turn. Both endpoints have positive area.'],
};
const query = new URLSearchParams(location.search);
let panel = Object.hasOwn(panels, query.get('case')) ? query.get('case') : null;
const data={};
let chart, params = Object.fromEntries(query);
function choose(id, label, options, initial, format = String) {
  const value = options.find(x => String(x) === params[id]) ?? initial;
  params[id] = String(value);
  return `<label>${label}<select id="${id}">${options.map(x =>
    `<option value="${x}" ${value===x?'selected':''}>${format(x)}</option>`).join('')}</select></label>`;
}
const matcher = () => choose('model','Match',['matched','axial'],'matched',m=>m==='matched'?'Full tangent':'Axial only · ν = 0.3');
function table(head, rows, links = true) {
  return `<div class="scroll ${links?'':'fine'}"><table><thead><tr>${head.map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(row=>'<tr>'+row.map((v,i)=>`<td ${links && i && i<row.length-1 ? 'data-title="'+head[i]+'"':''}>${v}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
const link = (r, half=false) => `<a href="${replay(r,half)}" target="_blank" rel="noopener">${half?'h/2':'Replay'} ↗</a>`;
const count = n => n.toLocaleString('en-US');
const isTransfer = () => ['focus','spin'].includes(panel);
function controls() {
  let html = isTransfer() ? '' : matcher();
  switch (panel) {
    case 'focus':
      html += choose('division','Steps per 0.1',[1,2,4,8],1);
      html += choose('angle','Predictor twist (rad)',[-.3,-.2,-.1,0,.1,.2,.3],.2,v=>v===0?'0 · no twist':String(v));
      if (+params.division===1) html += choose('aspect','Width factor',[.9,1,1.1],1);
      else params.aspect='1';
      break;
    case 'spin': html += choose('q','Initial scale q',[.495,.5,.505],.5); break;
    case 'kick': html += choose('mu','Strain μ',[1,4,12],1)+choose('n','Time steps',[24,96,384],96);break;
    case 'depth': html += choose('n','Time steps',timeGrid,1000);break;
    case 'window': html += choose('target','Exact turn q*',[.01,.001,.0001],.0001);break;
    case 'flat': html += choose('offset','Extra rest height',[0,.01,.1],0,x=>x*100+'%');break;
    case 'radial': html += choose('spin','Tangential speed',[0,.01,.1,.5],0)+choose('n','Steps to t = 0.2',+params.spin?[1,2,4,8]:[1,2,4,8,16,32,64,128],1);break;
  }
  return '<div class="controls">'+html+'</div>';
}

function explain([a,b]) {
  const ratio = v=>fmt(v)+'×';
  switch(panel) {
    case 'focus':
      if (a.subdivisions>1) return 'Shorter time steps change where the vertices aim. They no longer meet in the first predictor, so the shared rotational cancellation can disappear.';
      if (!a.parameter) return 'All corners aim at one point. The first coarse solve cannot prefer one angle over another. The next predictor can point through the center, allowing an unphysical half-turn.';
      if (!a.angle) return 'No twist means the kick is radial. On an equilateral triangle the weak rotation mode has almost no torque to excite it. Compare with a twist of 0.2 radians.';
      return 'Near the center, a tiny twist chooses the orientation of the whole triangle. The next solve inherits little resistance to rotation, so Newton proposes a huge turn. Set the twist to zero to remove that push.';
    case 'spin':
      return 'Inertia and elastic compression almost cancel in the neo-Hookean rotation mode at scale 0.5. Newton divides by a number close to zero. A 1% change in scale breaks that cancellation.';
    case 'flat':
      if (a.offset) return 'Increasing the height changes the balance between inertia and elasticity. Both directions gain curvature and the tiny Newton fraction seen at zero extra height can disappear.';
      return 'A condition number compares the stiffest and softest directions. At the tuned height both are equally soft, so the ratio is one. Dividing by either tiny curvature gives an enormous first move.';
    case 'radial':
      if (a.spin) return 'The sideways kick supplies angular momentum. A rotation can now be genuine, so a change of sign alone cannot diagnose a bad step.';
      return a.flip || b.flip ? 'The solver checks the endpoints. A triangle can land upside down with positive area even though purely radial motion would have to pass through zero area to get there.' :
        a.saddle || b.saddle ? 'Forces can balance at an unstable orientation. A small rotation lowers the step objective even though Newton sees a tiny residual.' :
          'Radial motion must stay on the original side of the center. Raise the speed or use fewer steps to see when a half-turn becomes tempting to the solver.';
    case 'kick':
      return 'The materials agree on small stretches. Under compression the corrected law pushes back less, so it travels deeper into the stiff region. Its computed minimum height is '+ratio(b.ratio)+' the true value, versus '+ratio(a.ratio)+' for neo-Hookean.';
    case 'depth':
      return 'A deeper turn concentrates the reversal into less time. Even with the exact same target height the models need different kicks and different time steps. The controlling quantity is stiffness at the turn.';
    case 'window':
      return 'Both materials push back sharply at the turn. Scaling time by that local stiffness brings the two rebound errors close together for the full tangent match.';
  }
}
function showMotion(rows,options) {
  const el=$('movie');
  preview(el,rows,{...options,newton:params.view==='newton',onMode(newton){
    if (newton) params.view='newton'; else delete params.view;
    persist();
  }}).catch(e=>{
    el.textContent='Saved frames unavailable. The full replay links below still work.';
    console.error(e);
  });
}

function sweep() {
  const picks = controls();
  const match = isTransfer()?'matched':params.model;
  const [field,xLabel,yLabel,preferred] = {
    focus:['alpha','Predictor scale p','First α after t = 0.1',1e-5],
    spin:['alpha','Perturbation ε','First accepted α',1e-8],
    flat:['firstAlpha','Curvature ε','First accepted α',1e-8],
    radial:['firstC','Inward speed','Signed scale after step 1',10],
    kick:['ratio','Speed V / ω','Minimum height ÷ q*',1.5],
    depth:['ratio','Exact turn q*','Minimum height ÷ q*',.0001],
    window:['ratio','Steps in 8τ','Minimum height ÷ q*',128],
  }[panel];
  const rows = data[isTransfer()?'transfer':'families'].filter(r => {
    if (r.family!==panel) return false;
    switch(panel) {
      case 'focus': return (r.parameter===0 || r.angle===+params.angle) && r.aspect===+params.aspect && r.subdivisions===+params.division;
      case 'spin': return r.q===+params.q;
      case 'flat': return r.offset===+params.offset;
      case 'kick': return r.mu===+params.mu && r.n===+params.n;
      case 'depth': return r.n===+params.n;
      case 'window': return r.x===+params.target;
      case 'radial': return r.n===+params.n && r.spin===+params.spin;
    }
  });
  const series = [match,'balanced'].map(m=>rows.filter(r=>r.material===m));
  const values = series[0].map(r=>r.parameter ?? (panel==='window'?r.n:r.x));
  let index = values.indexOf(+params.x);
  if (index<0) index = values.indexOf(preferred);
  const log = !['radial','window'].includes(panel);
  article.innerHTML = title(...introductions[panel])+picks+
    `<label class="slide sweep-control">${xLabel}<input type="range" min="0" max="${values.length-1}" value="${index}" id="index"><output id="value" for="index"></output></label>
      <div id="movie"></div><p class="insight" id="insight"></p>
      <div class="chart"><div class="chart-head"><strong>${yLabel}${log?' · log scale':''}</strong>
      <span class="legend">${key(match)}${key('balanced')}</span></div>
      <svg class="plot" role="img" aria-label="${yLabel} by ${xLabel}"></svg>
      </div>
      <div id="result" aria-live="polite"></div>`;
  const svg = article.querySelector('.plot');
  const lines = series.map(line=>line.map(r=>r[field]));
  chart = () => draw(svg,values,lines,index,log);
  function select(i) {
    index = i;
    params.x = String(values[index]);
    $('index').value = index;
    $('value').value = fmt(values[index]);
    chart();
    const rows = series.map(line=>line[index]);
    showMotion(rows);
    $('insight').textContent=explain(rows);
    const neighbors=['focus','spin','radial','flat'].includes(panel)
      ? `<div class="related"><a href="?case=nearby&name=${panel}&center=1&metric=alpha&cut=0.0001">Explore perturbations of the reference case →</a></div>` : '';
    $('result').innerHTML = details(rows)+neighbors;
    for (const button of article.querySelectorAll('[data-steps]')) button.onclick = () => {
      params.n = button.dataset.steps;
      render();
    };
    persist();
  }
  svg.onclick = e => { if (e.target.dataset.index != null) select(+e.target.dataset.index); };
  $('index').oninput = e => select(+e.target.value);
  select(index);
}

function radialResult(rows) {
  const [a] = rows;
  if (a.spin) return note('A tangential kick permits physical rotation. A negative signed scale is inconclusive here. Min chord J tests the linear interpolation between physical frames.');
  const result = rows.map(r => {
    let message = 'No flip or rotational saddle detected.';
    if (r.saddle) message = 'Rotational saddle at step '+r.saddle+'. The residual can vanish even though a small rotation lowers the objective.';
    if (r.flip) message = `<b>Unphysical half-turn at step ${r.flip}.</b> Signed scale jumps from ${fmt(r.before)} to ${fmt(r.after)}.`;
    return `<div class="verdict ${r.flip?'flip':r.saddle?'saddle':''}">${key(r.material)}<div>${message}</div></div>`;
  }).join('');
  const grid = [1,2,4,8,16,32,64,128];
  const lines = rows.map(r=>'<div class="grid-row"><span>'+key(r.material)+'</span>'+grid.map(n=>{
    const row = data.families.find(v=>v.family==='radial' && v.x===r.x && v.spin===0 && v.material===r.material && v.n===n);
    const status = row.flip?'flip':row.saddle?'saddle':'clear';
    return `<button data-steps="${n}" class="${status}" aria-pressed="${n===a.n}" aria-label="${n} steps, ${status}">${n}</button>`;
  }).join('')+'</div>');
  return result + note('With no spin, the continuous motion must stay radial. Passing through zero scale costs infinite energy. A half-turn can still give two positive endpoint determinants because J = c².')+
    '<h3>Refine to the same final time</h3>'+lines.join('')+
    foot('Choose a step count. Red marks an unphysical half-turn, amber a rotational saddle without a flip. Gray means neither was detected. It does not certify accuracy. Replay opens the flagged frame when present.');
}

function details(rows) {
  const [a,b] = rows;
  const compare = (headers, cells) => table(['Material',...headers,'Playground'], rows.map(r => [key(r.material),
    ...cells(r).map(fmt), link(r)]));
  const failed = rows.filter(r=>r.stopped || panel==='focus' && r.stepsCompleted<2*r.subdivisions);
  const warning = failed.map(r=>foot(`<b class="warn">${names[r.material]} stopped after ${r.completed??r.stepsCompleted} steps.</b> Only completed steps are measured. A dash means no accepted sample.`)).join('');
  if (panel==='focus') {
    const rotation = rows.map(r => [key(r.material), fmt(r.alpha), fmt(r.startResidual),
      fmt(r.rotation1), fmt(r.rotation2), link(r)]);
    let message = 'The twist picks a direction even when the predicted triangle is tiny. At p = 10⁻⁵ and h = 0.1, all nine positive twist and width combinations needed α ≤ 1/8192 in both laws.';
    if (+params.angle===0) message = 'The velocities are purely radial. At p = 10⁻⁵ on the equilateral triangle, both materials stay within 10⁻⁹ radians of zero at both times. The angular component of the large Newton direction vanishes.';
    if (a.parameter===0) message = 'All twist choices coincide at p = 0. With one step per 0.1 the first objective has no preferred rotation. On the equilateral triangle both first poses are nearly unrotated. The next predictor points through the center, and both solvers take an unphysical half-turn.';
    return table(['Material','First α','Residual','φ at 0.1','φ at 0.2','Playground'],rotation)+warning+
      note(message)+foot('φ is the rotation angle of the deformation relative to rest in radians, from −π to π. The residual and α refer to the first search after t = 0.1. Steps per 0.1 changes h at fixed initial velocity. The rightmost sample aims exactly at the origin.');
  }
  if (panel==='spin') {
    return compare(['First α','Initial residual','Peak iterations','Min α'],r=>[r.alpha,r.startResidual,r.peakUpdates,r.smallestAlpha])+warning+
      note('At q = 0.5 the rotational curvature is proportional to 15ε for neo-Hookean and 9 + 15ε for corrected strain. The tiny fraction is sensitive to both the material and the initial pose.')+
      foot('First α and residual refer to the displayed direction. Min α excludes updates starting at a gradient infinity norm of 10⁻⁶ or less. μ = 1, G = 5, ν = 0.');
  }
  if (panel==='flat') {
    return compare(['First α','Trial count','Updates','Residual'],r=>[r.firstAlpha,r.trials,r.updates,r.residual])+warning+
      note('Even 1% extra height removes the near cancellation. At the tuned height with ε = 10⁻¹⁰ the first direction exhausts the search and the solver switches strategy. A dash marks this fallback.')+
      foot('μ = 0.1, h = 0.2. The apex starts at height ratio q = (μ/12)^(1/4) and the base stretch is √5 q. Set rest height H = h √[3(4 − μ − 2√(12μ) + ε)].');
  }
  if (panel==='radial') {
    return compare(['Scale c','Rotation d','Min chord J','Peak iterations'],r=>[r.firstC,r.firstD,Math.abs(r.chord)<1e-14?0:r.chord,r.peak])+warning+
      radialResult(rows)+
      foot('The first deformation is F = cI + dR₉₀. Min chord J includes all completed physical steps. In radial motion the rotation curvature at a stationary scale c has the sign of c times its predictor.');
  }
  let html = compare(['Speed','Exact q*','Min height','Ratio','Min α'],r=>[r.speed,r.target,r.minJ,r.ratio,r.alpha])+warning;
  if (panel==='kick') return html+note('At equal speed, the corrected material always reaches a deeper exact turn than either neo-Hookean comparison. Even full Newton updates can miss the reversal by orders of magnitude.')+
    foot(`Unit height, ω = √[3(8 + 2μ)], h = ${fmt(a.h)}, end time 3/ω. Heights are relative to the rest height. Min α excludes updates starting at a residual ≤ 10⁻⁶.`);
  if (panel==='window') return html+note(`Here h/τ = ${fmt(8/a.n)}. The physical steps in unit-height coordinates are ${fmt(a.h)} and ${fmt(b.h)}. At equal h/τ the two fully matched rebound errors nearly coincide.`)+
    foot(`To keep h within the editor range the replays scale both length and time by ${a.scale}× and ${b.scale}× respectively. The ratio and velocities are unchanged.`);
  const checks = rows.map(r=>refinement.find(t=>t.target===r.x && t.material===r.material));
  return html + note('For q* ≤ 0.01, both fully matched laws reach 10% height error near h = 0.081τ. This is a local stiffness scale, measured at the turn.')+
    '<h3>Time resolution for 10% accuracy</h3>'+
    table(['Scalar check','Necessary h ≤','Passing h','h/τ','Steps'],checks.map(r=>[key(r.material),fmt(r.bound),fmt(r.h),fmt(r.relativeStep),count(r.pass)]),false)+
    foot('The upper table uses PolyFEM. The lower table extends the same backward Euler equations with a scalar root solve. One fewer step missed the target at each reported crossing. The sample phase can move the crossing.');
}

const metrics = {
  difference: ['Change at h/2', [.1,.25,.5,1], .25, false],
  alpha: ['Min α', [.5,.125,.01,.001,.0001], .125, true],
  peak: ['Peak iterations', [6,8,10,20,30], 10, false],
  minJ: ['Minimum J', [.5,.1,.01,.001], .1, true],
  chord: ['Minimum chord J', [0,.001,.01,.1], .001, true],
};

function compareRows(rows, halves) {
  return table(['Material','Min α','Peak iterations','Min J',...(halves?['Change at h/2']:[]),'Playground'],
    rows.map(r => [key(r.material), ...[r.alpha,r.peak,r.minJ,...(halves?[r.difference]:[])].map(v=>r.stopped?'Stopped':fmt(v)),
      link(r)+(halves?' '+link(r,true):'')]));
}
const nearbyInsight = {
  strip:'The first strip next to the clamp is only 1/8 of the mesh width. A sideways displacement across it creates eight times the displacement gradient of the same displacement across a unit span. At α ≤ 1/8, both laws backtracked in 45 of 48 joint draws at 20%. Every qualifying run proposed an inverted element.',
  square:'The corrected law has a weak barrier against collapse here. At both radii, 47 of 48 joint draws needed α ≤ 1/8 for corrected strain alone. All 94 of those full moves inverted a triangle.',
  free:'Here the problem is excess energy. In the unperturbed example, one neo-Hookean direction would move a vertex about 241 base lengths. Its area stays positive. The 1/1,024 fraction shrinks the vertex move to 0.235.',
  spin:'Changing velocity preserves the initial Hessian. All 96 velocity-only neo-Hookean runs needed α = 2⁻²⁴. Perturbing geometry changes the curvature. None of the 96 joint neo-Hookean runs needed α ≤ 0.0001.',
  focus:'A nearly point-sized prediction leaves the angle weakly constrained. Altering the velocities independently by even a few percent can overwhelm the original predictor scale of 0.00001.',
  force:'The constant load gives the same first prediction as the converging kick from rest. Independent changes in load can separate the predicted corners and restore resistance to rotation.',
  radial:'The center has perfectly radial velocities. Small independent offsets add angular momentum, so a change of orientation can now be genuine. Compare the path between frames and the result at half h.',
  flat:'The unperturbed apex starts with two almost zero curvatures. Moving the vertices spoils the balance between inertia and elasticity. The zero initial velocities stay zero.',
};
function statistics(local) {
  let picks = '', rows, base, subtitle = '';
  if (local) {
    picks = choose('name','Center',Object.keys(centers),'strip',n=>centers[n])+
      choose('radius','Radius',[.1,.2],.2,x=>x*100+'%')+
      choose('mode','Perturb',params.name==='flat'?['joint']:['joint','vectors'],'joint',v=>v==='joint'?'Geometry + vectors':'Vectors only');
    const all = data.nearby.filter(r=>r.name===params.name);
    base = all.filter(r=>!r.radius).reverse();
    rows = all.filter(r=>r.radius===+params.radius && r.mode===params.mode);
    params.model = 'matched';
  } else {
    picks = matcher()+choose('shape','Geometry',['all',...shapes],'all',s=>shapeNames[s]??'All six meshes');
    rows = data.survey.filter(r=>params.shape==='all' || r.shape===params.shape);
  }
  const halves = !local || params.mode==='joint';
  picks += choose('metric','Test',Object.keys(metrics).filter(k=>halves||k!=='difference'),local?'alpha':'difference',k=>metrics[k][0]);
  const [,options,initial,low] = metrics[params.metric];
  picks += choose('cut','Threshold',options,initial,x=>(low?'≤ ':'≥ ')+fmt(x));
  const groups = paired(rows,params.model,params.metric,Number(params.cut),low);
  const completed = groups.flat().length, omitted = rows.filter(r=>r.material==='balanced').length-completed;
  const [both,onlyNeo,onlyB] = groups.map(g=>g.length);
  const group = groups[params.group]?.length && [0,1,2,3].includes(+params.group) ? +params.group : groups.findIndex(g=>g.length);
  params.group = String(group);
  const labels = ['Both','Neo only','Corrected only','Neither'];
  const controls = groups.map((g,i)=>`<button data-group="${i}" aria-pressed="${group===i}" ${g.length?'':'disabled'}>${labels[i]}<b>${g.length}</b></button>`).join('');
  const transfer = (n,total) => total ? n+' of '+total+' ('+Math.round(100*n/total)+'%)' : 'no qualifying cases';
  const outcome = note(`Neo → corrected &nbsp;<b>${transfer(both,both+onlyNeo)}</b>. &nbsp; Corrected → neo &nbsp;<b>${transfer(both,both+onlyB)}</b>.`);
  const details = {
    difference:'Change at h/2 is the largest Frobenius distance between deformation gradients at corresponding physical times, over all elements. It measures time-step sensitivity. It cannot certify which trajectory is right.',
    alpha:'Min α counts accepted fractions on completed steps with starting gradient infinity norm above 10⁻⁶. The value is 1 if none were shortened.',
    peak:'Peak iterations counts the most line-search directions attempted within one completed physical step.',
    minJ:'Minimum J is the smallest area ratio at any completed time step, across all elements.',
    chord:'Minimum chord J also checks the straight segments between successive physical frames. Values near zero can be sensitive to roundoff.',
  };
  if (local) {
    const stopped = rows.filter(r=>r.stopped || r.fineStopped);
    subtitle = foot(`Each velocity and applied load gets an independent uniform disk offset, relative to its magnitude. Zero vectors stay zero. ${halves?'In each triangle we also bound the change of the rest and initial edge maps and the relative change in squared stretch in every direction.':'All positions stay fixed.'} Both models use the same draws.`);
    if (stopped.length) subtitle += foot(`${stopped.length} runs hit the iteration limit across tested resolutions. Of these, ${stopped.filter(r=>r.retryStopped).length} still stopped with tolerance 10⁻⁶ and ${stopped.filter(r=>r.retryHalfStopped).length} stopped after also halving h.`);
  } else {
    subtitle = foot('Each mesh has 128 seeded draws. Half start undeformed. The others have an affine prestrain. Each comparison spans six steps at h and twelve at h/2. Frequencies describe this grid of inputs.');
  }
  const stops = rows.filter(r=>[params.model,'balanced'].includes(r.material) && (r.stopped || r.fineStopped));
  if (stops.length) subtitle += '<details><summary>Inspect incomplete runs ('+stops.length+')</summary>'+
    table(['Scene','Material','Grid','Playground'],stops.map(r=>[
      local?'Strain change '+fmt(r.strain*100)+'%':shapeNames[r.shape]+' · speed '+r.speed, key(r.material),r.stopped?'h':'h/2',link(r,!r.stopped),
    ]),false)+'</details>';
  const selected = rank(groups[group],params.metric);
  const position = Math.max(0,selected.findIndex(([r])=>pairId(r)===params.pair));
  const showCenter = local && params.center==='1';
  const neighbor=selected[position];
  const pair=showCenter ? base : neighbor;
  params.pair=pairId(neighbor[0]);
  const meta = local ? (showCenter?'Unperturbed reference · '+centers[params.name]:
    `Measured geometry change ${fmt(100*pair[0].shape)}% · squared stretch change ${fmt(100*pair[0].strain)}%`) :
    `${shapeNames[pair[0].shape]} · ${pair[0].triangles} element${pair[0].triangles===1?'':'s'} · h = ${pair[0].h} · speed ${pair[0].speed} · μ = ${fmt(pair[1].mu)} · G = ${fmt(pair[0].mu)}`;
  const heading=showCenter ? centers[params.name] : pairTitle(pair);
  const toggle=local ? `<button id="center" aria-pressed="${showCenter}">${showCenter?'View selected neighbor':'View original'}</button>` : '';
  article.innerHTML = (local ?
    title('Does the example survive perturbation?', 'Compare 48 paired neighbors. Vary only the kicks and loads, or change triangle shapes too.') :
    title('Where do the two materials agree?', 'Each pair shares the mesh, initial pose, velocity, pins and time step. Choose a group to inspect its runs.')) +
    `<div class="controls">${picks}</div><div class="counts">${controls}</div>`+outcome+
    `<div id="selected"><div><h3>${heading}</h3><span class="foot">${meta}</span></div>${toggle}</div><div id="movie"></div>`+
    '<p class="insight">'+(local?nearbyInsight[params.name]:observation(pair))+'</p>'+
    '<div id="shelf"></div>'+(local?'<h3>Selected neighbor</h3>':'')+compareRows(neighbor,halves)+
    foot(`${completed} complete pairs · ${omitted} excluded for incomplete solves at a required resolution. ${details[params.metric]}`)+
    (base ? '<h3>Unperturbed center</h3>'+compareRows(base,halves) : '')+subtitle;
  showMotion(pair,{metric:params.metric});
  if (local) $('center').onclick=()=>{
    if (showCenter) delete params.center; else params.center='1';
    render();
  };
  pairBrowser($('shelf'),selected,position,params.metric,id=>{
    delete params.center;
    params.pair=id; render();
    if ($('selected').getBoundingClientRect().top<0) $('selected').scrollIntoView({block:'start'});
  });
  for (const button of article.querySelectorAll('[data-group]')) button.onclick = () => {
    params.group=button.dataset.group; delete params.pair; delete params.center; render();
  };
}

function obliqueStudy() {
  const picks = choose('base','Nominal match',['depth','kick'],'depth',v=>v==='depth'?'Turning height 0.001':'Speed 1.5√30')+
    choose('radius','Radius',[.1,.2],.2,x=>x*100+'%')+
    choose('resolution','Time step',['at1000','at075','at085'],'at1000',v=>({at1000:'Fixed h',at075:'0.075τ',at085:'0.085τ'})[v]);
  const rows = data.oblique.filter(r=>r.r===+params.radius && r.case===params.base);
  const models = ['matched','balanced'];
  const keys = ['at1000','at075','at085'];
  const hits = (material,k) => rows.filter(r=>r.material===material && r[k]>1.1).length;
  const select = choose('draw','Apex kick',rows.filter(r=>r.material==='balanced')
    .sort((a,b)=>a.u-b.u).map(r=>r.i),0,i=>{
      const r=rows.find(v=>v.i===i && v.material==='balanced');
      return (r.u<0?'Left ':'Right ')+fmt(Math.abs(r.u))+' · down '+fmt(-r.v);
    });
  const pair = rows.filter(r=>r.i===+params.draw).reverse();
  const field = params.resolution;
  const overlap = rows.filter(r=>r.material==='matched' && r[field]>1.1 && rows.some(b=>b.i===r.i && b.material==='balanced' && b[field]>1.1)).length;
  article.innerHTML = title('Do off-axis kicks change the answer?', 'Perturb the apex velocity in a uniform disk and vary both the width and height independently. Count first reversals that miss the continuous turning height by more than 10%.')+
    `<div class="controls">${picks}</div>`+
    note(`At the selected h, <b>${overlap} of 64</b> paired draws miss in both models. Neo-Hookean misses ${hits('matched',field)} and corrected strain misses ${hits('balanced',field)}.`)+
    table(['Misses out of 64','Fixed h','0.075τ','0.085τ'],models.map(m=>[key(m),...keys.map(k=>hits(m,k))]),false)+
    foot('Fixed h = 3/(1000√30). The other two grids use the normal curvature of each perturbed orbit at its own first turn. This time scale is known after computing the reference.')+
    `<div class="controls">${select}<span class="foot">Width ${fmt(pair[0].width)} · height ${fmt(pair[0].H)}</span></div>`+
    '<div id="movie"></div><p class="insight">The same speed can send one material much closer to zero height. Matching depth and local time makes the accuracy threshold much more stable under off-axis kicks.</p>'+
    table(['Material','Velocity','True q*','τ','Ratio','Fixed h'],pair.map(r=>[key(r.material),fmt(r.u)+', '+fmt(r.v),fmt(r.q),fmt(r.tau),fmt(r[field]),link(r)]))+
    foot('Ratios use an independent two-coordinate backward Euler solve and a continuous RK4 reference. Replay uses PolyFEM at fixed h for 500 steps. The first two draws in each group were cross-checked against the engine.');
  showMotion(pair,{resolution:params.resolution});
}

function persist() {
  const url = new URL(location.href);
  url.search = new URLSearchParams({ ...params, case:panel });
  history.replaceState(null,'',url);
}
function render() {
  chart = null;
  $('jump').value=panel;
  for (const btn of $('families').children) btn.setAttribute('aria-pressed', btn.dataset.panel === panel);
  if (panel === 'survey' || panel === 'nearby') statistics(panel === 'nearby');
  else if (panel === 'oblique') obliqueStudy();
  else sweep();
  persist();
}

async function start() {
  const view=query.get('case');
  const views={
    potential:['Triangle potential',()=>import('./potential-view.js')],
    contact:['Two tips collide',()=>import('./contact/view.js')],
    planar:['Press and wring in 2D',()=>import('./planar/view.js')],
    affine:['Newton steps in moving triangles',()=>import('./affine/view.js')],
  };
  if (Object.hasOwn(views,view)) {
    const [title,load]=views[view];
    document.title=title+' · ParaWeb';
    if (view==='potential') document.querySelector('.potential-link').setAttribute('aria-current','page');
    document.querySelector('nav a[href="#method"]').hidden=true;
    $('method').hidden=true;
    $(view).hidden=false;
    const {mount}=await load();
    await mount($(view),query);
    return;
  }
  $('home').hidden=!!panel;
  $('detail').hidden=!panel;
  $('families').innerHTML = Object.entries(panels).map(([id,[label,tag,path]]) =>
    `<button data-panel="${id}"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="${path}" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.7"/></svg><span>${label}<small>${tag}</small></span></button>`).join('');
  $('downloads').innerHTML = Object.entries(downloads).map(([name,url]) =>
    `<a href="${url}" download="${name}.csv">${name}.csv ↓</a>`).join('');
  if (!panel) {
    await showGallery($('collection'));
    return;
  }
  async function switchPanel(next) {
    stopPreview();
    if (next!==panel) params={};
    panel=next;
    const name=isTransfer()?'transfer':['nearby','survey','oblique'].includes(panel)?panel:'families';
    $('jump').value=panel;
    if (!data[name]) {
      article.textContent='Loading measurements…';
      chart=null;
      try {
        const res=await fetch(downloads[name]);
        if (!res.ok) throw Error(res.statusText);
        data[name]=parse(await res.text());
      } catch (e) {
        if (panel===next) article.textContent='Cannot load measurements. '+e.message;
        return;
      }
    }
    if (panel!==next) return;
    render();
    if (article.getBoundingClientRect().top<0) $('detail').scrollIntoView({block:'start'});
  }
  $('jump').innerHTML=Object.entries(panels).map(([id,[label]])=>`<option value="${id}">${label}</option>`).join('');
  $('jump').onchange=e=>switchPanel(e.target.value);
  $('families').onclick=e=>{
    const button=e.target.closest('button');
    if (button) switchPanel(button.dataset.panel);
  };
  article.onchange = e=>{
    if (e.target.tagName !== 'SELECT') return;
    const {id,value} = e.target;
    params[id] = value;
    delete params.pair; delete params.group; delete params.center;
    render();
    $(id)?.focus({preventScroll:true});
  };
  window.addEventListener('resize',()=>chart?.());
  await switchPanel(panel);
}
start().catch(e=>{
  const target=document.querySelector('main > section:not([hidden]):not(#method)') ?? (panel ? article : $('collection'));
  target.textContent='Cannot load experiment. '+e.message;
  console.error(e);
});
