// down over the brink, through the graves of the lanterns, up the long ladder into the lit house and out of its door. node tools/gravetest.js [ROOT]
const root = process.argv[2] || require('path').join(__dirname, '..');
process.argv[2] = '0';
const B = require(root + '/tools/bot.js');
const { Z, G, I0, go, push, climb, wait, pos } = B;
const p = () => G.player;
let bad = 0;
const ok = (c, m) => {
  console.log((c ? 'ok   ' : 'FAIL ') + m);
  if (!c) bad++;
};
const says = [];
G.say = (s) => says.push(s);
const T = (I = {}, n = 1) => {
  for (let i = 0; i < n; i++) G.step({ ...I0, ...I }, Z.DT);
};
const start = () => {
  G.init(Z.makeLevel());
  G.foes = [];
  G.spawnFoes = () => {};
  G.god = 0;
  G.lampLit = 1;
  says.length = 0;
};
const S = 1.5708,
  N = -1.5708;
start();
const t0 = () => G.stats.time;
p().place(43, 66, 2, N);
T({}, 4);
ok(G.prompt && G.prompt.label === '調べる', 'house from the street: ' + (G.prompt && G.prompt.label));
T({ use: 1 });
T({ mag: 1, ang: N }, 40);
ok(!G.flags.house && p().y > 64.8 && /かんぬき/.test(says.join()), 'barred: ' + says[0]);
p().place(46.5, 96.6, -12, S);
const a = t0();
push(S, 30);
let k = 0;
while (p().act !== 'climb' && k++ < 200) T({ mag: 1, ang: S });
ok(p().act === 'climb', 'takes the ladder at the brink ' + pos());
k = 0;
while ((p().act === 'climb' || p().air) && k++ < 900) T({ mag: 1, ang: S });
T({}, 30);
ok(
  Math.abs(p().z + 20) < 0.1 && p().hp === p().hpMax && !p().dead,
  'lands on the ledge unhurt ' + pos() + ' hp ' + p().hp,
);
push(N, 60);
ok(p().z < -19.9, 'cannot climb back ' + pos());
go(46.5, 97, -20);
ok(G.region && G.region.name === 'grave' && G.zone === 'grave', 'inside: ' + G.zone);
go(46.9, 89, -20);
go(46.9, 76, -20);
go(35, 73.4, -20);
go(27.5, 74, -20);
go(27.5, 69.1, -19.2);
T({}, 5);
ok(p().has.mirror, 'the mirror');
k = 0;
while (G.lock && k++ < 300) T({ use: 1 });
go(25, 65, -20);
go(36, 61.4, -20);
go(39.5, 61.4, -20);
const b = t0();
push(N, 20);
ok(p().act === 'climb', 'the long ladder ' + pos());
let sl = 0,
  mx = 0;
k = 0;
while (p().act === 'climb' && k++ < 2000) {
  T({ mag: 1, ang: N });
  if (G.slice) {
    sl++;
    mx = G.slice.z;
  }
}
ok(
  Math.abs(p().z - 2) < 0.1 && sl > 100 && !G.slice,
  'up in ' +
    (t0() - b).toFixed(1) +
    ' s, cut open for ' +
    (sl / 60).toFixed(1) +
    ' s, up to z ' +
    mx.toFixed(2) +
    ' → ' +
    pos(),
);
ok(G.region && G.region.name === 'house' && G.zone === 'town', 'in the house ' + (G.region && G.region.name));
go(43.6, 63.3, 2);
T({}, 3);
ok(
  (G.prompt && G.prompt.label === 'なでる') || (G.prompt && /かんぬき/.test(G.prompt.label)),
  'prompt ' + (G.prompt && G.prompt.label),
);
p().place(42.9, 63.6, 2, S);
T({}, 4);
ok(G.prompt && /かんぬき/.test(G.prompt.label), 'prompt ' + (G.prompt && G.prompt.label));
T({ use: 1 });
k = 0;
while ((G.lock || G.seq) && k++ < 600) T();
ok(!!G.flags.house, 'door open');
go(43, 66.5, 2);
ok(!G.region && p().y > 65, 'out in the first street ' + pos() + ', ' + (t0() - a).toFixed(0) + ' s after the brink');
go(43, 62.6, 2);
go(39.5, 59.4, 2);
push(S, 16);
ok(p().act === 'climb', 'down again ' + pos());
k = 0;
while (p().act === 'climb' && k++ < 2000) T({ mag: 1, ang: S });
ok(Math.abs(p().z + 20) < 0.1, 'at the bottom ' + pos());
let sv = null;
G.onSave = (s) => (sv = JSON.parse(JSON.stringify(s)));
G.save && G.save();
// the mirror: an arrow and a pot that meet the dodge go back
{
  start();
  p().has = { mirror: 1 };
  G.player.place(70, 70, 0, 0);
  const f = Z.makeFoe({ type: 'archer', x: 78, y: 70, z: 0, dir: Math.PI });
  G.foes = [f];
  f.step = () => {};
  const h = f.hp;
  G.shots.push({ k: 'arrow', x: 72.6, y: 70, z: 0.8, vx: -20, vy: 0, vz: 0, r: 0.12, life: 1.9, dmg: 22, by: f, t: 0 });
  T({ mag: 1, ang: 0, dash: 1 });
  T({ mag: 1, ang: 0 }, 40);
  ok(p().hp === p().hpMax && f.hp < h, 'arrow back: archer ' + h + ' → ' + f.hp.toFixed(0));
}
{
  start();
  p().has = {};
  G.player.place(70, 70, 0, 0);
  const f = Z.makeFoe({ type: 'archer', x: 78, y: 70, z: 0, dir: Math.PI });
  G.foes = [f];
  f.step = () => {};
  const h = f.hp;
  G.shots.push({ k: 'arrow', x: 72.6, y: 70, z: 0.8, vx: -20, vy: 0, vz: 0, r: 0.12, life: 1.9, dmg: 22, by: f, t: 0 });
  T({ mag: 1, ang: 0, dash: 1 });
  T({ mag: 1, ang: 0 }, 40);
  ok(f.hp === h, 'without it the arrow flies on');
}
{
  start();
  p().has = { mirror: 1 };
  G.player.place(70, 70, 0, 0);
  const f = Z.makeFoe({ type: 'thrower', x: 76, y: 70, z: 0, dir: Math.PI });
  G.foes = [f];
  f.step = () => {};
  const h = f.hp;
  f.lob({ dmg: 20 }, p());
  for (let i = 0; i < 60; i++) {
    const s = G.shots[0],
      near = s && !s.mine && Math.hypot(s.x - p().x, s.y - p().y) < 1.6;
    T(near ? { mag: 1, ang: 0, dash: 1 } : {});
  }
  T({}, 80);
  ok(f.hp < h, 'pot back: thrower ' + h + ' → ' + f.hp.toFixed(0) + ', hero ' + p().hp);
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
