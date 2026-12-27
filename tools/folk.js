// sheet of the people in the memories: node tools/folk.js out.png [scale]
const Z = require('./load')(['core.js', 'art_tiles.js', 'art_props.js', 'art_chars.js', 'folk.js']);
const png = require('./png');
const st = new Z.Stage(760, 900);
const put = (n, w, h, ax, ay, s) => {
  const c = st.cell(w, h, ax, ay);
  if (!c) return;
  Z.PUP[n](st.p, { time: 0.3, ...s });
  if (s.real) st.outline(Z.OUTC);
};
const row = () => {
  st.x = 0;
  st.y += st.rh;
  st.rh = 0;
};
const D = [Math.PI / 2, 0.5, 0, -Math.PI / 4, -Math.PI / 2, Math.PI];
for (const k of Object.keys(Z.FOLK.KIND)) {
  for (const d of D) put('folk', 38, 38, 19, 33, { k, dir: d, pose: 'stand' });
  for (const d of [0, Math.PI / 2]) put('folk', 38, 38, 19, 33, { k, dir: d, mv: 1, ph: 1 });
  for (const q of ['crouch', 'up', 'spread', 'bow']) put('folk', 38, 38, 19, 33, { k, dir: 0.4, pose: q });
  put('folk', 38, 38, 19, 33, { k, dir: 0.3, pose: 'stand', real: 1 });
  row();
}
for (const [k, x] of [
  ['girl', { pose: 'hold', hold: 'egg' }],
  ['girl', { pose: 'sit', hold: 'lamp' }],
  ['woman', { pose: 'reach', hold: 'snuff' }],
  ['watch', { pose: 'swing', hold: 'blade' }],
  ['watch', { pose: 'guard', hold: 'blade', tip: 0.1 }],
  ['man', { pose: 'stand', hold: 'yoke' }],
  ['old', { pose: 'stand', hold: 'bundle', dir: 0 }],
  ['keeper', { pose: 'reach', hold: 'lamp' }],
  ['man', { pose: 'head', cap: 0.3 }],
  ['man', { cap: 1 }],
  ['woman', { pose: 'droop', cap: 1, lit: 0 }],
  ['man', { cap: 1, hue: 'bad' }],
  ['woman', { pose: 'dance', hold: 'lamps' }],
  ['keeper', { pose: 'up', hold: 'egg' }],
])
  put('folk', 46, 46, 23, 40, { k, dir: 0.4, ...x });
row();
for (const [g, x] of [
  [0.28, {}],
  [0.28, { pose: 'peck' }],
  [0.6, {}],
  [0.8, { pose: 'flap' }],
  [0.8, { pose: 'glide' }],
  [1, { mv: 1, ph: 1 }],
  [1.35, { pose: 'sit' }],
  [1.35, { pose: 'peck' }],
])
  put('mbird', 74, 60, 37, 54, { g, dir: 0, ...x });
row();
for (const [g, x] of [
  [1.35, { fire: 1 }],
  [1.7, {}],
  [1.7, { pose: 'shield' }],
  [1.7, { pose: 'gulp', fire: 1, gk: 0.5 }],
  [1.7, { pose: 'sit', fire: 1, dir: Math.PI }],
])
  put('mbird', 110, 76, 55, 68, { g, dir: 0, ...x });
row();
for (const x of [
  { k: 'nest', n: 1 },
  { k: 'egg' },
  { k: 'egg', n: 1 },
  { k: 'shell' },
  { k: 'floorlamp' },
  { k: 'floorlamp', lamp: 0 },
  { k: 'post' },
  { k: 'post', lamp: 0 },
  { k: 'bowl' },
  { k: 'bowl', lamp: 0.4, wind: 1 },
  { k: 'crank', a: 0.4 },
  { k: 'vat', n: 3 },
  { k: 'flame' },
  { k: 'boat' },
])
  put('mthing', 50, 38, 25, 33, x);
row();
(async () => {
  const h = st.rows,
    W = 760;
  const p = new Z.Pix(W, h);
  for (let i = 0; i < W * h; i++) p.d[i] = st.p.d[i];
  await png(p, process.argv[2], +(process.argv[3] || 2), [40, 34, 66]);
  console.log(W, h);
})();
