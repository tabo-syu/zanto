// 物を見つけた時の画面と、持ち物の画面
import { easeOut, clamp01 } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { In } from '../input';
import { MEMORIES } from '../../stage/memories';
import { ITEM, whyCannotGoHome, startGoingHome, wearMask, countMemories } from '../../rules/player/belongings';
import { isFirstTime, zoneOf, ZONE_NAMES } from '../../rules/exploration';
import { iconOf } from '../art/icons';
import { openScreen, hit, rowH, panel, menu } from './menu';
import { UI } from './ui_state';
import { context, rect, text } from './canvas';
import { keyName } from './notices';
import type { ItemKind, Item } from '../../stage/types';
import type { MenuItem } from './ui_state';

export const GRID: ItemKind[] = ['ember', 'mask', 'flint', 'mirror', 'drop', 'handle'];
// everything stops: what it is, and which rule it changes
export const openFoundItem = (k: ItemKind) => {
  openScreen('found');
  UI.fk = k;
  UI.back = () => {
    if (UI.t - UI.t0 > 1) {
      openScreen('play');
      game.sfx('uiBack');
      if ((k === 'ember' || k === 'mask') && isFirstTime('bag')) game.say('一時停止の「持ち物」で 選んで使う', 4);
    }
  };
};
export const found = () => {
  const t = UI.t - UI.t0,
    k = UI.fk,
    W = UI.w,
    H = UI.h,
    cx = Math.round(W / 2),
    cy = Math.round(H * (W > H ? 0.36 : 0.34)),
    D = ITEM[k][1].split('\n'),
    h = 58 + D.length * 19,
    o = easeOut(clamp01(t * 4.5)),
    top = cy - 50 * o,
    hh = (50 + h) * o;
  context.globalAlpha = 0.3 * o;
  context.fillStyle = '#0a0614';
  context.fillRect(0, 0, W, H);
  context.globalAlpha = 1;
  const g = context.createLinearGradient(0, top - 16, 0, top + hh + 16);
  g.addColorStop(0, 'rgba(12,6,20,0)');
  g.addColorStop(0.16, 'rgba(12,6,20,.86)');
  g.addColorStop(0.84, 'rgba(12,6,20,.86)');
  g.addColorStop(1, 'rgba(12,6,20,0)');
  context.fillStyle = g;
  context.fillRect(0, top - 16, W, hh + 32);
  for (const q of [top + 2, top + hh - 3]) {
    const l = W * 0.32 * o;
    context.fillStyle = '#7a5a48';
    context.fillRect(Math.round(cx - l), Math.round(q), Math.round(l * 2), 1);
    rect(cx - 2, q - 1, 4, 3, '#f0b48a');
  }
  const iy = cy - 12,
    R = 17 + 27 * easeOut(clamp01(t * 2.2));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t * 0.22,
      L = R * (i & 1 ? 0.78 : 1);
    for (let r = 18; r < L; r += 1.5) {
      context.globalAlpha = o * 0.5 * (1 - (r - 16) / (L - 14));
      rect(cx + Math.cos(a) * r, iy + Math.sin(a) * r, 2, 2, i & 1 ? '#ec8a32' : '#ffd58a');
    }
  }
  context.globalAlpha = o;
  const s = t < 0.12 ? 2 : t < 0.2 ? 4 : 3,
    b = t > 0.4 ? Math.round(Math.sin(t * 2.4)) : 0;
  if (t > 0.04) context.drawImage(iconOf(k), cx - 9 * s, iy - 9 * s + b, 18 * s, 18 * s);
  if (t < 0.26) {
    context.globalAlpha = 1 - t / 0.26;
    context.globalCompositeOperation = 'lighter';
    context.drawImage(iconOf(k), cx - 9 * s, iy - 9 * s + b, 18 * s, 18 * s);
    context.globalCompositeOperation = 'source-over';
  }
  context.globalAlpha = clamp01(t * 5 - 0.7);
  text(ITEM[k][0], cx + 2, cy + 18, '#ffe2b8', { al: 'c', font: 'min', size: 22, sp: 4 });
  context.globalAlpha = clamp01(t * 5 - 1.4);
  D.forEach((l, i) => text(l, cx, cy + 48 + i * 19, '#efe4f8', { al: 'c' }));
  if (t > 1.4) {
    context.globalAlpha = clamp01((t - 1.4) * 3) * (0.62 + 0.38 * Math.sin(UI.t * 4));
    text(
      In.dev === 'touch' ? 'タップで つづける' : In.dev === 'pad' ? 'Aで つづける' : keyName().use + 'で つづける',
      cx,
      top + hh + 14,
      '#c8bcdc',
      { al: 'c' },
    );
  }
  context.globalAlpha = 1;
  hit(-9999, -9999, 29999, 29999, () => UI.back());
};
// what is still missing: at least the part of the stage it lies in, once you have been there
export const placeOf = (i: Item | undefined) => {
  const z = i && zoneOf(i);
  return z && game.seen[z] ? ZONE_NAMES[z] : null;
};
export const bag = () => {
  const P = game.player,
    N = GRID.length,
    w = Math.min(300, UI.w - 12),
    cs = Math.min(46, Math.floor((w - 16) / N)),
    lh = rowH(8.4, 24),
    nd = game.items.filter((i) => i.got && i.kind === 'drop').length,
    own = (k: ItemKind) => (k === 'drop' ? nd > 0 : !!P.has[k]);
  if (UI.sel < N) UI.cell = UI.sel;
  const S = UI.cell,
    k = GRID[S],
    has = own(k),
    rows: MenuItem[] = [];
  let why: string | null = null;
  if (has && k === 'ember') {
    why = whyCannotGoHome();
    rows.push({
      s: '使う',
      v: '残り ' + game.ember,
      off: !!why,
      f: () => {
        openScreen('play');
        startGoingHome();
      },
    });
  }
  if (has && k === 'mask')
    rows.push({
      s: P.mask ? '外す' : 'かぶる',
      off: game.bossOn,
      f: () => {
        openScreen('play');
        wearMask(P.mask ? 0 : 1);
      },
    });
  const [mn, ma] = countMemories();
  rows.push(
    {
      s: '町の記憶',
      v: mn + ' / ' + ma,
      f: () => {
        openScreen(
          'mem',
          Math.max(
            0,
            MEMORIES.findIndex((m) => m.id === UI.mlast),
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
      context.globalAlpha = k === 'ember' && !game.ember ? 0.4 : 1;
      context.drawImage(iconOf(k), Math.round(X + cs / 2 - 9 * m), Math.round(gy + cs / 2 - 9 * m), 18 * m, 18 * m);
      context.globalAlpha = 1;
      const n =
        k === 'drop'
          ? nd + '/' + game.level.items.filter((i) => i.kind === 'drop').length
          : k === 'ember'
            ? '' + game.ember
            : '';
      if (n) text(n, X + cs - 3, gy + cs - 20, '#fff6da', { al: 'r' });
    } else rect(X + cs / 2 - 1, gy + cs / 2 - 1, 3, 3, '#4a4170');
    items.push({
      s: '',
      f:
        own(k) && (k === 'ember' || k === 'mask')
          ? () => {
              // 使う・かぶるの行
              if (rows[0].off) game.sfx('empty');
              else rows[0].f?.();
            }
          : null,
    });
    hit(X, gy, cs, cs, () => {
      UI.sel = i;
      game.sfx('uiMove');
    });
  });
  const ty = gy + cs + 6;
  if (has) {
    text(ITEM[k][0], x + 14, ty, '#ffd58a');
    const L = ITEM[k][1].split('\n');
    (why ? [L[0], why] : L).forEach((l, i) => text(l, x + 14, ty + 20 + i * 19, why && i ? '#c08a9a' : '#e8dcf4'));
  } else {
    text('まだ 見つけていない', x + 14, ty, '#8a7fa8');
    const z = placeOf(game.level.items.find((i) => i.kind === k));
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
  UI.back = () => openScreen('pause', 1);
};
