import { deflateSync, inflateSync } from 'fflate';
import { maxDrawnSpeed, maxVectorComponent, vectorMultiplier } from './velocity-arrows.js';

import { playgroundVersion } from './release.js';

export const scenePrefix = '#scene=' + playgroundVersion + '.';
const modes = ['initial', 'velocity', 'force'];
const maxBytes = 32768;
const maxCoordinate = 1e5;

// E4M3FN: bias 7, three fraction bits, subnormal spacing 2^-9, largest value 448.
// Rounding compares the adjacent representable values, breaking ties to even.
export function fromE4M3(byte) {
  const magnitude = byte & 127,
    exponent = magnitude >> 3,
    fraction = magnitude & 7;
  if (!Number.isInteger(byte) || byte < 0 || byte > 255 || magnitude === 127)
    throw Error('Invalid E4M3 value.');
  const value = exponent === 0 ? fraction / 512 : (1 + fraction / 8) * 2 ** (exponent - 7);
  return byte & 128 ? -value : value;
}
const magnitudes = Array.from({ length: 127 }, (_, i) => fromE4M3(i));
export function toE4M3(value) {
  const magnitude = Math.abs(value);
  if (!Number.isFinite(value) || magnitude > 448)
    throw Error('Increase the global multiplier to reach this value.');
  let lo = 0,
    hi = 126;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (magnitudes[mid] < magnitude) lo = mid + 1;
    else hi = mid;
  }
  if (lo) {
    const midpoint = (magnitudes[lo - 1] + magnitudes[lo]) / 2;
    if (magnitude < midpoint || (magnitude === midpoint && lo & 1)) lo--;
  }
  return lo | (value < 0 || Object.is(value, -0) ? 128 : 0);
}
// Two bytes store speed and one of 256 headings.
function velocityCodes([x, y], scale) {
  const magnitude = Math.min(maxDrawnSpeed, Math.hypot(x, y) / scale);
  const ax = Math.abs(x), ay = Math.abs(y);
  const turn = ax + ay ? Math.round(64 * ay / (ax + ay)) : 0;
  const heading = x < 0 ? (y < 0 ? 128 + turn : 128 - turn) : (y < 0 ? 256 - turn : turn);
  return [toE4M3(magnitude), heading % 256];
}
function decodeVelocity([speedCode, heading], scale) {
  if (speedCode > 126 || !Number.isInteger(heading) || heading < 0 || heading > 255)
    throw Error('Invalid velocity speed or direction.');
  const speed = fromE4M3(speedCode) * scale;
  const y = heading % 64, x = 64 - y;
  const length = Math.sqrt(x * x + y * y);
  const [dx, dy] = [[x, y], [-y, x], [-x, -y], [y, -x]][heading >> 6];
  return [(dx / length) * speed || 0, (dy / length) * speed || 0];
}
function decodeVector(scene, mode, i, codes, scale) {
  if (!modes.includes(mode) || !Number.isInteger(i) || i < 0 || i >= scene.rest.length || codes.length !== 2)
    throw Error('Invalid packed node vector.');
  const value = mode === 'initial'
    ? codes.map((code, axis) => scene.rest[i][axis] + fromE4M3(code))
    : decodeVelocity(codes, scale);
  const limit = mode === 'initial' ? maxCoordinate : maxVectorComponent;
  if (value.some((v) => !Number.isFinite(v) || Math.abs(v) > limit))
    throw Error('The vector exceeds the editor range.');
  return value;
}
function vectors(scene, mode) {
  if (mode === 'force') return scene.forces ??= scene.rest.map(() => [0, 0]);
  return mode === 'initial' ? scene.initial : scene.velocities;
}
export function setDragVector(scene, mode, i, value) {
  const scale = vectorMultiplier(scene, mode);
  let codes;
  if (mode === 'initial') {
    // Use compact offsets only when they reconstruct the exact mesh coordinates.
    const delta = value.map((v, k) => v - scene.rest[i][k]);
    if (delta.every(v => Math.abs(v) <= 448)) codes = delta.map(toE4M3);
    if (!codes || !codes.every((c, k) => scene.rest[i][k] + fromE4M3(c) === value[k])) {
      clearDragVector(scene, mode, i);
      scene.initial[i] = [...value];
      return;
    }
  } else codes = velocityCodes(value, scale);
  const decoded = decodeVector(scene, mode, i, codes, scale);
  scene.dragData ??= {};
  (scene.dragData[mode] ??= {})[i] = codes;
  vectors(scene, mode)[i] = decoded;
}
export function clearDragVector(scene, mode, i) {
  const group = scene.dragData?.[mode];
  if (!group) return;
  delete group[i];
  if (!Object.keys(group).length) delete scene.dragData[mode];
  if (!Object.keys(scene.dragData).length) delete scene.dragData;
}
function checkScale(value) {
  if (!Number.isFinite(value) || value < 2 ** -12 || value > 2 ** 12) throw Error('Invalid drag multiplier.');
}
export function setVectorMultiplier(scene, mode, value) {
  if (mode !== 'velocity' && mode !== 'force') throw Error('Unknown vector multiplier.');
  checkScale(value);
  const old = vectorMultiplier(scene, mode);
  const field = mode === 'force' ? 'forces' : 'velocities';
  if (scene[field]) {
    const scaled = scene[field].map((vector, i) => {
      const codes = scene.dragData?.[mode]?.[i];
      if (codes) return decodeVector(scene, mode, i, codes, value);
      const updated = vector.map(v => v * (value / old));
      if (updated.some(v => !Number.isFinite(v) || Math.abs(v) > maxVectorComponent))
        throw Error('This multiplier puts a vector outside the editor range.');
      return updated;
    });
    scene[field] = scaled;
  }
  if (mode === 'force' && value === 1) delete scene.forceMultiplier;
  else scene[mode + 'Multiplier'] = value;
}

export function setVelocityMultiplier(scene, value) {
  setVectorMultiplier(scene, 'velocity', value);
}

const viewKeys = [
  'mode',
  'step',
  'iteration',
  'trial',
  'detail',
  'selected',
  'tool',
  'picks',
  'camera',
  'range',
  'savedReplay',
  'lineSteps',
  'newtonRange',
  'highlight',
  'trackCoM',
];
const paramKeys = [
  'dt',
  'steps',
  'young',
  'poisson',
  'gravity',
  'dHat',
  'kappa',
  'maxNewton',
  'tolerance',
  'collision',
  'armijo',
  'shrink',
  'maxTrials',
  'logPenalty',
  'selfCollision',
  'statics',
  'refineLineSearch',
];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const baseVelocities = (scene, defaults) =>
  scene.rest.length === defaults.rest.length ? defaults.velocities : scene.rest.map(() => [0, 0]);

function changedFields(value, defaults, keys) {
  const changes = [];
  keys.forEach((key, i) => {
    if (value[key] !== undefined && !same(value[key], defaults[key])) changes.push(i, value[key]);
  });
  return changes;
}
function restoreFields(changes, defaults, keys) {
  const value = { ...defaults };
  if (!Array.isArray(changes) || changes.length % 2) throw Error('Invalid settings.');
  for (let i = 0; i < changes.length; i += 2) {
    const n = changes[i];
    if (!Number.isInteger(n) || n < 0 || n >= keys.length) throw Error('Unknown setting.');
    value[keys[n]] = changes[i + 1];
  }
  return value;
}
function changedPoints(points, base, packed) {
  const changes = [];
  points.forEach((p, i) => {
    if (!packed?.[i] && !same(p, base[i])) changes.push(i, ...p);
  });
  return changes;
}
function restorePoints(changes, base) {
  const points = base.map((p) => [...p]);
  if (!Array.isArray(changes) || changes.length % 3) throw Error('Invalid coordinate edits.');
  for (let j = 0; j < changes.length; j += 3) {
    const i = changes[j];
    if (!Number.isInteger(i) || i < 0 || i >= points.length) throw Error('Invalid node index.');
    points[i] = [changes[j + 1], changes[j + 2]];
  }
  return points;
}

// Hex payload: codec byte (raw/DEFLATE), followed by little-endian header length,
// UTF-8 header of sparse edits against the v1 link defaults, and three bytes per drag
// (kind and node index, then either E4M3 offsets or E4M3 speed and heading).
export function packState(scene, view, defaults, baseView) {
  const h = {};
  if (scene.backend !== defaults.backend) h.b = scene.backend;
  if (!same(scene.rest, defaults.rest)) h.r = scene.rest;
  if (!same(scene.triangles, defaults.triangles)) h.t = scene.triangles;
  if (scene.forces) h.f = changedPoints(scene.forces, scene.rest.map(() => [0, 0]), scene.dragData?.force);
  if (scene.pinned.length) h.p = scene.pinned;
  if (scene.velocityMultiplier !== undefined) h.m = scene.velocityMultiplier;
  if (scene.forceMultiplier !== undefined) {
    checkScale(scene.forceMultiplier);
    if (scene.forceMultiplier !== 1) h.fm = scene.forceMultiplier;
  }
  for (const [key, edits] of [
    ['i', changedPoints(scene.initial, scene.rest, scene.dragData?.initial)],
    ['v', changedPoints(scene.velocities, baseVelocities(scene, defaults), scene.dragData?.velocity)],
    ['c', changedFields(scene.params, defaults.params, paramKeys)],
    ['w', changedFields(view, baseView, viewKeys)],
  ])
    if (edits.length) h[key] = edits;
  const header = new TextEncoder().encode(JSON.stringify(h));
  const tail = [];
  for (const [kind, mode] of modes.entries())
    for (const [index, codes] of Object.entries(scene.dragData?.[mode] ?? {})) {
      const value = decodeVector(
        scene,
        mode,
        +index,
        codes,
        vectorMultiplier(scene, mode),
      );
      if (!same(value, vectors(scene, mode)[index]))
        throw Error('Drag values differ from their stored coordinates.');
      tail.push((kind << 5) | Number(index), codes[0], codes[1]);
    }
  if (header.length + tail.length + 2 > maxBytes)
    throw Error('This scene exceeds the share-link size limit.');
  const raw = Uint8Array.from([header.length & 255, header.length >> 8, ...header, ...tail]);
  const compressed = deflateSync(raw);
  const useCompressed = compressed.length < raw.length;
  const bytes = useCompressed ? compressed : raw;
  return (
    scenePrefix +
    (useCompressed ? '01' : '00') +
    Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  );
}
export function unpackState(hex, defaults, baseView) {
  if (hex.length > 2 * (maxBytes + 1) || !/^(?:[\da-f]{2})+$/i.test(hex))
    throw Error('Invalid hexadecimal scene link.');
  const bytes = Uint8Array.from(hex.match(/../g), (s) => parseInt(s, 16));
  if (bytes[0] > 1) throw Error('Unknown compression method.');
  const raw =
    bytes[0] === 0 ? bytes.subarray(1) : inflateSync(bytes.subarray(1), new Uint8Array(maxBytes + 1));
  if (raw.length < 2 || raw.length > maxBytes) throw Error('Invalid scene length.');
  const end = 2 + raw[0] + 256 * raw[1];
  if (end > raw.length || (raw.length - end) % 3) throw Error('Incomplete packed scene.');
  const h = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw.subarray(2, end)));
  if (!h || typeof h !== 'object' || Array.isArray(h) ||
      Object.keys(h).some(key => !['b', 'r', 't', 'p', 'f', 'm', 'fm', 'i', 'v', 'c', 'w'].includes(key)))
    throw Error('Invalid scene header.');
  const scene = {
    ...defaults,
    backend: h.b ?? defaults.backend,
    rest: h.r ?? defaults.rest,
    triangles: h.t ?? defaults.triangles,
    pinned: h.p ?? [],
    params: restoreFields(h.c ?? [], defaults.params, paramKeys),
  };
  if (!Array.isArray(scene.rest) || scene.rest.length > 24) throw Error('Invalid rest mesh.');
  if (h.f !== undefined)
    scene.forces = restorePoints(h.f, scene.rest.map(() => [0, 0]));
  scene.initial = restorePoints(h.i ?? [], scene.rest);
  scene.velocities = restorePoints(h.v ?? [], baseVelocities(scene, defaults));
  if (h.m !== undefined) {
    checkScale(h.m);
    scene.velocityMultiplier = h.m;
  }
  if (h.fm !== undefined) {
    checkScale(h.fm);
    scene.forceMultiplier = h.fm;
  }
  for (let j = end; j < raw.length; j += 3) {
    const mode = modes[raw[j] >> 5], i = raw[j] & 31;
    const codes = [raw[j + 1], raw[j + 2]];
    const p = decodeVector(scene, mode, i, codes, vectorMultiplier(scene, mode));
    scene.dragData ??= {};
    const group = (scene.dragData[mode] ??= {});
    if (group[i]) throw Error('Duplicate packed node vector.');
    group[i] = codes;
    vectors(scene, mode)[i] = p;
  }
  return { scene, view: restoreFields(h.w ?? [], baseView, viewKeys) };
}
