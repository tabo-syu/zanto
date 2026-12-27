// the niche below the plaza: in from above over the mushroom on the stump, out again with a dodge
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
G.init(Z.makeLevel());
G.lampLit = 1;
G.foes = [];
const I0 = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
const p = G.player;
const run = (n, f) => {
  for (let i = 0; i < n; i++) {
    G.foes = [];
    G.step({ ...I0, ...(f ? f(i) : {}) }, Z.DT);
  }
};
let bad = 0;
const ok = (n, c) => {
  console.log((c ? 'ok   ' : 'FAIL ') + n);
  if (!c) bad++;
};
for (const x of [76.1, 76.5, 76.9]) {
  p.hp = 100;
  p.dead = 0;
  p.act = 'idle';
  p.place(x, 80.4, 0, 1.57);
  let b = 0,
    in_ = 0;
  run(280, () => {
    if (p.vz > 5 && p.z < -6) b = 1;
    if (p.y < 81.9 && p.z < -11.5) in_ = 1;
    return { mag: in_ ? 0 : 1, ang: b ? -1.57 : 1.57 };
  });
  ok(
    'hop from the plaza edge at x ' + x + ' → niche (' + [p.x, p.y, p.z].map((v) => v.toFixed(1)) + ') hp ' + p.hp,
    in_ && !p.dead && p.y < 82 && p.z < -11.5,
  );
}
p.place(75.6, 80.9, -12, 1.57);
run(5);
run(1, () => ({ mag: 1, ang: 1.57, dash: 1 }));
run(40, () => ({ mag: 1, ang: 1.57 }));
ok('and out with a dodge (' + [p.x, p.y, p.z].map((v) => v.toFixed(1)) + ')', !p.dead && p.y > 83.9 && p.z > -12.5);
p.hp = 100;
p.dead = 0;
p.act = 'idle';
p.place(76.5, 85, -12, -1.57);
run(5);
let got = 0;
run(200, (i) => {
  if (p.y < 82.95 && p.z > -12.6) got = 1;
  return { mag: 1, ang: -1.57, dash: i % 30 === 0 ? 1 : 0 };
});
ok('not from below, out of the mud (' + [p.x, p.y, p.z].map((v) => v.toFixed(1)) + ')', !got);
process.exit(bad ? 1 : 0);
