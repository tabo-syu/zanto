// ゲームの状態。ルールだけが書き換え、描画と画面の表示は読むだけ
import { RNG } from '../math/random';
import { PC } from './player/player_config';
import type { PlayState, Game } from './types';

// 1 回の遊びの間だけ続く値。新しく始める時も、続きから始める時も、二周目も、setUpGame がここから作り直す。
// 遊びの間に変わる値を G に足すときは、必ずここに書く。地形と物から作る値（objs、items など）は setUpGame が作る
const freshState = (): PlayState => ({
  // 時間と、画面を止める・遅くする・揺らす効果
  time: 0,
  realT: 0, // 止めたり遅くしたりしない時間
  stop: 0,
  slow: 0,
  shake: 0,
  shakeT: 0,
  shake0: 0,
  shakeT0: 0,
  kx: 0,
  ky: 0,
  hurtFlash: 0,
  timers: [], // runAfter の予約
  // 進み具合
  flags: {},
  stats: { time: 0, deaths: 0, kills: 0 },
  seen: {},
  loop: 0,
  lampLit: 0,
  ember: PC.ember.n,
  lost: null, // 落とした火の粉
  path: [], // 歩いた道（結末の絵に使う）
  pathT: 0,
  deaths: [],
  safe: null, // 続きを始める場所
  safeT: 0,
  saveT: 0,
  slain: {},
  loadSlain: null,
  // 主人公のまわり
  dead: null,
  grace: 0,
  prompt: null, // いま調べられる物
  useT: 0,
  lampT: 0,
  gainT: 0,
  zone: null,
  zoneT: 0,
  region: null,
  hubShot: 0,
  lip: false, // 跳ね橋の端に立っている
  lipT: 0,
  grooves: {},
  wind: 0.6,
  // 敵
  boss: null,
  bossOn: 0,
  tokens: 0,
  crowd: 0,
  lastStrike: 0,
  // 飛んでいる物、広がる物、見えるだけの物
  shots: [],
  fires: [],
  flames: [],
  waves: [],
  heads: [],
  fx: [],
  tele: [],
  // 演出
  seq: null,
  lock: 0,
  memo: null,
  slice: null,
  sliceUp: 0,
  gush: 0,
  camTo: null,
  panTower: 0,
  panT: 0,
  clipN: 0, // 壁や床の形が変わった回数。描画はこの数が変わったら切り口を作り直す
  reveal: null, // 新しく開いた所。切り口はここから広がる
  view: null, // 画面に写っている範囲 [中心 x, 中心 y - z, 幅の半分, 高さの半分]。入力の I.view で受け取る
  orb: null,
  dawn: 0,
  ended: 0,
  endS: null,
});
// frame と rng は、遊びをまたいで進み続ける（始めるたびに敵が同じ動きをするのを避けるため）
export const G = {
  frame: 0,
  rng: new RNG(20261227),
  // ルールから外への知らせ。src/app/main.ts が、音・描画・画面の表示につなぐ。つながなければ、何も起きない
  sfx: () => {}, // 音
  vib: () => {}, // 振動
  say: () => {}, // せりふと説明
  pop: () => {}, // 手に入れた物
  show: () => {}, // 画面の知らせ: 'zone' 'boss' 'bossWin' 'breath'（息切れ）'warp'（遠くへ移った）
  part: () => {}, // 見えるだけの粒を 1 つ出す
  stepParts: () => {}, // その粒を進める
  openRest: () => {}, // 休む画面を開く
  found: null, // 大事な物を見つけた画面を開く
  onSave: null, // 記録を残す
  memOf: (id: string) => ({ id, n: 0, s: '', len: 5, act: [] }), // 町の記憶の場面を引く。描画がなければ、長さだけの場面
  foes: [],
  solidAt: [],
  flow: { d: null, node: -1, t: 0 },
} as unknown as Game;
export const resetState = () => {
  Object.assign(G, freshState());
  Object.assign(G.flow, { d: null, node: -1, t: 0 });
};

export const rnd = (a = 1, b?: number) => (b === undefined ? G.rng.f() * a : a + (b - a) * G.rng.f());
