// 置物、旗、水、小鳥や花びらなど、まわりの景色
import { damp, clamp01, clamp, smoothstep, TAU } from '../../math/numbers';
import { hash } from '../../math/random';
import { PUP, OUTC } from '../art/characters';
import { game } from '../../rules/game_state';
import { inBox, PLACES as PL } from '../../stage/places';
import { view, own } from './view_state';
import { inView } from './camera';
import { drawn } from './cut_away';
import { light, AMB, MAG } from './lights';
import { glowAt, px, skyAt, spr } from './brushes';
import { addParticle } from './particles';
import type { Gfx, Sprite } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { Mote, Deco } from './view_state';

// ------------------------------------------------------------------ living background
// the dead lanterns remember: one glows while your own light is near, and each adds a note. Beside a false light they stay dark
export const memories = (dt: number) => {
  const p = game.player;
  for (const e of view.mems) {
    const q = e.p;
    if (!inView(q.x, q.y - q.z, 60) || !drawn(q.x, q.y, q.z)) {
      e.mk = e.on = 0;
      continue;
    }
    const d = Math.hypot(q.x - p.x, q.y - p.y),
      near =
        !p.dead &&
        Math.abs(q.z - p.z) < 2.5 &&
        d < (e.on ? 3.4 : 2.7) &&
        !game.foes.some((f) => f.state === 'bait' && !f.dead && Math.hypot(f.x - q.x, f.y - q.y) < 2.4),
      stay = p.has.mirror && inBox(q, PL.mirrorRoom);
    if (near && !e.on && !(e.mk > 0.35)) game.sfx('memo', q.x, q.y, q.z, view.memN++);
    e.on = near ? 1 : 0;
    e.mk = damp(e.mk, near || stay ? 1 : 0, near || stay ? 7 : 0.9, dt);
    if (e.mk > 0.02) {
      const k = e.mk * (0.94 + Math.sin(game.time * 8 + q.x * 5) * 0.04 + Math.sin(game.time * 13 + q.y * 3) * 0.03);
      light(q.x, q.y + 0.3, q.z + 1.1, 3.6, AMB, 0.9 * k);
      glowAt(q.x, q.y + 0.1, q.z + 1.1, 15, 0xffb050, 120 * k);
    }
  }
};
// 場所ごとに、花びら、胞子、霧、火の粉、ほこりが漂う
const drift = (p: Player, z: string | null, n: Mote[], dt: number) => {
  const kind =
    z === 'plaza' || z === 'town' || z === 'aqua'
      ? 'petal'
      : z === 'canyon' || z === 'cave'
        ? 'spore'
        : z === 'works' || z === 'cist'
          ? 'mist'
          : z === 'roof'
            ? 'ember'
            : 'dust';
  const want = kind === 'mist' ? 14 : 22;
  while (n.length < want)
    n.push({
      x: view.x0 / 16 + (hash(n.length, game.frame) * view.vw) / 16,
      s: view.y0 / 16 + (hash(n.length, game.frame, 2) * view.vh) / 16,
      t: hash(n.length, 3) * 9,
      k: kind,
      l: 4 + hash(n.length, 5) * 5,
      h: hash(n.length, 7),
    });
  for (let i = n.length - 1; i >= 0; i--) {
    const a = n[i];
    a.t += dt;
    a.l -= dt;
    const c = a.k;
    if (c === 'petal') {
      a.x += (1.1 + Math.sin(a.t * 1.3 + a.h * 9) * 0.7) * dt;
      a.s += (0.55 + Math.cos(a.t * 1.7) * 0.4) * dt;
    } else if (c === 'ember') {
      a.x += (0.8 + Math.sin(a.t * 2)) * dt;
      a.s -= 1.1 * dt;
    } else {
      a.x += Math.sin(a.t * 0.6 + a.h * 9) * 0.3 * dt;
      a.s -= 0.16 * dt;
    }
    if (a.l < 0 || !inView(a.x, a.s, 20)) {
      n.splice(i, 1);
      continue;
    }
    const f = clamp01(a.l) * clamp01(a.t * 1.5);
    const zz = p.z + 1.4 + 4;
    const y = a.s + zz;
    if (c === 'petal') {
      const w = Math.floor(a.t * 5 + a.h * 9) & 3,
        k = a.h < 0.4 ? 0xf6b0ac : a.h < 0.75 ? 0xe07a8a : 0xc4587a;
      px(a.x, y, zz, 1, k, 235 * f, 0, 30);
      if (w) px(a.x + (w > 1 ? 0.0625 : 0), y, zz + (w < 3 ? 0.0625 : 0), 1, k, 235 * f, 0, 30);
    } else if (c === 'ember') px(a.x, y, zz, 1, 0xffb25a, 255 * f, 0.7, 30);
    else if (c === 'spore') {
      px(a.x, y, zz, 1, 0xa9baff, 200 * f, 0.8, 30);
      glowAt(a.x, y, zz, 4, 0x7f94e8, 70 * f, -1, 30);
    } else if (c === 'mist')
      view.g.fx(1, a.x, y, zz, 90 + a.h * 60, 20 + a.h * 12, 120, 170, 200, 34 * f, 0, 0, 0, 0, -1, 30, 0.3);
    else px(a.x, y, zz, 1, 0xd9cdd2, 110 * f, 0.5, 30);
  }
};

const birds = (p: Player, dt: number) => {
  for (const b of view.birds) {
    if (!inView(b.x, b.y - b.z, 60) && !b.fly) continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (!b.fly && d < 3.1 && Math.abs(p.z - b.z) < 2 && Math.hypot(p.velocityX, p.velocityY) > 1.2) {
      b.fly = 0.01;
      b.dir = Math.atan2(b.y - p.y, b.x - p.x) + (hash(b.i, 3) - 0.5);
      game.sfx('bird', b.x, b.y, b.z);
    }
    if (b.fly) {
      b.fly += dt;
      const v = 6;
      b.x += Math.cos(b.dir) * v * dt;
      b.y += Math.sin(b.dir) * v * dt * 0.6;
      b.z += 4.5 * dt;
      if (b.fly > 5) {
        b.fly = 0;
        b.away = 1;
      }
    }
    if (b.away) {
      if (d > 24 || !inView(b.hx, b.hy - b.hz, 40)) {
        b.x = b.hx;
        b.y = b.hy;
        b.z = b.hz;
        b.away = 0;
      }
      continue;
    }
    const c = view.stage.cell(14, 14, 7, 11);
    if (!c) continue;
    PUP.bird(view.stage.p, {
      time: game.time,
      seed: b.i,
      dir: b.dir,
      fly: b.fly,
      peck: Math.sin(game.time * 3 + b.i * 2) > 0.7,
    });
    view.dyn.push({ x: b.x, y: b.y, z: b.z, u: c.u, v: c.v, w: c.w, h: c.h, ox: c.ox, oy: c.oy, sky: 255, flags: 0 });
  }
};

export const ambient = (dt: number) => {
  const p = game.player,
    z = game.zone,
    n = view.amb;
  drift(p, z, n, dt);
  // somebody in there keeps a fire
  const sm = game.level.smoke;
  if (sm && !game.region && game.frame % 11 === 0 && inView(sm[0], sm[1] - sm[2], 60))
    addParticle(
      sm[0] + hash(game.frame, 5) * 0.3,
      sm[1],
      sm[2],
      0.2 + hash(game.frame, 6) * 0.2,
      0,
      1 + hash(game.frame, 7) * 0.4,
      2.8,
      2 + (hash(game.frame, 8) > 0.6 ? 1 : 0),
      0x7d7498,
      { gravity: -0.015, floor: 0, sway: 1.4 },
    );
  for (const m of view.ambient) {
    const t = game.time * 1.6 + m.i * 2,
      x = m.x + Math.cos(t) * 0.9 + Math.sin(t * 2.3) * 0.3,
      y = m.y + Math.sin(t * 1.2) * 0.8,
      z = m.z + Math.sin(t * 1.9) * 0.35;
    if (!inView(x, y - z, 10)) continue;
    const w = Math.sin(game.time * 30 + m.i) > 0 ? 2 : 1;
    px(x - 0.06, y, z, w, 0xdcdcf4, 230, 0, 8);
    px(x + 0.08, y, z + (w > 1 ? 0.06 : 0), w, 0xa3a6cc, 230, 0, 8);
  }
  birds(p, dt);
};

export const fallingWater = () => {
  const pool = PL.pool;
  if (game.gush > 0.02) {
    const q = game.gush;
    view.g.fx(9, ...pool.sheet, 24, 17, 120, 205, 215, 235 * q, 3, 0, 0, 0, 0, 1, 0.1);
    for (const dx of [-1, 0, 1])
      view.g.fx(
        8,
        pool.foam[0] + dx,
        pool.foam[1],
        pool.foam[2],
        15,
        9,
        205,
        238,
        240,
        235 * q,
        game.time * 0.8 + dx,
        game.time * 0.3,
        1,
        0.36,
        -1,
        12,
        0.12,
      );
  }
  for (const f of game.level.falls) {
    const q = f.gone ? (game.fallFlow ?? 1) : 1;
    const on = (
      game.region ? game.region.name === (f.region || 'fallcave') || (f.gone && game.flags.fallLook) : !f.region
    )
      ? 1
      : 0;
    const o = own(f);
    o.v = view.jumped ? on : damp(o.v ?? on, on, on ? 5 : 16, view.dt);
    /* fades in with the outside, or it would hang in the cut-open room for a moment */ if (q < 0.02 || o.v < 0.03)
      continue;
    if (f.flag && !game.water.filled[3]) continue;
    const S = f.y,
      z0 = game.region && !f.region && game.region.name === 'fallcave' ? Math.min(f.topZ, -6.05) : f.topZ;
    /* from the cave behind it only what falls past its mouth */ if (
      z0 < f.bottomZ + 0.5 ||
      !inView(f.x, S - (z0 + f.bottomZ) / 2, 200)
    )
      continue;
    const h = z0 - f.bottomZ;
    view.g.fx(
      9,
      f.x,
      S,
      (z0 + f.bottomZ) / 2,
      f.width * 8 * (0.25 + 0.75 * q),
      h * 8,
      90,
      190,
      205,
      220 * Math.min(1, q * 1.6) * o.v,
      f.x,
      0,
      0,
      0,
      0,
      1,
      0.1,
    );
    if (o.v > 0.5 && game.frame % 2 === 0)
      addParticle(
        f.x + (hash(game.frame, 1) - 0.5) * f.width,
        S + 0.3,
        f.bottomZ + 0.1,
        (hash(game.frame, 2) - 0.5) * 2.4,
        hash(game.frame, 3) * 1.6,
        1.6 + hash(game.frame, 4) * 2,
        0.5,
        2,
        0xdff6f4,
        { gravity: 0.5, floor: 0 },
      );
    view.g.fx(
      8,
      f.x,
      S + 0.4,
      f.bottomZ + 0.4,
      f.width * 13 * q,
      12,
      190,
      230,
      235,
      255 * q * o.v,
      game.time * 0.7,
      game.time * 0.2,
      1,
      0.28,
      -1,
      12,
      0.15,
    );
  }
};
// ------------------------------------------------------------------ a frame
const NONE: Deco[] = [],
  PS: Sprite = { x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, h: 0, ox: 0, oy: 0, flags: 0, sway: 0, sky: 0 };

// 置物。主人公を隠すものがあれば 1 を返す
export const drawProps = (g: Gfx, lx: number, ly: number, lz: number) => {
  // props
  let pocc = Math.abs(lx - game.level.lamp.x) < 0.8 && ly < 66 && ly > 63.6 && lz < 1 ? 1 : 0;
  const psx = lx * 16,
    psy = (ly - lz) * 16 - 11;
  for (let by = Math.max(0, (view.y0 - 110 + 512) >> 7), b1 = (view.y0 + view.vh + 110 + 512) >> 7; by <= b1; by++)
    for (let bx = Math.max(0, (view.x0 - 110) >> 7), b2 = Math.min(31, (view.x0 + view.vw + 110) >> 7); bx <= b2; bx++)
      for (const e of view.blocks[bx + 32 * by] || NONE) {
        const q = e.p;
        if (q.dead || !inView(q.x, q.y - q.z, 110)) continue;
        const a = e.mk > 0.3 ? view.at.map.toro_on : e.a;
        if (a.h > 34 && a.w > 20 && !q.down && q.y + q.z > ly + lz + 0.2) {
          const x0 = q.x * 16 - a.ax,
            y0 = (q.y - q.z) * 16 - a.ay;
          if (psx > x0 + 3 && psx < x0 + a.w - 3 && psy > y0 - 2 && psy < y0 + a.h - 6 && drawn(q.x, q.y, q.z))
            pocc = 1;
        }
        const o = PS;
        o.x = q.x;
        o.y = q.y;
        o.z = q.z;
        o.u = a.u;
        o.v = a.v;
        o.w = a.w;
        o.h = a.h;
        o.ox = -a.ax;
        o.oy = q.down ? 0 : -a.ay;
        o.flags = (q.flip ? 1 : 0) | (q.noShadow || q.rail ? 16 : 0);
        o.sway = Math.round((a.sway || 0) * 255);
        o.sky = e.sk;
        if (q.shakenAt !== undefined && q.shakenAt > game.time - 1.2) {
          const t = game.time - q.shakenAt,
            k = (q.shakeStrength || 1) * Math.exp(-4.5 * t) * Math.cos(21 * t);
          o.sx = 1 + 0.2 * k;
          o.sy = 1 - 0.26 * k;
          o.ox *= o.sx;
          o.oy *= o.sy;
          g.sprite(o);
          o.sx = o.sy = 1;
        } else g.sprite(o);
      }
  return pocc;
};

// 谷の手前の岸。骨と葦が、下の崖の前を通る。歩ける所は隠さない
export const nearBank = (p: Player, g: Gfx, vw: number, vh: number, dt: number) => {
  {
    const mouth = PL.graveMouth;
    const want =
      game.zone === 'canyon' && !game.dead && !(p.y > mouth.clear.y && Math.abs(p.x - mouth.x) < mouth.clear.half)
        ? 1
        : 0;
    view.near = view.jumped ? want : damp(view.near, want, 2.4, dt);
    const bot = view.y0 + vh,
      top = Math.max(bot - 92, PL.nearBank * 16) + (1 - view.near) * 130;
    if (view.near > 0.03 && top < bot - 6) {
      const q = view.x0 * 0.4,
        z = -10;
      for (let i = Math.floor(q / 250) - 1; i < (q + vw) / 250 + 1; i++) {
        const a = view.at.map[hash(i, 31) < 0.55 ? 'fg1' : 'fg2'],
          X = view.x0 + i * 250 + hash(i, 32) * 60 - q,
          S = top + hash(i, 33) * 26,
          x = clamp(X / 16, 1, game.level.width - 2);
        g.sprite({
          x,
          y: S / 16 + z,
          z,
          u: a.u,
          v: a.v,
          w: a.w,
          h: a.h,
          ox: X - x * 16,
          oy: 0,
          flags: 16 | 8,
          sway: Math.round((a.sway || 0) * 255),
          sky: 150,
        });
      }
    }
  } // the canyon has a near bank: bones and reeds pass in front of the lower cliff, never over walkable ground
};

export const drawHeads = () => {
  for (const h of game.heads) {
    if (!inView(h.x, h.y - h.z, 20)) continue;
    const lit = h.age < 1.2 ? 1 - h.age / 1.2 : 0,
      c = view.stage.cell(22, 22, 11, 11);
    if (!c) break;
    PUP.head(view.stage.p, { k: h.foeType, a: h.angle, lit: h.age < 0.5 ? 1 : lit * 0.8 });
    view.stage.outline(OUTC);
    view.dyn.push({
      x: h.x,
      y: h.y,
      z: h.z + 0.3,
      u: c.u,
      v: c.v,
      w: c.w,
      h: c.h,
      ox: c.ox,
      oy: c.oy,
      a: h.age > 7.5 ? 255 * (1 - (h.age - 7.5) / 1.5) : 255,
      sky: skyAt(h.x, h.y, h.z),
      flags: 0,
    });
    if (lit > 0) light(h.x, h.y, h.z + 0.4, 2.6, MAG, 0.7 * lit);
  }
};

export const drawFlags = (lx: number, ly: number, lz: number, dt: number) => {
  for (const f of game.level.flagPoles || []) {
    if (!inView(f.x, f.y - f.z - 1.5, 50)) continue;
    // 風。頂点シェーダーと同じ式（the same wind for things that are drawn live）
    const t = game.time * 0.62,
      v = Math.sin(f.x * 0.33 - t * 3.1) * 0.5 + Math.sin(f.x * 0.13 - t * 1.7 + f.y * 0.1) * 0.5,
      g = smoothstep(-0.1, 0.9, v) * (game.wind ?? 0.6) * 1.5;
    const o = own(f);
    o.a = (o.a ?? f.seed * 9) + dt * (3.4 + g * 2.4);
    spr(
      view.at.map[
        'flag' + f.kind + Math.min(3, Math.round(g * 3.3)) + '_' + (((Math.floor((o.a / TAU) * 12) % 12) + 12) % 12)
      ],
      f.x,
      f.y,
      f.z,
      {
        sky: (o.sk ??= skyAt(f.x, f.y, f.z)),
        a:
          f.y > ly &&
          Math.abs(lx - f.x - 0.4) < 1.5 &&
          ly - lz - (f.y - f.z) > -4.4 &&
          ly - lz < f.y - f.z &&
          Math.abs(f.z - lz) < 1.5
            ? 80
            : 255,
      },
    );
  }
};
