import { focus, spin } from './transfer/scenes.js';
import { tip, radial, sample } from './scenes.js';
import { gradient } from './measure.js';

export const centers = {
  focus: 'Converging vertices', force: 'Converging loads', spin: 'Compressed spin',
  flat: 'Soft apex', radial: 'Radial collapse', free: 'Free triangle in shear',
  square: 'Folding square', strip: 'Narrow clamped strip',
};

function center(name, material) {
  switch (name) {
    case 'focus': return focus(material, 1e-5);
    case 'force': {
      const scene = focus(material, 1e-5);
      const mass = Math.sqrt(3)/12;
      scene.forces = scene.velocities.map(v => v.map(x => mass*x/scene.params.dt));
      scene.velocities = scene.velocities.map(() => [0,0]);
      return scene;
    }
    case 'spin': return spin(material, 1e-8);
    case 'flat': {
      const q = (0.1/12)**0.25;
      return tip(material, 0.1, 0.2, 1, { height: 0.2*Math.sqrt(3*(3.9-2*Math.sqrt(1.2)+1e-8)),
        stretch: Math.sqrt(5)*q, q });
    }
    case 'radial': return radial(material, 1, 0.2, 1, 11);
    default: return sample(name, { free:15, square:17, strip:5 }[name], material);
  }
}

// ||A-I||₂, via the largest eigenvalue of (A-I)ᵀ(A-I).
function change([a,b,c,d]) {
  const x = (a-1)**2+c*c, y = b*b+(d-1)**2, z = (a-1)*b+c*(d-1);
  return Math.sqrt((x+y+Math.hypot(x-y, 2*z))/2);
}

// Bound the changes in the two meshes separately. For the strain limit,
// compare squared lengths of *every* reference vector, using S=F' F⁻¹.
export function distance(base, scene) {
  let shape = 0, strain = 0;
  for (const t of base.triangles) {
    for (const k of ['rest','initial']) {
      shape = Math.max(shape, change(gradient(scene[k], base[k], t)));
    }
    const [a,b,c,d] = gradient(base.initial, base.rest, t);
    const [e,f,g,h] = gradient(scene.initial, scene.rest, t);
    const [u,v,w,z] = [e*d-f*c, f*a-e*b, g*d-h*c, h*a-g*b].map(x => x/(a*d-b*c));
    const xy = u*v+w*z;
    strain = Math.max(strain, change([u*u+w*w, xy, xy, v*v+z*z]));
  }
  return { shape, strain };
}

export function neighbor(name, material, radius, index, mode = 'joint', factor = 1) {
  const base = center(name, material), scene = structuredClone(base);
  if (['free','square','strip'].includes(name)) scene.params.tolerance = 1e-6;
  if (name === 'radial' || name === 'flat') scene.params.tolerance = 1e-8;
  scene.params.dt /= factor;
  scene.params.steps *= factor;
  let seed = Math.imul(index + 1, 2654435761) ^ 1431769;
  const uniform = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2**32;
  };
  function disk(r) {
    const theta = 2*Math.PI*uniform(), length = r*Math.sqrt(uniform());
    return [length*Math.cos(theta), length*Math.sin(theta)];
  }
  for (const field of ['velocities','forces']) {
    for (const v of scene[field] ?? []) {
      const [x,y] = disk(radius*Math.hypot(...v));
      v[0] += x; v[1] += y;
    }
  }
  if (radius && mode === 'joint') {
    // Random vertex displacements with independent directions, scaled
    // together until all triangles meet the same relative bounds.
    const delta = {};
    for (const k of ['rest','initial']) {
      delta[k] = base[k].map(() => disk(1));
    }
    const limit = radius*Math.sqrt(uniform());
    let lo = 0, hi = 1;
    function displace(scale) {
      for (const k of ['rest','initial']) {
        scene[k] = base[k].map((p,i) => p.map((v,j) => v+scale*delta[k][i][j]));
      }
    }
    for (let i = 0; i < 30; i++) {
      const mid = (hi+lo)/2;
      displace(mid);
      const { shape, strain } = distance(base, scene);
      if (Math.max(shape,strain) <= limit) lo = mid;
      else hi = mid;
    }
    displace(lo);
  }
  return scene;
}

export function* neighborhoods() {
  for (let i = 0; i < 48; i++) {
    for (const name of Object.keys(centers)) {
      for (const radius of i ? [0.1,0.2] : [0,0.1,0.2]) {
        const modes = radius && name !== 'flat' ? ['joint','vectors'] : ['joint'];
        for (const mode of modes) {
          for (const material of ['balanced','matched']) {
            const key = [name, mode, radius, i, material].join('-');
            yield { name, mode, radius, i, material, key, scene: neighbor(name, material, radius, i, mode) };
          }
        }
      }
    }
  }
}
