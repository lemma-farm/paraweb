import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {perturb} from '../planar/perturb.js';
import {sample,radial} from '../scenes.js';
import {neighbor} from '../neighbors.js';
import {charts} from './charts.js';
import {focus,spin} from '../transfer/scenes.js';
import {planarScene} from '../planar/scenes.js';
import {optimize} from './engine.mjs';
import {measure,radialEvents} from '../measure.js';

function sliding(law) {
  const s=sample('tip',117,law);
  s.params.tolerance=1e-6;
  return s;
}
function strip(law,index,variant=false) {
  const s=sample('strip',index,law);
  s.params.tolerance=1e-6;
  return variant?perturb(s,0,'strip'):s;
}
function collapse(law) {
  const s=radial(law,1,.2,1,11);
  s.params.tolerance=1e-8;
  return s;
}
const problems={
  spin:m=>spin(m,1e-9),
  hinge:m=>{const s=sample('hinge',75,m); s.params.tolerance=1e-6; return s;},
  jam:m=>strip(m,113),
  sliding, release:m=>strip(m,43,true),branch:m=>strip(m,13),skip:m=>strip(m,102),
  collapse, slot:m=>planarScene('slot',.39,m),coil:m=>planarScene('coil',6,m),
  apex:m=>neighbor('flat',m,0,0),focus:m=>focus(m,1e-5),
};
const out={};
for(const [key,make] of Object.entries(problems)) {
  out[key]={};
  for(const law of ['balanced','matched']) {
    const scene=make(law);
    const runs={};
    const methods=['newton','cap','area','pressure','inverse','hybrid','ridge','norm',...charts];
    if(law==='balanced'&&['release','skip'].includes(key)) methods.push('long');
    for(const method of methods) {
      const input=structuredClone(scene);
      if(method==='long') input.params.maxNewton=200;
      const {trace,stats}=await optimize(input,method==='long'?'newton':method);
      const {chord,minJ}=measure(scene,trace);
      const steps=trace.steps.concat(trace.failure?[trace.failure]:[]).map(frame=>{
        const iterates=frame.iterations.map(it=>({
          x:it.start,n:it.trials.length,alpha:it.trials.find(t=>t.accepted)?.alpha??null,
          residual:it.residual,
        }));
        // On an aborted step no committed end pose exists. Show only the
        // observed Newton starts, never a reconstructed physical position.
        return {iterates,final:frame.converged?frame.positions:null};
      });
      const {hessians,factors,extra,changed}=stats;
      runs[method]={steps,chord,minJ,hessians,factors,extra,changed,fail:trace.failure?.reason,
        radial:key==='collapse'?radialEvents(scene,trace):undefined};
      console.log(key,law,method,trace.steps.length,hessians,trace.failure?.reason??'');
    }
    const {long,...standard}=runs;
    out[key][law]={scene,runs:standard,long};
  }
}
writeFileSync(new URL('./stories.bin',import.meta.url),
  gzipSync(JSON.stringify(out),{level:9}));
process.exitCode=0;
