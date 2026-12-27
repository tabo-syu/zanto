// 斬る、撃つ、爆風で壊れる物と、鳴る物
import { angleDifference, clamp01 } from '../../math/numbers';
import { game, random } from '../game_state';
import { burstParticles, shakeScreen, freezeTime, addRing } from '../effects';
import { PLACES } from '../../stage/places';
import { gainSparks } from './items';
import { setPathBlocked, markTerrainChanged } from './walls';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import type { Player } from '../player/player';
import type { Facing, HitSet, Target, Shot } from '../types';
import type { Prop, Flag, Plank, Bell } from '../../stage/types';

const PIECE_COLORS: Record<string, number[]> = {
  crate: [0x906e68, 0x6d4e52, 0xba9884],
  barrel: [0x906e68, 0x5a6980, 0xba9884],
  jar: [0x855872, 0xb37a86, 0xe3b2a4],
  jar2: [0x4d7889, 0x76a8a8, 0xb9dcc8],
};
const breakProp = (prop: Prop) => {
  if (prop.dead) return;
  prop.dead = 1;
  if (prop.node) prop.node.blocked = 0;
  prop.solid!.dead = 1;
  const jar = prop.name.startsWith('jar');
  game.sfx(jar ? 'jar' : 'crate', prop.x, prop.y, prop.z);
  burstParticles(prop.x, prop.y, prop.z + 0.5, 16, PIECE_COLORS[prop.name] || PIECE_COLORS.crate, {
    speed: 4.5,
    upSpeed: 4,
    life: 0.8,
    size: 2,
  });
  if (jar) gainSparks(4 + ((random() * 6) | 0), prop.x, prop.y, prop.z + 0.5);
}; // a jar always holds a few sparks, a crate never does: worth learning
export const breakPropsAround = (x: number, y: number, z: number, radius: number) => {
  for (const prop of game.props)
    if (prop.breakable && !prop.dead && Math.abs(prop.z - z) < 1.4 && Math.hypot(prop.x - x, prop.y - y) < radius + 0.4)
      breakProp(prop);
  for (const barrel of game.barrels)
    if (
      !barrel.dead &&
      Math.abs(barrel.z - z) < 1.4 &&
      Math.hypot(barrel.x - x, barrel.y - y) < radius + 0.4 &&
      !barrel.fuse
    ) {
      barrel.fuse = 0.08 + random() * 0.1;
    }
};
export const breakWallsAround = (x: number, y: number, z: number, radius: number) => {
  for (const object of game.objects)
    if (
      object.type === 'crackwall' &&
      !object.activated &&
      Math.abs(z - object.bottomZ) < 3 &&
      Math.hypot(x - object.minX - 0.5, y - object.y - 0.5) < radius + 1.2
    ) {
      object.activated = 1;
      object.progress = 1;
      object.span.ghost = 1;
      setPathBlocked(object, 0);
      game.flags[object.flag] = 1;
      game.sfx('wallbreak', object.minX, object.y, object.bottomZ);
      shakeScreen(4, 0.3);
      for (let i = 0; i < 3; i++)
        burstParticles(
          object.minX + 0.5,
          object.y + 0.8,
          object.bottomZ + 0.6 + i * 0.7,
          14,
          [0x6b6686, 0x4a4564, 0x8c87a4],
          {
            speed: 4,
            upSpeed: 3,
            life: 0.9,
            size: 3,
          },
        );
      markTerrainChanged();
    }
};
export const strikeObjects = (from: Facing, blow: { reach: number; half: number }, big: Flag, alreadyHit: HitSet) => {
  const inArc = (x: number, y: number, z: number, pad = 0) => {
    const deltaX = x - from.x,
      deltaY = y - from.y,
      distance = Math.hypot(deltaX, deltaY);
    return (
      distance < blow.reach + pad &&
      Math.abs(z - from.z) < 1.7 &&
      (distance < 0.7 || Math.abs(angleDifference(from.dir, Math.atan2(deltaY, deltaX))) < blow.half + 0.3)
    );
  };
  for (const prop of game.props)
    if (
      prop.breakable &&
      !prop.dead &&
      inArc(prop.x, prop.y, prop.z, 0.2) &&
      (Math.hypot(prop.x - from.x, prop.y - from.y) < 0.8 ||
        game.geometry.hasLineOfSight(from.x, from.y, from.z + 0.7, prop.x, prop.y, prop.z + 0.7))
    ) {
      breakProp(prop);
      freezeTime(0.022);
      shakeScreen(1.2, 0.1);
    }
  for (const barrel of game.barrels)
    if (!barrel.dead && !alreadyHit.has(barrel) && inArc(barrel.x, barrel.y, barrel.z, 0.3)) {
      alreadyHit.add(barrel);
      barrel.still = 0;
      barrel.burn = 1;
      barrel.mine = 1;
      barrel.velocityX = Math.cos(from.dir) * 7.5;
      barrel.velocityY = Math.sin(from.dir) * 7.5;
      game.sfx('barrel', barrel.x, barrel.y, barrel.z);
      freezeTime(0.04);
      shakeScreen(2, 0.12);
    }
  for (const object of game.objects) {
    if (
      object.type === 'crackwall' &&
      !object.activated &&
      inArc(object.minX + 0.5, object.y + 1, object.bottomZ, 0.4)
    ) {
      if (big) breakWallsAround(object.minX + 0.5, object.y + 0.5, object.bottomZ, 1);
      else if (!alreadyHit.has(object)) {
        alreadyHit.add(object);
        game.sfx('crackhit', object.minX, object.y, object.bottomZ);
        burstParticles(object.minX + 0.5, object.y + 1.1, object.bottomZ + 1, 8, [0x6b6686, 0x8c87a4], {
          speed: 3,
          upSpeed: 2,
          life: 0.5,
        });
        object.health = (object.health ?? 3) - 1;
        if (object.health <= 0) breakWallsAround(object.minX + 0.5, object.y + 0.5, object.bottomZ, 1);
      }
    }
    if (object.type === 'plank' && !object.activated && inArc(object.catchX, object.catchY, object.z, 0.3))
      dropPlank(object);
    if (object.type === 'bell' && !alreadyHit.has(object) && inArc(object.x, object.y, object.z, 1.2)) {
      alreadyHit.add(object);
      ringBell(object, big);
    }
  }
};
const dropPlank = (plank: Plank) => {
  plank.activated = 1;
  game.flags[plank.flag] = 1;
  plank.anim = 0;
  game.sfx('chain', plank.catchX, plank.catchY, plank.z);
  burstParticles(plank.catchX, plank.catchY, plank.z + 1.2, 10, [0x6ff0ec, 0xffffff], {
    speed: 4,
    upSpeed: 2,
    life: 0.3,
    glow: 1,
  });
  game.say('跳ね橋が 下りた', 2.2);
  if (Math.hypot(game.player.x - plank.catchX, game.player.y - plank.catchY) > 5 && !game.sequence) {
    const look = { x: (plank.minX + plank.catchX) / 2, y: plank.catchY, z: plank.z, zoom: 1 };
    playSequence(
      1.7,
      (time) => {
        game.cameraTarget = time > 0.05 && time < 1.2 ? look : null;
      },
      () => {
        game.cameraTarget = null;
      },
      { free: 1 },
    );
  }
};
const ringBell = (bell: Bell, big: Flag) => {
  bell.swing = 1;
  if (!big || bell.cooldown > 0) {
    game.sfx('bellS', bell.x, bell.y, bell.z);
    return;
  }
  bell.cooldown = 3;
  game.sfx(bell.fallen ? 'bellC' : 'bell', bell.x, bell.y, bell.z);
  if (bell.fallen)
    burstParticles(bell.x, bell.y + 0.3, bell.z + 0.2, 22, [0x9a92b0, 0xba9884, 0x62b697], {
      speed: 5,
      upSpeed: 3,
      life: 0.7,
      size: 2,
    });
  shakeScreen(6, 0.5);
  addRing(bell.x, bell.y, bell.z + 0.2, 9, 0xe8cf92, 0.5, 5);
  addRing(bell.x, bell.y, bell.z + 0.2, 6, 0xfff2bf, 0.4, 3);
  for (const foe of game.foes)
    if (!foe.dead && Math.abs(foe.z - bell.z) < 2 && Math.hypot(foe.x - bell.x, foe.y - bell.y) < 9.5)
      foe.hurt(12, Math.atan2(foe.y - bell.y, foe.x - bell.x), { push: 15, heavy: 1, big: 1, kind: 'bell' });
  const player = game.player;
  if (Math.abs(player.z - bell.z) < 2 && player.invincible <= 0) {
    const angle = Math.atan2(player.y - bell.y, player.x - bell.x);
    player.velocityX = Math.cos(angle) * 13;
    player.velocityY = Math.sin(angle) * 13;
    player.set('hurt');
    player.offEdge = 1;
  }
};
export const shootableObjects = (): Target[] => {
  const targets: Target[] = [];
  for (const object of game.objects) {
    if (object.type === 'plank' && !object.activated)
      targets.push({ x: object.catchX, y: object.catchY, z: object.z + 0.5, radius: 0.4, height: 1.2, object });
    if (object.type === 'bell')
      targets.push({ x: object.x, y: object.y, z: object.z + 0.6, radius: 0.8, height: 2, object });
  }
  return targets;
};
export const shotHitsObject = (shot: Shot) => {
  for (const target of shootableObjects())
    if (
      Math.hypot(shot.x - target.x, shot.y - target.y) < target.radius + 0.3 &&
      Math.abs(shot.z - target.z - 0.3) < 1.6
    ) {
      if (target.object.type === 'plank') dropPlank(target.object);
      else ringBell(target.object, 0);
      return true;
    }
  for (const barrel of game.barrels)
    if (
      !barrel.dead &&
      Math.hypot(shot.x - barrel.x, shot.y - barrel.y) < 0.55 &&
      Math.abs(shot.z - barrel.z - 0.4) < 0.8
    ) {
      barrel.fuse = 0.01;
      barrel.mine = 1;
      return true;
    }
  for (const prop of game.props)
    if (
      prop.breakable &&
      !prop.dead &&
      Math.hypot(shot.x - prop.x, shot.y - prop.y) < 0.5 &&
      shot.z > prop.z &&
      shot.z < prop.z + 1.2
    ) {
      breakProp(prop);
      return true;
    }
  for (const foe of game.foes)
    if (
      foe.type === 'angler' &&
      foe.lying &&
      Math.hypot(shot.x - foe.x, shot.y - foe.y) < 1 &&
      Math.abs(shot.z - foe.z) < 1.4
    ) {
      foe.wake();
      return true;
    }
  return false;
};

export const stepPlank = (plank: Plank, player: Player, dt: number) => {
  if (plank.activated && plank.progress < 1) {
    plank.anim = (plank.anim || 0) + dt;
    plank.progress = clamp01(plank.anim / 0.55);
    if (plank.progress >= 1) {
      plank.span.ghost = 0;
      for (const rail of plank.rail) rail.ghost = 0;
      setPathBlocked(plank, 0);
      game.sfx('plank', plank.minX, plank.minY, plank.z);
      shakeScreen(3.4, 0.25);
      burstParticles(plank.minX + 0.5, ...PLACES.bridge.dropped, 16, [0xba9884, 0x906e68], {
        speed: 3,
        upSpeed: 2,
        life: 0.6,
      });
      saveGame();
    }
  }
};
