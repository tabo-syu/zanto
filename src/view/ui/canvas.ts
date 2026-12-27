// 文字とメニューを描く、解像度の低い 2 枚目のキャンバス。文字は、にじまないドットの形にする
import { UI } from './ui_state';
import type { Vec2 } from '../../math/vector';
import type { Font, TextOpt } from './ui_state';

/** setUpUi が入れる */
export let context: CanvasRenderingContext2D;
/** 描いておいた字 */
export interface Glyph {
  k: HTMLCanvasElement;
  w: number;
  h: number;
}
const cache = new Map<string, Glyph>();

const dotG = new Map<string, { w: number; bits: Vec2[] }>(); // DotGothic16: one font dot = one UI pixel. Drawn 4x and read at the dot centres, because kanji sit half a dot off the grid
const dotOf = (ch: string) => {
  let g = dotG.get(ch);
  if (g) return g;
  const Q = 4,
    k = document.createElement('canvas');
  k.width = 20 * Q;
  k.height = 21 * Q;
  const x = k.getContext('2d', { willReadFrequently: true })!;
  x.font = 16 * Q + "px 'ZantoDot',monospace";
  const w = Math.max(1, Math.round(x.measureText(ch).width / Q));
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff';
  x.fillText(ch, Q, 16 * Q);
  const p = x.getImageData(0, 0, k.width, k.height).data,
    A = (X: number, Y: number) => (X < 0 || Y < 0 || X >= k.width || Y >= k.height ? 0 : p[(Y * k.width + X) * 4 + 3]);
  let best: Vec2[] = [],
    bs = 1e9;
  for (const oy of [0, 2])
    for (const ox of [0, 2]) {
      let e = 0;
      const bits: Vec2[] = [];
      for (let j = 0; j < 20; j++)
        for (let i = 0; i < 19; i++) {
          let n = 0;
          for (let v = 0; v < Q; v++) for (let u = 0; u < Q; u++) n += A(i * Q + u + ox, j * Q + v + oy) > 127 ? 1 : 0;
          e += Math.min(n, 16 - n);
          if (n > 8) bits.push([i, j]);
        }
      if (e < bs) {
        bs = e;
        best = bits;
      }
    }
  g = { w, bits: best };
  dotG.set(ch, g);
  return g;
};
export const glyphs = (s: string, col: string, size: number, font: Font): Glyph => {
  const key = s + col + size + font;
  let g = cache.get(key);
  if (g) return g;
  if (cache.size > 500) cache.clear();
  const k = document.createElement('canvas'),
    x = k.getContext('2d', { willReadFrequently: true })!;
  if (font !== 'min' && size === 16) {
    const L = [...s].map(dotOf),
      w = L.reduce((a, q) => a + q.w, 0) + 2;
    k.width = w;
    k.height = 21;
    x.fillStyle = col;
    let X = 0;
    for (const q of L) {
      for (const [i, j] of q.bits) x.fillRect(X + i, j, 1, 1);
      X += q.w;
    }
    g = { k, w, h: 21 };
    cache.set(key, g);
    return g;
  }
  const f = `${size}px ${font === 'min' ? "'ZantoMin'" : "'ZantoDot'"},monospace`;
  x.font = f;
  const w = Math.max(1, Math.ceil(x.measureText(s).width) + 2),
    h = Math.ceil(size * 1.3);
  k.width = w;
  k.height = h;
  x.font = f;
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff';
  x.fillText(s, 1, Math.round(size * 0.98));
  const d = x.getImageData(0, 0, w, h),
    p = d.data,
    r = parseInt(col.slice(1, 3), 16),
    gg = parseInt(col.slice(3, 5), 16),
    b = parseInt(col.slice(5, 7), 16);
  const th = font === 'min' ? 104 : 96;
  for (let i = 0; i < p.length; i += 4) {
    const a = p[i + 3] > th;
    p[i] = r;
    p[i + 1] = gg;
    p[i + 2] = b;
    p[i + 3] = a ? 255 : 0;
  }
  x.putImageData(d, 0, 0);
  g = { k, w, h };
  cache.set(key, g);
  return g;
};
export const text = (s: string, x: number, y: number, col = '#fff4e0', o: TextOpt = {}): number => {
  const size = o.size || 16,
    sp = o.sp || 0,
    font = o.font || 'dot';
  let w = 0;
  const parts = sp ? [...s].map((ch) => glyphs(ch, col, size, font)) : [glyphs(s, col, size, font)];
  for (const p of parts) w += p.w + sp - (sp ? 2 : 0);
  let X = Math.round(o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x);
  y = Math.round(y);
  const a = context.globalAlpha;
  const sh = o.sh === undefined ? '#120d20' : o.sh;
  if (sh) {
    let q = X;
    for (const [i, ch] of (sp ? [...s] : [s]).entries()) {
      const g = glyphs(ch, sh, size, font);
      context.drawImage(g.k, q + 1, y + 1);
      context.drawImage(g.k, q, y + 1);
      q += parts[i].w + sp - (sp ? 2 : 0);
    }
  }
  context.globalAlpha = a;
  for (const p of parts) {
    context.drawImage(p.k, X, y);
    X += p.w + sp - (sp ? 2 : 0);
  }
  return w;
};
export const width = (s: string, size = 16, font: Font = 'dot') => glyphs(s, '#ffffff', size, font).w;
export const rect = (x: number, y: number, w: number, h: number, col: string) => {
  context.fillStyle = col;
  context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
export const box = (x: number, y: number, w: number, h: number, a = 0.82) => {
  const q = context.globalAlpha;
  context.globalAlpha = q * a;
  rect(x + 1, y, w - 2, h, '#120d20');
  rect(x, y + 1, w, h - 2, '#120d20');
  context.globalAlpha = q;
  rect(x + 2, y + 1, w - 4, 1, '#4a4170');
  rect(x + 2, y + h - 2, w - 4, 1, '#4a4170');
  rect(x + 1, y + 2, 1, h - 4, '#4a4170');
  rect(x + w - 2, y + 2, 1, h - 4, '#4a4170');
};
const icon: Record<string, string[]> = {
  // tiny pictures: '#' main '+' light '-' dark
  drop: ['...#...', '...#...', '..#+#..', '..#+#..', '.#++##.', '.#+###.', '.#####.', '..###..'],
  spark: ['...+...', '...+...', '..+#+..', '+++#+++', '..+#+..', '...+...', '...+...'],
  handle: ['..###..', '.#...#.', '#..+..#', '#.+++.#', '#..+..#', '.#...#.', '..###..'],
};
export const pic = (n: string, x: number, y: number, m: string, l = '#fff2bf', d = '#5a3a30') => {
  const r = icon[n];
  for (let j = 0; j < r.length; j++)
    for (let i = 0; i < r[j].length; i++) {
      const q = r[j][i];
      if (q !== '.') rect(x + i, y + j, 1, 1, q === '#' ? m : q === '+' ? l : d);
    }
};

export const setUpUi = (canvas: HTMLCanvasElement) => {
  context = canvas.getContext('2d')!;
};
export const resizeUi = (w: number, h: number, s: number) => {
  UI.w = w;
  UI.h = h;
  UI.s = s;
  context.canvas.width = w;
  context.canvas.height = h;
  context.imageSmoothingEnabled = false;
};
