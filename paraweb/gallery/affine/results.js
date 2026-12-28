export const chartGroups={
  'chart-hard':'Exponential · hard subset','chart-analytic':'Exponential · targeted tests',
  'chart-local':'Exponential · nearby strips and tips','chart-strict':'Exponential · strict tolerance',
  replicas:'Exponential · spin, hinge and strip variations',
};
export const groups={
  survey:'Seeded survey',hard:'Hard survey subset',strict:'Strict tolerance subset',
  analytic:'Targeted stress tests',planar:'Press, twist and winding',nearby:'Perturbed stress tests',
  contacts:'Perturbed planar scenes',local:'Perturbed survey outliers',speed:'Hard subset timings',limits:'Limit sweep',timing:'Five-repeat timings',...chartGroups,
};
export const labels={
  newton:'Upstream Newton',cap:'Compression cap',area:'Area floor',pressure:'Local area correction',
  euclidean:'Euclidean projection',inverse:'Hessian projection',norm:'Full map cap',
  ridge:'Relative damping',hybrid:'Projection + cap','local-norm':'Local map cap',
  smooth:'Smooth projection',fraction:'Area + norm 2',safety:'Area + norm 6',
  exp:'Matrix exponential',poly2:'Taylor 2',t4:'Taylor 4',t8:'Taylor 8',
  cube:'Taylor 2 × 3',poly8:'Taylor 2 × 4',s16:'Taylor 2 × 16',s64:'Taylor 4 × 16',
  straight:'Straight control',path:'Curve only · T2 × 4',
  'area:0.5':'50% area floor','area:0.95':'5% area floor',
};
export function outcome(row,method) {
  const b=row.runs.newton,v=row.runs[method];
  if(v.fail) return b.fail?'bothFail':'lost';
  if(b.fail) return 'rescued';
  return Math.max(v.gap,v.position)<=1e-3?'same':'different';
}

// Ratios are formed from sums over the same paired rows. Do not mix in
// truncated runs, cheaper branches, or an unmatched baseline denominator.
export function compare(rows,method) {
  const counts={bothFail:0,lost:0,rescued:0,same:0,different:0};
  const fields=['hessians','factors','extra','trials','directions','ms','wall','updates'];
  const sums=()=>Object.fromEntries(fields.map(k=>[k,0]));
  const before=sums(),after=sums();
  let active=0,more=0,less=0,faster=0,nearChord=0;
  for(const row of rows) {
    const b=row.runs.newton,v=row.runs[method];
    const result=outcome(row,method);
    counts[result]++;
    if(v.changed) active++;
    if(!v.fail&&v.chord<=1e-10) nearChord++;
    if(result!=='same') continue;
    if(v.hessians>b.hessians) more++;
    if(v.hessians<b.hessians) less++;
    if(v.ms<b.ms) faster++;
    for(const k of fields) {before[k]+=b[k]; after[k]+=v[k];}
  }
  const ratio=Object.fromEntries(fields.map(k=>[k,before[k]?after[k]/before[k]:null]));
  return {method,...counts,total:rows.length,failed:counts.lost+counts.bothFail,
    active,more,less,faster,nearChord,before,after,ratio};
}
