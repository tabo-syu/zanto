// HUD, menus and lettering on a second low-resolution canvas. All text is thresholded to hard pixels.
import { clamp, lerp, sat, smooth, easeOut, damp } from '../../math/numbers';
import { G, PC } from '../../rules/game';
import { V } from '../scene/view';
import { In } from '../input';
import { MEMS } from '../../stage/memories';
import { memPose, memCell, memKind } from '../scene/memories';
import { ITEM, ZNAMES } from '../../rules/objects/objects';
import { iconOf } from '../art/icons';
import { Stage, PUP } from '../art/characters';
import type { Presses } from '../input';
import type { Scene } from '../../stage/memories';
import type { Player } from '../../rules/game';
import type { Flag, Item, ItemKind } from '../../stage/types';
import type { Growth, Outlets, Prompt, Stats, ZoneNotice } from '../../rules/types';
import type { Vec2 } from '../../math/vector';
import type { Foe } from '../../rules/foes';

/** 画面の状態 */
export type Mode = 'boot' | 'title' | 'play' | 'rest' | 'pause' | 'settings' | 'controls' | 'bag' | 'mem' | 'found';
/** 遊ぶ人が決める設定。端末に残す */
export interface Options {
  vol: number;
  mus: number;
  /** 画面の揺れ 0..1 */
  shake: number;
  /** 1: 振動させる */
  hap: number;
  /** 明るさ -2..4 */
  lum: number;
  /** 画質 0..2。-1 は自動で、qa に決めた画質が入る */
  q: number;
  qa?: number;
  /** 1: スマホを横に持つと全画面にする */
  full: number;
}
export interface MenuItem {
  s: string;
  /** 右に出る値と、その色 */
  v?: string;
  vc?: string;
  /** 選べない */
  off?: Flag;
  f?: (() => void) | null;
  /** 値を増やす・減らす */
  adj?: (d: number) => void;
}
/** 押せる所 */
interface Hit {
  x: number;
  y: number;
  w: number;
  h: number;
  f: () => void;
}
/** 下に出る言葉。d: 出しておく長さ、at: 離れると消える場所 */
interface Saying {
  l: string[];
  t: number;
  d: number;
  at: number[] | null;
  /** 長い行を、もう分けた */
  cut?: number;
}
type Font = 'dot' | 'min';
interface TextOpt {
  size?: number;
  /** 字の間 */
  sp?: number;
  font?: Font;
  /** c: 真ん中、r: 右にそろえる */
  al?: 'c' | 'r';
  /** 影の色。null なら影なし */
  sh?: string | null;
}
/** 教える操作 */
type Lesson = 'move' | 'atk' | 'dash' | 'heal' | 'shoot' | 'leap' | 'hop' | 'plunge';
export interface UiState {
  mode: Mode;
  /** 選んでいる項目 */
  sel: number;
  /** 画面の大きさ（この画面のドット）と、1 ドットの大きさ。k は CSS のピクセルで数えた大きさ */
  w: number;
  h: number;
  s: number;
  k: number;
  /** 上の端を空ける幅 */
  padTop: number;
  t: number;
  /** 今の画面を開いた時刻 */
  t0: number;
  opt: Options;
  hits: Hit[];
  items: MenuItem[] | null;
  /** 設定を開く前の画面 */
  from: Mode | null;
  hasSave: boolean;
  /** 1: 端末に記録を残せない */
  noSave: boolean;
  /** 遊び終えた回数 */
  won: number;
  /** 題名の画面の確かめ。1: 記録を消す、2: 次の周へ */
  confirm: number;
  seen0: number;
  /** 暗い画面から戻り始めてからの時間 */
  fade?: number;
  /** この時刻までは、押されても選んだことにしない */
  deaf: number;

  // ---- ルールからの知らせ
  msg: Saying | null;
  pops: { a: string; b: string; kind: ItemKind; t: number }[];
  zoneName: (ZoneNotice & { t: number }) | null;
  bossName: { t: number } | null;
  bossWin: { t: number } | null;
  /** 持久力が足りない、の残り時間 */
  noSt: number;

  // ---- 遊んでいる間の表示
  hpGhost: number;
  /** 前のコマの持ち物。変わったら表示を濃くする */
  hudS: number;
  hudA: number;
  calm: number;
  /** 表示している火の粉の数 */
  sp?: number;
  br: number;
  /** 減っていく途中の、ボスの体力 */
  bh?: number;
  pr: number;
  prL: Prompt | null;
  /** 操作の教え方。lessonS: 出した時間、lessonE: 出しておく時刻、lessonM: 次に出す時刻、lessonR: 二度目 */
  hint: Record<string, number>;
  hn: Lesson | null;
  hT: number;
  /** いま教えている操作 */
  teach: Lesson | null;

  // ---- 持ち物と、町の記憶
  cell: number;
  mlast: string | null;
  mt: number;
  fk: ItemKind;

  init: (canvas: HTMLCanvasElement) => void;
  size: (w: number, h: number, s: number) => void;
  draw: (dt: number) => void;
  text: (s: string, x: number, y: number, col?: string, o?: TextOpt) => number;
  /** 押せる所を押したなら真を返す */
  tap: (x: number, y: number) => boolean;
  nav: (p: Presses) => void;
  go: (m: Mode, sel?: number) => void;
  back: () => void;
  clearNotes: () => void;
  show: Outlets['show'];
  pop: Outlets['pop'];
  say: Outlets['say'];
  found: (k: ItemKind) => void;
  openRest: () => void;
  leaveRest: () => void;

  // ---- main.ts が入れる
  saveOpt: () => void;
  /** 画質を設定に合わせる */
  setQ?: () => void;
  toTitle: () => void;
  newGame: () => void;
  loop: () => void;
  cont: () => void;
}
export const UI = {
  mode: 'boot',
  sel: 0,
  w: 480,
  h: 270,
  s: 2,
  k: 1,
  hits: [],
  items: null,
  hpGhost: 100,
  t: 0,
  t0: 0,
  msg: null,
  opt: { vol: 0.8, mus: 0.8, shake: 1, hap: 1, lum: 0, q: -1, full: 0 },
  hasSave: false,
  noSave: false,
  won: 0,
  confirm: 0,
  seen0: 0,
  deaf: 0,
  from: null,
  hint: {},
  hn: null,
  hT: 0,
  teach: null,
  padTop: 0,
  hudS: -1,
  hudA: 0,
  calm: 0,
  br: 0,
  pr: 0,
  prL: null,
  cell: 0,
  mlast: null,
  mt: 0,
  back: () => {},
} as Partial<UiState> as UiState;
let cv: HTMLCanvasElement, c: CanvasRenderingContext2D;
/** 描いておいた字 */
interface Glyph {
  k: HTMLCanvasElement;
  w: number;
  h: number;
}
const cache = new Map<string, Glyph>();

// ---- lettering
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
const glyphs = (s: string, col: string, size: number, font: Font): Glyph => {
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
const text: UiState['text'] = (s, x, y, col = '#fff4e0', o = {}) => {
  const size = o.size || 16,
    sp = o.sp || 0,
    font = o.font || 'dot';
  let w = 0;
  const parts = sp ? [...s].map((ch) => glyphs(ch, col, size, font)) : [glyphs(s, col, size, font)];
  for (const p of parts) w += p.w + sp - (sp ? 2 : 0);
  let X = Math.round(o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x);
  y = Math.round(y);
  const a = c.globalAlpha;
  const sh = o.sh === undefined ? '#120d20' : o.sh;
  if (sh) {
    let q = X;
    for (const [i, ch] of (sp ? [...s] : [s]).entries()) {
      const g = glyphs(ch, sh, size, font);
      c.drawImage(g.k, q + 1, y + 1);
      c.drawImage(g.k, q, y + 1);
      q += parts[i].w + sp - (sp ? 2 : 0);
    }
  }
  c.globalAlpha = a;
  for (const p of parts) {
    c.drawImage(p.k, X, y);
    X += p.w + sp - (sp ? 2 : 0);
  }
  return w;
};
const width = (s: string, size = 16, font: Font = 'dot') => glyphs(s, '#ffffff', size, font).w;
UI.text = text;
const rect = (x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const box = (x: number, y: number, w: number, h: number, a = 0.82) => {
  const q = c.globalAlpha;
  c.globalAlpha = q * a;
  rect(x + 1, y, w - 2, h, '#120d20');
  rect(x, y + 1, w, h - 2, '#120d20');
  c.globalAlpha = q;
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
const pic = (n: string, x: number, y: number, m: string, l = '#fff2bf', d = '#5a3a30') => {
  const r = icon[n];
  for (let j = 0; j < r.length; j++)
    for (let i = 0; i < r[j].length; i++) {
      const q = r[j][i];
      if (q !== '.') rect(x + i, y + j, 1, 1, q === '#' ? m : q === '+' ? l : d);
    }
};
const KIND: Record<string, string> = { drop: '#ffb84e', handle: '#e08a76', spark: '#ffb84e' };
const hit = (x: number, y: number, w: number, h: number, f: () => void) => {
  UI.hits.push({ x, y, w, h, f });
};

UI.init = (canvas) => {
  cv = canvas;
  c = cv.getContext('2d')!;
};
UI.size = (w, h, s) => {
  UI.w = w;
  UI.h = h;
  UI.s = s;
  cv.width = w;
  cv.height = h;
  c.imageSmoothingEnabled = false;
};
UI.tap = (x, y) => {
  for (let i = UI.hits.length - 1; i >= 0; i--) {
    const h = UI.hits[i];
    if (x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h) {
      h.f();
      return true;
    }
  }
  return false;
};
// ルールから届いた知らせ。どれも、出してからの時間 t を自分で数えて、終われば消える
UI.clearNotes = () => {
  UI.msg = null;
  UI.pops = [];
  UI.zoneName = UI.bossName = UI.bossWin = null;
  UI.noSt = 0;
};
UI.clearNotes();
UI.show = (what, o) => {
  if (what === 'zone' && o) UI.zoneName = { ...o, t: 0 };
  else if (what === 'boss') UI.bossName = { t: 0 };
  else if (what === 'bossWin') UI.bossWin = { t: 0 };
  else if (what === 'breath') UI.noSt = 0.4;
};
UI.pop = (a, b, kind) => {
  UI.pops.push({ a, b, kind, t: 0 });
};
UI.say = (s, t = 3, at = null) => {
  UI.msg = { l: s.split('\n'), t: 0, d: t, at };
};

// ------------------------------------------------------------------ in play
const hudLife = (p: Player, x: number, y: number, hm: number, W: number, k: number) => {
  // hp: a wick that burns down
  rect(x + 11, y - 1, W + 2, 9, '#120d20');
  rect(x + 12, y, W, 7, '#33264a');
  rect(x + 12, y, W * clamp(UI.hpGhost / hm, 0, 1), 7, '#ff3a74');
  const w = Math.max(p.hp > 0 ? 1 : 0, Math.round(W * k));
  const low = k < 0.28;
  const mk = p.mask;
  rect(x + 12, y, w, 7, mk ? '#c8326e' : low && (UI.t * 5) & 1 ? '#ff7a5a' : '#f39a45');
  rect(x + 12, y, w, 2, mk ? '#ff8ab0' : '#ffd58a');
  rect(x + 12, y + 6, w, 1, mk ? '#7a1846' : '#b8602e');
  if (w > 1) {
    rect(x + 11 + w, y, 1, 7, '#fff6da');
  }
  const le = p.edge;
  if (le && le.loss > 0) {
    const l = Math.min(w, Math.max(2, Math.round((W * le.loss) / hm)));
    if ((UI.t * 7) & 1) rect(x + 12 + w - l, y, l, 7, '#ff3a74');
    else {
      rect(x + 12 + w - l, y, l, 7, '#6a1f48');
      rect(x + 12 + w - l, y + 3, l, 1, '#f39a45');
    }
  } // while you lean over an edge: what the drop would cost. Only then, or it looks as if you were losing life
  return low;
};

const hudLantern = (x: number, y: number, low: boolean) => {
  // little lantern
  rect(x + 1, y - 2, 8, 1, '#8c87a4');
  rect(x + 2, y - 3, 6, 1, '#6b6686');
  rect(x + 1, y - 1, 8, 9, '#120d20');
  rect(x + 2, y - 1, 6, 9, low ? '#8a4030' : '#ec8a32');
  rect(x + 3, y + 1, 4, 5, low ? '#c0603a' : '#ffe2a0');
  rect(x + 1, y + 8, 8, 1, '#8c87a4');
};

const hudBreath = (p: Player, a0: number, x: number, y: number, dt: number) => {
  const S = Math.round(66 + (p.stMax - 100) * 0.66);
  rect(x + 11, y + 9, S + 2, 5, '#120d20');
  rect(x + 12, y + 10, S, 3, '#24304a');
  const sk = clamp(p.st / p.stMax, 0, 1);
  rect(x + 12, y + 10, S * sk, 3, p.st <= 0 ? '#b04a5a' : '#58c0a8');
  rect(x + 12, y + 10, S * sk, 1, '#b6e6b9');
  for (let q = PC.dashC; q < p.stMax - 4; q += PC.dashC)
    rect(x + 12 + Math.round((S * q) / p.stMax), y + 10, 1, 3, '#120d20');
  if (UI.noSt > 0) {
    UI.noSt -= dt;
    c.globalAlpha = a0 * sat(UI.noSt * 5);
    rect(x + 11, y + 9, S + 2, 5, '#fff6da');
    c.globalAlpha = a0;
  }
};

const hudBag = (p: Player, a0: number, x: number, y: number) => {
  for (let i = 0; i < p.dropMax; i++) {
    const q = x + 12 + i * 9;
    if (i < p.drops) pic('drop', q, y + 17, '#f39a45', '#fff2bf');
    else {
      c.globalAlpha = a0 * 0.55;
      pic('drop', q, y + 17, '#4a3e62', '#5c5078');
      c.globalAlpha = a0;
    }
  }
  const ax = x + 14 + p.dropMax * 9 + 3;
  for (let i = 0; i < p.ammoMax; i++) {
    const f = clamp(p.ammo - i, 0, 1);
    rect(ax + i * 5 - 1, y + 17, 4, 9, '#120d20');
    rect(ax + i * 5, y + 18, 2, 7, '#33264a');
    if (f > 0) rect(ax + i * 5, y + 18 + 7 * (1 - f), 2, 7 * f, f >= 1 ? '#ffe6a8' : '#8a7a8a');
  }
  const bx = ax + p.ammoMax * 5 + 5;
  if (p.has.handle && !G.flags.drain) pic('handle', bx, y + 17, '#e08a76', '#6ff0ec');
};

const hudSparks = (p: Player) => {
  // sparks
  UI.sp =
    UI.sp === undefined
      ? p.sparks
      : UI.sp +
        clamp(
          p.sparks - UI.sp,
          -Math.max(1, Math.abs(p.sparks - UI.sp) * 0.12),
          Math.max(1, Math.abs(p.sparks - UI.sp) * 0.12),
        );
  const st = String(Math.round(UI.sp)),
    sw = text(st, UI.w - 10, 6, G.gainT > 0 ? '#fff2bf' : '#f6cf9a', { al: 'r' });
  pic('spark', UI.w - 20 - sw, 11, '#ffb84e');
};

const foeBars = () => {
  // enemies' health, floating near them
  for (const b of V.bars) {
    const [u, v] = V.toScreen(b.x, b.y, b.z);
    const X = Math.round(u * UI.w),
      Y = Math.round(v * UI.h),
      q = b.w;
    rect(X - q / 2 - 1, Y - 1, q + 2, 4, '#120d20');
    rect(X - q / 2, Y, q, 2, '#4a2040');
    rect(X - q / 2, Y, Math.ceil(q * b.k), 2, '#ff4a7e');
  }
};

const breathAtFeet = (p: Player, a0: number, dt: number) => {
  const q = p.st < PC.dashC && !p.dead && !G.lock ? 1 : 0;
  UI.br = damp(UI.br, q, q ? 20 : 8, dt);
  if (UI.br > 0.05) {
    const [u, v] = V.toScreen(p.x, p.y, p.z),
      X = Math.round(u * UI.w),
      Y = Math.round(v * UI.h) + 4;
    c.globalAlpha = a0 * UI.br;
    rect(X - 8, Y, 17, 4, '#120d20');
    rect(X - 7, Y + 1, 15, 2, p.st <= 0 ? '#7a3048' : '#24304a');
    rect(X - 7, Y + 1, 15 * clamp(p.st / PC.dashC, 0, 1), 2, '#58c0a8');
    c.globalAlpha = 1;
  }
};

const wayToLost = () => {
  // the sparks you dropped: when they are out of the picture, an ember on its edge shows the direction
  if (G.lost && !G.dead) {
    const l = G.lost,
      [u, v] = V.toScreen(l.x, l.y, l.z + 0.6),
      m = 0.035;
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      const dx = u - 0.5,
        dy = v - 0.5,
        k = (0.5 - m) / Math.max(Math.abs(dx), Math.abs(dy));
      const X = Math.round((0.5 + dx * k) * UI.w),
        Y = Math.round((0.5 + dy * k) * UI.h),
        b = Math.sin(UI.t * 5) > 0.2 ? 1 : 0;
      c.globalAlpha = 0.62 + 0.3 * Math.sin(UI.t * 3.1);
      for (let i = -3; i < 4; i++) rect(X + i, Y - (3 - Math.abs(i)), 1, 7 - 2 * Math.abs(i), '#e8862e');
      rect(X - 1, Y - 1, 3, 3, '#ffd58a');
      rect(X, Y - 4 - b, 1, 2, '#ffc35e');
      c.globalAlpha = 1;
    }
  }
};

const edgeArrow = () => {
  const e = V.edgeUI;
  if (e && (e.k > 0.04 || e.look)) {
    c.globalAlpha = e.look ? 0.72 : 1;
    const [u, v] = V.toScreen(e.x, e.y, e.z);
    const X = Math.round(u * UI.w),
      Y = Math.round(v * UI.h),
      col = `rgb(${e.c.join()})`;
    if (!e.look) {
      rect(X - 6, Y + 7, 13, 3, '#120d20');
      rect(X - 5, Y + 8, 11 * e.k, 1, col);
      if (e.loss > 0 && !e.dead) text('-' + e.loss, X + 9, Y - 9, col);
    }
    if (e.dead)
      for (let i = -3; i < 4; i++) {
        rect(X + i, Y + 1 + i, 2, 1, col);
        rect(X + i, Y + 1 - i, 2, 1, col);
      }
    else {
      rect(X - 1, Y - 1, 3, 4, col);
      rect(X - 3, Y + 2, 7, 1, col);
      rect(X - 2, Y + 3, 5, 1, col);
      rect(X, Y + 4, 1, 1, col);
    }
    c.globalAlpha = 1;
  }
};

const bossBar = (dt: number) => {
  // boss
  const b = G.boss;
  if (b && G.bossOn && !b.dead) {
    UI.bh = UI.bh === undefined ? 1 : UI.bh;
    const q = b.hp / b.hpMax;
    UI.bh = Math.max(q, UI.bh - dt * 0.14);
    const Wb = UI.padTop ? clamp(UI.w - 260, 120, 260) : Math.min(260, UI.w - 70),
      X = Math.round((UI.w - Wb) / 2),
      Y = UI.h - (UI.padTop ? 13 : 20);
    /* below, between the thumbs: at the top it lay over your own life */ text('火喰鳥', X, Y - 19, '#ffd9b0');
    rect(X - 1, Y - 1, Wb + 2, 7, '#120d20');
    rect(X, Y, Wb, 5, '#33203c');
    rect(X, Y, Wb * UI.bh, 5, '#ffd9b0');
    rect(X, Y, Wb * q, 5, '#e0326e');
    rect(X, Y, Wb * q, 1, '#ff8ab0');
  } else UI.bh = undefined;
};

const hud = (dt: number) => {
  const p = G.player,
    sig = p.drops * 97 + Math.floor(p.ammo) * 13 + p.sparks,
    busy =
      p.hp < p.hpMax - 0.5 ||
      p.st < p.stMax * 0.97 ||
      p.edge ||
      p.look ||
      G.gainT > 0 ||
      G.bossOn ||
      sig !== UI.hudS ||
      G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 14);
  UI.hudS = sig;
  UI.calm = busy ? 0 : UI.calm + dt; // with everything full and nobody near, the display steps back
  const a0 = (UI.hudA = damp(
    UI.hudA,
    G.lock || G.ended || p.act === 'rest' ? 0 : UI.calm > 5 ? 0.26 : 1,
    UI.calm > 5 ? 1.6 : 7,
    dt,
  ));
  if (a0 < 0.02) return;
  c.globalAlpha = a0;
  const x = 10,
    y = 9;
  const hm = p.hpMax,
    W = Math.round(66 + (hm - 100) * 0.55),
    k = clamp(p.hp / hm, 0, 1);
  UI.hpGhost = UI.hpGhost > p.hp ? Math.max(p.hp, UI.hpGhost - dt * (G.time - p.lastHit > 0.5 ? 60 : 0)) : p.hp;
  const low = hudLife(p, x, y, hm, W, k);
  hudLantern(x, y, low);
  hudBreath(p, a0, x, y, dt);
  hudBag(p, a0, x, y);
  hudSparks(p);
  c.globalAlpha = 1;
  foeBars();
  breathAtFeet(p, a0, dt); // breath, where the eyes are
  wayToLost();
  edgeArrow();
  bossBar(dt);
};
const keyName = () =>
  In.dev === 'pad'
    ? { use: 'Y', atk: 'X', dash: 'A', shoot: 'RT', heal: 'B' }
    : { use: 'E', atk: 'J', dash: 'Space', shoot: 'L', heal: 'R' };
const prompt = (dt: number) => {
  const P = G.prompt;
  UI.pr = damp(UI.pr, P && !UI.msg ? 1 : 0, 14, dt);
  if (P) UI.prL = P;
  if (UI.pr < 0.03 || !UI.prL) return;
  const s = UI.prL.label,
    touch = In.dev === 'touch';
  const k = touch ? '' : keyName().use,
    kw = k ? Math.max(15, width(k) + 5) : 0,
    w = width(s) + kw + 16,
    x = Math.round((UI.w - w) / 2),
    y = Math.round(low() - 22 + (1 - UI.pr) * 5);
  c.globalAlpha = UI.pr;
  box(x, y, w, 22);
  if (k) {
    rect(x + 6, y + 4, kw, 14, UI.prL.off ? '#5c5478' : '#6ff0ec');
    text(k, x + 6 + kw / 2, y + 1, '#120d20', { al: 'c', sh: null });
  }
  text(s, x + kw + 10, y + 1, UI.prL.off ? '#8a7fa8' : '#fff4e0');
  c.globalAlpha = 1;
  if (touch)
    hit(x, y, w, 22, () => {
      In.press.use = 1;
    });
};
const low = () => (UI.w > UI.h ? UI.h - (G.bossOn ? 38 : 8) : UI.h * 0.9); // the lower edge of everything that is said
// 下に出る 1 つの言葉
const saying = (m: Saying | null, dt: number) => {
  if (m && In.dev === 'touch' && UI.w > UI.h && !m.cut) {
    m.cut = 1;
    m.l = m.l.flatMap((q) => {
      if (width(q) <= UI.w * 0.55) return [q];
      const S = [...q.matchAll(/[ \u3000]/g)].map((k) => k.index);
      if (!S.length) return [q];
      const i = S.reduce((a, b) => (Math.abs(b - q.length / 2) < Math.abs(a - q.length / 2) ? b : a));
      return [q.slice(0, i), q.slice(i + 1)];
    });
  }
  if (m && m.at && Math.hypot(G.player.x - m.at[0], G.player.y - m.at[1]) > 2.6) m.d = Math.min(m.d, m.t + 0.4);
  if (m && G.memo) m.d = Math.min(m.d, m.t + 0.3); // whoever walks on has read the stone
  if (m) {
    m.t += dt;
    const a = sat(m.t * 6) * sat((m.d - m.t) * 3);
    if (m.t > m.d) UI.msg = null;
    else {
      const w = Math.max(...m.l.map((q) => width(q))) + 24,
        h = m.l.length * 19 + 10,
        x = (UI.w - w) / 2,
        y = Math.round(low() - h);
      c.globalAlpha = a;
      box(x, y, w, h);
      m.l.forEach((q, i) => text(q, UI.w / 2, y + 4 + i * 19, '#e8dcf4', { al: 'c' }));
      c.globalAlpha = 1;
    }
  }
};

const messages = (dt: number) => {
  const m = UI.msg;
  saying(m, dt);
  let i = 0,
    j = 0;
  for (const p of UI.pops) {
    p.t += dt;
    if (p.a === '火の粉') {
      const q = p.t < 2 ? sat(p.t * 7) * sat((2 - p.t) * 3) : 0;
      c.globalAlpha = q;
      if (q > 0)
        text(p.b, UI.w - (In.dev === 'touch' ? 28 : 10), 23 + j * 17 + (1 - easeOut(sat(p.t * 4))) * 8, '#ffc35e', {
          al: 'r',
        });
      c.globalAlpha = 1;
      if (p.t < 2) j++;
      else p.t = 9;
      continue;
    }
    const a = sat(p.t * 6) * sat((3.4 - p.t) * 2.5);
    const w1 = width(p.a),
      w = Math.max(w1 + 16, p.b ? width(p.b) : 0) + 22,
      h = p.b ? 42 : 24,
      x = Math.round((UI.w - w) / 2 + (1 - easeOut(sat(p.t * 4))) * 14),
      y = Math.round(UI.h * 0.2 + i * 46);
    c.globalAlpha = a;
    box(x, y, w, h);
    pic(p.kind, x + 9, y + 8, KIND[p.kind]);
    text(p.a, x + 22, y + 2, KIND[p.kind]);
    if (p.b) text(p.b, x + 11, y + 21, '#e8dcf4');
    c.globalAlpha = 1;
    i++;
  }
  UI.pops = UI.pops.filter((p) => p.t < 3.4);
  const z = UI.zoneName;
  if (z && !z.t && z.k !== G.zone) UI.zoneName = null;
  else if (
    z &&
    !UI.pops.length &&
    !G.dead &&
    !G.bossOn &&
    !G.memo &&
    (z.t || !G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - G.player.x, f.y - G.player.y) < 6))
  ) {
    /* a name waits until the verse has been read, and is dropped when one has left the place by then */ z.t += dt;
    const a = sat((z.t - 0.1) * 1.6) * sat((3.6 - z.t) * 1.4);
    if (z.t > 3.7) UI.zoneName = null;
    else {
      const y = Math.round(UI.h * 0.24),
        bg = c.createLinearGradient(0, y - 8, 0, y + 50);
      bg.addColorStop(0, 'rgba(12,6,20,0)');
      bg.addColorStop(0.4, 'rgba(12,6,20,.62)');
      bg.addColorStop(0.66, 'rgba(12,6,20,.62)');
      bg.addColorStop(1, 'rgba(12,6,20,0)');
      c.globalAlpha = a;
      c.fillStyle = bg;
      c.fillRect(0, y - 8, UI.w, 58);
      const w = text(z.s, UI.w / 2, y, '#fff0dc', { al: 'c', font: 'min', size: 27, sp: 3 });
      const l = (w / 2 + 16) * easeOut(sat(z.t * 1.2));
      rect(UI.w / 2 - l, y + 38, l * 2, 1, '#f0b48a');
      rect(UI.w / 2 - 2, y + 37, 4, 3, '#f0b48a');
      c.globalAlpha = 1;
    }
  } else if (z) {
    if (z.t > 0.35) UI.zoneName = null;
    else z.t = 0;
  } /* once is enough */
  const bn = UI.bossName;
  if (bn) {
    bn.t += dt;
    const a = sat(bn.t * 3) * sat((2.6 - bn.t) * 2);
    if (bn.t > 2.6) UI.bossName = null;
    else {
      c.globalAlpha = a;
      text('火喰鳥', UI.w / 2, UI.h * 0.3, '#ffdcb0', { al: 'c', font: 'min', size: 46, sp: 8 });
      c.globalAlpha = 1;
    }
  }
  const bw = UI.bossWin;
  if (bw) {
    bw.t += dt;
    const q = bw.t - 2.2,
      a = sat(q * 1.2) * sat((4.4 - q) * 1.4);
    if (q > 4.6) UI.bossWin = null;
    else if (a > 0) {
      c.globalAlpha = a;
      const y = UI.h * 0.36;
      rect(0, y - 6, UI.w, 60, 'rgba(18,13,32,.5)');
      text('火を取り戻した', UI.w / 2, y + 4, '#ffdca0', { al: 'c', font: 'min', size: 30, sp: 4 });
      c.globalAlpha = 1;
    }
  }
};
const dead = () => {
  const d = G.dead;
  if (!d) return;
  const a = smooth(0.9, 1.9, d.t);
  if (a <= 0) return;
  const y = UI.h * 0.4;
  c.globalAlpha = a * 0.62;
  const g = c.createLinearGradient(0, y - 34, 0, y + 62);
  g.addColorStop(0, 'rgba(12,6,20,0)');
  g.addColorStop(0.35, 'rgba(12,6,20,1)');
  g.addColorStop(0.65, 'rgba(12,6,20,1)');
  g.addColorStop(1, 'rgba(12,6,20,0)');
  c.fillStyle = g;
  c.fillRect(0, y - 34, UI.w, 96);
  c.globalAlpha = a;
  text('灯が消えた', UI.w / 2, y - 8, '#e2486a', {
    al: 'c',
    font: 'min',
    size: Math.min(44, (UI.w / 7.4) | 0),
    sp: 6 + d.t * 1.1,
  });
  c.globalAlpha = 1;
};
// first-minutes teaching: one line at a time, gone for good once done
const HINT: Record<Lesson, string[]> = {
  // key: [touch, keyboard, pad]
  move: ['左のスティックで移動', 'WASDで移動', '左スティックで移動'],
  atk: ['剣のボタンで攻撃 長押しで溜め攻撃', 'Jか左クリックで攻撃 長押しで溜め攻撃', 'Xで攻撃 長押しで溜め攻撃'],
  dash: ['足のボタンで回避', 'Spaceで回避', 'Aで回避'],
  heal: ['雫のボタンで回復', 'Rで回復', 'Bで回復'],
  shoot: ['弾のボタンで光弾を撃つ', 'Lか右クリックで光弾を撃つ', 'RTで光弾を撃つ'],
  leap: ['回避で 狭い隙間を飛び越せる'],
  hop: ['崖に向かって歩き続けると 飛び降りる'],
  plunge: ['飛び降りながら斬ると 威力が増す'],
};
const memo = (dt: number) => {
  const M = G.memo;
  if (!M) return;
  const L = M.m.s.split('\n'),
    out = sat((M.end - M.t) * 1.6),
    size = UI.w < 300 ? 15 : 17,
    lh = size + 8,
    y = Math.round(UI.w > UI.h ? UI.h - 26 - L.length * lh : UI.h * 0.74),
    g = c.createLinearGradient(0, y - 22, 0, y + L.length * lh + 18);
  g.addColorStop(0, 'rgba(12,6,20,0)');
  g.addColorStop(0.35, 'rgba(12,6,20,.72)');
  g.addColorStop(0.7, 'rgba(12,6,20,.72)');
  g.addColorStop(1, 'rgba(12,6,20,0)');
  const d0 = M.m.at || 0;
  c.globalAlpha = sat((M.t - d0) * 1.6) * out;
  c.fillStyle = g;
  c.fillRect(0, y - 22, UI.w, L.length * lh + 40);
  L.forEach((q, i) => {
    c.globalAlpha = sat((M.t - d0 - 0.5 - i * 1.1) * 1.5) * out;
    text(q, UI.w / 2, y + i * lh, '#ffe6bc', { al: 'c', font: 'min', size, sp: 1 });
  });
  c.globalAlpha = 1;
};
// 自分でやったことは、もう教えない
const learnt = (p: Player, h: UiState['hint'], S: Stats) => {
  if (p.act === 'run' && S.time > 0.8) h.move = 2;
  if (S.swings) h.atk = 2;
  if (S.dash) h.dash = 2;
  if (S.heals) h.heal = 2;
  if (S.shots) h.shoot = 2;
  if (S.plunge) h.plunge = 2;
  if (S.leap) h.leap = 2;
  if (p.act === 'fall' && p.fz - p.z > 0.6) h.hop = 2;
};

// 出している時間を数え、見ていないものは引っこめる
const countHint = (h: UiState['hint'], n: Lesson, dt: number) => {
  const e = n === 'hop' || n === 'plunge' || n === 'leap';
  h[n + 'S'] = (h[n + 'S'] || 0) + dt;
  if (h[n + 'S'] > (e ? 3 : 8)) {
    if (e || h[n + 'R']) h[n] = 2;
    else {
      h[n + 'R'] = 1;
      h[n + 'S'] = 2;
      h[n + 'M'] = UI.t + 80;
    }
  }
};

const showHint = (n: Lesson) => {
  const q = HINT[n],
    s = q[In.dev === 'touch' ? 0 : In.dev === 'pad' ? 2 : 1] || q[0],
    i = s.indexOf(' '),
    ls = In.dev === 'touch' && UI.w > UI.h && i > 0 && width(s) > UI.w * 0.5 ? [s.slice(0, i), s.slice(i + 1)] : [s];
  c.globalAlpha = sat((UI.hT - 0.4) * 4) * 0.95;
  const w = Math.max(...ls.map((q) => width(q))) + 20,
    H = 3 + ls.length * 19,
    y = Math.round(low() - H);
  box((UI.w - w) / 2, y, w, H, 0.8);
  ls.forEach((q, i) => text(q, UI.w / 2, y + 1 + i * 19, '#e6f6f8', { al: 'c' }));
  c.globalAlpha = 1;
};

const hints = (dt: number) => {
  const p = G.player,
    h = UI.hint,
    S = G.stats,
    near = (r: number, f?: (q: Foe) => boolean) =>
      G.foes.some((q) => !q.dead && !q.hidden && q.alert && Math.hypot(q.x - p.x, q.y - p.y) < r && (!f || f(q)));
  learnt(p, h, S);
  const hold = (k: Lesson, on: Flag | null | undefined) => {
    if (h[k] === 2) return false;
    if (on) h[k + 'E'] = UI.t + 4;
    return (h[k + 'E'] || 0) > UI.t;
  }; // a moment that passes keeps its line for 4 s
  const leap = hold('leap', p.edge && p.edge.leap),
    hop =
      !leap &&
      hold(
        'hop',
        [p.edge, p.look].some((e) => e && e.h > 0.7 && !e.dead && !e.wet),
      ),
    plunge = hold(
      'plunge',
      !hop &&
        h.hop === 2 &&
        [p.edge, p.look].some(
          (e) =>
            e &&
            e.h > 1.3 &&
            !e.dead &&
            !e.wet &&
            G.foes.some(
              (f) =>
                !f.dead &&
                !f.hidden &&
                f.z < p.z - 1.2 &&
                Math.abs(f.z - e.z) < 1 &&
                Math.hypot(f.x - e.x, f.y - e.y) < 2.4,
            ),
        ),
    );
  const due = (k: Lesson) => h[k] !== 2 && !((h[k + 'M'] || 0) > UI.t); // a line that is ignored goes away, and comes back once much later
  let n: Lesson | null = null;
  if (h.move !== 2) n = 'move';
  else if (G.bossOn) n = due('heal') && p.hp < 55 && !p.dead && p.drops > 0 ? 'heal' : null;
  else if (leap) n = 'leap';
  else if (hop) n = 'hop';
  else if (plunge) n = 'plunge';
  else if (due('heal') && p.hp < 55 && !p.dead && p.drops > 0) n = 'heal';
  else if (due('atk') && p.x > 36) n = 'atk';
  else if (due('dash') && (p.x > 48 || near(6))) n = 'dash';
  else if (due('shoot') && p.ammo >= 1 && near(11, (q) => q.type === 'thrower' || q.type === 'archer')) n = 'shoot';
  if (n !== UI.hn) {
    UI.hn = n;
    UI.hT = 0;
  }
  UI.hT += dt;
  UI.teach = !G.prompt && !UI.msg && !G.lock && UI.hT > 0.4 ? n : null;
  if (!n || !UI.teach) return;
  if (n !== 'move') {
    countHint(h, n, dt);
  }
  showHint(n);
};

// ------------------------------------------------------------------ menus
const rowH = (n: number, min = 22) =>
  In.dev === 'touch' ? clamp(Math.floor((UI.h - 62) / n), min, Math.round(42 / UI.k)) : min; // 42 css px = 7 mm
const menu = (items: MenuItem[], x: number, y: number, w: number, o: { lh?: number; once?: number } = {}) => {
  const lh = o.lh || 22,
    mid = (lh - 22) / 2;
  items.forEach((it, i) => {
    const Y = y + i * lh,
      on = UI.sel === i;
    if (on) {
      rect(x, Y, w, lh - 2, 'rgba(243,154,69,.2)');
      rect(x, Y, 2, lh - 2, '#f39a45');
    }
    text(it.s, x + 12, Y + 1 + mid, it.off ? '#8a7fa8' : on ? '#fff2d8' : '#c8bcdc');
    if (it.v !== undefined) text(it.v, x + w - 10, Y + 1 + mid, it.vc || (on ? '#ffd58a' : '#a89cc0'), { al: 'r' });
    const go = (d: number) => () => {
      if (UI.sel === i || o.once !== 0) {
        UI.sel = i;
        act(it, d);
      } else {
        UI.sel = i;
        G.sfx('uiMove');
      }
    };
    if (it.adj && it.adj.length) {
      hit(x, Y, w - 104, lh, () => {
        UI.sel = i;
      });
      hit(x + w - 104, Y, 56, lh, go(-1));
      hit(x + w - 48, Y, 48, lh, go(1));
    } else hit(x, Y, w, lh, go(1));
  });
  UI.items = items;
};
const act = (it: MenuItem, d: number) => {
  if (it.off) {
    G.sfx('empty');
    return;
  }
  if (it.adj) it.adj(d);
  else if (it.f) {
    G.sfx('uiOk');
    it.f();
  }
};
const navBag = (p: Presses, items: MenuItem[]) => {
  const N = GRID.length,
    m = items.length,
    s = UI.sel;
  let q = s;
  if (s < N) {
    if (p.left) q = (s + N - 1) % N;
    if (p.right) q = (s + 1) % N;
    if (p.up) q = m - 1;
    if (p.down) q = N;
  } else {
    if (p.up) q = s === N ? UI.cell : s - 1;
    if (p.down) q = s === m - 1 ? UI.cell : s + 1;
  }
  if (q !== s) {
    UI.sel = q;
    G.sfx('uiMove');
  }
  if (p.back || p.heal) {
    UI.back();
    return;
  }
  if (p.use || p.atk || (p.dash && In.dev !== 'key')) {
    const it = items[UI.sel];
    if (it && it.f) act(it, 1);
  }
};

const navMem = (p: Presses) => {
  const n = MEMS.length;
  if (p.left || p.up) {
    UI.sel = (UI.sel + n - 1) % n;
    UI.mt = 0;
    G.sfx('uiMove');
  }
  if (p.right || p.down) {
    UI.sel = (UI.sel + 1) % n;
    UI.mt = 0;
    G.sfx('uiMove');
  }
  if (p.back || p.heal || p.use || p.atk || (p.dash && In.dev !== 'key')) {
    G.sfx('uiOk');
    UI.back();
  }
};

UI.nav = (p) => {
  // keyboard / pad navigation, fed by src/app/main.ts
  if (UI.mode === 'found') {
    if (p.use || p.atk || p.dash || p.heal || p.shoot || p.back) UI.back();
    return;
  }
  if (UI.mode === 'bag' && UI.items) {
    return navBag(p, UI.items);
  }
  if (UI.mode === 'mem') {
    return navMem(p);
  }
  const n = UI.items ? UI.items.length : 0;
  if (!UI.items || !n) {
    if (UI.mode === 'title' && (p.use || p.atk || p.dash)) UI.t0 = UI.t - 4;
    return;
  }
  if (p.up) {
    UI.sel = (UI.sel + n - 1) % n;
    G.sfx('uiMove');
  }
  if (p.down) {
    UI.sel = (UI.sel + 1) % n;
    G.sfx('uiMove');
  }
  const it = UI.items[UI.sel];
  if (!it) return;
  if (p.left && it.adj) {
    it.adj(-1);
    G.sfx('uiMove');
  }
  if (p.right && it.adj) {
    it.adj(1);
    G.sfx('uiMove');
  }
  if (p.use || p.atk || (p.dash && In.dev !== 'key')) act(it, 1);
  if (p.back || p.heal) UI.back();
};
const pct = (v: number) => '-  ' + Math.round(v * 10) * 10 + '%  +';
const step = (k: 'vol' | 'mus' | 'shake', d: number) => {
  UI.opt[k] = clamp(Math.round((UI.opt[k] + d * 0.1) * 10) / 10, 0, 1);
  UI.saveOpt();
};
const settingItems = (): MenuItem[] => [
  { s: '全体の音量', v: pct(UI.opt.vol), adj: (d: number) => step('vol', d) },
  { s: '音楽', v: pct(UI.opt.mus), adj: (d: number) => step('mus', d) },
  {
    s: '明るさ',
    v: '-  ' + UI.opt.lum + '  +',
    adj: (d: number) => {
      UI.opt.lum = clamp(UI.opt.lum + d, -2, 4);
      UI.saveOpt();
    },
  },
  { s: '画面の揺れ', v: pct(UI.opt.shake), adj: (d: number) => step('shake', d) },
  {
    s: '振動',
    v: UI.opt.hap ? 'あり' : 'なし',
    adj: () => {
      UI.opt.hap = UI.opt.hap ? 0 : 1;
      UI.saveOpt();
    },
  },
  {
    s: '画質',
    v: '-  ' + ['低', '中', '高', '自動'][UI.opt.q < 0 ? 3 : UI.opt.q] + '  +',
    adj: (d: number) => {
      UI.opt.q = ((UI.opt.q < 0 ? 3 : UI.opt.q) + d + 4) % 4;
      if (UI.opt.q === 3) UI.opt.q = -1;
      UI.saveOpt();
      UI.setQ?.();
    },
  },
  // 切り替えは src/app/screen.ts の fitScreen が、指を離した時に行う
  ...(In.dev === 'touch' && document.fullscreenEnabled
    ? [
        {
          s: '横持ちで全画面',
          v: UI.opt.full ? 'あり' : 'なし',
          adj: () => {
            UI.opt.full = UI.opt.full ? 0 : 1;
            UI.saveOpt();
          },
        },
      ]
    : []),
  {
    s: '戻る',
    f: () => {
      UI.go(UI.from || 'pause');
    },
  },
];
UI.go = (m, sel = 0) => {
  if (m === 'play' && UI.mode !== 'play' && G.player && G.player.act === 'charge' && !In.held.atk) G.player.set('idle');
  /* let go in the menu: no blow on return */ UI.from = m === 'settings' ? UI.mode : UI.from;
  UI.mode = m;
  UI.sel = sel;
  UI.items = null;
  UI.t0 = UI.t;
};
const panel = (w: number, h: number, title: string) => {
  const x = Math.round((UI.w - w) / 2),
    y = Math.max(Math.min(4, Math.round((UI.h - h) / 2)), Math.round((UI.h - h) / 2 - UI.padTop * 0.3));
  c.fillStyle = 'rgba(10,6,20,.5)';
  c.fillRect(0, 0, UI.w, UI.h);
  box(x, y, w, h, 0.93);
  if (title) {
    text(title, UI.w / 2, y + 9, '#ffe2b8', { al: 'c', font: 'min', size: 20, sp: 4 });
    rect(x + 18, y + 38, w - 36, 1, '#5c4f86');
  }
  return [x, y];
};
// what an upgrade is worth: cuts in a row and dodges out of a full bar
const stText = (m: number) => {
  const a = G.stCount(m),
    b = G.stCount(m + PC.sta.lv),
    f = (u: number, v: number) => (u === v ? '' + u : u + '→' + v);
  return '剣 ' + f(a[0], b[0]) + '　回避 ' + f(a[1], b[1]);
};
const rest = () => {
  const p = G.player,
    l = p.lv,
    co = G.cost(),
    can = p.sparks >= co;
  const w = Math.min(268, UI.w - 16),
    lh = rowH(4.8, 25),
    [x, y] = panel(w, 72 + lh * 4, '灯籠');
  const mk = (s: string, k: Growth, v: string): MenuItem => ({
    s,
    v,
    vc: can ? undefined : '#8a7fa8',
    off: !can || l[k] >= 12,
    f: () => {
      G.levelUp(k);
    },
  });
  text('火の粉', x + 14, y + 42, '#a89cc0');
  text(String(p.sparks), x + 22 + width('火の粉'), y + 42, '#ffd58a');
  text(String(co), x + w - 14, y + 42, can ? '#ffd58a' : '#ff9ab8', { al: 'r' });
  text('必要', x + w - 22 - width(String(co)), y + 42, '#a89cc0', { al: 'r' });
  menu(
    [
      mk('体力', 'hp', p.hpMax + ' → ' + (p.hpMax + 12)),
      mk('持久力', 'st', stText(p.stMax)),
      mk(
        '剣の威力',
        'at',
        Math.round(p.atk * 100) +
          '% → ' +
          Math.round((p.atk / (1 + l.at * 0.08)) * (1 + (l.at + 1) * 0.08) * 100) +
          '%',
      ),
      { s: '立ち上がる', f: UI.leaveRest },
    ],
    x + 8,
    y + 64,
    w - 16,
    { lh, once: 0 },
  );
  UI.back = UI.leaveRest;
};
UI.leaveRest = () => {
  G.player.set('idle');
  UI.go('play');
};
UI.openRest = () => {
  UI.go('rest', 3);
};
const CONTROLS = {
  touch: [
    ['左側をなぞる', '移動'],
    ['剣', '攻撃  長押しで溜め攻撃'],
    ['足', '回避  続けて剣で突き'],
    ['弾', '光弾'],
    ['雫', '回復'],
    ['手', '調べる・動かす'],
    ['飛び降りながら剣', '落下攻撃'],
  ],
  key: [
    ['WASD / 矢印', '移動'],
    ['J / 左クリック', '攻撃  長押しで溜め攻撃'],
    ['Space', '回避  続けて攻撃で突き'],
    ['L / 右クリック', '光弾'],
    ['R', '回復'],
    ['E', '調べる・動かす'],
    ['飛び降りながら攻撃', '落下攻撃'],
    ['Esc', '一時停止'],
  ],
  pad: [
    ['左スティック', '移動'],
    ['X', '攻撃  長押しで溜め攻撃'],
    ['A', '回避  続けて攻撃で突き'],
    ['RT', '光弾'],
    ['B', '回復'],
    ['Y', '調べる・動かす'],
    ['飛び降りながら攻撃', '落下攻撃'],
    ['Start', '一時停止'],
  ],
};
const pause = () => {
  const w = Math.min(260, UI.w - 16),
    lh = rowH(5),
    [x, y] = panel(w, 54 + lh * 5, '一時停止');
  menu(
    [
      { s: 'つづける', f: () => UI.go('play') },
      { s: '持ち物', f: () => UI.go('bag') },
      { s: '操作', f: () => UI.go('controls') },
      { s: '設定', f: () => UI.go('settings') },
      {
        s: 'タイトルへ',
        f: () => {
          G.save();
          UI.toTitle();
        },
      },
    ],
    x + 8,
    y + 46,
    w - 16,
    { lh },
  );
  UI.back = () => UI.go('play');
};
const controls = () => {
  const L = CONTROLS[In.dev],
    lp = UI.h < 214 ? 16 : 18,
    lh = rowH(6, 22),
    w = Math.min(346, UI.w - 12),
    h = 48 + L.length * lp + lh,
    [x, y] = panel(w, h, '操作');
  L.forEach(([k, v], i) => {
    text(k, x + 14, y + 40 + i * lp, '#ffd58a');
    text(v, x + w - 14, y + 40 + i * lp, '#e0d6ee', { al: 'r' });
  });
  UI.back = () => UI.go('pause', 2);
  menu([{ s: '戻る', f: UI.back }], x + 8, y + h - lh - 4, w - 16, { lh });
};
const settings = () => {
  const L = settingItems(),
    w = Math.min(280, UI.w - 16),
    lh = rowH(L.length, L.length > 7 ? 20 : 22),
    [x, y] = panel(w, 54 + lh * L.length, '設定');
  menu(L, x + 8, y + 46, w - 16, { lh });
  UI.back = () => UI.go(UI.from || 'pause');
};
// ------------------------------------------------------------------ what you have found
const GRID: ItemKind[] = ['ember', 'mask', 'flint', 'mirror', 'drop', 'handle'];
const finds = () => {
  const f = (L: Item[]) => L.filter((i) => i.kind !== 'spark' && i.kind !== 'mem').length;
  return [f(G.items.filter((i) => i.got)), f(G.L.items)];
};
// everything stops: what it is, and which rule it changes
UI.found = (k) => {
  UI.go('found');
  UI.fk = k;
  UI.back = () => {
    if (UI.t - UI.t0 > 1) {
      UI.go('play');
      G.sfx('uiBack');
      if ((k === 'ember' || k === 'mask') && G.first('bag')) G.say('一時停止の「持ち物」で 選んで使う', 4);
    }
  };
};
const found = () => {
  const t = UI.t - UI.t0,
    k = UI.fk,
    W = UI.w,
    H = UI.h,
    cx = Math.round(W / 2),
    cy = Math.round(H * (W > H ? 0.36 : 0.34)),
    D = ITEM[k][1].split('\n'),
    h = 58 + D.length * 19,
    o = easeOut(sat(t * 4.5)),
    top = cy - 50 * o,
    hh = (50 + h) * o;
  c.globalAlpha = 0.3 * o;
  c.fillStyle = '#0a0614';
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 1;
  const g = c.createLinearGradient(0, top - 16, 0, top + hh + 16);
  g.addColorStop(0, 'rgba(12,6,20,0)');
  g.addColorStop(0.16, 'rgba(12,6,20,.86)');
  g.addColorStop(0.84, 'rgba(12,6,20,.86)');
  g.addColorStop(1, 'rgba(12,6,20,0)');
  c.fillStyle = g;
  c.fillRect(0, top - 16, W, hh + 32);
  for (const q of [top + 2, top + hh - 3]) {
    const l = W * 0.32 * o;
    c.fillStyle = '#7a5a48';
    c.fillRect(Math.round(cx - l), Math.round(q), Math.round(l * 2), 1);
    rect(cx - 2, q - 1, 4, 3, '#f0b48a');
  }
  const iy = cy - 12,
    R = 17 + 27 * easeOut(sat(t * 2.2));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t * 0.22,
      L = R * (i & 1 ? 0.78 : 1);
    for (let r = 18; r < L; r += 1.5) {
      c.globalAlpha = o * 0.5 * (1 - (r - 16) / (L - 14));
      rect(cx + Math.cos(a) * r, iy + Math.sin(a) * r, 2, 2, i & 1 ? '#ec8a32' : '#ffd58a');
    }
  }
  c.globalAlpha = o;
  const s = t < 0.12 ? 2 : t < 0.2 ? 4 : 3,
    b = t > 0.4 ? Math.round(Math.sin(t * 2.4)) : 0;
  if (t > 0.04) c.drawImage(iconOf(k), cx - 9 * s, iy - 9 * s + b, 18 * s, 18 * s);
  if (t < 0.26) {
    c.globalAlpha = 1 - t / 0.26;
    c.globalCompositeOperation = 'lighter';
    c.drawImage(iconOf(k), cx - 9 * s, iy - 9 * s + b, 18 * s, 18 * s);
    c.globalCompositeOperation = 'source-over';
  }
  c.globalAlpha = sat(t * 5 - 0.7);
  text(ITEM[k][0], cx + 2, cy + 18, '#ffe2b8', { al: 'c', font: 'min', size: 22, sp: 4 });
  c.globalAlpha = sat(t * 5 - 1.4);
  D.forEach((l, i) => text(l, cx, cy + 48 + i * 19, '#efe4f8', { al: 'c' }));
  if (t > 1.4) {
    c.globalAlpha = sat((t - 1.4) * 3) * (0.62 + 0.38 * Math.sin(UI.t * 4));
    text(
      In.dev === 'touch' ? 'タップで つづける' : In.dev === 'pad' ? 'Aで つづける' : keyName().use + 'で つづける',
      cx,
      top + hh + 14,
      '#c8bcdc',
      { al: 'c' },
    );
  }
  c.globalAlpha = 1;
  hit(-9999, -9999, 29999, 29999, () => UI.back());
};
// what is still missing: at least the part of the stage it lies in, once you have been there
const placeOf = (i: Item | undefined) => {
  const z = i && G.zoneOf(i);
  return z && G.seen[z] ? ZNAMES[z] : null;
};
const bag = () => {
  const P = G.player,
    N = GRID.length,
    w = Math.min(300, UI.w - 12),
    cs = Math.min(46, Math.floor((w - 16) / N)),
    lh = rowH(8.4, 24),
    nd = G.items.filter((i) => i.got && i.kind === 'drop').length,
    own = (k: ItemKind) => (k === 'drop' ? nd > 0 : !!P.has[k]);
  if (UI.sel < N) UI.cell = UI.sel;
  const S = UI.cell,
    k = GRID[S],
    has = own(k),
    rows: MenuItem[] = [];
  let why: string | null = null;
  if (has && k === 'ember') {
    why = G.canHome();
    rows.push({
      s: '使う',
      v: '残り ' + G.ember,
      off: !!why,
      f: () => {
        UI.go('play');
        G.goHome();
      },
    });
  }
  if (has && k === 'mask')
    rows.push({
      s: P.mask ? '外す' : 'かぶる',
      off: G.bossOn,
      f: () => {
        UI.go('play');
        G.wear(P.mask ? 0 : 1);
      },
    });
  const [mn, ma] = G.memN();
  rows.push(
    {
      s: '町の記憶',
      v: mn + ' / ' + ma,
      f: () => {
        UI.go(
          'mem',
          Math.max(
            0,
            MEMS.findIndex((m) => m.id === UI.mlast),
          ),
        );
      },
    },
    { s: '戻る', f: () => UI.back() },
  );
  const h = 46 + cs + 70 + 3 * lh,
    [x, y] = panel(w, h, '持ち物'),
    gx = x + Math.round((w - N * cs) / 2),
    gy = y + 44;
  const items: MenuItem[] = [];
  GRID.forEach((k, i) => {
    const X = gx + i * cs,
      on = S === i,
      hot = UI.sel === i;
    rect(X + 1, gy + 1, cs - 2, cs - 2, on ? 'rgba(243,154,69,.26)' : 'rgba(74,62,98,.26)');
    if (on) {
      const q = hot ? '#f39a45' : '#7a5a48';
      rect(X + 1, gy + 1, cs - 2, 1, q);
      rect(X + 1, gy + cs - 2, cs - 2, 1, q);
      rect(X + 1, gy + 1, 1, cs - 2, q);
      rect(X + cs - 2, gy + 1, 1, cs - 2, q);
    }
    if (own(k)) {
      const m = cs >= 40 ? 2 : 1.75;
      c.globalAlpha = k === 'ember' && !G.ember ? 0.4 : 1;
      c.drawImage(iconOf(k), Math.round(X + cs / 2 - 9 * m), Math.round(gy + cs / 2 - 9 * m), 18 * m, 18 * m);
      c.globalAlpha = 1;
      const n =
        k === 'drop' ? nd + '/' + G.L.items.filter((i) => i.kind === 'drop').length : k === 'ember' ? '' + G.ember : '';
      if (n) text(n, X + cs - 3, gy + cs - 20, '#fff6da', { al: 'r' });
    } else rect(X + cs / 2 - 1, gy + cs / 2 - 1, 3, 3, '#4a4170');
    items.push({
      s: '',
      f:
        own(k) && (k === 'ember' || k === 'mask')
          ? () => {
              // 使う・かぶるの行
              if (rows[0].off) G.sfx('empty');
              else rows[0].f?.();
            }
          : null,
    });
    hit(X, gy, cs, cs, () => {
      UI.sel = i;
      G.sfx('uiMove');
    });
  });
  const ty = gy + cs + 6;
  if (has) {
    text(ITEM[k][0], x + 14, ty, '#ffd58a');
    const L = ITEM[k][1].split('\n');
    (why ? [L[0], why] : L).forEach((l, i) => text(l, x + 14, ty + 20 + i * 19, why && i ? '#c08a9a' : '#e8dcf4'));
  } else {
    text('まだ 見つけていない', x + 14, ty, '#8a7fa8');
    const z = placeOf(G.L.items.find((i) => i.kind === k));
    if (z) text(z + 'の どこかにある', x + 14, ty + 20, '#8a7fa8');
  }
  const by = y + h - rows.length * lh - 4,
    sel = UI.sel;
  UI.sel = sel - N;
  menu(rows, x + 8, by, w - 16, { lh });
  for (const q of UI.hits.slice(-rows.length)) {
    const f = q.f;
    q.f = () => {
      f();
      if (UI.mode === 'bag') UI.sel += N;
    };
  }
  UI.sel = UI.mode === 'bag' ? sel : UI.sel;
  UI.items = [...items, ...rows];
  UI.back = () => UI.go('pause', 1);
};
// the memories in the order in which they happened. A small stage plays the one you look at
let MS: { k: HTMLCanvasElement; x: CanvasRenderingContext2D; st: Stage; im: ImageData } | null = null;
const show = (m: Scene, t: number) => {
  const W = 150,
    H = 58;
  if (!MS) {
    const k = document.createElement('canvas');
    k.width = W;
    k.height = H;
    const x = k.getContext('2d')!;
    MS = { k, x, st: new Stage(256, 160), im: x.createImageData(W, H) };
  }
  const d = new Uint32Array(MS.im.data.buffer),
    st = MS.st;
  d.fill(0);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const g = y > H - 22 ? 1 - Math.hypot((x - W / 2) / 78, (y - H + 13) / 15) : 0;
      if (g > 0 && ((x * 7 + y * 13) % 11) / 11 < g * 0.8) d[y * W + x] = 0xff2a1c3a;
    }
  const end = m.len + 0.6,
    k = sat(t * 2.2) * sat((end - t) * 1.6);
  m.act
    .map((o, i) => {
      const q = memPose(o, clamp(t, 0, m.len), UI.t, i * 0.37),
        f = (o.in === undefined ? 1 : sat((t - o.in) * 3.2)) * (o.out === undefined ? 1 : sat((o.out - t) * 3.2)) * k;
      return { o, q, f };
    })
    .sort((a, b) => a.q.y + a.q.z * 0.5 - b.q.y - b.q.z * 0.5)
    .forEach(({ o, q, f }) => {
      if (f < 0.05) return;
      st.reset();
      const e = st.cell(...memCell(o));
      if (!e) return;
      PUP[memKind(o)](st.p, q.s);
      const X = Math.round(W / 2 + q.x * 16 + e.ox),
        Y = Math.round(H - 14 + (q.y - q.z) * 16 + e.oy),
        P = st.p;
      for (let j = 0; j < e.h; j++) {
        const yy = Y + j;
        if (yy < 0 || yy >= H) continue;
        for (let i = 0; i < e.w; i++) {
          const xx = X + i;
          if (xx < 0 || xx >= W) continue;
          const v = P.d[(e.v + j) * P.w + e.u + i];
          if (v && (f > 0.98 || ((i * 5 + j * 3) & 7) / 8 < f)) d[yy * W + xx] = v | 0xff000000;
        }
      }
    });
  MS.x.putImageData(MS.im, 0, 0);
  return MS.k;
};
const memPage = (dt: number) => {
  const L = MEMS,
    n = L.length,
    w = Math.min(316, UI.w - 8),
    sc = Math.max(1, Math.floor((w - 12) / 150)),
    big = UI.h < 250 ? 1.5 : sc,
    vw = Math.round(150 * big),
    vh = Math.round(58 * big),
    lh = rowH(8.4, 24),
    h = 46 + vh + 8 + 24 + 50 + lh,
    [x, y] = panel(w, h, '町の記憶'),
    [a, all] = G.memN();
  text(a + ' / ' + all, x + w - 12, y + 12, '#a89cc0', { al: 'r' });
  const S = UI.sel % n,
    m = L[S],
    got = (i: number) => {
      const q = G.items.find((q) => q.id === L[i].id);
      return q && q.got;
    };
  UI.mlast = m.id;
  UI.mt += dt;
  if (UI.mt > m.len + 1.2) UI.mt = 0;
  const X = Math.round(UI.w / 2 - vw / 2),
    Y = y + 43;
  rect(X, Y, vw, vh, '#0e0a1e');
  if (got(S)) c.drawImage(show(m, UI.mt), X, Y, vw, vh);
  else {
    text('まだ 見つけていない', UI.w / 2, Y + vh / 2 - 20, '#6a608c', { al: 'c' });
    const z = placeOf(G.L.items.find((i) => i.id === m.id));
    if (z) text(z + 'の どこかにある', UI.w / 2, Y + vh / 2, '#6a608c', { al: 'c' });
  }
  rect(X, Y, vw, 1, '#4a4170');
  rect(X, Y + vh - 1, vw, 1, '#4a4170');
  const cw = Math.floor((w - 16) / n),
    cx = Math.round(UI.w / 2 - (cw * n) / 2),
    cy = Y + vh + 5;
  L.forEach((q, i) => {
    const on = i === S,
      u = cx + i * cw + (cw >> 1);
    if (on) rect(u - (cw >> 1), cy - 1, cw, 21, 'rgba(243,154,69,.26)');
    if (got(i)) {
      const b = on && (UI.t * 6) & 1;
      rect(u - 1, cy + 3 - (b ? 1 : 0), 2, 3, '#ffd58a');
      rect(u - 2, cy + 6, 4, 6, '#f39a45');
      rect(u - 1, cy + 8, 2, 4, '#fff6da');
      rect(u - 3, cy + 13, 6, 2, '#6c4630');
    } else rect(u - 1, cy + 9, 2, 2, '#5c5078');
    hit(cx + i * cw, cy - 6, cw, 32, () => {
      UI.sel = i;
      UI.mt = 0;
      G.sfx('uiMove');
    });
  });
  if (got(S))
    m.s
      .split('\n')
      .forEach((q, i) =>
        text(q, UI.w / 2, cy + 24 + i * 22, '#ffe6bc', { al: 'c', font: 'min', size: w < 290 ? 14 : 16 }),
      );
  hit(X, Y, vw / 2, vh, () => {
    UI.sel = (S + n - 1) % n;
    UI.mt = 0;
    G.sfx('uiMove');
  });
  hit(X + vw / 2, Y, vw / 2, vh, () => {
    UI.sel = (S + 1) % n;
    UI.mt = 0;
    G.sfx('uiMove');
  });
  const by = y + h - lh - 4;
  rect(x + 8, by, w - 16, lh - 2, 'rgba(243,154,69,.12)');
  text('戻る', x + 20, by + 1 + (lh - 22) / 2, '#fff2d8');
  UI.back = () => {
    const q = UI.cell;
    UI.go('bag', GRID.length + ((GRID[q] === 'ember' || GRID[q] === 'mask') && G.player.has[GRID[q]] ? 1 : 0));
    UI.cell = q;
  };
  hit(x, by, w, lh, () => {
    G.sfx('uiOk');
    UI.back();
  });
  UI.items = L.map((q) => ({ s: q.s }));
};
// 題名の字。a: 残、b: 灯、sh: 影
let LG: { sz: number; a: Glyph; b: HTMLCanvasElement; sh: Glyph[] } | null = null;
const logo = (cx: number, y: number, sz: number) => {
  // 残 in paper white, 火 burning, 丁 in paper white
  if (!LG || LG.sz !== sz) {
    const a = glyphs('残', '#fff0d8', sz, 'min'),
      b = glyphs('灯', '#fff0d8', sz, 'min'),
      sh = ['残', '灯'].map((ch) => glyphs(ch, '#3a1430', sz, 'min'));
    const k = document.createElement('canvas');
    k.width = b.w;
    k.height = b.h;
    const q = k.getContext('2d')!;
    q.drawImage(b.k, 0, 0);
    const im = q.getImageData(0, 0, b.w, b.h),
      d = im.data,
      seen = new Uint8Array(b.w * b.h);
    for (let i = 0; i < seen.length; i++) {
      if (seen[i] || !d[i * 4 + 3]) continue;
      const st = [i],
        cells: number[] = [];
      seen[i] = 1;
      let mx = 0;
      while (st.length) {
        const c0 = st.pop()!;
        cells.push(c0);
        const X = c0 % b.w,
          Y = (c0 / b.w) | 0;
        mx = Math.max(mx, X);
        for (let v = -1; v < 2; v++)
          for (let u = -1; u < 2; u++) {
            const XX = X + u,
              YY = Y + v,
              n = YY * b.w + XX;
            if (XX >= 0 && YY >= 0 && XX < b.w && YY < b.h && !seen[n] && d[n * 4 + 3]) {
              seen[n] = 1;
              st.push(n);
            }
          }
      }
      if (mx < b.w * 0.72)
        for (const c0 of cells) {
          const t = ((c0 / b.w) | 0) / b.h;
          d[c0 * 4] = 255;
          d[c0 * 4 + 1] = Math.round(lerp(214, 122, t));
          d[c0 * 4 + 2] = Math.round(lerp(120, 44, t));
        }
    }
    q.putImageData(im, 0, 0);
    LG = { sz, a, b: k, sh };
  }
  const gap = 12,
    X = Math.round(cx - (LG.a.w + gap + LG.b.width) / 2),
    x2 = X + LG.a.w + gap;
  const g = c.createRadialGradient(
      x2 + LG.b.width * 0.34,
      y + sz * 0.62,
      2,
      x2 + LG.b.width * 0.34,
      y + sz * 0.62,
      sz * 0.9,
    ),
    al = c.globalAlpha;
  g.addColorStop(0, 'rgba(255,150,60,.34)');
  g.addColorStop(1, 'rgba(255,120,40,0)');
  c.globalAlpha = al * (0.86 + 0.14 * Math.sin(UI.t * 7) * Math.sin(UI.t * 2.3));
  c.fillStyle = g;
  c.fillRect(x2 - sz, y - sz * 0.4, sz * 2.6, sz * 2);
  c.globalAlpha = al;
  for (const [k, xx] of [
    [LG.sh[0].k, X],
    [LG.sh[1].k, x2],
  ] as const) {
    c.drawImage(k, xx + 1, y + 2);
    c.drawImage(k, xx + 2, y + 2);
  }
  c.drawImage(LG.a.k, X, y);
  c.drawImage(LG.b, x2, y);
};
const title = () => {
  const t = UI.t - UI.t0,
    W = UI.w,
    H = UI.h;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(12,8,26,.45)');
  g.addColorStop(0.45, 'rgba(12,8,26,.12)');
  g.addColorStop(1, 'rgba(12,8,26,.72)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const port = H > W;
  const sz = Math.min(port ? 84 : 78, (H * 0.3) | 0),
    y = Math.round(H * (port ? 0.16 : 0.13));
  c.globalAlpha = sat(t * 0.8);
  const lx = W / 2;
  logo(lx, y, sz);
  c.globalAlpha = sat(t * 0.8 - 0.4);
  text(
    UI.confirm === 2 ? '持ち物と成長は そのまま　敵は 強くなる' : UI.confirm ? '今の記録は消えます' : 'Z A N T O',
    lx,
    y + sz * 1.22,
    '#f0a878',
    { al: 'c' },
  );
  const l = 62 * easeOut(sat(t * 0.7 - 0.3));
  rect(lx - l, y + sz * 1.22 + 22, l * 2, 1, '#f0a878');
  c.globalAlpha = sat((t - (UI.seen0 ? 0 : 0.5)) * 2);
  if (t > 1.2) UI.seen0 = 1;
  if (c.globalAlpha > 0) {
    const nth = '二三四五六七八九'[(UI.won || 1) - 1] || '次の',
      items: MenuItem[] =
        UI.confirm === 2
          ? [
              {
                s: nth + '周目を 始める',
                f: () => {
                  UI.confirm = 0;
                  UI.loop();
                },
              },
              {
                s: 'やめる',
                f: () => {
                  UI.confirm = 0;
                  UI.sel = 0;
                },
              },
            ]
          : UI.confirm
            ? [
                {
                  s: 'はじめからやり直す',
                  f: () => {
                    UI.confirm = 0;
                    UI.newGame();
                  },
                },
                {
                  s: 'やめる',
                  f: () => {
                    UI.confirm = 0;
                    UI.sel = 0;
                  },
                },
              ]
            : [
                ...(UI.hasSave ? [{ s: 'つづきから', f: () => UI.cont() }] : []),
                ...(UI.hasSave && UI.won
                  ? [
                      {
                        s: nth + '周目へ',
                        f: () => {
                          UI.confirm = 2;
                          UI.sel = 0;
                        },
                      },
                    ]
                  : []),
                {
                  s: 'はじめから',
                  f: () => {
                    if (UI.hasSave) {
                      UI.confirm = 1;
                      UI.sel = 1;
                    } else UI.newGame();
                  },
                },
                { s: '設定', f: () => UI.go('settings') },
              ];
    const w = UI.confirm ? 230 : 150,
      lh = rowH(items.length + (port ? 3 : 4), 22),
      my = Math.round(Math.min(Math.max(H * (port ? 0.56 : 0.6), y + sz * 1.22 + 30), H - lh * items.length - 6)),
      mx = Math.round((W - w) / 2);
    box(mx - 6, my - 4, w + 12, lh * items.length + 6, 0.62);
    menu(items, mx, my, w, { lh });
    if (UI.noSave) text('閉じると 記録は消えます', W / 2, 4, '#c8bcdc', { al: 'c' });
  }
  c.globalAlpha = 1;
  if (In.dev === 'key' && !document.hasFocus())
    text('クリックすると 操作できます', W / 2, H - 22, '#fff0d8', { al: 'c' });
  UI.back = () => {
    UI.confirm = 0;
  };
};
const ending = () => {
  const e = G.endS;
  if (!e || !e.pic) return;
  const a = sat((e.t - 9.4) * 0.7);
  if (a <= 0) return;
  c.globalAlpha = a;
  const s = G.stats,
    m = Math.floor(s.time / 60),
    sec = Math.floor(s.time % 60);
  const [got, all] = finds();
  const L = [
    [
      '時間',
      (G.loop ? '二三四五六七八九'[G.loop - 1] + '周目　' : '') + m + '分' + String(sec).padStart(2, '0') + '秒',
    ],
    ['倒れた回数', String(s.deaths)],
    ['町の記憶', G.memN().join(' / ')],
    ['見つけた物', got + ' / ' + all],
    [
      '開いた道',
      ['s1', 's2', 's3', 's4', 's5', 'court', 'plank', 'shrine', 'house'].filter((k) => G.flags[k]).length + ' / 9',
    ],
    ['灯した明かり', G.objs.filter((o) => o.t === 'post' && o.flag && o.on).length + ' / ' + G.L.nPost],
  ]; // upright: two columns under the picture, so that nothing of the way you came is covered. Sideways: one column beside it
  const up = UI.w <= UI.h,
    w = up ? Math.min(UI.w - 10, 332) : 186,
    h = up ? 76 : 138,
    x = Math.round(up ? (UI.w - w) / 2 : UI.w - w - 14),
    y = UI.h - h - 26;
  if (up) {
    if (G.loop) L[0][0] = '';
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
  if (e.t > 13) {
    c.globalAlpha = a * (0.6 + 0.4 * Math.sin(UI.t * 3));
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
  c.globalAlpha = 1;
};

UI.draw = (dt) => {
  UI.t += dt;
  UI.hits.length = 0;
  c.clearRect(0, 0, UI.w, UI.h);
  const m = UI.mode;
  UI.items = null;
  if (
    m === 'play' ||
    m === 'rest' ||
    m === 'pause' ||
    m === 'controls' ||
    m === 'found' ||
    m === 'bag' ||
    m === 'mem' ||
    (m === 'settings' && UI.from !== 'title')
  ) {
    if (!G.ended) {
      hud(dt);
      if (m === 'play') {
        if (G.memo) memo(dt);
        else {
          prompt(dt);
          hints(dt);
        }
        messages(dt);
      }
      dead();
    } else {
      if (G.memo) memo(dt);
      ending();
    }
  }
  if (m === 'title') title();
  else if (m === 'rest') rest();
  else if (m === 'pause') pause();
  else if (m === 'bag') bag();
  else if (m === 'mem') memPage(dt);
  else if (m === 'found') found();
  else if (m === 'settings') settings();
  else if (m === 'controls') controls();
};
