import {readFileSync} from 'node:fs';
import {experiments,windows} from '../families.js';
import {sample,shapes} from '../scenes.js';
import {neighbor,centers} from '../neighbors.js';
import {focus,spin} from '../transfer/scenes.js';
import {cornerScene} from '../contact/scene.js';
import {planarScene,examples} from '../planar/scenes.js';
import {perturb} from '../planar/perturb.js';
import {parse,setup} from '../data.js';

const laws=['matched','balanced'];
const load=path=>parse(readFileSync(new URL('../'+path+'.csv',import.meta.url),'utf8'));

// Pair every selected configuration across both materials, including when
// only one of them tripped the original survey's difficulty threshold.
export function* cases(group) {
  function* pair(family,tag,make) {
    for(const material of laws)
      yield {group,family,id:[group,family,tag,material].join('.'),material,scene:make(material)};
  }
  if(group==='planar') {
    for(const [type,meta] of Object.entries(examples)) for(const value of meta.values) {
      for(const post of type==='coil'?[true,false]:[true]) {
        for(const factor of [1,2,4]) {
          yield* pair(post?type:'unposted',value+'x'+factor,m=>planarScene(type,value,m,factor,post));
        }
      }
    }
  } else if(group==='analytic') {
    for(const p of [1,.1,.01,1e-4,1e-5,1e-7,1e-9]) {
      yield* pair('focus',p,m=>focus(m,p));
      yield* pair('elongated',p,m=>focus(m,p,.2,3));
      yield* pair('spin',p,m=>spin(m,p));
    }
    for(const e of [...experiments(),...windows()]) {
      if(!laws.includes(e.material)) continue;
      if(e.family==='flat' && (![1e-2,1e-6,1e-8,1e-10].includes(e.x)||e.offset===.1)) continue;
      if(e.family==='radial' && (![3,5,8,11,16].includes(e.x)||![0,.1].includes(e.spin)||![1,2,8].includes(e.n))) continue;
      if(e.family==='kick' && (e.mu!==1||e.n!==24||![1,1.5,2].includes(e.x))) continue;
      if(e.family==='depth' && (![.01,.0001].includes(e.x)||![8,32,128].includes(e.n))) continue;
      if(e.family==='window' && e.n!==16) continue;
      yield {group,family:e.family,material:e.material,id:group+'.'+e.key,scene:e.scene};
    }
    for(const h of [.04,.05,.06,.075,.08,.1]) for(const side of [0,1]) {
      yield* pair('corner',h+'x'+side,m=>cornerScene(m,h,side));
    }
    for(const name of Object.keys(centers)) yield* pair(name,'center',m=>neighbor(name,m,0,0));
    for(const i of [0,1]) yield* pair('oblique',i,m=>{
      const row=load('refinement/neighbors').find(x=>x.i===i&&x.material===m);
      const s=setup(row).scene;
      s.params.steps=32;
      s.params.dt=3/(64*Math.sqrt(30));
      return s;
    });
  } else if(group==='hard'||group==='strict'||group==='survey') {
    const rows=load(group==='strict'?'strict':'survey').filter(r=>laws.includes(r.material));
    for(const shape of shapes) {
      const pairs=Array.from({length:128},(_,i)=>rows.filter(r=>r.shape===shape&&r.i===i));
      const score=a=>Math.max(...a.map(r=>500*r.stopped+20*Math.log2(1/r.alpha)+r.peak+(r.difference||0)));
      const selected=group==='survey'?pairs:pairs.sort((a,b)=>score(b)-score(a)).slice(0,12);
      for(const [r] of selected) yield* pair(shape,r.i,m=>{
        const s=sample(shape,r.i,m);
        if(group!=='strict') s.params.tolerance=1e-6;
        return s;
      });
    }
  } else if(group==='recovery') {
    // All 25 stalls of exp in the 1,536-case survey, paired across laws.
    const stopped={fan:[16,51,60,95],free:[13,34,35,46,97,120],hinge:[7,75],
      strip:[6,20,29,41,55,57,67,80,101,102,113,115,125]};
    for(const [shape,indices] of Object.entries(stopped)) for(const i of indices)
      yield* pair(shape,i,m=>{
        const s=sample(shape,i,m);
        s.params.tolerance=1e-6;
        return s;
      });
  } else if(group==='replicas') {
    // Success and failure modes identified in the chart sweep.
    for(const family of ['spin','hinge','strip']) for(let i=0;i<24;i++) {
      yield* pair(family,i,m=>{
        const s=family==='spin'?spin(m,1e-9):sample(family,family==='hinge'?75:113,m);
        if(family!=='spin') s.params.tolerance=1e-6;
        return perturb(s,i,family);
      });
    }
  } else if(group==='local') {
    // Sliding tip, changed strip trajectory, new area-floor failure and
    // rescued upstream failure. The selections follow the completed survey.
    for(const [shape,index] of [['tip',117],['strip',13],['strip',43],['strip',102]]) {
      for(let i=0;i<24;i++) yield* pair(shape+index,i,m=>{
        const s=sample(shape,index,m);
        s.params.tolerance=1e-6;
        return perturb(s,i,shape);
      });
    }
  } else if(group==='nearby') {
    for(let i=0;i<12;i++) for(const name of Object.keys(centers)) for(const radius of [.1,.2])
      yield* pair(name,radius+'x'+i,m=>neighbor(name,m,radius,i));
  } else if(group==='contacts') {
    for(let i=0;i<24;i++) for(const [type,e] of Object.entries(examples))
      yield* pair(type,i,m=>perturb(planarScene(type,e.start,m),i,type));
  } else if(group==='timing') {
    for(const [type,e] of Object.entries(examples)) yield* pair(type,e.start,m=>planarScene(type,e.start,m));
    yield* pair('slot',.39,m=>planarScene('slot',.39,m));
    yield* pair('coil',4,m=>planarScene('coil',4,m));
    for(const name of Object.keys(centers)) yield* pair(name,0,m=>neighbor(name,m,0,0));
    for(const shape of shapes) yield* pair(shape,'sample',m=>{
      const s=sample(shape,{tip:9,hinge:6,free:15,square:17,fan:0,strip:5}[shape],m);
      s.params.tolerance=1e-6;
      return s;
    });
  } else throw Error('Unknown group '+group);
}
