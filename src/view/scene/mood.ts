// 場所ごとの空気の色
import { lerp, damp, smoothstep } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { view } from './view_state';
import { OVER } from './cut_away';
import type { Env, Frame } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { Vec3 } from '../../math/vector';

// ------------------------------------------------------------------ mood per zone
const E0: Env = {
  sunI: 1,
  sun: [1.02, 0.6, 0.38],
  amb: [0.3, 0.35, 0.66],
  ambLo: [0.21, 0.22, 0.42],
  fog: [0.2, 0.22, 0.46],
  fogR: [3.5, 19],
  bg0: [0.24, 0.14, 0.38],
  bg1: [0.08, 0.28, 0.4],
  void: [0.03, 0.02, 0.062],
  cutA: [0.045, 0.032, 0.085],
  cutB: [0.08, 0.058, 0.15],
  bloom: 1,
  grad0: [0.6, 0.46, 0.56],
  grad1: [0.42, 0.52, 0.6],
  gradK: 0.38,
  cloud: 0,
  mist: 0,
  shT: [0.015, 0, 0.06],
  hiT: [1.05, 1, 0.96],
  vig: 0.34,
  below: 0.3,
};
const ENV: Record<string, Partial<Env>> = {
  // seen from the plaza, the causeway and the town the gorge is a sea of mist; only at the broken end of the bridge does it part
  plaza: { mist: 1, fogR: [3.5, 12] },
  town: { mist: 1, fogR: [4.5, 13], sun: [1.06, 0.62, 0.36], grad0: [0.62, 0.48, 0.5] },
  ledge: { mist: 1, fogR: [0.8, 6] },
  split: { fogR: [5, 22], fog: [0.07, 0.22, 0.3], amb: [0.29, 0.36, 0.62] },
  aqua: {
    mist: 1,
    sunI: 1.06,
    amb: [0.32, 0.37, 0.7],
    fogR: [3, 13],
    fog: [0.24, 0.22, 0.48],
    grad0: [0.6, 0.44, 0.6],
  },
  works: {
    sun: [1.02, 0.72, 0.52],
    amb: [0.34, 0.46, 0.74],
    fog: [0.12, 0.3, 0.44],
    fogR: [3, 15],
    grad0: [0.52, 0.48, 0.56],
    grad1: [0.36, 0.56, 0.6],
    bg0: [0.14, 0.16, 0.38],
    bg1: [0.06, 0.34, 0.42],
  },
  canyon: {
    sunI: 0.8,
    sun: [0.86, 0.66, 0.58],
    amb: [0.29, 0.35, 0.56],
    fog: [0.07, 0.22, 0.3],
    fogR: [2, 12],
    grad0: [0.42, 0.46, 0.6],
    grad1: [0.32, 0.52, 0.58],
    bg0: [0.05, 0.12, 0.28],
    bg1: [0.03, 0.16, 0.26],
    vig: 0.42,
  },
  cave: {
    sun: [1.25, 0.82, 0.5],
    amb: [0.26, 0.3, 0.56],
    ambLo: [0.215, 0.215, 0.43],
    grad0: [0.46, 0.46, 0.6],
    grad1: [0.44, 0.48, 0.58],
    fogR: [5, 20],
    fog: [0.04, 0.06, 0.14],
    vig: 0.46,
    bloom: 1.15,
    below: 0.45,
  },
  grave: {
    sun: [1.1, 0.8, 0.55],
    amb: [0.17, 0.2, 0.42],
    ambLo: [0.13, 0.14, 0.3],
    grad0: [0.46, 0.46, 0.6],
    grad1: [0.42, 0.46, 0.58],
    fogR: [4, 16],
    fog: [0.03, 0.04, 0.11],
    vig: 0.56,
    bloom: 1.3,
    below: 0.3,
  },
  cist: {
    sun: [1.1, 0.8, 0.55],
    amb: [0.2, 0.3, 0.5],
    ambLo: [0.2, 0.32, 0.47],
    grad0: [0.46, 0.5, 0.58],
    grad1: [0.38, 0.54, 0.58],
    fogR: [1.5, 15],
    fog: [0.03, 0.17, 0.21],
    vig: 0.42,
    bloom: 1.15,
    below: 0.18,
  },
  tower: {
    sun: [1.35, 0.84, 0.5],
    amb: [0.3, 0.28, 0.56],
    ambLo: [0.33, 0.27, 0.47],
    grad0: [0.6, 0.46, 0.54],
    grad1: [0.48, 0.45, 0.57],
    fogR: [2, 15],
    fog: [0.34, 0.11, 0.22],
    vig: 0.38,
    bloom: 1.1,
    below: 0.12,
  },
  roof: {
    sunI: 1,
    sun: [1.12, 0.6, 0.38],
    amb: [0.32, 0.33, 0.66],
    fog: [0.92, 0.43, 0.34],
    fogR: [2.5, 11],
    bg0: [0.8, 0.34, 0.34],
    bg1: [0.98, 0.56, 0.36],
    grad0: [0.58, 0.44, 0.52],
    grad1: [0.5, 0.47, 0.56],
    gradK: 0.36,
    vig: 0.34,
    below: 0,
    cloud: 1,
  },
  dawn: {
    sunI: 1.25,
    sun: [1.35, 1.02, 0.74],
    amb: [0.56, 0.56, 0.76],
    ambLo: [0.16, 0.14, 0.22],
    fog: [0.62, 0.56, 0.66],
    fogR: [8, 40],
    bg0: [0.62, 0.6, 0.78],
    bg1: [0.98, 0.76, 0.62],
    grad0: [0.6, 0.58, 0.6],
    grad1: [0.62, 0.54, 0.5],
    gradK: 0.3,
    vig: 0.22,
  },
};
const env: Env = JSON.parse(JSON.stringify({ ...E0, ...ENV.plaza })) as Env;
view.env = env;
export const isInMist = (x: number, y: number, z: number) => {
  const q = game.level.split;
  return (
    (view.splitP > 0.4 && z < -1 && x > q.minX - 0.5 && x < q.maxX + 0.5 && y > q.minY && y < q.maxY + 3.2) ||
    (!game.region && env.mist > 0.5 && !(view.splitO > 0.3) && game.player.z - z > env.fogR[1] - 2)
  );
}; // lies in the mist: nothing there glints
// 今いる場所の空気へ、少しずつ寄せる
export const mixEnv = (k: number) => {
  const p = game.player;
  let z = game.dawn ? 'dawn' : game.zone || 'plaza';
  // on the ledges under the causeway nothing shows what is below, until one has been down there
  if (z === 'plaza' && !game.region && p.z <= -2.5) z = p.x > PL.pastBridge || game.seen.canyon ? 'split' : 'ledge';
  const now = env as unknown as Record<string, number | number[]>,
    to: Record<string, number | number[]> = { ...E0, ...ENV[z] };
  for (const n in now) {
    const a = now[n],
      b = to[n];
    if (typeof a === 'number') now[n] = lerp(a, b as number, k);
    else for (let i = 0; i < a.length; i++) a[i] = lerp(a[i], (b as number[])[i], k);
  }
};

const AIR: Record<string, number> = { f1: 0.7, f2: 1.7, f3: 2.4, house: 0.8, shrine: 0.8 };
export const ground = (dt: number) => {
  const g = view.gnd,
    n = game.region && game.region.name,
    a = n ? AIR[n] || 0 : 0,
    k = view.jumped ? 1 : 1 - Math.exp(-4 * dt);
  if (n) {
    g[0] = lerp(g[0], a ? 0 : 1, k);
    g[1] = lerp(g[1], a, k);
  }
  return g;
};

// この画面で使う空気の色。頭上の橋を消している間は、切り口を石の色にする
export const envNow = (dt: number): Env => {
  const ov = (view.ovK = damp(view.ovK, view.region === OVER ? 1 : 0, 6, dt)),
    mx = (a: Vec3, b: Vec3): Vec3 => [lerp(a[0], b[0], ov), lerp(a[1], b[1], ov), lerp(a[2], b[2], ov)];
  return view.flat
    ? { ...env, vig: 0, gradK: 0 }
    : ov > 0.01
      ? { ...env, cutA: mx(env.cutA, [0.4, 0.35, 0.52]), cutB: mx(env.cutB, [0.52, 0.46, 0.64]) }
      : env;
};

// 画面全体にかける色。傷ついた時、倒れた時、場面の変わり目
export const tint = (
  p: Player,
): Pick<Frame, 'dead' | 'desat' | 'ab' | 'flashC' | 'flashK' | 'fade' | 'fadeC' | 'white' | 'lum'> => {
  const ld = game.dead ? game.dead.time : 0,
    low = p.health < p.maxHealth * 0.28 && !p.dead;
  return {
    dead: game.dead ? smoothstep(0.2, 1.7, ld) : 0,
    desat: game.dead
      ? smoothstep(0.3, 1.6, ld) * 0.92
      : Math.max(0.4 * view.memK, low ? 0.18 + 0.1 * Math.sin(game.time * 5) : 0),
    ab: game.hurtFlash * 0.5,
    flashC: [1, 0.12, 0.36],
    flashK: game.hurtFlash * 0.26 + (low ? 0.05 + 0.03 * Math.sin(game.time * 5) : 0),
    fade: view.fade,
    fadeC: [0.02, 0.012, 0.04],
    white: view.white,
    lum: view.lum,
  };
};
