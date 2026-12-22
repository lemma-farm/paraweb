import './convergence.css';

const compact = (value) => Number(value.toPrecision(3)).toString();
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function svg(parent, name, attrs = {}, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function createPanel(panel) {
  panel.classList.add('convergence');
  panel.innerHTML = `
    <h3>Newton convergence</h3>
    <div class="cv-controls range-control">
      <div class="cv-range-label"><span>Line-search trial range</span><output class="cv-values"></output></div>
      <div class="cv-slider">
        <div class="cv-track"><div></div></div>
        <input class="cv-start" type="range" min="0" step="1" aria-label="First trial in range">
        <input class="cv-end" type="range" min="0" step="1" aria-label="Last trial in range">
      </div>
    </div>
    <div class="cv-charts"></div>
    <div class="cv-key"><span class="cv-accepted">● Accepted</span><span class="cv-rejected">× Other trial</span><span>○ Newton iterate</span><span>◇ Step result</span></div>
    <p class="cv-note"></p>`;
}

export function updateRange(panel, lo, hi, max, onChangeRange, label = 'Trial') {
  const [start, end] = panel.querySelectorAll('input[type="range"]');
  const range = panel.querySelector('.cv-slider');
  for (const [input, value] of [
    [start, lo],
    [end, hi],
  ]) {
    input.max = max;
    input.value = value;
    input.disabled = max === 0;
    input.setAttribute('aria-valuetext', `${label} ${value + 1} of ${max + 1}`);
  }
  panel.querySelector('.cv-values').textContent =
    `${lo + 1} – ${hi + 1} of ${max + 1}`;
  const track = panel.querySelector('.cv-track div');
  track.style.left = `${max ? (100 * lo) / max : 0}%`;
  track.style.right = `${max ? (100 * (max - hi)) / max : 0}%`;
  function select(first, last) {
    start.value = first;
    end.value = last;
    if (first !== lo || last !== hi) onChangeRange(first, last);
  }
  start.oninput = () => select(Math.min(Number(start.value), hi), hi);
  end.oninput = () => select(lo, Math.max(Number(end.value), lo));
  range.onpointerdown = (event) => {
    if (event.target === start || event.target === end || !max) return;
    const rect = panel.querySelector('.cv-track').getBoundingClientRect();
    const ordinal = clamp(
      Math.round((max * (event.clientX - rect.x)) / rect.width),
      0,
      max,
    );
    if (Math.abs(ordinal - lo) < Math.abs(ordinal - hi) || ordinal < lo) {
      start.focus();
      select(ordinal, hi);
    } else {
      end.focus();
      select(lo, ordinal);
    }
  };
}

function chart(
  parent,
  title,
  samples,
  { lo, hi, selected, onSelect, gradient, lastIndex, labelOffset = 1 },
) {
  const figure = document.createElement('figure');
  parent.append(figure);
  const caption = document.createElement('figcaption');
  figure.append(caption);
  const finite = samples.filter((p) => Number.isFinite(p.value));
  const log = gradient && finite.length > 1 && finite.every((p) => p.value > 0);
  caption.textContent = title + (log ? ' · log scale' : '');
  const width = Math.max(270, Math.min(780, parent.clientWidth || 460));
  const left = 64,
    right = width - 18,
    top = 14,
    bottom = 86;
  const chart = svg(figure, 'svg', {
    viewBox: `0 0 ${width} 126`,
    role: 'group',
    'aria-label': title,
  });
  const trialRight = lastIndex > hi ? right - 28 : right;
  const x = (i) =>
    i > hi
      ? right
      : hi === lo
        ? (left + trialRight) / 2
        : left + ((trialRight - left) * (i - lo)) / (hi - lo);
  const values = finite.map((p) => (log ? Math.log10(p.value) : p.value));
  const low = Math.min(...values),
    high = Math.max(...values);
  const y = (value) =>
    low === high
      ? (top + bottom) / 2
      : bottom -
        ((bottom - top) * ((log ? Math.log10(value) : value) - low)) /
          (high - low);
  for (const value of new Set(
    finite.length
      ? [
          Math.min(...finite.map((p) => p.value)),
          Math.max(...finite.map((p) => p.value)),
        ]
      : [],
  )) {
    const yy = y(value);
    svg(chart, 'line', {
      x1: left,
      y1: yy,
      x2: right,
      y2: yy,
      class: 'cv-grid',
    });
    svg(
      chart,
      'text',
      { x: left - 6, y: yy + 3, 'text-anchor': 'end' },
      compact(value),
    );
  }
  for (const i of new Set([lo, Math.round((lo + hi) / 2), hi])) {
    svg(
      chart,
      'text',
      { x: x(i), y: 120, 'text-anchor': 'middle' },
      String(i + labelOffset),
    );
  }
  if (lastIndex > hi)
    svg(
      chart,
      'text',
      { x: x(lastIndex), y: 120, 'text-anchor': 'end' },
      'End',
    );
  if (selected >= lo && selected <= hi)
    svg(chart, 'line', {
      x1: x(selected),
      y1: 5,
      x2: x(selected),
      y2: 108,
      class: 'cv-current',
    });
  const path = finite.filter((p) => p.type !== 'rejected');
  if (path.length > 1)
    svg(chart, 'polyline', {
      points: path.map((p) => `${x(p.index)},${y(p.value)}`).join(' '),
      class: 'cv-path',
    });
  if (samples.some((p) => p.value === null)) {
    svg(chart, 'line', {
      x1: left,
      x2: right,
      y1: 102,
      y2: 102,
      class: 'cv-grid',
    });
    svg(
      chart,
      'text',
      { x: left - 6, y: 105, 'text-anchor': 'end' },
      'Unevaluated',
    );
  }
  if (!samples.length)
    svg(
      chart,
      'text',
      { x: left, y: 52 },
      'No gradient was evaluated in this range.',
    );
  for (const p of samples) {
    const label =
      p.label + (p.value === null ? ' · not evaluated' : ` · ${p.value}`);
    const attrs = {
      transform: `translate(${x(p.index)},${p.value === null ? 102 : y(p.value)})`,
      class: `cv-point cv-${p.type}`,
    };
    if (p.row)
      Object.assign(attrs, {
        role: 'button',
        tabindex: '-1',
        'aria-label': label,
        'data-ordinal': p.row.ordinal,
      });
    const mark = svg(chart, 'g', attrs);
    svg(mark, 'title', {}, label);
    svg(mark, 'circle', { r: 7, fill: 'transparent' });
    if (p.row?.ordinal === selected)
      svg(mark, 'circle', { r: 6.5, class: 'cv-ring' });
    if (p.type === 'rejected')
      svg(mark, 'path', {
        d: 'M -3 -3 L 3 3 M -3 3 L 3 -3',
        class: 'cv-cross',
      });
    else if (p.type === 'final')
      svg(mark, 'path', {
        d: 'M 0 -4 L 4 0 L 0 4 L -4 0 Z',
        class: 'cv-diamond',
      });
    else svg(mark, 'circle', { r: 3.3, class: 'cv-dot' });
    if (p.row) {
      mark.onclick = () => onSelect(p.row.iteration, p.row.trial);
      mark.onkeydown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        mark.onclick();
        // Synchronous replay updates rebuild the charts. Restore keyboard focus on the new point.
        const charts = parent.querySelectorAll('figure');
        charts[gradient ? 1 : 0]
          ?.querySelector(`[data-ordinal="${p.row.ordinal}"]`)
          ?.focus();
      };
    }
  }
  const points = Array.from(chart.querySelectorAll('[role="button"]'));
  const tabbable =
    points.find((p) => Number(p.dataset.ordinal) === selected) ?? points[0];
  tabbable?.setAttribute('tabindex', '0');
  chart.onkeydown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const index = points.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    points[
      clamp(index + (event.key === 'ArrowLeft' ? -1 : 1), 0, points.length - 1)
    ].focus();
  };
}

export function renderConvergence(
  panel,
  stepRecord,
  view,
  onChangeRange,
  onSelect,
) {
  if (!panel.querySelector('.cv-controls')) createPanel(panel);
  panel.hidden = !stepRecord;
  if (!stepRecord) return;
  const controls = panel.querySelector('.cv-controls');
  const charts = panel.querySelector('.cv-charts');
  const key = panel.querySelector('.cv-key');
  const note = panel.querySelector('.cv-note');
  charts.replaceChildren();
  const [first, last] = view.newtonRange;
  if (!view.lineSteps && stepRecord.iterations.length) {
    controls.hidden = key.hidden = true;
    const energies = [], gradients = [];
    for (let i = first; i <= view.highlightMax; i++) {
      const current = stepRecord.iterations[i];
      const energy = current?.energy ?? stepRecord.iterations[i - 1]?.trials.find(t => t.accepted)?.energy;
      const residual = current?.residual ?? stepRecord.residual;
      const label = i === 0 ? 'Starting pose' : 'After Newton update ' + i;
      if (Number.isFinite(energy)) energies.push({index: i, value: energy, type: 'iterate', label});
      if (Number.isFinite(residual)) gradients.push({index: i, value: residual, type: 'iterate', label});
    }
    const opts = { lo: first, hi: view.highlightMax, lastIndex: view.highlightMax, selected: view.highlight, labelOffset: 0 };
    chart(charts, 'Incremental potential', energies, opts);
    chart(charts, 'Free gradient ∞-norm', gradients, { ...opts, gradient: true });
    note.textContent = 'The horizontal axis counts accepted Newton updates. Step 0 is the starting mesh.';
    return;
  }
  const rows = [];
  for (const [iteration, it] of stepRecord.iterations.entries()) {
    if (iteration < first || iteration > last) continue;
    for (const [trial, attempt] of it.trials.entries())
      rows.push({ iteration, trial, attempt, it, ordinal: rows.length });
  }
  const max = rows.length - 1;
  controls.hidden = key.hidden = !rows.length;
  if (!rows.length) {
    note.textContent =
      'No line-search trials.' +
      (Number.isFinite(stepRecord.residual)
        ? ` Final gradient ∞-norm ${compact(stepRecord.residual)}.`
        : '');
    return;
  }
  const lo = clamp(view.range?.[0] ?? 0, 0, max),
    hi = clamp(view.range?.[1] ?? max, lo, max);
  updateRange(controls, lo, hi, max, onChangeRange);
  const selected = view.detail
    ? rows.findIndex(
        (r) => r.iteration === view.iteration && r.trial === view.trial,
      )
    : -1;
  const objectives = [],
    gradients = [];
  for (const row of rows.slice(lo, hi + 1)) {
    const { ordinal: index, iteration, trial, it, attempt } = row;
    const prefix = `Newton ${iteration + 1} · trial ${trial + 1}`;
    if (trial === 0) {
      objectives.push({
        index,
        row,
        type: 'iterate',
        value: it.energy,
        label: `Newton ${iteration + 1} · starting potential`,
      });
      gradients.push({
        index,
        row,
        type: 'iterate',
        value: it.residual,
        label: `Newton ${iteration + 1} · gradient ∞-norm`,
      });
    }
    objectives.push({
      index,
      row,
      type: attempt.accepted ? 'accepted' : 'rejected',
      value: attempt.energy,
      label: `${prefix} · ${attempt.reason}`,
    });
  }
  const hasFinal = hi === max && last === stepRecord.iterations.length - 1 && Number.isFinite(stepRecord.residual);
  if (hasFinal)
    gradients.push({
      index: hi + 1,
      type: 'final',
      value: stepRecord.residual,
      label: 'Step result · gradient ∞-norm',
    });
  const options = {
    lo,
    hi,
    selected,
    onSelect,
    lastIndex: hasFinal ? hi + 1 : hi,
  };
  chart(charts, 'Incremental potential', objectives, options);
  chart(charts, 'Free gradient ∞-norm', gradients, {
    ...options,
    gradient: true,
  });
  note.textContent =
    'Both charts number trials from the first visible Newton update. Gradients are sampled at Newton iterates and the step result.';
}
