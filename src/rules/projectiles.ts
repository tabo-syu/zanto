// 飛んでいる物と、爆発、燃え広がる炎
import { clamp, TAU } from '../math/numbers';
import { breakPropsAround, breakWallsAround, shotHitsObject, strikeObjects } from './objects/breaking';
import { igniteAt } from './objects/lights';
import { freezeTime, shakeScreen, addEffect, burstParticles, addRing } from './effects';
import { G, rnd } from './game_state';
import { PC } from './player/player_config';
import { partOf } from './foes/foe';
import { groundAt } from './physics';
import type { Shot, ExplodeOpt } from './types';
import type { Player } from './player/player';

export const deflectShot = (s: Shot, p: Player, home?: number) => {
  if (s.k === 'arrow') {
    const f = s.by && !s.by.dead ? s.by : null;
    const a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir;
    const V = 21;
    s.vx = Math.cos(a) * V;
    s.vy = Math.sin(a) * V;
    const d = f ? Math.hypot(f.x - s.x, f.y - s.y) : 8;
    s.vz = f ? ((f.z + 0.8 - s.z) / Math.max(0.5, d)) * V : 0;
    s.mine = 1;
    s.refl = 1;
    s.dmg = 34;
    s.life = 1.6;
  } else if (s.k === 'pot') {
    const f = home && s.by && !s.by.dead ? s.by : null,
      a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir,
      d = f ? clamp(Math.hypot(f.x - s.x, f.y - s.y), 2, 10) : 5;
    const T = f ? 0.35 + d * 0.05 : 0.55;
    s.vx = (Math.cos(a) * d) / T;
    s.vy = (Math.sin(a) * d) / T;
    s.vz = 15 * T;
    s.mine = 1;
    s.refl = 1;
    s.tx = s.x + s.vx * T;
    s.ty = s.y + s.vy * T;
    s.t = 0;
    s.T = T * 2.2;
  } else return;
  freezeTime(0.05);
  shakeScreen(2.4, 0.15);
  G.sfx('parry', s.x, s.y, s.z);
  addEffect({ k: 'star', x: s.x, y: s.y, z: s.z, c: 0xffffff, r: 9, life: 0.16 });
  burstParticles(s.x, s.y, s.z, 12, [0xffffff, 0x6ff0ec], { sp: 7, up: 2, life: 0.3, em: 1 });
  G.stats.parry = (G.stats.parry || 0) + 1;
};
export const explode = (x: number, y: number, z: number, r: number, dmg: number, o: ExplodeOpt = {}) => {
  addEffect({ k: 'boom', x, y, z: z + 0.3, r, life: 0.34 });
  addRing(x, y, z + 0.06, r * 1.25, o.mine ? 0xffc35e : 0xff6a9c, 0.3, 4);
  shakeScreen(4, 0.28);
  G.sfx('boom', x, y, z);
  burstParticles(x, y, z + 0.2, 26, o.mine ? [0xffc35e, 0xec8a32, 0xfff2bf] : [0xff6a9c, 0xe0256e, 0xffc35e], {
    sp: 7,
    up: 5,
    life: 0.55,
    em: 1,
  });
  burstParticles(x, y, z + 0.3, 10, [0x4a3a5c, 0x2a2040], { sp: 2, up: 3, life: 1, g: -0.05, size: 3, floor: 0 });
  const p = G.player;
  if (!o.mine || o.self) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < r + p.r && Math.abs(p.z - z) < 1.5 && G.geo.los(x, y, z + 0.7, p.x, p.y, p.z + 0.7))
      p.hurt(dmg, Math.atan2(p.y - y, p.x - x), { push: 7, by: o.by });
  }
  for (const f of G.foes) {
    if (f.dead || f.hidden) continue;
    const d = Math.hypot(f.x - x, f.y - y);
    if (d < r + f.r && Math.abs(f.z - z) < 1.6 && (o.mine || o.all))
      f.hurt(dmg * (o.mine ? 1.6 : 1.2), Math.atan2(f.y - y, f.x - x), {
        push: 8,
        heavy: 1,
        big: 1,
        kind: 'boom',
        src: null,
      });
  }
  breakPropsAround(x, y, z, r);
  if (o.fire !== 0) G.fires.push({ x, y, z, r: r * 0.72, t: 0, life: o.fire ?? 2.4, mine: o.mine });
  breakWallsAround(x, y, z, r);
};
const shotMeetsPlayer = (s: Shot) => {
  const p = G.player;
  if (
    Math.hypot(p.x - s.x, p.y - s.y) < p.r + s.r + 0.08 &&
    s.z > p.z - 0.1 &&
    s.z < p.z + p.h + 0.2 &&
    s.k !== 'pot'
  ) {
    if (p.has.mirror && p.act === 'dash' && p.at < PC.turn && !p.dead) {
      p.hurt(s.dmg, Math.atan2(s.vy, s.vx), { by: s.by });
      deflectShot(s, p, 1);
      return true;
    }
    /* the mirror turns it, but only in the first instant of a dodge */ if (
      p.hurt(s.dmg, Math.atan2(s.vy, s.vx), { push: s.push ?? 5, by: s.by })
    )
      s.done = 1;
  }
  return false;
};

const shotMeetsFoes = (s: Shot) => {
  for (const f of G.foes) {
    if (f.dead || f.hidden || s.k === 'pot') continue;
    const b = partOf(f, s);
    if (Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r + 0.12 && s.z > f.z - 0.3 && s.z < f.z + f.h + 0.35) {
      const r = f.hurt(b === f ? s.dmg : s.dmg * PC.soft, Math.atan2(s.vy, s.vx), {
        push: 3,
        kind: s.refl ? 'reflect' : 'shot',
        heavy: s.refl,
        src: G.player,
      });
      if (r) {
        freezeTime(0.02);
        shakeScreen(1.2, 0.1);
      }
      s.done = 1;
      break;
    }
  }
};

const moveShot = (s: Shot, n: number, dt: number) => {
  const d = dt / n;
  if (s.k === 'pot') s.vz -= 30 * d;
  s.x += s.vx * d;
  s.y += s.vy * d;
  s.z += s.vz * d;
  if (
    s.k === 'pot' &&
    !s.mine &&
    G.player.has.mirror &&
    G.player.act === 'dash' &&
    G.player.at < PC.turn &&
    Math.hypot(G.player.x - s.x, G.player.y - s.y) < 0.8 &&
    s.z > G.player.z - 0.1 &&
    s.z < G.player.z + 1.7
  ) {
    deflectShot(s, G.player, 1);
    return;
  }
  if (s.k === 'pot') {
    const g = groundAt(s.x, s.y, s.z, 0.3);
    if (s.z <= g + 0.1 || G.geo.solid3(s.x, s.y, s.z, s.z + 0.1)) {
      s.done = 1;
      const gz = Math.max(g, -40);
      if (gz > -30) {
        explode(s.x, s.y, gz, 1.45, s.dmg, { mine: s.mine, by: s.by });
        if (s.fire) G.fires.push({ x: s.x, y: s.y, z: gz, r: 0.85, t: 0, life: 2.7, mine: s.mine });
      }
    }
  } else if (G.geo.solid3(s.x, s.y, s.z - 0.05, s.z + 0.05)) {
    s.done = 1;
    s.stuck = 1;
    G.sfx('tick', s.x, s.y, s.z);
    burstParticles(s.x - s.vx * 0.02, s.y - s.vy * 0.02, s.z, 6, s.mine ? [0xffc35e, 0xffffff] : [0xff6a9c, 0x8c87a4], {
      sp: 3,
      up: 1.5,
      life: 0.25,
      em: 1,
    });
    if (s.mine) shotHitsObject(s);
  }
  if (s.done) return;
  if (!s.mine) {
    if (shotMeetsPlayer(s)) return;
  }
  if (s.mine) {
    if (shotHitsObject(s)) {
      s.done = 1;
      return;
    }
    shotMeetsFoes(s);
  }
};

export const stepShots = (dt: number) => {
  for (const s of G.shots) {
    if (s.done) continue;
    s.t += dt;
    s.life -= dt;
    const n = 2;
    for (let i = 0; i < n && !s.done; i++) {
      moveShot(s, n, dt);
    }
    if (s.life <= 0) s.done = 1;
  }
  G.shots = G.shots.filter((s) => !s.done);
};
// a wave of fire that runs along the ground, over gaps and through everything that lives, until a wall stops it. It lights lamps and dry creepers; what lives only starts back
export const launchFlame = (p: Player) => {
  const c = Math.cos(p.dir),
    s = Math.sin(p.dir);
  G.flames.push({
    x: p.x + c * 0.7,
    y: p.y + s * 0.7,
    z: p.z,
    dir: p.dir,
    t: 0,
    life: PC.wave.life,
    dmg: PC.wave.d * p.atk,
    hit: p.hitSet!,
  });
  G.sfx('wave', p.x + c, p.y + s, p.z);
};
export const stepFlames = (dt: number) => {
  for (const f of G.flames) {
    f.t += dt;
    const c = Math.cos(f.dir),
      s = Math.sin(f.dir),
      v = (PC.wave.v * (1 - (0.3 * f.t) / f.life) * dt) / 2;
    for (let i = 0; i < 2 && f.t < f.life; i++) {
      const nx = f.x + c * v,
        ny = f.y + s * v,
        g = groundAt(nx, ny, f.z, 0.95);
      if (G.geo.solid3(nx, ny, Math.max(f.z, g) + 0.45, Math.max(f.z, g) + 0.9)) {
        f.t = f.life;
        burstParticles(f.x, f.y, f.z + 0.5, 12, [0xffc35e, 0xec8a32, 0xfff2bf], { sp: 4, up: 4, life: 0.4, em: 1 });
        break;
      }
      f.x = nx;
      f.y = ny;
      f.z = g > f.z ? g : Math.max(g, f.z - 5 * dt);
      for (const q of G.foes) {
        if (q.dead || q.hidden || f.hit.has(q)) continue;
        if (
          Math.hypot(q.x - f.x, q.y - f.y) > q.r + 0.85 ||
          q.z - f.z > 1.7 ||
          f.z - q.z > q.h + 0.4 ||
          !G.geo.los(f.x, f.y, f.z + 0.6, q.x, q.y, q.z + 0.6)
        )
          continue;
        f.hit.add(q);
        const r = q.hurt(f.dmg, f.dir, { push: 3, start: 1, kind: 'wave', src: G.player });
        if (r) shakeScreen(1, 0.1);
      }
      if (igniteAt) igniteAt(f.x, f.y, f.z);
      strikeObjects({ x: f.x, y: f.y, z: f.z, dir: f.dir }, { reach: 0.75, half: 3.2 }, 1, f.hit);
    }
    for (let i = -2; i <= 2; i++) {
      const e = i * 0.3 + rnd(0.2) - 0.1,
        u = 1 - Math.abs(i) * 0.22;
      G.part(
        f.x - s * e - c * Math.abs(i) * 0.12,
        f.y + c * e - s * Math.abs(i) * 0.12,
        f.z + 0.08,
        c * 4,
        s * 4,
        1.4 + rnd(2.4) * u,
        0.24 + 0.14 * u,
        3,
        0,
        { kind: 'fire', g: -0.05, em: 1, floor: 0, drag: 5 },
      );
    }
  }
  G.flames = G.flames.filter((f) => f.t < f.life);
};
export const stepFires = (dt: number) => {
  for (const f of G.fires) {
    f.t += dt;
    if (G.frame % 4 === 0) {
      const a = rnd(TAU),
        r = Math.sqrt(rnd()) * f.r;
      G.part(
        f.x + Math.cos(a) * r,
        f.y + Math.sin(a) * r * 0.9,
        f.z + 0.1,
        0,
        0,
        1.6 + rnd() * 1.5,
        0.5,
        rnd() < 0.5 ? 2 : 1,
        rnd() < 0.5 ? 0xffc35e : f.mine ? 0xec8a32 : 0xff6a9c,
        { g: -0.06, em: 1, floor: 0 },
      );
    }
    if (!f.mine && f.t < f.life - 0.3) {
      const p = G.player;
      if (Math.hypot(p.x - f.x, p.y - f.y) < f.r + 0.1 && Math.abs(p.z - f.z) < 0.6 && p.inv <= 0)
        p.hurt(10, Math.atan2(p.y - f.y, p.x - f.x), { push: 4 });
    }
  }
  G.fires = G.fires.filter((f) => f.t < f.life);
};
