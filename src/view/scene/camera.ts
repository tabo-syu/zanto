// カメラ。どこを、どの大きさで写すか
import { clamp, smooth, lerp, damp, sat } from '../../math/numbers';
import { hash } from '../../math/random';
import { G } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { V } from './view_state';
import type { Player } from '../../rules/player/player';
import type { Region } from '../../stage/types';
import type { Vec2 } from '../../math/vector';

// ------------------------------------------------------------------ camera
const ZOOM: Record<string, number> = {
  plaza: 1.08,
  town: 1,
  aqua: 1.22,
  works: 1.22,
  canyon: 1.1,
  cave: 1,
  grave: 1.04,
  cist: 1.18,
  tower: 1.1,
  roof: 1.2,
};
// 進む向き、敵、鳥、縁の下が見えるように、画面をどちらへずらすか
const lookAhead = (dt: number, p: Player) => {
  let tx = 0,
    ty = -0.7;
  const sp = Math.hypot(p.vx, p.vy),
    calm = G.foes.some((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 7) ? 0.35 : 1;
  if (sp > 1 && p.act !== 'atk') {
    tx += (p.vx / sp) * 1.5 * Math.min(1, sp / 5.6) * calm;
    ty += (p.vy / sp) * 1.1 * Math.min(1, sp / 5.6) * calm;
  } else {
    tx += Math.cos(p.dir) * 0.5 * calm;
    ty += Math.sin(p.dir) * 0.4 * calm;
  }
  let n = 0,
    fx = 0,
    fy = 0;
  for (const f of G.foes)
    if (f.alert && !f.dead && !f.fly && f.type !== 'boss') {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < 7) {
        n++;
        fx += f.x - p.x;
        fy += f.y - f.z - (p.y - p.z);
      }
    }
  if (n) {
    tx += clamp((fx / n) * 0.22, -1.6, 1.6);
    ty += clamp((fy / n) * 0.22, -1.4, 1.4);
  }
  if (G.bossOn && G.boss && !G.boss.dead) {
    const b = G.boss;
    tx += clamp((b.x - p.x) * 0.42, -5, 5);
    ty += clamp((b.y - p.y) * 0.42 - 0.9, -4.5, 4);
  }
  // look over an edge when standing at one
  const e = p.edge || (p.calm ? p.look : null);
  if (e && !p.dead) {
    V.peekT = Math.min(1, V.peekT + dt * (p.edge ? 2.2 : 1.3));
    V.peek = [e.nx * 1.8, e.ny * 1.6 + clamp(e.h, 0, 14) * 0.36 + (G.lip && e.h > 8 ? 2.2 : 0)];
  } else if (V.peekT > 0) V.peekT = Math.max(0, V.peekT - dt * 2.4);
  const k = smooth(0, 1, V.peekT);
  tx += V.peek[0] * k;
  ty += V.peek[1] * k;
  return [tx, ty];
};
// 部屋の中では、部屋の広い方へ寄せる
const leanToRoom = (r: Region, px: number, py: number, pz: number, zoom0: number) => {
  const W = G.L.W,
    hw = (V.baseW * zoom0) / 32,
    hh = (V.baseH * zoom0) / 32;
  if (--V.rcT < 0 || V.snap || V.rcR !== r) {
    V.rcT = 12;
    V.rcR = r;
    const X = Math.floor(px),
      Y = Math.floor(py);
    let n = 0,
      sx = 0,
      sy = 0;
    for (let j = -Math.ceil(hh); j <= hh; j++)
      for (let i = -Math.ceil(hw); i <= hw; i++) {
        const c = r.cells.get((Y + j) * W + X + i);
        if (c) {
          n++;
          sx += i;
          sy += j - c.zf + pz;
        }
      }
    V.rc = n ? [sx / n, sy / n] : [0, 0];
  }
  return [clamp(V.rc[0] * 0.7, -hw * 0.36, hw * 0.36), clamp(V.rc[1] * 0.45, -hh * 0.26, hh * 0.26)];
};
export const camera = (dt: number, p: Player, px: number, py: number, pz: number) => {
  const c = V.cam;
  const zoom0 =
    (ZOOM[G.zone ?? ''] || 1) *
    (G.bossOn && G.boss && !G.boss.dead
      ? (Math.max(1, (24 * 16) / V.baseW, (20 * 16) / V.baseH) / ZOOM.roof) *
        lerp(1, 1.26, smooth(9, 15, Math.hypot(G.boss.x - p.x, G.boss.y - p.y)))
      : 1);
  let zm = zoom0;
  if (V.minTiles) zm = Math.max(zm, (V.minTiles * 16) / V.baseW);
  let [tx, ty] = lookAhead(dt, p);
  if (G.region && !G.slice) {
    const [x, y] = leanToRoom(G.region, px, py, pz, zoom0);
    tx += x;
    ty += y;
  }
  if (G.zone === 'aqua' && V.baseW > V.baseH) ty += 1.2; // in a wide window the gorge below would be out of the picture
  if (p.act === 'climb') ty += -0.4;
  const rate = V.snap ? 1 : 1 - Math.exp(-(G.bossOn ? 5 : 4.2) * dt);
  c.ox = lerp(c.ox, tx * 16, rate);
  c.oy = lerp(c.oy, ty * 16, rate);
  const ct = G.camTo;
  c.to = damp(c.to, ct ? 1 : 0, 3.2, dt);
  if (ct) V.lastTo = ct;
  if (ct && ct.k) zm = ct.k < 1 ? zoom0 * ct.k : Math.max(zm, zoom0 * ct.k);
  c.zoom = V.snap ? zm : damp(c.zoom, zm, 2.2, dt);
  let bx = Math.round(px * 16) + c.ox,
    by = Math.round((py - pz) * 16) + c.oy;
  if (c.to > 0.001 && V.lastTo) {
    const k = smooth(0, 1, c.to),
      q = V.lastTo;
    bx = lerp(bx, q.x * 16, k);
    by = lerp(by, (q.y - q.z) * 16, k);
  }
  if (V.override) {
    bx = V.override.x * 16;
    by = V.override.s * 16;
    c.zoom = V.override.zoom || c.zoom;
  }
  V.fx = bx;
  V.fy = by;
  V.snap = 0;
};

/** 4 つの点を通る、なめらかな曲線（Catmull-Rom） */
const cat = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// 題名の画面で、町の中をゆっくり回る
export const moveTitleCamera = (time: number) => {
  const PATH = PL.titlePath,
    n = PATH.length,
    q = time / 9 + 1.6,
    i = Math.floor(q),
    t = q - i,
    P = (k: number) => PATH[(((i + k) % n) + n) % n];
  V.override = {
    x: cat(P(-1)[0], P(0)[0], P(1)[0], P(2)[0], t),
    s: cat(P(-1)[1], P(0)[1], P(1)[1], P(2)[1], t),
    zoom: Math.min(1.25, V.g.maxW / V.baseW),
  };
};
export const inView = (x: number, s: number, m: number) =>
  x * 16 > V.x0 - m && x * 16 < V.x0 + V.vw + m && s * 16 > V.y0 - m && s * 16 < V.y0 + V.vh + m;
// カメラの位置から、写す範囲を決める
export const placeWindow = () => {
  const c = V.cam;
  const vw = Math.min(V.g.maxW, Math.round((V.baseW * c.zoom) / 2) * 2),
    vh = Math.min(V.g.maxH, Math.round((V.baseH * c.zoom) / 2) * 2);
  V.vw = vw;
  V.vh = vh;
  const sk = (V.still ? 0 : G.shake) * V.shakeK * (G.shakeT0 ? sat(G.shakeT / G.shakeT0) : 0);
  V.x0 = Math.round(V.fx - vw / 2 + (sk ? (hash(G.frame, 1) - 0.5) * sk * 2 : 0));
  V.y0 = Math.round(V.fy - vh * 0.5 + (sk ? (hash(G.frame, 2) - 0.5) * sk * 2 : 0));
  V.x0 += Math.round(G.kx);
  V.y0 += Math.round(G.ky);
  /* ルールは、これを入力として受け取る（src/app/main.ts） */ V.view = [
    V.x0 / 16 + vw / 32,
    V.y0 / 16 + vh / 32,
    vw / 32,
    vh / 32,
  ];
  return { vw, vh };
};
export const toScreen = (x: number, y: number, z: number): Vec2 => [
  (x * 16 - V.x0) / V.vw,
  ((y - z) * 16 - V.y0) / V.vh,
];
