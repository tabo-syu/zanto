// フォントに入れる文字を集めて JSON で出す（build.py が使う）。先に bundle.ts で dist/zanto.js を作っておく
import * as espree from 'espree';
import fs from 'node:fs';
import vm from 'node:vm';
import type { ITEM } from '../../src/rules/player/belongings';
import type { MEMORIES } from '../../src/stage/memories';
import { bundle, GAME_SCRIPT, ROOT } from './bundle.ts';

const texts = vm.runInNewContext(
  bundle({
    stdin: {
      contents: `export { ITEM } from './src/rules/player/belongings'; export { MEMORIES } from './src/stage/memories';`,
      resolveDir: ROOT,
    },
    globalName: 'texts',
  }) + ';texts',
) as { ITEM: typeof ITEM; MEMORIES: typeof MEMORIES };

// 明朝体で出す文字: 物の名前と、町の記憶の文
const title = [...Object.values(texts.ITEM).map(([name]) => name), ...texts.MEMORIES.map((memory) => memory.text)]
  .join('')
  .replace(/\n/g, '');

// 画面に出る文字: コードの中の文字列すべて
let text = '';
const collect = (node: unknown) => {
  if (Array.isArray(node)) node.forEach(collect);
  if (!node || typeof node !== 'object' || !('type' in node)) return;
  if (node.type === 'Literal' && 'value' in node && typeof node.value === 'string') text += node.value;
  if (node.type === 'TemplateElement') text += (node as unknown as { value: { cooked: string } }).value.cooked;
  Object.values(node).forEach(collect);
};
collect(espree.parse(fs.readFileSync(GAME_SCRIPT, 'utf8'), { ecmaVersion: 2024 }));

console.log(JSON.stringify({ text, title }));
