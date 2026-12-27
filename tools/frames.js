// what the hands feel: frame data measured in the running game. node tools/frames.js
const load = require('./load');
const Z = load([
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
const G = Z.G,
  DT = Z.DT,
  PC = Z.PC;
const I0 = () => ({ mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 });
const fresh = (has = {}, x = 70, y = 75, z = 0) => {
  G.init(Z.makeLevel());
  G.foes = [];
  G.lampLit = 1;
  G.player.has = { ...has };
  G.player.place(x, y, z, 0);
  G.lock = 0;
  G.grace = 0;
  for (let i = 0; i < 20; i++) G.step(I0(), DT);
  return G.player;
};
const step = (n, f) => {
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
const fr = (t) => Math.round(t / DT) + 'f';
// cuts: tick of the first hit, tick at which a dodge / next cut / walking at full speed is possible again
{
  const p = fresh();
  const t = {};
  let n = 0;
  step(1, (I) => {
    I.atk = 1;
  });
  while (p.act === 'atk' && n < 100) {
    n++;
    if (p.swung && t.hit === undefined) t.hit = n;
    step(1);
  }
  t.end = n;
  const T = (k) => {
    const q = fresh();
    step(1, (I) => {
      I.atk = 1;
    });
    let m = 0;
    while (m < 60) {
      m++;
      const a = q.act;
      step(1, (I) => {
        I[k] = 1;
        I.mag = 1;
      });
      if (k === 'dash' ? q.act === 'dash' : q.act === 'atk' && q.combo === 1) return m;
    }
    return 99;
  };
  console.log(
    'cut 1: strikes at',
    t.hit,
    'f, dodge from',
    T('dash'),
    'f, next cut from',
    T('atk'),
    'f, over at',
    t.end,
    'f',
  );
}
{
  const p = fresh();
  let hits = [],
    n = 0;
  const f = foe('golem', 71.9, 75, 0, Math.PI);
  f.st = 'chase';
  f.fake = 0;
  f.hp = f.hpMax = 9999;
  f.armor = 0;
  f.step = () => {};
  const h0 = f.hurt.bind(f);
  f.hurt = (...a) => {
    hits.push([n, Math.round(a[0]), p.combo]);
    return h0(...a);
  };
  let t0 = G.realT;
  while (n < 100) {
    step(1, (I) => {
      I.atk = 1;
      I.aim = 0;
    });
    n++;
    if (p.st <= 0) break;
  }
  console.log('mashing on a target: hits [tick,damage,combo]', JSON.stringify(hits), 'bar empty at tick', n);
}
{
  const p = fresh();
  let n = 0;
  step(1, (I) => {
    I.dash = 1;
    I.mag = 1;
  });
  let x0 = p.x;
  while (p.act === 'dash') {
    step(1, (I) => {
      I.mag = 1;
    });
    n++;
  }
  console.log(
    'dodge: ',
    n,
    'f long,',
    (p.x - x0).toFixed(2),
    'tiles, untouchable for',
    fr(PC.dashI),
    ', next dodge after',
    fr(PC.dashT + 0.066),
  );
}
{
  const p = fresh();
  let n = 0;
  step(1, (I) => {
    I.atk = 1;
    I.atkHeld = 1;
  });
  while (p.act !== 'charge' && n < 100) {
    step(1, (I) => {
      I.atkHeld = 1;
    });
    n++;
  }
  const a = n;
  while (p.chg < 1 && n < 200) {
    step(1, (I) => {
      I.atkHeld = 1;
    });
    n++;
  }
  const b = n;
  while (!(p.act === 'heavy' && p.swung) && n < 200) {
    step(1);
    n++;
  }
  const c = n;
  while (p.act === 'heavy') {
    step(1);
    n++;
  }
  console.log(
    'charge from a button press: cut first, charge begins',
    a,
    'f, full at',
    b,
    'f, blow at',
    c,
    'f, over at',
    n,
    'f, stamina',
    Math.round(p.st),
  );
}
// last-moment window
{
  let from = null,
    to = null,
    good = [];
  for (let k = -14; k <= 4; k++) {
    const p = fresh();
    let r = null;
    const D = 20;
    for (let i = 0; i < 60; i++) {
      const I = I0();
      if (i === D + k) {
        I.dash = 1;
        I.mag = 1;
      }
      if (i === D) {
        const h = p.hp,
          s = p.sharp;
        p.hurt(10, 0, {});
        r = p.hp < h ? 'hit' : p.sharp > 0 ? 'last moment' : 'dodged';
      }
      G.step(I, DT);
    }
    good.push(k + ':' + r);
  }
  console.log('dodge pressed k ticks before the blow:', good.join(' '));
}
// how long does the sharp edge last in a chain
{
  const p = fresh();
  const f = foe('golem', 71.9, 75, 0, Math.PI);
  f.st = 'chase';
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
  let n = 0;
  while (n < 110) {
    step(1, (I) => {
      I.atk = 1;
      I.aim = 0;
    });
    n++;
  }
  console.log('cuts after a last-moment dodge:', ds.join(' '));
}
// a press during being hurt
{
  const p = fresh();
  p.hurt(5, 0, {});
  let n = 0;
  step(2);
  step(1, (I) => {
    I.atk = 1;
  });
  let t = 3;
  while (p.act === 'hurt') {
    step(1);
    t++;
  }
  step(1);
  console.log('attack pressed 3 f into being hurt comes out', t, 'f later as', p.act);
}
// blow at the head of the boss while it lies on the ground
{
  const p = fresh();
  const b = (G.foes[0] = Z.makeFoe(G.L.enemies.find((e) => e.type === 'boss')));
  G.bossOn = 1;
  G.boss = b;
  b.st = 'peck';
  b.sub = 2;
  b.t = 0.5;
  b.x = 74.5;
  b.y = 39;
  b.dir = 0;
  b.hitDone = 1;
  p.place(78.9, 40.6, 18, -Math.PI / 2);
  p.inv = 9;
  const h = b.hp;
  let d = 9;
  for (let i = 0; i < 40; i++) {
    const I = I0();
    I.aim = -Math.PI / 2;
    if (i === 14) I.atk = 1;
    G.step(I, DT);
    const e = b.neck[8];
    if (i === 16) d = [Math.hypot(e.x - p.x, e.y - p.y).toFixed(2), (e.z - 18).toFixed(2), b.st, b.t.toFixed(2)];
  }
  console.log('cutting at the head on the ground: head is', d.join(' '), 'tiles/height away, damage done', h - b.hp);
}
