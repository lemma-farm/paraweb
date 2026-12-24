import { readFileSync,writeFileSync } from 'node:fs';
import { gzipSync,gunzipSync } from 'node:zlib';
import { storyRows,stories } from './stories.js';
import { parse } from './data.js';
import { traceKey,collection } from './archive.js';
const path = name=>new URL(name,import.meta.url);
const data={}, archives={};
for(const [group,source] of Object.entries({
  transfer:'transfer/results',families:'families',survey:'survey',nearby:'nearby',oblique:'refinement/neighbors',
})) {
  data[group] = parse(readFileSync(path(source+'.csv'),'utf8'));
  archives[group] = JSON.parse(gunzipSync(readFileSync(path('stored/'+group+'.bin'))));
}
// The landing page needs only physical poses. Load the complete Newton
// paths when the visitor opens the relevant family.
const covers = stories.map(story=>storyRows(story,data).map(row=>{
  const record=archives[collection(row)][traceKey(row)];
  if (row.case) return [row,{at1000:record.at1000}];
  return [row,record.map(step=>[step.at(-1)])];
}));
writeFileSync(path('stored/covers.bin'),gzipSync(JSON.stringify(covers)));
