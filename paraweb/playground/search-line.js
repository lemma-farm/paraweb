import './search-line.css';

const svgNS = 'http://www.w3.org/2000/svg';

function append(parent, tag, attributes, text) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function number(value) {
  return Number(value.toPrecision(3)).toString();
}

export function renderSearchLine(
  container,
  iteration,
  selected,
  selectTrial,
  armijo,
  allowsTrial = () => true,
) {
  container.replaceChildren();
  container.hidden = !iteration?.trials.length;
  if (container.hidden) return;

  const figure = document.createElement('figure');
  const caption = document.createElement('figcaption');
  caption.textContent = 'Incremental potential along the Newton direction';
  figure.append(caption);
  container.append(figure);

  const width = Math.min(640, Math.max(300, figure.clientWidth || 640));
  const plot = append(figure, 'svg', {
    viewBox: `0 0 ${width} 148`,
    role: 'group',
    'aria-label': 'Change in energy at each tested step length. Select a point to inspect the trial.',
  });
  const trials = iteration.trials;
  const changes = trials.map((t) => (Number.isFinite(t.energy) ? t.energy - iteration.energy : null));
  const finite = changes.filter((value) => value !== null);
  const threshold = iteration.slope * armijo;
  const low = Math.min(0, threshold, ...finite);
  const high = Math.max(0, ...finite);
  const x = (alpha) => 84 + (width - 110) * alpha;
  const y = (energy) => (high === low ? 80 : 108 - (55 * (energy - low)) / (high - low));

  append(plot, 'text', { x: 4, y: 40 }, 'Δ energy');
  append(plot, 'line', { x1: x(0), y1: y(0), x2: x(1), y2: y(0), class: 'axis' });
  append(plot, 'line', { x1: x(0), y1: y(0), x2: x(1), y2: y(threshold), class: 'armijo-line' });
  append(plot, 'text', { x: x(1), y: 40, 'text-anchor': 'end' }, 'Dashed line · Armijo threshold');
  for (const value of new Set([low, high])) {
    append(plot, 'text', { x: 76, y: y(value) + 3, 'text-anchor': 'end' }, number(value));
  }
  if (changes.includes(null)) {
    append(plot, 'text', { x: 76, y: 20, 'text-anchor': 'end' }, 'No energy');
    append(plot, 'line', { x1: x(0), y1: 16, x2: x(1), y2: 16, class: 'blocked-line' });
  }
  append(plot, 'line', { x1: x(0), y1: 119, x2: x(1), y2: 119, class: 'axis' });
  for (const alpha of [0, 0.25, 0.5, 0.75, 1]) {
    append(plot, 'text', { x: x(alpha), y: 133, 'text-anchor': 'middle' }, String(alpha));
  }
  append(plot, 'text', { x: x(0.5), y: 146, 'text-anchor': 'middle' }, 'Step length α');
  append(plot, 'circle', { cx: x(0), cy: y(0), r: 3, class: 'start' });

  trials.forEach((t, i) => {
    const change = changes[i];
    const status = t.accepted ? 'Accepted' : 'Not selected';
    const label =
      `Trial ${i + 1} · α ${number(t.alpha)} · ${status} · ${t.reason}` +
      (change === null ? '' : ` · Δ energy ${number(change)}`);
    const mark = append(plot, 'g', {
      transform: `translate(${x(t.alpha)}, ${change === null ? 16 : y(change)})`,
      class: 'trial-point',
      role: 'button',
      tabindex: allowsTrial(i) ? 0 : -1,
      'aria-label': label,
      'aria-disabled': !allowsTrial(i),
      'aria-pressed': i === selected,
    });
    append(mark, 'title', {}, label);
    append(mark, 'circle', { r: 10, fill: 'transparent' });
    if (i === selected) append(mark, 'circle', { r: 8, class: 'selected-ring' });
    if (t.accepted) append(mark, 'circle', { r: 4, class: 'accepted-point' });
    else append(mark, 'path', { d: 'M -4 -4 L 4 4 M -4 4 L 4 -4', class: 'rejected-point' });
    if (!allowsTrial(i)) return;
    mark.addEventListener('click', () => selectTrial(i));
    mark.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectTrial(i);
        container.querySelectorAll('.trial-point')[i]?.focus();
      }
    });
  });
}
