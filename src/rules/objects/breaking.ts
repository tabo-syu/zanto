// 斬る、撃つ、爆風で壊れる物と、鳴る物
import { angleDifference, clamp01 } from '../../math/numbers';
import { game, random } from '../game_state';
import { burstParticles, shakeScreen, freezeTime, addRing } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { gainSparks } from './items';
import { setPathBlocked, markTerrainChanged } from './walls';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import type { Player } from '../player/player';
import type { Facing, HitSet, Target, Shot } from '../types';
import type { Prop, Flag, Plank, Bell } from '../../stage/types';

const CR: Record<string, number[]> = {
  crate: [0x906e68, 0x6d4e52, 0xba9884],
  barrel: [0x906e68, 0x5a6980, 0xba9884],
  jar: [0x855872, 0xb37a86, 0xe3b2a4],
  jar2: [0x4d7889, 0x76a8a8, 0xb9dcc8],
};
const breakProp = (p: Prop) => {
  if (p.dead) return;
  p.dead = 1;
  if (p.node) p.node.blocked = 0;
  p.solid!.dead = 1;
  const jar = p.name.startsWith('jar');
  game.sfx(jar ? 'jar' : 'crate', p.x, p.y, p.z);
  burstParticles(p.x, p.y, p.z + 0.5, 16, CR[p.name] || CR.crate, { speed: 4.5, upSpeed: 4, life: 0.8, size: 2 });
  if (jar) gainSparks(4 + ((random() * 6) | 0), p.x, p.y, p.z + 0.5);
}; // a jar always holds a few sparks, a crate never does: worth learning
export const breakPropsAround = (x: number, y: number, z: number, r: number) => {
  for (const p of game.props)
    if (p.breakable && !p.dead && Math.abs(p.z - z) < 1.4 && Math.hypot(p.x - x, p.y - y) < r + 0.4) breakProp(p);
  for (const b of game.barrels)
    if (!b.dead && Math.abs(b.z - z) < 1.4 && Math.hypot(b.x - x, b.y - y) < r + 0.4 && !b.fuse) {
      b.fuse = 0.08 + random() * 0.1;
    }
};
export const breakWallsAround = (x: number, y: number, z: number, r: number) => {
  for (const o of game.objects)
    if (
      o.type === 'crackwall' &&
      !o.activated &&
      Math.abs(z - o.bottomZ) < 3 &&
      Math.hypot(x - o.minX - 0.5, y - o.y - 0.5) < r + 1.2
    ) {
      o.activated = 1;
      o.progress = 1;
      o.span.ghost = 1;
      setPathBlocked(o, 0);
      game.flags[o.flag] = 1;
      game.sfx('wallbreak', o.minX, o.y, o.bottomZ);
      shakeScreen(4, 0.3);
      for (let i = 0; i < 3; i++)
        burstParticles(o.minX + 0.5, o.y + 0.8, o.bottomZ + 0.6 + i * 0.7, 14, [0x6b6686, 0x4a4564, 0x8c87a4], {
          speed: 4,
          upSpeed: 3,
          life: 0.9,
          size: 3,
        });
      markTerrainChanged();
    }
};
export const strikeObjects = (p: Facing, m: { reach: number; half: number }, big: Flag, set: HitSet) => {
  const inArc = (x: number, y: number, z: number, pad = 0) => {
    const dx = x - p.x,
      dy = y - p.y,
      d = Math.hypot(dx, dy);
    return (
      d < m.reach + pad &&
      Math.abs(z - p.z) < 1.7 &&
      (d < 0.7 || Math.abs(angleDifference(p.dir, Math.atan2(dy, dx))) < m.half + 0.3)
    );
  };
  for (const q of game.props)
    if (
      q.breakable &&
      !q.dead &&
      inArc(q.x, q.y, q.z, 0.2) &&
      (Math.hypot(q.x - p.x, q.y - p.y) < 0.8 || game.geometry.hasLineOfSight(p.x, p.y, p.z + 0.7, q.x, q.y, q.z + 0.7))
    ) {
      breakProp(q);
      freezeTime(0.022);
      shakeScreen(1.2, 0.1);
    }
  for (const b of game.barrels)
    if (!b.dead && !set.has(b) && inArc(b.x, b.y, b.z, 0.3)) {
      set.add(b);
      b.still = 0;
      b.burn = 1;
      b.mine = 1;
      b.velocityX = Math.cos(p.dir) * 7.5;
      b.velocityY = Math.sin(p.dir) * 7.5;
      game.sfx('barrel', b.x, b.y, b.z);
      freezeTime(0.04);
      shakeScreen(2, 0.12);
    }
  for (const o of game.objects) {
    if (o.type === 'crackwall' && !o.activated && inArc(o.minX + 0.5, o.y + 1, o.bottomZ, 0.4)) {
      if (big) breakWallsAround(o.minX + 0.5, o.y + 0.5, o.bottomZ, 1);
      else if (!set.has(o)) {
        set.add(o);
        game.sfx('crackhit', o.minX, o.y, o.bottomZ);
        burstParticles(o.minX + 0.5, o.y + 1.1, o.bottomZ + 1, 8, [0x6b6686, 0x8c87a4], {
          speed: 3,
          upSpeed: 2,
          life: 0.5,
        });
        o.health = (o.health ?? 3) - 1;
        if (o.health <= 0) breakWallsAround(o.minX + 0.5, o.y + 0.5, o.bottomZ, 1);
      }
    }
    if (o.type === 'plank' && !o.activated && inArc(o.catchX, o.catchY, o.z, 0.3)) dropPlank(o);
    if (o.type === 'bell' && !set.has(o) && inArc(o.x, o.y, o.z, 1.2)) {
      set.add(o);
      ringBell(o, big);
    }
  }
};
const dropPlank = (o: Plank) => {
  o.activated = 1;
  game.flags[o.flag] = 1;
  o.anim = 0;
  game.sfx('chain', o.catchX, o.catchY, o.z);
  burstParticles(o.catchX, o.catchY, o.z + 1.2, 10, [0x6ff0ec, 0xffffff], { speed: 4, upSpeed: 2, life: 0.3, glow: 1 });
  game.say('跳ね橋が 下りた', 2.2);
  if (Math.hypot(game.player.x - o.catchX, game.player.y - o.catchY) > 5 && !game.sequence) {
    const c = { x: (o.minX + o.catchX) / 2, y: o.catchY, z: o.z, zoom: 1 };
    playSequence(
      1.7,
      (t) => {
        game.cameraTarget = t > 0.05 && t < 1.2 ? c : null;
      },
      () => {
        game.cameraTarget = null;
      },
      { free: 1 },
    );
  }
};
const ringBell = (o: Bell, big: Flag) => {
  o.swing = 1;
  if (!big || o.cooldown > 0) {
    game.sfx('bellS', o.x, o.y, o.z);
    return;
  }
  o.cooldown = 3;
  game.sfx(o.fallen ? 'bellC' : 'bell', o.x, o.y, o.z);
  if (o.fallen)
    burstParticles(o.x, o.y + 0.3, o.z + 0.2, 22, [0x9a92b0, 0xba9884, 0x62b697], {
      speed: 5,
      upSpeed: 3,
      life: 0.7,
      size: 2,
    });
  shakeScreen(6, 0.5);
  addRing(o.x, o.y, o.z + 0.2, 9, 0xe8cf92, 0.5, 5);
  addRing(o.x, o.y, o.z + 0.2, 6, 0xfff2bf, 0.4, 3);
  for (const f of game.foes)
    if (!f.dead && Math.abs(f.z - o.z) < 2 && Math.hypot(f.x - o.x, f.y - o.y) < 9.5)
      f.hurt(12, Math.atan2(f.y - o.y, f.x - o.x), { push: 15, heavy: 1, big: 1, kind: 'bell' });
  const p = game.player;
  if (Math.abs(p.z - o.z) < 2 && p.invincible <= 0) {
    const a = Math.atan2(p.y - o.y, p.x - o.x);
    p.velocityX = Math.cos(a) * 13;
    p.velocityY = Math.sin(a) * 13;
    p.set('hurt');
    p.offEdge = 1;
  }
};
export const shootableObjects = (): Target[] => {
  const r: Target[] = [];
  for (const o of game.objects) {
    if (o.type === 'plank' && !o.activated)
      r.push({ x: o.catchX, y: o.catchY, z: o.z + 0.5, radius: 0.4, height: 1.2, object: o });
    if (o.type === 'bell') r.push({ x: o.x, y: o.y, z: o.z + 0.6, radius: 0.8, height: 2, object: o });
  }
  return r;
};
export const shotHitsObject = (s: Shot) => {
  for (const t of shootableObjects())
    if (Math.hypot(s.x - t.x, s.y - t.y) < t.radius + 0.3 && Math.abs(s.z - t.z - 0.3) < 1.6) {
      if (t.object.type === 'plank') dropPlank(t.object);
      else ringBell(t.object, 0);
      return true;
    }
  for (const b of game.barrels)
    if (!b.dead && Math.hypot(s.x - b.x, s.y - b.y) < 0.55 && Math.abs(s.z - b.z - 0.4) < 0.8) {
      b.fuse = 0.01;
      b.mine = 1;
      return true;
    }
  for (const p of game.props)
    if (p.breakable && !p.dead && Math.hypot(s.x - p.x, s.y - p.y) < 0.5 && s.z > p.z && s.z < p.z + 1.2) {
      breakProp(p);
      return true;
    }
  for (const f of game.foes)
    if (f.type === 'angler' && f.lying && Math.hypot(s.x - f.x, s.y - f.y) < 1 && Math.abs(s.z - f.z) < 1.4) {
      f.wake();
      return true;
    }
  return false;
};

export const stepPlank = (o: Plank, p: Player, dt: number) => {
  if (o.activated && o.progress < 1) {
    o.anim = (o.anim || 0) + dt;
    o.progress = clamp01(o.anim / 0.55);
    if (o.progress >= 1) {
      o.span.ghost = 0;
      for (const r of o.rail) r.ghost = 0;
      setPathBlocked(o, 0);
      game.sfx('plank', o.minX, o.minY, o.z);
      shakeScreen(3.4, 0.25);
      burstParticles(o.minX + 0.5, ...PL.bridge.dropped, 16, [0xba9884, 0x906e68], { speed: 3, upSpeed: 2, life: 0.6 });
      saveGame();
    }
  }
};
