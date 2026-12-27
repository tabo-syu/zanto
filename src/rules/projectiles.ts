// 飛んでいる物と、爆発、燃え広がる炎
import { clamp, TAU } from '../math/numbers';
import { breakPropsAround, breakWallsAround, shotHitsObject, strikeObjects } from './objects/breaking';
import { igniteAt } from './objects/lights';
import { freezeTime, shakeScreen, addEffect, burstParticles, addRing } from './effects';
import { game, random } from './game_state';
import { PLAYER_CONFIG } from './player/player_config';
import { partOf } from './foes/foe';
import { groundAt } from './physics';
import type { Shot, ExplosionOptions } from './types';
import type { Player } from './player/player';

export const deflectShot = (s: Shot, p: Player, home?: number) => {
  if (s.kind === 'arrow') {
    const f = s.attacker && !s.attacker.dead ? s.attacker : null;
    const a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir;
    const V = 21;
    s.velocityX = Math.cos(a) * V;
    s.velocityY = Math.sin(a) * V;
    const d = f ? Math.hypot(f.x - s.x, f.y - s.y) : 8;
    s.velocityZ = f ? ((f.z + 0.8 - s.z) / Math.max(0.5, d)) * V : 0;
    s.mine = 1;
    s.reflected = 1;
    s.damage = 34;
    s.life = 1.6;
  } else if (s.kind === 'pot') {
    const f = home && s.attacker && !s.attacker.dead ? s.attacker : null,
      a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir,
      d = f ? clamp(Math.hypot(f.x - s.x, f.y - s.y), 2, 10) : 5;
    const T = f ? 0.35 + d * 0.05 : 0.55;
    s.velocityX = (Math.cos(a) * d) / T;
    s.velocityY = (Math.sin(a) * d) / T;
    s.velocityZ = 15 * T;
    s.mine = 1;
    s.reflected = 1;
    s.targetX = s.x + s.velocityX * T;
    s.targetY = s.y + s.velocityY * T;
    s.age = 0;
    s.flightTime = T * 2.2;
  } else return;
  freezeTime(0.05);
  shakeScreen(2.4, 0.15);
  game.sfx('parry', s.x, s.y, s.z);
  addEffect({ kind: 'star', x: s.x, y: s.y, z: s.z, color: 0xffffff, radius: 9, life: 0.16 });
  burstParticles(s.x, s.y, s.z, 12, [0xffffff, 0x6ff0ec], { speed: 7, upSpeed: 2, life: 0.3, glow: 1 });
  game.stats.parry = (game.stats.parry || 0) + 1;
};
export const explode = (x: number, y: number, z: number, r: number, dmg: number, o: ExplosionOptions = {}) => {
  addEffect({ kind: 'boom', x, y, z: z + 0.3, radius: r, life: 0.34 });
  addRing(x, y, z + 0.06, r * 1.25, o.mine ? 0xffc35e : 0xff6a9c, 0.3, 4);
  shakeScreen(4, 0.28);
  game.sfx('boom', x, y, z);
  burstParticles(x, y, z + 0.2, 26, o.mine ? [0xffc35e, 0xec8a32, 0xfff2bf] : [0xff6a9c, 0xe0256e, 0xffc35e], {
    speed: 7,
    upSpeed: 5,
    life: 0.55,
    glow: 1,
  });
  burstParticles(x, y, z + 0.3, 10, [0x4a3a5c, 0x2a2040], {
    speed: 2,
    upSpeed: 3,
    life: 1,
    gravity: -0.05,
    size: 3,
    floor: 0,
  });
  const p = game.player;
  if (!o.mine || o.self) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < r + p.radius && Math.abs(p.z - z) < 1.5 && game.geometry.hasLineOfSight(x, y, z + 0.7, p.x, p.y, p.z + 0.7))
      p.hurt(dmg, Math.atan2(p.y - y, p.x - x), { push: 7, attacker: o.attacker });
  }
  for (const f of game.foes) {
    if (f.dead || f.hidden) continue;
    const d = Math.hypot(f.x - x, f.y - y);
    if (d < r + f.radius && Math.abs(f.z - z) < 1.6 && (o.mine || o.all))
      f.hurt(dmg * (o.mine ? 1.6 : 1.2), Math.atan2(f.y - y, f.x - x), {
        push: 8,
        heavy: 1,
        big: 1,
        kind: 'boom',
        source: null,
      });
  }
  breakPropsAround(x, y, z, r);
  if (o.fire !== 0) game.fires.push({ x, y, z, radius: r * 0.72, age: 0, life: o.fire ?? 2.4, mine: o.mine });
  breakWallsAround(x, y, z, r);
};
const shotMeetsPlayer = (s: Shot) => {
  const p = game.player;
  if (
    Math.hypot(p.x - s.x, p.y - s.y) < p.radius + s.radius + 0.08 &&
    s.z > p.z - 0.1 &&
    s.z < p.z + p.height + 0.2 &&
    s.kind !== 'pot'
  ) {
    if (p.has.mirror && p.action === 'dash' && p.actionTime < PLAYER_CONFIG.turn && !p.dead) {
      p.hurt(s.damage, Math.atan2(s.velocityY, s.velocityX), { attacker: s.attacker });
      deflectShot(s, p, 1);
      return true;
    }
    /* the mirror turns it, but only in the first instant of a dodge */ if (
      p.hurt(s.damage, Math.atan2(s.velocityY, s.velocityX), { push: s.push ?? 5, attacker: s.attacker })
    )
      s.done = 1;
  }
  return false;
};

const shotMeetsFoes = (s: Shot) => {
  for (const f of game.foes) {
    if (f.dead || f.hidden || s.kind === 'pot') continue;
    const b = partOf(f, s);
    if (
      Math.hypot(b.x - s.x, b.y - s.y) < b.radius + s.radius + 0.12 &&
      s.z > f.z - 0.3 &&
      s.z < f.z + f.height + 0.35
    ) {
      const r = f.hurt(b === f ? s.damage : s.damage * PLAYER_CONFIG.soft, Math.atan2(s.velocityY, s.velocityX), {
        push: 3,
        kind: s.reflected ? 'reflect' : 'shot',
        heavy: s.reflected,
        source: game.player,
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
  if (s.kind === 'pot') s.velocityZ -= 30 * d;
  s.x += s.velocityX * d;
  s.y += s.velocityY * d;
  s.z += s.velocityZ * d;
  if (
    s.kind === 'pot' &&
    !s.mine &&
    game.player.has.mirror &&
    game.player.action === 'dash' &&
    game.player.actionTime < PLAYER_CONFIG.turn &&
    Math.hypot(game.player.x - s.x, game.player.y - s.y) < 0.8 &&
    s.z > game.player.z - 0.1 &&
    s.z < game.player.z + 1.7
  ) {
    deflectShot(s, game.player, 1);
    return;
  }
  if (s.kind === 'pot') {
    const g = groundAt(s.x, s.y, s.z, 0.3);
    if (s.z <= g + 0.1 || game.geometry.isSolid(s.x, s.y, s.z, s.z + 0.1)) {
      s.done = 1;
      const gz = Math.max(g, -40);
      if (gz > -30) {
        explode(s.x, s.y, gz, 1.45, s.damage, { mine: s.mine, attacker: s.attacker });
        if (s.fire) game.fires.push({ x: s.x, y: s.y, z: gz, radius: 0.85, age: 0, life: 2.7, mine: s.mine });
      }
    }
  } else if (game.geometry.isSolid(s.x, s.y, s.z - 0.05, s.z + 0.05)) {
    s.done = 1;
    s.stuck = 1;
    game.sfx('tick', s.x, s.y, s.z);
    burstParticles(
      s.x - s.velocityX * 0.02,
      s.y - s.velocityY * 0.02,
      s.z,
      6,
      s.mine ? [0xffc35e, 0xffffff] : [0xff6a9c, 0x8c87a4],
      {
        speed: 3,
        upSpeed: 1.5,
        life: 0.25,
        glow: 1,
      },
    );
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
  for (const s of game.shots) {
    if (s.done) continue;
    s.age += dt;
    s.life -= dt;
    const n = 2;
    for (let i = 0; i < n && !s.done; i++) {
      moveShot(s, n, dt);
    }
    if (s.life <= 0) s.done = 1;
  }
  game.shots = game.shots.filter((s) => !s.done);
};
// a wave of fire that runs along the ground, over gaps and through everything that lives, until a wall stops it. It lights lamps and dry creepers; what lives only starts back
export const launchFlame = (p: Player) => {
  const c = Math.cos(p.dir),
    s = Math.sin(p.dir);
  game.flames.push({
    x: p.x + c * 0.7,
    y: p.y + s * 0.7,
    z: p.z,
    dir: p.dir,
    age: 0,
    life: PLAYER_CONFIG.wave.life,
    damage: PLAYER_CONFIG.wave.damage * p.attackPower,
    hit: p.hitSet!,
  });
  game.sfx('wave', p.x + c, p.y + s, p.z);
};
export const stepFlames = (dt: number) => {
  for (const f of game.flames) {
    f.age += dt;
    const c = Math.cos(f.dir),
      s = Math.sin(f.dir),
      v = (PLAYER_CONFIG.wave.speed * (1 - (0.3 * f.age) / f.life) * dt) / 2;
    for (let i = 0; i < 2 && f.age < f.life; i++) {
      const nx = f.x + c * v,
        ny = f.y + s * v,
        g = groundAt(nx, ny, f.z, 0.95);
      if (game.geometry.isSolid(nx, ny, Math.max(f.z, g) + 0.45, Math.max(f.z, g) + 0.9)) {
        f.age = f.life;
        burstParticles(f.x, f.y, f.z + 0.5, 12, [0xffc35e, 0xec8a32, 0xfff2bf], {
          speed: 4,
          upSpeed: 4,
          life: 0.4,
          glow: 1,
        });
        break;
      }
      f.x = nx;
      f.y = ny;
      f.z = g > f.z ? g : Math.max(g, f.z - 5 * dt);
      for (const q of game.foes) {
        if (q.dead || q.hidden || f.hit.has(q)) continue;
        if (
          Math.hypot(q.x - f.x, q.y - f.y) > q.radius + 0.85 ||
          q.z - f.z > 1.7 ||
          f.z - q.z > q.height + 0.4 ||
          !game.geometry.hasLineOfSight(f.x, f.y, f.z + 0.6, q.x, q.y, q.z + 0.6)
        )
          continue;
        f.hit.add(q);
        const r = q.hurt(f.damage, f.dir, { push: 3, start: 1, kind: 'wave', source: game.player });
        if (r) shakeScreen(1, 0.1);
      }
      if (igniteAt) igniteAt(f.x, f.y, f.z);
      strikeObjects({ x: f.x, y: f.y, z: f.z, dir: f.dir }, { reach: 0.75, half: 3.2 }, 1, f.hit);
    }
    for (let i = -2; i <= 2; i++) {
      const e = i * 0.3 + random(0.2) - 0.1,
        u = 1 - Math.abs(i) * 0.22;
      game.addParticle(
        f.x - s * e - c * Math.abs(i) * 0.12,
        f.y + c * e - s * Math.abs(i) * 0.12,
        f.z + 0.08,
        c * 4,
        s * 4,
        1.4 + random(2.4) * u,
        0.24 + 0.14 * u,
        3,
        0,
        { kind: 'fire', gravity: -0.05, glow: 1, floor: 0, drag: 5 },
      );
    }
  }
  game.flames = game.flames.filter((f) => f.age < f.life);
};
export const stepFires = (dt: number) => {
  for (const f of game.fires) {
    f.age += dt;
    if (game.frame % 4 === 0) {
      const a = random(TAU),
        r = Math.sqrt(random()) * f.radius;
      game.addParticle(
        f.x + Math.cos(a) * r,
        f.y + Math.sin(a) * r * 0.9,
        f.z + 0.1,
        0,
        0,
        1.6 + random() * 1.5,
        0.5,
        random() < 0.5 ? 2 : 1,
        random() < 0.5 ? 0xffc35e : f.mine ? 0xec8a32 : 0xff6a9c,
        { gravity: -0.06, glow: 1, floor: 0 },
      );
    }
    if (!f.mine && f.age < f.life - 0.3) {
      const p = game.player;
      if (Math.hypot(p.x - f.x, p.y - f.y) < f.radius + 0.1 && Math.abs(p.z - f.z) < 0.6 && p.invincible <= 0)
        p.hurt(10, Math.atan2(p.y - f.y, p.x - f.x), { push: 4 });
    }
  }
  game.fires = game.fires.filter((f) => f.age < f.life);
};
