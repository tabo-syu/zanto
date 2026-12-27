// The people of the town, as embers remember them. Small rigs like all the others, but in one colour of light.
// Also the bird, from the chick to the size it had when it still let itself be ridden.
import { col, glow, lerp, smooth, hash } from '../../math/core';
import { PUP, Rig, ball, robe, legs } from './characters';
import type { CPix } from './characters';
import type { Vec2, Vec3 } from '../../rules/types';

export type FolkKind = 'man' | 'woman' | 'girl' | 'teen' | 'keeper' | 'old' | 'watch';
export type ThingKind = 'nest' | 'egg' | 'shell' | 'floorlamp' | 'post' | 'bowl' | 'crank' | 'vat' | 'boat' | 'flame';
/** 人の姿勢（表 POSE）と、鳥の姿勢 */
export type FolkStance = keyof typeof POSE | 'dance';
export type BirdStance = 'idle' | 'walk' | 'peck' | 'gulp' | 'sit' | 'flap' | 'glide' | 'shield';
/** 手に持つ物 */
export type Held = 'lamp' | 'lamps' | 'egg' | 'big' | 'bundle' | 'yoke' | 'cask' | 'snuff' | 'blade';
/** 町の記憶に出る、人・鳥・物の絵に渡す値 */
export interface FolkPose {
  k: FolkKind | ThingKind | 'bird';
  dir: number;
  pose: FolkStance | BirdStance;
  /** 前の姿勢。pk が 0 から 1 になるまでに、from から pose へ変わる */
  from: FolkStance | BirdStance;
  pk: number;
  ph: number;
  mv: number;
  hold: Held | null;
  lamp: number;
  lit: number;
  /** 頭にかぶった灯籠 */
  cap: number;
  tip?: number;
  /** 鳥の大きさ */
  g: number;
  fire: number;
  gk: number;
  py: number;
  n: number;
  shake: number;
  a: number;
  wind: number;
  hue: string | null;
  time: number;
  seed: number;
  /** 記憶の色ではなく、本当の色で描く */
  real?: number;
}
const G5 = (a: number[]) => a.map((h) => glow(h)),
  C5 = (a: number[]) => a.map((h) => col(h));
// tones: cloth (deep … light), skin, hair, line of the face, bright things, wood
const EMBER = {
  cl: G5([0x4a1e0a, 0x7e3d10, 0xb8661e, 0xe89a3a, 0xffcf80]),
  c2: G5([0x5a2a0c, 0x96500f, 0xd08024, 0xf6b04c, 0xffe0a0]),
  sk: G5([0x8a4a18, 0xc07a30, 0xf0b060, 0xffd898, 0xfff0c8]),
  hr: G5([0x2e1206, 0x4a1e0a, 0x6e340e, 0x94501a, 0xc07a30]),
  eye: glow(0x2e1206),
  hi: glow(0xfff6da),
  sash: glow(0xffe0a0),
  wd: G5([0x5a2a0c, 0x96500f, 0xd08024]),
  core: glow(0xffffff),
  dim: G5([0x3a1808, 0x5a2a0c, 0x7e3d10]),
};
const REAL = {
  cl: C5([0x5a1428, 0x8c2438, 0xc03a44, 0xe2605a, 0xffa08a]),
  c2: C5([0x1c4a86, 0x2c6eb0, 0x4c94cc, 0x7cc4dc, 0xc0ecf0]),
  sk: C5([0x8a5a50, 0xb88470, 0xe8bc9c, 0xffdcbc, 0xfff0dc]),
  hr: C5([0x120a18, 0x1f1428, 0x34243e, 0x54405e, 0x7a6480]),
  eye: col(0x1f1428),
  hi: col(0xfff6da),
  sash: col(0xffd58a),
  wd: C5([0x4a2c22, 0x7a4c34, 0xa87850]),
  core: glow(0xfff6da),
  dim: C5([0x2a2440, 0x40385c, 0x5c5478]),
};
/** 人の体つき。knot からは、髪や持ち物の印 */
interface FolkBody {
  h: number;
  w: number;
  hd: number;
  /** 前かがみの深さ */
  bent?: number;
  knot?: number;
  bun?: number;
  long?: number;
  alt?: number;
  bob?: number;
  hat?: number;
  bald?: number;
  band?: number;
}
const KIND: Record<FolkKind, FolkBody> = {
  // h height, w width of the hem, hd head
  man: { h: 1, w: 5, hd: 3, knot: 1 },
  woman: { h: 0.95, w: 5.4, hd: 3, bun: 1, long: 1, alt: 1 },
  girl: { h: 0.62, w: 4, hd: 2.9, bob: 1, long: 1 },
  teen: { h: 0.82, w: 4.6, hd: 2.9, bob: 1, long: 1 },
  keeper: { h: 1, w: 5.4, hd: 3, hat: 1 },
  old: { h: 0.86, w: 5, hd: 3, bald: 1, bent: 2 },
  watch: { h: 1.08, w: 5.4, hd: 3, band: 1, knot: 1 },
};
interface Stance {
  low?: number;
  lean?: number;
  nod?: number;
  a: Vec3;
  b: Vec3;
}
const POSE = {
  // low: how far the body sinks; lean: forwards; a, b: hands as [forwards, sideways, height] of a grown-up
  stand: { a: [1, 4.4, 7], b: [1, -4.4, 7] },
  crouch: { low: 5, lean: 1.6, a: [5.4, 1.6, 8.6], b: [5.4, -1.6, 8.6] },
  sit: { low: 6.5, a: [4, 3, 7.5], b: [4, -3, 7.5] },
  reach: { lean: 1.4, a: [8, 1, 11], b: [1, -4.4, 7] },
  low: { low: 3, lean: 2.4, a: [8, 1.5, 5], b: [7, -1.5, 5] },
  up: { a: [2.4, 2.6, 21], b: [2.4, -2.6, 21] },
  wave: { a: [1, 5.6, 20], b: [1, -4.4, 7] },
  hold: { a: [5, 1.4, 11], b: [5, -1.4, 11] },
  spread: { lean: 0.6, a: [2, 9.5, 14], b: [2, -9.5, 14] },
  bow: { low: 1, lean: 4.4, nod: 3, a: [2.4, 2.6, 6.5], b: [2.4, -2.6, 6.5] },
  droop: { low: 0.6, lean: 0.8, nod: 2.2, a: [0.6, 3.8, 6], b: [0.6, -3.8, 6] },
  hug: { lean: 1.6, nod: 1, a: [6, 3, 11], b: [6, -3, 11] },
  head: { a: [1.4, 3.6, 20], b: [1.4, -3.6, 20] },
  push: { lean: 3, a: [7, 2, 11.5], b: [7, -2, 11.5] },
  guard: { low: 1, lean: 1, a: [5, 2, 12], b: [3, -1.6, 9] },
  swing: { low: 2, lean: 3, a: [5, 2.4, 17], b: [3, 0, 15] },
} satisfies Record<string, Stance>;
const stance = (n: FolkPose['pose']): Stance | undefined => (POSE as Partial<Record<string, Stance>>)[n];
const mix = (a: Vec3, b: Vec3, k: number): Vec3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// s: {k, dir, pose, from, pk (0..1 from → pose), ph, mv (0..1 walking), hold, lit, cap (0..1 a lantern over the head), time, real, dim}
PUP.folk = (p, s) => {
  const K = KIND[s.k as FolkKind],
    C = s.real ? REAL : EMBER,
    R = new Rig(p, s.dir),
    fx = R.c,
    fy = R.s,
    h = K.h,
    P: Stance = stance(s.pose) || POSE.stand,
    Q: Stance = stance(s.from) || P,
    k = s.pk ?? 1,
    v = (n: 'low' | 'lean' | 'nod') => lerp(Q[n] || 0, P[n] || 0, k);
  const mv = s.mv || 0,
    step = Math.abs(Math.sin(s.ph || 0));
  const low = v('low') * h,
    lean = v('lean') + mv * 1.2 + (K.bent || 0),
    nod = v('nod') + (K.bent || 0) * 0.5,
    bob = mv > 0.3 ? (step > 0.7 ? 1 : 0) : Math.sin((s.time || 0) * 2.2 + (s.seed || 0) * 9) > 0.35 ? 1 : 0,
    back = fy < -0.3;
  const bx = fx * lean * 0.8,
    by = fy * lean * 0.5,
    yS = Math.round(-14 * h + low + bob * (mv > 0.3 ? 1 : 0.6) + by),
    cl = K.alt ? C.c2 : C.cl;
  if (!K.long || mv > 0.3) legs(p, R, s.ph || 0, mv * (K.long ? 0.55 : 1), C.hr, Math.max(1.5, 6 * h - low * 0.6));
  else if (low < 3) {
    p.rect(-2, -1, 1, 1, C.sk[2]);
    p.rect(1, -1, 1, 1, C.sk[2]);
  }
  const A = mix(Q.a, P.a, k),
    B = mix(Q.b, P.b, k);
  const hand = (q: Vec3, sd: number): Vec2 => {
    let [f, r, u] = q;
    if (mv > 0.3 && (s.pose === 'stand' || !s.pose)) f += Math.sin((s.ph || 0) + (sd > 0 ? Math.PI : 0)) * 3;
    if (s.pose === 'dance') {
      const w = Math.sin((s.time || 0) * 5 + (sd > 0 ? 0 : Math.PI));
      f = 2;
      r = sd * 6;
      u = 13 + w * 7;
    }
    const [x, y] = R.pt(f * (h * 0.3 + 0.7), r * (h * 0.3 + 0.7), u * h - low);
    return [x + bx * 0.4, y + bob * 0.6];
  };
  const hands: [Vec2, Vec2] = [hand(A, 1), hand(B, -1)];
  const arm = (i: number) => {
    const sd = i ? -1 : 1,
      [sx, sy] = R.pt(0, sd * 2.6 * (h * 0.4 + 0.6), 0),
      [x, y] = hands[i];
    p.line(sx + bx, yS + 2 + sy * 0.5, x, y, cl[i ? 1 : 3], 2);
    p.rect(Math.round(x), Math.round(y), 2, 2, C.sk[3]);
  };
  const far = R.pt(0, 1, 0)[1] < 0 ? 0 : 1;
  const item = () => thing(p, C, s, R, hands, h, yS, bx, back);
  arm(far);
  if (back) item();
  const yH = Math.round(-(K.long ? 1.4 : 2.6) * h + low * 0.5),
    wd = K.w * (h * 0.35 + 0.65) + (low > 3 ? 1.2 : 0);
  robe(p, 0, yH, wd, bx, yS + 1, 2.6 * (h * 0.3 + 0.7), cl, { pow: 0.8, fold: 4 });
  p.hl(Math.round(-wd), yH, Math.round(wd * 2 + 1), cl[4]);
  {
    const y = Math.round(lerp(yS, yH, 0.46)),
      w = Math.round(lerp(2.6, wd, 0.4)) + 1;
    p.rect(Math.round(bx * 0.6) - w, y, w * 2 + 1, h > 0.7 ? 2 : 1, C.sash);
    if (back && K.long) p.rect(Math.round(bx * 0.6) - 2, y - 1, 5, 4, C.sash);
  }
  if (K.bun || K.bob || K.hat) p.hl(Math.round(bx) - 2, yS + 1, 5, C.hi);
  // head
  const r = K.hd,
    hx = Math.round(bx * 1.2 + fx * nod * 0.7),
    hy = Math.round(yS - r - 0.4 + nod * 0.7);
  const cap = s.cap || 0;
  if (cap < 1) {
    ball(p, hx, hy, r + 0.2, back ? C.hr : C.sk);
    if (!back) {
      const ex = Math.round(fx * 1.6),
        e = C.eye;
      if (Math.abs(fx) < 0.85) {
        p.set(hx + ex - 1, hy + 1, e);
        p.set(hx + ex + 1, hy + 1, e);
      } else p.set(hx + ex, hy + 1, e);
    }
    if (K.hat) {
      for (let j = -2; j <= 2; j++) {
        const w = 7 * Math.sqrt(1 - (j / 3.1) ** 2);
        for (let i = Math.round(-w); i <= Math.round(w); i++)
          p.set(hx + i, hy - 2 + j, j > 0 ? C.c2[1] : i < -2 ? C.c2[4] : i > 3 ? C.c2[1] : C.c2[3]);
      }
      for (let j = 0; j <= 5; j++) {
        const w = lerp(5.4, 0.5, j / 5);
        for (let i = Math.round(-w); i <= Math.round(w); i++)
          p.set(hx + i, hy - 3 - j, i < -w * 0.3 ? C.c2[4] : i > w * 0.4 ? C.c2[1] : C.c2[3]);
      }
    } else {
      if (!K.bald) {
        for (let j = -r - 1; j <= (back ? r - 1 : -1); j++) {
          const w = (r + 0.6) * Math.sqrt(Math.max(0, 1 - (j / (r + 1.2)) ** 2));
          for (let i = Math.round(-w); i <= Math.round(w); i++)
            if (back || j < -1 || Math.abs(i) > w - 1.4)
              p.set(hx + i, hy + j, i < -w * 0.4 && j < 0 ? C.hr[3] : C.hr[1]);
        }
      }
      if (K.knot) p.rect(hx - 1, hy - r - 3, 2, 2, C.hr[2]);
      if (K.bun) {
        ball(p, hx - fx * 2.4, hy - r - 0.4 + (back ? 1 : 0), 1.9, C.hr);
        p.set(hx - Math.round(fx * 2.4) + 1, hy - r - 1, C.hi);
      }
      if (K.bob) {
        const w = r + 1;
        for (const q of [-1, 1]) if (back || q * fx < 0.5) p.vl(hx + q * w, hy - 1, 4, C.hr[2]);
        if (back) p.rect(hx - r, hy + 1, r * 2 + 1, 2, C.hr[1]);
        const q = fx > 0.2 ? -1 : 1;
        p.rect(hx + q * 2, hy - r - 2, 2, 2, C.hi);
        p.set(hx + q * 4 - (q < 0 ? 0 : 0), hy - r - 1, C.hi);
      }
      if (K.band) {
        p.hl(hx - r, hy - 1, r * 2 + 1, C.hi);
      }
    }
  }
  if (cap > 0) {
    const y = lerp(hy - 9, hy + 3, smooth(0, 1, cap)),
      lit = s.lit ?? 1,
      W = 5;
    for (let j = 0; j < 10; j++) {
      const t = (j + 0.5) / 10,
        w = W * (0.8 + 0.2 * Math.sin(t * Math.PI));
      for (let i = Math.round(-w); i < Math.round(w); i++) {
        const e = Math.hypot(((i + 0.5) / w) * 0.9, (t - 0.55) * 1.8),
          q = lit * 1.05 - e,
          hot =
            s.hue === 'bad'
              ? [glow(0xffb0cc), glow(0xff2a6e), glow(0xa81450)]
              : [C.core, glow(0xffd070), glow(0xec8a32)];
        p.set(
          hx + i,
          y - 10 + j,
          j % 3 === 2
            ? C.dim[lit > 0.3 ? 2 : 1]
            : q > 0.45
              ? hot[0]
              : q > 0
                ? hot[1]
                : q > -0.5 && lit > 0.05
                  ? hot[2]
                  : C.dim[i < 0 ? 2 : 1],
        );
      }
    }
    p.hl(hx - 3, y - 11, 7, C.dim[0]);
    p.hl(hx - 3, y, 7, C.dim[0]);
  }
  arm(1 - far);
  if (!back) item();
};
// what the hands hold
const thing = (
  p: CPix,
  C: typeof EMBER,
  s: FolkPose,
  R: Rig,
  H: [Vec2, Vec2],
  h: number,
  yS: number,
  bx: number,
  back: boolean,
) => {
  const n = s.hold;
  if (!n) return;
  const [a, b] = H,
    mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    L = s.lamp ?? 1,
    X = Math.round;
  const lamp = (x: number, y: number) => {
    x = X(x);
    y = X(y);
    p.set(x, y, C.wd[2]);
    p.hl(x - 2, y + 1, 4, C.dim[0]);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++)
        p.set(
          x - 2 + i,
          y + 2 + j,
          L > 0.06 ? (i > 0 && i < 3 && j < 3 ? C.core : glow(L > 0.5 ? 0xffc868 : 0xb8661e)) : C.dim[1],
        );
    p.hl(x - 2, y + 6, 4, C.dim[0]);
  };
  if (n === 'lamp') lamp(a[0] + 1, a[1] + 1);
  else if (n === 'lamps') {
    lamp(a[0] + 1, a[1] + 1);
    lamp(b[0] + 1, b[1] + 1);
  } else if (n === 'egg') {
    const x = X(mid[0]) + 1,
      y = X(mid[1]) - 1;
    p.rect(x - 1, y - 3, 3, 1, C.core);
    p.rect(x - 2, y - 2, 5, 3, C.core);
    p.rect(x - 1, y + 1, 3, 1, C.sk[3]);
    p.set(x + 1, y - 1, C.sk[3]);
  } else if (n === 'big') {
    const x = X(mid[0]),
      y = X(mid[1]) + 2;
    for (let j = 0; j < 9; j++) {
      const t = (j + 0.5) / 9,
        w = 4.6 * (0.8 + 0.2 * Math.sin(t * Math.PI));
      for (let i = Math.round(-w); i < Math.round(w); i++) {
        const q = 1.05 - Math.hypot(((i + 0.5) / w) * 0.9, (t - 0.55) * 1.8);
        p.set(x + i, y - 8 + j, j % 3 === 2 ? C.dim[2] : q > 0.45 ? C.core : q > 0 ? glow(0xffd070) : glow(0xec8a32));
      }
    }
    p.hl(x - 3, y - 9, 7, C.dim[0]);
    p.hl(x - 3, y + 1, 7, C.dim[0]);
  } else if (n === 'bundle') {
    const x = X(bx - R.c * 5),
      y = yS + 4;
    ball(p, x, y, 3.8, C.c2);
    p.rect(x - 1, y - 5, 2, 2, C.hi);
  } else if (n === 'yoke') {
    const y = yS + 1;
    p.line(bx - 10, y - 1, bx + 10, y - 1, C.wd[2], 1);
    for (const q of [-1, 1]) {
      const x = X(bx + q * 10);
      p.vl(x, y, 5, C.wd[1]);
      p.rect(x - 2, y + 5, 5, 4, C.wd[1]);
      p.hl(x - 2, y + 5, 5, L > 0.1 ? C.core : C.wd[2]);
    }
  } else if (n === 'cask') {
    const x = X(mid[0] + 1),
      y = X(mid[1]);
    p.rect(x - 3, y - 4, 7, 6, C.wd[1]);
    p.hl(x - 3, y - 4, 7, C.wd[2]);
    p.hl(x - 3, y - 1, 7, C.dim[0]);
  } else if (n === 'snuff') {
    const [x, y] = b,
      tx = a[0] + R.c * 7 + (Math.abs(R.c) < 0.3 ? 5 : 0),
      ty = a[1] - 9 * (s.tip ?? 0.6);
    p.line(x, y, tx, ty, C.wd[2], 1);
    p.rect(X(tx) - 1, X(ty), 3, 2, C.dim[1]);
  } else if (n === 'blade') {
    const u = s.tip ?? 0.7,
      sd = Math.sign(R.c) || 1,
      x = a[0],
      y = a[1],
      tx = x + sd * lerp(15, 3, u),
      ty = y - lerp(-1, 17, u);
    p.line(b[0], b[1], x, y, C.wd[2], 1);
    p.line(x, y, tx, ty, C.hi, 2);
  }
};
// s: {g growth .2 … 1.7, dir, pose: idle walk peck gulp sit flap glide, ph, mv, fire (glow in its belly), time, pk}
PUP.mbird = (p, s) => {
  const g = s.g,
    C = s.real ? REAL : EMBER,
    f = Math.abs(Math.cos(s.dir)) < 0.25 ? 0.25 * (Math.cos(s.dir) < 0 ? -1 : 1) : Math.cos(s.dir),
    sd = f < 0 ? -1 : 1,
    po = s.pose || 'idle',
    k = s.pk ?? 1,
    was = s.from || 'idle',
    T = s.time || 0;
  const amt = (n: BirdStance) => (po === n ? (was === n ? 1 : k) : was === n ? 1 - k : 0),
    sit = amt('sit'),
    peck = amt('peck'),
    gulp = amt('gulp'),
    fl = amt('flap') + amt('glide') + amt('shield');
  const mv = s.mv || 0,
    bob = mv > 0.3 ? Math.abs(Math.sin(s.ph || 0)) * 1.4 * g : 0,
    leg = lerp(7.5, 1.4, sit) * g,
    bx = 0,
    by = -leg - 4.4 * g - bob + (amt('glide') ? Math.sin(T * 9) * 0.5 : 0),
    body = [C.hr[1], C.hr[2], C.cl[1], C.cl[2], C.cl[3]];
  if (sit < 0.7 && !amt('glide'))
    for (const q of [-1, 1]) {
      const w = Math.sin((s.ph || 0) + (q > 0 ? Math.PI : 0)) * mv,
        x0 = q * 1.6 * g,
        x1 = x0 + w * 4 * g * sd + (q > 0 ? 1 : 0),
        up = Math.max(0, Math.cos((s.ph || 0) + (q > 0 ? Math.PI : 0))) * mv * 2 * g;
      p.line(x0, by + 3 * g, (x0 + x1) / 2 - sd * 1.2 * g, by + 3 * g + leg * 0.5, C.sk[1], g > 0.7 ? 2 : 1);
      p.line((x0 + x1) / 2 - sd * 1.2 * g, by + 3 * g + leg * 0.5, x1, -up, C.sk[1], g > 0.7 ? 2 : 1);
      p.hl(Math.round(Math.min(x1, x1 + sd * 2.4 * g)), -up, Math.max(1, Math.round(2.6 * g)), C.sk[2]);
    }
  // tail and flank: hanging feathers
  for (let i = 0; i < 5; i++) {
    const x = -sd * (2 + i * 1.3) * g,
      y = by - (1.6 - i * 0.5) * g,
      l = (5 + i * 0.9 + Math.sin(T * 2 + i) * 0.4) * g;
    p.line(x, y, x - sd * 1.6 * g, y + l * 0.8, body[i & 1 ? 1 : 2], g > 0.9 ? 2 : 1);
  }
  const wing = (q: number) => {
    const a = amt('glide') ? 0.15 + Math.sin(T * 7) * 0.06 : amt('shield') ? 0.5 : 0.35 + 0.55 * Math.sin(T * 17);
    for (let i = 0; i < 5; i++) {
      const l = (7 + i * 2.2) * g * fl,
        an = -a - i * 0.13,
        x = q * (2 + i * 0.5) * g;
      p.line(
        x,
        by - 2 * g,
        x + q * Math.cos(an) * l,
        by - 2 * g + Math.sin(an) * l + i * 0.9 * g,
        body[2 + (i & 1)],
        g > 0.7 ? 2 : 1,
      );
    }
  };
  if (fl > 0.05) {
    wing(-1);
    wing(1);
  }
  ball(p, bx - sd * 0.8 * g, by, 5.6 * g, body);
  ball(p, bx + sd * 2.2 * g, by - 0.8 * g, 4.4 * g, body);
  if (s.fire > 0.02) {
    const r = (1.6 + 2 * s.fire) * g;
    ball(p, bx + sd * 1.4 * g, by + 0.6 * g, r + 1, [
      glow(0xec8a32),
      glow(0xec8a32),
      glow(0xffc868),
      glow(0xffc868),
      glow(0xffe8b0),
    ]);
    ball(p, bx + sd * 1.4 * g, by + 0.6 * g, r, [C.core, C.core, C.core, C.core, C.core]);
  }
  // neck and head
  const c0 = [bx + sd * 4.6 * g, by - 3 * g];
  let hd = [bx + sd * 7.4 * g, by - 11.5 * g + Math.sin(T * 1.7) * 0.5 * g];
  const to = (q: Vec2, w: number) => {
    hd = [lerp(hd[0], q[0], w), lerp(hd[1], q[1], w)];
  };
  to([bx + sd * 5 * g, by - 3.4 * g], sit);
  to([bx + sd * 11 * g, -1.6 * g - (s.py || 0)], peck * (0.72 + 0.28 * Math.max(0, Math.sin(T * 11))));
  to([bx + sd * 5.6 * g, by - 14 * g], gulp);
  if (amt('shield')) to([bx + sd * 8.6 * g, by - 8 * g], amt('shield'));
  if (amt('glide')) to([bx + sd * 11 * g, by - 6 * g], amt('glide'));
  const m = [
    lerp(c0[0], hd[0], 0.5) + sd * (peck > 0.3 ? 2.6 : -1.2) * g,
    Math.min(c0[1], hd[1]) - (peck > 0.3 ? 1.5 : -3) * g,
  ];
  let q0 = c0;
  for (let i = 1; i <= 6; i++) {
    const t = i / 6,
      a = (1 - t) ** 2,
      b = 2 * t * (1 - t),
      e = t * t,
      q = [c0[0] * a + m[0] * b + hd[0] * e, c0[1] * a + m[1] * b + hd[1] * e];
    p.line(
      q0[0],
      q0[1],
      q[0],
      q[1],
      s.fire > 0.02 && gulp > 0.2 && Math.abs(t - (1 - (s.gk ?? 1))) < 0.22 ? C.core : C.sk[1],
      Math.max(1, Math.round((3.4 - 1.6 * t) * g)),
    );
    q0 = q;
  }
  ball(p, hd[0], hd[1], Math.max(1, 1.9 * g), C.sk);
  p.line(
    hd[0] + sd * 1.4 * g,
    hd[1] + 0.3 * g,
    hd[0] + sd * 4.2 * g,
    hd[1] + 1 * g + (gulp > 0.3 ? -2 * g : 0),
    C.hi,
    g > 0.9 ? 2 : 1,
  );
  if (g > 0.5) {
    p.poly(
      [hd[0] - sd * 1.8 * g, hd[1] - 1 * g, hd[0] + sd * 1.6 * g, hd[1] - 1 * g, hd[0] - sd * 0.2 * g, hd[1] - 4.4 * g],
      C.hi,
    );
  }
  p.set(hd[0] + sd * 0.6 * g, hd[1] - 0.3 * g, C.eye);
  if (g > 0.9) p.line(hd[0] - sd * 0.4 * g, hd[1] + 2 * g, hd[0] - sd * 0.6 * g, hd[1] + 4 * g, C.cl[3], 1);
};
// things that stand about. s: {k, lamp (0..1), a (angle), n, time}
PUP.mthing = (p, s) => {
  const C = s.real ? REAL : EMBER,
    L = s.lamp ?? 1,
    T = s.time || 0;
  const flame = (x: number, y: number, r: number) => {
    if (r < 0.4) return;
    for (let j = 0; j < r * 2.6; j++) {
      const t = j / (r * 2.6),
        w = r * Math.sqrt(1 - t) * (0.75 + 0.25 * Math.sin(T * 13 + j * 1.3)),
        o = Math.sin(T * 9 + j * 0.7) * t * r * 0.5 + (s.wind || 0) * t * t * r * 2;
      for (let i = Math.round(-w); i <= Math.round(w); i++)
        p.set(
          x + i + o,
          y - j,
          Math.abs(i) < w * 0.45 && t < 0.6 ? C.core : t < 0.75 ? glow(0xffd070) : glow(0xec8a32),
        );
    }
  };
  if (s.k === 'nest') {
    for (let i = -5; i <= 5; i++) {
      p.set(i, -1 - (Math.abs(i) > 3 ? 1 : 0), C.wd[1]);
      p.set(i, 0, C.wd[hash(i, 3) < 0.5 ? 1 : 2]);
    }
    if (s.n) {
      p.rect(-1, -5, 3, 1, C.core);
      p.rect(-2, -4, 5, 3, C.core);
      p.set(1, -3, C.sk[3]);
    }
  } else if (s.k === 'egg') {
    const q = Math.round(Math.sin(T * 30) * (s.shake || 0) * 1.4);
    p.rect(-1 + q, -5, 3, 1, C.core);
    p.rect(-2 + q, -4, 5, 3, C.core);
    p.rect(-1 + q, -1, 3, 1, C.sk[3]);
    p.set(1 + q, -3, C.sk[3]);
    if (s.n) {
      p.set(q, -4, C.eye);
      p.set(1 + q, -3, C.eye);
      p.set(q, -2, C.eye);
    }
  } else if (s.k === 'shell') {
    p.rect(-3, -1, 3, 1, C.hi);
    p.set(-3, -2, C.hi);
    p.set(1, 0, C.hi);
    p.rect(2, -1, 2, 1, C.hi);
    p.set(4, -2, C.hi);
  } else if (s.k === 'floorlamp') {
    p.hl(-3, -8, 6, C.dim[0]);
    p.rect(-3, -7, 6, 6, L > 0.06 ? glow(L > 0.5 ? 0xffc868 : 0xb8661e) : C.dim[1]);
    if (L > 0.06) p.rect(-2, -6, 4, 4, C.core);
    p.hl(-3, -1, 6, C.dim[0]);
    p.set(0, -9, C.wd[2]);
  } else if (s.k === 'post') {
    p.vl(0, -19, 19, C.wd[1]);
    p.hl(-2, 0, 5, C.wd[0]);
    p.hl(-3, -26, 7, C.dim[0]);
    p.rect(-3, -25, 7, 6, L > 0.06 ? glow(L > 0.5 ? 0xffc868 : 0xb8661e) : C.dim[1]);
    if (L > 0.06) p.rect(-2, -24, 5, 4, C.core);
    p.hl(-3, -19, 7, C.dim[0]);
  } else if (s.k === 'bowl') {
    p.poly([-9, -8, 10, -8, 6, -3, -5, -3], C.wd[1]);
    p.hl(-9, -8, 19, C.wd[2]);
    p.rect(-3, -3, 7, 3, C.wd[0]);
    flame(0, -9, 6.5 * L);
  } else if (s.k === 'crank') {
    const r = 8;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 6.283;
      p.set(Math.cos(a) * r, -12 + Math.sin(a) * r, C.wd[2]);
      p.set(Math.cos(a) * (r - 1), -12 + Math.sin(a) * (r - 1), C.wd[1]);
    }
    for (let i = 0; i < 4; i++) {
      const a = s.a + (i * Math.PI) / 2;
      p.line(0, -12, Math.cos(a) * (r + 2.4), -12 + Math.sin(a) * (r + 2.4), C.wd[2], 1);
      p.rect(Math.cos(a) * (r + 2.4) - 1, -13 + Math.sin(a) * (r + 2.4), 2, 2, C.hi);
    }
    p.rect(-1, -4, 3, 4, C.wd[0]);
  } else if (s.k === 'vat') {
    p.rect(-6, -9, 13, 9, C.wd[1]);
    p.hl(-6, -9, 13, L > 0.1 ? C.core : C.wd[2]);
    p.hl(-5, -10, 11, C.wd[2]);
    p.hl(-6, -5, 13, C.dim[0]);
    p.hl(-6, -1, 13, C.dim[0]);
    if (s.n) for (let j = 0; j < 9; j++) p.set(s.n + Math.sin(T * 20 + j) * 0.4, -18 + j, C.core);
  } else if (s.k === 'boat') {
    p.poly([-19, -7, 21, -7, 14, 0, -12, 0], C.wd[1]);
    p.hl(-19, -7, 40, C.wd[2]);
    p.hl(-16, -4, 32, C.dim[0]);
    p.line(19, -8, 23, -15, C.wd[2], 1);
  } else if (s.k === 'flame') flame(0, 0, 5 * L);
};
export const FOLK = { KIND, POSE, EMBER, REAL };
export const isFolk = (k: string): k is FolkKind => k in KIND;
