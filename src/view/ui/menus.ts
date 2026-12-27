// 灯籠での休憩、一時停止、操作、設定の画面
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLAYER_CONFIG } from '../../rules/player/player_config';
import { In } from '../input';
import { levelUpCost, levelUp, countStaminaActions } from '../../rules/player/level_up';
import { saveGame } from '../../rules/save';
import { UI } from './ui_state';
import { openScreen, rowH, panel, menu } from './menu';
import { text, width } from './canvas';
import type { Growth } from '../../rules/types';
import type { MenuItem } from './ui_state';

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
      openScreen(UI.from || 'pause');
    },
  },
];
export const rest = () => {
  const p = game.player,
    l = p.upgrades,
    co = levelUpCost(),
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
      levelUp(k);
    },
  });
  const [cuts, dodges] = countStaminaActions(p.maxStamina),
    [moreCuts, moreDodges] = countStaminaActions(p.maxStamina + PLAYER_CONFIG.stamina.perUpgrade),
    change = (from: number, to: number) => (from === to ? String(from) : from + '→' + to);
  text('火の粉', x + 14, y + 42, '#a89cc0');
  text(String(p.sparks), x + 22 + width('火の粉'), y + 42, '#ffd58a');
  text(String(co), x + w - 14, y + 42, can ? '#ffd58a' : '#ff9ab8', { al: 'r' });
  text('必要', x + w - 22 - width(String(co)), y + 42, '#a89cc0', { al: 'r' });
  menu(
    [
      mk('体力', 'health', p.maxHealth + ' → ' + (p.maxHealth + 12)),
      // what an upgrade is worth: cuts in a row and dodges out of a full bar
      mk('持久力', 'stamina', '剣 ' + change(cuts, moreCuts) + '　回避 ' + change(dodges, moreDodges)),
      mk(
        '剣の威力',
        'attack',
        Math.round(p.attackPower * 100) +
          '% → ' +
          Math.round((p.attackPower / (1 + l.attack * 0.08)) * (1 + (l.attack + 1) * 0.08) * 100) +
          '%',
      ),
      { s: '立ち上がる', f: leaveRest },
    ],
    x + 8,
    y + 64,
    w - 16,
    { lh, once: 0 },
  );
  UI.back = leaveRest;
};
export const leaveRest = () => {
  game.player.set('idle');
  openScreen('play');
};
export const openRest = () => {
  openScreen('rest', 3);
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
export const pause = () => {
  const w = Math.min(260, UI.w - 16),
    lh = rowH(5),
    [x, y] = panel(w, 54 + lh * 5, '一時停止');
  menu(
    [
      { s: 'つづける', f: () => openScreen('play') },
      { s: '持ち物', f: () => openScreen('bag') },
      { s: '操作', f: () => openScreen('controls') },
      { s: '設定', f: () => openScreen('settings') },
      {
        s: 'タイトルへ',
        f: () => {
          saveGame();
          UI.toTitle();
        },
      },
    ],
    x + 8,
    y + 46,
    w - 16,
    { lh },
  );
  UI.back = () => openScreen('play');
};
export const controls = () => {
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
  UI.back = () => openScreen('pause', 2);
  menu([{ s: '戻る', f: UI.back }], x + 8, y + h - lh - 4, w - 16, { lh });
};
export const settings = () => {
  const L = settingItems(),
    w = Math.min(280, UI.w - 16),
    lh = rowH(L.length, L.length > 7 ? 20 : 22),
    [x, y] = panel(w, 54 + lh * L.length, '設定');
  menu(L, x + 8, y + 46, w - 16, { lh });
  UI.back = () => openScreen(UI.from || 'pause');
};
