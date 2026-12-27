// 転がる樽
import { G, rnd } from '../game_state';
import { moveBody } from '../physics';
import { explode } from '../projectiles';
import { inBox, PLACES as PL } from '../../stage/places';
import type { Player } from '../player/player';
import type { Barrel } from '../types';
import type { Roller } from '../../stage/types';

// 樽を蹴って転がす敵がいる場所。近づくと樽が転がってくる
export const stepRoller = (o: Roller, p: Player, dt: number) => {
  const by = G.foes.find((f) => f.id === o.by && !f.dead);
  if (!by || !by.alert) {
    o.cd = Math.max(o.cd, 0.8);
    return;
  }
  if (!inBox(p, PL.rollers[o.id])) return;
  o.cd -= dt;
  if (o.cd <= 0) {
    o.cd = (o.id === 'roller' ? 2.2 : 1.8) + rnd() * 0.4;
    by.kick = 0.4;
    const a = o.dir ?? Math.PI / 2;
    G.barrels.push({
      x: o.x + (o.dir === undefined ? (rnd() - 0.5) * 2.4 : 0),
      y: o.y + (o.dir === undefined ? 0 : (rnd() - 0.5) * 1.4),
      z: o.z,
      vx: Math.cos(a) * 5,
      vy: Math.sin(a) * 5,
      vz: 0,
      r: 0.4,
      h: 0.9,
      burn: 1,
      a: 0,
    });
    G.sfx('barrel', o.x, o.y, o.z);
  }
};

export const stepBarrel = (p: Player, b: Barrel, dt: number) => {
  if (b.dead) return;
  if (b.boom) {
    b.boom -= dt;
    if (b.boom <= 0) {
      b.dead = 1;
      explode(b.x, b.y, b.z, 1.6, 26, { mine: b.mine, all: 1, fire: 1.4 });
      return;
    }
  }
  if (b.still) {
    const d = Math.hypot(p.x - b.x, p.y - b.y),
      m = b.r + p.r;
    if (d < m && Math.abs(p.z - b.z) < 0.9 && d > 0.01) {
      p.x += ((p.x - b.x) / d) * (m - d);
      p.y += ((p.y - b.y) / d) * (m - d);
    }
    return;
  }
  G.geo.ground(b.x, b.y, b.z);
  const s = G.geo.lastSpan;
  if (s && !b.air) {
    b.vx -= s.gx * 16 * dt;
    b.vy -= s.gy * 16 * dt;
  }
  const v0 = Math.hypot(b.vx, b.vy);
  const k = Math.exp(-0.35 * dt);
  b.vx *= k;
  b.vy *= k;
  const m = moveBody(b, dt);
  b.a += v0 * dt * 2.4;
  b.life = (b.life || 0) + dt;
  if (b.burn && G.frame % 3 === 0)
    G.part(b.x, b.y, b.z + 0.6, 0, 0, 2, 0.4, 2, rnd() < 0.5 ? 0xffc35e : b.mine ? 0xec8a32 : 0xff6a9c, {
      g: -0.05,
      em: 1,
      floor: 0,
    });
  if (G.frame % 16 === 0 && v0 > 2) G.sfx('roll', b.x, b.y, b.z);
  if (m.land > 2) {
    b.boom = 0.001;
  }
  if (m.wall && v0 > 2.6) {
    b.boom = 0.001;
    return;
  }
  if (
    !b.mine &&
    Math.hypot(p.x - b.x, p.y - b.y) < b.r + p.r + 0.05 &&
    Math.abs(p.z - b.z) < 1 &&
    p.inv <= 0 &&
    !p.dead
  ) {
    b.boom = 0.001;
    return;
  }
  for (const f of G.foes)
    if (
      !f.dead &&
      !f.fly &&
      f.id !== 'kicker' &&
      f.id !== 'kicker2' &&
      (b.mine || b.life > 0.8) &&
      Math.hypot(f.x - b.x, f.y - b.y) < b.r + f.r &&
      Math.abs(f.z - b.z) < 1
    ) {
      b.boom = 0.001;
      b.mine = b.mine || 0;
      break;
    }
  if (v0 < 0.8 && b.life > 1.2 && !b.boom) b.boom = 0.6;
  if (b.life > 9 || b.z < PL.bottom - 8) b.dead = 1;
};
