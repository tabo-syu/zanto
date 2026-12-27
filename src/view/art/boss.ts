// 火喰鳥の絵
import { clamp, lerp } from '../../math/numbers';
import { col, half, glow } from './pixels';
import { hash } from '../../math/random';
import { Rig, ball, PUP } from './characters';
import { RAMPS } from './props';
import { NECK_JOINTS } from '../../rules/foes/boss';
import type { CPix, Layer } from './characters';
import type { BirdPose } from '../../rules/foes/boss';

// ------------------------------------------------------------------ drawing
const F = [0x0e0a1e, 0x1a1336, 0x2a2054, 0x41357c, 0x7264bc].map((h) => col(h)),
  NKC = [0x1a1a58, 0x2b36a4, 0x4866ea, 0x7fa4ff, 0xcfe0ff].map((h) => col(h)),
  LG = [0x221c38, 0x3d3458, 0x5d527c, 0x857aa4, 0xb4abc8].map((h) => col(h)),
  BN = RAMPS.Bn.map((h) => col(h)),
  BZ = [0x3a2430, 0x7a5344, 0xb58658, 0xe8c488].map((h) => col(h));
const drawLegs = (p: CPix, s: BirdPose, R: Rig, c: number, sn: number, H: number, L: Layer[]) => {
  // legs: hip, backwards ankle, foot with toes
  s.feet.forEach((f, i) => {
    const sd = i ? 8 : -8,
      hip = R.pt(-1, sd, H - 3),
      ft = f;
    const dx = ft[0] - hip[0],
      dy = ft[1] - hip[1],
      d = Math.hypot(dx, dy),
      LEN = 25,
      bend = Math.sqrt(Math.max(0, LEN * LEN - (d * d) / 4));
    const mx = (hip[0] + ft[0]) / 2 - c * bend * 0.75,
      my = (hip[1] + ft[1]) / 2 - sn * bend * 0.35 - Math.abs(c) * 2;
    const dep = ft[2] * 16 * 0.06 + (i ? c : -c) * 3 + sn * 2;
    L.push([
      dep - 6,
      () => {
        p.line(hip[0], hip[1], mx, my, LG[1], 6);
        p.line(hip[0] - 1, hip[1], mx - 1, my, LG[2], 3);
        p.line(mx, my, ft[0], ft[1] - 1, LG[2], 4);
        p.line(mx - 1, my, ft[0] - 1, ft[1] - 1, LG[3], 1);
        p.disc(mx, my, 3, 3, LG[3]);
        for (const t of [-0.6, 0, 0.6]) {
          const a = s.dir + t,
            tx = ft[0] + Math.cos(a) * 9,
            ty = ft[1] + Math.sin(a) * 7;
          p.line(ft[0], ft[1], tx, ty, LG[2], 3);
          p.line(tx, ty, tx + Math.cos(a) * 2, ty + Math.sin(a) * 2, BN[3], 2);
        }
        p.line(ft[0], ft[1], ft[0] - c * 5, ft[1] - sn * 4, LG[1], 2);
      },
    ]);
  });
};

const drawBelly = (p: CPix, s: BirdPose, R: Rig, c: number, sn: number, H: number, br: number) => {
  // the swallowed flame: it burns behind the breast feathers and grows with anger
  R.add(R.pt(12, 0, H + 2)[2] + 9, () => {
    const vis = clamp((sn + 0.8) / 0.5, 0, 1);
    if (vis < 0.05) return;
    const q = R.pt(14.5, 0, H - 1 + br),
      b = Math.min(1.35, s.belly),
      fl = 1 + Math.sin(s.time * 13) * 0.05 + Math.sin(s.time * 7.3) * 0.05,
      r = (6.2 + 4.2 * b) * vis * fl,
      x = q[0] - c * 1.5,
      y = q[1] + 1;
    p.disc(x, y, r, r * 0.95, half(RAMPS.Am[0]));
    p.disc(x, y + 0.5, r * 0.8, r * 0.76, glow(RAMPS.Am[1]));
    p.disc(x, y + 1, r * 0.56, r * 0.54, glow(RAMPS.Am[2]));
    if (b > 0.6) p.disc(x, y + 1.4, r * 0.3, r * 0.28, glow(RAMPS.Am[3]));
    for (let i = -2; i <= 2; i++) {
      const w = Math.sin(s.time * 5 + i * 1.7) * 0.9;
      p.line(x + i * r * 0.44, y - r * 0.95, x + i * r * 0.36 + w - c * 2, y + r * 0.55 + (i & 1) * 2, F[1], 1);
      p.set(x + i * r * 0.36 + w - c * 2, y + r * 0.55 + (i & 1) * 2, F[3]);
    }
  });
};

const drawFeathers = (p: CPix, s: BirdPose, R: Rig, H: number, L: Layer[], w: number, fk: number) => {
  // hair-like feathers
  for (let i = 0; i < 46; i++) {
    const h1 = hash(i, 1),
      h2 = hash(i, 2),
      f = (-26 + h1 * 38) * fk,
      r = (h2 - 0.5) * 30,
      u = H + 4 + (1 - Math.abs(h2 - 0.5) * 2) * 10;
    const len = 9 + hash(i, 3) * 11 + s.wing * 8;
    const A = R.pt(f, r, u),
      out = Math.sign(r || 1) * (3 + s.wing * 12),
      B = R.pt(f - 5 - w * 10 + Math.sin(s.time * 6 + i) * 1.2, r + out, u - len + s.wing * 14);
    L.push([
      (A[2] + B[2]) / 2 + 3,
      () => {
        const k = h2 < 0.3 ? 2 : h2 < 0.6 ? 1 : 3;
        p.line(A[0], A[1], B[0], B[1], F[k], 2);
        p.set(B[0], B[1], F[4]);
      },
    ]);
  }
};

const drawHarness = (p: CPix, s: BirdPose, R: Rig, H: number, fk: number) => {
  // bronze harness and broken chain
  R.add(R.pt(8, 0, H + 12)[2] + 14, () => {
    for (let t = -1; t <= 1; t += 0.06) {
      const q = R.pt((9 + (1 - t * t) * 2) * fk, t * 12, H + 3 + Math.sqrt(1 - t * t) * 13);
      p.rect(q[0] - 1, q[1] - 1, 3, 3, BZ[2]);
      p.set(q[0] - 1, q[1] - 1, BZ[3]);
      p.set(q[0] + 1, q[1] + 1, BZ[1]);
    }
    const q = R.pt(12, 5, H - 1);
    for (let i = 0; i < 6; i++) p.set(q[0] + Math.sin(s.time * 4 + i * 0.5) * i * 0.5, q[1] + i * 2, BZ[3]);
  });
};

const drawNeck = (p: CPix, s: BirdPose, c: number, sn: number, L: Layer[]) => {
  // neck
  s.neck.forEach((q, i) => {
    const t = i / (NECK_JOINTS - 1),
      r = lerp(7.4, 4.2, t),
      o = s.neck[i - 1];
    if (o) {
      const n = Math.floor(Math.hypot(q[0] - o[0], q[1] - o[1]) / (r * 0.7));
      for (let j = 1; j <= n; j++) {
        const v = j / (n + 1);
        L.push([
          lerp(o[2], q[2], v) * 16 * 0.1 + 9 + i,
          () => ball(p, lerp(o[0], q[0], v), lerp(o[1], q[1], v), r - 0.4, i < 2 ? F : NKC),
        ]);
      }
    }
    L.push([
      q[2] * 16 * 0.1 + 10 + i,
      () => {
        ball(p, q[0], q[1], r, i < 2 ? F : NKC);
        if (i > 2 && i < 7 && sn > -0.3) p.rect(q[0] + c * r * 0.5 - 1, q[1] + 2, 2, 5, col(0xc02454));
        if (i % 2 && i > 1) p.hl(q[0] - 2, q[1] - r * 0.4, 3, NKC[4]);
      },
    ]);
  });
};

const drawHead = (p: CPix, s: BirdPose, c: number, sn: number, L: Layer[], hs: number) => {
  // head: casque, beak, eyes
  const e = s.neck[NECK_JOINTS - 1],
    pr = s.neck[NECK_JOINTS - 2];

  const hx = e[0] + c * 4,
    hy = e[1] + sn * 3;
  const down = clamp((e[1] - pr[1]) / 8, -1, 1.4);
  L.push([
    e[2] * 16 * 0.1 + 40,
    () => {
      ball(p, e[0], e[1], 5.6 * hs, NKC);
      const bl = 13,
        op = s.beak * 4;
      const tx = hx + c * bl,
        ty = hy + sn * bl * 0.8 + down * 5 + 1;
      p.line(hx, hy - 1, tx, ty - op * 0.3, col(0x2a2038), 4);
      p.line(hx, hy - 2, tx, ty - 1 - op * 0.3, col(0x5a4a68), 2);
      p.line(hx, hy + 2, tx - c * 3, ty + op, col(0x2a2038), 3);
      if (s.beak > 0.2) {
        p.line(hx, hy + 1, tx - c * 3, ty + op * 0.4, glow(RAMPS.Am[2]), 2);
        p.set(tx - c * 4, ty + op * 0.4, glow(RAMPS.Am[3]));
      }
      const kh = 14 * hs,
        kw = 5 * hs;
      p.poly(
        [e[0] - kw, e[1] - 3, e[0] + kw, e[1] - 3, e[0] + 3 - c * 3, e[1] - kh - 1, e[0] - 2 - c * 5, e[1] - kh],
        BN[2],
      );
      p.poly([e[0] - kw, e[1] - 3, e[0], e[1] - 3, e[0] - c * 4, e[1] - kh, e[0] - 2 - c * 5, e[1] - kh], BN[3]);
      p.line(e[0] - 2 - c * 5, e[1] - kh, e[0] + 3 - c * 3, e[1] - kh - 1, BN[4]);
      if (sn > 0.3) p.vl(e[0], e[1] - kh + 2, kh - 6, BN[4]);
      const eye = s.staggered ? col(0xffffff) : glow(RAMPS.Mg[2]);
      if (sn > -0.7) {
        if (Math.abs(c) > 0.75) {
          p.rect(e[0] + c * 2 - 1, e[1] - 1, 3, 2, eye);
        } else {
          const eo = Math.round(3.4 * hs);
          p.rect(e[0] - eo - 1, e[1] - 1, 3, 2, eye);
          p.rect(e[0] + eo - 1, e[1] - 1, 3, 2, eye);
        }
      }
    },
  ]);
};

PUP.boss = (p, s) => {
  const R = new Rig(p, s.dir),
    c = R.c,
    sn = R.s,
    H = s.bodyHeight,
    L = R.L;
  const w = Math.min(1, Math.hypot(s.velocityX, s.velocityY) / 8),
    fk = lerp(0.6, 1, Math.min(1, Math.abs(c) * 1.3)),
    hs = 1 + 0.32 * clamp((sn - 0.35) * 1.8, 0, 1); // seen from the front the body is shortened and the head comes closer
  drawLegs(p, s, R, c, sn, H, L);
  // body: overlapping balls from tail to breast
  const st = s.staggered ? 2 : 0,
    br = Math.sin(s.time * 3) * 0.6;
  const body = [
    [-23, 6, 8],
    [-16, 4, 12],
    [-7, 2, 15.5],
    [3, 1, 16],
    [12, 2, 13],
  ];
  for (const [f, u, r] of body) R.ball(f * fk, 0, H + u - st + br, r, F, 0);
  drawBelly(p, s, R, c, sn, H, br);
  drawFeathers(p, s, R, H, L, w, fk);
  drawHarness(p, s, R, H, fk);
  drawNeck(p, s, c, sn, L);
  drawHead(p, s, c, sn, L, hs);
  R.draw();
};
