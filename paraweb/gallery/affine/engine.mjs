import {charts} from './charts.js';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {simulatePolyfem} from '../../playground/polyfem.js';

const dir=process.env.POLYFEM_TOOLS ? pathToFileURL(process.env.POLYFEM_TOOLS+'/affine/') :
  new URL('../../../.tools/affine/',import.meta.url);
const {default:create}=await import(new URL('polyfem.mjs',dir));
const wasm=await WebAssembly.compile(await readFile(new URL('polyfem.wasm',dir)));

export const methods=['newton','cap','euclidean','inverse','norm','area','ridge','hybrid','local-norm','smooth','fraction','pressure','safety',...charts];
export async function optimize(scene,method='newton',limit=.8) {
  const id=methods.indexOf(method);
  if(id<0||!(limit>0&&limit<1)) throw Error('Bad method or limit');
  if(scene.params.logPenalty && scene.params.logPenalty!=='balanced-squared-strain') throw Error('Excluded law');
  if(charts.includes(method)&&scene.params.refineLineSearch)
    throw Error('The curved search supports standard Armijo only. Turn off 1D refinement.');
  let instance;
  const start=performance.now();
  const trace=await simulatePolyfem(scene,undefined,async options=>{
    const config=[id,limit,scene.rest.length,scene.triangles.length];
    instance=await create({...options,affineConfig:config,
      instantiateWasm(imports,receive) {
        const module=new WebAssembly.Instance(wasm,imports);
        receive(module,wasm);
        return module.exports;
      },
      onPolyFEMTrace(e) {
        if(e.type==='ordering') {
          config.length=4;
          scene.rest.forEach(([x,y],i)=>config.push(x,y,e.inputToNode[i]));
          config.push(...scene.triangles.flat());
        }
        options.onPolyFEMTrace(e);
      },
    });
    return instance;
  });
  const stats={wall:performance.now()-start};
  // For a chart the recorded direction is the tangent. The observed move
  // is the secant to the accepted endpoint, not alpha times that tangent.
  if(charts.includes(method)) for(const frame of [...trace.steps,...(trace.failure?[trace.failure]:[])]) {
    frame.iterations.forEach((it,i)=>{
      if(!it.trials.some(t=>t.accepted)) return;
      const end=frame.iterations[i+1]?.start??frame.positions;
      it.update=end.map((p,j)=>p.map((x,k)=>x-it.start[j][k]));
    });
  }
  for(const [i,key] of ['ms','hessians','factors','extra','changed','corrections','guarded','solves'].entries())
    stats[key]=instance?instance._affine_stat(i):0;
  return {trace,stats};
}
