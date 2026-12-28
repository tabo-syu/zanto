// ゲームの状態。ルールだけが書き換え、描画と画面の表示は読むだけ
import { Random } from '../math/random';
import { PLAYER_CONFIG } from './player/player_config';
import type { PlayState, Game } from './types';

/** ルールが進む 1 回ぶんの時間 */
export const TICK_SECONDS = 1 / 60;

// 1 回の遊びの間だけ続く値。新しく始める時も、続きから始める時も、二周目も、setUpGame がここから作り直す。
// 遊びの間に変わる値を game に足すときは、必ずここに書く。地形と物から作る値（objects、items など）は setUpGame が作る
const freshState = (): PlayState => ({
  // 時間と、画面を止める・遅くする・揺らす効果
  time: 0,
  realTime: 0, // 止めたり遅くしたりしない時間
  stop: 0,
  slow: 0,
  shake: 0,
  shakeTime: 0,
  shakeStart: 0,
  shakeDuration: 0,
  kickX: 0,
  kickY: 0,
  hurtFlash: 0,
  timers: [], // runAfter の予約
  // 進み具合
  flags: {},
  stats: { time: 0, deaths: 0, kills: 0 },
  seen: {},
  loop: 0,
  lampLit: 0,
  ember: PLAYER_CONFIG.ember.count,
  lost: null, // 落とした火の粉
  path: [], // 歩いた道（結末の絵に使う）
  pathTime: 0,
  deaths: [],
  safe: null, // 続きを始める場所
  safeTime: 0,
  saveTime: 0,
  slain: {},
  loadSlain: null,
  // 主人公のまわり
  dead: null,
  grace: 0,
  prompt: null, // いま調べられる物
  useTime: 0,
  lampTime: 0,
  gainTime: 0,
  zone: null,
  zoneTime: 0,
  region: null,
  hubShot: 0,
  atBridgeEnd: false, // 跳ね橋の端に立っている
  bridgeEndTime: 0,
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
  effects: [],
  telegraphs: [],
  // 演出
  sequence: null,
  lock: 0,
  memory: null,
  slice: null,
  sliceUp: 0,
  gush: 0,
  cameraTarget: null,
  panTower: 0,
  panTime: 0,
  thaw: 0,
  terrainVersion: 0, // 壁や床の形が変わった回数。描画はこの数が変わったら切り口を作り直す
  reveal: null, // 新しく開いた所。切り口はここから広がる
  view: null, // 画面に写っている範囲 [中心 x, 中心 y - z, 幅の半分, 高さの半分]。入力の input.view で受け取る
  orb: null,
  dawn: 0,
  recalled: 0,
  ended: 0,
  ending: null,
});
// frame と random は、遊びをまたいで進み続ける（始めるたびに敵が同じ動きをするのを避けるため）
export const game = {
  frame: 0,
  random: new Random(20261227),
  // ルールから外への知らせ。src/app/main.ts が、音・描画・画面の表示につなぐ。つながなければ、何も起きない
  sfx: () => {}, // 音
  vib: () => {}, // 振動
  say: () => {}, // せりふと説明
  pop: () => {}, // 手に入れた物
  show: () => {}, // 画面の知らせ: 'zone' 'boss' 'bossWin' 'breath'（息切れ）'warp'（遠くへ移った）
  addParticle: () => {}, // 見えるだけの粒を 1 つ出す
  stepParticles: () => {}, // その粒を進める
  openRest: () => {}, // 休む画面を開く
  found: null, // 大事な物を見つけた画面を開く
  onSave: null, // 記録を残す
  memoryOf: (id: string) => ({ id, order: 0, text: '', length: 5, actors: [] }), // 町の記憶の場面を引く。描画がなければ、長さだけの場面
  foes: [],
  solidsAt: [],
  flow: { distance: null, node: -1, time: 0 },
} as unknown as Game;
export const resetState = () => {
  Object.assign(game, freshState());
  Object.assign(game.flow, { distance: null, node: -1, time: 0 });
};

export const random = (low = 1, high?: number) =>
  high === undefined ? game.random.next() * low : low + (high - low) * game.random.next();
