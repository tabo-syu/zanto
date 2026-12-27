// フォントに入れる文字を集めて JSON で出す（tools/build.py が使う）。先に tools/bundle.js で dist/zanto.js を作っておく
const fs = require('fs');
const path = require('path');
const espree = require('espree');
const Z = require('./load')(['objs', 'memory']);

// 画面に出る文字: コードの中の文字列すべて
let text = '';
// 明朝体で出す文字: 物の名前と、町の記憶の文
const title = [...Object.values(Z.ITEM).map(([name]) => name), ...Z.MEMS.map((m) => m.s)].join('').replace(/\n/g, '');

const walk = (node) => {
  if (!node || typeof node.type !== 'string') return;
  if (node.type === 'Literal' && typeof node.value === 'string') text += node.value;
  if (node.type === 'TemplateElement') text += node.value.cooked;
  for (const v of Object.values(node))
    for (const c of Array.isArray(v) ? v : [v]) if (c && typeof c === 'object') walk(c);
};
walk(espree.parse(fs.readFileSync(path.join(__dirname, '..', 'dist', 'zanto.js'), 'utf8'), { ecmaVersion: 2024 }));

console.log(JSON.stringify({ text, title }));
