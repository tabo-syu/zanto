// 飛んでいる物と、爆発、燃え広がる炎
import { clamp, TAU } from '../math/numbers';
import { breakPropsAround, breakWallsAround, shotHitsObject, strikeObjects } from './objects/breaking';
import { igniteAt } from './objects/lights';
import { lightOldLanternsAt } from './objects/old_lanterns';
import { freezeTime, shakeScreen, addEffect, burstParticles, addRing } from './effects';
import { game, random } from './game_state';
import { PLAYER_CONFIG } from './player/player_config';
import { partOf } from './foes/foe';
import { crashStone } from './foes/sexton';
import { groundAt } from './physics';
import { PLACES } from '../stage/places';
import type { Shot, ExplosionOptions } from './types';
import type { Player } from './player/player';

export const deflectShot = (shot: Shot, player: Player, home?: number) => {
  if (shot.kind === 'arrow') {
    const target = shot.attacker && !shot.attacker.dead ? shot.attacker : null;
    const angle = target ? Math.atan2(target.y - shot.y, target.x - shot.x) : player.dir;
    const speed = 21;
    shot.velocityX = Math.cos(angle) * speed;
    shot.velocityY = Math.sin(angle) * speed;
    const distance = target ? Math.hypot(target.x - shot.x, target.y - shot.y) : 8;
    shot.velocityZ = target ? ((target.z + 0.8 - shot.z) / Math.max(0.5, distance)) * speed : 0;
    shot.mine = 1;
    shot.reflected = 1;
    shot.damage = 34;
    shot.life = 1.6;
  } else if (shot.kind === 'pot') {
    const target = home && shot.attacker && !shot.attacker.dead ? shot.attacker : null,
      angle = target ? Math.atan2(target.y - shot.y, target.x - shot.x) : player.dir,
      distance = target ? clamp(Math.hypot(target.x - shot.x, target.y - shot.y), 2, 10) : 5;
    const flightTime = target ? 0.35 + distance * 0.05 : 0.55;
    shot.velocityX = (Math.cos(angle) * distance) / flightTime;
    shot.velocityY = (Math.sin(angle) * distance) / flightTime;
    shot.velocityZ = 15 * flightTime;
    shot.mine = 1;
    shot.reflected = 1;
    shot.targetX = shot.x + shot.velocityX * flightTime;
    shot.targetY = shot.y + shot.velocityY * flightTime;
    shot.age = 0;
    shot.flightTime = flightTime * 2.2;
  } else return;
  freezeTime(0.05);
  shakeScreen(2.4, 0.15);
  game.sfx('parry', shot.x, shot.y, shot.z);
  addEffect({ kind: 'star', x: shot.x, y: shot.y, z: shot.z, color: 0xffffff, radius: 9, life: 0.16 });
  burstParticles(shot.x, shot.y, shot.z, 12, [0xffffff, 0x6ff0ec], { speed: 7, upSpeed: 2, life: 0.3, glow: 1 });
  game.stats.parry = (game.stats.parry || 0) + 1;
};
export const explode = (
  x: number,
  y: number,
  z: number,
  radius: number,
  damage: number,
  options: ExplosionOptions = {},
) => {
  addEffect({ kind: 'boom', x, y, z: z + 0.3, radius, life: 0.34 });
  if (options.mine) addRing(x, y, z + 0.06, radius * 1.25, 0xffc35e, 0.3, 4);
  else addEffect({ kind: 'impact', x, y, z, radius, weapon: 'fire', life: 0.5 });
  shakeScreen(4, 0.28);
  game.sfx('boom', x, y, z);
  burstParticles(x, y, z + 0.2, 26, options.mine ? [0xffc35e, 0xec8a32, 0xfff2bf] : [0xff6a9c, 0xe0256e, 0xffc35e], {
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
  const player = game.player;
  if (!options.mine || options.self) {
    const distance = Math.hypot(player.x - x, player.y - y);
    if (
      distance < radius + player.radius &&
      Math.abs(player.z - z) < 1.5 &&
      game.geometry.hasLineOfSight(x, y, z + 0.7, player.x, player.y, player.z + 0.7)
    )
      player.hurt(damage, Math.atan2(player.y - y, player.x - x), { push: 7, attacker: options.attacker });
  }
  for (const foe of game.foes) {
    if (foe.dead || foe.hidden) continue;
    const distance = Math.hypot(foe.x - x, foe.y - y);
    if (distance < radius + foe.radius && Math.abs(foe.z - z) < 1.6 && (options.mine || options.all))
      foe.hurt(damage * (options.mine ? 1.6 : 1.2), Math.atan2(foe.y - y, foe.x - x), {
        push: 8,
        heavy: 1,
        big: 1,
        kind: 'boom',
        source: null,
      });
  }
  breakPropsAround(x, y, z, radius);
  if (options.fire !== 0)
    game.fires.push({ x, y, z, radius: radius * 0.72, age: 0, life: options.fire ?? 2.4, mine: options.mine });
  breakWallsAround(x, y, z, radius);
};
const shotMeetsPlayer = (shot: Shot) => {
  const player = game.player;
  if (
    Math.hypot(player.x - shot.x, player.y - shot.y) < player.radius + shot.radius + 0.08 &&
    shot.z > player.z - 0.1 &&
    shot.z < player.z + player.height + 0.2 &&
    shot.kind !== 'pot'
  ) {
    if (player.has.mirror && player.action === 'dash' && player.actionTime < PLAYER_CONFIG.turn && !player.dead) {
      player.hurt(shot.damage, Math.atan2(shot.velocityY, shot.velocityX), { attacker: shot.attacker });
      deflectShot(shot, player, 1);
      return true;
    }
    /* the mirror turns it, but only in the first instant of a dodge */ if (
      player.hurt(shot.damage, Math.atan2(shot.velocityY, shot.velocityX), {
        push: shot.push ?? 5,
        attacker: shot.attacker,
      })
    )
      shot.done = 1;
  }
  return false;
};

const shotMeetsFoes = (shot: Shot) => {
  for (const foe of game.foes) {
    if (foe.dead || foe.hidden || shot.kind === 'pot') continue;
    const part = partOf(foe, shot);
    if (
      Math.hypot(part.x - shot.x, part.y - shot.y) < part.radius + shot.radius + 0.12 &&
      shot.z > foe.z - 0.3 &&
      shot.z < foe.z + foe.height + 0.35
    ) {
      const result = foe.hurt(
        part === foe ? shot.damage : shot.damage * PLAYER_CONFIG.soft,
        Math.atan2(shot.velocityY, shot.velocityX),
        {
          push: 3,
          kind: shot.reflected ? 'reflect' : 'shot',
          heavy: shot.reflected,
          source: game.player,
        },
      );
      if (result) {
        freezeTime(0.02);
        shakeScreen(1.2, 0.1);
      }
      shot.done = 1;
      break;
    }
  }
};

const moveShot = (shot: Shot, steps: number, dt: number) => {
  const stepTime = dt / steps;
  if (shot.kind === 'pot') shot.velocityZ -= 30 * stepTime;
  shot.x += shot.velocityX * stepTime;
  shot.y += shot.velocityY * stepTime;
  shot.z += shot.velocityZ * stepTime;
  if (
    shot.kind === 'pot' &&
    !shot.mine &&
    game.player.has.mirror &&
    game.player.action === 'dash' &&
    game.player.actionTime < PLAYER_CONFIG.turn &&
    Math.hypot(game.player.x - shot.x, game.player.y - shot.y) < 0.8 &&
    shot.z > game.player.z - 0.1 &&
    shot.z < game.player.z + 1.7
  ) {
    deflectShot(shot, game.player, 1);
    return;
  }
  if (shot.kind === 'pot') {
    const ground = groundAt(shot.x, shot.y, shot.z, 0.3);
    if (shot.z <= ground + 0.1 || game.geometry.isSolid(shot.x, shot.y, shot.z, shot.z + 0.1)) {
      shot.done = 1;
      if (ground > PLACES.bottom && shot.stone) crashStone(shot);
      else if (ground > PLACES.bottom) {
        explode(shot.x, shot.y, ground, 1.45, shot.damage, { mine: shot.mine, attacker: shot.attacker });
        if (shot.fire)
          game.fires.push({ x: shot.x, y: shot.y, z: ground, radius: 0.85, age: 0, life: 2.7, mine: shot.mine });
      }
    }
  } else if (game.geometry.isSolid(shot.x, shot.y, shot.z - 0.05, shot.z + 0.05)) {
    shot.done = 1;
    shot.stuck = 1;
    game.sfx('tick', shot.x, shot.y, shot.z);
    burstParticles(
      shot.x - shot.velocityX * 0.02,
      shot.y - shot.velocityY * 0.02,
      shot.z,
      6,
      shot.mine ? [0xffc35e, 0xffffff] : [0xff6a9c, 0x8c87a4],
      {
        speed: 3,
        upSpeed: 1.5,
        life: 0.25,
        glow: 1,
      },
    );
    if (shot.mine) shotHitsObject(shot);
  }
  if (shot.done) return;
  if (!shot.mine) {
    if (shotMeetsPlayer(shot)) return;
  }
  if (shot.mine) {
    if (shot.kind === 'bolt') lightOldLanternsAt(shot.x, shot.y, shot.z);
    if (shotHitsObject(shot)) {
      shot.done = 1;
      return;
    }
    shotMeetsFoes(shot);
  }
};

export const stepShots = (dt: number) => {
  for (const shot of game.shots) {
    if (shot.done) continue;
    shot.age += dt;
    shot.life -= dt;
    const steps = 2;
    for (let i = 0; i < steps && !shot.done; i++) {
      moveShot(shot, steps, dt);
    }
    if (shot.life <= 0) shot.done = 1;
  }
  game.shots = game.shots.filter((shot) => !shot.done);
};
// a wave of fire that runs along the ground, over gaps and through everything that lives, until a wall stops it. It lights lamps and dry creepers; what lives only starts back
export const launchFlame = (player: Player) => {
  const cos = Math.cos(player.dir),
    sin = Math.sin(player.dir);
  game.flames.push({
    x: player.x + cos * 0.7,
    y: player.y + sin * 0.7,
    z: player.z,
    dir: player.dir,
    age: 0,
    life: PLAYER_CONFIG.wave.life,
    damage: PLAYER_CONFIG.wave.damage * player.attackPower,
    hit: player.hitSet!,
  });
  game.sfx('wave', player.x + cos, player.y + sin, player.z);
};
export const stepFlames = (dt: number) => {
  for (const flame of game.flames) {
    flame.age += dt;
    const cos = Math.cos(flame.dir),
      sin = Math.sin(flame.dir),
      stride = (PLAYER_CONFIG.wave.speed * (1 - (0.3 * flame.age) / flame.life) * dt) / 2;
    for (let i = 0; i < 2 && flame.age < flame.life; i++) {
      const nextX = flame.x + cos * stride,
        nextY = flame.y + sin * stride,
        ground = groundAt(nextX, nextY, flame.z, 0.95);
      if (game.geometry.isSolid(nextX, nextY, Math.max(flame.z, ground) + 0.45, Math.max(flame.z, ground) + 0.9)) {
        flame.age = flame.life;
        burstParticles(flame.x, flame.y, flame.z + 0.5, 12, [0xffc35e, 0xec8a32, 0xfff2bf], {
          speed: 4,
          upSpeed: 4,
          life: 0.4,
          glow: 1,
        });
        break;
      }
      flame.x = nextX;
      flame.y = nextY;
      flame.z = ground > flame.z ? ground : Math.max(ground, flame.z - 5 * dt);
      for (const foe of game.foes) {
        if (foe.dead || foe.hidden || flame.hit.has(foe)) continue;
        if (
          Math.hypot(foe.x - flame.x, foe.y - flame.y) > foe.radius + 0.85 ||
          foe.z - flame.z > 1.7 ||
          flame.z - foe.z > foe.height + 0.4 ||
          !game.geometry.hasLineOfSight(flame.x, flame.y, flame.z + 0.6, foe.x, foe.y, foe.z + 0.6)
        )
          continue;
        flame.hit.add(foe);
        const result = foe.hurt(flame.damage, flame.dir, { push: 3, start: 1, kind: 'wave', source: game.player });
        if (result) shakeScreen(1, 0.1);
      }
      if (igniteAt) igniteAt(flame.x, flame.y, flame.z);
      strikeObjects({ x: flame.x, y: flame.y, z: flame.z, dir: flame.dir }, { reach: 0.75, half: 3.2 }, 1, flame.hit);
    }
    for (let i = -2; i <= 2; i++) {
      const sideways = i * 0.3 + random(0.2) - 0.1,
        strength = 1 - Math.abs(i) * 0.22;
      game.addParticle(
        flame.x - sin * sideways - cos * Math.abs(i) * 0.12,
        flame.y + cos * sideways - sin * Math.abs(i) * 0.12,
        flame.z + 0.08,
        cos * 4,
        sin * 4,
        1.4 + random(2.4) * strength,
        0.24 + 0.14 * strength,
        3,
        0,
        { kind: 'fire', gravity: -0.05, glow: 1, floor: 0, drag: 5 },
      );
    }
  }
  game.flames = game.flames.filter((flame) => flame.age < flame.life);
};
export const stepFires = (dt: number) => {
  for (const fire of game.fires) {
    fire.age += dt;
    if (game.frame % 4 === 0) {
      const angle = random(TAU),
        radius = Math.sqrt(random()) * fire.radius;
      game.addParticle(
        fire.x + Math.cos(angle) * radius,
        fire.y + Math.sin(angle) * radius * 0.9,
        fire.z + 0.1,
        0,
        0,
        1.6 + random() * 1.5,
        0.5,
        random() < 0.5 ? 2 : 1,
        random() < 0.5 ? 0xffc35e : fire.mine ? 0xec8a32 : 0xff6a9c,
        { gravity: -0.06, glow: 1, floor: 0 },
      );
    }
    if (!fire.mine && fire.age < fire.life - 0.3) {
      const player = game.player;
      if (
        Math.hypot(player.x - fire.x, player.y - fire.y) < fire.radius + 0.1 &&
        Math.abs(player.z - fire.z) < 0.6 &&
        player.invincible <= 0
      )
        player.hurt(10, Math.atan2(player.y - fire.y, player.x - fire.x), { push: 4 });
    }
  }
  game.fires = game.fires.filter((fire) => fire.age < fire.life);
};
