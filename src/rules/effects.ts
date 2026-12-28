// 手ごたえの効果。見えるだけの粒と、画面を揺らす・止める・押す処理
import { TAU } from '../math/numbers';
import { random, game } from './game_state';
import type { BurstOptions, EffectDefinition } from './types';

export const burstParticles = (
  x: number,
  y: number,
  z: number,
  count: number,
  color: number | number[],
  options: BurstOptions = {},
) => {
  const speed = options.speed ?? 5,
    upSpeed = options.upSpeed ?? 3;
  for (let i = 0; i < count; i++) {
    const angle = options.dir === undefined ? random(TAU) : options.dir + (random() - 0.5) * (options.spread ?? 1.6),
      ownSpeed = speed * (0.35 + random() * 0.9);
    const ownColor = Array.isArray(color) ? color[(random() * color.length) | 0] : color;
    game.addParticle(
      x + (random() - 0.5) * 0.3,
      y + (random() - 0.5) * 0.3,
      z + random() * 0.4,
      Math.cos(angle) * ownSpeed,
      Math.sin(angle) * ownSpeed,
      upSpeed * (0.3 + random() * 0.9),
      (options.life ?? 0.5) * (0.6 + random() * 0.8),
      options.size ?? (random() < 0.4 ? 2 : 1),
      ownColor,
      options,
    );
  }
};
export const addEffect = (effect: EffectDefinition) => {
  game.effects.push({ age: 0, ...effect });
};
export const addRing = (x: number, y: number, z: number, radius: number, color: number, life = 0.3, width = 3) =>
  addEffect({ kind: 'ring', x, y, z, radius, color, life, width });
export const shakeScreen = (strength: number, duration = 0.25) => {
  game.shake = Math.max(game.shake, strength);
  game.shakeTime = Math.max(game.shakeTime, duration);
  game.shakeStart = game.shake;
  game.shakeDuration = game.shakeTime;
};
export const freezeTime = (duration: number) => {
  game.stop = Math.max(game.stop, duration);
};
export const pushCamera = (angle: number, distance: number) => {
  game.kickX = game.kickX + Math.cos(angle) * distance;
  game.kickY = game.kickY + Math.sin(angle) * distance;
}; // the camera is pushed along a blow
/** 揺れと、一撃で押された分を、元に戻していく */
export const settleCamera = (dt: number) => {
  game.kickX = game.kickX * 0.6;
  game.kickY = game.kickY * 0.6;
  if (game.shakeTime > 0) {
    game.shakeTime -= dt;
    if (game.shakeTime <= 0) game.shake = 0;
  }
};
export const stepEffects = (dt: number) => {
  game.stepParticles(dt);
  let kept = 0;
  for (const effect of game.effects) {
    effect.age += dt;
    if (effect.age < effect.life) game.effects[kept++] = effect;
  }
  game.effects.length = kept;
};
