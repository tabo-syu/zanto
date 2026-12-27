// the four things, their price, and the rules that came with them. node tools/itemtest.js
const load = require('./load');
const FILES = [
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
];
const Z = load(FILES),
  G = Z.G,
  DT = Z.DT,
  PC = Z.PC;
let snd = [];
const I0 = () => ({ mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 });
let bad = 0;
const ok = (n, c, d = '') => {
  console.log((c ? 'ok   ' : 'FAIL ') + n + (d !== '' ? '  ' + d : ''));
  if (!c) bad++;
};
const fresh = (has = {}, x = 43, y = 66.8, z = 2, keep) => {
  G.init(Z.makeLevel());
  G.sfx = (n) => snd.push(n);
  if (!keep) G.foes = [];
  G.lampLit = 1;
  G.player.has = { ...has };
  G.player.place(x, y, z, 0);
  G.god = 0;
  G.lock = 0;
  G.grace = 0;
  snd = [];
  run(8);
  return G.player;
};
const run = (n, f) => {
  for (let i = 0; i < n; i++) {
    const I = I0();
    f && f(I, i);
    G.step(I, DT);
  }
};
const foe = (type, x, y, z, dir, o = {}) => {
  const f = Z.makeFoe({ type, x, y, z, dir, ...o });
  G.foes.push(f);
  return f;
};
{
  const p = fresh();
  p.hp = 5;
  let n = 0;
  run(1, (I) => {
    I.heal = 1;
  });
  while (p.act !== 'heal' && n++ < 20) run(1);
  n = 0;
  while (p.act === 'heal' && n < 200) {
    run(1);
    n++;
  }
  ok('heal', p.hp === 55 && Math.abs(n * DT - 1) < 0.08, 'hp ' + p.hp + ' in ' + (n * DT).toFixed(2) + 's');
}
// flint: reaches, startles, hardly hurts; lights a lamp; burns creepers and who hides behind them comes out
{
  const p = fresh({ flint: 1 }, 40, 66.8, 2);
  const f = foe('soldier', 45.4, 66.8, 2, 0, { still: 1 }),
    h = f.hp;
  let st = 0;
  run(120, (I, i) => {
    I.atkHeld = i < 62 ? 1 : 0;
    if (!i) I.atk = 1;
    I.aim = 0;
    if (f.st === 'stun') st = 1;
  });
  ok('flint', f.hp < h && h - f.hp < 16 && st, 'foe ' + h + ' -> ' + f.hp.toFixed(0) + (st ? ' starts back' : ''));
}
{
  const p = fresh({ flint: 1 }, 31.4, 65.3, 2);
  const o = G.objs.find((q) => q.id === 't2');
  p.hp = 40;
  run(140, (I, i) => {
    I.atkHeld = i < 62 ? 1 : 0;
    if (!i) I.atk = 1;
    I.aim = 0;
  });
  ok('flint lights a lamp from afar', o.on === 1, 't2 at ' + o.x + ',' + o.y + ' hp ' + p.hp);
}
for (const has of [{}, { flint: 1 }]) {
  const p = fresh(has, 41, 49.6, 2);
  const v = G.ob.v_yard;
  run(200, (I, i) => {
    I.atkHeld = i < 62 ? 1 : 0;
    if (!i) I.atk = 1;
    I.aim = -Math.PI / 2;
  });
  const amb = G.foes.find((f) => f.d.after === 'v_yard');
  ok(
    'creepers ' + Object.keys(has),
    has.flint ? v.sp.ghost && !!amb : !v.sp.ghost && !amb,
    'open ' + !!v.sp.ghost + ' ambusher ' + (amb ? amb.st : '-'),
  );
}
// mirror: only the first instant
for (const [has, at] of [
  [{}, 0.03],
  [{ mirror: 1 }, 0.03],
  [{ mirror: 1 }, 0.12],
]) {
  const p = fresh(has, 43, 66.8, 2);
  const f = foe('archer', 52, 66.8, 2, Math.PI, {});
  f.cd = 99;
  const s = {
    k: 'arrow',
    x: p.x + 0.36,
    y: p.y,
    z: p.z + 0.8,
    vx: -18,
    vy: 0,
    vz: 0,
    r: 0.12,
    life: 1.9,
    dmg: 26,
    by: f,
    t: 0,
  };
  run(1, (I) => {
    I.dash = 1;
    I.mag = 1;
    I.ang = Math.PI / 2;
  });
  while (p.at < at) run(1);
  s.x = p.x + 0.3;
  s.y = p.y;
  G.shots.push(s);
  run(1);
  ok(
    'mirror ' + JSON.stringify(has) + ' ' + at + 's after the start',
    !!(has.mirror && at < PC.turn) === !!s.refl,
    'turned ' + !!s.refl + ' hp ' + p.hp,
  );
}
// the husk's lantern
{
  const p = fresh({ mask: 1 }, 36, 66.8, 2);
  const f = foe('soldier', 43, 66.6, 2, Math.PI, { still: 1 });
  run(260, (I) => {
    I.mag = 1;
    I.ang = 0;
  });
  const a = f.alert,
    h = p.hp;
  fresh({ mask: 1 }, 36, 66.8, 2);
  const q = G.player,
    g = foe('soldier', 43, 66.6, 2, Math.PI, { still: 1 });
  G.wear(1);
  const x0 = q.x;
  let near = 9;
  run(300, (I) => {
    I.mag = 1;
    I.ang = q.x > 42 && q.x < 44 ? 0.12 : 0;
    near = Math.min(near, Math.hypot(q.x - g.x, q.y - g.y));
  });
  ok(
    'lantern on the neck',
    a === 1 && !g.alert && q.hp < 88 && q.hp > 80,
    'seen without ' +
      a +
      '; with: passed at ' +
      near.toFixed(1) +
      ', ' +
      (q.x - x0).toFixed(1) +
      ' tiles, hp ' +
      q.hp.toFixed(0),
  );
  const w = foe('watch', q.x + 4, q.y, 2, Math.PI, {});
  run(60);
  ok('  the night watch is not fooled', w.alert === 1);
  q.hp = 100;
  G.foes = [];
  run(1, (I) => {
    I.atk = 1;
  });
  run(3);
  ok('  any button takes it off', !q.mask && q.act !== 'atk');
  G.wear(1);
  q.hp = 2;
  run(80);
  ok('  worn too long it kills', q.dead && q.why === 'mask');
}
// the ember
{
  const p = fresh({ ember: 1 }, 46.5, 98, -12);
  p.sparks = 777;
  p.hp = 33;
  G.goHome();
  run(40);
  const mid = p.act;
  run(90);
  ok(
    'ember',
    mid === 'home' &&
      Math.hypot(p.x - G.L.lamp.x, p.y - G.L.lamp.y) < 2 &&
      p.sparks === 777 &&
      G.ember === 2 &&
      p.hp === 33,
    'at ' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' sparks ' + p.sparks + ' left ' + G.ember,
  );
  p.place(46.5, 98, -12);
  G.goHome();
  run(20);
  p.inv = 0;
  p.hurt(10, 0, {});
  run(120);
  ok('  a blow ends it', p.y > 90 && G.ember === 2);
  G.ember = 0;
  p.set('idle');
  G.goHome();
  run(120);
  ok('  none left', p.y > 90 && !!G.canHome());
  G.ember = 2;
  const s = JSON.parse(JSON.stringify(G.save()));
  G.init(Z.makeLevel(), s);
  ok('  saved', G.ember === 2);
  G.init(Z.makeLevel(), Z.G.nextLoop(s));
  ok('  three again on the next journey', G.ember === 3);
}
// being hit
{
  const p = fresh({});
  p.hurt(20, 0, { push: 6 });
  let n = 0;
  while (p.act === 'hurt' && n < 200) {
    run(1);
    n++;
  }
  const a = n * DT;
  p.inv = 0;
  p.hurt(20, 0, { push: 9 });
  n = 0;
  while (p.act === 'hurt' && n < 200) {
    run(1);
    n++;
  }
  ok(
    'stagger / thrown down',
    Math.abs(a - 0.1 - PC.flinch.t) < 0.05 && Math.abs(n * DT - 0.1 - PC.down.t) < 0.05,
    (a - 0.1).toFixed(2) + ' s / ' + (n * DT - 0.1).toFixed(2) + ' s',
  );
}
// the false lantern
{
  const p = fresh({}, 70.5, 66.2, -12, 1);
  G.foes = G.foes.filter((f) => f.id === 'golem');
  const f = G.foes[0];
  run(200, (I, i) => {
    I.mag = i < 100 ? 1 : 0;
    I.ang = i < 50 ? 0 : Math.PI;
  });
  ok('false lantern: walking round it', f.st === 'sit');
  p.place(70.5, 66, -12, -1.57);
  run(4);
  const l = G.prompt && G.prompt.label;
  run(1, (I) => {
    I.use = 1;
  });
  run(70);
  ok('  sitting down', l === '休む' && p.hp < 50 && p.hp > 0 && f.st !== 'sit', 'label ' + l + ' hp ' + p.hp);
  const q = fresh({}, 70.5, 66, -12, 1);
  G.foes = G.foes.filter((f) => f.id === 'golem');
  const g = G.foes[0];
  run(2, (I) => {
    I.atk = 1;
    I.aim = -1.57;
  });
  run(20);
  ok('  striking first', g.st === 'rising' && g.armor < 0.6 && q.hp === 100, g.st + ' armour ' + g.armor.toFixed(2));
}
// memories: all there, each plays, pays, is saved, and the lantern is left behind
{
  const p = fresh();
  G.flags.dead_watch1 = G.flags.dead_golem = G.flags.dead_watch2 = G.flags.drain = 1;
  G.applyFlags();
  G.memOf = null;
  const M = G.items.filter((i) => i.kind === 'mem');
  let n = 0;
  const no = [];
  for (const i of M) {
    G.foes = [];
    p.set('idle');
    p.air = 0;
    p.hp = 100;
    let got = 0;
    for (const [dx, dy] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [-1, 0],
      [0, -1],
    ]) {
      const g = G.groundAt(i.x + dx, i.y + dy, i.z, 0.5);
      if (Math.abs(g - i.z) > 0.5 || G.geo.solid3(i.x + dx, i.y + dy, i.z + 0.4, i.z + 1.2)) continue;
      p.place(i.x + dx, i.y + dy, g, 0);
      run(3);
      if (i.got) {
        got = 1;
        break;
      }
    }
    if (!got) no.push(i.id);
    else n++;
    run(420);
  }
  ok('memories', n === 14 && !no.length, n + ' of ' + M.length + (no.length ? ' missing ' + no : ''));
  ok('  the lantern lies there after the eleventh', !!G.flags.rem_m11);
  p.place(96, 69.8, 4, 0);
  run(5);
  ok('  and can be taken', !!p.has.mask, 'sparks ' + p.sparks);
  const s = JSON.parse(JSON.stringify(G.save()));
  G.init(Z.makeLevel(), s);
  ok('  saved', G.memN()[0] === 14 && G.player.has.mask);
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
