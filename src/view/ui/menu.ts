// メニューの部品。押せる所、項目の列、枠
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { input } from '../input';
import { ui } from './ui_state';
import { fillRect, drawText, context, drawBox } from './canvas';
import type { MenuItem, Mode } from './ui_state';

export const addHitArea = (x: number, y: number, width: number, height: number, press: () => void) => {
  ui.hitAreas.push({ x, y, width, height, press });
};
export const tapUi = (x: number, y: number) => {
  for (let i = ui.hitAreas.length - 1; i >= 0; i--) {
    const area = ui.hitAreas[i];
    if (x >= area.x && y >= area.y && x < area.x + area.width && y < area.y + area.height) {
      area.press();
      return true;
    }
  }
  return false;
};

export const rowHeight = (count: number, minHeight = 22) =>
  input.device === 'touch'
    ? clamp(Math.floor((ui.height - 62) / count), minHeight, Math.round(42 / ui.cssScale))
    : minHeight; // 42 css px = 7 mm
export const drawMenu = (
  items: MenuItem[],
  x: number,
  y: number,
  width: number,
  options: { lineHeight?: number; once?: number } = {},
) => {
  const lineHeight = options.lineHeight || 22,
    padding = (lineHeight - 22) / 2;
  items.forEach((item, i) => {
    const rowY = y + i * lineHeight,
      isSelected = ui.selected === i;
    if (isSelected) {
      fillRect(x, rowY, width, lineHeight - 2, 'rgba(243,154,69,.2)');
      fillRect(x, rowY, 2, lineHeight - 2, '#f39a45');
    }
    drawText(item.label, x + 12, rowY + 1 + padding, item.disabled ? '#8a7fa8' : isSelected ? '#fff2d8' : '#c8bcdc');
    if (item.value !== undefined)
      drawText(
        item.value,
        x + width - 10,
        rowY + 1 + padding,
        item.valueColor || (isSelected ? '#ffd58a' : '#a89cc0'),
        { align: 'right' },
      );
    const choose = (direction: number) => () => {
      if (ui.selected === i || options.once !== 0) {
        ui.selected = i;
        chooseItem(item, direction);
      } else {
        ui.selected = i;
        game.sfx('uiMove');
      }
    };
    if (item.adjust && item.adjust.length) {
      addHitArea(x, rowY, width - 104, lineHeight, () => {
        ui.selected = i;
      });
      addHitArea(x + width - 104, rowY, 56, lineHeight, choose(-1));
      addHitArea(x + width - 48, rowY, 48, lineHeight, choose(1));
    } else addHitArea(x, rowY, width, lineHeight, choose(1));
  });
  ui.items = items;
};
export const chooseItem = (item: MenuItem, direction: number) => {
  if (item.disabled) {
    game.sfx('empty');
    return;
  }
  if (item.adjust) item.adjust(direction);
  else if (item.choose) {
    game.sfx('uiOk');
    item.choose();
  }
};
export const openScreen = (mode: Mode, selected = 0) => {
  if (mode === 'play' && ui.mode !== 'play' && game.player && game.player.action === 'charge' && !input.held.attack)
    game.player.set('idle');
  /* let go in the menu: no blow on return */ ui.openedFrom = mode === 'settings' ? ui.mode : ui.openedFrom;
  ui.mode = mode;
  ui.selected = selected;
  ui.items = null;
  ui.openedAt = ui.time;
};
export const drawPanel = (width: number, height: number, title: string) => {
  const x = Math.round((ui.width - width) / 2),
    y = Math.max(
      Math.min(4, Math.round((ui.height - height) / 2)),
      Math.round((ui.height - height) / 2 - ui.padTop * 0.3),
    );
  context.fillStyle = 'rgba(10,6,20,.5)';
  context.fillRect(0, 0, ui.width, ui.height);
  drawBox(x, y, width, height, 0.93);
  if (title) {
    drawText(title, ui.width / 2, y + 9, '#ffe2b8', { align: 'center', font: 'mincho', size: 20, spacing: 4 });
    fillRect(x + 18, y + 38, width - 36, 1, '#5c4f86');
  }
  return [x, y];
};
