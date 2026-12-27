// 手ごたえの効果。見えるだけの粒と、画面を揺らす・止める・押す処理
import { TAU } from '../math/numbers';
import { rnd, G } from './game_state';
import type { BurstOpt, FxDef } from './types';

export const burstParticles = (x: number, y: number, z: number, n: number, c: number | number[], o: BurstOpt = {}) => {
  const sp = o.sp ?? 5,
    up = o.up ?? 3;
  for (let i = 0; i < n; i++) {
    const a = o.dir === undefined ? rnd(TAU) : o.dir + (rnd() - 0.5) * (o.spread ?? 1.6),
      s = sp * (0.35 + rnd() * 0.9);
    const cc = Array.isArray(c) ? c[(rnd() * c.length) | 0] : c;
    G.part(
      x + (rnd() - 0.5) * 0.3,
      y + (rnd() - 0.5) * 0.3,
      z + rnd() * 0.4,
      Math.cos(a) * s,
      Math.sin(a) * s,
      up * (0.3 + rnd() * 0.9),
      (o.life ?? 0.5) * (0.6 + rnd() * 0.8),
      o.size ?? (rnd() < 0.4 ? 2 : 1),
      cc,
      o,
    );
  }
};
export const addEffect = (f: FxDef) => {
  G.fx.push({ t: 0, ...f });
};
export const addRing = (x: number, y: number, z: number, r: number, c: number, life = 0.3, w = 3) =>
  addEffect({ k: 'ring', x, y, z, r, c, life, w });
export const shakeScreen = (m: number, t = 0.25) => {
  G.shake = Math.max(G.shake, m);
  G.shakeT = Math.max(G.shakeT, t);
  G.shake0 = G.shake;
  G.shakeT0 = G.shakeT;
};
export const freezeTime = (t: number) => {
  G.stop = Math.max(G.stop, t);
};
export const pushCamera = (a: number, px: number) => {
  G.kx = G.kx + Math.cos(a) * px;
  G.ky = G.ky + Math.sin(a) * px;
}; // the camera is pushed along a blow
export const stepFx = (dt: number) => {
  G.stepParts(dt);
  let j = 0;
  for (const f of G.fx) {
    f.t += dt;
    if (f.t < f.life) G.fx[j++] = f;
  }
  G.fx.length = j;
};
