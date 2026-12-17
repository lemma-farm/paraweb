(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function n(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(r){if(r.ep)return;r.ep=!0;const a=n(r);fetch(r.href,a)}})();const Re=448,qe=Re*4096,Pt=6,Kt=Math.log1p(Re);function Zt([e,t],n,i,r,a){function o(l,s,p){return s===0?1/0:((s>0?p-Pt:Pt)-l)/s}return Math.max(0,Math.min(o(e,n,r),o(t,i,a)))}function In(e,t,n,i,r){const a=Math.hypot(...t);if(!a)return e;const o=t[0]/a,l=-t[1]/a,p=Math.log1p(Math.min(Re,a/n))/Kt*Zt(e,o,l,i,r);return[e[0]+o*p,e[1]+l*p]}function On(e,t,n,i,r){const a=t[0]-e[0],o=t[1]-e[1],l=Math.hypot(a,o);if(!l)return[0,0];const s=a/l,p=o/l,d=Zt(e,s,p,i,r);if(!d)return[0,0];const v=Math.min(1,l/d),y=(v===1?Re:Math.expm1(v*Kt))*n;return[s*y,-p*y]}const Cn="http://www.w3.org/2000/svg";function Q(e,t,n,i){const r=document.createElementNS(Cn,t);for(const[a,o]of Object.entries(n))r.setAttribute(a,o);return i!==void 0&&(r.textContent=i),e.append(r),r}function dt(e){return Number(e.toPrecision(3)).toString()}function Rn(e,t,n,i,r,a=()=>!0){if(e.replaceChildren(),e.hidden=!t?.trials.length,e.hidden)return;const o=document.createElement("figure"),l=document.createElement("figcaption");l.textContent="Incremental potential along the Newton direction",o.append(l),e.append(o);const s=Math.min(640,Math.max(300,o.clientWidth||640)),p=Q(o,"svg",{viewBox:`0 0 ${s} 148`,role:"group","aria-label":"Change in energy at each tested step length. Select a point to inspect the trial."}),d=t.trials,v=d.map(E=>Number.isFinite(E.energy)?E.energy-t.energy:null),y=v.filter(E=>E!==null),g=t.slope*r,w=Math.min(0,g,...y),N=Math.max(0,...y),x=E=>84+(s-110)*E,H=E=>N===w?80:108-55*(E-w)/(N-w);Q(p,"text",{x:4,y:40},"Δ energy"),Q(p,"line",{x1:x(0),y1:H(0),x2:x(1),y2:H(0),class:"axis"}),Q(p,"line",{x1:x(0),y1:H(0),x2:x(1),y2:H(g),class:"armijo-line"}),Q(p,"text",{x:x(1),y:40,"text-anchor":"end"},"Dashed line · Armijo threshold");for(const E of new Set([w,N]))Q(p,"text",{x:76,y:H(E)+3,"text-anchor":"end"},dt(E));v.includes(null)&&(Q(p,"text",{x:76,y:20,"text-anchor":"end"},"No energy"),Q(p,"line",{x1:x(0),y1:16,x2:x(1),y2:16,class:"blocked-line"})),Q(p,"line",{x1:x(0),y1:119,x2:x(1),y2:119,class:"axis"});for(const E of[0,.25,.5,.75,1])Q(p,"text",{x:x(E),y:133,"text-anchor":"middle"},String(E));Q(p,"text",{x:x(.5),y:146,"text-anchor":"middle"},"Step length α"),Q(p,"circle",{cx:x(0),cy:H(0),r:3,class:"start"}),d.forEach((E,O)=>{const R=v[O],L=E.accepted?"Accepted":"Rejected",u=`Trial ${O+1} · α ${dt(E.alpha)} · ${L} · ${E.reason}`+(R===null?"":` · Δ energy ${dt(R)}`),h=Q(p,"g",{transform:`translate(${x(E.alpha)}, ${R===null?16:H(R)})`,class:"trial-point",role:"button",tabindex:a(O)?0:-1,"aria-label":u,"aria-disabled":!a(O),"aria-pressed":O===n});Q(h,"title",{},u),Q(h,"circle",{r:10,fill:"transparent"}),O===n&&Q(h,"circle",{r:8,class:"selected-ring"}),E.accepted?Q(h,"circle",{r:4,class:"accepted-point"}):Q(h,"path",{d:"M -4 -4 L 4 4 M -4 4 L 4 -4",class:"rejected-point"}),a(O)&&(h.addEventListener("click",()=>i(O)),h.addEventListener("keydown",m=>{(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),i(O),e.querySelectorAll(".trial-point")[O]?.focus())}))})}function vt(e,t){return e.start.map((n,i)=>n.map((r,a)=>r+t*e.direction[i][a]))}function Qt(e,t){const n=e.iterations[t];if(n)return n.start;const i=e.iterations.at(-1);if(!i||e.converged)return e.positions;const r=i.trials.find(a=>a.accepted);return r?vt(i,r.alpha):i.start}function Pn(e,t,n){return[t,n+Number(e.iterations[n].trials.some(i=>i.accepted))]}function Fn(e,t,n,i,r,a){const o=[];let l=0;for(let s=t;s<=n;s++){const p=e.iterations[s],d=p.trials.find(N=>N.accepted),v=d?Qt(e,s+1):p.start,y=[];let g=d?.alpha??0;for(const[N,x]of p.trials.entries())i&&(!r||l>=r[0]&&l<=r[1])&&(y.push({points:vt(p,x.alpha),accepted:x.accepted,selected:a?.[0]===s&&a[1]===N}),g=Math.max(g,x.alpha)),l++;const w=g>(d?.alpha??0)?vt(p,g):null;o.push({start:p.start,end:v,extension:w,marks:y})}return o}const en=e=>Number(e.toPrecision(3)).toString(),et=(e,t,n)=>Math.min(n,Math.max(t,e));function ie(e,t,n={},i){const r=document.createElementNS("http://www.w3.org/2000/svg",t);for(const[a,o]of Object.entries(n))r.setAttribute(a,o);return i!==void 0&&(r.textContent=i),e.append(r),r}function Ln(e){e.classList.add("convergence"),e.innerHTML=`
    <h3>Newton convergence</h3>
    <div class="cv-controls range-control">
      <div class="cv-range-label"><span>Line-search trial range</span><output class="cv-values"></output></div>
      <div class="cv-slider">
        <div class="cv-track"><div></div></div>
        <input class="cv-start" type="range" min="0" step="1" aria-label="First trial in range">
        <input class="cv-end" type="range" min="0" step="1" aria-label="Last trial in range">
      </div>
    </div>
    <div class="cv-charts"></div>
    <div class="cv-key"><span class="cv-accepted">● Accepted</span><span class="cv-rejected">× Rejected</span><span>○ Newton iterate</span><span>◇ Step result</span></div>
    <p class="cv-note"></p>`}function tn(e,t,n,i,r,a="Trial"){const[o,l]=e.querySelectorAll('input[type="range"]'),s=e.querySelector(".cv-slider");for(const[v,y]of[[o,t],[l,n]])v.max=i,v.value=y,v.disabled=i===0,v.setAttribute("aria-valuetext",`${a} ${y+1} of ${i+1}`);e.querySelector(".cv-values").textContent=`${t+1} – ${n+1} of ${i+1}`;const p=e.querySelector(".cv-track div");p.style.left=`${i?100*t/i:0}%`,p.style.right=`${i?100*(i-n)/i:0}%`;function d(v,y){o.value=v,l.value=y,(v!==t||y!==n)&&r(v,y)}o.oninput=()=>d(Math.min(Number(o.value),n),n),l.oninput=()=>d(t,Math.max(Number(l.value),t)),s.onpointerdown=v=>{if(v.target===o||v.target===l||!i)return;const y=e.querySelector(".cv-track").getBoundingClientRect(),g=et(Math.round(i*(v.clientX-y.x)/y.width),0,i);Math.abs(g-t)<Math.abs(g-n)||g<t?(o.focus(),d(g,n)):(l.focus(),d(t,g))}}function Je(e,t,n,{lo:i,hi:r,selected:a,onSelect:o,gradient:l,lastIndex:s,labelOffset:p=1}){const d=document.createElement("figure");e.append(d);const v=document.createElement("figcaption");d.append(v);const y=n.filter(f=>Number.isFinite(f.value)),g=l&&y.length>1&&y.every(f=>f.value>0);v.textContent=t+(g?" · log scale":"");const w=Math.max(270,Math.min(780,e.clientWidth||460)),N=64,x=w-18,H=14,E=86,O=ie(d,"svg",{viewBox:`0 0 ${w} 126`,role:"group","aria-label":t}),R=s>r?x-28:x,L=f=>f>r?x:r===i?(N+R)/2:N+(R-N)*(f-i)/(r-i),u=y.map(f=>g?Math.log10(f.value):f.value),h=Math.min(...u),m=Math.max(...u),A=f=>h===m?(H+E)/2:E-(E-H)*((g?Math.log10(f):f)-h)/(m-h);for(const f of new Set(y.length?[Math.min(...y.map(b=>b.value)),Math.max(...y.map(b=>b.value))]:[])){const b=A(f);ie(O,"line",{x1:N,y1:b,x2:x,y2:b,class:"cv-grid"}),ie(O,"text",{x:N-6,y:b+3,"text-anchor":"end"},en(f))}for(const f of new Set([i,Math.round((i+r)/2),r]))ie(O,"text",{x:L(f),y:120,"text-anchor":"middle"},String(f+p));s>r&&ie(O,"text",{x:L(s),y:120,"text-anchor":"end"},"End"),a>=i&&a<=r&&ie(O,"line",{x1:L(a),y1:5,x2:L(a),y2:108,class:"cv-current"});const S=y.filter(f=>f.type!=="rejected");S.length>1&&ie(O,"polyline",{points:S.map(f=>`${L(f.index)},${A(f.value)}`).join(" "),class:"cv-path"}),n.some(f=>f.value===null)&&(ie(O,"line",{x1:N,x2:x,y1:102,y2:102,class:"cv-grid"}),ie(O,"text",{x:N-6,y:105,"text-anchor":"end"},"Unevaluated")),n.length||ie(O,"text",{x:N,y:52},"No gradient was evaluated in this range.");for(const f of n){const b=f.label+(f.value===null?" · not evaluated":` · ${f.value}`),F={transform:`translate(${L(f.index)},${f.value===null?102:A(f.value)})`,class:`cv-point cv-${f.type}`};f.row&&Object.assign(F,{role:"button",tabindex:"-1","aria-label":b,"data-ordinal":f.row.ordinal});const C=ie(O,"g",F);ie(C,"title",{},b),ie(C,"circle",{r:7,fill:"transparent"}),f.row?.ordinal===a&&ie(C,"circle",{r:6.5,class:"cv-ring"}),f.type==="rejected"?ie(C,"path",{d:"M -3 -3 L 3 3 M -3 3 L 3 -3",class:"cv-cross"}):f.type==="final"?ie(C,"path",{d:"M 0 -4 L 4 0 L 0 4 L -4 0 Z",class:"cv-diamond"}):ie(C,"circle",{r:3.3,class:"cv-dot"}),f.row&&(C.onclick=()=>o(f.row.iteration,f.row.trial),C.onkeydown=D=>{if(D.key!=="Enter"&&D.key!==" ")return;D.preventDefault(),C.onclick(),e.querySelectorAll("figure")[l?1:0]?.querySelector(`[data-ordinal="${f.row.ordinal}"]`)?.focus()})}const P=Array.from(O.querySelectorAll('[role="button"]'));(P.find(f=>Number(f.dataset.ordinal)===a)??P[0])?.setAttribute("tabindex","0"),O.onkeydown=f=>{if(f.key!=="ArrowLeft"&&f.key!=="ArrowRight")return;const b=P.indexOf(f.target);b<0||(f.preventDefault(),P[et(b+(f.key==="ArrowLeft"?-1:1),0,P.length-1)].focus())}}function Dn(e,t,n,i,r){if(e.querySelector(".cv-controls")||Ln(e),e.hidden=!t,!t)return;const a=e.querySelector(".cv-controls"),o=e.querySelector(".cv-charts"),l=e.querySelector(".cv-key"),s=e.querySelector(".cv-note");o.replaceChildren();const[p,d]=n.newtonRange;if(!n.lineSteps&&t.iterations.length){a.hidden=l.hidden=!0;const R=[],L=[];for(let h=p;h<=n.highlightMax;h++){const m=t.iterations[h],A=m?.energy??t.iterations[h-1]?.trials.find(k=>k.accepted)?.energy,S=m?.residual??t.residual,P=h===0?"Starting pose":"After Newton update "+h;Number.isFinite(A)&&R.push({index:h,value:A,type:"iterate",label:P}),Number.isFinite(S)&&L.push({index:h,value:S,type:"iterate",label:P})}const u={lo:p,hi:n.highlightMax,lastIndex:n.highlightMax,selected:n.highlight,labelOffset:0};Je(o,"Incremental potential",R,u),Je(o,"Free gradient ∞-norm",L,{...u,gradient:!0}),s.textContent="The horizontal axis counts accepted Newton updates. Step 0 is the starting mesh.";return}const v=[];for(const[R,L]of t.iterations.entries())if(!(R<p||R>d))for(const[u,h]of L.trials.entries())v.push({iteration:R,trial:u,attempt:h,it:L,ordinal:v.length});const y=v.length-1;if(a.hidden=l.hidden=!v.length,!v.length){s.textContent="No line-search trials."+(Number.isFinite(t.residual)?` Final gradient ∞-norm ${en(t.residual)}.`:"");return}const g=et(n.range?.[0]??0,0,y),w=et(n.range?.[1]??y,g,y);tn(a,g,w,y,i);const N=n.detail?v.findIndex(R=>R.iteration===n.iteration&&R.trial===n.trial):-1,x=[],H=[];for(const R of v.slice(g,w+1)){const{ordinal:L,iteration:u,trial:h,it:m,attempt:A}=R,S=`Newton ${u+1} · trial ${h+1}`;h===0&&(x.push({index:L,row:R,type:"iterate",value:m.energy,label:`Newton ${u+1} · starting potential`}),H.push({index:L,row:R,type:"iterate",value:m.residual,label:`Newton ${u+1} · gradient ∞-norm`})),x.push({index:L,row:R,type:A.accepted?"accepted":"rejected",value:A.energy,label:`${S} · ${A.reason}`})}const E=w===y&&d===t.iterations.length-1&&Number.isFinite(t.residual);E&&H.push({index:w+1,type:"final",value:t.residual,label:"Step result · gradient ∞-norm"});const O={lo:g,hi:w,selected:N,onSelect:r,lastIndex:E?w+1:w};Je(o,"Incremental potential",x,O),Je(o,"Free gradient ∞-norm",H,{...O,gradient:!0}),s.textContent="Both charts number trials from the first visible Newton update. Gradients are sampled at Newton iterates and the step result."}var ce=Uint8Array,me=Uint16Array,it=Uint32Array,rt=new ce([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),at=new ce([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),bt=new ce([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),nn=function(e,t){for(var n=new me(31),i=0;i<31;++i)n[i]=t+=1<<e[i-1];for(var r=new it(n[30]),i=1;i<30;++i)for(var a=n[i];a<n[i+1];++a)r[a]=a-n[i]<<5|i;return[n,r]},rn=nn(rt,2),an=rn[0],_t=rn[1];an[28]=258,_t[258]=28;var on=nn(at,0),jn=on[0],Ft=on[1],xt=new me(32768);for(var V=0;V<32768;++V){var Ee=(V&43690)>>>1|(V&21845)<<1;Ee=(Ee&52428)>>>2|(Ee&13107)<<2,Ee=(Ee&61680)>>>4|(Ee&3855)<<4,xt[V]=((Ee&65280)>>>8|(Ee&255)<<8)>>>1}var _e=(function(e,t,n){for(var i=e.length,r=0,a=new me(t);r<i;++r)e[r]&&++a[e[r]-1];var o=new me(t);for(r=0;r<t;++r)o[r]=o[r-1]+a[r-1]<<1;var l;if(n){l=new me(1<<t);var s=15-t;for(r=0;r<i;++r)if(e[r])for(var p=r<<4|e[r],d=t-e[r],v=o[e[r]-1]++<<d,y=v|(1<<d)-1;v<=y;++v)l[xt[v]>>>s]=p}else for(l=new me(i),r=0;r<i;++r)e[r]&&(l[r]=xt[o[e[r]-1]++]>>>15-e[r]);return l}),Ae=new ce(288);for(var V=0;V<144;++V)Ae[V]=8;for(var V=144;V<256;++V)Ae[V]=9;for(var V=256;V<280;++V)Ae[V]=7;for(var V=280;V<288;++V)Ae[V]=8;var Ue=new ce(32);for(var V=0;V<32;++V)Ue[V]=5;var zn=_e(Ae,9,0),Hn=_e(Ae,9,1),Un=_e(Ue,5,0),Bn=_e(Ue,5,1),pt=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},ge=function(e,t,n){var i=t/8|0;return(e[i]|e[i+1]<<8)>>(t&7)&n},ut=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},At=function(e){return(e+7)/8|0},sn=function(e,t,n){(n==null||n>e.length)&&(n=e.length);var i=new(e.BYTES_PER_ELEMENT==2?me:e.BYTES_PER_ELEMENT==4?it:ce)(n-t);return i.set(e.subarray(t,n)),i},Wn=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Te=function(e,t,n){var i=new Error(t||Wn[e]);if(i.code=e,Error.captureStackTrace&&Error.captureStackTrace(i,Te),!n)throw i;return i},qn=function(e,t,n){var i=e.length;if(!i||n&&n.f&&!n.l)return t||new ce(0);var r=!t||n,a=!n||n.i;n||(n={}),t||(t=new ce(i*3));var o=function(ue){var se=t.length;if(ue>se){var le=new ce(Math.max(se*2,ue));le.set(t),t=le}},l=n.f||0,s=n.p||0,p=n.b||0,d=n.l,v=n.d,y=n.m,g=n.n,w=i*8;do{if(!d){l=ge(e,s,1);var N=ge(e,s+1,3);if(s+=3,N)if(N==1)d=Hn,v=Bn,y=9,g=5;else if(N==2){var O=ge(e,s,31)+257,R=ge(e,s+10,15)+4,L=O+ge(e,s+5,31)+1;s+=14;for(var u=new ce(L),h=new ce(19),m=0;m<R;++m)h[bt[m]]=ge(e,s+m*3,7);s+=R*3;for(var A=pt(h),S=(1<<A)-1,P=_e(h,A,1),m=0;m<L;){var k=P[ge(e,s,S)];s+=k&15;var x=k>>>4;if(x<16)u[m++]=x;else{var f=0,b=0;for(x==16?(b=3+ge(e,s,3),s+=2,f=u[m-1]):x==17?(b=3+ge(e,s,7),s+=3):x==18&&(b=11+ge(e,s,127),s+=7);b--;)u[m++]=f}}var F=u.subarray(0,O),C=u.subarray(O);y=pt(F),g=pt(C),d=_e(F,y,1),v=_e(C,g,1)}else Te(1);else{var x=At(s)+4,H=e[x-4]|e[x-3]<<8,E=x+H;if(E>i){a&&Te(0);break}r&&o(p+H),t.set(e.subarray(x,E),p),n.b=p+=H,n.p=s=E*8,n.f=l;continue}if(s>w){a&&Te(0);break}}r&&o(p+131072);for(var D=(1<<y)-1,J=(1<<g)-1,Z=s;;Z=s){var f=d[ut(e,s)&D],$=f>>>4;if(s+=f&15,s>w){a&&Te(0);break}if(f||Te(2),$<256)t[p++]=$;else if($==256){Z=s,d=null;break}else{var q=$-254;if($>264){var m=$-257,I=rt[m];q=ge(e,s,(1<<I)-1)+an[m],s+=I}var M=v[ut(e,s)&J],B=M>>>4;M||Te(3),s+=M&15;var C=jn[B];if(B>3){var I=at[B];C+=ut(e,s)&(1<<I)-1,s+=I}if(s>w){a&&Te(0);break}r&&o(p+131072);for(var U=p+q;p<U;p+=4)t[p]=t[p-C],t[p+1]=t[p+1-C],t[p+2]=t[p+2-C],t[p+3]=t[p+3-C];p=U}}n.l=d,n.p=Z,n.b=p,n.f=l,d&&(l=1,n.m=y,n.d=v,n.n=g)}while(!l);return p==t.length?t:sn(t,0,p)},xe=function(e,t,n){n<<=t&7;var i=t/8|0;e[i]|=n,e[i+1]|=n>>>8},Fe=function(e,t,n){n<<=t&7;var i=t/8|0;e[i]|=n,e[i+1]|=n>>>8,e[i+2]|=n>>>16},ft=function(e,t){for(var n=[],i=0;i<e.length;++i)e[i]&&n.push({s:i,f:e[i]});var r=n.length,a=n.slice();if(!r)return[cn,0];if(r==1){var o=new ce(n[0].s+1);return o[n[0].s]=1,[o,1]}n.sort(function(L,u){return L.f-u.f}),n.push({s:-1,f:25001});var l=n[0],s=n[1],p=0,d=1,v=2;for(n[0]={s:-1,f:l.f+s.f,l,r:s};d!=r-1;)l=n[n[p].f<n[v].f?p++:v++],s=n[p!=d&&n[p].f<n[v].f?p++:v++],n[d++]={s:-1,f:l.f+s.f,l,r:s};for(var y=a[0].s,i=1;i<r;++i)a[i].s>y&&(y=a[i].s);var g=new me(y+1),w=wt(n[d-1],g,0);if(w>t){var i=0,N=0,x=w-t,H=1<<x;for(a.sort(function(u,h){return g[h.s]-g[u.s]||u.f-h.f});i<r;++i){var E=a[i].s;if(g[E]>t)N+=H-(1<<w-g[E]),g[E]=t;else break}for(N>>>=x;N>0;){var O=a[i].s;g[O]<t?N-=1<<t-g[O]++-1:++i}for(;i>=0&&N;--i){var R=a[i].s;g[R]==t&&(--g[R],++N)}w=t}return[new ce(g),w]},wt=function(e,t,n){return e.s==-1?Math.max(wt(e.l,t,n+1),wt(e.r,t,n+1)):t[e.s]=n},Lt=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new me(++t),i=0,r=e[0],a=1,o=function(s){n[i++]=s},l=1;l<=t;++l)if(e[l]==r&&l!=t)++a;else{if(!r&&a>2){for(;a>138;a-=138)o(32754);a>2&&(o(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(o(r),--a;a>6;a-=6)o(8304);a>2&&(o(a-3<<5|8208),a=0)}for(;a--;)o(r);a=1,r=e[l]}return[n.subarray(0,i),t]},Le=function(e,t){for(var n=0,i=0;i<t.length;++i)n+=e[i]*t[i];return n},ln=function(e,t,n){var i=n.length,r=At(t+2);e[r]=i&255,e[r+1]=i>>>8,e[r+2]=e[r]^255,e[r+3]=e[r+1]^255;for(var a=0;a<i;++a)e[r+a+4]=n[a];return(r+4+i)*8},Dt=function(e,t,n,i,r,a,o,l,s,p,d){xe(t,d++,n),++r[256];for(var v=ft(r,15),y=v[0],g=v[1],w=ft(a,15),N=w[0],x=w[1],H=Lt(y),E=H[0],O=H[1],R=Lt(N),L=R[0],u=R[1],h=new me(19),m=0;m<E.length;++m)h[E[m]&31]++;for(var m=0;m<L.length;++m)h[L[m]&31]++;for(var A=ft(h,7),S=A[0],P=A[1],k=19;k>4&&!S[bt[k-1]];--k);var f=p+5<<3,b=Le(r,Ae)+Le(a,Ue)+o,F=Le(r,y)+Le(a,N)+o+14+3*k+Le(h,S)+(2*h[16]+3*h[17]+7*h[18]);if(f<=b&&f<=F)return ln(t,d,e.subarray(s,s+p));var C,D,J,Z;if(xe(t,d,1+(F<b)),d+=2,F<b){C=_e(y,g,0),D=y,J=_e(N,x,0),Z=N;var $=_e(S,P,0);xe(t,d,O-257),xe(t,d+5,u-1),xe(t,d+10,k-4),d+=14;for(var m=0;m<k;++m)xe(t,d+3*m,S[bt[m]]);d+=3*k;for(var q=[E,L],I=0;I<2;++I)for(var M=q[I],m=0;m<M.length;++m){var B=M[m]&31;xe(t,d,$[B]),d+=S[B],B>15&&(xe(t,d,M[m]>>>5&127),d+=M[m]>>>12)}}else C=zn,D=Ae,J=Un,Z=Ue;for(var m=0;m<l;++m)if(i[m]>255){var B=i[m]>>>18&31;Fe(t,d,C[B+257]),d+=D[B+257],B>7&&(xe(t,d,i[m]>>>23&31),d+=rt[B]);var U=i[m]&31;Fe(t,d,J[U]),d+=Z[U],U>3&&(Fe(t,d,i[m]>>>5&8191),d+=at[U])}else Fe(t,d,C[i[m]]),d+=D[i[m]];return Fe(t,d,C[256]),d+D[256]},Vn=new it([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),cn=new ce(0),$n=function(e,t,n,i,r,a){var o=e.length,l=new ce(i+o+5*(1+Math.ceil(o/7e3))+r),s=l.subarray(i,l.length-r),p=0;if(!t||o<8)for(var d=0;d<=o;d+=65535){var v=d+65535;v>=o&&(s[p>>3]=a),p=ln(s,p+1,e.subarray(d,v))}else{for(var y=Vn[t-1],g=y>>>13,w=y&8191,N=(1<<n)-1,x=new me(32768),H=new me(N+1),E=Math.ceil(n/3),O=2*E,R=function(ct){return(e[ct]^e[ct+1]<<E^e[ct+2]<<O)&N},L=new it(25e3),u=new me(288),h=new me(32),m=0,A=0,d=0,S=0,P=0,k=0;d<o;++d){var f=R(d),b=d&32767,F=H[f];if(x[b]=F,H[f]=b,P<=d){var C=o-d;if((m>7e3||S>24576)&&C>423){p=Dt(e,s,0,L,u,h,A,S,k,d-k,p),S=m=A=0,k=d;for(var D=0;D<286;++D)u[D]=0;for(var D=0;D<30;++D)h[D]=0}var J=2,Z=0,$=w,q=b-F&32767;if(C>2&&f==R(d-q))for(var I=Math.min(g,C)-1,M=Math.min(32767,d),B=Math.min(258,C);q<=M&&--$&&b!=F;){if(e[d+J]==e[d+J-q]){for(var U=0;U<B&&e[d+U]==e[d+U-q];++U);if(U>J){if(J=U,Z=q,U>I)break;for(var ue=Math.min(q,U-2),se=0,D=0;D<ue;++D){var le=d-q+D+32768&32767,lt=x[le],Ot=le-lt+32768&32767;Ot>se&&(se=Ot,F=le)}}}b=F,F=x[b],q+=b-F+32768&32767}if(Z){L[S++]=268435456|_t[J]<<18|Ft[Z];var Ct=_t[J]&31,Rt=Ft[Z]&31;A+=rt[Ct]+at[Rt],++u[257+Ct],++h[Rt],P=d+J,++m}else L[S++]=e[d],++u[e[d]]}}p=Dt(e,s,a,L,u,h,A,S,k,d-k,p)}return sn(l,0,i+At(p)+r)},Xn=function(e,t,n,i,r){return $n(e,t.level==null?6:t.level,t.mem==null?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):12+t.mem,n,i,!0)};function Yn(e,t){return Xn(e,{},0,0)}function dn(e,t){return qn(e,t)}var Jn=typeof TextDecoder<"u"&&new TextDecoder,Gn=0;try{Jn.decode(cn,{stream:!0}),Gn=1}catch{}const St=["initial","velocity"],Ke=32768,Kn=1e5;function kt(e){const t=e&127,n=t>>3,i=t&7;if(!Number.isInteger(e)||e<0||e>255||t===127)throw Error("Invalid E4M3 value.");const r=n===0?i/512:(1+i/8)*2**(n-7);return e&128?-r:r}const ht=Array.from({length:127},(e,t)=>kt(t));function pn(e){const t=Math.abs(e);if(!Number.isFinite(e)||t>448)throw Error("Increase the global multiplier to reach this value.");let n=0,i=126;for(;n<i;){const r=n+i>>1;ht[r]<t?n=r+1:i=r}if(n){const r=(ht[n-1]+ht[n])/2;(t<r||t===r&&n&1)&&n--}return n|(e<0||Object.is(e,-0)?128:0)}function Zn([e,t],n){const i=Math.min(Re,Math.hypot(e,t)/n),r=Math.abs(e),a=Math.abs(t),o=r+a?Math.round(64*a/(r+a)):0,l=e<0?t<0?128+o:128-o:t<0?256-o:o;return[pn(i),l%256,"polar"]}function Qn([e,t],n){if(e>126||!Number.isInteger(t)||t<0||t>255)throw Error("Invalid velocity speed or direction.");const i=kt(e)*n,r=t%64,a=64-r,o=Math.sqrt(a*a+r*r),[l,s]=[[a,r],[-r,a],[-a,-r],[r,-a]][t>>6];return[l/o*i||0,s/o*i||0]}function Ve(e,t,n,i,r){const a=t==="velocity"&&i.length===3&&i[2]==="polar";if(!St.includes(t)||!Number.isInteger(n)||n<0||n>=e.rest.length||i.length!==2&&!a)throw Error("Invalid packed node vector.");const o=a?Qn(i,r):i.map((s,p)=>{const d=kt(s)*r;return t==="initial"?e.rest[n][p]+d:d}),l=t==="velocity"?qe:Kn;if(o.some(s=>!Number.isFinite(s)||Math.abs(s)>l))throw Error("This multiplier puts a node or velocity outside the editor range.");return o}function ot(e,t){return t==="initial"?e.initial:e.velocities}function ei(e,t,n,i){const r=(t==="velocity"?e.velocityMultiplier:e.dragScale)??1,a=t==="velocity"?Zn(i,r):i.map((l,s)=>pn((l-e.rest[n][s])/r)),o=Ve(e,t,n,a,r);e.dragData??={},(e.dragData[t]??={})[n]=a,ot(e,t)[n]=o}function Et(e,t,n){const i=e.dragData?.[t];i&&(delete i[n],Object.keys(i).length||delete e.dragData[t],Object.keys(e.dragData).length||delete e.dragData)}function tt(e){if(!Number.isFinite(e)||e<2**-12||e>2**12)throw Error("Invalid drag multiplier.")}function ti(e,t){tt(t);const n=[];for(const[i,r]of Object.entries(e.dragData?.initial??{}))n.push(["initial",+i,Ve(e,"initial",+i,r,t)]);for(const[i,r,a]of n)ot(e,i)[r]=a;e.dragScale=t}function ni(e,t){tt(t);const n=e.velocityMultiplier??1,i=e.velocities.map((r,a)=>{const o=e.dragData?.velocity?.[a];if(o)return Ve(e,"velocity",a,o,t);const l=r.map(s=>s*(t/n));if(l.some(s=>!Number.isFinite(s)||Math.abs(s)>qe))throw Error("This multiplier puts a velocity outside the editor range.");return l});e.velocities=i,e.velocityMultiplier=t}const un=["mode","step","iteration","trial","detail","selected","tool","picks","camera","settings","range","savedReplay","initialPin","lineSteps","newtonRange","highlight"],fn=["dt","steps","young","poisson","density","gravity","groundY","dHat","kappa","maxNewton","tolerance","collision","armijo","shrink","maxTrials"],He=(e,t)=>JSON.stringify(e)===JSON.stringify(t),hn=(e,t)=>e.rest.length===t.rest.length?t.velocities:e.rest.map(()=>[0,0]);function jt(e,t,n){const i=[];return n.forEach((r,a)=>{e[r]!==void 0&&!He(e[r],t[r])&&i.push(a,e[r])}),i}function zt(e,t,n){const i={...t};if(!Array.isArray(e)||e.length%2)throw Error("Invalid settings.");for(let r=0;r<e.length;r+=2){const a=e[r];if(!Number.isInteger(a)||a<0||a>=n.length)throw Error("Unknown setting.");i[n[a]]=e[r+1]}return i}function Ht(e,t,n){const i=[];return e.forEach((r,a)=>{!n?.[a]&&!He(r,t[a])&&i.push(a,...r)}),i}function Ut(e,t){const n=t.map(i=>[...i]);if(!Array.isArray(e)||e.length%3)throw Error("Invalid coordinate edits.");for(let i=0;i<e.length;i+=3){const r=e[i];if(!Number.isInteger(r)||r<0||r>=n.length)throw Error("Invalid node index.");n[r]=[e[i+1],e[i+2]]}return n}function ii(e,t,n,i){const r={};e.backend!==n.backend&&(r.b=e.backend),He(e.rest,n.rest)||(r.r=e.rest),He(e.triangles,n.triangles)||(r.t=e.triangles),e.pinned.length&&(r.p=e.pinned),e.dragScale!==void 0&&(r.s=e.dragScale),e.velocityMultiplier!==void 0&&(r.m=e.velocityMultiplier);for(const[v,y]of[["i",Ht(e.initial,e.rest,e.dragData?.initial)],["v",Ht(e.velocities,hn(e,n),e.dragData?.velocity)],["c",jt(e.params,n.params,fn)],["w",jt(t,i,un)]])y.length&&(r[v]=y);const a=new TextEncoder().encode(JSON.stringify(r)),o=[];for(const[v,y]of St.entries())for(const[g,w]of Object.entries(e.dragData?.[y]??{})){const N=Ve(e,y,+g,w,(y==="velocity"?e.velocityMultiplier:e.dragScale)??1);if(!He(N,ot(e,y)[g]))throw Error("Drag values differ from their stored coordinates.");const x=w[2]==="polar"?64:0;o.push(v<<7|x|Number(g),w[0],w[1])}if(a.length+o.length+2>Ke)throw Error("This scene exceeds the share-link size limit.");const l=Uint8Array.from([a.length&255,a.length>>8,...a,...o]),s=Yn(l),p=s.length<l.length,d=p?s:l;return"#ipc3="+(p?"01":"00")+Array.from(d,v=>v.toString(16).padStart(2,"0")).join("")}function ri(e,t,n){if(e.length>2*(Ke+1)||!/^(?:[\da-f]{2})+$/i.test(e))throw Error("Invalid hexadecimal scene link.");const i=Uint8Array.from(e.match(/../g),s=>parseInt(s,16));if(i[0]>1)throw Error("Unknown compression method.");const r=i[0]===0?i.subarray(1):dn(i.subarray(1),new Uint8Array(Ke+1));if(r.length<2||r.length>Ke)throw Error("Invalid scene length.");const a=2+r[0]+256*r[1];if(a>r.length||(r.length-a)%3)throw Error("Incomplete packed scene.");const o=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(r.subarray(2,a))),l={...t,backend:o.b??t.backend,rest:o.r??t.rest,triangles:o.t??t.triangles,pinned:o.p??[],params:zt(o.c??[],t.params,fn)};if(!Array.isArray(l.rest)||l.rest.length>24)throw Error("Invalid rest mesh.");l.initial=Ut(o.i??[],l.rest),l.velocities=Ut(o.v??[],hn(l,t)),o.s!==void 0&&(tt(o.s),l.dragScale=o.s),o.m!==void 0&&(tt(o.m),l.velocityMultiplier=o.m);for(let s=a;s<r.length;s+=3){const p=St[r[s]>>7],d=r[s]&63,v=[r[s+1],r[s+2]];r[s]&64&&v.push("polar");const y=Ve(l,p,d,v,(p==="velocity"?l.velocityMultiplier:l.dragScale)??1);l.dragData??={};const g=l.dragData[p]??={};if(g[d])throw Error("Duplicate packed node vector.");g[d]=v,ot(l,p)[d]=y}return{scene:l,view:zt(o.w??[],n,un)}}const Bt="#ipc2=",Wt="#ipc1=",ai=["polyfem","polyfem-js","polyfem-compare","wasm","js","compare"],mt=32*1024,oi=["rest","initial","velocity","replay","source"],mn={dt:[1e-4,.2],steps:[1,120],young:[.01,1e5],poisson:[0,.49],density:[.01,1e3],gravity:[0,100],groundY:[-100,100],dHat:[.001,2],kappa:[.001,1e6],maxNewton:[1,50],tolerance:[1e-10,.1],armijo:[1e-6,.25],shrink:[.1,.9],maxTrials:[1,40]};function Mt(){const e=[[-.64,.14],[.47,.22],[.36,1.03],[-.58,.93]];return{backend:"polyfem",rest:e,initial:e.map(t=>t.slice()),velocities:[[.55,-6],[.35,-6.4],[.35,-6.4],[.55,-6]],triangles:[[0,1,2],[0,2,3]],pinned:[],params:{dt:.025,steps:45,young:90,poisson:.3,density:1,gravity:9.81,groundY:0,dHat:.08,kappa:200,maxNewton:35,tolerance:1e-6,collision:!0,armijo:1e-4,shrink:.5,maxTrials:40}}}function si(){const e=Mt();return e.params.gravity=0,e}function Ze(){return{mode:"rest",step:0,iteration:0,trial:0,detail:!1}}function li(e){if(!ai.includes(e.backend))throw new Error("Unknown solver backend.");const t=e.rest?.length;for(const i of[e.rest,e.initial,e.velocities]){const r=i===e.velocities?qe:1e5;if(!Array.isArray(i)||i.length!==t||t>24||!i.every(a=>Array.isArray(a)&&a.length===2&&a.every(o=>Number.isFinite(o)&&Math.abs(o)<=r)))throw new Error("Invalid node coordinates or velocities.")}const n=i=>Number.isInteger(i)&&i>=0&&i<t;if(!Array.isArray(e.triangles)||e.triangles.length>40||!e.triangles.every(i=>Array.isArray(i)&&i.length===3&&i.every(n))||!Array.isArray(e.pinned)||!e.pinned.every(n))throw new Error("Invalid triangle or fixed-node index.");for(const[i,[r,a]]of Object.entries(mn)){const o=e.params?.[i];if(!Number.isFinite(o)||o<r||o>a||["steps","maxNewton","maxTrials"].includes(i)&&!Number.isInteger(o))throw new Error(`Invalid parameter ${i}.`)}if(typeof e.params.collision!="boolean")throw new Error("Invalid collision setting.")}function gn(e,t){const n=e.backend===void 0?{...e,backend:"js"}:e;return ii(n,t,Mt(),Ze())}function ci(e=location.hash){const t={scene:si(),view:Ze()};if(!e)return t;try{let n,i;if(e.startsWith("#ipc3="))({scene:n,view:i}=ri(e.slice(6),Mt(),Ze()));else{const r=e.startsWith(Wt);if(!r&&!e.startsWith(Bt))throw new Error("Unknown link version.");const a=e.slice(r?Wt.length:Bt.length);if(a.length>mt*1.4||!/^[a-zA-Z0-9_-]+$/.test(a))throw new Error("Invalid link encoding.");const o=Uint8Array.from(atob(a.replaceAll("-","+").replaceAll("_","/")),s=>s.charCodeAt(0)),l=dn(o,new Uint8Array(mt+1));if(l.length>mt)throw new Error("Scene exceeds the size limit.");({scene:n,view:i}=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(l))),r&&n.backend===void 0&&(n.backend="js")}for(const r of["armijo","shrink","maxTrials"])n.params[r]===void 0&&(n.params[r]=t.scene.params[r]);if(li(n),!i||!oi.includes(i.mode))throw new Error("Invalid editor or replay mode.");for(const r of["step","iteration","trial"])if(!Number.isSafeInteger(i[r])||i[r]<0)throw new Error("Invalid replay selection.");return{scene:n,view:{...Ze(),...i}}}catch(n){return{...t,warning:`Could not open this scene. ${n.message}`}}}let Ne,Me,De=12,qt=0;function yn(){if(clearTimeout(Ne),Ne=void 0,!Me)return;const e=performance.now();if(De=Math.min(12,De+(e-qt)/400),qt=e,De<1){Ne=setTimeout(yn,Math.ceil((1-De)*400));return}location.href!==Me&&(history.replaceState(null,"",Me),De-=1),Me=void 0}function di(e,t){const n=new URL(location.href);return n.hash=gn(e,t),Me=n.href,Ne||yn(),n.href}if(typeof window<"u"){let e=function(){clearTimeout(Ne),Ne=void 0,Me=void 0};window.addEventListener("popstate",e),window.addEventListener("hashchange",e)}const pi="76205bfd1247570abbb9e552347b8b44cc62b0b2",ui=[{id:"clamped-triangle",scene:{backend:"polyfem",rest:[[0,0],[1,0],[.5,1]],initial:[[0,0],[1,0],[.5,1]],velocities:[[0,0],[0,0],[.7,-2.5]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.5,1]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.5164334085778781,.9495342947979925]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.5308636477128545,.9189958618135469]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.5425333113514621,.9106350348790093]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.5508994076656185,.9215278384914645]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.5556533852270572,.9454756427039739]],acceptedAlphas:[1,1]},{step:6,time:.15000000000000002,positions:[[0,0],[1,0],[.5567256499323121,.9751924498613211]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[0,0],[1,0],[.5542752426393407,1.0040032297637047]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[0,0],[1,0],[.5486662110701797,1.0268599995780476]],acceptedAlphas:[1,1]}]},{id:"ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-2],[0,-2],[0,-2]],triangles:[[0,1,2]],pinned:[],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,.09999999999999999],[1,.1],[.5,1.0999999999999999]],acceptedAlphas:[1]},{step:2,time:.05,positions:[[-.0010950758939831371,.06978226835676596],[1.0010950758939832,.06978226835676596],[.5,1.0535317764075693]],acceptedAlphas:[1,1,1,1,1,1]},{step:3,time:.07500000000000001,positions:[[-.004876736124353086,.06720988908934754],[1.0048767361243531,.06720988908934754],[.5,1.0178317204504754]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[-.011040261579096418,.07159374182091813],[1.0110402615790963,.07159374182091813],[.5,.9978430952884986]],acceptedAlphas:[1,1,1,1]},{step:5,time:.125,positions:[[-.017424818806790462,.07446949968346098],[1.0174248188067905,.07446949968346098],[.5,.9940097527507415]],acceptedAlphas:[1,1,1,1]},{step:6,time:.15000000000000002,positions:[[-.0214250355613755,.07538202246638055],[1.0214250355613754,.07538202246638055],[.5,1.0033347503815755]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[-.021325422584530265,.07578714446998641],[1.0213254225845303,.0757871444699864],[.5,1.0213840071718412]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[-.016914613820145107,.0765799252190838],[1.016914613820145,.07657992521908379],[.5,1.043772912288016]],acceptedAlphas:[1,1,1]}]},{id:"ccd-ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-4],[0,-4],[0,-4]],triangles:[[0,1,2]],pinned:[],params:{dt:.055,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.055,positions:[[-.010233016552249499,.06673312951628989],[1.0102330165522495,.06673312951628989],[.5,.9991381397156187]],acceptedAlphas:[.340681791305542,1,1,1,1,1]},{step:2,time:.11,positions:[[-.02338665976476967,.06808614287613736],[1.0233866597647696,.06808614287613736],[.5,.9585404521695099]],acceptedAlphas:[1,1,1]},{step:3,time:.165,positions:[[-.02416673789296134,.07369341288092676],[1.0241667378929613,.07369341288092676],[.5,.9915859194341713]],acceptedAlphas:[1,1,1,1]},{step:4,time:.22,positions:[[-.01239692217315375,.07710070308433253],[1.0123969221731537,.07710070308433253],[.5,1.0469005216207057]],acceptedAlphas:[1,1,1,1]},{step:5,time:.275,positions:[[.0010987745137286296,.08480365180746859],[.9989012254862714,.08480365180746859],[.5,1.0936238067677797]],acceptedAlphas:[1,1,1,1]},{step:6,time:.33,positions:[[.0078049069059686555,.10097086395461607],[.9921950930940313,.10097086395461607],[.5,1.1234185650668307]],acceptedAlphas:[1,1,1]},{step:7,time:.385,positions:[[.007066955196899137,.1233219040345769],[.9929330448031009,.1233219040345769],[.5,1.140845667500255]],acceptedAlphas:[1,1]},{step:8,time:.44,positions:[[.0029013494193393928,.14776558199445883],[.9970986505806606,.14776558199445883],[.5,1.154087494173837]],acceptedAlphas:[1,1]}]},{id:"interior-pin-and-detached-island",scene:{backend:"polyfem",rest:[[0,0],[1,0],[1,1],[0,1],[.5,.5],[2,0],[3,0],[2.5,1]],initial:[[.03,.01],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],velocities:[[.2,.3],[-.1,-.3],[.08,.9],[-.7,-.46],[0,0],[.7,-.4],[.7,-.4],[.7,-.4]],triangles:[[2,3,4],[1,2,4],[5,6,7],[0,1,4],[3,0,4]],pinned:[4],params:{dt:.025,steps:5,young:90,poisson:.3,density:3.7,gravity:9.81,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[.03,.010000000000000002],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],acceptedAlphas:[]},{step:1,time:.025,positions:[[.03768624077066424,.014025107431457545],[1.0348422296699875,-.018064363268503924],[1.012103236506,1.0381027868780464],[-.045159394006559085,.9744979399376527],[.53,.55],[2.1275,-.036131250000000004],[3.1275,-.036131250000000004],[2.6275,.9638687499999999]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[.04747192909230258,.013971684512035554],[1.0274080894669444,-.02620244147935486],[1.0135030838531933,1.0509093797606188],[-.057819478432955984,.9555504473215117],[.53,.55],[2.145,-.05839375000000001],[3.145,-.058393750000000015],[2.645,.94160625]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[.05877096035215283,.00943807477003783],[1.0182890715859736,-.034060393113829204],[1.013810336954147,1.0581509124583528],[-.06815792966452533,.9340228280174554],[.53,.55],[2.1624999999999996,-.08678750000000002],[3.1624999999999996,-.08678750000000003],[2.6624999999999996,.9132125]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[.07106852931854644,.00030095423359433445],[1.0082371209865668,-.041394164174912304],[1.0129891566201854,1.0601409043557235],[-.07660538282208029,.9109746305466311],[.53,.55],[2.1799999999999997,-.12131250000000003],[3.1799999999999997,-.12131250000000005],[2.6799999999999997,.8786875]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[.0839665513010375,-.013233658314544948],[.9980952226026255,-.04803588161467615],[1.011267220280283,1.0576838316345183],[-.08373407234657122,.8875431903251216],[.53,.55],[2.1975,-.16196875000000005],[3.1975,-.16196875000000005],[2.6975,.8380312499999999]],acceptedAlphas:[1,1]}]}],vn={revision:pi,cases:ui},fi=`#include "trace.hpp"

EM_JS(void, playground_ordering, (const int *mapping, int n), {
    Module['onPolyFEMTrace']?.({
        type: 'ordering', inputToNode: Array.from(HEAP32.subarray(mapping / 4, mapping / 4 + n))
    });
});

EM_JS(void, playground_begin, (int step), {
    Module['onPolyFEMTrace']?.({type: 'begin', step});
});

EM_JS(void, playground_step, (int step, const double *solution, int n), {
    Module['onPolyFEMTrace']?.({
        type: 'step', step, solution: Array.from(HEAPF64.subarray(solution / 8, solution / 8 + n))
    });
});

EM_JS(void, playground_iteration, (const double *start, const double *direction, int n, double energy, double residual, double slope), {
    Module['onPolyFEMTrace']?.({
        type: 'iteration',
        start: Array.from(HEAPF64.subarray(start / 8, start / 8 + n)),
        direction: Array.from(HEAPF64.subarray(direction / 8, direction / 8 + n)),
        energy, residual, slope
    });
});

EM_JS(void, playground_trial, (double alpha, bool accepted, const char *reason, double energy), {
    Module['onPolyFEMTrace']?.({
        type: 'trial', alpha, accepted: !!accepted, reason: UTF8ToString(reason),
        energy: Number.isFinite(energy) ? energy : null
    });
});

EM_JS(void, playground_status, (double residual, bool converged, const char *reason), {
    Module['onPolyFEMTrace']?.({type: 'status', residual, converged: !!converged, reason: UTF8ToString(reason)});
});
`,hi=`diff --git a/CMakeLists.txt b/CMakeLists.txt
index 8297038..7aba26a 100755
--- a/CMakeLists.txt
+++ b/CMakeLists.txt
@@ -448,3 +448,16 @@ endif()
 if(POLYFEM_WITH_APP)
     add_subdirectory(app)
 endif()
+
+if(EMSCRIPTEN)
+    # This build-time generator must read source files on the native host.
+    target_link_options(jse_embed_spec_tool PRIVATE -sNODERAWFS=1 -sALLOW_MEMORY_GROWTH=1)
+    target_sources(PolyFEM_bin PRIVATE "\${PLAYGROUND_DIR}/trace.cpp")
+    target_include_directories(polyfem PRIVATE "\${PLAYGROUND_DIR}")
+    target_include_directories(polysolve PRIVATE "\${PLAYGROUND_DIR}")
+    set_target_properties(PolyFEM_bin PROPERTIES OUTPUT_NAME "polyfem" SUFFIX ".mjs")
+    target_link_options(PolyFEM_bin PRIVATE
+        -fexceptions -sMODULARIZE=1 -sEXPORT_ES6=1 -sEXPORT_NAME=createPolyFEM
+        -sEXPORTED_RUNTIME_METHODS=FS,callMain -sINVOKE_RUN=0 -sALLOW_MEMORY_GROWTH=1
+        -sSTACK_SIZE=8388608)
+endif()
diff --git a/cmake/patches/igl_wasm_polar.patch b/cmake/patches/igl_wasm_polar.patch
new file mode 100644
index 0000000..f9a82bd
--- /dev/null
+++ b/cmake/patches/igl_wasm_polar.patch
@@ -0,0 +1,22 @@
+--- a/include/igl/polar_dec.cpp
++++ b/include/igl/polar_dec.cpp
+@@ -36,6 +36,11 @@
+ {
+   typedef typename DerivedA::Scalar Scalar;
+ 
++#ifndef FE_UNDERFLOW
++  // WebAssembly does not expose floating-point exception flags. Use the
++  // same SVD fallback used by libigl when the eigensolver underflows.
++  return polar_svd(A,includeReflections,R,T,U,S,V);
++#else
+   const Scalar th = std::sqrt(Eigen::NumTraits<Scalar>::dummy_precision());
+ 
+   Eigen::SelfAdjointEigenSolver<DerivedA> eig;
+@@ -73,6 +78,7 @@
+     std::cout<<"resorting to svd 2..."<<std::endl;
+     return polar_svd(A,includeReflections,R,T,U,S,V);
+   }
++#endif
+ }
+ 
+ template <
diff --git a/src/polyfem/State.cpp b/src/polyfem/State.cpp
index 188aea4..506e55d 100644
--- a/src/polyfem/State.cpp
+++ b/src/polyfem/State.cpp
@@ -217,7 +217,8 @@ namespace polyfem
 		}
 
 		init_logger(sinks, log_level);
-		spdlog::flush_every(std::chrono::seconds(3));
+		// A browser worker cannot spawn the periodic logger thread.
+		logger().flush_on(spdlog::level::info);
 	}
 
 	void State::init_logger(std::ostream &os, const spdlog::level::level_enum log_level)
diff --git a/src/polyfem/main.cpp b/src/polyfem/main.cpp
index e754527..415c71a 100644
--- a/src/polyfem/main.cpp
+++ b/src/polyfem/main.cpp
@@ -15,7 +15,6 @@
 #include <polyfem/io/Checkpoint.hpp>
 
 using namespace polyfem;
-using namespace solver;
 
 bool has_arg(const CLI::App &command_line, const std::string &value)
 {
@@ -91,7 +90,7 @@ int run_forward_simulation(State &state)
 	return EXIT_SUCCESS;
 }
 
-int main(int argc, char **argv)
+int polyfem_cli(int argc, char **argv)
 {
 	using namespace polyfem;
 
@@ -280,3 +279,17 @@ int optimization_simulation(const CLI::App &command_line,
 	return opt_state.run(opt_args, resources, is_strict);
 }
 #endif
+
+// Surface validation and solver exceptions as ordinary CLI errors in MEMFS/JS.
+int main(int argc, char **argv)
+{
+    try
+    {
+        return polyfem_cli(argc, argv);
+    }
+    catch (const std::exception &error)
+    {
+        std::cerr << error.what() << std::endl;
+        return EXIT_FAILURE;
+    }
+}
diff --git a/src/polyfem/solver/NLProblem.hpp b/src/polyfem/solver/NLProblem.hpp
index 5108b45..d4106ba 100644
--- a/src/polyfem/solver/NLProblem.hpp
+++ b/src/polyfem/solver/NLProblem.hpp
@@ -69,6 +69,7 @@ namespace polyfem::solver
 		virtual TVector full_to_reduced_grad(const TVector &full) const;
 		virtual TVector full_to_reduced_diag(const TVector &full_diag) const;
 		virtual TVector reduced_to_full(const TVector &reduced) const;
+        TVector playground_field(const TVector &x) const override { return reduced_to_full(x); }
 
 		void full_hessian_to_reduced_hessian(StiffnessMatrix &hessian) const;
 
diff --git a/src/polyfem/utils/ClipperUtils.hpp b/src/polyfem/utils/ClipperUtils.hpp
index a6ce559..1ea6779 100644
--- a/src/polyfem/utils/ClipperUtils.hpp
+++ b/src/polyfem/utils/ClipperUtils.hpp
@@ -10,7 +10,7 @@
 namespace polyfem::utils
 {
 	/// @brief Multiplicative scale factor when converting from double to integer coordinates.
-	static constexpr int64_t DOUBLE_TO_INT_SCALE_FACTOR = 1l << 51;
+	static constexpr int64_t DOUBLE_TO_INT_SCALE_FACTOR = int64_t(1) << 51;
 
 	class PolygonClipping
 	{
diff --git a/src/polyfem/utils/HashUtils.hpp b/src/polyfem/utils/HashUtils.hpp
index 0349776..1b6942d 100644
--- a/src/polyfem/utils/HashUtils.hpp
+++ b/src/polyfem/utils/HashUtils.hpp
@@ -1,6 +1,7 @@
 #pragma once
 
 #include <cstddef> // size_t
+#include <cstdint>
 #include <array>
 #include <vector>
 
@@ -23,7 +24,7 @@ namespace polyfem::utils
 	template <>
 	inline size_t HashPair::operator()<int, int>(const std::pair<int, int> &p) const noexcept
 	{
-		size_t h = (size_t(p.first) << 32) + size_t(p.second);
+		uint64_t h = (uint64_t(p.first) << 32) + uint64_t(p.second);
 		h *= 1231231557ull; // "random" uneven integer
 		h ^= (h >> 32);
 		return h;
diff --git a/src/polyfem/utils/svd/Tools.h b/src/polyfem/utils/svd/Tools.h
index d90394d..25e725a 100644
--- a/src/polyfem/utils/svd/Tools.h
+++ b/src/polyfem/utils/svd/Tools.h
@@ -48,7 +48,7 @@ Sample usage:
 #include <Eigen/SVD>
 #pragma GCC diagnostic pop
 
-#if !defined(__APPLE__) || defined(__i386__) || defined(__x86_64__)
+#if defined(__i386__) || defined(__x86_64__) || defined(_M_X64) || defined(_M_IX86)
 #include <mmintrin.h>
 #include <xmmintrin.h>
 #elif defined(__ARM_NEON) || defined(__ARM_NEON__)
@@ -78,10 +78,12 @@ namespace JIXIE
 		inline float approx_rsqrt(float a)
 		{
 			// return 1.0f / std::sqrt(a);
-#if !defined(__APPLE__) || defined(__i386__) || defined(__x86_64__)
+#if defined(__i386__) || defined(__x86_64__) || defined(_M_X64) || defined(_M_IX86)
 			return _mm_cvtss_f32(_mm_rsqrt_ss(_mm_set_ss(a)));
-#else
+#elif defined(__ARM_NEON) || defined(__ARM_NEON__)
 			return vgetq_lane_f32(vrsqrteq_f32(vld1q_dup_f32(&a)), 0);
+#else
+			return 1.0f / std::sqrt(a);
 #endif
 		}
 
diff --git a/src/polyfem/varforms/NonlinearElasticVarForm.cpp b/src/polyfem/varforms/NonlinearElasticVarForm.cpp
index 98ceba6..4f3ebb4 100644
--- a/src/polyfem/varforms/NonlinearElasticVarForm.cpp
+++ b/src/polyfem/varforms/NonlinearElasticVarForm.cpp
@@ -1,3 +1,4 @@
+#include "trace.hpp"
 #include "NonlinearElasticVarForm.hpp"
 
 #include <polyfem/assembler/AssemblerUtils.hpp>
@@ -823,6 +824,7 @@ namespace polyfem::varform
 			return;
 		}
 		init_solve(sol, t0 + dt, initial_condition_override);
+        playground_ordering(space_.space_in_node_to_node.data(), space_.space_in_node_to_node.size());
 		if (post_step)
 			post_step(0, sol);
 
@@ -857,7 +859,18 @@ namespace polyfem::varform
 
 			{
 				POLYFEM_SCOPED_TIMER(forward_solve_time);
-				solve_tensor_nonlinear(t, sol, true);
+                playground_begin(t);
+                try
+                {
+                    solve_tensor_nonlinear(t, sol, true);
+                }
+                catch (const std::exception &error)
+                {
+                    playground_status(NAN, false, error.what());
+                    playground_step(t, sol.data(), sol.size());
+                    throw;
+                }
+                playground_step(t, sol.data(), sol.size());
 			}
 			if (post_step)
 				post_step(t, sol);
`,mi=`diff --git a/src/polysolve/nonlinear/Problem.hpp b/src/polysolve/nonlinear/Problem.hpp
index cad6a07..2932aed 100644
--- a/src/polysolve/nonlinear/Problem.hpp
+++ b/src/polysolve/nonlinear/Problem.hpp
@@ -32,6 +32,9 @@ namespace polysolve::nonlinear
         Problem() {}
         virtual ~Problem() = default;
 
+        // Lift optimizer coordinates to the complete nodal field for inspection.
+        virtual TVector playground_field(const TVector &x) const { return x; }
+
         virtual bool is_residual() const { return false; }
 
         /// @brief Number of scalar components per node (e.g., 1 for scalar problems,
diff --git a/src/polysolve/nonlinear/Solver.cpp b/src/polysolve/nonlinear/Solver.cpp
index a53cd1b..9121011 100644
--- a/src/polysolve/nonlinear/Solver.cpp
+++ b/src/polysolve/nonlinear/Solver.cpp
@@ -1,3 +1,4 @@
+#include "trace.hpp"
 
 #include "Solver.hpp"
 
@@ -582,6 +583,9 @@ namespace polysolve::nonlinear
         const double tot_time = stop_watch ? stop_watch->getElapsedTimeInSec() : 0;
         const bool succeeded = m_status == Status::GradNormTolerance || m_status == Status::RelGradNormTolerance
                                || (allow_non_grad_convergence && is_converged_status(m_status));
+        TVector terminal_grad;
+        objFunc.gradient(x, terminal_grad);
+        playground_status(terminal_grad.lpNorm<Eigen::Infinity>(), succeeded, status_message(m_status).data());
         const auto finished_level = succeeded ? spdlog::level::info : spdlog::level::err;
         if (m_logger.should_log(finished_level))
             m_logger.log(
diff --git a/src/polysolve/nonlinear/line_search/Backtracking.cpp b/src/polysolve/nonlinear/line_search/Backtracking.cpp
index 95d8ab6..3c014c3 100644
--- a/src/polysolve/nonlinear/line_search/Backtracking.cpp
+++ b/src/polysolve/nonlinear/line_search/Backtracking.cpp
@@ -1,3 +1,4 @@
+#include "trace.hpp"
 #include "Backtracking.hpp"
 
 #include <polysolve/Utils.hpp>
@@ -38,11 +39,13 @@ namespace polysolve::nonlinear::line_search
             catch (const std::runtime_error &e)
             {
                 m_logger.warn("Failed to take step due to \\"{}\\", reduce step size...", e.what());
+                playground_trial(step_size, false, "constraint update", NAN);
                 continue;
             }
 
             if (!objFunc.is_step_valid(x, new_x))
             {
+                playground_trial(step_size, false, "invalid", NAN);
                 continue;
             }
 
@@ -50,6 +53,7 @@ namespace polysolve::nonlinear::line_search
 
             if (!std::isfinite(new_energy))
             {
+                playground_trial(step_size, false, "nonfinite energy", NAN);
                 continue;
             }
 
@@ -58,8 +62,10 @@ namespace polysolve::nonlinear::line_search
 
             if (criteria(delta_x, objFunc, use_grad_norm, old_energy, old_grad, new_x, new_energy, step_size))
             {
+                playground_trial(step_size, true, "accepted", new_energy);
                 break; // found a good step size
             }
+            playground_trial(step_size, false, "insufficient decrease", new_energy);
         }
 
         return step_size;
diff --git a/src/polysolve/nonlinear/line_search/LineSearch.cpp b/src/polysolve/nonlinear/line_search/LineSearch.cpp
index f6951fc..520762a 100644
--- a/src/polysolve/nonlinear/line_search/LineSearch.cpp
+++ b/src/polysolve/nonlinear/line_search/LineSearch.cpp
@@ -1,3 +1,4 @@
+#include "trace.hpp"
 #include "LineSearch.hpp"
 
 #include "Armijo.hpp"
@@ -96,6 +97,12 @@ namespace polysolve::nonlinear::line_search
             }
 
             objFunc.gradient(x, initial_grad);
+            const TVector full = objFunc.playground_field(x);
+            // Recover only the linear part of an affine constrained lift.
+            const TVector direction = objFunc.playground_field(delta_x)
+                - objFunc.playground_field(TVector::Zero(x.size()));
+            playground_iteration(full.data(), direction.data(), full.size(), initial_energy,
+                                 initial_grad.lpNorm<Eigen::Infinity>(), initial_grad.dot(delta_x));
             if (!initial_grad.array().isFinite().all())
             {
                 m_logger.error("Original gradient in line search is nan!");
@@ -140,7 +147,10 @@ namespace polysolve::nonlinear::line_search
         const double collision_free_step_size = step_size;
 
         if (objFunc.grad_norm(initial_grad, norm_type) < 1e-30)
+        {
+            playground_trial(step_size, true, "stationary", NaN);
             return step_size;
+        }
 
         // TODO: Fix this
         const bool use_grad_norm = objFunc.grad_norm(initial_grad, norm_type) < use_grad_norm_tol * objFunc.grad_norm_rescaling(norm_type);
@@ -208,6 +218,7 @@ namespace polysolve::nonlinear::line_search
         {
             if (!objFunc.is_step_valid(x, new_x) || !std::isfinite(objFunc(new_x)))
             {
+                playground_trial(step_size, false, "invalid or nonfinite", NaN);
                 step_size *= rate;
                 new_x = x + step_size * delta_x;
             }
@@ -241,6 +252,8 @@ namespace polysolve::nonlinear::line_search
 
         // Find step that is collision free
         double max_step_size = objFunc.max_step_size(x, m_trial_x);
+        if (max_step_size < 1)
+            playground_trial(step_size, false, "CCD bound", NaN);
         if (max_step_size == 0)
         {
             m_logger.log(is_final_strategy ? spdlog::level::err : spdlog::level::debug,
@@ -254,10 +267,11 @@ namespace polysolve::nonlinear::line_search
         if (max_step_size != 1)
         {
             // #pragma STDC FENV_ACCESS ON
-            const int current_round = std::fegetround();
-            std::fesetround(FE_DOWNWARD);
-            step_size *= max_step_size; // TODO: check me if correct
-            std::fesetround(current_round);
+            // WASM fixes rounding to nearest. For this positive product,
+            // fused multiply-add reveals whether rounding exceeded the bound.
+            const double rounded = step_size * max_step_size;
+            const double error = std::fma(step_size, max_step_size, -rounded);
+            step_size = error < 0 ? std::nextafter(rounded, 0.0) : rounded;
         }
 
         return step_size;
`,gi=`// Freestanding 2D IPC kernel. The host supplies validated topology and collects
// immutable trace snapshots at Newton, line-search, and time-step boundaries.
#include <stddef.h>

#define MAX_VERTICES 24
#define MAX_DOF (2 * MAX_VERTICES)
#define MAX_ELEMENTS 40
#define MAX_CANDIDATES (MAX_VERTICES * 3 * MAX_ELEMENTS)
#define IMPORT(name) __attribute__((import_module("env"), import_name(name)))
#define EXPORT(name) __attribute__((export_name(name)))

extern double host_log(double) IMPORT("log");
extern double host_hypot(double, double) IMPORT("hypot");
extern void trace_iteration(double *, double *, double, double, double, double) IMPORT("iteration");
extern void trace_trial(double, int, double) IMPORT("trial");
extern void trace_step(double *, double *, int, double, int) IMPORT("step");

enum Result { CONVERGED, NONFINITE, NEWTON_LIMIT, FACTORIZATION, NOT_DESCENT, SEARCH_LIMIT };
enum Trial { ACCEPTED, INVERSION, GROUND, CONTACT, DECREASE };

typedef struct {
  double area, det, gx[3], gy[3];
  int ids[3], dofs[6];
} Element;
static Element elements[MAX_ELEMENTS];
static int candidates[MAX_CANDIDATES][3], free_dofs[MAX_DOF];
static double position[MAX_DOF], velocity[MAX_DOF], mass[MAX_VERTICES], prediction[MAX_DOF];
static double gradient[MAX_DOF], hessian[MAX_DOF][MAX_DOF], direction[MAX_DOF];
static int ndof, nfree, nelements, ncandidates;
static double dt, young, poisson, gravity, ground, dhat, kappa, tolerance, armijo, shrink;
static int collision, max_newton, max_trials;

EXPORT("configure")
int configure(int vertices, int nf, int ne, int nc, double h, double E, double nu, double grav,
              double ground_y, double dh, double stiffness, double tol, double decrease, double factor,
              int contacts, int iterations, int trials) {
  if (vertices < 1 || vertices > MAX_VERTICES || nf < 0 || nf > 2 * vertices || ne < 1 ||
      ne > MAX_ELEMENTS || nc < 0 || nc > MAX_CANDIDATES)
    return 0;
  ndof = vertices * 2;
  nfree = nf;
  nelements = ne;
  ncandidates = nc;
  dt = h;
  young = E;
  poisson = nu;
  gravity = grav;
  ground = ground_y;
  dhat = dh;
  kappa = stiffness;
  tolerance = tol;
  armijo = decrease;
  shrink = factor;
  collision = contacts;
  max_newton = iterations;
  max_trials = trials;
  return 1;
}

// Input buffers are fixed-size module memory. Each instance holds one scene.
EXPORT("positions") double *positions(void) { return position; }
EXPORT("velocities") double *velocities(void) { return velocity; }
EXPORT("masses") double *masses(void) { return mass; }
EXPORT("free_indices") int *free_indices(void) { return free_dofs; }
EXPORT("contact_indices") int *contact_indices(void) { return &candidates[0][0]; }
EXPORT("set_element")
void set_element(int i, int a, int b, int c, double area, double det, double gx0, double gx1, double gx2,
                 double gy0, double gy1, double gy2) {
  if ((unsigned)i >= (unsigned)nelements)
    return;
  elements[i] = (Element){area,
                          det,
                          {gx0, gx1, gx2},
                          {gy0, gy1, gy2},
                          {a, b, c},
                          {2 * a, 2 * a + 1, 2 * b, 2 * b + 1, 2 * c, 2 * c + 1}};
}
static double cross(double a, double b, double c, double d) { return a * d - b * c; }
static double min(double a, double b) { return a < b ? a : b; }
static double max(double a, double b) { return a > b ? a : b; }
static double clamp01(double a) { return max(0, min(1, a)); }
static double area2(const double *x, int a, int b, int c) {
  return cross(x[2 * b] - x[2 * a], x[2 * b + 1] - x[2 * a + 1], x[2 * c] - x[2 * a],
               x[2 * c + 1] - x[2 * a + 1]);
}

typedef struct {
  double energy, d1, d2;
} Barrier;
extern double ipc_barrier_value(double s);
extern double ipc_barrier_first(double s);
extern double ipc_barrier_second(double s);
static Barrier barrier(double q, double h2, double stiffness) {
  const double s = q / h2;
  return (Barrier){(stiffness * h2) * ipc_barrier_value(s), stiffness * ipc_barrier_first(s),
                   (stiffness / h2) * ipc_barrier_second(s)};
}

static double elastic_energy(const double *x, const Element *e, double mu, double lambda,
                             int derivatives) {
  double a = 0, b = 0, c = 0, d = 0;
  const int *dofs = e->dofs;
  for (int i = 1; i < 3; i++) {
    double edge_x = x[dofs[2 * i]] - x[dofs[0]], edge_y = x[dofs[2 * i + 1]] - x[dofs[1]];
    a += edge_x * e->gx[i];
    b += edge_x * e->gy[i];
    c += edge_y * e->gx[i];
    d += edge_y * e->gy[i];
  }
  double J = a * d - b * c;
  if (!(J > 0))
    return __builtin_inf();
  double logJ = host_log(J), w = e->area * dt * dt;
  double shear = 0.5 * ((a - d) * (a - d) + (b + c) * (b + c));
  double energy = w * (mu * (shear + (J - 1 - logJ)) + 0.5 * lambda * logJ * logJ);
  if (!derivatives)
    return energy;
  double L = (lambda * logJ - mu) / J, L2 = (lambda + mu - lambda * logJ) / (J * J), dJ[6];
  for (int i = 0; i < 3; i++) {
    dJ[2 * i] = d * e->gx[i] - c * e->gy[i];
    dJ[2 * i + 1] = a * e->gy[i] - b * e->gx[i];
  }
  for (int r = 0; r < 6; r++) {
    int i = r / 2, y = r % 2;
    double Fgrad = y ? c * e->gx[i] + d * e->gy[i] : a * e->gx[i] + b * e->gy[i];
    gradient[dofs[r]] += w * (mu * Fgrad + L * dJ[r]);
    for (int s = 0; s < 6; s++) {
      int j = s / 2;
      double material = y == s % 2 ? mu * (e->gx[i] * e->gx[j] + e->gy[i] * e->gy[j])
                                   : L * (y ? -1 : 1) * cross(e->gx[i], e->gy[i], e->gx[j], e->gy[j]);
      hessian[dofs[r]][dofs[s]] += w * (material + L2 * dJ[r] * dJ[s]);
    }
  }
  return energy;
}

static double contact_energy(const double *x, const int *ids, double h2, double stiffness,
                             int derivatives) {
  int v = ids[0], a = ids[1], b = ids[2];
  double ex = x[2 * b] - x[2 * a], ey = x[2 * b + 1] - x[2 * a + 1];
  double ax = x[2 * v] - x[2 * a], ay = x[2 * v + 1] - x[2 * a + 1], len = ex * ex + ey * ey;
  double t = len ? clamp01((ax * ex + ay * ey) / len) : 0, rx = ax - t * ex, ry = ay - t * ey,
         q = rx * rx + ry * ry;
  if (q >= h2)
    return 0;
  if (!(q > 0))
    return __builtin_inf();
  Barrier B = barrier(q, h2, stiffness);
  if (!derivatives)
    return B.energy;
  int coords[] = {2 * v, 2 * v + 1, 2 * a, 2 * a + 1, 2 * b, 2 * b + 1};
  double weights[] = {1, t - 1, -t}, slopes[] = {0, 1, -1}, dq[6], mixed[6];
  for (int i = 0; i < 3; i++) {
    dq[2 * i] = 2 * weights[i] * rx;
    dq[2 * i + 1] = 2 * weights[i] * ry;
    mixed[2 * i] = 2 * (slopes[i] * rx - weights[i] * ex);
    mixed[2 * i + 1] = 2 * (slopes[i] * ry - weights[i] * ey);
  }
  for (int r = 0; r < 6; r++) {
    gradient[coords[r]] += B.d1 * dq[r];
    for (int s = 0; s < 6; s++) {
      double isotropic = (r % 2 == s % 2) ? 2 * weights[r / 2] * weights[s / 2] : 0;
      double curv = isotropic - (t > 0 && t < 1 ? (mixed[r] * mixed[s]) / (2 * len) : 0);
      hessian[coords[r]][coords[s]] += B.d2 * dq[r] * dq[s] + B.d1 * curv;
    }
  }
  return B.energy;
}

static double evaluate(const double *x, int derivatives) {
  double energy = 0;
  for (int i = 0; i < ndof; i++) {
    double m = mass[i / 2], delta = x[i] - prediction[i];
    energy += 0.5 * m * delta * delta;
    if (derivatives) {
      gradient[i] = m * delta;
      for (int j = 0; j < ndof; j++)
        hessian[i][j] = (j == i) ? m : 0;
    }
  }
  double mu = young / (2 * (1 + poisson)), lambda = (2 * mu * poisson) / (1 - 2 * poisson);
  for (int i = 0; i < nelements; i++)
    energy += elastic_energy(x, &elements[i], mu, lambda, derivatives);
  if (!collision)
    return energy;
  double h2 = dhat * dhat, stiffness = kappa * dt * dt;
  for (int i = 1; i < ndof; i += 2) {
    double gap = x[i] - ground;
    if (!(gap > 0))
      return __builtin_inf();
    if (gap >= dhat)
      continue;
    Barrier b = barrier(gap * gap, h2, stiffness);
    energy += b.energy;
    if (derivatives) {
      gradient[i] += 2 * gap * b.d1;
      hessian[i][i] += 4 * gap * gap * b.d2 + 2 * b.d1;
    }
  }
  for (int i = 0; i < ncandidates; i++)
    energy += contact_energy(x, candidates[i], h2, stiffness, derivatives);
  return energy;
}

// Conservative advancement bounds how far a point may travel relative to a
// moving segment. An exhausted bound rejects the candidate Newton trial.
static int trajectory_clear(const double *x, const double *dx, double alpha, const int *ids) {
  int p = 2 * ids[0], a = 2 * ids[1], b = 2 * ids[2];
  double vax = dx[a] - dx[p], vay = dx[a + 1] - dx[p + 1], vbx = dx[b] - dx[p],
         vby = dx[b + 1] - dx[p + 1];
  double speed = max(host_hypot(vax, vay), host_hypot(vbx, vby)), time = 0;
  if (!speed)
    return 1;
  for (int k = 0; k < 64; k++) {
    double ax = x[a] - x[p] + time * vax, ay = x[a + 1] - x[p + 1] + time * vay;
    double bx = x[b] - x[p] + time * vbx, by = x[b + 1] - x[p + 1] + time * vby;
    double ex = bx - ax, ey = by - ay, l2 = ex * ex + ey * ey;
    double t = l2 ? clamp01(-(ax * ex + ay * ey) / l2) : 0;
    double gap = host_hypot(ax + t * ex, ay + t * ey), safe = (0.9 * gap) / speed;
    if (safe >= alpha - time)
      return 1;
    if (time + safe <= time)
      return 0;
    time += safe;
  }
  return 0;
}

static int path_obstruction(const double *x, const double *dx, double alpha) {
  for (int i = 0; i < nelements; i++) {
    Element *e = &elements[i];
    int a = e->ids[0], b = e->ids[1], c = e->ids[2];
    double C = area2(x, a, b, c) / e->det, A = area2(dx, a, b, c) / e->det;
    double B = (cross(dx[2 * b] - dx[2 * a], dx[2 * b + 1] - dx[2 * a + 1], x[2 * c] - x[2 * a],
                      x[2 * c + 1] - x[2 * a + 1]) +
                cross(x[2 * b] - x[2 * a], x[2 * b + 1] - x[2 * a + 1], dx[2 * c] - dx[2 * a],
                      dx[2 * c + 1] - dx[2 * a + 1])) /
               e->det;
    double t = A > 0 ? max(0, min(alpha, -B / (2 * A))) : alpha;
    if (C + t * (B + t * A) <= 1e-10)
      return INVERSION;
  }
  if (!collision)
    return ACCEPTED;
  for (int i = 1; i < ndof; i += 2)
    if (x[i] + alpha * dx[i] <= ground)
      return GROUND;
  for (int i = 0; i < ncandidates; i++)
    if (!trajectory_clear(x, dx, alpha, candidates[i]))
      return CONTACT;
  return ACCEPTED;
}

static int newton_direction(double *shift) {
  double scale = 1, L[MAX_DOF][MAX_DOF], y[MAX_DOF];
  for (int i = 0; i < nfree; i++)
    scale = max(scale, __builtin_fabs(hessian[free_dofs[i]][free_dofs[i]]));
  *shift = 0;
  for (int attempt = 0; attempt < 20; attempt++) {
    int ok = 1;
    for (int i = 0; i < nfree && ok; i++)
      for (int j = 0; j <= i; j++) {
        double val = hessian[free_dofs[i]][free_dofs[j]];
        for (int k = 0; k < j; k++)
          val -= L[i][k] * L[j][k];
        if (i == j) {
          val += *shift;
          if (!(val > 0) || !__builtin_isfinite(val)) {
            ok = 0;
            break;
          }
          L[i][j] = __builtin_sqrt(val);
        } else
          L[i][j] = val / L[j][j];
      }
    if (!ok) {
      *shift = *shift ? *shift * 10 : scale * 1e-8;
      continue;
    }
    for (int i = 0; i < ndof; i++)
      direction[i] = 0;
    for (int i = 0; i < nfree; i++) {
      double v = -gradient[free_dofs[i]];
      for (int j = 0; j < i; j++)
        v -= L[i][j] * y[j];
      y[i] = v / L[i][i];
    }
    for (int i = nfree - 1; i >= 0; i--) {
      double v = y[i];
      for (int j = i + 1; j < nfree; j++)
        v -= L[j][i] * direction[free_dofs[j]];
      direction[free_dofs[i]] = v / L[i][i];
    }
    return 1;
  }
  return 0;
}

// The upstream backtracking routine calls these adapters on each proposed trial.
// The position buffer remains at the current Newton iterate until acceptance.
double trial_energy(const double *candidate) { return evaluate(candidate, 0); }
int trial_valid(double alpha) { return path_obstruction(position, direction, alpha); }

void record_trial(double alpha, int accepted, int obstruction, double energy) {
  trace_trial(alpha, accepted ? ACCEPTED : (obstruction ? obstruction : DECREASE), energy);
}

extern double polysolve_backtrack(const double *x, const double *dir, int n, double slope,
                                 double energy, double armijo_coefficient, double factor, int trials);

static int solve_step(double *x, double *residual) {
  for (int i = 0; i < ndof; i++)
    prediction[i] = x[i];
  for (int k = 0; k < nfree; k++) {
    int i = free_dofs[k];
    prediction[i] += dt * velocity[i] - (i % 2 ? dt * dt * gravity : 0);
  }
  for (int it = 0; it <= max_newton; it++) {
    double energy = evaluate(x, 1);
    if (!__builtin_isfinite(energy)) {
      *residual = __builtin_nan("");
      return NONFINITE;
    }
    *residual = 0;
    for (int k = 0; k < nfree; k++)
      *residual = max(*residual, __builtin_fabs(gradient[free_dofs[k]]));
    if (*residual <= tolerance)
      return CONVERGED;
    if (it == max_newton)
      return NEWTON_LIMIT;
    double shift;
    if (!newton_direction(&shift))
      return FACTORIZATION;
    double slope = 0;
    for (int i = 0; i < ndof; i++)
      slope += gradient[i] * direction[i];
    if (!__builtin_isfinite(slope) || slope >= 0)
      return NOT_DESCENT;
    trace_iteration(x, direction, energy, *residual, shift, slope);
    const double alpha = polysolve_backtrack(x, direction, ndof, slope, energy, armijo, shrink, max_trials);
    if (!(alpha > 0))
      return SEARCH_LIMIT;
    for (int i = 0; i < ndof; i++)
      x[i] += alpha * direction[i];
  }
  return NEWTON_LIMIT;
}

EXPORT("solve") void solve(int steps) {
  double previous[MAX_DOF];
  for (int s = 0; s < steps; s++) {
    for (int i = 0; i < ndof; i++)
      previous[i] = position[i];
    double residual;
    int status = solve_step(position, &residual);
    if (!status)
      for (int i = 0; i < ndof; i++)
        velocity[i] = (position[i] - previous[i]) / dt;
    trace_step(position, velocity, status, residual, s + 1);
    if (status)
      return;
  }
}
`,yi=`template <typename T> IPC_TOOLKIT_HOST_DEVICE T barrier(const T d, const T dhat)
{
    using namespace ipc::numext; // log
    // b(d) = -(d-d̂)²ln(d / d̂)
    return select_lazy(
        d <= T(0), [&] { return infinity<T>(); }, //
        d < dhat, [&] { return -sqr(d - dhat) * log(d / dhat); },
        [&] { return T(0); });
}

template <typename T>
IPC_TOOLKIT_HOST_DEVICE T barrier_first_derivative(const T d, const T dhat)
{
    using namespace ipc::numext; // log
    // b(d) = -(d - d̂)²ln(d / d̂)
    // b'(d) = -2(d - d̂)ln(d / d̂) - (d-d̂)²(1 / d)
    //       = (d - d̂) * (-2ln(d/d̂) - (d - d̂) / d)
    //       = (d̂ - d) * (2ln(d/d̂) - d̂/d + 1)
    return select_lazy(
        d <= T(0), [&] { return T(0); }, //
        d < dhat,
        [&] { return (dhat - d) * (2 * log(d / dhat) - dhat / d + 1); },
        [&] { return T(0); });
}

template <typename T>
IPC_TOOLKIT_HOST_DEVICE T barrier_second_derivative(const T d, const T dhat)
{
    using namespace ipc::numext; // log
    return select_lazy(
        d <= T(0), [&] { return T(0); }, //
        d < dhat,
        [&] {
            const T dhat_d = dhat / d;
            return (dhat_d + 2) * dhat_d - 2 * log(d / dhat) - 3;
        },
        [&] { return T(0); });
}
`,vi=`// Adapted from PolySolve Backtracking::compute_descent_step_size and Armijo::criteria
// at 2c110641. Keep the step update, energy test and their operation order.
// Replace Eigen vectors, objective interface, exceptions and logging with bounded
// arrays and a trace callback. The full PolyFEM backend uses its own upstream driver.
extern "C" int trial_valid(double);
extern "C" double trial_energy(const double *);
extern "C" void record_trial(double, int, int, double);

extern "C" double polysolve_backtrack(const double *x, const double *direction, int n,
    double slope, double old_energy, double c, double step_ratio, int trial_limit)
{
    if (n < 1 || n > 48) return 0;
    double candidate[48];
    const double armijo_criteria = c * slope;
    double step_size = 1;
    for (int i = 0; i < trial_limit; step_size *= step_ratio, ++i) {
        const int obstruction = trial_valid(step_size);
        if (obstruction) {
            record_trial(step_size, false, obstruction, __builtin_nan(""));
            continue;
        }
        for (int j = 0; j < n; ++j) candidate[j] = x[j] + step_size * direction[j];
        const double new_energy = trial_energy(candidate);
        const bool accepted = __builtin_isfinite(new_energy)
            && new_energy <= old_energy + step_size * armijo_criteria;
        record_trial(step_size, accepted, 0, new_energy);
        if (accepted) return step_size;
    }
    return 0;
}
`,bi=`// Scheduling adapter for a single Web Worker. Pinned upstream kernels see one
// unsplit range and at most one thread-local accumulator.
#pragma once
#include <algorithm>
#include <cstddef>
#include <functional>
#include <optional>
#include <type_traits>
#include <utility>
namespace tbb {
struct split {};
struct auto_partitioner {};
struct affinity_partitioner {};
struct simple_partitioner {};
template<class I> struct blocked_range {
    I first, last;
    blocked_range(I first, I last, std::size_t = 1) : first(first), last(last) {}
    I begin() const { return first; }
    I end() const { return last; }
    bool empty() const { return !(first < last); }
    std::size_t size() const { return last - first; }
};
template<class I> struct blocked_range2d {
    blocked_range<I> r, c;
    blocked_range2d(I a, I b, I d, I e) : r(a,b), c(d,e) {}
    const auto& rows() const { return r; }
    const auto& cols() const { return c; }
    bool empty() const { return r.empty() || c.empty(); }
};
template<class I, class F> void parallel_for(I a, I b, F&& f) {
    for (; a < b; ++a) f(a);
}
template<class R, class F, class... P>
auto parallel_for(const R& r, F&& f, const P&...) -> decltype(r.empty(), void()) {
    if (!r.empty()) f(r);
}
template<class R, class V, class Body, class Join, class... P>
V parallel_reduce(const R& r, V init, Body&& body, Join&&, const P&...) {
    return r.empty() ? init : body(r, std::move(init));
}
template<class R, class Body> void parallel_reduce(const R& r, Body& b) {
    if (!r.empty()) b(r);
}
template<class I, class F> void parallel_for_each(I a, I b, F f) { std::for_each(a,b,f); }
template<class... A> void parallel_sort(A&&... args) { std::sort(std::forward<A>(args)...); }

template<class T> class enumerable_thread_specific {
    std::function<T()> create;
    std::optional<T> data;
public:
    using value_type = T;
    using iterator = T*;
    using const_iterator = const T*;
    enumerable_thread_specific() : create([]{ return T(); }) {}
    explicit enumerable_thread_specific(const T& initial) : create([initial]{ return initial; }) {}
    template<class F, typename = std::enable_if_t<std::is_invocable_r_v<T, F>>>
    explicit enumerable_thread_specific(F f) : create(std::move(f)) {}
    template<class A, class B, class... Args>
    enumerable_thread_specific(A a, B b, Args... args) : create([=]{ return T(a,b,args...); }) {}
    T& local() { if (!data) data.emplace(create()); return *data; }
    T& local(bool& exists) { exists = bool(data); return local(); }
    bool empty() const { return !data; }
    std::size_t size() const { return data ? 1 : 0; }
    T* begin() { return data ? &*data : nullptr; }
    T* end() { return data ? &*data+1 : nullptr; }
    const T* begin() const { return data ? &*data : nullptr; }
    const T* end() const { return data ? &*data+1 : nullptr; }
    auto cbegin() const { return begin(); }
    auto cend() const { return end(); }
    template<class F> T combine(F&&) const { return data ? *data : create(); }
    void clear() { data.reset(); }
};
template<class T> using combinable = enumerable_thread_specific<T>;
struct global_control {
    enum parameter {max_allowed_parallelism};
    global_control(parameter,std::size_t) {}
    static std::size_t active_value(parameter) { return 1; }
};
namespace info { inline int default_concurrency() { return 1; } }
namespace this_task_arena {
    inline int max_concurrency() { return 1; }
    inline int current_thread_index() { return 0; }
}
struct task_arena {
    static constexpr int automatic = -1, not_initialized = -2;
    explicit task_arena(int = automatic) {}
    template<class F> decltype(auto) execute(F&& f) { return f(); }
    void initialize() {}
    void terminate() {}
    int max_concurrency() const { return 1; }
};
struct task_scheduler_observer {
    task_scheduler_observer() = default;
    explicit task_scheduler_observer(task_arena&) {}
    virtual ~task_scheduler_observer() = default;
    virtual void on_scheduler_entry(bool) {}
    virtual void on_scheduler_exit(bool) {}
    void observe(bool = true) {}
};
namespace task_scheduler_init { inline int default_num_threads() { return 1; } }
}
`,_i=`MIT License

Copyright (c) 2020–2025 Zachary Ferguson

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`,xi=`MIT License

Copyright (c) 2020 polyfem

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`,gt="https://github.com/polyfem/polyfem/blob/"+vn.revision,Vt="https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862",wi="https://github.com/ipc-sim/ipc-toolkit/blob/dff05854d74617f1e21ccb2bb321c45d7b4c6802",yt="https://github.com/lemma-farm/paraweb/tree/main/paraweb",Ei=import.meta.url,Ti=new URL("../polyfem-engine/THIRD-PARTY-NOTICES.txt",Ei);function Ai(e){e.innerHTML=`<article class="source-notes">
    <h2>C/C++ source</h2>
    <h3>PolyFEM reference solver</h3>
    <p>The PolyFEM backend cross-compiles the upstream C++ solver at <code>76205bfd</code> with Emscripten. PolyFEM assembles the P1 neo-Hookean material and advances it with implicit Euler. IPC Toolkit builds its collision set and evaluates contact. PolySolve computes the sparse Newton update and runs its line search. The playground supplies the scene as native input files in browser memory. <a href="${gt}/src/polyfem/assembler/NeoHookeanElasticity.cpp">Material</a> · <a href="${gt}/src/polyfem/time_integrator/ImplicitEuler.cpp">Time integrator</a> · <a href="${gt}/src/polyfem/solver/forms/BarrierContactForm.cpp">Contact</a> · <a href="${Vt}/src/polysolve/nonlinear/line_search/LineSearch.cpp">Line search</a></p>
    <p>We compile for one worker with Eigen’s SparseLU and disable Python, shape optimization and optional desktop linear solvers. Our adapter executes parallel loops serially. Fixed-width integers replace platform-dependent integer sizes. For a collision-limited step, PolySolve on desktop rounds the step bound downward. WebAssembly has fixed rounding, so the port uses a fused multiply-add to detect upward rounding and moves the result one representable value toward zero only when needed. The portable SVD path also avoids x86 instructions and floating-point exception flags. The trace hooks capture the upstream solver’s own vectors and decisions. <a href="${yt}/polyfem-wasm">Build and patches</a></p>
    <p>The editor writes one affine initial field per rest triangle, a table of prescribed displacements for fixed nodes, and a stationary obstacle edge for ground contact. We convert returned displacements to world positions in input-node order. When all nodes are fixed, the adapter returns that prescribed position at every step with zero velocities and zero Newton iterations.</p>
    <p><strong>PolyFEM (JavaScript)</strong> is a second link of the same upstream C++ objects, generated with Emscripten and Binaryen. <strong>Compare PolyFEM</strong> runs both versions on your scene and compares every recorded field, including failed steps. The first difference is displayed with its trace location. <a href="${yt}/polyfem-wasm/build-js.py">JavaScript link recipe</a> · <a href="${Ti.href}">Third-party notices</a></p>
    <h3>Compact C and JavaScript solvers</h3>
    <p>The compact WebAssembly backend compiles the original IPC Toolkit barrier energy and its first two derivatives at <code>dff05854</code>. A scalar adapter evaluates these on normalized squared distance and applies the contact stiffness. Our backtracking wrapper follows PolySolve’s step-length update and Armijo inequality. <a href="${wi}/src/ipc/barrier/barrier.cpp">Original barrier templates</a> · <a href="${Vt}/src/polysolve/nonlinear/line_search/Armijo.cpp">Original acceptance test</a></p>
    <p>We wrote the compact P1 assembly, pair enumeration, continuous collision check, dense shifted Cholesky solve, time-step loop and trace collection. The compact JavaScript implementation shares input preparation with compact C and computes its own updates. The compact and full solvers use different contact and Newton strategies, so their iteration histories can differ on the same scene.</p>
    <h3>Checks against desktop PolyFEM</h3>
    <p>We ran these scenes through the desktop executable and the upstream Wasm build with the same inputs. Across 29 time steps, the largest nodal coordinate difference was 2.22 × 10⁻¹⁶ mesh units. The solvers accepted the same number of Newton updates in every step, 83 in total. Each accepted step length agreed within 10⁻⁶. Open a scene to inspect its first Newton update. <a href="${yt}/tests/reference">Inputs and verification script</a></p>
    <table><thead><tr><th>Native reference scene</th><th>Steps</th><th>Accepted updates</th></tr></thead><tbody></tbody></table>
    <p><strong>Compare compact C and JS</strong> checks your scene’s complete numerical trace for exact equality, including coordinates, residuals, energies, Newton directions and line-search decisions.</p>
    <h3>Inspect the shipped source</h3>
    <label>File <select class="source-file"></select></label><pre tabindex="0"><code></code></pre>
  </article>`;const t=e.querySelector("tbody");for(const o of vn.cases){const l=t.insertRow(),s=document.createElement("a");s.href=gn({...o.scene,backend:"polyfem"},{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),s.textContent={"clamped-triangle":"Clamped triangle","ground-impact":"Ground impact","ccd-ground-impact":"Fast ground impact","interior-pin-and-detached-island":"Interior pin and detached triangle"}[o.id],l.insertCell().append(s),l.insertCell().textContent=o.scene.params.steps,l.insertCell().textContent=o.frames.reduce((p,d)=>p+(d.acceptedAlphas?.length??0),0)}const n={"trace.cpp · browser trace adapter":fi,"PolyFEM · complete source patch":hi,"PolySolve · complete source patch":mi,"solver.c · compact solver":gi,"IPC Toolkit · original barrier templates":yi,"backtracking.cpp · compact Armijo wrapper":vi,"serial.hpp · single-worker scheduling":bi,"IPC Toolkit · MIT license":_i,"PolySolve · MIT license":xi},i=e.querySelector(".source-file"),r=e.querySelector("pre code");for(const o of Object.keys(n))i.add(new Option(o,o));const a=()=>{r.textContent=n[i.value]};i.addEventListener("change",a),a()}const Si="#f7f9f4",Ge=1e8;function ki(e,t,n,i,r){const a=e.getContext("2d");let o=[0,.8],l=3.2,s=null,p=1;function d([u,h]){return[(u-o[0])*p+e.clientWidth/2,(o[1]-h)*p+e.clientHeight/2]}function v([u,h]){return[(u-e.clientWidth/2)/p+o[0],o[1]-(h-e.clientHeight/2)/p]}function y(u){const h=e.getBoundingClientRect();return v([u.clientX-h.left,u.clientY-h.top])}function g(u,h,m,A=1,S=[]){const[P,k]=d(u),[f,b]=d(h);a.beginPath(),a.moveTo(P,k),a.lineTo(f,b),a.strokeStyle=m,a.lineWidth=A,a.setLineDash(S),a.stroke(),a.setLineDash([])}function w(u,h,m){g(u,h,m,1.8);const[A,S]=d(u),[P,k]=d(h),f=Math.atan2(k-S,P-A),b=Math.min(9,Math.hypot(P-A,k-S)*.5);a.fillStyle=m,a.beginPath(),a.moveTo(P,k),a.lineTo(P-b*Math.cos(f-.45),k-b*Math.sin(f-.45)),a.lineTo(P-b*Math.cos(f+.45),k-b*Math.sin(f+.45)),a.fill()}function N(u,h,m,A,S=[]){a.strokeStyle=m,a.fillStyle=A,a.lineWidth=1.8,a.setLineDash(S);for(const P of h)a.beginPath(),P.forEach((k,f)=>{const[b,F]=d(u[k]);f===0?a.moveTo(b,F):a.lineTo(b,F)}),a.closePath(),a.fill(),a.stroke();a.setLineDash([])}function x(u,h){return v(In(d(u.initial[h]),u.velocities[h],u.velocityMultiplier??1,e.clientWidth,e.clientHeight))}function H(){const{scene:u,result:h,mode:m,paths:A}=t();let S=[...u.rest,...u.initial];if(m==="replay"&&h)for(const F of h.steps)S=S.concat(F.positions);for(const F of A)S=S.concat(F.start,F.end,F.extension??[]);let P=1/0,k=-1/0,f=1/0,b=-1/0;for(const[F,C]of S.length?S:[[-1,0],[1,1]])P=Math.min(P,F),k=Math.max(k,F),f=Math.min(f,C),b=Math.max(b,C);u.params.collision&&(f=Math.min(f,u.params.groundY)),o=[(P+k)/2,(f+b)/2],l=Math.max(1.7,(k-P)*1.32,(b-f)*1.32*e.clientWidth/Math.max(1,e.clientHeight)),E()}function E(){const{scene:u,mode:h,selected:m,picks:A,points:S,paths:P}=t(),k=e.clientWidth,f=e.clientHeight;if(!k||!f)return;const b=Math.min(window.devicePixelRatio||1,2);(e.width!==Math.round(k*b)||e.height!==Math.round(f*b))&&(e.width=Math.round(k*b),e.height=Math.round(f*b)),a.setTransform(b,0,0,b,0,0),a.fillStyle=Si,a.fillRect(0,0,k,f),p=k/l;const F=65/p,C=10**Math.floor(Math.log10(F)),D=[1,2,5,10].find(I=>I*C>=F)*C,J=o[0]-l/2,Z=o[0]+l/2,$=o[1]-f/(2*p),q=o[1]+f/(2*p);a.font="11px ui-monospace, monospace",a.fillStyle="#748783";for(let I=Math.ceil(J/D);I<=Math.floor(Z/D);I++){const M=I*D;g([M,$],[M,q],I===0?"#b8c8bf":"#dae3da"),a.fillText(String(+M.toPrecision(4)),d([M,$])[0]+3,f-6)}for(let I=Math.ceil($/D);I<=Math.floor(q/D);I++){const M=I*D;g([J,M],[Z,M],I===0?"#b8c8bf":"#dae3da"),a.fillText(String(+M.toPrecision(4)),5,d([J,M])[1]-3)}if(u.params.collision){const I=d([0,u.params.groundY])[1];a.fillStyle="rgba(125,133,98,.1)",a.fillRect(0,I,k,f-I),g([J,u.params.groundY],[Z,u.params.groundY],"#707b58",2,[5,4])}h!=="rest"&&h!=="replay"&&N(u.rest,u.triangles,"#899f97","transparent",[5,4]),N(S,u.triangles,"#23756a","#5aa89a38");for(const{start:I,end:M,extension:B}of P)I.forEach((U,ue)=>{B&&g(M[ue],B[ue],"#ad9bb1",1.4),g(U,M[ue],"#754582",2)});if(h==="rest"&&A.length){const I=A.map(M=>Array.isArray(M)?M:u.rest[M]);I.length===2&&g(I[0],I[1],"#b05a32",2,[4,3]);for(const M of I){const[B,U]=d(M);a.beginPath(),a.arc(B,U,7,0,Math.PI*2),a.strokeStyle="#ac4f2e",a.lineWidth=2,a.stroke(),a.fillStyle="#ffe2bd",a.fill()}}S.forEach((I,M)=>{const[B,U]=d(I),ue=M===m&&h!=="replay";if(a.beginPath(),a.arc(B,U,ue||A.includes(M)?7:4.7,0,2*Math.PI),a.fillStyle=A.includes(M)?"#d17636":ue?"#153d43":"#fff",a.fill(),a.strokeStyle="#1f665d",a.lineWidth=2,a.stroke(),u.pinned.includes(M)&&(a.fillStyle="#172f33",a.fillRect(B-2,U-2,4,4)),h!=="replay"&&(a.font="12px ui-monospace, monospace",a.fillStyle="#2e5049",a.fillText(M+1,B+8,U-7)),h==="velocity"&&!u.pinned.includes(M)){const se=x(u,M);w(I,se,"#b55b29");const[le,lt]=d(se);a.beginPath(),a.arc(le,lt,4,0,Math.PI*2),a.strokeStyle="#a85627",a.stroke()}});for(const{start:I,marks:M}of P)for(const B of M)B.points.forEach((U,ue)=>{if(U[0]===I[ue][0]&&U[1]===I[ue][1])return;const[se,le]=d(U);a.beginPath(),B.accepted?(a.arc(se,le,2.8,0,2*Math.PI),a.fillStyle="#187164",a.fill()):(a.moveTo(se-3,le-3),a.lineTo(se+3,le+3),a.moveTo(se-3,le+3),a.lineTo(se+3,le-3),a.strokeStyle="#a64b26",a.lineWidth=1.6,a.stroke()),B.selected&&(a.beginPath(),a.arc(se,le,6,0,2*Math.PI),a.strokeStyle="#243e51",a.lineWidth=1.3,a.stroke())})}e.addEventListener("pointerdown",u=>{if(u.button!==0||s)return;const{scene:h,mode:m,points:A,tool:S,initialPin:P,picks:k}=t();if(m==="replay"){s={id:u.pointerId,panAnchor:y(u)},e.setPointerCapture(u.pointerId);return}let f=y(u),b=-1,F="vertex",C=17/p;function D($,q,I){const M=Math.hypot($[0]-f[0],$[1]-f[1]);(M<C||M===C&&I==="vertex")&&(b=q,F=I,C=M)}if(A.forEach(($,q)=>{D($,q,"vertex"),m==="velocity"&&!h.pinned.includes(q)&&D(x(h,q),q,"tip")}),m==="rest"&&S==="face"&&b<0){const $=k.filter(Array.isArray).find(q=>Math.hypot(q[0]-f[0],q[1]-f[1])<=17/p);$&&(f=$)}const J=b>=0&&(m!=="rest"||S==="move")&&!(m==="velocity"&&h.pinned.includes(b))&&!(m==="initial"&&P),Z=b>=0&&(m==="velocity"&&F==="vertex"||m==="initial"&&P);s={id:u.pointerId,vertex:b,point:f,x:u.clientX,y:u.clientY,moved:!1,canDrag:J,pinClick:Z},e.setPointerCapture(u.pointerId)});function O(u){const h=y(u);o=o.map((m,A)=>Math.max(-Ge,Math.min(Ge,m+(s.panAnchor[A]-h[A])))),E()}e.addEventListener("pointermove",u=>{if(s?.id!==u.pointerId)return;if(s.panAnchor){O(u);return}if(!s.moved){if(Math.hypot(u.clientX-s.x,u.clientY-s.y)<4)return;s.moved=!0,s.canDrag&&n(s.vertex,s.point,"select")}if(!s.canDrag)return;const h=y(u),{mode:m,scene:A}=t(),S=m==="velocity"?On(d(A.initial[s.vertex]),d(h),A.velocityMultiplier??1,e.clientWidth,e.clientHeight):h;i(s.vertex,m==="rest"?S.map(P=>+P.toFixed(5)):S)});function R(u){if(s?.id!==u.pointerId)return;const h=s;if(h.panAnchor&&u.type==="pointerup"&&O(u),s=null,h.panAnchor){r();return}u.type==="pointerup"&&!h.moved?n(h.vertex,h.point,h.pinClick?"pin":"pick"):h.moved&&h.canDrag&&r()}e.addEventListener("pointerup",R),e.addEventListener("pointercancel",R),e.addEventListener("lostpointercapture",R),new ResizeObserver(E).observe(e);function L(u){if(!Array.isArray(u)||u.length!==3||!u.every(Number.isFinite))return!1;const[h,m,A]=u;return Math.abs(h)>Ge||Math.abs(m)>Ge||A<.02||A>1e6?!1:(o=[h,m],l=A,E(),!0)}return{draw:E,fit:H,getCamera:()=>[...o,l],restoreCamera:L,zoom(u){l=Math.max(.02,Math.min(1e6,l*u)),E()}}}function bn(e,t){const n=e.rest.length;return e.rest.push([...t]),e.initial.push([...t]),e.velocities.push([0,0]),n}function ze(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function Mi(e,t){return e.triangles.findIndex(n=>{const[i,r,a]=n.map(l=>e.rest[l]);if(Math.abs(ze(i,r,a))<1e-10)return!1;const o=[ze(i,r,t),ze(r,a,t),ze(a,i,t)];return o.every(l=>l>=0)||o.every(l=>l<=0)})}function Ni(e,t){const n=t.map(a=>Array.isArray(a)?a:e.rest[a]),i=ze(...n);if(Math.abs(i)<1e-10)throw Error("Choose three non-collinear corners.");if(e.triangles.some(a=>a.every(o=>t.includes(o))))throw Error("This triangle already exists.");if(e.triangles.length>=40||e.rest.length+t.filter(Array.isArray).length>24)throw Error("A scene supports up to 24 vertices and 40 triangles.");const r=t.map(a=>Array.isArray(a)?bn(e,a):a);return i<0&&r.reverse(),e.triangles.push(r),r}function _n(e,t){const n=new Set(t),i=new Map;e.rest.forEach((r,a)=>{n.has(a)||i.set(a,i.size)});for(const r of["rest","initial","velocities"])e[r]=e[r].filter((a,o)=>!n.has(o));for(const r of["initial","velocity"]){const a=e.dragData?.[r];if(!a)continue;const o=Object.entries(a).filter(([l])=>i.has(Number(l)));o.length?e.dragData[r]=Object.fromEntries(o.map(([l,s])=>[i.get(Number(l)),s])):delete e.dragData[r]}return e.dragData&&!Object.keys(e.dragData).length&&delete e.dragData,e.triangles=e.triangles.filter(r=>r.every(a=>!n.has(a))).map(r=>r.map(a=>i.get(a))),e.pinned=e.pinned.filter(r=>!n.has(r)).map(r=>i.get(r)),i}function Ii(e,t){const[n]=e.triangles.splice(t,1),i=new Set(e.triangles.flat());return _n(e,n.filter(r=>!i.has(r)))}function Oi(e,t){const n=new Worker(new URL(""+new URL("worker-Bjcc9QtH.js",import.meta.url).href,import.meta.url),{type:"module"});let i;const r=new Promise((o,l)=>{i=l,n.onmessage=({data:s})=>{s.type==="progress"&&t?.(s.completed),s.type==="result"&&o(s.result),s.type==="error"&&l(new Error(s.message))},n.onerror=s=>l(new Error(s.message||"The simulation worker stopped.")),n.onmessageerror=()=>l(new Error("Could not read the simulation trace.")),n.postMessage(e)}).finally(()=>n.terminate());function a(){n.terminate(),i(new DOMException("Simulation cancelled.","AbortError"))}return{promise:r,cancel:a}}const c=e=>document.getElementById(e),Ci=["rest","initial","velocity","replay","source"],Ri=["move","add","face","remove-face"],xn={dt:"Time step (s)",steps:"Time steps",young:"Young’s modulus",poisson:"Poisson ratio",density:"Density",gravity:"Gravity",groundY:"Ground height",dHat:"Barrier distance",kappa:"Barrier stiffness",maxNewton:"Max Newton iterations",tolerance:"Newton tolerance",armijo:"Armijo coefficient",shrink:"Backtrack factor",maxTrials:"Max line-search trials"},$t={rest:"Drag a vertex to edit the rest mesh.",initial:"Drag vertices to set their starting positions.",velocity:"Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show the velocity at 1×.",replay:"Drag the canvas to pan. Use Highlighted Newton step to move the mesh along its vertex paths.",add:"Click empty space to add a vertex.",face:"Click three corners. Nearby vertices snap into place.","remove-face":"Click inside a triangle to remove it."},je=e=>Number.isFinite(e)?Number(e.toPrecision(5)).toString():"—",fe=(e,t,n)=>Math.max(t,Math.min(n,Number.isInteger(e)?e:t)),Qe=(e,t)=>new Option(e,String(t));let _,T="rest",de="move",Ie=!1,Y=-1,ae=[],j=null,ke=!1,Xt=!1,re=null,ee=0,z=0,X=0,te=!1,G=null,he=!1,we=null,pe=null,Be=null,Se="";const ve=e=>{c("status").textContent=e},W=()=>di(_,{mode:T,step:ee,iteration:z,trial:X,detail:te,range:G,lineSteps:he,newtonRange:we,highlight:pe,savedReplay:!!j||ke,selected:Y,tool:de,initialPin:Ie,picks:[...ae],camera:oe.getCamera(),settings:c("settings").open}),wn=()=>T==="velocity"?_.velocities:T==="rest"?_.rest:_.initial,st=()=>ee>0?j?.steps[ee-1]??j?.failure:null,ye=()=>st()?.iterations??[],Pi=()=>he&&te?ye()[z]:null,$e=()=>we??[0,ye().length-1];function Pe(){const[e,t]=$e();return t<e?[0,0]:Pn(st(),e,t)}function We(){const[e,t]=Pe();return fe(pe??t,e,t)}function Nt(){const[e,t]=$e();return ye().slice(e,t+1).flatMap((n,i)=>n.trials.map((r,a)=>[e+i,a]))}function nt(e,t){if(!Array.isArray(e)||e.length!==2||!e.every(Number.isSafeInteger)||!t)return null;const n=fe(e[0],0,t-1),i=fe(e[1],n,t-1);return n===0&&i===t-1?null:[n,i]}function Xe(){const e=Nt();return G?e.slice(G[0],G[1]+1):e}function Fi(e,t){ne();const n=Nt();if(G=nt([e,t],n.length),G&&te){const i=n.findIndex(([r,a])=>r===z&&a===X);[z,X]=n[fe(i,...G)]}Ye(),oe.draw(),W()}function Li(e,t){ne();const n=We();we=nt([e,t],ye().length),pe=fe(n,...Pe()),G=null,(z<e||z>t)&&(z=fe(z,e,t),X=0),Oe()}function Oe(){Ye(),oe.draw(),W()}function Di(){let e=T==="rest"?_.rest:_.initial,t=[];if(T==="replay"){const n=st();e=n?.positions??_.initial,n?.iterations.length&&(e=Qt(n,We()),t=Fn(n,...$e(),he,G,te?[z,X]:null))}return{scene:_,mode:T,tool:de,initialPin:Ie,picks:ae,selected:Y,points:e,paths:t,result:j}}function ne(){clearInterval(Be),Be=null,Se="",c("play").textContent="Play steps",c("trace-play").textContent=he?"Play search":"Play Newton steps"}function be(){ne(),c("share-status").textContent="",re&&(re.cancel(),re=null),j=null,G=we=pe=null,ke=!1,ee=z=X=0,te=!1,T==="replay"&&(T="initial"),ve("")}function En(){const e=wn()[Y],t=T==="velocity"?qe:1e5;for(const i of["x","y"])c(i).min=-t,c(i).max=t;c("x").value=e?.[0]??"",c("y").value=e?.[1]??"";const n=T==="replay"||!e||T==="velocity"&&_.pinned.includes(Y);c("x").disabled=c("y").disabled=n,c("x-label").textContent=T==="velocity"?"X velocity (scaled)":"X position",c("y-label").textContent=T==="velocity"?"Y velocity (scaled)":"Y position"}function K(){const e=T==="source";c("canvas").classList.toggle("pannable",T==="replay"),c("source-panel").hidden=!e;for(const r of[".artboard",".caption",".inspector"])document.querySelector(r).hidden=e;e&&!Xt&&(Ai(c("source-panel")),Xt=!0),document.querySelectorAll("[data-mode]").forEach(r=>{r.setAttribute("aria-pressed",String(r.dataset.mode===T)),r.disabled=r.dataset.mode==="replay"&&!j&&!ke}),document.querySelectorAll("[data-tool]").forEach(r=>r.setAttribute("aria-pressed",String(r.dataset.tool===de))),c("tools").hidden=T!=="rest",c("editor-heading").hidden=!["rest","initial","velocity"].includes(T),c("initial-tools").hidden=T!=="initial",document.querySelectorAll("[data-initial-tool]").forEach(r=>r.setAttribute("aria-pressed",String(r.dataset.initialTool==="pin"===Ie))),c("cancel-face").hidden=!ae.length,c("mesh-panel").hidden=T==="replay",c("remove").hidden=c("clear").hidden=T!=="rest",c("remove").disabled=Y<0,c("pin-label").hidden=T==="replay",c("drag-scale-label").hidden=T!=="initial",c("velocity-multiplier-label").hidden=T!=="velocity";for(const[r,a]of[["drag-scale",_.dragScale??1],["velocity-multiplier",_.velocityMultiplier??1]])c(r).value=Math.log2(a),c(r+"-value").textContent=a+"×",c(r).setAttribute("aria-valuetext",a+"×");const t=Re*(_.velocityMultiplier??1);c("velocity-multiplier-note").textContent="An arrow reaching the edge sets "+t+" mesh units/s. Arrow length uses a logarithmic scale.",c("pin").disabled=Y<0,c("pin").checked=_.pinned.includes(Y),c("vertex").replaceChildren(..._.rest.map((r,a)=>Qe("Vertex "+(a+1),a))),c("vertex").value=Y,c("vertex").disabled=T==="replay"||!_.rest.length,En(),c("size").textContent=_.rest.length+" vertices · "+_.triangles.length+" triangles";let n=$t[T]??"";T==="rest"&&de!=="move"&&(n=$t[de]),T==="rest"&&de==="face"&&ae.length&&(n="Choose corner "+(ae.length+1)+" of 3. Press Escape to cancel."),T==="initial"&&Ie&&(n="Click a vertex to pin or unpin it at its initial position."),c("hint").textContent=n;for(const r of Object.keys(xn))c("param-"+r).value=_.params[r];c("param-collision").checked=_.params.collision,c("collision-parameters").hidden=!_.params.collision,c("backend").value=_.backend;const i=j?.parity;c("parity-status").hidden=!i,i&&(c("parity-status").textContent=i.message||(i.equal?"Both solver traces match.":"The solver traces differ."),c("parity-status").classList.toggle("mismatch",!i.equal)),c("run-header").disabled=c("run").disabled=!!re,c("cancel").hidden=!re,c("replay-panel").hidden=T!=="replay"||!j,T==="replay"&&j&&Ye(),oe.draw()}function Ye(){const e=st(),t=ye(),n=Pi(),i=e&&e===j.failure,[r,a]=$e(),[o,l]=Pe(),s=We();if(c("newton-controls").hidden=c("trace-controls").hidden=!t.length,c("newton-only").setAttribute("aria-pressed",String(!he)),c("newton-lines").setAttribute("aria-pressed",String(he)),c("trial-key").hidden=c("iteration-label").hidden=c("trial-label").hidden=!he,t.length){tn(c("newton-window"),r,a,t.length-1,Li,"Newton update");const g=c("highlight");g.min=o,g.max=l,g.value=s,g.disabled=o===l;const w=s?"After update "+s:"0 · Starting mesh";c("highlight-value").textContent=w,g.setAttribute("aria-valuetext",w)}const p=Xe(),d=new Set(p.map(([g])=>g)),v=p.filter(([g])=>g===z).map(([,g])=>g);c("step").max=j.steps.length+(j.failure?1:0),c("step").value=ee,c("step-value").textContent=i?"Failed step "+ee:ee+" / "+j.steps.length,c("time").textContent=i?"Attempt at "+je(ee*_.params.dt)+" s":"t = "+je(ee*_.params.dt)+" s",c("iteration").replaceChildren(Qe("No trial selected",-1),...t.flatMap((g,w)=>w>=r&&w<=a&&(!G||d.has(w))?[Qe("Iteration "+(w+1),w)]:[])),c("iteration").disabled=!t.length,c("iteration").value=n?z:-1,c("trial").replaceChildren(...(n?v:[]).map(g=>Qe(g+1+" · α "+je(n.trials[g].alpha),g))),c("trial").value=X,c("trial").disabled=!n?.trials.length,c("trace-play").disabled=he?!p.length:l===o,Se!=="trace"&&(c("trace-play").textContent=he?"Play search":"Play Newton steps"),c("play").disabled=!j.steps.length,Rn(c("search-line"),n,X,g=>{ne(),Ce(z,g)},_.params.armijo,g=>!G||v.includes(g)),Dn(c("convergence"),e,{range:G,iteration:z,trial:X,detail:te,newtonRange:[r,a],lineSteps:he,highlight:s,highlightMax:l},Fi,(g,w)=>{ne(),Ce(g,w)}),c("trace-hint").textContent=i?e.reason:e?t.length+(t.length===1?" Newton iteration":" Newton iterations"):"Initial positions and velocities";const y=n?.trials[X];c("trace-summary").textContent=y?[y.accepted?"Accepted":"Rejected",y.reason,"α = "+je(y.alpha),...Number.isFinite(y.energy)?["Energy "+je(y.energy)]:[]].filter(Boolean).join(" · "):n?"Direction computed at the Newton iterate.":""}function Tn(e,t,n=!1){const i=T==="velocity"?qe:1e5;if(e<0||!t.every(r=>Number.isFinite(r)&&Math.abs(r)<=i)){ve("Enter values between −"+i+" and "+i+".");return}if(T==="rest"&&(_.rest[e].every((a,o)=>a===_.initial[e][o])&&(_.initial[e]=[...t]),Et(_,"initial",e)),!(T==="velocity"&&_.pinned.includes(e))){if(n&&["initial","velocity"].includes(T))try{ei(_,T,e,t)}catch(r){ve(r.message);return}else T!=="rest"&&Et(_,T,e),wn()[e]=t;be(),En(),c("replay-panel").hidden=!0,oe.draw()}}function An(e){be(),_.pinned.includes(e)?_.pinned=_.pinned.filter(t=>t!==e):(_.pinned.push(e),_.velocities[e]=[0,0],Et(_,"velocity",e))}function Sn(e){Y=e.get(Y)??Math.min(Y,_.rest.length-1),ae=[]}function ji(e,t,n="pick"){if(e>=0&&(Y=e),n==="pin")An(e);else if(n==="pick"&&T==="rest")try{if((de==="add"||de==="face")&&e<0&&t.some(i=>Math.abs(i)>1e5))throw Error("Vertices must lie within ±100000 on both axes.");if(de==="add"&&e<0){if(_.rest.length>=24)throw Error("A scene supports up to 24 vertices.");be(),Y=bn(_,t.map(i=>+i.toFixed(5)))}else if(de==="face"){const i=e>=0?e:t.map(a=>+a.toFixed(5));if(ae.some(a=>Array.isArray(i)?Array.isArray(a)&&a.every((o,l)=>o===i[l]):a===i))throw Error("Choose a different corner.");if(ae.length===2){const a=Ni(_,[...ae,i]);be(),Y=a.at(-1),ae=[]}else ae.push(i)}else if(de==="remove-face"){const i=Mi(_,t);if(i<0)throw Error("Click inside a triangle.");be(),Sn(Ii(_,i))}}catch(i){ve(i.message)}K(),W()}const oe=ki(c("canvas"),Di,ji,(e,t)=>Tn(e,t,!0),()=>{K(),W()});function Tt(e){ee!==e&&(G=we=pe=null),ee=e,z=X=0,te=!1,Ye(),oe.draw(),W()}function Ce(e,t){G&&!Xe().some(([n,i])=>n===e&&i===t)||(z=e,X=t,te=!0,Ye(),oe.draw(),W())}function zi(e){if(ne(),e==="replay"&&!j&&ke){It({step:ee,iteration:z,trial:X,detail:te,range:G,lineSteps:he,newtonRange:we,highlight:pe,camera:oe.getCamera()});return}const t=T==="source";T=e,!t&&e!=="source"&&(ae=[]),K(),!t&&e!=="source"&&oe.fit(),W()}for(const e of document.querySelectorAll("[data-mode]"))e.onclick=()=>zi(e.dataset.mode);for(const e of document.querySelectorAll("[data-initial-tool]"))e.onclick=()=>{Ie=e.dataset.initialTool==="pin",K(),W()};function kn(){ae=[],K(),W()}c("cancel-face").onclick=kn;window.addEventListener("keydown",e=>{e.key==="Escape"&&ae.length&&kn()});for(const e of document.querySelectorAll("[data-tool]"))e.onclick=()=>{de=e.dataset.tool,ae=[],K(),W()};c("vertex").onchange=()=>{Y=Number(c("vertex").value),K(),W()};for(const e of["x","y"])c(e).onchange=()=>{const t=[c("x").valueAsNumber,c("y").valueAsNumber];Tn(Y,t),K(),W()};c("pin").onchange=()=>{Y<0||(An(Y),K(),W())};c("remove").onclick=()=>{Y<0||(be(),Sn(_n(_,[Y])),K(),W())};c("clear").onclick=()=>{if(!(_.rest.length&&!window.confirm("Clear every vertex and triangle in this scene?"))){be();for(const e of["rest","initial","velocities","triangles","pinned"])_[e]=[];delete _.dragData,Y=-1,ae=[],de="face",K(),W()}};for(const[e,t]of Object.entries(xn)){const n=document.createElement("label"),i=document.createElement("input");i.id="param-"+e,i.type="number",i.step=["steps","maxNewton","maxTrials"].includes(e)?"1":"any";const r=mn[e];r&&(i.min=r[0],i.max=r[1]),n.append(t,i);const a=["groundY","dHat","kappa"].includes(e)?"collision-parameters":"parameters";c(a).append(n),i.onchange=()=>{if(!i.checkValidity()||!Number.isFinite(i.valueAsNumber)){i.reportValidity(),i.value=_.params[e];return}be(),_.params[e]=i.valueAsNumber,K(),W()}}c("backend").onchange=()=>{be(),_.backend=c("backend").value,K(),W()};for(const[e,t]of[["drag-scale",ti],["velocity-multiplier",ni]])c(e).oninput=()=>{try{t(_,2**c(e).valueAsNumber),be()}catch(n){ve(n.message)}K(),W()};const Yt=c("param-collision");Yt.onchange=()=>{be(),_.params.collision=Yt.checked,K(),W()};c("fit").onclick=()=>{oe.fit(),W()};c("zoom-in").onclick=()=>{oe.zoom(.8),W()};c("zoom-out").onclick=()=>{oe.zoom(1.25),W()};c("settings").ontoggle=()=>{_&&W()};c("step").oninput=()=>{ne(),Tt(Number(c("step").value))};for(const[e,t]of[["newton-only",!1],["newton-lines",!0]])c(e).onclick=()=>{if(ne(),he=t,t&&!te){const n=Xe()[0];n&&([z,X]=n),te=!!n}Oe()};c("highlight").oninput=()=>{ne(),pe=fe(c("highlight").valueAsNumber,...Pe()),Oe()};c("iteration").onchange=()=>{ne();const e=Number(c("iteration").value);e<0?(te=!1,Oe()):Ce(e,Xe().find(([t])=>t===e)?.[1]??0)};c("trial").onchange=()=>{ne(),Ce(z,Number(c("trial").value))};c("play").onclick=()=>{const e=Se==="steps";ne(),!e&&(ee>=j.steps.length&&Tt(0),Se="steps",c("play").textContent="Pause steps",Be=setInterval(()=>{if(ee>=j.steps.length){ne();return}Tt(ee+1)},120))};c("trace-play").onclick=()=>{const e=Se==="trace";if(ne(),e)return;if(!he){const[i,r]=Pe();pe=We()>=r?i:We(),Se="trace",c("trace-play").textContent="Pause Newton steps",Oe(),Be=setInterval(()=>{if(pe>=r)return ne();pe++,Oe()},480);return}const t=Xe();if(!t.length)return;let n=te?t.findIndex(([i,r])=>i===z&&r===X):-1;(n<0||n===t.length-1)&&(n=0,pe=t[n][0],Ce(...t[n])),Se="trace",c("trace-play").textContent="Pause search",Be=setInterval(()=>{if(++n>=t.length)return ne();pe=t[n][0],Ce(...t[n])},480)};async function It(e=null){ne(),c("share-status").textContent="",re?.cancel(),j=null,G=we=pe=null,ke=!1,ee=z=X=0,te=!1,(T==="replay"||T==="source")&&(T="initial");let t;try{t=Oi(_,r=>{re===t&&ve("Solving step "+r+" / "+_.params.steps+"…")}),re=t,ve("Running simulation…"),K();const n=await t.promise;if(re!==t)return;if(j=n,T!=="source"&&(T="replay"),ee=fe(e?.step??(j.failure?j.steps.length+1:Math.min(1,j.steps.length)),0,j.steps.length+(j.failure?1:0)),z=fe(e?.iteration??0,0,Math.max(0,ye().length-1)),X=fe(e?.trial??0,0,Math.max(0,(ye()[z]?.trials.length??0)-1)),te=!!(e?.detail&&ye().length),we=nt(e?.newtonRange,ye().length),ye().length){const r=fe(z,...$e());r!==z&&(X=0),z=r;const a=te&&e?.lineSteps===void 0?z+ +!!ye()[z].trials[X]?.accepted:null,o=Number.isSafeInteger(e?.highlight)?e.highlight:a;pe=o===null?null:fe(o,...Pe())}const i=Nt();if(G=nt(e?.range,i.length),te&&G){const r=i.findIndex(([a,o])=>a===z&&o===X);[z,X]=i[fe(r,...G)]}ve(j.failure?"Stopped at step "+j.failure.step+" · "+j.failure.reason:j.steps.length+(j.steps.length===1?" step completed.":" steps completed.")),!oe.restoreCamera(e?.camera)&&T!=="source"&&oe.fit(),W()}catch(n){if(t&&re!==t)return;ve(n.message||String(n))}finally{(!t||re===t)&&(re=null,K())}}c("run-header").onclick=c("run").onclick=()=>It();c("cancel").onclick=()=>{re?.cancel(),re=null,ve("Run cancelled."),K(),W()};async function Jt(e,t){try{await navigator.clipboard.writeText(e),c("share-status").textContent=t}catch{window.prompt("Copy this scene link",e)}}c("share").onclick=()=>{c("share-status").textContent="";const e=W();if(j||ke)return Jt(e,"Scene link copied.");c("share-reason").textContent=re?"The simulation is still running. You can wait for the results or copy a link to the current inputs.":"These inputs have no matching simulation results. Run the simulation first, or copy a draft link.",c("copy-draft").onclick=()=>{c("share-warning").close(),Jt(e,"Draft link copied.")},c("share-warning").showModal()};function Mn(){ne(),c("share-warning").close(),re?.cancel(),re=null,j=null;const e=ci();_=e.scene;const t=e.view??{};c("share-status").textContent=t.savedReplay===!1&&t.mode!=="replay"?"This scene has no saved run. Select Run simulation to see its results.":"",ke=t.savedReplay===!0,T=Ci.includes(t.mode)&&t.mode!=="replay"?t.mode:"rest",Y=_.rest.length?fe(t.selected??0,0,_.rest.length-1):-1,de=Ri.includes(t.tool)?t.tool:"move",Ie=t.initialPin===!0,ee=t.step,z=t.iteration,X=t.trial,te=!!t.detail,he=t.lineSteps===!0||t.lineSteps===void 0&&!!(t.detail||t.range),we=Array.isArray(t.newtonRange)?t.newtonRange:null,pe=Number.isSafeInteger(t.highlight)?t.highlight:null,G=Array.isArray(t.range)?t.range:null,ae=Array.isArray(t.picks)&&["rest","source"].includes(T)&&de==="face"?t.picks.filter(n=>Array.isArray(n)?n.length===2&&n.every(i=>Number.isFinite(i)&&Math.abs(i)<=1e5):Number.isInteger(n)&&n>=0&&n<_.rest.length).slice(0,2):[],c("settings").open=t.settings===!0,K(),oe.restoreCamera(t.camera)||oe.fit(),ve(e.warning??""),location.hash||W(),t.mode==="replay"&&It(t)}let Gt;function Nn(){clearTimeout(Gt),Gt=setTimeout(Mn,0)}window.addEventListener("popstate",Nn);window.addEventListener("hashchange",Nn);Mn();
