import {formulas,products,multiplier} from './charts.js';
import {labels} from './results.js';

// A vertical generator on a triangle with its base fixed. The height is
// the scalar polynomial itself. Plot a log axis to keep deep squeezes visible.
export function compression(host) {
  const methods=['poly2','cube','poly8','s16','t4','t8','s64'];
  host.innerHTML=`
    <h2>How many squarings?</h2>
    <p>Fix the base of a triangle of height 1. Squeeze vertically with E = diag(0, −s). The exponential gives height e<sup>−s</sup>. A quadratic Taylor step shrinks the triangle until s = 1, then starts expanding it. Break the move into smaller pieces to delay that reversal.</p>
    <div class="controls">
      <label>Polynomial<select>${methods.map(k=>`<option value="${k}">${labels[k]}</option>`).join('')}</select></label>
      <label>Compression <output></output><input type="range" min="0" max="10" step=".05" value="4"></label>
    </div>
    <div class="af-curves">
      <div class="af-chart"></div>
      <div><p class="af-formula"></p><div class="af-heights"></div><p class="af-price"></p></div>
    </div>
    <p class="foot">The product count covers evaluation of the matrix polynomial with the recurrence used here. Both three and four pieces take two products after the base polynomial. Sixteen pieces take four. All of these polynomials have the same second derivative at zero, so they give the same initial Newton tangent. The full moves can differ.</p>`;
  const select=host.querySelector('select'),slider=host.querySelector('input');
  const X=x=>50+40*x,Y=y=>119-25*Math.log10(y);
  const number=v=>v<.001?v.toExponential(3):+v.toPrecision(5);
  const draw=()=>{
    const s=+slider.value,m=select.value,[d,n]=formulas[m];
    host.querySelector('output').textContent='s = '+s.toFixed(2);
    const line=(k,color)=>{
      const points=Array.from({length:251},(_,i)=>X(i/25)+','+Y(multiplier(k,-i/25)));
      return `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="2.6"/>
        <circle cx="${X(s)}" cy="${Y(multiplier(k,-s))}" r="5" fill="${color}" stroke="white"/>`;
    };
    host.querySelector('.af-chart').innerHTML=`<svg viewBox="0 0 476 275" role="img" aria-label="Height on a log scale versus compression. Blue is exponential and green is the polynomial.">
      <g font-size="13" fill="#466273"><text x="50" y="13">Relative height · log scale</text>
      ${[-4,-3,-2,-1,0,1,2,3].map(p=>`<path d="M50 ${119-25*p} h400" stroke="${p?'#dce4eb':'#9cb1c0'}"/><text x="44" y="${123-25*p}" text-anchor="end">${10**p<.001?'10⁻⁴':+(10**p).toFixed(3)}</text>`).join('')}
      ${[0,2,4,6,8,10].map(v=>`<text x="${X(v)}" text-anchor="middle" y="249">${v}</text>`).join('')}
      <text x="250" text-anchor="middle" y="270">Compression s</text></g>
      <path d="M${X(s)} 18V232" stroke="#69808d" stroke-dasharray="4 4"/>
      ${line('exp','#1859ae')}${line(m,'#00695e')}</svg>`;
    host.querySelector('.af-formula').innerHTML=n===1?`P<sub>${d}</sub>(−s)`:`P<sub>${d}</sub>(−s / ${n})<sup>${n}</sup>`;
    host.querySelector('.af-heights').innerHTML=`<b>Exponential <span>${number(Math.exp(-s))}</span></b>
      <b>Polynomial <span>${number(multiplier(m,-s))}</span></b>`;
    const cost=products(m);
    host.querySelector('.af-price').textContent=cost+(cost===1?' matrix product':' matrix products')+' per triangle and trial.';
  };
  select.onchange=slider.oninput=draw;
  return method=>{
    const key=method.replace(/-floor$/,'');
    select.value=methods.includes(key)?key:'poly8';
    draw();
  };
}
