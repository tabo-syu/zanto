// 音の層で共通に使う型
import type { Shortcut } from '../../stage/types';
import type { Vec3 } from '../../math/vector';

/** 作った音の材料。baseHz: 元の高さ、levelScale: 大きさをそろえる倍率 */
export type Sound = AudioBuffer & { baseHz: number; levelScale: number };
/** 和音 [長さ, 低音, 上の声, …]。長さは十六分音符の数、高さは MIDI の番号 */
export type Chord = number[];
/** 和音の進行。ticks: 全体の長さ、once: 繰り返さない */
export type Progression = Chord[] & { ticks: number; once?: number };
/** 旋律。時刻ごとの [高さ, 強さ]。ticks: 全体の長さ */
export type Line = ([pitch: number, level: number][] | null)[] & { ticks: number };
/** 値を滑らかに動かすつまみ */
export interface Knob {
  value: number;
  moveTo: (value: number, tau: number) => void;
}
export type Panner = StereoPannerNode | GainNode;
/** 音を並べる所。鳴らした音を、止まる時刻と一緒に覚えておく */
export interface Bus {
  name: string;
  sources: { node: AudioScheduledSourceNode; end: number }[];
  drumInput: AudioNode;
  panners?: Record<string, Panner>;
}
export type PadBus = Bus & { padInput: AudioNode };
/** 場所ごとの曲。使い方は TUNES の説明にある */
export interface Tune {
  volume: number;
  barTicks?: number;
  balance: Vec3;
  padCutoff: number;
  reverbSend: number;
  delaySend: number;
  ambience: [wind: number, windHz: number, whistle: number, water: number, waterHz: number];
  room: number;
  mix?: (track: Track) => void;
  /** 十六分音符ごとに呼ぶ。tick: 始めからの数、time: 鳴らす時刻 */
  playTick: (track: Track, tick: number, time: number) => void;
}
/** 鳴っている曲 */
export interface Track extends Bus {
  tune: Tune;
  tick: number;
  /** 始まったばかり、または途中から入った */
  fresh: boolean;
  skip: number;
  /** ピアノの、最後に鳴らした音。声部ごと */
  lastNotes: Record<string, { gain: AudioParam; frequency: number; time: number; end: number }>;
  /** 低音の、最後の高さ */
  bassFrequency: number;
  /** 新しい音を止める時刻と、片づける時刻。0 なら続ける */
  stopTime: number;
  end: number;
  /** 大きさ 0 か 1、曲の中の強弱、パッドのフィルター、大きさの変わる速さ、その速さで変える時刻 */
  level: number;
  dynamics: number;
  cutoff: number;
  tau: number;
  fadeUntil: number;
  /** パッド、はじく音、打楽器の出口 */
  outputs: [GainNode, GainNode, GainNode];
  pump: GainNode;
  padInput: BiquadFilterNode;
  airInput: GainNode;
  bassInput: GainNode;
  pluckInput: BiquadFilterNode;
  sends: GainNode[];
  outputKnobs: Knob[];
  cutoffKnob: Knob;
  setDynamics: (dynamics: number, cutoff: number) => void;
  vowel?: GainNode;
  distant?: BiquadFilterNode;
  /** 広場の曲。旋律を鳴らしてよい、4 つ目の声が入った */
  isSinging?: boolean;
  hasAir?: boolean;
}
/** 音の高さの動き。slide: 滑る時間、fall: 皮のように落ちる速さ、hold: 伸ばす時間、to: 出口 */
export interface Glide {
  slide?: number;
  fall?: number;
  hold?: number;
  to?: AudioNode;
}
/** 伸ばす音の鳴らし方。attack: 立ち上がり、release: 余韻、to: 出口 */
export interface Sustain {
  attack?: number;
  release?: number;
  to?: AudioNode;
}
/** 和音の進行の鳴らし方。upperLevel: 上の声の強さ、bassLevel: 低音の強さ、voiceShares: 声ごとの割合 */
export interface Voicing extends Sustain {
  upperLevel: number;
  bassLevel: number;
  voiceShares?: number[];
  timbre?: 'glass';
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
  health: number;
  dead: boolean;
  dawn: boolean;
  title: boolean;
  paused: boolean;
  /** 近くの滝の大きさ */
  fall: number;
}
export interface EffectOptions {
  volume?: number;
  pan?: number;
  /** 壁のむこうの、こもった音 0..1 */
  muffle?: number;
  /** 地面の種類や、敵の種類、音の高さの番号 */
  variant?: string | number;
}
/** 効果音 [大きさ, 響き, 高さのばらつき, 鳴らす関数, 音楽を下げる [どこまで, 長さ, 戻る速さ]] */
export type Effect = [
  level: number,
  send: number,
  spread: number,
  play: (time: number, options: EffectOptions) => void,
  duck?: Vec3,
];
/** 鳴っている効果音 */
export interface Voice {
  output: GainNode;
  sources: AudioScheduledSourceNode[];
  end: number;
  /** 最後に止まる音 */
  last: AudioScheduledSourceNode | null;
  start: number;
  /** 聞こえる大きさ。多すぎる時は、小さいものから止める */
  loudness: number;
  /** 高さと大きさのばらつき */
  pitchScale: number;
  levelScale: number;
  highpass?: BiquadFilterNode;
}
/** 音を作る本体 */
export interface Engine<Context> {
  context: Context;
  /** 調べる時だけ、鳴らした音を書き留める */
  log: { instrument: string; track: string; time: number; pitch: number; duration: number; level: number }[] | null;
  ready: Promise<void>;
  fail?: string;
  mute?: boolean;
  /** 音を止める予約 */
  suspendTimer?: ReturnType<typeof setTimeout>;
  names: string[];
  fadeMaster: (volume: number, tau: number) => void;
  setVolume: (master: number, music: number, effects: number) => void;
  update: (dt: number, mood: Partial<Mood>) => void;
  sfx: (name: string, options?: EffectOptions) => void;
  stats: () => { voices: number; tracks: string[]; sources: number; made: number; warm: number };
}
