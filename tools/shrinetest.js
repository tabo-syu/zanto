// from the foot of the scaffold behind the waterfall up into the shrine beside the lantern. node tools/shrinetest.js [ROOT]
const root = process.argv[2] || require('path').join(__dirname, '..');
process.argv[2] = '0';
const B = require(root + '/tools/bot.js');
const { Z, G, I0, go, push, climb, wait, pos, S, Nn } = B;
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
  G.god = 1;
  G.lampLit = 1;
};
start();
p().place(84.6, 79.6, 0, -1.57);
T({}, 4);
ok(G.prompt && G.prompt.label === '調べる', 'outside: ' + (G.prompt && G.prompt.label));
T({ use: 1 });
T({ mag: 1, ang: -1.57 }, 60);
ok(!G.flags.shrine && p().y > 78.9 && /かんぬき/.test(says.join()), 'barred from the plaza: ' + says.pop());
let n0 = B.ticks;
p().place(98.5, 90.6, -12, 3.14);
go(93.5, 82.6, -12);
push(Nn, 12);
climb(true, -6);
ok(
  G.region && G.region.name === 'fallcave',
  'in the hidden cave ' + pos() + ' after ' + ((B.ticks - n0) / 60).toFixed(1) + ' s',
);
go(84.5, 76.6, -6);
push(Nn, 8);
climb(true, 0);
ok(G.region && G.region.name === 'shrine', 'in the shrine ' + pos());
go(85.4, 77.4, 0);
wait(3);
ok(G.prompt && /かんぬき/.test(G.prompt.label), 'prompt ' + (G.prompt && G.prompt.label));
T({ use: 1 });
let k = 0;
while ((G.lock || G.seq) && k++ < 400) wait(1);
ok(!!G.flags.shrine, 'door open');
go(74.5, 68, 0);
ok(true, 'at the lantern ' + pos() + ' ' + ((B.ticks - n0) / 60).toFixed(1) + ' s after the foot of the scaffold');
let sv = null;
G.onSave = (s) => (sv = JSON.parse(JSON.stringify(s)));
G.save();
G.init(Z.makeLevel(), sv);
G.foes = [];
p().place(85.5, 79.7, 0, -1.57);
T({ mag: 1, ang: -1.57 }, 40);
ok(p().y < 78.5 && p().z > -0.3, 'open after loading ' + pos());
// the way down again, and out through the water
go(84.5, 75.6, 0);
push(S, 16);
climb(false, -6);
go(93.5, 80.4, -6);
push(S, 16);
climb(false, -12);
ok(Math.abs(p().z + 12) < 0.3, 'down again in the gorge ' + pos());
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
