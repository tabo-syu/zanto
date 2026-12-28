// 場所ごとの空気の色
import { lerp, damp, smoothstep } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLACES } from '../../stage/places';
import { view } from './view_state';
import { OVERHEAD } from './cut_away';
import type { Env, Frame } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { Vec3 } from '../../math/vector';

// ------------------------------------------------------------------ mood per zone
const BASE_ENV: Env = {
  sunStrength: 1,
  sunColor: [1.02, 0.6, 0.38],
  ambient: [0.3, 0.35, 0.66],
  ambientLow: [0.21, 0.22, 0.42],
  fogColor: [0.2, 0.22, 0.46],
  fogRange: [3.5, 19],
  backdropTop: [0.24, 0.14, 0.38],
  backdropBottom: [0.08, 0.28, 0.4],
  voidColor: [0.03, 0.02, 0.062],
  cutFill: [0.045, 0.032, 0.085],
  cutLine: [0.08, 0.058, 0.15],
  bloom: 1,
  gradeTop: [0.6, 0.46, 0.56],
  gradeBottom: [0.42, 0.52, 0.6],
  gradeStrength: 0.38,
  cloud: 0,
  mist: 0,
  shadowTint: [0.015, 0, 0.06],
  highlightTint: [1.05, 1, 0.96],
  vignette: 0.34,
  belowDim: 0.3,
};
const ZONE_ENV: Record<string, Partial<Env>> = {
  // seen from the plaza, the causeway and the town the gorge is a sea of mist; only at the broken end of the bridge does it part
  plaza: { mist: 1, fogRange: [3.5, 12] },
  town: { mist: 1, fogRange: [4.5, 13], sunColor: [1.06, 0.62, 0.36], gradeTop: [0.62, 0.48, 0.5] },
  ledge: { mist: 1, fogRange: [0.8, 6] },
  split: { fogRange: [5, 22], fogColor: [0.07, 0.22, 0.3], ambient: [0.29, 0.36, 0.62] },
  aqua: {
    mist: 1,
    sunStrength: 1.06,
    ambient: [0.32, 0.37, 0.7],
    fogRange: [3, 13],
    fogColor: [0.24, 0.22, 0.48],
    gradeTop: [0.6, 0.44, 0.6],
  },
  works: {
    sunColor: [1.02, 0.72, 0.52],
    ambient: [0.34, 0.46, 0.74],
    fogColor: [0.12, 0.3, 0.44],
    fogRange: [3, 15],
    gradeTop: [0.52, 0.48, 0.56],
    gradeBottom: [0.36, 0.56, 0.6],
    backdropTop: [0.14, 0.16, 0.38],
    backdropBottom: [0.06, 0.34, 0.42],
  },
  canyon: {
    sunStrength: 0.8,
    sunColor: [0.86, 0.66, 0.58],
    ambient: [0.29, 0.35, 0.56],
    fogColor: [0.07, 0.22, 0.3],
    fogRange: [2, 12],
    gradeTop: [0.42, 0.46, 0.6],
    gradeBottom: [0.32, 0.52, 0.58],
    backdropTop: [0.05, 0.12, 0.28],
    backdropBottom: [0.03, 0.16, 0.26],
    vignette: 0.42,
  },
  cave: {
    sunColor: [1.25, 0.82, 0.5],
    ambient: [0.26, 0.3, 0.56],
    ambientLow: [0.215, 0.215, 0.43],
    gradeTop: [0.46, 0.46, 0.6],
    gradeBottom: [0.44, 0.48, 0.58],
    fogRange: [5, 20],
    fogColor: [0.04, 0.06, 0.14],
    vignette: 0.46,
    bloom: 1.15,
    belowDim: 0.45,
  },
  grave: {
    sunColor: [1.1, 0.8, 0.55],
    ambient: [0.1, 0.118, 0.275],
    ambientLow: [0.067, 0.074, 0.18],
    gradeTop: [0.46, 0.46, 0.6],
    gradeBottom: [0.42, 0.46, 0.58],
    fogRange: [4, 16],
    fogColor: [0.03, 0.04, 0.11],
    vignette: 0.56,
    bloom: 1.3,
    belowDim: 0.3,
  },
  cist: {
    sunColor: [1.1, 0.8, 0.55],
    ambient: [0.2, 0.3, 0.5],
    ambientLow: [0.2, 0.32, 0.47],
    gradeTop: [0.46, 0.5, 0.58],
    gradeBottom: [0.38, 0.54, 0.58],
    fogRange: [1.5, 15],
    fogColor: [0.03, 0.17, 0.21],
    vignette: 0.42,
    bloom: 1.15,
    belowDim: 0.18,
  },
  tower: {
    sunColor: [1.35, 0.84, 0.5],
    ambient: [0.3, 0.28, 0.56],
    ambientLow: [0.33, 0.27, 0.47],
    gradeTop: [0.6, 0.46, 0.54],
    gradeBottom: [0.48, 0.45, 0.57],
    fogRange: [2, 15],
    fogColor: [0.34, 0.11, 0.22],
    vignette: 0.38,
    bloom: 1.1,
    belowDim: 0.12,
  },
  roof: {
    sunStrength: 1,
    sunColor: [1.12, 0.6, 0.38],
    ambient: [0.32, 0.33, 0.66],
    fogColor: [0.92, 0.43, 0.34],
    fogRange: [2.5, 11],
    backdropTop: [0.8, 0.34, 0.34],
    backdropBottom: [0.98, 0.56, 0.36],
    gradeTop: [0.58, 0.44, 0.52],
    gradeBottom: [0.5, 0.47, 0.56],
    gradeStrength: 0.36,
    vignette: 0.34,
    belowDim: 0,
    cloud: 1,
  },
  dawn: {
    sunStrength: 1.25,
    sunColor: [1.35, 1.02, 0.74],
    ambient: [0.56, 0.56, 0.76],
    ambientLow: [0.16, 0.14, 0.22],
    fogColor: [0.62, 0.56, 0.66],
    fogRange: [8, 40],
    backdropTop: [0.62, 0.6, 0.78],
    backdropBottom: [0.98, 0.76, 0.62],
    gradeTop: [0.6, 0.58, 0.6],
    gradeBottom: [0.62, 0.54, 0.5],
    gradeStrength: 0.3,
    vignette: 0.22,
  },
};
const env: Env = JSON.parse(JSON.stringify({ ...BASE_ENV, ...ZONE_ENV.plaza })) as Env;
view.env = env;
export const isInMist = (x: number, y: number, z: number) => {
  const split = game.level.split;
  return (
    (view.splitMist > 0.4 &&
      z < -1 &&
      x > split.minX - 0.5 &&
      x < split.maxX + 0.5 &&
      y > split.minY &&
      y < split.maxY + 3.2) ||
    (!game.region && env.mist > 0.5 && !(view.splitOpening > 0.3) && game.player.z - z > env.fogRange[1] - 2)
  );
}; // lies in the mist: nothing there glints
// 今いる場所の空気へ、少しずつ寄せる
export const blendEnv = (blend: number) => {
  const player = game.player;
  let zone = game.dawn ? 'dawn' : game.zone || 'plaza';
  // on the ledges under the causeway nothing shows what is below, until one has been down there
  if (zone === 'plaza' && !game.region && player.z <= -2.5)
    zone = player.x > PLACES.pastBridge || game.seen.canyon ? 'split' : 'ledge';
  const now = env as unknown as Record<string, number | number[]>,
    target: Record<string, number | number[]> = { ...BASE_ENV, ...ZONE_ENV[zone] };
  for (const name in now) {
    const current = now[name],
      goal = target[name];
    if (typeof current === 'number') now[name] = lerp(current, goal as number, blend);
    else for (let i = 0; i < current.length; i++) current[i] = lerp(current[i], (goal as number[])[i], blend);
  }
};

const AIR: Record<string, number> = { f1: 0.7, f2: 1.7, f3: 2.4, house: 0.8, shrine: 0.8 };
export const blendGroundTone = (dt: number) => {
  const tone = view.groundTone,
    name = game.region && game.region.name,
    air = name ? AIR[name] || 0 : 0,
    blend = view.jumped ? 1 : 1 - Math.exp(-4 * dt);
  if (name) {
    tone[0] = lerp(tone[0], air ? 0 : 1, blend);
    tone[1] = lerp(tone[1], air, blend);
  }
  return tone;
};

// この画面で使う空気の色。頭上の橋を消している間は、切り口を石の色にする
export const currentEnv = (dt: number): Env => {
  const fade = (view.overheadFade = damp(view.overheadFade, view.region === OVERHEAD ? 1 : 0, 6, dt)),
    mixColor = (from: Vec3, to: Vec3): Vec3 => [
      lerp(from[0], to[0], fade),
      lerp(from[1], to[1], fade),
      lerp(from[2], to[2], fade),
    ];
  return view.flat
    ? { ...env, vignette: 0, gradeStrength: 0 }
    : fade > 0.01
      ? {
          ...env,
          cutFill: mixColor(env.cutFill, [0.4, 0.35, 0.52]),
          cutLine: mixColor(env.cutLine, [0.52, 0.46, 0.64]),
        }
      : env;
};

// 画面全体にかける色。傷ついた時、倒れた時、場面の変わり目
export const screenTint = (
  player: Player,
): Pick<
  Frame,
  | 'deathFade'
  | 'desaturation'
  | 'aberration'
  | 'flashColor'
  | 'flashStrength'
  | 'fade'
  | 'fadeColor'
  | 'white'
  | 'brightness'
> => {
  const deadTime = game.dead ? game.dead.time : 0,
    isWeak = player.health < player.maxHealth * 0.28 && !player.dead;
  return {
    deathFade: game.dead ? smoothstep(0.2, 1.7, deadTime) : 0,
    desaturation: game.dead
      ? smoothstep(0.3, 1.6, deadTime) * 0.92
      : Math.max(0.4 * view.memoryStrength, isWeak ? 0.18 + 0.1 * Math.sin(game.time * 5) : 0),
    aberration: game.hurtFlash * 0.5,
    flashColor: [1, 0.12, 0.36],
    flashStrength: game.hurtFlash * 0.26 + (isWeak ? 0.05 + 0.03 * Math.sin(game.time * 5) : 0),
    fade: view.fade,
    fadeColor: [0.02, 0.012, 0.04],
    white: view.white,
    brightness: view.brightness,
  };
};
