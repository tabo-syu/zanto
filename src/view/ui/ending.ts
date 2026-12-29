// 結末のあとの記録
import { clamp01 } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { input } from '../input';
import { countMemories } from '../../rules/player/belongings';
import { context, drawBox, drawText } from './canvas';
import { ui } from './ui_state';
import { addHitArea } from './menu';
import type { Item } from '../../stage/types';

/** 結末の「開いた道」で数える、近道と扉の印 */
const OPENED_PATHS = ['s1', 's2', 's3', 's4', 's5', 'court', 'plank', 'shrine', 'house', 'dugdoor'];

export const drawResults = () => {
  const ending = game.ending;
  if (!ending || !ending.pictureDone) return;
  const opacity = clamp01((ending.time - 9.4) * 0.7);
  if (opacity <= 0) return;
  context.globalAlpha = opacity;
  const stats = game.stats,
    minutes = Math.floor(stats.time / 60),
    seconds = Math.floor(stats.time % 60);
  const countFinds = (items: Item[]) => items.filter((item) => item.kind !== 'spark' && item.kind !== 'mem').length,
    foundCount = countFinds(game.items.filter((item) => item.got)),
    allCount = countFinds(game.level.items);
  const results = [
    [
      '時間',
      (game.loop ? '二三四五六七八九'[game.loop - 1] + '周目　' : '') +
        minutes +
        '分' +
        String(seconds).padStart(2, '0') +
        '秒',
    ],
    ['倒れた回数', String(stats.deaths)],
    ['町の記憶', countMemories().join(' / ')],
    ['見つけた物', foundCount + ' / ' + allCount],
    ['開いた道', OPENED_PATHS.filter((flag) => game.flags[flag]).length + ' / ' + OPENED_PATHS.length],
    [
      '灯した明かり',
      game.objects.filter((object) => object.type === 'post' && object.flag && object.activated).length +
        ' / ' +
        game.level.postCount,
    ],
  ]; // upright: two columns under the picture, so that nothing of the way you came is covered. Sideways: one column beside it
  const isPortrait = ui.width <= ui.height,
    width = isPortrait ? Math.min(ui.width - 10, 332) : 186,
    height = isPortrait ? 76 : 138,
    x = Math.round(isPortrait ? (ui.width - width) / 2 : ui.width - width - 14),
    y = ui.height - height - 26;
  if (isPortrait) {
    if (game.loop) results[0][0] = '';
    results[5][0] = '明かり';
  }
  drawBox(x, y, width, height, 0.8);
  results.forEach((result, i) => {
    const columnWidth = isPortrait ? width / 2 : width,
      left = x + (isPortrait && i & 1 ? columnWidth : 0),
      top = y + 6 + (isPortrait ? i >> 1 : i) * 21;
    drawText(result[0], left + 10, top, '#c8bcdc');
    drawText(columnWidth < 150 ? result[1].replace(' / ', '/') : result[1], left + columnWidth - 10, top, '#ffe2b0', {
      align: 'right',
    });
  });
  if (ending.time > 13) {
    context.globalAlpha = opacity * (0.6 + 0.4 * Math.sin(ui.time * 3));
    drawText(
      input.device === 'touch'
        ? 'タップで タイトルへ'
        : input.device === 'pad'
          ? 'Aで タイトルへ'
          : 'Enterで タイトルへ',
      x + width / 2,
      y + height + 3,
      '#fff0d8',
      { align: 'center' },
    );
    addHitArea(0, 0, ui.width, ui.height, () => ui.toTitle());
    ui.items = [{ label: '', choose: () => ui.toTitle() }];
  }
  context.globalAlpha = 1;
};
