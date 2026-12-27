const Z = require('./load')(['core.js', 'art_tiles.js', 'art_props.js', 'art_chars.js']);
const png = require('./png');
const st = new Z.Stage(1024, 1100);
const put = (n, w, h, ax, ay, s) => {
  const c = st.cell(w, h, ax, ay);
  if (!c) return;
  Z.PUP[n](st.p, s);
  if (n !== 'x') st.outline(Z.OUTC);
};
const scarf = (d, k = 1) => {
  const r = [];
  for (let i = 0; i < 9; i++)
    r.push([-Math.cos(d) * i * 1.8 * k + Math.sin(i) * 0.7, -14 - Math.sin(d) * i * 1.8 * k + i * 0.7]);
  return r;
};
const D = [Math.PI / 2, Math.PI / 4, 0, -Math.PI / 4, -Math.PI / 2, Math.PI];
const row = () => {
  st.x = 0;
  st.y += st.rh;
  st.rh = 0;
};
for (const [act, x] of [
  ['idle', {}],
  ['run', { ph: 1 }],
  ['dash', {}],
  ['atk', { at: 0.25, combo: 0 }],
  ['heavy', { at: 0.4 }],
  ['charge', { chg: 1 }],
]) {
  for (const d of D)
    put('player', 48, 44, 24, 34, {
      dir: d,
      act,
      time: 0,
      ph: 0,
      at: 0.5,
      scarf: scarf(d, act === 'dash' ? 1.6 : 0.9),
      hem: [-Math.cos(d) * (act === 'run' ? 2 : 0), 0],
      ...x,
    });
  put('player', 48, 44, 24, 34, {
    dir: 0.6,
    act: ['thrust', 'plunge', 'shoot', 'heal', 'rest', 'hurt'][
      ['idle', 'run', 'dash', 'atk', 'heavy', 'charge'].indexOf(act)
    ],
    time: 0,
    ph: 0,
    at: 0.5,
    scarf: scarf(0.6),
  });
  row();
}
for (const [n, w, h, ay] of [
  ['soldier', 54, 56, 42],
  ['shield', 54, 56, 42],
  ['archer', 54, 60, 46],
  ['thrower', 54, 56, 42],
  ['watch', 72, 72, 54],
]) {
  for (const [i, s] of [
    { lit: 0, mv: 0 },
    { lit: 0.8, mv: 1, ph: 1 },
    { lit: 1, phase: 'wind', at: 0.6, k: 0 },
    { lit: 1, phase: 'hit', at: 0.5, k: 0 },
    { lit: 1, phase: 'wind', at: 0.8, k: 1 },
    { lit: 1, phase: 'hit', at: 0.6, k: 1 },
    { lit: 1, stun: 1 },
  ].entries()) {
    for (const d of i < 2 ? [Math.PI / 2, 0] : [Math.PI / 2])
      put(n, w, h, w >> 1, ay, { dir: d, ph: 0, mv: 0, time: 0, seed: 0.3, ...s });
  }
  for (const d of [-Math.PI / 2, Math.PI / 4, -Math.PI / 4])
    put(n, w, h, w >> 1, ay, { dir: d, ph: 0, mv: 0, time: 0, seed: 0.3, lit: 1, phase: 'wind', at: 0.6, k: 0 });
  row();
}
for (const d of [...D]) put('angler', 72, 56, 36, 38, { dir: d, ph: 1, mv: 1, time: 0, seed: 0.2, lit: 0 });
put('angler', 72, 56, 36, 38, { dir: 0.4, ph: 1, mv: 0, time: 0, seed: 0.2, lit: 1, phase: 'wind', at: 0.7 });
put('angler', 72, 56, 36, 38, { dir: 0.4, ph: 1, mv: 0, time: 0, seed: 0.2, lit: 1, phase: 'hit', at: 0.5 });
put('angler', 72, 56, 36, 38, { dir: 1.4, ph: 1, mv: 0, time: 0, seed: 0.2, lit: 0, hide: 1 });
for (let i = 0; i < 4; i++) put('moth', 28, 24, 14, 12, { dir: 1, time: i * 0.05, seed: 0.2 });
row();
for (const [d, s] of [
  [1.57, { rise: 0, fake: 1 }],
  [1.57, {}],
  [0, { mv: 1, ph: 1 }],
  [1.57, { phase: 'wind', at: 0.8, k: 0 }],
  [1.57, { phase: 'hit', at: 0.9, k: 0 }],
  [0.8, { phase: 'wind', at: 0.8, k: 1 }],
  [0.8, { phase: 'hit', at: 0.6, k: 1 }],
  [-1.57, {}],
])
  put('golem', 96, 92, 48, 72, { dir: d, ph: 0, mv: 0, time: 0, lit: s.fake ? 0 : 1, ...s });
(async () => {
  const h = st.rows;
  const p = new Z.Pix(620, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < 620; x++) p.d[y * 620 + x] = st.p.d[y * 1024 + x];
  await png(p, 'shots/chars.png', 3, [104, 92, 124]);
  console.log(h);
})();
