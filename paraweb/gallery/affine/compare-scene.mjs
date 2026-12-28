import {readFileSync,writeFileSync} from 'node:fs';
import {readState} from '../../playground/state.js';
import {methods,optimize} from './engine.mjs';
import {measure} from '../measure.js';

const [input,variants='area,pressure,cap',destination]=process.argv.slice(2);
if(!input) throw Error('Provide a v1 scene link or scene JSON path, optional method list and optional output path');
let scene;
if(input.includes('#scene=')) {
  const decoded=readState(input.slice(input.indexOf('#scene=')));
  if(decoded.warning) throw Error(decoded.warning);
  scene=decoded.scene;
} else {
  const json=JSON.parse(readFileSync(input,'utf8'));
  scene=json.scene??json;
}
const results={},table=[];
for(const variant of new Set(['newton',...variants.split(',')])) {
  const [method,limit]=variant.split(':');
  if(!methods.includes(method)) throw Error('Choose from '+methods.join(', '));
  const result=await optimize(scene,method,limit?+limit:.8);
  const {trace,stats}=result;
  results[variant]=result;
  const {completed,chord,minJ}=measure(scene,trace);
  const steps=trace.steps.concat(trace.failure?[trace.failure]:[]);
  const trials=steps.flatMap(s=>s.iterations).reduce((n,it)=>n+it.trials.length,0);
  const {hessians,factors,extra,changed,ms}=stats;
  table.push({variant,completed,hessians,factors,extra,trials,changed,ms:+ms.toFixed(2),chord,minJ,stop:trace.failure?.reason??''});
}
console.table(table);
if(destination) writeFileSync(destination,JSON.stringify({scene,results})+'\n');
