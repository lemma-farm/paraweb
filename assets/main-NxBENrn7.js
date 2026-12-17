(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function n(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(r){if(r.ep)return;r.ep=!0;const a=n(r);fetch(r.href,a)}})();const Ce=448,Ve=Ce*4096,Pt=6,Jt=Math.log1p(Ce);function Gt([e,t],n,i,r,a){function o(l,s,p){return s===0?1/0:((s>0?p-Pt:Pt)-l)/s}return Math.max(0,Math.min(o(e,n,r),o(t,i,a)))}function Mn(e,t,n,i,r){const a=Math.hypot(...t);if(!a)return e;const o=t[0]/a,l=-t[1]/a,p=Math.log1p(Math.min(Ce,a/n))/Jt*Gt(e,o,l,i,r);return[e[0]+o*p,e[1]+l*p]}function In(e,t,n,i,r){const a=t[0]-e[0],o=t[1]-e[1],l=Math.hypot(a,o);if(!l)return[0,0];const s=a/l,p=o/l,c=Gt(e,s,p,i,r);if(!c)return[0,0];const b=Math.min(1,l/c),y=(b===1?Ce:Math.expm1(b*Jt))*n;return[s*y,-p*y]}const On="http://www.w3.org/2000/svg";function Q(e,t,n,i){const r=document.createElementNS(On,t);for(const[a,o]of Object.entries(n))r.setAttribute(a,o);return i!==void 0&&(r.textContent=i),e.append(r),r}function dt(e){return Number(e.toPrecision(3)).toString()}function Cn(e,t,n,i,r,a=()=>!0){if(e.replaceChildren(),e.hidden=!t?.trials.length,e.hidden)return;const o=document.createElement("figure"),l=document.createElement("figcaption");l.textContent="Incremental potential along the Newton direction",o.append(l),e.append(o);const s=Math.min(640,Math.max(300,o.clientWidth||640)),p=Q(o,"svg",{viewBox:`0 0 ${s} 148`,role:"group","aria-label":"Change in energy at each tested step length. Select a point to inspect the trial."}),c=t.trials,b=c.map(T=>Number.isFinite(T.energy)?T.energy-t.energy:null),y=b.filter(T=>T!==null),h=t.slope*r,E=Math.min(0,h,...y),O=Math.max(0,...y),x=T=>84+(s-110)*T,z=T=>O===E?80:108-55*(T-E)/(O-E);Q(p,"text",{x:4,y:40},"Δ energy"),Q(p,"line",{x1:x(0),y1:z(0),x2:x(1),y2:z(0),class:"axis"}),Q(p,"line",{x1:x(0),y1:z(0),x2:x(1),y2:z(h),class:"armijo-line"}),Q(p,"text",{x:x(1),y:40,"text-anchor":"end"},"Dashed line · Armijo threshold");for(const T of new Set([E,O]))Q(p,"text",{x:76,y:z(T)+3,"text-anchor":"end"},dt(T));b.includes(null)&&(Q(p,"text",{x:76,y:20,"text-anchor":"end"},"No energy"),Q(p,"line",{x1:x(0),y1:16,x2:x(1),y2:16,class:"blocked-line"})),Q(p,"line",{x1:x(0),y1:119,x2:x(1),y2:119,class:"axis"});for(const T of[0,.25,.5,.75,1])Q(p,"text",{x:x(T),y:133,"text-anchor":"middle"},String(T));Q(p,"text",{x:x(.5),y:146,"text-anchor":"middle"},"Step length α"),Q(p,"circle",{cx:x(0),cy:z(0),r:3,class:"start"}),c.forEach((T,C)=>{const F=b[C],f=T.accepted?"Accepted":"Rejected",g=`Trial ${C+1} · α ${dt(T.alpha)} · ${f} · ${T.reason}`+(F===null?"":` · Δ energy ${dt(F)}`),v=Q(p,"g",{transform:`translate(${x(T.alpha)}, ${F===null?16:z(F)})`,class:"trial-point",role:"button",tabindex:a(C)?0:-1,"aria-label":g,"aria-disabled":!a(C),"aria-pressed":C===n});Q(v,"title",{},g),Q(v,"circle",{r:10,fill:"transparent"}),C===n&&Q(v,"circle",{r:8,class:"selected-ring"}),T.accepted?Q(v,"circle",{r:4,class:"accepted-point"}):Q(v,"path",{d:"M -4 -4 L 4 4 M -4 4 L 4 -4",class:"rejected-point"}),a(C)&&(v.addEventListener("click",()=>i(C)),v.addEventListener("keydown",m=>{(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),i(C),e.querySelectorAll(".trial-point")[C]?.focus())}))})}function vt(e,t){return e.start.map((n,i)=>n.map((r,a)=>r+t*e.direction[i][a]))}function Kt(e,t){const n=e.iterations[t];if(n)return n.start;const i=e.iterations.at(-1);if(!i||e.converged)return e.positions;const r=i.trials.find(a=>a.accepted);return r?vt(i,r.alpha):i.start}function Rn(e,t,n){return[t,n+Number(e.iterations[n].trials.some(i=>i.accepted))]}function Pn(e,t,n,i,r,a){const o=[];let l=0;for(let s=t;s<=n;s++){const p=e.iterations[s],c=p.trials.find(O=>O.accepted),b=c?Kt(e,s+1):p.start,y=[];let h=c?.alpha??0;for(const[O,x]of p.trials.entries())i&&(!r||l>=r[0]&&l<=r[1])&&(y.push({points:vt(p,x.alpha),accepted:x.accepted,selected:a?.[0]===s&&a[1]===O}),h=Math.max(h,x.alpha)),l++;const E=h>(c?.alpha??0)?vt(p,h):null;o.push({start:p.start,end:b,extension:E,marks:y})}return o}const Zt=e=>Number(e.toPrecision(3)).toString(),et=(e,t,n)=>Math.min(n,Math.max(t,e));function ie(e,t,n={},i){const r=document.createElementNS("http://www.w3.org/2000/svg",t);for(const[a,o]of Object.entries(n))r.setAttribute(a,o);return i!==void 0&&(r.textContent=i),e.append(r),r}function Fn(e){e.classList.add("convergence"),e.innerHTML=`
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
    <p class="cv-note"></p>`}function Qt(e,t,n,i,r,a="Trial"){const[o,l]=e.querySelectorAll('input[type="range"]'),s=e.querySelector(".cv-slider");for(const[b,y]of[[o,t],[l,n]])b.max=i,b.value=y,b.disabled=i===0,b.setAttribute("aria-valuetext",`${a} ${y+1} of ${i+1}`);e.querySelector(".cv-values").textContent=`${t+1} – ${n+1} of ${i+1}`;const p=e.querySelector(".cv-track div");p.style.left=`${i?100*t/i:0}%`,p.style.right=`${i?100*(i-n)/i:0}%`;function c(b,y){o.value=b,l.value=y,(b!==t||y!==n)&&r(b,y)}o.oninput=()=>c(Math.min(Number(o.value),n),n),l.oninput=()=>c(t,Math.max(Number(l.value),t)),s.onpointerdown=b=>{if(b.target===o||b.target===l||!i)return;const y=e.querySelector(".cv-track").getBoundingClientRect(),h=et(Math.round(i*(b.clientX-y.x)/y.width),0,i);Math.abs(h-t)<Math.abs(h-n)||h<t?(o.focus(),c(h,n)):(l.focus(),c(t,h))}}function Ge(e,t,n,{lo:i,hi:r,selected:a,onSelect:o,gradient:l,lastIndex:s,labelOffset:p=1}){const c=document.createElement("figure");e.append(c);const b=document.createElement("figcaption");c.append(b);const y=n.filter(u=>Number.isFinite(u.value)),h=l&&y.length>1&&y.every(u=>u.value>0);b.textContent=t+(h?" · log scale":"");const E=Math.max(270,Math.min(780,e.clientWidth||460)),O=64,x=E-18,z=14,T=86,C=ie(c,"svg",{viewBox:`0 0 ${E} 126`,role:"group","aria-label":t}),F=s>r?x-28:x,f=u=>u>r?x:r===i?(O+F)/2:O+(F-O)*(u-i)/(r-i),g=y.map(u=>h?Math.log10(u.value):u.value),v=Math.min(...g),m=Math.max(...g),N=u=>v===m?(z+T)/2:T-(T-z)*((h?Math.log10(u):u)-v)/(m-v);for(const u of new Set(y.length?[Math.min(...y.map(A=>A.value)),Math.max(...y.map(A=>A.value))]:[])){const A=N(u);ie(C,"line",{x1:O,y1:A,x2:x,y2:A,class:"cv-grid"}),ie(C,"text",{x:O-6,y:A+3,"text-anchor":"end"},Zt(u))}for(const u of new Set([i,Math.round((i+r)/2),r]))ie(C,"text",{x:f(u),y:120,"text-anchor":"middle"},String(u+p));s>r&&ie(C,"text",{x:f(s),y:120,"text-anchor":"end"},"End"),a>=i&&a<=r&&ie(C,"line",{x1:f(a),y1:5,x2:f(a),y2:108,class:"cv-current"});const k=y.filter(u=>u.type!=="rejected");k.length>1&&ie(C,"polyline",{points:k.map(u=>`${f(u.index)},${N(u.value)}`).join(" "),class:"cv-path"}),n.some(u=>u.value===null)&&(ie(C,"line",{x1:O,x2:x,y1:102,y2:102,class:"cv-grid"}),ie(C,"text",{x:O-6,y:105,"text-anchor":"end"},"Unevaluated")),n.length||ie(C,"text",{x:O,y:52},"No gradient was evaluated in this range.");for(const u of n){const A=u.label+(u.value===null?" · not evaluated":` · ${u.value}`),H={transform:`translate(${f(u.index)},${u.value===null?102:N(u.value)})`,class:`cv-point cv-${u.type}`};u.row&&Object.assign(H,{role:"button",tabindex:"-1","aria-label":A,"data-ordinal":u.row.ordinal});const P=ie(C,"g",H);ie(P,"title",{},A),ie(P,"circle",{r:7,fill:"transparent"}),u.row?.ordinal===a&&ie(P,"circle",{r:6.5,class:"cv-ring"}),u.type==="rejected"?ie(P,"path",{d:"M -3 -3 L 3 3 M -3 3 L 3 -3",class:"cv-cross"}):u.type==="final"?ie(P,"path",{d:"M 0 -4 L 4 0 L 0 4 L -4 0 Z",class:"cv-diamond"}):ie(P,"circle",{r:3.3,class:"cv-dot"}),u.row&&(P.onclick=()=>o(u.row.iteration,u.row.trial),P.onkeydown=D=>{if(D.key!=="Enter"&&D.key!==" ")return;D.preventDefault(),P.onclick(),e.querySelectorAll("figure")[l?1:0]?.querySelector(`[data-ordinal="${u.row.ordinal}"]`)?.focus()})}const R=Array.from(C.querySelectorAll('[role="button"]'));(R.find(u=>Number(u.dataset.ordinal)===a)??R[0])?.setAttribute("tabindex","0"),C.onkeydown=u=>{if(u.key!=="ArrowLeft"&&u.key!=="ArrowRight")return;const A=R.indexOf(u.target);A<0||(u.preventDefault(),R[et(A+(u.key==="ArrowLeft"?-1:1),0,R.length-1)].focus())}}function Ln(e,t,n,i,r){if(e.querySelector(".cv-controls")||Fn(e),e.hidden=!t,!t)return;const a=e.querySelector(".cv-controls"),o=e.querySelector(".cv-charts"),l=e.querySelector(".cv-key"),s=e.querySelector(".cv-note");o.replaceChildren();const[p,c]=n.newtonRange;if(!n.lineSteps&&t.iterations.length){a.hidden=l.hidden=!0;const F=[],f=[];for(let v=p;v<=n.highlightMax;v++){const m=t.iterations[v],N=m?.energy??t.iterations[v-1]?.trials.find(w=>w.accepted)?.energy,k=m?.residual??t.residual,R=v===0?"Starting pose":"After Newton update "+v;Number.isFinite(N)&&F.push({index:v,value:N,type:"iterate",label:R}),Number.isFinite(k)&&f.push({index:v,value:k,type:"iterate",label:R})}const g={lo:p,hi:n.highlightMax,lastIndex:n.highlightMax,selected:n.highlight,labelOffset:0};Ge(o,"Incremental potential",F,g),Ge(o,"Free gradient ∞-norm",f,{...g,gradient:!0}),s.textContent="The horizontal axis counts accepted Newton updates. Step 0 is the starting mesh.";return}const b=[];for(const[F,f]of t.iterations.entries())if(!(F<p||F>c))for(const[g,v]of f.trials.entries())b.push({iteration:F,trial:g,attempt:v,it:f,ordinal:b.length});const y=b.length-1;if(a.hidden=l.hidden=!b.length,!b.length){s.textContent="No line-search trials."+(Number.isFinite(t.residual)?` Final gradient ∞-norm ${Zt(t.residual)}.`:"");return}const h=et(n.range?.[0]??0,0,y),E=et(n.range?.[1]??y,h,y);Qt(a,h,E,y,i);const O=n.detail?b.findIndex(F=>F.iteration===n.iteration&&F.trial===n.trial):-1,x=[],z=[];for(const F of b.slice(h,E+1)){const{ordinal:f,iteration:g,trial:v,it:m,attempt:N}=F,k=`Newton ${g+1} · trial ${v+1}`;v===0&&(x.push({index:f,row:F,type:"iterate",value:m.energy,label:`Newton ${g+1} · starting potential`}),z.push({index:f,row:F,type:"iterate",value:m.residual,label:`Newton ${g+1} · gradient ∞-norm`})),x.push({index:f,row:F,type:N.accepted?"accepted":"rejected",value:N.energy,label:`${k} · ${N.reason}`})}const T=E===y&&c===t.iterations.length-1&&Number.isFinite(t.residual);T&&z.push({index:E+1,type:"final",value:t.residual,label:"Step result · gradient ∞-norm"});const C={lo:h,hi:E,selected:O,onSelect:r,lastIndex:T?E+1:E};Ge(o,"Incremental potential",x,C),Ge(o,"Free gradient ∞-norm",z,{...C,gradient:!0}),s.textContent="Both charts number trials from the first visible Newton update. Gradients are sampled at Newton iterates and the step result."}var se=Uint8Array,he=Uint16Array,it=Uint32Array,rt=new se([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),at=new se([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),bt=new se([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),en=function(e,t){for(var n=new he(31),i=0;i<31;++i)n[i]=t+=1<<e[i-1];for(var r=new it(n[30]),i=1;i<30;++i)for(var a=n[i];a<n[i+1];++a)r[a]=a-n[i]<<5|i;return[n,r]},tn=en(rt,2),nn=tn[0],_t=tn[1];nn[28]=258,_t[258]=28;var rn=en(at,0),Dn=rn[0],Ft=rn[1],xt=new he(32768);for(var q=0;q<32768;++q){var Ee=(q&43690)>>>1|(q&21845)<<1;Ee=(Ee&52428)>>>2|(Ee&13107)<<2,Ee=(Ee&61680)>>>4|(Ee&3855)<<4,xt[q]=((Ee&65280)>>>8|(Ee&255)<<8)>>>1}var be=(function(e,t,n){for(var i=e.length,r=0,a=new he(t);r<i;++r)e[r]&&++a[e[r]-1];var o=new he(t);for(r=0;r<t;++r)o[r]=o[r-1]+a[r-1]<<1;var l;if(n){l=new he(1<<t);var s=15-t;for(r=0;r<i;++r)if(e[r])for(var p=r<<4|e[r],c=t-e[r],b=o[e[r]-1]++<<c,y=b|(1<<c)-1;b<=y;++b)l[xt[b]>>>s]=p}else for(l=new he(i),r=0;r<i;++r)e[r]&&(l[r]=xt[o[e[r]-1]++]>>>15-e[r]);return l}),Ae=new se(288);for(var q=0;q<144;++q)Ae[q]=8;for(var q=144;q<256;++q)Ae[q]=9;for(var q=256;q<280;++q)Ae[q]=7;for(var q=280;q<288;++q)Ae[q]=8;var Ue=new se(32);for(var q=0;q<32;++q)Ue[q]=5;var jn=be(Ae,9,0),zn=be(Ae,9,1),Hn=be(Ue,5,0),Un=be(Ue,5,1),pt=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},ge=function(e,t,n){var i=t/8|0;return(e[i]|e[i+1]<<8)>>(t&7)&n},ut=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},At=function(e){return(e+7)/8|0},an=function(e,t,n){(n==null||n>e.length)&&(n=e.length);var i=new(e.BYTES_PER_ELEMENT==2?he:e.BYTES_PER_ELEMENT==4?it:se)(n-t);return i.set(e.subarray(t,n)),i},Bn=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Te=function(e,t,n){var i=new Error(t||Bn[e]);if(i.code=e,Error.captureStackTrace&&Error.captureStackTrace(i,Te),!n)throw i;return i},Wn=function(e,t,n){var i=e.length;if(!i||n&&n.f&&!n.l)return t||new se(0);var r=!t||n,a=!n||n.i;n||(n={}),t||(t=new se(i*3));var o=function(de){var pe=t.length;if(de>pe){var we=new se(Math.max(pe*2,de));we.set(t),t=we}},l=n.f||0,s=n.p||0,p=n.b||0,c=n.l,b=n.d,y=n.m,h=n.n,E=i*8;do{if(!c){l=ge(e,s,1);var O=ge(e,s+1,3);if(s+=3,O)if(O==1)c=zn,b=Un,y=9,h=5;else if(O==2){var C=ge(e,s,31)+257,F=ge(e,s+10,15)+4,f=C+ge(e,s+5,31)+1;s+=14;for(var g=new se(f),v=new se(19),m=0;m<F;++m)v[bt[m]]=ge(e,s+m*3,7);s+=F*3;for(var N=pt(v),k=(1<<N)-1,R=be(v,N,1),m=0;m<f;){var w=R[ge(e,s,k)];s+=w&15;var x=w>>>4;if(x<16)g[m++]=x;else{var u=0,A=0;for(x==16?(A=3+ge(e,s,3),s+=2,u=g[m-1]):x==17?(A=3+ge(e,s,7),s+=3):x==18&&(A=11+ge(e,s,127),s+=7);A--;)g[m++]=u}}var H=g.subarray(0,C),P=g.subarray(C);y=pt(H),h=pt(P),c=be(H,y,1),b=be(P,h,1)}else Te(1);else{var x=At(s)+4,z=e[x-4]|e[x-3]<<8,T=x+z;if(T>i){a&&Te(0);break}r&&o(p+z),t.set(e.subarray(x,T),p),n.b=p+=z,n.p=s=T*8,n.f=l;continue}if(s>E){a&&Te(0);break}}r&&o(p+131072);for(var D=(1<<y)-1,K=(1<<h)-1,V=s;;V=s){var u=c[ut(e,s)&D],$=u>>>4;if(s+=u&15,s>E){a&&Te(0);break}if(u||Te(2),$<256)t[p++]=$;else if($==256){V=s,c=null;break}else{var M=$-254;if($>264){var m=$-257,I=rt[m];M=ge(e,s,(1<<I)-1)+nn[m],s+=I}var X=b[ut(e,s)&K],B=X>>>4;X||Te(3),s+=X&15;var P=Dn[B];if(B>3){var I=at[B];P+=ut(e,s)&(1<<I)-1,s+=I}if(s>E){a&&Te(0);break}r&&o(p+131072);for(var W=p+M;p<W;p+=4)t[p]=t[p-P],t[p+1]=t[p+1-P],t[p+2]=t[p+2-P],t[p+3]=t[p+3-P];p=W}}n.l=c,n.p=V,n.b=p,n.f=l,c&&(l=1,n.m=y,n.d=b,n.n=h)}while(!l);return p==t.length?t:an(t,0,p)},_e=function(e,t,n){n<<=t&7;var i=t/8|0;e[i]|=n,e[i+1]|=n>>>8},Fe=function(e,t,n){n<<=t&7;var i=t/8|0;e[i]|=n,e[i+1]|=n>>>8,e[i+2]|=n>>>16},ft=function(e,t){for(var n=[],i=0;i<e.length;++i)e[i]&&n.push({s:i,f:e[i]});var r=n.length,a=n.slice();if(!r)return[sn,0];if(r==1){var o=new se(n[0].s+1);return o[n[0].s]=1,[o,1]}n.sort(function(f,g){return f.f-g.f}),n.push({s:-1,f:25001});var l=n[0],s=n[1],p=0,c=1,b=2;for(n[0]={s:-1,f:l.f+s.f,l,r:s};c!=r-1;)l=n[n[p].f<n[b].f?p++:b++],s=n[p!=c&&n[p].f<n[b].f?p++:b++],n[c++]={s:-1,f:l.f+s.f,l,r:s};for(var y=a[0].s,i=1;i<r;++i)a[i].s>y&&(y=a[i].s);var h=new he(y+1),E=wt(n[c-1],h,0);if(E>t){var i=0,O=0,x=E-t,z=1<<x;for(a.sort(function(g,v){return h[v.s]-h[g.s]||g.f-v.f});i<r;++i){var T=a[i].s;if(h[T]>t)O+=z-(1<<E-h[T]),h[T]=t;else break}for(O>>>=x;O>0;){var C=a[i].s;h[C]<t?O-=1<<t-h[C]++-1:++i}for(;i>=0&&O;--i){var F=a[i].s;h[F]==t&&(--h[F],++O)}E=t}return[new se(h),E]},wt=function(e,t,n){return e.s==-1?Math.max(wt(e.l,t,n+1),wt(e.r,t,n+1)):t[e.s]=n},Lt=function(e){for(var t=e.length;t&&!e[--t];);for(var n=new he(++t),i=0,r=e[0],a=1,o=function(s){n[i++]=s},l=1;l<=t;++l)if(e[l]==r&&l!=t)++a;else{if(!r&&a>2){for(;a>138;a-=138)o(32754);a>2&&(o(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(o(r),--a;a>6;a-=6)o(8304);a>2&&(o(a-3<<5|8208),a=0)}for(;a--;)o(r);a=1,r=e[l]}return[n.subarray(0,i),t]},Le=function(e,t){for(var n=0,i=0;i<t.length;++i)n+=e[i]*t[i];return n},on=function(e,t,n){var i=n.length,r=At(t+2);e[r]=i&255,e[r+1]=i>>>8,e[r+2]=e[r]^255,e[r+3]=e[r+1]^255;for(var a=0;a<i;++a)e[r+a+4]=n[a];return(r+4+i)*8},Dt=function(e,t,n,i,r,a,o,l,s,p,c){_e(t,c++,n),++r[256];for(var b=ft(r,15),y=b[0],h=b[1],E=ft(a,15),O=E[0],x=E[1],z=Lt(y),T=z[0],C=z[1],F=Lt(O),f=F[0],g=F[1],v=new he(19),m=0;m<T.length;++m)v[T[m]&31]++;for(var m=0;m<f.length;++m)v[f[m]&31]++;for(var N=ft(v,7),k=N[0],R=N[1],w=19;w>4&&!k[bt[w-1]];--w);var u=p+5<<3,A=Le(r,Ae)+Le(a,Ue)+o,H=Le(r,y)+Le(a,O)+o+14+3*w+Le(v,k)+(2*v[16]+3*v[17]+7*v[18]);if(u<=A&&u<=H)return on(t,c,e.subarray(s,s+p));var P,D,K,V;if(_e(t,c,1+(H<A)),c+=2,H<A){P=be(y,h,0),D=y,K=be(O,x,0),V=O;var $=be(k,R,0);_e(t,c,C-257),_e(t,c+5,g-1),_e(t,c+10,w-4),c+=14;for(var m=0;m<w;++m)_e(t,c+3*m,k[bt[m]]);c+=3*w;for(var M=[T,f],I=0;I<2;++I)for(var X=M[I],m=0;m<X.length;++m){var B=X[m]&31;_e(t,c,$[B]),c+=k[B],B>15&&(_e(t,c,X[m]>>>5&127),c+=X[m]>>>12)}}else P=jn,D=Ae,K=Hn,V=Ue;for(var m=0;m<l;++m)if(i[m]>255){var B=i[m]>>>18&31;Fe(t,c,P[B+257]),c+=D[B+257],B>7&&(_e(t,c,i[m]>>>23&31),c+=rt[B]);var W=i[m]&31;Fe(t,c,K[W]),c+=V[W],W>3&&(Fe(t,c,i[m]>>>5&8191),c+=at[W])}else Fe(t,c,P[i[m]]),c+=D[i[m]];return Fe(t,c,P[256]),c+D[256]},qn=new it([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),sn=new se(0),Vn=function(e,t,n,i,r,a){var o=e.length,l=new se(i+o+5*(1+Math.ceil(o/7e3))+r),s=l.subarray(i,l.length-r),p=0;if(!t||o<8)for(var c=0;c<=o;c+=65535){var b=c+65535;b>=o&&(s[p>>3]=a),p=on(s,p+1,e.subarray(c,b))}else{for(var y=qn[t-1],h=y>>>13,E=y&8191,O=(1<<n)-1,x=new he(32768),z=new he(O+1),T=Math.ceil(n/3),C=2*T,F=function(ct){return(e[ct]^e[ct+1]<<T^e[ct+2]<<C)&O},f=new it(25e3),g=new he(288),v=new he(32),m=0,N=0,c=0,k=0,R=0,w=0;c<o;++c){var u=F(c),A=c&32767,H=z[u];if(x[A]=H,z[u]=A,R<=c){var P=o-c;if((m>7e3||k>24576)&&P>423){p=Dt(e,s,0,f,g,v,N,k,w,c-w,p),k=m=N=0,w=c;for(var D=0;D<286;++D)g[D]=0;for(var D=0;D<30;++D)v[D]=0}var K=2,V=0,$=E,M=A-H&32767;if(P>2&&u==F(c-M))for(var I=Math.min(h,P)-1,X=Math.min(32767,c),B=Math.min(258,P);M<=X&&--$&&A!=H;){if(e[c+K]==e[c+K-M]){for(var W=0;W<B&&e[c+W]==e[c+W-M];++W);if(W>K){if(K=W,V=M,W>I)break;for(var de=Math.min(M,W-2),pe=0,D=0;D<de;++D){var we=c-M+D+32768&32767,Nn=x[we],Ot=we-Nn+32768&32767;Ot>pe&&(pe=Ot,H=we)}}}A=H,H=x[A],M+=A-H+32768&32767}if(V){f[k++]=268435456|_t[K]<<18|Ft[V];var Ct=_t[K]&31,Rt=Ft[V]&31;N+=rt[Ct]+at[Rt],++g[257+Ct],++v[Rt],R=c+K,++m}else f[k++]=e[c],++g[e[c]]}}p=Dt(e,s,a,f,g,v,N,k,w,c-w,p)}return an(l,0,i+At(p)+r)},$n=function(e,t,n,i,r){return Vn(e,t.level==null?6:t.level,t.mem==null?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):12+t.mem,n,i,!0)};function Xn(e,t){return $n(e,{},0,0)}function ln(e,t){return Wn(e,t)}var Yn=typeof TextDecoder<"u"&&new TextDecoder,Jn=0;try{Yn.decode(sn,{stream:!0}),Jn=1}catch{}const St=["initial","velocity"],Ke=32768,Gn=1e5;function kt(e){const t=e&127,n=t>>3,i=t&7;if(!Number.isInteger(e)||e<0||e>255||t===127)throw Error("Invalid E4M3 value.");const r=n===0?i/512:(1+i/8)*2**(n-7);return e&128?-r:r}const ht=Array.from({length:127},(e,t)=>kt(t));function cn(e){const t=Math.abs(e);if(!Number.isFinite(e)||t>448)throw Error("Increase the global multiplier to reach this value.");let n=0,i=126;for(;n<i;){const r=n+i>>1;ht[r]<t?n=r+1:i=r}if(n){const r=(ht[n-1]+ht[n])/2;(t<r||t===r&&n&1)&&n--}return n|(e<0||Object.is(e,-0)?128:0)}function Kn([e,t],n){const i=Math.min(Ce,Math.hypot(e,t)/n),r=Math.abs(e),a=Math.abs(t),o=r+a?Math.round(64*a/(r+a)):0,l=e<0?t<0?128+o:128-o:t<0?256-o:o;return[cn(i),l%256,"polar"]}function Zn([e,t],n){if(e>126||!Number.isInteger(t)||t<0||t>255)throw Error("Invalid velocity speed or direction.");const i=kt(e)*n,r=t%64,a=64-r,o=Math.sqrt(a*a+r*r),[l,s]=[[a,r],[-r,a],[-a,-r],[r,-a]][t>>6];return[l/o*i||0,s/o*i||0]}function $e(e,t,n,i,r){const a=t==="velocity"&&i.length===3&&i[2]==="polar";if(!St.includes(t)||!Number.isInteger(n)||n<0||n>=e.rest.length||i.length!==2&&!a)throw Error("Invalid packed node vector.");const o=a?Zn(i,r):i.map((s,p)=>{const c=kt(s)*r;return t==="initial"?e.rest[n][p]+c:c}),l=t==="velocity"?Ve:Gn;if(o.some(s=>!Number.isFinite(s)||Math.abs(s)>l))throw Error("This multiplier puts a node or velocity outside the editor range.");return o}function ot(e,t){return t==="initial"?e.initial:e.velocities}function Qn(e,t,n,i){const r=(t==="velocity"?e.velocityMultiplier:e.dragScale)??1,a=t==="velocity"?Kn(i,r):i.map((l,s)=>cn((l-e.rest[n][s])/r)),o=$e(e,t,n,a,r);e.dragData??={},(e.dragData[t]??={})[n]=a,ot(e,t)[n]=o}function Et(e,t,n){const i=e.dragData?.[t];i&&(delete i[n],Object.keys(i).length||delete e.dragData[t],Object.keys(e.dragData).length||delete e.dragData)}function tt(e){if(!Number.isFinite(e)||e<2**-12||e>2**12)throw Error("Invalid drag multiplier.")}function ei(e,t){tt(t);const n=[];for(const[i,r]of Object.entries(e.dragData?.initial??{}))n.push(["initial",+i,$e(e,"initial",+i,r,t)]);for(const[i,r,a]of n)ot(e,i)[r]=a;e.dragScale=t}function ti(e,t){tt(t);const n=e.velocityMultiplier??1,i=e.velocities.map((r,a)=>{const o=e.dragData?.velocity?.[a];if(o)return $e(e,"velocity",a,o,t);const l=r.map(s=>s*(t/n));if(l.some(s=>!Number.isFinite(s)||Math.abs(s)>Ve))throw Error("This multiplier puts a velocity outside the editor range.");return l});e.velocities=i,e.velocityMultiplier=t}const dn=["mode","step","iteration","trial","detail","selected","tool","picks","camera","settings","range","savedReplay","initialPin","lineSteps","newtonRange","highlight"],pn=["dt","steps","young","poisson","density","gravity","groundY","dHat","kappa","maxNewton","tolerance","collision","armijo","shrink","maxTrials"],He=(e,t)=>JSON.stringify(e)===JSON.stringify(t),un=(e,t)=>e.rest.length===t.rest.length?t.velocities:e.rest.map(()=>[0,0]);function jt(e,t,n){const i=[];return n.forEach((r,a)=>{e[r]!==void 0&&!He(e[r],t[r])&&i.push(a,e[r])}),i}function zt(e,t,n){const i={...t};if(!Array.isArray(e)||e.length%2)throw Error("Invalid settings.");for(let r=0;r<e.length;r+=2){const a=e[r];if(!Number.isInteger(a)||a<0||a>=n.length)throw Error("Unknown setting.");i[n[a]]=e[r+1]}return i}function Ht(e,t,n){const i=[];return e.forEach((r,a)=>{!n?.[a]&&!He(r,t[a])&&i.push(a,...r)}),i}function Ut(e,t){const n=t.map(i=>[...i]);if(!Array.isArray(e)||e.length%3)throw Error("Invalid coordinate edits.");for(let i=0;i<e.length;i+=3){const r=e[i];if(!Number.isInteger(r)||r<0||r>=n.length)throw Error("Invalid node index.");n[r]=[e[i+1],e[i+2]]}return n}function ni(e,t,n,i){const r={};e.backend!==n.backend&&(r.b=e.backend),He(e.rest,n.rest)||(r.r=e.rest),He(e.triangles,n.triangles)||(r.t=e.triangles),e.pinned.length&&(r.p=e.pinned),e.dragScale!==void 0&&(r.s=e.dragScale),e.velocityMultiplier!==void 0&&(r.m=e.velocityMultiplier);for(const[b,y]of[["i",Ht(e.initial,e.rest,e.dragData?.initial)],["v",Ht(e.velocities,un(e,n),e.dragData?.velocity)],["c",jt(e.params,n.params,pn)],["w",jt(t,i,dn)]])y.length&&(r[b]=y);const a=new TextEncoder().encode(JSON.stringify(r)),o=[];for(const[b,y]of St.entries())for(const[h,E]of Object.entries(e.dragData?.[y]??{})){const O=$e(e,y,+h,E,(y==="velocity"?e.velocityMultiplier:e.dragScale)??1);if(!He(O,ot(e,y)[h]))throw Error("Drag values differ from their stored coordinates.");const x=E[2]==="polar"?64:0;o.push(b<<7|x|Number(h),E[0],E[1])}if(a.length+o.length+2>Ke)throw Error("This scene exceeds the share-link size limit.");const l=Uint8Array.from([a.length&255,a.length>>8,...a,...o]),s=Xn(l),p=s.length<l.length,c=p?s:l;return"#ipc3="+(p?"01":"00")+Array.from(c,b=>b.toString(16).padStart(2,"0")).join("")}function ii(e,t,n){if(e.length>2*(Ke+1)||!/^(?:[\da-f]{2})+$/i.test(e))throw Error("Invalid hexadecimal scene link.");const i=Uint8Array.from(e.match(/../g),s=>parseInt(s,16));if(i[0]>1)throw Error("Unknown compression method.");const r=i[0]===0?i.subarray(1):ln(i.subarray(1),new Uint8Array(Ke+1));if(r.length<2||r.length>Ke)throw Error("Invalid scene length.");const a=2+r[0]+256*r[1];if(a>r.length||(r.length-a)%3)throw Error("Incomplete packed scene.");const o=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(r.subarray(2,a))),l={...t,backend:o.b??t.backend,rest:o.r??t.rest,triangles:o.t??t.triangles,pinned:o.p??[],params:zt(o.c??[],t.params,pn)};if(!Array.isArray(l.rest)||l.rest.length>24)throw Error("Invalid rest mesh.");l.initial=Ut(o.i??[],l.rest),l.velocities=Ut(o.v??[],un(l,t)),o.s!==void 0&&(tt(o.s),l.dragScale=o.s),o.m!==void 0&&(tt(o.m),l.velocityMultiplier=o.m);for(let s=a;s<r.length;s+=3){const p=St[r[s]>>7],c=r[s]&63,b=[r[s+1],r[s+2]];r[s]&64&&b.push("polar");const y=$e(l,p,c,b,(p==="velocity"?l.velocityMultiplier:l.dragScale)??1);l.dragData??={};const h=l.dragData[p]??={};if(h[c])throw Error("Duplicate packed node vector.");h[c]=b,ot(l,p)[c]=y}return{scene:l,view:zt(o.w??[],n,dn)}}const Bt="#ipc2=",Wt="#ipc1=",ri=["polyfem","polyfem-js","polyfem-compare","wasm","js","compare"],mt=32*1024,ai=["rest","initial","velocity","replay","source"],fn={dt:[1e-4,.2],steps:[1,120],young:[.01,1e5],poisson:[0,.49],density:[.01,1e3],gravity:[0,100],groundY:[-100,100],dHat:[.001,2],kappa:[.001,1e6],maxNewton:[1,50],tolerance:[1e-10,.1],armijo:[1e-6,.25],shrink:[.1,.9],maxTrials:[1,40]};function Nt(){const e=[[-.64,.14],[.47,.22],[.36,1.03],[-.58,.93]];return{backend:"polyfem",rest:e,initial:e.map(t=>t.slice()),velocities:[[.55,-6],[.35,-6.4],[.35,-6.4],[.55,-6]],triangles:[[0,1,2],[0,2,3]],pinned:[],params:{dt:.025,steps:45,young:90,poisson:.3,density:1,gravity:9.81,groundY:0,dHat:.08,kappa:200,maxNewton:35,tolerance:1e-6,collision:!0,armijo:1e-4,shrink:.5,maxTrials:40}}}function oi(){const e=Nt();return e.params.gravity=0,e}function Ze(){return{mode:"rest",step:0,iteration:0,trial:0,detail:!1}}function si(e){if(!ri.includes(e.backend))throw new Error("Unknown solver backend.");const t=e.rest?.length;for(const i of[e.rest,e.initial,e.velocities]){const r=i===e.velocities?Ve:1e5;if(!Array.isArray(i)||i.length!==t||t>24||!i.every(a=>Array.isArray(a)&&a.length===2&&a.every(o=>Number.isFinite(o)&&Math.abs(o)<=r)))throw new Error("Invalid node coordinates or velocities.")}const n=i=>Number.isInteger(i)&&i>=0&&i<t;if(!Array.isArray(e.triangles)||e.triangles.length>40||!e.triangles.every(i=>Array.isArray(i)&&i.length===3&&i.every(n))||!Array.isArray(e.pinned)||!e.pinned.every(n))throw new Error("Invalid triangle or fixed-node index.");for(const[i,[r,a]]of Object.entries(fn)){const o=e.params?.[i];if(!Number.isFinite(o)||o<r||o>a||["steps","maxNewton","maxTrials"].includes(i)&&!Number.isInteger(o))throw new Error(`Invalid parameter ${i}.`)}if(typeof e.params.collision!="boolean")throw new Error("Invalid collision setting.")}function hn(e,t){const n=e.backend===void 0?{...e,backend:"js"}:e;return ni(n,t,Nt(),Ze())}function li(e=location.hash){const t={scene:oi(),view:Ze()};if(!e)return t;try{let n,i;if(e.startsWith("#ipc3="))({scene:n,view:i}=ii(e.slice(6),Nt(),Ze()));else{const r=e.startsWith(Wt);if(!r&&!e.startsWith(Bt))throw new Error("Unknown link version.");const a=e.slice(r?Wt.length:Bt.length);if(a.length>mt*1.4||!/^[a-zA-Z0-9_-]+$/.test(a))throw new Error("Invalid link encoding.");const o=Uint8Array.from(atob(a.replaceAll("-","+").replaceAll("_","/")),s=>s.charCodeAt(0)),l=ln(o,new Uint8Array(mt+1));if(l.length>mt)throw new Error("Scene exceeds the size limit.");({scene:n,view:i}=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(l))),r&&n.backend===void 0&&(n.backend="js")}for(const r of["armijo","shrink","maxTrials"])n.params[r]===void 0&&(n.params[r]=t.scene.params[r]);if(si(n),!i||!ai.includes(i.mode))throw new Error("Invalid editor or replay mode.");for(const r of["step","iteration","trial"])if(!Number.isSafeInteger(i[r])||i[r]<0)throw new Error("Invalid replay selection.");return{scene:n,view:{...Ze(),...i}}}catch(n){return{...t,warning:`Could not open this scene. ${n.message}`}}}let Ne,ke,De=12,qt=0;function mn(){if(clearTimeout(Ne),Ne=void 0,!ke)return;const e=performance.now();if(De=Math.min(12,De+(e-qt)/400),qt=e,De<1){Ne=setTimeout(mn,Math.ceil((1-De)*400));return}location.href!==ke&&(history.replaceState(null,"",ke),De-=1),ke=void 0}function ci(e,t){const n=new URL(location.href);return n.hash=hn(e,t),ke=n.href,Ne||mn(),n.href}if(typeof window<"u"){let e=function(){clearTimeout(Ne),Ne=void 0,ke=void 0};window.addEventListener("popstate",e),window.addEventListener("hashchange",e)}const di="76205bfd1247570abbb9e552347b8b44cc62b0b2",pi=[{id:"clamped-triangle",scene:{backend:"polyfem",rest:[[0,0],[1,0],[.5,1]],initial:[[0,0],[1,0],[.5,1]],velocities:[[0,0],[0,0],[.7,-2.5]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.5,1]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.5164334085778781,.9495342947979925]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.5308636477128545,.9189958618135469]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.5425333113514621,.9106350348790093]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.5508994076656185,.9215278384914645]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.5556533852270572,.9454756427039739]],acceptedAlphas:[1,1]},{step:6,time:.15000000000000002,positions:[[0,0],[1,0],[.5567256499323121,.9751924498613211]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[0,0],[1,0],[.5542752426393407,1.0040032297637047]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[0,0],[1,0],[.5486662110701797,1.0268599995780476]],acceptedAlphas:[1,1]}]},{id:"ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-2],[0,-2],[0,-2]],triangles:[[0,1,2]],pinned:[],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,.09999999999999999],[1,.1],[.5,1.0999999999999999]],acceptedAlphas:[1]},{step:2,time:.05,positions:[[-.0010950758939831371,.06978226835676596],[1.0010950758939832,.06978226835676596],[.5,1.0535317764075693]],acceptedAlphas:[1,1,1,1,1,1]},{step:3,time:.07500000000000001,positions:[[-.004876736124353086,.06720988908934754],[1.0048767361243531,.06720988908934754],[.5,1.0178317204504754]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[-.011040261579096418,.07159374182091813],[1.0110402615790963,.07159374182091813],[.5,.9978430952884986]],acceptedAlphas:[1,1,1,1]},{step:5,time:.125,positions:[[-.017424818806790462,.07446949968346098],[1.0174248188067905,.07446949968346098],[.5,.9940097527507415]],acceptedAlphas:[1,1,1,1]},{step:6,time:.15000000000000002,positions:[[-.0214250355613755,.07538202246638055],[1.0214250355613754,.07538202246638055],[.5,1.0033347503815755]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[-.021325422584530265,.07578714446998641],[1.0213254225845303,.0757871444699864],[.5,1.0213840071718412]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[-.016914613820145107,.0765799252190838],[1.016914613820145,.07657992521908379],[.5,1.043772912288016]],acceptedAlphas:[1,1,1]}]},{id:"ccd-ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-4],[0,-4],[0,-4]],triangles:[[0,1,2]],pinned:[],params:{dt:.055,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.055,positions:[[-.010233016552249499,.06673312951628989],[1.0102330165522495,.06673312951628989],[.5,.9991381397156187]],acceptedAlphas:[.340681791305542,1,1,1,1,1]},{step:2,time:.11,positions:[[-.02338665976476967,.06808614287613736],[1.0233866597647696,.06808614287613736],[.5,.9585404521695099]],acceptedAlphas:[1,1,1]},{step:3,time:.165,positions:[[-.02416673789296134,.07369341288092676],[1.0241667378929613,.07369341288092676],[.5,.9915859194341713]],acceptedAlphas:[1,1,1,1]},{step:4,time:.22,positions:[[-.01239692217315375,.07710070308433253],[1.0123969221731537,.07710070308433253],[.5,1.0469005216207057]],acceptedAlphas:[1,1,1,1]},{step:5,time:.275,positions:[[.0010987745137286296,.08480365180746859],[.9989012254862714,.08480365180746859],[.5,1.0936238067677797]],acceptedAlphas:[1,1,1,1]},{step:6,time:.33,positions:[[.0078049069059686555,.10097086395461607],[.9921950930940313,.10097086395461607],[.5,1.1234185650668307]],acceptedAlphas:[1,1,1]},{step:7,time:.385,positions:[[.007066955196899137,.1233219040345769],[.9929330448031009,.1233219040345769],[.5,1.140845667500255]],acceptedAlphas:[1,1]},{step:8,time:.44,positions:[[.0029013494193393928,.14776558199445883],[.9970986505806606,.14776558199445883],[.5,1.154087494173837]],acceptedAlphas:[1,1]}]},{id:"interior-pin-and-detached-island",scene:{backend:"polyfem",rest:[[0,0],[1,0],[1,1],[0,1],[.5,.5],[2,0],[3,0],[2.5,1]],initial:[[.03,.01],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],velocities:[[.2,.3],[-.1,-.3],[.08,.9],[-.7,-.46],[0,0],[.7,-.4],[.7,-.4],[.7,-.4]],triangles:[[2,3,4],[1,2,4],[5,6,7],[0,1,4],[3,0,4]],pinned:[4],params:{dt:.025,steps:5,young:90,poisson:.3,density:3.7,gravity:9.81,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[.03,.010000000000000002],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],acceptedAlphas:[]},{step:1,time:.025,positions:[[.03768624077066424,.014025107431457545],[1.0348422296699875,-.018064363268503924],[1.012103236506,1.0381027868780464],[-.045159394006559085,.9744979399376527],[.53,.55],[2.1275,-.036131250000000004],[3.1275,-.036131250000000004],[2.6275,.9638687499999999]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[.04747192909230258,.013971684512035554],[1.0274080894669444,-.02620244147935486],[1.0135030838531933,1.0509093797606188],[-.057819478432955984,.9555504473215117],[.53,.55],[2.145,-.05839375000000001],[3.145,-.058393750000000015],[2.645,.94160625]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[.05877096035215283,.00943807477003783],[1.0182890715859736,-.034060393113829204],[1.013810336954147,1.0581509124583528],[-.06815792966452533,.9340228280174554],[.53,.55],[2.1624999999999996,-.08678750000000002],[3.1624999999999996,-.08678750000000003],[2.6624999999999996,.9132125]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[.07106852931854644,.00030095423359433445],[1.0082371209865668,-.041394164174912304],[1.0129891566201854,1.0601409043557235],[-.07660538282208029,.9109746305466311],[.53,.55],[2.1799999999999997,-.12131250000000003],[3.1799999999999997,-.12131250000000005],[2.6799999999999997,.8786875]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[.0839665513010375,-.013233658314544948],[.9980952226026255,-.04803588161467615],[1.011267220280283,1.0576838316345183],[-.08373407234657122,.8875431903251216],[.53,.55],[2.1975,-.16196875000000005],[3.1975,-.16196875000000005],[2.6975,.8380312499999999]],acceptedAlphas:[1,1]}]}],gn={revision:di,cases:pi},ui=`#include "trace.hpp"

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
`,fi=`diff --git a/CMakeLists.txt b/CMakeLists.txt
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
`,hi=`diff --git a/src/polysolve/nonlinear/Problem.hpp b/src/polysolve/nonlinear/Problem.hpp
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
`,mi=`// Freestanding 2D IPC kernel. The host supplies validated topology and collects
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
`,gi=`template <typename T> IPC_TOOLKIT_HOST_DEVICE T barrier(const T d, const T dhat)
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
`,yi=`// Adapted from PolySolve Backtracking::compute_descent_step_size and Armijo::criteria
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
`,vi=`// Scheduling adapter for a single Web Worker. Pinned upstream kernels see one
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
`,bi=`MIT License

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
`,_i=`MIT License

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
`,gt="https://github.com/polyfem/polyfem/blob/"+gn.revision,Vt="https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862",xi="https://github.com/ipc-sim/ipc-toolkit/blob/dff05854d74617f1e21ccb2bb321c45d7b4c6802",yt="https://github.com/lemma-farm/paraweb/tree/main/paraweb",wi=import.meta.url,Ei=new URL("../polyfem-engine/THIRD-PARTY-NOTICES.txt",wi);function Ti(e){e.innerHTML=`<article class="source-notes">
    <h2>C/C++ source</h2>
    <h3>PolyFEM reference solver</h3>
    <p>The PolyFEM backend cross-compiles the upstream C++ solver at <code>76205bfd</code> with Emscripten. PolyFEM assembles the P1 neo-Hookean material and advances it with implicit Euler. IPC Toolkit builds its collision set and evaluates contact. PolySolve computes the sparse Newton update and runs its line search. The playground supplies the scene as native input files in browser memory. <a href="${gt}/src/polyfem/assembler/NeoHookeanElasticity.cpp">Material</a> · <a href="${gt}/src/polyfem/time_integrator/ImplicitEuler.cpp">Time integrator</a> · <a href="${gt}/src/polyfem/solver/forms/BarrierContactForm.cpp">Contact</a> · <a href="${Vt}/src/polysolve/nonlinear/line_search/LineSearch.cpp">Line search</a></p>
    <p>We compile for one worker with Eigen’s SparseLU and disable Python, shape optimization and optional desktop linear solvers. Our adapter executes parallel loops serially. Fixed-width integers replace platform-dependent integer sizes. For a collision-limited step, PolySolve on desktop rounds the step bound downward. WebAssembly has fixed rounding, so the port uses a fused multiply-add to detect upward rounding and moves the result one representable value toward zero only when needed. The portable SVD path also avoids x86 instructions and floating-point exception flags. The trace hooks capture the upstream solver’s own vectors and decisions. <a href="${yt}/polyfem-wasm">Build and patches</a></p>
    <p>The editor writes one affine initial field per rest triangle, a table of prescribed displacements for fixed nodes, and a stationary obstacle edge for ground contact. We convert returned displacements to world positions in input-node order. When all nodes are fixed, the adapter returns that prescribed position at every step with zero velocities and zero Newton iterations.</p>
    <p><strong>PolyFEM (JavaScript)</strong> is a second link of the same upstream C++ objects, generated with Emscripten and Binaryen. <strong>Compare PolyFEM</strong> runs both versions on your scene and compares every recorded field, including failed steps. The first difference is displayed with its trace location. <a href="${yt}/polyfem-wasm/build-js.py">JavaScript link recipe</a> · <a href="${Ei.href}">Third-party notices</a></p>
    <h3>Compact C and JavaScript solvers</h3>
    <p>The compact WebAssembly backend compiles the original IPC Toolkit barrier energy and its first two derivatives at <code>dff05854</code>. A scalar adapter evaluates these on normalized squared distance and applies the contact stiffness. Our backtracking wrapper follows PolySolve’s step-length update and Armijo inequality. <a href="${xi}/src/ipc/barrier/barrier.cpp">Original barrier templates</a> · <a href="${Vt}/src/polysolve/nonlinear/line_search/Armijo.cpp">Original acceptance test</a></p>
    <p>We wrote the compact P1 assembly, pair enumeration, continuous collision check, dense shifted Cholesky solve, time-step loop and trace collection. The compact JavaScript implementation shares input preparation with compact C and computes its own updates. The compact and full solvers use different contact and Newton strategies, so their iteration histories can differ on the same scene.</p>
    <h3>Checks against desktop PolyFEM</h3>
    <p>We ran these scenes through the desktop executable and the upstream Wasm build with the same inputs. Across 29 time steps, the largest nodal coordinate difference was 2.22 × 10⁻¹⁶ mesh units. The solvers accepted the same number of Newton updates in every step, 83 in total. Each accepted step length agreed within 10⁻⁶. Open a scene to inspect its first Newton update. <a href="${yt}/tests/reference">Inputs and verification script</a></p>
    <table><thead><tr><th>Native reference scene</th><th>Steps</th><th>Accepted updates</th></tr></thead><tbody></tbody></table>
    <p><strong>Compare compact C and JS</strong> checks your scene’s complete numerical trace for exact equality, including coordinates, residuals, energies, Newton directions and line-search decisions.</p>
    <h3>Inspect the shipped source</h3>
    <label>File <select class="source-file"></select></label><pre tabindex="0"><code></code></pre>
  </article>`;const t=e.querySelector("tbody");for(const o of gn.cases){const l=t.insertRow(),s=document.createElement("a");s.href=hn({...o.scene,backend:"polyfem"},{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),s.textContent={"clamped-triangle":"Clamped triangle","ground-impact":"Ground impact","ccd-ground-impact":"Fast ground impact","interior-pin-and-detached-island":"Interior pin and detached triangle"}[o.id],l.insertCell().append(s),l.insertCell().textContent=o.scene.params.steps,l.insertCell().textContent=o.frames.reduce((p,c)=>p+(c.acceptedAlphas?.length??0),0)}const n={"trace.cpp · browser trace adapter":ui,"PolyFEM · complete source patch":fi,"PolySolve · complete source patch":hi,"solver.c · compact solver":mi,"IPC Toolkit · original barrier templates":gi,"backtracking.cpp · compact Armijo wrapper":yi,"serial.hpp · single-worker scheduling":vi,"IPC Toolkit · MIT license":bi,"PolySolve · MIT license":_i},i=e.querySelector(".source-file"),r=e.querySelector("pre code");for(const o of Object.keys(n))i.add(new Option(o,o));const a=()=>{r.textContent=n[i.value]};i.addEventListener("change",a),a()}const Ai="#f7f9f4";function Si(e,t,n,i,r){const a=e.getContext("2d");let o=[0,.8],l=3.2,s=null,p=1;function c([f,g]){return[(f-o[0])*p+e.clientWidth/2,(o[1]-g)*p+e.clientHeight/2]}function b([f,g]){return[(f-e.clientWidth/2)/p+o[0],o[1]-(g-e.clientHeight/2)/p]}function y(f){const g=e.getBoundingClientRect();return b([f.clientX-g.left,f.clientY-g.top])}function h(f,g,v,m=1,N=[]){const[k,R]=c(f),[w,u]=c(g);a.beginPath(),a.moveTo(k,R),a.lineTo(w,u),a.strokeStyle=v,a.lineWidth=m,a.setLineDash(N),a.stroke(),a.setLineDash([])}function E(f,g,v){h(f,g,v,1.8);const[m,N]=c(f),[k,R]=c(g),w=Math.atan2(R-N,k-m),u=Math.min(9,Math.hypot(k-m,R-N)*.5);a.fillStyle=v,a.beginPath(),a.moveTo(k,R),a.lineTo(k-u*Math.cos(w-.45),R-u*Math.sin(w-.45)),a.lineTo(k-u*Math.cos(w+.45),R-u*Math.sin(w+.45)),a.fill()}function O(f,g,v,m,N=[]){a.strokeStyle=v,a.fillStyle=m,a.lineWidth=1.8,a.setLineDash(N);for(const k of g)a.beginPath(),k.forEach((R,w)=>{const[u,A]=c(f[R]);w===0?a.moveTo(u,A):a.lineTo(u,A)}),a.closePath(),a.fill(),a.stroke();a.setLineDash([])}function x(f,g){return b(Mn(c(f.initial[g]),f.velocities[g],f.velocityMultiplier??1,e.clientWidth,e.clientHeight))}function z(){const{scene:f,result:g,mode:v,paths:m}=t();let N=[...f.rest,...f.initial];if(v==="replay"&&g)for(const A of g.steps)N=N.concat(A.positions);for(const A of m)N=N.concat(A.start,A.end,A.extension??[]);let k=1/0,R=-1/0,w=1/0,u=-1/0;for(const[A,H]of N.length?N:[[-1,0],[1,1]])k=Math.min(k,A),R=Math.max(R,A),w=Math.min(w,H),u=Math.max(u,H);f.params.collision&&(w=Math.min(w,f.params.groundY)),o=[(k+R)/2,(w+u)/2],l=Math.max(1.7,(R-k)*1.32,(u-w)*1.32*e.clientWidth/Math.max(1,e.clientHeight)),T()}function T(){const{scene:f,mode:g,selected:v,picks:m,points:N,paths:k}=t(),R=e.clientWidth,w=e.clientHeight;if(!R||!w)return;const u=Math.min(window.devicePixelRatio||1,2);(e.width!==Math.round(R*u)||e.height!==Math.round(w*u))&&(e.width=Math.round(R*u),e.height=Math.round(w*u)),a.setTransform(u,0,0,u,0,0),a.fillStyle=Ai,a.fillRect(0,0,R,w),p=R/l;const A=65/p,H=10**Math.floor(Math.log10(A)),P=[1,2,5,10].find(M=>M*H>=A)*H,D=o[0]-l/2,K=o[0]+l/2,V=o[1]-w/(2*p),$=o[1]+w/(2*p);a.font="11px ui-monospace, monospace",a.fillStyle="#748783";for(let M=Math.ceil(D/P);M<=Math.floor(K/P);M++){const I=M*P;h([I,V],[I,$],M===0?"#b8c8bf":"#dae3da"),a.fillText(String(+I.toPrecision(4)),c([I,V])[0]+3,w-6)}for(let M=Math.ceil(V/P);M<=Math.floor($/P);M++){const I=M*P;h([D,I],[K,I],M===0?"#b8c8bf":"#dae3da"),a.fillText(String(+I.toPrecision(4)),5,c([D,I])[1]-3)}if(f.params.collision){const M=c([0,f.params.groundY])[1];a.fillStyle="rgba(125,133,98,.1)",a.fillRect(0,M,R,w-M),h([D,f.params.groundY],[K,f.params.groundY],"#707b58",2,[5,4])}g!=="rest"&&g!=="replay"&&O(f.rest,f.triangles,"#899f97","transparent",[5,4]),O(N,f.triangles,"#23756a","#5aa89a38");for(const{start:M,end:I,extension:X}of k)M.forEach((B,W)=>{X&&h(I[W],X[W],"#ad9bb1",1.4),h(B,I[W],"#754582",2)});if(g==="rest"&&m.length){const M=m.map(I=>Array.isArray(I)?I:f.rest[I]);M.length===2&&h(M[0],M[1],"#b05a32",2,[4,3]);for(const I of M){const[X,B]=c(I);a.beginPath(),a.arc(X,B,7,0,Math.PI*2),a.strokeStyle="#ac4f2e",a.lineWidth=2,a.stroke(),a.fillStyle="#ffe2bd",a.fill()}}N.forEach((M,I)=>{const[X,B]=c(M),W=I===v&&g!=="replay";if(a.beginPath(),a.arc(X,B,W||m.includes(I)?7:4.7,0,2*Math.PI),a.fillStyle=m.includes(I)?"#d17636":W?"#153d43":"#fff",a.fill(),a.strokeStyle="#1f665d",a.lineWidth=2,a.stroke(),f.pinned.includes(I)&&(a.fillStyle="#172f33",a.fillRect(X-2,B-2,4,4)),g!=="replay"&&(a.font="12px ui-monospace, monospace",a.fillStyle="#2e5049",a.fillText(I+1,X+8,B-7)),g==="velocity"&&!f.pinned.includes(I)){const de=x(f,I);E(M,de,"#b55b29");const[pe,we]=c(de);a.beginPath(),a.arc(pe,we,4,0,Math.PI*2),a.strokeStyle="#a85627",a.stroke()}});for(const{start:M,marks:I}of k)for(const X of I)X.points.forEach((B,W)=>{if(B[0]===M[W][0]&&B[1]===M[W][1])return;const[de,pe]=c(B);a.beginPath(),X.accepted?(a.arc(de,pe,2.8,0,2*Math.PI),a.fillStyle="#187164",a.fill()):(a.moveTo(de-3,pe-3),a.lineTo(de+3,pe+3),a.moveTo(de-3,pe+3),a.lineTo(de+3,pe-3),a.strokeStyle="#a64b26",a.lineWidth=1.6,a.stroke()),X.selected&&(a.beginPath(),a.arc(de,pe,6,0,2*Math.PI),a.strokeStyle="#243e51",a.lineWidth=1.3,a.stroke())})}e.addEventListener("pointerdown",f=>{if(f.button!==0||s)return;const{scene:g,mode:v,points:m,tool:N,initialPin:k,picks:R}=t();if(v==="replay")return;let w=y(f),u=-1,A="vertex",H=17/p;function P(V,$,M){const I=Math.hypot(V[0]-w[0],V[1]-w[1]);(I<H||I===H&&M==="vertex")&&(u=$,A=M,H=I)}if(m.forEach((V,$)=>{P(V,$,"vertex"),v==="velocity"&&!g.pinned.includes($)&&P(x(g,$),$,"tip")}),v==="rest"&&N==="face"&&u<0){const V=R.filter(Array.isArray).find($=>Math.hypot($[0]-w[0],$[1]-w[1])<=17/p);V&&(w=V)}const D=u>=0&&(v!=="rest"||N==="move")&&!(v==="velocity"&&g.pinned.includes(u))&&!(v==="initial"&&k),K=u>=0&&(v==="velocity"&&A==="vertex"||v==="initial"&&k);s={id:f.pointerId,vertex:u,point:w,x:f.clientX,y:f.clientY,moved:!1,canDrag:D,pinClick:K},e.setPointerCapture(f.pointerId)}),e.addEventListener("pointermove",f=>{if(s?.id!==f.pointerId)return;if(!s.moved){if(Math.hypot(f.clientX-s.x,f.clientY-s.y)<4)return;s.moved=!0,s.canDrag&&n(s.vertex,s.point,"select")}if(!s.canDrag)return;const g=y(f),{mode:v,scene:m}=t(),N=v==="velocity"?In(c(m.initial[s.vertex]),c(g),m.velocityMultiplier??1,e.clientWidth,e.clientHeight):g;i(s.vertex,v==="rest"?N.map(k=>+k.toFixed(5)):N)});function C(f){if(s?.id!==f.pointerId)return;const g=s;s=null,f.type==="pointerup"&&!g.moved?n(g.vertex,g.point,g.pinClick?"pin":"pick"):g.moved&&g.canDrag&&r()}e.addEventListener("pointerup",C),e.addEventListener("pointercancel",C),e.addEventListener("lostpointercapture",C),new ResizeObserver(T).observe(e);function F(f){if(!Array.isArray(f)||f.length!==3||!f.every(Number.isFinite))return!1;const[g,v,m]=f;return Math.abs(g)>1e8||Math.abs(v)>1e8||m<.02||m>1e6?!1:(o=[g,v],l=m,T(),!0)}return{draw:T,fit:z,getCamera:()=>[...o,l],restoreCamera:F,zoom(f){l=Math.max(.02,Math.min(1e6,l*f)),T()}}}function yn(e,t){const n=e.rest.length;return e.rest.push([...t]),e.initial.push([...t]),e.velocities.push([0,0]),n}function ze(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function ki(e,t){return e.triangles.findIndex(n=>{const[i,r,a]=n.map(l=>e.rest[l]);if(Math.abs(ze(i,r,a))<1e-10)return!1;const o=[ze(i,r,t),ze(r,a,t),ze(a,i,t)];return o.every(l=>l>=0)||o.every(l=>l<=0)})}function Ni(e,t){const n=t.map(a=>Array.isArray(a)?a:e.rest[a]),i=ze(...n);if(Math.abs(i)<1e-10)throw Error("Choose three non-collinear corners.");if(e.triangles.some(a=>a.every(o=>t.includes(o))))throw Error("This triangle already exists.");if(e.triangles.length>=40||e.rest.length+t.filter(Array.isArray).length>24)throw Error("A scene supports up to 24 vertices and 40 triangles.");const r=t.map(a=>Array.isArray(a)?yn(e,a):a);return i<0&&r.reverse(),e.triangles.push(r),r}function vn(e,t){const n=new Set(t),i=new Map;e.rest.forEach((r,a)=>{n.has(a)||i.set(a,i.size)});for(const r of["rest","initial","velocities"])e[r]=e[r].filter((a,o)=>!n.has(o));for(const r of["initial","velocity"]){const a=e.dragData?.[r];if(!a)continue;const o=Object.entries(a).filter(([l])=>i.has(Number(l)));o.length?e.dragData[r]=Object.fromEntries(o.map(([l,s])=>[i.get(Number(l)),s])):delete e.dragData[r]}return e.dragData&&!Object.keys(e.dragData).length&&delete e.dragData,e.triangles=e.triangles.filter(r=>r.every(a=>!n.has(a))).map(r=>r.map(a=>i.get(a))),e.pinned=e.pinned.filter(r=>!n.has(r)).map(r=>i.get(r)),i}function Mi(e,t){const[n]=e.triangles.splice(t,1),i=new Set(e.triangles.flat());return vn(e,n.filter(r=>!i.has(r)))}function Ii(e,t){const n=new Worker(new URL(""+new URL("worker-Bjcc9QtH.js",import.meta.url).href,import.meta.url),{type:"module"});let i;const r=new Promise((o,l)=>{i=l,n.onmessage=({data:s})=>{s.type==="progress"&&t?.(s.completed),s.type==="result"&&o(s.result),s.type==="error"&&l(new Error(s.message))},n.onerror=s=>l(new Error(s.message||"The simulation worker stopped.")),n.onmessageerror=()=>l(new Error("Could not read the simulation trace.")),n.postMessage(e)}).finally(()=>n.terminate());function a(){n.terminate(),i(new DOMException("Simulation cancelled.","AbortError"))}return{promise:r,cancel:a}}const d=e=>document.getElementById(e),Oi=["rest","initial","velocity","replay","source"],Ci=["move","add","face","remove-face"],bn={dt:"Time step (s)",steps:"Time steps",young:"Young’s modulus",poisson:"Poisson ratio",density:"Density",gravity:"Gravity",groundY:"Ground height",dHat:"Barrier distance",kappa:"Barrier stiffness",maxNewton:"Max Newton iterations",tolerance:"Newton tolerance",armijo:"Armijo coefficient",shrink:"Backtrack factor",maxTrials:"Max line-search trials"},$t={rest:"Drag a vertex to edit the rest mesh.",initial:"Drag vertices to set their starting positions.",velocity:"Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show the velocity at 1×.",replay:"Drag Highlighted Newton step to move the mesh along the vertex paths.",add:"Click empty space to add a vertex.",face:"Click three corners. Nearby vertices snap into place.","remove-face":"Click inside a triangle to remove it."},je=e=>Number.isFinite(e)?Number(e.toPrecision(5)).toString():"—",ue=(e,t,n)=>Math.max(t,Math.min(n,Number.isInteger(e)?e:t)),Qe=(e,t)=>new Option(e,String(t));let _,S="rest",le="move",Me=!1,J=-1,re=[],j=null,Re=!1,Xt=!1,ae=null,ee=0,L=0,Y=0,te=!1,G=null,fe=!1,xe=null,ce=null,Be=null,Se="";const me=e=>{d("status").textContent=e},U=()=>ci(_,{mode:S,step:ee,iteration:L,trial:Y,detail:te,range:G,lineSteps:fe,newtonRange:xe,highlight:ce,savedReplay:!!j||Re,selected:J,tool:le,initialPin:Me,picks:[...re],camera:oe.getCamera(),settings:d("settings").open}),_n=()=>S==="velocity"?_.velocities:S==="rest"?_.rest:_.initial,st=()=>ee>0?j?.steps[ee-1]??j?.failure:null,ye=()=>st()?.iterations??[],Ri=()=>fe&&te?ye()[L]:null,Xe=()=>xe??[0,ye().length-1];function Pe(){const[e,t]=Xe();return t<e?[0,0]:Rn(st(),e,t)}function We(){const[e,t]=Pe();return ue(ce??t,e,t)}function Mt(){const[e,t]=Xe();return ye().slice(e,t+1).flatMap((n,i)=>n.trials.map((r,a)=>[e+i,a]))}function nt(e,t){if(!Array.isArray(e)||e.length!==2||!e.every(Number.isSafeInteger)||!t)return null;const n=ue(e[0],0,t-1),i=ue(e[1],n,t-1);return n===0&&i===t-1?null:[n,i]}function Ye(){const e=Mt();return G?e.slice(G[0],G[1]+1):e}function Pi(e,t){ne();const n=Mt();if(G=nt([e,t],n.length),G&&te){const i=n.findIndex(([r,a])=>r===L&&a===Y);[L,Y]=n[ue(i,...G)]}Je(),oe.draw(),U()}function Fi(e,t){ne();const n=We();xe=nt([e,t],ye().length),ce=ue(n,...Pe()),G=null,(L<e||L>t)&&(L=ue(L,e,t),Y=0),Ie()}function Ie(){Je(),oe.draw(),U()}function Li(){let e=S==="rest"?_.rest:_.initial,t=[];if(S==="replay"){const n=st();e=n?.positions??_.initial,n?.iterations.length&&(e=Kt(n,We()),t=Pn(n,...Xe(),fe,G,te?[L,Y]:null))}return{scene:_,mode:S,tool:le,initialPin:Me,picks:re,selected:J,points:e,paths:t,result:j}}function ne(){clearInterval(Be),Be=null,Se="",d("play").textContent="Play steps",d("trace-play").textContent=fe?"Play search":"Play Newton steps"}function ve(){ne(),ae&&(ae.cancel(),ae=null),j=null,G=xe=ce=null,Re=!1,ee=L=Y=0,te=!1,S==="replay"&&(S="initial"),me("")}function xn(){const e=_n()[J],t=S==="velocity"?Ve:1e5;for(const i of["x","y"])d(i).min=-t,d(i).max=t;d("x").value=e?.[0]??"",d("y").value=e?.[1]??"";const n=S==="replay"||!e||S==="velocity"&&_.pinned.includes(J);d("x").disabled=d("y").disabled=n,d("x-label").textContent=S==="velocity"?"X velocity (scaled)":"X position",d("y-label").textContent=S==="velocity"?"Y velocity (scaled)":"Y position"}function Z(){const e=S==="source";d("source-panel").hidden=!e;for(const r of[".artboard",".caption",".inspector"])document.querySelector(r).hidden=e;e&&!Xt&&(Ti(d("source-panel")),Xt=!0),document.querySelectorAll("[data-mode]").forEach(r=>{r.setAttribute("aria-pressed",String(r.dataset.mode===S)),r.disabled=r.dataset.mode==="replay"&&!j&&!Re}),document.querySelectorAll("[data-tool]").forEach(r=>r.setAttribute("aria-pressed",String(r.dataset.tool===le))),d("tools").hidden=S!=="rest",d("editor-heading").hidden=!["rest","initial","velocity"].includes(S),d("initial-tools").hidden=S!=="initial",document.querySelectorAll("[data-initial-tool]").forEach(r=>r.setAttribute("aria-pressed",String(r.dataset.initialTool==="pin"===Me))),d("cancel-face").hidden=!re.length,d("mesh-panel").hidden=S==="replay",d("remove").hidden=d("clear").hidden=S!=="rest",d("remove").disabled=J<0,d("pin-label").hidden=S==="replay",d("drag-scale-label").hidden=S!=="initial",d("velocity-multiplier-label").hidden=S!=="velocity";for(const[r,a]of[["drag-scale",_.dragScale??1],["velocity-multiplier",_.velocityMultiplier??1]])d(r).value=Math.log2(a),d(r+"-value").textContent=a+"×",d(r).setAttribute("aria-valuetext",a+"×");const t=Ce*(_.velocityMultiplier??1);d("velocity-multiplier-note").textContent="An arrow reaching the edge sets "+t+" mesh units/s. Arrow length uses a logarithmic scale.",d("pin").disabled=J<0,d("pin").checked=_.pinned.includes(J),d("vertex").replaceChildren(..._.rest.map((r,a)=>Qe("Vertex "+(a+1),a))),d("vertex").value=J,d("vertex").disabled=S==="replay"||!_.rest.length,xn(),d("size").textContent=_.rest.length+" vertices · "+_.triangles.length+" triangles";let n=$t[S]??"";S==="rest"&&le!=="move"&&(n=$t[le]),S==="rest"&&le==="face"&&re.length&&(n="Choose corner "+(re.length+1)+" of 3. Press Escape to cancel."),S==="initial"&&Me&&(n="Click a vertex to pin or unpin it at its initial position."),d("hint").textContent=n;for(const r of Object.keys(bn))d("param-"+r).value=_.params[r];d("param-collision").checked=_.params.collision,d("backend").value=_.backend;const i=j?.parity;d("parity-status").hidden=!i,i&&(d("parity-status").textContent=i.message||(i.equal?"Both solver traces match.":"The solver traces differ."),d("parity-status").classList.toggle("mismatch",!i.equal)),d("run").disabled=!!ae,d("cancel").hidden=!ae,d("replay-panel").hidden=S!=="replay"||!j,S==="replay"&&j&&Je(),oe.draw()}function Je(){const e=st(),t=ye(),n=Ri(),i=e&&e===j.failure,[r,a]=Xe(),[o,l]=Pe(),s=We();if(d("newton-controls").hidden=d("trace-controls").hidden=!t.length,d("newton-only").setAttribute("aria-pressed",String(!fe)),d("newton-lines").setAttribute("aria-pressed",String(fe)),d("trial-key").hidden=d("iteration-label").hidden=d("trial-label").hidden=!fe,t.length){Qt(d("newton-window"),r,a,t.length-1,Fi,"Newton update");const h=d("highlight");h.min=o,h.max=l,h.value=s,h.disabled=o===l;const E=s?"After update "+s:"0 · Starting mesh";d("highlight-value").textContent=E,h.setAttribute("aria-valuetext",E)}const p=Ye(),c=new Set(p.map(([h])=>h)),b=p.filter(([h])=>h===L).map(([,h])=>h);d("step").max=j.steps.length+(j.failure?1:0),d("step").value=ee,d("step-value").textContent=i?"Failed step "+ee:ee+" / "+j.steps.length,d("time").textContent=i?"Attempt at "+je(ee*_.params.dt)+" s":"t = "+je(ee*_.params.dt)+" s",d("iteration").replaceChildren(Qe("No trial selected",-1),...t.flatMap((h,E)=>E>=r&&E<=a&&(!G||c.has(E))?[Qe("Iteration "+(E+1),E)]:[])),d("iteration").disabled=!t.length,d("iteration").value=n?L:-1,d("trial").replaceChildren(...(n?b:[]).map(h=>Qe(h+1+" · α "+je(n.trials[h].alpha),h))),d("trial").value=Y,d("trial").disabled=!n?.trials.length,d("trace-play").disabled=fe?!p.length:l===o,Se!=="trace"&&(d("trace-play").textContent=fe?"Play search":"Play Newton steps"),d("play").disabled=!j.steps.length,Cn(d("search-line"),n,Y,h=>{ne(),Oe(L,h)},_.params.armijo,h=>!G||b.includes(h)),Ln(d("convergence"),e,{range:G,iteration:L,trial:Y,detail:te,newtonRange:[r,a],lineSteps:fe,highlight:s,highlightMax:l},Pi,(h,E)=>{ne(),Oe(h,E)}),d("trace-hint").textContent=i?e.reason:e?t.length+(t.length===1?" Newton iteration":" Newton iterations"):"Initial positions and velocities";const y=n?.trials[Y];d("trace-summary").textContent=y?[y.accepted?"Accepted":"Rejected",y.reason,"α = "+je(y.alpha),...Number.isFinite(y.energy)?["Energy "+je(y.energy)]:[]].filter(Boolean).join(" · "):n?"Direction computed at the Newton iterate.":""}function wn(e,t,n=!1){const i=S==="velocity"?Ve:1e5;if(e<0||!t.every(r=>Number.isFinite(r)&&Math.abs(r)<=i)){me("Enter values between −"+i+" and "+i+".");return}if(S==="rest"&&(_.rest[e].every((a,o)=>a===_.initial[e][o])&&(_.initial[e]=[...t]),Et(_,"initial",e)),!(S==="velocity"&&_.pinned.includes(e))){if(n&&["initial","velocity"].includes(S))try{Qn(_,S,e,t)}catch(r){me(r.message);return}else S!=="rest"&&Et(_,S,e),_n()[e]=t;ve(),xn(),d("replay-panel").hidden=!0,oe.draw()}}function En(e){ve(),_.pinned.includes(e)?_.pinned=_.pinned.filter(t=>t!==e):(_.pinned.push(e),_.velocities[e]=[0,0],Et(_,"velocity",e))}function Tn(e){J=e.get(J)??Math.min(J,_.rest.length-1),re=[]}function Di(e,t,n="pick"){if(e>=0&&(J=e),n==="pin")En(e);else if(n==="pick"&&S==="rest")try{if((le==="add"||le==="face")&&e<0&&t.some(i=>Math.abs(i)>1e5))throw Error("Vertices must lie within ±100000 on both axes.");if(le==="add"&&e<0){if(_.rest.length>=24)throw Error("A scene supports up to 24 vertices.");ve(),J=yn(_,t.map(i=>+i.toFixed(5)))}else if(le==="face"){const i=e>=0?e:t.map(a=>+a.toFixed(5));if(re.some(a=>Array.isArray(i)?Array.isArray(a)&&a.every((o,l)=>o===i[l]):a===i))throw Error("Choose a different corner.");if(re.length===2){const a=Ni(_,[...re,i]);ve(),J=a.at(-1),re=[]}else re.push(i)}else if(le==="remove-face"){const i=ki(_,t);if(i<0)throw Error("Click inside a triangle.");ve(),Tn(Mi(_,i))}}catch(i){me(i.message)}Z(),U()}const oe=Si(d("canvas"),Li,Di,(e,t)=>wn(e,t,!0),()=>{Z(),U()});function Tt(e){ee!==e&&(G=xe=ce=null),ee=e,L=Y=0,te=!1,Je(),oe.draw(),U()}function Oe(e,t){G&&!Ye().some(([n,i])=>n===e&&i===t)||(L=e,Y=t,te=!0,Je(),oe.draw(),U())}function ji(e){if(ne(),e==="replay"&&!j&&Re){It({step:ee,iteration:L,trial:Y,detail:te,range:G,lineSteps:fe,newtonRange:xe,highlight:ce,camera:oe.getCamera()});return}const t=S==="source";S=e,!t&&e!=="source"&&(re=[]),Z(),!t&&e!=="source"&&oe.fit(),U()}for(const e of document.querySelectorAll("[data-mode]"))e.onclick=()=>ji(e.dataset.mode);for(const e of document.querySelectorAll("[data-initial-tool]"))e.onclick=()=>{Me=e.dataset.initialTool==="pin",Z(),U()};function An(){re=[],Z(),U()}d("cancel-face").onclick=An;window.addEventListener("keydown",e=>{e.key==="Escape"&&re.length&&An()});for(const e of document.querySelectorAll("[data-tool]"))e.onclick=()=>{le=e.dataset.tool,re=[],Z(),U()};d("vertex").onchange=()=>{J=Number(d("vertex").value),Z(),U()};for(const e of["x","y"])d(e).onchange=()=>{const t=[d("x").valueAsNumber,d("y").valueAsNumber];wn(J,t),Z(),U()};d("pin").onchange=()=>{J<0||(En(J),Z(),U())};d("remove").onclick=()=>{J<0||(ve(),Tn(vn(_,[J])),Z(),U())};d("clear").onclick=()=>{if(!(_.rest.length&&!window.confirm("Clear every vertex and triangle in this scene?"))){ve();for(const e of["rest","initial","velocities","triangles","pinned"])_[e]=[];delete _.dragData,J=-1,re=[],le="face",Z(),U()}};for(const[e,t]of Object.entries(bn)){const n=document.createElement("label"),i=document.createElement("input");i.id="param-"+e,i.type="number",i.step=["steps","maxNewton","maxTrials"].includes(e)?"1":"any";const r=fn[e];r&&(i.min=r[0],i.max=r[1]),n.append(t,i),d("parameters").append(n),i.onchange=()=>{if(!i.checkValidity()||!Number.isFinite(i.valueAsNumber)){i.reportValidity(),i.value=_.params[e];return}ve(),_.params[e]=i.valueAsNumber,Z(),U()}}d("backend").onchange=()=>{ve(),_.backend=d("backend").value,Z(),U()};for(const[e,t]of[["drag-scale",ei],["velocity-multiplier",ti]])d(e).oninput=()=>{try{t(_,2**d(e).valueAsNumber),ve()}catch(n){me(n.message)}Z(),U()};const lt=document.createElement("label");lt.className="check";lt.style.display="flex";const qe=document.createElement("input");qe.type="checkbox";qe.id="param-collision";lt.append(qe,"Collision");d("parameters").prepend(lt);qe.onchange=()=>{ve(),_.params.collision=qe.checked,Z(),U()};d("fit").onclick=()=>{oe.fit(),U()};d("zoom-in").onclick=()=>{oe.zoom(.8),U()};d("zoom-out").onclick=()=>{oe.zoom(1.25),U()};d("settings").ontoggle=()=>{_&&U()};d("step").oninput=()=>{ne(),Tt(Number(d("step").value))};for(const[e,t]of[["newton-only",!1],["newton-lines",!0]])d(e).onclick=()=>{if(ne(),fe=t,t&&!te){const n=Ye()[0];n&&([L,Y]=n),te=!!n}Ie()};d("highlight").oninput=()=>{ne(),ce=ue(d("highlight").valueAsNumber,...Pe()),Ie()};d("iteration").onchange=()=>{ne();const e=Number(d("iteration").value);e<0?(te=!1,Ie()):Oe(e,Ye().find(([t])=>t===e)?.[1]??0)};d("trial").onchange=()=>{ne(),Oe(L,Number(d("trial").value))};d("play").onclick=()=>{const e=Se==="steps";ne(),!e&&(ee>=j.steps.length&&Tt(0),Se="steps",d("play").textContent="Pause steps",Be=setInterval(()=>{if(ee>=j.steps.length){ne();return}Tt(ee+1)},120))};d("trace-play").onclick=()=>{const e=Se==="trace";if(ne(),e)return;if(!fe){const[i,r]=Pe();ce=We()>=r?i:We(),Se="trace",d("trace-play").textContent="Pause Newton steps",Ie(),Be=setInterval(()=>{if(ce>=r)return ne();ce++,Ie()},480);return}const t=Ye();if(!t.length)return;let n=te?t.findIndex(([i,r])=>i===L&&r===Y):-1;(n<0||n===t.length-1)&&(n=0,ce=t[n][0],Oe(...t[n])),Se="trace",d("trace-play").textContent="Pause search",Be=setInterval(()=>{if(++n>=t.length)return ne();ce=t[n][0],Oe(...t[n])},480)};async function It(e=null){ne(),ae?.cancel(),j=null,G=xe=ce=null,Re=!1,ee=L=Y=0,te=!1,(S==="replay"||S==="source")&&(S="initial");let t;try{t=Ii(_,r=>{ae===t&&me("Solving step "+r+" / "+_.params.steps+"…")}),ae=t,me("Running simulation…"),Z();const n=await t.promise;if(ae!==t)return;if(j=n,S!=="source"&&(S="replay"),ee=ue(e?.step??(j.failure?j.steps.length+1:Math.min(1,j.steps.length)),0,j.steps.length+(j.failure?1:0)),L=ue(e?.iteration??0,0,Math.max(0,ye().length-1)),Y=ue(e?.trial??0,0,Math.max(0,(ye()[L]?.trials.length??0)-1)),te=!!(e?.detail&&ye().length),xe=nt(e?.newtonRange,ye().length),ye().length){const r=ue(L,...Xe());r!==L&&(Y=0),L=r;const a=te&&e?.lineSteps===void 0?L+ +!!ye()[L].trials[Y]?.accepted:null,o=Number.isSafeInteger(e?.highlight)?e.highlight:a;ce=o===null?null:ue(o,...Pe())}const i=Mt();if(G=nt(e?.range,i.length),te&&G){const r=i.findIndex(([a,o])=>a===L&&o===Y);[L,Y]=i[ue(r,...G)]}me(j.failure?"Stopped at step "+j.failure.step+" · "+j.failure.reason:j.steps.length+(j.steps.length===1?" step completed.":" steps completed.")),!oe.restoreCamera(e?.camera)&&S!=="source"&&oe.fit(),U()}catch(n){if(t&&ae!==t)return;me(n.message||String(n))}finally{(!t||ae===t)&&(ae=null,Z())}}d("run").onclick=()=>It();d("cancel").onclick=()=>{ae?.cancel(),ae=null,me("Run cancelled."),Z(),U()};d("share").onclick=async()=>{const e=U();try{await navigator.clipboard.writeText(e),me("Scene link copied.")}catch{window.prompt("Copy this scene link",e)}};function Sn(){ne(),ae?.cancel(),ae=null,j=null;const e=li();_=e.scene;const t=e.view??{};Re=t.savedReplay===!0,S=Oi.includes(t.mode)&&t.mode!=="replay"?t.mode:"rest",J=_.rest.length?ue(t.selected??0,0,_.rest.length-1):-1,le=Ci.includes(t.tool)?t.tool:"move",Me=t.initialPin===!0,ee=t.step,L=t.iteration,Y=t.trial,te=!!t.detail,fe=t.lineSteps===!0||t.lineSteps===void 0&&!!(t.detail||t.range),xe=Array.isArray(t.newtonRange)?t.newtonRange:null,ce=Number.isSafeInteger(t.highlight)?t.highlight:null,G=Array.isArray(t.range)?t.range:null,re=Array.isArray(t.picks)&&["rest","source"].includes(S)&&le==="face"?t.picks.filter(n=>Array.isArray(n)?n.length===2&&n.every(i=>Number.isFinite(i)&&Math.abs(i)<=1e5):Number.isInteger(n)&&n>=0&&n<_.rest.length).slice(0,2):[],d("settings").open=t.settings===!0,Z(),oe.restoreCamera(t.camera)||oe.fit(),me(e.warning??""),location.hash||U(),t.mode==="replay"&&It(t)}let Yt;function kn(){clearTimeout(Yt),Yt=setTimeout(Sn,0)}window.addEventListener("popstate",kn);window.addEventListener("hashchange",kn);Sn();
