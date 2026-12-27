// 昇降機と、乗っている間に地面を切って見せる高さ
import { approach, lerp, clamp01 } from '../../math/numbers';
import { game } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { openShortcut } from './gates';
import type { Player } from '../player/player';
import type { Lift, Shortcut } from '../../stage/types';

export const moveLift = (o: Lift, to?: number) => {
  if (o.moving) return;
  const s = o.stops;
  o.targetZ = to ?? (Math.abs(o.z - s[0]) < 0.5 ? s[1] : s[0]);
  if (Math.abs(o.targetZ - o.z) < 0.1) return;
  o.moving = 1;
  o.speed = 0;
  game.sfx(o.id === 'well' ? 'winch' : 'liftGo', o.minX + 1.5, o.minY + 1.5, o.z);
};

const liftSags = (p: Player, o: Lift) => {
  if (o.id === 's4' && !game.flags.s3 && !game.flags.s4) {
    const on =
      !p.air && Math.abs(p.z - o.z) < 0.3 && p.x > o.minX && p.x < o.maxX + 1 && p.y > o.minY && p.y < o.maxY + 1;
    if (on && !o.wasOccupied) {
      game.sfx('chain', o.minX + 1.5, o.minY, 1);
      shakeScreen(1.6, 0.14);
      for (const x of [o.minX + 0.3, o.maxX + 0.7])
        burstParticles(x, o.minY + 0.2, 3.5, 5, [0x8c87a4, 0x6b6686], { speed: 0.6, upSpeed: 0.2, life: 0.7 });
    }
    o.wasOccupied = on;
  } // it gives a little under your feet: something could move this
};

const liftMoves = (p: Player, o: Lift, dt: number) => {
  if (o.moving && o.targetZ !== undefined) {
    const to = o.targetZ,
      d = Math.abs(to - o.z);
    const near = Math.abs(p.z - o.z) < 0.5 && p.x > o.minX && p.x < o.maxX + 1 && p.y > o.minY && p.y < o.maxY + 1,
      vm = near ? (o.id === 'well' ? 3.6 : 4.2) : 8.5;
    const under =
      to < o.z &&
      p.x > o.minX - 0.3 &&
      p.x < o.maxX + 1.3 &&
      p.y > o.minY - 0.3 &&
      p.y < o.maxY + 1.3 &&
      p.z < o.z - 0.35 &&
      p.z > o.z - 2.6;
    o.speed = under ? 0 : Math.min(o.speed! + dt * (near ? 2.6 : 12), vm, 0.35 + d * 2.2);
    o.z = approach(o.z, to, o.speed * dt);
    o.span.bottom = o.z - 0.3;
    o.span.top = o.z;
    o.ratchetTime = (o.ratchetTime || 0) - dt;
    if (o.ratchetTime < 0) {
      o.ratchetTime = 0.34 / Math.max(0.4, o.speed / vm);
      game.sfx('ratchet', o.minX + 1.5, o.minY + 1.5, o.z);
    }
    const on = Math.abs(p.z - o.z) < 0.5 && p.x > o.minX && p.x < o.maxX + 1 && p.y > o.minY && p.y < o.maxY + 1;
    if (o.id === 'well' && !on && game.slice && !game.sliceUp) game.slice = null;
    if (o.id === 'well' && on) {
      game.slice = { z: o.z, rising: to > o.z };
      if (!game.flags.s2 && o.z > -1.2) {
        openShortcut('s2');
      }
    }
    if (o.id === 's4' && on && !game.grooves.s4 && o.z < 3) openShortcut('s4');
    if (o.z === to) {
      o.moving = 0;
      if (near) shakeScreen(2.6, 0.22);
      game.sfx('liftStop', o.minX + 1.5, o.minY + 1.5, o.z);
      if (game.slice) {
        if (o.targetZ < -1) game.slice = null;
        else game.sliceUp = 1;
      }
    }
  }
};

const liftComesToYou = (p: Player, o: Lift, dt: number) => {
  // the platform comes to meet you: no waiting, no open shaft next to the lamp
  if (o.active && !o.moving && !p.dead) {
    const cx = (o.minX + o.maxX + 1) / 2,
      cy = (o.minY + o.maxY + 1) / 2;
    const st = o.stops.find((s) => Math.abs(p.z - s) < 0.8);
    if (st !== undefined && Math.abs(st - o.z) > 1 && Math.hypot(p.x - cx, p.y - cy) < 17) {
      o.callTime = (o.callTime || 0) + dt;
      if (o.callTime > 0.3) {
        o.callTime = 0;
        moveLift(o, st);
      }
    } else o.callTime = 0;
  }
};

export const stepLift = (o: Lift, p: Player, dt: number) => {
  liftSags(p, o);
  if (o.rising) {
    o.z = approach(o.z, o.stops[1], dt * lerp(2, 5, clamp01(o.z / 6)));
    o.span.bottom = o.z - 0.3;
    o.span.top = o.z;
    if (o.z >= o.stops[1]) o.rising = 0;
  }
  liftMoves(p, o, dt);
  liftComesToYou(p, o, dt);
};

// 井戸や長いはしごで、地面の断面を見せる高さ
export const stepSlice = (p: Player, dt: number) => {
  // slab hoisted by the gate, slice after the well ride
  // the long ladder: while you climb the rock is cut at your own height, and all that the shaft passes slides by
  if (p.action === 'climb' && p.ladder && p.ladder.slice && p.z > PL.longLadder.startZ && p.z < PL.longLadder.endZ)
    game.slice = { z: p.z, onLadder: 1 };
  else if (game.slice && game.slice.onLadder) game.slice = null;
  if (game.sliceUp && game.slice) {
    game.slice.z += dt * lerp(4, 16, clamp01(game.slice.z / 14));
    if (game.slice.z > PL.aboveAll) {
      game.slice = null;
      game.sliceUp = 0;
    }
  } else if (game.slice && !game.slice.onLadder && !game.objectById.well.moving) {
    if (game.objectById.well.z < -1) game.slice = null;
    else game.sliceUp = 1;
  }
  for (const k of Object.keys(game.grooves) as Shortcut[]) {
    const v = game.grooves[k]!;
    if (v < 1) game.grooves[k] = Math.min(1, v + dt * 0.55);
  }
};
