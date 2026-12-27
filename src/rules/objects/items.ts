// 落ちている物と、町の記憶、落とした火の粉
import { game, random } from '../game_state';
import { moveBody } from '../physics';
import { addEffect, addRing, burstParticles, freezeTime } from '../effects';
import { PLACES } from '../../stage/places';
import { saveGame } from '../save';
import { countMemories, ITEM, updateBelongings } from '../player/belongings';
import type { Player } from '../player/player';
import type { Input } from '../types';
import type { Item } from '../../stage/types';

export const gainSparks = (amount: number, x: number, y: number, z: number) => {
  game.player.sparks += amount;
  game.stats.sparks = (game.stats.sparks || 0) + amount;
  const orbCount = Math.min(14, (2 + amount / 12) | 0);
  for (let i = 0; i < orbCount; i++)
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
const recall = (item: Item, player: Player) => {
  const scene = game.memoryOf(item.id);
  if (!scene) return;
  game.memory = { scene, place: item, time: 0, end: scene.length + 0.6, nextNote: 0, cameraStep: 0 };
  game.flags['rem_' + item.id] = 1;
  gainSparks(120, item.x, item.y, item.z + 0.6);
  game.sfx('kindleS', item.x, item.y, item.z, scene.order % 8);
  addRing(item.x, item.y, item.z + 0.05, 5, 0xffc35e, 0.7, 3);
  burstParticles(item.x, item.y, item.z + 0.5, 26, [0xffc35e, 0xfff2bf, 0xec8a32], {
    speed: 2.6,
    upSpeed: 3,
    life: 1.1,
    gravity: -0.04,
    glow: 1,
    floor: 0,
  });
  player.set('light');
  player.velocityX = player.velocityY = 0;
  game.vib(16);
  game.stats.mem = countMemories()[0];
};

export const stepItem = (player: Player, item: Item) => {
  if (item.got || (item.after && !game.flags[item.after]) || (item.kind === 'mask' && game.memory)) return;
  if (
    Math.abs(item.z - player.z) < 0.9 &&
    Math.hypot(item.x - player.x, item.y - player.y) < (item.kind === 'mem' ? 1.95 : 1)
  ) {
    if (item.kind === 'mem') {
      if (
        game.sequence ||
        game.memory ||
        game.lock ||
        player.air ||
        !['idle', 'run'].includes(player.action) ||
        game.foes.some(
          (foe) =>
            foe.alert &&
            !foe.dead &&
            !foe.hidden &&
            Math.hypot(foe.x - player.x, foe.y - player.y) < 7 &&
            Math.abs(foe.z - player.z) < 2,
        )
      )
        return;
      item.got = 1;
      recall(item, player);
      return;
    }
    item.got = 1;
    const text = ITEM[item.kind];
    if (item.kind === 'spark') {
      gainSparks(item.amount!, item.x, item.y, item.z + 0.4);
      game.pop(text[0], '+' + item.amount, item.kind);
    } else {
      updateBelongings();
      if (item.kind === 'drop') player.drops++;
      player.velocityX = player.velocityY = 0;
      if (game.found) game.found(item.kind);
      else game.pop(text[0], text[1].split('\n')[0], item.kind);
    }
    game.sfx(item.kind === 'spark' ? 'item' : 'itemBig', item.x, item.y, item.z);
    burstParticles(
      item.x,
      item.y,
      item.z + 0.4,
      18,
      item.kind === 'spark' ? [0xffc35e, 0xfff2bf] : [0xdcfffb, 0x6ff0ec, 0xffffff],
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

export const stepMemory = (input: Input, player: Player, dt: number) => {
  // what is being remembered goes on by itself. You may walk about in it, or walk away
  if (game.memory) {
    const memory = game.memory;
    memory.time += dt;
    if (memory.time * 2 > memory.nextNote && memory.nextNote < 9)
      game.sfx('memo', memory.place.x, memory.place.y, memory.place.z, memory.nextNote++ + memory.scene.order);
    if (memory.time < 0.6 && player.action === 'light') {
      const deltaX = player.x - memory.place.x,
        deltaY = player.y - memory.place.y + 0.01,
        distance = Math.hypot(deltaX, deltaY);
      if (distance < 2.6) {
        player.velocityX = (deltaX / distance) * 2.4;
        player.velocityY = (deltaY / distance) * 2.4;
        player.guard = 1;
        moveBody(player, dt);
        player.velocityX = player.velocityY = 0;
      }
    }
    /* a step back, to see it */ if (memory.time > 0.7 && !memory.cameraStep) {
      memory.cameraStep = 1;
      game.cameraTarget = { x: memory.place.x, y: memory.place.y - 0.3, z: memory.place.z, zoom: 0.84 };
    }
    if (memory.cameraStep === 1 && (input.tilt > 0.3 || memory.time > memory.end - 0.5)) {
      memory.cameraStep = 2;
      game.cameraTarget = null;
    }
    if (
      player.dead ||
      player.action === 'hurt' ||
      Math.hypot(player.x - memory.place.x, player.y - memory.place.y) > 12
    )
      memory.end = Math.min(memory.end, memory.time + 0.7);
    if (memory.time > memory.end) {
      if (memory.cameraStep === 1) game.cameraTarget = null;
      game.memory = null;
      if (memory.place.id === PLACES.lastMemory.id) {
        burstParticles(...PLACES.lastMemory.position, 14, [0xff6a9c, 0xffc35e], {
          speed: 2,
          upSpeed: 3,
          life: 0.8,
          glow: 1,
        });
      }
      saveGame();
    }
  }
};

// 落とした火の粉に触れると取り戻す
export const stepLostSparks = (player: Player, dt: number) => {
  if (game.lost) {
    game.lost.age += dt;
    if (
      !player.dead &&
      Math.abs(game.lost.z - player.z) < 1.2 &&
      Math.hypot(game.lost.x - player.x, game.lost.y - player.y) < 0.9
    ) {
      gainSparks(game.lost.amount, game.lost.x, game.lost.y, game.lost.z + 0.4);
      game.pop('火の粉', '取り戻した +' + game.lost.amount, 'spark');
      game.sfx('regain', player.x, player.y, player.z);
      game.lost = null;
      saveGame();
    }
  }
};
