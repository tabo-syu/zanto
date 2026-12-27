// 画面の表示の状態
import type { Flag, ItemKind } from '../../stage/types';
import type { ZoneNotice, Prompt } from '../../rules/types';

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
export interface Saying {
  l: string[];
  t: number;
  d: number;
  at: number[] | null;
  /** 長い行を、もう分けた */
  cut?: number;
}
export type Font = 'dot' | 'min';
export interface TextOpt {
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
export type Lesson = 'move' | 'attack' | 'dash' | 'heal' | 'shoot' | 'leap' | 'hop' | 'plunge';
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
  back: () => void;

  // ---- src/app/main.ts が入れる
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
  pops: [],
  zoneName: null,
  bossName: null,
  bossWin: null,
  noSt: 0,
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
