import {encodeState} from '../../playground/state.js';
import {playgroundVersion} from '../../playground/release.js';
import {fmt} from '../plot.js';
import {cornerScene} from './scene.js';
import data from './results.json';
import './style.css';

const project=([x,y])=>[160+1200*x,154-1200*y].map(v=>+v.toFixed(3));
function picture(path,step,color) {
  const i=Math.min(step,path.length-1);
  const pts=path.slice(0,i+1).map(project);
  const [x,y]=pts.at(-1), [a,b]=project(path[0]);
  return `<svg role="img" aria-label="Close-up of the moving tip at Newton update ${i}" viewBox="0 0 320 248">
    <path d="M113 248L160 154L207 248" fill="#d9e3ea" stroke="#344f66" stroke-width="2"/>
    <path d="M${a-60} ${b-120}L${a} ${b}l60 -120" fill="none" stroke="#94a7ba" stroke-width="1.8" stroke-dasharray="4 4"/>
    <path d="M${x} ${y}L-440 -1166H760Z" stroke="${color}" stroke-width="2" fill="${color}" fill-opacity=".12"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="#007469" stroke-width="2"/>
    ${pts.map(([u,v])=>`<circle cx="${u}" cy="${v}" r="2.8" fill="#007469"/>`).join('')}
    <circle cx="${x}" cy="${y}" r="6" fill="${color}" stroke="white" stroke-width="2"/>
    <rect x="155" y="149" width="10" height="10" stroke="white" fill="#243e51"/>
  </svg>`;
}

export function mount(root,query) {
  const times=data.filter(r=>r.material==='matched').map(r=>r.h);
  let material=query.get('law')==='balanced'?'balanced':'matched';
  let kick=query.get('mode')==='kick';
  let h=kick || !times.includes(+query.get('h')) ? .1 : +query.get('h');
  root.innerHTML=`
    <a href="./">← All experiments</a>
    <h1>Two tips collide</h1>
    <p>Only the upper tip can move. Its momentum points straight at the fixed tip. Why would it turn?</p>
    <div class="controls">
      <label>Material<select id="law"><option value="matched">Neo-Hookean</option><option value="balanced">Corrected squared strain</option></select></label>
      <label>Compare<select id="compare"><option value="starts">Same objective, different starts</option><option value="kick">Same start, tiny sideways kicks</option></select></label>
      <div class="choose-time"><span>Time step h</span><div>${times.map(t=>`<button data-time="${t}">${t}</button>`).join('')}</div></div>
    </div>
    <p id="setup"></p>
    <div class="contact-runs"></div>
    <div class="transport">
      <button data-play>Play</button><input type="range" min="0" step="1" aria-label="Accepted Newton update">
      <button id="end">Final</button>
    </div>
    <p class="foot">Close-up of the tips. Green dots are accepted Newton updates within one time step. A square marks the fixed tip. The numbers below each view describe the final solve.</p>
    <p id="diagnosis" class="note"></p>
    <h2>Why sideways?</h2>
    <p>Imagine balancing a pencil on its point. Moving straight down closes the gap and meets strong resistance. Moving slightly to either side opens the gap. In perfect alignment the two sideways choices are equally good, so the sideways force is zero. A solver checking forces can stop here.</p>
    <p>Try h = 0.05 and then h = 0.1. A longer step pushes the predicted tip farther into the obstacle and makes a sideways detour comparatively cheap. Each button solves one step, so the end times differ.</p>
    <details><summary>What the curvature test measures</summary>
      <p>Near centered contact the barrier is a decreasing function B of the tip distance d. Its sideways curvature is B′(d)/d, which is negative. The competing terms are inertia and elastic stiffness. The reported numbers are the two eigenvalues of the full incremental Hessian, in the scaling M + h²K plus the contact contribution. Opposite signs indicate a saddle. Two positive signs indicate a local minimum at a stationary point. These checks do not establish global optimality.</p>
      <p>The upper base is fixed at (±0.5, 1.1). Its tip starts at (0, 0.1) with velocity (0, −2) in the centered run. The lower triangle is fixed at (0, 0) and (±0.5, −1). The distance threshold is 0.05 and the playground stiffness setting is 200. No friction, gravity or applied forces. We match rest stiffness with G = 5, ν = 0 for neo-Hookean and μ = 1 for corrected strain.</p>
      <p>For the common objective the left and right starts are (±0.001, 0.05). We change their velocities to preserve the same prediction. For the kick comparison the starts coincide and the velocities differ. Replays use upstream PolyFEM with Armijo search, tolerance 10⁻¹⁰ and a 50-iteration cap. The Hessian check uses centered differences of PolyFEM energies at two spacings. <a href="https://github.com/lemma-farm/paraweb/tree/main/paraweb/gallery/contact">Data and reproduction →</a></p>
    </details>`;
  const $=q=>root.querySelector(q);
  const buttons=root.querySelectorAll('[data-time]');
  const play=$('[data-play]'),range=$('input');
  let timer,draw;
  function pause() { clearInterval(timer);timer=null;play.textContent='Play'; }
  function update() {
    pause();
    $('#law').value=material;
    $('#compare').value=kick?'kick':'starts';
    for (const b of buttons) {
      b.setAttribute('aria-pressed',String(+b.dataset.time===h));
      b.disabled=kick && +b.dataset.time!==.1;
    }
    const row=data.find(r=>r.h===h&&r.material===material);
    const runs=kick?row.kicks:row.starts;
    const saddle=runs[1].curvature[0]<0;
    $('#setup').textContent=kick?
      'Each tip starts at the same point. Add just 0.05% of the downward speed to the left or right. This changes the objective slightly. The kick experiment uses h = 0.1.':
      'All three solves aim at the same point (0, '+fmt(.1-2*h)+'). We adjust the starting position and velocity together to keep the objective identical.';
    const color=material==='matched'?'#1859b4':'#bc451c';
    $('.contact-runs').innerHTML=runs.map((r,j)=>{
      const s=cornerScene(material,h,j-1,kick);
      const url='../'+playgroundVersion+'/'+encodeState(s,{mode:'replay',step:1,iteration:0,trial:0,detail:false});
      const title=kick?['Left kick','Straight','Right kick'][j]:['Left start','Centered','Right start'][j];
      const label=r.curvature ? (r.curvature[0]<0?'Saddle':'Local minimum') : 'Converged';
      return `<div class="contact-run">
        <h3>${title}</h3><div class="drawing"></div>
        <strong class="${label==='Saddle'?'unstable':''}">${label}</strong>
        <small>Update <output></output></small>
        <div>${kick?'Final x &nbsp; '+fmt(r.path.at(-1)[0]):'Objective &nbsp; '+fmt(r.energy)}</div>
        ${kick?'':'<div>Curvatures &nbsp; '+r.curvature.map(fmt).join(', ')+'</div>'}
        <a target="_blank" rel="noopener" href="${url}">Replay ↗</a></div>`;
    }).join('');
    const cards=root.querySelectorAll('.contact-run');
    range.max=Math.max(...runs.map(r=>r.path.length-1));
    draw=k=>{
      range.value=k;
      cards.forEach((card,j)=>{
        const path=runs[j].path;
        card.querySelector('.drawing').innerHTML=picture(path,k,color);
        card.querySelector('output').value=Math.min(k,path.length-1)+' / '+(path.length-1);
      });
    };
    draw(+range.max);
    $('#diagnosis').textContent=kick?
      'The two final tips are '+fmt(runs[2].path.at(-1)[0]-runs[0].path.at(-1)[0])+' apart. The initial gap was 0.1. These runs show sensitivity to the kick and the solver settings.':
      saddle? 'The centered solve stops with residual '+fmt(runs[1].residual)+'. It is stable vertically and unstable sideways. The two side solutions have the same objective to numerical precision, '+fmt(100*(1-runs[0].energy/runs[1].energy))+'% below the center.':
      'All three starts converge to the same point. Both curvatures are positive. A small sideways displacement now costs energy.';
    history.replaceState(null,'','?case=contact&law='+material+'&h='+h+(kick?'&mode=kick':''));
  }
  play.onclick=()=>{
    if(timer) return pause();
    if(range.value===range.max) draw(0);
    play.textContent='Pause';
    timer=setInterval(()=>{draw(+range.value+1);if(range.value===range.max) pause();},210);
  };
  range.oninput=()=>{pause();draw(+range.value);};
  $('#end').onclick=()=>{pause();draw(+range.max);};
  for(const button of buttons) button.onclick=()=>{h=+button.dataset.time;update();};
  $('#law').onchange=e=>{material=e.target.value;update();};
  $('#compare').onchange=e=>{kick=e.target.value==='kick';if(kick)h=.1;update();};
  update();
}
