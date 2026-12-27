// the broken end of the bridge: whoever steps or leaps off it lands unhurt on the ledge below, never on the other side; from the ledge one gets on down into the gorge.
// Once the bridge lies, nobody falls off its sides. node tools/splittest.js [ROOT]
const path = require('path');
const R = process.argv[2] || path.join(__dirname, '..');
const Z = require(path.join(R, 'tools/load.js'))([
  'core.js',
  'geom.js',
  'art_tiles.js',
  'art_props.js',
  'art_chars.js',
  'level.js',
  'level_content.js',
  'places.js',
  'sim.js',
  'objs.js',
  'foes.js',
  'boss.js',
]);
const G = Z.G;
G.sfx = () => {};
const I0 = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
const E = 0;
let bad = 0;
const ok = (c, m) => {
  console.log((c ? 'ok   ' : 'FAIL ') + m);
  if (!c) bad++;
};
const fresh = (f = {}) => {
  G.init(Z.makeLevel());
  G.lampLit = 1;
  Object.assign(G.flags, f);
  G.applyFlags();
  G.foes = [];
  return G.player;
};
const q = (fresh(), G.L.soft[0]);
const run = (n, f) => {
  for (let i = 0; i < n; i++) {
    G.foes = [];
    G.step({ ...I0, ...(f ? f(i) : {}) }, Z.DT);
  }
};
const at = (p) => [p.x, p.y, p.z].map((v) => v.toFixed(1)).join(' ');
// 1. walking off, at every height of the end and in every direction that leads off it
{
  let n = 0,
    hurt = 0,
    over = 0,
    lost = [];
  for (let y = 76.2; y < 78.95; y += 0.3)
    for (let a = -1.1; a <= 1.11; a += 0.2) {
      const p = fresh();
      p.place(86.5, y, 8, a);
      let off = 0;
      run(260, (i) => {
        if (p.z < 7) off = 1;
        return off ? {} : { mag: 1, ang: a };
      });
      if (!off) continue;
      n++;
      if (p.dead || p.hp < p.hpMax) {
        hurt++;
        lost.push(y.toFixed(1) + '/' + a.toFixed(1) + ' ' + at(p) + ' hp ' + p.hp);
      }
      if (p.z > 6) over++;
    }
  ok(
    n > 60 && !hurt && !over,
    n + ' ways to step off: hurt ' + hurt + ', across ' + over + ' ' + lost.slice(0, 4).join(' | '),
  );
}
// 2. dashing off, from anywhere on the last tiles
{
  let n = 0,
    hurt = 0,
    over = 0,
    lost = [],
    out = {};
  for (let y = 76.2; y < 78.95; y += 0.45)
    for (let x = 83.6; x < 86.95; x += 0.3)
      for (let a = -0.6; a <= 0.61; a += 0.3) {
        const p = fresh();
        p.place(x, y, 8, a);
        let off = 0;
        run(300, (i) => {
          if (p.z < 7) off = 1;
          return { mag: off && i > 90 ? 0 : 1, ang: a, dash: i === 2 || (x < 84.5 && i === 24) ? 1 : 0 };
        });
        if (p.z > 7.5 && p.x < 87) continue;
        n++;
        if (p.dead || p.hp < p.hpMax) {
          hurt++;
          lost.push([x.toFixed(1), y.toFixed(1), a.toFixed(1)] + ' → ' + at(p) + ' hp ' + p.hp);
        }
        if (p.z > 6) {
          over++;
          lost.push('ACROSS ' + at(p));
        }
        const k = Math.round(p.z);
        out[k] = (out[k] || 0) + 1;
      }
  ok(
    n > 100 && !hurt && !over,
    n +
      ' leaps: hurt ' +
      hurt +
      ', across ' +
      over +
      ', end heights ' +
      JSON.stringify(out) +
      ' ' +
      lost.slice(0, 5).join(' | '),
  );
}
// 3. from the far side and from the bank above
{
  let hurt = 0,
    n = 0;
  for (let y = 76.2; y < 78.95; y += 0.5)
    for (const a of [Math.PI, 2.6, -2.6]) {
      const p = fresh();
      p.place(92.6, y, 8, a);
      let off = 0;
      run(260, () => {
        if (p.z < 7) off = 1;
        return off ? {} : { mag: 1, ang: a };
      });
      if (!off) continue;
      n++;
      if (p.dead || p.hp < p.hpMax || p.z > 6) hurt++;
    }
  ok(n > 5 && !hurt, n + ' ways down from the far side: hurt ' + hurt);
}
// 4. from the ledge on down: the mark is a safe one, and the leap costs nothing
{
  const p = fresh();
  p.place(87.7, 83.4, -4, Math.PI / 2);
  run(12, () => ({ mag: 1, ang: Math.PI / 2 }));
  const e = p.edge || p.look;
  ok(e && !e.loss, 'edge of the ledge: loss ' + (e ? e.loss : 'no edge'));
  let off = 0;
  run(260, () => {
    if (p.z < -5) off = 1;
    return off ? {} : { mag: 1, ang: Math.PI / 2 };
  });
  ok(!p.dead && p.hp === p.hpMax && p.z < -11.4, 'down in the gorge ' + at(p) + ' hp ' + p.hp);
}
// 5. walking the ledge from where one lands to that edge
{
  const p = fresh();
  p.place(89.5, 76.2, -4, Math.PI / 2);
  let m = 0;
  run(500, () => {
    const T = p.y < 80.6 ? [88.6, 81.2] : [87.7, 84.5];
    m = Math.max(m, p.y);
    return { mag: 1, ang: Math.atan2(T[1] - p.y, T[0] - p.x) };
  });
  ok(p.z < -11, 'on foot from the mushrooms to the gorge ' + at(p));
}
// 6. the bridge down: no way to fall, neither to the side nor through it
{
  const p = fresh({ plank: 1 });
  let fell = 0;
  for (let y = 76.2; y < 78.95; y += 0.4)
    for (let a = -1.57; a <= 1.58; a += 0.3) {
      p.dead = 0;
      p.air = 0;
      p.hp = p.hpMax;
      p.set('idle');
      p.place(86.6, y, 8, a);
      run(100, (i) => ({ mag: 1, ang: a, dash: i % 40 === 4 ? 1 : 0 }));
      if (p.z < 7.5) fell++;
    }
  p.place(86, 77.5, 8, 0);
  run(120, () => ({ mag: 1, ang: 0 }));
  ok(!fell && p.x > 92 && p.z > 7.5, 'over the lowered bridge ' + at(p) + ', fell ' + fell);
  let side = 0;
  for (const a of [-1.57, 1.57]) {
    for (let x = 87.4; x < 92; x += 0.5) {
      p.set('idle');
      p.air = 0;
      p.place(x, 77.5, 8, a);
      run(120, (i) => ({ mag: 1, ang: a, dash: i === 20 ? 1 : 0 }));
      if (p.z < 7.5) side++;
    }
  }
  ok(!side, 'off its sides: ' + side);
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
