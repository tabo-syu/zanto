// 仕掛けの全体。近くの調べられる物を選んで使う、毎回動かす
import { game } from '../game_state';
import { stepsToPlayer } from '../paths';
import { kindOf } from './object_kinds';
import { stepSequence } from '../sequence';
import { stepExploration } from '../exploration';
import { stepSlice } from './lifts';
import { stepBarrel } from './barrels';
import { stepItem, stepMemo, stepLost } from './items';
import type { Player } from '../player/player';
import type { Prompt, Input } from '../types';
import type { StageObject, LevelText } from '../../stage/types';
import type { Point3 } from '../../math/vector';

// nothing is worked with a hostile lantern at your back: mechanisms are the reward for clearing the way
const chased = (p: Player) =>
  game.foes.some(
    (f) =>
      f.alert &&
      !f.dead &&
      !f.hidden &&
      !f.fly &&
      f.state !== 'return' &&
      f.type !== 'boss' &&
      Math.abs(f.z - p.z) < 1.6 &&
      Math.hypot(f.x - p.x, f.y - p.y) < 6.5 &&
      stepsToPlayer(f) < 11,
  );

// 近くの調べられる物を選び、ボタンが押されていたら使う
const updatePrompt = (p: Player, dt: number) => {
  let b: Prompt | null = null,
    bd = 1;
  if (!p.dead && !game.lock && !game.panTower && !p.air && p.action !== 'climb' && p.action !== 'rest')
    for (const o of game.objects) {
      const kind = kindOf(o);
      if (!kind.label) continue;
      const { x, y, z } = o as StageObject & Point3,
        s = kind.at ? kind.at(o, p) : [x, y, z];
      if (Math.abs(p.z - s[2]) > 0.8) continue;
      const d = Math.hypot(p.x - s[0], p.y - s[1]) / (kind.reach || 1.75);
      if (d < bd) {
        const l = kind.label(o, p);
        if (l) {
          bd = d;
          b = { object: o, label: l, x: s[0], y: s[1], z: s[2] };
        }
      }
    }
  let txt: LevelText | null = null;
  for (const t of game.level.texts) if (Math.abs(t.z - p.z) < 0.6 && Math.hypot(t.x - p.x, t.y - p.y) < 1.6) txt = t;
  if (txt && !b) b = { label: '読む', text: txt, x: txt.x, y: txt.y, z: txt.z };
  if (b?.object && !kindOf(b.object).anytime) b.blocked = chased(p);
  game.prompt = b;
  game.useTime -= dt;
  if (b && game.useTime > -dt && !p.busy) {
    game.useTime = -9;
    if (b.text) {
      if (b.text.know) game.seen[b.text.know] = 1;
      game.say(b.text.text, 4.5, [p.x, p.y]);
      game.sfx('read', p.x, p.y, p.z);
    } else if (b.object) {
      const kind = kindOf(b.object);
      if (b.blocked) {
        game.sfx('locked', p.x, p.y, p.z);
        game.say(kind.busy || '敵がいる間は 動かせない', 1.5);
      } else kind.use?.(b.object, p);
    }
  }
};

export const stepObjects = (I: Input, dt: number) => {
  const p = game.player;
  stepSequence(dt);
  if (!game.dead && !game.ended) game.stats.time += dt;
  if (game.lampLit) game.lampTime += dt;
  if (game.gainTime > 0) game.gainTime -= dt;
  stepExploration(p, dt);
  updatePrompt(p, dt);
  for (const o of game.objects) kindOf(o).step?.(o, p, dt);
  stepSlice(p, dt);
  for (const b of game.barrels) stepBarrel(p, b, dt);
  if (game.frame % 120 === 0) game.barrels = game.barrels.filter((b) => b.home || !b.dead);
  if (!p.dead) for (const i of game.items) stepItem(p, i);
  stepMemo(I, p, dt);
  stepLost(p, dt);
  if (game.dead) game.dead.time += dt;
};
