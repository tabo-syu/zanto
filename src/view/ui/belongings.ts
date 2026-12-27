// 物を見つけた時の画面と、持ち物の画面
import { easeOut, clamp01 } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { input } from '../input';
import { MEMORIES } from '../../stage/memories';
import { ITEM, whyCannotGoHome, startGoingHome, wearMask, countMemories } from '../../rules/player/belongings';
import { isFirstTime, zoneOf, ZONE_NAMES } from '../../rules/exploration';
import { drawIcon } from '../art/icons';
import { openScreen, addHitArea, rowHeight, drawPanel, drawMenu } from './menu';
import { ui } from './ui_state';
import { context, fillRect, drawText } from './canvas';
import { keyName } from './notices';
import type { ItemKind, Item } from '../../stage/types';
import type { MenuItem } from './ui_state';

export const BAG_CELLS: ItemKind[] = ['ember', 'mask', 'flint', 'mirror', 'drop', 'handle'];
// everything stops: what it is, and which rule it changes
export const openFoundItem = (kind: ItemKind) => {
  openScreen('found');
  ui.foundKind = kind;
  ui.back = () => {
    if (ui.time - ui.openedAt > 1) {
      openScreen('play');
      game.sfx('uiBack');
      if ((kind === 'ember' || kind === 'mask') && isFirstTime('bag')) game.say('一時停止の「持ち物」で 選んで使う', 4);
    }
  };
};
export const drawFoundItem = () => {
  const time = ui.time - ui.openedAt,
    kind = ui.foundKind,
    screenWidth = ui.width,
    screenHeight = ui.height,
    centerX = Math.round(screenWidth / 2),
    centerY = Math.round(screenHeight * (screenWidth > screenHeight ? 0.36 : 0.34)),
    lines = ITEM[kind][1].split('\n'),
    textHeight = 58 + lines.length * 19,
    opening = easeOut(clamp01(time * 4.5)),
    top = centerY - 50 * opening,
    height = (50 + textHeight) * opening;
  context.globalAlpha = 0.3 * opening;
  context.fillStyle = '#0a0614';
  context.fillRect(0, 0, screenWidth, screenHeight);
  context.globalAlpha = 1;
  const gradient = context.createLinearGradient(0, top - 16, 0, top + height + 16);
  gradient.addColorStop(0, 'rgba(12,6,20,0)');
  gradient.addColorStop(0.16, 'rgba(12,6,20,.86)');
  gradient.addColorStop(0.84, 'rgba(12,6,20,.86)');
  gradient.addColorStop(1, 'rgba(12,6,20,0)');
  context.fillStyle = gradient;
  context.fillRect(0, top - 16, screenWidth, height + 32);
  for (const lineY of [top + 2, top + height - 3]) {
    const halfLine = screenWidth * 0.32 * opening;
    context.fillStyle = '#7a5a48';
    context.fillRect(Math.round(centerX - halfLine), Math.round(lineY), Math.round(halfLine * 2), 1);
    fillRect(centerX - 2, lineY - 1, 4, 3, '#f0b48a');
  }
  const itemY = centerY - 12,
    rayRadius = 17 + 27 * easeOut(clamp01(time * 2.2));
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + time * 0.22,
      rayLength = rayRadius * (i & 1 ? 0.78 : 1);
    for (let distance = 18; distance < rayLength; distance += 1.5) {
      context.globalAlpha = opening * 0.5 * (1 - (distance - 16) / (rayLength - 14));
      fillRect(
        centerX + Math.cos(angle) * distance,
        itemY + Math.sin(angle) * distance,
        2,
        2,
        i & 1 ? '#ec8a32' : '#ffd58a',
      );
    }
  }
  context.globalAlpha = opening;
  const scale = time < 0.12 ? 2 : time < 0.2 ? 4 : 3,
    bob = time > 0.4 ? Math.round(Math.sin(time * 2.4)) : 0;
  if (time > 0.04)
    context.drawImage(drawIcon(kind), centerX - 9 * scale, itemY - 9 * scale + bob, 18 * scale, 18 * scale);
  if (time < 0.26) {
    context.globalAlpha = 1 - time / 0.26;
    context.globalCompositeOperation = 'lighter';
    context.drawImage(drawIcon(kind), centerX - 9 * scale, itemY - 9 * scale + bob, 18 * scale, 18 * scale);
    context.globalCompositeOperation = 'source-over';
  }
  context.globalAlpha = clamp01(time * 5 - 0.7);
  drawText(ITEM[kind][0], centerX + 2, centerY + 18, '#ffe2b8', {
    align: 'center',
    font: 'mincho',
    size: 22,
    spacing: 4,
  });
  context.globalAlpha = clamp01(time * 5 - 1.4);
  lines.forEach((line, i) => drawText(line, centerX, centerY + 48 + i * 19, '#efe4f8', { align: 'center' }));
  if (time > 1.4) {
    context.globalAlpha = clamp01((time - 1.4) * 3) * (0.62 + 0.38 * Math.sin(ui.time * 4));
    drawText(
      input.device === 'touch'
        ? 'タップで つづける'
        : input.device === 'pad'
          ? 'Aで つづける'
          : keyName().use + 'で つづける',
      centerX,
      top + height + 14,
      '#c8bcdc',
      { align: 'center' },
    );
  }
  context.globalAlpha = 1;
  addHitArea(-9999, -9999, 29999, 29999, () => ui.back());
};
// what is still missing: at least the part of the stage it lies in, once you have been there
export const placeOf = (item: Item | undefined) => {
  const zone = item && zoneOf(item);
  return zone && game.seen[zone] ? ZONE_NAMES[zone] : null;
};
export const drawBag = () => {
  const player = game.player,
    cellCount = BAG_CELLS.length,
    width = Math.min(300, ui.width - 12),
    cellSize = Math.min(46, Math.floor((width - 16) / cellCount)),
    lineHeight = rowHeight(8.4, 24),
    dropCount = game.items.filter((item) => item.got && item.kind === 'drop').length,
    isOwned = (kind: ItemKind) => (kind === 'drop' ? dropCount > 0 : !!player.has[kind]);
  if (ui.selected < cellCount) ui.bagCell = ui.selected;
  const cell = ui.bagCell,
    kind = BAG_CELLS[cell],
    has = isOwned(kind),
    rows: MenuItem[] = [];
  let reason: string | null = null;
  if (has && kind === 'ember') {
    reason = whyCannotGoHome();
    rows.push({
      label: '使う',
      value: '残り ' + game.ember,
      disabled: !!reason,
      choose: () => {
        openScreen('play');
        startGoingHome();
      },
    });
  }
  if (has && kind === 'mask')
    rows.push({
      label: player.mask ? '外す' : 'かぶる',
      disabled: game.bossOn,
      choose: () => {
        openScreen('play');
        wearMask(player.mask ? 0 : 1);
      },
    });
  const [memoryCount, allMemories] = countMemories();
  rows.push(
    {
      label: '町の記憶',
      value: memoryCount + ' / ' + allMemories,
      choose: () => {
        openScreen(
          'mem',
          Math.max(
            0,
            MEMORIES.findIndex((memory) => memory.id === ui.lastMemory),
          ),
        );
      },
    },
    { label: '戻る', choose: () => ui.back() },
  );
  const height = 46 + cellSize + 70 + 3 * lineHeight,
    [x, y] = drawPanel(width, height, '持ち物'),
    gridX = x + Math.round((width - cellCount * cellSize) / 2),
    gridY = y + 44;
  const items: MenuItem[] = [];
  BAG_CELLS.forEach((kind, i) => {
    const cellX = gridX + i * cellSize,
      isOpen = cell === i,
      isSelected = ui.selected === i;
    fillRect(cellX + 1, gridY + 1, cellSize - 2, cellSize - 2, isOpen ? 'rgba(243,154,69,.26)' : 'rgba(74,62,98,.26)');
    if (isOpen) {
      const color = isSelected ? '#f39a45' : '#7a5a48';
      fillRect(cellX + 1, gridY + 1, cellSize - 2, 1, color);
      fillRect(cellX + 1, gridY + cellSize - 2, cellSize - 2, 1, color);
      fillRect(cellX + 1, gridY + 1, 1, cellSize - 2, color);
      fillRect(cellX + cellSize - 2, gridY + 1, 1, cellSize - 2, color);
    }
    if (isOwned(kind)) {
      const scale = cellSize >= 40 ? 2 : 1.75;
      context.globalAlpha = kind === 'ember' && !game.ember ? 0.4 : 1;
      context.drawImage(
        drawIcon(kind),
        Math.round(cellX + cellSize / 2 - 9 * scale),
        Math.round(gridY + cellSize / 2 - 9 * scale),
        18 * scale,
        18 * scale,
      );
      context.globalAlpha = 1;
      const amount =
        kind === 'drop'
          ? dropCount + '/' + game.level.items.filter((item) => item.kind === 'drop').length
          : kind === 'ember'
            ? '' + game.ember
            : '';
      if (amount) drawText(amount, cellX + cellSize - 3, gridY + cellSize - 20, '#fff6da', { align: 'right' });
    } else fillRect(cellX + cellSize / 2 - 1, gridY + cellSize / 2 - 1, 3, 3, '#4a4170');
    items.push({
      label: '',
      choose:
        isOwned(kind) && (kind === 'ember' || kind === 'mask')
          ? () => {
              // 使う・かぶるの行
              if (rows[0].disabled) game.sfx('empty');
              else rows[0].choose?.();
            }
          : null,
    });
    addHitArea(cellX, gridY, cellSize, cellSize, () => {
      ui.selected = i;
      game.sfx('uiMove');
    });
  });
  const textY = gridY + cellSize + 6;
  if (has) {
    drawText(ITEM[kind][0], x + 14, textY, '#ffd58a');
    const lines = ITEM[kind][1].split('\n');
    (reason ? [lines[0], reason] : lines).forEach((line, i) =>
      drawText(line, x + 14, textY + 20 + i * 19, reason && i ? '#c08a9a' : '#e8dcf4'),
    );
  } else {
    drawText('まだ 見つけていない', x + 14, textY, '#8a7fa8');
    const place = placeOf(game.level.items.find((item) => item.kind === kind));
    if (place) drawText(place + 'の どこかにある', x + 14, textY + 20, '#8a7fa8');
  }
  const menuY = y + height - rows.length * lineHeight - 4,
    selected = ui.selected;
  ui.selected = selected - cellCount;
  drawMenu(rows, x + 8, menuY, width - 16, { lineHeight });
  for (const area of ui.hitAreas.slice(-rows.length)) {
    const press = area.press;
    area.press = () => {
      press();
      if (ui.mode === 'bag') ui.selected += cellCount;
    };
  }
  ui.selected = ui.mode === 'bag' ? selected : ui.selected;
  ui.items = [...items, ...rows];
  ui.back = () => openScreen('pause', 1);
};
