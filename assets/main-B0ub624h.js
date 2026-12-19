(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))r(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const o of i.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&r(o)}).observe(document,{childList:!0,subtree:!0});function n(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function r(a){if(a.ep)return;a.ep=!0;const i=n(a);fetch(a.href,i)}})();const Oe=448,Ve=Oe*4096,Rt=6,Zt=Math.log1p(Oe);function Qt([e,t],n,r,a,i){function o(c,s,p){return s===0?1/0:((s>0?p-Rt:Rt)-c)/s}return Math.max(0,Math.min(o(e,n,a),o(t,r,i)))}function In(e,t,n,r,a){const i=Math.hypot(...t);if(!i)return e;const o=t[0]/i,c=-t[1]/i,p=Math.log1p(Math.min(Oe,i/n))/Zt*Qt(e,o,c,r,a);return[e[0]+o*p,e[1]+c*p]}function Fn(e,t,n,r,a){const i=t[0]-e[0],o=t[1]-e[1],c=Math.hypot(i,o);if(!c)return[0,0];const s=i/c,p=o/c,d=Qt(e,s,p,r,a);if(!d)return[0,0];const b=Math.min(1,c/d),y=(b===1?Oe:Math.expm1(b*Zt))*n;return[s*y,-p*y]}const Pn="http://www.w3.org/2000/svg";function Q(e,t,n,r){const a=document.createElementNS(Pn,t);for(const[i,o]of Object.entries(n))a.setAttribute(i,o);return r!==void 0&&(a.textContent=r),e.append(a),a}function ut(e){return Number(e.toPrecision(3)).toString()}function Cn(e,t,n,r,a,i=()=>!0){if(e.replaceChildren(),e.hidden=!t?.trials.length,e.hidden)return;const o=document.createElement("figure"),c=document.createElement("figcaption");c.textContent="Incremental potential along the Newton direction",o.append(c),e.append(o);const s=Math.min(640,Math.max(300,o.clientWidth||640)),p=Q(o,"svg",{viewBox:`0 0 ${s} 148`,role:"group","aria-label":"Change in energy at each tested step length. Select a point to inspect the trial."}),d=t.trials,b=d.map(S=>Number.isFinite(S.energy)?S.energy-t.energy:null),y=b.filter(S=>S!==null),g=t.slope*a,w=Math.min(0,g,...y),N=Math.max(0,...y),x=S=>84+(s-110)*S,H=S=>N===w?80:108-55*(S-w)/(N-w);Q(p,"text",{x:4,y:40},"Δ energy"),Q(p,"line",{x1:x(0),y1:H(0),x2:x(1),y2:H(0),class:"axis"}),Q(p,"line",{x1:x(0),y1:H(0),x2:x(1),y2:H(g),class:"armijo-line"}),Q(p,"text",{x:x(1),y:40,"text-anchor":"end"},"Dashed line · Armijo threshold");for(const S of new Set([w,N]))Q(p,"text",{x:76,y:H(S)+3,"text-anchor":"end"},ut(S));b.includes(null)&&(Q(p,"text",{x:76,y:20,"text-anchor":"end"},"No energy"),Q(p,"line",{x1:x(0),y1:16,x2:x(1),y2:16,class:"blocked-line"})),Q(p,"line",{x1:x(0),y1:119,x2:x(1),y2:119,class:"axis"});for(const S of[0,.25,.5,.75,1])Q(p,"text",{x:x(S),y:133,"text-anchor":"middle"},String(S));Q(p,"text",{x:x(.5),y:146,"text-anchor":"middle"},"Step length α"),Q(p,"circle",{cx:x(0),cy:H(0),r:3,class:"start"}),d.forEach((S,F)=>{const C=b[F],L=S.accepted?"Accepted":"Rejected",u=`Trial ${F+1} · α ${ut(S.alpha)} · ${L} · ${S.reason}`+(C===null?"":` · Δ energy ${ut(C)}`),m=Q(p,"g",{transform:`translate(${x(S.alpha)}, ${C===null?16:H(C)})`,class:"trial-point",role:"button",tabindex:i(F)?0:-1,"aria-label":u,"aria-disabled":!i(F),"aria-pressed":F===n});Q(m,"title",{},u),Q(m,"circle",{r:10,fill:"transparent"}),F===n&&Q(m,"circle",{r:8,class:"selected-ring"}),S.accepted?Q(m,"circle",{r:4,class:"accepted-point"}):Q(m,"path",{d:"M -4 -4 L 4 4 M -4 4 L 4 -4",class:"rejected-point"}),i(F)&&(m.addEventListener("click",()=>r(F)),m.addEventListener("keydown",h=>{(h.key==="Enter"||h.key===" ")&&(h.preventDefault(),r(F),e.querySelectorAll(".trial-point")[F]?.focus())}))})}function vt(e,t){return e.start.map((n,r)=>n.map((a,i)=>a+t*e.direction[r][i]))}function en(e,t){const n=e.iterations[t];if(n)return n.start;const r=e.iterations.at(-1);if(!r||e.converged)return e.positions;const a=r.trials.find(i=>i.accepted);return a?vt(r,a.alpha):r.start}function On(e,t,n){return[t,n+Number(e.iterations[n].trials.some(r=>r.accepted))]}function Rn(e,t,n,r,a,i){const o=[];let c=0;for(let s=t;s<=n;s++){const p=e.iterations[s],d=p.trials.find(N=>N.accepted),b=d?en(e,s+1):p.start,y=[];let g=d?.alpha??0;for(const[N,x]of p.trials.entries())r&&(!a||c>=a[0]&&c<=a[1])&&(y.push({points:vt(p,x.alpha),accepted:x.accepted,selected:i?.[0]===s&&i[1]===N}),g=Math.max(g,x.alpha)),c++;const w=g>(d?.alpha??0)?vt(p,g):null;o.push({start:p.start,end:b,extension:w,marks:y})}return o}const tn=e=>Number(e.toPrecision(3)).toString(),nt=(e,t,n)=>Math.min(n,Math.max(t,e));function re(e,t,n={},r){const a=document.createElementNS("http://www.w3.org/2000/svg",t);for(const[i,o]of Object.entries(n))a.setAttribute(i,o);return r!==void 0&&(a.textContent=r),e.append(a),a}function Ln(e){e.classList.add("convergence"),e.innerHTML=`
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
    <p class="cv-note"></p>`}function nn(e,t,n,r,a,i="Trial"){const[o,c]=e.querySelectorAll('input[type="range"]'),s=e.querySelector(".cv-slider");for(const[b,y]of[[o,t],[c,n]])b.max=r,b.value=y,b.disabled=r===0,b.setAttribute("aria-valuetext",`${i} ${y+1} of ${r+1}`);e.querySelector(".cv-values").textContent=`${t+1} – ${n+1} of ${r+1}`;const p=e.querySelector(".cv-track div");p.style.left=`${r?100*t/r:0}%`,p.style.right=`${r?100*(r-n)/r:0}%`;function d(b,y){o.value=b,c.value=y,(b!==t||y!==n)&&a(b,y)}o.oninput=()=>d(Math.min(Number(o.value),n),n),c.oninput=()=>d(t,Math.max(Number(c.value),t)),s.onpointerdown=b=>{if(b.target===o||b.target===c||!r)return;const y=e.querySelector(".cv-track").getBoundingClientRect(),g=nt(Math.round(r*(b.clientX-y.x)/y.width),0,r);Math.abs(g-t)<Math.abs(g-n)||g<t?(o.focus(),d(g,n)):(c.focus(),d(t,g))}}function Xe(e,t,n,{lo:r,hi:a,selected:i,onSelect:o,gradient:c,lastIndex:s,labelOffset:p=1}){const d=document.createElement("figure");e.append(d);const b=document.createElement("figcaption");d.append(b);const y=n.filter(f=>Number.isFinite(f.value)),g=c&&y.length>1&&y.every(f=>f.value>0);b.textContent=t+(g?" · log scale":"");const w=Math.max(270,Math.min(780,e.clientWidth||460)),N=64,x=w-18,H=14,S=86,F=re(d,"svg",{viewBox:`0 0 ${w} 126`,role:"group","aria-label":t}),C=s>a?x-28:x,L=f=>f>a?x:a===r?(N+C)/2:N+(C-N)*(f-r)/(a-r),u=y.map(f=>g?Math.log10(f.value):f.value),m=Math.min(...u),h=Math.max(...u),T=f=>m===h?(H+S)/2:S-(S-H)*((g?Math.log10(f):f)-m)/(h-m);for(const f of new Set(y.length?[Math.min(...y.map(_=>_.value)),Math.max(...y.map(_=>_.value))]:[])){const _=T(f);re(F,"line",{x1:N,y1:_,x2:x,y2:_,class:"cv-grid"}),re(F,"text",{x:N-6,y:_+3,"text-anchor":"end"},tn(f))}for(const f of new Set([r,Math.round((r+a)/2),a]))re(F,"text",{x:L(f),y:120,"text-anchor":"middle"},String(f+p));s>a&&re(F,"text",{x:L(s),y:120,"text-anchor":"end"},"End"),i>=r&&i<=a&&re(F,"line",{x1:L(i),y1:5,x2:L(i),y2:108,class:"cv-current"});const A=y.filter(f=>f.type!=="rejected");A.length>1&&re(F,"polyline",{points:A.map(f=>`${L(f.index)},${T(f.value)}`).join(" "),class:"cv-path"}),n.some(f=>f.value===null)&&(re(F,"line",{x1:N,x2:x,y1:102,y2:102,class:"cv-grid"}),re(F,"text",{x:N-6,y:105,"text-anchor":"end"},"Unevaluated")),n.length||re(F,"text",{x:N,y:52},"No gradient was evaluated in this range.");for(const f of n){const _=f.label+(f.value===null?" · not evaluated":` · ${f.value}`),R={transform:`translate(${L(f.index)},${f.value===null?102:T(f.value)})`,class:`cv-point cv-${f.type}`};f.row&&Object.assign(R,{role:"button",tabindex:"-1","aria-label":_,"data-ordinal":f.row.ordinal});const P=re(F,"g",R);re(P,"title",{},_),re(P,"circle",{r:7,fill:"transparent"}),f.row?.ordinal===i&&re(P,"circle",{r:6.5,class:"cv-ring"}),f.type==="rejected"?re(P,"path",{d:"M -3 -3 L 3 3 M -3 3 L 3 -3",class:"cv-cross"}):f.type==="final"?re(P,"path",{d:"M 0 -4 L 4 0 L 0 4 L -4 0 Z",class:"cv-diamond"}):re(P,"circle",{r:3.3,class:"cv-dot"}),f.row&&(P.onclick=()=>o(f.row.iteration,f.row.trial),P.onkeydown=D=>{if(D.key!=="Enter"&&D.key!==" ")return;D.preventDefault(),P.onclick(),e.querySelectorAll("figure")[c?1:0]?.querySelector(`[data-ordinal="${f.row.ordinal}"]`)?.focus()})}const O=Array.from(F.querySelectorAll('[role="button"]'));(O.find(f=>Number(f.dataset.ordinal)===i)??O[0])?.setAttribute("tabindex","0"),F.onkeydown=f=>{if(f.key!=="ArrowLeft"&&f.key!=="ArrowRight")return;const _=O.indexOf(f.target);_<0||(f.preventDefault(),O[nt(_+(f.key==="ArrowLeft"?-1:1),0,O.length-1)].focus())}}function Dn(e,t,n,r,a){if(e.querySelector(".cv-controls")||Ln(e),e.hidden=!t,!t)return;const i=e.querySelector(".cv-controls"),o=e.querySelector(".cv-charts"),c=e.querySelector(".cv-key"),s=e.querySelector(".cv-note");o.replaceChildren();const[p,d]=n.newtonRange;if(!n.lineSteps&&t.iterations.length){i.hidden=c.hidden=!0;const C=[],L=[];for(let m=p;m<=n.highlightMax;m++){const h=t.iterations[m],T=h?.energy??t.iterations[m-1]?.trials.find(k=>k.accepted)?.energy,A=h?.residual??t.residual,O=m===0?"Starting pose":"After Newton update "+m;Number.isFinite(T)&&C.push({index:m,value:T,type:"iterate",label:O}),Number.isFinite(A)&&L.push({index:m,value:A,type:"iterate",label:O})}const u={lo:p,hi:n.highlightMax,lastIndex:n.highlightMax,selected:n.highlight,labelOffset:0};Xe(o,"Incremental potential",C,u),Xe(o,"Free gradient ∞-norm",L,{...u,gradient:!0}),s.textContent="The horizontal axis counts accepted Newton updates. Step 0 is the starting mesh.";return}const b=[];for(const[C,L]of t.iterations.entries())if(!(C<p||C>d))for(const[u,m]of L.trials.entries())b.push({iteration:C,trial:u,attempt:m,it:L,ordinal:b.length});const y=b.length-1;if(i.hidden=c.hidden=!b.length,!b.length){s.textContent="No line-search trials."+(Number.isFinite(t.residual)?` Final gradient ∞-norm ${tn(t.residual)}.`:"");return}const g=nt(n.range?.[0]??0,0,y),w=nt(n.range?.[1]??y,g,y);nn(i,g,w,y,r);const N=n.detail?b.findIndex(C=>C.iteration===n.iteration&&C.trial===n.trial):-1,x=[],H=[];for(const C of b.slice(g,w+1)){const{ordinal:L,iteration:u,trial:m,it:h,attempt:T}=C,A=`Newton ${u+1} · trial ${m+1}`;m===0&&(x.push({index:L,row:C,type:"iterate",value:h.energy,label:`Newton ${u+1} · starting potential`}),H.push({index:L,row:C,type:"iterate",value:h.residual,label:`Newton ${u+1} · gradient ∞-norm`})),x.push({index:L,row:C,type:T.accepted?"accepted":"rejected",value:T.energy,label:`${A} · ${T.reason}`})}const S=w===y&&d===t.iterations.length-1&&Number.isFinite(t.residual);S&&H.push({index:w+1,type:"final",value:t.residual,label:"Step result · gradient ∞-norm"});const F={lo:g,hi:w,selected:N,onSelect:a,lastIndex:S?w+1:w};Xe(o,"Incremental potential",x,F),Xe(o,"Free gradient ∞-norm",H,{...F,gradient:!0}),s.textContent="Both charts number trials from the first visible Newton update. Gradients are sampled at Newton iterates and the step result."}var ce=Uint8Array,he=Uint16Array,at=Uint32Array,ot=new ce([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),st=new ce([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),_t=new ce([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),rn=function(e,t){for(var n=new he(31),r=0;r<31;++r)n[r]=t+=1<<e[r-1];for(var a=new at(n[30]),r=1;r<30;++r)for(var i=n[r];i<n[r+1];++i)a[i]=i-n[r]<<5|r;return[n,a]},an=rn(ot,2),on=an[0],xt=an[1];on[28]=258,xt[258]=28;var sn=rn(st,0),jn=sn[0],Lt=sn[1],wt=new he(32768);for(var B=0;B<32768;++B){var Ee=(B&43690)>>>1|(B&21845)<<1;Ee=(Ee&52428)>>>2|(Ee&13107)<<2,Ee=(Ee&61680)>>>4|(Ee&3855)<<4,wt[B]=((Ee&65280)>>>8|(Ee&255)<<8)>>>1}var _e=(function(e,t,n){for(var r=e.length,a=0,i=new he(t);a<r;++a)e[a]&&++i[e[a]-1];var o=new he(t);for(a=0;a<t;++a)o[a]=o[a-1]+i[a-1]<<1;var c;if(n){c=new he(1<<t);var s=15-t;for(a=0;a<r;++a)if(e[a])for(var p=a<<4|e[a],d=t-e[a],b=o[e[a]-1]++<<d,y=b|(1<<d)-1;b<=y;++b)c[wt[b]>>>s]=p}else for(c=new he(r),a=0;a<r;++a)e[a]&&(c[a]=wt[o[e[a]-1]++]>>>15-e[a]);return c}),Ae=new ce(288);for(var B=0;B<144;++B)Ae[B]=8;for(var B=144;B<256;++B)Ae[B]=9;for(var B=256;B<280;++B)Ae[B]=7;for(var B=280;B<288;++B)Ae[B]=8;var ze=new ce(32);for(var B=0;B<32;++B)ze[B]=5;var qn=_e(Ae,9,0),Hn=_e(Ae,9,1),zn=_e(ze,5,0),$n=_e(ze,5,1),ft=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},ye=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},mt=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},At=function(e){return(e+7)/8|0},ln=function(e,t,n){(n==null||n>e.length)&&(n=e.length);var r=new(e.BYTES_PER_ELEMENT==2?he:e.BYTES_PER_ELEMENT==4?at:ce)(n-t);return r.set(e.subarray(t,n)),r},Un=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Se=function(e,t,n){var r=new Error(t||Un[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,Se),!n)throw r;return r},Vn=function(e,t,n){var r=e.length;if(!r||n&&n.f&&!n.l)return t||new ce(0);var a=!t||n,i=!n||n.i;n||(n={}),t||(t=new ce(r*3));var o=function(ue){var se=t.length;if(ue>se){var le=new ce(Math.max(se*2,ue));le.set(t),t=le}},c=n.f||0,s=n.p||0,p=n.b||0,d=n.l,b=n.d,y=n.m,g=n.n,w=r*8;do{if(!d){c=ye(e,s,1);var N=ye(e,s+1,3);if(s+=3,N)if(N==1)d=Hn,b=$n,y=9,g=5;else if(N==2){var F=ye(e,s,31)+257,C=ye(e,s+10,15)+4,L=F+ye(e,s+5,31)+1;s+=14;for(var u=new ce(L),m=new ce(19),h=0;h<C;++h)m[_t[h]]=ye(e,s+h*3,7);s+=C*3;for(var T=ft(m),A=(1<<T)-1,O=_e(m,T,1),h=0;h<L;){var k=O[ye(e,s,A)];s+=k&15;var x=k>>>4;if(x<16)u[h++]=x;else{var f=0,_=0;for(x==16?(_=3+ye(e,s,3),s+=2,f=u[h-1]):x==17?(_=3+ye(e,s,7),s+=3):x==18&&(_=11+ye(e,s,127),s+=7);_--;)u[h++]=f}}var R=u.subarray(0,F),P=u.subarray(F);y=ft(R),g=ft(P),d=_e(R,y,1),b=_e(P,g,1)}else Se(1);else{var x=At(s)+4,H=e[x-4]|e[x-3]<<8,S=x+H;if(S>r){i&&Se(0);break}a&&o(p+H),t.set(e.subarray(x,S),p),n.b=p+=H,n.p=s=S*8,n.f=c;continue}if(s>w){i&&Se(0);break}}a&&o(p+131072);for(var D=(1<<y)-1,X=(1<<g)-1,Z=s;;Z=s){var f=d[mt(e,s)&D],W=f>>>4;if(s+=f&15,s>w){i&&Se(0);break}if(f||Se(2),W<256)t[p++]=W;else if(W==256){Z=s,d=null;break}else{var V=W-254;if(W>264){var h=W-257,I=ot[h];V=ye(e,s,(1<<I)-1)+on[h],s+=I}var M=b[mt(e,s)&X],U=M>>>4;M||Se(3),s+=M&15;var P=jn[U];if(U>3){var I=st[U];P+=mt(e,s)&(1<<I)-1,s+=I}if(s>w){i&&Se(0);break}a&&o(p+131072);for(var z=p+V;p<z;p+=4)t[p]=t[p-P],t[p+1]=t[p+1-P],t[p+2]=t[p+2-P],t[p+3]=t[p+3-P];p=z}}n.l=d,n.p=Z,n.b=p,n.f=c,d&&(c=1,n.m=y,n.d=b,n.n=g)}while(!c);return p==t.length?t:ln(t,0,p)},xe=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>>8},Le=function(e,t,n){n<<=t&7;var r=t/8|0;e[r]|=n,e[r+1]|=n>>>8,e[r+2]|=n>>>16},ht=function(e,t){for(var n=[],r=0;r<e.length;++r)e[r]&&n.push({s:r,f:e[r]});var a=n.length,i=n.slice();if(!a)return[dn,0];if(a==1){var o=new ce(n[0].s+1);return o[n[0].s]=1,[o,1]}n.sort(function(L,u){return L.f-u.f}),n.push({s:-1,f:25001});var c=n[0],s=n[1],p=0,d=1,b=2;for(n[0]={s:-1,f:c.f+s.f,l:c,r:s};d!=a-1;)c=n[n[p].f<n[b].f?p++:b++],s=n[p!=d&&n[p].f<n[b].f?p++:b++],n[d++]={s:-1,f:c.f+s.f,l:c,r:s};for(var y=i[0].s,r=1;r<a;++r)i[r].s>y&&(y=i[r].s);var g=new he(y+1),w=Et(n[d-1],g,0);if(w>t){var r=0,N=0,x=w-t,H=1<<x;for(i.sort(function(u,m){return g[m.s]-g[u.s]||u.f-m.f});r<a;++r){var S=i[r].s;if(g[S]>t)N+=H-(1<<w-g[S]),g[S]=t;else break}for(N>>>=x;N>0;){var F=i[r].s;g[F]<t?N-=1<<t-g[F]++-1:++r}for(;r>=0&&N;--r){var C=i[r].s;g[C]==t&&(--g[C],++N)}w=t}return[new ce(g),w]},Et=function(e,t,n){return e.s==-1?Math.max(Et(e.l,t,n+1),Et(e.r,t,n+1)):t[e.s]=n},Dt=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new he(++t),r=0,a=e[0],i=1,o=function(s){n[r++]=s},c=1;c<=t;++c)if(e[c]==a&&c!=t)++i;else{if(!a&&i>2){for(;i>138;i-=138)o(32754);i>2&&(o(i>10?i-11<<5|28690:i-3<<5|12305),i=0)}else if(i>3){for(o(a),--i;i>6;i-=6)o(8304);i>2&&(o(i-3<<5|8208),i=0)}for(;i--;)o(a);i=1,a=e[c]}return[n.subarray(0,r),t]},De=function(e,t){for(var n=0,r=0;r<t.length;++r)n+=e[r]*t[r];return n},cn=function(e,t,n){var r=n.length,a=At(t+2);e[a]=r&255,e[a+1]=r>>>8,e[a+2]=e[a]^255,e[a+3]=e[a+1]^255;for(var i=0;i<r;++i)e[a+i+4]=n[i];return(a+4+r)*8},jt=function(e,t,n,r,a,i,o,c,s,p,d){xe(t,d++,n),++a[256];for(var b=ht(a,15),y=b[0],g=b[1],w=ht(i,15),N=w[0],x=w[1],H=Dt(y),S=H[0],F=H[1],C=Dt(N),L=C[0],u=C[1],m=new he(19),h=0;h<S.length;++h)m[S[h]&31]++;for(var h=0;h<L.length;++h)m[L[h]&31]++;for(var T=ht(m,7),A=T[0],O=T[1],k=19;k>4&&!A[_t[k-1]];--k);var f=p+5<<3,_=De(a,Ae)+De(i,ze)+o,R=De(a,y)+De(i,N)+o+14+3*k+De(m,A)+(2*m[16]+3*m[17]+7*m[18]);if(f<=_&&f<=R)return cn(t,d,e.subarray(s,s+p));var P,D,X,Z;if(xe(t,d,1+(R<_)),d+=2,R<_){P=_e(y,g,0),D=y,X=_e(N,x,0),Z=N;var W=_e(A,O,0);xe(t,d,F-257),xe(t,d+5,u-1),xe(t,d+10,k-4),d+=14;for(var h=0;h<k;++h)xe(t,d+3*h,A[_t[h]]);d+=3*k;for(var V=[S,L],I=0;I<2;++I)for(var M=V[I],h=0;h<M.length;++h){var U=M[h]&31;xe(t,d,W[U]),d+=A[U],U>15&&(xe(t,d,M[h]>>>5&127),d+=M[h]>>>12)}}else P=qn,D=Ae,X=zn,Z=ze;for(var h=0;h<c;++h)if(r[h]>255){var U=r[h]>>>18&31;Le(t,d,P[U+257]),d+=D[U+257],U>7&&(xe(t,d,r[h]>>>23&31),d+=ot[U]);var z=r[h]&31;Le(t,d,X[z]),d+=Z[z],z>3&&(Le(t,d,r[h]>>>5&8191),d+=st[z])}else Le(t,d,P[r[h]]),d+=D[r[h]];return Le(t,d,P[256]),d+D[256]},Bn=new at([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),dn=new ce(0),Jn=function(e,t,n,r,a,i){var o=e.length,c=new ce(r+o+5*(1+Math.ceil(o/7e3))+a),s=c.subarray(r,c.length-a),p=0;if(!t||o<8)for(var d=0;d<=o;d+=65535){var b=d+65535;b>=o&&(s[p>>3]=i),p=cn(s,p+1,e.subarray(d,b))}else{for(var y=Bn[t-1],g=y>>>13,w=y&8191,N=(1<<n)-1,x=new he(32768),H=new he(N+1),S=Math.ceil(n/3),F=2*S,C=function(pt){return(e[pt]^e[pt+1]<<S^e[pt+2]<<F)&N},L=new at(25e3),u=new he(288),m=new he(32),h=0,T=0,d=0,A=0,O=0,k=0;d<o;++d){var f=C(d),_=d&32767,R=H[f];if(x[_]=R,H[f]=_,O<=d){var P=o-d;if((h>7e3||A>24576)&&P>423){p=jt(e,s,0,L,u,m,T,A,k,d-k,p),A=h=T=0,k=d;for(var D=0;D<286;++D)u[D]=0;for(var D=0;D<30;++D)m[D]=0}var X=2,Z=0,W=w,V=_-R&32767;if(P>2&&f==C(d-V))for(var I=Math.min(g,P)-1,M=Math.min(32767,d),U=Math.min(258,P);V<=M&&--W&&_!=R;){if(e[d+X]==e[d+X-V]){for(var z=0;z<U&&e[d+z]==e[d+z-V];++z);if(z>X){if(X=z,Z=V,z>I)break;for(var ue=Math.min(V,z-2),se=0,D=0;D<ue;++D){var le=d-V+D+32768&32767,dt=x[le],Pt=le-dt+32768&32767;Pt>se&&(se=Pt,R=le)}}}_=R,R=x[_],V+=_-R+32768&32767}if(Z){L[A++]=268435456|xt[X]<<18|Lt[Z];var Ct=xt[X]&31,Ot=Lt[Z]&31;T+=ot[Ct]+st[Ot],++u[257+Ct],++m[Ot],O=d+X,++h}else L[A++]=e[d],++u[e[d]]}}p=jt(e,s,i,L,u,m,T,A,k,d-k,p)}return ln(c,0,r+At(p)+a)},Wn=function(e,t,n,r,a){return Jn(e,t.level==null?6:t.level,t.mem==null?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):12+t.mem,n,r,!0)};function Gn(e,t){return Wn(e,{},0,0)}function pn(e,t){return Vn(e,t)}var Xn=typeof TextDecoder<"u"&&new TextDecoder,Yn=0;try{Xn.decode(dn,{stream:!0}),Yn=1}catch{}const kt=["initial","velocity"],Ze=32768,Kn=1e5;function Mt(e){const t=e&127,n=t>>3,r=t&7;if(!Number.isInteger(e)||e<0||e>255||t===127)throw Error("Invalid E4M3 value.");const a=n===0?r/512:(1+r/8)*2**(n-7);return e&128?-a:a}const gt=Array.from({length:127},(e,t)=>Mt(t));function un(e){const t=Math.abs(e);if(!Number.isFinite(e)||t>448)throw Error("Increase the global multiplier to reach this value.");let n=0,r=126;for(;n<r;){const a=n+r>>1;gt[a]<t?n=a+1:r=a}if(n){const a=(gt[n-1]+gt[n])/2;(t<a||t===a&&n&1)&&n--}return n|(e<0||Object.is(e,-0)?128:0)}function Zn([e,t],n){const r=Math.min(Oe,Math.hypot(e,t)/n),a=Math.abs(e),i=Math.abs(t),o=a+i?Math.round(64*i/(a+i)):0,c=e<0?t<0?128+o:128-o:t<0?256-o:o;return[un(r),c%256,"polar"]}function Qn([e,t],n){if(e>126||!Number.isInteger(t)||t<0||t>255)throw Error("Invalid velocity speed or direction.");const r=Mt(e)*n,a=t%64,i=64-a,o=Math.sqrt(i*i+a*a),[c,s]=[[i,a],[-a,i],[-i,-a],[a,-i]][t>>6];return[c/o*r||0,s/o*r||0]}function Be(e,t,n,r,a){const i=t==="velocity"&&r.length===3&&r[2]==="polar";if(!kt.includes(t)||!Number.isInteger(n)||n<0||n>=e.rest.length||r.length!==2&&!i)throw Error("Invalid packed node vector.");const o=i?Qn(r,a):r.map((s,p)=>{const d=Mt(s)*a;return t==="initial"?e.rest[n][p]+d:d}),c=t==="velocity"?Ve:Kn;if(o.some(s=>!Number.isFinite(s)||Math.abs(s)>c))throw Error("This multiplier puts a node or velocity outside the editor range.");return o}function lt(e,t){return t==="initial"?e.initial:e.velocities}function er(e,t,n,r){const a=(t==="velocity"?e.velocityMultiplier:e.dragScale)??1,i=t==="velocity"?Zn(r,a):r.map((c,s)=>un((c-e.rest[n][s])/a)),o=Be(e,t,n,i,a);e.dragData??={},(e.dragData[t]??={})[n]=i,lt(e,t)[n]=o}function St(e,t,n){const r=e.dragData?.[t];r&&(delete r[n],Object.keys(r).length||delete e.dragData[t],Object.keys(e.dragData).length||delete e.dragData)}function rt(e){if(!Number.isFinite(e)||e<2**-12||e>2**12)throw Error("Invalid drag multiplier.")}function tr(e,t){rt(t);const n=[];for(const[r,a]of Object.entries(e.dragData?.initial??{}))n.push(["initial",+r,Be(e,"initial",+r,a,t)]);for(const[r,a,i]of n)lt(e,r)[a]=i;e.dragScale=t}function nr(e,t){rt(t);const n=e.velocityMultiplier??1,r=e.velocities.map((a,i)=>{const o=e.dragData?.velocity?.[i];if(o)return Be(e,"velocity",i,o,t);const c=a.map(s=>s*(t/n));if(c.some(s=>!Number.isFinite(s)||Math.abs(s)>Ve))throw Error("This multiplier puts a velocity outside the editor range.");return c});e.velocities=r,e.velocityMultiplier=t}const fn=["mode","step","iteration","trial","detail","selected","tool","picks","camera","settings","range","savedReplay","initialPin","lineSteps","newtonRange","highlight"],mn=["dt","steps","young","poisson","density","gravity","groundY","dHat","kappa","maxNewton","tolerance","collision","armijo","shrink","maxTrials","logPenalty","selfCollision"],He=(e,t)=>JSON.stringify(e)===JSON.stringify(t),hn=(e,t)=>e.rest.length===t.rest.length?t.velocities:e.rest.map(()=>[0,0]);function qt(e,t,n){const r=[];return n.forEach((a,i)=>{e[a]!==void 0&&!He(e[a],t[a])&&r.push(i,e[a])}),r}function Ht(e,t,n){const r={...t};if(!Array.isArray(e)||e.length%2)throw Error("Invalid settings.");for(let a=0;a<e.length;a+=2){const i=e[a];if(!Number.isInteger(i)||i<0||i>=n.length)throw Error("Unknown setting.");r[n[i]]=e[a+1]}return r}function zt(e,t,n){const r=[];return e.forEach((a,i)=>{!n?.[i]&&!He(a,t[i])&&r.push(i,...a)}),r}function $t(e,t){const n=t.map(r=>[...r]);if(!Array.isArray(e)||e.length%3)throw Error("Invalid coordinate edits.");for(let r=0;r<e.length;r+=3){const a=e[r];if(!Number.isInteger(a)||a<0||a>=n.length)throw Error("Invalid node index.");n[a]=[e[r+1],e[r+2]]}return n}function rr(e,t,n,r){const a={};e.backend!==n.backend&&(a.b=e.backend),He(e.rest,n.rest)||(a.r=e.rest),He(e.triangles,n.triangles)||(a.t=e.triangles),e.pinned.length&&(a.p=e.pinned),e.dragScale!==void 0&&(a.s=e.dragScale),e.velocityMultiplier!==void 0&&(a.m=e.velocityMultiplier);for(const[b,y]of[["i",zt(e.initial,e.rest,e.dragData?.initial)],["v",zt(e.velocities,hn(e,n),e.dragData?.velocity)],["c",qt(e.params,n.params,mn)],["w",qt(t,r,fn)]])y.length&&(a[b]=y);const i=new TextEncoder().encode(JSON.stringify(a)),o=[];for(const[b,y]of kt.entries())for(const[g,w]of Object.entries(e.dragData?.[y]??{})){const N=Be(e,y,+g,w,(y==="velocity"?e.velocityMultiplier:e.dragScale)??1);if(!He(N,lt(e,y)[g]))throw Error("Drag values differ from their stored coordinates.");const x=w[2]==="polar"?64:0;o.push(b<<7|x|Number(g),w[0],w[1])}if(i.length+o.length+2>Ze)throw Error("This scene exceeds the share-link size limit.");const c=Uint8Array.from([i.length&255,i.length>>8,...i,...o]),s=Gn(c),p=s.length<c.length,d=p?s:c;return"#ipc3="+(p?"01":"00")+Array.from(d,b=>b.toString(16).padStart(2,"0")).join("")}function ir(e,t,n){if(e.length>2*(Ze+1)||!/^(?:[\da-f]{2})+$/i.test(e))throw Error("Invalid hexadecimal scene link.");const r=Uint8Array.from(e.match(/../g),s=>parseInt(s,16));if(r[0]>1)throw Error("Unknown compression method.");const a=r[0]===0?r.subarray(1):pn(r.subarray(1),new Uint8Array(Ze+1));if(a.length<2||a.length>Ze)throw Error("Invalid scene length.");const i=2+a[0]+256*a[1];if(i>a.length||(a.length-i)%3)throw Error("Incomplete packed scene.");const o=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(a.subarray(2,i))),c={...t,backend:o.b??t.backend,rest:o.r??t.rest,triangles:o.t??t.triangles,pinned:o.p??[],params:Ht(o.c??[],t.params,mn)};if(!Array.isArray(c.rest)||c.rest.length>24)throw Error("Invalid rest mesh.");c.initial=$t(o.i??[],c.rest),c.velocities=$t(o.v??[],hn(c,t)),o.s!==void 0&&(rt(o.s),c.dragScale=o.s),o.m!==void 0&&(rt(o.m),c.velocityMultiplier=o.m);for(let s=i;s<a.length;s+=3){const p=kt[a[s]>>7],d=a[s]&63,b=[a[s+1],a[s+2]];a[s]&64&&b.push("polar");const y=Be(c,p,d,b,(p==="velocity"?c.velocityMultiplier:c.dragScale)??1);c.dragData??={};const g=c.dragData[p]??={};if(g[d])throw Error("Duplicate packed node vector.");g[d]=b,lt(c,p)[d]=y}return{scene:c,view:Ht(o.w??[],n,fn)}}const Ut="#ipc2=",Vt="#ipc1=",ar=["polyfem","polyfem-js","polyfem-compare","wasm","js","compare"],yt=32*1024,or=["rest","initial","velocity","replay","source"],gn={dt:[1e-4,.2],steps:[1,120],young:[.01,1e5],poisson:[0,.49],density:[.01,1e3],gravity:[0,100],groundY:[-100,100],dHat:[.001,2],kappa:[.001,1e6],maxNewton:[1,50],tolerance:[1e-10,.1],armijo:[1e-6,.25],shrink:[.1,.9],maxTrials:[1,40]};function Nt(){const e=[[-.64,.14],[.47,.22],[.36,1.03],[-.58,.93]];return{backend:"polyfem",rest:e,initial:e.map(t=>t.slice()),velocities:[[.55,-6],[.35,-6.4],[.35,-6.4],[.55,-6]],triangles:[[0,1,2],[0,2,3]],pinned:[],params:{dt:.025,steps:45,young:90,poisson:.3,density:1,gravity:9.81,groundY:0,dHat:.08,kappa:200,maxNewton:35,tolerance:1e-6,collision:!0,armijo:1e-4,shrink:.5,maxTrials:40}}}function sr(){const e=Nt();return e.params.gravity=0,e}function Qe(){return{mode:"rest",step:0,iteration:0,trial:0,detail:!1}}function lr(e){if(!ar.includes(e.backend))throw new Error("Unknown solver backend.");const t=e.rest?.length;for(const r of[e.rest,e.initial,e.velocities]){const a=r===e.velocities?Ve:1e5;if(!Array.isArray(r)||r.length!==t||t>24||!r.every(i=>Array.isArray(i)&&i.length===2&&i.every(o=>Number.isFinite(o)&&Math.abs(o)<=a)))throw new Error("Invalid node coordinates or velocities.")}const n=r=>Number.isInteger(r)&&r>=0&&r<t;if(!Array.isArray(e.triangles)||e.triangles.length>40||!e.triangles.every(r=>Array.isArray(r)&&r.length===3&&r.every(n))||!Array.isArray(e.pinned)||!e.pinned.every(n))throw new Error("Invalid triangle or fixed-node index.");for(const[r,[a,i]]of Object.entries(gn)){const o=e.params?.[r];if(!Number.isFinite(o)||o<a||o>i||["steps","maxNewton","maxTrials"].includes(r)&&!Number.isInteger(o))throw new Error(`Invalid parameter ${r}.`)}if(e.params.logPenalty!==void 0&&!["trace-of-square","squared-strain-log"].includes(e.params.logPenalty))throw new Error("Unknown elastic material.");if(typeof e.params.collision!="boolean"||e.params.selfCollision!==void 0&&typeof e.params.selfCollision!="boolean")throw new Error("Invalid collision setting.")}function et(e,t){const n=e.backend===void 0?{...e,backend:"js"}:e;return rr(n,t,Nt(),Qe())}function cr(e=location.hash){const t={scene:sr(),view:Qe()};if(!e)return t;try{let n,r;if(e.startsWith("#ipc3="))({scene:n,view:r}=ir(e.slice(6),Nt(),Qe()));else{const a=e.startsWith(Vt);if(!a&&!e.startsWith(Ut))throw new Error("Unknown link version.");const i=e.slice(a?Vt.length:Ut.length);if(i.length>yt*1.4||!/^[a-zA-Z0-9_-]+$/.test(i))throw new Error("Invalid link encoding.");const o=Uint8Array.from(atob(i.replaceAll("-","+").replaceAll("_","/")),s=>s.charCodeAt(0)),c=pn(o,new Uint8Array(yt+1));if(c.length>yt)throw new Error("Scene exceeds the size limit.");({scene:n,view:r}=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(c))),a&&n.backend===void 0&&(n.backend="js")}for(const a of["armijo","shrink","maxTrials"])n.params[a]===void 0&&(n.params[a]=t.scene.params[a]);if(lr(n),!r||!or.includes(r.mode))throw new Error("Invalid editor or replay mode.");for(const a of["step","iteration","trial"])if(!Number.isSafeInteger(r[a])||r[a]<0)throw new Error("Invalid replay selection.");return{scene:n,view:{...Qe(),...r}}}catch(n){return{...t,warning:`Could not open this scene. ${n.message}`}}}let Ie,Ne,je=12,Bt=0;function yn(){if(clearTimeout(Ie),Ie=void 0,!Ne)return;const e=performance.now();if(je=Math.min(12,je+(e-Bt)/400),Bt=e,je<1){Ie=setTimeout(yn,Math.ceil((1-je)*400));return}location.href!==Ne&&(history.replaceState(null,"",Ne),je-=1),Ne=void 0}function dr(e,t){const n=new URL(location.href);return n.hash=et(e,t),Ne=n.href,Ie||yn(),n.href}if(typeof window<"u"){let e=function(){clearTimeout(Ie),Ie=void 0,Ne=void 0};window.addEventListener("popstate",e),window.addEventListener("hashchange",e)}const pr=[{id:"squared-strain-shear",scene:{backend:"polyfem",rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1,0],[.25,.875]],velocities:[[0,0],[0,0],[0,0]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:5,young:2.6,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40,logPenalty:"squared-strain-log"}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.25,.875]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.24846151632287305,.8739978398838588]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.24541256077249224,.8720185117496109]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.24089409965849787,.8690983269058031]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.23495897408935332,.8652836985336759]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.2276706017694822,.860629675757598]],acceptedAlphas:[1,1]}]}],ur={cases:pr},fr=[{id:"spectral-area-preserving-stretch",scene:{backend:"polyfem",rest:[[0,0],[1,0],[0,1]],initial:[[0,0],[1.25,0],[0,.8]],velocities:[[0,0],[0,0],[0,0]],triangles:[[0,1,2]],pinned:[0],params:{dt:.025,steps:5,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40,logPenalty:"trace-of-square"}},frames:[{step:0,time:0,positions:[[0,0],[1.25,0],[0,.8]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1.2098011351717695,0],[0,.8422417497445043]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1.1411487629316202,0],[0,.9075120469099891]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1.0596484719998722,0],[0,.9779067696652367]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[0,0],[.9822485255501785,0],[0,1.0396182581112623]],acceptedAlphas:[1,1,1]},{step:5,time:.125,positions:[[0,0],[.9235632763237831,0],[0,1.0836692963802623]],acceptedAlphas:[1,1,1]}]}],mr={cases:fr},hr="76205bfd1247570abbb9e552347b8b44cc62b0b2",gr=[{id:"clamped-triangle",scene:{backend:"polyfem",rest:[[0,0],[1,0],[.5,1]],initial:[[0,0],[1,0],[.5,1]],velocities:[[0,0],[0,0],[.7,-2.5]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.5,1]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.5164334085778781,.9495342947979925]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.5308636477128545,.9189958618135469]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.5425333113514621,.9106350348790093]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.5508994076656185,.9215278384914645]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.5556533852270572,.9454756427039739]],acceptedAlphas:[1,1]},{step:6,time:.15000000000000002,positions:[[0,0],[1,0],[.5567256499323121,.9751924498613211]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[0,0],[1,0],[.5542752426393407,1.0040032297637047]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[0,0],[1,0],[.5486662110701797,1.0268599995780476]],acceptedAlphas:[1,1]}]},{id:"ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-2],[0,-2],[0,-2]],triangles:[[0,1,2]],pinned:[],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,.09999999999999999],[1,.1],[.5,1.0999999999999999]],acceptedAlphas:[1]},{step:2,time:.05,positions:[[-.0010950758939831371,.06978226835676596],[1.0010950758939832,.06978226835676596],[.5,1.0535317764075693]],acceptedAlphas:[1,1,1,1,1,1]},{step:3,time:.07500000000000001,positions:[[-.004876736124353086,.06720988908934754],[1.0048767361243531,.06720988908934754],[.5,1.0178317204504754]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[-.011040261579096418,.07159374182091813],[1.0110402615790963,.07159374182091813],[.5,.9978430952884986]],acceptedAlphas:[1,1,1,1]},{step:5,time:.125,positions:[[-.017424818806790462,.07446949968346098],[1.0174248188067905,.07446949968346098],[.5,.9940097527507415]],acceptedAlphas:[1,1,1,1]},{step:6,time:.15000000000000002,positions:[[-.0214250355613755,.07538202246638055],[1.0214250355613754,.07538202246638055],[.5,1.0033347503815755]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[-.021325422584530265,.07578714446998641],[1.0213254225845303,.0757871444699864],[.5,1.0213840071718412]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[-.016914613820145107,.0765799252190838],[1.016914613820145,.07657992521908379],[.5,1.043772912288016]],acceptedAlphas:[1,1,1]}]},{id:"ccd-ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-4],[0,-4],[0,-4]],triangles:[[0,1,2]],pinned:[],params:{dt:.055,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.055,positions:[[-.010233016552249499,.06673312951628989],[1.0102330165522495,.06673312951628989],[.5,.9991381397156187]],acceptedAlphas:[.340681791305542,1,1,1,1,1]},{step:2,time:.11,positions:[[-.02338665976476967,.06808614287613736],[1.0233866597647696,.06808614287613736],[.5,.9585404521695099]],acceptedAlphas:[1,1,1]},{step:3,time:.165,positions:[[-.02416673789296134,.07369341288092676],[1.0241667378929613,.07369341288092676],[.5,.9915859194341713]],acceptedAlphas:[1,1,1,1]},{step:4,time:.22,positions:[[-.01239692217315375,.07710070308433253],[1.0123969221731537,.07710070308433253],[.5,1.0469005216207057]],acceptedAlphas:[1,1,1,1]},{step:5,time:.275,positions:[[.0010987745137286296,.08480365180746859],[.9989012254862714,.08480365180746859],[.5,1.0936238067677797]],acceptedAlphas:[1,1,1,1]},{step:6,time:.33,positions:[[.0078049069059686555,.10097086395461607],[.9921950930940313,.10097086395461607],[.5,1.1234185650668307]],acceptedAlphas:[1,1,1]},{step:7,time:.385,positions:[[.007066955196899137,.1233219040345769],[.9929330448031009,.1233219040345769],[.5,1.140845667500255]],acceptedAlphas:[1,1]},{step:8,time:.44,positions:[[.0029013494193393928,.14776558199445883],[.9970986505806606,.14776558199445883],[.5,1.154087494173837]],acceptedAlphas:[1,1]}]},{id:"interior-pin-and-detached-island",scene:{backend:"polyfem",rest:[[0,0],[1,0],[1,1],[0,1],[.5,.5],[2,0],[3,0],[2.5,1]],initial:[[.03,.01],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],velocities:[[.2,.3],[-.1,-.3],[.08,.9],[-.7,-.46],[0,0],[.7,-.4],[.7,-.4],[.7,-.4]],triangles:[[2,3,4],[1,2,4],[5,6,7],[0,1,4],[3,0,4]],pinned:[4],params:{dt:.025,steps:5,young:90,poisson:.3,density:3.7,gravity:9.81,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[.03,.010000000000000002],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],acceptedAlphas:[]},{step:1,time:.025,positions:[[.03768624077066424,.014025107431457545],[1.0348422296699875,-.018064363268503924],[1.012103236506,1.0381027868780464],[-.045159394006559085,.9744979399376527],[.53,.55],[2.1275,-.036131250000000004],[3.1275,-.036131250000000004],[2.6275,.9638687499999999]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[.04747192909230258,.013971684512035554],[1.0274080894669444,-.02620244147935486],[1.0135030838531933,1.0509093797606188],[-.057819478432955984,.9555504473215117],[.53,.55],[2.145,-.05839375000000001],[3.145,-.058393750000000015],[2.645,.94160625]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[.05877096035215283,.00943807477003783],[1.0182890715859736,-.034060393113829204],[1.013810336954147,1.0581509124583528],[-.06815792966452533,.9340228280174554],[.53,.55],[2.1624999999999996,-.08678750000000002],[3.1624999999999996,-.08678750000000003],[2.6624999999999996,.9132125]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[.07106852931854644,.00030095423359433445],[1.0082371209865668,-.041394164174912304],[1.0129891566201854,1.0601409043557235],[-.07660538282208029,.9109746305466311],[.53,.55],[2.1799999999999997,-.12131250000000003],[3.1799999999999997,-.12131250000000005],[2.6799999999999997,.8786875]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[.0839665513010375,-.013233658314544948],[.9980952226026255,-.04803588161467615],[1.011267220280283,1.0576838316345183],[-.08373407234657122,.8875431903251216],[.53,.55],[2.1975,-.16196875000000005],[3.1975,-.16196875000000005],[2.6975,.8380312499999999]],acceptedAlphas:[1,1]}]}],bn={revision:hr,cases:gr},yr=`#include "trace.hpp"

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
`,br=`diff --git a/json-specs/input-spec.json b/json-specs/input-spec.json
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
`,vr=`diff --git a/json-specs/elastic-material-parameters.json b/json-specs/elastic-material-parameters.json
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
 
`,_r=`diff --git a/json-specs/elastic-material-parameters.json b/json-specs/elastic-material-parameters.json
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
`,xr=`diff --git a/CMakeLists.txt b/CMakeLists.txt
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
`,wr=`diff --git a/src/polysolve/nonlinear/Problem.hpp b/src/polysolve/nonlinear/Problem.hpp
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
`,Er=`// Freestanding 2D IPC kernel. The host supplies validated topology and collects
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
static int ground_collision, max_newton, max_trials, material_mode;
enum { NEO_HOOKEAN, SPECTRAL_LOG, SQUARED_STRAIN_LOG };

EXPORT("configure")
int configure(int vertices, int nf, int ne, int nc, double h, double E, double nu, double grav,
              double ground_y, double dh, double stiffness, double tol, double decrease, double factor,
              int ground_enabled, int iterations, int trials, int material) {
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
  double logJ = host_log(J), w = e->area * dt * dt;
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
  double h2 = dhat * dhat, stiffness = kappa * dt * dt;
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
`,Sr=`template <typename T> IPC_TOOLKIT_HOST_DEVICE T barrier(const T d, const T dhat)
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
`,Tr=`// Adapted from PolySolve Backtracking::compute_descent_step_size and Armijo::criteria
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
`,Ar=`// Scheduling adapter for a single Web Worker. Pinned upstream kernels see one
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
`,kr=`MIT License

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
`,Mr=`MIT License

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
`,bt="https://github.com/polyfem/polyfem/blob/"+bn.revision,Jt="https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862",Nr="https://github.com/ipc-sim/ipc-toolkit/blob/dff05854d74617f1e21ccb2bb321c45d7b4c6802",Ye="https://github.com/lemma-farm/paraweb/tree/main/paraweb",Ir=import.meta.url,Fr=new URL("../polyfem-engine/THIRD-PARTY-NOTICES.txt",Ir);function Pr(e){e.innerHTML=`<article class="source-notes">
    <h2>C/C++ source</h2>
    <h3>PolyFEM reference solver</h3>
    <p>The PolyFEM backend cross-compiles the upstream C++ solver at <code>76205bfd</code> with Emscripten. By default PolyFEM assembles its P1 neo-Hookean material and advances it with implicit Euler. IPC Toolkit builds its collision set and evaluates contact. PolySolve computes the sparse Newton update and runs its line search. The playground supplies the scene as native input files in browser memory. <a href="${bt}/src/polyfem/assembler/NeoHookeanElasticity.cpp">Material</a> · <a href="${bt}/src/polyfem/time_integrator/ImplicitEuler.cpp">Time integrator</a> · <a href="${bt}/src/polyfem/solver/forms/BarrierContactForm.cpp">Contact</a> · <a href="${Jt}/src/polysolve/nonlinear/line_search/LineSearch.cpp">Line search</a></p>
    <h3>Elastic energies in 2D</h3>
    <p><strong>Neo-Hookean</strong> is the upstream default. Its energy density is W(F) = (μ/2)(tr(FᵀF) − 2) − μ log(det F) + (λ/2)[log(det F)]². The final term vanishes for an area-preserving deformation.</p>
    <p><strong>Spectral</strong> replaces the final term with (λ/8) tr([log(FᵀF)]²). Here log(FᵀF) is the matrix logarithm. Unequal stretches contribute even when det F = 1. <a class="spectral-example">Replay an area-preserving stretch</a>.</p>
    <p><strong>Squared strain + log determinant</strong> uses W(F) = ‖FᵀF − I‖<sub>F</sub>² + μ log(det F), for det F &gt; 0. The squared Frobenius norm sums the squares of all four entries of FᵀF − I. Its coefficient is one. The positive log term gives stress μI at F = I. Along F = diag(s, 1), the energy tends to −∞ as s approaches zero from above. <a class="squared-example">Replay a sheared triangle</a>.</p>
    <p>Both added materials use PolyFEM’s GenericElastic assembler. PolyFEM differentiates the energy for stress and the Newton Hessian. The compact solvers use analytic derivatives. The playground computes μ = E / [2(1 + ν)] (shear modulus) and, for the first two energies, λ = Eν / [(1 + ν)(1 − 2ν)] (first Lamé parameter). <a href="${Ye}/polyfem-wasm">Material implementations and build recipes</a></p>
    <p>We compile for one worker with Eigen’s SparseLU and disable Python, shape optimization and optional desktop linear solvers. Our adapter executes parallel loops serially. Fixed-width integers replace platform-dependent integer sizes. For a collision-limited step, PolySolve on desktop rounds the step bound downward. WebAssembly has fixed rounding, so the port uses a fused multiply-add to detect upward rounding and moves the result one representable value toward zero only when needed. The portable SVD path also avoids x86 instructions and floating-point exception flags. The trace hooks capture the upstream solver’s own vectors and decisions. <a href="${Ye}/polyfem-wasm">Build and patches</a></p>
    <p>Ground collision adds a stationary obstacle. Self-collision lets separated parts of the deformable mesh contact each other, including disconnected triangles. For ground-only runs we added a pair filter to PolyFEM’s IPC collision mesh. It excludes deformable–deformable pairs from both the contact barrier and continuous collision detection. Older links use their single collision setting for both switches.</p>
    <p>The editor writes one affine initial field per rest triangle, a table of prescribed displacements for fixed nodes, and a stationary obstacle edge for ground contact. We convert returned displacements to world positions in input-node order. When all nodes are fixed, the adapter returns that prescribed position at every step with zero velocities and zero Newton iterations.</p>
    <p><strong>PolyFEM (JavaScript)</strong> is a second link of the same upstream C++ objects, generated with Emscripten and Binaryen. <strong>Compare PolyFEM</strong> runs both versions on your scene and compares every recorded field, including failed steps. The first difference is displayed with its trace location. <a href="${Ye}/polyfem-wasm/build-js.py">JavaScript link recipe</a> · <a href="${Fr.href}">Third-party notices</a></p>
    <h3>Compact C and JavaScript solvers</h3>
    <p>The compact WebAssembly backend compiles the original IPC Toolkit barrier energy and its first two derivatives at <code>dff05854</code>. A scalar adapter evaluates these on normalized squared distance and applies the contact stiffness. Our backtracking wrapper follows PolySolve’s step-length update and Armijo inequality. <a href="${Nr}/src/ipc/barrier/barrier.cpp">Original barrier templates</a> · <a href="${Jt}/src/polysolve/nonlinear/line_search/Armijo.cpp">Original acceptance test</a></p>
    <p>We wrote the compact P1 assembly, pair enumeration, continuous collision check, dense shifted Cholesky solve, time-step loop and trace collection. The compact JavaScript implementation shares input preparation with compact C and computes its own updates. The compact and full solvers use different contact and Newton strategies, so their iteration histories can differ on the same scene.</p>
    <h3>Checks against desktop PolyFEM</h3>
    <p>We ran these scenes through the desktop executable and the upstream Wasm build with the same inputs. Across 29 time steps, the largest nodal coordinate difference was 2.22 × 10⁻¹⁶ mesh units. The solvers accepted the same number of Newton updates in every step, 83 in total. Each accepted step length agreed within 10⁻⁶. Open a scene to inspect its first Newton update. <a href="${Ye}/tests/reference">Inputs and verification script</a></p>
    <table><thead><tr><th>Native reference scene</th><th>Steps</th><th>Accepted updates</th></tr></thead><tbody></tbody></table>
    <p><strong>Compare compact C and JS</strong> checks your scene’s complete numerical trace for exact equality, including coordinates, residuals, energies, Newton directions and line-search decisions.</p>
    <h3>Inspect the shipped source</h3>
    <label>File <select class="source-file"></select></label><pre tabindex="0"><code></code></pre>
  </article>`,e.querySelector(".spectral-example").href=et(mr.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0,settings:!0}),e.querySelector(".squared-example").href=et(ur.cases[0].scene,{mode:"replay",step:1,iteration:0,trial:0,detail:!0});const t=e.querySelector("tbody");for(const o of bn.cases){const c=t.insertRow(),s=document.createElement("a");s.href=et({...o.scene,backend:"polyfem"},{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),s.textContent={"clamped-triangle":"Clamped triangle","ground-impact":"Ground impact","ccd-ground-impact":"Fast ground impact","interior-pin-and-detached-island":"Interior pin and detached triangle"}[o.id],c.insertCell().append(s),c.insertCell().textContent=o.scene.params.steps,c.insertCell().textContent=o.frames.reduce((p,d)=>p+(d.acceptedAlphas?.length??0),0)}const n={"trace.cpp · browser trace adapter":yr,"PolyFEM · browser portability and tracing":xr,"PolyFEM · spectral material":_r,"PolyFEM · squared-strain material":vr,"PolyFEM · self-collision filter":br,"PolySolve · complete source patch":wr,"solver.c · compact solver":Er,"IPC Toolkit · original barrier templates":Sr,"backtracking.cpp · compact Armijo wrapper":Tr,"serial.hpp · single-worker scheduling":Ar,"IPC Toolkit · MIT license":kr,"PolySolve · MIT license":Mr},r=e.querySelector(".source-file"),a=e.querySelector("pre code");for(const o of Object.keys(n))r.add(new Option(o,o));const i=()=>{a.textContent=n[r.value]};r.addEventListener("change",i),i()}const Cr="#f7f9f4",Ke=1e8;function Or(e,t,n,r,a){const i=e.getContext("2d");let o=[0,.8],c=3.2,s=null,p=1;function d([u,m]){return[(u-o[0])*p+e.clientWidth/2,(o[1]-m)*p+e.clientHeight/2]}function b([u,m]){return[(u-e.clientWidth/2)/p+o[0],o[1]-(m-e.clientHeight/2)/p]}function y(u){const m=e.getBoundingClientRect();return b([u.clientX-m.left,u.clientY-m.top])}function g(u,m,h,T=1,A=[]){const[O,k]=d(u),[f,_]=d(m);i.beginPath(),i.moveTo(O,k),i.lineTo(f,_),i.strokeStyle=h,i.lineWidth=T,i.setLineDash(A),i.stroke(),i.setLineDash([])}function w(u,m,h){g(u,m,h,1.8);const[T,A]=d(u),[O,k]=d(m),f=Math.atan2(k-A,O-T),_=Math.min(9,Math.hypot(O-T,k-A)*.5);i.fillStyle=h,i.beginPath(),i.moveTo(O,k),i.lineTo(O-_*Math.cos(f-.45),k-_*Math.sin(f-.45)),i.lineTo(O-_*Math.cos(f+.45),k-_*Math.sin(f+.45)),i.fill()}function N(u,m,h,T,A=[]){i.strokeStyle=h,i.fillStyle=T,i.lineWidth=1.8,i.setLineDash(A);for(const O of m)i.beginPath(),O.forEach((k,f)=>{const[_,R]=d(u[k]);f===0?i.moveTo(_,R):i.lineTo(_,R)}),i.closePath(),i.fill(),i.stroke();i.setLineDash([])}function x(u,m){return b(In(d(u.initial[m]),u.velocities[m],u.velocityMultiplier??1,e.clientWidth,e.clientHeight))}function H(){const{scene:u,result:m,mode:h,paths:T}=t();let A=[...u.rest,...u.initial];if(h==="replay"&&m)for(const R of m.steps)A=A.concat(R.positions);for(const R of T)A=A.concat(R.start,R.end,R.extension??[]);let O=1/0,k=-1/0,f=1/0,_=-1/0;for(const[R,P]of A.length?A:[[-1,0],[1,1]])O=Math.min(O,R),k=Math.max(k,R),f=Math.min(f,P),_=Math.max(_,P);u.params.collision&&(f=Math.min(f,u.params.groundY)),o=[(O+k)/2,(f+_)/2],c=Math.max(1.7,(k-O)*1.32,(_-f)*1.32*e.clientWidth/Math.max(1,e.clientHeight)),S()}function S(){const{scene:u,mode:m,selected:h,picks:T,points:A,paths:O}=t(),k=e.clientWidth,f=e.clientHeight;if(!k||!f)return;const _=Math.min(window.devicePixelRatio||1,2);(e.width!==Math.round(k*_)||e.height!==Math.round(f*_))&&(e.width=Math.round(k*_),e.height=Math.round(f*_)),i.setTransform(_,0,0,_,0,0),i.fillStyle=Cr,i.fillRect(0,0,k,f),p=k/c;const R=65/p,P=10**Math.floor(Math.log10(R)),D=[1,2,5,10].find(I=>I*P>=R)*P,X=o[0]-c/2,Z=o[0]+c/2,W=o[1]-f/(2*p),V=o[1]+f/(2*p);i.font="11px ui-monospace, monospace",i.fillStyle="#748783";for(let I=Math.ceil(X/D);I<=Math.floor(Z/D);I++){const M=I*D;g([M,W],[M,V],I===0?"#b8c8bf":"#dae3da"),i.fillText(String(+M.toPrecision(4)),d([M,W])[0]+3,f-6)}for(let I=Math.ceil(W/D);I<=Math.floor(V/D);I++){const M=I*D;g([X,M],[Z,M],I===0?"#b8c8bf":"#dae3da"),i.fillText(String(+M.toPrecision(4)),5,d([X,M])[1]-3)}if(u.params.collision){const I=d([0,u.params.groundY])[1];i.fillStyle="rgba(125,133,98,.1)",i.fillRect(0,I,k,f-I),g([X,u.params.groundY],[Z,u.params.groundY],"#707b58",2,[5,4])}m!=="rest"&&m!=="replay"&&N(u.rest,u.triangles,"#899f97","transparent",[5,4]),N(A,u.triangles,"#23756a","#5aa89a38");for(const{start:I,end:M,extension:U}of O)I.forEach((z,ue)=>{U&&g(M[ue],U[ue],"#ad9bb1",1.4),g(z,M[ue],"#754582",2)});if(m==="rest"&&T.length){const I=T.map(M=>Array.isArray(M)?M:u.rest[M]);I.length===2&&g(I[0],I[1],"#b05a32",2,[4,3]);for(const M of I){const[U,z]=d(M);i.beginPath(),i.arc(U,z,7,0,Math.PI*2),i.strokeStyle="#ac4f2e",i.lineWidth=2,i.stroke(),i.fillStyle="#ffe2bd",i.fill()}}A.forEach((I,M)=>{const[U,z]=d(I),ue=M===h&&m!=="replay";if(i.beginPath(),i.arc(U,z,ue||T.includes(M)?7:4.7,0,2*Math.PI),i.fillStyle=T.includes(M)?"#d17636":ue?"#153d43":"#fff",i.fill(),i.strokeStyle="#1f665d",i.lineWidth=2,i.stroke(),u.pinned.includes(M)&&(i.fillStyle="#172f33",i.fillRect(U-2,z-2,4,4)),m!=="replay"&&(i.font="12px ui-monospace, monospace",i.fillStyle="#2e5049",i.fillText(M+1,U+8,z-7)),m==="velocity"&&!u.pinned.includes(M)){const se=x(u,M);w(I,se,"#b55b29");const[le,dt]=d(se);i.beginPath(),i.arc(le,dt,4,0,Math.PI*2),i.strokeStyle="#a85627",i.stroke()}});for(const{start:I,marks:M}of O)for(const U of M)U.points.forEach((z,ue)=>{if(z[0]===I[ue][0]&&z[1]===I[ue][1])return;const[se,le]=d(z);i.beginPath(),U.accepted?(i.arc(se,le,2.8,0,2*Math.PI),i.fillStyle="#187164",i.fill()):(i.moveTo(se-3,le-3),i.lineTo(se+3,le+3),i.moveTo(se-3,le+3),i.lineTo(se+3,le-3),i.strokeStyle="#a64b26",i.lineWidth=1.6,i.stroke()),U.selected&&(i.beginPath(),i.arc(se,le,6,0,2*Math.PI),i.strokeStyle="#243e51",i.lineWidth=1.3,i.stroke())})}e.addEventListener("pointerdown",u=>{if(u.button!==0||s)return;const{scene:m,mode:h,points:T,tool:A,initialPin:O,picks:k}=t();if(h==="replay"){s={id:u.pointerId,panAnchor:y(u)},e.setPointerCapture(u.pointerId);return}let f=y(u),_=-1,R="vertex",P=17/p;function D(W,V,I){const M=Math.hypot(W[0]-f[0],W[1]-f[1]);(M<P||M===P&&I==="vertex")&&(_=V,R=I,P=M)}if(T.forEach((W,V)=>{D(W,V,"vertex"),h==="velocity"&&!m.pinned.includes(V)&&D(x(m,V),V,"tip")}),h==="rest"&&A==="face"&&_<0){const W=k.filter(Array.isArray).find(V=>Math.hypot(V[0]-f[0],V[1]-f[1])<=17/p);W&&(f=W)}const X=_>=0&&(h!=="rest"||A==="move")&&!(h==="velocity"&&m.pinned.includes(_))&&!(h==="initial"&&O),Z=_>=0&&(h==="velocity"&&R==="vertex"||h==="initial"&&O);s={id:u.pointerId,vertex:_,point:f,x:u.clientX,y:u.clientY,moved:!1,canDrag:X,pinClick:Z},e.setPointerCapture(u.pointerId)});function F(u){const m=y(u);o=o.map((h,T)=>Math.max(-Ke,Math.min(Ke,h+(s.panAnchor[T]-m[T])))),S()}e.addEventListener("pointermove",u=>{if(s?.id!==u.pointerId)return;if(s.panAnchor){F(u);return}if(!s.moved){if(Math.hypot(u.clientX-s.x,u.clientY-s.y)<4)return;s.moved=!0,s.canDrag&&n(s.vertex,s.point,"select")}if(!s.canDrag)return;const m=y(u),{mode:h,scene:T}=t(),A=h==="velocity"?Fn(d(T.initial[s.vertex]),d(m),T.velocityMultiplier??1,e.clientWidth,e.clientHeight):m;r(s.vertex,h==="rest"?A.map(O=>+O.toFixed(5)):A)});function C(u){if(s?.id!==u.pointerId)return;const m=s;if(m.panAnchor&&u.type==="pointerup"&&F(u),s=null,m.panAnchor){a();return}u.type==="pointerup"&&!m.moved?n(m.vertex,m.point,m.pinClick?"pin":"pick"):m.moved&&m.canDrag&&a()}e.addEventListener("pointerup",C),e.addEventListener("pointercancel",C),e.addEventListener("lostpointercapture",C),new ResizeObserver(S).observe(e);function L(u){if(!Array.isArray(u)||u.length!==3||!u.every(Number.isFinite))return!1;const[m,h,T]=u;return Math.abs(m)>Ke||Math.abs(h)>Ke||T<.02||T>1e6?!1:(o=[m,h],c=T,S(),!0)}return{draw:S,fit:H,getCamera:()=>[...o,c],restoreCamera:L,zoom(u){c=Math.max(.02,Math.min(1e6,c*u)),S()}}}function vn(e,t){const n=e.rest.length;return e.rest.push([...t]),e.initial.push([...t]),e.velocities.push([0,0]),n}function qe(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function Rr(e,t){return e.triangles.findIndex(n=>{const[r,a,i]=n.map(c=>e.rest[c]);if(Math.abs(qe(r,a,i))<1e-10)return!1;const o=[qe(r,a,t),qe(a,i,t),qe(i,r,t)];return o.every(c=>c>=0)||o.every(c=>c<=0)})}function Lr(e,t){const n=t.map(i=>Array.isArray(i)?i:e.rest[i]),r=qe(...n);if(Math.abs(r)<1e-10)throw Error("Choose three non-collinear corners.");if(e.triangles.some(i=>i.every(o=>t.includes(o))))throw Error("This triangle already exists.");if(e.triangles.length>=40||e.rest.length+t.filter(Array.isArray).length>24)throw Error("A scene supports up to 24 vertices and 40 triangles.");const a=t.map(i=>Array.isArray(i)?vn(e,i):i);return r<0&&a.reverse(),e.triangles.push(a),a}function _n(e,t){const n=new Set(t),r=new Map;e.rest.forEach((a,i)=>{n.has(i)||r.set(i,r.size)});for(const a of["rest","initial","velocities"])e[a]=e[a].filter((i,o)=>!n.has(o));for(const a of["initial","velocity"]){const i=e.dragData?.[a];if(!i)continue;const o=Object.entries(i).filter(([c])=>r.has(Number(c)));o.length?e.dragData[a]=Object.fromEntries(o.map(([c,s])=>[r.get(Number(c)),s])):delete e.dragData[a]}return e.dragData&&!Object.keys(e.dragData).length&&delete e.dragData,e.triangles=e.triangles.filter(a=>a.every(i=>!n.has(i))).map(a=>a.map(i=>r.get(i))),e.pinned=e.pinned.filter(a=>!n.has(a)).map(a=>r.get(a)),r}function Dr(e,t){const[n]=e.triangles.splice(t,1),r=new Set(e.triangles.flat());return _n(e,n.filter(a=>!r.has(a)))}function jr(e,t){const n=new Worker(new URL(""+new URL("worker-CBkFIV4c.js",import.meta.url).href,import.meta.url),{type:"module"});let r;const a=new Promise((o,c)=>{r=c,n.onmessage=({data:s})=>{s.type==="progress"&&t?.(s.completed),s.type==="result"&&o(s.result),s.type==="error"&&c(new Error(s.message))},n.onerror=s=>c(new Error(s.message||"The simulation worker stopped.")),n.onmessageerror=()=>c(new Error("Could not read the simulation trace.")),n.postMessage(e)}).finally(()=>n.terminate());function i(){n.terminate(),r(new DOMException("Simulation cancelled.","AbortError"))}return{promise:a,cancel:i}}const l=e=>document.getElementById(e),qr=["rest","initial","velocity","replay","source"],Hr=["move","add","face","remove-face"],xn={dt:"Time step (s)",steps:"Time steps",young:"E (Young’s modulus)",poisson:"ν (Poisson’s ratio)",gravity:"Gravity",groundY:"Ground height",dHat:"Barrier distance",kappa:"Barrier stiffness",maxNewton:"Max Newton iterations",tolerance:"Newton tolerance",armijo:"Armijo coefficient",shrink:"Backtrack factor",maxTrials:"Max line-search trials"},Wt="W(F) = (μ/2)(tr(FᵀF) − 2) − μ log(det F)",zr={"square-of-trace":Wt+" + (λ/2)[log(det F)]²","trace-of-square":Wt+" + (λ/8) tr([log(FᵀF)]²)","squared-strain-log":"W(F) = ‖FᵀF − I‖<sub>F</sub>² + μ log(det F)"},Gt={rest:"Drag a vertex to edit the rest mesh.",initial:"Drag vertices to set their starting positions.",velocity:"Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show the velocity at 1×.",replay:"Drag the canvas to pan. Use Highlighted Newton step to move the mesh along its vertex paths.",add:"Click empty space to add a vertex.",face:"Click three corners. Nearby vertices snap into place.","remove-face":"Click inside a triangle to remove it."},Te=e=>Number.isFinite(e)?Number(e.toPrecision(5)).toString():"—",fe=(e,t,n)=>Math.max(t,Math.min(n,Number.isInteger(e)?e:t)),tt=(e,t)=>new Option(e,String(t));let v,E="rest",de="move",Fe=!1,J=-1,ae=[],j=null,Me=!1,Xt=!1,ie=null,ee=0,q=0,G=0,te=!1,Y=null,me=!1,we=null,pe=null,$e=null,ke="";const ve=e=>{l("status").textContent=e},$=()=>dr(v,{mode:E,step:ee,iteration:q,trial:G,detail:te,range:Y,lineSteps:me,newtonRange:we,highlight:pe,savedReplay:!!j||Me,selected:J,tool:de,initialPin:Fe,picks:[...ae],camera:oe.getCamera(),settings:l("settings").open}),wn=()=>E==="velocity"?v.velocities:E==="rest"?v.rest:v.initial,ct=()=>ee>0?j?.steps[ee-1]??j?.failure:null,be=()=>ct()?.iterations??[],$r=()=>me&&te?be()[q]:null,Je=()=>we??[0,be().length-1];function Re(){const[e,t]=Je();return t<e?[0,0]:On(ct(),e,t)}function Ue(){const[e,t]=Re();return fe(pe??t,e,t)}function It(){const[e,t]=Je();return be().slice(e,t+1).flatMap((n,r)=>n.trials.map((a,i)=>[e+r,i]))}function it(e,t){if(!Array.isArray(e)||e.length!==2||!e.every(Number.isSafeInteger)||!t)return null;const n=fe(e[0],0,t-1),r=fe(e[1],n,t-1);return n===0&&r===t-1?null:[n,r]}function We(){const e=It();return Y?e.slice(Y[0],Y[1]+1):e}function Ur(e,t){ne();const n=It();if(Y=it([e,t],n.length),Y&&te){const r=n.findIndex(([a,i])=>a===q&&i===G);[q,G]=n[fe(r,...Y)]}Ge(),oe.draw(),$()}function Vr(e,t){ne();const n=Ue();we=it([e,t],be().length),pe=fe(n,...Re()),Y=null,(q<e||q>t)&&(q=fe(q,e,t),G=0),Pe()}function Pe(){Ge(),oe.draw(),$()}function Br(){let e=E==="rest"?v.rest:v.initial,t=[];if(E==="replay"){const n=ct();e=n?.positions??v.initial,n?.iterations.length&&(e=en(n,Ue()),t=Rn(n,...Je(),me,Y,te?[q,G]:null))}return{scene:v,mode:E,tool:de,initialPin:Fe,picks:ae,selected:J,points:e,paths:t,result:j}}function ne(){clearInterval($e),$e=null,ke="",l("play").textContent="Play steps",l("trace-play").textContent=me?"Play search":"Play Newton steps"}function ge(){ne(),l("share-status").textContent="",ie&&(ie.cancel(),ie=null),j=null,Y=we=pe=null,Me=!1,ee=q=G=0,te=!1,E==="replay"&&(E="initial"),ve("")}function En(){const e=wn()[J],t=E==="velocity"?Ve:1e5;for(const i of["x","y"])l(i).min=-t,l(i).max=t;const n=E==="velocity";l("vertex-speed-row").hidden=!n;const r=!e||!n?null:v.pinned.includes(J)?0:Math.hypot(...e);l("vertex-speed").value=r===null?"—":Te(r)+" units/s",l("x").value=e?.[0]??"",l("y").value=e?.[1]??"";const a=E==="replay"||!e||E==="velocity"&&v.pinned.includes(J);l("x").disabled=l("y").disabled=a,l("x-label").textContent=E==="velocity"?"X velocity (scaled)":"X position",l("y-label").textContent=E==="velocity"?"Y velocity (scaled)":"Y position"}function K(){const e=E==="source";l("canvas").classList.toggle("pannable",E==="replay"),l("source-panel").hidden=!e;for(const p of[".artboard",".caption",".inspector"])document.querySelector(p).hidden=e;e&&!Xt&&(Pr(l("source-panel")),Xt=!0),document.querySelectorAll("[data-mode]").forEach(p=>{p.setAttribute("aria-pressed",String(p.dataset.mode===E)),p.disabled=p.dataset.mode==="replay"&&!j&&!Me}),document.querySelectorAll("[data-tool]").forEach(p=>p.setAttribute("aria-pressed",String(p.dataset.tool===de))),l("tools").hidden=E!=="rest",l("editor-heading").hidden=!["rest","initial","velocity"].includes(E),l("initial-tools").hidden=E!=="initial",document.querySelectorAll("[data-initial-tool]").forEach(p=>p.setAttribute("aria-pressed",String(p.dataset.initialTool==="pin"===Fe))),l("cancel-face").hidden=!ae.length,l("mesh-panel").hidden=E==="replay",l("remove").hidden=l("clear").hidden=E!=="rest",l("remove").disabled=J<0,l("pin-label").hidden=E==="replay",l("drag-scale-label").hidden=E!=="initial",l("velocity-multiplier-label").hidden=E!=="velocity";for(const[p,d]of[["drag-scale",v.dragScale??1],["velocity-multiplier",v.velocityMultiplier??1]])l(p).value=Math.log2(d),l(p+"-value").textContent=d+"×",l(p).setAttribute("aria-valuetext",d+"×");const t=Oe*(v.velocityMultiplier??1);l("velocity-multiplier-note").textContent="A vector of length 1 (vertex to canvas edge) corresponds to "+t+" units/s. Shorter arrows use a logarithmic scale.",l("pin").disabled=J<0,l("pin").checked=v.pinned.includes(J),l("vertex").replaceChildren(...v.rest.map((p,d)=>tt("Vertex "+(d+1),d))),l("vertex").value=J,l("vertex").disabled=E==="replay"||!v.rest.length,En(),l("size").textContent=v.rest.length+" vertices · "+v.triangles.length+" triangles";let n=Gt[E]??"";E==="rest"&&de!=="move"&&(n=Gt[de]),E==="rest"&&de==="face"&&ae.length&&(n="Choose corner "+(ae.length+1)+" of 3. Press Escape to cancel."),E==="initial"&&Fe&&(n="Click a vertex to pin or unpin it at its initial position."),l("hint").textContent=n;for(const p of Object.keys(xn))l("param-"+p).value=v.params[p];l("density-value").value=String(v.params.density),l("param-collision").checked=v.params.collision;const r=v.params.selfCollision??v.params.collision;l("param-selfCollision").checked=r,l("collision-parameters").hidden=!v.params.collision&&!r,l("param-groundY").parentElement.hidden=!v.params.collision;const{young:a,poisson:i,logPenalty:o="square-of-trace"}=v.params,c=a/(2*(1+i));l("log-penalty").value=o,l("log-formula").innerHTML=zr[o],l("mu-value").value=Te(c),l("lambda-row").hidden=o==="squared-strain-log",l("lambda-value").value=Te(2*c*i/(1-2*i)),l("backend").value=v.backend;const s=j?.parity;l("parity-status").hidden=!s,s&&(l("parity-status").textContent=s.message||(s.equal?"Both solver traces match.":"The solver traces differ."),l("parity-status").classList.toggle("mismatch",!s.equal)),l("run-header").disabled=l("run").disabled=!!ie,l("cancel").hidden=!ie,l("replay-panel").hidden=E!=="replay"||!j,E==="replay"&&j&&Ge(),oe.draw()}function Ge(){const e=ct(),t=be(),n=$r(),r=e&&e===j.failure,[a,i]=Je(),[o,c]=Re(),s=Ue();if(l("newton-controls").hidden=l("trace-controls").hidden=!t.length,l("newton-only").setAttribute("aria-pressed",String(!me)),l("newton-lines").setAttribute("aria-pressed",String(me)),l("trial-key").hidden=l("iteration-label").hidden=l("trial-label").hidden=!me,t.length){nn(l("newton-window"),a,i,t.length-1,Vr,"Newton update");const g=l("highlight");g.min=o,g.max=c,g.value=s,g.disabled=o===c;const w=s?"After update "+s:"0 · Starting mesh";l("highlight-value").textContent=w,g.setAttribute("aria-valuetext",w)}const p=We(),d=new Set(p.map(([g])=>g)),b=p.filter(([g])=>g===q).map(([,g])=>g);l("step").max=j.steps.length+(j.failure?1:0),l("step").value=ee,l("step-value").textContent=r?"Failed step "+ee:ee+" / "+j.steps.length,l("time").textContent=r?"Attempt at "+Te(ee*v.params.dt)+" s":"t = "+Te(ee*v.params.dt)+" s",l("iteration").replaceChildren(tt("No trial selected",-1),...t.flatMap((g,w)=>w>=a&&w<=i&&(!Y||d.has(w))?[tt("Iteration "+(w+1),w)]:[])),l("iteration").disabled=!t.length,l("iteration").value=n?q:-1,l("trial").replaceChildren(...(n?b:[]).map(g=>tt(g+1+" · α "+Te(n.trials[g].alpha),g))),l("trial").value=G,l("trial").disabled=!n?.trials.length,l("trace-play").disabled=me?!p.length:c===o,ke!=="trace"&&(l("trace-play").textContent=me?"Play search":"Play Newton steps"),l("play").disabled=!j.steps.length,Cn(l("search-line"),n,G,g=>{ne(),Ce(q,g)},v.params.armijo,g=>!Y||b.includes(g)),Dn(l("convergence"),e,{range:Y,iteration:q,trial:G,detail:te,newtonRange:[a,i],lineSteps:me,highlight:s,highlightMax:c},Ur,(g,w)=>{ne(),Ce(g,w)}),l("trace-hint").textContent=r?e.reason:e?t.length+(t.length===1?" Newton iteration":" Newton iterations"):"Initial positions and velocities";const y=n?.trials[G];l("trace-summary").textContent=y?[y.accepted?"Accepted":"Rejected",y.reason,"α = "+Te(y.alpha),...Number.isFinite(y.energy)?["Energy "+Te(y.energy)]:[]].filter(Boolean).join(" · "):n?"Direction computed at the Newton iterate.":""}function Sn(e,t,n=!1){const r=E==="velocity"?Ve:1e5;if(e<0||!t.every(a=>Number.isFinite(a)&&Math.abs(a)<=r)){ve("Enter values between −"+r+" and "+r+".");return}if(E==="rest"&&(v.rest[e].every((i,o)=>i===v.initial[e][o])&&(v.initial[e]=[...t]),St(v,"initial",e)),!(E==="velocity"&&v.pinned.includes(e))){if(n&&["initial","velocity"].includes(E))try{er(v,E,e,t)}catch(a){ve(a.message);return}else E!=="rest"&&St(v,E,e),wn()[e]=t;ge(),En(),l("replay-panel").hidden=!0,oe.draw()}}function Tn(e){ge(),v.pinned.includes(e)?v.pinned=v.pinned.filter(t=>t!==e):(v.pinned.push(e),v.velocities[e]=[0,0],St(v,"velocity",e))}function An(e){J=e.get(J)??Math.min(J,v.rest.length-1),ae=[]}function Jr(e,t,n="pick"){if(e>=0&&(J=e),n==="pin")Tn(e);else if(n==="pick"&&E==="rest")try{if((de==="add"||de==="face")&&e<0&&t.some(r=>Math.abs(r)>1e5))throw Error("Vertices must lie within ±100000 on both axes.");if(de==="add"&&e<0){if(v.rest.length>=24)throw Error("A scene supports up to 24 vertices.");ge(),J=vn(v,t.map(r=>+r.toFixed(5)))}else if(de==="face"){const r=e>=0?e:t.map(i=>+i.toFixed(5));if(ae.some(i=>Array.isArray(r)?Array.isArray(i)&&i.every((o,c)=>o===r[c]):i===r))throw Error("Choose a different corner.");if(ae.length===2){const i=Lr(v,[...ae,r]);ge(),J=i.at(-1),ae=[]}else ae.push(r)}else if(de==="remove-face"){const r=Rr(v,t);if(r<0)throw Error("Click inside a triangle.");ge(),An(Dr(v,r))}}catch(r){ve(r.message)}K(),$()}const oe=Or(l("canvas"),Br,Jr,(e,t)=>Sn(e,t,!0),()=>{K(),$()});function Tt(e){ee!==e&&(Y=we=pe=null),ee=e,q=G=0,te=!1,Ge(),oe.draw(),$()}function Ce(e,t){Y&&!We().some(([n,r])=>n===e&&r===t)||(q=e,G=t,te=!0,Ge(),oe.draw(),$())}function Wr(e){if(ne(),e==="replay"&&!j&&Me){Ft({step:ee,iteration:q,trial:G,detail:te,range:Y,lineSteps:me,newtonRange:we,highlight:pe,camera:oe.getCamera()});return}const t=E==="source";E=e,!t&&e!=="source"&&(ae=[]),K(),!t&&e!=="source"&&oe.fit(),$()}for(const e of document.querySelectorAll("[data-mode]"))e.onclick=()=>Wr(e.dataset.mode);for(const e of document.querySelectorAll("[data-initial-tool]"))e.onclick=()=>{Fe=e.dataset.initialTool==="pin",K(),$()};function kn(){ae=[],K(),$()}l("cancel-face").onclick=kn;window.addEventListener("keydown",e=>{e.key==="Escape"&&ae.length&&kn()});for(const e of document.querySelectorAll("[data-tool]"))e.onclick=()=>{de=e.dataset.tool,ae=[],K(),$()};l("vertex").onchange=()=>{J=Number(l("vertex").value),K(),$()};for(const e of["x","y"])l(e).onchange=()=>{const t=[l("x").valueAsNumber,l("y").valueAsNumber];Sn(J,t),K(),$()};l("pin").onchange=()=>{J<0||(Tn(J),K(),$())};l("remove").onclick=()=>{J<0||(ge(),An(_n(v,[J])),K(),$())};l("clear").onclick=()=>{if(!(v.rest.length&&!window.confirm("Clear every vertex and triangle in this scene?"))){ge();for(const e of["rest","initial","velocities","triangles","pinned"])v[e]=[];delete v.dragData,J=-1,ae=[],de="face",K(),$()}};for(const[e,t]of Object.entries(xn)){const n=document.createElement("label"),r=document.createElement("input");r.id="param-"+e,r.type="number",r.step=["steps","maxNewton","maxTrials"].includes(e)?"1":"any";const a=gn[e];a&&(r.min=a[0],r.max=a[1]),n.append(t,r);let i="parameters";["young","poisson"].includes(e)&&(i="material-parameters"),e==="gravity"&&(i="physics-parameters"),["groundY","dHat","kappa"].includes(e)&&(i="collision-parameters"),l(i).append(n),r.onchange=()=>{if(!r.checkValidity()||!Number.isFinite(r.valueAsNumber)){r.reportValidity(),r.value=v.params[e];return}ge(),v.params[e]=r.valueAsNumber,K(),$()}}l("log-penalty").onchange=()=>{ge();const e=l("log-penalty").value;e==="square-of-trace"?delete v.params.logPenalty:v.params.logPenalty=e,K(),$()};l("backend").onchange=()=>{ge(),v.backend=l("backend").value,K(),$()};for(const[e,t]of[["drag-scale",tr],["velocity-multiplier",nr]])l(e).oninput=()=>{try{t(v,2**l(e).valueAsNumber),ge()}catch(n){ve(n.message)}K(),$()};for(const e of["collision","selfCollision"])l("param-"+e).onchange=()=>{ge(),v.params.collision=l("param-collision").checked,v.params.selfCollision=l("param-selfCollision").checked,K(),$()};l("fit").onclick=()=>{oe.fit(),$()};l("zoom-in").onclick=()=>{oe.zoom(.8),$()};l("zoom-out").onclick=()=>{oe.zoom(1.25),$()};l("settings").ontoggle=()=>{v&&$()};l("step").oninput=()=>{ne(),Tt(Number(l("step").value))};for(const[e,t]of[["newton-only",!1],["newton-lines",!0]])l(e).onclick=()=>{if(ne(),me=t,t&&!te){const n=We()[0];n&&([q,G]=n),te=!!n}Pe()};l("highlight").oninput=()=>{ne(),pe=fe(l("highlight").valueAsNumber,...Re()),Pe()};l("iteration").onchange=()=>{ne();const e=Number(l("iteration").value);e<0?(te=!1,Pe()):Ce(e,We().find(([t])=>t===e)?.[1]??0)};l("trial").onchange=()=>{ne(),Ce(q,Number(l("trial").value))};l("play").onclick=()=>{const e=ke==="steps";ne(),!e&&(ee>=j.steps.length&&Tt(0),ke="steps",l("play").textContent="Pause steps",$e=setInterval(()=>{if(ee>=j.steps.length){ne();return}Tt(ee+1)},120))};l("trace-play").onclick=()=>{const e=ke==="trace";if(ne(),e)return;if(!me){const[r,a]=Re();pe=Ue()>=a?r:Ue(),ke="trace",l("trace-play").textContent="Pause Newton steps",Pe(),$e=setInterval(()=>{if(pe>=a)return ne();pe++,Pe()},480);return}const t=We();if(!t.length)return;let n=te?t.findIndex(([r,a])=>r===q&&a===G):-1;(n<0||n===t.length-1)&&(n=0,pe=t[n][0],Ce(...t[n])),ke="trace",l("trace-play").textContent="Pause search",$e=setInterval(()=>{if(++n>=t.length)return ne();pe=t[n][0],Ce(...t[n])},480)};async function Ft(e=null){ne(),l("share-status").textContent="",ie?.cancel(),j=null,Y=we=pe=null,Me=!1,ee=q=G=0,te=!1,(E==="replay"||E==="source")&&(E="initial");let t;try{t=jr(v,a=>{ie===t&&ve("Solving step "+a+" / "+v.params.steps+"…")}),ie=t,ve("Running simulation…"),K();const n=await t.promise;if(ie!==t)return;if(j=n,E!=="source"&&(E="replay"),ee=fe(e?.step??(j.failure?j.steps.length+1:Math.min(1,j.steps.length)),0,j.steps.length+(j.failure?1:0)),q=fe(e?.iteration??0,0,Math.max(0,be().length-1)),G=fe(e?.trial??0,0,Math.max(0,(be()[q]?.trials.length??0)-1)),te=!!(e?.detail&&be().length),we=it(e?.newtonRange,be().length),be().length){const a=fe(q,...Je());a!==q&&(G=0),q=a;const i=te&&e?.lineSteps===void 0?q+ +!!be()[q].trials[G]?.accepted:null,o=Number.isSafeInteger(e?.highlight)?e.highlight:i;pe=o===null?null:fe(o,...Re())}const r=It();if(Y=it(e?.range,r.length),te&&Y){const a=r.findIndex(([i,o])=>i===q&&o===G);[q,G]=r[fe(a,...Y)]}ve(j.failure?"Stopped at step "+j.failure.step+" · "+j.failure.reason:j.steps.length+(j.steps.length===1?" step completed.":" steps completed.")),!oe.restoreCamera(e?.camera)&&E!=="source"&&oe.fit(),$()}catch(n){if(t&&ie!==t)return;ve(n.message||String(n))}finally{(!t||ie===t)&&(ie=null,K())}}l("run-header").onclick=l("run").onclick=()=>Ft();l("cancel").onclick=()=>{ie?.cancel(),ie=null,ve("Run cancelled."),K(),$()};async function Yt(e,t){try{await navigator.clipboard.writeText(e),l("share-status").textContent=t}catch{window.prompt("Copy this scene link",e)}}l("share").onclick=()=>{l("share-status").textContent="";const e=$();if(j||Me)return Yt(e,"Scene link copied.");l("share-reason").textContent=ie?"The simulation is still running. You can wait for the results or copy a link to the current inputs.":"These inputs have no matching simulation results. Run the simulation first, or copy a draft link.",l("copy-draft").onclick=()=>{l("share-warning").close(),Yt(e,"Draft link copied.")},l("share-warning").showModal()};function Mn(){ne(),l("share-warning").close(),ie?.cancel(),ie=null,j=null;const e=cr();v=e.scene;const t=e.view??{};l("share-status").textContent=t.savedReplay===!1&&t.mode!=="replay"?"This scene has no saved run. Select Run simulation to see its results.":"",Me=t.savedReplay===!0,E=qr.includes(t.mode)&&t.mode!=="replay"?t.mode:"rest",J=v.rest.length?fe(t.selected??0,0,v.rest.length-1):-1,de=Hr.includes(t.tool)?t.tool:"move",Fe=t.initialPin===!0,ee=t.step,q=t.iteration,G=t.trial,te=!!t.detail,me=t.lineSteps===!0||t.lineSteps===void 0&&!!(t.detail||t.range),we=Array.isArray(t.newtonRange)?t.newtonRange:null,pe=Number.isSafeInteger(t.highlight)?t.highlight:null,Y=Array.isArray(t.range)?t.range:null,ae=Array.isArray(t.picks)&&["rest","source"].includes(E)&&de==="face"?t.picks.filter(n=>Array.isArray(n)?n.length===2&&n.every(r=>Number.isFinite(r)&&Math.abs(r)<=1e5):Number.isInteger(n)&&n>=0&&n<v.rest.length).slice(0,2):[],l("settings").open=t.settings===!0,K(),oe.restoreCamera(t.camera)||oe.fit(),ve(e.warning??""),location.hash||$(),t.mode==="replay"&&Ft(t)}let Kt;function Nn(){clearTimeout(Kt),Kt=setTimeout(Mn,0)}window.addEventListener("popstate",Nn);window.addEventListener("hashchange",Nn);Mn();
