// テストから、画面なしでゲームのルールを動かす
import { DT, G, makeFoe, makeLevel, RNG } from '.';
import { setUpGame, applyFlags, stepGame } from './game';
import { saveGame } from './save';
import type { FoeDef, Item, ItemKind } from '../stage/types';
import type { Input } from './types';
import type { Vec3 } from '../math/vector';

export const NORTH = -Math.PI / 2;
export const SOUTH = Math.PI / 2;
export const EAST = 0;
export const WEST = Math.PI;

const NO_INPUT: Input = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };

/** ルールを 1 tick（60 分の 1 秒）進める */
export const tick = (input: Partial<Input> = {}) => stepGame({ ...NO_INPUT, ...input }, DT);

/** ルールを ticks 回進める。input に関数を渡すと、何回目かを受け取って、その時の入力を決められる */
export const play = (ticks: number, input: Partial<Input> | ((count: number) => Partial<Input>) = {}) => {
  for (let count = 0; count < ticks; count++) tick(typeof input === 'function' ? input(count) : input);
};

/** condition が続いている間、ルールを進める。何秒かかったかを返す */
export const playWhile = (condition: () => boolean, input: Partial<Input> = {}, limit = 900) => {
  let ticks = 0;
  while (condition() && ticks < limit) {
    tick(input);
    ticks++;
  }
  return ticks * DT;
};

interface Start {
  /** 主人公が立つ場所。決めなければ、広場の開けた所 */
  at?: Vec3;
  facing?: number;
  items?: Partial<Record<ItemKind, number>>;
  /** 立てておく、進み具合の印 */
  flags?: string[];
  /** ステージに置かれた敵を残す */
  keepFoes?: boolean;
}

/** ゲームを最初から始める。灯籠には火が灯っていて、敵はいない */
export const startGame = ({ at = [70, 75, 0], facing = EAST, items = {}, flags = [], keepFoes }: Start = {}) => {
  G.rng = new RNG(1);
  G.god = 0;
  setUpGame(makeLevel());
  G.lampLit = 1;
  for (const flag of flags) G.flags[flag] = 1;
  applyFlags();
  if (!keepFoes) G.foes = [];
  // 初めての時だけ出る説明で、動きが止まらないようにする
  G.seen = { breath: 1, mud: 1 };
  G.player.has = { ...items };
  G.player.place(...at, facing);
  play(8);
  return G.player;
};

/** 敵を 1 人置く */
export const placeFoe = (foe: FoeDef) => {
  const placed = makeFoe(foe);
  G.foes.push(placed);
  return placed;
};

/** 主人公に気づいて追いかけている敵を、1 人置く。自分からは攻撃してこない */
export const placeChasingFoe = (foe: FoeDef) => {
  const placed = placeFoe(foe);
  placed.alert = 1;
  placed.st = 'chase';
  placed.cd = 9;
  return placed;
};

/** 記録を残して、読み込み直す */
export const saveAndLoad = () => {
  const save = JSON.parse(JSON.stringify(saveGame())) as ReturnType<typeof saveGame>;
  setUpGame(makeLevel(), save);
  return save;
};

export const itemsOf = (kind: ItemKind): Item[] => G.items.filter((item) => item.kind === kind);
