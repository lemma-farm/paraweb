(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))r(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const s of i.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&r(s)}).observe(document,{childList:!0,subtree:!0});function n(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function r(a){if(a.ep)return;a.ep=!0;const i=n(a);fetch(a.href,i)}})();const Re=448,We=Re*4096,Ht=6,tn=Math.log1p(Re);function nn([e,t],n,r,a,i){function s(c,o,p){return o===0?1/0:((o>0?p-Ht:Ht)-c)/o}return Math.max(0,Math.min(s(e,n,a),s(t,r,i)))}function Pn(e,t,n,r,a){const i=Math.hypot(...t);if(!i)return e;const s=t[0]/i,c=-t[1]/i,p=Math.log1p(Math.min(Re,i/n))/tn*nn(e,s,c,r,a);return[e[0]+s*p,e[1]+c*p]}function On(e,t,n,r,a){const i=t[0]-e[0],s=t[1]-e[1],c=Math.hypot(i,s);if(!c)return[0,0];const o=i/c,p=s/c,d=nn(e,o,p,r,a);if(!d)return[0,0];const m=Math.min(1,c/d),y=(m===1?Re:Math.expm1(m*tn))*n;return[o*y,-p*y]}const Rn="http://www.w3.org/2000/svg";function Z(e,t,n,r){const a=document.createElementNS(Rn,t);for(const[i,s]of Object.entries(n))a.setAttribute(i,s);return r!==void 0&&(a.textContent=r),e.append(a),a}function mt(e){return Number(e.toPrecision(3)).toString()}function Ln(e,t,n,r,a,i=()=>!0){if(e.replaceChildren(),e.hidden=!t?.trials.length,e.hidden)return;const s=document.createElement("figure"),c=document.createElement("figcaption");c.textContent="Incremental potential along the Newton direction",s.append(c),e.append(s);const o=Math.min(640,Math.max(300,s.clientWidth||640)),p=Z(s,"svg",{viewBox:`0 0 ${o} 148`,role:"group","aria-label":"Change in energy at each tested step length. Select a point to inspect the trial."}),d=t.trials,m=d.map(T=>Number.isFinite(T.energy)?T.energy-t.energy:null),y=m.filter(T=>T!==null),b=t.slope*a,E=Math.min(0,b,...y),k=Math.max(0,...y),w=T=>84+(o-110)*T,H=T=>k===E?80:108-55*(T-E)/(k-E);Z(p,"text",{x:4,y:40},"Δ energy"),Z(p,"line",{x1:w(0),y1:H(0),x2:w(1),y2:H(0),class:"axis"}),Z(p,"line",{x1:w(0),y1:H(0),x2:w(1),y2:H(b),class:"armijo-line"}),Z(p,"text",{x:w(1),y:40,"text-anchor":"end"},"Dashed line · Armijo threshold");for(const T of new Set([E,k]))Z(p,"text",{x:76,y:H(T)+3,"text-anchor":"end"},mt(T));m.includes(null)&&(Z(p,"text",{x:76,y:20,"text-anchor":"end"},"No energy"),Z(p,"line",{x1:w(0),y1:16,x2:w(1),y2:16,class:"blocked-line"})),Z(p,"line",{x1:w(0),y1:119,x2:w(1),y2:119,class:"axis"});for(const T of[0,.25,.5,.75,1])Z(p,"text",{x:w(T),y:133,"text-anchor":"middle"},String(T));Z(p,"text",{x:w(.5),y:146,"text-anchor":"middle"},"Step length α"),Z(p,"circle",{cx:w(0),cy:H(0),r:3,class:"start"}),d.forEach((T,F)=>{const C=m[F],L=T.accepted?"Accepted":"Rejected",f=`Trial ${F+1} · α ${mt(T.alpha)} · ${L} · ${T.reason}`+(C===null?"":` · Δ energy ${mt(C)}`),u=Z(p,"g",{transform:`translate(${w(T.alpha)}, ${C===null?16:H(C)})`,class:"trial-point",role:"button",tabindex:i(F)?0:-1,"aria-label":f,"aria-disabled":!i(F),"aria-pressed":F===n});Z(u,"title",{},f),Z(u,"circle",{r:10,fill:"transparent"}),F===n&&Z(u,"circle",{r:8,class:"selected-ring"}),T.accepted?Z(u,"circle",{r:4,class:"accepted-point"}):Z(u,"path",{d:"M -4 -4 L 4 4 M -4 4 L 4 -4",class:"rejected-point"}),i(F)&&(u.addEventListener("click",()=>r(F)),u.addEventListener("keydown",h=>{(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),r(F),e.querySelectorAll(".trial-point")[F]?.focus())}))})}function St(e,t){return e.start.map((n,r)=>n.map((a,i)=>a+t*e.direction[r][i]))}function rn(e,t){const n=e.iterations[t];if(n)return n.start;const r=e.iterations.at(-1);if(!r||e.converged)return e.positions;const a=r.trials.find(i=>i.accepted);return a?St(r,a.alpha):r.start}function Dn(e,t,n){return[t,n+Number(e.iterations[n].trials.some(r=>r.accepted))]}function jn(e,t,n,r,a,i){const s=[];let c=0;for(let o=t;o<=n;o++){const p=e.iterations[o],d=p.trials.find(k=>k.accepted),m=d?rn(e,o+1):p.start,y=[];let b=d?.alpha??0;for(const[k,w]of p.trials.entries())r&&(!a||c>=a[0]&&c<=a[1])&&(y.push({points:St(p,w.alpha),accepted:w.accepted,selected:i?.[0]===o&&i[1]===k}),b=Math.max(b,w.alpha)),c++;const E=b>(d?.alpha??0)?St(p,b):null;s.push({start:p.start,end:m,extension:E,marks:y})}return s}const an=e=>Number(e.toPrecision(3)).toString(),at=(e,t,n)=>Math.min(n,Math.max(t,e));function ie(e,t,n={},r){const a=document.createElementNS("http://www.w3.org/2000/svg",t);for(const[i,s]of Object.entries(n))a.setAttribute(i,s);return r!==void 0&&(a.textContent=r),e.append(a),a}function qn(e){e.classList.add("convergence"),e.innerHTML=`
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
    <p class="cv-note"></p>`}function on(e,t,n,r,a,i="Trial"){const[s,c]=e.querySelectorAll('input[type="range"]'),o=e.querySelector(".cv-slider");for(const[m,y]of[[s,t],[c,n]])m.max=r,m.value=y,m.disabled=r===0,m.setAttribute("aria-valuetext",`${i} ${y+1} of ${r+1}`);e.querySelector(".cv-values").textContent=`${t+1} – ${n+1} of ${r+1}`;const p=e.querySelector(".cv-track div");p.style.left=`${r?100*t/r:0}%`,p.style.right=`${r?100*(r-n)/r:0}%`;function d(m,y){s.value=m,c.value=y,(m!==t||y!==n)&&a(m,y)}s.oninput=()=>d(Math.min(Number(s.value),n),n),c.oninput=()=>d(t,Math.max(Number(c.value),t)),o.onpointerdown=m=>{if(m.target===s||m.target===c||!r)return;const y=e.querySelector(".cv-track").getBoundingClientRect(),b=at(Math.round(r*(m.clientX-y.x)/y.width),0,r);Math.abs(b-t)<Math.abs(b-n)||b<t?(s.focus(),d(b,n)):(c.focus(),d(t,b))}}function et(e,t,n,{lo:r,hi:a,selected:i,onSelect:s,gradient:c,lastIndex:o,labelOffset:p=1}){const d=document.createElement("figure");e.append(d);const m=document.createElement("figcaption");d.append(m);const y=n.filter(g=>Number.isFinite(g.value)),b=c&&y.length>1&&y.every(g=>g.value>0);m.textContent=t+(b?" · log scale":"");const E=Math.max(270,Math.min(780,e.clientWidth||460)),k=64,w=E-18,H=14,T=86,F=ie(d,"svg",{viewBox:`0 0 ${E} 126`,role:"group","aria-label":t}),C=o>a?w-28:w,L=g=>g>a?w:a===r?(k+C)/2:k+(C-k)*(g-r)/(a-r),f=y.map(g=>b?Math.log10(g.value):g.value),u=Math.min(...f),h=Math.max(...f),A=g=>u===h?(H+T)/2:T-(T-H)*((b?Math.log10(g):g)-u)/(h-u);for(const g of new Set(y.length?[Math.min(...y.map(_=>_.value)),Math.max(...y.map(_=>_.value))]:[])){const _=A(g);ie(F,"line",{x1:k,y1:_,x2:w,y2:_,class:"cv-grid"}),ie(F,"text",{x:k-6,y:_+3,"text-anchor":"end"},an(g))}for(const g of new Set([r,Math.round((r+a)/2),a]))ie(F,"text",{x:L(g),y:120,"text-anchor":"middle"},String(g+p));o>a&&ie(F,"text",{x:L(o),y:120,"text-anchor":"end"},"End"),i>=r&&i<=a&&ie(F,"line",{x1:L(i),y1:5,x2:L(i),y2:108,class:"cv-current"});const M=y.filter(g=>g.type!=="rejected");M.length>1&&ie(F,"polyline",{points:M.map(g=>`${L(g.index)},${A(g.value)}`).join(" "),class:"cv-path"}),n.some(g=>g.value===null)&&(ie(F,"line",{x1:k,x2:w,y1:102,y2:102,class:"cv-grid"}),ie(F,"text",{x:k-6,y:105,"text-anchor":"end"},"Unevaluated")),n.length||ie(F,"text",{x:k,y:52},"No gradient was evaluated in this range.");for(const g of n){const _=g.label+(g.value===null?" · not evaluated":` · ${g.value}`),$={transform:`translate(${L(g.index)},${g.value===null?102:A(g.value)})`,class:`cv-point cv-${g.type}`};g.row&&Object.assign($,{role:"button",tabindex:"-1","aria-label":_,"data-ordinal":g.row.ordinal});const P=ie(F,"g",$);ie(P,"title",{},_),ie(P,"circle",{r:7,fill:"transparent"}),g.row?.ordinal===i&&ie(P,"circle",{r:6.5,class:"cv-ring"}),g.type==="rejected"?ie(P,"path",{d:"M -3 -3 L 3 3 M -3 3 L 3 -3",class:"cv-cross"}):g.type==="final"?ie(P,"path",{d:"M 0 -4 L 4 0 L 0 4 L -4 0 Z",class:"cv-diamond"}):ie(P,"circle",{r:3.3,class:"cv-dot"}),g.row&&(P.onclick=()=>s(g.row.iteration,g.row.trial),P.onkeydown=D=>{if(D.key!=="Enter"&&D.key!==" ")return;D.preventDefault(),P.onclick(),e.querySelectorAll("figure")[c?1:0]?.querySelector(`[data-ordinal="${g.row.ordinal}"]`)?.focus()})}const O=Array.from(F.querySelectorAll('[role="button"]'));(O.find(g=>Number(g.dataset.ordinal)===i)??O[0])?.setAttribute("tabindex","0"),F.onkeydown=g=>{if(g.key!=="ArrowLeft"&&g.key!=="ArrowRight")return;const _=O.indexOf(g.target);_<0||(g.preventDefault(),O[at(_+(g.key==="ArrowLeft"?-1:1),0,O.length-1)].focus())}}function Hn(e,t,n,r,a){if(e.querySelector(".cv-controls")||qn(e),e.hidden=!t,!t)return;const i=e.querySelector(".cv-controls"),s=e.querySelector(".cv-charts"),c=e.querySelector(".cv-key"),o=e.querySelector(".cv-note");s.replaceChildren();const[p,d]=n.newtonRange;if(!n.lineSteps&&t.iterations.length){i.hidden=c.hidden=!0;const C=[],L=[];for(let u=p;u<=n.highlightMax;u++){const h=t.iterations[u],A=h?.energy??t.iterations[u-1]?.trials.find(I=>I.accepted)?.energy,M=h?.residual??t.residual,O=u===0?"Starting pose":"After Newton update "+u;Number.isFinite(A)&&C.push({index:u,value:A,type:"iterate",label:O}),Number.isFinite(M)&&L.push({index:u,value:M,type:"iterate",label:O})}const f={lo:p,hi:n.highlightMax,lastIndex:n.highlightMax,selected:n.highlight,labelOffset:0};et(s,"Incremental potential",C,f),et(s,"Free gradient ∞-norm",L,{...f,gradient:!0}),o.textContent="The horizontal axis counts accepted Newton updates. Step 0 is the starting mesh.";return}const m=[];for(const[C,L]of t.iterations.entries())if(!(C<p||C>d))for(const[f,u]of L.trials.entries())m.push({iteration:C,trial:f,attempt:u,it:L,ordinal:m.length});const y=m.length-1;if(i.hidden=c.hidden=!m.length,!m.length){o.textContent="No line-search trials."+(Number.isFinite(t.residual)?` Final gradient ∞-norm ${an(t.residual)}.`:"");return}const b=at(n.range?.[0]??0,0,y),E=at(n.range?.[1]??y,b,y);on(i,b,E,y,r);const k=n.detail?m.findIndex(C=>C.iteration===n.iteration&&C.trial===n.trial):-1,w=[],H=[];for(const C of m.slice(b,E+1)){const{ordinal:L,iteration:f,trial:u,it:h,attempt:A}=C,M=`Newton ${f+1} · trial ${u+1}`;u===0&&(w.push({index:L,row:C,type:"iterate",value:h.energy,label:`Newton ${f+1} · starting potential`}),H.push({index:L,row:C,type:"iterate",value:h.residual,label:`Newton ${f+1} · gradient ∞-norm`})),w.push({index:L,row:C,type:A.accepted?"accepted":"rejected",value:A.energy,label:`${M} · ${A.reason}`})}const T=E===y&&d===t.iterations.length-1&&Number.isFinite(t.residual);T&&H.push({index:E+1,type:"final",value:t.residual,label:"Step result · gradient ∞-norm"});const F={lo:b,hi:E,selected:k,onSelect:a,lastIndex:T?E+1:E};et(s,"Incremental potential",w,F),et(s,"Free gradient ∞-norm",H,{...F,gradient:!0}),o.textContent="Both charts number trials from the first visible Newton update. Gradients are sampled at Newton iterates and the step result."}var ce=Uint8Array,me=Uint16Array,lt=Uint32Array,ct=new ce([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),dt=new ce([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Tt=new ce([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),sn=function(e,t){for(var n=new me(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var a=new lt(n[30]),r=1;r<30;++r)for(var i=n[r];i<n[r+1];++i)a[i]=i-n[r]<<5|r;return[n,a]},ln=sn(ct,2),cn=ln[0],At=ln[1];cn[28]=258,At[258]=28;var dn=sn(dt,0),zn=dn[0],zt=dn[1],kt=new me(32768);for(var V=0;V<32768;++V){var Se=(V&43690)>>>1|(V&21845)<<1;Se=(Se&52428)>>>2|(Se&13107)<<2,Se=(Se&61680)>>>4|(Se&3855)<<4,kt[V]=((Se&65280)>>>8|(Se&255)<<8)>>>1}var xe=(function(e,t,n){for(var r=e.length,a=0,i=new me(t);a<r;++a)e[a]&&++i[e[a]-1];var s=new me(t);for(a=0;a<t;++a)s[a]=s[a-1]+i[a-1]<<1;var c;if(n){c=new me(1<<t);var o=15-t;for(a=0;a<r;++a)if(e[a])for(var p=a<<4|e[a],d=t-e[a],m=s[e[a]-1]++<<d,y=m|(1<<d)-1;m<=y;++m)c[kt[m]>>>o]=p}else for(c=new me(r),a=0;a<r;++a)e[a]&&(c[a]=kt[s[e[a]-1]++]>>>15-e[a]);return c}),Ae=new ce(288);for(var V=0;V<144;++V)Ae[V]=8;for(var V=144;V<256;++V)Ae[V]=9;for(var V=256;V<280;++V)Ae[V]=7;for(var V=280;V<288;++V)Ae[V]=8;var Ue=new ce(32);for(var V=0;V<32;++V)Ue[V]=5;var $n=xe(Ae,9,0),Un=xe(Ae,9,1),Vn=xe(Ue,5,0),Bn=xe(Ue,5,1),ht=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},be=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},gt=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},Ct=function(e){return(e+7)/8|0},pn=function(e,t,n){(n==null||n>e.length)&&(n=e.length);var r=new(e.BYTES_PER_ELEMENT==2?me:e.BYTES_PER_ELEMENT==4?lt:ce)(n-t);return r.set(e.subarray(t,n)),r},Jn=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Te=function(e,t,n){var r=new Error(t||Jn[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,Te),!n)throw r;return r},Wn=function(e,t,n){var r=e.length;if(!r||n&&n.f&&!n.l)return t||new ce(0);var a=!t||n,i=!n||n.i;n||(n={}),t||(t=new ce(r*3));var s=function(oe){var le=t.length;if(oe>le){var se=new ce(Math.max(le*2,oe));se.set(t),t=se}},c=n.f||0,o=n.p||0,p=n.b||0,d=n.l,m=n.d,y=n.m,b=n.n,E=r*8;do{if(!d){c=be(e,o,1);var k=be(e,o+1,3);if(o+=3,k)if(k==1)d=Un,m=Bn,y=9,b=5;else if(k==2){var F=be(e,o,31)+257,C=be(e,o+10,15)+4,L=F+be(e,o+5,31)+1;o+=14;for(var f=new ce(L),u=new ce(19),h=0;h<C;++h)u[Tt[h]]=be(e,o+h*3,7);o+=C*3;for(var A=ht(u),M=(1<<A)-1,O=xe(u,A,1),h=0;h<L;){var I=O[be(e,o,M)];o+=I&15;var w=I>>>4;if(w<16)f[h++]=w;else{var g=0,_=0;for(w==16?(_=3+be(e,o,3),o+=2,g=f[h-1]):w==17?(_=3+be(e,o,7),o+=3):w==18&&(_=11+be(e,o,127),o+=7);_--;)f[h++]=g}}var $=f.subarray(0,F),P=f.subarray(F);y=ht($),b=ht(P),d=xe($,y,1),m=xe(P,b,1)}else Te(1);else{var w=Ct(o)+4,H=e[w-4]|e[w-3]<<8,T=w+H;if(T>r){i&&Te(0);break}a&&s(p+H),t.set(e.subarray(w,T),p),n.b=p+=H,n.p=o=T*8,n.f=c;continue}if(o>E){i&&Te(0);break}}a&&s(p+131072);for(var D=(1<<y)-1,J=(1<<b)-1,K=o;;K=o){var g=d[gt(e,o)&D],W=g>>>4;if(o+=g&15,o>E){i&&Te(0);break}if(g||Te(2),W<256)t[p++]=W;else if(W==256){K=o,d=null;break}else{var U=W-254;if(W>264){var h=W-257,ne=ct[h];U=be(e,o,(1<<ne)-1)+cn[h],o+=ne}var N=m[gt(e,o)&J],S=N>>>4;N||Te(3),o+=N&15;var P=zn[S];if(S>3){var ne=dt[S];P+=gt(e,o)&(1<<ne)-1,o+=ne}if(o>E){i&&Te(0);break}a&&s(p+131072);for(var R=p+U;p<R;p+=4)t[p]=t[p-P],t[p+1]=t[p+1-P],t[p+2]=t[p+2-P],t[p+3]=t[p+3-P];p=R}}n.l=d,n.p=K,n.b=p,n.f=c,d&&(c=1,n.m=y,n.d=m,n.n=b)}while(!c);return p==t.length?t:pn(t,0,p)},Ee=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>>8},De=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>>8,e[r+2]|=n>>>16},yt=function(e,t){for(var n=[],r=0;r<e.length;++r)e[r]&&n.push({s:r,f:e[r]});var a=n.length,i=n.slice();if(!a)return[fn,0];if(a==1){var s=new ce(n[0].s+1);return s[n[0].s]=1,[s,1]}n.sort(function(L,f){return L.f-f.f}),n.push({s:-1,f:25001});var c=n[0],o=n[1],p=0,d=1,m=2;for(n[0]={s:-1,f:c.f+o.f,l:c,r:o};d!=a-1;)c=n[n[p].f<n[m].f?p++:m++],o=n[p!=d&&n[p].f<n[m].f?p++:m++],n[d++]={s:-1,f:c.f+o.f,l:c,r:o};for(var y=i[0].s,r=1;r<a;++r)i[r].s>y&&(y=i[r].s);var b=new me(y+1),E=Nt(n[d-1],b,0);if(E>t){var r=0,k=0,w=E-t,H=1<<w;for(i.sort(function(f,u){return b[u.s]-b[f.s]||f.f-u.f});r<a;++r){var T=i[r].s;if(b[T]>t)k+=H-(1<<E-b[T]),b[T]=t;else break}for(k>>>=w;k>0;){var F=i[r].s;b[F]<t?k-=1<<t-b[F]++-1:++r}for(;r>=0&&k;--r){var C=i[r].s;b[C]==t&&(--b[C],++k)}E=t}return[new ce(b),E]},Nt=function(e,t,n){return e.s==-1?Math.max(Nt(e.l,t,n+1),Nt(e.r,t,n+1)):t[e.s]=n},$t=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new me(++t),r=0,a=e[0],i=1,s=function(o){n[r++]=o},c=1;c<=t;++c)if(e[c]==a&&c!=t)++i;else{if(!a&&i>2){for(;i>138;i-=138)s(32754);i>2&&(s(i>10?i-11<<5|28690:i-3<<5|12305),i=0)}else if(i>3){for(s(a),--i;i>6;i-=6)s(8304);i>2&&(s(i-3<<5|8208),i=0)}for(;i--;)s(a);i=1,a=e[c]}return[n.subarray(0,r),t]},je=function(e,t){for(var n=0,r=0;r<t.length;++r)n+=e[r]*t[r];return n},un=function(e,t,n){var r=n.length,a=Ct(t+2);e[a]=r&255,e[a+1]=r>>>8,e[a+2]=e[a]^255,e[a+3]=e[a+1]^255;for(var i=0;i<r;++i)e[a+i+4]=n[i];return(a+4+r)*8},Ut=function(e,t,n,r,a,i,s,c,o,p,d){Ee(t,d++,n),++a[256];for(var m=yt(a,15),y=m[0],b=m[1],E=yt(i,15),k=E[0],w=E[1],H=$t(y),T=H[0],F=H[1],C=$t(k),L=C[0],f=C[1],u=new me(19),h=0;h<T.length;++h)u[T[h]&31]++;for(var h=0;h<L.length;++h)u[L[h]&31]++;for(var A=yt(u,7),M=A[0],O=A[1],I=19;I>4&&!M[Tt[I-1]];--I);var g=p+5<<3,_=je(a,Ae)+je(i,Ue)+s,$=je(a,y)+je(i,k)+s+14+3*I+je(u,M)+(2*u[16]+3*u[17]+7*u[18]);if(g<=_&&g<=$)return un(t,d,e.subarray(o,o+p));var P,D,J,K;if(Ee(t,d,1+($<_)),d+=2,$<_){P=xe(y,b,0),D=y,J=xe(k,w,0),K=k;var W=xe(M,O,0);Ee(t,d,F-257),Ee(t,d+5,f-1),Ee(t,d+10,I-4),d+=14;for(var h=0;h<I;++h)Ee(t,d+3*h,M[Tt[h]]);d+=3*I;for(var U=[T,L],ne=0;ne<2;++ne)for(var N=U[ne],h=0;h<N.length;++h){var S=N[h]&31;Ee(t,d,W[S]),d+=M[S],S>15&&(Ee(t,d,N[h]>>>5&127),d+=N[h]>>>12)}}else P=$n,D=Ae,J=Vn,K=Ue;for(var h=0;h<c;++h)if(r[h]>255){var S=r[h]>>>18&31;De(t,d,P[S+257]),d+=D[S+257],S>7&&(Ee(t,d,r[h]>>>23&31),d+=ct[S]);var R=r[h]&31;De(t,d,J[R]),d+=K[R],R>3&&(De(t,d,r[h]>>>5&8191),d+=dt[R])}else De(t,d,P[r[h]]),d+=D[r[h]];return De(t,d,P[256]),d+D[256]},Gn=new lt([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),fn=new ce(0),Xn=function(e,t,n,r,a,i){var s=e.length,c=new ce(r+s+5*(1+Math.ceil(s/7e3))+a),o=c.subarray(r,c.length-a),p=0;if(!t||s<8)for(var d=0;d<=s;d+=65535){var m=d+65535;m>=s&&(o[p>>3]=i),p=un(o,p+1,e.subarray(d,m))}else{for(var y=Gn[t-1],b=y>>>13,E=y&8191,k=(1<<n)-1,w=new me(32768),H=new me(k+1),T=Math.ceil(n/3),F=2*T,C=function(ft){return(e[ft]^e[ft+1]<<T^e[ft+2]<<F)&k},L=new lt(25e3),f=new me(288),u=new me(32),h=0,A=0,d=0,M=0,O=0,I=0;d<s;++d){var g=C(d),_=d&32767,$=H[g];if(w[_]=$,H[g]=_,O<=d){var P=s-d;if((h>7e3||M>24576)&&P>423){p=Ut(e,o,0,L,f,u,A,M,I,d-I,p),M=h=A=0,I=d;for(var D=0;D<286;++D)f[D]=0;for(var D=0;D<30;++D)u[D]=0}var J=2,K=0,W=E,U=_-$&32767;if(P>2&&g==C(d-U))for(var ne=Math.min(b,P)-1,N=Math.min(32767,d),S=Math.min(258,P);U<=N&&--W&&_!=$;){if(e[d+J]==e[d+J-U]){for(var R=0;R<S&&e[d+R]==e[d+R-U];++R);if(R>J){if(J=R,K=U,R>ne)break;for(var oe=Math.min(U,R-2),le=0,D=0;D<oe;++D){var se=d-U+D+32768&32767,ye=w[se],Ze=se-ye+32768&32767;Ze>le&&(le=Ze,$=se)}}}_=$,$=w[_],U+=_-$+32768&32767}if(K){L[M++]=268435456|At[J]<<18|zt[K];var Qe=At[J]&31,qt=zt[K]&31;A+=ct[Qe]+dt[qt],++f[257+Qe],++u[qt],O=d+J,++h}else L[M++]=e[d],++f[e[d]]}}p=Ut(e,o,i,L,f,u,A,M,I,d-I,p)}return pn(c,0,r+Ct(p)+a)},Yn=function(e,t,n,r,a){return Xn(e,t.level==null?6:t.level,t.mem==null?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):12+t.mem,n,r,!0)};function Kn(e,t){return Yn(e,{},0,0)}function mn(e,t){return Wn(e,t)}var Zn=typeof TextDecoder<"u"&&new TextDecoder,Qn=0;try{Zn.decode(fn,{stream:!0}),Qn=1}catch{}const Pt=["initial","velocity","force"],nt=32768,ei=1e5;function Ot(e){const t=e&127,n=t>>3,r=t&7;if(!Number.isInteger(e)||e<0||e>255||t===127)throw Error("Invalid E4M3 value.");const a=n===0?r/512:(1+r/8)*2**(n-7);return e&128?-a:a}const bt=Array.from({length:127},(e,t)=>Ot(t));function hn(e){const t=Math.abs(e);if(!Number.isFinite(e)||t>448)throw Error("Increase the global multiplier to reach this value.");let n=0,r=126;for(;n<r;){const a=n+r>>1;bt[a]<t?n=a+1:r=a}if(n){const a=(bt[n-1]+bt[n])/2;(t<a||t===a&&n&1)&&n--}return n|(e<0||Object.is(e,-0)?128:0)}function ti([e,t],n){const r=Math.min(Re,Math.hypot(e,t)/n),a=Math.abs(e),i=Math.abs(t),s=a+i?Math.round(64*i/(a+i)):0,c=e<0?t<0?128+s:128-s:t<0?256-s:s;return[hn(r),c%256,"polar"]}function ni([e,t],n){if(e>126||!Number.isInteger(t)||t<0||t>255)throw Error("Invalid velocity speed or direction.");const r=Ot(e)*n,a=t%64,i=64-a,s=Math.sqrt(i*i+a*a),[c,o]=[[i,a],[-a,i],[-i,-a],[a,-i]][t>>6];return[c/s*r||0,o/s*r||0]}function Ge(e,t,n,r,a){const i=t!=="initial"&&r.length===3&&r[2]==="polar";if(!Pt.includes(t)||!Number.isInteger(n)||n<0||n>=e.rest.length||r.length!==2&&!i)throw Error("Invalid packed node vector.");const s=i?ni(r,a):r.map((o,p)=>{const d=Ot(o)*a;return t==="initial"?e.rest[n][p]+d:d}),c=t==="velocity"?We:ei;if(s.some(o=>!Number.isFinite(o)||Math.abs(o)>c))throw Error("This multiplier puts a node or velocity outside the editor range.");return s}function pt(e,t){return t==="force"?e.forces??=e.rest.map(()=>[0,0]):t==="initial"?e.initial:e.velocities}function Rt(e,t){return t==="force"?1:(t==="velocity"?e.velocityMultiplier:e.dragScale)??1}function ii(e,t,n,r){const a=Rt(e,t),i=t!=="initial"?ti(r,a):r.map((c,o)=>hn((c-e.rest[n][o])/a)),s=Ge(e,t,n,i,a);e.dragData??={},(e.dragData[t]??={})[n]=i,pt(e,t)[n]=s}function Mt(e,t,n){const r=e.dragData?.[t];r&&(delete r[n],Object.keys(r).length||delete e.dragData[t],Object.keys(e.dragData).length||delete e.dragData)}function ot(e){if(!Number.isFinite(e)||e<2**-12||e>2**12)throw Error("Invalid drag multiplier.")}function ri(e,t){ot(t);const n=[];for(const[r,a]of Object.entries(e.dragData?.initial??{}))n.push(["initial",+r,Ge(e,"initial",+r,a,t)]);for(const[r,a,i]of n)pt(e,r)[a]=i;e.dragScale=t}function ai(e,t){ot(t);const n=e.velocityMultiplier??1,r=e.velocities.map((a,i)=>{const s=e.dragData?.velocity?.[i];if(s)return Ge(e,"velocity",i,s,t);const c=a.map(o=>o*(t/n));if(c.some(o=>!Number.isFinite(o)||Math.abs(o)>We))throw Error("This multiplier puts a velocity outside the editor range.");return c});e.velocities=r,e.velocityMultiplier=t}const gn=["mode","step","iteration","trial","detail","selected","tool","picks","camera","settings","range","savedReplay","initialPin","lineSteps","newtonRange","highlight"],yn=["dt","steps","young","poisson","density","gravity","groundY","dHat","kappa","maxNewton","tolerance","collision","armijo","shrink","maxTrials","logPenalty","selfCollision","statics"],$e=(e,t)=>JSON.stringify(e)===JSON.stringify(t),bn=(e,t)=>e.rest.length===t.rest.length?t.velocities:e.rest.map(()=>[0,0]);function Vt(e,t,n){const r=[];return n.forEach((a,i)=>{e[a]!==void 0&&!$e(e[a],t[a])&&r.push(i,e[a])}),r}function Bt(e,t,n){const r={...t};if(!Array.isArray(e)||e.length%2)throw Error("Invalid settings.");for(let a=0;a<e.length;a+=2){const i=e[a];if(!Number.isInteger(i)||i<0||i>=n.length)throw Error("Unknown setting.");r[n[i]]=e[a+1]}return r}function vt(e,t,n){const r=[];return e.forEach((a,i)=>{!n?.[i]&&!$e(a,t[i])&&r.push(i,...a)}),r}function _t(e,t){const n=t.map(r=>[...r]);if(!Array.isArray(e)||e.length%3)throw Error("Invalid coordinate edits.");for(let r=0;r<e.length;r+=3){const a=e[r];if(!Number.isInteger(a)||a<0||a>=n.length)throw Error("Invalid node index.");n[a]=[e[r+1],e[r+2]]}return n}function oi(e,t,n,r){const a={};e.backend!==n.backend&&(a.b=e.backend),$e(e.rest,n.rest)||(a.r=e.rest),$e(e.triangles,n.triangles)||(a.t=e.triangles),e.forces&&(a.f=vt(e.forces,e.rest.map(()=>[0,0]),e.dragData?.force)),e.pinned.length&&(a.p=e.pinned),e.dragScale!==void 0&&(a.s=e.dragScale),e.velocityMultiplier!==void 0&&(a.m=e.velocityMultiplier);for(const[m,y]of[["i",vt(e.initial,e.rest,e.dragData?.initial)],["v",vt(e.velocities,bn(e,n),e.dragData?.velocity)],["c",Vt(e.params,n.params,yn)],["w",Vt(t,r,gn)]])y.length&&(a[m]=y);const i=new TextEncoder().encode(JSON.stringify(a)),s=[];for(const[m,y]of Pt.entries())for(const[b,E]of Object.entries(e.dragData?.[y]??{})){const k=Ge(e,y,+b,E,Rt(e,y));if(!$e(k,pt(e,y)[b]))throw Error("Drag values differ from their stored coordinates.");const w=E[2]==="polar"?64:0,H=y==="force"?32:m<<7;s.push(H|w|Number(b),E[0],E[1])}if(i.length+s.length+2>nt)throw Error("This scene exceeds the share-link size limit.");const c=Uint8Array.from([i.length&255,i.length>>8,...i,...s]),o=Kn(c),p=o.length<c.length,d=p?o:c;return(e.forces||e.params.statics!==void 0||t.mode==="force"?"#ipc4=":"#ipc3=")+(p?"01":"00")+Array.from(d,m=>m.toString(16).padStart(2,"0")).join("")}function si(e,t,n,r=!1){if(e.length>2*(nt+1)||!/^(?:[\da-f]{2})+$/i.test(e))throw Error("Invalid hexadecimal scene link.");const a=Uint8Array.from(e.match(/../g),p=>parseInt(p,16));if(a[0]>1)throw Error("Unknown compression method.");const i=a[0]===0?a.subarray(1):mn(a.subarray(1),new Uint8Array(nt+1));if(i.length<2||i.length>nt)throw Error("Invalid scene length.");const s=2+i[0]+256*i[1];if(s>i.length||(i.length-s)%3)throw Error("Incomplete packed scene.");const c=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(i.subarray(2,s))),o={...t,backend:c.b??t.backend,rest:c.r??t.rest,triangles:c.t??t.triangles,pinned:c.p??[],params:Bt(c.c??[],t.params,yn)};if(!Array.isArray(o.rest)||o.rest.length>24)throw Error("Invalid rest mesh.");r&&c.f!==void 0&&(o.forces=_t(c.f,o.rest.map(()=>[0,0]))),o.initial=_t(c.i??[],o.rest),o.velocities=_t(c.v??[],bn(o,t)),c.s!==void 0&&(ot(c.s),o.dragScale=c.s),c.m!==void 0&&(ot(c.m),o.velocityMultiplier=c.m);for(let p=s;p<i.length;p+=3){const d=r&&i[p]&32;if(d&&(!o.forces||(i[p]&192)!==64))throw Error("Invalid force vector tag.");const m=d?"force":Pt[i[p]>>7],y=i[p]&(r?31:63),b=[i[p+1],i[p+2]];i[p]&64&&b.push("polar");const E=Ge(o,m,y,b,Rt(o,m));o.dragData??={};const k=o.dragData[m]??={};if(k[y])throw Error("Duplicate packed node vector.");k[y]=b,pt(o,m)[y]=E}return{scene:o,view:Bt(c.w??[],n,gn)}}const Jt="#ipc2=",Wt="#ipc1=",li=["polyfem","polyfem-js","polyfem-compare","wasm","js","compare"],xt=32*1024,ci=["rest","initial","velocity","force","settings","replay","source"],vn={dt:[1e-4,.2],steps:[1,120],young:[.01,1e5],poisson:[0,.49],density:[.01,1e3],gravity:[0,100],groundY:[-100,100],dHat:[.001,2],kappa:[.001,1e6],maxNewton:[1,50],tolerance:[1e-10,.1],armijo:[1e-6,.25],shrink:[.1,.9],maxTrials:[1,40]};function Lt(){const e=[[-.64,.14],[.47,.22],[.36,1.03],[-.58,.93]];return{backend:"polyfem",rest:e,initial:e.map(t=>t.slice()),velocities:[[.55,-6],[.35,-6.4],[.35,-6.4],[.55,-6]],triangles:[[0,1,2],[0,2,3]],pinned:[],params:{dt:.025,steps:45,young:90,poisson:.3,density:1,gravity:9.81,groundY:0,dHat:.08,kappa:200,maxNewton:35,tolerance:1e-6,collision:!0,armijo:1e-4,shrink:.5,maxTrials:40}}}function di(){const e=Lt();return e.params.gravity=0,e}function it(){return{mode:"rest",step:0,iteration:0,trial:0,detail:!1}}function pi(e){if(!li.includes(e.backend))throw new Error("Unknown solver backend.");const t=e.rest?.length,n=[e.rest,e.initial,e.velocities];e.forces!==void 0&&n.push(e.forces);for(const a of n){const i=a===e.velocities?We:1e5;if(!Array.isArray(a)||a.length!==t||t>24||!a.every(s=>Array.isArray(s)&&s.length===2&&s.every(c=>Number.isFinite(c)&&Math.abs(c)<=i)))throw new Error("Invalid node coordinates, velocities or forces.")}const r=a=>Number.isInteger(a)&&a>=0&&a<t;if(!Array.isArray(e.triangles)||e.triangles.length>40||!e.triangles.every(a=>Array.isArray(a)&&a.length===3&&a.every(r))||!Array.isArray(e.pinned)||!e.pinned.every(r))throw new Error("Invalid triangle or fixed-node index.");for(const[a,[i,s]]of Object.entries(vn)){const c=e.params?.[a];if(!Number.isFinite(c)||c<i||c>s||["steps","maxNewton","maxTrials"].includes(a)&&!Number.isInteger(c))throw new Error(`Invalid parameter ${a}.`)}if(e.params.logPenalty!==void 0&&!["trace-of-square","squared-strain-log"].includes(e.params.logPenalty))throw new Error("Unknown elastic material.");if(e.params.statics!==void 0&&typeof e.params.statics!="boolean")throw new Error("Invalid simulation mode.");if(typeof e.params.collision!="boolean"||e.params.selfCollision!==void 0&&typeof e.params.selfCollision!="boolean")throw new Error("Invalid collision setting.")}function He(e,t){const n=e.backend===void 0?{...e,backend:"js"}:e;return oi(n,t,Lt(),it())}function ui(e=location.hash){const t={scene:di(),view:it()};if(!e)return t;try{let n,r;if(e.startsWith("#ipc3=")||e.startsWith("#ipc4="))({scene:n,view:r}=si(e.slice(6),Lt(),it(),e.startsWith("#ipc4=")));else{const a=e.startsWith(Wt);if(!a&&!e.startsWith(Jt))throw new Error("Unknown link version.");const i=e.slice(a?Wt.length:Jt.length);if(i.length>xt*1.4||!/^[a-zA-Z0-9_-]+$/.test(i))throw new Error("Invalid link encoding.");const s=Uint8Array.from(atob(i.replaceAll("-","+").replaceAll("_","/")),o=>o.charCodeAt(0)),c=mn(s,new Uint8Array(xt+1));if(c.length>xt)throw new Error("Scene exceeds the size limit.");({scene:n,view:r}=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(c))),a&&n.backend===void 0&&(n.backend="js")}for(const a of["armijo","shrink","maxTrials"])n.params[a]===void 0&&(n.params[a]=t.scene.params[a]);if(pi(n),!r||!ci.includes(r.mode))throw new Error("Invalid editor or replay mode.");for(const a of["step","iteration","trial"])if(!Number.isSafeInteger(r[a])||r[a]<0)throw new Error("Invalid replay selection.");return{scene:n,view:{...it(),...r}}}catch(n){return{...t,warning:`Could not open this scene. ${n.message}`}}}let Fe,Ie,qe=12,Gt=0;function _n(){if(clearTimeout(Fe),Fe=void 0,!Ie)return;const e=performance.now();if(qe=Math.min(12,qe+(e-Gt)/400),Gt=e,qe<1){Fe=setTimeout(_n,Math.ceil((1-qe)*400));return}location.href!==Ie&&(history.replaceState(null,"",Ie),qe-=1),Ie=void 0}function fi(e,t){const n=new URL(location.href);return n.hash=He(e,t),Ie=n.href,Fe||_n(),n.href}if(typeof window<"u"){let e=function(){clearTimeout(Fe),Fe=void 0,Ie=void 0};window.addEventListener("popstate",e),window.addEventListener("hashchange",e)}const mi=[{id:"static-loaded-shear",scene:{rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[-.125,.875]],triangles:[[0,1,2]],pinned:[0,1],velocities:[[0,0],[0,0],[3,-4]],params:{dt:.05,steps:3,young:30,poisson:.25,density:3,gravity:3,groundY:0,dHat:.08,kappa:200,maxNewton:30,tolerance:1e-10,collision:!1,armijo:1e-4,shrink:.5,maxTrials:40,statics:!0},forces:[[90,-13],[50,20],[1.5,1.5]],backend:"polyfem"},frames:[{step:0,positions:[[0,0],[1,0],[-.125,.875]],acceptedAlphas:[]},{step:1,positions:[[0,0],[1,0],[.25,.9999999999999996]],acceptedAlphas:[1,1,1,1]}]},{id:"dynamic-loaded-translation",scene:{rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[0,1]],triangles:[[0,1,2]],pinned:[],velocities:[[.25,.75],[.25,.75],[.25,.75]],params:{dt:.05,steps:3,young:30,poisson:.25,density:3,gravity:3,groundY:0,dHat:.08,kappa:200,maxNewton:30,tolerance:1e-10,collision:!1,armijo:1e-4,shrink:.5,maxTrials:40,statics:!1},forces:[[1,.5],[1,.5],[1,.5]],backend:"polyfem"},frames:[{step:0,time:0,positions:[[0,0],[1,0],[0,1]],acceptedAlphas:[]},{step:1,time:.05,positions:[[.0175,.032499999999999994],[1.0175,.03250000000000001],[.0175,1.0325]],acceptedAlphas:[1]},{step:2,time:.1,positions:[[.04000000000000001,.05999999999999998],[1.04,.06000000000000001],[.04,1.06]],acceptedAlphas:[1]},{step:3,time:.15000000000000002,positions:[[.06750000000000002,.08249999999999995],[1.0675000000000001,.08250000000000002],[.0675,1.0825]],acceptedAlphas:[1]}]}],hi={cases:mi},gi=[{id:"squared-strain-shear",scene:{backend:"polyfem",rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[.25,.875]],velocities:[[0,0],[0,0],[0,0]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:5,young:2.6,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40,logPenalty:"squared-strain-log"}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.25,.875]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.24846151632287305,.8739978398838588]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.24541256077249224,.8720185117496109]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.24089409965849787,.8690983269058031]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.23495897408935332,.8652836985336759]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.2276706017694822,.860629675757598]],acceptedAlphas:[1,1]}]}],yi={cases:gi},bi=[{id:"spectral-area-preserving-stretch",scene:{backend:"polyfem",rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1.25,0],[0,.8]],velocities:[[0,0],[0,0],[0,0]],triangles:[[0,1,2]],pinned:[0],params:{dt:.025,steps:5,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40,logPenalty:"trace-of-square"}},frames:[{step:0,time:0,positions:[[0,0],[1.25,0],[0,.8]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1.2098011351717695,0],[0,.8422417497445043]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1.1411487629316202,0],[0,.9075120469099891]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1.0596484719998722,0],[0,.9779067696652367]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[0,0],[.9822485255501785,0],[0,1.0396182581112623]],acceptedAlphas:[1,1,1]},{step:5,time:.125,positions:[[0,0],[.9235632763237831,0],[0,1.0836692963802623]],acceptedAlphas:[1,1,1]}]}],vi={cases:bi},_i="76205bfd1247570abbb9e552347b8b44cc62b0b2",xi=[{id:"clamped-triangle",scene:{backend:"polyfem",rest:[[0,0],[1,0],[.5,1]],initial:[[0,0],[1,0],[.5,1]],velocities:[[0,0],[0,0],[.7,-2.5]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.5,1]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.5164334085778781,.9495342947979925]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.5308636477128545,.9189958618135469]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.5425333113514621,.9106350348790093]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.5508994076656185,.9215278384914645]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.5556533852270572,.9454756427039739]],acceptedAlphas:[1,1]},{step:6,time:.15000000000000002,positions:[[0,0],[1,0],[.5567256499323121,.9751924498613211]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[0,0],[1,0],[.5542752426393407,1.0040032297637047]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[0,0],[1,0],[.5486662110701797,1.0268599995780476]],acceptedAlphas:[1,1]}]},{id:"ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-2],[0,-2],[0,-2]],triangles:[[0,1,2]],pinned:[],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,.09999999999999999],[1,.1],[.5,1.0999999999999999]],acceptedAlphas:[1]},{step:2,time:.05,positions:[[-.0010950758939831371,.06978226835676596],[1.0010950758939832,.06978226835676596],[.5,1.0535317764075693]],acceptedAlphas:[1,1,1,1,1,1]},{step:3,time:.07500000000000001,positions:[[-.004876736124353086,.06720988908934754],[1.0048767361243531,.06720988908934754],[.5,1.0178317204504754]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[-.011040261579096418,.07159374182091813],[1.0110402615790963,.07159374182091813],[.5,.9978430952884986]],acceptedAlphas:[1,1,1,1]},{step:5,time:.125,positions:[[-.017424818806790462,.07446949968346098],[1.0174248188067905,.07446949968346098],[.5,.9940097527507415]],acceptedAlphas:[1,1,1,1]},{step:6,time:.15000000000000002,positions:[[-.0214250355613755,.07538202246638055],[1.0214250355613754,.07538202246638055],[.5,1.0033347503815755]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[-.021325422584530265,.07578714446998641],[1.0213254225845303,.0757871444699864],[.5,1.0213840071718412]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[-.016914613820145107,.0765799252190838],[1.016914613820145,.07657992521908379],[.5,1.043772912288016]],acceptedAlphas:[1,1,1]}]},{id:"ccd-ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-4],[0,-4],[0,-4]],triangles:[[0,1,2]],pinned:[],params:{dt:.055,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.055,positions:[[-.010233016552249499,.06673312951628989],[1.0102330165522495,.06673312951628989],[.5,.9991381397156187]],acceptedAlphas:[.340681791305542,1,1,1,1,1]},{step:2,time:.11,positions:[[-.02338665976476967,.06808614287613736],[1.0233866597647696,.06808614287613736],[.5,.9585404521695099]],acceptedAlphas:[1,1,1]},{step:3,time:.165,positions:[[-.02416673789296134,.07369341288092676],[1.0241667378929613,.07369341288092676],[.5,.9915859194341713]],acceptedAlphas:[1,1,1,1]},{step:4,time:.22,positions:[[-.01239692217315375,.07710070308433253],[1.0123969221731537,.07710070308433253],[.5,1.0469005216207057]],acceptedAlphas:[1,1,1,1]},{step:5,time:.275,positions:[[.0010987745137286296,.08480365180746859],[.9989012254862714,.08480365180746859],[.5,1.0936238067677797]],acceptedAlphas:[1,1,1,1]},{step:6,time:.33,positions:[[.0078049069059686555,.10097086395461607],[.9921950930940313,.10097086395461607],[.5,1.1234185650668307]],acceptedAlphas:[1,1,1]},{step:7,time:.385,positions:[[.007066955196899137,.1233219040345769],[.9929330448031009,.1233219040345769],[.5,1.140845667500255]],acceptedAlphas:[1,1]},{step:8,time:.44,positions:[[.0029013494193393928,.14776558199445883],[.9970986505806606,.14776558199445883],[.5,1.154087494173837]],acceptedAlphas:[1,1]}]},{id:"interior-pin-and-detached-island",scene:{backend:"polyfem",rest:[[0,0],[1,0],[1,1],[0,1],[.5,.5],[2,0],[3,0],[2.5,1]],initial:[[.03,.01],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],velocities:[[.2,.3],[-.1,-.3],[.08,.9],[-.7,-.46],[0,0],[.7,-.4],[.7,-.4],[.7,-.4]],triangles:[[2,3,4],[1,2,4],[5,6,7],[0,1,4],[3,0,4]],pinned:[4],params:{dt:.025,steps:5,young:90,poisson:.3,density:3.7,gravity:9.81,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[.03,.010000000000000002],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],acceptedAlphas:[]},{step:1,time:.025,positions:[[.03768624077066424,.014025107431457545],[1.0348422296699875,-.018064363268503924],[1.012103236506,1.0381027868780464],[-.045159394006559085,.9744979399376527],[.53,.55],[2.1275,-.036131250000000004],[3.1275,-.036131250000000004],[2.6275,.9638687499999999]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[.04747192909230258,.013971684512035554],[1.0274080894669444,-.02620244147935486],[1.0135030838531933,1.0509093797606188],[-.057819478432955984,.9555504473215117],[.53,.55],[2.145,-.05839375000000001],[3.145,-.058393750000000015],[2.645,.94160625]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[.05877096035215283,.00943807477003783],[1.0182890715859736,-.034060393113829204],[1.013810336954147,1.0581509124583528],[-.06815792966452533,.9340228280174554],[.53,.55],[2.1624999999999996,-.08678750000000002],[3.1624999999999996,-.08678750000000003],[2.6624999999999996,.9132125]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[.07106852931854644,.00030095423359433445],[1.0082371209865668,-.041394164174912304],[1.0129891566201854,1.0601409043557235],[-.07660538282208029,.9109746305466311],[.53,.55],[2.1799999999999997,-.12131250000000003],[3.1799999999999997,-.12131250000000005],[2.6799999999999997,.8786875]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[.0839665513010375,-.013233658314544948],[.9980952226026255,-.04803588161467615],[1.011267220280283,1.0576838316345183],[-.08373407234657122,.8875431903251216],[.53,.55],[2.1975,-.16196875000000005],[3.1975,-.16196875000000005],[2.6975,.8380312499999999]],acceptedAlphas:[1,1]}]}],xn={revision:_i,cases:xi},Ei=`#include "trace.hpp"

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
  </article>`,e.querySelector(".spectral-example").href=He(vi.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0,settings:!0}),e.querySelector(".static-example").href=He(hi.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),e.querySelector(".squared-example").href=He(yi.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0});const t=e.querySelector("tbody");for(const s of xn.cases){const c=t.insertRow(),o=document.createElement("a");o.href=He({...s.scene,backend:"polyfem"},{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),o.textContent={"clamped-triangle":"Clamped triangle","ground-impact":"Ground impact","ccd-ground-impact":"Fast ground impact","interior-pin-and-detached-island":"Interior pin and detached triangle"}[s.id],c.insertCell().append(o),c.insertCell().textContent=s.scene.params.steps,c.insertCell().textContent=s.frames.reduce((p,d)=>p+(d.acceptedAlphas?.length??0),0)}const n={"trace.cpp · browser trace adapter":Ei,"PolyFEM · browser portability and tracing":ki,"PolyFEM · spectral material":Ai,"PolyFEM · squared-strain material":Ti,"PolyFEM · self-collision filter":Si,"PolyFEM · static initialization and trace":wi,"PolySolve · complete source patch":Ni,"solver.c · compact solver":Mi,"IPC Toolkit · original barrier templates":Ii,"backtracking.cpp · compact Armijo wrapper":Fi,"serial.hpp · single-worker scheduling":Ci,"IPC Toolkit · MIT license":Pi,"PolySolve · MIT license":Oi},r=e.querySelector(".source-file"),a=e.querySelector("pre code");for(const s of Object.keys(n))r.add(new Option(s,s));const i=()=>{a.textContent=n[r.value]};r.addEventListener("change",i),i()}const qi="#f7f9f4",Ve=Number.MAX_SAFE_INTEGER,Hi=Number.EPSILON,zi=2*Ve;function It(e){if(!Array.isArray(e)||e.length!==3||!e.every(Number.isFinite))return!1;const[t,n,r]=e;return Math.abs(t)<=Ve&&Math.abs(n)<=Ve&&r>=Hi&&r<=zi}function wt(e,t){let n=1/0,r=-1/0,a=1/0,i=-1/0;for(const o of e)for(const[p,d]of o){if(!Number.isFinite(p)||!Number.isFinite(d))return null;n=Math.min(n,p),r=Math.max(r,p),a=Math.min(a,d),i=Math.max(i,d)}const s=Math.max(1.7,(r-n)*1.32,(i-a)*1.32*t),c=[n/2+r/2,a/2+i/2,s];return It(c)?c:null}function $i(e,t,n,r,a){const i=e.getContext("2d");let s=[0,.8],c=3.2,o=null,p=1;function d([f,u]){return[(f-s[0])*p+e.clientWidth/2,(s[1]-u)*p+e.clientHeight/2]}function m([f,u]){return[(f-e.clientWidth/2)/p+s[0],s[1]-(u-e.clientHeight/2)/p]}function y(f){const u=e.getBoundingClientRect();return m([f.clientX-u.left,f.clientY-u.top])}function b(f,u,h,A=1,M=[]){const[O,I]=d(f),[g,_]=d(u);i.beginPath(),i.moveTo(O,I),i.lineTo(g,_),i.strokeStyle=h,i.lineWidth=A,i.setLineDash(M),i.stroke(),i.setLineDash([])}function E(f,u,h){b(f,u,h,1.8);const[A,M]=d(f),[O,I]=d(u),g=Math.atan2(I-M,O-A),_=Math.min(9,Math.hypot(O-A,I-M)*.5);i.fillStyle=h,i.beginPath(),i.moveTo(O,I),i.lineTo(O-_*Math.cos(g-.45),I-_*Math.sin(g-.45)),i.lineTo(O-_*Math.cos(g+.45),I-_*Math.sin(g+.45)),i.fill()}function k(f,u,h,A,M=[]){i.strokeStyle=h,i.fillStyle=A,i.lineWidth=1.8,i.setLineDash(M);for(const O of u)i.beginPath(),O.forEach((I,g)=>{const[_,$]=d(f[I]);g===0?i.moveTo(_,$):i.lineTo(_,$)}),i.closePath(),i.fill(),i.stroke();i.setLineDash([])}function w(f,u,h){const A=h==="force",M=A?f.forces?.[u]??[0,0]:f.velocities[u];return m(Pn(d(f.initial[u]),M,A?1:f.velocityMultiplier??1,e.clientWidth,e.clientHeight))}function H(){const{scene:f,result:u,mode:h,paths:A,points:M}=t(),O=[f.rest,f.initial];f.params.collision&&f.rest.length&&O.push([[f.rest[0][0],f.params.groundY]]);const I=[...O];if(h==="replay"&&u){for(const D of u.steps)I.push(D.positions);I.push(M);for(const D of A)I.push(D.start,D.end)}const g=e.clientWidth/Math.max(1,e.clientHeight),[_,$,P]=wt(I,g)??wt([M],g)??wt(O,g)??[0,.5,3.2];s=[_,$],c=P,T()}function T(){const{scene:f,mode:u,selected:h,picks:A,points:M,paths:O}=t(),I=e.clientWidth,g=e.clientHeight;if(!I||!g)return;const _=Math.min(window.devicePixelRatio||1,2);(e.width!==Math.round(I*_)||e.height!==Math.round(g*_))&&(e.width=Math.round(I*_),e.height=Math.round(g*_)),i.setTransform(_,0,0,_,0,0),i.fillStyle=qi,i.fillRect(0,0,I,g),p=I/c;const $=2*Number.EPSILON*Math.max(Math.abs(s[0]),Math.abs(s[1])),P=Math.max(65/p,$),D=10**Math.floor(Math.log10(P)),J=[1,2,5,10].find(N=>N*D>=P)*D,K=s[0]-c/2,W=s[0]+c/2,U=s[1]-g/(2*p),ne=s[1]+g/(2*p);i.font="11px ui-monospace, monospace",i.fillStyle="#748783";for(let N=Math.ceil(K/J);N<=Math.floor(W/J);N++){const S=N*J;b([S,U],[S,ne],N===0?"#b8c8bf":"#dae3da"),i.fillText(String(+S.toPrecision(4)),d([S,U])[0]+3,g-6)}for(let N=Math.ceil(U/J);N<=Math.floor(ne/J);N++){const S=N*J;b([K,S],[W,S],N===0?"#b8c8bf":"#dae3da"),i.fillText(String(+S.toPrecision(4)),5,d([K,S])[1]-3)}if(f.params.collision){const N=d([0,f.params.groundY])[1];i.fillStyle="rgba(125,133,98,.1)",i.fillRect(0,N,I,g-N),b([K,f.params.groundY],[W,f.params.groundY],"#707b58",2,[5,4])}["initial","velocity","force"].includes(u)&&k(f.rest,f.triangles,"#899f97","transparent",[5,4]),k(M,f.triangles,"#23756a","#5aa89a38");for(const{start:N,end:S,extension:R}of O)N.forEach((oe,le)=>{R&&b(S[le],R[le],"#ad9bb1",1.4),b(oe,S[le],"#754582",2)});if(u==="rest"&&A.length){const N=A.map(S=>Array.isArray(S)?S:f.rest[S]);N.length===2&&b(N[0],N[1],"#b05a32",2,[4,3]);for(const S of N){const[R,oe]=d(S);i.beginPath(),i.arc(R,oe,7,0,Math.PI*2),i.strokeStyle="#ac4f2e",i.lineWidth=2,i.stroke(),i.fillStyle="#ffe2bd",i.fill()}}M.forEach((N,S)=>{const[R,oe]=d(N),le=S===h&&u!=="replay";if(i.beginPath(),i.arc(R,oe,le||A.includes(S)?7:4.7,0,2*Math.PI),i.fillStyle=A.includes(S)?"#d17636":le?"#153d43":"#fff",i.fill(),i.strokeStyle="#1f665d",i.lineWidth=2,i.stroke(),u!=="replay"&&(i.font="12px ui-monospace, monospace",i.fillStyle="#2e5049",i.fillText(S+1,R+8,oe-7)),u==="force"||u==="velocity"&&!f.pinned.includes(S)){const se=w(f,S,u),ye=u==="force"?"#774a8d":"#b55b29";E(N,se,ye);const[Ze,Qe]=d(se);i.beginPath(),i.arc(Ze,Qe,4,0,Math.PI*2),i.strokeStyle=ye,i.stroke()}});for(const{start:N,marks:S}of O)for(const R of S)R.points.forEach((oe,le)=>{if(oe[0]===N[le][0]&&oe[1]===N[le][1])return;const[se,ye]=d(oe);i.beginPath(),R.accepted?(i.arc(se,ye,2.8,0,2*Math.PI),i.fillStyle="#187164",i.fill()):(i.moveTo(se-3,ye-3),i.lineTo(se+3,ye+3),i.moveTo(se-3,ye+3),i.lineTo(se+3,ye-3),i.strokeStyle="#a64b26",i.lineWidth=1.6,i.stroke()),R.selected&&(i.beginPath(),i.arc(se,ye,6,0,2*Math.PI),i.strokeStyle="#243e51",i.lineWidth=1.3,i.stroke())});for(const N of f.pinned){const[S,R]=d(M[N]);N===h&&u!=="replay"&&u!=="settings"&&(i.strokeStyle="#173b40",i.lineWidth=2,i.strokeRect(S-9,R-9,18,18)),i.fillStyle="#934319",i.fillRect(S-6,R-6,12,12),i.strokeStyle="white",i.lineWidth=2,i.strokeRect(S-7,R-7,14,14),i.beginPath(),i.moveTo(S-3,R-3),i.lineTo(S+3,R+3),i.moveTo(S+3,R-3),i.lineTo(S-3,R+3),i.stroke()}}e.addEventListener("pointerdown",f=>{if(f.button!==0||o)return;const{scene:u,mode:h,points:A,tool:M,initialPin:O,picks:I}=t();if(h==="replay"||h==="settings"){o={id:f.pointerId,panAnchor:y(f)},e.setPointerCapture(f.pointerId);return}let g=y(f),_=-1,$="vertex",P=17/p;function D(W,U,ne){const N=Math.hypot(W[0]-g[0],W[1]-g[1]);(N<P||N===P&&ne==="vertex")&&(_=U,$=ne,P=N)}if(A.forEach((W,U)=>{D(W,U,"vertex"),(h==="force"||h==="velocity"&&!u.pinned.includes(U))&&D(w(u,U,h),U,"tip")}),h==="rest"&&M==="face"&&_<0){const W=I.filter(Array.isArray).find(U=>Math.hypot(U[0]-g[0],U[1]-g[1])<=17/p);W&&(g=W)}const J=_>=0&&(h!=="rest"||M==="move")&&!(h==="velocity"&&u.pinned.includes(_))&&!(h==="initial"&&O),K=_>=0&&(h==="velocity"&&$==="vertex"||h==="initial"&&O);o={id:f.pointerId,vertex:_,point:g,x:f.clientX,y:f.clientY,moved:!1,canDrag:J,pinClick:K},e.setPointerCapture(f.pointerId)});function F(f){const u=y(f);s=s.map((h,A)=>Math.max(-Ve,Math.min(Ve,h+(o.panAnchor[A]-u[A])))),T()}e.addEventListener("pointermove",f=>{if(o?.id!==f.pointerId)return;if(o.panAnchor){F(f);return}if(!o.moved){if(Math.hypot(f.clientX-o.x,f.clientY-o.y)<4)return;o.moved=!0,o.canDrag&&n(o.vertex,o.point,"select")}if(!o.canDrag)return;const u=y(f),{mode:h,scene:A}=t(),M=h==="velocity"||h==="force"?On(d(A.initial[o.vertex]),d(u),h==="force"?1:A.velocityMultiplier??1,e.clientWidth,e.clientHeight):u;r(o.vertex,h==="rest"?M.map(O=>+O.toFixed(5)):M)});function C(f){if(o?.id!==f.pointerId)return;const u=o;if(u.panAnchor&&f.type==="pointerup"&&F(f),o=null,u.panAnchor){a();return}f.type==="pointerup"&&!u.moved?n(u.vertex,u.point,u.pinClick?"pin":"pick"):u.moved&&u.canDrag&&a()}e.addEventListener("pointerup",C),e.addEventListener("pointercancel",C),e.addEventListener("lostpointercapture",C),new ResizeObserver(T).observe(e);function L(f){if(!It(f))return!1;const[u,h,A]=f;return s=[u,h],c=A,T(),!0}return{draw:T,fit:H,getCamera:()=>[...s,c],restoreCamera:L,zoom(f){const u=c*f;It([...s,u])&&(c=u,T())}}}function En(e,t){const n=e.rest.length;return e.rest.push([...t]),e.initial.push([...t]),e.velocities.push([0,0]),e.forces?.push([0,0]),n}function ze(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function Ui(e,t){return e.triangles.findIndex(n=>{const[r,a,i]=n.map(c=>e.rest[c]);if(Math.abs(ze(r,a,i))<1e-10)return!1;const s=[ze(r,a,t),ze(a,i,t),ze(i,r,t)];return s.every(c=>c>=0)||s.every(c=>c<=0)})}function Vi(e,t){const n=t.map(i=>Array.isArray(i)?i:e.rest[i]),r=ze(...n);if(Math.abs(r)<1e-10)throw Error("Choose three non-collinear corners.");if(e.triangles.some(i=>i.every(s=>t.includes(s))))throw Error("This triangle already exists.");if(e.triangles.length>=40||e.rest.length+t.filter(Array.isArray).length>24)throw Error("A scene supports up to 24 vertices and 40 triangles.");const a=t.map(i=>Array.isArray(i)?En(e,i):i);return r<0&&a.reverse(),e.triangles.push(a),a}function wn(e,t){const n=new Set(t),r=new Map;e.rest.forEach((a,i)=>{n.has(i)||r.set(i,r.size)});for(const a of["rest","initial","velocities"])e[a]=e[a].filter((i,s)=>!n.has(s));e.forces&&(e.forces=e.forces.filter((a,i)=>!n.has(i)));for(const a of["initial","velocity","force"]){const i=e.dragData?.[a];if(!i)continue;const s=Object.entries(i).filter(([c])=>r.has(Number(c)));s.length?e.dragData[a]=Object.fromEntries(s.map(([c,o])=>[r.get(Number(c)),o])):delete e.dragData[a]}return e.dragData&&!Object.keys(e.dragData).length&&delete e.dragData,e.triangles=e.triangles.filter(a=>a.every(i=>!n.has(i))).map(a=>a.map(i=>r.get(i))),e.pinned=e.pinned.filter(a=>!n.has(a)).map(a=>r.get(a)),r}function Bi(e,t){const[n]=e.triangles.splice(t,1),r=new Set(e.triangles.flat());return wn(e,n.filter(a=>!r.has(a)))}function Ji(e,t){const n=new Worker(new URL(""+new URL("worker-BqiL1dTs.js",import.meta.url).href,import.meta.url),{type:"module"});let r;const a=new Promise((s,c)=>{r=c,n.onmessage=({data:o})=>{o.type==="progress"&&t?.(o.completed),o.type==="result"&&s(o.result),o.type==="error"&&c(new Error(o.message))},n.onerror=o=>c(new Error(o.message||"The simulation worker stopped.")),n.onmessageerror=()=>c(new Error("Could not read the simulation trace.")),n.postMessage(e)}).finally(()=>n.terminate());function i(){n.terminate(),r(new DOMException("Simulation cancelled.","AbortError"))}return{promise:a,cancel:i}}const l=e=>document.getElementById(e),Wi=["rest","initial","velocity","force","settings","replay","source"],Gi=["move","add","face","remove-face"],Sn={dt:"Time step (s)",steps:"Time steps",young:"E (Young’s modulus)",poisson:"ν (Poisson’s ratio)",gravity:"Gravity",groundY:"Ground height",dHat:"Barrier distance",kappa:"Barrier stiffness",maxNewton:"Max Newton iterations",tolerance:"Newton tolerance",armijo:"Armijo coefficient",shrink:"Backtrack factor",maxTrials:"Max line-search trials"},Yt="W(F) = (μ/2)(tr(FᵀF) − 2) − μ log(det F)",Xi={"square-of-trace":Yt+" + (λ/2)[log(det F)]²","trace-of-square":Yt+" + (λ/8) tr([log(FᵀF)]²)","squared-strain-log":"W(F) = ‖FᵀF − I‖<sub>F</sub>² + μ log(det F)"},Kt={rest:"Drag a vertex to edit the rest mesh.",initial:"Drag vertices to set their starting positions.",velocity:"Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show the velocity at 1×.",force:"Drag a vertex or arrow tip to set its constant force. You can also enter the force components below.",settings:"Drag the canvas to pan.",replay:"Drag the canvas to pan. Use Highlighted Newton step to move the mesh along its vertex paths.",add:"Click empty space to add a vertex.",face:"Click three corners. Nearby vertices snap into place.","remove-face":"Click inside a triangle to remove it."},ke=e=>Number.isFinite(e)?Number(e.toPrecision(5)).toString():"—",ue=(e,t,n)=>Math.max(t,Math.min(n,Number.isInteger(e)?e:t)),rt=(e,t)=>new Option(e,String(t));let v,x="rest",de="move",Ce=!1,B=-1,ae=[],j=null,Me=!1,Zt=!1,re=null,Q=0,q=0,G=0,ee=!1,X=null,fe=!1,we=null,pe=null,Be=null,Ne="";const _e=e=>{l("status").textContent=e},z=()=>fi(v,{mode:x,step:Q,iteration:q,trial:G,detail:ee,range:X,lineSteps:fe,newtonRange:we,highlight:pe,savedReplay:!!j||Me,selected:B,tool:de,initialPin:Ce,picks:[...ae],camera:he.getCamera()});function Tn(){return x==="force"?v.forces??v.rest.map(()=>[0,0]):x==="velocity"?v.velocities:x==="rest"?v.rest:v.initial}const ut=()=>Q>0?j?.steps[Q-1]??j?.failure:null,ve=()=>ut()?.iterations??[],Yi=()=>fe&&ee?ve()[q]:null,Xe=()=>we??[0,ve().length-1];function Le(){const[e,t]=Xe();return t<e?[0,0]:Dn(ut(),e,t)}function Je(){const[e,t]=Le();return ue(pe??t,e,t)}function Dt(){const[e,t]=Xe();return ve().slice(e,t+1).flatMap((n,r)=>n.trials.map((a,i)=>[e+r,i]))}function st(e,t){if(!Array.isArray(e)||e.length!==2||!e.every(Number.isSafeInteger)||!t)return null;const n=ue(e[0],0,t-1),r=ue(e[1],n,t-1);return n===0&&r===t-1?null:[n,r]}function Ye(){const e=Dt();return X?e.slice(X[0],X[1]+1):e}function Ki(e,t){te();const n=Dt();if(X=st([e,t],n.length),X&&ee){const r=n.findIndex(([a,i])=>a===q&&i===G);[q,G]=n[ue(r,...X)]}Ke(),he.draw(),z()}function Zi(e,t){te();const n=Je();we=st([e,t],ve().length),pe=ue(n,...Le()),X=null,(q<e||q>t)&&(q=ue(q,e,t),G=0),Pe()}function Pe(){Ke(),he.draw(),z()}function Qi(){let e=x==="rest"?v.rest:v.initial,t=[];if(x==="replay"){const n=ut();e=n?.positions??v.initial,n?.iterations.length&&(e=rn(n,Je()),t=jn(n,...Xe(),fe,X,ee?[q,G]:null))}return{scene:v,mode:x,tool:de,initialPin:Ce,picks:ae,selected:B,points:e,paths:t,result:j}}function te(){clearInterval(Be),Be=null,Ne="",l("play").textContent="Play steps",l("trace-play").textContent=fe?"Play search":"Play Newton steps"}function ge(){te(),l("share-status").textContent="",re&&(re.cancel(),re=null),j=null,X=we=pe=null,Me=!1,Q=q=G=0,ee=!1,x==="replay"&&(x="initial"),_e("")}function An(){const e=Tn()[B],t=x==="velocity"?We:1e5;for(const c of["x","y"])l(c).min=-t,l(c).max=t;const n=x==="velocity",r=x==="force";l("vertex-speed-row").hidden=!n&&!r,l("vector-label").textContent=r?"Force magnitude":"Speed";const a=e?n&&v.pinned.includes(B)?0:Math.hypot(...e):null;l("vertex-speed").value=a===null?"—":ke(a)+(n?" units/s":""),l("x").value=e?.[0]??"",l("y").value=e?.[1]??"";const i=x==="replay"||!e||x==="velocity"&&v.pinned.includes(B);l("x").disabled=l("y").disabled=i;const s=r?"force":n?"velocity (scaled)":"position";l("x-label").textContent="X "+s,l("y-label").textContent="Y "+s}function Y(){const e=!!v.params.statics;e&&x==="velocity"&&(x="force");const t=x==="source",n=x==="settings";l("canvas").classList.toggle("pannable",x==="replay"||n),l("source-panel").hidden=!t,l("settings-panel").hidden=!n,l("canvas-panel").hidden=t,t&&!Zt&&(ji(l("source-panel")),Zt=!0),document.querySelectorAll("[data-mode]").forEach(m=>{m.setAttribute("aria-pressed",String(m.dataset.mode===x)),m.disabled=m.dataset.mode==="velocity"&&e||m.dataset.mode==="replay"&&!j&&!Me}),document.querySelectorAll("[data-tool]").forEach(m=>m.setAttribute("aria-pressed",String(m.dataset.tool===de))),l("tools").hidden=x!=="rest",l("mesh-toolbar").hidden=!["rest","initial"].includes(x),l("initial-tools").hidden=x!=="initial",document.querySelectorAll("[data-initial-tool]").forEach(m=>m.setAttribute("aria-pressed",String(m.dataset.initialTool==="pin"===Ce))),l("cancel-face").hidden=!ae.length,l("mesh-panel").hidden=x==="replay"||n,l("remove").hidden=l("clear").hidden=x!=="rest",l("remove").disabled=B<0,l("pin-label").hidden=x==="replay",l("drag-scale-label").hidden=x!=="initial",l("velocity-multiplier-label").hidden=x!=="velocity";for(const[m,y]of[["drag-scale",v.dragScale??1],["velocity-multiplier",v.velocityMultiplier??1]])l(m).value=Math.log2(y),l(m+"-value").textContent=y+"×",l(m).setAttribute("aria-valuetext",y+"×");const r=Re*(v.velocityMultiplier??1);l("velocity-multiplier-note").textContent="A vector of length 1 (vertex to canvas edge) corresponds to "+r+" units/s. Shorter arrows use a logarithmic scale.",l("pin").disabled=B<0,l("pin").checked=v.pinned.includes(B),l("vertex").replaceChildren(...v.rest.map((m,y)=>rt("Vertex "+(y+1)+(v.pinned.includes(y)?" · Pinned":""),y))),l("vertex").value=B,l("vertex").disabled=x==="replay"||!v.rest.length,An(),l("pin-key").hidden=!v.pinned.length,l("pin-count").textContent=v.pinned.length+" pinned",l("size").textContent=v.rest.length+" vertices · "+v.triangles.length+" triangles";let a=Kt[x]??"";x==="rest"&&de!=="move"&&(a=Kt[de]),x==="rest"&&de==="face"&&ae.length&&(a="Choose corner "+(ae.length+1)+" of 3. Press Escape to cancel."),x==="initial"&&Ce&&(a="Click a vertex to pin or unpin it at its initial position."),x==="force"&&v.pinned.includes(B)&&(a="This vertex is pinned. Its force is stored and takes effect on motion when the pin is released."),l("hint").textContent=a,l("statics").checked=e,l("dynamics").checked=!e,l("static-note").hidden=!e;for(const m of["param-dt","param-steps"])l(m).parentElement.hidden=e;for(const m of["run","run-header"])l(m).textContent=e?"Solve equilibrium":"Run simulation";l("replay-heading").textContent=e?"Static equilibrium":"Simulation replay",l("step-label").textContent=e?"Configuration":"Time step",l("play").hidden=e;for(const m of Object.keys(Sn))l("param-"+m).value=v.params[m];l("density-value").value=String(v.params.density),l("param-collision").checked=v.params.collision;const i=v.params.selfCollision??v.params.collision;l("param-selfCollision").checked=i,l("collision-parameters").hidden=!v.params.collision&&!i,l("param-groundY").parentElement.hidden=!v.params.collision;const{young:s,poisson:c,logPenalty:o="square-of-trace"}=v.params,p=s/(2*(1+c));l("log-penalty").value=o,l("log-formula").innerHTML=Xi[o],l("mu-value").value=ke(p),l("lambda-row").hidden=o==="squared-strain-log",l("lambda-value").value=ke(2*p*c/(1-2*c)),l("backend").value=v.backend;const d=j?.parity;l("parity-status").hidden=!d,d&&(l("parity-status").textContent=d.message||(d.equal?"Both solver traces match.":"The solver traces differ."),l("parity-status").classList.toggle("mismatch",!d.equal)),l("run-header").disabled=l("run").disabled=!!re,l("cancel").hidden=!re,l("replay-panel").hidden=x!=="replay"||!j,x==="replay"&&j&&Ke(),he.draw()}function Ke(){const e=ut(),t=ve(),n=Yi(),r=e&&e===j.failure,[a,i]=Xe(),[s,c]=Le(),o=Je();if(l("newton-controls").hidden=l("trace-controls").hidden=!t.length,l("newton-only").setAttribute("aria-pressed",String(!fe)),l("newton-lines").setAttribute("aria-pressed",String(fe)),l("trial-key").hidden=l("iteration-label").hidden=l("trial-label").hidden=!fe,t.length){on(l("newton-window"),a,i,t.length-1,Zi,"Newton update");const b=l("highlight");b.min=s,b.max=c,b.value=o,b.disabled=s===c;const E=o?"After update "+o:"0 · Starting mesh";l("highlight-value").textContent=E,b.setAttribute("aria-valuetext",E)}const p=Ye(),d=new Set(p.map(([b])=>b)),m=p.filter(([b])=>b===q).map(([,b])=>b);l("step").max=j.steps.length+(j.failure?1:0),l("step").value=Q,v.params.statics?(l("step-value").textContent=Q?r?"Last iterate":"Equilibrium":"Initial",l("time").textContent=""):(l("step-value").textContent=r?"Failed step "+Q:Q+" / "+j.steps.length,l("time").textContent=(r?"Attempt at ":"t = ")+ke(Q*v.params.dt)+" s"),l("iteration").replaceChildren(rt("No trial selected",-1),...t.flatMap((b,E)=>E>=a&&E<=i&&(!X||d.has(E))?[rt("Iteration "+(E+1),E)]:[])),l("iteration").disabled=!t.length,l("iteration").value=n?q:-1,l("trial").replaceChildren(...(n?m:[]).map(b=>rt(b+1+" · α "+ke(n.trials[b].alpha),b))),l("trial").value=G,l("trial").disabled=!n?.trials.length,l("trace-play").disabled=fe?!p.length:c===s,Ne!=="trace"&&(l("trace-play").textContent=fe?"Play search":"Play Newton steps"),l("play").disabled=!j.steps.length,Ln(l("search-line"),n,G,b=>{te(),Oe(q,b)},v.params.armijo,b=>!X||m.includes(b)),Hn(l("convergence"),e,{range:X,iteration:q,trial:G,detail:ee,newtonRange:[a,i],lineSteps:fe,highlight:o,highlightMax:c},Ki,(b,E)=>{te(),Oe(b,E)}),l("trace-hint").textContent=r?e.reason:e?t.length+(t.length===1?" Newton iteration":" Newton iterations"):v.params.statics?"Initial positions":"Initial positions and velocities";const y=n?.trials[G];l("trace-summary").textContent=y?[y.accepted?"Accepted":"Rejected",y.reason,"α = "+ke(y.alpha),...Number.isFinite(y.energy)?["Energy "+ke(y.energy)]:[]].filter(Boolean).join(" · "):n?"Direction computed at the Newton iterate.":""}function kn(e,t,n=!1){const r=x==="velocity"?We:1e5;if(e<0||!t.every(a=>Number.isFinite(a)&&Math.abs(a)<=r)){_e("Enter values between −"+r+" and "+r+".");return}if(x==="rest"&&(v.rest[e].every((i,s)=>i===v.initial[e][s])&&(v.initial[e]=[...t]),Mt(v,"initial",e)),!(x==="velocity"&&v.pinned.includes(e))){if(n&&["initial","velocity","force"].includes(x))try{ii(v,x,e,t)}catch(a){_e(a.message);return}else x!=="rest"&&Mt(v,x,e),x==="force"&&(v.forces??=v.rest.map(()=>[0,0])),Tn()[e]=t;ge(),An(),l("replay-panel").hidden=!0,he.draw()}}function Nn(e){ge(),v.pinned.includes(e)?v.pinned=v.pinned.filter(t=>t!==e):(v.pinned.push(e),v.velocities[e]=[0,0],Mt(v,"velocity",e))}function Mn(e){B=e.get(B)??Math.min(B,v.rest.length-1),ae=[]}function er(e,t,n="pick"){if(e>=0&&(B=e),n==="pin")Nn(e);else if(n==="pick"&&x==="rest")try{if((de==="add"||de==="face")&&e<0&&t.some(r=>Math.abs(r)>1e5))throw Error("Vertices must lie within ±100000 on both axes.");if(de==="add"&&e<0){if(v.rest.length>=24)throw Error("A scene supports up to 24 vertices.");ge(),B=En(v,t.map(r=>+r.toFixed(5)))}else if(de==="face"){const r=e>=0?e:t.map(i=>+i.toFixed(5));if(ae.some(i=>Array.isArray(r)?Array.isArray(i)&&i.every((s,c)=>s===r[c]):i===r))throw Error("Choose a different corner.");if(ae.length===2){const i=Vi(v,[...ae,r]);ge(),B=i.at(-1),ae=[]}else ae.push(r)}else if(de==="remove-face"){const r=Ui(v,t);if(r<0)throw Error("Click inside a triangle.");ge(),Mn(Bi(v,r))}}catch(r){_e(r.message)}Y(),z()}const he=$i(l("canvas"),Qi,er,(e,t)=>kn(e,t,!0),()=>{Y(),z()});function Ft(e){Q!==e&&(X=we=pe=null),Q=e,q=G=0,ee=!1,Ke(),he.draw(),z()}function Oe(e,t){X&&!Ye().some(([n,r])=>n===e&&r===t)||(q=e,G=t,ee=!0,Ke(),he.draw(),z())}function tr(e){if(te(),e==="replay"&&!j&&Me){jt({step:Q,iteration:q,trial:G,detail:ee,range:X,lineSteps:fe,newtonRange:we,highlight:pe,camera:he.getCamera()});return}const t=!["source","settings"].includes(x)&&!["source","settings"].includes(e);x=e,t&&(ae=[]),Y(),z()}for(const e of document.querySelectorAll("[data-mode]"))e.onclick=()=>tr(e.dataset.mode);for(const e of document.querySelectorAll("[data-initial-tool]"))e.onclick=()=>{Ce=e.dataset.initialTool==="pin",Y(),z()};function In(){ae=[],Y(),z()}l("cancel-face").onclick=In;window.addEventListener("keydown",e=>{e.key==="Escape"&&ae.length&&In()});for(const e of document.querySelectorAll("[data-tool]"))e.onclick=()=>{de=e.dataset.tool,ae=[],Y(),z()};l("vertex").onchange=()=>{B=Number(l("vertex").value),Y(),z()};for(const e of["x","y"])l(e).onchange=()=>{const t=[l("x").valueAsNumber,l("y").valueAsNumber];kn(B,t),Y(),z()};l("pin").onchange=()=>{B<0||(Nn(B),Y(),z())};l("remove").onclick=()=>{B<0||(ge(),Mn(wn(v,[B])),Y(),z())};l("clear").onclick=()=>{if(!(v.rest.length&&!window.confirm("Clear every vertex and triangle in this scene?"))){ge();for(const e of["rest","initial","velocities","triangles","pinned"])v[e]=[];delete v.forces,delete v.dragData,B=-1,ae=[],de="face",Y(),z()}};for(const[e,t]of Object.entries(Sn)){const n=document.createElement("label"),r=document.createElement("input");r.id="param-"+e,r.type="number",r.step=["steps","maxNewton","maxTrials"].includes(e)?"1":"any";const a=vn[e];a&&(r.min=a[0],r.max=a[1]),n.append(t,r);let i="parameters";["young","poisson"].includes(e)&&(i="material-parameters"),e==="gravity"&&(i="physics-parameters"),["groundY","dHat","kappa"].includes(e)&&(i="collision-parameters"),l(i).append(n),r.onchange=()=>{if(!r.checkValidity()||!Number.isFinite(r.valueAsNumber)){r.reportValidity(),r.value=v.params[e];return}ge(),v.params[e]=r.valueAsNumber,Y(),z()}}for(const e of["statics","dynamics"])l(e).onchange=()=>{ge(),l("statics").checked?v.params.statics=!0:delete v.params.statics,Y(),z()};l("log-penalty").onchange=()=>{ge();const e=l("log-penalty").value;e==="square-of-trace"?delete v.params.logPenalty:v.params.logPenalty=e,Y(),z()};l("backend").onchange=()=>{ge(),v.backend=l("backend").value,Y(),z()};for(const[e,t]of[["drag-scale",ri],["velocity-multiplier",ai]])l(e).oninput=()=>{try{t(v,2**l(e).valueAsNumber),ge()}catch(n){_e(n.message)}Y(),z()};for(const e of["collision","selfCollision"])l("param-"+e).onchange=()=>{ge(),v.params.collision=l("param-collision").checked,v.params.selfCollision=l("param-selfCollision").checked,Y(),z()};l("fit").onclick=()=>{he.fit(),z()};l("zoom-in").onclick=()=>{he.zoom(.5),z()};l("zoom-out").onclick=()=>{he.zoom(2),z()};l("step").oninput=()=>{te(),Ft(Number(l("step").value))};for(const[e,t]of[["newton-only",!1],["newton-lines",!0]])l(e).onclick=()=>{if(te(),fe=t,t&&!ee){const n=Ye()[0];n&&([q,G]=n),ee=!!n}Pe()};l("highlight").oninput=()=>{te(),pe=ue(l("highlight").valueAsNumber,...Le()),Pe()};l("iteration").onchange=()=>{te();const e=Number(l("iteration").value);e<0?(ee=!1,Pe()):Oe(e,Ye().find(([t])=>t===e)?.[1]??0)};l("trial").onchange=()=>{te(),Oe(q,Number(l("trial").value))};l("play").onclick=()=>{const e=Ne==="steps";te(),!e&&(Q>=j.steps.length&&Ft(0),Ne="steps",l("play").textContent="Pause steps",Be=setInterval(()=>{if(Q>=j.steps.length){te();return}Ft(Q+1)},120))};l("trace-play").onclick=()=>{const e=Ne==="trace";if(te(),e)return;if(!fe){const[r,a]=Le();pe=Je()>=a?r:Je(),Ne="trace",l("trace-play").textContent="Pause Newton steps",Pe(),Be=setInterval(()=>{if(pe>=a)return te();pe++,Pe()},480);return}const t=Ye();if(!t.length)return;let n=ee?t.findIndex(([r,a])=>r===q&&a===G):-1;(n<0||n===t.length-1)&&(n=0,pe=t[n][0],Oe(...t[n])),Ne="trace",l("trace-play").textContent="Pause search",Be=setInterval(()=>{if(++n>=t.length)return te();pe=t[n][0],Oe(...t[n])},480)};async function jt(e=null){te(),l("share-status").textContent="",re?.cancel(),j=null,X=we=pe=null,Me=!1,Q=q=G=0,ee=!1,(x==="replay"||x==="source")&&(x="initial");let t;try{t=Ji(v,a=>{re===t&&_e(v.params.statics?"Solving equilibrium…":"Solving step "+a+" / "+v.params.steps+"…")}),re=t,_e(v.params.statics?"Solving equilibrium…":"Running simulation…"),Y();const n=await t.promise;if(re!==t)return;if(j=n,x!=="source"&&(x="replay"),Q=ue(e?.step??(j.failure?j.steps.length+1:Math.min(1,j.steps.length)),0,j.steps.length+(j.failure?1:0)),q=ue(e?.iteration??0,0,Math.max(0,ve().length-1)),G=ue(e?.trial??0,0,Math.max(0,(ve()[q]?.trials.length??0)-1)),ee=!!(e?.detail&&ve().length),we=st(e?.newtonRange,ve().length),ve().length){const a=ue(q,...Xe());a!==q&&(G=0),q=a;const i=ee&&e?.lineSteps===void 0?q+ +!!ve()[q].trials[G]?.accepted:null,s=Number.isSafeInteger(e?.highlight)?e.highlight:i;pe=s===null?null:ue(s,...Le())}const r=Dt();if(X=st(e?.range,r.length),ee&&X){const a=r.findIndex(([i,s])=>i===q&&s===G);[q,G]=r[ue(a,...X)]}_e(v.params.statics?j.failure?"Static solve stopped · "+j.failure.reason:"Static equilibrium solved.":j.failure?"Stopped at step "+j.failure.step+" · "+j.failure.reason:j.steps.length+(j.steps.length===1?" step completed.":" steps completed.")),e?.camera&&he.restoreCamera(e.camera),z()}catch(n){if(t&&re!==t)return;_e(n.message||String(n))}finally{(!t||re===t)&&(re=null,Y())}}l("run-header").onclick=l("run").onclick=()=>jt();l("cancel").onclick=()=>{re?.cancel(),re=null,_e("Run cancelled."),Y(),z()};async function Qt(e,t){try{await navigator.clipboard.writeText(e),l("share-status").textContent=t}catch{window.prompt("Copy this scene link",e)}}l("share").onclick=()=>{l("share-status").textContent="";const e=z();if(j||Me)return Qt(e,"Scene link copied.");l("share-reason").textContent=re?"The simulation is still running. You can wait for the results or copy a link to the current inputs.":"These inputs have no matching simulation results. Run the simulation first, or copy a draft link.",l("copy-draft").onclick=()=>{l("share-warning").close(),Qt(e,"Draft link copied.")},l("share-warning").showModal()};function Fn(){te(),l("share-warning").close(),re?.cancel(),re=null,j=null;const e=ui();v=e.scene;const t=e.view??{};l("share-status").textContent=t.savedReplay===!1&&t.mode!=="replay"?"This scene has no saved run. Select Run simulation to see its results.":"",Me=t.savedReplay===!0,x=Wi.includes(t.mode)&&t.mode!=="replay"?t.mode:"rest",B=v.rest.length?ue(t.selected??0,0,v.rest.length-1):-1,de=Gi.includes(t.tool)?t.tool:"move",Ce=t.initialPin===!0,Q=t.step,q=t.iteration,G=t.trial,ee=!!t.detail,fe=t.lineSteps===!0||t.lineSteps===void 0&&!!(t.detail||t.range),we=Array.isArray(t.newtonRange)?t.newtonRange:null,pe=Number.isSafeInteger(t.highlight)?t.highlight:null,X=Array.isArray(t.range)?t.range:null,ae=Array.isArray(t.picks)&&["rest","source","settings"].includes(x)&&de==="face"?t.picks.filter(n=>Array.isArray(n)?n.length===2&&n.every(r=>Number.isFinite(r)&&Math.abs(r)<=1e5):Number.isInteger(n)&&n>=0&&n<v.rest.length).slice(0,2):[],Y(),he.restoreCamera(t.camera)||he.fit(),_e(e.warning??""),location.hash||z(),t.mode==="replay"&&jt(t)}let en;function Cn(){clearTimeout(en),en=setTimeout(Fn,0)}window.addEventListener("popstate",Cn);window.addEventListener("hashchange",Cn);Fn();
