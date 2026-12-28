// 大灯に火を入れてからの、ルールの側の進み方。描く所（画面を写し取って一枚の絵にする）は src/view/scene/ending_picture.ts にある
import { game, TICK_SECONDS } from './game_state';
import { settleCamera, shakeScreen, stepEffects } from './effects';
import { lerp, lerpAngle, smoothstep, easeInOut, clamp01 } from '../math/numbers';
import { PLACES } from '../stage/places';
import { EPILOGUE } from '../stage/memories';
import { saveGame } from './save';
import { spawnFoes, isTownsman } from './foes/foes';
import { countMemories } from './player/belongings';
import type { EndingState } from './types';
import type { GreatLamp } from '../stage/types';

const LAMP_PLACE = PLACES.greatLamp;

export const startEnding = () => {
  game.flags.won = 1;
  saveGame();
  game.ended = 1;
  game.lock = 1;
  game.ending = { time: 0 };
  game.player.dir = Math.atan2(LAMP_PLACE.y - game.player.y, LAMP_PLACE.x - game.player.x);
  game.player.set('idle');
  game.sfx('ending');
  game.cameraTarget = LAMP_PLACE.look;
};

// 大灯の火が届いた所を、町、凍った川の源、船着き場の順に見せる
const TOWN_END = 4.6,
  SOURCE_END = TOWN_END + 4.2,
  RIVER_END = SOURCE_END + 4.6,
  HOLE_FULL = 0.8;
const showDawn = (ending: EndingState, dt: number) => {
  if (ending.time <= 3.4 || ending.dawnShown) return;
  if (ending.dawnTime === undefined) {
    ending.dawnTime = 0;
    spawnFoes();
    // whoever stood in the gorge has left it: the river comes back there
    game.foes = game.foes.filter((foe) => foe.type !== 'boss' && foe.z > PLACES.fullRiver.height);
  }
  const before = ending.dawnTime,
    time = (ending.dawnTime += dt);
  ending.time = 3.41;
  game.cameraTarget =
    time < TOWN_END ? PLACES.townAtDawn : time < SOURCE_END ? PLACES.sourceAtDawn : PLACES.riverAtDawn;
  recallTown(time, dt);
  game.thaw = smoothstep(TOWN_END + 0.8, TOWN_END + 2.8, time);
  if (time > TOWN_END + 1.8) fillRiver(time - TOWN_END - 1.8);
  const { x, y, z } = LAMP_PLACE.front;
  [1.5, 2, 2.5].forEach((noteTime, note) => {
    if (before < noteTime && time >= noteTime) game.sfx('kindleS', x, y, z, note);
  });
  if (before < TOWN_END + 1.8 && time >= TOWN_END + 1.8) game.sfx('gush', x, y, z);
  if (time > RIVER_END) {
    ending.dawnShown = 1;
    game.cameraTarget = LAMP_PLACE.look;
  }
};
// 倒れた人も起き上がって塔を見上げる。かぶった灯籠が赤から元の橙に戻り、町の人は自分が誰かを思い出す
const recallTown = (time: number, dt: number) => {
  game.recalled = smoothstep(1.4, 3, time);
  for (const foe of game.foes)
    if (isTownsman(foe)) {
      foe.lit = smoothstep(0.2, 0.8, time);
      foe.dir = lerpAngle(foe.dir, Math.atan2(LAMP_PLACE.y - foe.y, LAMP_PLACE.x - foe.x), 1 - Math.exp(-3 * dt));
    }
};
// 川の水が、船着き場の高さまで戻る。岸に残された舟も浮く
const fillRiver = (time: number) => {
  const { water } = game,
    { body, height } = PLACES.fullRiver;
  water.filled[body] = 1;
  // first the hole that leads down to the graves fills up, then the water runs over the ground of the gorge
  water.z[body] =
    time < HOLE_FULL
      ? lerp(PLACES.graveRoof, PLACES.river, time / HOLE_FULL)
      : lerp(PLACES.river, height, smoothstep(HOLE_FULL, HOLE_FULL + 5, time));
  game.fallFlow = smoothstep(0, 1.6, time);
  for (const prop of game.props)
    if (prop.name === 'boat' && prop.z < height) prop.z = Math.max(prop.z, water.z[body] - 0.15);
};

// 町の記憶をすべて見つけていれば、最後の場面を見せる
const epilogue = (ending: EndingState, lamp: GreatLamp, dt: number) => {
  const all = countMemories();
  if (all[0] < all[1] || !ending.dawnShown || ending.epilogueDone) return;
  const place = LAMP_PLACE.epilogue;
  game.memory ||= { scene: EPILOGUE, place: LAMP_PLACE.front, time: 0, end: 11.4, nextNote: 0, cameraStep: 9 };
  const memory = game.memory;
  memory.time += dt;
  lamp.calm = smoothstep(0, 1.6, memory.time) * (1 - smoothstep(memory.end - 1, memory.end, memory.time));
  ending.time = 3.41;
  if (memory.time * 1.7 > memory.nextNote && memory.nextNote < 16)
    game.sfx('memo', LAMP_PLACE.front.x, LAMP_PLACE.front.y, LAMP_PLACE.front.z, memory.nextNote++);
  game.cameraTarget = { ...place, y: lerp(place.from, place.y, smoothstep(0, 4, memory.time)) };
  game.player.dir = lerp(-Math.PI / 2, 0.7, smoothstep(2.6, 3.4, memory.time));
  if (memory.time > memory.end) {
    game.memory = null;
    ending.epilogueDone = 1;
    game.cameraTarget = LAMP_PLACE.look;
  }
};

// game.ended の間は、stepGame の代わりにこれが時間を進める
export const stepEnding = (dt: number) => {
  const ending = game.ending!;
  ending.time += dt;
  if (ending.time > 0.8) game.orb = null;
  const lamp = game.objectById.greatlamp;
  lamp.lit = smoothstep(0.8, 3.2, ending.time);
  if (ending.time > 0.8 && !ending.flashed) {
    ending.flashed = 1;
    shakeScreen(5, 1.2);
    game.dawn = 1;
  }
  const tick = Math.floor(game.time / TICK_SECONDS);
  game.time += dt;
  game.frame += Math.floor(game.time / TICK_SECONDS) - tick; // stepGame, which counts them otherwise, stands still
  settleCamera(dt);
  stepEffects(dt);
  showDawn(ending, dt);
  epilogue(ending, lamp, dt);
};

// 一枚の絵ができた。ここから、歩いた道と記録を順に見せる
export const finishEndingPicture = () => {
  const ending = game.ending!;
  ending.pictureDone = 1;
  ending.time = 5.4;
};

// 灯籠に最初の火を入れた後、塔を下から上まで見せる
export const stepTowerPan = (dt: number) => {
  if (!game.panTower) return;
  game.panTime = game.panTime + dt;
  const time = game.panTime;
  game.lock = 1;
  // all that he still knows of himself. That the great lamp is dark, and that he has to go up there, one sees
  if (time > 1.6 && time - dt <= 1.6) game.say('覚えているのは 灯をともす仕事だけ', 4.2);
  game.cameraTarget =
    time < 4.2
      ? { ...PLACES.towerPan, z: lerp(PLACES.towerPan.startZ, PLACES.towerPan.endZ, easeInOut(clamp01(time / 2.6))) }
      : null;
  if (time > 5) {
    game.panTower = 0;
    game.panTime = 0;
    game.lock = 0;
    game.cameraTarget = null;
  }
};

// 題名の画面の後ろで、歯車と、水門を開けた後の水車だけが回る
export const stepTitleScene = (dt: number) => {
  game.time += dt;
  for (const object of game.objects)
    if (object.type === 'gear' || (object.type === 'wheel' && game.flags.drain))
      object.angle = (object.angle || 0) + object.spinSpeed * dt;
};
