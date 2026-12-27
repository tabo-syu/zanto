// ゲームを始める時の用意と、毎回の進行。画面も音も使わないので、テストからも動かせる
import { stepBossFight } from './foes/boss';
import { stepFoes, spawnFoes } from './foes/foes';
import { resetState, G } from './game_state';
import { stepObjects } from './objects/objects';
import { Player } from './player/player';
import { PC } from './player/player_config';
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
import type { Geo } from '../stage/geometry';
import type { Level, Obj, ObjById } from '../stage/types';
import type { Vec3 } from '../math/vector';

export const DT = 1 / 60;

export const stepGame = (I: Input, dt = DT) => {
  G.view = I.view || null;
  if (I.use) G.useT = 0.2;
  G.frame++;
  G.realT += dt;
  G.kx = G.kx * 0.6;
  G.ky = G.ky * 0.6;
  if (G.shakeT > 0) {
    G.shakeT -= dt;
    if (G.shakeT <= 0) G.shake = 0;
  }
  G.hurtFlash = Math.max(0, G.hurtFlash - dt * 3.2);
  if (G.stop > 0) {
    G.stop -= dt;
    for (const k of ['atk', 'dash', 'shoot', 'heal'] as const) if (I[k]) G.player.buffer(k);
    stepFx(dt * 0.25);
    return;
  }
  if (G.slow > 0) {
    G.slow -= dt;
    dt *= 0.3;
  }
  G.time += dt;
  G.tele.length = 0;
  G.player.step(I, dt);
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
const blockUnderSolids = (geo: Geo) => {
  for (const l of G.solidAt)
    if (l)
      for (const s of l) {
        const w = Math.ceil(s.r - 0.6);
        for (let j = -w; j <= w; j++)
          for (let i = -w; i <= w; i++) {
            const n = geo.nodeAt(s.x + i, s.y + j, s.z, 0.7);
            if (n && Math.hypot(n.x + 0.5 - s.x, n.y + 0.5 - s.y) < s.r + 0.22) {
              n.block = 1;
              if (s.prop) s.prop.node = n;
              if (s.free) s.free.push(n);
            }
          }
      }
};

export const setUpGame = (L: Level, save?: Partial<Save> | null) => {
  resetState();
  G.L = L;
  const geo = (G.geo = L.geo);
  G.solidAt = [];
  G.loop = save ? save.loop || 0 : 0;
  G.water = { z: new Float32Array(8), on: new Float32Array(8), col: new Float32Array(24) };
  const wt = (i: number, z: number, c: Vec3) => {
    G.water.z[i] = z;
    G.water.on[i] = 1;
    G.water.col.set(c, i * 3);
  };
  wt(0, -11.78, [0.07, 0.54, 0.5]);
  wt(1, -11.79, [0.07, 0.54, 0.5]);
  wt(2, -9.75, [0.07, 0.26, 0.36]);
  wt(3, 1.94, [0.06, 0.42, 0.5]);
  for (const s of L.solids) addSolid({ ...s });
  G.props = L.props.map((p) => ({ ...p }));
  for (const p of G.props)
    if (p.brk) {
      p.solid = addSolid({ x: p.x, y: p.y - 0.1, z: p.z, r: 0.4, h: 1, prop: p });
    }
  G.objs = L.objs.map((o) => ({ ...o }) as Obj);
  for (const o of G.objs)
    // a rolled-up ladder is in the way: nobody walks off the edge there by mistake
    if (o.t === 'ladder' && o.rolled)
      o.stop = [0.05, 0.5, 0.95].map((q) =>
        addSolid({ x: o.x + q, y: o.y - 0.05, z: o.z1, r: 0.42, h: 0.9, free: [] }),
      );
  G.ob = {} as ObjById;
  G.gears = [];
  G.barrels = [];
  for (const o of G.objs) {
    if (o.id) G.ob[o.id] = o;
    o.k = 0;
    kindOf(o).setUp?.(o);
  }
  geo.buildNav();
  for (const o of G.objs) setPathBlocked(o, 1);
  blockUnderSolids(geo);
  G.items = L.items.map((i) => ({ ...i }));
  G.player = new Player();
  G.player.place(L.spawn.x, L.spawn.y, L.spawn.z, L.spawn.dir);
  if (save) loadGame(save);
  spawnFoes(1);
  applyFlags();
  for (const o of [G.ob.well, G.ob.s4]) {
    const p = G.player;
    if (p.z < o.z && p.z > o.z - 1.8 && p.x > o.x0 - 0.3 && p.x < o.x1 + 1.3 && p.y > o.y0 - 0.3 && p.y < o.y1 + 1.3)
      p.place(p.x, p.y, o.z, p.dir);
  }
  if (G.loadSlain) {
    for (const k of G.loadSlain) G.slain[k] = 1;
    G.foes = G.foes.filter(
      (f) => !G.slain[G.L.enemies.indexOf(f.d)] && (f.d.once || Math.hypot(f.x - G.player.x, f.y - G.player.y) > 2.2),
    );
  }
};
export const applyFlags = () => {
  const f = G.flags;
  delete f.fallLook;
  G.fallK = f.drain ? 0 : 1;
  if (f.dead_boss) f.bossDead = 1;
  for (const o of G.objs) {
    const on = o.flag && (f[o.flag] || (o.flag === 's2' && f.s2lid));
    if (!on) continue;
    o.on = 1;
    kindOf(o).restore?.(o);
  }
  if (f.s3) f.gateOpen = 1;
  if (f.s1) {
    G.ob.s1.rolled = 0;
    G.ob.s1.k = 1;
    unstop(G.ob.s1);
  }
  if (f.s3 && !f.s4) {
    const l = G.ob.s4;
    l.z = l.stops[1];
    l.sp.a = l.z - 0.3;
    l.sp.b = l.z;
  }
  if (f.s4) {
    const l = G.ob.s4;
    if (l.z > l.stops[1] / 2 && !l.keep) l.z = l.stops[1];
    l.sp.a = l.z - 0.3;
    l.sp.b = l.z;
  }
  if (f.s2 || f.s2lid) {
    const l = G.ob.well;
    l.z = 0;
    l.sp.a = -0.3;
    l.sp.b = 0;
  }
  for (const k of ['s1', 's2', 's3', 's4', 's5'] as const)
    if (f[k]) {
      G.grooves[k] = 1;
      G.ob['a_' + k].on = 1;
    }
  if (f.s5) {
    f.s5open = 1;
    G.water.on[3] = G.water.on[1] = 0;
  } else delete f.s5open;
  if (f.bossDead) {
    G.ob.fog.sp.ghost = 1;
    setPathBlocked(G.ob.fog, 0);
  }
};
const loadGame = (save: Partial<Save>) => {
  const s = { got: [], sparks: 0, lost: null, lit: 1, ...save };
  const p = G.player;
  G.flags = { ...s.flags };
  for (const i of G.items) if (s.got.includes(i.id)) i.got = 1;
  G.ember = s.ember ?? PC.ember.n;
  updateBelongings();
  G.loop = s.loop || 0;
  Object.assign(p.lv, s.lv);
  p.sparks = s.sparks;
  G.lost = s.lost;
  G.lampLit = s.lit;
  G.stats = { ...G.stats, ...s.stats };
  G.path = s.path || [];
  G.deaths = s.deaths || [];
  G.seen = s.seen || {};
  p.hp = p.hpMax;
  p.st = p.stMax;
  p.drops = p.dropMax;
  p.ammo = p.ammoMax;
  if (G.lampLit) p.place(G.L.lamp.x, G.L.lamp.y + 1.3, 0, Math.PI / 2);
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
    p.hp = Math.min(p.hpMax, q.hp);
    p.drops = Math.min(p.dropMax, q.drops);
    p.ammo = Math.min(p.ammoMax, q.ammo);
    G.loadSlain = q.slain;
    p.inv = 1.2;
    G.safe = rock ? { x: p.x, y: p.y, z: p.z, dir: p.dir } : { x: q.x, y: q.y, z: q.z, dir: q.dir };
  }
};
