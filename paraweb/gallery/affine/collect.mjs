import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {charts} from './charts.js';
import {groups,compare} from './results.js';
import {cases} from './cases.mjs';

const records=[];
for(const name of ['first','broad','limits','timing','local','speed','series','scaling','replicas','repeat','guarded','recovery']) {
  const dir=new URL('../../../.tools/affine/'+name+'/',import.meta.url);
  const items=readdirSync(dir).filter(f=>f.endsWith('.jsonl'))
    .flatMap(f=>readFileSync(new URL(f,dir),'utf8').trim().split('\n').map(JSON.parse));
  if(['limits','speed','series','scaling','repeat','guarded'].includes(name)) for(const row of items) {
    row.source=row.group;
    row.group=name==='series'||name==='scaling'?'chart-'+row.source:name==='guarded'?'guarded-'+row.source:name;
  }
  records.push(...items);
}
records.sort((a,b)=>a.id.localeCompare(b.id));
const summary={};
for(const group of Object.keys(groups)) {
  const rows=records.filter(r=>r.group===group);
  const expected=(group==='limits'?['hard','analytic']:['speed','repeat'].includes(group)?['hard']:[group.replace(/^(chart|guarded)-/,'')]).flatMap(g=>[...cases(g)].map(c=>c.id));
  assert.deepEqual(rows.map(r=>r.id).sort(),expected.sort());
  const methods=Object.keys(rows[0].runs);
  for(const row of rows) {
    assert.deepEqual(Object.keys(row.runs),methods);
    for(const [method,r] of Object.entries(row.runs)) {
      if(!r.fail) assert.equal(r.completed,row.steps);
      if(method!=='newton') assert.ok(r.arc>0,row.id+' '+method+' '+r.arc);
      if(method.endsWith('-floor')) assert.ok(r.arc>=.2-1e-5,row.id+' '+method+' '+r.arc);
      if(charts.includes(method)) continue;
      if(method.startsWith('area')||['pressure','fraction','safety'].includes(method)) {
        const limit=Number(method.split(':')[1]||.8);
        assert.ok(r.arc>=1-limit-1e-5,row.id+' area '+r.arc);
      } else if(method!=='newton') assert.ok(r.compression<.80001,row.id+' compression '+r.compression);
    }
  }
  summary[group]={};
  for(const law of ['both','matched','balanced']) {
    const subset=rows.filter(r=>law==='both'||r.material===law);
    summary[group][law]=methods.map(m=>compare(subset,m));
  }
  console.log(group,rows.length,methods.length);
}
writeFileSync(new URL('./bench.bin',import.meta.url),gzipSync(JSON.stringify(records),{level:9}));
const cols=['group','law','method','total','failed','rescued','lost','different','same','active','less','more','faster','nearChord'];
const pairs=['before','after'].flatMap(which=>Object.keys(summary.survey.both[0][which]).map(k=>[which,k]));
const csv=[[...cols,...pairs.map(p=>p.join('_'))]];
for(const [group,cohorts] of Object.entries(summary)) for(const [law,methods] of Object.entries(cohorts))
  for(const r of methods) csv.push([group,law,...cols.slice(2).map(k=>r[k]),...pairs.map(([which,k])=>+r[which][k].toFixed(5))]);
writeFileSync(new URL('./summary.csv',import.meta.url),csv.map(row=>row.join(',')).join('\n')+'\n');
