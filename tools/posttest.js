// lanterns: lighting, healing, refusal while chased, saving, loading, the plaza's own ones; the slice of the well ride
process.argv[2] = '0';
const B = require('./bot.js');
const { Z, G, I0 } = B;
G.spawnFoes = G._spawn || G.spawnFoes;
let saved = null;
G.onSave = (s) => {
  saved = JSON.parse(JSON.stringify(s));
};
G.init(Z.makeLevel());
G.foes = [];
const p = () => G.player;
const T = (I = {}, n = 1) => {
  for (let i = 0; i < n; i++) G.step({ ...I0, ...I }, Z.DT);
};
let bad = 0;
const ok = (c, m) => {
  if (!c) {
    bad++;
    console.log('FAIL', m);
  }
};
for (const o of G.objs.filter((o) => o.t === 'post' && o.flag)) {
  p().place(o.x, o.y + 0.9, o.z, -1.57);
  let g = G.groundAt(p().x, p().y, p().z + 0.3, 0.3);
  if (Math.abs(g - o.z) > 0.3) {
    p().place(o.x + 0.9, o.y, o.z, 3.14);
    g = G.groundAt(p().x, p().y, p().z + 0.3, 0.3);
  }
  T({}, 3);
  p().hp = 20;
  G.foes = [];
  ok(
    G.prompt && G.prompt.o === o,
    'no prompt at ' + o.id + ' ' + [o.x, o.y, o.z] + ' ground ' + g + ' prompt ' + (G.prompt && G.prompt.label),
  );
  T({ use: 1 });
  T({}, 70);
  ok(o.on, 'not lit ' + o.id);
  ok(p().hp === p().hpMax, 'not healed ' + o.id + ' ' + p().hp);
  ok(p().act === 'idle', 'act ' + p().act);
  T({}, 4);
  ok(!G.prompt || G.prompt.o !== o, 'prompt stays ' + o.id);
}
G.save();
ok(
  Object.keys(saved.flags).filter((k) => /^t\d+$/.test(k)).length === G.L.nPost,
  'flags saved ' + JSON.stringify(saved.flags),
);
G.init(Z.makeLevel(), saved);
ok(G.objs.filter((o) => o.t === 'post' && o.flag && o.on).length === G.L.nPost, 'restored lit');
ok(G.objs.filter((o) => o.auto && o.on).length === 0, 'plaza ones must be dark');
saved.flags.s1 = saved.flags.s5 = 1;
G.init(Z.makeLevel(), saved);
ok(G.ob.a_s1.on && G.ob.a_s5.on && !G.ob.a_s2.on, 'plaza ones follow the flags');
ok(G.flags.s5open, 'daylight flag');
// chased
G.init(Z.makeLevel());
p().place(44.3, 74.3, 0, 3.14);
T({}, 2);
const f = G.foes.find((f) => f.id === 'first');
f.alert = 1;
f.st = 'chase';
f.x = 46.6;
f.y = 74.4;
T({}, 1);
p().x = 43.9;
T({ use: 1 });
ok(!G.ob.t1.on, 'must be refused while chased');
// well ride
G.init(Z.makeLevel());
G.foes = [];
for (const k of ['s1', 's2', 's2lid']) G.flags[k] = 1;
G.lampLit = 1;
G.applyFlags();
G.foes = [];
p().place(82.5, 66.5, 0, 0);
T({}, 5);
T({ use: 1 });
let n = 0;
while (G.ob.well.mov && n++ < 900) T();
ok(!G.slice, 'slice left after the ride down');
T({}, 20);
ok(Math.abs(p().z + 12) < 0.1, 'down ' + p().z);
T({ use: 1 });
n = 0;
while (G.ob.well.mov && n++ < 900) T();
ok(Math.abs(p().z) < 0.1, 'up ' + p().z);
T({}, 240);
ok(!G.slice, 'slice left after the ride up');
T({ use: 1 });
n = 0;
while (G.ob.well.mov && n++ < 900 && !(G.region && G.region.name === 'fallcave'))
  T(p().z < -2 ? { mag: 1, ang: 0 } : {});
T({ mag: 1, ang: 0 }, 20);
ok(
  !G.slice && G.region && G.region.name === 'fallcave',
  'window ' + (G.region && G.region.name) + ' slice ' + !!G.slice + ' z ' + p().z,
);
// hub view
G.init(Z.makeLevel());
G.foes = [];
p().place(57, 67.5, 1.1, 0);
T({ mag: 1, ang: 0 }, 45);
let seen = 0;
for (let i = 0; i < 300; i++) {
  T();
  if (G.camTo) seen++;
}
ok(seen > 100 && !G.camTo, 'hub shot ' + seen);
console.log(bad ? bad + ' failures' : 'posts ok');
