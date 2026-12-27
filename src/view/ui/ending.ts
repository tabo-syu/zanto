// 結末のあとの記録
import { clamp01 } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { In } from '../input';
import { countMemories } from '../../rules/player/belongings';
import { context, box, text } from './canvas';
import { UI } from './ui_state';
import { hit } from './menu';
import type { Item } from '../../stage/types';

export const ending = () => {
  const e = game.ending;
  if (!e || !e.pictureDone) return;
  const a = clamp01((e.time - 9.4) * 0.7);
  if (a <= 0) return;
  context.globalAlpha = a;
  const s = game.stats,
    m = Math.floor(s.time / 60),
    sec = Math.floor(s.time % 60);
  const countFinds = (items: Item[]) => items.filter((i) => i.kind !== 'spark' && i.kind !== 'mem').length,
    got = countFinds(game.items.filter((i) => i.got)),
    all = countFinds(game.level.items);
  const L = [
    [
      '時間',
      (game.loop ? '二三四五六七八九'[game.loop - 1] + '周目　' : '') + m + '分' + String(sec).padStart(2, '0') + '秒',
    ],
    ['倒れた回数', String(s.deaths)],
    ['町の記憶', countMemories().join(' / ')],
    ['見つけた物', got + ' / ' + all],
    [
      '開いた道',
      ['s1', 's2', 's3', 's4', 's5', 'court', 'plank', 'shrine', 'house'].filter((k) => game.flags[k]).length + ' / 9',
    ],
    [
      '灯した明かり',
      game.objects.filter((o) => o.type === 'post' && o.flag && o.activated).length + ' / ' + game.level.postCount,
    ],
  ]; // upright: two columns under the picture, so that nothing of the way you came is covered. Sideways: one column beside it
  const up = UI.w <= UI.h,
    w = up ? Math.min(UI.w - 10, 332) : 186,
    h = up ? 76 : 138,
    x = Math.round(up ? (UI.w - w) / 2 : UI.w - w - 14),
    y = UI.h - h - 26;
  if (up) {
    if (game.loop) L[0][0] = '';
    L[5][0] = '明かり';
  }
  box(x, y, w, h, 0.8);
  L.forEach((r, i) => {
    const q = up ? w / 2 : w,
      X = x + (up && i & 1 ? q : 0),
      Y = y + 6 + (up ? i >> 1 : i) * 21;
    text(r[0], X + 10, Y, '#c8bcdc');
    text(q < 150 ? r[1].replace(' / ', '/') : r[1], X + q - 10, Y, '#ffe2b0', { al: 'r' });
  });
  if (e.time > 13) {
    context.globalAlpha = a * (0.6 + 0.4 * Math.sin(UI.t * 3));
    text(
      In.dev === 'touch' ? 'タップで タイトルへ' : In.dev === 'pad' ? 'Aで タイトルへ' : 'Enterで タイトルへ',
      x + w / 2,
      y + h + 3,
      '#fff0d8',
      { al: 'c' },
    );
    hit(0, 0, UI.w, UI.h, () => UI.toTitle());
    UI.items = [{ s: '', f: () => UI.toTitle() }];
  }
  context.globalAlpha = 1;
};
