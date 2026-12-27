// 決まった流れの演出と、少し後に動かす処理の予約
import { game } from './game_state';
import type { Sequence, SequenceOptions } from './types';

export const playSequence = (len: number, f: Sequence['update'], end?: () => void, o: SequenceOptions = {}) => {
  game.sequence = { time: 0, length: len, update: f, end, ...o };
  game.lock = o.free ? 0 : 1;
};
export const runAfter = (t: number, f: () => void) => game.timers.push({ time: t, action: f });

// 予約した処理を時間が来たら動かし、演出を進める
export const stepSequence = (dt: number) => {
  for (let i = game.timers.length - 1; i >= 0; i--)
    if ((game.timers[i].time -= dt) <= 0) {
      const f = game.timers[i].action;
      game.timers.splice(i, 1);
      f();
    }
  const s = game.sequence;
  if (!s) return;
  s.time += dt;
  s.update(s.time, dt);
  if (s.time >= s.length) {
    game.sequence = null;
    if (!s.keepLock) game.lock = 0;
    if (!s.free) game.grace = game.time + 0.6;
    s.end?.();
  }
};
