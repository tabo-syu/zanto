// 拾った物と、その使い道（敵の灯籠をかぶる、帰りの火種で広場へ戻る）
import { game } from '../game_state';
import { burstParticles, addRing } from '../effects';
import { saveGame } from '../save';
import type { Player } from './player';
import type { ItemKind } from '../../stage/types';
import type { Vec2 } from '../../math/vector';

export const ITEM: Record<ItemKind, [name: string, text: string]> = {
  // the lantern raises numbers (body, breath, blade). What lies in the stage lets you do one new thing, and each has its price
  ember: ['帰りの火種', '広場の灯籠へ 帰る\n火の粉は 減らない　三度まで'],
  mask: ['敵の灯籠', 'かぶると 敵に気づかれない\n体力が 減りつづける'],
  flint: ['火打ち石', '溜めきって 斬ると 炎が走る\n灯や 枯れたつたに 火がつく'],
  mirror: ['銅の鏡', '回避の 出だしの一瞬だけ\n矢や壺を はね返す'],
  drop: ['雫の器', '持てる雫が 1つ増える'],
  handle: ['水門の取っ手', '井戸の底の 先にある\n水門を 開けられる'],
  spark: ['火の粉', ''],
  mem: ['町の記憶', ''],
};
// what you carry follows from what you have picked up
export const updateBelongings = () => {
  const p = game.player,
    h: Player['has'] = (p.has = {});
  let n = 0;
  for (const i of game.items)
    if (i.got) {
      if (i.kind === 'drop') n++;
      else if (i.kind !== 'spark' && i.kind !== 'mem') h[i.kind] = 1;
    }
  p.dropMax = 3 + n;
  if (!h.mask) p.mask = 0;
};
export const countMemories = (): Vec2 => [
  game.items.filter((i) => i.kind === 'mem' && i.got).length,
  game.level.items.filter((i) => i.kind === 'mem').length,
];
// a husk's lantern over your own head. The ordinary ones take you for one of them; it burns what keeps you alive
export const wearMask = (on: number) => {
  const p = game.player;
  if (on && (!p.has.mask || p.dead || game.bossOn || p.air)) return;
  p.mask = on ? 1 : 0;
  game.sfx(on ? 'maskOn' : 'maskOff', p.x, p.y, p.z);
  burstParticles(p.x, p.y, p.z + 1.3, 12, on ? [0xff6a9c, 0xe0256e] : [0xffc35e, 0xfff2bf], {
    speed: 2.4,
    upSpeed: 2,
    life: 0.5,
    glow: 1,
    gravity: 0.2,
  });
  if (on && !game.seen.mask) {
    game.seen.mask = 1;
    game.say('どのボタンでも 外れる', 3);
  }
  if (!on)
    for (const f of game.foes)
      if (
        !f.dead &&
        !f.alert &&
        f.state === 'idle' &&
        Math.hypot(f.x - p.x, f.y - p.y) < 3.2 &&
        Math.abs(f.z - p.z) < 1.5
      ) {
        f.alert = 1;
        f.set('notice');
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
  const p = game.player;
  if (whyCannotGoHome() || p.dead || p.air || !['idle', 'run', 'home'].includes(p.action)) return;
  p.mask = 0;
  p.set('home');
  p.velocityX = p.velocityY = 0;
  game.sfx('kindle', p.x, p.y, p.z);
};
export const arriveHome = () => {
  const p = game.player,
    l = game.level.lamp;
  game.ember--;
  burstParticles(p.x, p.y, p.z + 0.6, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
    speed: 4,
    upSpeed: 7,
    life: 1,
    gravity: -0.05,
    glow: 1,
    floor: 0,
  });
  p.set('idle');
  p.ladder = null;
  p.place(l.x, l.y + 1.5, 0, Math.PI / 2);
  p.invincible = 1;
  game.slice = null;
  game.sliceUp = 0;
  game.show('warp');
  game.sfx('regain', p.x, p.y, p.z);
  for (const f of game.foes)
    if (f.alert && !f.dead && f.type !== 'boss') {
      f.free();
      f.set('return');
    }
  addRing(p.x, p.y, 0.06, 5, 0xffc35e, 0.6, 4);
  burstParticles(p.x, p.y, 0.4, 30, [0xffc35e, 0xfff2bf], {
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
