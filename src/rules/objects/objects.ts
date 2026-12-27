// 仕掛けの全体。近くの調べられる物を選んで使う、毎回動かす
import { G } from '../game_state';
import { stepsToPlayer } from '../paths';
import { kindOf } from './object_kinds';
import { stepSequence } from '../sequence';
import { stepExploration } from '../exploration';
import { stepSlice } from './lifts';
import { stepBarrel } from './barrels';
import { stepItem, stepMemo, stepLost } from './items';
import type { Player } from '../player/player';
import type { Prompt, Input } from '../types';
import type { Obj, LevelText } from '../../stage/types';
import type { XYZ } from '../../math/vector';

// nothing is worked with a hostile lantern at your back: mechanisms are the reward for clearing the way
const chased = (p: Player) =>
  G.foes.some(
    (f) =>
      f.alert &&
      !f.dead &&
      !f.hidden &&
      !f.fly &&
      f.st !== 'return' &&
      f.type !== 'boss' &&
      Math.abs(f.z - p.z) < 1.6 &&
      Math.hypot(f.x - p.x, f.y - p.y) < 6.5 &&
      stepsToPlayer(f) < 11,
  );

// 近くの調べられる物を選び、ボタンが押されていたら使う
const updatePrompt = (p: Player, dt: number) => {
  let b: Prompt | null = null,
    bd = 1;
  if (!p.dead && !G.lock && !G.panTower && !p.air && p.act !== 'climb' && p.act !== 'rest')
    for (const o of G.objs) {
      const kind = kindOf(o);
      if (!kind.label) continue;
      const { x, y, z } = o as Obj & XYZ,
        s = kind.at ? kind.at(o, p) : [x, y, z];
      if (Math.abs(p.z - s[2]) > 0.8) continue;
      const d = Math.hypot(p.x - s[0], p.y - s[1]) / (kind.reach || 1.75);
      if (d < bd) {
        const l = kind.label(o, p);
        if (l) {
          bd = d;
          b = { o, label: l, x: s[0], y: s[1], z: s[2] };
        }
      }
    }
  let txt: LevelText | null = null;
  for (const t of G.L.texts) if (Math.abs(t.z - p.z) < 0.6 && Math.hypot(t.x - p.x, t.y - p.y) < 1.6) txt = t;
  if (txt && !b) b = { label: '読む', text: txt, x: txt.x, y: txt.y, z: txt.z };
  if (b?.o && !kindOf(b.o).anytime) b.off = chased(p);
  G.prompt = b;
  G.useT -= dt;
  if (b && G.useT > -dt && !p.busy) {
    G.useT = -9;
    if (b.text) {
      if (b.text.know) G.seen[b.text.know] = 1;
      G.say(b.text.s, 4.5, [p.x, p.y]);
      G.sfx('read', p.x, p.y, p.z);
    } else if (b.o) {
      const kind = kindOf(b.o);
      if (b.off) {
        G.sfx('locked', p.x, p.y, p.z);
        G.say(kind.busy || '敵がいる間は 動かせない', 1.5);
      } else kind.use?.(b.o, p);
    }
  }
};

export const stepObjects = (I: Input, dt: number) => {
  const p = G.player;
  stepSequence(dt);
  if (!G.dead && !G.ended) G.stats.time += dt;
  if (G.lampLit) G.lampT += dt;
  if (G.gainT > 0) G.gainT -= dt;
  stepExploration(p, dt);
  updatePrompt(p, dt);
  for (const o of G.objs) kindOf(o).step?.(o, p, dt);
  stepSlice(p, dt);
  for (const b of G.barrels) stepBarrel(p, b, dt);
  if (G.frame % 120 === 0) G.barrels = G.barrels.filter((b) => b.home || !b.dead);
  if (!p.dead) for (const i of G.items) stepItem(p, i);
  stepMemo(I, p, dt);
  stepLost(p, dt);
  if (G.dead) G.dead.t += dt;
};
