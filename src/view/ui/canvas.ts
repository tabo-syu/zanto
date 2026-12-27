// 文字とメニューを描く、解像度の低い 2 枚目のキャンバス。文字は、にじまないドットの形にする
import { ui } from './ui_state';
import type { Vec2 } from '../../math/vector';
import type { Font, TextOptions } from './ui_state';

/** setUpUi が入れる */
export let context: CanvasRenderingContext2D;
/** 描いておいた字 */
export interface Glyph {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}
const cache = new Map<string, Glyph>();

const dotGlyphs = new Map<string, { width: number; dots: Vec2[] }>(); // DotGothic16: one font dot = one UI pixel. Drawn 4x and read at the dot centres, because kanji sit half a dot off the grid
const dotGlyphOf = (letter: string) => {
  let glyph = dotGlyphs.get(letter);
  if (glyph) return glyph;
  const SCALE = 4,
    canvas = document.createElement('canvas');
  canvas.width = 20 * SCALE;
  canvas.height = 21 * SCALE;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.font = 16 * SCALE + "px 'ZantoDot',monospace";
  const width = Math.max(1, Math.round(context.measureText(letter).width / SCALE));
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#fff';
  context.fillText(letter, SCALE, 16 * SCALE);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data,
    alphaAt = (pixelX: number, pixelY: number) =>
      pixelX < 0 || pixelY < 0 || pixelX >= canvas.width || pixelY >= canvas.height
        ? 0
        : pixels[(pixelY * canvas.width + pixelX) * 4 + 3];
  let best: Vec2[] = [],
    bestError = 1e9;
  for (const offsetY of [0, 2])
    for (const offsetX of [0, 2]) {
      let error = 0;
      const dots: Vec2[] = [];
      for (let j = 0; j < 20; j++)
        for (let i = 0; i < 19; i++) {
          let count = 0;
          for (let innerY = 0; innerY < SCALE; innerY++)
            for (let innerX = 0; innerX < SCALE; innerX++)
              count += alphaAt(i * SCALE + innerX + offsetX, j * SCALE + innerY + offsetY) > 127 ? 1 : 0;
          error += Math.min(count, 16 - count);
          if (count > 8) dots.push([i, j]);
        }
      if (error < bestError) {
        bestError = error;
        best = dots;
      }
    }
  glyph = { width, dots: best };
  dotGlyphs.set(letter, glyph);
  return glyph;
};
export const glyphOf = (letters: string, color: string, size: number, font: Font): Glyph => {
  const key = letters + color + size + font;
  let glyph = cache.get(key);
  if (glyph) return glyph;
  if (cache.size > 500) cache.clear();
  const canvas = document.createElement('canvas'),
    context = canvas.getContext('2d', { willReadFrequently: true })!;
  if (font !== 'mincho' && size === 16) {
    const dotLetters = [...letters].map(dotGlyphOf),
      width = dotLetters.reduce((sum, letter) => sum + letter.width, 0) + 2;
    canvas.width = width;
    canvas.height = 21;
    context.fillStyle = color;
    let left = 0;
    for (const letter of dotLetters) {
      for (const [i, j] of letter.dots) context.fillRect(left + i, j, 1, 1);
      left += letter.width;
    }
    glyph = { canvas, width, height: 21 };
    cache.set(key, glyph);
    return glyph;
  }
  const fontStyle = `${size}px ${font === 'mincho' ? "'ZantoMin'" : "'ZantoDot'"},monospace`;
  context.font = fontStyle;
  const width = Math.max(1, Math.ceil(context.measureText(letters).width) + 2),
    height = Math.ceil(size * 1.3);
  canvas.width = width;
  canvas.height = height;
  context.font = fontStyle;
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#fff';
  context.fillText(letters, 1, Math.round(size * 0.98));
  const image = context.getImageData(0, 0, width, height),
    pixels = image.data,
    red = parseInt(color.slice(1, 3), 16),
    green = parseInt(color.slice(3, 5), 16),
    blue = parseInt(color.slice(5, 7), 16);
  const threshold = font === 'mincho' ? 104 : 96;
  for (let i = 0; i < pixels.length; i += 4) {
    const isInk = pixels[i + 3] > threshold;
    pixels[i] = red;
    pixels[i + 1] = green;
    pixels[i + 2] = blue;
    pixels[i + 3] = isInk ? 255 : 0;
  }
  context.putImageData(image, 0, 0);
  glyph = { canvas, width, height };
  cache.set(key, glyph);
  return glyph;
};
export const drawText = (
  letters: string,
  x: number,
  y: number,
  color = '#fff4e0',
  options: TextOptions = {},
): number => {
  const size = options.size || 16,
    spacing = options.spacing || 0,
    font = options.font || 'dot';
  let width = 0;
  const glyphs = spacing
    ? [...letters].map((letter) => glyphOf(letter, color, size, font))
    : [glyphOf(letters, color, size, font)];
  for (const glyph of glyphs) width += glyph.width + spacing - (spacing ? 2 : 0);
  let left = Math.round(options.align === 'center' ? x - width / 2 : options.align === 'right' ? x - width : x);
  y = Math.round(y);
  const opacity = context.globalAlpha;
  const shadow = options.shadow === undefined ? '#120d20' : options.shadow;
  if (shadow) {
    let shadowX = left;
    for (const [i, letter] of (spacing ? [...letters] : [letters]).entries()) {
      const glyph = glyphOf(letter, shadow, size, font);
      context.drawImage(glyph.canvas, shadowX + 1, y + 1);
      context.drawImage(glyph.canvas, shadowX, y + 1);
      shadowX += glyphs[i].width + spacing - (spacing ? 2 : 0);
    }
  }
  context.globalAlpha = opacity;
  for (const glyph of glyphs) {
    context.drawImage(glyph.canvas, left, y);
    left += glyph.width + spacing - (spacing ? 2 : 0);
  }
  return width;
};
export const textWidth = (letters: string, size = 16, font: Font = 'dot') =>
  glyphOf(letters, '#ffffff', size, font).width;
export const fillRect = (x: number, y: number, width: number, height: number, color: string) => {
  context.fillStyle = color;
  context.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
};
export const drawBox = (x: number, y: number, width: number, height: number, opacity = 0.82) => {
  const baseOpacity = context.globalAlpha;
  context.globalAlpha = baseOpacity * opacity;
  fillRect(x + 1, y, width - 2, height, '#120d20');
  fillRect(x, y + 1, width, height - 2, '#120d20');
  context.globalAlpha = baseOpacity;
  fillRect(x + 2, y + 1, width - 4, 1, '#4a4170');
  fillRect(x + 2, y + height - 2, width - 4, 1, '#4a4170');
  fillRect(x + 1, y + 2, 1, height - 4, '#4a4170');
  fillRect(x + width - 2, y + 2, 1, height - 4, '#4a4170');
};
const PICTURES: Record<string, string[]> = {
  // tiny pictures: '#' main '+' light '-' dark
  drop: ['...#...', '...#...', '..#+#..', '..#+#..', '.#++##.', '.#+###.', '.#####.', '..###..'],
  spark: ['...+...', '...+...', '..+#+..', '+++#+++', '..+#+..', '...+...', '...+...'],
  handle: ['..###..', '.#...#.', '#..+..#', '#.+++.#', '#..+..#', '.#...#.', '..###..'],
};
export const drawPicture = (name: string, x: number, y: number, main: string, light = '#fff2bf', dark = '#5a3a30') => {
  const rows = PICTURES[name];
  for (let j = 0; j < rows.length; j++)
    for (let i = 0; i < rows[j].length; i++) {
      const letter = rows[j][i];
      if (letter !== '.') fillRect(x + i, y + j, 1, 1, letter === '#' ? main : letter === '+' ? light : dark);
    }
};

export const setUpUi = (canvas: HTMLCanvasElement) => {
  context = canvas.getContext('2d')!;
};
export const resizeUi = (width: number, height: number, dotSize: number) => {
  ui.width = width;
  ui.height = height;
  ui.dotSize = dotSize;
  context.canvas.width = width;
  context.canvas.height = height;
  context.imageSmoothingEnabled = false;
};
