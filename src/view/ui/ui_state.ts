// 画面の表示の状態
import type { Flag, ItemKind } from '../../stage/types';
import type { ZoneNotice, Prompt } from '../../rules/types';

/** 画面の状態 */
export type Mode = 'boot' | 'title' | 'play' | 'rest' | 'pause' | 'settings' | 'controls' | 'bag' | 'mem' | 'found';
/** 遊ぶ人が決める設定。端末に残す */
export interface Options {
  volume: number;
  music: number;
  /** 画面の揺れ 0..1 */
  shake: number;
  /** 1: 振動させる */
  vibration: number;
  /** 明るさ -2..4 */
  brightness: number;
  /** 画質 0..2。-1 は自動で、autoQuality に決めた画質が入る */
  quality: number;
  autoQuality?: number;
  /** 1: スマホを横に持つと全画面にする */
  fullscreen: number;
}
export interface MenuItem {
  label: string;
  /** 右に出る値と、その色 */
  value?: string;
  valueColor?: string;
  /** 選べない */
  disabled?: Flag;
  choose?: (() => void) | null;
  /** 値を増やす・減らす */
  adjust?: (direction: number) => void;
}
/** 押せる所 */
interface HitArea {
  x: number;
  y: number;
  width: number;
  height: number;
  press: () => void;
}
/** 下に出る言葉。duration: 出しておく長さ、place: 離れると消える場所 */
export interface Saying {
  lines: string[];
  time: number;
  duration: number;
  place: number[] | null;
  /** 長い行を、もう分けた */
  isSplit?: number;
}
export type Font = 'dot' | 'mincho';
export interface TextOptions {
  size?: number;
  /** 字の間 */
  spacing?: number;
  font?: Font;
  align?: 'center' | 'right';
  /** 影の色。null なら影なし */
  shadow?: string | null;
}
/** 教える操作 */
export type Lesson = 'move' | 'attack' | 'dash' | 'heal' | 'shoot' | 'leap' | 'hop' | 'plunge';
export interface UiState {
  mode: Mode;
  /** 選んでいる項目 */
  selected: number;
  /** 画面の大きさ（この画面のドット）と、1 ドットの大きさ。cssScale は CSS のピクセルで数えた大きさ */
  width: number;
  height: number;
  dotSize: number;
  cssScale: number;
  /** 上の端を空ける幅 */
  padTop: number;
  time: number;
  /** 今の画面を開いた時刻 */
  openedAt: number;
  options: Options;
  hitAreas: HitArea[];
  items: MenuItem[] | null;
  /** 設定を開く前の画面 */
  openedFrom: Mode | null;
  hasSave: boolean;
  /** 1: 端末に記録を残せない */
  cannotSave: boolean;
  /** 遊び終えた回数 */
  wins: number;
  /** 題名の画面の確かめ。1: 記録を消す、2: 次の周へ */
  confirm: number;
  hasShownTitle: number;
  /** 暗い画面から戻り始めてからの時間 */
  fadeInTime?: number;
  /** この時刻までは、押されても選んだことにしない */
  ignoreClicksUntil: number;

  // ---- ルールからの知らせ
  message: Saying | null;
  gains: { title: string; text: string; kind: ItemKind; time: number }[];
  zoneName: (ZoneNotice & { time: number }) | null;
  bossName: { time: number } | null;
  bossWin: { time: number } | null;
  /** 持久力が足りない、の残り時間 */
  breathlessTime: number;

  // ---- 遊んでいる間の表示
  healthGhost: number;
  /** 前のコマの持ち物。変わったら表示を濃くする */
  statusKey: number;
  hudOpacity: number;
  calmTime: number;
  /** 表示している火の粉の数 */
  shownSparks?: number;
  breathOpacity: number;
  /** 減っていく途中の、ボスの体力 */
  bossHealthGhost?: number;
  promptOpacity: number;
  lastPrompt: Prompt | null;
  /** 操作ごとの、教えた度合い（2: もう教えない）。名前の後ろに付く言葉は、Seconds: 出した時間、KeptUntil: 出しておく時刻、MutedUntil: 次に出す時刻、Repeated: 二度目 */
  lessons: Record<string, number>;
  lesson: Lesson | null;
  lessonTime: number;
  /** いま教えている操作 */
  teach: Lesson | null;

  // ---- 持ち物と、町の記憶
  bagCell: number;
  lastMemory: string | null;
  memoryTime: number;
  foundKind: ItemKind;
  back: () => void;

  // ---- src/app/main.ts が入れる
  saveOptions: () => void;
  /** 画質を設定に合わせる */
  applyQuality?: () => void;
  toTitle: () => void;
  newGame: () => void;
  startNextLoop: () => void;
  continueGame: () => void;
}
export const ui = {
  mode: 'boot',
  selected: 0,
  width: 480,
  height: 270,
  dotSize: 2,
  cssScale: 1,
  hitAreas: [],
  items: null,
  healthGhost: 100,
  time: 0,
  openedAt: 0,
  message: null,
  gains: [],
  zoneName: null,
  bossName: null,
  bossWin: null,
  breathlessTime: 0,
  options: { volume: 0.8, music: 0.8, shake: 1, vibration: 1, brightness: 0, quality: -1, fullscreen: 0 },
  hasSave: false,
  cannotSave: false,
  wins: 0,
  confirm: 0,
  hasShownTitle: 0,
  ignoreClicksUntil: 0,
  openedFrom: null,
  lessons: {},
  lesson: null,
  lessonTime: 0,
  teach: null,
  padTop: 0,
  statusKey: -1,
  hudOpacity: 0,
  calmTime: 0,
  breathOpacity: 0,
  promptOpacity: 0,
  lastPrompt: null,
  bagCell: 0,
  lastMemory: null,
  memoryTime: 0,
  back: () => {},
} as Partial<UiState> as UiState;
