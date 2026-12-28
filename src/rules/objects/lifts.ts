// 昇降機と、乗っている間に地面を切って見せる高さ
import { approach, lerp, clamp01 } from '../../math/numbers';
import { game } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES } from '../../stage/places';
import { openShortcut } from './shortcuts';
import type { Player } from '../player/player';
import type { Lift, Shortcut } from '../../stage/types';

const isOnLift = (player: Player, lift: Lift) =>
  Math.abs(player.z - lift.z) < 0.5 &&
  player.x > lift.minX &&
  player.x < lift.maxX + 1 &&
  player.y > lift.minY &&
  player.y < lift.maxY + 1;

/** 使うと向かう高さ。上がる時は、いちばん上まで止まらない。下りる時は、1 つずつ止まる */
export const nextStop = (lift: Lift) => {
  const { stops } = lift,
    top = stops.length - 1,
    here = stops.findIndex((stop) => Math.abs(lift.z - stop) < 0.5);
  return stops[here > 0 && (here === top || lift.goesDown) ? here - 1 : top];
};

export const moveLift = (lift: Lift, targetZ = nextStop(lift)) => {
  if (lift.moving) return;
  lift.targetZ = targetZ;
  if (Math.abs(lift.targetZ - lift.z) < 0.1) return;
  lift.moving = 1;
  lift.speed = 0;
  game.sfx(lift.id === 'well' ? 'winch' : 'liftGo', lift.minX + 1.5, lift.minY + 1.5, lift.z);
};

/** 主人公が灯籠へ戻った時、昇降機も町の高さへ戻す。灯籠の近くに、深い穴を開けたままにしない */
export const returnLifts = () => {
  for (const lift of [game.objectById.well, game.objectById.s4]) {
    if (lift.id === 's4' && game.flags.s3 && !game.flags.s4) lift.z = lift.stops[1];
    else if (lift.active)
      lift.z = lift.stops.reduce((nearest, stop) => (Math.abs(nearest) < Math.abs(stop) ? nearest : stop));
    lift.moving = 0;
    lift.rising = 0;
    lift.span.bottom = lift.z - 0.3;
    lift.span.top = lift.z;
  }
};

const liftSags = (player: Player, lift: Lift) => {
  if (lift.id === 's4' && !game.flags.s3 && !game.flags.s4) {
    const isOn =
      !player.air &&
      Math.abs(player.z - lift.z) < 0.3 &&
      player.x > lift.minX &&
      player.x < lift.maxX + 1 &&
      player.y > lift.minY &&
      player.y < lift.maxY + 1;
    if (isOn && !lift.wasOccupied) {
      game.sfx('chain', lift.minX + 1.5, lift.minY, 1);
      shakeScreen(1.6, 0.14);
      for (const x of [lift.minX + 0.3, lift.maxX + 0.7])
        burstParticles(x, lift.minY + 0.2, 3.5, 5, [0x8c87a4, 0x6b6686], { speed: 0.6, upSpeed: 0.2, life: 0.7 });
    }
    lift.wasOccupied = isOn;
  } // it gives a little under your feet: something could move this
};

const liftMoves = (player: Player, lift: Lift, dt: number) => {
  if (lift.moving && lift.targetZ !== undefined) {
    const targetZ = lift.targetZ,
      distance = Math.abs(targetZ - lift.z);
    const near = isOnLift(player, lift),
      isGoingDown = targetZ < lift.z,
      // nothing is to be seen on the long way between the river and the graves
      ridingSpeed = lift.id === 'well' ? lerp(3.6, 6.4, clamp01((PLACES.river - lift.z) / 2)) : 4.2,
      maxSpeed = near ? ridingSpeed : 8.5;
    const under =
      isGoingDown &&
      player.x > lift.minX - 0.3 &&
      player.x < lift.maxX + 1.3 &&
      player.y > lift.minY - 0.3 &&
      player.y < lift.maxY + 1.3 &&
      player.z < lift.z - 0.35 &&
      player.z > lift.z - 2.6;
    lift.speed = under ? 0 : Math.min(lift.speed! + dt * (near ? 2.6 : 12), maxSpeed, 0.35 + distance * 2.2);
    lift.z = approach(lift.z, targetZ, lift.speed * dt);
    lift.span.bottom = lift.z - 0.3;
    lift.span.top = lift.z;
    lift.ratchetTime = (lift.ratchetTime || 0) - dt;
    if (lift.ratchetTime < 0) {
      lift.ratchetTime = 0.34 / Math.max(0.4, lift.speed / maxSpeed);
      game.sfx('ratchet', lift.minX + 1.5, lift.minY + 1.5, lift.z);
    }
    const isOn = isOnLift(player, lift);
    if (lift.id === 'well' && !isOn && game.slice && !game.sliceUp) game.slice = null;
    if (lift.id === 'well' && isOn) {
      game.slice = { z: lift.z, rising: targetZ > lift.z };
      if (!game.flags.s2 && lift.z > -1.2) {
        openShortcut('s2');
      }
    }
    if (lift.id === 's4' && isOn && !game.grooves.s4 && lift.z < 3) openShortcut('s4');
    if (lift.z === targetZ) {
      lift.moving = 0;
      lift.goesDown = isOn && isGoingDown;
      if (near) shakeScreen(2.6, 0.22);
      game.sfx('liftStop', lift.minX + 1.5, lift.minY + 1.5, lift.z);
      if (game.slice) {
        if (lift.targetZ < -1) game.slice = null;
        else game.sliceUp = 1;
      }
    }
  }
};

const liftComesToYou = (player: Player, lift: Lift, dt: number) => {
  // the platform comes to meet you: no waiting, no open shaft next to the lamp
  if (lift.active && !lift.moving && !player.dead) {
    const centerX = (lift.minX + lift.maxX + 1) / 2,
      centerY = (lift.minY + lift.maxY + 1) / 2;
    const stop = lift.stops.find((stop) => Math.abs(player.z - stop) < 0.8);
    if (stop !== undefined && Math.abs(stop - lift.z) > 1 && Math.hypot(player.x - centerX, player.y - centerY) < 17) {
      lift.callTime = (lift.callTime || 0) + dt;
      if (lift.callTime > 0.3) {
        lift.callTime = 0;
        moveLift(lift, stop);
      }
    } else lift.callTime = 0;
  }
};

export const stepLift = (lift: Lift, player: Player, dt: number) => {
  liftSags(player, lift);
  if (lift.rising) {
    lift.z = approach(lift.z, lift.stops[1], dt * lerp(2, 5, clamp01(lift.z / 6)));
    lift.span.bottom = lift.z - 0.3;
    lift.span.top = lift.z;
    if (lift.z >= lift.stops[1]) lift.rising = 0;
  }
  liftMoves(player, lift, dt);
  if (!isOnLift(player, lift)) lift.goesDown = false;
  liftComesToYou(player, lift, dt);
};

// 井戸や長いはしごで、地面の断面を見せる高さ
export const stepSlice = (player: Player, dt: number) => {
  // slab hoisted by the gate, slice after the well ride
  // the long ladder and the rope of the well: while you climb the rock is cut at your own height, and all that the shaft passes slides by. So it does for whoever falls down the well
  const rope = game.objectById.wellrope,
    isInWell =
      player.x > rope.x - 0.5 && player.x < rope.x + 1.5 && player.y > rope.y && player.y < rope.y + rope.hole!,
    way = player.action === 'climb' ? player.ladder : player.air && isInWell ? rope : null;
  if (way?.slice && player.z > way.bottomZ + PLACES.longLadder.aboveFoot && player.z < PLACES.longLadder.endZ)
    game.slice = { z: player.z, onLadder: 1 };
  else if (game.slice && game.slice.onLadder) game.slice = null;
  if (game.sliceUp && game.slice) {
    game.slice.z += dt * lerp(4, 16, clamp01(game.slice.z / 14));
    if (game.slice.z > PLACES.aboveAll) {
      game.slice = null;
      game.sliceUp = 0;
    }
  } else if (game.slice && !game.slice.onLadder && !game.objectById.well.moving) {
    if (game.objectById.well.z < -1) game.slice = null;
    else game.sliceUp = 1;
  }
  for (const shortcut of Object.keys(game.grooves) as Shortcut[]) {
    const progress = game.grooves[shortcut]!;
    if (progress < 1) game.grooves[shortcut] = Math.min(1, progress + dt * 0.55);
  }
};
