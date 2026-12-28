// ゲームを始める時の用意と、毎回の進行。画面も音も使わないので、テストからも動かせる
import { stepBossFight } from './foes/boss';
import { stepFoes, spawnFoes } from './foes/foes';
import { resetState, game, TICK_SECONDS } from './game_state';
import { stepObjects } from './objects/objects';
import { Player } from './player/player';
import { PLAYER_CONFIG } from './player/player_config';
import { settleCamera, stepEffects } from './effects';
import { addSolid, groundAt } from './physics';
import { updatePathsToPlayer } from './paths';
import { stepShots, stepFlames, stepFires } from './projectiles';
import { stepHeads } from './foes/foe';
import { kindOf } from './objects/object_kinds';
import { setPathBlocked } from './objects/walls';
import { openLiftToGraves } from './objects/gates';
import { freeLadder } from './objects/ladders';
import { updateBelongings } from './player/belongings';
import { PLACES } from '../stage/places';
import type { Input, Save } from './types';
import type { Geometry } from '../stage/geometry';
import type { Level, StageObject, ObjectsById } from '../stage/types';
import type { Point3, Vec3 } from '../math/vector';

export const stepGame = (input: Input, dt = TICK_SECONDS) => {
  game.view = input.view || null;
  if (input.use) game.useTime = 0.2;
  game.frame++;
  game.realTime += dt;
  settleCamera(dt);
  game.hurtFlash = Math.max(0, game.hurtFlash - dt * 3.2);
  if (game.stop > 0) {
    game.stop -= dt;
    for (const button of ['attack', 'dash', 'shoot', 'heal'] as const) if (input[button]) game.player.buffer(button);
    stepEffects(dt * 0.25);
    return;
  }
  if (game.slow > 0) {
    game.slow -= dt;
    dt *= 0.3;
  }
  game.time += dt;
  game.player.step(input, dt);
  updatePathsToPlayer(dt);
  stepFoes(dt);
  stepBossFight(dt);
  stepShots(dt);
  stepFlames(dt);
  stepFires(dt);
  stepHeads(dt);
  stepObjects(input, dt);
  stepEffects(dt);
};

// 柱や木箱の立つ所を、敵の通り道から外す
const blockUnderSolids = (geo: Geometry) => {
  for (const solids of game.solidsAt)
    if (solids)
      for (const solid of solids) {
        const reach = Math.ceil(solid.radius - 0.6);
        for (let j = -reach; j <= reach; j++)
          for (let i = -reach; i <= reach; i++) {
            const node = geo.nodeAt(solid.x + i, solid.y + j, solid.z, 0.7);
            if (node && Math.hypot(node.x + 0.5 - solid.x, node.y + 0.5 - solid.y) < solid.radius + 0.22) {
              node.blocked = 1;
              if (solid.prop) solid.prop.node = node;
              if (solid.free) solid.free.push(node);
            }
          }
      }
};

/** where a point of an old save lies in the stage of today: there, else close by, else on the ground not far below. Where rock or a deep hole is now: at the lantern, or at the start as long as that is not lit */
const placeToStand = ({ x, y, z }: Point3): Point3 => {
  const { geometry, level, lampLit } = game;
  const isInRock = (pointX: number, pointY: number) => geometry.isSolid(pointX, pointY, z + 0.5, z + 0.8);
  for (let i = 0; i < 90; i++) {
    const nearX = x + Math.cos(i * 0.7) * i * 0.01,
      nearY = y + Math.sin(i * 0.7) * i * 0.01;
    if (!isInRock(nearX, nearY) && groundAt(nearX, nearY, z, 0.3) > z - 0.3) return { x: nearX, y: nearY, z };
  }
  const ground = groundAt(x, y, z, 0.3);
  if (!isInRock(x, y) && ground > z - 6) return { x, y, z: ground };
  const { spawn, lamp } = level;
  return lampLit ? { x: lamp.x, y: lamp.y + 1.3, z: 0 } : { x: spawn.x, y: spawn.y, z: spawn.z };
};

export const setUpGame = (level: Level, save?: Partial<Save> | null) => {
  resetState();
  game.level = level;
  const geo = (game.geometry = level.geometry);
  game.solidsAt = [];
  game.loop = save ? save.loop || 0 : 0;
  game.water = { z: new Float32Array(8), filled: new Float32Array(8), color: new Float32Array(24) };
  const fillWater = (i: number, level: number, color: Vec3) => {
    game.water.z[i] = level;
    game.water.filled[i] = 1;
    game.water.color.set(color, i * 3);
  };
  fillWater(0, -11.78, [0.07, 0.54, 0.5]);
  fillWater(2, -9.75, [0.07, 0.26, 0.36]);
  game.water.color.set([0.07, 0.54, 0.5], PLACES.fullRiver.body * 3); // only the ending fills this one
  for (const solid of level.solids) addSolid({ ...solid });
  game.props = level.props.map((prop) => ({ ...prop }));
  game.oldLanterns = game.props.filter((prop) => prop.oldLantern);
  for (const prop of game.props)
    if (prop.breakable) {
      prop.solid = addSolid({ x: prop.x, y: prop.y - 0.1, z: prop.z, radius: 0.4, height: 1, prop });
    }
  game.objects = level.objects.map((object) => ({ ...object }) as StageObject);
  for (const object of game.objects)
    // a rolled-up ladder is in the way: nobody walks off the edge there by mistake. Over the well hangs only a rope
    if (object.type === 'ladder' && object.rolled && !object.rope)
      object.stop = [0.05, 0.5, 0.95].map((height) =>
        addSolid({ x: object.x + height, y: object.y - 0.05, z: object.topZ, radius: 0.42, height: 0.9, free: [] }),
      );
  game.objectById = {} as ObjectsById;
  game.gears = [];
  game.barrels = [];
  for (const object of game.objects) {
    if (object.id) game.objectById[object.id] = object;
    object.progress = 0;
    kindOf(object).setUp?.(object);
  }
  geo.buildNav();
  for (const object of game.objects) setPathBlocked(object, 1);
  blockUnderSolids(geo);
  game.items = level.items.map((item) => ({ ...item }));
  game.player = new Player();
  game.player.place(level.spawn.x, level.spawn.y, level.spawn.z, level.spawn.dir);
  if (save) loadGame(save);
  spawnFoes(1);
  applyFlags();
  for (const lift of [game.objectById.well, game.objectById.s4]) {
    const player = game.player;
    if (
      player.z < lift.z &&
      player.z > lift.z - 1.8 &&
      player.x > lift.minX - 0.3 &&
      player.x < lift.maxX + 1.3 &&
      player.y > lift.minY - 0.3 &&
      player.y < lift.maxY + 1.3
    )
      player.place(player.x, player.y, lift.z, player.dir);
  }
  if (game.safe) {
    const { dir } = game.safe;
    game.safe = { ...placeToStand(game.player), dir };
    game.player.place(game.safe.x, game.safe.y, game.safe.z, dir);
  }
  if (game.lost) Object.assign(game.lost, placeToStand(game.lost));
  if (game.loadSlain) {
    for (const id of game.loadSlain) game.slain[id] = 1;
    game.foes = game.foes.filter(
      (foe) =>
        !game.slain[game.level.enemies.indexOf(foe.definition)] &&
        (foe.definition.once || Math.hypot(foe.x - game.player.x, foe.y - game.player.y) > 2.2),
    );
  }
};
export const applyFlags = () => {
  const flags = game.flags;
  delete flags.fallLook;
  game.fallFlow = flags.drain ? 0 : 1;
  if (flags.dead_boss) flags.bossDead = 1;
  for (const object of game.objects) {
    const isOpen = object.flag && (flags[object.flag] || (object.flag === 's2' && flags.s2lid));
    if (!isOpen) continue;
    object.activated = 1;
    kindOf(object).restore?.(object);
  }
  if (flags.s3) flags.gateOpen = 1;
  if (flags.s1) {
    game.objectById.s1.rolled = 0;
    game.objectById.s1.progress = 1;
    freeLadder(game.objectById.s1);
  }
  if (flags.s3 && !flags.s4) {
    const lift = game.objectById.s4;
    lift.z = lift.stops[1];
    lift.span.bottom = lift.z - 0.3;
    lift.span.top = lift.z;
  }
  if (flags.s4) {
    const lift = game.objectById.s4;
    if (lift.z > lift.stops[1] / 2 && !lift.keep) lift.z = lift.stops[1];
    lift.span.bottom = lift.z - 0.3;
    lift.span.top = lift.z;
  }
  if (flags.s2 || flags.s2lid) {
    const lift = game.objectById.well;
    lift.z = 0;
    lift.span.bottom = -0.3;
    lift.span.top = 0;
  }
  if (flags.gravelift) openLiftToGraves();
  for (const shortcut of ['s1', 's2', 's3', 's4', 's5'] as const)
    if (flags[shortcut]) {
      game.grooves[shortcut] = 1;
      game.objectById['a_' + shortcut].activated = 1;
    }
  if (flags.s5) {
    game.objectById.wellrope.rolled = 0;
    game.objectById.wellrope.progress = 1;
  }
  if (flags.bossDead) {
    game.objectById.fog.span.ghost = 1;
    setPathBlocked(game.objectById.fog, 0);
  }
};
const loadGame = (save: Partial<Save>) => {
  const data = { got: [], sparks: 0, lost: null, lit: 1, ...save };
  const player = game.player;
  game.flags = { ...data.flags };
  for (const item of game.items) if (data.got.includes(item.id)) item.got = 1;
  game.ember = data.ember ?? PLAYER_CONFIG.ember.count;
  updateBelongings();
  game.loop = data.loop || 0;
  if (data.lv) player.upgrades = { health: data.lv.hp, stamina: data.lv.st, attack: data.lv.at };
  player.sparks = data.sparks;
  game.lost = data.lost && { x: data.lost.x, y: data.lost.y, z: data.lost.z, amount: data.lost.n, age: data.lost.t };
  game.lampLit = data.lit;
  game.stats = { ...game.stats, ...data.stats };
  game.path = data.path || [];
  game.deaths = data.deaths || [];
  game.seen = data.seen || {};
  player.health = player.maxHealth;
  player.stamina = player.maxStamina;
  player.drops = player.dropMax;
  player.ammo = player.ammoMax;
  if (game.lampLit) player.place(game.level.lamp.x, game.level.lamp.y + 1.3, 0, Math.PI / 2);
  const spot = data.at;
  if (spot && [spot.x, spot.y, spot.z].every((value) => Math.abs(value) < 200) && spot.hp > 0) {
    player.place(spot.x, spot.y, spot.z, spot.dir);
    player.health = Math.min(player.maxHealth, spot.hp);
    player.drops = Math.min(player.dropMax, spot.drops);
    player.ammo = Math.min(player.ammoMax, spot.ammo);
    game.loadSlain = spot.slain;
    player.invincible = 1.2;
    game.safe = { x: spot.x, y: spot.y, z: spot.z, dir: spot.dir };
  }
};
