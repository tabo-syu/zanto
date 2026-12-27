// ルールだけを画面なしで動かし、状態の移り変わりを記録する。
// 記録は、テストのファイルごとに 1 つ。最後に expectSameHistory で、基準（e2e/base/rules/）と比べる
import { expect } from 'vitest';
import { TICK_SECONDS, game } from '../../src/rules';
import { tick as stepRules } from '../../src/rules/testing';
import type { Input } from '../../src/rules/types';
import { readTextBaseline } from '../baseline';
import { hashText, HASH_START, listenOutlets, recordedName, rounded, stateSummary, stateText, toHex } from '../digest';

const SUMMARY_TICKS = Math.round(10 / TICK_SECONDS);
/** 全部の状態を毎 tick 読むと遅いので、6 tick に 1 回だけ読む */
const STATE_TICKS = 6;

let ticks = 0;
let hash = HASH_START;
const history: string[] = [];

/** ルールが画面に出したせりふと説明 */
export const said: string[] = [];
game.say = (text) => said.push(text);
listenOutlets(game, ['say', 'sfx', 'vib'], (text) => {
  hash = hashText(text, hash);
});

/** ルールを 1 tick 進めて記録する */
export const tick = (input: Partial<Input> = {}) => {
  stepRules(input);
  ticks++;
  const { player, random } = game;
  hash = hashText(
    ticks % STATE_TICKS === 0
      ? stateText(game)
      : JSON.stringify(
          [player.x, player.y, player.z, player.health, recordedName(player.action), random.state].map(rounded),
        ),
    hash,
  );
  if (ticks % SUMMARY_TICKS === 0) history.push(`${toHex(hash)} ${stateSummary(game)}`);
};
export const play = (count: number, input: Partial<Input> = {}) => {
  for (let i = 0; i < count; i++) tick(input);
};
/** 記録を始めてからの秒数 */
export const seconds = () => ticks * TICK_SECONDS;

/** 状態の移り変わりが、基準と同じことを確かめる。1 行が 10 秒 */
export const expectSameHistory = (name: string) => {
  const text = [...history, `${toHex(hash)} 全部で ${ticks} tick`, ''].join('\n');
  expect(text).toBe(readTextBaseline(`rules/${name}.txt`, text));
};
