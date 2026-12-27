// 灯籠と道の明かり、火がつく物
import { game, random } from '../game_state';
import { burstParticles, addRing, shakeScreen } from '../effects';
import { makeFoe, spawnFoes } from '../foes/foes';
import { saveGame } from '../save';
import { runAfter, playSequence } from '../sequence';
import { setPathBlocked, markTerrainChanged } from './walls';
import type { Player } from '../player/player';
import type { Vine, Post, Mimic, Lamp } from '../../stage/types';

// what a flame does besides hurting: it lights the dead lamps along the way, and dry creepers burn away
export const igniteAt = (x: number, y: number, z: number) => {
  for (const o of game.objects) {
    if (o.activated) continue;
    if (
      o.type === 'post' &&
      !o.auto &&
      o.flag &&
      Math.abs(o.z - z) < 2.2 &&
      Math.hypot(o.x - x, o.y - y) < 1.15 + (o.skull ? 1 : 0)
    ) {
      kindle(o, game.player);
      saveGame();
    }
    if (
      o.type === 'vine' &&
      Math.abs(o.bottomZ - z) < 2 &&
      x > o.minX - 0.5 &&
      x < o.maxX + 1.5 &&
      Math.abs(y - o.y - 0.5) < 1.3
    )
      burnVine(o);
  }
};
const burnVine = (o: Vine) => {
  o.activated = 1;
  o.progress = 0;
  o.burnedAt = game.time;
  game.flags[o.flag] = 1;
  game.sfx('wave', o.minX + 1, o.y, o.bottomZ);
  game.sfx('regain', o.minX + 1, o.y, o.bottomZ);
  runAfter(0.75, () => {
    o.span.ghost = 1;
    setPathBlocked(o, 0);
    markTerrainChanged();
    saveGame();
  });
  for (const d of game.level.enemies)
    if (d.after === o.flag && !game.foes.some((f) => f.definition === d)) game.foes.push(makeFoe(d));
  for (let i = 0; i < 26; i++)
    runAfter(i * 0.035, () => {
      const x = o.minX + random() * (o.maxX - o.minX + 1),
        z = o.bottomZ + random() * (o.topZ - o.bottomZ);
      game.addParticle(x, o.y + 1.05, z, random(1) - 0.5, 0.4, 2 + random(2), 0.5 + random(0.3), 3, 0, {
        kind: 'fire',
        gravity: -0.05,
        glow: 1,
        floor: 0,
        drag: 2,
      });
      game.addParticle(x, o.y + 1.1, z, random(2) - 1, 0.5, 1.6, 1.4, 1, random() < 0.5 ? 0xffc35e : 0xec8a32, {
        gravity: -0.02,
        glow: 1,
        floor: 0,
        sway: 3,
      });
    });
};
export const restAtLamp = () => {
  const p = game.player;
  p.mask = 0;
  p.health = p.maxHealth;
  p.stamina = p.maxStamina;
  p.drops = p.dropMax;
  p.ammo = p.ammoMax;
  spawnFoes();
  game.bossOn = 0;
  game.boss = null;
  saveGame();
};
// a dead lantern: lighting it is worth one full recovery, once. It stays lit, so it also marks the way you came
const kindle = (o: Post, p: Player) => {
  o.activated = 1;
  o.litAt = game.time;
  game.flags[o.flag!] = 1;
  const n = game.objects.filter((q) => q.type === 'post' && q.flag && q.activated).length;
  game.sfx('kindleS', o.x, o.y, o.z, n);
  p.health = p.maxHealth;
  p.stamina = p.maxStamina;
  p.drown = 0;
  game.vib(18);
  for (const x of o.skull ? [-0.84, 0.84] : [0.4])
    burstParticles(o.x + x, o.y - (o.skull ? 1.4 : 0), o.z + 1.8, 22, [0xffc35e, 0xfff2bf, 0xec8a32], {
      speed: 2.4,
      upSpeed: 3,
      life: 0.9,
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
  addRing(o.x, o.y + 0.1, o.z + 0.05, 4.5, 0xffc35e, 0.6, 3);
  for (let i = 0; i < 12; i++)
    game.addParticle(
      p.x + Math.cos(i * 0.52) * 0.5,
      p.y + Math.sin(i * 0.52) * 0.35,
      p.z + 0.1,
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
  } else game.say('道の明かり ' + n + ' / ' + game.level.postCount, 1.8);
};
export const useMimic = (o: Mimic, p: Player) => {
  const f = game.foes.find((q) => q.id === 'golem' && !q.dead);
  if (!f) return;
  p.mask = 0;
  p.set('rest');
  p.dir = Math.atan2(f.y - p.y, f.x - p.x);
  p.velocityX = p.velocityY = 0;
  game.sfx('rest', p.x, p.y, p.z);
  playSequence(
    0.72,
    (t) => {
      if (t > 0.4 && !o.eye) {
        o.eye = 1;
        f.eye = 1;
        game.sfx('golemUp', f.x, f.y, f.z);
        shakeScreen(2, 0.4);
      }
    },
    () => {
      o.eye = 0;
      f.eye = 0;
      if (p.dead) return;
      p.set('idle');
      f.bite();
    },
    { free: 1 },
  );
  return;
};

export const usePost = (o: Post, p: Player) => {
  if (o.activated) return;
  p.set('light');
  p.dir = Math.atan2(o.y - p.y, o.x - p.x);
  playSequence(
    0.8,
    (t) => {
      if (t > 0.36 && !o.activated) kindle(o, p);
    },
    () => {
      p.set('idle');
      saveGame();
    },
  );
  return;
};

export const useLamp = (o: Lamp, p: Player) => {
  if (!game.lampLit) {
    game.lampLit = 1;
    game.lampTime = 0;
    game.sfx('kindle', o.x, o.y, o.z);
    burstParticles(o.x, o.y + 0.1, 2, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
      speed: 4,
      upSpeed: 6,
      life: 1,
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
    addRing(o.x, o.y, 0.1, 8, 0xffc35e, 0.7, 4);
    shakeScreen(2, 0.3);
    restAtLamp();
    playSequence(
      1.5,
      () => {
        p.dir = Math.atan2(o.y - p.y, o.x - p.x);
      },
      () => {
        game.panTower = 1;
      },
    );
    return;
  }
  p.set('rest');
  p.dir = Math.atan2(o.y - p.y, o.x - p.x);
  restAtLamp();
  game.sfx('rest', o.x, o.y, o.z);
  game.openRest();
  return;
};

export const stepPost = (o: Post) => {
  if (o.auto && !o.activated && game.grooves[o.auto]! > 0.55) {
    o.activated = 1;
    o.litAt = game.time;
    game.sfx('kindleS', o.x, o.y, o.z, (game.stats.cuts || 1) - 1);
    burstParticles(o.x, o.y, o.z + 1.1, 14, [0xffc35e, 0xfff2bf], {
      speed: 2,
      upSpeed: 2,
      life: 0.8,
      gravity: -0.05,
      glow: 1,
      floor: 0,
    });
  }
};
