// 手ごたえの効果。見えるだけの粒と、画面を揺らす・止める・押す処理
import { TAU } from '../math/numbers';
import { random, game } from './game_state';
import type { BurstOptions, EffectDefinition } from './types';

export const burstParticles = (
  x: number,
  y: number,
  z: number,
  n: number,
  c: number | number[],
  o: BurstOptions = {},
) => {
  const sp = o.speed ?? 5,
    up = o.upSpeed ?? 3;
  for (let i = 0; i < n; i++) {
    const a = o.dir === undefined ? random(TAU) : o.dir + (random() - 0.5) * (o.spread ?? 1.6),
      s = sp * (0.35 + random() * 0.9);
    const cc = Array.isArray(c) ? c[(random() * c.length) | 0] : c;
    game.addParticle(
      x + (random() - 0.5) * 0.3,
      y + (random() - 0.5) * 0.3,
      z + random() * 0.4,
      Math.cos(a) * s,
      Math.sin(a) * s,
      up * (0.3 + random() * 0.9),
      (o.life ?? 0.5) * (0.6 + random() * 0.8),
      o.size ?? (random() < 0.4 ? 2 : 1),
      cc,
      o,
    );
  }
};
export const addEffect = (f: EffectDefinition) => {
  game.effects.push({ age: 0, ...f });
};
export const addRing = (x: number, y: number, z: number, r: number, c: number, life = 0.3, w = 3) =>
  addEffect({ kind: 'ring', x, y, z, radius: r, color: c, life, width: w });
export const shakeScreen = (m: number, t = 0.25) => {
  game.shake = Math.max(game.shake, m);
  game.shakeTime = Math.max(game.shakeTime, t);
  game.shakeStart = game.shake;
  game.shakeDuration = game.shakeTime;
};
export const freezeTime = (t: number) => {
  game.stop = Math.max(game.stop, t);
};
export const pushCamera = (a: number, px: number) => {
  game.kickX = game.kickX + Math.cos(a) * px;
  game.kickY = game.kickY + Math.sin(a) * px;
}; // the camera is pushed along a blow
export const stepFx = (dt: number) => {
  game.stepParticles(dt);
  let j = 0;
  for (const f of game.effects) {
    f.age += dt;
    if (f.age < f.life) game.effects[j++] = f;
  }
  game.effects.length = j;
};
