// 敵の絵
import { sat, TAU, clamp } from '../../math/numbers';
import { half } from '../art/pixels';
import { PUP, OUTC } from '../art/characters';
import { G } from '../../rules/game_state';
import { groundAt } from '../../rules/physics';
import { PLACES as PL } from '../../stage/places';
import { isBoss } from '../../rules/foes/foe';
import { V, own, between } from './view_state';
import { light, AMB, MAG } from './lights';
import { glowAt, px, skyAt } from './brushes';
import { occluded, drawn } from './cut_away';
import { inView } from './camera';
import { glint } from './objects';
import type { Foe } from '../../rules/foes/foe';
import type { Boss } from '../../rules/types';
import type { FoeType } from '../../stage/types';
import type { Vec4, Vec2 } from '../../math/vector';
import type { FoePose } from '../art/characters';

// 敵の種類ごとの絵の決まり。cell: 絵の大きさと足もとの位置、hz: 額の灯の高さ、light / glow: 灯の届く広さとにじみ、
// bar: 体力の棒の高さと長さ。書いていない項目は、下の値になる
interface FoeLook {
  cell: Vec4;
  hz: number;
  light: number;
  glow: number;
  bar: Vec2;
}
const look = (cell: Vec4, o: Partial<FoeLook> = {}): FoeLook => ({
  cell,
  hz: 1.45,
  light: 3.1,
  glow: 13,
  bar: [0.8, 18],
  ...o,
});
const LOOK: Record<FoeType, FoeLook> = {
  soldier: look([58, 60, 29, 45]),
  shield: look([58, 60, 29, 45]),
  archer: look([58, 64, 29, 48], { hz: 1.8 }),
  thrower: look([56, 60, 28, 45], { hz: 1.25 }),
  watch: look([88, 88, 44, 65], { bar: [1, 30] }),
  moth: look([30, 28, 15, 15], { hz: 0, light: 1.8, glow: 9 }),
  angler: look([80, 64, 40, 45]),
  golem: look([104, 100, 52, 79], { light: 5, glow: 22 }),
  boss: look([236, 210, 118, 168]),
};

const RIM = half(0x504a86);
// 腹の火と、くちばしの火と、大きな影。大灯にぶつかった時は、あとどれだけひるんでいるかも
const bossLights = (f: Boss, x: number, y: number, z: number) => {
  if (f.lampStun) {
    const q = 1 - sat(f.t / f.stunL);
    V.g.fx(2, x, y, z + 0.05, 46, 46, 255, 196, 96, 220, -Math.PI / 2 + TAU * q, TAU * q - 0.01, 0, 0.9, 1, 1.5, 0.4);
  }
  const k = f.belly;
  light(x + Math.cos(f.dir) * 0.3, y + 0.5, z + 1.4, 5.5 + k * 1.4, AMB, 0.75 * k * (1 - sat(f.deadT / 2 || 0)));
  glowAt(x + Math.cos(f.dir) * 0.3, y + 0.4, z + f.bh - 0.3, 26, 0xec8a32, 60 * k);
  const h = f.neck[8];
  if (f.beak > 0.3) light(h.x, h.y, h.z, 4, AMB, f.beak * 0.8);
  V.g.fx(1, x, y, PL.greatLamp.z + 0.03, 34, 20, 10, 4, 24, f.jump > 1 ? 150 : 170, 0, 0, 0, 0, 1, 1.2, 0);
};

// 額の灯。灯の高さを返す
const foeLantern = (f: Foe, x: number, y: number, z: number) => {
  const look = LOOK[f.type],
    hz = z + (f.type === 'golem' ? 2.4 * (f.rise || 0.4) + 0.3 : look.hz);
  if (f.type === 'golem' && f.fake) {
    light(x, y + 0.3, z + 1.9, 9.5, AMB, 1.2 + Math.sin(G.time * 7) * 0.06);
    glowAt(x, y, z + 1.5, 36, 0xec8a32, 88);
    glowAt(x, y + 0.1, z + 1.5, 15, 0xffe2a0, 80);
    if (f.eye) {
      light(x, y + 0.4, z + 1.6, 6, MAG, 2.4);
      for (const e of [-0.2, 0.2]) {
        glowAt(x + e, y + 0.3, z + 1.62, 9, 0xff2a6e, 240, -1, 20);
        px(x + e, y + 0.3, z + 1.62, 3, 0xffffff, 255, 0.6, 21);
      }
    }
  } else if (f.lit > 0.2) {
    const w = f.lit > 1.5 ? 1.7 : f.lit;
    light(x, y + 0.15, hz, look.light, MAG, w * (f.fly ? 0.4 : 0.62));
    glowAt(x, y, hz, look.glow, f.lit > 1.5 ? 0xffffff : 0xff2a6e, f.lit > 1.5 ? 130 : 54);
  }
  if (f.type === 'angler' && !f.alert) light(x + Math.cos(f.dir) * 1.2, y + Math.sin(f.dir) * 1.2, z + 1, 2, AMB, 0.4);
  return hz;
};

// 壁や屋根のむこうから追ってくる者の灯は、透けて見える
const foeBehindWall = (f: Foe, x: number, y: number, z: number, hz: number) => {
  const o = own(f);
  // someone who is after you behind a wall, a roof or under a walkway: his lantern shows through
  if (
    !f.fly &&
    f.type !== 'boss' &&
    f.lit > 0.2 &&
    Math.abs(z - G.player.z) < 7 &&
    Math.hypot(x - G.player.x, y - G.player.y) < 8
  ) {
    if ((o.occT = (o.occT ?? f.seed * 0.12) - V.dt) < 0) {
      o.occT = 0.12;
      o.occ = occluded(f);
    }
    if (o.occ) {
      const b = clamp(1700 - (y + hz) * 16, 0, 640);
      V.g.fx(1, x, y, hz, 11, 11, 255, 42, 110, 170, 0, 0, 0, 0, -1, b, 1);
      px(x - 0.09, y, hz, 2, 0xffc0d4, 235, 0.6, b);
      px(x + 0.11, y, hz, 2, 0xffc0d4, 235, 0.6, b);
    }
  } else o.occ = false;
};

// ボス以外の敵の、絵の描き方に渡す値
const footLook = (f: Foe): FoePose => {
  // 今の動作がどこまで進んだか（0〜1）
  let at = 0;
  if (f.st === 'camp') at = 0.82;
  else if (f.st === 'drop') at = 0.2;
  else if (f.atk) {
    if (f.st === 'wind') at = sat(f.t / f.wt);
    else if (f.st === 'hit') at = sat(f.t / f.atk.hit);
    else if (f.st === 'rec') at = sat(f.t / f.atk.rec);
  }
  return {
    dir: f.dir,
    ph: f.ph,
    mv: f.mv,
    lit: f.flash > 0.05 && f.type !== 'golem' ? 2 : f.lit,
    phase:
      f.st === 'camp'
        ? 'wind'
        : f.st === 'drop'
          ? 'hit'
          : f.st === 'wind' || f.st === 'hit' || f.st === 'rec'
            ? f.st
            : null,
    at,
    k: f.atk ? f.atk.k : 0,
    stun: ['stun', 'broken', 'stag'].includes(f.st) ? 1 : 0,
    time: G.time,
    seed: f.seed,
    rise: f.rise,
    fake: f.fake,
    hide: f.hide,
    cape: [clamp(-f.vx * 0.5, -3, 3), 0],
  };
};

export const drawFoe = (f: Foe, al: number) => {
  if (f.hidden) return;
  const c = LOOK[f.type].cell;
  const o = own(f),
    [x, y, z] = between(f, al);
  if (
    f.type === 'boss'
      ? G.region ||
        x * 16 < V.x0 - 124 ||
        x * 16 > V.x0 + V.vw + 124 ||
        (y - z) * 16 < V.y0 - 50 ||
        (y - z) * 16 > V.y0 + V.vh + 172
      : !inView(x, y - z, 90) || !drawn(x, y, z)
  )
    return;
  if (f.st === 'bait') {
    glint(x + Math.sin(G.time * 1.6 + f.seed * 9) * 0.12, y, z, 'spark', 1);
    V.g.fx(8, x, y + 0.05, z + 0.12, 15, 7, 58, 64, 98, 200, f.seed * 9, 0, 0.85, 0.55, -1, 1, 0);
    return;
  }
  const cl = V.stage.cell(...c);
  if (!cl) return;
  const shv = G.stop > 0 && f.flash > 0 ? (G.frame & 1 ? 1.5 : -1.5) / 16 : 0;
  if (f.type === 'boss') PUP.boss(V.stage.p, f.pose!());
  else {
    const s = footLook(f);
    if (f.kick > 0) {
      s.phase = 'hit';
      s.at = 1 - f.kick / 0.4;
    }
    PUP[f.type](V.stage.p, s);
  }
  V.stage.outline(OUTC, (o.sk ?? 255) < 110 && f.type !== 'boss' ? RIM : 0);
  let a = 255,
    sx = 1,
    sy = 1;
  if (f.sqT > 0 && f.type !== 'boss') {
    const q = f.sqT / 0.12,
      w = f.mass > 5 ? 0.3 : 1;
    sx = 1 + 0.22 * q * w;
    sy = 1 - 0.16 * q * w;
  }
  if (f.dead) {
    const u = sat(f.deadT / (f.type === 'boss' ? 2.4 : 0.5));
    a = 255 * (1 - u);
    sy = 1 - 0.45 * u;
    sx = 1 + 0.22 * u;
  }
  const sk = (o.sk = o.skT === G.frame >> 4 ? o.sk : skyAt(x, y, z));
  o.skT = G.frame >> 4;
  V.dyn.push({
    x: x + shv,
    y,
    z,
    u: cl.u,
    v: cl.v,
    w: cl.w,
    h: cl.h,
    ox: cl.ox * sx,
    oy: cl.oy * sy,
    sx,
    sy,
    a,
    flash: f.flash > 0.04 ? 210 : 0,
    sky: sk,
    flags: 32 | (z - G.player.z < 1.6 && !(f.type === 'boss' && V.overBird) ? 8 : 0) | (f.flash > 0.03 ? 4 : 0),
  });
  if (!f.fly && !f.air && f.type !== 'boss')
    V.g.fx(1, x, y + 0.06, z + 0.03, f.r * 26, f.r * 15, 10, 4, 24, 120, 0, 0, 0, 0, 1, 1.2, 0);
  else if (f.type !== 'moth') {
    const g = groundAt(x, y, z, 0.2);
    if (g > -30) V.g.fx(1, x, y, g + 0.03, f.r * 24, f.r * 14, 10, 4, 24, 150, 0, 0, 0, 0, 1, 1.2, 0);
  }
  if (isBoss(f)) {
    bossLights(f, x, y, z);
    return;
  }
  if (f.dead) return;
  const hz = foeLantern(f, x, y, z);
  foeBehindWall(f, x, y, z, hz);
  if (f.res > 0 && !f.fly) V.g.fx(3, x, y, z + 0.04, 18, 18, 255, 90, 150, 120, 11, 1.2, 6, G.time * 0.7, 1, 1.4, 0.4);
  const [above, width] = LOOK[f.type].bar;
  if (f.type === 'golem') {
    if (f.alert && f.st !== 'rising') bar(x, y, z + 3.6, f.hp / f.hpMax, 40);
  } else if (f.hpShow > 0 && f.hp < f.hpMax) bar(x, y, z + f.h + above, f.hp / f.hpMax, width);
};

const bar = (x: number, y: number, z: number, k: number, w: number) => {
  V.bars.push({ x, y, z, k: Math.max(0, k), w });
};
