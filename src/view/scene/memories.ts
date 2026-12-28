// 町の記憶の場面を描く
import { lerp, clamp01, smoothstep, damp } from '../../math/numbers';
import { hash } from '../../math/random';
import { PUPPETS, OUTLINE } from '../art/characters';
import { game } from '../../rules/game_state';
import { view, lookOf } from './view_state';
import { AMBER, MAGENTA, addLight } from './lights';
import { addParticle } from './particles';
import { isShown } from './cut_away';
import { isInMist } from './mood';
import { isFolk } from '../art/folk';
import { memoryOf, EPILOGUE } from '../../stage/memories';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Point3, Vec4, Vec3 } from '../../math/vector';
import type { FolkPose } from '../art/folk';
import type { Keys, Track, Actor, ThingKind, Scene } from '../../stage/memories';
import type { Env } from '../webgl/renderer';

// ------------------------------------------------------------------ where an actor is at a given moment
const valueAt = <Value>(keys: Keys<Value> | undefined, time: number, fallback: Value): [Value, Value, number] => {
  let value = fallback,
    previous = fallback,
    changedAt = -9;
  if (keys)
    for (const [keyTime, next] of keys) {
      if (time < keyTime) break;
      previous = changedAt < -8 ? next : value;
      value = next;
      changedAt = keyTime;
    }
  return [value, previous, time - changedAt];
};
const numberAt = <Default extends number | undefined>(
  track: Track | undefined,
  time: number,
  fallback: Default,
): number | Default => {
  if (track === undefined) return fallback;
  if (typeof track === 'number') return track;
  if (time <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i++)
    if (time < track[i][0])
      return lerp(track[i - 1][1], track[i][1], (time - track[i - 1][0]) / (track[i][0] - track[i - 1][0]));
  return track[track.length - 1][1];
};
const positionAt = (path: Actor['path'], time: number) => {
  let walked = 0;
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1],
      to = path[i],
      distance = Math.hypot(to[1] - from[1], to[2] - from[2]);
    if (time < to[0]) {
      const ratio = clamp01((time - from[0]) / (to[0] - from[0]));
      return {
        x: lerp(from[1], to[1], ratio),
        y: lerp(from[2], to[2], ratio),
        z: lerp(from[3] || 0, to[3] || 0, ratio),
        speed: time > from[0] ? distance / (to[0] - from[0]) : 0,
        walked: walked + distance * ratio,
        direction: Math.atan2(to[2] - from[2], to[1] - from[1]),
      };
    }
    walked += distance;
  }
  const last = path[path.length - 1],
    beforeLast = path.length > 1 ? path[path.length - 2] : null;
  return {
    x: last[1],
    y: last[2],
    z: last[3] || 0,
    speed: 0,
    walked,
    direction: beforeLast ? Math.atan2(last[2] - beforeLast[2], last[1] - beforeLast[1]) : null,
  };
};
export const poseActor = (actor: Actor, sceneTime: number, time: number, seed: number): Point3 & { pose: FolkPose } => {
  // everything a puppet needs, for one moment of the scene
  const place = positionAt(actor.path, sceneTime),
    walking = actor.stepRate === 0 ? 0 : clamp01((place.speed - 0.12) * 1.6),
    [facing] = valueAt<number | undefined>(actor.facing, sceneTime, undefined);
  const direction =
    actor.face !== undefined
      ? actor.face
      : walking > 0.2 || facing === undefined
        ? (place.direction ?? Math.PI / 2)
        : facing;
  const [stance, previousStance, stanceTime] = valueAt<FolkPose['stance']>(
      actor.stance,
      sceneTime,
      actor.kind === 'bird' ? 'idle' : 'stand',
    ),
    [held] = valueAt(actor.held, sceneTime, null),
    scale = actor.scale ?? 1;
  return {
    x: place.x,
    y: place.y,
    z: place.z,
    pose: {
      kind: actor.kind,
      dir: direction,
      stance,
      previousStance,
      stanceBlend: smoothstep(0, 0.26, stanceTime),
      walkPhase: place.walked * (actor.kind === 'bird' ? 3.4 / scale : actor.kind === 'girl' ? 5.4 : 3.6),
      moving: walking,
      held,
      lamp: numberAt(actor.lamp, sceneTime, 1),
      lit: numberAt(actor.lit, sceneTime, 1),
      cap: numberAt(actor.cap, sceneTime, 0),
      tip: numberAt(actor.tip, sceneTime, undefined),
      scale,
      fire: numberAt(actor.fire, sceneTime, 0),
      gulpProgress: numberAt(actor.gulp, sceneTime, 1),
      peckHeight: actor.peckHeight || 0,
      amount: valueAt(actor.amount, sceneTime, 0)[0],
      shake: numberAt(actor.shake, sceneTime, 0),
      angle: numberAt(actor.angle, sceneTime, 0),
      wind: numberAt(actor.wind, sceneTime, 0),
      hue: actor.bad && sceneTime > actor.bad ? 'bad' : null,
      scarf: actor.scarfAt !== undefined && sceneTime >= actor.scarfAt ? 1 : 0,
      time,
      seed,
      real: actor.real,
    },
  };
};
const ACTOR_CELLS: Record<'folk' | ThingKind, Vec4> = {
  folk: [58, 60, 29, 50],
  nest: [16, 10, 8, 8],
  egg: [12, 10, 6, 8],
  shell: [14, 8, 7, 6],
  floorlamp: [12, 14, 6, 12],
  post: [12, 32, 6, 29],
  bowl: [48, 46, 24, 42],
  crank: [28, 30, 14, 26],
  vat: [22, 26, 11, 23],
  boat: [50, 24, 22, 21],
  flame: [24, 30, 12, 27],
  grave: [30, 34, 15, 29],
};
export const puppetOf = (actor: Actor) =>
  actor.kind === 'bird' ? 'memoryBird' : isFolk(actor.kind) ? 'folk' : 'memoryThing';

export const cellSizeOf = (actor: Actor): Vec4 => {
  if (actor.kind === 'bird') {
    const scale = actor.scale ?? 1;
    return [
      Math.ceil(44 * scale + 26),
      Math.ceil(30 * scale + 14),
      Math.ceil(22 * scale + 13),
      Math.ceil(25 * scale + 9),
    ];
  }
  return ACTOR_CELLS[isFolk(actor.kind) ? 'folk' : actor.kind];
};

// ------------------------------------------------------------------ drawing one moment of a scene into the world
// the hero may have lit the lamp from any side of it
const pathToHero = (actor: Actor, arrival: number, origin: Point3): Actor => ({
  ...actor,
  path: [...actor.path, [arrival, game.player.x - origin.x, game.player.y - origin.y]],
});
const drawScene = (
  scene: Scene,
  origin: Point3,
  sceneTime: number,
  strength: number,
  brightness: number,
  still: number,
) => {
  scene.actors.forEach((actor, i) => {
    let opacity =
      (actor.appearAt === undefined ? 1 : clamp01((sceneTime - actor.appearAt) * 3.2)) *
      (actor.leaveAt === undefined ? 1 : clamp01((actor.leaveAt - sceneTime) * 3.2)) *
      strength;
    if (opacity < 0.02) return;
    const posed = poseActor(
        actor.joinsHeroAt === undefined ? actor : pathToHero(actor, actor.joinsHeroAt, origin),
        sceneTime,
        game.time,
        i * 0.37,
      ),
      x = origin.x + posed.x,
      y = origin.y + posed.y,
      z = origin.z + posed.z;
    const cell = view.puppetSheet.cell(...cellSizeOf(actor));
    if (!cell) return;
    const isBird = actor.kind === 'bird',
      pose = posed.pose;
    PUPPETS[puppetOf(actor)](view.puppetSheet.image, pose);
    if (actor.real) view.puppetSheet.outline(OUTLINE);
    view.puppetSprites.push({
      x,
      y,
      z,
      atlasX: cell.atlasX,
      atlasY: cell.atlasY,
      width: cell.width,
      height: cell.height,
      offsetX: cell.offsetX,
      offsetY: cell.offsetY,
      red: 128 * brightness,
      green: 128 * brightness,
      blue: 128 * brightness,
      alpha: 255 * opacity,
      sky: 255,
      flags: 8 | 16,
    });
    if (!actor.real)
      view.gfx.addEffect(
        EFFECT_SHAPES.glow,
        x,
        y + 0.1,
        z + (isBird ? 0.9 * pose.scale : 0.6),
        isBird ? 26 * pose.scale : 15,
        isBird ? 24 * pose.scale : 17,
        255,
        150,
        60,
        34 * opacity * brightness,
        0,
        0,
        0,
        0,
        -1,
        2,
        1,
      );
    opacity *= still ? 0.42 : 1; /* what waits only glimmers */
    if (pose.cap > 0.5 && pose.lit > 0.1)
      addLight(x, y + 0.2, z + 1.3, pose.hue ? 3 : 3.4, pose.hue ? MAGENTA : AMBER, 0.6 * opacity * pose.lit);
    else if (pose.held === 'lamp' || pose.held === 'lamps' || pose.held === 'big')
      addLight(
        x,
        y + 0.3,
        z + 0.8,
        pose.held === 'big' ? 3.4 : 4.6,
        AMBER,
        (pose.held === 'big' ? 0.55 : 0.95) * opacity * pose.lamp,
      );
    else if (actor.kind === 'post') addLight(x, y + 0.3, z + 1.4, 4, AMBER, 0.85 * opacity * pose.lamp);
    else if (actor.kind === 'floorlamp') addLight(x, y + 0.3, z + 0.5, 3.6, AMBER, 0.9 * opacity * pose.lamp);
    else if (actor.kind === 'bowl' || actor.kind === 'flame')
      addLight(x, y + 0.4, z + 1.2, 7.5, AMBER, 1.5 * opacity * pose.lamp);
    else if (isBird && pose.fire > 0.05)
      addLight(x, y + 0.3, z + 0.9 * pose.scale, 3 + 3 * pose.scale, AMBER, 1.2 * opacity * pose.fire);
    if (puppetOf(actor) === 'folk' && !actor.real) addLight(x, y + 0.3, z + 0.7, 1.9, AMBER, 0.38 * opacity);
    if (!still && !actor.real && game.frame % 5 === i % 5 && puppetOf(actor) !== 'memoryThing')
      addParticle(
        x + (hash(game.frame, i) - 0.5) * 0.5,
        y,
        z + hash(game.frame, i, 2) * 1.1,
        0,
        0,
        0.7 + hash(game.frame, i, 3) * 0.6,
        0.8,
        1,
        hash(game.frame, i, 4) < 0.5 ? 0xffc35e : 0xec8a32,
        { gravity: -0.02, glow: 1, floor: 0, sway: 2 },
      );
  });
};
// what he was comes back to the hero: the figure goes out in him, and he shines for a moment
const drawReunion = (time: number) => {
  const joinTime = EPILOGUE.actors.find((actor) => actor.joinsHeroAt !== undefined)!.joinsHeroAt!,
    glow = smoothstep(joinTime - 0.5, joinTime + 0.1, time) * (1 - smoothstep(joinTime + 0.4, joinTime + 1.5, time)),
    player = game.player;
  if (glow < 0.02) return;
  view.gfx.addEffect(
    EFFECT_SHAPES.glow,
    player.x,
    player.y + 0.1,
    player.z + 0.7,
    26,
    28,
    255,
    178,
    92,
    190 * glow,
    0,
    0,
    0,
    0,
    -1,
    2,
    1,
  );
  addLight(player.x, player.y + 0.3, player.z + 0.8, 5, AMBER, 1.2 * glow);
  if (game.frame % 2 === 0)
    addParticle(
      player.x + (hash(game.frame, 1) - 0.5) * 0.9,
      player.y,
      player.z + hash(game.frame, 2) * 1.3,
      0,
      0,
      1.6,
      0.9,
      1,
      hash(game.frame, 3) < 0.5 ? 0xffe0a0 : 0xec8a32,
      { gravity: -0.05, glow: 1, floor: 0, sway: 3 },
    );
};
// the ones still waiting, and the one that is being told
export const drawMemories = (dt: number) => {
  const player = game.player;
  for (const item of game.items) {
    if (item.kind !== 'mem' || item.got || (item.after && !game.flags[item.after])) continue;
    const scene = memoryOf(item.id);
    if (
      !scene ||
      Math.abs(item.x * 16 - view.left - view.viewWidth / 2) > view.viewWidth / 2 + 90 ||
      Math.abs((item.y - item.z) * 16 - view.top - view.viewHeight / 2) > view.viewHeight / 2 + 90 ||
      !isShown(item.x, item.y, item.z) ||
      isInMist(item.x, item.y, item.z)
    )
      continue;
    const distance = Math.hypot(item.x - player.x, item.y - player.y),
      nearness = clamp01(1.6 - distance / 5);
    const look = lookOf(item);
    look.strength = damp(look.strength ?? 0, 1, 2, dt);
    const flicker = Math.sin(game.time * 1.9 + item.x) * 0.06 + (hash(game.frame >> 2, item.x | 0) < 0.05 ? -0.22 : 0);
    drawScene(scene, item, 0, look.strength, 0.5 + 0.22 * nearness + flicker, 1);
    view.gfx.addEffect(
      EFFECT_SHAPES.ring,
      item.x,
      item.y + 0.1,
      item.z + 0.04,
      17,
      17,
      255,
      178,
      92,
      80,
      9 + Math.sin(game.time * 1.7) * 1.4,
      1.1,
      0,
      0,
      1,
      1.3,
      0.7,
    );
    if (game.frame % 9 === 0)
      addParticle(
        item.x + (hash(game.frame, 1) - 0.5) * 1.6,
        item.y + (hash(game.frame, 2) - 0.5) * 0.7,
        item.z + 0.1,
        0,
        0,
        0.9,
        1.3,
        1,
        hash(game.frame, 3) < 0.5 ? 0xffc35e : 0xec8a32,
        { gravity: -0.02, glow: 1, floor: 0, sway: 2 },
      );
  }
  const memory = game.memory;
  if (memory) {
    const scene = memory.scene,
      time = memory.time,
      strength = clamp01(0.72 + time) * clamp01((memory.end - time) * 1.4);
    drawScene(scene, memory.place, Math.min(time, scene.length), strength, lerp(0.7, 1, clamp01(time * 1.4)), 0);
    if (scene.wind && time < scene.wind)
      for (let i = 0; i < 2; i++)
        addParticle(
          memory.place.x - 6 + hash(game.frame, i) * 3,
          memory.place.y - 2.4 + hash(game.frame, i, 2) * 4.4,
          memory.place.z + hash(game.frame, i, 3) * 2.6,
          15,
          0.4,
          0.2,
          0.5,
          1,
          0x9ab0e0,
          { gravity: 0, glow: 0, drag: 0.2, floor: 0 },
        );
    // the great cold: it comes in from the river, over the whole picture
    if (scene.snow && time < scene.snow)
      for (let i = 0; i < 3; i++)
        addParticle(
          memory.place.x - 9 + hash(game.frame, i, 4) * 26,
          memory.place.y - 7 + hash(game.frame, i, 5) * 15,
          memory.place.z + 3.5 + hash(game.frame, i, 6) * 2,
          -4.5 - hash(game.frame, i, 7) * 3,
          0.3,
          -2.6 - hash(game.frame, i, 8),
          1.9,
          hash(game.frame, i, 9) < 0.3 ? 2 : 1,
          i ? 0xdcebf8 : 0x9fb8dc,
          { gravity: 0, floor: 0, sway: 2 },
        );
    if (time > memory.end - 1 && game.frame % 2 === 0)
      for (const actor of scene.actors) {
        if (
          puppetOf(actor) === 'memoryThing' ||
          actor.real ||
          (actor.leaveAt !== undefined && actor.leaveAt < scene.length)
        )
          continue;
        const place = positionAt(actor.path, scene.length);
        addParticle(
          memory.place.x + place.x + (hash(game.frame, 7) - 0.5) * 0.7,
          memory.place.y + place.y,
          memory.place.z + place.z + hash(game.frame, 8) * 1.3,
          0,
          0,
          2.2,
          0.9,
          1,
          hash(game.frame, 9) < 0.5 ? 0xffe0a0 : 0xec8a32,
          { gravity: -0.05, glow: 1, floor: 0, sway: 3 },
        );
      }
  }
  if (memory && memory.scene === EPILOGUE) {
    const time = memory.time,
      progress = clamp01(time / 4.2),
      x = memory.place.x + 0.1,
      y = memory.place.y + lerp(9.2, 2.5, smoothstep(0, 1, progress)),
      cell =
        time < 4.1 ? view.atlas.cells['cat' + (((time * 7) | 0) & 1)] : view.atlas.cells[time > 6.5 ? 'cat2' : 'cat0'];
    view.gfx.addSprite({
      x,
      y,
      z: memory.place.z + (time < 4.1 ? Math.abs(Math.sin(time * 11)) * 0.06 : 0),
      atlasX: cell.atlasX,
      atlasY: cell.atlasY,
      width: cell.width,
      height: cell.height,
      offsetX: -cell.anchorX,
      offsetY: -cell.anchorY,
      flags: 0,
      sky: 255,
    });
    view.gfx.addEffect(
      EFFECT_SHAPES.glow,
      x,
      y + 0.05,
      memory.place.z + 0.03,
      9,
      4,
      8,
      3,
      20,
      110,
      0,
      0,
      0,
      0,
      1,
      1.2,
      0,
    );
    if (time > 5.2 && time < 10.4)
      addLight(memory.place.x + 1.4, memory.place.y + 1.2, memory.place.z + 1, 3.4, AMBER, 0.7);
    drawReunion(time);
  }
  view.memoryStrength = damp(
    view.memoryStrength,
    memory && memory.time < memory.end - 0.7 ? numberAt(memory.scene.dark, memory.time, 0.8) : 0,
    2.6,
    dt,
  );
};
// the evening gives way while something is remembered
export const darkenForMemory = (env: Env, strength: number): Env => {
  const darken = ([red, green, blue]: Vec3, amount: number): Vec3 => [
    red * (1 - amount * strength),
    green * (1 - amount * strength),
    blue * (1 - amount * strength),
  ];
  return {
    ...env,
    sunStrength: env.sunStrength * (1 - 0.74 * strength),
    ambient: darken(env.ambient, 0.48),
    ambientLow: darken(env.ambientLow, 0.4),
    fogColor: darken(env.fogColor, 0.5),
    backdropTop: darken(env.backdropTop, 0.55),
    backdropBottom: darken(env.backdropBottom, 0.55),
    vignette: lerp(env.vignette, 0.7, strength),
    bloom: lerp(env.bloom, 1.0, strength),
  };
};
