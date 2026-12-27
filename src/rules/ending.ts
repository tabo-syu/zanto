// 大灯に火を入れてからの、ルールの側の進み方。描く所（画面を写し取って一枚の絵にする）は src/view/scene/ending_picture.ts にある
import { game } from './game_state';
import { shakeScreen } from './effects';
import { lerp, smoothstep, easeInOut, clamp01 } from '../math/numbers';
import { PLACES as PL } from '../stage/places';
import { EPILOGUE } from '../stage/memories';
import { saveGame } from './save';
import { countMemories } from './player/belongings';
import type { EndingState } from './types';
import type { GreatLamp } from '../stage/types';

const GL = PL.greatLamp;

export const startEnding = () => {
  game.flags.won = 1;
  saveGame();
  game.ended = 1;
  game.lock = 1;
  game.ending = { time: 0 };
  game.player.dir = Math.atan2(GL.y - game.player.y, GL.x - game.player.x);
  game.player.set('idle');
  game.sfx('ending');
  game.cameraTarget = GL.look;
};

// 町の記憶をすべて見つけていれば、最後の場面を見せる
const epilogue = (e: EndingState, gl: GreatLamp, dt: number) => {
  const all = countMemories();
  if (all[0] < all[1] || e.time <= 3.4 || e.epilogueDone) return;
  const at = GL.epilogue;
  game.memory ||= { scene: EPILOGUE, place: GL.front, time: 0, end: 11.4, nextNote: 0, cameraStep: 9 };
  const M = game.memory;
  M.time += dt;
  gl.calm = smoothstep(0, 1.6, M.time) * (1 - smoothstep(M.end - 1, M.end, M.time));
  e.time = 3.41;
  if (M.time * 1.7 > M.nextNote && M.nextNote < 16) game.sfx('memo', GL.front.x, GL.front.y, GL.front.z, M.nextNote++);
  game.cameraTarget = { ...at, y: lerp(at.from, at.y, smoothstep(0, 4, M.time)) };
  game.player.dir = lerp(-Math.PI / 2, 0.7, smoothstep(2.6, 3.4, M.time));
  if (M.time > M.end) {
    game.memory = null;
    e.epilogueDone = 1;
    game.cameraTarget = GL.look;
  }
};

// game.ended の間は、stepGame の代わりにこれが時間を進める
export const stepEnding = (dt: number) => {
  const e = game.ending!;
  e.time += dt;
  if (e.time > 0.8) game.orb = null;
  const gl = game.objectById.greatlamp;
  gl.lit = smoothstep(0.8, 3.2, e.time);
  if (e.time > 0.8 && !e.flashed) {
    e.flashed = 1;
    shakeScreen(5, 1.2);
    game.dawn = 1;
  }
  game.time += dt;
  epilogue(e, gl, dt);
};

// 一枚の絵ができた。ここから、歩いた道と記録を順に見せる
export const finishEndingPicture = () => {
  const e = game.ending!;
  e.pictureDone = 1;
  e.time = 5.4;
};

// 灯籠に最初の火を入れた後、塔を下から上まで見せる
export const stepTowerPan = (dt: number) => {
  if (!game.panTower) return;
  game.panTime = game.panTime + dt;
  const t = game.panTime;
  game.lock = 1;
  game.cameraTarget =
    t < 4.2 ? { ...PL.towerPan, z: lerp(PL.towerPan.startZ, PL.towerPan.endZ, easeInOut(clamp01(t / 2.6))) } : null;
  if (t > 5) {
    game.panTower = 0;
    game.panTime = 0;
    game.lock = 0;
    game.cameraTarget = null;
  }
};

// 題名の画面の後ろで、水車や歯車だけが回る
export const stepTitleScene = (dt: number) => {
  game.time += dt;
  for (const o of game.objects)
    if (o.type === 'wheel' || o.type === 'gear') o.angle = (o.angle || 0) + o.spinSpeed * dt;
};
