// rules of the fight, each tried out in the running simulation. node tools/combattest.js [ROOT]
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const root = process.argv[2] || path.join(__dirname, '..');
const ctx = vm.createContext({
  console,
  Math,
  performance,
  setTimeout,
  clearTimeout,
  Uint8Array,
  Uint32Array,
  Float32Array,
  Uint16Array,
  Int8Array,
  Int16Array,
  Map,
  Set,
});
for (const f of [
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
])
  vm.runInContext(fs.readFileSync(path.join(root, 'js', f), 'utf8'), ctx, { filename: f });
const Z = vm.runInContext('Z', ctx),
  G = Z.G,
  DT = Z.DT;
const I0 = () => ({ mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 });
let bad = 0;
const ok = (tag, c, d = '') => {
  console.log((c ? 'ok   ' : 'FAIL ') + tag.padEnd(10) + d);
  if (!c) bad++;
};
const run = (n, f) => {
  for (let i = 0; i < n; i++) {
    const I = I0();
    f && f(I, i);
    G.step(I, DT);
  }
};
const fresh = (has = {}, x = 70, y = 75, z = 0, d = 0) => {
  G.init(Z.makeLevel());
  G.foes = [];
  G.waves = [];
  G.lampLit = 1;
  G.seen = { breath: 1, mud: 1 };
  G.player.has = { ...has };
  G.player.place(x, y, z, d);
  G.god = 0;
  G.lock = 0;
  G.grace = 0;
  G.slow = G.stop = G.hush = 0;
  run(8);
  return G.player;
};
const foe = (type, x, y, z, dir, o = {}) => {
  const f = Z.makeFoe({ type, x, y, z, dir, ...o });
  f.alert = 1;
  f.st = 'chase';
  f.cd = 9;
  G.foes.push(f);
  return f;
};
const boss = (st, x, y, dir, o = {}) => {
  const b = Z.makeFoe(G.L.enemies.find((e) => e.type === 'boss'));
  G.foes = [b];
  G.boss = b;
  G.bossOn = 1;
  b.alert = 1;
  b.st = st;
  b.t = 0;
  b.sub = 0;
  b.x = x;
  b.y = y;
  b.z = 18;
  b.dir = dir;
  for (const q of b.feet) {
    q.x = x;
    q.y = y;
    q.t = 1;
  }
  Object.assign(b, o);
  return b;
};
{
  const g = () =>
    [
      [14.5, 46.5, 6],
      [14.5, 47.5, 5.8],
      [14.5, 54.5, 3.4],
      [14.5, 55.5, 3.1],
    ].map(([x, y, z]) => G.groundAt(x, y, z));
  fresh();
  const a = g();
  const p = fresh({}, 16.2, 46.8, 5.8, Math.PI);
  run(1, (I) => {
    I.dash = 1;
    I.mag = 1;
    I.ang = Math.PI;
  });
  run(40);
  ok(
    'alcoves',
    a.every((v) => v > 2) && !p.air && p.z > 5,
    'floors ' +
      a.map((v) => (v < -90 ? 'none' : v.toFixed(2))).join(' ') +
      '; after a dodge into the upper one the hero stands at z ' +
      p.z.toFixed(1),
  );
}
{
  const p = fresh({}, 78.9, 40.6, 18, -Math.PI / 2);
  const b = boss('peck', 74.5, 39, 0, { sub: 2, t: 0.5, hitDone: 1 });
  p.inv = 9;
  const h = b.hp;
  run(30, (I, i) => {
    I.aim = -Math.PI / 2;
    if (i === 14) I.atk = 1;
  });
  ok('head', h - b.hp === 25, 'a cut (20) at the head on the ground does ' + (h - b.hp));
}
{
  const p = fresh({}, 78.4, 43.2, 18, -Math.PI / 2);
  const b = boss('stalk', 74.5, 40, 1.2, { cd: 9 });
  const h = b.hp;
  run(10, (I, i) => {
    I.aim = 2.6;
    if (i === 2) I.atk = 1;
  });
  ok('head up', h === b.hp, 'the head up in the air is out of reach');
}
{
  let r = [];
  for (const [x, y] of [
    [74.5, 48.2],
    [79.5, 41],
  ]) {
    const p = fresh({}, x, y, 18, 0);
    boss('stalk', 74.5, 40.6, 1.57, { cd: 9 });
    G.waves.push({ x: 74.5, y: 40.6, z: 18, r: 1.2, v: 7.2, max: 9.5, dmg: 20 });
    run(90, () => {
      p.x = x;
      p.y = y;
    });
    r.push(p.hp);
  }
  ok(
    'lampcover',
    r[0] === 100 && r[1] === 100 - Math.round(20 * Z.PC.blow),
    'ring: hp behind the lamp ' + r[0] + ', in the open ' + r[1],
  );
}
{
  let r = [];
  for (const [x, y] of [
    [74.5, 48.0],
    [77.6, 45.4],
  ]) {
    const p = fresh({}, x, y, 18, 0);
    const b = boss('breath', 74.5, 42.2, 1.2, { ph2: 1, side: 1, cd: 9 });
    run(150, () => {
      p.x = x;
      p.y = y;
      b.x = 74.5;
      b.y = 42.2;
    });
    r.push(p.hp);
  }
  ok('lampcover', r[0] === 100 && r[1] < 100, 'flame: hp behind the lamp ' + r[0] + ', beside it ' + r[1]);
}
{
  const p = fresh({}, 74.5, 43, 18, 0);
  const b = boss('stalk', 74.5, 40.2, 1.57, { cd: 9 });
  b.hp = b.hpMax * 0.5;
  p.st = -15;
  p.stDelay = 0.9;
  let t = 0,
    can = null,
    hit = null;
  for (let i = 0; i < 120; i++) {
    run(1);
    if (can === null && p.st > 0) can = i * DT;
    if (hit === null && p.hp < 100) hit = i * DT;
  }
  ok(
    'rage',
    hit !== null && can !== null && can < hit - 0.25,
    'bar emptied as the bird screams: a dodge is possible after ' +
      can.toFixed(2) +
      ' s, the ring arrives after ' +
      hit.toFixed(2) +
      ' s',
  );
}
{
  const L = [];
  for (const [t, k, w] of [
    ['soldier', 0, 1],
    ['soldier', 0, 1.65],
    ['soldier', 1, 1],
    ['shield', 0, 1],
    ['watch', 0, 1],
    ['watch', 2, 1],
    ['golem', 0, 1],
  ]) {
    const p = fresh();
    const f = foe(t, 72.4, 75, 0, Math.PI);
    if (t === 'golem') {
      f.fake = 0;
      f.rise = 1;
    }
    f.windK = w;
    f.begin(Z.FA[t][k]);
    p.inv = 99;
    let g = null,
      n = 0;
    while (f.st === 'wind' && n++ < 200) {
      run(1);
      if (f.gl && g === null) g = G.time;
    }
    L.push(+(G.time - g).toFixed(2));
  }
  ok('glint', Math.max(...L) - Math.min(...L) < 0.03, 's before the blow: ' + L.join(' '));
}
{
  let n = 0,
    h = 0,
    w = [];
  for (let s = 0; s < 300; s++) {
    if (s % 60 === 0) {
      fresh();
    }
    G.foes = [];
    G.tokens = 0;
    G.lastStrike = 0;
    const p = G.player;
    p.place(70, 75, 0, 0);
    p.inv = 9;
    const f = foe('soldier', 72.2, 75, 0, Math.PI);
    f.cd = 0;
    run(2);
    if (f.st === 'wind' && f.atk.k === 0) {
      n++;
      w.push(f.wt);
      if (f.wt > 0.85) h++;
    }
  }
  ok(
    'held',
    h / n > 0.18 && h / n < 0.4,
    Math.round((100 * h) / n) +
      ' % of ' +
      n +
      ' overhead blows are held for ' +
      Math.max(...w).toFixed(2) +
      ' s, the rest ' +
      Math.min(...w).toFixed(2) +
      ' s',
  );
}
{
  const L = [];
  for (const w of [1, 1.65]) {
    let last = 0;
    for (let k = 1; k < 50; k++) {
      const p = fresh();
      const f = foe('soldier', 72, 75, 0, Math.PI);
      f.hp = f.hpMax = 999;
      f.windK = w;
      f.begin(Z.FA.soldier[0]);
      f.t = k * DT;
      f.hurt(20, 0, { kind: 'atk', push: 6 });
      if (f.st === 'stun') last = k * DT;
    }
    L.push(+last.toFixed(2));
  }
  ok(
    'armup',
    L.every((v) => v > 0.15 && v <= 0.21),
    'a light cut stops a normal / held blow in its first ' + L.join(' / ') + ' s',
  );
}
{
  const p = fresh();
  const f = foe('golem', 71.9, 75, 0, Math.PI);
  f.hp = f.hpMax = 9999;
  f.armor = 0;
  f.step = () => {};
  const ds = [];
  const h0 = f.hurt.bind(f);
  f.hurt = (d, ...a) => {
    ds.push(Math.round(d));
    return h0(d, ...a);
  };
  p.sharp = 0.9;
  p.st = 300;
  run(80, (I) => {
    I.atk = 1;
    I.aim = 0;
  });
  let win = 0;
  for (let k = 1; k < 12; k++) {
    const q = fresh();
    run(1, (I) => {
      I.dash = 1;
      I.mag = 1;
    });
    run(k - 1);
    q.hurt(10, 0, {});
    if (q.sharp > 0) win++;
  }
  ok(
    'deep',
    ds[0] === 44 && ds[1] === 20 && win === 8,
    'cuts after a last-moment dodge ' + ds.slice(0, 4).join(' ') + '; the last moment is ' + win + ' of 11 frames',
  );
}
{
  const r = [];
  for (const al of [1, 0]) {
    const p = fresh();
    const f = foe('soldier', 70, 70, 0, 0, { still: 1 });
    if (!al) {
      f.alert = 0;
      f.st = 'idle';
      f.dir = -Math.PI / 2;
    }
    const h = f.hp;
    run(1, (I) => {
      I.shoot = 1;
    });
    run(30);
    r.push(h - f.hp);
  }
  ok(
    'aim',
    r[0] === 13 && r[1] === 0,
    'standing still, facing away: ' + r[0] + ' damage to one who is after you, ' + r[1] + ' to one who is not',
  );
}
ok('breath', /UI\.br = damp/.test(fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8')), 'drawn by ui.js (see film)');
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
