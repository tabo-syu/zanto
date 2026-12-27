// 決まった流れの演出と、少し後に動かす処理の予約
import { game } from './game_state';
import type { Sequence, SequenceOptions } from './types';

export const playSequence = (
  length: number,
  update: Sequence['update'],
  end?: () => void,
  options: SequenceOptions = {},
) => {
  game.sequence = { time: 0, length, update, end, ...options };
  game.lock = options.free ? 0 : 1;
};
export const runAfter = (delay: number, action: () => void) => game.timers.push({ time: delay, action });

// 予約した処理を時間が来たら動かし、演出を進める
export const stepSequence = (dt: number) => {
  for (let i = game.timers.length - 1; i >= 0; i--)
    if ((game.timers[i].time -= dt) <= 0) {
      const action = game.timers[i].action;
      game.timers.splice(i, 1);
      action();
    }
  const sequence = game.sequence;
  if (!sequence) return;
  sequence.time += dt;
  sequence.update(sequence.time, dt);
  if (sequence.time >= sequence.length) {
    game.sequence = null;
    if (!sequence.keepLock) game.lock = 0;
    if (!sequence.free) game.grace = game.time + 0.6;
    sequence.end?.();
  }
};
