// 攻撃の軌跡や爆発などの効果、飛ぶ物、火
import { easeOut, clamp01, lerp, TAU, angleDifference, smoothstep } from '../../math/numbers';
import { hash } from '../../math/random';
import { game } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { light, AMB, MAG } from './lights';
import { glowAt, rgb, px, line3, spr, area } from './brushes';
import { view, own, between } from './view_state';
import { addParticle, drawParts } from './particles';
import type { Gfx } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { EffectOfKind, Telegraph, Pot, Arrow, Bolt } from '../../rules/types';
import type { Vec3 } from '../../math/vector';

const fxSlash = (g: Gfx, f: EffectOfKind<'slash'>, u: number) => {
  const s = f.source,
    sg = f.side,
    w = f.action === 'thrust' ? 0 : f.action === 'heavy' ? 2.05 : f.combo === 2 ? 1.75 : 1.32;
  const x = s.x,
    y = s.y,
    z = s.z + 0.5;
  const c: Vec3 = f.amber ? [255, 196, 96] : [120, 240, 240];
  if (f.action === 'thrust') {
    const L0 = f.radius * 16 * (0.7 + 0.5 * easeOut(u));
    g.fx(6, x, y, z, L0 + 4, L0 + 4, 180, 250, 250, 220 * (1 - u), f.dir, L0, 3.4 * (1 - u * 0.6), 1, 1, 6, 0.5);
    return;
  }
  const h0 = f.dir - sg * w,
    h1 = f.dir + sg * w;
  const e = easeOut(clamp01(u * 1.9));
  const head = lerp(h0, h1, e),
    sw = sg * Math.min(f.action === 'heavy' ? 3.5 : 2.5, Math.abs(head - h0) + 0.12);
  g.fx(
    2,
    x,
    y,
    z,
    f.radius * 16 + 3,
    f.radius * 16 + 3,
    ...c,
    255,
    head,
    sw,
    Math.max(0, u * 1.3 - 0.3),
    f.action === 'heavy' ? 0.5 : 0.58,
    1,
    6,
    0.06,
  );
  if (u < 0.4)
    light(x + Math.cos(f.dir), y + Math.sin(f.dir), z + 0.3, 3.6, f.amber ? AMB : [0.5, 0.95, 1], 0.8 * (1 - u * 2));
};

const fxFoeSlash = (g: Gfx, f: EffectOfKind<'eslash'>, u: number) => {
  const s = f.source,
    w = Math.min(3.1, f.half + 0.25),
    h0 = f.dir - f.side * w,
    h1 = f.dir + f.side * w,
    head = lerp(h0, h1, easeOut(clamp01(u * 1.8)));
  if (f.half < 0.4) {
    const L0 = f.radius * 16 * (0.8 + 0.3 * u);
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
      f.radius * 16 + 2,
      f.radius * 16 + 2,
      255,
      40,
      110,
      250,
      head,
      f.side * Math.min(2.6, Math.abs(head - h0) + 0.1),
      Math.max(0, u * 1.3 - 0.3),
      0.66,
      1,
      6,
      0.25,
    );
};

const fxRing = (g: Gfx, f: EffectOfKind<'ring'>, u: number) => {
  const k = rgb(f.color),
    R = f.radius * 16 * easeOut(u);
  g.fx(
    3,
    f.x,
    f.y,
    f.z + 0.02,
    R + 3,
    R + 3,
    ...k,
    235 * (1 - u),
    R,
    Math.max(1.2, f.width * (1 - u)),
    0,
    0,
    1,
    2,
    0.6,
  );
};

const fxBoom = (g: Gfx, f: EffectOfKind<'boom'>, u: number) => {
  glowAt(f.x, f.y, f.z, f.radius * 30 * (0.6 + u * 0.6), 0xffb25a, 230 * (1 - u));
  g.fx(
    8,
    f.x,
    f.y,
    f.z + u * 0.5,
    f.radius * 17,
    f.radius * 15,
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
  light(f.x, f.y, f.z + 0.8, f.radius * 4.5, AMB, 1.9 * (1 - u));
};

const fxStar = (g: Gfx, f: EffectOfKind<'star'>, u: number) => {
  const k = rgb(f.color),
    r = f.radius * (1 - u * 0.4);
  g.fx(10, f.x, f.y, f.z, r * 1.6, r * 1.6, ...k, 255, 7.5, 0, 0, 0, -1, 14, 0.3);
  glowAt(f.x, f.y, f.z, r * 1.6, f.color, 80 * (1 - u));
};

const fxGhost = (p: Player, f: EffectOfKind<'ghost'>, u: number) => {
  const o = view.pcell;
  if (!o) return;
  {
    const d = Math.hypot(f.x - p.x, f.y - p.y);
    if (d < 0.55 || (f.y > p.y + 0.1 && d < 1.25)) return;
  }
  view.dyn.push({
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

const fxCut = (g: Gfx, f: EffectOfKind<'cut'>, u: number) => {
  const l = f.radius * 16 * (0.7 + 0.5 * easeOut(u)),
    w = 1.7 * (1 - u * u),
    c = Math.cos(f.angle),
    s = Math.sin(f.angle);
  for (let i = -1; i <= 1; i += 0.06) {
    const t = (i * l) / 16,
      q = Math.max(1, w * 2 * (1 - i * i));
    g.fx(0, f.x + c * t, f.y, f.z - s * t * 0.8, q, q, 255, 255, 255, 255, 0, 0, 0, 0, -1, 22, 0.3);
  }
};

const fxDust = (g: Gfx, f: EffectOfKind<'dust'>, u: number) => {
  const n = 9,
    R = f.radius * easeOut(u);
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

const fxOrb = (p: Player, f: EffectOfKind<'orb'>, u: number) => {
  const e = u * u,
    x = lerp(f.x + f.velocityX * f.age * 0.5, p.x, e),
    y = lerp(f.y + f.velocityY * f.age * 0.5, p.y, e),
    z = lerp(f.z + f.velocityZ * f.age * 0.5, p.z + 0.8, e);
  px(x, y, z, 2, 0xffd890, 255, 0.4, 10);
  glowAt(x, y, z, 5, 0xec8a32, 130);
};

const fxGlint = (g: Gfx, f: EffectOfKind<'glint'>, u: number) => {
  const s = f.source,
    h = f.offsetZ || (s.type === 'archer' ? 1.3 : s.type === 'golem' ? 3 : 1.75),
    r = 8 * Math.sin(clamp01(u) * Math.PI) + 2;
  g.fx(10, s.x + Math.cos(s.dir) * 0.2, s.y, s.z + h, r * 1.5, r * 1.5, 255, 255, 255, 255, 6, 0, 0, 0, -1, 26, 0.4);
  glowAt(s.x, s.y, s.z + h, 18, 0xffffff, 120 * (1 - u));
};

const drawEffects = (g: Gfx, p: Player) => {
  for (const f of game.effects) {
    const u = f.age / f.life;
    switch (f.kind) {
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

const teleLaser = (t: Extract<Telegraph, { kind: 'laser' }>) => {
  let n = 0;
  const mx = t.length || 24,
    m = Math.hypot(1, t.slope),
    dx = Math.cos(t.dir) / m,
    dy = Math.sin(t.dir) / m,
    dz = t.slope / m;
  while (n < mx && !game.geometry.isSolid(t.x + dx * n, t.y + dy * n, t.z + dz * n - 0.03, t.z + dz * n + 0.03))
    n += 0.25;
  if (t.length)
    line3(
      t.x + dx,
      t.y + dy,
      t.z + dz,
      dx,
      dy,
      dz,
      Math.min(n, t.length),
      t.hot ? 0xffffff : 0xff4a7e,
      250 * Math.min(1, t.opacity * 2),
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
      240 * t.opacity,
      1,
      t.hot ? 1.5 : 2.5,
    );
};

const drawWaves = (g: Gfx) => {
  for (const w of game.waves || []) {
    const R = w.radius * 16,
      dx = PL.greatLamp.x - w.x,
      dy = PL.greatLamp.y - w.y,
      ga = Math.atan2(dy, dx);
    let gw = 0;
    if (w.radius > Math.hypot(dx, dy) - 1)
      for (const [i, j] of [
        [-1.5, -1.5],
        [1.5, -1.5],
        [-1.5, 1.5],
        [1.5, 1.5],
      ])
        gw = Math.max(gw, Math.abs(angleDifference(ga, Math.atan2(dy + j, dx + i))));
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
        x + hash(game.frame, i + 40) * 0.3 - 0.15,
        y,
        z + hash(game.frame, i + 50) * 0.3 - 0.15,
        0,
        0,
        0.4,
        0.35,
        2,
        i ? 0xec8a32 : 0xffc35e,
        { gravity: -0.05, glow: 1, floor: 0 },
      );
  } else spr(view.at.map.jar, x, y, z - 0.3, { sky: 255, flags: 16 | (Math.floor(s.age * 14) & 1) });
  glowAt(x, y, z + 0.2, 9, s.mine ? 0xffa94a : 0xff4a7e, 160);
  light(x, y, z, 2.6, s.mine ? AMB : MAG, 0.6);
  if (game.frame % 2 === 0)
    addParticle(x, y, z + 0.3, 0, 0, 0.5, 0.3, 1, s.mine ? 0xffc35e : 0xff6a9c, { gravity: 0, glow: 1, floor: 0 });
  if (!s.reflected) area(4, s.targetX, s.targetY, s.targetZ, 1.45, 230, 23, clamp01(s.age / s.flightTime));
};

const drawArrow = (s: Arrow | Bolt, x: number, y: number, z: number) => {
  const v = Math.hypot(s.velocityX, s.velocityY, s.velocityZ),
    dx = s.velocityX / v,
    dy = s.velocityY / v,
    dz = s.velocityZ / v;
  const c = s.kind === 'bolt' ? 0xffd890 : s.reflected ? 0x9ff6ff : s.feather ? 0x9a8af0 : 0xff6a9c;
  const len = s.kind === 'bolt' ? 0.55 : 0.95;
  for (let i = 0; i < len * 16; i += 1)
    px(
      x - (dx * i) / 16,
      y - (dy * i) / 16,
      z - (dz * i) / 16,
      i < 5 && s.kind === 'bolt' ? 2 : i < 3 ? 2 : 1,
      i < 4 ? 0xffffff : c,
      255 - i * 9,
      0.3,
      8,
    );
  glowAt(x, y, z, 10, c, 150);
  light(x, y, z, 3, s.mine ? AMB : MAG, 0.6);
};

const drawFlames = (g: Gfx) => {
  for (const f of game.flames) {
    const u = f.age / f.life,
      k = smoothstep(0, 0.1, u) * (1 - smoothstep(0.72, 1, u)),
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
  for (const f of game.fires) {
    const k = smoothstep(0, 0.15, f.age) * (1 - smoothstep(f.life - 0.4, f.life, f.age));
    g.fx(
      1,
      f.x,
      f.y,
      f.z + 0.05,
      f.radius * 19,
      f.radius * 17,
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
  if (game.orb) {
    const o = game.orb,
      to = PL.greatLamp.orb;
    const t = (own(o).t = (own(o).t || 0) + view.dt);
    const k = smoothstep(1.4, 5, t),
      x = lerp(o.x, to[0], k),
      y = lerp(o.y, to[1], k),
      z = lerp(o.z, to[2], k) + Math.sin(t * 2) * 0.2;
    if (!game.ended) {
      glowAt(x, y, z, 40, 0xec8a32, 150);
      glowAt(x, y, z, 16, 0xfff2bf, 240);
      light(x, y, z, 9, AMB, 1.2);
      if (game.frame % 2 === 0)
        addParticle(x, y, z, hash(game.frame, 1) - 0.5, hash(game.frame, 2) - 0.5, 0.6, 0.9, 1, 0xffc35e, {
          gravity: 0.1,
          glow: 1,
          floor: 0,
        });
    }
  }
};

// 効果、攻撃の印、飛ぶ物、火、粒
export const drawFx = (al: number) => {
  const g = view.g,
    p = game.player;
  drawEffects(g, p);
  // 敵の攻撃が来る所の印
  for (const t of game.telegraphs) {
    if (t.kind === 'laser') teleLaser(t);
    else if (t.kind === 'disc') area(4, t.x, t.y, t.z, t.radius, 230, t.radius * 16, t.progress);
    else if (t.kind === 'cone') area(5, t.x, t.y, t.z, t.radius, 220, t.dir, t.half, t.radius * 16, t.progress);
    else if (t.kind === 'line') area(6, t.x, t.y, t.z, t.length, 220, t.dir, t.length * 16, t.width * 16, t.progress);
  }
  drawWaves(g);
  for (const s of game.shots) {
    const [x, y, z] = between(s, al);
    if (s.kind === 'pot') drawPot(s, x, y, z);
    else drawArrow(s, x, y, z);
  }
  drawFlames(g);
  drawFires(g);
  drawParts(g);
  drawOrb();
};
