// カメラ。どこを、どの大きさで写すか
import { clamp, smoothstep, lerp, damp, clamp01 } from '../../math/numbers';
import { hash } from '../../math/random';
import { game } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { view } from './view_state';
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
  const sp = Math.hypot(p.velocityX, p.velocityY),
    calm = game.foes.some((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 7) ? 0.35 : 1;
  if (sp > 1 && p.action !== 'attack') {
    tx += (p.velocityX / sp) * 1.5 * Math.min(1, sp / 5.6) * calm;
    ty += (p.velocityY / sp) * 1.1 * Math.min(1, sp / 5.6) * calm;
  } else {
    tx += Math.cos(p.dir) * 0.5 * calm;
    ty += Math.sin(p.dir) * 0.4 * calm;
  }
  let n = 0,
    fx = 0,
    fy = 0;
  for (const f of game.foes)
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
  if (game.bossOn && game.boss && !game.boss.dead) {
    const b = game.boss;
    tx += clamp((b.x - p.x) * 0.42, -5, 5);
    ty += clamp((b.y - p.y) * 0.42 - 0.9, -4.5, 4);
  }
  // look over an edge when standing at one
  const e = p.edge || (p.calm ? p.look : null);
  if (e && !p.dead) {
    view.peekT = Math.min(1, view.peekT + dt * (p.edge ? 2.2 : 1.3));
    view.peek = [
      e.normalX * 1.8,
      e.normalY * 1.6 + clamp(e.drop, 0, 14) * 0.36 + (game.atBridgeEnd && e.drop > 8 ? 2.2 : 0),
    ];
  } else if (view.peekT > 0) view.peekT = Math.max(0, view.peekT - dt * 2.4);
  const k = smoothstep(0, 1, view.peekT);
  tx += view.peek[0] * k;
  ty += view.peek[1] * k;
  return [tx, ty];
};
// 部屋の中では、部屋の広い方へ寄せる
const leanToRoom = (r: Region, px: number, py: number, pz: number, zoom0: number) => {
  const W = game.level.width,
    hw = (view.baseW * zoom0) / 32,
    hh = (view.baseH * zoom0) / 32;
  if (--view.rcT < 0 || view.snap || view.rcR !== r) {
    view.rcT = 12;
    view.rcR = r;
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
          sy += j - c.floor + pz;
        }
      }
    view.rc = n ? [sx / n, sy / n] : [0, 0];
  }
  return [clamp(view.rc[0] * 0.7, -hw * 0.36, hw * 0.36), clamp(view.rc[1] * 0.45, -hh * 0.26, hh * 0.26)];
};
export const camera = (dt: number, p: Player, px: number, py: number, pz: number) => {
  const c = view.cam;
  const zoom0 =
    (ZOOM[game.zone ?? ''] || 1) *
    (game.bossOn && game.boss && !game.boss.dead
      ? (Math.max(1, (24 * 16) / view.baseW, (20 * 16) / view.baseH) / ZOOM.roof) *
        lerp(1, 1.26, smoothstep(9, 15, Math.hypot(game.boss.x - p.x, game.boss.y - p.y)))
      : 1);
  let zm = zoom0;
  if (view.minTiles) zm = Math.max(zm, (view.minTiles * 16) / view.baseW);
  let [tx, ty] = lookAhead(dt, p);
  if (game.region && !game.slice) {
    const [x, y] = leanToRoom(game.region, px, py, pz, zoom0);
    tx += x;
    ty += y;
  }
  if (game.zone === 'aqua' && view.baseW > view.baseH) ty += 1.2; // in a wide window the gorge below would be out of the picture
  if (p.action === 'climb') ty += -0.4;
  const rate = view.snap ? 1 : 1 - Math.exp(-(game.bossOn ? 5 : 4.2) * dt);
  c.ox = lerp(c.ox, tx * 16, rate);
  c.oy = lerp(c.oy, ty * 16, rate);
  const ct = game.cameraTarget;
  c.to = damp(c.to, ct ? 1 : 0, 3.2, dt);
  if (ct) view.lastTo = ct;
  if (ct && ct.zoom) zm = ct.zoom < 1 ? zoom0 * ct.zoom : Math.max(zm, zoom0 * ct.zoom);
  c.zoom = view.snap ? zm : damp(c.zoom, zm, 2.2, dt);
  let bx = Math.round(px * 16) + c.ox,
    by = Math.round((py - pz) * 16) + c.oy;
  if (c.to > 0.001 && view.lastTo) {
    const k = smoothstep(0, 1, c.to),
      q = view.lastTo;
    bx = lerp(bx, q.x * 16, k);
    by = lerp(by, (q.y - q.z) * 16, k);
  }
  if (view.override) {
    bx = view.override.x * 16;
    by = view.override.s * 16;
    c.zoom = view.override.zoom || c.zoom;
  }
  view.fx = bx;
  view.fy = by;
  view.snap = 0;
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
  view.override = {
    x: cat(P(-1)[0], P(0)[0], P(1)[0], P(2)[0], t),
    s: cat(P(-1)[1], P(0)[1], P(1)[1], P(2)[1], t),
    zoom: Math.min(1.25, view.g.maxW / view.baseW),
  };
};
export const inView = (x: number, s: number, m: number) =>
  x * 16 > view.x0 - m && x * 16 < view.x0 + view.vw + m && s * 16 > view.y0 - m && s * 16 < view.y0 + view.vh + m;
// カメラの位置から、写す範囲を決める
export const placeWindow = () => {
  const c = view.cam;
  const vw = Math.min(view.g.maxW, Math.round((view.baseW * c.zoom) / 2) * 2),
    vh = Math.min(view.g.maxH, Math.round((view.baseH * c.zoom) / 2) * 2);
  view.vw = vw;
  view.vh = vh;
  const sk =
    (view.still ? 0 : game.shake) *
    view.shakeK *
    (game.shakeDuration ? clamp01(game.shakeTime / game.shakeDuration) : 0);
  view.x0 = Math.round(view.fx - vw / 2 + (sk ? (hash(game.frame, 1) - 0.5) * sk * 2 : 0));
  view.y0 = Math.round(view.fy - vh * 0.5 + (sk ? (hash(game.frame, 2) - 0.5) * sk * 2 : 0));
  view.x0 += Math.round(game.kickX);
  view.y0 += Math.round(game.kickY);
  /* ルールは、これを入力として受け取る（src/app/main.ts） */ view.view = [
    view.x0 / 16 + vw / 32,
    view.y0 / 16 + vh / 32,
    vw / 32,
    vh / 32,
  ];
  return { vw, vh };
};
export const toScreen = (x: number, y: number, z: number): Vec2 => [
  (x * 16 - view.x0) / view.vw,
  ((y - z) * 16 - view.y0) / view.vh,
];
