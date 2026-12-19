import { triangleAt } from './edit-mesh.js';
import { velocityTip, velocityAtTip } from './velocity-arrows.js';

const emptyColor = '#183f72';
const maxCameraCoordinate = Number.MAX_SAFE_INTEGER;
const minCameraSpan = Number.EPSILON;
const maxCameraSpan = 2 * maxCameraCoordinate;

function validCamera(camera) {
  if (!Array.isArray(camera) || camera.length !== 3 || !camera.every(Number.isFinite)) return false;
  const [x, y, width] = camera;
  return Math.abs(x) <= maxCameraCoordinate && Math.abs(y) <= maxCameraCoordinate &&
    width >= minCameraSpan && width <= maxCameraSpan;
}

// Fit a whole group or try a more local view. A partial set of triangle vertices
// could otherwise move the camera away from the inspectable part of a failed run.
function fittedCamera(groups, aspect) {
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (const points of groups) {
    for (const [x, y] of points) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      xmin = Math.min(xmin, x);
      xmax = Math.max(xmax, x);
      ymin = Math.min(ymin, y);
      ymax = Math.max(ymax, y);
    }
  }
  const span = Math.max(1.7, (xmax - xmin) * 1.32, (ymax - ymin) * 1.32 * aspect);
  const camera = [xmin / 2 + xmax / 2, ymin / 2 + ymax / 2, span];
  return validCamera(camera) ? camera : null;
}

export function createBoard(canvas, current, onPick, onDrag, onRelease) {
  const ctx = canvas.getContext('2d');
  // Frame the mesh in the unobstructed area. The grid also accepts input below the inspector.
  const frame = canvas.parentElement ?? canvas;
  const inspector = frame.nextElementSibling;
  let inspectorCorner;
  let center = [0, 0.8];
  let span = 3.2;
  let dragging = null;
  let hover = null;
  let pixels = 1;
  let fitWhenVisible = false;
  let lastFocus = null;

  function follow(focus) {
    if (focus && validCamera([...focus, span])) {
      if (!lastFocus) center = [...focus];
      else if (focus[0] !== lastFocus[0] || focus[1] !== lastFocus[1]) {
        const next = focus.map((v, i) => v + (center[i] - lastFocus[i]));
        if (validCamera([...next, span])) center = next;
      }
      lastFocus = focus;
    } else lastFocus = null;
  }

  function toScreen([x, y]) {
    return [
      (x - center[0]) * pixels + frame.clientWidth / 2,
      (center[1] - y) * pixels + canvas.clientHeight / 2,
    ];
  }
  function toWorld([x, y]) {
    return [
      (x - frame.clientWidth / 2) / pixels + center[0],
      center[1] - (y - canvas.clientHeight / 2) / pixels,
    ];
  }
  function pointer(event) {
    const rect = canvas.getBoundingClientRect();
    return toWorld([event.clientX - rect.left, event.clientY - rect.top]);
  }
  function stroke(a, b, color, width = 1, dash = []) {
    const [x, y] = toScreen(a),
      [u, v] = toScreen(b);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function arrow(a, b, color) {
    stroke(a, b, color, 1.8);
    const [x, y] = toScreen(a),
      [u, v] = toScreen(b);
    const angle = Math.atan2(v - y, u - x);
    const head = Math.min(9, Math.hypot(u - x, v - y) * 0.5);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(u, v);
    ctx.lineTo(
      u - head * Math.cos(angle - 0.45),
      v - head * Math.sin(angle - 0.45),
    );
    ctx.lineTo(
      u - head * Math.cos(angle + 0.45),
      v - head * Math.sin(angle + 0.45),
    );
    ctx.fill();
  }
  function mesh(points, faces, color, fill, dash = []) {
    ctx.strokeStyle = color;
    ctx.fillStyle = fill;
    ctx.lineWidth = 1.8;
    ctx.setLineDash(dash);
    for (const face of faces) {
      ctx.beginPath();
      face.forEach((v, i) => {
        const [x, y] = toScreen(points[v]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  function endpoint(scene, i, mode) {
    const force = mode === 'force';
    const vector = force ? scene.forces?.[i] ?? [0, 0] : scene.velocities[i];
    return toWorld(velocityTip(
      toScreen(scene.initial[i]), vector, force ? 1 : scene.velocityMultiplier ?? 1,
      canvas.clientWidth, canvas.clientHeight, inspectorCorner,
    ));
  }
  function fit() {
    // A settings-only link has no board dimensions until the first canvas tab opens.
    fitWhenVisible = !frame.clientWidth || !canvas.clientHeight;
    if (fitWhenVisible) return;
    const { scene, result, mode, paths, points, focus } = current();
    const aspect = frame.clientWidth / canvas.clientHeight;
    if (focus && validCamera([...focus, span])) {
      // Fit the current pose in the moving frame, including an off-center mass distribution.
      const width = Math.max(1.7, ...points.map(([x, y]) =>
        2.64 * Math.max(Math.abs(x - focus[0]), aspect * Math.abs(y - focus[1]))));
      if (validCamera([...focus, width])) return restoreCamera([...focus, width]);
    }
    const reference = [scene.rest, scene.initial];
    // Include the floor height without pulling a translated scene toward x=0.
    if (scene.params.collision && scene.rest.length)
      reference.push([[scene.rest[0][0], scene.params.groundY]]);
    const trajectory = [...reference];
    if (mode === 'replay' && result) {
      for (const step of result.steps) trajectory.push(step.positions);
      trajectory.push(points);
      // Rejected trials are overlays. Their proposed displacements can dwarf the mesh.
      for (const path of paths) trajectory.push(path.start, path.end);
    }
    const [x, y, width] = fittedCamera(trajectory, aspect) ??
      fittedCamera([points], aspect) ?? fittedCamera(reference, aspect) ?? [0, 0.5, 3.2];
    center = [x, y];
    span = width;
    draw();
  }
  function draw() {
    const { scene, mode, tool, selected, picks, points, paths, focus } = current();
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (fitWhenVisible) return fit();
    follow(focus);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (
      canvas.width !== Math.round(w * dpr) ||
      canvas.height !== Math.round(h * dpr)
    ) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = emptyColor;
    ctx.fillRect(0, 0, w, h);
    pixels = frame.clientWidth / span;
    inspectorCorner = w > frame.clientWidth && inspector
      ? { left: frame.clientWidth, bottom: inspector.offsetHeight }
      : undefined;
    // Keep tick indices representable when zoomed into a remote part of a trace.
    const spacingAtCenter = 2 * Number.EPSILON * Math.max(Math.abs(center[0]), Math.abs(center[1]));
    const ideal = Math.max(65 / pixels, spacingAtCenter),
      power = 10 ** Math.floor(Math.log10(ideal));
    const grid = [1, 2, 5, 10].find((n) => n * power >= ideal) * power;
    const xmin = center[0] - span / 2,
      xmax = xmin + w / pixels,
      ymin = center[1] - h / (2 * pixels),
      ymax = center[1] + h / (2 * pixels);
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillStyle = '#b5cfe9';
    for (let n = Math.ceil(xmin / grid); n <= Math.floor(xmax / grid); n++) {
      const x = n * grid;
      stroke([x, ymin], [x, ymax], n === 0 ? '#6589b1' : '#355b86');
      ctx.fillText(
        String(+x.toPrecision(4)),
        toScreen([x, ymin])[0] + 3,
        h - 6,
      );
    }
    for (let n = Math.ceil(ymin / grid); n <= Math.floor(ymax / grid); n++) {
      const y = n * grid;
      stroke([xmin, y], [xmax, y], n === 0 ? '#6589b1' : '#355b86');
      ctx.fillText(String(+y.toPrecision(4)), 5, toScreen([xmin, y])[1] - 3);
    }
    if (scene.params.collision) {
      const gy = toScreen([0, scene.params.groundY])[1];
      ctx.fillStyle = 'rgba(145,188,224,.13)';
      ctx.fillRect(0, gy, w, h - gy);
      stroke(
        [xmin, scene.params.groundY],
        [xmax, scene.params.groundY],
        '#9ebcd9',
        2,
        [5, 4],
      );
    }
    if (['initial', 'velocity', 'force'].includes(mode))
      mesh(scene.rest, scene.triangles, '#a4bad2', 'transparent', [5, 4]);
    mesh(points, scene.triangles, '#a6deff', '#77bbef38');
    let removalVertex = -1;
    if (hover && mode === 'rest' && tool === 'remove-element') {
      const position = toWorld(hover);
      removalVertex = hitHandle(position, scene, mode, points);
      const face = triangleAt(scene, position);
      const faces = removalVertex >= 0 ? scene.triangles.filter(t => t.includes(removalVertex))
        : face >= 0 ? [scene.triangles[face]] : [];
      mesh(points, faces, '#ff957e', '#ff675d4d');
    } else hover = null;
    for (const { start, end, extension } of paths) {
      start.forEach((p, i) => {
        if (extension) stroke(end[i], extension[i], '#af9dc5', 1.4);
        stroke(p, end[i], '#e3b6ff', 2);
      });
    }
    if (mode === 'rest' && picks.length) {
      const corners = picks.map((c) => (Array.isArray(c) ? c : scene.rest[c]));
      if (corners.length === 2)
        stroke(corners[0], corners[1], '#ffc27b', 2, [4, 3]);
      for (const corner of corners) {
        const [x, y] = toScreen(corner);
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffad69';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffe6bc';
        ctx.fill();
      }
    }
    points.forEach((p, i) => {
      const [x, y] = toScreen(p),
        chosen = i === selected && mode !== 'replay';
      ctx.beginPath();
      ctx.arc(x, y, chosen || picks.includes(i) ? 7 : 4.7, 0, 2 * Math.PI);
      ctx.fillStyle = picks.includes(i)
        ? '#ffb85b'
        : chosen
          ? '#ffda83'
          : '#fff';
      ctx.fill();
      ctx.strokeStyle = '#537fa6';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (mode !== 'replay') {
        ctx.font = '12px ui-monospace, monospace';
        ctx.fillStyle = '#f2f8ff';
        ctx.fillText(i + 1, x + 8, y - 7);
      }
      if (mode === 'force' || (mode === 'velocity' && !scene.pinned.includes(i))) {
        const end = endpoint(scene, i, mode);
        const color = mode === 'force' ? '#e7b6ff' : '#ffd27b';
        arrow(p, end, color);
        const [ex, ey] = toScreen(end);
        ctx.beginPath();
        ctx.arc(ex, ey, 4, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.stroke();
      }
    });
    // Mark trial positions last so small accepted moves remain visible at a mesh vertex.
    for (const { start, marks } of paths) {
      for (const mark of marks) {
        mark.points.forEach((p, i) => {
          if (p[0] === start[i][0] && p[1] === start[i][1]) return;
          const [x, y] = toScreen(p);
          ctx.beginPath();
          if (mark.accepted) {
            ctx.arc(x, y, 2.8, 0, 2 * Math.PI);
            ctx.fillStyle = '#86f2cb';
            ctx.fill();
          } else {
            ctx.moveTo(x - 3, y - 3);
            ctx.lineTo(x + 3, y + 3);
            ctx.moveTo(x - 3, y + 3);
            ctx.lineTo(x + 3, y - 3);
            ctx.strokeStyle = '#ffae83';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
          if (mark.selected) {
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, 2 * Math.PI);
            ctx.strokeStyle = '#f8edc9';
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        });
      }
    }
    // Draw fixed supports over arrows and trial marks, centered on the constrained vertex.
    for (const i of scene.pinned) {
      const [x, y] = toScreen(points[i]);
      const focused = i === selected && mode !== 'replay' && mode !== 'settings';
      if (focused) {
        ctx.strokeStyle = '#ffda83';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 9, y - 9, 18, 18);
      }
      ctx.fillStyle = '#934319';
      ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 7, y - 7, 14, 14);
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 3);
      ctx.lineTo(x + 3, y + 3);
      ctx.moveTo(x + 3, y - 3);
      ctx.lineTo(x - 3, y + 3);
      ctx.stroke();
    }
    if (removalVertex >= 0) {
      const [x, y] = toScreen(points[removalVertex]);
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, 2 * Math.PI);
      ctx.strokeStyle = '#ff957e';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  function hitHandle(point, scene, mode, points) {
    let vertex = -1,
      distance = 17 / pixels;
    function hit(candidate, index, handle) {
      const d = Math.hypot(candidate[0] - point[0], candidate[1] - point[1]);
      if (d < distance || (d === distance && handle === 'vertex')) {
        vertex = index;
        distance = d;
      }
    }
    points.forEach((p, i) => {
      hit(p, i, 'vertex');
      if (mode === 'force' || (mode === 'velocity' && !scene.pinned.includes(i)))
        hit(endpoint(scene, i, mode), i, 'tip');
    });
    return vertex;
  }
  canvas.addEventListener('pointerleave', () => {
    if (hover) {
      hover = null;
      draw();
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || dragging) return;
    const { scene, mode, points, tool, picks } = current();
    if (mode === 'replay' || mode === 'settings') {
      dragging = { id: event.pointerId, panAnchor: pointer(event) };
      canvas.setPointerCapture(event.pointerId);
      return;
    }
    const anchor = pointer(event);
    let point = anchor;
    const vertex = hitHandle(point, scene, mode, points);
    if (mode === 'rest' && tool === 'face' && vertex < 0) {
      const pending = picks
        .filter(Array.isArray)
        .find(
          (p) => Math.hypot(p[0] - point[0], p[1] - point[1]) <= 17 / pixels,
        );
      if (pending) point = pending;
    }
    const canDrag =
      vertex >= 0 &&
      (mode !== 'rest' || tool === 'move') &&
      !(mode === 'velocity' && scene.pinned.includes(vertex));
    dragging = {
      id: event.pointerId,
      vertex,
      point,
      backgroundAnchor: vertex < 0 ? anchor : null,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      canDrag,
    };
    canvas.setPointerCapture(event.pointerId);
  });
  function pan(event) {
    const point = pointer(event);
    center = center.map((c, i) =>
      Math.max(-maxCameraCoordinate, Math.min(maxCameraCoordinate, c + (dragging.panAnchor[i] - point[i]))),
    );
    draw();
  }
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) {
      const { mode, tool } = current();
      if (mode === 'rest' && tool === 'remove-element' && event.pointerType !== 'touch') {
        hover = toScreen(pointer(event));
        draw();
      }
      return;
    }
    if (dragging.id !== event.pointerId) return;
    if (dragging.panAnchor) {
      pan(event);
      return;
    }
    if (!dragging.moved) {
      if (
        Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) < 4
      )
        return;
      dragging.moved = true;
      if (dragging.backgroundAnchor) {
        dragging.panAnchor = dragging.backgroundAnchor;
        hover = null;
        pan(event);
        return;
      }
      if (dragging.canDrag) onPick(dragging.vertex, dragging.point, 'select');
    }
    if (!dragging.canDrag) return;
    const p = pointer(event),
      { mode, scene } = current();
    const value =
      mode === 'velocity' || mode === 'force'
        ? velocityAtTip(
            toScreen(scene.initial[dragging.vertex]), toScreen(p), mode === 'force' ? 1 : scene.velocityMultiplier ?? 1,
            canvas.clientWidth, canvas.clientHeight, inspectorCorner,
          )
        : p;
    onDrag(
      dragging.vertex,
      mode === 'rest' || mode === 'initial' ? value.map((v) => +v.toFixed(5)) : value,
    );
  });
  function finish(event) {
    if (dragging?.id !== event.pointerId) return;
    const gesture = dragging;
    hover = null;
    if (gesture.panAnchor && event.type === 'pointerup') pan(event);
    dragging = null;
    if (gesture.panAnchor) {
      onRelease();
      return;
    }
    if (event.type === 'pointerup' && !gesture.moved)
      onPick(gesture.vertex, gesture.point, 'pick');
    else if (gesture.moved && gesture.canDrag) onRelease();
  }
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', finish);
  canvas.addEventListener('lostpointercapture', finish);
  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  if (inspector) resize.observe(inspector);
  function restoreCamera(camera) {
    if (!validCamera(camera)) return false;
    fitWhenVisible = false;
    const [x, y, width] = camera;
    center = [x, y];
    span = width;
    lastFocus = current().focus ?? null;
    draw();
    return true;
  }
  return {
    draw,
    fit,
    getCamera: () => fitWhenVisible ? undefined : [...center, span],
    restoreCamera,
    zoom(factor) {
      const next = span * factor;
      if (!validCamera([...center, next])) return;
      span = next;
      draw();
    },
  };
}
