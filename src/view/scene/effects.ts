// 攻撃の軌跡や爆発などの効果、飛ぶ物、火
import { easeOut, sat, lerp, TAU, angDiff, smooth } from '../../math/numbers';
import { hash } from '../../math/random';
import { G } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { light, AMB, MAG } from './lights';
import { glowAt, rgb, px, line3, spr, area } from './brushes';
import { V, own, between } from './view_state';
import { addParticle, drawParts } from './particles';
import type { Gfx } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { FxOf, Tele, Pot, Arrow, Bolt } from '../../rules/types';
import type { Vec3 } from '../../math/vector';

const fxSlash = (g: Gfx, f: FxOf<'slash'>, u: number) => {
  const s = f.src,
    sg = f.sgn,
    w = f.act === 'thrust' ? 0 : f.act === 'heavy' ? 2.05 : f.combo === 2 ? 1.75 : 1.32;
  const x = s.x,
    y = s.y,
    z = s.z + 0.5;
  const c: Vec3 = f.amber ? [255, 196, 96] : [120, 240, 240];
  if (f.act === 'thrust') {
    const L0 = f.r * 16 * (0.7 + 0.5 * easeOut(u));
    g.fx(6, x, y, z, L0 + 4, L0 + 4, 180, 250, 250, 220 * (1 - u), f.dir, L0, 3.4 * (1 - u * 0.6), 1, 1, 6, 0.5);
    return;
  }
  const h0 = f.dir - sg * w,
    h1 = f.dir + sg * w;
  const e = easeOut(sat(u * 1.9));
  const head = lerp(h0, h1, e),
    sw = sg * Math.min(f.act === 'heavy' ? 3.5 : 2.5, Math.abs(head - h0) + 0.12);
  g.fx(
    2,
    x,
    y,
    z,
    f.r * 16 + 3,
    f.r * 16 + 3,
    ...c,
    255,
    head,
    sw,
    Math.max(0, u * 1.3 - 0.3),
    f.act === 'heavy' ? 0.5 : 0.58,
    1,
    6,
    0.06,
  );
  if (u < 0.4)
    light(x + Math.cos(f.dir), y + Math.sin(f.dir), z + 0.3, 3.6, f.amber ? AMB : [0.5, 0.95, 1], 0.8 * (1 - u * 2));
};

const fxFoeSlash = (g: Gfx, f: FxOf<'eslash'>, u: number) => {
  const s = f.src,
    w = Math.min(3.1, f.half + 0.25),
    h0 = f.dir - f.sgn * w,
    h1 = f.dir + f.sgn * w,
    head = lerp(h0, h1, easeOut(sat(u * 1.8)));
  if (f.half < 0.4) {
    const L0 = f.r * 16 * (0.8 + 0.3 * u);
    g.fx(
      6,
      s.x,
      s.y,
      s.z + 0.55,
      L0 + 4,
      L0 + 4,
      255,
      120,
      160,
      210 * (1 - u),
      f.dir,
      L0,
      3 * (1 - u * 0.6),
      1,
      1,
      6,
      0.5,
    );
  } else
    g.fx(
      2,
      s.x,
      s.y,
      s.z + 0.55,
      f.r * 16 + 2,
      f.r * 16 + 2,
      255,
      40,
      110,
      250,
      head,
      f.sgn * Math.min(2.6, Math.abs(head - h0) + 0.1),
      Math.max(0, u * 1.3 - 0.3),
      0.66,
      1,
      6,
      0.25,
    );
};

const fxRing = (g: Gfx, f: FxOf<'ring'>, u: number) => {
  const k = rgb(f.c),
    R = f.r * 16 * easeOut(u);
  g.fx(3, f.x, f.y, f.z + 0.02, R + 3, R + 3, ...k, 235 * (1 - u), R, Math.max(1.2, f.w * (1 - u)), 0, 0, 1, 2, 0.6);
};

const fxBoom = (g: Gfx, f: FxOf<'boom'>, u: number) => {
  glowAt(f.x, f.y, f.z, f.r * 30 * (0.6 + u * 0.6), 0xffb25a, 230 * (1 - u));
  g.fx(
    8,
    f.x,
    f.y,
    f.z + u * 0.5,
    f.r * 17,
    f.r * 15,
    255,
    214,
    150,
    255,
    f.x * 3,
    u * 4,
    1.05 - u * 0.8,
    1 - u,
    -1,
    9,
    0.2,
  );
  light(f.x, f.y, f.z + 0.8, f.r * 4.5, AMB, 1.9 * (1 - u));
};

const fxStar = (g: Gfx, f: FxOf<'star'>, u: number) => {
  const k = rgb(f.c),
    r = f.r * (1 - u * 0.4);
  g.fx(10, f.x, f.y, f.z, r * 1.6, r * 1.6, ...k, 255, 7.5, 0, 0, 0, -1, 14, 0.3);
  glowAt(f.x, f.y, f.z, r * 1.6, f.c, 80 * (1 - u));
};

const fxGhost = (p: Player, f: FxOf<'ghost'>, u: number) => {
  const o = V.pcell;
  if (!o) return;
  {
    const d = Math.hypot(f.x - p.x, f.y - p.y);
    if (d < 0.55 || (f.y > p.y + 0.1 && d < 1.25)) return;
  }
  V.dyn.push({
    ...o,
    sx: 1,
    sy: 1,
    ox: -40,
    oy: -52,
    x: f.x,
    y: f.y - 0.3,
    z: f.z - 0.3,
    a: u < 0.12 ? 255 : 235 * (1 - u),
    r: u < 0.3 ? 128 : lerp(124, 62, u),
    g: u < 0.3 ? 96 : lerp(52, 14, u),
    b: u < 0.3 ? 50 : lerp(40, 28, u),
    flash: 255,
    flags: 64 | 16 | 8,
  });
};

const fxCut = (g: Gfx, f: FxOf<'cut'>, u: number) => {
  const l = f.r * 16 * (0.7 + 0.5 * easeOut(u)),
    w = 1.7 * (1 - u * u),
    c = Math.cos(f.a),
    s = Math.sin(f.a);
  for (let i = -1; i <= 1; i += 0.06) {
    const t = (i * l) / 16,
      q = Math.max(1, w * 2 * (1 - i * i));
    g.fx(0, f.x + c * t, f.y, f.z - s * t * 0.8, q, q, 255, 255, 255, 255, 0, 0, 0, 0, -1, 22, 0.3);
  }
};

const fxDust = (g: Gfx, f: FxOf<'dust'>, u: number) => {
  const n = 9,
    R = f.r * easeOut(u);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + f.x,
      k = 0.75 + 0.4 * hash(i, 5),
      s = (7 + 5 * hash(i, 9)) * (1 - u * 0.35);
    g.fx(
      8,
      f.x + Math.cos(a) * R * k,
      f.y + Math.sin(a) * R * k * 0.85,
      f.z + 0.2 + u * 0.35,
      s,
      s * 0.8,
      176,
      162,
      188,
      215,
      i * 3.1,
      u * 2,
      1.0 - u * 0.7,
      1 - u * u,
      -1,
      3,
      0,
    );
  }
};

const fxOrb = (p: Player, f: FxOf<'orb'>, u: number) => {
  const e = u * u,
    x = lerp(f.x + f.vx * f.t * 0.5, p.x, e),
    y = lerp(f.y + f.vy * f.t * 0.5, p.y, e),
    z = lerp(f.z + f.vz * f.t * 0.5, p.z + 0.8, e);
  px(x, y, z, 2, 0xffd890, 255, 0.4, 10);
  glowAt(x, y, z, 5, 0xec8a32, 130);
};

const fxGlint = (g: Gfx, f: FxOf<'glint'>, u: number) => {
  const s = f.src,
    h = f.up || (s.type === 'archer' ? 1.3 : s.type === 'golem' ? 3 : 1.75),
    r = 8 * Math.sin(sat(u) * Math.PI) + 2;
  g.fx(10, s.x + Math.cos(s.dir) * 0.2, s.y, s.z + h, r * 1.5, r * 1.5, 255, 255, 255, 255, 6, 0, 0, 0, -1, 26, 0.4);
  glowAt(s.x, s.y, s.z + h, 18, 0xffffff, 120 * (1 - u));
};

const drawEffects = (g: Gfx, p: Player) => {
  for (const f of G.fx) {
    const u = f.t / f.life;
    switch (f.k) {
      case 'slash':
        fxSlash(g, f, u);
        break;
      case 'eslash':
        fxFoeSlash(g, f, u);
        break;
      case 'ring':
        fxRing(g, f, u);
        break;
      case 'boom':
        fxBoom(g, f, u);
        break;
      case 'star':
        fxStar(g, f, u);
        break;
      case 'ghost':
        fxGhost(p, f, u);
        break;
      case 'cut':
        fxCut(g, f, u);
        break;
      case 'dust':
        fxDust(g, f, u);
        break;
      case 'orb':
        fxOrb(p, f, u);
        break;
      case 'glint':
        fxGlint(g, f, u);
        break;
    }
  }
};

const teleLaser = (t: Extract<Tele, { k: 'laser' }>) => {
  let n = 0;
  const mx = t.len || 24,
    m = Math.hypot(1, t.s),
    dx = Math.cos(t.dir) / m,
    dy = Math.sin(t.dir) / m,
    dz = t.s / m;
  while (n < mx && !G.geo.solid3(t.x + dx * n, t.y + dy * n, t.z + dz * n - 0.03, t.z + dz * n + 0.03)) n += 0.25;
  if (t.len)
    line3(
      t.x + dx,
      t.y + dy,
      t.z + dz,
      dx,
      dy,
      dz,
      Math.min(n, t.len),
      t.hot ? 0xffffff : 0xff4a7e,
      250 * Math.min(1, t.a * 2),
      2,
      4,
    );
  else
    line3(
      t.x + dx * 0.7,
      t.y + dy * 0.7,
      t.z + dz * 0.7,
      dx,
      dy,
      dz,
      n - 0.7,
      t.hot ? 0xffffff : 0xff3a74,
      240 * t.a,
      1,
      t.hot ? 1.5 : 2.5,
    );
};

const drawWaves = (g: Gfx) => {
  for (const w of G.waves || []) {
    const R = w.r * 16,
      dx = PL.greatLamp.x - w.x,
      dy = PL.greatLamp.y - w.y,
      ga = Math.atan2(dy, dx);
    let gw = 0;
    if (w.r > Math.hypot(dx, dy) - 1)
      for (const [i, j] of [
        [-1.5, -1.5],
        [1.5, -1.5],
        [-1.5, 1.5],
        [1.5, 1.5],
      ])
        gw = Math.max(gw, Math.abs(angDiff(ga, Math.atan2(dy + j, dx + i))));
    /* broken in the shadow of the dead lamp: there it does not hurt */ g.fx(
      3,
      w.x,
      w.y,
      w.z + 0.1,
      R + 3,
      R + 3,
      255,
      96,
      140,
      240,
      R,
      7,
      -gw,
      ga,
      1,
      3,
      0.45,
    );
    g.fx(3, w.x, w.y, w.z + 0.3, R + 1, R + 1, 255, 220, 190, 230, R - 1, 2, -gw, ga, 1, 4, 0.5);
  }
};

const drawPot = (s: Pot, x: number, y: number, z: number) => {
  if (s.fire) {
    px(x, y, z, 5, 0xffb050, 255, 0.8, 8);
    px(x, y, z, 3, 0xfff2bf, 255, 0.9, 9);
    glowAt(x, y, z, 15, 0xec8a32, 190);
    for (let i = 0; i < 2; i++)
      addParticle(
        x + hash(G.frame, i + 40) * 0.3 - 0.15,
        y,
        z + hash(G.frame, i + 50) * 0.3 - 0.15,
        0,
        0,
        0.4,
        0.35,
        2,
        i ? 0xec8a32 : 0xffc35e,
        { g: -0.05, em: 1, floor: 0 },
      );
  } else spr(V.at.map.jar, x, y, z - 0.3, { sky: 255, flags: 16 | (Math.floor(s.t * 14) & 1) });
  glowAt(x, y, z + 0.2, 9, s.mine ? 0xffa94a : 0xff4a7e, 160);
  light(x, y, z, 2.6, s.mine ? AMB : MAG, 0.6);
  if (G.frame % 2 === 0)
    addParticle(x, y, z + 0.3, 0, 0, 0.5, 0.3, 1, s.mine ? 0xffc35e : 0xff6a9c, { g: 0, em: 1, floor: 0 });
  if (!s.refl) area(4, s.tx, s.ty, s.tz, 1.45, 230, 23, sat(s.t / s.T));
};

const drawArrow = (s: Arrow | Bolt, x: number, y: number, z: number) => {
  const v = Math.hypot(s.vx, s.vy, s.vz),
    dx = s.vx / v,
    dy = s.vy / v,
    dz = s.vz / v;
  const c = s.k === 'bolt' ? 0xffd890 : s.refl ? 0x9ff6ff : s.fe ? 0x9a8af0 : 0xff6a9c;
  const len = s.k === 'bolt' ? 0.55 : 0.95;
  for (let i = 0; i < len * 16; i += 1)
    px(
      x - (dx * i) / 16,
      y - (dy * i) / 16,
      z - (dz * i) / 16,
      i < 5 && s.k === 'bolt' ? 2 : i < 3 ? 2 : 1,
      i < 4 ? 0xffffff : c,
      255 - i * 9,
      0.3,
      8,
    );
  glowAt(x, y, z, 10, c, 150);
  light(x, y, z, 3, s.mine ? AMB : MAG, 0.6);
};

const drawFlames = (g: Gfx) => {
  for (const f of G.flames) {
    const u = f.t / f.life,
      k = smooth(0, 0.1, u) * (1 - smooth(0.72, 1, u)),
      c = Math.cos(f.dir),
      s = Math.sin(f.dir);
    for (const q of [-1, 1]) {
      g.fx(
        2,
        f.x - c * 1.35,
        f.y - s * 1.35,
        f.z + 0.34,
        35,
        35,
        255,
        176,
        74,
        255 * k,
        f.dir,
        q * 0.82,
        0,
        0.7,
        1,
        6,
        0.4,
      );
      g.fx(
        2,
        f.x - c * 1.3,
        f.y - s * 1.3,
        f.z + 0.42,
        33,
        33,
        255,
        244,
        200,
        230 * k,
        f.dir,
        q * 0.5,
        0,
        0.84,
        1,
        7,
        0.5,
      );
    }
    glowAt(f.x, f.y, f.z + 0.5, 30, 0xff9a3c, 170 * k);
    light(f.x, f.y, f.z + 0.9, 5.6, AMB, 1.7 * k);
  }
};

const drawFires = (g: Gfx) => {
  for (const f of G.fires) {
    const k = smooth(0, 0.15, f.t) * (1 - smooth(f.life - 0.4, f.life, f.t));
    g.fx(
      1,
      f.x,
      f.y,
      f.z + 0.05,
      f.r * 19,
      f.r * 17,
      f.mine ? 255 : 255,
      f.mine ? 150 : 90,
      f.mine ? 60 : 110,
      170 * k,
      0,
      0,
      0,
      0,
      1,
      1.6,
      0.8,
    );
    light(f.x, f.y, f.z + 0.5, 3.2, f.mine ? AMB : [1, 0.4, 0.35], 0.85 * k);
  }
};

const drawOrb = () => {
  if (G.orb) {
    const o = G.orb,
      to = PL.greatLamp.orb;
    const t = (own(o).t = (own(o).t || 0) + V.dt);
    const k = smooth(1.4, 5, t),
      x = lerp(o.x, to[0], k),
      y = lerp(o.y, to[1], k),
      z = lerp(o.z, to[2], k) + Math.sin(t * 2) * 0.2;
    if (!G.ended) {
      glowAt(x, y, z, 40, 0xec8a32, 150);
      glowAt(x, y, z, 16, 0xfff2bf, 240);
      light(x, y, z, 9, AMB, 1.2);
      if (G.frame % 2 === 0)
        addParticle(x, y, z, hash(G.frame, 1) - 0.5, hash(G.frame, 2) - 0.5, 0.6, 0.9, 1, 0xffc35e, {
          g: 0.1,
          em: 1,
          floor: 0,
        });
    }
  }
};

// 効果、攻撃の印、飛ぶ物、火、粒
export const drawFx = (al: number) => {
  const g = V.g,
    p = G.player;
  drawEffects(g, p);
  // 敵の攻撃が来る所の印
  for (const t of G.tele) {
    if (t.k === 'laser') teleLaser(t);
    else if (t.k === 'disc') area(4, t.x, t.y, t.z, t.r, 230, t.r * 16, t.u);
    else if (t.k === 'cone') area(5, t.x, t.y, t.z, t.r, 220, t.dir, t.half, t.r * 16, t.u);
    else if (t.k === 'line') area(6, t.x, t.y, t.z, t.len, 220, t.dir, t.len * 16, t.w * 16, t.u);
  }
  drawWaves(g);
  for (const s of G.shots) {
    const [x, y, z] = between(s, al);
    if (s.k === 'pot') drawPot(s, x, y, z);
    else drawArrow(s, x, y, z);
  }
  drawFlames(g);
  drawFires(g);
  drawParts(g);
  drawOrb();
};
