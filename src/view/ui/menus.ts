// 灯籠での休憩、一時停止、操作、設定の画面
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLAYER_CONFIG } from '../../rules/player/player_config';
import { input } from '../input';
import { levelUpCost, levelUp, countStaminaActions } from '../../rules/player/level_up';
import { saveGame } from '../../rules/save';
import { ui } from './ui_state';
import { openScreen, rowHeight, drawPanel, drawMenu } from './menu';
import { drawText, textWidth } from './canvas';
import type { Growth } from '../../rules/types';
import type { MenuItem } from './ui_state';

const percentText = (value: number) => '-  ' + Math.round(value * 10) * 10 + '%  +';
const stepOption = (name: 'volume' | 'music' | 'shake', direction: number) => {
  ui.options[name] = clamp(Math.round((ui.options[name] + direction * 0.1) * 10) / 10, 0, 1);
  ui.saveOptions();
};
const settingItems = (): MenuItem[] => [
  {
    label: '全体の音量',
    value: percentText(ui.options.volume),
    adjust: (direction: number) => stepOption('volume', direction),
  },
  {
    label: '音楽',
    value: percentText(ui.options.music),
    adjust: (direction: number) => stepOption('music', direction),
  },
  {
    label: '明るさ',
    value: '-  ' + ui.options.brightness + '  +',
    adjust: (direction: number) => {
      ui.options.brightness = clamp(ui.options.brightness + direction, -2, 4);
      ui.saveOptions();
    },
  },
  {
    label: '画面の揺れ',
    value: percentText(ui.options.shake),
    adjust: (direction: number) => stepOption('shake', direction),
  },
  {
    label: '振動',
    value: ui.options.vibration ? 'あり' : 'なし',
    adjust: () => {
      ui.options.vibration = ui.options.vibration ? 0 : 1;
      ui.saveOptions();
    },
  },
  {
    label: '画質',
    value: '-  ' + ['低', '中', '高', '自動'][ui.options.quality < 0 ? 3 : ui.options.quality] + '  +',
    adjust: (direction: number) => {
      ui.options.quality = ((ui.options.quality < 0 ? 3 : ui.options.quality) + direction + 4) % 4;
      if (ui.options.quality === 3) ui.options.quality = -1;
      ui.saveOptions();
      ui.applyQuality?.();
    },
  },
  // 切り替えは src/app/screen.ts の fitScreen が、指を離した時に行う
  ...(input.device === 'touch' && document.fullscreenEnabled
    ? [
        {
          label: '横持ちで全画面',
          value: ui.options.fullscreen ? 'あり' : 'なし',
          adjust: () => {
            ui.options.fullscreen = ui.options.fullscreen ? 0 : 1;
            ui.saveOptions();
          },
        },
      ]
    : []),
  {
    label: '戻る',
    choose: () => {
      openScreen(ui.openedFrom || 'pause');
    },
  },
];
export const drawRest = () => {
  const player = game.player,
    upgrades = player.upgrades,
    cost = levelUpCost(),
    canAfford = player.sparks >= cost;
  const width = Math.min(268, ui.width - 16),
    lineHeight = rowHeight(4.8, 25),
    [x, y] = drawPanel(width, 72 + lineHeight * 4, '灯籠');
  const growthItem = (label: string, growth: Growth, value: string): MenuItem => ({
    label,
    value,
    valueColor: canAfford ? undefined : '#8a7fa8',
    disabled: !canAfford || upgrades[growth] >= 12,
    choose: () => {
      levelUp(growth);
    },
  });
  const [cuts, dodges] = countStaminaActions(player.maxStamina),
    [moreCuts, moreDodges] = countStaminaActions(player.maxStamina + PLAYER_CONFIG.stamina.perUpgrade),
    change = (current: number, next: number) => (current === next ? String(current) : current + '→' + next);
  drawText('火の粉', x + 14, y + 42, '#a89cc0');
  drawText(String(player.sparks), x + 22 + textWidth('火の粉'), y + 42, '#ffd58a');
  drawText(String(cost), x + width - 14, y + 42, canAfford ? '#ffd58a' : '#ff9ab8', { align: 'right' });
  drawText('必要', x + width - 22 - textWidth(String(cost)), y + 42, '#a89cc0', { align: 'right' });
  drawMenu(
    [
      growthItem('体力', 'health', player.maxHealth + ' → ' + (player.maxHealth + 12)),
      // what an upgrade is worth: cuts in a row and dodges out of a full bar
      growthItem('持久力', 'stamina', '剣 ' + change(cuts, moreCuts) + '　回避 ' + change(dodges, moreDodges)),
      growthItem(
        '剣の威力',
        'attack',
        Math.round(player.attackPower * 100) +
          '% → ' +
          Math.round((player.attackPower / (1 + upgrades.attack * 0.08)) * (1 + (upgrades.attack + 1) * 0.08) * 100) +
          '%',
      ),
      { label: '立ち上がる', choose: leaveRest },
    ],
    x + 8,
    y + 64,
    width - 16,
    { lineHeight, once: 0 },
  );
  ui.back = leaveRest;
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
export const drawPause = () => {
  const width = Math.min(260, ui.width - 16),
    lineHeight = rowHeight(5),
    [x, y] = drawPanel(width, 54 + lineHeight * 5, '一時停止');
  drawMenu(
    [
      { label: 'つづける', choose: () => openScreen('play') },
      { label: '持ち物', choose: () => openScreen('bag') },
      { label: '操作', choose: () => openScreen('controls') },
      { label: '設定', choose: () => openScreen('settings') },
      {
        label: 'タイトルへ',
        choose: () => {
          saveGame();
          ui.toTitle();
        },
      },
    ],
    x + 8,
    y + 46,
    width - 16,
    { lineHeight },
  );
  ui.back = () => openScreen('play');
};
export const drawControls = () => {
  const lines = CONTROLS[input.device],
    linePitch = ui.height < 214 ? 16 : 18,
    lineHeight = rowHeight(6, 22),
    width = Math.min(346, ui.width - 12),
    height = 48 + lines.length * linePitch + lineHeight,
    [x, y] = drawPanel(width, height, '操作');
  lines.forEach(([control, effect], i) => {
    drawText(control, x + 14, y + 40 + i * linePitch, '#ffd58a');
    drawText(effect, x + width - 14, y + 40 + i * linePitch, '#e0d6ee', { align: 'right' });
  });
  ui.back = () => openScreen('pause', 2);
  drawMenu([{ label: '戻る', choose: ui.back }], x + 8, y + height - lineHeight - 4, width - 16, { lineHeight });
};
export const drawSettings = () => {
  const items = settingItems(),
    width = Math.min(280, ui.width - 16),
    lineHeight = rowHeight(items.length, items.length > 7 ? 20 : 22),
    [x, y] = drawPanel(width, 54 + lineHeight * items.length, '設定');
  drawMenu(items, x + 8, y + 46, width - 16, { lineHeight });
  ui.back = () => openScreen(ui.openedFrom || 'pause');
};
