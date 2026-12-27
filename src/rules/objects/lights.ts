// 灯籠と道の明かり、火がつく物
import { G, rnd } from '../game_state';
import { burstParticles, addRing, shakeScreen } from '../effects';
import { makeFoe, spawnFoes } from '../foes/foes';
import { saveGame } from '../save';
import { runAfter, playSequence } from '../sequence';
import { setPathBlocked, markTerrainChanged } from './walls';
import type { Player } from '../player/player';
import type { Vine, Post, Mimic, LampObj } from '../../stage/types';

// what a flame does besides hurting: it lights the dead lamps along the way, and dry creepers burn away
export const igniteAt = (x: number, y: number, z: number) => {
  for (const o of G.objs) {
    if (o.on) continue;
    if (
      o.t === 'post' &&
      !o.auto &&
      o.flag &&
      Math.abs(o.z - z) < 2.2 &&
      Math.hypot(o.x - x, o.y - y) < 1.15 + (o.skull ? 1 : 0)
    ) {
      kindle(o, G.player);
      saveGame();
    }
    if (o.t === 'vine' && Math.abs(o.z0 - z) < 2 && x > o.x0 - 0.5 && x < o.x1 + 1.5 && Math.abs(y - o.y - 0.5) < 1.3)
      burnVine(o);
  }
};
const burnVine = (o: Vine) => {
  o.on = 1;
  o.k = 0;
  o.t0 = G.time;
  G.flags[o.flag] = 1;
  G.sfx('wave', o.x0 + 1, o.y, o.z0);
  G.sfx('regain', o.x0 + 1, o.y, o.z0);
  runAfter(0.75, () => {
    o.sp.ghost = 1;
    setPathBlocked(o, 0);
    markTerrainChanged();
    saveGame();
  });
  for (const d of G.L.enemies) if (d.after === o.flag && !G.foes.some((f) => f.d === d)) G.foes.push(makeFoe(d));
  for (let i = 0; i < 26; i++)
    runAfter(i * 0.035, () => {
      const x = o.x0 + rnd() * (o.x1 - o.x0 + 1),
        z = o.z0 + rnd() * (o.z1 - o.z0);
      G.part(x, o.y + 1.05, z, rnd(1) - 0.5, 0.4, 2 + rnd(2), 0.5 + rnd(0.3), 3, 0, {
        kind: 'fire',
        g: -0.05,
        em: 1,
        floor: 0,
        drag: 2,
      });
      G.part(x, o.y + 1.1, z, rnd(2) - 1, 0.5, 1.6, 1.4, 1, rnd() < 0.5 ? 0xffc35e : 0xec8a32, {
        g: -0.02,
        em: 1,
        floor: 0,
        sway: 3,
      });
    });
};
export const restAtLamp = () => {
  const p = G.player;
  p.mask = 0;
  p.hp = p.hpMax;
  p.st = p.stMax;
  p.drops = p.dropMax;
  p.ammo = p.ammoMax;
  spawnFoes();
  G.bossOn = 0;
  G.boss = null;
  saveGame();
};
// a dead lantern: lighting it is worth one full recovery, once. It stays lit, so it also marks the way you came
const kindle = (o: Post, p: Player) => {
  o.on = 1;
  o.t0 = G.time;
  G.flags[o.flag!] = 1;
  const n = G.objs.filter((q) => q.t === 'post' && q.flag && q.on).length;
  G.sfx('kindleS', o.x, o.y, o.z, n);
  p.hp = p.hpMax;
  p.st = p.stMax;
  p.drown = 0;
  G.vib(18);
  for (const x of o.skull ? [-0.84, 0.84] : [0.4])
    burstParticles(o.x + x, o.y - (o.skull ? 1.4 : 0), o.z + 1.8, 22, [0xffc35e, 0xfff2bf, 0xec8a32], {
      sp: 2.4,
      up: 3,
      life: 0.9,
      g: -0.05,
      em: 1,
      floor: 0,
    });
  addRing(o.x, o.y + 0.1, o.z + 0.05, 4.5, 0xffc35e, 0.6, 3);
  for (let i = 0; i < 12; i++)
    G.part(
      p.x + Math.cos(i * 0.52) * 0.5,
      p.y + Math.sin(i * 0.52) * 0.35,
      p.z + 0.1,
      0,
      0,
      1.4 + (i % 3) * 0.5,
      0.8,
      1,
      0xffd890,
      { g: -0.02, em: 1, floor: 0 },
    );
  if (!G.seen.post) {
    G.seen.post = 1;
    G.say('道の明かりを灯すと 体力が全部戻る\n一つにつき 一度だけ', 5);
  } else G.say('道の明かり ' + n + ' / ' + G.L.nPost, 1.8);
};
export const useMimic = (o: Mimic, p: Player) => {
  const f = G.foes.find((q) => q.id === 'golem' && !q.dead);
  if (!f) return;
  p.mask = 0;
  p.set('rest');
  p.dir = Math.atan2(f.y - p.y, f.x - p.x);
  p.vx = p.vy = 0;
  G.sfx('rest', p.x, p.y, p.z);
  playSequence(
    0.72,
    (t) => {
      if (t > 0.4 && !o.eye) {
        o.eye = 1;
        f.eye = 1;
        G.sfx('golemUp', f.x, f.y, f.z);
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
  if (o.on) return;
  p.set('light');
  p.dir = Math.atan2(o.y - p.y, o.x - p.x);
  playSequence(
    0.8,
    (t) => {
      if (t > 0.36 && !o.on) kindle(o, p);
    },
    () => {
      p.set('idle');
      saveGame();
    },
  );
  return;
};

export const useLamp = (o: LampObj, p: Player) => {
  if (!G.lampLit) {
    G.lampLit = 1;
    G.lampT = 0;
    G.sfx('kindle', o.x, o.y, o.z);
    burstParticles(o.x, o.y + 0.1, 2, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
      sp: 4,
      up: 6,
      life: 1,
      g: -0.05,
      em: 1,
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
        G.panTower = 1;
      },
    );
    return;
  }
  p.set('rest');
  p.dir = Math.atan2(o.y - p.y, o.x - p.x);
  restAtLamp();
  G.sfx('rest', o.x, o.y, o.z);
  G.openRest();
  return;
};

export const stepPost = (o: Post) => {
  if (o.auto && !o.on && G.grooves[o.auto]! > 0.55) {
    o.on = 1;
    o.t0 = G.time;
    G.sfx('kindleS', o.x, o.y, o.z, (G.stats.cuts || 1) - 1);
    burstParticles(o.x, o.y, o.z + 1.1, 14, [0xffc35e, 0xfff2bf], {
      sp: 2,
      up: 2,
      life: 0.8,
      g: -0.05,
      em: 1,
      floor: 0,
    });
  }
};
