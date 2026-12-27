// 音の層で共通に使う型
import type { Shortcut } from '../../stage/types';
import type { Vec3 } from '../../math/vector';

/** 作った音の材料。f0: 元の高さ（Hz）、k: 大きさをそろえる倍率 */
export type Sound = AudioBuffer & { f0: number; k: number };
/** 和音 [長さ, 低音, 上の声, …]。長さは十六分音符の数、高さは MIDI の番号 */
export type Chord = number[];
/** 和音の進行。len: 全体の長さ、once: 繰り返さない */
export type Prog = Chord[] & { len: number; once?: number };
/** 旋律。時刻ごとの [高さ, 強さ] */
export type Line = ([m: number, v: number][] | null)[] & { len: number };
/** 値を滑らかに動かすつまみ */
export interface Knob {
  v: number;
  to: (x: number, tau: number) => void;
}
export type Panner = StereoPannerNode | GainNode;
/** 音を並べる所。鳴らした音を、止まる時刻と一緒に覚えておく */
export interface Bus {
  name: string;
  src: { n: AudioScheduledSourceNode; end: number }[];
  prc: AudioNode;
  pn?: Record<string, Panner>;
}
export type PadBus = Bus & { pad: AudioNode };
/** 場所ごとの曲。使い方は TRK の説明にある */
export interface Tune {
  v: number;
  bar?: number;
  g: Vec3;
  lp: number;
  rev: number;
  dly: number;
  amb: [wind: number, windHz: number, whistle: number, water: number, waterHz: number];
  room: number;
  mix?: (T: Track) => void;
  /** 十六分音符ごとに呼ぶ。n: 始めからの数、t: 鳴らす時刻 */
  f: (T: Track, n: number, t: number) => void;
}
/** 鳴っている曲 */
export interface Track extends Bus {
  d: Tune;
  n: number;
  /** 始まったばかり、または途中から入った */
  fresh: boolean;
  skip: number;
  /** ピアノの、最後に鳴らした音。声部ごと */
  ln: Record<string, { p: AudioParam; f: number; t: number; e: number }>;
  /** 低音の、最後の高さ */
  bf: number;
  /** 新しい音を止める時刻と、片づける時刻。0 なら続ける */
  die: number;
  end: number;
  /** 大きさ 0 か 1、曲の中の強弱、パッドのフィルター、大きさの変わる速さ、その速さで変える時刻 */
  lev: number;
  m: number;
  fq: number;
  tau: number;
  ft: number;
  /** パッド、はじく音、打楽器の出口 */
  f: [GainNode, GainNode, GainNode];
  pmp: GainNode;
  pad: BiquadFilterNode;
  air: GainNode;
  low: GainNode;
  plk: BiquadFilterNode;
  x: GainNode[];
  k: Knob[];
  kf: Knob;
  knob: (g: number, f: number) => void;
  vx?: GainNode;
  fr?: BiquadFilterNode;
  /** 広場の曲。旋律を鳴らしてよい、4 つ目の声が入った */
  ok?: boolean;
  s4?: boolean;
}
/** 音の高さの動き。s: 滑る時間、u: 皮のように落ちる速さ、h: 伸ばす時間 */
export interface Glide {
  s?: number;
  u?: number;
  h?: number;
  to?: AudioNode;
}
/** 伸ばす音の鳴らし方。a: 立ち上がり、r: 余韻、to: 出口 */
export interface Sustain {
  a?: number;
  r?: number;
  to?: AudioNode;
}
/** 和音の進行の鳴らし方。g: 上の声の強さ、b: 低音の強さ、v: 声ごとの割合 */
export interface Voicing extends Sustain {
  g: number;
  b: number;
  v?: number[];
  tab?: 'glass';
}
/** 曲を選ぶための、遊びの様子。広さは 0..1 */
export interface Mood {
  zone: string;
  lamp: number;
  /** 大きな灯籠がともっているか。なければ lamp から決める */
  lit: boolean;
  cuts: Partial<Record<Shortcut, boolean>>;
  danger: number;
  boss: number;
  hp: number;
  dead: boolean;
  dawn: boolean;
  title: boolean;
  paused: boolean;
  /** 近くの滝の大きさ */
  fall: number;
}
export interface SfxOpt {
  vol?: number;
  pan?: number;
  /** 壁のむこうの、こもった音 0..1 */
  lp?: number;
  /** 地面の種類や、敵の種類、音の高さの番号 */
  mat?: string | number;
}
/** 効果音 [大きさ, 響き, 高さのばらつき, 鳴らす関数, 音楽を下げる [どこまで, 長さ, 戻る速さ]] */
export type Effect = [level: number, send: number, spread: number, play: (t: number, o: SfxOpt) => void, duck?: Vec3];
/** 鳴っている効果音 */
export interface Voice {
  out: GainNode;
  src: AudioScheduledSourceNode[];
  end: number;
  /** 最後に止まる音 */
  last: AudioScheduledSourceNode | null;
  t0: number;
  /** 聞こえる大きさ。多すぎる時は、小さいものから止める */
  lv: number;
  /** 高さと大きさのばらつき */
  p: number;
  l: number;
  hp?: BiquadFilterNode;
}
/** 音を作る本体 */
export interface Engine<C> {
  ctx: C;
  /** 調べる時だけ、鳴らした音を書き留める */
  log: { k: string; tr: string; t: number; m: number; d: number; v: number }[] | null;
  ready: Promise<void>;
  fail?: string;
  mute?: boolean;
  /** 音を止める予約 */
  off?: ReturnType<typeof setTimeout>;
  names: string[];
  out: (v: number, tau: number) => void;
  setVolume: (m: number, u: number, s: number) => void;
  update: (dt: number, s: Partial<Mood>) => void;
  sfx: (name: string, o?: SfxOpt) => void;
  stats: () => { voices: number; tracks: string[]; src: number; made: number; warm: number };
}
