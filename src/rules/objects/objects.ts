// 仕掛けの全体。近くの調べられる物を選んで使う、毎回動かす
import { game } from '../game_state';
import { stepsToPlayer } from '../paths';
import { kindOf } from './object_kinds';
import { stepSequence } from '../sequence';
import { stepExploration } from '../exploration';
import { stepSlice } from './lifts';
import { stepBarrel } from './barrels';
import { stepItem, stepMemory, stepLostSparks } from './items';
import type { Player } from '../player/player';
import type { Prompt, Input } from '../types';
import type { StageObject, LevelText } from '../../stage/types';
import type { Point3 } from '../../math/vector';

// nothing is worked with a hostile lantern at your back: mechanisms are the reward for clearing the way
const chased = (player: Player) =>
  game.foes.some(
    (foe) =>
      foe.alert &&
      !foe.dead &&
      !foe.hidden &&
      !foe.fly &&
      foe.state !== 'return' &&
      foe.type !== 'boss' &&
      Math.abs(foe.z - player.z) < 1.6 &&
      Math.hypot(foe.x - player.x, foe.y - player.y) < 6.5 &&
      stepsToPlayer(foe) < 11,
  );

// 近くの調べられる物を選び、ボタンが押されていたら使う
const updatePrompt = (player: Player, dt: number) => {
  let best: Prompt | null = null,
    bestDistance = 1;
  if (
    !player.dead &&
    !game.lock &&
    !game.panTower &&
    !player.air &&
    player.action !== 'climb' &&
    player.action !== 'rest'
  )
    for (const object of game.objects) {
      const kind = kindOf(object);
      if (!kind.label) continue;
      const { x, y, z } = object as StageObject & Point3,
        place = kind.place ? kind.place(object, player) : [x, y, z];
      if (Math.abs(player.z - place[2]) > 0.8) continue;
      const distance = Math.hypot(player.x - place[0], player.y - place[1]) / (kind.reach || 1.75);
      if (distance < bestDistance) {
        const label = kind.label(object, player);
        if (label) {
          bestDistance = distance;
          best = { object, label, x: place[0], y: place[1], z: place[2] };
        }
      }
    }
  let nearText: LevelText | null = null;
  for (const text of game.level.texts)
    if (Math.abs(text.z - player.z) < 0.6 && Math.hypot(text.x - player.x, text.y - player.y) < 1.6) nearText = text;
  if (nearText && !best) best = { label: '読む', text: nearText, x: nearText.x, y: nearText.y, z: nearText.z };
  if (best?.object && !kindOf(best.object).anytime) best.blocked = chased(player);
  game.prompt = best;
  game.useTime -= dt;
  if (best && game.useTime > -dt && !player.busy) {
    game.useTime = -9;
    if (best.text) {
      if (best.text.know) game.seen[best.text.know] = 1;
      game.say(best.text.text, 4.5, [player.x, player.y]);
      game.sfx('read', player.x, player.y, player.z);
    } else if (best.object) {
      const kind = kindOf(best.object);
      if (best.blocked) {
        game.sfx('locked', player.x, player.y, player.z);
        game.say(kind.busy || '敵がいる間は 動かせない', 1.5);
      } else kind.use?.(best.object, player);
    }
  }
};

export const stepObjects = (input: Input, dt: number) => {
  const player = game.player;
  stepSequence(dt);
  if (!game.dead && !game.ended) game.stats.time += dt;
  if (game.lampLit) game.lampTime += dt;
  if (game.gainTime > 0) game.gainTime -= dt;
  stepExploration(player, dt);
  updatePrompt(player, dt);
  for (const object of game.objects) kindOf(object).step?.(object, player, dt);
  stepSlice(player, dt);
  for (const barrel of game.barrels) stepBarrel(player, barrel, dt);
  if (game.frame % 120 === 0) game.barrels = game.barrels.filter((barrel) => barrel.home || !barrel.dead);
  if (!player.dead) for (const item of game.items) stepItem(player, item);
  stepMemory(input, player, dt);
  stepLostSparks(player, dt);
  if (game.dead) game.dead.time += dt;
};
