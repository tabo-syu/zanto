// 拾った物と、その使い道（敵の灯籠をかぶる、帰りの火種で広場へ戻る）
import { G } from '../game_state';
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
  const p = G.player,
    h: Player['has'] = (p.has = {});
  let n = 0;
  for (const i of G.items)
    if (i.got) {
      if (i.kind === 'drop') n++;
      else if (i.kind !== 'spark' && i.kind !== 'mem') h[i.kind] = 1;
    }
  p.dropMax = 3 + n;
  if (!h.mask) p.mask = 0;
};
export const countMemories = (): Vec2 => [
  G.items.filter((i) => i.kind === 'mem' && i.got).length,
  G.L.items.filter((i) => i.kind === 'mem').length,
];
// a husk's lantern over your own head. The ordinary ones take you for one of them; it burns what keeps you alive
export const wearMask = (on: number) => {
  const p = G.player;
  if (on && (!p.has.mask || p.dead || G.bossOn || p.air)) return;
  p.mask = on ? 1 : 0;
  G.sfx(on ? 'maskOn' : 'maskOff', p.x, p.y, p.z);
  burstParticles(p.x, p.y, p.z + 1.3, 12, on ? [0xff6a9c, 0xe0256e] : [0xffc35e, 0xfff2bf], {
    sp: 2.4,
    up: 2,
    life: 0.5,
    em: 1,
    g: 0.2,
  });
  if (on && !G.seen.mask) {
    G.seen.mask = 1;
    G.say('どのボタンでも 外れる', 3);
  }
  if (!on)
    for (const f of G.foes)
      if (
        !f.dead &&
        !f.alert &&
        f.st === 'idle' &&
        Math.hypot(f.x - p.x, f.y - p.y) < 3.2 &&
        Math.abs(f.z - p.z) < 1.5
      ) {
        f.alert = 1;
        f.set('notice');
      }
};
// the last ember of the lamplighter before you: back to the great lantern with all you carry, three times in a journey. It takes a moment, and a blow ends it
export const whyCannotGoHome = (): string | null =>
  !G.lampLit
    ? '広場の灯籠に 火がない'
    : G.bossOn
      ? '霧の中では 使えない'
      : G.ember <= 0
        ? '火種は もう 残っていない'
        : null;
export const startGoingHome = () => {
  const p = G.player;
  if (whyCannotGoHome() || p.dead || p.air || !['idle', 'run', 'home'].includes(p.act)) return;
  p.mask = 0;
  p.set('home');
  p.vx = p.vy = 0;
  G.sfx('kindle', p.x, p.y, p.z);
};
export const arriveHome = () => {
  const p = G.player,
    l = G.L.lamp;
  G.ember--;
  burstParticles(p.x, p.y, p.z + 0.6, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
    sp: 4,
    up: 7,
    life: 1,
    g: -0.05,
    em: 1,
    floor: 0,
  });
  p.set('idle');
  p.lad = null;
  p.place(l.x, l.y + 1.5, 0, Math.PI / 2);
  p.inv = 1;
  G.slice = null;
  G.sliceUp = 0;
  G.show('warp');
  G.sfx('regain', p.x, p.y, p.z);
  for (const f of G.foes)
    if (f.alert && !f.dead && f.type !== 'boss') {
      f.free();
      f.set('return');
    }
  addRing(p.x, p.y, 0.06, 5, 0xffc35e, 0.6, 4);
  burstParticles(p.x, p.y, 0.4, 30, [0xffc35e, 0xfff2bf], { sp: 3, up: 5, life: 1, g: -0.05, em: 1, floor: 0 });
  G.stats.home = (G.stats.home || 0) + 1;
  saveGame();
};
