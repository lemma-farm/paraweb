export const fmt = x => x == null ? '—' : x === 0 ? '0'
  : Math.abs(x) < .001 || Math.abs(x) >= 1e4 ? x.toExponential(2).replace(/\.00e/,'e') : String(+x.toPrecision(4));

// Positions on the horizontal axis are the tested samples, in sweep order.
export function draw(svg, values, series, index, log) {
  const width = svg.clientWidth, height = svg.clientHeight;
  const left = 56, step = (width-left-20)/(values.length-1);
  const x = i => left+i*step;
  const yValues = series.flat().filter(Number.isFinite);
  const transform = v => log ? Math.log10(v) : v;
  const lower = Math.min(...yValues.map(transform));
  const upper = Math.max(...yValues.map(transform));
  const lo = log ? Math.floor(lower) : Math.min(0,lower);
  const hi = Math.max(log ? Math.ceil(upper) : upper, lo + (log ? 1 : .01));
  const y = t => height-34 - (height-52)*(t-lo)/(hi-lo);
  const axis = (i,v) => '<text x="'+x(i)+'" y="'+(height-9)+'" text-anchor="middle" class="'+(i===index?'active':'')+'">'+fmt(v)+'</text>';
  const items = [];
  const ticks = log ? Math.min(4,hi-lo) : 4;
  for (let i=0;i<=ticks;i++) {
    let v = lo + (hi-lo)*i/ticks;
    if (log) v = Math.round(v);
    items.push(`<path d="M${left} ${y(v)}H${width-10}" stroke="#dbe4eb"/>
      <text x="${left-9}" y="${y(v)+4}" text-anchor="end">${fmt(log?10**v:v)}</text>`);
  }
  items.push(`<path d="M${x(index)} 6V${height-26}" stroke="#536f85" stroke-dasharray="4 4"/>`);
  const gap = Math.ceil(56/step);
  for (const [i,v] of values.entries()) {
    if (i===index || (i%gap===0 && Math.abs(i-index)>=gap)) items.push(axis(i,v));
  }
  for (const [j,line] of series.entries()) {
    const color = j?'#ad401a':'#1453ab';
    const path = line.map((v,i) => v == null ? '' :
      (line[i-1]==null?'M':'L')+x(i)+' '+y(transform(v))).join(' ');
    items.push(`<path d="${path}" fill="none" stroke="${color}" stroke-width="2.3" ${j?'stroke-dasharray="6 4"':''}/>`);
    line.forEach((v,i) => {
      if (v == null) return;
      const r = (index===i ? 7 : 5) - 2*j;
      const attr = `fill="${color}" stroke="white" stroke-width="1.3"`;
      items.push(`<g transform="translate(${x(i)} ${y(transform(v))})">` +
        (j ? `<rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" transform="rotate(45)" ${attr}/>`
          : `<circle r="${r}" ${attr}/>`) + '</g>');
    });
  }
  for (let i=0;i<values.length;i++) {
    const a = i ? x(i)-step/2 : left-10, b = i+1===values.length ? width : x(i)+step/2;
    items.push(`<rect data-index="${i}" x="${a}" width="${b-a}" height="${height}" fill="transparent"><title>${fmt(values[i])} · Neo ${fmt(series[0][i])} · Corrected ${fmt(series[1][i])}</title></rect>`);
  }
  svg.innerHTML = items.join('');
}
