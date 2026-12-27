// 町の記憶の画面
import { clamp01, clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { MEMORIES } from '../../stage/memories';
import { poseActor, cellSizeOf, puppetOf } from '../scene/memories';
import { countMemories } from '../../rules/player/belongings';
import { PuppetSheet, PUPPETS } from '../art/characters';
import { ui } from './ui_state';
import { rowHeight, drawPanel, addHitArea, openScreen } from './menu';
import { drawText, fillRect, context } from './canvas';
import { placeOf, BAG_CELLS } from './belongings';
import type { Scene } from '../../stage/memories';

// the memories in the order in which they happened. A small stage plays the one you look at
let memoryStage: {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  puppetSheet: PuppetSheet;
  image: ImageData;
} | null = null;
const drawActors = (scene: Scene, time: number) => {
  const WIDTH = 150,
    HEIGHT = 58;
  if (!memoryStage) {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d')!;
    memoryStage = {
      canvas,
      context,
      puppetSheet: new PuppetSheet(256, 160),
      image: context.createImageData(WIDTH, HEIGHT),
    };
  }
  const pixels = new Uint32Array(memoryStage.image.data.buffer),
    puppetSheet = memoryStage.puppetSheet;
  pixels.fill(0);
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const glow = y > HEIGHT - 22 ? 1 - Math.hypot((x - WIDTH / 2) / 78, (y - HEIGHT + 13) / 15) : 0;
      if (glow > 0 && ((x * 7 + y * 13) % 11) / 11 < glow * 0.8) pixels[y * WIDTH + x] = 0xff2a1c3a;
    }
  const endTime = scene.length + 0.6,
    sceneOpacity = clamp01(time * 2.2) * clamp01((endTime - time) * 1.6);
  scene.actors
    .map((actor, i) => {
      const posed = poseActor(actor, clamp(time, 0, scene.length), ui.time, i * 0.37),
        opacity =
          (actor.appearAt === undefined ? 1 : clamp01((time - actor.appearAt) * 3.2)) *
          (actor.leaveAt === undefined ? 1 : clamp01((actor.leaveAt - time) * 3.2)) *
          sceneOpacity;
      return { actor, posed, opacity };
    })
    .sort((first, second) => first.posed.y + first.posed.z * 0.5 - second.posed.y - second.posed.z * 0.5)
    .forEach(({ actor, posed, opacity }) => {
      if (opacity < 0.05) return;
      puppetSheet.reset();
      const cell = puppetSheet.cell(...cellSizeOf(actor));
      if (!cell) return;
      PUPPETS[puppetOf(actor)](puppetSheet.image, posed.pose);
      const left = Math.round(WIDTH / 2 + posed.x * 16 + cell.offsetX),
        top = Math.round(HEIGHT - 14 + (posed.y - posed.z) * 16 + cell.offsetY),
        puppet = puppetSheet.image;
      for (let j = 0; j < cell.height; j++) {
        const pixelY = top + j;
        if (pixelY < 0 || pixelY >= HEIGHT) continue;
        for (let i = 0; i < cell.width; i++) {
          const pixelX = left + i;
          if (pixelX < 0 || pixelX >= WIDTH) continue;
          const color = puppet.pixels[(cell.atlasY + j) * puppet.width + cell.atlasX + i];
          if (color && (opacity > 0.98 || ((i * 5 + j * 3) & 7) / 8 < opacity))
            pixels[pixelY * WIDTH + pixelX] = color | 0xff000000;
        }
      }
    });
  memoryStage.context.putImageData(memoryStage.image, 0, 0);
  return memoryStage.canvas;
};
export const drawMemoryPage = (dt: number) => {
  const memories = MEMORIES,
    count = memories.length,
    width = Math.min(316, ui.width - 8),
    scale = Math.max(1, Math.floor((width - 12) / 150)),
    pictureScale = ui.height < 250 ? 1.5 : scale,
    pictureWidth = Math.round(150 * pictureScale),
    pictureHeight = Math.round(58 * pictureScale),
    lineHeight = rowHeight(8.4, 24),
    height = 46 + pictureHeight + 8 + 24 + 50 + lineHeight,
    [x, y] = drawPanel(width, height, '町の記憶'),
    [foundCount, allCount] = countMemories();
  drawText(foundCount + ' / ' + allCount, x + width - 12, y + 12, '#a89cc0', { align: 'right' });
  const selected = ui.selected % count,
    scene = memories[selected],
    isFound = (i: number) => {
      const item = game.items.find((item) => item.id === memories[i].id);
      return item && item.got;
    };
  ui.lastMemory = scene.id;
  ui.memoryTime += dt;
  if (ui.memoryTime > scene.length + 1.2) ui.memoryTime = 0;
  const left = Math.round(ui.width / 2 - pictureWidth / 2),
    top = y + 43;
  fillRect(left, top, pictureWidth, pictureHeight, '#0e0a1e');
  if (isFound(selected)) context.drawImage(drawActors(scene, ui.memoryTime), left, top, pictureWidth, pictureHeight);
  else {
    drawText('まだ 見つけていない', ui.width / 2, top + pictureHeight / 2 - 20, '#6a608c', { align: 'center' });
    const place = placeOf(game.level.items.find((item) => item.id === scene.id));
    if (place)
      drawText(place + 'の どこかにある', ui.width / 2, top + pictureHeight / 2, '#6a608c', { align: 'center' });
  }
  fillRect(left, top, pictureWidth, 1, '#4a4170');
  fillRect(left, top + pictureHeight - 1, pictureWidth, 1, '#4a4170');
  const cellWidth = Math.floor((width - 16) / count),
    cellsX = Math.round(ui.width / 2 - (cellWidth * count) / 2),
    cellsY = top + pictureHeight + 5;
  memories.forEach((memory, i) => {
    const isSelected = i === selected,
      centerX = cellsX + i * cellWidth + (cellWidth >> 1);
    if (isSelected) fillRect(centerX - (cellWidth >> 1), cellsY - 1, cellWidth, 21, 'rgba(243,154,69,.26)');
    if (isFound(i)) {
      const isFlickering = isSelected && (ui.time * 6) & 1;
      fillRect(centerX - 1, cellsY + 3 - (isFlickering ? 1 : 0), 2, 3, '#ffd58a');
      fillRect(centerX - 2, cellsY + 6, 4, 6, '#f39a45');
      fillRect(centerX - 1, cellsY + 8, 2, 4, '#fff6da');
      fillRect(centerX - 3, cellsY + 13, 6, 2, '#6c4630');
    } else fillRect(centerX - 1, cellsY + 9, 2, 2, '#5c5078');
    addHitArea(cellsX + i * cellWidth, cellsY - 6, cellWidth, 32, () => {
      ui.selected = i;
      ui.memoryTime = 0;
      game.sfx('uiMove');
    });
  });
  if (isFound(selected))
    scene.text.split('\n').forEach((line, i) =>
      drawText(line, ui.width / 2, cellsY + 24 + i * 22, '#ffe6bc', {
        align: 'center',
        font: 'mincho',
        size: width < 290 ? 14 : 16,
      }),
    );
  addHitArea(left, top, pictureWidth / 2, pictureHeight, () => {
    ui.selected = (selected + count - 1) % count;
    ui.memoryTime = 0;
    game.sfx('uiMove');
  });
  addHitArea(left + pictureWidth / 2, top, pictureWidth / 2, pictureHeight, () => {
    ui.selected = (selected + 1) % count;
    ui.memoryTime = 0;
    game.sfx('uiMove');
  });
  const buttonY = y + height - lineHeight - 4;
  fillRect(x + 8, buttonY, width - 16, lineHeight - 2, 'rgba(243,154,69,.12)');
  drawText('戻る', x + 20, buttonY + 1 + (lineHeight - 22) / 2, '#fff2d8');
  ui.back = () => {
    const cell = ui.bagCell;
    openScreen(
      'bag',
      BAG_CELLS.length +
        ((BAG_CELLS[cell] === 'ember' || BAG_CELLS[cell] === 'mask') && game.player.has[BAG_CELLS[cell]] ? 1 : 0),
    );
    ui.bagCell = cell;
  };
  addHitArea(x, buttonY, width, lineHeight, () => {
    game.sfx('uiOk');
    ui.back();
  });
  ui.items = memories.map((memory) => ({ label: memory.text }));
};
