// 灯籠と道の明かり、火がつく物
import { game, random } from '../game_state';
import { burstParticles, addRing, shakeScreen } from '../effects';
import { makeFoe, spawnFoes } from '../foes/foes';
import { saveGame } from '../save';
import { runAfter, playSequence } from '../sequence';
import { setPathBlocked, markTerrainChanged } from './walls';
import { lightOldLanternsAt } from './old_lanterns';
import type { Player } from '../player/player';
import type { Vine, Post, Mimic, Lamp } from '../../stage/types';

// what a flame does besides hurting: it lights the dead lamps along the way, and dry creepers burn away
export const igniteAt = (x: number, y: number, z: number) => {
  lightOldLanternsAt(x, y, z + 0.7, 0.75);
  for (const object of game.objects) {
    if (object.activated) continue;
    if (
      object.type === 'post' &&
      !object.auto &&
      object.flag &&
      Math.abs(object.z - z) < 2.2 &&
      Math.hypot(object.x - x, object.y - y) < 1.15 + (object.skull ? 1 : 0)
    ) {
      kindle(object, game.player);
      saveGame();
    }
    if (
      object.type === 'vine' &&
      Math.abs(object.bottomZ - z) < 2 &&
      x > object.minX - 0.5 &&
      x < object.maxX + 1.5 &&
      Math.abs(y - object.y - 0.5) < 1.3
    )
      burnVine(object);
  }
};
const burnVine = (vine: Vine) => {
  vine.activated = 1;
  vine.progress = 0;
  vine.burnedAt = game.time;
  game.flags[vine.flag] = 1;
  game.sfx('wave', vine.minX + 1, vine.y, vine.bottomZ);
  game.sfx('regain', vine.minX + 1, vine.y, vine.bottomZ);
  runAfter(0.75, () => {
    vine.span.ghost = 1;
    setPathBlocked(vine, 0);
    markTerrainChanged();
    saveGame();
  });
  for (const definition of game.level.enemies)
    if (definition.after === vine.flag && !game.foes.some((foe) => foe.definition === definition))
      game.foes.push(makeFoe(definition));
  for (let i = 0; i < 26; i++)
    runAfter(i * 0.035, () => {
      const x = vine.minX + random() * (vine.maxX - vine.minX + 1),
        z = vine.bottomZ + random() * (vine.topZ - vine.bottomZ);
      game.addParticle(x, vine.y + 1.05, z, random(1) - 0.5, 0.4, 2 + random(2), 0.5 + random(0.3), 3, 0, {
        kind: 'fire',
        gravity: -0.05,
        glow: 1,
        floor: 0,
        drag: 2,
      });
      game.addParticle(x, vine.y + 1.1, z, random(2) - 1, 0.5, 1.6, 1.4, 1, random() < 0.5 ? 0xffc35e : 0xec8a32, {
        gravity: -0.02,
        glow: 1,
        floor: 0,
        sway: 3,
      });
    });
};
export const restAtLamp = () => {
  const player = game.player;
  player.mask = 0;
  player.health = player.maxHealth;
  player.stamina = player.maxStamina;
  player.drops = player.dropMax;
  player.ammo = player.ammoMax;
  spawnFoes();
  game.bossOn = 0;
  game.boss = null;
  saveGame();
};
// a dead lantern: lighting it is worth one full recovery, once. It stays lit, so it also marks the way you came
const kindle = (post: Post, player: Player) => {
  post.activated = 1;
  post.litAt = game.time;
  game.flags[post.flag!] = 1;
  const litCount = game.objects.filter((object) => object.type === 'post' && object.flag && object.activated).length;
  game.sfx('kindleS', post.x, post.y, post.z, litCount);
  player.health = player.maxHealth;
  player.stamina = player.maxStamina;
  player.drown = 0;
  game.vib(18);
  for (const x of post.skull ? [-0.84, 0.84] : [0.4])
    burstParticles(post.x + x, post.y - (post.skull ? 1.4 : 0), post.z + 1.8, 22, [0xffc35e, 0xfff2bf, 0xec8a32], {
      speed: 2.4,
      upSpeed: 3,
      life: 0.9,
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
  addRing(post.x, post.y + 0.1, post.z + 0.05, 4.5, 0xffc35e, 0.6, 3);
  for (let i = 0; i < 12; i++)
    game.addParticle(
      player.x + Math.cos(i * 0.52) * 0.5,
      player.y + Math.sin(i * 0.52) * 0.35,
      player.z + 0.1,
      0,
      0,
      1.4 + (i % 3) * 0.5,
      0.8,
      1,
      0xffd890,
      { gravity: -0.02, glow: 1, floor: 0 },
    );
  if (!game.seen.post) {
    game.seen.post = 1;
    game.say('道の明かりを灯すと 体力が全部戻る\n一つにつき 一度だけ', 5);
  } else game.say('道の明かり ' + litCount + ' / ' + game.level.postCount, 1.8);
};
export const useMimic = (mimic: Mimic, player: Player) => {
  const golem = game.foes.find((foe) => foe.id === 'golem' && !foe.dead);
  if (!golem) return;
  player.mask = 0;
  player.set('rest');
  player.dir = Math.atan2(golem.y - player.y, golem.x - player.x);
  player.velocityX = player.velocityY = 0;
  game.sfx('rest', player.x, player.y, player.z);
  playSequence(
    0.72,
    (time) => {
      if (time > 0.4 && !mimic.eye) {
        mimic.eye = 1;
        golem.eye = 1;
        game.sfx('golemUp', golem.x, golem.y, golem.z);
        shakeScreen(2, 0.4);
      }
    },
    () => {
      mimic.eye = 0;
      golem.eye = 0;
      if (player.dead) return;
      player.set('idle');
      golem.bite();
    },
    { free: 1 },
  );
  return;
};

export const usePost = (post: Post, player: Player) => {
  if (post.activated) return;
  player.set('light');
  player.dir = Math.atan2(post.y - player.y, post.x - player.x);
  playSequence(
    0.8,
    (time) => {
      if (time > 0.36 && !post.activated) kindle(post, player);
    },
    () => {
      player.set('idle');
      saveGame();
    },
  );
  return;
};

export const useLamp = (lamp: Lamp, player: Player) => {
  if (!game.lampLit) {
    game.lampLit = 1;
    game.lampTime = 0;
    game.sfx('kindle', lamp.x, lamp.y, lamp.z);
    burstParticles(lamp.x, lamp.y + 0.1, 2, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
      speed: 4,
      upSpeed: 6,
      life: 1,
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
    addRing(lamp.x, lamp.y, 0.1, 8, 0xffc35e, 0.7, 4);
    shakeScreen(2, 0.3);
    restAtLamp();
    playSequence(
      1.5,
      () => {
        player.dir = Math.atan2(lamp.y - player.y, lamp.x - player.x);
      },
      () => {
        game.panTower = 1;
      },
    );
    return;
  }
  player.set('rest');
  player.dir = Math.atan2(lamp.y - player.y, lamp.x - player.x);
  restAtLamp();
  game.sfx('rest', lamp.x, lamp.y, lamp.z);
  game.openRest();
  return;
};

export const stepPost = (post: Post) => {
  if (post.auto && !post.activated && game.grooves[post.auto]! > 0.55) {
    post.activated = 1;
    post.litAt = game.time;
    game.sfx('kindleS', post.x, post.y, post.z, (game.stats.cuts || 1) - 1);
    burstParticles(post.x, post.y, post.z + 1.1, 14, [0xffc35e, 0xfff2bf], {
      speed: 2,
      upSpeed: 2,
      life: 0.8,
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
  }
};
