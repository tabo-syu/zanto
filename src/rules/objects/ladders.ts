// はしご
import { lerp, sat } from '../../math/numbers';
import { G } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { runAfter, playSequence } from '../sequence';
import { openShortcut } from './gates';
import type { Player } from '../player/player';
import type { Input } from '../types';
import type { Ladder, Obj } from '../../stage/types';
import type { XYZ, Vec2 } from '../../math/vector';

// put every mechanism into the state its flag says, without ceremony
export const unstop = (o: Ladder) => {
  for (const q of o.stop!) {
    q.dead = 1;
    for (const n of q.free!) n.block = 0;
  }
};

const ladOk = (l: Obj): l is Ladder => l.t === 'ladder' && !l.rolled;
export const findLadderTop = (p: XYZ): Ladder | null => {
  for (const l of G.objs)
    if (
      ladOk(l) &&
      l.hole &&
      Math.abs(p.z - l.z1) < 0.5 &&
      p.x > l.x - 0.5 &&
      p.x < l.x + 1.5 &&
      p.y > l.y - 0.6 &&
      p.y < l.y + l.hole + 0.5
    )
      return l;
  /* a hatch: from whichever side one comes, one takes the ladder */ for (const l of G.objs)
    if (ladOk(l) && Math.abs(p.x - l.x - 0.5) < 0.75 && Math.abs(p.y - (l.y - 0.3)) < 0.8 && Math.abs(p.z - l.z1) < 0.5)
      return l;
  return null;
};
// pushing up anywhere near its foot is enough: a ladder draws you in
export const pullToLadder = (p: XYZ, I: Input): Vec2 | null => {
  if (Math.sin(I.ang) > -0.6) return null;
  for (const l of G.objs) {
    if (!ladOk(l) || Math.abs(p.z - l.z0) > 0.6) continue;
    const dx = l.x + 0.5 - p.x,
      dy = p.y - l.y;
    if (dy > -0.3 && dy < 2 && Math.abs(dx) < 1.15 && Math.cos(I.ang) * dx > -0.35) return [dx, dy];
  }
  return null;
};
export const findLadderFoot = (p: XYZ, I: Input): Ladder | null => {
  if (Math.sin(I.ang) > -0.45) return null;
  for (const l of G.objs)
    if (ladOk(l) && Math.abs(p.x - l.x - 0.5) < 0.7 && Math.abs(p.y - (l.y + 0.3)) < 0.6 && Math.abs(p.z - l.z0) < 0.6)
      return l;
  return null;
};

export const useLadder = (o: Ladder, p: Player) => {
  p.set('kick');
  p.dir = Math.PI / 2;
  p.x = lerp(p.x, o.x + 0.5, 0.8);
  o.anim = 0;
  o.rolled = 2;
  unstop(o);
  G.sfx('kick', o.x, o.y, o.z1);
  runAfter(0.22, () => {
    G.sfx('ladder', o.x, o.y, o.z0);
    shakeScreen(3, 0.3);
  });
  G.camTo = PL.firstLadder.look;
  playSequence(
    3.4,
    (t) => {
      o.k = sat((t - 0.22) / 0.5);
      if (t > 0.74 && !o.hit) {
        o.hit = 1;
        burstParticles(o.x + 0.5, o.y + 0.4, o.z0, 14, [0x9a92b0, 0xba9884], { sp: 3, up: 2, life: 0.5 });
        openShortcut('s1');
      }
    },
    () => {
      o.rolled = 0;
      o.k = 1;
      G.camTo = null;
    },
  );
  return;
};
