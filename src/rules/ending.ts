// 大灯に火を入れてからの、ルールの側の進み方。描く所（画面を写し取って一枚の絵にする）は src/view/scene/ending_picture.ts にある
import { game } from './game_state';
import { shakeScreen } from './effects';
import { lerp, smoothstep, easeInOut, clamp01 } from '../math/numbers';
import { PLACES } from '../stage/places';
import { EPILOGUE } from '../stage/memories';
import { saveGame } from './save';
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

// 町の記憶をすべて見つけていれば、最後の場面を見せる
const epilogue = (ending: EndingState, lamp: GreatLamp, dt: number) => {
  const all = countMemories();
  if (all[0] < all[1] || ending.time <= 3.4 || ending.epilogueDone) return;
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
  game.time += dt;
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

// 題名の画面の後ろで、水車や歯車だけが回る
export const stepTitleScene = (dt: number) => {
  game.time += dt;
  for (const object of game.objects)
    if (object.type === 'wheel' || object.type === 'gear') object.angle = (object.angle || 0) + object.spinSpeed * dt;
};
