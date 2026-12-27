// 斬る、撃つ、爆風で壊れる物と、鳴る物
import { angDiff, sat } from '../../math/numbers';
import { G, rnd } from '../game_state';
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
  if (p.node) p.node.block = 0;
  p.solid!.dead = 1;
  const jar = p.name.startsWith('jar');
  G.sfx(jar ? 'jar' : 'crate', p.x, p.y, p.z);
  burstParticles(p.x, p.y, p.z + 0.5, 16, CR[p.name] || CR.crate, { sp: 4.5, up: 4, life: 0.8, size: 2 });
  if (jar) gainSparks(4 + ((rnd() * 6) | 0), p.x, p.y, p.z + 0.5);
}; // a jar always holds a few sparks, a crate never does: worth learning
export const breakPropsAround = (x: number, y: number, z: number, r: number) => {
  for (const p of G.props)
    if (p.brk && !p.dead && Math.abs(p.z - z) < 1.4 && Math.hypot(p.x - x, p.y - y) < r + 0.4) breakProp(p);
  for (const b of G.barrels)
    if (!b.dead && Math.abs(b.z - z) < 1.4 && Math.hypot(b.x - x, b.y - y) < r + 0.4 && !b.boom) {
      b.boom = 0.08 + rnd() * 0.1;
    }
};
export const breakWallsAround = (x: number, y: number, z: number, r: number) => {
  for (const o of G.objs)
    if (o.t === 'crackwall' && !o.on && Math.abs(z - o.z0) < 3 && Math.hypot(x - o.x0 - 0.5, y - o.y - 0.5) < r + 1.2) {
      o.on = 1;
      o.k = 1;
      o.sp.ghost = 1;
      setPathBlocked(o, 0);
      G.flags[o.flag] = 1;
      G.sfx('wallbreak', o.x0, o.y, o.z0);
      shakeScreen(4, 0.3);
      for (let i = 0; i < 3; i++)
        burstParticles(o.x0 + 0.5, o.y + 0.8, o.z0 + 0.6 + i * 0.7, 14, [0x6b6686, 0x4a4564, 0x8c87a4], {
          sp: 4,
          up: 3,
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
      (d < 0.7 || Math.abs(angDiff(p.dir, Math.atan2(dy, dx))) < m.half + 0.3)
    );
  };
  for (const q of G.props)
    if (
      q.brk &&
      !q.dead &&
      inArc(q.x, q.y, q.z, 0.2) &&
      (Math.hypot(q.x - p.x, q.y - p.y) < 0.8 || G.geo.los(p.x, p.y, p.z + 0.7, q.x, q.y, q.z + 0.7))
    ) {
      breakProp(q);
      freezeTime(0.022);
      shakeScreen(1.2, 0.1);
    }
  for (const b of G.barrels)
    if (!b.dead && !set.has(b) && inArc(b.x, b.y, b.z, 0.3)) {
      set.add(b);
      b.still = 0;
      b.burn = 1;
      b.mine = 1;
      b.vx = Math.cos(p.dir) * 7.5;
      b.vy = Math.sin(p.dir) * 7.5;
      G.sfx('barrel', b.x, b.y, b.z);
      freezeTime(0.04);
      shakeScreen(2, 0.12);
    }
  for (const o of G.objs) {
    if (o.t === 'crackwall' && !o.on && inArc(o.x0 + 0.5, o.y + 1, o.z0, 0.4)) {
      if (big) breakWallsAround(o.x0 + 0.5, o.y + 0.5, o.z0, 1);
      else if (!set.has(o)) {
        set.add(o);
        G.sfx('crackhit', o.x0, o.y, o.z0);
        burstParticles(o.x0 + 0.5, o.y + 1.1, o.z0 + 1, 8, [0x6b6686, 0x8c87a4], { sp: 3, up: 2, life: 0.5 });
        o.hp = (o.hp ?? 3) - 1;
        if (o.hp <= 0) breakWallsAround(o.x0 + 0.5, o.y + 0.5, o.z0, 1);
      }
    }
    if (o.t === 'plank' && !o.on && inArc(o.hx, o.hy, o.z, 0.3)) dropPlank(o);
    if (o.t === 'bell' && !set.has(o) && inArc(o.x, o.y, o.z, 1.2)) {
      set.add(o);
      ringBell(o, big);
    }
  }
};
const dropPlank = (o: Plank) => {
  o.on = 1;
  G.flags[o.flag] = 1;
  o.anim = 0;
  G.sfx('chain', o.hx, o.hy, o.z);
  burstParticles(o.hx, o.hy, o.z + 1.2, 10, [0x6ff0ec, 0xffffff], { sp: 4, up: 2, life: 0.3, em: 1 });
  G.say('跳ね橋が 下りた', 2.2);
  if (Math.hypot(G.player.x - o.hx, G.player.y - o.hy) > 5 && !G.seq) {
    const c = { x: (o.x0 + o.hx) / 2, y: o.hy, z: o.z, k: 1 };
    playSequence(
      1.7,
      (t) => {
        G.camTo = t > 0.05 && t < 1.2 ? c : null;
      },
      () => {
        G.camTo = null;
      },
      { free: 1 },
    );
  }
};
const ringBell = (o: Bell, big: Flag) => {
  o.sw = 1;
  if (!big || o.cd > 0) {
    G.sfx('bellS', o.x, o.y, o.z);
    return;
  }
  o.cd = 3;
  G.sfx(o.fallen ? 'bellC' : 'bell', o.x, o.y, o.z);
  if (o.fallen)
    burstParticles(o.x, o.y + 0.3, o.z + 0.2, 22, [0x9a92b0, 0xba9884, 0x62b697], { sp: 5, up: 3, life: 0.7, size: 2 });
  shakeScreen(6, 0.5);
  addRing(o.x, o.y, o.z + 0.2, 9, 0xe8cf92, 0.5, 5);
  addRing(o.x, o.y, o.z + 0.2, 6, 0xfff2bf, 0.4, 3);
  for (const f of G.foes)
    if (!f.dead && Math.abs(f.z - o.z) < 2 && Math.hypot(f.x - o.x, f.y - o.y) < 9.5)
      f.hurt(12, Math.atan2(f.y - o.y, f.x - o.x), { push: 15, heavy: 1, big: 1, kind: 'bell' });
  const p = G.player;
  if (Math.abs(p.z - o.z) < 2 && p.inv <= 0) {
    const a = Math.atan2(p.y - o.y, p.x - o.x);
    p.vx = Math.cos(a) * 13;
    p.vy = Math.sin(a) * 13;
    p.set('hurt');
    p.offEdge = 1;
  }
};
export const shootableObjects = (): Target[] => {
  const r = [];
  for (const o of G.objs) {
    if (o.t === 'plank' && !o.on) r.push({ x: o.hx, y: o.hy, z: o.z + 0.5, r: 0.4, h: 1.2, obj: o });
    if (o.t === 'bell') r.push({ x: o.x, y: o.y, z: o.z + 0.6, r: 0.8, h: 2, obj: o });
  }
  return r;
};
export const shotHitsObject = (s: Shot) => {
  for (const t of shootableObjects())
    if (Math.hypot(s.x - t.x, s.y - t.y) < t.r + 0.3 && Math.abs(s.z - t.z - 0.3) < 1.6) {
      if (t.obj.t === 'plank') dropPlank(t.obj);
      else ringBell(t.obj, 0);
      return true;
    }
  for (const b of G.barrels)
    if (!b.dead && Math.hypot(s.x - b.x, s.y - b.y) < 0.55 && Math.abs(s.z - b.z - 0.4) < 0.8) {
      b.boom = 0.01;
      b.mine = 1;
      return true;
    }
  for (const p of G.props)
    if (p.brk && !p.dead && Math.hypot(s.x - p.x, s.y - p.y) < 0.5 && s.z > p.z && s.z < p.z + 1.2) {
      breakProp(p);
      return true;
    }
  for (const f of G.foes)
    if (f.type === 'angler' && f.lying && Math.hypot(s.x - f.x, s.y - f.y) < 1 && Math.abs(s.z - f.z) < 1.4) {
      f.wake();
      return true;
    }
  return false;
};

export const stepPlank = (o: Plank, p: Player, dt: number) => {
  if (o.on && o.k < 1) {
    o.anim = (o.anim || 0) + dt;
    o.k = sat(o.anim / 0.55);
    if (o.k >= 1) {
      o.sp.ghost = 0;
      for (const r of o.rail) r.ghost = 0;
      setPathBlocked(o, 0);
      G.sfx('plank', o.x0, o.y0, o.z);
      shakeScreen(3.4, 0.25);
      burstParticles(o.x0 + 0.5, ...PL.bridge.dropped, 16, [0xba9884, 0x906e68], { sp: 3, up: 2, life: 0.6 });
      saveGame();
    }
  }
};
