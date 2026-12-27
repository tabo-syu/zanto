// 大灯に火を入れてからの、ルールの側の進み方。描く所（画面を写し取って一枚の絵にする）は src/view/scene/ending_picture.ts にある
import { G } from './game_state';
import { shakeScreen } from './effects';
import { lerp, smooth, easeIO, sat } from '../math/numbers';
import { PLACES as PL } from '../stage/places';
import { EPILOGUE } from '../stage/memories';
import { saveGame } from './save';
import { countMemories } from './player/belongings';
import type { EndState } from './types';
import type { GreatLamp } from '../stage/types';

const GL = PL.greatLamp;

export const startEnding = () => {
  G.flags.won = 1;
  saveGame();
  G.ended = 1;
  G.lock = 1;
  G.endS = { t: 0 };
  G.player.dir = Math.atan2(GL.y - G.player.y, GL.x - G.player.x);
  G.player.set('idle');
  G.sfx('ending');
  G.camTo = GL.look;
};

// 町の記憶をすべて見つけていれば、最後の場面を見せる
const epilogue = (e: EndState, gl: GreatLamp, dt: number) => {
  const all = countMemories();
  if (all[0] < all[1] || e.t <= 3.4 || e.ep) return;
  const at = GL.epilogue;
  G.memo ||= { m: EPILOGUE, o: GL.front, t: 0, end: 11.4, note: 0, cam: 9 };
  const M = G.memo;
  M.t += dt;
  gl.calm = smooth(0, 1.6, M.t) * (1 - smooth(M.end - 1, M.end, M.t));
  e.t = 3.41;
  if (M.t * 1.7 > M.note && M.note < 16) G.sfx('memo', GL.front.x, GL.front.y, GL.front.z, M.note++);
  G.camTo = { ...at, y: lerp(at.from, at.y, smooth(0, 4, M.t)) };
  G.player.dir = lerp(-Math.PI / 2, 0.7, smooth(2.6, 3.4, M.t));
  if (M.t > M.end) {
    G.memo = null;
    e.ep = 1;
    G.camTo = GL.look;
  }
};

// G.ended の間は、stepGame の代わりにこれが時間を進める
export const stepEnding = (dt: number) => {
  const e = G.endS!;
  e.t += dt;
  if (e.t > 0.8) G.orb = null;
  const gl = G.ob.greatlamp;
  gl.lit = smooth(0.8, 3.2, e.t);
  if (e.t > 0.8 && !e.fl) {
    e.fl = 1;
    shakeScreen(5, 1.2);
    G.dawn = 1;
  }
  G.time += dt;
  epilogue(e, gl, dt);
};

// 一枚の絵ができた。ここから、歩いた道と記録を順に見せる
export const finishEndingPicture = () => {
  const e = G.endS!;
  e.pic = 1;
  e.t = 5.4;
};

// 灯籠に最初の火を入れた後、塔を下から上まで見せる
export const stepTowerPan = (dt: number) => {
  if (!G.panTower) return;
  G.panT = G.panT + dt;
  const t = G.panT;
  G.lock = 1;
  G.camTo = t < 4.2 ? { ...PL.towerPan, z: lerp(PL.towerPan.z0, PL.towerPan.z1, easeIO(sat(t / 2.6))) } : null;
  if (t > 5) {
    G.panTower = 0;
    G.panT = 0;
    G.lock = 0;
    G.camTo = null;
  }
};

// 題名の画面の後ろで、水車や歯車だけが回る
export const stepTitleScene = (dt: number) => {
  G.time += dt;
  for (const o of G.objs) if (o.t === 'wheel' || o.t === 'gear') o.a = (o.a || 0) + o.w * dt;
};
