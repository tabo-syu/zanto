// 拾った物と、その使い道（敵の灯籠をかぶる、帰りの火種で広場へ戻る）
import { game } from '../game_state';
import { burstParticles, addRing } from '../effects';
import { saveGame } from '../save';
import { returnLifts } from '../objects/lifts';
import type { Player } from './player';
import type { ItemKind } from '../../stage/types';
import type { Vec2 } from '../../math/vector';

export const ITEM: Record<ItemKind, [name: string, text: string]> = {
  // the lantern raises numbers (body, breath, blade). What lies in the stage lets you do one new thing, and each has its price
  ember: ['帰りの火種', '広場の灯籠へ 帰る\n火の粉は 減らない　三度まで'],
  mask: ['敵の灯籠', 'かぶると 敵に気づかれない\n体力が 減りつづける'],
  flint: ['火打ち石', '溜めきって 斬ると 炎が走る'],
  mirror: ['銅の鏡', '回避の 出だしの一瞬だけ\n矢や壺を はね返す'],
  drop: ['雫の器', '持てる雫が 1つ増える'],
  handle: ['水門の取っ手', '水門を 開けられる'],
  spark: ['火の粉', ''],
  mem: ['町の記憶', ''],
};
// what you carry follows from what you have picked up
export const updateBelongings = () => {
  const player = game.player,
    has: Player['has'] = (player.has = {});
  let extraDrops = 0;
  for (const item of game.items)
    if (item.got) {
      if (item.kind === 'drop') extraDrops++;
      else if (item.kind !== 'spark' && item.kind !== 'mem') has[item.kind] = 1;
    }
  player.dropMax = 3 + extraDrops;
  if (!has.mask) player.mask = 0;
};
export const countMemories = (): Vec2 => [
  game.items.filter((item) => item.kind === 'mem' && item.got).length,
  game.level.items.filter((item) => item.kind === 'mem').length,
];
// a husk's lantern over your own head. The ordinary ones take you for one of them; it burns what keeps you alive
export const wearMask = (isOn: number) => {
  const player = game.player;
  if (isOn && (!player.has.mask || player.dead || game.bossOn || player.air)) return;
  player.mask = isOn ? 1 : 0;
  game.sfx(isOn ? 'maskOn' : 'maskOff', player.x, player.y, player.z);
  burstParticles(player.x, player.y, player.z + 1.3, 12, isOn ? [0xff6a9c, 0xe0256e] : [0xffc35e, 0xfff2bf], {
    speed: 2.4,
    upSpeed: 2,
    life: 0.5,
    glow: 1,
    gravity: 0.2,
  });
  if (isOn && !game.seen.mask) {
    game.seen.mask = 1;
    game.say('どのボタンでも 外れる', 3);
  }
  if (!isOn)
    for (const foe of game.foes)
      if (
        !foe.dead &&
        !foe.alert &&
        foe.state === 'idle' &&
        Math.hypot(foe.x - player.x, foe.y - player.y) < 3.2 &&
        Math.abs(foe.z - player.z) < 1.5
      ) {
        foe.alert = 1;
        foe.set('notice');
      }
};
// the last ember of the lamplighter before you: back to the great lantern with all you carry, three times in a journey. It takes a moment, and a blow ends it
export const whyCannotGoHome = (): string | null =>
  !game.lampLit
    ? '広場の灯籠に 火がない'
    : game.bossOn
      ? '霧の中では 使えない'
      : game.ember <= 0
        ? '火種は もう 残っていない'
        : null;
export const startGoingHome = () => {
  const player = game.player;
  if (whyCannotGoHome() || player.dead || player.air || !['idle', 'run', 'home'].includes(player.action)) return;
  player.mask = 0;
  player.set('home');
  player.velocityX = player.velocityY = 0;
  game.sfx('kindle', player.x, player.y, player.z);
};
export const arriveHome = () => {
  const player = game.player,
    lamp = game.level.lamp;
  game.ember--;
  burstParticles(player.x, player.y, player.z + 0.6, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
    speed: 4,
    upSpeed: 7,
    life: 1,
    gravity: -0.05,
    glow: 1,
    floor: 0,
  });
  player.set('idle');
  player.ladder = null;
  player.place(lamp.x, lamp.y + 1.5, 0, Math.PI / 2);
  player.invincible = 1;
  returnLifts();
  game.slice = null;
  game.sliceUp = 0;
  game.show('warp');
  game.sfx('regain', player.x, player.y, player.z);
  for (const foe of game.foes)
    if (foe.alert && !foe.dead && foe.type !== 'boss') {
      foe.free();
      foe.set('return');
    }
  addRing(player.x, player.y, 0.06, 5, 0xffc35e, 0.6, 4);
  burstParticles(player.x, player.y, 0.4, 30, [0xffc35e, 0xfff2bf], {
    speed: 3,
    upSpeed: 5,
    life: 1,
    gravity: -0.05,
    glow: 1,
    floor: 0,
  });
  game.stats.home = (game.stats.home || 0) + 1;
  saveGame();
};
