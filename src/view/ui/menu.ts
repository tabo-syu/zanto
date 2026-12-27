// メニューの部品。押せる所、項目の列、枠
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { In } from '../input';
import { UI } from './ui_state';
import { rect, text, context, box } from './canvas';
import type { MenuItem, Mode } from './ui_state';

export const hit = (x: number, y: number, w: number, h: number, f: () => void) => {
  UI.hits.push({ x, y, w, h, f });
};
export const tapUi = (x: number, y: number) => {
  for (let i = UI.hits.length - 1; i >= 0; i--) {
    const h = UI.hits[i];
    if (x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h) {
      h.f();
      return true;
    }
  }
  return false;
};

export const rowH = (n: number, min = 22) =>
  In.dev === 'touch' ? clamp(Math.floor((UI.h - 62) / n), min, Math.round(42 / UI.k)) : min; // 42 css px = 7 mm
export const menu = (items: MenuItem[], x: number, y: number, w: number, o: { lh?: number; once?: number } = {}) => {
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
        game.sfx('uiMove');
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
export const act = (it: MenuItem, d: number) => {
  if (it.off) {
    game.sfx('empty');
    return;
  }
  if (it.adj) it.adj(d);
  else if (it.f) {
    game.sfx('uiOk');
    it.f();
  }
};
export const openScreen = (m: Mode, sel = 0) => {
  if (m === 'play' && UI.mode !== 'play' && game.player && game.player.action === 'charge' && !In.held.attack)
    game.player.set('idle');
  /* let go in the menu: no blow on return */ UI.from = m === 'settings' ? UI.mode : UI.from;
  UI.mode = m;
  UI.sel = sel;
  UI.items = null;
  UI.t0 = UI.t;
};
export const panel = (w: number, h: number, title: string) => {
  const x = Math.round((UI.w - w) / 2),
    y = Math.max(Math.min(4, Math.round((UI.h - h) / 2)), Math.round((UI.h - h) / 2 - UI.padTop * 0.3));
  context.fillStyle = 'rgba(10,6,20,.5)';
  context.fillRect(0, 0, UI.w, UI.h);
  box(x, y, w, h, 0.93);
  if (title) {
    text(title, UI.w / 2, y + 9, '#ffe2b8', { al: 'c', font: 'min', size: 20, sp: 4 });
    rect(x + 18, y + 38, w - 36, 1, '#5c4f86');
  }
  return [x, y];
};
