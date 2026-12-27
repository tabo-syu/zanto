// 転がる樽
import { game, random } from '../game_state';
import { moveBody } from '../physics';
import { explode } from '../projectiles';
import { inBox, PLACES } from '../../stage/places';
import type { Player } from '../player/player';
import type { Barrel } from '../types';
import type { Roller } from '../../stage/types';

// 樽を蹴って転がす敵がいる場所。近づくと樽が転がってくる
export const stepRoller = (roller: Roller, player: Player, dt: number) => {
  const thrower = game.foes.find((foe) => foe.id === roller.throwerId && !foe.dead);
  if (!thrower || !thrower.alert) {
    roller.cooldown = Math.max(roller.cooldown, 0.8);
    return;
  }
  if (!inBox(player, PLACES.rollers[roller.id])) return;
  roller.cooldown -= dt;
  if (roller.cooldown <= 0) {
    roller.cooldown = (roller.id === 'roller' ? 2.2 : 1.8) + random() * 0.4;
    thrower.kick = 0.4;
    const angle = roller.dir ?? Math.PI / 2;
    game.barrels.push({
      x: roller.x + (roller.dir === undefined ? (random() - 0.5) * 2.4 : 0),
      y: roller.y + (roller.dir === undefined ? 0 : (random() - 0.5) * 1.4),
      z: roller.z,
      velocityX: Math.cos(angle) * 5,
      velocityY: Math.sin(angle) * 5,
      velocityZ: 0,
      radius: 0.4,
      height: 0.9,
      burn: 1,
      angle: 0,
    });
    game.sfx('barrel', roller.x, roller.y, roller.z);
  }
};

export const stepBarrel = (player: Player, barrel: Barrel, dt: number) => {
  if (barrel.dead) return;
  if (barrel.fuse) {
    barrel.fuse -= dt;
    if (barrel.fuse <= 0) {
      barrel.dead = 1;
      explode(barrel.x, barrel.y, barrel.z, 1.6, 26, { mine: barrel.mine, all: 1, fire: 1.4 });
      return;
    }
  }
  if (barrel.still) {
    const distance = Math.hypot(player.x - barrel.x, player.y - barrel.y),
      reach = barrel.radius + player.radius;
    if (distance < reach && Math.abs(player.z - barrel.z) < 0.9 && distance > 0.01) {
      player.x += ((player.x - barrel.x) / distance) * (reach - distance);
      player.y += ((player.y - barrel.y) / distance) * (reach - distance);
    }
    return;
  }
  game.geometry.ground(barrel.x, barrel.y, barrel.z);
  const span = game.geometry.lastSpan;
  if (span && !barrel.air) {
    barrel.velocityX -= span.slopeX * 16 * dt;
    barrel.velocityY -= span.slopeY * 16 * dt;
  }
  const speed = Math.hypot(barrel.velocityX, barrel.velocityY);
  const damping = Math.exp(-0.35 * dt);
  barrel.velocityX *= damping;
  barrel.velocityY *= damping;
  const result = moveBody(barrel, dt);
  barrel.angle += speed * dt * 2.4;
  barrel.life = (barrel.life || 0) + dt;
  if (barrel.burn && game.frame % 3 === 0)
    game.addParticle(
      barrel.x,
      barrel.y,
      barrel.z + 0.6,
      0,
      0,
      2,
      0.4,
      2,
      random() < 0.5 ? 0xffc35e : barrel.mine ? 0xec8a32 : 0xff6a9c,
      {
        gravity: -0.05,
        glow: 1,
        floor: 0,
      },
    );
  if (game.frame % 16 === 0 && speed > 2) game.sfx('roll', barrel.x, barrel.y, barrel.z);
  if (result.land > 2) {
    barrel.fuse = 0.001;
  }
  if (result.wall && speed > 2.6) {
    barrel.fuse = 0.001;
    return;
  }
  if (
    !barrel.mine &&
    Math.hypot(player.x - barrel.x, player.y - barrel.y) < barrel.radius + player.radius + 0.05 &&
    Math.abs(player.z - barrel.z) < 1 &&
    player.invincible <= 0 &&
    !player.dead
  ) {
    barrel.fuse = 0.001;
    return;
  }
  for (const foe of game.foes)
    if (
      !foe.dead &&
      !foe.fly &&
      foe.id !== 'kicker' &&
      foe.id !== 'kicker2' &&
      (barrel.mine || barrel.life > 0.8) &&
      Math.hypot(foe.x - barrel.x, foe.y - barrel.y) < barrel.radius + foe.radius &&
      Math.abs(foe.z - barrel.z) < 1
    ) {
      barrel.fuse = 0.001;
      barrel.mine = barrel.mine || 0;
      break;
    }
  if (speed < 0.8 && barrel.life > 1.2 && !barrel.fuse) barrel.fuse = 0.6;
  if (barrel.life > 9 || barrel.z < PLACES.bottom - 8) barrel.dead = 1;
};
