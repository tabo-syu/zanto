// はしご
import { lerp, clamp01 } from '../../math/numbers';
import { game } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES } from '../../stage/places';
import { runAfter, playSequence } from '../sequence';
import { openShortcut } from './shortcuts';
import type { Player } from '../player/player';
import type { Input } from '../types';
import type { Ladder, StageObject } from '../../stage/types';
import type { Point3, Vec2 } from '../../math/vector';

// put every mechanism into the state its flag says, without ceremony
export const freeLadder = (ladder: Ladder) => {
  for (const solid of ladder.stop!) {
    solid.dead = 1;
    for (const node of solid.free!) node.blocked = 0;
  }
};

const isUsableLadder = (ladder: StageObject): ladder is Ladder => ladder.type === 'ladder' && !ladder.rolled;
export const findLadderTop = (point: Point3): Ladder | null => {
  for (const ladder of game.objects)
    if (
      isUsableLadder(ladder) &&
      ladder.hole &&
      Math.abs(point.z - ladder.topZ) < 0.5 &&
      Math.abs(point.x - ladder.x - 0.5) < (ladder.rope ? 1.5 : 1) && // half a tile beyond the hole: the well is twice as wide
      point.y > ladder.y - 0.6 &&
      point.y < ladder.y + ladder.hole + 0.5
    )
      return ladder;
  /* a hatch: from whichever side one comes, one takes the ladder */ for (const ladder of game.objects)
    if (
      isUsableLadder(ladder) &&
      Math.abs(point.x - ladder.x - 0.5) < 0.75 &&
      Math.abs(point.y - (ladder.y - 0.3)) < 0.8 &&
      Math.abs(point.z - ladder.topZ) < 0.5
    )
      return ladder;
  return null;
};
// pushing up anywhere near its foot is enough: a ladder draws you in
export const pullToLadder = (point: Point3, input: Input): Vec2 | null => {
  if (Math.sin(input.angle) > -0.6) return null;
  for (const ladder of game.objects) {
    if (!isUsableLadder(ladder) || Math.abs(point.z - ladder.bottomZ) > 0.6) continue;
    const deltaX = ladder.x + 0.5 - point.x,
      deltaY = point.y - ladder.y;
    if (deltaY > -0.3 && deltaY < 2 && Math.abs(deltaX) < 1.15 && Math.cos(input.angle) * deltaX > -0.35)
      return [deltaX, deltaY];
  }
  return null;
};
export const findLadderFoot = (point: Point3, input: Input): Ladder | null => {
  if (Math.sin(input.angle) > -0.45) return null;
  for (const ladder of game.objects)
    if (
      isUsableLadder(ladder) &&
      Math.abs(point.x - ladder.x - 0.5) < 0.7 &&
      Math.abs(point.y - (ladder.y + 0.3)) < 0.6 &&
      Math.abs(point.z - ladder.bottomZ) < 0.6
    )
      return ladder;
  return null;
};

export const useLadder = (ladder: Ladder, player: Player) => {
  player.set('kick');
  player.dir = Math.PI / 2;
  player.x = lerp(player.x, ladder.x + 0.5, 0.8);
  ladder.anim = 0;
  ladder.rolled = 2;
  freeLadder(ladder);
  game.sfx('kick', ladder.x, ladder.y, ladder.topZ);
  runAfter(0.22, () => {
    game.sfx('ladder', ladder.x, ladder.y, ladder.bottomZ);
    shakeScreen(3, 0.3);
  });
  game.cameraTarget = PLACES.firstLadder.look;
  playSequence(
    3.4,
    (time) => {
      ladder.progress = clamp01((time - 0.22) / 0.5);
      if (time > 0.74 && !ladder.hit) {
        ladder.hit = 1;
        burstParticles(ladder.x + 0.5, ladder.y + 0.4, ladder.bottomZ, 14, [0x9a92b0, 0xba9884], {
          speed: 3,
          upSpeed: 2,
          life: 0.5,
        });
        openShortcut('s1');
      }
    },
    () => {
      ladder.rolled = 0;
      ladder.progress = 1;
      game.cameraTarget = null;
    },
  );
  return;
};
