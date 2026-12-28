// The order here is also the method order in the experimental C++ module.
// [Taylor degree, number of substeps]. A zero degree denotes a control.
export const formulas={
  exp:[0,1],poly2:[2,1],poly8:[2,4],path:[2,4],t4:[4,1],t8:[8,1],
  cube:[2,3],s16:[2,16],s64:[4,16],straight:[0,1],
  'exp-floor':[0,1],'poly8-floor':[2,4],'s64-floor':[4,16],
};
export const charts=Object.keys(formulas);

export function multiplier(method,x) {
  if(method==='straight') return 1+x;
  if(method==='exp'||method==='exp-floor') return Math.exp(x);
  const [degree,n]=formulas[method];
  let p=1;
  for(let i=degree;i>0;--i) p=1+(x/n)*p/i;
  return p**n;
}

// Actual 2x2 products in the C++ Taylor recurrence and subsequent powers.
// The cubic uses two products, the powers of two use repeated squaring.
export function products(method) {
  const [degree,n]=formulas[method];
  if(!degree) return null;
  return degree-1+(n===3?2:Math.log2(n));
}
