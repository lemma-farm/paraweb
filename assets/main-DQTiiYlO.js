(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function n(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(a){if(a.ep)return;a.ep=!0;const r=n(a);fetch(a.href,r)}})();const Re=448,We=Re*4096,Ht=6,tn=Math.log1p(Re);function nn([e,t],n,i,a,r){function o(c,s,p){return s===0?1/0:((s>0?p-Ht:Ht)-c)/s}return Math.max(0,Math.min(o(e,n,a),o(t,i,r)))}function Pn(e,t,n,i,a){const r=Math.hypot(...t);if(!r)return e;const o=t[0]/r,c=-t[1]/r,p=Math.log1p(Math.min(Re,r/n))/tn*nn(e,o,c,i,a);return[e[0]+o*p,e[1]+c*p]}function On(e,t,n,i,a){const r=t[0]-e[0],o=t[1]-e[1],c=Math.hypot(r,o);if(!c)return[0,0];const s=r/c,p=o/c,d=nn(e,s,p,i,a);if(!d)return[0,0];const v=Math.min(1,c/d),b=(v===1?Re:Math.expm1(v*tn))*n;return[s*b,-p*b]}const Rn="http://www.w3.org/2000/svg";function Z(e,t,n,i){const a=document.createElementNS(Rn,t);for(const[r,o]of Object.entries(n))a.setAttribute(r,o);return i!==void 0&&(a.textContent=i),e.append(a),a}function mt(e){return Number(e.toPrecision(3)).toString()}function Ln(e,t,n,i,a,r=()=>!0){if(e.replaceChildren(),e.hidden=!t?.trials.length,e.hidden)return;const o=document.createElement("figure"),c=document.createElement("figcaption");c.textContent="Incremental potential along the Newton direction",o.append(c),e.append(o);const s=Math.min(640,Math.max(300,o.clientWidth||640)),p=Z(o,"svg",{viewBox:`0 0 ${s} 148`,role:"group","aria-label":"Change in energy at each tested step length. Select a point to inspect the trial."}),d=t.trials,v=d.map(S=>Number.isFinite(S.energy)?S.energy-t.energy:null),b=v.filter(S=>S!==null),g=t.slope*a,E=Math.min(0,g,...b),A=Math.max(0,...b),w=S=>84+(s-110)*S,q=S=>A===E?80:108-55*(S-E)/(A-E);Z(p,"text",{x:4,y:40},"Δ energy"),Z(p,"line",{x1:w(0),y1:q(0),x2:w(1),y2:q(0),class:"axis"}),Z(p,"line",{x1:w(0),y1:q(0),x2:w(1),y2:q(g),class:"armijo-line"}),Z(p,"text",{x:w(1),y:40,"text-anchor":"end"},"Dashed line · Armijo threshold");for(const S of new Set([E,A]))Z(p,"text",{x:76,y:q(S)+3,"text-anchor":"end"},mt(S));v.includes(null)&&(Z(p,"text",{x:76,y:20,"text-anchor":"end"},"No energy"),Z(p,"line",{x1:w(0),y1:16,x2:w(1),y2:16,class:"blocked-line"})),Z(p,"line",{x1:w(0),y1:119,x2:w(1),y2:119,class:"axis"});for(const S of[0,.25,.5,.75,1])Z(p,"text",{x:w(S),y:133,"text-anchor":"middle"},String(S));Z(p,"text",{x:w(.5),y:146,"text-anchor":"middle"},"Step length α"),Z(p,"circle",{cx:w(0),cy:q(0),r:3,class:"start"}),d.forEach((S,F)=>{const C=v[F],R=S.accepted?"Accepted":"Rejected",u=`Trial ${F+1} · α ${mt(S.alpha)} · ${R} · ${S.reason}`+(C===null?"":` · Δ energy ${mt(C)}`),f=Z(p,"g",{transform:`translate(${w(S.alpha)}, ${C===null?16:q(C)})`,class:"trial-point",role:"button",tabindex:r(F)?0:-1,"aria-label":u,"aria-disabled":!r(F),"aria-pressed":F===n});Z(f,"title",{},u),Z(f,"circle",{r:10,fill:"transparent"}),F===n&&Z(f,"circle",{r:8,class:"selected-ring"}),S.accepted?Z(f,"circle",{r:4,class:"accepted-point"}):Z(f,"path",{d:"M -4 -4 L 4 4 M -4 4 L 4 -4",class:"rejected-point"}),r(F)&&(f.addEventListener("click",()=>i(F)),f.addEventListener("keydown",h=>{(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),i(F),e.querySelectorAll(".trial-point")[F]?.focus())}))})}function St(e,t){return e.start.map((n,i)=>n.map((a,r)=>a+t*e.direction[i][r]))}function rn(e,t){const n=e.iterations[t];if(n)return n.start;const i=e.iterations.at(-1);if(!i||e.converged)return e.positions;const a=i.trials.find(r=>r.accepted);return a?St(i,a.alpha):i.start}function Dn(e,t,n){return[t,n+Number(e.iterations[n].trials.some(i=>i.accepted))]}function jn(e,t,n,i,a,r){const o=[];let c=0;for(let s=t;s<=n;s++){const p=e.iterations[s],d=p.trials.find(A=>A.accepted),v=d?rn(e,s+1):p.start,b=[];let g=d?.alpha??0;for(const[A,w]of p.trials.entries())i&&(!a||c>=a[0]&&c<=a[1])&&(b.push({points:St(p,w.alpha),accepted:w.accepted,selected:r?.[0]===s&&r[1]===A}),g=Math.max(g,w.alpha)),c++;const E=g>(d?.alpha??0)?St(p,g):null;o.push({start:p.start,end:v,extension:E,marks:b})}return o}const an=e=>Number(e.toPrecision(3)).toString(),at=(e,t,n)=>Math.min(n,Math.max(t,e));function ie(e,t,n={},i){const a=document.createElementNS("http://www.w3.org/2000/svg",t);for(const[r,o]of Object.entries(n))a.setAttribute(r,o);return i!==void 0&&(a.textContent=i),e.append(a),a}function qn(e){e.classList.add("convergence"),e.innerHTML=`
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
    <p class="cv-note"></p>`}function on(e,t,n,i,a,r="Trial"){const[o,c]=e.querySelectorAll('input[type="range"]'),s=e.querySelector(".cv-slider");for(const[v,b]of[[o,t],[c,n]])v.max=i,v.value=b,v.disabled=i===0,v.setAttribute("aria-valuetext",`${r} ${b+1} of ${i+1}`);e.querySelector(".cv-values").textContent=`${t+1} – ${n+1} of ${i+1}`;const p=e.querySelector(".cv-track div");p.style.left=`${i?100*t/i:0}%`,p.style.right=`${i?100*(i-n)/i:0}%`;function d(v,b){o.value=v,c.value=b,(v!==t||b!==n)&&a(v,b)}o.oninput=()=>d(Math.min(Number(o.value),n),n),c.oninput=()=>d(t,Math.max(Number(c.value),t)),s.onpointerdown=v=>{if(v.target===o||v.target===c||!i)return;const b=e.querySelector(".cv-track").getBoundingClientRect(),g=at(Math.round(i*(v.clientX-b.x)/b.width),0,i);Math.abs(g-t)<Math.abs(g-n)||g<t?(o.focus(),d(g,n)):(c.focus(),d(t,g))}}function et(e,t,n,{lo:i,hi:a,selected:r,onSelect:o,gradient:c,lastIndex:s,labelOffset:p=1}){const d=document.createElement("figure");e.append(d);const v=document.createElement("figcaption");d.append(v);const b=n.filter(m=>Number.isFinite(m.value)),g=c&&b.length>1&&b.every(m=>m.value>0);v.textContent=t+(g?" · log scale":"");const E=Math.max(270,Math.min(780,e.clientWidth||460)),A=64,w=E-18,q=14,S=86,F=ie(d,"svg",{viewBox:`0 0 ${E} 126`,role:"group","aria-label":t}),C=s>a?w-28:w,R=m=>m>a?w:a===i?(A+C)/2:A+(C-A)*(m-i)/(a-i),u=b.map(m=>g?Math.log10(m.value):m.value),f=Math.min(...u),h=Math.max(...u),T=m=>f===h?(q+S)/2:S-(S-q)*((g?Math.log10(m):m)-f)/(h-f);for(const m of new Set(b.length?[Math.min(...b.map(_=>_.value)),Math.max(...b.map(_=>_.value))]:[])){const _=T(m);ie(F,"line",{x1:A,y1:_,x2:w,y2:_,class:"cv-grid"}),ie(F,"text",{x:A-6,y:_+3,"text-anchor":"end"},an(m))}for(const m of new Set([i,Math.round((i+a)/2),a]))ie(F,"text",{x:R(m),y:120,"text-anchor":"middle"},String(m+p));s>a&&ie(F,"text",{x:R(s),y:120,"text-anchor":"end"},"End"),r>=i&&r<=a&&ie(F,"line",{x1:R(r),y1:5,x2:R(r),y2:108,class:"cv-current"});const k=b.filter(m=>m.type!=="rejected");k.length>1&&ie(F,"polyline",{points:k.map(m=>`${R(m.index)},${T(m.value)}`).join(" "),class:"cv-path"}),n.some(m=>m.value===null)&&(ie(F,"line",{x1:A,x2:w,y1:102,y2:102,class:"cv-grid"}),ie(F,"text",{x:A-6,y:105,"text-anchor":"end"},"Unevaluated")),n.length||ie(F,"text",{x:A,y:52},"No gradient was evaluated in this range.");for(const m of n){const _=m.label+(m.value===null?" · not evaluated":` · ${m.value}`),$={transform:`translate(${R(m.index)},${m.value===null?102:T(m.value)})`,class:`cv-point cv-${m.type}`};m.row&&Object.assign($,{role:"button",tabindex:"-1","aria-label":_,"data-ordinal":m.row.ordinal});const P=ie(F,"g",$);ie(P,"title",{},_),ie(P,"circle",{r:7,fill:"transparent"}),m.row?.ordinal===r&&ie(P,"circle",{r:6.5,class:"cv-ring"}),m.type==="rejected"?ie(P,"path",{d:"M -3 -3 L 3 3 M -3 3 L 3 -3",class:"cv-cross"}):m.type==="final"?ie(P,"path",{d:"M 0 -4 L 4 0 L 0 4 L -4 0 Z",class:"cv-diamond"}):ie(P,"circle",{r:3.3,class:"cv-dot"}),m.row&&(P.onclick=()=>o(m.row.iteration,m.row.trial),P.onkeydown=L=>{if(L.key!=="Enter"&&L.key!==" ")return;L.preventDefault(),P.onclick(),e.querySelectorAll("figure")[c?1:0]?.querySelector(`[data-ordinal="${m.row.ordinal}"]`)?.focus()})}const O=Array.from(F.querySelectorAll('[role="button"]'));(O.find(m=>Number(m.dataset.ordinal)===r)??O[0])?.setAttribute("tabindex","0"),F.onkeydown=m=>{if(m.key!=="ArrowLeft"&&m.key!=="ArrowRight")return;const _=O.indexOf(m.target);_<0||(m.preventDefault(),O[at(_+(m.key==="ArrowLeft"?-1:1),0,O.length-1)].focus())}}function Hn(e,t,n,i,a){if(e.querySelector(".cv-controls")||qn(e),e.hidden=!t,!t)return;const r=e.querySelector(".cv-controls"),o=e.querySelector(".cv-charts"),c=e.querySelector(".cv-key"),s=e.querySelector(".cv-note");o.replaceChildren();const[p,d]=n.newtonRange;if(!n.lineSteps&&t.iterations.length){r.hidden=c.hidden=!0;const C=[],R=[];for(let f=p;f<=n.highlightMax;f++){const h=t.iterations[f],T=h?.energy??t.iterations[f-1]?.trials.find(N=>N.accepted)?.energy,k=h?.residual??t.residual,O=f===0?"Starting pose":"After Newton update "+f;Number.isFinite(T)&&C.push({index:f,value:T,type:"iterate",label:O}),Number.isFinite(k)&&R.push({index:f,value:k,type:"iterate",label:O})}const u={lo:p,hi:n.highlightMax,lastIndex:n.highlightMax,selected:n.highlight,labelOffset:0};et(o,"Incremental potential",C,u),et(o,"Free gradient ∞-norm",R,{...u,gradient:!0}),s.textContent="The horizontal axis counts accepted Newton updates. Step 0 is the starting mesh.";return}const v=[];for(const[C,R]of t.iterations.entries())if(!(C<p||C>d))for(const[u,f]of R.trials.entries())v.push({iteration:C,trial:u,attempt:f,it:R,ordinal:v.length});const b=v.length-1;if(r.hidden=c.hidden=!v.length,!v.length){s.textContent="No line-search trials."+(Number.isFinite(t.residual)?` Final gradient ∞-norm ${an(t.residual)}.`:"");return}const g=at(n.range?.[0]??0,0,b),E=at(n.range?.[1]??b,g,b);on(r,g,E,b,i);const A=n.detail?v.findIndex(C=>C.iteration===n.iteration&&C.trial===n.trial):-1,w=[],q=[];for(const C of v.slice(g,E+1)){const{ordinal:R,iteration:u,trial:f,it:h,attempt:T}=C,k=`Newton ${u+1} · trial ${f+1}`;f===0&&(w.push({index:R,row:C,type:"iterate",value:h.energy,label:`Newton ${u+1} · starting potential`}),q.push({index:R,row:C,type:"iterate",value:h.residual,label:`Newton ${u+1} · gradient ∞-norm`})),w.push({index:R,row:C,type:T.accepted?"accepted":"rejected",value:T.energy,label:`${k} · ${T.reason}`})}const S=E===b&&d===t.iterations.length-1&&Number.isFinite(t.residual);S&&q.push({index:E+1,type:"final",value:t.residual,label:"Step result · gradient ∞-norm"});const F={lo:g,hi:E,selected:A,onSelect:a,lastIndex:S?E+1:E};et(o,"Incremental potential",w,F),et(o,"Free gradient ∞-norm",q,{...F,gradient:!0}),s.textContent="Both charts number trials from the first visible Newton update. Gradients are sampled at Newton iterates and the step result."}var de=Uint8Array,he=Uint16Array,lt=Uint32Array,ct=new de([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),dt=new de([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Tt=new de([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),sn=function(e,t){for(var n=new he(31),i=0;i<31;++i)n[i]=t+=1<<e[i-1];for(var a=new lt(n[30]),i=1;i<30;++i)for(var r=n[i];r<n[i+1];++r)a[r]=r-n[i]<<5|i;return[n,a]},ln=sn(ct,2),cn=ln[0],At=ln[1];cn[28]=258,At[258]=28;var dn=sn(dt,0),zn=dn[0],zt=dn[1],kt=new he(32768);for(var V=0;V<32768;++V){var Se=(V&43690)>>>1|(V&21845)<<1;Se=(Se&52428)>>>2|(Se&13107)<<2,Se=(Se&61680)>>>4|(Se&3855)<<4,kt[V]=((Se&65280)>>>8|(Se&255)<<8)>>>1}var xe=(function(e,t,n){for(var i=e.length,a=0,r=new he(t);a<i;++a)e[a]&&++r[e[a]-1];var o=new he(t);for(a=0;a<t;++a)o[a]=o[a-1]+r[a-1]<<1;var c;if(n){c=new he(1<<t);var s=15-t;for(a=0;a<i;++a)if(e[a])for(var p=a<<4|e[a],d=t-e[a],v=o[e[a]-1]++<<d,b=v|(1<<d)-1;v<=b;++v)c[kt[v]>>>s]=p}else for(c=new he(i),a=0;a<i;++a)e[a]&&(c[a]=kt[o[e[a]-1]++]>>>15-e[a]);return c}),Ae=new de(288);for(var V=0;V<144;++V)Ae[V]=8;for(var V=144;V<256;++V)Ae[V]=9;for(var V=256;V<280;++V)Ae[V]=7;for(var V=280;V<288;++V)Ae[V]=8;var Ue=new de(32);for(var V=0;V<32;++V)Ue[V]=5;var $n=xe(Ae,9,0),Un=xe(Ae,9,1),Vn=xe(Ue,5,0),Bn=xe(Ue,5,1),ht=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},be=function(e,t,n){var i=t/8|0;return(e[i]|e[i+1]<<8)>>(t&7)&n},gt=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},Ct=function(e){return(e+7)/8|0},pn=function(e,t,n){(n==null||n>e.length)&&(n=e.length);var i=new(e.BYTES_PER_ELEMENT==2?he:e.BYTES_PER_ELEMENT==4?lt:de)(n-t);return i.set(e.subarray(t,n)),i},Jn=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Te=function(e,t,n){var i=new Error(t||Jn[e]);if(i.code=e,Error.captureStackTrace&&Error.captureStackTrace(i,Te),!n)throw i;return i},Wn=function(e,t,n){var i=e.length;if(!i||n&&n.f&&!n.l)return t||new de(0);var a=!t||n,r=!n||n.i;n||(n={}),t||(t=new de(i*3));var o=function(oe){var ce=t.length;if(oe>ce){var se=new de(Math.max(ce*2,oe));se.set(t),t=se}},c=n.f||0,s=n.p||0,p=n.b||0,d=n.l,v=n.d,b=n.m,g=n.n,E=i*8;do{if(!d){c=be(e,s,1);var A=be(e,s+1,3);if(s+=3,A)if(A==1)d=Un,v=Bn,b=9,g=5;else if(A==2){var F=be(e,s,31)+257,C=be(e,s+10,15)+4,R=F+be(e,s+5,31)+1;s+=14;for(var u=new de(R),f=new de(19),h=0;h<C;++h)f[Tt[h]]=be(e,s+h*3,7);s+=C*3;for(var T=ht(f),k=(1<<T)-1,O=xe(f,T,1),h=0;h<R;){var N=O[be(e,s,k)];s+=N&15;var w=N>>>4;if(w<16)u[h++]=w;else{var m=0,_=0;for(w==16?(_=3+be(e,s,3),s+=2,m=u[h-1]):w==17?(_=3+be(e,s,7),s+=3):w==18&&(_=11+be(e,s,127),s+=7);_--;)u[h++]=m}}var $=u.subarray(0,F),P=u.subarray(F);b=ht($),g=ht(P),d=xe($,b,1),v=xe(P,g,1)}else Te(1);else{var w=Ct(s)+4,q=e[w-4]|e[w-3]<<8,S=w+q;if(S>i){r&&Te(0);break}a&&o(p+q),t.set(e.subarray(w,S),p),n.b=p+=q,n.p=s=S*8,n.f=c;continue}if(s>E){r&&Te(0);break}}a&&o(p+131072);for(var L=(1<<b)-1,J=(1<<g)-1,K=s;;K=s){var m=d[gt(e,s)&L],W=m>>>4;if(s+=m&15,s>E){r&&Te(0);break}if(m||Te(2),W<256)t[p++]=W;else if(W==256){K=s,d=null;break}else{var U=W-254;if(W>264){var h=W-257,ne=ct[h];U=be(e,s,(1<<ne)-1)+cn[h],s+=ne}var I=v[gt(e,s)&J],M=I>>>4;I||Te(3),s+=I&15;var P=zn[M];if(M>3){var ne=dt[M];P+=gt(e,s)&(1<<ne)-1,s+=ne}if(s>E){r&&Te(0);break}a&&o(p+131072);for(var H=p+U;p<H;p+=4)t[p]=t[p-P],t[p+1]=t[p+1-P],t[p+2]=t[p+2-P],t[p+3]=t[p+3-P];p=H}}n.l=d,n.p=K,n.b=p,n.f=c,d&&(c=1,n.m=b,n.d=v,n.n=g)}while(!c);return p==t.length?t:pn(t,0,p)},Ee=function(e,t,n){n<<=t&7;var i=t/8|0;e[i]|=n,e[i+1]|=n>>>8},De=function(e,t,n){n<<=t&7;var i=t/8|0;e[i]|=n,e[i+1]|=n>>>8,e[i+2]|=n>>>16},yt=function(e,t){for(var n=[],i=0;i<e.length;++i)e[i]&&n.push({s:i,f:e[i]});var a=n.length,r=n.slice();if(!a)return[fn,0];if(a==1){var o=new de(n[0].s+1);return o[n[0].s]=1,[o,1]}n.sort(function(R,u){return R.f-u.f}),n.push({s:-1,f:25001});var c=n[0],s=n[1],p=0,d=1,v=2;for(n[0]={s:-1,f:c.f+s.f,l:c,r:s};d!=a-1;)c=n[n[p].f<n[v].f?p++:v++],s=n[p!=d&&n[p].f<n[v].f?p++:v++],n[d++]={s:-1,f:c.f+s.f,l:c,r:s};for(var b=r[0].s,i=1;i<a;++i)r[i].s>b&&(b=r[i].s);var g=new he(b+1),E=Nt(n[d-1],g,0);if(E>t){var i=0,A=0,w=E-t,q=1<<w;for(r.sort(function(u,f){return g[f.s]-g[u.s]||u.f-f.f});i<a;++i){var S=r[i].s;if(g[S]>t)A+=q-(1<<E-g[S]),g[S]=t;else break}for(A>>>=w;A>0;){var F=r[i].s;g[F]<t?A-=1<<t-g[F]++-1:++i}for(;i>=0&&A;--i){var C=r[i].s;g[C]==t&&(--g[C],++A)}E=t}return[new de(g),E]},Nt=function(e,t,n){return e.s==-1?Math.max(Nt(e.l,t,n+1),Nt(e.r,t,n+1)):t[e.s]=n},$t=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new he(++t),i=0,a=e[0],r=1,o=function(s){n[i++]=s},c=1;c<=t;++c)if(e[c]==a&&c!=t)++r;else{if(!a&&r>2){for(;r>138;r-=138)o(32754);r>2&&(o(r>10?r-11<<5|28690:r-3<<5|12305),r=0)}else if(r>3){for(o(a),--r;r>6;r-=6)o(8304);r>2&&(o(r-3<<5|8208),r=0)}for(;r--;)o(a);r=1,a=e[c]}return[n.subarray(0,i),t]},je=function(e,t){for(var n=0,i=0;i<t.length;++i)n+=e[i]*t[i];return n},un=function(e,t,n){var i=n.length,a=Ct(t+2);e[a]=i&255,e[a+1]=i>>>8,e[a+2]=e[a]^255,e[a+3]=e[a+1]^255;for(var r=0;r<i;++r)e[a+r+4]=n[r];return(a+4+i)*8},Ut=function(e,t,n,i,a,r,o,c,s,p,d){Ee(t,d++,n),++a[256];for(var v=yt(a,15),b=v[0],g=v[1],E=yt(r,15),A=E[0],w=E[1],q=$t(b),S=q[0],F=q[1],C=$t(A),R=C[0],u=C[1],f=new he(19),h=0;h<S.length;++h)f[S[h]&31]++;for(var h=0;h<R.length;++h)f[R[h]&31]++;for(var T=yt(f,7),k=T[0],O=T[1],N=19;N>4&&!k[Tt[N-1]];--N);var m=p+5<<3,_=je(a,Ae)+je(r,Ue)+o,$=je(a,b)+je(r,A)+o+14+3*N+je(f,k)+(2*f[16]+3*f[17]+7*f[18]);if(m<=_&&m<=$)return un(t,d,e.subarray(s,s+p));var P,L,J,K;if(Ee(t,d,1+($<_)),d+=2,$<_){P=xe(b,g,0),L=b,J=xe(A,w,0),K=A;var W=xe(k,O,0);Ee(t,d,F-257),Ee(t,d+5,u-1),Ee(t,d+10,N-4),d+=14;for(var h=0;h<N;++h)Ee(t,d+3*h,k[Tt[h]]);d+=3*N;for(var U=[S,R],ne=0;ne<2;++ne)for(var I=U[ne],h=0;h<I.length;++h){var M=I[h]&31;Ee(t,d,W[M]),d+=k[M],M>15&&(Ee(t,d,I[h]>>>5&127),d+=I[h]>>>12)}}else P=$n,L=Ae,J=Vn,K=Ue;for(var h=0;h<c;++h)if(i[h]>255){var M=i[h]>>>18&31;De(t,d,P[M+257]),d+=L[M+257],M>7&&(Ee(t,d,i[h]>>>23&31),d+=ct[M]);var H=i[h]&31;De(t,d,J[H]),d+=K[H],H>3&&(De(t,d,i[h]>>>5&8191),d+=dt[H])}else De(t,d,P[i[h]]),d+=L[i[h]];return De(t,d,P[256]),d+L[256]},Gn=new lt([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),fn=new de(0),Xn=function(e,t,n,i,a,r){var o=e.length,c=new de(i+o+5*(1+Math.ceil(o/7e3))+a),s=c.subarray(i,c.length-a),p=0;if(!t||o<8)for(var d=0;d<=o;d+=65535){var v=d+65535;v>=o&&(s[p>>3]=r),p=un(s,p+1,e.subarray(d,v))}else{for(var b=Gn[t-1],g=b>>>13,E=b&8191,A=(1<<n)-1,w=new he(32768),q=new he(A+1),S=Math.ceil(n/3),F=2*S,C=function(ft){return(e[ft]^e[ft+1]<<S^e[ft+2]<<F)&A},R=new lt(25e3),u=new he(288),f=new he(32),h=0,T=0,d=0,k=0,O=0,N=0;d<o;++d){var m=C(d),_=d&32767,$=q[m];if(w[_]=$,q[m]=_,O<=d){var P=o-d;if((h>7e3||k>24576)&&P>423){p=Ut(e,s,0,R,u,f,T,k,N,d-N,p),k=h=T=0,N=d;for(var L=0;L<286;++L)u[L]=0;for(var L=0;L<30;++L)f[L]=0}var J=2,K=0,W=E,U=_-$&32767;if(P>2&&m==C(d-U))for(var ne=Math.min(g,P)-1,I=Math.min(32767,d),M=Math.min(258,P);U<=I&&--W&&_!=$;){if(e[d+J]==e[d+J-U]){for(var H=0;H<M&&e[d+H]==e[d+H-U];++H);if(H>J){if(J=H,K=U,H>ne)break;for(var oe=Math.min(U,H-2),ce=0,L=0;L<oe;++L){var se=d-U+L+32768&32767,ye=w[se],Ze=se-ye+32768&32767;Ze>ce&&(ce=Ze,$=se)}}}_=$,$=w[_],U+=_-$+32768&32767}if(K){R[k++]=268435456|At[J]<<18|zt[K];var Qe=At[J]&31,qt=zt[K]&31;T+=ct[Qe]+dt[qt],++u[257+Qe],++f[qt],O=d+J,++h}else R[k++]=e[d],++u[e[d]]}}p=Ut(e,s,r,R,u,f,T,k,N,d-N,p)}return pn(c,0,i+Ct(p)+a)},Yn=function(e,t,n,i,a){return Xn(e,t.level==null?6:t.level,t.mem==null?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):12+t.mem,n,i,!0)};function Kn(e,t){return Yn(e,{},0,0)}function mn(e,t){return Wn(e,t)}var Zn=typeof TextDecoder<"u"&&new TextDecoder,Qn=0;try{Zn.decode(fn,{stream:!0}),Qn=1}catch{}const Pt=["initial","velocity","force"],nt=32768,ei=1e5;function Ot(e){const t=e&127,n=t>>3,i=t&7;if(!Number.isInteger(e)||e<0||e>255||t===127)throw Error("Invalid E4M3 value.");const a=n===0?i/512:(1+i/8)*2**(n-7);return e&128?-a:a}const bt=Array.from({length:127},(e,t)=>Ot(t));function hn(e){const t=Math.abs(e);if(!Number.isFinite(e)||t>448)throw Error("Increase the global multiplier to reach this value.");let n=0,i=126;for(;n<i;){const a=n+i>>1;bt[a]<t?n=a+1:i=a}if(n){const a=(bt[n-1]+bt[n])/2;(t<a||t===a&&n&1)&&n--}return n|(e<0||Object.is(e,-0)?128:0)}function ti([e,t],n){const i=Math.min(Re,Math.hypot(e,t)/n),a=Math.abs(e),r=Math.abs(t),o=a+r?Math.round(64*r/(a+r)):0,c=e<0?t<0?128+o:128-o:t<0?256-o:o;return[hn(i),c%256,"polar"]}function ni([e,t],n){if(e>126||!Number.isInteger(t)||t<0||t>255)throw Error("Invalid velocity speed or direction.");const i=Ot(e)*n,a=t%64,r=64-a,o=Math.sqrt(r*r+a*a),[c,s]=[[r,a],[-a,r],[-r,-a],[a,-r]][t>>6];return[c/o*i||0,s/o*i||0]}function Ge(e,t,n,i,a){const r=t!=="initial"&&i.length===3&&i[2]==="polar";if(!Pt.includes(t)||!Number.isInteger(n)||n<0||n>=e.rest.length||i.length!==2&&!r)throw Error("Invalid packed node vector.");const o=r?ni(i,a):i.map((s,p)=>{const d=Ot(s)*a;return t==="initial"?e.rest[n][p]+d:d}),c=t==="velocity"?We:ei;if(o.some(s=>!Number.isFinite(s)||Math.abs(s)>c))throw Error("This multiplier puts a node or velocity outside the editor range.");return o}function pt(e,t){return t==="force"?e.forces??=e.rest.map(()=>[0,0]):t==="initial"?e.initial:e.velocities}function Rt(e,t){return t==="force"?1:(t==="velocity"?e.velocityMultiplier:e.dragScale)??1}function ii(e,t,n,i){const a=Rt(e,t),r=t!=="initial"?ti(i,a):i.map((c,s)=>hn((c-e.rest[n][s])/a)),o=Ge(e,t,n,r,a);e.dragData??={},(e.dragData[t]??={})[n]=r,pt(e,t)[n]=o}function Mt(e,t,n){const i=e.dragData?.[t];i&&(delete i[n],Object.keys(i).length||delete e.dragData[t],Object.keys(e.dragData).length||delete e.dragData)}function ot(e){if(!Number.isFinite(e)||e<2**-12||e>2**12)throw Error("Invalid drag multiplier.")}function ri(e,t){ot(t);const n=[];for(const[i,a]of Object.entries(e.dragData?.initial??{}))n.push(["initial",+i,Ge(e,"initial",+i,a,t)]);for(const[i,a,r]of n)pt(e,i)[a]=r;e.dragScale=t}function ai(e,t){ot(t);const n=e.velocityMultiplier??1,i=e.velocities.map((a,r)=>{const o=e.dragData?.velocity?.[r];if(o)return Ge(e,"velocity",r,o,t);const c=a.map(s=>s*(t/n));if(c.some(s=>!Number.isFinite(s)||Math.abs(s)>We))throw Error("This multiplier puts a velocity outside the editor range.");return c});e.velocities=i,e.velocityMultiplier=t}const gn=["mode","step","iteration","trial","detail","selected","tool","picks","camera","settings","range","savedReplay","initialPin","lineSteps","newtonRange","highlight"],yn=["dt","steps","young","poisson","density","gravity","groundY","dHat","kappa","maxNewton","tolerance","collision","armijo","shrink","maxTrials","logPenalty","selfCollision","statics"],$e=(e,t)=>JSON.stringify(e)===JSON.stringify(t),bn=(e,t)=>e.rest.length===t.rest.length?t.velocities:e.rest.map(()=>[0,0]);function Vt(e,t,n){const i=[];return n.forEach((a,r)=>{e[a]!==void 0&&!$e(e[a],t[a])&&i.push(r,e[a])}),i}function Bt(e,t,n){const i={...t};if(!Array.isArray(e)||e.length%2)throw Error("Invalid settings.");for(let a=0;a<e.length;a+=2){const r=e[a];if(!Number.isInteger(r)||r<0||r>=n.length)throw Error("Unknown setting.");i[n[r]]=e[a+1]}return i}function vt(e,t,n){const i=[];return e.forEach((a,r)=>{!n?.[r]&&!$e(a,t[r])&&i.push(r,...a)}),i}function _t(e,t){const n=t.map(i=>[...i]);if(!Array.isArray(e)||e.length%3)throw Error("Invalid coordinate edits.");for(let i=0;i<e.length;i+=3){const a=e[i];if(!Number.isInteger(a)||a<0||a>=n.length)throw Error("Invalid node index.");n[a]=[e[i+1],e[i+2]]}return n}function oi(e,t,n,i){const a={};e.backend!==n.backend&&(a.b=e.backend),$e(e.rest,n.rest)||(a.r=e.rest),$e(e.triangles,n.triangles)||(a.t=e.triangles),e.forces&&(a.f=vt(e.forces,e.rest.map(()=>[0,0]),e.dragData?.force)),e.pinned.length&&(a.p=e.pinned),e.dragScale!==void 0&&(a.s=e.dragScale),e.velocityMultiplier!==void 0&&(a.m=e.velocityMultiplier);for(const[v,b]of[["i",vt(e.initial,e.rest,e.dragData?.initial)],["v",vt(e.velocities,bn(e,n),e.dragData?.velocity)],["c",Vt(e.params,n.params,yn)],["w",Vt(t,i,gn)]])b.length&&(a[v]=b);const r=new TextEncoder().encode(JSON.stringify(a)),o=[];for(const[v,b]of Pt.entries())for(const[g,E]of Object.entries(e.dragData?.[b]??{})){const A=Ge(e,b,+g,E,Rt(e,b));if(!$e(A,pt(e,b)[g]))throw Error("Drag values differ from their stored coordinates.");const w=E[2]==="polar"?64:0,q=b==="force"?32:v<<7;o.push(q|w|Number(g),E[0],E[1])}if(r.length+o.length+2>nt)throw Error("This scene exceeds the share-link size limit.");const c=Uint8Array.from([r.length&255,r.length>>8,...r,...o]),s=Kn(c),p=s.length<c.length,d=p?s:c;return(e.forces||e.params.statics!==void 0||t.mode==="force"?"#ipc4=":"#ipc3=")+(p?"01":"00")+Array.from(d,v=>v.toString(16).padStart(2,"0")).join("")}function si(e,t,n,i=!1){if(e.length>2*(nt+1)||!/^(?:[\da-f]{2})+$/i.test(e))throw Error("Invalid hexadecimal scene link.");const a=Uint8Array.from(e.match(/../g),p=>parseInt(p,16));if(a[0]>1)throw Error("Unknown compression method.");const r=a[0]===0?a.subarray(1):mn(a.subarray(1),new Uint8Array(nt+1));if(r.length<2||r.length>nt)throw Error("Invalid scene length.");const o=2+r[0]+256*r[1];if(o>r.length||(r.length-o)%3)throw Error("Incomplete packed scene.");const c=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(r.subarray(2,o))),s={...t,backend:c.b??t.backend,rest:c.r??t.rest,triangles:c.t??t.triangles,pinned:c.p??[],params:Bt(c.c??[],t.params,yn)};if(!Array.isArray(s.rest)||s.rest.length>24)throw Error("Invalid rest mesh.");i&&c.f!==void 0&&(s.forces=_t(c.f,s.rest.map(()=>[0,0]))),s.initial=_t(c.i??[],s.rest),s.velocities=_t(c.v??[],bn(s,t)),c.s!==void 0&&(ot(c.s),s.dragScale=c.s),c.m!==void 0&&(ot(c.m),s.velocityMultiplier=c.m);for(let p=o;p<r.length;p+=3){const d=i&&r[p]&32;if(d&&(!s.forces||(r[p]&192)!==64))throw Error("Invalid force vector tag.");const v=d?"force":Pt[r[p]>>7],b=r[p]&(i?31:63),g=[r[p+1],r[p+2]];r[p]&64&&g.push("polar");const E=Ge(s,v,b,g,Rt(s,v));s.dragData??={};const A=s.dragData[v]??={};if(A[b])throw Error("Duplicate packed node vector.");A[b]=g,pt(s,v)[b]=E}return{scene:s,view:Bt(c.w??[],n,gn)}}const Jt="#ipc2=",Wt="#ipc1=",li=["polyfem","polyfem-js","polyfem-compare","wasm","js","compare"],xt=32*1024,ci=["rest","initial","velocity","force","replay","source"],vn={dt:[1e-4,.2],steps:[1,120],young:[.01,1e5],poisson:[0,.49],density:[.01,1e3],gravity:[0,100],groundY:[-100,100],dHat:[.001,2],kappa:[.001,1e6],maxNewton:[1,50],tolerance:[1e-10,.1],armijo:[1e-6,.25],shrink:[.1,.9],maxTrials:[1,40]};function Lt(){const e=[[-.64,.14],[.47,.22],[.36,1.03],[-.58,.93]];return{backend:"polyfem",rest:e,initial:e.map(t=>t.slice()),velocities:[[.55,-6],[.35,-6.4],[.35,-6.4],[.55,-6]],triangles:[[0,1,2],[0,2,3]],pinned:[],params:{dt:.025,steps:45,young:90,poisson:.3,density:1,gravity:9.81,groundY:0,dHat:.08,kappa:200,maxNewton:35,tolerance:1e-6,collision:!0,armijo:1e-4,shrink:.5,maxTrials:40}}}function di(){const e=Lt();return e.params.gravity=0,e}function it(){return{mode:"rest",step:0,iteration:0,trial:0,detail:!1}}function pi(e){if(!li.includes(e.backend))throw new Error("Unknown solver backend.");const t=e.rest?.length,n=[e.rest,e.initial,e.velocities];e.forces!==void 0&&n.push(e.forces);for(const a of n){const r=a===e.velocities?We:1e5;if(!Array.isArray(a)||a.length!==t||t>24||!a.every(o=>Array.isArray(o)&&o.length===2&&o.every(c=>Number.isFinite(c)&&Math.abs(c)<=r)))throw new Error("Invalid node coordinates, velocities or forces.")}const i=a=>Number.isInteger(a)&&a>=0&&a<t;if(!Array.isArray(e.triangles)||e.triangles.length>40||!e.triangles.every(a=>Array.isArray(a)&&a.length===3&&a.every(i))||!Array.isArray(e.pinned)||!e.pinned.every(i))throw new Error("Invalid triangle or fixed-node index.");for(const[a,[r,o]]of Object.entries(vn)){const c=e.params?.[a];if(!Number.isFinite(c)||c<r||c>o||["steps","maxNewton","maxTrials"].includes(a)&&!Number.isInteger(c))throw new Error(`Invalid parameter ${a}.`)}if(e.params.logPenalty!==void 0&&!["trace-of-square","squared-strain-log"].includes(e.params.logPenalty))throw new Error("Unknown elastic material.");if(e.params.statics!==void 0&&typeof e.params.statics!="boolean")throw new Error("Invalid simulation mode.");if(typeof e.params.collision!="boolean"||e.params.selfCollision!==void 0&&typeof e.params.selfCollision!="boolean")throw new Error("Invalid collision setting.")}function He(e,t){const n=e.backend===void 0?{...e,backend:"js"}:e;return oi(n,t,Lt(),it())}function ui(e=location.hash){const t={scene:di(),view:it()};if(!e)return t;try{let n,i;if(e.startsWith("#ipc3=")||e.startsWith("#ipc4="))({scene:n,view:i}=si(e.slice(6),Lt(),it(),e.startsWith("#ipc4=")));else{const a=e.startsWith(Wt);if(!a&&!e.startsWith(Jt))throw new Error("Unknown link version.");const r=e.slice(a?Wt.length:Jt.length);if(r.length>xt*1.4||!/^[a-zA-Z0-9_-]+$/.test(r))throw new Error("Invalid link encoding.");const o=Uint8Array.from(atob(r.replaceAll("-","+").replaceAll("_","/")),s=>s.charCodeAt(0)),c=mn(o,new Uint8Array(xt+1));if(c.length>xt)throw new Error("Scene exceeds the size limit.");({scene:n,view:i}=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(c))),a&&n.backend===void 0&&(n.backend="js")}for(const a of["armijo","shrink","maxTrials"])n.params[a]===void 0&&(n.params[a]=t.scene.params[a]);if(pi(n),!i||!ci.includes(i.mode))throw new Error("Invalid editor or replay mode.");for(const a of["step","iteration","trial"])if(!Number.isSafeInteger(i[a])||i[a]<0)throw new Error("Invalid replay selection.");return{scene:n,view:{...it(),...i}}}catch(n){return{...t,warning:`Could not open this scene. ${n.message}`}}}let Fe,Ie,qe=12,Gt=0;function _n(){if(clearTimeout(Fe),Fe=void 0,!Ie)return;const e=performance.now();if(qe=Math.min(12,qe+(e-Gt)/400),Gt=e,qe<1){Fe=setTimeout(_n,Math.ceil((1-qe)*400));return}location.href!==Ie&&(history.replaceState(null,"",Ie),qe-=1),Ie=void 0}function fi(e,t){const n=new URL(location.href);return n.hash=He(e,t),Ie=n.href,Fe||_n(),n.href}if(typeof window<"u"){let e=function(){clearTimeout(Fe),Fe=void 0,Ie=void 0};window.addEventListener("popstate",e),window.addEventListener("hashchange",e)}const mi=[{id:"static-loaded-shear",scene:{rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[-.125,.875]],triangles:[[0,1,2]],pinned:[0,1],velocities:[[0,0],[0,0],[3,-4]],params:{dt:.05,steps:3,young:30,poisson:.25,density:3,gravity:3,groundY:0,dHat:.08,kappa:200,maxNewton:30,tolerance:1e-10,collision:!1,armijo:1e-4,shrink:.5,maxTrials:40,statics:!0},forces:[[90,-13],[50,20],[1.5,1.5]],backend:"polyfem"},frames:[{step:0,positions:[[0,0],[1,0],[-.125,.875]],acceptedAlphas:[]},{step:1,positions:[[0,0],[1,0],[.25,.9999999999999996]],acceptedAlphas:[1,1,1,1]}]},{id:"dynamic-loaded-translation",scene:{rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[0,1]],triangles:[[0,1,2]],pinned:[],velocities:[[.25,.75],[.25,.75],[.25,.75]],params:{dt:.05,steps:3,young:30,poisson:.25,density:3,gravity:3,groundY:0,dHat:.08,kappa:200,maxNewton:30,tolerance:1e-10,collision:!1,armijo:1e-4,shrink:.5,maxTrials:40,statics:!1},forces:[[1,.5],[1,.5],[1,.5]],backend:"polyfem"},frames:[{step:0,time:0,positions:[[0,0],[1,0],[0,1]],acceptedAlphas:[]},{step:1,time:.05,positions:[[.0175,.032499999999999994],[1.0175,.03250000000000001],[.0175,1.0325]],acceptedAlphas:[1]},{step:2,time:.1,positions:[[.04000000000000001,.05999999999999998],[1.04,.06000000000000001],[.04,1.06]],acceptedAlphas:[1]},{step:3,time:.15000000000000002,positions:[[.06750000000000002,.08249999999999995],[1.0675000000000001,.08250000000000002],[.0675,1.0825]],acceptedAlphas:[1]}]}],hi={cases:mi},gi=[{id:"squared-strain-shear",scene:{backend:"polyfem",rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[.25,.875]],velocities:[[0,0],[0,0],[0,0]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:5,young:2.6,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40,logPenalty:"squared-strain-log"}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.25,.875]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.24846151632287305,.8739978398838588]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.24541256077249224,.8720185117496109]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.24089409965849787,.8690983269058031]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.23495897408935332,.8652836985336759]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.2276706017694822,.860629675757598]],acceptedAlphas:[1,1]}]}],yi={cases:gi},bi=[{id:"spectral-area-preserving-stretch",scene:{backend:"polyfem",rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1.25,0],[0,.8]],velocities:[[0,0],[0,0],[0,0]],triangles:[[0,1,2]],pinned:[0],params:{dt:.025,steps:5,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40,logPenalty:"trace-of-square"}},frames:[{step:0,time:0,positions:[[0,0],[1.25,0],[0,.8]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1.2098011351717695,0],[0,.8422417497445043]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1.1411487629316202,0],[0,.9075120469099891]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1.0596484719998722,0],[0,.9779067696652367]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[0,0],[.9822485255501785,0],[0,1.0396182581112623]],acceptedAlphas:[1,1,1]},{step:5,time:.125,positions:[[0,0],[.9235632763237831,0],[0,1.0836692963802623]],acceptedAlphas:[1,1,1]}]}],vi={cases:bi},_i="76205bfd1247570abbb9e552347b8b44cc62b0b2",xi=[{id:"clamped-triangle",scene:{backend:"polyfem",rest:[[0,0],[1,0],[.5,1]],initial:[[0,0],[1,0],[.5,1]],velocities:[[0,0],[0,0],[.7,-2.5]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.5,1]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.5164334085778781,.9495342947979925]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.5308636477128545,.9189958618135469]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.5425333113514621,.9106350348790093]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.5508994076656185,.9215278384914645]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.5556533852270572,.9454756427039739]],acceptedAlphas:[1,1]},{step:6,time:.15000000000000002,positions:[[0,0],[1,0],[.5567256499323121,.9751924498613211]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[0,0],[1,0],[.5542752426393407,1.0040032297637047]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[0,0],[1,0],[.5486662110701797,1.0268599995780476]],acceptedAlphas:[1,1]}]},{id:"ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-2],[0,-2],[0,-2]],triangles:[[0,1,2]],pinned:[],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,.09999999999999999],[1,.1],[.5,1.0999999999999999]],acceptedAlphas:[1]},{step:2,time:.05,positions:[[-.0010950758939831371,.06978226835676596],[1.0010950758939832,.06978226835676596],[.5,1.0535317764075693]],acceptedAlphas:[1,1,1,1,1,1]},{step:3,time:.07500000000000001,positions:[[-.004876736124353086,.06720988908934754],[1.0048767361243531,.06720988908934754],[.5,1.0178317204504754]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[-.011040261579096418,.07159374182091813],[1.0110402615790963,.07159374182091813],[.5,.9978430952884986]],acceptedAlphas:[1,1,1,1]},{step:5,time:.125,positions:[[-.017424818806790462,.07446949968346098],[1.0174248188067905,.07446949968346098],[.5,.9940097527507415]],acceptedAlphas:[1,1,1,1]},{step:6,time:.15000000000000002,positions:[[-.0214250355613755,.07538202246638055],[1.0214250355613754,.07538202246638055],[.5,1.0033347503815755]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[-.021325422584530265,.07578714446998641],[1.0213254225845303,.0757871444699864],[.5,1.0213840071718412]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[-.016914613820145107,.0765799252190838],[1.016914613820145,.07657992521908379],[.5,1.043772912288016]],acceptedAlphas:[1,1,1]}]},{id:"ccd-ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-4],[0,-4],[0,-4]],triangles:[[0,1,2]],pinned:[],params:{dt:.055,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.055,positions:[[-.010233016552249499,.06673312951628989],[1.0102330165522495,.06673312951628989],[.5,.9991381397156187]],acceptedAlphas:[.340681791305542,1,1,1,1,1]},{step:2,time:.11,positions:[[-.02338665976476967,.06808614287613736],[1.0233866597647696,.06808614287613736],[.5,.9585404521695099]],acceptedAlphas:[1,1,1]},{step:3,time:.165,positions:[[-.02416673789296134,.07369341288092676],[1.0241667378929613,.07369341288092676],[.5,.9915859194341713]],acceptedAlphas:[1,1,1,1]},{step:4,time:.22,positions:[[-.01239692217315375,.07710070308433253],[1.0123969221731537,.07710070308433253],[.5,1.0469005216207057]],acceptedAlphas:[1,1,1,1]},{step:5,time:.275,positions:[[.0010987745137286296,.08480365180746859],[.9989012254862714,.08480365180746859],[.5,1.0936238067677797]],acceptedAlphas:[1,1,1,1]},{step:6,time:.33,positions:[[.0078049069059686555,.10097086395461607],[.9921950930940313,.10097086395461607],[.5,1.1234185650668307]],acceptedAlphas:[1,1,1]},{step:7,time:.385,positions:[[.007066955196899137,.1233219040345769],[.9929330448031009,.1233219040345769],[.5,1.140845667500255]],acceptedAlphas:[1,1]},{step:8,time:.44,positions:[[.0029013494193393928,.14776558199445883],[.9970986505806606,.14776558199445883],[.5,1.154087494173837]],acceptedAlphas:[1,1]}]},{id:"interior-pin-and-detached-island",scene:{backend:"polyfem",rest:[[0,0],[1,0],[1,1],[0,1],[.5,.5],[2,0],[3,0],[2.5,1]],initial:[[.03,.01],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],velocities:[[.2,.3],[-.1,-.3],[.08,.9],[-.7,-.46],[0,0],[.7,-.4],[.7,-.4],[.7,-.4]],triangles:[[2,3,4],[1,2,4],[5,6,7],[0,1,4],[3,0,4]],pinned:[4],params:{dt:.025,steps:5,young:90,poisson:.3,density:3.7,gravity:9.81,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[.03,.010000000000000002],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],acceptedAlphas:[]},{step:1,time:.025,positions:[[.03768624077066424,.014025107431457545],[1.0348422296699875,-.018064363268503924],[1.012103236506,1.0381027868780464],[-.045159394006559085,.9744979399376527],[.53,.55],[2.1275,-.036131250000000004],[3.1275,-.036131250000000004],[2.6275,.9638687499999999]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[.04747192909230258,.013971684512035554],[1.0274080894669444,-.02620244147935486],[1.0135030838531933,1.0509093797606188],[-.057819478432955984,.9555504473215117],[.53,.55],[2.145,-.05839375000000001],[3.145,-.058393750000000015],[2.645,.94160625]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[.05877096035215283,.00943807477003783],[1.0182890715859736,-.034060393113829204],[1.013810336954147,1.0581509124583528],[-.06815792966452533,.9340228280174554],[.53,.55],[2.1624999999999996,-.08678750000000002],[3.1624999999999996,-.08678750000000003],[2.6624999999999996,.9132125]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[.07106852931854644,.00030095423359433445],[1.0082371209865668,-.041394164174912304],[1.0129891566201854,1.0601409043557235],[-.07660538282208029,.9109746305466311],[.53,.55],[2.1799999999999997,-.12131250000000003],[3.1799999999999997,-.12131250000000005],[2.6799999999999997,.8786875]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[.0839665513010375,-.013233658314544948],[.9980952226026255,-.04803588161467615],[1.011267220280283,1.0576838316345183],[-.08373407234657122,.8875431903251216],[.53,.55],[2.1975,-.16196875000000005],[3.1975,-.16196875000000005],[2.6975,.8380312499999999]],acceptedAlphas:[1,1]}]}],xn={revision:_i,cases:xi},Ei=`#include "trace.hpp"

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
`,wi=`diff --git a/src/polyfem/varforms/NonlinearElasticVarForm.cpp b/src/polyfem/varforms/NonlinearElasticVarForm.cpp
index 98ceba6..7281fa0 100644
--- a/src/polyfem/varforms/NonlinearElasticVarForm.cpp
+++ b/src/polyfem/varforms/NonlinearElasticVarForm.cpp
@@ -755,6 +755,8 @@ namespace polyfem::varform
 
 			if (initial_condition_override && initial_condition_override->solution.size() != 0)
 				initial_solution(sol, initial_condition_override);
+			else if (!args["initial_conditions"]["solution"].empty())
+				rhs_assembler_->initial_solution(sol);
 			else if (sol.size() <= 0)
 				initial_solution(sol, initial_condition_override);
 
@@ -770,8 +772,24 @@ namespace polyfem::varform
 		}
 		else
 		{
-			init_solve(sol, 1.0, initial_condition_override);
-			solve_tensor_nonlinear(0, sol, true);
+#ifdef __EMSCRIPTEN__
+			playground_ordering(space_.space_in_node_to_node.data(), space_.space_in_node_to_node.size());
+			playground_begin(0);
+			try
+			{
+#endif
+				init_solve(sol, 1.0, initial_condition_override);
+				solve_tensor_nonlinear(0, sol, true);
+#ifdef __EMSCRIPTEN__
+			}
+			catch (const std::exception &error)
+			{
+				playground_status(NAN, false, error.what());
+				playground_step(0, sol.data(), sol.size());
+				throw;
+			}
+			playground_step(0, sol.data(), sol.size());
+#endif
 			if (post_step)
 				post_step(0, sol);
 		}
`,Si=`diff --git a/json-specs/input-spec.json b/json-specs/input-spec.json
index 5588f88..b2faec3 100644
--- a/json-specs/input-spec.json
+++ b/json-specs/input-spec.json
@@ -1126,6 +1126,7 @@
         "type": "object",
         "optional": [
             "enabled",
+            "self_contact",
             "dhat",
             "dhat_percentage",
             "epsv",
@@ -1240,6 +1241,12 @@
         "type": "float",
         "doc": "Control the smoothness of normal angle contraints of contact pairs."
     },
+    {
+        "pointer": "/contact/self_contact",
+        "default": true,
+        "type": "bool",
+        "doc": "Allow contact between deformable mesh vertices and primitives."
+    },
     {
         "pointer": "/contact/enabled",
         "default": false,
diff --git a/src/polyfem/varforms/NonlinearElasticVarForm.cpp b/src/polyfem/varforms/NonlinearElasticVarForm.cpp
index 98ceba6..1e905dd 100644
--- a/src/polyfem/varforms/NonlinearElasticVarForm.cpp
+++ b/src/polyfem/varforms/NonlinearElasticVarForm.cpp
@@ -516,10 +516,11 @@ namespace polyfem::varform
 			is_on_surface, is_orientable_vertex, is_fixed_vertex, collision_vertices, collision_edges, collision_triangles,
 			displacement_map);
 
-		collision_mesh_.can_collide = [&collision_mesh_, num_fe_collision_vertices](size_t vi, size_t vj) {
-			// obstacles do not collide with other obstacles
-			return collision_mesh_.to_full_vertex_id(vi) < num_fe_collision_vertices
-				   || collision_mesh_.to_full_vertex_id(vj) < num_fe_collision_vertices;
+		const bool self_contact = args.at("contact").value("self_contact", true);
+		collision_mesh_.can_collide = [&collision_mesh_, num_fe_collision_vertices, self_contact](size_t vi, size_t vj) {
+			const bool i_is_mesh = collision_mesh_.to_full_vertex_id(vi) < num_fe_collision_vertices;
+			const bool j_is_mesh = collision_mesh_.to_full_vertex_id(vj) < num_fe_collision_vertices;
+			return i_is_mesh != j_is_mesh || (self_contact && i_is_mesh && j_is_mesh);
 		};
 
 		collision_mesh_.init_area_jacobians();
`,Ti=`diff --git a/json-specs/elastic-material-parameters.json b/json-specs/elastic-material-parameters.json
index c4ebf64..b7e71d0 100644
--- a/json-specs/elastic-material-parameters.json
+++ b/json-specs/elastic-material-parameters.json
@@ -20,6 +20,7 @@
             "FixedCorotational",
             "VolumePenalty",
             "AMIPS",
+            "SquaredStrainLog2D",
             "InversionBarrier"
         ],
         "doc": "Elastic material type"
@@ -420,6 +421,40 @@
         ],
         "doc": "Material Parameters including ID"
     },
+    {
+        "pointer": "/",
+        "type": "object",
+        "type_name": "SquaredStrainLog2D",
+        "required": [
+            "type",
+            "E",
+            "nu"
+        ],
+        "optional": [
+            "id",
+            "rho",
+            "phi",
+            "psi"
+        ],
+        "doc": "Material Parameters including ID, Young's modulus ($E$), Poisson's ratio ($\\\\nu$), density ($\\\\rho$)"
+    },
+    {
+        "pointer": "/",
+        "type": "object",
+        "type_name": "SquaredStrainLog2D",
+        "required": [
+            "type",
+            "lambda",
+            "mu"
+        ],
+        "optional": [
+            "id",
+            "rho",
+            "phi",
+            "psi"
+        ],
+        "doc": "Material Parameters including ID, Lamé first ($\\\\lambda$), Lamé second ($\\\\mu$), density ($\\\\rho$)"
+    },
     {
         "pointer": "/",
         "type": "object",
diff --git a/src/polyfem/assembler/AssemblerUtils.cpp b/src/polyfem/assembler/AssemblerUtils.cpp
index ecaabb3..5beb5fa 100644
--- a/src/polyfem/assembler/AssemblerUtils.cpp
+++ b/src/polyfem/assembler/AssemblerUtils.cpp
@@ -14,6 +14,7 @@
 #include <polyfem/assembler/MooneyRivlin3ParamSymbolic.hpp>
 #include <polyfem/assembler/SumModel.hpp>
 #include <polyfem/assembler/AMIPSEnergy.hpp>
+#include <polyfem/assembler/SquaredStrainLog2D.hpp>
 #include <polyfem/assembler/MultiModel.hpp>
 #include <polyfem/assembler/NavierStokes.hpp>
 #include <polyfem/assembler/NeoHookeanElasticity.hpp>
@@ -125,6 +126,8 @@ namespace polyfem
 
 			else if (formulation == "AMIPS")
 				return std::make_shared<AMIPSEnergy>();
+			else if (formulation == "SquaredStrainLog2D")
+				return std::make_shared<SquaredStrainLog2D>();
 			else if (formulation == "FixedCorotational")
 				return std::make_shared<FixedCorotational>();
 
@@ -283,6 +286,7 @@ namespace polyfem
 				"FixedCorotational",
 				"VolumePenalty",
 				"AMIPS",
+				"SquaredStrainLog2D",
 				"MaterialSum",
 				"MultiModels"};
 
diff --git a/src/polyfem/assembler/GenericElasticOther.cpp b/src/polyfem/assembler/GenericElasticOther.cpp
index f30e514..26c46a3 100644
--- a/src/polyfem/assembler/GenericElasticOther.cpp
+++ b/src/polyfem/assembler/GenericElasticOther.cpp
@@ -1,5 +1,6 @@
 #include "VolumePenalty.hpp"
 #include "AMIPSEnergy.hpp"
+#include "SquaredStrainLog2D.hpp"
 
 #include "GenericElastic.cpp"
 
@@ -7,4 +8,5 @@ namespace polyfem::assembler
 {
 	template class GenericElastic<VolumePenalty>;
 	template class GenericElastic<AMIPSEnergy>;
+	template class GenericElastic<SquaredStrainLog2D>;
 } // namespace polyfem::assembler
diff --git a/src/polyfem/assembler/SquaredStrainLog2D.hpp b/src/polyfem/assembler/SquaredStrainLog2D.hpp
new file mode 100644
index 0000000..3abac22
--- /dev/null
+++ b/src/polyfem/assembler/SquaredStrainLog2D.hpp
@@ -0,0 +1,40 @@
+#pragma once
+
+#include <polyfem/assembler/GenericElastic.hpp>
+#include <polyfem/assembler/MatParams.hpp>
+
+namespace polyfem::assembler
+{
+	// Literal 2D energy ||F^T F - I||_F^2 + mu log(det F).
+	class SquaredStrainLog2D : public GenericElastic<SquaredStrainLog2D>
+	{
+	public:
+		std::string name() const override { return "SquaredStrainLog2D"; }
+		bool allow_inversion() const override { return false; }
+		std::map<std::string, ParamFunc> parameters() const override { return {}; }
+
+		void add_multimaterial(int index, const json &params, const Units &units, const io::ResourceIO &resources) override
+		{
+			if (size() != 2)
+				log_and_throw_error("SquaredStrainLog2D requires a 2D mesh.");
+			params_.add_multimaterial(index, params, false, units.stress(), resources);
+		}
+
+		template <typename T>
+		T elastic_energy(const RowVectorNd &p, double t, int el_id, const DefGradMatrix<T> &F) const
+		{
+			double lambda, mu;
+			params_.lambda_mu(p, p, t, el_id, lambda, mu);
+			const T J = polyfem::utils::determinant(F);
+			if (J <= 0.0)
+				return T(std::numeric_limits<double>::infinity());
+			const T xx = F(0, 0) * F(0, 0) + F(1, 0) * F(1, 0) - 1.0;
+			const T yy = F(0, 1) * F(0, 1) + F(1, 1) * F(1, 1) - 1.0;
+			const T xy = F(0, 0) * F(0, 1) + F(1, 0) * F(1, 1);
+			return xx * xx + yy * yy + 2.0 * xy * xy + mu * log(J);
+		}
+
+	private:
+		LameParameters params_;
+	};
+} // namespace polyfem::assembler
diff --git a/src/polyfem/varforms/VarFormFactory.cpp b/src/polyfem/varforms/VarFormFactory.cpp
index 039d122..6c815c0 100644
--- a/src/polyfem/varforms/VarFormFactory.cpp
+++ b/src/polyfem/varforms/VarFormFactory.cpp
@@ -49,6 +49,7 @@ namespace polyfem::varform
 				   || formulation == "HGODispersion"
 				   || formulation == "ActiveFiber"
 				   || formulation == "AMIPS"
+				   || formulation == "SquaredStrainLog2D"
 				   || formulation == "FixedCorotational";
 		}
 
`,Ai=`diff --git a/json-specs/elastic-material-parameters.json b/json-specs/elastic-material-parameters.json
index c4ebf64..397429c 100644
--- a/json-specs/elastic-material-parameters.json
+++ b/json-specs/elastic-material-parameters.json
@@ -7,6 +7,7 @@
             "HookeLinearElasticity",
             "SaintVenant",
             "NeoHookean",
+            "SpectralLog2D",
             "MooneyRivlin",
             "MooneyRivlin3Param",
             "MooneyRivlin3ParamSymbolic",
@@ -58,6 +59,40 @@
         ],
         "doc": "Material Parameters including ID, Lamé first ($\\\\lambda$), Lamé second ($\\\\mu$), density ($\\\\rho$)"
     },
+    {
+        "pointer": "/",
+        "type": "object",
+        "type_name": "SpectralLog2D",
+        "required": [
+            "type",
+            "E",
+            "nu"
+        ],
+        "optional": [
+            "id",
+            "rho",
+            "phi",
+            "psi"
+        ],
+        "doc": "Material Parameters including ID, Young's modulus ($E$), Poisson's ratio ($\\\\nu$), density ($\\\\rho$)"
+    },
+    {
+        "pointer": "/",
+        "type": "object",
+        "type_name": "SpectralLog2D",
+        "required": [
+            "type",
+            "lambda",
+            "mu"
+        ],
+        "optional": [
+            "id",
+            "rho",
+            "phi",
+            "psi"
+        ],
+        "doc": "Material Parameters including ID, Lamé first ($\\\\lambda$), Lamé second ($\\\\mu$), density ($\\\\rho$)"
+    },
     {
         "pointer": "/",
         "type": "object",
diff --git a/src/polyfem/assembler/AssemblerUtils.cpp b/src/polyfem/assembler/AssemblerUtils.cpp
index ecaabb3..a55f980 100644
--- a/src/polyfem/assembler/AssemblerUtils.cpp
+++ b/src/polyfem/assembler/AssemblerUtils.cpp
@@ -22,6 +22,7 @@
 #include <polyfem/assembler/HGOFiber.hpp>
 #include <polyfem/assembler/ActiveFiber.hpp>
 #include <polyfem/assembler/HGODispersion.hpp>
+#include <polyfem/assembler/SpectralLog2D.hpp>
 #include <polyfem/assembler/OgdenElasticity.hpp>
 #include <polyfem/assembler/VolumePenalty.hpp>
 #include <polyfem/assembler/SaintVenantElasticity.hpp>
@@ -83,6 +84,8 @@ namespace polyfem
 				return std::make_shared<SaintVenantElasticity>();
 			else if (formulation == "NeoHookean")
 				return std::make_shared<NeoHookeanElasticity>();
+			else if (formulation == "SpectralLog2D")
+				return std::make_shared<SpectralLog2D>();
 			else if (formulation == "IsochoricNeoHookean")
 				return std::make_shared<IsochoricNeoHookean>();
 			else if (formulation == "MooneyRivlin")
@@ -271,6 +274,7 @@ namespace polyfem
 				"HookeLinearElasticity",
 				"SaintVenant",
 				"NeoHookean",
+				"SpectralLog2D",
 				"MooneyRivlin",
 				"MooneyRivlin3Param",
 				"MooneyRivlin3ParamSymbolic",
diff --git a/src/polyfem/assembler/GenericElasticNH.cpp b/src/polyfem/assembler/GenericElasticNH.cpp
index a0d73a6..2ceaea8 100644
--- a/src/polyfem/assembler/GenericElasticNH.cpp
+++ b/src/polyfem/assembler/GenericElasticNH.cpp
@@ -1,10 +1,12 @@
 #include "NeoHookeanElasticityAutodiff.hpp"
 #include "IsochoricNeoHookean.hpp"
 
+#include "SpectralLog2D.hpp"
 #include "GenericElastic.cpp"
 
 namespace polyfem::assembler
 {
 	template class GenericElastic<NeoHookeanAutodiff>;
 	template class GenericElastic<IsochoricNeoHookean>;
+	template class GenericElastic<SpectralLog2D>;
 } // namespace polyfem::assembler
diff --git a/src/polyfem/assembler/SpectralLog2D.hpp b/src/polyfem/assembler/SpectralLog2D.hpp
new file mode 100644
index 0000000..91cc3b8
--- /dev/null
+++ b/src/polyfem/assembler/SpectralLog2D.hpp
@@ -0,0 +1,52 @@
+#pragma once
+
+#include <polyfem/assembler/GenericElastic.hpp>
+#include <polyfem/assembler/MatParams.hpp>
+
+namespace polyfem::assembler
+{
+	// Playground material with lambda/8 * tr((log C)^2), C = F^T F.
+	class SpectralLog2D : public GenericElastic<SpectralLog2D>
+	{
+	public:
+		std::string name() const override { return "SpectralLog2D"; }
+		bool allow_inversion() const override { return false; }
+		std::map<std::string, ParamFunc> parameters() const override { return {}; }
+
+		void add_multimaterial(int index, const json &params, const Units &units, const io::ResourceIO &resources) override
+		{
+			if (size() != 2)
+				log_and_throw_error("SpectralLog2D requires a 2D mesh.");
+			params_.add_multimaterial(index, params, false, units.stress(), resources);
+		}
+
+		template <typename T>
+		T elastic_energy(const RowVectorNd &p, double t, int el_id, const DefGradMatrix<T> &F) const
+		{
+			double lambda, mu;
+			params_.lambda_mu(p, p, t, el_id, lambda, mu);
+			const T J = polyfem::utils::determinant(F);
+			if (J <= 0.0)
+				return T(std::numeric_limits<double>::infinity());
+			const T logJ = log(J);
+			const T a = F(0, 0) - F(1, 1), b = F(0, 1) + F(1, 0);
+			const T distortion = a * a + b * b;
+			const T u = distortion / (4.0 * J);
+			// The two log-eigenvalues of C are logJ +/- 2 asinh(sqrt(u)).
+			// Expand the square near equal stretches so its AD Hessian is regular at u=0.
+			T shape;
+			if (u < 1e-4)
+				shape = u * (1.0 + u * (-1.0 / 3.0 + u * (8.0 / 45.0 - u * (4.0 / 35.0))));
+			else
+			{
+				const T h = log(sqrt(u) + sqrt(1.0 + u));
+				shape = h * h;
+			}
+			return mu * (0.5 * distortion + J - 1.0 - logJ)
+				+ lambda * (0.25 * logJ * logJ + shape);
+		}
+
+	private:
+		LameParameters params_;
+	};
+} // namespace polyfem::assembler
diff --git a/src/polyfem/varforms/VarFormFactory.cpp b/src/polyfem/varforms/VarFormFactory.cpp
index 039d122..4b5f9a5 100644
--- a/src/polyfem/varforms/VarFormFactory.cpp
+++ b/src/polyfem/varforms/VarFormFactory.cpp
@@ -35,6 +35,7 @@ namespace polyfem::varform
 		{
 			return formulation == "SaintVenant"
 				   || formulation == "NeoHookean"
+				   || formulation == "SpectralLog2D"
 				   || formulation == "IsochoricNeoHookean"
 				   || formulation == "MooneyRivlin"
 				   || formulation == "MooneyRivlin3Param"
`,ki=`diff --git a/CMakeLists.txt b/CMakeLists.txt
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
`,Ni=`diff --git a/src/polysolve/nonlinear/Problem.hpp b/src/polysolve/nonlinear/Problem.hpp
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
`,Mi=`// Freestanding 2D IPC kernel. The host supplies validated topology and collects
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
static double rest[MAX_DOF], loads[MAX_DOF];
static double gradient[MAX_DOF], hessian[MAX_DOF][MAX_DOF], direction[MAX_DOF];
static int ndof, nfree, nelements, ncandidates;
static double dt, young, poisson, gravity, ground, dhat, kappa, tolerance, armijo, shrink;
static int ground_collision, max_newton, max_trials, material_mode, statics;
enum { NEO_HOOKEAN, SPECTRAL_LOG, SQUARED_STRAIN_LOG };

EXPORT("configure")
int configure(int vertices, int nf, int ne, int nc, double h, double E, double nu, double grav,
              double ground_y, double dh, double stiffness, double tol, double decrease, double factor,
              int ground_enabled, int iterations, int trials, int material, int static_solve) {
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
  ground_collision = ground_enabled;
  material_mode = material;
  statics = static_solve;
  max_newton = iterations;
  max_trials = trials;
  return 1;
}

// Input buffers are fixed-size module memory. Each instance holds one scene.
EXPORT("positions") double *positions(void) { return position; }
EXPORT("velocities") double *velocities(void) { return velocity; }
EXPORT("rest_positions") double *rest_positions(void) { return rest; }
EXPORT("forces") double *forces(void) { return loads; }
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

// h(u) = asinh(sqrt(u))². Use the same regular expansion as GenericElastic
// at repeated principal stretches, and differentiate with respect to u.
typedef struct { double value, first, second; } LogStretchShape;
static LogStretchShape log_stretch_shape(double u) {
  if (u < 1e-4) {
    const double A = -1.0 / 3, B = 8.0 / 45, C = -4.0 / 35;
    return (LogStretchShape){u * (1 + u * (A + u * (B + u * C))),
                             1 + u * (2 * A + u * (3 * B + u * 4 * C)),
                             2 * A + u * (6 * B + u * 12 * C)};
  }
  const double h = host_log(__builtin_sqrt(u) + __builtin_sqrt(1 + u));
  const double d1 = h / __builtin_sqrt(u * (1 + u));
  return (LogStretchShape){h * h, d1, (1 - (1 + 2 * u) * d1) / (2 * u * (1 + u))};
}

// Assemble derivatives of ||S||² + μ log(det F), S = FᵀF − I.
static double squared_strain_energy(double a, double b, double c, double d, double J,
                                    double logJ, double mu, double w, const Element *e, int derivatives) {
  const double xx = a * a + c * c - 1, xy = a * b + c * d, yy = b * b + d * d - 1;
  const double energy = w * (xx * xx + 2 * xy * xy + yy * yy + mu * logJ);
  if (!derivatives) return energy;
  double strain[6][3], log_det[6];
  for (int r = 0; r < 6; r++) {
    const int i = r / 2;
    const double x = e->gx[i], y = e->gy[i];
    const double fx = r % 2 ? c : a, fy = r % 2 ? d : b;
    const double dxx = 2 * fx * x, dxy = fx * y + fy * x, dyy = 2 * fy * y;
    strain[r][0] = dxx;
    strain[r][1] = dxy;
    strain[r][2] = dyy;
    log_det[r] = (r % 2 ? a * y - b * x : d * x - c * y) / J;
    gradient[e->dofs[r]] += w * (2 * (xx * dxx + 2 * xy * dxy + yy * dyy) + mu * log_det[r]);
  }
  for (int r = 0; r < 6; r++) {
    const int i = r / 2;
    const double *dr = strain[r];
    for (int s = 0; s < 6; s++) {
      const int j = s / 2;
      const double *ds = strain[s];
      const double curvature = (r % 2 == s % 2)
        ? e->gx[i] * (xx * e->gx[j] + xy * e->gy[j]) + e->gy[i] * (xy * e->gx[j] + yy * e->gy[j]) : 0;
      const double log_h = -log_det[2 * i + s % 2] * log_det[2 * j + r % 2];
      hessian[e->dofs[r]][e->dofs[s]] += w *
        (2 * (dr[0] * ds[0] + 2 * dr[1] * ds[1] + dr[2] * ds[2]) + 4 * curvature + mu * log_h);
    }
  }
  return energy;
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
  double logJ = host_log(J), w = statics ? e->area : e->area * dt * dt;
  if (material_mode == SQUARED_STRAIN_LOG)
    return squared_strain_energy(a, b, c, d, J, logJ, mu, w, e, derivatives);
  double shear = 0.5 * ((a - d) * (a - d) + (b + c) * (b + c));
  const int spectral = material_mode == SPECTRAL_LOG && lambda != 0;
  const double volume_lambda = spectral ? lambda / 2 : lambda, u = shear / (2 * J);
  const LogStretchShape shape = spectral ? log_stretch_shape(u) : (LogStretchShape){0};
  double density = mu * (shear + (J - 1 - logJ)) + 0.5 * volume_lambda * logJ * logJ;
  if (spectral) density += lambda * shape.value;
  double energy = w * density;
  if (!derivatives)
    return energy;
  double L = (volume_lambda * logJ - mu) / J, L2 = (volume_lambda + mu - volume_lambda * logJ) / (J * J), dJ[6], du[6];
  for (int i = 0; i < 3; i++) {
    dJ[2 * i] = d * e->gx[i] - c * e->gy[i];
    dJ[2 * i + 1] = a * e->gy[i] - b * e->gx[i];
    if (spectral) {
      double sx = (a - d) * e->gx[i] + (b + c) * e->gy[i];
      double sy = (b + c) * e->gx[i] - (a - d) * e->gy[i];
      du[2 * i] = (0.5 * sx - u * dJ[2 * i]) / J;
      du[2 * i + 1] = (0.5 * sy - u * dJ[2 * i + 1]) / J;
    }
  }
  for (int r = 0; r < 6; r++) {
    int i = r / 2, y = r % 2;
    double Fgrad = y ? c * e->gx[i] + d * e->gy[i] : a * e->gx[i] + b * e->gy[i];
    gradient[dofs[r]] += w * (mu * Fgrad + L * dJ[r]);
    if (spectral) gradient[dofs[r]] += w * lambda * shape.first * du[r];
    for (int s = 0; s < 6; s++) {
      int j = s / 2;
      double material = y == s % 2 ? mu * (e->gx[i] * e->gx[j] + e->gy[i] * e->gy[j])
                                   : L * (y ? -1 : 1) * cross(e->gx[i], e->gy[i], e->gx[j], e->gy[j]);
      hessian[dofs[r]][dofs[s]] += w * (material + L2 * dJ[r] * dJ[s]);
      if (spectral) {
        const int same_axis = y == s % 2;
        double d2J = same_axis ? 0 : (y ? -1 : 1) * cross(e->gx[i], e->gy[i], e->gx[j], e->gy[j]);
        double d2shear = same_axis ? e->gx[i] * e->gx[j] + e->gy[i] * e->gy[j] : -d2J;
        double d2u = (0.5 * d2shear - u * d2J - du[r] * dJ[s] - du[s] * dJ[r]) / J;
        hessian[dofs[r]][dofs[s]] += w * lambda * (shape.second * du[r] * du[s] + shape.first * d2u);
      }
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
  const double load_scale = statics ? 1 : dt * dt;
  for (int i = 0; i < ndof; i++) {
    double m = statics ? 0 : mass[i / 2], delta = x[i] - prediction[i];
    energy += 0.5 * m * delta * delta;
    if (loads[i]) energy -= load_scale * loads[i] * (x[i] - rest[i]);
    if (derivatives) {
      gradient[i] = m * delta - load_scale * loads[i];
      for (int j = 0; j < ndof; j++)
        hessian[i][j] = (j == i) ? m : 0;
    }
  }
  double mu = young / (2 * (1 + poisson)), lambda = (2 * mu * poisson) / (1 - 2 * poisson);
  for (int i = 0; i < nelements; i++)
    energy += elastic_energy(x, &elements[i], mu, lambda, derivatives);
  double h2 = dhat * dhat, stiffness = statics ? kappa : kappa * dt * dt;
  if (ground_collision) {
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
  if (ground_collision) {
    for (int i = 1; i < ndof; i += 2)
      if (x[i] + alpha * dx[i] <= ground)
        return GROUND;
  }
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
  if (!statics) {
    for (int k = 0; k < nfree; k++) {
      int i = free_dofs[k];
      prediction[i] += dt * velocity[i] - (i % 2 ? dt * dt * gravity : 0);
    }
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
  const int count = statics ? 1 : steps;
  for (int s = 0; s < count; s++) {
    for (int i = 0; i < ndof; i++)
      previous[i] = position[i];
    double residual;
    int status = solve_step(position, &residual);
    if (!status)
      for (int i = 0; i < ndof; i++)
        velocity[i] = statics ? 0 : (position[i] - previous[i]) / dt;
    trace_step(position, velocity, status, residual, s + 1);
    if (status)
      return;
  }
}
`,Ii=`template <typename T> IPC_TOOLKIT_HOST_DEVICE T barrier(const T d, const T dhat)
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
`,Fi=`// Adapted from PolySolve Backtracking::compute_descent_step_size and Armijo::criteria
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
`,Ci=`// Scheduling adapter for a single Web Worker. Pinned upstream kernels see one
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
`,Pi=`MIT License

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
`,Oi=`MIT License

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
`,Et="https://github.com/polyfem/polyfem/blob/"+xn.revision,Xt="https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862",Ri="https://github.com/ipc-sim/ipc-toolkit/blob/dff05854d74617f1e21ccb2bb321c45d7b4c6802",tt="https://github.com/lemma-farm/paraweb/tree/main/paraweb",Li=import.meta.url,Di=new URL("../polyfem-engine/THIRD-PARTY-NOTICES.txt",Li);function ji(e){e.innerHTML=`<article class="source-notes">
    <h2>C/C++ source</h2>
    <h3>PolyFEM reference solver</h3>
    <p>The PolyFEM backend cross-compiles the upstream C++ solver at <code>76205bfd</code> with Emscripten. By default PolyFEM assembles its P1 neo-Hookean material and advances it with implicit Euler. IPC Toolkit builds its collision set and evaluates contact. PolySolve computes the sparse Newton update and runs its line search. The playground supplies the scene as native input files in browser memory. <a href="${Et}/src/polyfem/assembler/NeoHookeanElasticity.cpp">Material</a> · <a href="${Et}/src/polyfem/time_integrator/ImplicitEuler.cpp">Time integrator</a> · <a href="${Et}/src/polyfem/solver/forms/BarrierContactForm.cpp">Contact</a> · <a href="${Xt}/src/polysolve/nonlinear/line_search/LineSearch.cpp">Line search</a></p>
    <h3>Constant forces and static equilibrium</h3>
    <p>A force is a world-space load at one mesh vertex. The editor passes it through PolyFEM’s nodal Neumann boundary data. Its potential is −f · u, where u is the vertex displacement. A force on a pinned vertex does no work while the pin holds.</p>
    <p>Dynamics applies these forces at every implicit Euler step. Statics calls PolyFEM’s static nonlinear solver once to minimize elastic, contact and load potential energy, including gravity. The browser patch passes the initial displacement into that solve and records its Newton iterates and line-search trials. Initial velocity and the time-step settings apply to Dynamics. <a class="static-example">Replay a loaded triangle in static equilibrium</a>.</p>
    <h3>Elastic energies in 2D</h3>
    <p><strong>Neo-Hookean</strong> is the upstream default. Its energy density is W(F) = (μ/2)(tr(FᵀF) − 2) − μ log(det F) + (λ/2)[log(det F)]². The final term vanishes for an area-preserving deformation.</p>
    <p><strong>Spectral</strong> replaces the final term with (λ/8) tr([log(FᵀF)]²). Here log(FᵀF) is the matrix logarithm. Unequal stretches contribute even when det F = 1. <a class="spectral-example">Replay an area-preserving stretch</a>.</p>
    <p><strong>Squared strain + log determinant</strong> uses W(F) = ‖FᵀF − I‖<sub>F</sub>² + μ log(det F), for det F &gt; 0. The squared Frobenius norm sums the squares of all four entries of FᵀF − I. Its coefficient is one. The positive log term gives stress μI at F = I. Along F = diag(s, 1), the energy tends to −∞ as s approaches zero from above. <a class="squared-example">Replay a sheared triangle</a>.</p>
    <p>Both added materials use PolyFEM’s GenericElastic assembler. PolyFEM differentiates the energy for stress and the Newton Hessian. The compact solvers use analytic derivatives. The playground computes μ = E / [2(1 + ν)] (shear modulus) and, for the first two energies, λ = Eν / [(1 + ν)(1 − 2ν)] (first Lamé parameter). <a href="${tt}/polyfem-wasm">Material implementations and build recipes</a></p>
    <p>We compile for one worker with Eigen’s SparseLU and disable Python, shape optimization and optional desktop linear solvers. Our adapter executes parallel loops serially. Fixed-width integers replace platform-dependent integer sizes. For a collision-limited step, PolySolve on desktop rounds the step bound downward. WebAssembly has fixed rounding, so the port uses a fused multiply-add to detect upward rounding and moves the result one representable value toward zero only when needed. The portable SVD path also avoids x86 instructions and floating-point exception flags. The trace hooks capture the upstream solver’s own vectors and decisions. <a href="${tt}/polyfem-wasm">Build and patches</a></p>
    <p>Ground collision adds a stationary obstacle. Self-collision lets separated parts of the deformable mesh contact each other, including disconnected triangles. For ground-only runs we added a pair filter to PolyFEM’s IPC collision mesh. It excludes deformable–deformable pairs from both the contact barrier and continuous collision detection. Older links use their single collision setting for both switches.</p>
    <p>The editor writes one affine initial field per rest triangle, a table of prescribed displacements for fixed nodes, and a stationary obstacle edge for ground contact. We convert returned displacements to world positions in input-node order. When all nodes are fixed, the adapter returns that prescribed position at every step with zero velocities and zero Newton iterations.</p>
    <p><strong>PolyFEM (JavaScript)</strong> is a second link of the same upstream C++ objects, generated with Emscripten and Binaryen. <strong>Compare PolyFEM</strong> runs both versions on your scene and compares every recorded field, including failed steps. The first difference is displayed with its trace location. <a href="${tt}/polyfem-wasm/build-js.py">JavaScript link recipe</a> · <a href="${Di.href}">Third-party notices</a></p>
    <h3>Compact C and JavaScript solvers</h3>
    <p>The compact WebAssembly backend compiles the original IPC Toolkit barrier energy and its first two derivatives at <code>dff05854</code>. A scalar adapter evaluates these on normalized squared distance and applies the contact stiffness. Our backtracking wrapper follows PolySolve’s step-length update and Armijo inequality. <a href="${Ri}/src/ipc/barrier/barrier.cpp">Original barrier templates</a> · <a href="${Xt}/src/polysolve/nonlinear/line_search/Armijo.cpp">Original acceptance test</a></p>
    <p>We wrote the compact P1 assembly, pair enumeration, continuous collision check, dense shifted Cholesky solve, time-step loop and trace collection. The compact JavaScript implementation shares input preparation with compact C and computes its own updates. The compact and full solvers use different contact and Newton strategies, so their iteration histories can differ on the same scene.</p>
    <h3>Checks against desktop PolyFEM</h3>
    <p>We ran these scenes through the desktop executable and the upstream Wasm build with the same inputs. Across 29 time steps, the largest nodal coordinate difference was 2.22 × 10⁻¹⁶ mesh units. The solvers accepted the same number of Newton updates in every step, 83 in total. Each accepted step length agreed within 10⁻⁶. Open a scene to inspect its first Newton update. <a href="${tt}/tests/reference">Inputs and verification script</a></p>
    <table><thead><tr><th>Native reference scene</th><th>Steps</th><th>Accepted updates</th></tr></thead><tbody></tbody></table>
    <p><strong>Compare compact C and JS</strong> checks your scene’s complete numerical trace for exact equality, including coordinates, residuals, energies, Newton directions and line-search decisions.</p>
    <h3>Inspect the shipped source</h3>
    <label>File <select class="source-file"></select></label><pre tabindex="0"><code></code></pre>
  </article>`,e.querySelector(".spectral-example").href=He(vi.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0,settings:!0}),e.querySelector(".static-example").href=He(hi.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),e.querySelector(".squared-example").href=He(yi.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0});const t=e.querySelector("tbody");for(const o of xn.cases){const c=t.insertRow(),s=document.createElement("a");s.href=He({...o.scene,backend:"polyfem"},{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),s.textContent={"clamped-triangle":"Clamped triangle","ground-impact":"Ground impact","ccd-ground-impact":"Fast ground impact","interior-pin-and-detached-island":"Interior pin and detached triangle"}[o.id],c.insertCell().append(s),c.insertCell().textContent=o.scene.params.steps,c.insertCell().textContent=o.frames.reduce((p,d)=>p+(d.acceptedAlphas?.length??0),0)}const n={"trace.cpp · browser trace adapter":Ei,"PolyFEM · browser portability and tracing":ki,"PolyFEM · spectral material":Ai,"PolyFEM · squared-strain material":Ti,"PolyFEM · self-collision filter":Si,"PolyFEM · static initialization and trace":wi,"PolySolve · complete source patch":Ni,"solver.c · compact solver":Mi,"IPC Toolkit · original barrier templates":Ii,"backtracking.cpp · compact Armijo wrapper":Fi,"serial.hpp · single-worker scheduling":Ci,"IPC Toolkit · MIT license":Pi,"PolySolve · MIT license":Oi},i=e.querySelector(".source-file"),a=e.querySelector("pre code");for(const o of Object.keys(n))i.add(new Option(o,o));const r=()=>{a.textContent=n[i.value]};i.addEventListener("change",r),r()}const qi="#f7f9f4",Ve=Number.MAX_SAFE_INTEGER,Hi=Number.EPSILON,zi=2*Ve;function It(e){if(!Array.isArray(e)||e.length!==3||!e.every(Number.isFinite))return!1;const[t,n,i]=e;return Math.abs(t)<=Ve&&Math.abs(n)<=Ve&&i>=Hi&&i<=zi}function wt(e,t){let n=1/0,i=-1/0,a=1/0,r=-1/0;for(const s of e)for(const[p,d]of s){if(!Number.isFinite(p)||!Number.isFinite(d))return null;n=Math.min(n,p),i=Math.max(i,p),a=Math.min(a,d),r=Math.max(r,d)}const o=Math.max(1.7,(i-n)*1.32,(r-a)*1.32*t),c=[n/2+i/2,a/2+r/2,o];return It(c)?c:null}function $i(e,t,n,i,a){const r=e.getContext("2d");let o=[0,.8],c=3.2,s=null,p=1;function d([u,f]){return[(u-o[0])*p+e.clientWidth/2,(o[1]-f)*p+e.clientHeight/2]}function v([u,f]){return[(u-e.clientWidth/2)/p+o[0],o[1]-(f-e.clientHeight/2)/p]}function b(u){const f=e.getBoundingClientRect();return v([u.clientX-f.left,u.clientY-f.top])}function g(u,f,h,T=1,k=[]){const[O,N]=d(u),[m,_]=d(f);r.beginPath(),r.moveTo(O,N),r.lineTo(m,_),r.strokeStyle=h,r.lineWidth=T,r.setLineDash(k),r.stroke(),r.setLineDash([])}function E(u,f,h){g(u,f,h,1.8);const[T,k]=d(u),[O,N]=d(f),m=Math.atan2(N-k,O-T),_=Math.min(9,Math.hypot(O-T,N-k)*.5);r.fillStyle=h,r.beginPath(),r.moveTo(O,N),r.lineTo(O-_*Math.cos(m-.45),N-_*Math.sin(m-.45)),r.lineTo(O-_*Math.cos(m+.45),N-_*Math.sin(m+.45)),r.fill()}function A(u,f,h,T,k=[]){r.strokeStyle=h,r.fillStyle=T,r.lineWidth=1.8,r.setLineDash(k);for(const O of f)r.beginPath(),O.forEach((N,m)=>{const[_,$]=d(u[N]);m===0?r.moveTo(_,$):r.lineTo(_,$)}),r.closePath(),r.fill(),r.stroke();r.setLineDash([])}function w(u,f,h){const T=h==="force",k=T?u.forces?.[f]??[0,0]:u.velocities[f];return v(Pn(d(u.initial[f]),k,T?1:u.velocityMultiplier??1,e.clientWidth,e.clientHeight))}function q(){const{scene:u,result:f,mode:h,paths:T,points:k}=t(),O=[u.rest,u.initial];u.params.collision&&u.rest.length&&O.push([[u.rest[0][0],u.params.groundY]]);const N=[...O];if(h==="replay"&&f){for(const L of f.steps)N.push(L.positions);N.push(k);for(const L of T)N.push(L.start,L.end)}const m=e.clientWidth/Math.max(1,e.clientHeight),[_,$,P]=wt(N,m)??wt([k],m)??wt(O,m)??[0,.5,3.2];o=[_,$],c=P,S()}function S(){const{scene:u,mode:f,selected:h,picks:T,points:k,paths:O}=t(),N=e.clientWidth,m=e.clientHeight;if(!N||!m)return;const _=Math.min(window.devicePixelRatio||1,2);(e.width!==Math.round(N*_)||e.height!==Math.round(m*_))&&(e.width=Math.round(N*_),e.height=Math.round(m*_)),r.setTransform(_,0,0,_,0,0),r.fillStyle=qi,r.fillRect(0,0,N,m),p=N/c;const $=2*Number.EPSILON*Math.max(Math.abs(o[0]),Math.abs(o[1])),P=Math.max(65/p,$),L=10**Math.floor(Math.log10(P)),J=[1,2,5,10].find(I=>I*L>=P)*L,K=o[0]-c/2,W=o[0]+c/2,U=o[1]-m/(2*p),ne=o[1]+m/(2*p);r.font="11px ui-monospace, monospace",r.fillStyle="#748783";for(let I=Math.ceil(K/J);I<=Math.floor(W/J);I++){const M=I*J;g([M,U],[M,ne],I===0?"#b8c8bf":"#dae3da"),r.fillText(String(+M.toPrecision(4)),d([M,U])[0]+3,m-6)}for(let I=Math.ceil(U/J);I<=Math.floor(ne/J);I++){const M=I*J;g([K,M],[W,M],I===0?"#b8c8bf":"#dae3da"),r.fillText(String(+M.toPrecision(4)),5,d([K,M])[1]-3)}if(u.params.collision){const I=d([0,u.params.groundY])[1];r.fillStyle="rgba(125,133,98,.1)",r.fillRect(0,I,N,m-I),g([K,u.params.groundY],[W,u.params.groundY],"#707b58",2,[5,4])}f!=="rest"&&f!=="replay"&&A(u.rest,u.triangles,"#899f97","transparent",[5,4]),A(k,u.triangles,"#23756a","#5aa89a38");for(const{start:I,end:M,extension:H}of O)I.forEach((oe,ce)=>{H&&g(M[ce],H[ce],"#ad9bb1",1.4),g(oe,M[ce],"#754582",2)});if(f==="rest"&&T.length){const I=T.map(M=>Array.isArray(M)?M:u.rest[M]);I.length===2&&g(I[0],I[1],"#b05a32",2,[4,3]);for(const M of I){const[H,oe]=d(M);r.beginPath(),r.arc(H,oe,7,0,Math.PI*2),r.strokeStyle="#ac4f2e",r.lineWidth=2,r.stroke(),r.fillStyle="#ffe2bd",r.fill()}}k.forEach((I,M)=>{const[H,oe]=d(I),ce=M===h&&f!=="replay";if(r.beginPath(),r.arc(H,oe,ce||T.includes(M)?7:4.7,0,2*Math.PI),r.fillStyle=T.includes(M)?"#d17636":ce?"#153d43":"#fff",r.fill(),r.strokeStyle="#1f665d",r.lineWidth=2,r.stroke(),u.pinned.includes(M)&&(r.fillStyle="#172f33",r.fillRect(H-2,oe-2,4,4)),f!=="replay"&&(r.font="12px ui-monospace, monospace",r.fillStyle="#2e5049",r.fillText(M+1,H+8,oe-7)),f==="force"||f==="velocity"&&!u.pinned.includes(M)){const se=w(u,M,f),ye=f==="force"?"#774a8d":"#b55b29";E(I,se,ye);const[Ze,Qe]=d(se);r.beginPath(),r.arc(Ze,Qe,4,0,Math.PI*2),r.strokeStyle=ye,r.stroke()}});for(const{start:I,marks:M}of O)for(const H of M)H.points.forEach((oe,ce)=>{if(oe[0]===I[ce][0]&&oe[1]===I[ce][1])return;const[se,ye]=d(oe);r.beginPath(),H.accepted?(r.arc(se,ye,2.8,0,2*Math.PI),r.fillStyle="#187164",r.fill()):(r.moveTo(se-3,ye-3),r.lineTo(se+3,ye+3),r.moveTo(se-3,ye+3),r.lineTo(se+3,ye-3),r.strokeStyle="#a64b26",r.lineWidth=1.6,r.stroke()),H.selected&&(r.beginPath(),r.arc(se,ye,6,0,2*Math.PI),r.strokeStyle="#243e51",r.lineWidth=1.3,r.stroke())})}e.addEventListener("pointerdown",u=>{if(u.button!==0||s)return;const{scene:f,mode:h,points:T,tool:k,initialPin:O,picks:N}=t();if(h==="replay"){s={id:u.pointerId,panAnchor:b(u)},e.setPointerCapture(u.pointerId);return}let m=b(u),_=-1,$="vertex",P=17/p;function L(W,U,ne){const I=Math.hypot(W[0]-m[0],W[1]-m[1]);(I<P||I===P&&ne==="vertex")&&(_=U,$=ne,P=I)}if(T.forEach((W,U)=>{L(W,U,"vertex"),(h==="force"||h==="velocity"&&!f.pinned.includes(U))&&L(w(f,U,h),U,"tip")}),h==="rest"&&k==="face"&&_<0){const W=N.filter(Array.isArray).find(U=>Math.hypot(U[0]-m[0],U[1]-m[1])<=17/p);W&&(m=W)}const J=_>=0&&(h!=="rest"||k==="move")&&!(h==="velocity"&&f.pinned.includes(_))&&!(h==="initial"&&O),K=_>=0&&(h==="velocity"&&$==="vertex"||h==="initial"&&O);s={id:u.pointerId,vertex:_,point:m,x:u.clientX,y:u.clientY,moved:!1,canDrag:J,pinClick:K},e.setPointerCapture(u.pointerId)});function F(u){const f=b(u);o=o.map((h,T)=>Math.max(-Ve,Math.min(Ve,h+(s.panAnchor[T]-f[T])))),S()}e.addEventListener("pointermove",u=>{if(s?.id!==u.pointerId)return;if(s.panAnchor){F(u);return}if(!s.moved){if(Math.hypot(u.clientX-s.x,u.clientY-s.y)<4)return;s.moved=!0,s.canDrag&&n(s.vertex,s.point,"select")}if(!s.canDrag)return;const f=b(u),{mode:h,scene:T}=t(),k=h==="velocity"||h==="force"?On(d(T.initial[s.vertex]),d(f),h==="force"?1:T.velocityMultiplier??1,e.clientWidth,e.clientHeight):f;i(s.vertex,h==="rest"?k.map(O=>+O.toFixed(5)):k)});function C(u){if(s?.id!==u.pointerId)return;const f=s;if(f.panAnchor&&u.type==="pointerup"&&F(u),s=null,f.panAnchor){a();return}u.type==="pointerup"&&!f.moved?n(f.vertex,f.point,f.pinClick?"pin":"pick"):f.moved&&f.canDrag&&a()}e.addEventListener("pointerup",C),e.addEventListener("pointercancel",C),e.addEventListener("lostpointercapture",C),new ResizeObserver(S).observe(e);function R(u){if(!It(u))return!1;const[f,h,T]=u;return o=[f,h],c=T,S(),!0}return{draw:S,fit:q,getCamera:()=>[...o,c],restoreCamera:R,zoom(u){const f=c*u;It([...o,f])&&(c=f,S())}}}function En(e,t){const n=e.rest.length;return e.rest.push([...t]),e.initial.push([...t]),e.velocities.push([0,0]),e.forces?.push([0,0]),n}function ze(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function Ui(e,t){return e.triangles.findIndex(n=>{const[i,a,r]=n.map(c=>e.rest[c]);if(Math.abs(ze(i,a,r))<1e-10)return!1;const o=[ze(i,a,t),ze(a,r,t),ze(r,i,t)];return o.every(c=>c>=0)||o.every(c=>c<=0)})}function Vi(e,t){const n=t.map(r=>Array.isArray(r)?r:e.rest[r]),i=ze(...n);if(Math.abs(i)<1e-10)throw Error("Choose three non-collinear corners.");if(e.triangles.some(r=>r.every(o=>t.includes(o))))throw Error("This triangle already exists.");if(e.triangles.length>=40||e.rest.length+t.filter(Array.isArray).length>24)throw Error("A scene supports up to 24 vertices and 40 triangles.");const a=t.map(r=>Array.isArray(r)?En(e,r):r);return i<0&&a.reverse(),e.triangles.push(a),a}function wn(e,t){const n=new Set(t),i=new Map;e.rest.forEach((a,r)=>{n.has(r)||i.set(r,i.size)});for(const a of["rest","initial","velocities"])e[a]=e[a].filter((r,o)=>!n.has(o));e.forces&&(e.forces=e.forces.filter((a,r)=>!n.has(r)));for(const a of["initial","velocity","force"]){const r=e.dragData?.[a];if(!r)continue;const o=Object.entries(r).filter(([c])=>i.has(Number(c)));o.length?e.dragData[a]=Object.fromEntries(o.map(([c,s])=>[i.get(Number(c)),s])):delete e.dragData[a]}return e.dragData&&!Object.keys(e.dragData).length&&delete e.dragData,e.triangles=e.triangles.filter(a=>a.every(r=>!n.has(r))).map(a=>a.map(r=>i.get(r))),e.pinned=e.pinned.filter(a=>!n.has(a)).map(a=>i.get(a)),i}function Bi(e,t){const[n]=e.triangles.splice(t,1),i=new Set(e.triangles.flat());return wn(e,n.filter(a=>!i.has(a)))}function Ji(e,t){const n=new Worker(new URL(""+new URL("worker-BqiL1dTs.js",import.meta.url).href,import.meta.url),{type:"module"});let i;const a=new Promise((o,c)=>{i=c,n.onmessage=({data:s})=>{s.type==="progress"&&t?.(s.completed),s.type==="result"&&o(s.result),s.type==="error"&&c(new Error(s.message))},n.onerror=s=>c(new Error(s.message||"The simulation worker stopped.")),n.onmessageerror=()=>c(new Error("Could not read the simulation trace.")),n.postMessage(e)}).finally(()=>n.terminate());function r(){n.terminate(),i(new DOMException("Simulation cancelled.","AbortError"))}return{promise:a,cancel:r}}const l=e=>document.getElementById(e),Wi=["rest","initial","velocity","force","replay","source"],Gi=["move","add","face","remove-face"],Sn={dt:"Time step (s)",steps:"Time steps",young:"E (Young’s modulus)",poisson:"ν (Poisson’s ratio)",gravity:"Gravity",groundY:"Ground height",dHat:"Barrier distance",kappa:"Barrier stiffness",maxNewton:"Max Newton iterations",tolerance:"Newton tolerance",armijo:"Armijo coefficient",shrink:"Backtrack factor",maxTrials:"Max line-search trials"},Yt="W(F) = (μ/2)(tr(FᵀF) − 2) − μ log(det F)",Xi={"square-of-trace":Yt+" + (λ/2)[log(det F)]²","trace-of-square":Yt+" + (λ/8) tr([log(FᵀF)]²)","squared-strain-log":"W(F) = ‖FᵀF − I‖<sub>F</sub>² + μ log(det F)"},Kt={rest:"Drag a vertex to edit the rest mesh.",initial:"Drag vertices to set their starting positions.",velocity:"Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show the velocity at 1×.",force:"Drag a vertex or arrow tip to set its constant force. You can also enter the force components below.",replay:"Drag the canvas to pan. Use Highlighted Newton step to move the mesh along its vertex paths.",add:"Click empty space to add a vertex.",face:"Click three corners. Nearby vertices snap into place.","remove-face":"Click inside a triangle to remove it."},ke=e=>Number.isFinite(e)?Number(e.toPrecision(5)).toString():"—",fe=(e,t,n)=>Math.max(t,Math.min(n,Number.isInteger(e)?e:t)),rt=(e,t)=>new Option(e,String(t));let y,x="rest",pe="move",Ce=!1,B=-1,ae=[],D=null,Me=!1,Zt=!1,re=null,Q=0,j=0,G=0,ee=!1,X=null,me=!1,we=null,ue=null,Be=null,Ne="";const _e=e=>{l("status").textContent=e},z=()=>fi(y,{mode:x,step:Q,iteration:j,trial:G,detail:ee,range:X,lineSteps:me,newtonRange:we,highlight:ue,savedReplay:!!D||Me,selected:B,tool:pe,initialPin:Ce,picks:[...ae],camera:le.getCamera(),settings:l("settings").open});function Tn(){return x==="force"?y.forces??y.rest.map(()=>[0,0]):x==="velocity"?y.velocities:x==="rest"?y.rest:y.initial}const ut=()=>Q>0?D?.steps[Q-1]??D?.failure:null,ve=()=>ut()?.iterations??[],Yi=()=>me&&ee?ve()[j]:null,Xe=()=>we??[0,ve().length-1];function Le(){const[e,t]=Xe();return t<e?[0,0]:Dn(ut(),e,t)}function Je(){const[e,t]=Le();return fe(ue??t,e,t)}function Dt(){const[e,t]=Xe();return ve().slice(e,t+1).flatMap((n,i)=>n.trials.map((a,r)=>[e+i,r]))}function st(e,t){if(!Array.isArray(e)||e.length!==2||!e.every(Number.isSafeInteger)||!t)return null;const n=fe(e[0],0,t-1),i=fe(e[1],n,t-1);return n===0&&i===t-1?null:[n,i]}function Ye(){const e=Dt();return X?e.slice(X[0],X[1]+1):e}function Ki(e,t){te();const n=Dt();if(X=st([e,t],n.length),X&&ee){const i=n.findIndex(([a,r])=>a===j&&r===G);[j,G]=n[fe(i,...X)]}Ke(),le.draw(),z()}function Zi(e,t){te();const n=Je();we=st([e,t],ve().length),ue=fe(n,...Le()),X=null,(j<e||j>t)&&(j=fe(j,e,t),G=0),Pe()}function Pe(){Ke(),le.draw(),z()}function Qi(){let e=x==="rest"?y.rest:y.initial,t=[];if(x==="replay"){const n=ut();e=n?.positions??y.initial,n?.iterations.length&&(e=rn(n,Je()),t=jn(n,...Xe(),me,X,ee?[j,G]:null))}return{scene:y,mode:x,tool:pe,initialPin:Ce,picks:ae,selected:B,points:e,paths:t,result:D}}function te(){clearInterval(Be),Be=null,Ne="",l("play").textContent="Play steps",l("trace-play").textContent=me?"Play search":"Play Newton steps"}function ge(){te(),l("share-status").textContent="",re&&(re.cancel(),re=null),D=null,X=we=ue=null,Me=!1,Q=j=G=0,ee=!1,x==="replay"&&(x="initial"),_e("")}function An(){const e=Tn()[B],t=x==="velocity"?We:1e5;for(const c of["x","y"])l(c).min=-t,l(c).max=t;const n=x==="velocity",i=x==="force";l("vertex-speed-row").hidden=!n&&!i,l("vector-label").textContent=i?"Force magnitude":"Speed";const a=e?n&&y.pinned.includes(B)?0:Math.hypot(...e):null;l("vertex-speed").value=a===null?"—":ke(a)+(n?" units/s":""),l("x").value=e?.[0]??"",l("y").value=e?.[1]??"";const r=x==="replay"||!e||x==="velocity"&&y.pinned.includes(B);l("x").disabled=l("y").disabled=r;const o=i?"force":n?"velocity (scaled)":"position";l("x-label").textContent="X "+o,l("y-label").textContent="Y "+o}function Y(){const e=x==="source";l("canvas").classList.toggle("pannable",x==="replay"),l("source-panel").hidden=!e;for(const d of[".artboard",".caption",".inspector"])document.querySelector(d).hidden=e;e&&!Zt&&(ji(l("source-panel")),Zt=!0),document.querySelectorAll("[data-mode]").forEach(d=>{d.setAttribute("aria-pressed",String(d.dataset.mode===x)),d.disabled=d.dataset.mode==="replay"&&!D&&!Me}),document.querySelectorAll("[data-tool]").forEach(d=>d.setAttribute("aria-pressed",String(d.dataset.tool===pe))),l("tools").hidden=x!=="rest",l("editor-heading").hidden=!["rest","initial","velocity","force"].includes(x),l("initial-tools").hidden=x!=="initial",document.querySelectorAll("[data-initial-tool]").forEach(d=>d.setAttribute("aria-pressed",String(d.dataset.initialTool==="pin"===Ce))),l("cancel-face").hidden=!ae.length,l("mesh-panel").hidden=x==="replay",l("remove").hidden=l("clear").hidden=x!=="rest",l("remove").disabled=B<0,l("pin-label").hidden=x==="replay",l("drag-scale-label").hidden=x!=="initial",l("velocity-multiplier-label").hidden=x!=="velocity";for(const[d,v]of[["drag-scale",y.dragScale??1],["velocity-multiplier",y.velocityMultiplier??1]])l(d).value=Math.log2(v),l(d+"-value").textContent=v+"×",l(d).setAttribute("aria-valuetext",v+"×");const t=Re*(y.velocityMultiplier??1);l("velocity-multiplier-note").textContent="A vector of length 1 (vertex to canvas edge) corresponds to "+t+" units/s. Shorter arrows use a logarithmic scale.",l("pin").disabled=B<0,l("pin").checked=y.pinned.includes(B),l("vertex").replaceChildren(...y.rest.map((d,v)=>rt("Vertex "+(v+1),v))),l("vertex").value=B,l("vertex").disabled=x==="replay"||!y.rest.length,An(),l("size").textContent=y.rest.length+" vertices · "+y.triangles.length+" triangles";let n=Kt[x]??"";x==="rest"&&pe!=="move"&&(n=Kt[pe]),x==="rest"&&pe==="face"&&ae.length&&(n="Choose corner "+(ae.length+1)+" of 3. Press Escape to cancel."),x==="initial"&&Ce&&(n="Click a vertex to pin or unpin it at its initial position."),x==="force"&&y.pinned.includes(B)&&(n="This vertex is pinned. Its force is stored and takes effect on motion when the pin is released.");const i=!!y.params.statics;x==="velocity"&&i&&(n+=" Velocities apply only in Dynamics."),l("hint").textContent=n,l("statics").checked=i,l("dynamics").checked=!i,l("static-note").hidden=!i;for(const d of["param-dt","param-steps"])l(d).parentElement.hidden=i;for(const d of["run","run-header"])l(d).textContent=i?"Solve equilibrium":"Run simulation";l("replay-heading").textContent=i?"Static equilibrium":"Simulation replay",l("step-label").textContent=i?"Configuration":"Time step",l("play").hidden=i;for(const d of Object.keys(Sn))l("param-"+d).value=y.params[d];l("density-value").value=String(y.params.density),l("param-collision").checked=y.params.collision;const a=y.params.selfCollision??y.params.collision;l("param-selfCollision").checked=a,l("collision-parameters").hidden=!y.params.collision&&!a,l("param-groundY").parentElement.hidden=!y.params.collision;const{young:r,poisson:o,logPenalty:c="square-of-trace"}=y.params,s=r/(2*(1+o));l("log-penalty").value=c,l("log-formula").innerHTML=Xi[c],l("mu-value").value=ke(s),l("lambda-row").hidden=c==="squared-strain-log",l("lambda-value").value=ke(2*s*o/(1-2*o)),l("backend").value=y.backend;const p=D?.parity;l("parity-status").hidden=!p,p&&(l("parity-status").textContent=p.message||(p.equal?"Both solver traces match.":"The solver traces differ."),l("parity-status").classList.toggle("mismatch",!p.equal)),l("run-header").disabled=l("run").disabled=!!re,l("cancel").hidden=!re,l("replay-panel").hidden=x!=="replay"||!D,x==="replay"&&D&&Ke(),le.draw()}function Ke(){const e=ut(),t=ve(),n=Yi(),i=e&&e===D.failure,[a,r]=Xe(),[o,c]=Le(),s=Je();if(l("newton-controls").hidden=l("trace-controls").hidden=!t.length,l("newton-only").setAttribute("aria-pressed",String(!me)),l("newton-lines").setAttribute("aria-pressed",String(me)),l("trial-key").hidden=l("iteration-label").hidden=l("trial-label").hidden=!me,t.length){on(l("newton-window"),a,r,t.length-1,Zi,"Newton update");const g=l("highlight");g.min=o,g.max=c,g.value=s,g.disabled=o===c;const E=s?"After update "+s:"0 · Starting mesh";l("highlight-value").textContent=E,g.setAttribute("aria-valuetext",E)}const p=Ye(),d=new Set(p.map(([g])=>g)),v=p.filter(([g])=>g===j).map(([,g])=>g);l("step").max=D.steps.length+(D.failure?1:0),l("step").value=Q,y.params.statics?(l("step-value").textContent=Q?i?"Last iterate":"Equilibrium":"Initial",l("time").textContent=""):(l("step-value").textContent=i?"Failed step "+Q:Q+" / "+D.steps.length,l("time").textContent=(i?"Attempt at ":"t = ")+ke(Q*y.params.dt)+" s"),l("iteration").replaceChildren(rt("No trial selected",-1),...t.flatMap((g,E)=>E>=a&&E<=r&&(!X||d.has(E))?[rt("Iteration "+(E+1),E)]:[])),l("iteration").disabled=!t.length,l("iteration").value=n?j:-1,l("trial").replaceChildren(...(n?v:[]).map(g=>rt(g+1+" · α "+ke(n.trials[g].alpha),g))),l("trial").value=G,l("trial").disabled=!n?.trials.length,l("trace-play").disabled=me?!p.length:c===o,Ne!=="trace"&&(l("trace-play").textContent=me?"Play search":"Play Newton steps"),l("play").disabled=!D.steps.length,Ln(l("search-line"),n,G,g=>{te(),Oe(j,g)},y.params.armijo,g=>!X||v.includes(g)),Hn(l("convergence"),e,{range:X,iteration:j,trial:G,detail:ee,newtonRange:[a,r],lineSteps:me,highlight:s,highlightMax:c},Ki,(g,E)=>{te(),Oe(g,E)}),l("trace-hint").textContent=i?e.reason:e?t.length+(t.length===1?" Newton iteration":" Newton iterations"):y.params.statics?"Initial positions":"Initial positions and velocities";const b=n?.trials[G];l("trace-summary").textContent=b?[b.accepted?"Accepted":"Rejected",b.reason,"α = "+ke(b.alpha),...Number.isFinite(b.energy)?["Energy "+ke(b.energy)]:[]].filter(Boolean).join(" · "):n?"Direction computed at the Newton iterate.":""}function kn(e,t,n=!1){const i=x==="velocity"?We:1e5;if(e<0||!t.every(a=>Number.isFinite(a)&&Math.abs(a)<=i)){_e("Enter values between −"+i+" and "+i+".");return}if(x==="rest"&&(y.rest[e].every((r,o)=>r===y.initial[e][o])&&(y.initial[e]=[...t]),Mt(y,"initial",e)),!(x==="velocity"&&y.pinned.includes(e))){if(n&&["initial","velocity","force"].includes(x))try{ii(y,x,e,t)}catch(a){_e(a.message);return}else x!=="rest"&&Mt(y,x,e),x==="force"&&(y.forces??=y.rest.map(()=>[0,0])),Tn()[e]=t;ge(),An(),l("replay-panel").hidden=!0,le.draw()}}function Nn(e){ge(),y.pinned.includes(e)?y.pinned=y.pinned.filter(t=>t!==e):(y.pinned.push(e),y.velocities[e]=[0,0],Mt(y,"velocity",e))}function Mn(e){B=e.get(B)??Math.min(B,y.rest.length-1),ae=[]}function er(e,t,n="pick"){if(e>=0&&(B=e),n==="pin")Nn(e);else if(n==="pick"&&x==="rest")try{if((pe==="add"||pe==="face")&&e<0&&t.some(i=>Math.abs(i)>1e5))throw Error("Vertices must lie within ±100000 on both axes.");if(pe==="add"&&e<0){if(y.rest.length>=24)throw Error("A scene supports up to 24 vertices.");ge(),B=En(y,t.map(i=>+i.toFixed(5)))}else if(pe==="face"){const i=e>=0?e:t.map(r=>+r.toFixed(5));if(ae.some(r=>Array.isArray(i)?Array.isArray(r)&&r.every((o,c)=>o===i[c]):r===i))throw Error("Choose a different corner.");if(ae.length===2){const r=Vi(y,[...ae,i]);ge(),B=r.at(-1),ae=[]}else ae.push(i)}else if(pe==="remove-face"){const i=Ui(y,t);if(i<0)throw Error("Click inside a triangle.");ge(),Mn(Bi(y,i))}}catch(i){_e(i.message)}Y(),z()}const le=$i(l("canvas"),Qi,er,(e,t)=>kn(e,t,!0),()=>{Y(),z()});function Ft(e){Q!==e&&(X=we=ue=null),Q=e,j=G=0,ee=!1,Ke(),le.draw(),z()}function Oe(e,t){X&&!Ye().some(([n,i])=>n===e&&i===t)||(j=e,G=t,ee=!0,Ke(),le.draw(),z())}function tr(e){if(te(),e==="replay"&&!D&&Me){jt({step:Q,iteration:j,trial:G,detail:ee,range:X,lineSteps:me,newtonRange:we,highlight:ue,camera:le.getCamera()});return}const t=x==="source";x=e,!t&&e!=="source"&&(ae=[]),Y(),!t&&e!=="source"&&le.fit(),z()}for(const e of document.querySelectorAll("[data-mode]"))e.onclick=()=>tr(e.dataset.mode);for(const e of document.querySelectorAll("[data-initial-tool]"))e.onclick=()=>{Ce=e.dataset.initialTool==="pin",Y(),z()};function In(){ae=[],Y(),z()}l("cancel-face").onclick=In;window.addEventListener("keydown",e=>{e.key==="Escape"&&ae.length&&In()});for(const e of document.querySelectorAll("[data-tool]"))e.onclick=()=>{pe=e.dataset.tool,ae=[],Y(),z()};l("vertex").onchange=()=>{B=Number(l("vertex").value),Y(),z()};for(const e of["x","y"])l(e).onchange=()=>{const t=[l("x").valueAsNumber,l("y").valueAsNumber];kn(B,t),Y(),z()};l("pin").onchange=()=>{B<0||(Nn(B),Y(),z())};l("remove").onclick=()=>{B<0||(ge(),Mn(wn(y,[B])),Y(),z())};l("clear").onclick=()=>{if(!(y.rest.length&&!window.confirm("Clear every vertex and triangle in this scene?"))){ge();for(const e of["rest","initial","velocities","triangles","pinned"])y[e]=[];delete y.forces,delete y.dragData,B=-1,ae=[],pe="face",Y(),z()}};for(const[e,t]of Object.entries(Sn)){const n=document.createElement("label"),i=document.createElement("input");i.id="param-"+e,i.type="number",i.step=["steps","maxNewton","maxTrials"].includes(e)?"1":"any";const a=vn[e];a&&(i.min=a[0],i.max=a[1]),n.append(t,i);let r="parameters";["young","poisson"].includes(e)&&(r="material-parameters"),e==="gravity"&&(r="physics-parameters"),["groundY","dHat","kappa"].includes(e)&&(r="collision-parameters"),l(r).append(n),i.onchange=()=>{if(!i.checkValidity()||!Number.isFinite(i.valueAsNumber)){i.reportValidity(),i.value=y.params[e];return}ge(),y.params[e]=i.valueAsNumber,Y(),z()}}for(const e of["statics","dynamics"])l(e).onchange=()=>{ge(),l("statics").checked?y.params.statics=!0:delete y.params.statics,Y(),z()};l("log-penalty").onchange=()=>{ge();const e=l("log-penalty").value;e==="square-of-trace"?delete y.params.logPenalty:y.params.logPenalty=e,Y(),z()};l("backend").onchange=()=>{ge(),y.backend=l("backend").value,Y(),z()};for(const[e,t]of[["drag-scale",ri],["velocity-multiplier",ai]])l(e).oninput=()=>{try{t(y,2**l(e).valueAsNumber),ge()}catch(n){_e(n.message)}Y(),z()};for(const e of["collision","selfCollision"])l("param-"+e).onchange=()=>{ge(),y.params.collision=l("param-collision").checked,y.params.selfCollision=l("param-selfCollision").checked,Y(),z()};l("fit").onclick=()=>{le.fit(),z()};l("zoom-in").onclick=()=>{le.zoom(.5),z()};l("zoom-out").onclick=()=>{le.zoom(2),z()};l("settings").ontoggle=()=>{y&&z()};l("step").oninput=()=>{te(),Ft(Number(l("step").value))};for(const[e,t]of[["newton-only",!1],["newton-lines",!0]])l(e).onclick=()=>{if(te(),me=t,t&&!ee){const n=Ye()[0];n&&([j,G]=n),ee=!!n}Pe()};l("highlight").oninput=()=>{te(),ue=fe(l("highlight").valueAsNumber,...Le()),Pe()};l("iteration").onchange=()=>{te();const e=Number(l("iteration").value);e<0?(ee=!1,Pe()):Oe(e,Ye().find(([t])=>t===e)?.[1]??0)};l("trial").onchange=()=>{te(),Oe(j,Number(l("trial").value))};l("play").onclick=()=>{const e=Ne==="steps";te(),!e&&(Q>=D.steps.length&&Ft(0),Ne="steps",l("play").textContent="Pause steps",Be=setInterval(()=>{if(Q>=D.steps.length){te();return}Ft(Q+1)},120))};l("trace-play").onclick=()=>{const e=Ne==="trace";if(te(),e)return;if(!me){const[i,a]=Le();ue=Je()>=a?i:Je(),Ne="trace",l("trace-play").textContent="Pause Newton steps",Pe(),Be=setInterval(()=>{if(ue>=a)return te();ue++,Pe()},480);return}const t=Ye();if(!t.length)return;let n=ee?t.findIndex(([i,a])=>i===j&&a===G):-1;(n<0||n===t.length-1)&&(n=0,ue=t[n][0],Oe(...t[n])),Ne="trace",l("trace-play").textContent="Pause search",Be=setInterval(()=>{if(++n>=t.length)return te();ue=t[n][0],Oe(...t[n])},480)};async function jt(e=null){te(),l("share-status").textContent="",re?.cancel(),D=null,X=we=ue=null,Me=!1,Q=j=G=0,ee=!1,(x==="replay"||x==="source")&&(x="initial");let t;try{t=Ji(y,a=>{re===t&&_e(y.params.statics?"Solving equilibrium…":"Solving step "+a+" / "+y.params.steps+"…")}),re=t,_e(y.params.statics?"Solving equilibrium…":"Running simulation…"),Y();const n=await t.promise;if(re!==t)return;if(D=n,x!=="source"&&(x="replay"),Q=fe(e?.step??(D.failure?D.steps.length+1:Math.min(1,D.steps.length)),0,D.steps.length+(D.failure?1:0)),j=fe(e?.iteration??0,0,Math.max(0,ve().length-1)),G=fe(e?.trial??0,0,Math.max(0,(ve()[j]?.trials.length??0)-1)),ee=!!(e?.detail&&ve().length),we=st(e?.newtonRange,ve().length),ve().length){const a=fe(j,...Xe());a!==j&&(G=0),j=a;const r=ee&&e?.lineSteps===void 0?j+ +!!ve()[j].trials[G]?.accepted:null,o=Number.isSafeInteger(e?.highlight)?e.highlight:r;ue=o===null?null:fe(o,...Le())}const i=Dt();if(X=st(e?.range,i.length),ee&&X){const a=i.findIndex(([r,o])=>r===j&&o===G);[j,G]=i[fe(a,...X)]}_e(y.params.statics?D.failure?"Static solve stopped · "+D.failure.reason:"Static equilibrium solved.":D.failure?"Stopped at step "+D.failure.step+" · "+D.failure.reason:D.steps.length+(D.steps.length===1?" step completed.":" steps completed.")),!le.restoreCamera(e?.camera)&&x!=="source"&&le.fit(),z()}catch(n){if(t&&re!==t)return;_e(n.message||String(n))}finally{(!t||re===t)&&(re=null,Y())}}l("run-header").onclick=l("run").onclick=()=>jt();l("cancel").onclick=()=>{re?.cancel(),re=null,_e("Run cancelled."),Y(),z()};async function Qt(e,t){try{await navigator.clipboard.writeText(e),l("share-status").textContent=t}catch{window.prompt("Copy this scene link",e)}}l("share").onclick=()=>{l("share-status").textContent="";const e=z();if(D||Me)return Qt(e,"Scene link copied.");l("share-reason").textContent=re?"The simulation is still running. You can wait for the results or copy a link to the current inputs.":"These inputs have no matching simulation results. Run the simulation first, or copy a draft link.",l("copy-draft").onclick=()=>{l("share-warning").close(),Qt(e,"Draft link copied.")},l("share-warning").showModal()};function Fn(){te(),l("share-warning").close(),re?.cancel(),re=null,D=null;const e=ui();y=e.scene;const t=e.view??{};l("share-status").textContent=t.savedReplay===!1&&t.mode!=="replay"?"This scene has no saved run. Select Run simulation to see its results.":"",Me=t.savedReplay===!0,x=Wi.includes(t.mode)&&t.mode!=="replay"?t.mode:"rest",B=y.rest.length?fe(t.selected??0,0,y.rest.length-1):-1,pe=Gi.includes(t.tool)?t.tool:"move",Ce=t.initialPin===!0,Q=t.step,j=t.iteration,G=t.trial,ee=!!t.detail,me=t.lineSteps===!0||t.lineSteps===void 0&&!!(t.detail||t.range),we=Array.isArray(t.newtonRange)?t.newtonRange:null,ue=Number.isSafeInteger(t.highlight)?t.highlight:null,X=Array.isArray(t.range)?t.range:null,ae=Array.isArray(t.picks)&&["rest","source"].includes(x)&&pe==="face"?t.picks.filter(n=>Array.isArray(n)?n.length===2&&n.every(i=>Number.isFinite(i)&&Math.abs(i)<=1e5):Number.isInteger(n)&&n>=0&&n<y.rest.length).slice(0,2):[],l("settings").open=t.settings===!0,Y(),le.restoreCamera(t.camera)||le.fit(),_e(e.warning??""),location.hash||z(),t.mode==="replay"&&jt(t)}let en;function Cn(){clearTimeout(en),en=setTimeout(Fn,0)}window.addEventListener("popstate",Cn);window.addEventListener("hashchange",Cn);Fn();
