// 題名の画面
import { lerp, clamp01, easeOut } from '../../math/numbers';
import { input } from '../input';
import { glyphOf, context, drawText, fillRect, drawBox } from './canvas';
import { ui } from './ui_state';
import { openScreen, rowHeight, drawMenu } from './menu';
import type { Glyph } from './canvas';
import type { MenuItem } from './ui_state';

// 題名の字。left: 残、right: 灯、shadows: 影
let logoParts: { size: number; left: Glyph; right: HTMLCanvasElement; shadows: Glyph[] } | null = null;
const drawLogo = (centerX: number, y: number, size: number) => {
  // 残 in paper white, 火 burning, 丁 in paper white
  if (!logoParts || logoParts.size !== size) {
    const left = glyphOf('残', '#fff0d8', size, 'mincho'),
      right = glyphOf('灯', '#fff0d8', size, 'mincho'),
      shadows = ['残', '灯'].map((letter) => glyphOf(letter, '#3a1430', size, 'mincho'));
    const canvas = document.createElement('canvas');
    canvas.width = right.width;
    canvas.height = right.height;
    const canvasContext = canvas.getContext('2d')!;
    canvasContext.drawImage(right.canvas, 0, 0);
    const image = canvasContext.getImageData(0, 0, right.width, right.height),
      pixels = image.data,
      seen = new Uint8Array(right.width * right.height);
    for (let i = 0; i < seen.length; i++) {
      if (seen[i] || !pixels[i * 4 + 3]) continue;
      const stack = [i],
        cells: number[] = [];
      seen[i] = 1;
      let maxX = 0;
      while (stack.length) {
        const pixel = stack.pop()!;
        cells.push(pixel);
        const pixelX = pixel % right.width,
          pixelY = (pixel / right.width) | 0;
        maxX = Math.max(maxX, pixelX);
        for (let offsetY = -1; offsetY < 2; offsetY++)
          for (let offsetX = -1; offsetX < 2; offsetX++) {
            const nextX = pixelX + offsetX,
              nextY = pixelY + offsetY,
              next = nextY * right.width + nextX;
            if (
              nextX >= 0 &&
              nextY >= 0 &&
              nextX < right.width &&
              nextY < right.height &&
              !seen[next] &&
              pixels[next * 4 + 3]
            ) {
              seen[next] = 1;
              stack.push(next);
            }
          }
      }
      if (maxX < right.width * 0.72)
        for (const pixel of cells) {
          const ratio = ((pixel / right.width) | 0) / right.height;
          pixels[pixel * 4] = 255;
          pixels[pixel * 4 + 1] = Math.round(lerp(214, 122, ratio));
          pixels[pixel * 4 + 2] = Math.round(lerp(120, 44, ratio));
        }
    }
    canvasContext.putImageData(image, 0, 0);
    logoParts = { size, left, right: canvas, shadows };
  }
  const gap = 12,
    leftX = Math.round(centerX - (logoParts.left.width + gap + logoParts.right.width) / 2),
    rightX = leftX + logoParts.left.width + gap;
  const glow = context.createRadialGradient(
      rightX + logoParts.right.width * 0.34,
      y + size * 0.62,
      2,
      rightX + logoParts.right.width * 0.34,
      y + size * 0.62,
      size * 0.9,
    ),
    opacity = context.globalAlpha;
  glow.addColorStop(0, 'rgba(255,150,60,.34)');
  glow.addColorStop(1, 'rgba(255,120,40,0)');
  context.globalAlpha = opacity * (0.86 + 0.14 * Math.sin(ui.time * 7) * Math.sin(ui.time * 2.3));
  context.fillStyle = glow;
  context.fillRect(rightX - size, y - size * 0.4, size * 2.6, size * 2);
  context.globalAlpha = opacity;
  for (const [shadow, shadowX] of [
    [logoParts.shadows[0].canvas, leftX],
    [logoParts.shadows[1].canvas, rightX],
  ] as const) {
    context.drawImage(shadow, shadowX + 1, y + 2);
    context.drawImage(shadow, shadowX + 2, y + 2);
  }
  context.drawImage(logoParts.left.canvas, leftX, y);
  context.drawImage(logoParts.right, rightX, y);
};
export const drawTitle = () => {
  const time = ui.time - ui.openedAt,
    screenWidth = ui.width,
    screenHeight = ui.height;
  const gradient = context.createLinearGradient(0, 0, 0, screenHeight);
  gradient.addColorStop(0, 'rgba(12,8,26,.45)');
  gradient.addColorStop(0.45, 'rgba(12,8,26,.12)');
  gradient.addColorStop(1, 'rgba(12,8,26,.72)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, screenWidth, screenHeight);
  const isPortrait = screenHeight > screenWidth;
  const size = Math.min(isPortrait ? 84 : 78, (screenHeight * 0.3) | 0),
    y = Math.round(screenHeight * (isPortrait ? 0.16 : 0.13));
  context.globalAlpha = clamp01(time * 0.8);
  const centerX = screenWidth / 2;
  drawLogo(centerX, y, size);
  context.globalAlpha = clamp01(time * 0.8 - 0.4);
  drawText(
    ui.confirm === 2 ? '持ち物と成長は そのまま　敵は 強くなる' : ui.confirm ? '今の記録は消えます' : 'Z A N T O',
    centerX,
    y + size * 1.22,
    '#f0a878',
    { align: 'center' },
  );
  const halfLine = 62 * easeOut(clamp01(time * 0.7 - 0.3));
  fillRect(centerX - halfLine, y + size * 1.22 + 22, halfLine * 2, 1, '#f0a878');
  context.globalAlpha = clamp01((time - (ui.hasShownTitle ? 0 : 0.5)) * 2);
  if (time > 1.2) ui.hasShownTitle = 1;
  if (context.globalAlpha > 0) {
    const loopName = '二三四五六七八九'[(ui.wins || 1) - 1] || '次の',
      items: MenuItem[] =
        ui.confirm === 2
          ? [
              {
                label: loopName + '周目を 始める',
                choose: () => {
                  ui.confirm = 0;
                  ui.startNextLoop();
                },
              },
              {
                label: 'やめる',
                choose: () => {
                  ui.confirm = 0;
                  ui.selected = 0;
                },
              },
            ]
          : ui.confirm
            ? [
                {
                  label: 'はじめからやり直す',
                  choose: () => {
                    ui.confirm = 0;
                    ui.newGame();
                  },
                },
                {
                  label: 'やめる',
                  choose: () => {
                    ui.confirm = 0;
                    ui.selected = 0;
                  },
                },
              ]
            : [
                ...(ui.hasSave ? [{ label: 'つづきから', choose: () => ui.continueGame() }] : []),
                ...(ui.hasSave && ui.wins
                  ? [
                      {
                        label: loopName + '周目へ',
                        choose: () => {
                          ui.confirm = 2;
                          ui.selected = 0;
                        },
                      },
                    ]
                  : []),
                {
                  label: 'はじめから',
                  choose: () => {
                    if (ui.hasSave) {
                      ui.confirm = 1;
                      ui.selected = 1;
                    } else ui.newGame();
                  },
                },
                { label: '設定', choose: () => openScreen('settings') },
              ];
    const width = ui.confirm ? 230 : 150,
      lineHeight = rowHeight(items.length + (isPortrait ? 3 : 4), 22),
      menuY = Math.round(
        Math.min(
          Math.max(screenHeight * (isPortrait ? 0.56 : 0.6), y + size * 1.22 + 30),
          screenHeight - lineHeight * items.length - 6,
        ),
      ),
      menuX = Math.round((screenWidth - width) / 2);
    drawBox(menuX - 6, menuY - 4, width + 12, lineHeight * items.length + 6, 0.62);
    drawMenu(items, menuX, menuY, width, { lineHeight });
    if (ui.cannotSave) drawText('閉じると 記録は消えます', screenWidth / 2, 4, '#c8bcdc', { align: 'center' });
  }
  context.globalAlpha = 1;
  if (input.device === 'key' && !document.hasFocus())
    drawText('クリックすると 操作できます', screenWidth / 2, screenHeight - 22, '#fff0d8', { align: 'center' });
  ui.back = () => {
    ui.confirm = 0;
  };
};
