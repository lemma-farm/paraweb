import { tip, radial } from './scenes.js';

export const models = ['balanced', 'matched', 'axial'];

// Per reference area for diag(1,q), after applying the material normalization.
export function law(material, mu, q) {
  const b = material === 'balanced';
  const g = b ? mu : material === 'matched' ? 4 + mu : (8 + 2 * mu) / 3.5;
  const lambda = material === 'axial' ? 1.5 * g : 0;
  const x = q*q - 1, l = Math.log(q);
  return {
    W: (b ? x*x : 0) + g * (x/2 - l) + lambda/2 * l*l,
    d: (b ? 4*q*x : 0) + g*q + (lambda*l - g)/q,
    dd: (b ? 12*q*q - 4 : 0) + g + (g + lambda*(1-l))/(q*q),
  };
}

export function turningPoint(material, mu, speed) {
  let lo = -100, hi = 0;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (law(material, mu, Math.exp(mid)).W > speed*speed / 6) lo = mid;
    else hi = mid;
  }
  return Math.exp(hi);
}

export function* families() {
  for (const material of models) {
    for (const mu of [1, 4, 12]) {
      const omega = Math.sqrt(3 * (8 + 2*mu));
      for (const kick of [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]) {
        const speed = omega * kick;
        for (const n of [24, 96, 384]) {
          yield { family: 'kick', material, mu, x: kick, n,
            scene: tip(material, mu, 3 / (omega*n), n, { speed }) };
        }
      }
    }
    const mu = 1, omega = Math.sqrt(30);
    for (const target of [0.1, 0.03, 0.01, 0.003, 0.001, 0.0003, 0.0001]) {
      const { W } = law(material, mu, target);
      for (const n of [8, 16, 32, 64, 128, 256, 512, 1000]) {
        yield { family: 'depth', material, mu, x: target, n,
          scene: tip(material, mu, 3 / (omega*n), n, { speed: Math.sqrt(6*W) }) };
      }
    }
    for (const x of [1, 2, 2.8, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16]) {
      for (const spin of [0, 0.01, 0.1, 0.5]) {
        for (const n of spin ? [1, 2, 4, 8] : [1, 2, 4, 8, 16, 32, 64, 128]) {
          yield { family: 'radial', material, mu, x, spin, n, scene: radial(material, mu, 0.2/n, n, x, spin) };
        }
      }
    }
    for (const x of [1, 0.1, 0.01, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10]) {
      for (const offset of [0, 0.01, 0.1]) {
        const mu = 0.1, q = (mu / 12) ** 0.25;
        const height = 0.2 * Math.sqrt(3*(4 - mu - 2*Math.sqrt(12*mu) + x)) * (1 + offset);
        yield { family: 'flat', material, mu, x, offset, n: 1,
          scene: tip(material, mu, 0.2, 1, { height, stretch: Math.sqrt(5)*q, q }) };
      }
    }
  }
}

export function* experiments() {
  for (const obj of families()) {
    const { family, material, mu, x, n, offset, spin, scene } = obj;
    if (family !== 'flat') scene.params.tolerance = 1e-8;
    yield { ...obj, key: [family, material, mu, x, n, offset ?? spin ?? 0].join('-') };
  }
}

// Start on the exact inbound orbit, five turning heights from collapse.
// A common length and time dilation keeps tiny h inside the v1 editor.
export function* windows() {
  for (const material of models) {
    for (const x of [0.01, 0.001, 0.0001]) {
      const { W, dd } = law(material, 1, x);
      const tau = 1 / Math.sqrt(3 * dd);
      const speed = Math.sqrt(6 * (W - law(material, 1, 5*x).W));
      const scale = 2 ** Math.max(0, Math.ceil(Math.log2(0.0001 * 256 / (8*tau))));
      for (const n of [16, 32, 64, 128, 256]) {
        const scene = tip(material, 1, 8*tau*scale/n, n, { speed, q: 5*x });
        for (const points of [scene.rest, scene.initial]) {
          for (const p of points) { p[0] *= scale; p[1] *= scale; }
        }
        scene.params.tolerance = 1e-9 * scale**2;
        yield { key: ['window', material, x, n, 'scaled'].join('-'), family: 'window', material, mu: 1, x, n, scene, scale };
      }
    }
  }
}
