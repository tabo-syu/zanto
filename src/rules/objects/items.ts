// 落ちている物と、町の記憶、落とした火の粉
import { game, random } from '../game_state';
import { moveBody } from '../physics';
import { addEffect, addRing, burstParticles, freezeTime } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { saveGame } from '../save';
import { countMemories, ITEM, updateBelongings } from '../player/belongings';
import type { Player } from '../player/player';
import type { Input } from '../types';
import type { Item } from '../../stage/types';

export const gainSparks = (n: number, x: number, y: number, z: number) => {
  game.player.sparks += n;
  game.stats.sparks = (game.stats.sparks || 0) + n;
  const k = Math.min(14, (2 + n / 12) | 0);
  for (let i = 0; i < k; i++)
    addEffect({
      kind: 'orb',
      x,
      y,
      z,
      velocityX: (random() - 0.5) * 5,
      velocityY: (random() - 0.5) * 5,
      velocityZ: 2 + random() * 3,
      life: 0.55 + random() * 0.35,
    });
  game.gainTime = 0.5;
};

// touching what is left of a moment: it goes on where it stopped, and leaves a little warmth
const recall = (i: Item, p: Player) => {
  const m = game.memoryOf(i.id);
  if (!m) return;
  game.memory = { scene: m, place: i, time: 0, end: m.length + 0.6, nextNote: 0, cameraStep: 0 };
  game.flags['rem_' + i.id] = 1;
  gainSparks(120, i.x, i.y, i.z + 0.6);
  game.sfx('kindleS', i.x, i.y, i.z, m.order % 8);
  addRing(i.x, i.y, i.z + 0.05, 5, 0xffc35e, 0.7, 3);
  burstParticles(i.x, i.y, i.z + 0.5, 26, [0xffc35e, 0xfff2bf, 0xec8a32], {
    speed: 2.6,
    upSpeed: 3,
    life: 1.1,
    gravity: -0.04,
    glow: 1,
    floor: 0,
  });
  p.set('light');
  p.velocityX = p.velocityY = 0;
  game.vib(16);
  game.stats.mem = countMemories()[0];
};

export const stepItem = (p: Player, i: Item) => {
  if (i.got || (i.after && !game.flags[i.after]) || (i.kind === 'mask' && game.memory)) return;
  if (Math.abs(i.z - p.z) < 0.9 && Math.hypot(i.x - p.x, i.y - p.y) < (i.kind === 'mem' ? 1.95 : 1)) {
    if (i.kind === 'mem') {
      if (
        game.sequence ||
        game.memory ||
        game.lock ||
        p.air ||
        !['idle', 'run'].includes(p.action) ||
        game.foes.some(
          (f) => f.alert && !f.dead && !f.hidden && Math.hypot(f.x - p.x, f.y - p.y) < 7 && Math.abs(f.z - p.z) < 2,
        )
      )
        return;
      i.got = 1;
      recall(i, p);
      return;
    }
    i.got = 1;
    const d = ITEM[i.kind];
    if (i.kind === 'spark') {
      gainSparks(i.amount!, i.x, i.y, i.z + 0.4);
      game.pop(d[0], '+' + i.amount, i.kind);
    } else {
      updateBelongings();
      if (i.kind === 'drop') p.drops++;
      p.velocityX = p.velocityY = 0;
      if (game.found) game.found(i.kind);
      else game.pop(d[0], d[1].split('\n')[0], i.kind);
    }
    game.sfx(i.kind === 'spark' ? 'item' : 'itemBig', i.x, i.y, i.z);
    burstParticles(
      i.x,
      i.y,
      i.z + 0.4,
      18,
      i.kind === 'spark' ? [0xffc35e, 0xfff2bf] : [0xdcfffb, 0x6ff0ec, 0xffffff],
      {
        speed: 2.4,
        upSpeed: 5,
        life: 0.7,
        glow: 1,
        gravity: 0.3,
      },
    );
    freezeTime(0.05);
    saveGame();
  }
};

export const stepMemo = (I: Input, p: Player, dt: number) => {
  // what is being remembered goes on by itself. You may walk about in it, or walk away
  if (game.memory) {
    const M = game.memory;
    M.time += dt;
    if (M.time * 2 > M.nextNote && M.nextNote < 9)
      game.sfx('memo', M.place.x, M.place.y, M.place.z, M.nextNote++ + M.scene.order);
    if (M.time < 0.6 && p.action === 'light') {
      const dx = p.x - M.place.x,
        dy = p.y - M.place.y + 0.01,
        d = Math.hypot(dx, dy);
      if (d < 2.6) {
        p.velocityX = (dx / d) * 2.4;
        p.velocityY = (dy / d) * 2.4;
        p.guard = 1;
        moveBody(p, dt);
        p.velocityX = p.velocityY = 0;
      }
    }
    /* a step back, to see it */ if (M.time > 0.7 && !M.cameraStep) {
      M.cameraStep = 1;
      game.cameraTarget = { x: M.place.x, y: M.place.y - 0.3, z: M.place.z, zoom: 0.84 };
    }
    if (M.cameraStep === 1 && (I.tilt > 0.3 || M.time > M.end - 0.5)) {
      M.cameraStep = 2;
      game.cameraTarget = null;
    }
    if (p.dead || p.action === 'hurt' || Math.hypot(p.x - M.place.x, p.y - M.place.y) > 12)
      M.end = Math.min(M.end, M.time + 0.7);
    if (M.time > M.end) {
      if (M.cameraStep === 1) game.cameraTarget = null;
      game.memory = null;
      if (M.place.id === PL.lastMemory.id) {
        burstParticles(...PL.lastMemory.at, 14, [0xff6a9c, 0xffc35e], { speed: 2, upSpeed: 3, life: 0.8, glow: 1 });
      }
      saveGame();
    }
  }
};

// 落とした火の粉に触れると取り戻す
export const stepLost = (p: Player, dt: number) => {
  if (game.lost) {
    game.lost.age += dt;
    if (!p.dead && Math.abs(game.lost.z - p.z) < 1.2 && Math.hypot(game.lost.x - p.x, game.lost.y - p.y) < 0.9) {
      gainSparks(game.lost.amount, game.lost.x, game.lost.y, game.lost.z + 0.4);
      game.pop('火の粉', '取り戻した +' + game.lost.amount, 'spark');
      game.sfx('regain', p.x, p.y, p.z);
      game.lost = null;
      saveGame();
    }
  }
};
