// キーとゲームパッドで、メニューの項目を選ぶ
import { game } from '../../rules/game_state';
import { input } from '../input';
import { MEMORIES } from '../../stage/memories';
import { BAG_CELLS } from './belongings';
import { ui } from './ui_state';
import { chooseItem } from './menu';
import type { Presses } from '../input';
import type { MenuItem } from './ui_state';

const navigateBag = (presses: Presses, items: MenuItem[]) => {
  const cellCount = BAG_CELLS.length,
    itemCount = items.length,
    selected = ui.selected;
  let next = selected;
  if (selected < cellCount) {
    if (presses.left) next = (selected + cellCount - 1) % cellCount;
    if (presses.right) next = (selected + 1) % cellCount;
    if (presses.up) next = itemCount - 1;
    if (presses.down) next = cellCount;
  } else {
    if (presses.up) next = selected === cellCount ? ui.bagCell : selected - 1;
    if (presses.down) next = selected === itemCount - 1 ? ui.bagCell : selected + 1;
  }
  if (next !== selected) {
    ui.selected = next;
    game.sfx('uiMove');
  }
  if (presses.back || presses.heal) {
    ui.back();
    return;
  }
  if (presses.use || presses.attack || (presses.dash && input.device !== 'key')) {
    const item = items[ui.selected];
    if (item && item.choose) chooseItem(item, 1);
  }
};

const navigateMemories = (presses: Presses) => {
  const count = MEMORIES.length;
  if (presses.left || presses.up) {
    ui.selected = (ui.selected + count - 1) % count;
    ui.memoryTime = 0;
    game.sfx('uiMove');
  }
  if (presses.right || presses.down) {
    ui.selected = (ui.selected + 1) % count;
    ui.memoryTime = 0;
    game.sfx('uiMove');
  }
  if (presses.back || presses.heal || presses.use || presses.attack || (presses.dash && input.device !== 'key')) {
    game.sfx('uiOk');
    ui.back();
  }
};

export const navigateMenu = (presses: Presses) => {
  // keyboard / pad navigation, fed by src/app/main.ts
  if (ui.mode === 'found') {
    if (presses.use || presses.attack || presses.dash || presses.heal || presses.shoot || presses.back) ui.back();
    return;
  }
  if (ui.mode === 'bag' && ui.items) {
    return navigateBag(presses, ui.items);
  }
  if (ui.mode === 'mem') {
    return navigateMemories(presses);
  }
  const count = ui.items ? ui.items.length : 0;
  if (!ui.items || !count) {
    if (ui.mode === 'title' && (presses.use || presses.attack || presses.dash)) ui.openedAt = ui.time - 4;
    return;
  }
  if (presses.up) {
    ui.selected = (ui.selected + count - 1) % count;
    game.sfx('uiMove');
  }
  if (presses.down) {
    ui.selected = (ui.selected + 1) % count;
    game.sfx('uiMove');
  }
  const item = ui.items[ui.selected];
  if (!item) return;
  if (presses.left && item.adjust) {
    item.adjust(-1);
    game.sfx('uiMove');
  }
  if (presses.right && item.adjust) {
    item.adjust(1);
    game.sfx('uiMove');
  }
  if (presses.use || presses.attack || (presses.dash && input.device !== 'key')) chooseItem(item, 1);
  if (presses.back || presses.heal) ui.back();
};
