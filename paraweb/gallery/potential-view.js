import {encodeState, paramLimits} from '../playground/state.js';
import {playgroundVersion} from '../playground/release.js';
import {potential, levels, contour, H, staticTriangle} from './potential.js';
import {fmt} from './plot.js';
import './potential.css';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const round=v=>+v.toPrecision(10);
const palette=['#007976','#068d9c','#1477bb','#4652b1','#8046a3','#af386c','#c44b29','#c67a12'];
const ink='#102f48';
function color(t) {
  const x=t*(palette.length-1), i=Math.min(Math.floor(x),palette.length-2);
  const channel=(p,k)=>parseInt(p.slice(k,k+2),16);
  return 'rgb('+[1,3,5].map(k=>Math.round(channel(palette[i],k)*(1-x+i)+channel(palette[i+1],k)*(x-i))).join(',')+')';
}

const markup=`
  <div class="potential-heading">
    <div><h1>Triangle potential</h1>
    <p>Clamp the base of an equilateral triangle. Each curve joins positions of the free corner with the same elastic energy.</p></div>
    <a href="./">← All experiments</a>
  </div>
  <div class="potential-grid">
    <div class="map-card">
      <div class="map-tools">
        <label><input id="show-triangle" type="checkbox" checked> Triangle</label>
        <div><button id="zoom-out" aria-label="Zoom out">−</button><output id="zoom"></output><button id="zoom-in" aria-label="Zoom in">+</button><button id="fit">Fit</button></div>
      </div>
      <canvas id="contours" tabindex="0" aria-label="Level curves of total static energy against the free corner coordinates. Use arrow keys to move the corner, plus and minus to zoom, and Home to fit."></canvas>
      <div id="map-scale" aria-label="Contour values in increasing energy order"></div>
      <p class="map-help">Click to place the corner. Drag the background to pan. Scroll or pinch to zoom.</p>
    </div>
    <div class="map-controls">
      <div class="map-title"><h2>Material</h2><button class="text-action" id="reset-material">Reset</button></div>
      <div class="law" aria-label="Elastic energy">
        <button data-law="neo">Neo-Hookean</button>
        <button data-law="balanced">Corrected strain</button>
      </div>
      <div class="material-input">
        <label for="young">Young’s modulus <i>E</i></label>
        <input id="young-value" type="number" step="any" min="0.01" max="100000" aria-label="Exact Young’s modulus">
        <input type="range" id="young" min="-2" max="5" step="0.001">
        <div><span>0.01</span>Log scale<span>100,000</span></div>
      </div>
      <div class="material-input">
        <label for="poisson">Poisson’s ratio <i>ν</i></label>
        <input id="poisson-value" type="number" step="any" min="0" max="0.49" aria-label="Exact Poisson’s ratio">
        <input type="range" id="poisson" min="0" max="0.49" step="0.001">
        <div><span>0</span><span>0.49</span></div>
      </div>
      <p id="law-help"></p>
    </div>
    <div class="probe">
      <div class="map-title"><h2>Free corner</h2><button class="text-action" id="rest">Return to rest</button></div>
      <div class="probe-fields">
        <label>x <input type="number" step="any" id="apex-x" aria-label="Free corner x"></label>
        <label>y <input type="number" step="any" id="apex-y" min="0.000000001" aria-label="Free corner y"></label>
      </div>
      <div class="readouts" aria-live="polite">
        <div>Total energy U<output id="energy"></output></div><div>Area ratio J<output id="area"></output></div>
      </div>
      <a class="open-static" target="_blank" rel="noopener" id="static-link">Open in playground ↗</a>
    </div>
  </div>
  <details class="map-math">
    <summary>How the potential and the levels are computed</summary>
    <p>The rest triangle has side length 1, height H = √3/2 and area A = H/2. Its fixed base runs from (−½, 0) to (½, 0). For the free corner (x, y), write s = x/H and q = y/H. Then F = [[1, s], [0, q]] and J = q. The potential is U = A W, with no external loads or inertia. Collapse at y = 0 costs infinite energy.</p>
    <p>For L = (s² + q² − 1)/2 − log q, the neo-Hookean density is μL + λ(log q)²/2. Corrected squared strain uses 2s² + (s² + q² − 1)² + μL. The playground converts the controls to μ = E/[2(1 + ν)] and λ = 2μν/(1 − 2ν). Only neo-Hookean uses λ.</p>
    <p>The map samples the visible region and converts changes in energy to distances across the curves using the local gradient. Levels are chosen at roughly equal screen distances. Spacing varies along each curve. Zooming recomputes the levels and color key. Colors run from low to high within the current view.</p>
  </details>`;

export function mount(root,query) {
  root.innerHTML=markup;
  const $=id=>root.querySelector('#'+id);
  const canvas=$('contours'), ctx=canvas.getContext('2d');
  const number=(key,initial,lo,hi)=>{
    const value=query.get(key);
    return value && Number.isFinite(+value) ? clamp(+value,lo,hi) : initial;
  };
  const state={
    law:query.get('law')==='balanced'?'balanced':'neo',
    young:number('E',90,...paramLimits.young), poisson:number('nu',.3,...paramLimits.poisson),
    x:number('x',0,-100,100), y:number('y',H,1e-9,100),
  };
  const camera={x:number('cx',0,-100,100),y:number('cy',.78,0,100),zoom:number('zoom',1,.2,10000)};
  const triangle=$('show-triangle');
  triangle.checked=query.get('mesh')!=='0';
  let field, box, width, height, dpr, frame, addressTimer, dirty=true;
  const layer=document.createElement('canvas'), bg=layer.getContext('2d');
  const px=x=>box.x0+(x-box.left)*box.scale, py=y=>box.y0+(box.top-y)*box.scale;
  const world=(x,y)=>[box.left+(x-box.x0)/box.scale,box.top-(y-box.y0)/box.scale];
  const size=()=>Math.min((width-54)/1.92,(height-44)/1.86)*camera.zoom;

  function redraw(recompute=true) {
    dirty ||= recompute;
    if (!frame) frame=requestAnimationFrame(draw);
    clearTimeout(addressTimer);
    addressTimer=setTimeout(save,180);
  }

  function save() {
    const params=new URLSearchParams({case:'potential',law:state.law,E:state.young,nu:state.poisson});
    if (state.x!==0) params.set('x',round(state.x));
    if (state.y!==H) params.set('y',round(state.y));
    if (!triangle.checked) params.set('mesh','0');
    if (camera.zoom!==1 || camera.x!==0 || camera.y!==.78) {
      params.set('cx',round(camera.x));
      params.set('cy',round(camera.y));
      params.set('zoom',round(camera.zoom));
    }
    history.replaceState(null,'','?'+params);
  }
  function draw() {
    frame=0;
    width=canvas.clientWidth; height=canvas.clientHeight;
    if (width<100 || height<100) return;
    dpr=Math.min(devicePixelRatio,3);
    const scale=size(), w=width-59, h=height-44;
    box={x0:45,y0:12,w,h,scale,left:camera.x-w/(2*scale),right:camera.x+w/(2*scale),
      top:camera.y+h/(2*scale),bottom:camera.y-h/(2*scale)};
    if (dirty) {
      dirty=false;
      for(const c of [canvas,layer]) {
        c.width=width*dpr; c.height=height*dpr;
        c.getContext('2d').scale(dpr,dpr);
      }
      paintContours();
      $('zoom').value=+camera.zoom.toPrecision(3)+'×';
      $('zoom-out').disabled=camera.zoom<=.2;
      $('zoom-in').disabled=camera.zoom>=10000;
    }
    ctx.drawImage(layer,0,0,width,height);
    ctx.save();clipPlot(ctx);
    const X=px(state.x), Y=py(state.y);
    if (triangle.checked) {
      const l=px(-.5),r=px(.5),b=py(0);
      if (state.x!==0 || state.y!==H) {
        ctx.setLineDash([5,4]);
        stroke(ctx,[[l,b],[px(0),py(H)],[r,b]],'#344b67a0',1.4);
        ctx.setLineDash([]);
        dot(ctx,px(0),py(H),4,'white',ink);
      }
      const sides=[[l,b],[X,Y],[r,b],[l,b]];
      stroke(ctx,sides,'#ffffffea',5);
      stroke(ctx,sides,ink,2.1);
      for(const x of [l,r]) {
        ctx.fillStyle=ink; ctx.fillRect(x-5,b-5,10,10);
        ctx.strokeStyle='white';ctx.lineWidth=2;ctx.strokeRect(x-6,b-6,12,12);
      }
    }
    dot(ctx,X,Y,7,ink,'white');
    dot(ctx,X,Y,2,'white',ink);
    ctx.restore();
    for(const k of ['x','y']) {
      const input=$('apex-'+k);
      if (document.activeElement!==input) input.value=round(state[k]);
    }
    const energy=field.energy(state.x,state.y);
    $('energy').value=fmt(energy);
    $('energy').title=String(energy);
    $('area').value=fmt(state.y/H);
    $('static-link').href='../'+playgroundVersion+'/'+encodeState(staticTriangle(state),
      {mode:'initial',step:0,iteration:0,trial:0,detail:false});
  }
  function stroke(c,points,color,width) {
    c.strokeStyle=color; c.lineWidth=width; c.lineJoin='round';
    c.beginPath();
    for(const [x,y] of points) c.lineTo(x,y);
    c.stroke();
  }
  function dot(c,x,y,r,fill,border) {
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle=fill;c.fill();
    c.strokeStyle=border;c.lineWidth=2;c.stroke();
  }
  function clipPlot(c) {
    c.beginPath();c.rect(box.x0,box.y0,box.w,box.h);c.clip();
  }
  function paintContours() {
    const {x0,y0,w,h,top,bottom,left,right,scale}=box;
    const stop=y0+h;
    bg.fillStyle='#fff'; bg.fillRect(0,0,width,height);
    bg.save(); clipPlot(bg);
    bg.fillStyle='#f7fafb'; bg.fillRect(x0,y0,w,h);
    if(bottom<0) {
      bg.fillStyle='#ebeff4';bg.fillRect(x0,py(0),w,h);
      bg.save();bg.beginPath();bg.rect(x0,py(0),w,h);bg.clip();
      for(let x=x0;x<x0+w+h;x+=9) stroke(bg,[[x,py(0)],[x-h,py(0)+h]],'#d9e1e9',1);
      bg.restore();
    }
    const ticks=(a,b,gap,draw)=>{
      const step=gap/scale, base=10**Math.floor(Math.log10(step));
      const d=base*[1,2,2.5,5,10].find(v=>v*base>=step);
      for(let i=Math.ceil(a/d);i*d<=b;i++) draw(i*d,String(round(i*d)));
    };
    bg.restore();
    bg.fillStyle='#506880'; bg.font='12px system-ui'; bg.textAlign='center';
    const endY=Math.min(py(0),stop);
    ticks(left,right,scale>1e5?84:58,(v,label)=>{
      const x=px(v);
      stroke(bg,[[x,y0],[x,stop]],v?'#e4e9ef':'#b9c9d6',1);
      if(x<width-24) bg.fillText(label,x,stop+18);
    });
    bg.textAlign='right';
    ticks(Math.max(bottom,0),top,45,(v,label)=>{
      const y=py(v);
      stroke(bg,[[x0,y],[x0+w,y]],v?'#e4e9ef':'#91a7bb',1);
      if(y>25) bg.fillText(label,x0-6,y+4,38);
    });
    bg.font='italic 600 14px system-ui';
    bg.fillText('x',width-5,stop+19);bg.fillText('y',x0-6,16);
    bg.save();clipPlot(bg);
    const values=levels(field,box,width<500?17:22);
    const picked=new Set(Array.from({length:width<500?3:5},(_,i)=>
      Math.round(i*(values.length-1)/(width<500?2:4))));
    const key=[],labels=[];
    // Zooming away from the minimum can leave all five labels equal at
    // ordinary precision. Resolve the differences in the current view.
    const chosen=[...picked].map(i=>values[i]);
    let format=fmt;
    for(let n=5;n<=12 && new Set(chosen.map(format)).size<chosen.length;n++) {
      format=v=>String(+v.toPrecision(n));
    }
    for(const [i,u] of values.entries()) {
      const col=color(i/Math.max(1,values.length-1));
      const points=contour(field,u,box);
      const major=picked.has(i);
      if (major) key.push(`<span><b style="background:${col}"></b>${format(u)}</span>`);
      let best,score=Infinity;
      for(const sign of [-1,1]) {
        const path=points.map(([x,y])=>[px(sign*x),py(y)]);
        stroke(bg,path,col,major?2.25:1.55);
        if (!major || width<480) continue;
        for(const [x,y] of path) {
          if (x<x0+39 || x>width-50 || y<y0+15 || y>endY-17) continue;
          if (labels.some(p=>Math.abs(p.x-x)<74 && Math.abs(p.y-y)<28)) continue;
          if (Math.hypot(x-px(0),y-py(H))<45) continue;
          const d=Math.hypot(x-x0-w*.76,y-y0-h*.31);
          if (d<score) {score=d;best={x,y,col,u};}
        }
      }
      if(best) labels.push(best);
    }
    bg.textAlign='center';bg.font='600 12px system-ui';
    for (const {x,y,col,u} of labels) {
      const value=format(u);
      bg.lineWidth=5;bg.strokeStyle='#f7fafb';bg.strokeText(value,x,y+4);
      bg.fillStyle=col;bg.fillText(value,x,y+4);
    }
    bg.restore();
    $('map-scale').innerHTML='<strong>U</strong>'+key.join('');
  }

  function material() {
    field=potential(state);
    for(const k of ['young','poisson']) {
      const input=$(k+'-value');
      if(document.activeElement!==input) input.value=state[k];
      $(k).value=k==='young'?Math.log10(state[k]):state[k];
      $(k).setAttribute('aria-valuetext',state[k]);
    }
    for (const b of root.querySelectorAll('[data-law]')) b.setAttribute('aria-pressed',String(b.dataset.law===state.law));
    $('law-help').textContent=state.law==='neo'
      ? 'E scales the energy labels. Increase ν toward 0.5 to see how strongly the triangle resists a change in area.'
      : 'Corrected squared strain uses only μ = E / [2(1 + ν)] = '+fmt(field.mu)+'. The trace term cancels the log stress at rest.';
    redraw();
  }
  for(const k of ['young','poisson']) {
    $(k).oninput=e=>{
      const v=e.target.valueAsNumber;
      state[k]=k==='young' ? +Math.pow(10,v).toPrecision(4) : v;
      material();
    };
    $(k+'-value').onchange=e=>{
      const v=e.target.valueAsNumber;
      if (Number.isFinite(v)) state[k]=clamp(v,...paramLimits[k]);
      e.target.value=state[k]; material();
    };
  }
  for (const b of root.querySelectorAll('[data-law]')) b.onclick=()=>{state.law=b.dataset.law;material();};
  $('reset-material').onclick=()=>{state.young=90;state.poisson=.3;material();};
  triangle.onchange=()=>redraw(false);
  function place(x,y) {
    state.x=clamp(x,-100,100); state.y=clamp(y,1e-9,100);
    redraw(false);
  }
  for(const k of ['x','y']) $('apex-'+k).onchange=e=>{
    const v=e.target.valueAsNumber;
    if (Number.isFinite(v)) place(k==='x'?v:state.x,k==='y'?v:state.y);
    e.target.value=round(state[k]);
  };
  $('rest').onclick=()=>{place(0,H);fit();};
  function fit() {
    Object.assign(camera,{x:0,y:.78,zoom:1});
    redraw();
  }
  function navigate(x,y,zoom,dx=0,dy=0) {
    const old=size();
    camera.zoom=clamp(zoom,.2,10000);
    const scale=size(), factor=1/old-1/scale;
    camera.x=clamp(camera.x+(x-box.x0-box.w/2)*factor-dx/scale,-100,100);
    camera.y=clamp(camera.y-(y-box.y0-box.h/2)*factor+dy/scale,0,100);
    redraw();
  }
  function zoomBy(factor) {
    const anchorX=px(state.x), anchorY=py(state.y);
    const visible=anchorX>box.x0 && anchorX<box.x0+box.w && anchorY>box.y0 && anchorY<box.y0+box.h;
    navigate(visible?anchorX:box.x0+box.w/2,visible?anchorY:box.y0+box.h/2,camera.zoom*factor);
  }
  $('zoom-in').onclick=()=>zoomBy(2);
  $('zoom-out').onclick=()=>zoomBy(.5);
  $('fit').onclick=fit;
  const position=e=>{
    const b=canvas.getBoundingClientRect();
    return [e.clientX-b.left,e.clientY-b.top];
  };
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1);
    navigate(...position(e),camera.zoom*Math.exp(clamp(-dy*.002,-.7,.7)));
  },{passive:false});
  canvas.onkeydown=e=>{
    const step=(e.shiftKey?10:1)/box.scale;
    switch(e.key) {
      case 'ArrowLeft':place(state.x-step,state.y);break;
      case 'ArrowRight':place(state.x+step,state.y);break;
      case 'ArrowUp':place(state.x,state.y+step);break;
      case 'ArrowDown':place(state.x,state.y-step);break;
      case '+':case '=':zoomBy(2);break;
      case '-':zoomBy(.5);break;
      case 'Home':fit();break;
      default:return;
    }
    e.preventDefault();
  };
  const pointers=new Map();
  let action,start;
  function pinch() {
    const [[x,y],[a,b]]=[...pointers.values()];
    return [(x+a)/2,(y+b)/2,Math.max(1,Math.hypot(x-a,y-b))];
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0 || pointers.size>=2) return;
    canvas.setPointerCapture(e.pointerId);
    start=position(e);
    pointers.set(e.pointerId,start);
    action=pointers.size===2?'pinch':Math.hypot(start[0]-px(state.x),start[1]-py(state.y))<16?'place':'tap';
  };
  canvas.onpointermove=e=>{
    const [x,y]=position(e);
    if (!pointers.has(e.pointerId)) {
      if(!pointers.size) canvas.style.cursor=Math.hypot(x-px(state.x),y-py(state.y))<16?'grab':'crosshair';
      return;
    }
    const [a,b]=pointers.get(e.pointerId);
    const old=pointers.size===2 && pinch();
    pointers.set(e.pointerId,[x,y]);
    if (old) {
      const [u,v,d]=pinch();
      navigate(old[0],old[1],camera.zoom*d/old[2],u-old[0],v-old[1]);
      return;
    }
    if(action==='tap' && Math.hypot(x-start[0],y-start[1])>4) action='pan';
    if(action==='place') place(...world(x,y));
    if(action==='pan') navigate(a,b,camera.zoom,x-a,y-b);
    canvas.style.cursor='grabbing';
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!pointers.delete(e.pointerId)) return;
    if (e.type==='pointerup' && action==='tap') {
      const [x,y]=world(...position(e));
      if (y>0) place(x,y);
    }
    action='pan'; canvas.style.cursor='crosshair';
  };
  new ResizeObserver(()=>redraw()).observe(canvas);
  material();
}
