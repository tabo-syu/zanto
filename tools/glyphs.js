// フォントに入れる文字を集めて JSON で出す（tools/build.py が使う）。js の書式には頼らない
const fs = require('fs');
const path = require('path');
const espree = require('espree');

const root = path.join(__dirname, '..');
const files = process.argv.slice(2);

// 画面に出る文字: コードの中の文字列すべて
let text = '';
// 明朝体で出す文字: 物の名前（Z.ITEM）と、町の記憶の文（Z.MEMS）
let title = '';

const walk = (node, f) => {
  if (!node || typeof node.type !== 'string') return;
  f(node);
  for (const v of Object.values(node))
    for (const c of Array.isArray(v) ? v : [v]) if (c && typeof c === 'object') walk(c, f);
};
const assigned = (n, name) =>
  n.type === 'AssignmentExpression' &&
  n.left.type === 'MemberExpression' &&
  n.left.object.name === 'Z' &&
  n.left.property.name === name;

for (const f of files) {
  walk(espree.parse(fs.readFileSync(path.join(root, 'js', f), 'utf8'), { ecmaVersion: 2024 }), (n) => {
    if (n.type === 'Literal' && typeof n.value === 'string') text += n.value;
    if (n.type === 'TemplateElement') text += n.value.cooked;
    if (assigned(n, 'ITEM')) for (const p of n.right.properties) title += p.value.elements[0].value;
    if (assigned(n, 'MEMS'))
      for (const m of n.right.elements) title += m.properties.find((p) => p.key.name === 's').value.value;
  });
}

console.log(JSON.stringify({ text, title: title.replace(/\n/g, '') }));
