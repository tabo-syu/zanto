// 決まった流れの演出と、少し後に動かす処理の予約
import { G } from './game_state';
import type { Seq, SeqOpt } from './types';

export const playSequence = (len: number, f: Seq['f'], end?: () => void, o: SeqOpt = {}) => {
  G.seq = { t: 0, len, f, end, ...o };
  G.lock = o.free ? 0 : 1;
};
export const runAfter = (t: number, f: () => void) => G.timers.push({ t, f });

// 予約した処理を時間が来たら動かし、演出を進める
export const stepSequence = (dt: number) => {
  for (let i = G.timers.length - 1; i >= 0; i--)
    if ((G.timers[i].t -= dt) <= 0) {
      const f = G.timers[i].f;
      G.timers.splice(i, 1);
      f();
    }
  const s = G.seq;
  if (!s) return;
  s.t += dt;
  s.f(s.t, dt);
  if (s.t >= s.len) {
    G.seq = null;
    if (!s.keepLock) G.lock = 0;
    if (!s.free) G.grace = G.time + 0.6;
    s.end?.();
  }
};
