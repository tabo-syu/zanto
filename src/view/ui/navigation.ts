// キーとゲームパッドで、メニューの項目を選ぶ
import { game } from '../../rules/game_state';
import { In } from '../input';
import { MEMORIES } from '../../stage/memories';
import { GRID } from './belongings';
import { UI } from './ui_state';
import { act } from './menu';
import type { Presses } from '../input';
import type { MenuItem } from './ui_state';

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
    game.sfx('uiMove');
  }
  if (p.back || p.heal) {
    UI.back();
    return;
  }
  if (p.use || p.attack || (p.dash && In.dev !== 'key')) {
    const it = items[UI.sel];
    if (it && it.f) act(it, 1);
  }
};

const navMem = (p: Presses) => {
  const n = MEMORIES.length;
  if (p.left || p.up) {
    UI.sel = (UI.sel + n - 1) % n;
    UI.mt = 0;
    game.sfx('uiMove');
  }
  if (p.right || p.down) {
    UI.sel = (UI.sel + 1) % n;
    UI.mt = 0;
    game.sfx('uiMove');
  }
  if (p.back || p.heal || p.use || p.attack || (p.dash && In.dev !== 'key')) {
    game.sfx('uiOk');
    UI.back();
  }
};

export const navigateMenu = (p: Presses) => {
  // keyboard / pad navigation, fed by src/app/main.ts
  if (UI.mode === 'found') {
    if (p.use || p.attack || p.dash || p.heal || p.shoot || p.back) UI.back();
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
    if (UI.mode === 'title' && (p.use || p.attack || p.dash)) UI.t0 = UI.t - 4;
    return;
  }
  if (p.up) {
    UI.sel = (UI.sel + n - 1) % n;
    game.sfx('uiMove');
  }
  if (p.down) {
    UI.sel = (UI.sel + 1) % n;
    game.sfx('uiMove');
  }
  const it = UI.items[UI.sel];
  if (!it) return;
  if (p.left && it.adj) {
    it.adj(-1);
    game.sfx('uiMove');
  }
  if (p.right && it.adj) {
    it.adj(1);
    game.sfx('uiMove');
  }
  if (p.use || p.attack || (p.dash && In.dev !== 'key')) act(it, 1);
  if (p.back || p.heal) UI.back();
};
