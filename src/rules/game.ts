// ゲームを始める時の用意と、毎回の進行。画面も音も使わないので、テストからも動かせる
import { stepBossFight } from './foes/boss';
import { stepFoes, spawnFoes } from './foes/foes';
import { resetState, game } from './game_state';
import { stepObjects } from './objects/objects';
import { Player } from './player/player';
import { PLAYER_CONFIG } from './player/player_config';
import { stepFx } from './effects';
import { addSolid, groundAt } from './physics';
import { updatePathsToPlayer } from './paths';
import { stepShots, stepFlames, stepFires } from './projectiles';
import { stepHeads } from './foes/foe';
import { kindOf } from './objects/object_kinds';
import { setPathBlocked } from './objects/walls';
import { unstop } from './objects/ladders';
import { updateBelongings } from './player/belongings';
import type { Input, Save } from './types';
import type { Geometry } from '../stage/geometry';
import type { Level, StageObject, ObjectsById } from '../stage/types';
import type { Vec3 } from '../math/vector';

export const DT = 1 / 60;

export const stepGame = (I: Input, dt = DT) => {
  game.view = I.view || null;
  if (I.use) game.useTime = 0.2;
  game.frame++;
  game.realTime += dt;
  game.kickX = game.kickX * 0.6;
  game.kickY = game.kickY * 0.6;
  if (game.shakeTime > 0) {
    game.shakeTime -= dt;
    if (game.shakeTime <= 0) game.shake = 0;
  }
  game.hurtFlash = Math.max(0, game.hurtFlash - dt * 3.2);
  if (game.stop > 0) {
    game.stop -= dt;
    for (const k of ['attack', 'dash', 'shoot', 'heal'] as const) if (I[k]) game.player.buffer(k);
    stepFx(dt * 0.25);
    return;
  }
  if (game.slow > 0) {
    game.slow -= dt;
    dt *= 0.3;
  }
  game.time += dt;
  game.telegraphs.length = 0;
  game.player.step(I, dt);
  updatePathsToPlayer(dt);
  stepFoes(dt);
  stepBossFight(dt);
  stepShots(dt);
  stepFlames(dt);
  stepFires(dt);
  stepHeads(dt);
  stepObjects(I, dt);
  stepFx(dt);
};

// 柱や木箱の立つ所を、敵の通り道から外す
const blockUnderSolids = (geo: Geometry) => {
  for (const l of game.solidsAt)
    if (l)
      for (const s of l) {
        const w = Math.ceil(s.radius - 0.6);
        for (let j = -w; j <= w; j++)
          for (let i = -w; i <= w; i++) {
            const n = geo.nodeAt(s.x + i, s.y + j, s.z, 0.7);
            if (n && Math.hypot(n.x + 0.5 - s.x, n.y + 0.5 - s.y) < s.radius + 0.22) {
              n.blocked = 1;
              if (s.prop) s.prop.node = n;
              if (s.free) s.free.push(n);
            }
          }
      }
};

export const setUpGame = (L: Level, save?: Partial<Save> | null) => {
  resetState();
  game.level = L;
  const geo = (game.geometry = L.geometry);
  game.solidsAt = [];
  game.loop = save ? save.loop || 0 : 0;
  game.water = { z: new Float32Array(8), filled: new Float32Array(8), color: new Float32Array(24) };
  const wt = (i: number, z: number, c: Vec3) => {
    game.water.z[i] = z;
    game.water.filled[i] = 1;
    game.water.color.set(c, i * 3);
  };
  wt(0, -11.78, [0.07, 0.54, 0.5]);
  wt(1, -11.79, [0.07, 0.54, 0.5]);
  wt(2, -9.75, [0.07, 0.26, 0.36]);
  wt(3, 1.94, [0.06, 0.42, 0.5]);
  for (const s of L.solids) addSolid({ ...s });
  game.props = L.props.map((p) => ({ ...p }));
  for (const p of game.props)
    if (p.breakable) {
      p.solid = addSolid({ x: p.x, y: p.y - 0.1, z: p.z, radius: 0.4, height: 1, prop: p });
    }
  game.objects = L.objects.map((o) => ({ ...o }) as StageObject);
  for (const o of game.objects)
    // a rolled-up ladder is in the way: nobody walks off the edge there by mistake
    if (o.type === 'ladder' && o.rolled)
      o.stop = [0.05, 0.5, 0.95].map((q) =>
        addSolid({ x: o.x + q, y: o.y - 0.05, z: o.topZ, radius: 0.42, height: 0.9, free: [] }),
      );
  game.objectById = {} as ObjectsById;
  game.gears = [];
  game.barrels = [];
  for (const o of game.objects) {
    if (o.id) game.objectById[o.id] = o;
    o.progress = 0;
    kindOf(o).setUp?.(o);
  }
  geo.buildNav();
  for (const o of game.objects) setPathBlocked(o, 1);
  blockUnderSolids(geo);
  game.items = L.items.map((i) => ({ ...i }));
  game.player = new Player();
  game.player.place(L.spawn.x, L.spawn.y, L.spawn.z, L.spawn.dir);
  if (save) loadGame(save);
  spawnFoes(1);
  applyFlags();
  for (const o of [game.objectById.well, game.objectById.s4]) {
    const p = game.player;
    if (
      p.z < o.z &&
      p.z > o.z - 1.8 &&
      p.x > o.minX - 0.3 &&
      p.x < o.maxX + 1.3 &&
      p.y > o.minY - 0.3 &&
      p.y < o.maxY + 1.3
    )
      p.place(p.x, p.y, o.z, p.dir);
  }
  if (game.loadSlain) {
    for (const k of game.loadSlain) game.slain[k] = 1;
    game.foes = game.foes.filter(
      (f) =>
        !game.slain[game.level.enemies.indexOf(f.definition)] &&
        (f.definition.once || Math.hypot(f.x - game.player.x, f.y - game.player.y) > 2.2),
    );
  }
};
export const applyFlags = () => {
  const f = game.flags;
  delete f.fallLook;
  game.fallFlow = f.drain ? 0 : 1;
  if (f.dead_boss) f.bossDead = 1;
  for (const o of game.objects) {
    const on = o.flag && (f[o.flag] || (o.flag === 's2' && f.s2lid));
    if (!on) continue;
    o.activated = 1;
    kindOf(o).restore?.(o);
  }
  if (f.s3) f.gateOpen = 1;
  if (f.s1) {
    game.objectById.s1.rolled = 0;
    game.objectById.s1.progress = 1;
    unstop(game.objectById.s1);
  }
  if (f.s3 && !f.s4) {
    const l = game.objectById.s4;
    l.z = l.stops[1];
    l.span.bottom = l.z - 0.3;
    l.span.top = l.z;
  }
  if (f.s4) {
    const l = game.objectById.s4;
    if (l.z > l.stops[1] / 2 && !l.keep) l.z = l.stops[1];
    l.span.bottom = l.z - 0.3;
    l.span.top = l.z;
  }
  if (f.s2 || f.s2lid) {
    const l = game.objectById.well;
    l.z = 0;
    l.span.bottom = -0.3;
    l.span.top = 0;
  }
  for (const k of ['s1', 's2', 's3', 's4', 's5'] as const)
    if (f[k]) {
      game.grooves[k] = 1;
      game.objectById['a_' + k].activated = 1;
    }
  if (f.s5) {
    f.s5open = 1;
    game.water.filled[3] = game.water.filled[1] = 0;
  } else delete f.s5open;
  if (f.bossDead) {
    game.objectById.fog.span.ghost = 1;
    setPathBlocked(game.objectById.fog, 0);
  }
};
const loadGame = (save: Partial<Save>) => {
  const s = { got: [], sparks: 0, lost: null, lit: 1, ...save };
  const p = game.player;
  game.flags = { ...s.flags };
  for (const i of game.items) if (s.got.includes(i.id)) i.got = 1;
  game.ember = s.ember ?? PLAYER_CONFIG.ember.count;
  updateBelongings();
  game.loop = s.loop || 0;
  if (s.lv) p.upgrades = { health: s.lv.hp, stamina: s.lv.st, attack: s.lv.at };
  p.sparks = s.sparks;
  game.lost = s.lost && { x: s.lost.x, y: s.lost.y, z: s.lost.z, amount: s.lost.n, age: s.lost.t };
  game.lampLit = s.lit;
  game.stats = { ...game.stats, ...s.stats };
  game.path = s.path || [];
  game.deaths = s.deaths || [];
  game.seen = s.seen || {};
  p.health = p.maxHealth;
  p.stamina = p.maxStamina;
  p.drops = p.dropMax;
  p.ammo = p.ammoMax;
  if (game.lampLit) p.place(game.level.lamp.x, game.level.lamp.y + 1.3, 0, Math.PI / 2);
  const q = s.at;
  if (q && [q.x, q.y, q.z].every((v) => Math.abs(v) < 200) && q.hp > 0) {
    const ok = (x: number, y: number) => groundAt(x, y, q.z, 0.3) > q.z - 0.3,
      x0 = q.x,
      y0 = q.y;
    for (let i = 0; i < 90 && !ok(q.x, q.y); i++) {
      q.x = x0 + Math.cos(i * 0.7) * i * 0.01;
      q.y = y0 + Math.sin(i * 0.7) * i * 0.01;
    }
    const rock = groundAt(q.x, q.y, q.z, 0.3) < -60;
    /* a place that is solid rock by now: back to the lantern */ if (!rock) p.place(q.x, q.y, q.z, q.dir);
    p.health = Math.min(p.maxHealth, q.hp);
    p.drops = Math.min(p.dropMax, q.drops);
    p.ammo = Math.min(p.ammoMax, q.ammo);
    game.loadSlain = q.slain;
    p.invincible = 1.2;
    game.safe = rock ? { x: p.x, y: p.y, z: p.z, dir: p.dir } : { x: q.x, y: q.y, z: q.z, dir: q.dir };
  }
};
