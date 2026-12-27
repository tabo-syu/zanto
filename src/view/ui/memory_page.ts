// 町の記憶の画面
import { clamp01, clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { MEMORIES } from '../../stage/memories';
import { memPose, memCell, memKind } from '../scene/memories';
import { countMemories } from '../../rules/player/belongings';
import { Stage, PUP } from '../art/characters';
import { UI } from './ui_state';
import { rowH, panel, hit, openScreen } from './menu';
import { text, rect, context } from './canvas';
import { placeOf, GRID } from './belongings';
import type { Scene } from '../../stage/memories';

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
  const end = m.length + 0.6,
    k = clamp01(t * 2.2) * clamp01((end - t) * 1.6);
  m.actors
    .map((o, i) => {
      const q = memPose(o, clamp(t, 0, m.length), UI.t, i * 0.37),
        f =
          (o.appearAt === undefined ? 1 : clamp01((t - o.appearAt) * 3.2)) *
          (o.leaveAt === undefined ? 1 : clamp01((o.leaveAt - t) * 3.2)) *
          k;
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
export const memPage = (dt: number) => {
  const L = MEMORIES,
    n = L.length,
    w = Math.min(316, UI.w - 8),
    sc = Math.max(1, Math.floor((w - 12) / 150)),
    big = UI.h < 250 ? 1.5 : sc,
    vw = Math.round(150 * big),
    vh = Math.round(58 * big),
    lh = rowH(8.4, 24),
    h = 46 + vh + 8 + 24 + 50 + lh,
    [x, y] = panel(w, h, '町の記憶'),
    [a, all] = countMemories();
  text(a + ' / ' + all, x + w - 12, y + 12, '#a89cc0', { al: 'r' });
  const S = UI.sel % n,
    m = L[S],
    got = (i: number) => {
      const q = game.items.find((q) => q.id === L[i].id);
      return q && q.got;
    };
  UI.mlast = m.id;
  UI.mt += dt;
  if (UI.mt > m.length + 1.2) UI.mt = 0;
  const X = Math.round(UI.w / 2 - vw / 2),
    Y = y + 43;
  rect(X, Y, vw, vh, '#0e0a1e');
  if (got(S)) context.drawImage(show(m, UI.mt), X, Y, vw, vh);
  else {
    text('まだ 見つけていない', UI.w / 2, Y + vh / 2 - 20, '#6a608c', { al: 'c' });
    const z = placeOf(game.level.items.find((i) => i.id === m.id));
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
      game.sfx('uiMove');
    });
  });
  if (got(S))
    m.text
      .split('\n')
      .forEach((q, i) =>
        text(q, UI.w / 2, cy + 24 + i * 22, '#ffe6bc', { al: 'c', font: 'min', size: w < 290 ? 14 : 16 }),
      );
  hit(X, Y, vw / 2, vh, () => {
    UI.sel = (S + n - 1) % n;
    UI.mt = 0;
    game.sfx('uiMove');
  });
  hit(X + vw / 2, Y, vw / 2, vh, () => {
    UI.sel = (S + 1) % n;
    UI.mt = 0;
    game.sfx('uiMove');
  });
  const by = y + h - lh - 4;
  rect(x + 8, by, w - 16, lh - 2, 'rgba(243,154,69,.12)');
  text('戻る', x + 20, by + 1 + (lh - 22) / 2, '#fff2d8');
  UI.back = () => {
    const q = UI.cell;
    openScreen('bag', GRID.length + ((GRID[q] === 'ember' || GRID[q] === 'mask') && game.player.has[GRID[q]] ? 1 : 0));
    UI.cell = q;
  };
  hit(x, by, w, lh, () => {
    game.sfx('uiOk');
    UI.back();
  });
  UI.items = L.map((q) => ({ s: q.text }));
};
