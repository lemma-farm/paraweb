import { archive, clip, thumbnail } from './motion.js';
import { traceKey } from './archive.js';
import { fmt } from './plot.js';
import { stories, storyURL } from './stories.js';

export const shapeNames = {tip:'Pinned base', hinge:'Single hinge', free:'Free triangle', square:'Split square', fan:'Four-way fan', strip:'Clamped strip'};

export async function showGallery(target) {
  const covers=await archive('covers');
  const tags=['All',...new Set(stories.map(s=>s.tag))];
  target.innerHTML=`<div class="filter-row">${tags.map(tag=>`<button data-tag="${tag}" aria-pressed="${tag==='All'}">${tag}</button>`).join('')}
    <a href="?case=survey">Browse 768 mesh pairs →</a></div>
    <div class="cards">${stories.map((s,i)=>`<a class="story" href="${storyURL(s)}" data-kind="${s.tag}">
      <div class="illustration"></div>
      <div class="story-body"><div class="eyebrow">${s.tag} <span>↗</span></div>
      <h2>${s.title}</h2><p>${s.finding}</p><strong>${s.fact}</strong></div></a>`).join('')}</div>`;
  target.querySelectorAll('.illustration').forEach((el,i)=>{
    const clips=covers[i].map(([row,record])=>clip(row,record));
    thumbnail(el,clips);
  });
  const buttons=target.querySelectorAll('[data-tag]');
  const cards=target.querySelectorAll('[data-kind]');
  for(const button of buttons) button.onclick=()=>{
    for(const b of buttons) b.setAttribute('aria-pressed',String(b===button));
    for(const c of cards) c.hidden=button.dataset.tag!=='All' && c.dataset.kind!==button.dataset.tag;
  };
}

export const pairId = r=>r.name ? String(r.i) : r.shape+'-'+r.i;

function trait([a,b]) {
  const event = Math.min(a.minJ,b.minJ);
  if (Math.min(a.chord,b.chord)<-1e-6) return 'Crosses zero between frames';
  if (event < .01) return 'Nearly flat';
  if (Math.min(a.alpha,b.alpha)<=1/32) return 'Heavy backtracking';
  if (Math.max(a.peak,b.peak)>=10) return 'Long Newton solve';
  if (Math.max(a.difference,b.difference)>1) return 'Strong time-step sensitivity';
  if (event < .25) return 'Deep compression';
  if (a.alpha===1 && b.alpha===1) return 'Full Newton moves';
  return 'Partial Newton moves';
}
export function rank(pairs,metric) {
  const low=['alpha','minJ','chord'].includes(metric);
  const score=pair=> (low ? Math.min : Math.max)(...pair.map(r=>r[metric]));
  return pairs.sort((a,b)=>(low?1:-1)*(score(a)-score(b)));
}

export function pairTitle(pair) {
  const [a] = pair;
  const story=stories.find(s=>s.pair===pairId(a));
  if (story) return story.title;
  return (a.name?'':shapeNames[a.shape]+' · ')+trait(pair);
}
export function observation(pair) {
  const [a,b]=pair;
  const story=stories.find(s=>s.pair===pairId(a));
  const why={
    'fan-60':'The center approaches the pinned edge first. By step 3 all four wedges have less than 0.4% of their rest area left. Both laws resist vanishing area through −log J, but its coefficient here is 0.01 for corrected strain and 4.01 for matched neo-Hookean. Switch to step 2 and select Newton to see the full move point through an edge.',
    'square-17':'The base stays fixed while the top shears across the diagonal. At step 2 the corrected law’s full Newton move would turn the second triangle inside out. Its −log J coefficient is only 0.01. The matched neo-Hookean coefficient is 4.01. Try the folding square under Perturbations.',
    'hinge-42':'A single pin leaves the triangle free to swing. At step 2 the corrected law is already close to collapse. Newton proposes an inverted endpoint and halves seven times. Even two accepted physical poses can have a straight path between them that crosses zero area.',
    'free-15':'At the second update the neo-Hookean direction is almost a rotation. Its curvature is just 0.027% of the curvature for translation. Newton proposes moving one corner 241 base lengths. The area stays positive but the energy soars. Ten halvings bring the move down to 0.235. For corrected strain the corresponding curvature is 29%.',
    'free-94':'At speed 8 and h = 0.2 a corner can travel 1.6 base lengths in a single prediction. Full Newton steps solve each discrete equation, yet implicit Euler changes the amount of damping and turning as h changes. Toggle Half h to compare at the same time.',
  };
  if (story && a.material==='matched') return why[story.pair] ?? story.finding;
  const r = a.minJ<b.minJ?a:b;
  const label = v=>v===a?'Neo-Hookean':'Corrected strain';
  if (Math.min(a.chord,b.chord)<-1e-6)
    return label(a.chord<b.chord?a:b)+' crosses zero area along a straight segment between positive-area frames. Check whether a finer grid still skips that much motion.';
  if(r.minJ<.1) return label(r)+' squeezes a triangle down to '+fmt(r.minJ*100)+'% of its rest area. Near zero, a small change in height makes a large change in the restoring force.';
  const short=a.alpha<b.alpha?a:b;
  if(short.alpha<=.125) return label(short)+' accepted only '+fmt(short.alpha*100)+'% of a proposed Newton move. Switch to Newton to see the accepted updates. A short fraction can still move a vertex a long way.';
  if (a.difference>.25 || b.difference>.25)
    return 'Halving the time step changes the deformation substantially. Implicit Euler can damp and redirect motion even when every individual solve converges.';
  return 'Check the dashed starting pose against the saved solution. The two laws agree on stiffness at rest in the full match, but can pull the same shape in different directions after a large strain.';
}

const order={difference:'Largest change at h/2 first',alpha:'Smallest Newton fraction first',minJ:'Smallest relative area first',peak:'Most iterations first',chord:'Smallest area between frames first'};
export async function pairBrowser(el,pairs,index,metric,onChoose) {
  const local=!!pairs[0][0].name;
  const records=await archive(local?'nearby':'survey');
  if(!el.isConnected) return;
  const perPage=4;
  function show(page) {
    const start=page*perPage;
    const batch=pairs.slice(start,start+perPage);
    el.innerHTML=`<div class="shelf-head">
      <b>${order[metric]}</b>
      <button data-prev ${page?'':'disabled'} aria-label="Previous examples">‹</button>
      <span>${start+1}–${start+batch.length} of ${pairs.length}</span>
      <button data-next ${start+perPage>=pairs.length?'disabled':''} aria-label="More examples">›</button></div>
      <div class="shelf">${batch.map((pair,j)=>{
        const [a,b]=pair;
        return `<button data-pick="${j}" aria-pressed="${index===start+j}">
          <span class="illustration"></span>
          <strong>${pairTitle(pair)}</strong>
          <span class="numbers"><span class="matched">${fmt(a[metric])}</span> / <span class="balanced">${fmt(b[metric])}</span></span>
          <small>${local?'Shape '+fmt(100*a.shape)+'% · strain '+fmt(100*a.strain)+'%':'Speed '+a.speed+' · h '+a.h}</small>
        </button>`;
      }).join('')}</div>`;
    el.querySelectorAll('[data-pick]').forEach((button,j)=>{
      const clips=batch[j].map(r=>clip(r,records[traceKey(r)]));
      thumbnail(button.querySelector('.illustration'),clips);
      button.onclick=()=>onChoose(pairId(batch[j][0]));
    });
    el.querySelector('[data-prev]').onclick=()=>show(page-1);
    el.querySelector('[data-next]').onclick=()=>show(page+1);
  }
  show(Math.floor(index/perPage));
}
