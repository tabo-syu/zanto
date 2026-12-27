// 転がる樽
import { game, random } from '../game_state';
import { moveBody } from '../physics';
import { explode } from '../projectiles';
import { inBox, PLACES as PL } from '../../stage/places';
import type { Player } from '../player/player';
import type { Barrel } from '../types';
import type { Roller } from '../../stage/types';

// 樽を蹴って転がす敵がいる場所。近づくと樽が転がってくる
export const stepRoller = (o: Roller, p: Player, dt: number) => {
  const by = game.foes.find((f) => f.id === o.throwerId && !f.dead);
  if (!by || !by.alert) {
    o.cooldown = Math.max(o.cooldown, 0.8);
    return;
  }
  if (!inBox(p, PL.rollers[o.id])) return;
  o.cooldown -= dt;
  if (o.cooldown <= 0) {
    o.cooldown = (o.id === 'roller' ? 2.2 : 1.8) + random() * 0.4;
    by.kick = 0.4;
    const a = o.dir ?? Math.PI / 2;
    game.barrels.push({
      x: o.x + (o.dir === undefined ? (random() - 0.5) * 2.4 : 0),
      y: o.y + (o.dir === undefined ? 0 : (random() - 0.5) * 1.4),
      z: o.z,
      velocityX: Math.cos(a) * 5,
      velocityY: Math.sin(a) * 5,
      velocityZ: 0,
      radius: 0.4,
      height: 0.9,
      burn: 1,
      angle: 0,
    });
    game.sfx('barrel', o.x, o.y, o.z);
  }
};

export const stepBarrel = (p: Player, b: Barrel, dt: number) => {
  if (b.dead) return;
  if (b.fuse) {
    b.fuse -= dt;
    if (b.fuse <= 0) {
      b.dead = 1;
      explode(b.x, b.y, b.z, 1.6, 26, { mine: b.mine, all: 1, fire: 1.4 });
      return;
    }
  }
  if (b.still) {
    const d = Math.hypot(p.x - b.x, p.y - b.y),
      m = b.radius + p.radius;
    if (d < m && Math.abs(p.z - b.z) < 0.9 && d > 0.01) {
      p.x += ((p.x - b.x) / d) * (m - d);
      p.y += ((p.y - b.y) / d) * (m - d);
    }
    return;
  }
  game.geometry.ground(b.x, b.y, b.z);
  const s = game.geometry.lastSpan;
  if (s && !b.air) {
    b.velocityX -= s.slopeX * 16 * dt;
    b.velocityY -= s.slopeY * 16 * dt;
  }
  const v0 = Math.hypot(b.velocityX, b.velocityY);
  const k = Math.exp(-0.35 * dt);
  b.velocityX *= k;
  b.velocityY *= k;
  const m = moveBody(b, dt);
  b.angle += v0 * dt * 2.4;
  b.life = (b.life || 0) + dt;
  if (b.burn && game.frame % 3 === 0)
    game.addParticle(b.x, b.y, b.z + 0.6, 0, 0, 2, 0.4, 2, random() < 0.5 ? 0xffc35e : b.mine ? 0xec8a32 : 0xff6a9c, {
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
  if (game.frame % 16 === 0 && v0 > 2) game.sfx('roll', b.x, b.y, b.z);
  if (m.land > 2) {
    b.fuse = 0.001;
  }
  if (m.wall && v0 > 2.6) {
    b.fuse = 0.001;
    return;
  }
  if (
    !b.mine &&
    Math.hypot(p.x - b.x, p.y - b.y) < b.radius + p.radius + 0.05 &&
    Math.abs(p.z - b.z) < 1 &&
    p.invincible <= 0 &&
    !p.dead
  ) {
    b.fuse = 0.001;
    return;
  }
  for (const f of game.foes)
    if (
      !f.dead &&
      !f.fly &&
      f.id !== 'kicker' &&
      f.id !== 'kicker2' &&
      (b.mine || b.life > 0.8) &&
      Math.hypot(f.x - b.x, f.y - b.y) < b.radius + f.radius &&
      Math.abs(f.z - b.z) < 1
    ) {
      b.fuse = 0.001;
      b.mine = b.mine || 0;
      break;
    }
  if (v0 < 0.8 && b.life > 1.2 && !b.fuse) b.fuse = 0.6;
  if (b.life > 9 || b.z < PL.bottom - 8) b.dead = 1;
};
