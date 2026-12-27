// 昇降機と、乗っている間に地面を切って見せる高さ
import { approach, lerp, sat } from '../../math/numbers';
import { G } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { openShortcut } from './gates';
import type { Player } from '../player/player';
import type { Lift, Shortcut } from '../../stage/types';

export const moveLift = (o: Lift, to?: number) => {
  if (o.mov) return;
  const s = o.stops;
  o.to = to ?? (Math.abs(o.z - s[0]) < 0.5 ? s[1] : s[0]);
  if (Math.abs(o.to - o.z) < 0.1) return;
  o.mov = 1;
  o.v = 0;
  G.sfx(o.id === 'well' ? 'winch' : 'liftGo', o.x0 + 1.5, o.y0 + 1.5, o.z);
};

const liftSags = (p: Player, o: Lift) => {
  if (o.id === 's4' && !G.flags.s3 && !G.flags.s4) {
    const on = !p.air && Math.abs(p.z - o.z) < 0.3 && p.x > o.x0 && p.x < o.x1 + 1 && p.y > o.y0 && p.y < o.y1 + 1;
    if (on && !o.was) {
      G.sfx('chain', o.x0 + 1.5, o.y0, 1);
      shakeScreen(1.6, 0.14);
      for (const x of [o.x0 + 0.3, o.x1 + 0.7])
        burstParticles(x, o.y0 + 0.2, 3.5, 5, [0x8c87a4, 0x6b6686], { sp: 0.6, up: 0.2, life: 0.7 });
    }
    o.was = on;
  } // it gives a little under your feet: something could move this
};

const liftMoves = (p: Player, o: Lift, dt: number) => {
  if (o.mov && o.to !== undefined) {
    const to = o.to,
      d = Math.abs(to - o.z);
    const near = Math.abs(p.z - o.z) < 0.5 && p.x > o.x0 && p.x < o.x1 + 1 && p.y > o.y0 && p.y < o.y1 + 1,
      vm = near ? (o.id === 'well' ? 3.6 : 4.2) : 8.5;
    const under =
      to < o.z &&
      p.x > o.x0 - 0.3 &&
      p.x < o.x1 + 1.3 &&
      p.y > o.y0 - 0.3 &&
      p.y < o.y1 + 1.3 &&
      p.z < o.z - 0.35 &&
      p.z > o.z - 2.6;
    o.v = under ? 0 : Math.min(o.v! + dt * (near ? 2.6 : 12), vm, 0.35 + d * 2.2);
    o.z = approach(o.z, to, o.v * dt);
    o.sp.a = o.z - 0.3;
    o.sp.b = o.z;
    o.hum = (o.hum || 0) - dt;
    if (o.hum < 0) {
      o.hum = 0.34 / Math.max(0.4, o.v / vm);
      G.sfx('ratchet', o.x0 + 1.5, o.y0 + 1.5, o.z);
    }
    const on = Math.abs(p.z - o.z) < 0.5 && p.x > o.x0 && p.x < o.x1 + 1 && p.y > o.y0 && p.y < o.y1 + 1;
    if (o.id === 'well' && !on && G.slice && !G.sliceUp) G.slice = null;
    if (o.id === 'well' && on) {
      G.slice = { z: o.z, up: to > o.z };
      if (!G.flags.s2 && o.z > -1.2) {
        openShortcut('s2');
      }
    }
    if (o.id === 's4' && on && !G.grooves.s4 && o.z < 3) openShortcut('s4');
    if (o.z === to) {
      o.mov = 0;
      if (near) shakeScreen(2.6, 0.22);
      G.sfx('liftStop', o.x0 + 1.5, o.y0 + 1.5, o.z);
      if (G.slice) {
        if (o.to < -1) G.slice = null;
        else G.sliceUp = 1;
      }
    }
  }
};

const liftComesToYou = (p: Player, o: Lift, dt: number) => {
  // the platform comes to meet you: no waiting, no open shaft next to the lamp
  if (o.active && !o.mov && !p.dead) {
    const cx = (o.x0 + o.x1 + 1) / 2,
      cy = (o.y0 + o.y1 + 1) / 2;
    const st = o.stops.find((s) => Math.abs(p.z - s) < 0.8);
    if (st !== undefined && Math.abs(st - o.z) > 1 && Math.hypot(p.x - cx, p.y - cy) < 17) {
      o.callT = (o.callT || 0) + dt;
      if (o.callT > 0.3) {
        o.callT = 0;
        moveLift(o, st);
      }
    } else o.callT = 0;
  }
};

export const stepLift = (o: Lift, p: Player, dt: number) => {
  liftSags(p, o);
  if (o.rise) {
    o.z = approach(o.z, o.stops[1], dt * lerp(2, 5, sat(o.z / 6)));
    o.sp.a = o.z - 0.3;
    o.sp.b = o.z;
    if (o.z >= o.stops[1]) o.rise = 0;
  }
  liftMoves(p, o, dt);
  liftComesToYou(p, o, dt);
};

// 井戸や長いはしごで、地面の断面を見せる高さ
export const stepSlice = (p: Player, dt: number) => {
  // slab hoisted by the gate, slice after the well ride
  // the long ladder: while you climb the rock is cut at your own height, and all that the shaft passes slides by
  if (p.act === 'climb' && p.lad && p.lad.slice && p.z > PL.longLadder.z0 && p.z < PL.longLadder.z1)
    G.slice = { z: p.z, lad: 1 };
  else if (G.slice && G.slice.lad) G.slice = null;
  if (G.sliceUp && G.slice) {
    G.slice.z += dt * lerp(4, 16, sat(G.slice.z / 14));
    if (G.slice.z > PL.aboveAll) {
      G.slice = null;
      G.sliceUp = 0;
    }
  } else if (G.slice && !G.slice.lad && !G.ob.well.mov) {
    if (G.ob.well.z < -1) G.slice = null;
    else G.sliceUp = 1;
  }
  for (const k of Object.keys(G.grooves) as Shortcut[]) {
    const v = G.grooves[k]!;
    if (v < 1) G.grooves[k] = Math.min(1, v + dt * 0.55);
  }
};
