(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))t(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const s of a.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&t(s)}).observe(document,{childList:!0,subtree:!0});function r(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function t(i){if(i.ep)return;i.ep=!0;const a=r(i);fetch(i.href,a)}})();const gt="http://www.w3.org/2000/svg";function Z(e,n,r,t){const i=document.createElementNS(gt,n);for(const[a,s]of Object.entries(r))i.setAttribute(a,s);return t!==void 0&&(i.textContent=t),e.append(i),i}function Qe(e){return Number(e.toPrecision(3)).toString()}function yt(e,n,r,t,i,a=()=>!0){if(e.replaceChildren(),e.hidden=!n?.trials.length,e.hidden)return;const s=document.createElement("figure"),c=document.createElement("figcaption");c.textContent="Incremental potential along the Newton direction",s.append(c),e.append(s);const o=Math.min(640,Math.max(300,s.clientWidth||640)),p=Z(s,"svg",{viewBox:`0 0 ${o} 148`,role:"group","aria-label":"Change in energy at each tested step length. Select a point to inspect the trial."}),l=n.trials,b=l.map(y=>Number.isFinite(y.energy)?y.energy-n.energy:null),x=b.filter(y=>y!==null),S=n.slope*i,I=Math.min(0,S,...x),O=Math.max(0,...x),w=y=>84+(o-110)*y,R=y=>O===I?80:108-55*(y-I)/(O-I);Z(p,"text",{x:4,y:40},"Δ energy"),Z(p,"line",{x1:w(0),y1:R(0),x2:w(1),y2:R(0),class:"axis"}),Z(p,"line",{x1:w(0),y1:R(0),x2:w(1),y2:R(S),class:"armijo-line"}),Z(p,"text",{x:w(1),y:40,"text-anchor":"end"},"Dashed line · Armijo threshold");for(const y of new Set([I,O]))Z(p,"text",{x:76,y:R(y)+3,"text-anchor":"end"},Qe(y));b.includes(null)&&(Z(p,"text",{x:76,y:20,"text-anchor":"end"},"No energy"),Z(p,"line",{x1:w(0),y1:16,x2:w(1),y2:16,class:"blocked-line"})),Z(p,"line",{x1:w(0),y1:119,x2:w(1),y2:119,class:"axis"});for(const y of[0,.25,.5,.75,1])Z(p,"text",{x:w(y),y:133,"text-anchor":"middle"},String(y));Z(p,"text",{x:w(.5),y:146,"text-anchor":"middle"},"Step length α"),Z(p,"circle",{cx:w(0),cy:R(0),r:3,class:"start"}),l.forEach((y,P)=>{const f=b[P],h=y.accepted?"Accepted":"Rejected",_=`Trial ${P+1} · α ${Qe(y.alpha)} · ${h} · ${y.reason}`+(f===null?"":` · Δ energy ${Qe(f)}`),g=Z(p,"g",{transform:`translate(${w(y.alpha)}, ${f===null?16:R(f)})`,class:"trial-point",role:"button",tabindex:a(P)?0:-1,"aria-label":_,"aria-disabled":!a(P),"aria-pressed":P===r});Z(g,"title",{},_),Z(g,"circle",{r:10,fill:"transparent"}),P===r&&Z(g,"circle",{r:8,class:"selected-ring"}),y.accepted?Z(g,"circle",{r:4,class:"accepted-point"}):Z(g,"path",{d:"M -4 -4 L 4 4 M -4 4 L 4 -4",class:"rejected-point"}),a(P)&&(g.addEventListener("click",()=>t(P)),g.addEventListener("keydown",m=>{(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),t(P),e.querySelectorAll(".trial-point")[P]?.focus())}))})}const jn=e=>Number(e.toPrecision(3)).toString(),Ue=(e,n,r)=>Math.min(r,Math.max(n,e));function ne(e,n,r={},t){const i=document.createElementNS("http://www.w3.org/2000/svg",n);for(const[a,s]of Object.entries(r))i.setAttribute(a,s);return t!==void 0&&(i.textContent=t),e.append(i),i}function vt(e){e.classList.add("convergence"),e.innerHTML=`
    <h3>Newton convergence</h3>
    <div class="cv-controls">
      <div class="cv-range-label"><span>Line-search trial range</span><output class="cv-values"></output></div>
      <div class="cv-slider">
        <div class="cv-track"><div></div></div>
        <input class="cv-start" type="range" min="0" step="1" aria-label="First trial in range">
        <input class="cv-end" type="range" min="0" step="1" aria-label="Last trial in range">
      </div>
    </div>
    <div class="cv-charts"></div>
    <div class="cv-key"><span class="cv-accepted">● Accepted</span><span class="cv-rejected">× Rejected</span><span>○ Newton iterate</span><span>◇ Step result</span></div>
    <p class="cv-note"></p>`}function bt(e,n,r,t,i){const[a,s]=e.querySelectorAll('input[type="range"]'),c=e.querySelector(".cv-slider");for(const[l,b]of[[a,n],[s,r]])l.max=t,l.value=b,l.disabled=t===0,l.setAttribute("aria-valuetext",`Trial ${b+1} of ${t+1}`);e.querySelector(".cv-values").textContent=`${n+1} – ${r+1} of ${t+1}`;const o=e.querySelector(".cv-track div");o.style.left=`${t?100*n/t:0}%`,o.style.right=`${t?100*(t-r)/t:0}%`;function p(l,b){a.value=l,s.value=b,(l!==n||b!==r)&&i(l,b)}a.oninput=()=>p(Math.min(Number(a.value),r),r),s.oninput=()=>p(n,Math.max(Number(s.value),n)),c.onpointerdown=l=>{if(l.target===a||l.target===s||!t)return;const b=e.querySelector(".cv-track").getBoundingClientRect(),x=Ue(Math.round(t*(l.clientX-b.x)/b.width),0,t);Math.abs(x-n)<Math.abs(x-r)||x<n?(a.focus(),p(x,r)):(s.focus(),p(n,x))}}function wn(e,n,r,{lo:t,hi:i,selected:a,onSelect:s,gradient:c,lastIndex:o}){const p=document.createElement("figure");e.append(p);const l=document.createElement("figcaption");p.append(l);const b=r.filter(d=>Number.isFinite(d.value)),x=c&&b.length>1&&b.every(d=>d.value>0);l.textContent=n+(x?" · log scale":"");const S=Math.max(270,Math.min(780,e.clientWidth||460)),I=64,O=S-18,w=14,R=86,y=ne(p,"svg",{viewBox:`0 0 ${S} 126`,role:"group","aria-label":n}),P=o>i?O-28:O,f=d=>d>i?O:i===t?(I+P)/2:I+(P-I)*(d-t)/(i-t),h=b.map(d=>x?Math.log10(d.value):d.value),_=Math.min(...h),g=Math.max(...h),m=d=>_===g?(w+R)/2:R-(R-w)*((x?Math.log10(d):d)-_)/(g-_);for(const d of new Set(b.length?[Math.min(...b.map(N=>N.value)),Math.max(...b.map(N=>N.value))]:[])){const N=m(d);ne(y,"line",{x1:I,y1:N,x2:O,y2:N,class:"cv-grid"}),ne(y,"text",{x:I-6,y:N+3,"text-anchor":"end"},jn(d))}for(const d of new Set([t,Math.round((t+i)/2),i]))ne(y,"text",{x:f(d),y:120,"text-anchor":"middle"},String(d+1));o>i&&ne(y,"text",{x:f(o),y:120,"text-anchor":"end"},"End"),a>=t&&a<=i&&ne(y,"line",{x1:f(a),y1:5,x2:f(a),y2:108,class:"cv-current"});const A=b.filter(d=>d.type!=="rejected");A.length>1&&ne(y,"polyline",{points:A.map(d=>`${f(d.index)},${m(d.value)}`).join(" "),class:"cv-path"}),r.some(d=>d.value===null)&&(ne(y,"line",{x1:I,x2:O,y1:102,y2:102,class:"cv-grid"}),ne(y,"text",{x:I-6,y:105,"text-anchor":"end"},"Unevaluated")),r.length||ne(y,"text",{x:I,y:52},"No gradient was evaluated in this range.");for(const d of r){const N=d.label+(d.value===null?" · not evaluated":` · ${d.value}`),j={transform:`translate(${f(d.index)},${d.value===null?102:m(d.value)})`,class:`cv-point cv-${d.type}`};d.row&&Object.assign(j,{role:"button",tabindex:"-1","aria-label":N,"data-ordinal":d.row.ordinal});const F=ne(y,"g",j);ne(F,"title",{},N),ne(F,"circle",{r:7,fill:"transparent"}),d.row?.ordinal===a&&ne(F,"circle",{r:6.5,class:"cv-ring"}),d.type==="rejected"?ne(F,"path",{d:"M -3 -3 L 3 3 M -3 3 L 3 -3",class:"cv-cross"}):d.type==="final"?ne(F,"path",{d:"M 0 -4 L 4 0 L 0 4 L -4 0 Z",class:"cv-diamond"}):ne(F,"circle",{r:3.3,class:"cv-dot"}),d.row&&(F.onclick=()=>s(d.row.iteration,d.row.trial),F.onkeydown=L=>{if(L.key!=="Enter"&&L.key!==" ")return;L.preventDefault(),F.onclick(),e.querySelectorAll("figure")[c?1:0]?.querySelector(`[data-ordinal="${d.row.ordinal}"]`)?.focus()})}const E=Array.from(y.querySelectorAll('[role="button"]'));(E.find(d=>Number(d.dataset.ordinal)===a)??E[0])?.setAttribute("tabindex","0"),y.onkeydown=d=>{if(d.key!=="ArrowLeft"&&d.key!=="ArrowRight")return;const N=E.indexOf(d.target);N<0||(d.preventDefault(),E[Ue(N+(d.key==="ArrowLeft"?-1:1),0,E.length-1)].focus())}}function _t(e,n,r,t,i){if(e.querySelector(".cv-controls")||vt(e),e.hidden=!n,!n)return;const a=[];for(const[w,R]of n.iterations.entries())for(const[y,P]of R.trials.entries())a.push({iteration:w,trial:y,attempt:P,it:R,ordinal:a.length});const s=a.length-1;e.querySelector(".cv-controls").hidden=!a.length,e.querySelector(".cv-key").hidden=!a.length;const c=e.querySelector(".cv-charts");c.replaceChildren();const o=e.querySelector(".cv-note");if(!a.length){o.textContent="No line-search trials."+(Number.isFinite(n.residual)?` Final gradient ∞-norm ${jn(n.residual)}.`:"");return}const p=Ue(r.range?.[0]??0,0,s),l=Ue(r.range?.[1]??s,p,s);bt(e,p,l,s,t);const b=r.detail?a.findIndex(w=>w.iteration===r.iteration&&w.trial===r.trial):-1,x=[],S=[];for(const w of a.slice(p,l+1)){const{ordinal:R,iteration:y,trial:P,it:f,attempt:h}=w,_=`Newton ${y+1} · trial ${P+1}`;P===0&&(x.push({index:R,row:w,type:"iterate",value:f.energy,label:`Newton ${y+1} · starting potential`}),S.push({index:R,row:w,type:"iterate",value:f.residual,label:`Newton ${y+1} · gradient ∞-norm`})),x.push({index:R,row:w,type:h.accepted?"accepted":"rejected",value:h.energy,label:`${_} · ${h.reason}`})}const I=l===s&&Number.isFinite(n.residual);I&&S.push({index:l+1,type:"final",value:n.residual,label:"Step result · gradient ∞-norm"});const O={lo:p,hi:l,selected:b,onSelect:i,lastIndex:I?l+1:l};wn(c,"Incremental potential",x,O),wn(c,"Free gradient ∞-norm",S,{...O,gradient:!0}),o.textContent="Both charts use chronological trial numbers. Gradients are sampled at Newton iterates and the step result."}var ie=Uint8Array,se=Uint16Array,We=Uint32Array,Xe=new ie([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),$e=new ie([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),ln=new ie([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),zn=function(e,n){for(var r=new se(31),t=0;t<31;++t)r[t]=n+=1<<e[t-1];for(var i=new We(r[30]),t=1;t<30;++t)for(var a=r[t];a<r[t+1];++a)i[a]=a-r[t]<<5|t;return[r,i]},Hn=zn(Xe,2),Un=Hn[0],cn=Hn[1];Un[28]=258,cn[258]=28;var Bn=zn($e,0),xt=Bn[0],En=Bn[1],dn=new se(32768);for(var V=0;V<32768;++V){var he=(V&43690)>>>1|(V&21845)<<1;he=(he&52428)>>>2|(he&13107)<<2,he=(he&61680)>>>4|(he&3855)<<4,dn[V]=((he&65280)>>>8|(he&255)<<8)>>>1}var fe=(function(e,n,r){for(var t=e.length,i=0,a=new se(n);i<t;++i)e[i]&&++a[e[i]-1];var s=new se(n);for(i=0;i<n;++i)s[i]=s[i-1]+a[i-1]<<1;var c;if(r){c=new se(1<<n);var o=15-n;for(i=0;i<t;++i)if(e[i])for(var p=i<<4|e[i],l=n-e[i],b=s[e[i]-1]++<<l,x=b|(1<<l)-1;b<=x;++b)c[dn[b]>>>o]=p}else for(c=new se(t),i=0;i<t;++i)e[i]&&(c[i]=dn[s[e[i]-1]++]>>>15-e[i]);return c}),ve=new ie(288);for(var V=0;V<144;++V)ve[V]=8;for(var V=144;V<256;++V)ve[V]=9;for(var V=256;V<280;++V)ve[V]=7;for(var V=280;V<288;++V)ve[V]=8;var Fe=new ie(32);for(var V=0;V<32;++V)Fe[V]=5;var wt=fe(ve,9,0),Et=fe(ve,9,1),Tt=fe(Fe,5,0),At=fe(Fe,5,1),en=function(e){for(var n=e[0],r=1;r<e.length;++r)e[r]>n&&(n=e[r]);return n},pe=function(e,n,r){var t=n/8|0;return(e[t]|e[t+1]<<8)>>(n&7)&r},nn=function(e,n){var r=n/8|0;return(e[r]|e[r+1]<<8|e[r+2]<<16)>>(n&7)},fn=function(e){return(e+7)/8|0},Vn=function(e,n,r){(r==null||r>e.length)&&(r=e.length);var t=new(e.BYTES_PER_ELEMENT==2?se:e.BYTES_PER_ELEMENT==4?We:ie)(r-n);return t.set(e.subarray(n,r)),t},kt=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],ge=function(e,n,r){var t=new Error(n||kt[e]);if(t.code=e,Error.captureStackTrace&&Error.captureStackTrace(t,ge),!r)throw t;return t},St=function(e,n,r){var t=e.length;if(!t||r&&r.f&&!r.l)return n||new ie(0);var i=!n||r,a=!r||r.i;r||(r={}),n||(n=new ie(t*3));var s=function(_e){var be=n.length;if(_e>be){var xe=new ie(Math.max(be*2,_e));xe.set(n),n=xe}},c=r.f||0,o=r.p||0,p=r.b||0,l=r.l,b=r.d,x=r.m,S=r.n,I=t*8;do{if(!l){c=pe(e,o,1);var O=pe(e,o+1,3);if(o+=3,O)if(O==1)l=Et,b=At,x=9,S=5;else if(O==2){var P=pe(e,o,31)+257,f=pe(e,o+10,15)+4,h=P+pe(e,o+5,31)+1;o+=14;for(var _=new ie(h),g=new ie(19),m=0;m<f;++m)g[ln[m]]=pe(e,o+m*3,7);o+=f*3;for(var A=en(g),E=(1<<A)-1,C=fe(g,A,1),m=0;m<h;){var d=C[pe(e,o,E)];o+=d&15;var w=d>>>4;if(w<16)_[m++]=w;else{var N=0,j=0;for(w==16?(j=3+pe(e,o,3),o+=2,N=_[m-1]):w==17?(j=3+pe(e,o,7),o+=3):w==18&&(j=11+pe(e,o,127),o+=7);j--;)_[m++]=N}}var F=_.subarray(0,P),L=_.subarray(P);x=en(F),S=en(L),l=fe(F,x,1),b=fe(L,S,1)}else ge(1);else{var w=fn(o)+4,R=e[w-4]|e[w-3]<<8,y=w+R;if(y>t){a&&ge(0);break}i&&s(p+R),n.set(e.subarray(w,y),p),r.b=p+=R,r.p=o=y*8,r.f=c;continue}if(o>I){a&&ge(0);break}}i&&s(p+131072);for(var z=(1<<x)-1,U=(1<<S)-1,B=o;;B=o){var N=l[nn(e,o)&z],M=N>>>4;if(o+=N&15,o>I){a&&ge(0);break}if(N||ge(2),M<256)n[p++]=M;else if(M==256){B=o,l=null;break}else{var k=M-254;if(M>264){var m=M-257,$=Xe[m];k=pe(e,o,(1<<$)-1)+Un[m],o+=$}var W=b[nn(e,o)&U],ee=W>>>4;W||ge(3),o+=W&15;var L=xt[ee];if(ee>3){var $=$e[ee];L+=nn(e,o)&(1<<$)-1,o+=$}if(o>I){a&&ge(0);break}i&&s(p+131072);for(var Y=p+k;p<Y;p+=4)n[p]=n[p-L],n[p+1]=n[p+1-L],n[p+2]=n[p+2-L],n[p+3]=n[p+3-L];p=Y}}r.l=l,r.p=B,r.b=p,r.f=c,l&&(c=1,r.m=x,r.d=b,r.n=S)}while(!c);return p==n.length?n:Vn(n,0,p)},me=function(e,n,r){r<<=n&7;var t=n/8|0;e[t]|=r,e[t+1]|=r>>>8},Ne=function(e,n,r){r<<=n&7;var t=n/8|0;e[t]|=r,e[t+1]|=r>>>8,e[t+2]|=r>>>16},tn=function(e,n){for(var r=[],t=0;t<e.length;++t)e[t]&&r.push({s:t,f:e[t]});var i=r.length,a=r.slice();if(!i)return[Wn,0];if(i==1){var s=new ie(r[0].s+1);return s[r[0].s]=1,[s,1]}r.sort(function(h,_){return h.f-_.f}),r.push({s:-1,f:25001});var c=r[0],o=r[1],p=0,l=1,b=2;for(r[0]={s:-1,f:c.f+o.f,l:c,r:o};l!=i-1;)c=r[r[p].f<r[b].f?p++:b++],o=r[p!=l&&r[p].f<r[b].f?p++:b++],r[l++]={s:-1,f:c.f+o.f,l:c,r:o};for(var x=a[0].s,t=1;t<i;++t)a[t].s>x&&(x=a[t].s);var S=new se(x+1),I=pn(r[l-1],S,0);if(I>n){var t=0,O=0,w=I-n,R=1<<w;for(a.sort(function(_,g){return S[g.s]-S[_.s]||_.f-g.f});t<i;++t){var y=a[t].s;if(S[y]>n)O+=R-(1<<I-S[y]),S[y]=n;else break}for(O>>>=w;O>0;){var P=a[t].s;S[P]<n?O-=1<<n-S[P]++-1:++t}for(;t>=0&&O;--t){var f=a[t].s;S[f]==n&&(--S[f],++O)}I=n}return[new ie(S),I]},pn=function(e,n,r){return e.s==-1?Math.max(pn(e.l,n,r+1),pn(e.r,n,r+1)):n[e.s]=r},Tn=function(e){for(var n=e.length;n&&!e[--n];);for(var r=new se(++n),t=0,i=e[0],a=1,s=function(o){r[t++]=o},c=1;c<=n;++c)if(e[c]==i&&c!=n)++a;else{if(!i&&a>2){for(;a>138;a-=138)s(32754);a>2&&(s(a>10?a-11<<5|28690:a-3<<5|12305),a=0)}else if(a>3){for(s(i),--a;a>6;a-=6)s(8304);a>2&&(s(a-3<<5|8208),a=0)}for(;a--;)s(i);a=1,i=e[c]}return[r.subarray(0,t),n]},Ie=function(e,n){for(var r=0,t=0;t<n.length;++t)r+=e[t]*n[t];return r},qn=function(e,n,r){var t=r.length,i=fn(n+2);e[i]=t&255,e[i+1]=t>>>8,e[i+2]=e[i]^255,e[i+3]=e[i+1]^255;for(var a=0;a<t;++a)e[i+a+4]=r[a];return(i+4+t)*8},An=function(e,n,r,t,i,a,s,c,o,p,l){me(n,l++,r),++i[256];for(var b=tn(i,15),x=b[0],S=b[1],I=tn(a,15),O=I[0],w=I[1],R=Tn(x),y=R[0],P=R[1],f=Tn(O),h=f[0],_=f[1],g=new se(19),m=0;m<y.length;++m)g[y[m]&31]++;for(var m=0;m<h.length;++m)g[h[m]&31]++;for(var A=tn(g,7),E=A[0],C=A[1],d=19;d>4&&!E[ln[d-1]];--d);var N=p+5<<3,j=Ie(i,ve)+Ie(a,Fe)+s,F=Ie(i,x)+Ie(a,O)+s+14+3*d+Ie(g,E)+(2*g[16]+3*g[17]+7*g[18]);if(N<=j&&N<=F)return qn(n,l,e.subarray(o,o+p));var L,z,U,B;if(me(n,l,1+(F<j)),l+=2,F<j){L=fe(x,S,0),z=x,U=fe(O,w,0),B=O;var M=fe(E,C,0);me(n,l,P-257),me(n,l+5,_-1),me(n,l+10,d-4),l+=14;for(var m=0;m<d;++m)me(n,l+3*m,E[ln[m]]);l+=3*d;for(var k=[y,h],$=0;$<2;++$)for(var W=k[$],m=0;m<W.length;++m){var ee=W[m]&31;me(n,l,M[ee]),l+=E[ee],ee>15&&(me(n,l,W[m]>>>5&127),l+=W[m]>>>12)}}else L=wt,z=ve,U=Tt,B=Fe;for(var m=0;m<c;++m)if(t[m]>255){var ee=t[m]>>>18&31;Ne(n,l,L[ee+257]),l+=z[ee+257],ee>7&&(me(n,l,t[m]>>>23&31),l+=Xe[ee]);var Y=t[m]&31;Ne(n,l,U[Y]),l+=B[Y],Y>3&&(Ne(n,l,t[m]>>>5&8191),l+=$e[Y])}else Ne(n,l,L[t[m]]),l+=z[t[m]];return Ne(n,l,L[256]),l+z[256]},Nt=new We([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),Wn=new ie(0),It=function(e,n,r,t,i,a){var s=e.length,c=new ie(t+s+5*(1+Math.ceil(s/7e3))+i),o=c.subarray(t,c.length-i),p=0;if(!n||s<8)for(var l=0;l<=s;l+=65535){var b=l+65535;b>=s&&(o[p>>3]=a),p=qn(o,p+1,e.subarray(l,b))}else{for(var x=Nt[n-1],S=x>>>13,I=x&8191,O=(1<<r)-1,w=new se(32768),R=new se(O+1),y=Math.ceil(r/3),P=2*y,f=function(Ze){return(e[Ze]^e[Ze+1]<<y^e[Ze+2]<<P)&O},h=new We(25e3),_=new se(288),g=new se(32),m=0,A=0,l=0,E=0,C=0,d=0;l<s;++l){var N=f(l),j=l&32767,F=R[N];if(w[j]=F,R[N]=j,C<=l){var L=s-l;if((m>7e3||E>24576)&&L>423){p=An(e,o,0,h,_,g,A,E,d,l-d,p),E=m=A=0,d=l;for(var z=0;z<286;++z)_[z]=0;for(var z=0;z<30;++z)g[z]=0}var U=2,B=0,M=I,k=j-F&32767;if(L>2&&N==f(l-k))for(var $=Math.min(S,L)-1,W=Math.min(32767,l),ee=Math.min(258,L);k<=W&&--M&&j!=F;){if(e[l+U]==e[l+U-k]){for(var Y=0;Y<ee&&e[l+Y]==e[l+Y-k];++Y);if(Y>U){if(U=Y,B=k,Y>$)break;for(var _e=Math.min(k,Y-2),be=0,z=0;z<_e;++z){var xe=l-k+z+32768&32767,ht=w[xe],bn=xe-ht+32768&32767;bn>be&&(be=bn,F=xe)}}}j=F,F=w[j],k+=j-F+32768&32767}if(B){h[E++]=268435456|cn[U]<<18|En[B];var _n=cn[U]&31,xn=En[B]&31;A+=Xe[_n]+$e[xn],++_[257+_n],++g[xn],C=l+U,++m}else h[E++]=e[l],++_[e[l]]}}p=An(e,o,a,h,_,g,A,E,d,l-d,p)}return Vn(c,0,t+fn(p)+i)},Mt=function(e,n,r,t,i){return It(e,n.level==null?6:n.level,n.mem==null?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):12+n.mem,r,t,!0)};function Ot(e,n){return Mt(e,{},0,0)}function Xn(e,n){return St(e,n)}var Ct=typeof TextDecoder<"u"&&new TextDecoder,Rt=0;try{Ct.decode(Wn,{stream:!0}),Rt=1}catch{}const mn=["initial","velocity"],je=32768,$n=1e5;function Yn(e){const n=e&127,r=n>>3,t=n&7;if(!Number.isInteger(e)||e<0||e>255||n===127)throw Error("Invalid E4M3 value.");const i=r===0?t/512:(1+t/8)*2**(r-7);return e&128?-i:i}const rn=Array.from({length:127},(e,n)=>Yn(n));function Ft(e){const n=Math.abs(e);if(!Number.isFinite(e)||n>448)throw Error("Increase the global multiplier to reach this value.");let r=0,t=126;for(;r<t;){const i=r+t>>1;rn[i]<n?r=i+1:t=i}if(r){const i=(rn[r-1]+rn[r])/2;(n<i||n===i&&r&1)&&r--}return r|(e<0||Object.is(e,-0)?128:0)}function De(e,n,r,t,i){if(!mn.includes(n)||!Number.isInteger(r)||r<0||r>=e.rest.length||t.length!==2)throw Error("Invalid packed node vector.");const a=t.map((s,c)=>{const o=Yn(s)*i;return n==="initial"?e.rest[r][c]+o:o});if(a.some(s=>!Number.isFinite(s)||Math.abs(s)>$n))throw Error("This multiplier puts a node or velocity outside the editor range.");return a}function Ye(e,n){return n==="initial"?e.initial:e.velocities}function Pt(e,n,r,t){const i=(n==="velocity"?e.velocityMultiplier:e.dragScale)??1,a=t.map((c,o)=>Ft((n==="initial"?c-e.rest[r][o]:c)/i)),s=De(e,n,r,a,i);e.dragData??={},(e.dragData[n]??={})[r]=a,Ye(e,n)[r]=s}function un(e,n,r){const t=e.dragData?.[n];t&&(delete t[r],Object.keys(t).length||delete e.dragData[n],Object.keys(e.dragData).length||delete e.dragData)}function Be(e){if(!Number.isFinite(e)||e<2**-12||e>2**12)throw Error("Invalid drag multiplier.")}function Lt(e,n){Be(n);const r=[];for(const[t,i]of Object.entries(e.dragData?.initial??{}))r.push(["initial",+t,De(e,"initial",+t,i,n)]);for(const[t,i,a]of r)Ye(e,t)[i]=a;e.dragScale=n}function Dt(e,n){Be(n);const r=e.velocityMultiplier??1,t=e.velocities.map((i,a)=>{const s=e.dragData?.velocity?.[a];if(s)return De(e,"velocity",a,s,n);const c=i.map(o=>o*(n/r));if(c.some(o=>!Number.isFinite(o)||Math.abs(o)>$n))throw Error("This multiplier puts a velocity outside the editor range.");return c});e.velocities=t,e.velocityMultiplier=n}const Jn=["mode","step","iteration","trial","detail","selected","tool","picks","camera","settings","range","savedReplay","initialPin"],Gn=["dt","steps","young","poisson","density","gravity","groundY","dHat","kappa","maxNewton","tolerance","collision","armijo","shrink","maxTrials"],Re=(e,n)=>JSON.stringify(e)===JSON.stringify(n),Kn=(e,n)=>e.rest.length===n.rest.length?n.velocities:e.rest.map(()=>[0,0]);function kn(e,n,r){const t=[];return r.forEach((i,a)=>{e[i]!==void 0&&!Re(e[i],n[i])&&t.push(a,e[i])}),t}function Sn(e,n,r){const t={...n};if(!Array.isArray(e)||e.length%2)throw Error("Invalid settings.");for(let i=0;i<e.length;i+=2){const a=e[i];if(!Number.isInteger(a)||a<0||a>=r.length)throw Error("Unknown setting.");t[r[a]]=e[i+1]}return t}function Nn(e,n,r){const t=[];return e.forEach((i,a)=>{!r?.[a]&&!Re(i,n[a])&&t.push(a,...i)}),t}function In(e,n){const r=n.map(t=>[...t]);if(!Array.isArray(e)||e.length%3)throw Error("Invalid coordinate edits.");for(let t=0;t<e.length;t+=3){const i=e[t];if(!Number.isInteger(i)||i<0||i>=r.length)throw Error("Invalid node index.");r[i]=[e[t+1],e[t+2]]}return r}function jt(e,n,r,t){const i={};e.backend!==r.backend&&(i.b=e.backend),Re(e.rest,r.rest)||(i.r=e.rest),Re(e.triangles,r.triangles)||(i.t=e.triangles),e.pinned.length&&(i.p=e.pinned),e.dragScale!==void 0&&(i.s=e.dragScale),e.velocityMultiplier!==void 0&&(i.m=e.velocityMultiplier);for(const[b,x]of[["i",Nn(e.initial,e.rest,e.dragData?.initial)],["v",Nn(e.velocities,Kn(e,r),e.dragData?.velocity)],["c",kn(e.params,r.params,Gn)],["w",kn(n,t,Jn)]])x.length&&(i[b]=x);const a=new TextEncoder().encode(JSON.stringify(i)),s=[];for(const[b,x]of mn.entries())for(const[S,I]of Object.entries(e.dragData?.[x]??{})){const O=De(e,x,+S,I,(x==="velocity"?e.velocityMultiplier:e.dragScale)??1);if(!Re(O,Ye(e,x)[S]))throw Error("Drag values differ from their stored coordinates.");s.push(b<<7|Number(S),...I)}if(a.length+s.length+2>je)throw Error("This scene exceeds the share-link size limit.");const c=Uint8Array.from([a.length&255,a.length>>8,...a,...s]),o=Ot(c),p=o.length<c.length,l=p?o:c;return"#ipc3="+(p?"01":"00")+Array.from(l,b=>b.toString(16).padStart(2,"0")).join("")}function zt(e,n,r){if(e.length>2*(je+1)||!/^(?:[\da-f]{2})+$/i.test(e))throw Error("Invalid hexadecimal scene link.");const t=Uint8Array.from(e.match(/../g),o=>parseInt(o,16));if(t[0]>1)throw Error("Unknown compression method.");const i=t[0]===0?t.subarray(1):Xn(t.subarray(1),new Uint8Array(je+1));if(i.length<2||i.length>je)throw Error("Invalid scene length.");const a=2+i[0]+256*i[1];if(a>i.length||(i.length-a)%3)throw Error("Incomplete packed scene.");const s=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(i.subarray(2,a))),c={...n,backend:s.b??n.backend,rest:s.r??n.rest,triangles:s.t??n.triangles,pinned:s.p??[],params:Sn(s.c??[],n.params,Gn)};if(!Array.isArray(c.rest)||c.rest.length>24)throw Error("Invalid rest mesh.");c.initial=In(s.i??[],c.rest),c.velocities=In(s.v??[],Kn(c,n)),s.s!==void 0&&(Be(s.s),c.dragScale=s.s),s.m!==void 0&&(Be(s.m),c.velocityMultiplier=s.m);for(let o=a;o<i.length;o+=3){const p=mn[i[o]>>7],l=i[o]&127,b=[i[o+1],i[o+2]],x=De(c,p,l,b,(p==="velocity"?c.velocityMultiplier:c.dragScale)??1);c.dragData??={};const S=c.dragData[p]??={};if(S[l])throw Error("Duplicate packed node vector.");S[l]=b,Ye(c,p)[l]=x}return{scene:c,view:Sn(s.w??[],r,Jn)}}const Mn="#ipc2=",On="#ipc1=",Ht=["polyfem","polyfem-js","polyfem-compare","wasm","js","compare"],an=32*1024,Ut=["rest","initial","velocity","replay","source"],Zn={dt:[1e-4,.2],steps:[1,120],young:[.01,1e5],poisson:[0,.49],density:[.01,1e3],gravity:[0,100],groundY:[-100,100],dHat:[.001,2],kappa:[.001,1e6],maxNewton:[1,50],tolerance:[1e-10,.1],armijo:[1e-6,.25],shrink:[.1,.9],maxTrials:[1,40]};function hn(){const e=[[-.64,.14],[.47,.22],[.36,1.03],[-.58,.93]];return{backend:"polyfem",rest:e,initial:e.map(n=>n.slice()),velocities:[[.55,-6],[.35,-6.4],[.35,-6.4],[.55,-6]],triangles:[[0,1,2],[0,2,3]],pinned:[],params:{dt:.025,steps:45,young:90,poisson:.3,density:1,gravity:9.81,groundY:0,dHat:.08,kappa:200,maxNewton:35,tolerance:1e-6,collision:!0,armijo:1e-4,shrink:.5,maxTrials:40}}}function Bt(){return hn()}function ze(){return{mode:"rest",step:0,iteration:0,trial:0,detail:!1}}function Vt(e){if(!Ht.includes(e.backend))throw new Error("Unknown solver backend.");const n=e.rest?.length;for(const t of[e.rest,e.initial,e.velocities])if(!Array.isArray(t)||t.length!==n||n>24||!t.every(i=>Array.isArray(i)&&i.length===2&&i.every(a=>Number.isFinite(a)&&Math.abs(a)<=1e5)))throw new Error("Invalid node coordinates or velocities.");const r=t=>Number.isInteger(t)&&t>=0&&t<n;if(!Array.isArray(e.triangles)||e.triangles.length>40||!e.triangles.every(t=>Array.isArray(t)&&t.length===3&&t.every(r))||!Array.isArray(e.pinned)||!e.pinned.every(r))throw new Error("Invalid triangle or fixed-node index.");for(const[t,[i,a]]of Object.entries(Zn)){const s=e.params?.[t];if(!Number.isFinite(s)||s<i||s>a||["steps","maxNewton","maxTrials"].includes(t)&&!Number.isInteger(s))throw new Error(`Invalid parameter ${t}.`)}if(typeof e.params.collision!="boolean")throw new Error("Invalid collision setting.")}function Qn(e,n){const r=e.backend===void 0?{...e,backend:"js"}:e;return jt(r,n,hn(),ze())}function qt(e=location.hash){const n={scene:Bt(),view:ze()};if(!e)return n;try{let r,t;if(e.startsWith("#ipc3="))({scene:r,view:t}=zt(e.slice(6),hn(),ze()));else{const i=e.startsWith(On);if(!i&&!e.startsWith(Mn))throw new Error("Unknown link version.");const a=e.slice(i?On.length:Mn.length);if(a.length>an*1.4||!/^[a-zA-Z0-9_-]+$/.test(a))throw new Error("Invalid link encoding.");const s=Uint8Array.from(atob(a.replaceAll("-","+").replaceAll("_","/")),o=>o.charCodeAt(0)),c=Xn(s,new Uint8Array(an+1));if(c.length>an)throw new Error("Scene exceeds the size limit.");({scene:r,view:t}=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(c))),i&&r.backend===void 0&&(r.backend="js")}for(const i of["armijo","shrink","maxTrials"])r.params[i]===void 0&&(r.params[i]=n.scene.params[i]);if(Vt(r),!t||!Ut.includes(t.mode))throw new Error("Invalid editor or replay mode.");for(const i of["step","iteration","trial"])if(!Number.isSafeInteger(t[i])||t[i]<0)throw new Error("Invalid replay selection.");return{scene:r,view:{...ze(),...t}}}catch(r){return{...n,warning:`Could not open this scene. ${r.message}`}}}let Ee,we,Me=12,Cn=0;function et(){if(clearTimeout(Ee),Ee=void 0,!we)return;const e=performance.now();if(Me=Math.min(12,Me+(e-Cn)/400),Cn=e,Me<1){Ee=setTimeout(et,Math.ceil((1-Me)*400));return}location.href!==we&&(history.replaceState(null,"",we),Me-=1),we=void 0}function Wt(e,n){const r=new URL(location.href);return r.hash=Qn(e,n),we=r.href,Ee||et(),r.href}if(typeof window<"u"){let e=function(){clearTimeout(Ee),Ee=void 0,we=void 0};window.addEventListener("popstate",e),window.addEventListener("hashchange",e)}const Xt="76205bfd1247570abbb9e552347b8b44cc62b0b2",$t=[{id:"clamped-triangle",scene:{backend:"polyfem",rest:[[0,0],[1,0],[.5,1]],initial:[[0,0],[1,0],[.5,1]],velocities:[[0,0],[0,0],[.7,-2.5]],triangles:[[0,1,2]],pinned:[0,1],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,0],[1,0],[.5,1]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,0],[1,0],[.5164334085778781,.9495342947979925]],acceptedAlphas:[1,1,1]},{step:2,time:.05,positions:[[0,0],[1,0],[.5308636477128545,.9189958618135469]],acceptedAlphas:[1,1,1]},{step:3,time:.07500000000000001,positions:[[0,0],[1,0],[.5425333113514621,.9106350348790093]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[0,0],[1,0],[.5508994076656185,.9215278384914645]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[0,0],[1,0],[.5556533852270572,.9454756427039739]],acceptedAlphas:[1,1]},{step:6,time:.15000000000000002,positions:[[0,0],[1,0],[.5567256499323121,.9751924498613211]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[0,0],[1,0],[.5542752426393407,1.0040032297637047]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[0,0],[1,0],[.5486662110701797,1.0268599995780476]],acceptedAlphas:[1,1]}]},{id:"ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-2],[0,-2],[0,-2]],triangles:[[0,1,2]],pinned:[],params:{dt:.025,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.025,positions:[[0,.09999999999999999],[1,.1],[.5,1.0999999999999999]],acceptedAlphas:[1]},{step:2,time:.05,positions:[[-.0010950758939831371,.06978226835676596],[1.0010950758939832,.06978226835676596],[.5,1.0535317764075693]],acceptedAlphas:[1,1,1,1,1,1]},{step:3,time:.07500000000000001,positions:[[-.004876736124353086,.06720988908934754],[1.0048767361243531,.06720988908934754],[.5,1.0178317204504754]],acceptedAlphas:[1,1,1]},{step:4,time:.1,positions:[[-.011040261579096418,.07159374182091813],[1.0110402615790963,.07159374182091813],[.5,.9978430952884986]],acceptedAlphas:[1,1,1,1]},{step:5,time:.125,positions:[[-.017424818806790462,.07446949968346098],[1.0174248188067905,.07446949968346098],[.5,.9940097527507415]],acceptedAlphas:[1,1,1,1]},{step:6,time:.15000000000000002,positions:[[-.0214250355613755,.07538202246638055],[1.0214250355613754,.07538202246638055],[.5,1.0033347503815755]],acceptedAlphas:[1,1,1]},{step:7,time:.17500000000000002,positions:[[-.021325422584530265,.07578714446998641],[1.0213254225845303,.0757871444699864],[.5,1.0213840071718412]],acceptedAlphas:[1,1]},{step:8,time:.2,positions:[[-.016914613820145107,.0765799252190838],[1.016914613820145,.07657992521908379],[.5,1.043772912288016]],acceptedAlphas:[1,1,1]}]},{id:"ccd-ground-impact",scene:{backend:"polyfem",rest:[[0,.15],[1,.15],[.5,1.15]],initial:[[0,.15],[1,.15],[.5,1.15]],velocities:[[0,-4],[0,-4],[0,-4]],triangles:[[0,1,2]],pinned:[],params:{dt:.055,steps:8,young:90,poisson:.3,density:1,gravity:0,groundY:0,dHat:.08,kappa:200,collision:!0,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[0,.15],[1,.15],[.5,1.15]],acceptedAlphas:[]},{step:1,time:.055,positions:[[-.010233016552249499,.06673312951628989],[1.0102330165522495,.06673312951628989],[.5,.9991381397156187]],acceptedAlphas:[.340681791305542,1,1,1,1,1]},{step:2,time:.11,positions:[[-.02338665976476967,.06808614287613736],[1.0233866597647696,.06808614287613736],[.5,.9585404521695099]],acceptedAlphas:[1,1,1]},{step:3,time:.165,positions:[[-.02416673789296134,.07369341288092676],[1.0241667378929613,.07369341288092676],[.5,.9915859194341713]],acceptedAlphas:[1,1,1,1]},{step:4,time:.22,positions:[[-.01239692217315375,.07710070308433253],[1.0123969221731537,.07710070308433253],[.5,1.0469005216207057]],acceptedAlphas:[1,1,1,1]},{step:5,time:.275,positions:[[.0010987745137286296,.08480365180746859],[.9989012254862714,.08480365180746859],[.5,1.0936238067677797]],acceptedAlphas:[1,1,1,1]},{step:6,time:.33,positions:[[.0078049069059686555,.10097086395461607],[.9921950930940313,.10097086395461607],[.5,1.1234185650668307]],acceptedAlphas:[1,1,1]},{step:7,time:.385,positions:[[.007066955196899137,.1233219040345769],[.9929330448031009,.1233219040345769],[.5,1.140845667500255]],acceptedAlphas:[1,1]},{step:8,time:.44,positions:[[.0029013494193393928,.14776558199445883],[.9970986505806606,.14776558199445883],[.5,1.154087494173837]],acceptedAlphas:[1,1]}]},{id:"interior-pin-and-detached-island",scene:{backend:"polyfem",rest:[[0,0],[1,0],[1,1],[0,1],[.5,.5],[2,0],[3,0],[2.5,1]],initial:[[.03,.01],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],velocities:[[.2,.3],[-.1,-.3],[.08,.9],[-.7,-.46],[0,0],[.7,-.4],[.7,-.4],[.7,-.4]],triangles:[[2,3,4],[1,2,4],[5,6,7],[0,1,4],[3,0,4]],pinned:[4],params:{dt:.025,steps:5,young:90,poisson:.3,density:3.7,gravity:9.81,groundY:0,dHat:.08,kappa:200,collision:!1,maxNewton:50,tolerance:1e-9,armijo:1e-4,shrink:.5,maxTrials:40}},frames:[{step:0,time:0,positions:[[.03,.010000000000000002],[1.04,-.01],[1.01,1.02],[-.03,.99],[.53,.55],[2.11,-.02],[3.11,-.02],[2.61,.98]],acceptedAlphas:[]},{step:1,time:.025,positions:[[.03768624077066424,.014025107431457545],[1.0348422296699875,-.018064363268503924],[1.012103236506,1.0381027868780464],[-.045159394006559085,.9744979399376527],[.53,.55],[2.1275,-.036131250000000004],[3.1275,-.036131250000000004],[2.6275,.9638687499999999]],acceptedAlphas:[1,1]},{step:2,time:.05,positions:[[.04747192909230258,.013971684512035554],[1.0274080894669444,-.02620244147935486],[1.0135030838531933,1.0509093797606188],[-.057819478432955984,.9555504473215117],[.53,.55],[2.145,-.05839375000000001],[3.145,-.058393750000000015],[2.645,.94160625]],acceptedAlphas:[1,1]},{step:3,time:.07500000000000001,positions:[[.05877096035215283,.00943807477003783],[1.0182890715859736,-.034060393113829204],[1.013810336954147,1.0581509124583528],[-.06815792966452533,.9340228280174554],[.53,.55],[2.1624999999999996,-.08678750000000002],[3.1624999999999996,-.08678750000000003],[2.6624999999999996,.9132125]],acceptedAlphas:[1,1]},{step:4,time:.1,positions:[[.07106852931854644,.00030095423359433445],[1.0082371209865668,-.041394164174912304],[1.0129891566201854,1.0601409043557235],[-.07660538282208029,.9109746305466311],[.53,.55],[2.1799999999999997,-.12131250000000003],[3.1799999999999997,-.12131250000000005],[2.6799999999999997,.8786875]],acceptedAlphas:[1,1]},{step:5,time:.125,positions:[[.0839665513010375,-.013233658314544948],[.9980952226026255,-.04803588161467615],[1.011267220280283,1.0576838316345183],[-.08373407234657122,.8875431903251216],[.53,.55],[2.1975,-.16196875000000005],[3.1975,-.16196875000000005],[2.6975,.8380312499999999]],acceptedAlphas:[1,1]}]}],nt={revision:Xt,cases:$t},Yt=`#include "trace.hpp"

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
`,Jt=`diff --git a/CMakeLists.txt b/CMakeLists.txt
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
`,Gt=`diff --git a/src/polysolve/nonlinear/Problem.hpp b/src/polysolve/nonlinear/Problem.hpp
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
`,Kt=`// Freestanding 2D IPC kernel. The host supplies validated topology and collects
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
`,Zt=`template <typename T> IPC_TOOLKIT_HOST_DEVICE T barrier(const T d, const T dhat)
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
`,Qt=`// Adapted from PolySolve Backtracking::compute_descent_step_size and Armijo::criteria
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
`,er=`// Scheduling adapter for a single Web Worker. Pinned upstream kernels see one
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
`,nr=`MIT License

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
`,tr=`MIT License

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
`,on="https://github.com/polyfem/polyfem/blob/"+nt.revision,Rn="https://github.com/polyfem/polysolve/blob/2c110641867c01de40418b56f2586f590c17c862",rr="https://github.com/ipc-sim/ipc-toolkit/blob/dff05854d74617f1e21ccb2bb321c45d7b4c6802",sn="https://github.com/lemma-farm/paraweb/tree/main/paraweb",ir=import.meta.url,ar=new URL("../polyfem-engine/THIRD-PARTY-NOTICES.txt",ir);function or(e){e.innerHTML=`<article class="source-notes">
    <h2>C/C++ source</h2>
    <h3>PolyFEM reference solver</h3>
    <p>The PolyFEM backend cross-compiles the upstream C++ solver at <code>76205bfd</code> with Emscripten. PolyFEM assembles the P1 neo-Hookean material and advances it with implicit Euler. IPC Toolkit builds its collision set and evaluates contact. PolySolve computes the sparse Newton update and runs its line search. The playground supplies the scene as native input files in browser memory. <a href="${on}/src/polyfem/assembler/NeoHookeanElasticity.cpp">Material</a> · <a href="${on}/src/polyfem/time_integrator/ImplicitEuler.cpp">Time integrator</a> · <a href="${on}/src/polyfem/solver/forms/BarrierContactForm.cpp">Contact</a> · <a href="${Rn}/src/polysolve/nonlinear/line_search/LineSearch.cpp">Line search</a></p>
    <p>We compile for one worker with Eigen’s SparseLU and disable Python, shape optimization and optional desktop linear solvers. Our adapter executes parallel loops serially. Fixed-width integers replace platform-dependent integer sizes. For a collision-limited step, PolySolve on desktop rounds the step bound downward. WebAssembly has fixed rounding, so the port uses a fused multiply-add to detect upward rounding and moves the result one representable value toward zero only when needed. The portable SVD path also avoids x86 instructions and floating-point exception flags. The trace hooks capture the upstream solver’s own vectors and decisions. <a href="${sn}/polyfem-wasm">Build and patches</a></p>
    <p>The editor writes one affine initial field per rest triangle, a table of prescribed displacements for fixed nodes, and a stationary obstacle edge for ground contact. We convert returned displacements to world positions in input-node order. When all nodes are fixed, the adapter returns that prescribed position at every step with zero velocities and zero Newton iterations.</p>
    <p><strong>PolyFEM (JavaScript)</strong> is a second link of the same upstream C++ objects, generated with Emscripten and Binaryen. <strong>Compare PolyFEM</strong> runs both versions on your scene and compares every recorded field, including failed steps. The first difference is displayed with its trace location. <a href="${sn}/polyfem-wasm/build-js.py">JavaScript link recipe</a> · <a href="${ar.href}">Third-party notices</a></p>
    <h3>Compact C and JavaScript solvers</h3>
    <p>The compact WebAssembly backend compiles the original IPC Toolkit barrier energy and its first two derivatives at <code>dff05854</code>. A scalar adapter evaluates these on normalized squared distance and applies the contact stiffness. Our backtracking wrapper follows PolySolve’s step-length update and Armijo inequality. <a href="${rr}/src/ipc/barrier/barrier.cpp">Original barrier templates</a> · <a href="${Rn}/src/polysolve/nonlinear/line_search/Armijo.cpp">Original acceptance test</a></p>
    <p>We wrote the compact P1 assembly, pair enumeration, continuous collision check, dense shifted Cholesky solve, time-step loop and trace collection. The compact JavaScript implementation shares input preparation with compact C and computes its own updates. The compact and full solvers use different contact and Newton strategies, so their iteration histories can differ on the same scene.</p>
    <h3>Checks against desktop PolyFEM</h3>
    <p>We ran these scenes through the desktop executable and the upstream Wasm build with the same inputs. Across 29 time steps, the largest nodal coordinate difference was 2.22 × 10⁻¹⁶ mesh units. The solvers accepted the same number of Newton updates in every step, 83 in total. Each accepted step length agreed within 10⁻⁶. Open a scene to inspect its first Newton update. <a href="${sn}/tests/reference">Inputs and verification script</a></p>
    <table><thead><tr><th>Native reference scene</th><th>Steps</th><th>Accepted updates</th></tr></thead><tbody></tbody></table>
    <p><strong>Compare compact C and JS</strong> checks your scene’s complete numerical trace for exact equality, including coordinates, residuals, energies, Newton directions and line-search decisions.</p>
    <h3>Inspect the shipped source</h3>
    <label>File <select class="source-file"></select></label><pre tabindex="0"><code></code></pre>
  </article>`;const n=e.querySelector("tbody");for(const s of nt.cases){const c=n.insertRow(),o=document.createElement("a");o.href=Qn({...s.scene,backend:"polyfem"},{mode:"replay",step:1,iteration:0,trial:0,detail:!0}),o.textContent={"clamped-triangle":"Clamped triangle","ground-impact":"Ground impact","ccd-ground-impact":"Fast ground impact","interior-pin-and-detached-island":"Interior pin and detached triangle"}[s.id],c.insertCell().append(o),c.insertCell().textContent=s.scene.params.steps,c.insertCell().textContent=s.frames.reduce((p,l)=>p+(l.acceptedAlphas?.length??0),0)}const r={"trace.cpp · browser trace adapter":Yt,"PolyFEM · complete source patch":Jt,"PolySolve · complete source patch":Gt,"solver.c · compact solver":Kt,"IPC Toolkit · original barrier templates":Zt,"backtracking.cpp · compact Armijo wrapper":Qt,"serial.hpp · single-worker scheduling":er,"IPC Toolkit · MIT license":nr,"PolySolve · MIT license":tr},t=e.querySelector(".source-file"),i=e.querySelector("pre code");for(const s of Object.keys(r))t.add(new Option(s,s));const a=()=>{i.textContent=r[t.value]};t.addEventListener("change",a),a()}const Fn=.22,sr="#f7f9f4";function lr(e,n,r,t,i){const a=e.getContext("2d");let s=[0,.8],c=3.2,o=null,p=1;function l([f,h]){return[(f-s[0])*p+e.clientWidth/2,(s[1]-h)*p+e.clientHeight/2]}function b(f){const h=e.getBoundingClientRect();return[(f.clientX-h.left-h.width/2)/p+s[0],s[1]-(f.clientY-h.top-h.height/2)/p]}function x(f,h,_,g=1,m=[]){const[A,E]=l(f),[C,d]=l(h);a.beginPath(),a.moveTo(A,E),a.lineTo(C,d),a.strokeStyle=_,a.lineWidth=g,a.setLineDash(m),a.stroke(),a.setLineDash([])}function S(f,h,_){x(f,h,_,1.8);const[g,m]=l(f),[A,E]=l(h),C=Math.atan2(E-m,A-g),d=Math.min(9,Math.hypot(A-g,E-m)*.5);a.fillStyle=_,a.beginPath(),a.moveTo(A,E),a.lineTo(A-d*Math.cos(C-.45),E-d*Math.sin(C-.45)),a.lineTo(A-d*Math.cos(C+.45),E-d*Math.sin(C+.45)),a.fill()}function I(f,h,_,g,m=[]){a.strokeStyle=_,a.fillStyle=g,a.lineWidth=1.8,a.setLineDash(m);for(const A of h)a.beginPath(),A.forEach((E,C)=>{const[d,N]=l(f[E]);C===0?a.moveTo(d,N):a.lineTo(d,N)}),a.closePath(),a.fill(),a.stroke();a.setLineDash([])}function O(f,h){return f.initial[h].map((_,g)=>_+Fn*f.velocities[h][g])}function w(){const{scene:f,result:h,mode:_}=n();let g=[...f.rest,...f.initial];if(_==="velocity"&&(g=g.concat(f.initial.map((d,N)=>O(f,N)))),_==="replay"&&h)for(const d of h.steps)g=g.concat(d.positions);let m=1/0,A=-1/0,E=1/0,C=-1/0;for(const[d,N]of g.length?g:[[-1,0],[1,1]])m=Math.min(m,d),A=Math.max(A,d),E=Math.min(E,N),C=Math.max(C,N);f.params.collision&&(E=Math.min(E,f.params.groundY)),s=[(m+A)/2,(E+C)/2],c=Math.max(1.7,(A-m)*1.32,(C-E)*1.32*e.clientWidth/Math.max(1,e.clientHeight)),R()}function R(){const{scene:f,mode:h,selected:_,picks:g,points:m,iteration:A}=n(),E=e.clientWidth,C=e.clientHeight;if(!E||!C)return;const d=Math.min(window.devicePixelRatio||1,2);(e.width!==Math.round(E*d)||e.height!==Math.round(C*d))&&(e.width=Math.round(E*d),e.height=Math.round(C*d)),a.setTransform(d,0,0,d,0,0),a.fillStyle=sr,a.fillRect(0,0,E,C),p=E/c;const N=65/p,j=10**Math.floor(Math.log10(N)),F=[1,2,5,10].find(M=>M*j>=N)*j,L=s[0]-c/2,z=s[0]+c/2,U=s[1]-C/(2*p),B=s[1]+C/(2*p);a.font="11px ui-monospace, monospace",a.fillStyle="#748783";for(let M=Math.ceil(L/F);M<=Math.floor(z/F);M++){const k=M*F;x([k,U],[k,B],M===0?"#b8c8bf":"#dae3da"),a.fillText(String(+k.toPrecision(4)),l([k,U])[0]+3,C-6)}for(let M=Math.ceil(U/F);M<=Math.floor(B/F);M++){const k=M*F;x([L,k],[z,k],M===0?"#b8c8bf":"#dae3da"),a.fillText(String(+k.toPrecision(4)),5,l([L,k])[1]-3)}if(f.params.collision){const M=l([0,f.params.groundY])[1];a.fillStyle="rgba(125,133,98,.1)",a.fillRect(0,M,E,C-M),x([L,f.params.groundY],[z,f.params.groundY],"#707b58",2,[5,4])}if(h!=="rest"&&h!=="replay"&&I(f.rest,f.triangles,"#899f97","transparent",[5,4]),A&&I(A.start,f.triangles,"#788e97","transparent",[5,4]),I(m,f.triangles,A?"#bd6529":"#23756a",A?"#e98b483d":"#5aa89a38"),h==="rest"&&g.length){const M=g.map(k=>Array.isArray(k)?k:f.rest[k]);M.length===2&&x(M[0],M[1],"#b05a32",2,[4,3]);for(const k of M){const[$,W]=l(k);a.beginPath(),a.arc($,W,7,0,Math.PI*2),a.strokeStyle="#ac4f2e",a.lineWidth=2,a.stroke(),a.fillStyle="#ffe2bd",a.fill()}}A&&A.direction.forEach(([M,k],$)=>{const W=A.start[$];S(W,[W[0]+M,W[1]+k],"#9959a1")}),m.forEach((M,k)=>{const[$,W]=l(M),ee=k===_&&h!=="replay";if(a.beginPath(),a.arc($,W,ee||g.includes(k)?7:4.7,0,2*Math.PI),a.fillStyle=g.includes(k)?"#d17636":ee?"#153d43":"#fff",a.fill(),a.strokeStyle="#1f665d",a.lineWidth=2,a.stroke(),f.pinned.includes(k)&&(a.fillStyle="#172f33",a.fillRect($-2,W-2,4,4)),h!=="replay"&&(a.font="12px ui-monospace, monospace",a.fillStyle="#2e5049",a.fillText(k+1,$+8,W-7)),h==="velocity"&&!f.pinned.includes(k)){const Y=O(f,k);S(M,Y,"#b55b29");const[_e,be]=l(Y);a.beginPath(),a.arc(_e,be,4,0,Math.PI*2),a.strokeStyle="#a85627",a.stroke()}})}e.addEventListener("pointerdown",f=>{if(f.button!==0||o)return;const{scene:h,mode:_,points:g,tool:m,initialPin:A,picks:E}=n();if(_==="replay")return;let C=b(f),d=-1,N="vertex",j=17/p;function F(U,B,M){const k=Math.hypot(U[0]-C[0],U[1]-C[1]);(k<j||k===j&&M==="vertex")&&(d=B,N=M,j=k)}if(g.forEach((U,B)=>{F(U,B,"vertex"),_==="velocity"&&!h.pinned.includes(B)&&F(O(h,B),B,"tip")}),_==="rest"&&m==="face"&&d<0){const U=E.filter(Array.isArray).find(B=>Math.hypot(B[0]-C[0],B[1]-C[1])<=17/p);U&&(C=U)}const L=d>=0&&(_!=="rest"||m==="move")&&!(_==="velocity"&&h.pinned.includes(d))&&!(_==="initial"&&A),z=d>=0&&(_==="velocity"&&N==="vertex"||_==="initial"&&A);o={id:f.pointerId,vertex:d,point:C,x:f.clientX,y:f.clientY,moved:!1,canDrag:L,pinClick:z},e.setPointerCapture(f.pointerId)}),e.addEventListener("pointermove",f=>{if(o?.id!==f.pointerId)return;if(!o.moved){if(Math.hypot(f.clientX-o.x,f.clientY-o.y)<4)return;o.moved=!0,o.canDrag&&r(o.vertex,o.point,"select")}if(!o.canDrag)return;const h=b(f),{mode:_,scene:g}=n(),m=_==="velocity"?h.map((A,E)=>(A-g.initial[o.vertex][E])/Fn):h;t(o.vertex,_==="rest"?m.map(A=>+A.toFixed(5)):m)});function y(f){if(o?.id!==f.pointerId)return;const h=o;o=null,f.type==="pointerup"&&!h.moved?r(h.vertex,h.point,h.pinClick?"pin":"pick"):h.moved&&h.canDrag&&i()}e.addEventListener("pointerup",y),e.addEventListener("pointercancel",y),e.addEventListener("lostpointercapture",y),new ResizeObserver(R).observe(e);function P(f){if(!Array.isArray(f)||f.length!==3||!f.every(Number.isFinite))return!1;const[h,_,g]=f;return Math.abs(h)>1e8||Math.abs(_)>1e8||g<.02||g>1e6?!1:(s=[h,_],c=g,R(),!0)}return{draw:R,fit:w,getCamera:()=>[...s,c],restoreCamera:P,zoom(f){c=Math.max(.02,Math.min(1e6,c*f)),R()}}}function tt(e,n){const r=e.rest.length;return e.rest.push([...n]),e.initial.push([...n]),e.velocities.push([0,0]),r}function Ce(e,n,r){return(n[0]-e[0])*(r[1]-e[1])-(n[1]-e[1])*(r[0]-e[0])}function cr(e,n){return e.triangles.findIndex(r=>{const[t,i,a]=r.map(c=>e.rest[c]);if(Math.abs(Ce(t,i,a))<1e-10)return!1;const s=[Ce(t,i,n),Ce(i,a,n),Ce(a,t,n)];return s.every(c=>c>=0)||s.every(c=>c<=0)})}function dr(e,n){const r=n.map(a=>Array.isArray(a)?a:e.rest[a]),t=Ce(...r);if(Math.abs(t)<1e-10)throw Error("Choose three non-collinear corners.");if(e.triangles.some(a=>a.every(s=>n.includes(s))))throw Error("This triangle already exists.");if(e.triangles.length>=40||e.rest.length+n.filter(Array.isArray).length>24)throw Error("A scene supports up to 24 vertices and 40 triangles.");const i=n.map(a=>Array.isArray(a)?tt(e,a):a);return t<0&&i.reverse(),e.triangles.push(i),i}function rt(e,n){const r=new Set(n),t=new Map;e.rest.forEach((i,a)=>{r.has(a)||t.set(a,t.size)});for(const i of["rest","initial","velocities"])e[i]=e[i].filter((a,s)=>!r.has(s));for(const i of["initial","velocity"]){const a=e.dragData?.[i];if(!a)continue;const s=Object.entries(a).filter(([c])=>t.has(Number(c)));s.length?e.dragData[i]=Object.fromEntries(s.map(([c,o])=>[t.get(Number(c)),o])):delete e.dragData[i]}return e.dragData&&!Object.keys(e.dragData).length&&delete e.dragData,e.triangles=e.triangles.filter(i=>i.every(a=>!r.has(a))).map(i=>i.map(a=>t.get(a))),e.pinned=e.pinned.filter(i=>!r.has(i)).map(i=>t.get(i)),t}function pr(e,n){const[r]=e.triangles.splice(n,1),t=new Set(e.triangles.flat());return rt(e,r.filter(i=>!t.has(i)))}function ur(e,n){const r=new Worker(new URL(""+new URL("worker-Bjcc9QtH.js",import.meta.url).href,import.meta.url),{type:"module"});let t;const i=new Promise((s,c)=>{t=c,r.onmessage=({data:o})=>{o.type==="progress"&&n?.(o.completed),o.type==="result"&&s(o.result),o.type==="error"&&c(new Error(o.message))},r.onerror=o=>c(new Error(o.message||"The simulation worker stopped.")),r.onmessageerror=()=>c(new Error("Could not read the simulation trace.")),r.postMessage(e)}).finally(()=>r.terminate());function a(){r.terminate(),t(new DOMException("Simulation cancelled.","AbortError"))}return{promise:i,cancel:a}}const u=e=>document.getElementById(e),fr=["rest","initial","velocity","replay","source"],mr=["move","add","face","remove-face"],it={dt:"Time step (s)",steps:"Time steps",young:"Young’s modulus",poisson:"Poisson ratio",density:"Density",gravity:"Gravity",groundY:"Ground height",dHat:"Barrier distance",kappa:"Barrier stiffness",maxNewton:"Max Newton iterations",tolerance:"Newton tolerance",armijo:"Armijo coefficient",shrink:"Backtrack factor",maxTrials:"Max line-search trials"},Pn={rest:"Drag a vertex to edit the rest mesh.",initial:"Drag vertices to set their starting positions.",velocity:"Click a vertex to pin or unpin it. Drag a free vertex or its arrow tip to set velocity. Arrows show 0.22 seconds of travel.",replay:"Scrub the timeline or select a Newton iteration to inspect its search direction.",add:"Click empty space to add a vertex.",face:"Click three corners. Nearby vertices snap into place.","remove-face":"Click inside a triangle to remove it."},Oe=e=>Number.isFinite(e)?Number(e.toPrecision(5)).toString():"—",ye=(e,n,r)=>Math.max(n,Math.min(r,Number.isInteger(e)?e:n)),He=(e,n)=>new Option(e,String(n));let v,T="rest",ae="move",Ae=!1,q=-1,te=[],D=null,Se=!1,Ln=!1,re=null,J=0,X=0,Q=0,ce=!1,G=null,Ve=null,Pe="";const de=e=>{u("status").textContent=e},H=()=>Wt(v,{mode:T,step:J,iteration:X,trial:Q,detail:ce,range:G,savedReplay:!!D||Se,selected:q,tool:ae,initialPin:Ae,picks:[...te],camera:oe.getCamera(),settings:u("settings").open}),at=()=>T==="velocity"?v.velocities:T==="rest"?v.rest:v.initial,gn=()=>J>0?D?.steps[J-1]??D?.failure:null,Te=()=>gn()?.iterations??[],ot=()=>ce?Te()[X]:null;function yn(){return Te().flatMap((e,n)=>e.trials.map((r,t)=>[n,t]))}function st(e,n){if(!Array.isArray(e)||e.length!==2||!e.every(Number.isSafeInteger)||!n)return null;const r=ye(e[0],0,n-1),t=ye(e[1],r,n-1);return r===0&&t===n-1?null:[r,t]}function Je(){const e=yn();return G?e.slice(G[0],G[1]+1):e}function hr(e,n){le();const r=yn();if(G=st([e,n],r.length),G&&ce){const t=r.findIndex(([i,a])=>i===X&&a===Q);[X,Q]=r[ye(t,...G)]}Ge(),oe.draw(),H()}function gr(){const e=T==="replay"?ot():null;let n=T==="rest"?v.rest:v.initial;if(T==="replay"&&(n=gn()?.positions??v.initial,e)){const r=e.trials[Q]?.alpha??0;n=e.start.map((t,i)=>t.map((a,s)=>a+r*e.direction[i][s]))}return{scene:v,mode:T,tool:ae,initialPin:Ae,picks:te,selected:q,points:n,iteration:e,result:D}}function le(){clearInterval(Ve),Ve=null,Pe="",u("play").textContent="Play steps",u("trace-play").textContent="Play search"}function ue(){le(),re&&(re.cancel(),re=null),D=null,G=null,Se=!1,J=X=Q=0,ce=!1,T==="replay"&&(T="initial"),de("")}function lt(){const e=at()[q];u("x").value=e?.[0]??"",u("y").value=e?.[1]??"";const n=T==="replay"||!e||T==="velocity"&&v.pinned.includes(q);u("x").disabled=u("y").disabled=n,u("x-label").textContent=T==="velocity"?"X velocity":"X position",u("y-label").textContent=T==="velocity"?"Y velocity":"Y position"}function K(){const e=T==="source";u("source-panel").hidden=!e;for(const t of[".artboard",".caption",".inspector"])document.querySelector(t).hidden=e;e&&!Ln&&(or(u("source-panel")),Ln=!0),document.querySelectorAll("[data-mode]").forEach(t=>{t.setAttribute("aria-pressed",String(t.dataset.mode===T)),t.disabled=t.dataset.mode==="replay"&&!D&&!Se}),document.querySelectorAll("[data-tool]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.tool===ae))),u("tools").hidden=T!=="rest",u("editor-heading").hidden=!["rest","initial","velocity"].includes(T),u("initial-tools").hidden=T!=="initial",document.querySelectorAll("[data-initial-tool]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.initialTool==="pin"===Ae))),u("cancel-face").hidden=!te.length,u("mesh-panel").hidden=T==="replay",u("remove").hidden=u("clear").hidden=T!=="rest",u("remove").disabled=q<0,u("pin-label").hidden=T==="replay",u("drag-scale-label").hidden=T!=="initial",u("velocity-multiplier-label").hidden=T!=="velocity";for(const[t,i]of[["drag-scale",v.dragScale??1],["velocity-multiplier",v.velocityMultiplier??1]])u(t).value=Math.log2(i),u(t+"-value").textContent=i+"×",u(t).setAttribute("aria-valuetext",i+"×");u("pin").disabled=q<0,u("pin").checked=v.pinned.includes(q),u("vertex").replaceChildren(...v.rest.map((t,i)=>He("Vertex "+(i+1),i))),u("vertex").value=q,u("vertex").disabled=T==="replay"||!v.rest.length,lt(),u("size").textContent=v.rest.length+" vertices · "+v.triangles.length+" triangles";let n=Pn[T]??"";T==="rest"&&ae!=="move"&&(n=Pn[ae]),T==="rest"&&ae==="face"&&te.length&&(n="Choose corner "+(te.length+1)+" of 3. Press Escape to cancel."),T==="initial"&&Ae&&(n="Click a vertex to pin or unpin it at its initial position."),u("hint").textContent=n;for(const t of Object.keys(it))u("param-"+t).value=v.params[t];u("param-collision").checked=v.params.collision,u("backend").value=v.backend;const r=D?.parity;u("parity-status").hidden=!r,r&&(u("parity-status").textContent=r.message||(r.equal?"Both solver traces match.":"The solver traces differ."),u("parity-status").classList.toggle("mismatch",!r.equal)),u("run").disabled=!!re,u("cancel").hidden=!re,u("replay-panel").hidden=T!=="replay"||!D,T==="replay"&&D&&Ge(),oe.draw()}function Ge(){const e=gn(),n=Te(),r=ot(),t=e&&e===D.failure,i=Je(),a=new Set(i.map(([o])=>o)),s=i.filter(([o])=>o===X).map(([,o])=>o);u("step").max=D.steps.length+(D.failure?1:0),u("step").value=J,u("step-value").textContent=t?"Failed step "+J:J+" / "+D.steps.length,u("time").textContent=t?"Attempt at "+Oe(J*v.params.dt)+" s":"t = "+Oe(J*v.params.dt)+" s",u("iteration").replaceChildren(He("Step result",-1),...n.flatMap((o,p)=>!G||a.has(p)?[He("Iteration "+(p+1),p)]:[])),u("iteration").disabled=!n.length,u("iteration").value=r?X:-1,u("trial").replaceChildren(...(r?s:[]).map(o=>He(o+1+" · α "+Oe(r.trials[o].alpha),o))),u("trial").value=Q,u("trial").disabled=!r?.trials.length,u("trace-play").disabled=!i.length,u("play").disabled=!D.steps.length,u("legend").hidden=!r,yt(u("search-line"),r,Q,o=>{le(),ke(X,o)},v.params.armijo,o=>!G||s.includes(o)),_t(u("convergence"),e,{range:G,iteration:X,trial:Q,detail:ce},hr,(o,p)=>{le(),ke(o,p)}),u("trace-hint").textContent=t?e.reason:e?n.length+(n.length===1?" Newton iteration":" Newton iterations"):"Initial positions and velocities";const c=r?.trials[Q];u("trace-summary").textContent=c?[c.accepted?"Accepted":"Rejected",c.reason,"α = "+Oe(c.alpha),...Number.isFinite(c.energy)?["Energy "+Oe(c.energy)]:[]].filter(Boolean).join(" · "):r?"Direction computed at the Newton iterate.":""}function ct(e,n,r=!1){if(e<0||!n.every(t=>Number.isFinite(t)&&Math.abs(t)<=1e5)){de("Enter coordinates and velocities between −100000 and 100000.");return}if(T==="rest"&&(v.rest[e].every((i,a)=>i===v.initial[e][a])&&(v.initial[e]=[...n]),un(v,"initial",e)),!(T==="velocity"&&v.pinned.includes(e))){if(r&&["initial","velocity"].includes(T))try{Pt(v,T,e,n)}catch(t){de(t.message);return}else T!=="rest"&&un(v,T,e),at()[e]=n;ue(),lt(),u("replay-panel").hidden=!0,oe.draw()}}function dt(e){ue(),v.pinned.includes(e)?v.pinned=v.pinned.filter(n=>n!==e):(v.pinned.push(e),v.velocities[e]=[0,0],un(v,"velocity",e))}function pt(e){q=e.get(q)??Math.min(q,v.rest.length-1),te=[]}function yr(e,n,r="pick"){if(e>=0&&(q=e),r==="pin")dt(e);else if(r==="pick"&&T==="rest")try{if((ae==="add"||ae==="face")&&e<0&&n.some(t=>Math.abs(t)>1e5))throw Error("Vertices must lie within ±100000 on both axes.");if(ae==="add"&&e<0){if(v.rest.length>=24)throw Error("A scene supports up to 24 vertices.");ue(),q=tt(v,n.map(t=>+t.toFixed(5)))}else if(ae==="face"){const t=e>=0?e:n.map(a=>+a.toFixed(5));if(te.some(a=>Array.isArray(t)?Array.isArray(a)&&a.every((s,c)=>s===t[c]):a===t))throw Error("Choose a different corner.");if(te.length===2){const a=dr(v,[...te,t]);ue(),q=a.at(-1),te=[]}else te.push(t)}else if(ae==="remove-face"){const t=cr(v,n);if(t<0)throw Error("Click inside a triangle.");ue(),pt(pr(v,t))}}catch(t){de(t.message)}K(),H()}const oe=lr(u("canvas"),gr,yr,(e,n)=>ct(e,n,!0),()=>{K(),H()});function qe(e){J!==e&&(G=null),J=e,X=Q=0,ce=!1,Ge(),oe.draw(),H()}function ke(e,n){G&&!Je().some(([r,t])=>r===e&&t===n)||(X=e,Q=n,ce=!0,Ge(),oe.draw(),H())}function vr(e){if(le(),e==="replay"&&!D&&Se){vn({step:J,iteration:X,trial:Q,detail:ce,range:G,camera:oe.getCamera()});return}const n=T==="source";T=e,!n&&e!=="source"&&(te=[]),K(),!n&&e!=="source"&&oe.fit(),H()}for(const e of document.querySelectorAll("[data-mode]"))e.onclick=()=>vr(e.dataset.mode);for(const e of document.querySelectorAll("[data-initial-tool]"))e.onclick=()=>{Ae=e.dataset.initialTool==="pin",K(),H()};function ut(){te=[],K(),H()}u("cancel-face").onclick=ut;window.addEventListener("keydown",e=>{e.key==="Escape"&&te.length&&ut()});for(const e of document.querySelectorAll("[data-tool]"))e.onclick=()=>{ae=e.dataset.tool,te=[],K(),H()};u("vertex").onchange=()=>{q=Number(u("vertex").value),K(),H()};for(const e of["x","y"])u(e).onchange=()=>{const n=[u("x").valueAsNumber,u("y").valueAsNumber];ct(q,n),K(),H()};u("pin").onchange=()=>{q<0||(dt(q),K(),H())};u("remove").onclick=()=>{q<0||(ue(),pt(rt(v,[q])),K(),H())};u("clear").onclick=()=>{if(!(v.rest.length&&!window.confirm("Clear every vertex and triangle in this scene?"))){ue();for(const e of["rest","initial","velocities","triangles","pinned"])v[e]=[];delete v.dragData,q=-1,te=[],ae="face",K(),H()}};for(const[e,n]of Object.entries(it)){const r=document.createElement("label"),t=document.createElement("input");t.id="param-"+e,t.type="number",t.step=["steps","maxNewton","maxTrials"].includes(e)?"1":"any";const i=Zn[e];i&&(t.min=i[0],t.max=i[1]),r.append(n,t),u("parameters").append(r),t.onchange=()=>{if(!t.checkValidity()||!Number.isFinite(t.valueAsNumber)){t.reportValidity(),t.value=v.params[e];return}ue(),v.params[e]=t.valueAsNumber,K(),H()}}u("backend").onchange=()=>{ue(),v.backend=u("backend").value,K(),H()};for(const[e,n]of[["drag-scale",Lt],["velocity-multiplier",Dt]])u(e).oninput=()=>{try{n(v,2**u(e).valueAsNumber),ue()}catch(r){de(r.message)}K(),H()};const Ke=document.createElement("label");Ke.className="check";Ke.style.display="flex";const Le=document.createElement("input");Le.type="checkbox";Le.id="param-collision";Ke.append(Le,"Collision");u("parameters").prepend(Ke);Le.onchange=()=>{ue(),v.params.collision=Le.checked,K(),H()};u("fit").onclick=()=>{oe.fit(),H()};u("zoom-in").onclick=()=>{oe.zoom(.8),H()};u("zoom-out").onclick=()=>{oe.zoom(1.25),H()};u("settings").ontoggle=()=>{v&&H()};u("step").oninput=()=>{le(),qe(Number(u("step").value))};u("iteration").onchange=()=>{le();const e=Number(u("iteration").value);e<0?qe(J):ke(e,Je().find(([n])=>n===e)?.[1]??0)};u("trial").onchange=()=>{le(),ke(X,Number(u("trial").value))};u("play").onclick=()=>{const e=Pe==="steps";le(),!e&&(J>=D.steps.length&&qe(0),Pe="steps",u("play").textContent="Pause steps",Ve=setInterval(()=>{if(J>=D.steps.length){le();return}qe(J+1)},120))};u("trace-play").onclick=()=>{const e=Pe==="trace";if(le(),e)return;const n=Je();if(!n.length)return;let r=ce?n.findIndex(([t,i])=>t===X&&i===Q):-1;(r<0||r===n.length-1)&&(r=0,ke(...n[r])),Pe="trace",u("trace-play").textContent="Pause search",Ve=setInterval(()=>{++r<n.length?ke(...n[r]):le()},480)};async function vn(e=null){le(),re?.cancel(),D=null,G=null,Se=!1,J=X=Q=0,ce=!1,(T==="replay"||T==="source")&&(T="initial");let n;try{n=ur(v,i=>{re===n&&de("Solving step "+i+" / "+v.params.steps+"…")}),re=n,de("Running simulation…"),K();const r=await n.promise;if(re!==n)return;D=r,T!=="source"&&(T="replay"),J=ye(e?.step??(D.failure?D.steps.length+1:Math.min(1,D.steps.length)),0,D.steps.length+(D.failure?1:0)),X=ye(e?.iteration??0,0,Math.max(0,Te().length-1)),Q=ye(e?.trial??0,0,Math.max(0,(Te()[X]?.trials.length??0)-1)),ce=!!(e?.detail&&Te().length);const t=yn();if(G=st(e?.range,t.length),ce&&G){const i=t.findIndex(([a,s])=>a===X&&s===Q);[X,Q]=t[ye(i,...G)]}de(D.failure?"Stopped at step "+D.failure.step+" · "+D.failure.reason:D.steps.length+(D.steps.length===1?" step completed.":" steps completed.")),!oe.restoreCamera(e?.camera)&&T!=="source"&&oe.fit(),H()}catch(r){if(n&&re!==n)return;de(r.message||String(r))}finally{(!n||re===n)&&(re=null,K())}}u("run").onclick=()=>vn();u("cancel").onclick=()=>{re?.cancel(),re=null,de("Run cancelled."),K(),H()};u("share").onclick=async()=>{const e=H();try{await navigator.clipboard.writeText(e),de("Scene link copied.")}catch{window.prompt("Copy this scene link",e)}};function ft(){le(),re?.cancel(),re=null,D=null;const e=qt();v=e.scene;const n=e.view??{};Se=n.savedReplay===!0,T=fr.includes(n.mode)&&n.mode!=="replay"?n.mode:"rest",q=v.rest.length?ye(n.selected??0,0,v.rest.length-1):-1,ae=mr.includes(n.tool)?n.tool:"move",Ae=n.initialPin===!0,J=n.step,X=n.iteration,Q=n.trial,ce=!!n.detail,G=Array.isArray(n.range)?n.range:null,te=Array.isArray(n.picks)&&["rest","source"].includes(T)&&ae==="face"?n.picks.filter(r=>Array.isArray(r)?r.length===2&&r.every(t=>Number.isFinite(t)&&Math.abs(t)<=1e5):Number.isInteger(r)&&r>=0&&r<v.rest.length).slice(0,2):[],u("settings").open=n.settings===!0,K(),oe.restoreCamera(n.camera)||oe.fit(),de(e.warning??""),location.hash||H(),n.mode==="replay"&&vn(n)}let Dn;function mt(){clearTimeout(Dn),Dn=setTimeout(ft,0)}window.addEventListener("popstate",mt);window.addEventListener("hashchange",mt);ft();
