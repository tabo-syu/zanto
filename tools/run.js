// full run with enemies. prints per-zone cost. node tools/run.js skill seed
process.argv[4] = process.argv[4] || '';
const Pl = require('./play.js');
const { decide, tick, zone, B, p, rec } = Pl;
const { Z, G } = B;
G.init(Z.makeLevel());
G.god = false;
if (process.env.HAS !== undefined) {
  const h =
    process.env.HAS === 'all'
      ? Object.keys(Z.ITEM).filter((k) => !['spark', 'handle', 'drop'].includes(k))
      : process.env.HAS.split(',').filter(Boolean);
  G.items.push(...h.map((k) => ({ kind: k, x: 0, y: 0, z: -99, id: 't_' + k, got: 1 })));
  G.own();
}
const lv = () => {
  while (G.player.sparks >= G.cost()) {
    const l = G.player.lv;
    G.levelUp(
      typeof process !== 'undefined' && process.env && process.env.LVST
        ? l.st <= l.hp && l.st <= l.at
          ? 'st'
          : l.hp <= l.at
            ? 'hp'
            : 'at'
        : l.hp <= l.at
          ? 'hp'
          : 'at',
    );
  }
};
let deaths = 0;
const say = (s) => {
  if (process.argv[4] === 'v') console.log((G.stats.time | 0) + 's', s);
};
class Dead extends Error {}
const hold = (n) => {
  for (let i = 0; i < n; i++) T({});
};
const T = (I) => {
  tick(I);
  if (p().dead) {
    let n = 0;
    while (p().dead && n++ < 240) tick({});
    rec(G.zone || 'plaza').deaths++;
    deaths++;
    say(
      `died in ${G.zone} at ${p().x.toFixed(0)},${p().y.toFixed(0)},${p().z.toFixed(0)} by ${G.stats.killer || p().why}`,
    );
    G.respawn();
    throw new Dead();
  }
};
const fight = () => {
  let n = 0;
  for (;;) {
    const I = decide();
    if (I === null) return;
    T(I);
    if (++n > 60 * 40) return;
  }
};
// the back yard of the town has no way out on foot but its own barred door
const inYard = () => p().x > 34 && p().x < 50 && p().y > 46 && p().y < 62 && p().z > 1.5 && p().z < 4.5 && !F.court;
const leaveYard = () => {
  yarding = 1;
  try {
    go(34.8, 57.3, 2);
    push(S, 6);
    use();
    hold(20);
  } finally {
    yarding = 0;
  }
};
let yarding = 0;
const go = (tx, ty, tz, o = {}) => {
  if (inYard() && !yarding && p().z < 4 && !B.path(tx, ty, tz)) leaveYard();
  let i = 0,
    P = B.path(tx, ty, tz),
    lx = 0,
    ly = 0,
    st = 0,
    t0 = 0;
  if (!P) throw new Error('nopath ' + B.pos() + ' → ' + [tx, ty, tz]);
  while (i < P.length) {
    const I = o.rush ? dodge() : decide();
    if (I) {
      T(I);
      if (G.frame % 20 === 0) {
        const q = B.path(tx, ty, tz);
        if (q) {
          P = q;
          i = 0;
        }
      }
      continue;
    }
    const n = P[i],
      last = i === P.length - 1,
      gx = last ? tx : n.x + 0.5,
      gy = last ? ty : n.y + 0.5,
      d = Math.hypot(gx - p().x, gy - p().y);
    if (d < (last ? 0.3 : 0.45) || (last && d < 0.8 && st > 0)) {
      i++;
      continue;
    }
    T({ mag: 1, ang: Math.atan2(gy - p().y, gx - p().x) });
    if (++t0 % 30 === 0) {
      if (Math.hypot(p().x - lx, p().y - ly) < 0.12 && !G.lock && p().act !== 'light') {
        st++;
        T({ dash: 1, mag: 1, ang: Math.atan2(gy - p().y, gx - p().x) + (st % 2 ? 0.8 : -0.8) });
        for (let k = 0; k < 12; k++) T({});
        const q = B.path(tx, ty, tz);
        if (q) {
          P = q;
          i = 0;
        }
        if (st > 12) throw new Error('stuck ' + B.pos() + ' → ' + [tx, ty, tz]);
      }
      lx = p().x;
      ly = p().y;
    }
    if (Math.abs((P[Math.max(0, i - 1)] || P[0]).z - p().z) > 2.5) {
      const q = B.path(tx, ty, tz);
      if (!q && p().air) {
        let k = 0;
        while (p().air && k++ < 200) T({});
        return go(tx, ty, tz, o);
      }
      if (!q && inYard() && !yarding) {
        leaveYard();
        return go(tx, ty, tz, o);
      }
      if (!q) throw new Error('fell off ' + B.pos());
      P = q;
      i = 0;
    }
  }
};
const dodge = () => {
  const I = decide();
  return I && (I.dash || I.heal) ? I : null;
};
const use = () => {
  let n = 0;
  while (!G.prompt && n++ < 30) T({});
  T({ use: 1 });
  n = 0;
  while ((G.lock || G.seq || p().act === 'kick') && n++ < 900) T({});
};
const push = (a, n) => {
  for (let i = 0; i < n; i++) T({ mag: 1, ang: a });
};
const dash = (a) => {
  T({ mag: 1, ang: a, dash: 1 });
  for (let i = 0; i < 14; i++) T({ mag: 1, ang: a });
};
const climb = (up, z) => {
  let n = 0;
  while ((Math.abs(p().z - z) > 0.3 || p().act === 'climb') && n++ < 900) T({ mag: 1, ang: up ? -1.57 : 1.57 });
  hold(3);
};
const ride = (z) => {
  let n = 0;
  while (Math.abs(p().z - z) > 0.2 && n++ < 1500) T({});
};
const S = 1.57,
  N = -1.57,
  E = 0,
  W = Math.PI;
const F = G.flags;
const rest = () => {
  go(74.5, 67.9, 0);
  p().sparks && lv();
  G.rest();
  hold(10);
};
const legs = [
  [
    'light lamp',
    () => G.lampLit,
    () => {
      go(74.5, 67.9, 0);
      use();
      hold(30);
      G._cmd('unlock');
    },
  ],
  [
    'S1',
    () => F.s1,
    () => {
      go(30, 67.4, 2);
      go(16.5, 61, 2);
      go(16.5, 41.5, 7);
      go(40, 41, 7);
      go(52, 44, 7);
      go(57, 57, 5);
      go(60.5, 61.2, 5);
      use();
      push(S, 20);
      climb(false, 0);
      rest();
    },
  ],
  [
    'handle',
    () => p().has.handle,
    () => {
      if (F.plank) {
        go(60.5, 62.8, 0);
        push(N, 20);
        climb(true, 5);
        go(56.5, 64.5, 5);
        go(56.5, 75.8, 8);
        go(86, 77.5, 8);
        go(95.5, 77.7, 8);
        return;
      }
      if (p().z > -3 && p().x < 100) {
        go(60.5, 62.8, 0);
        push(N, 20);
        climb(true, 5);
        go(56.5, 64.5, 5);
        go(56.5, 75.8, 8);
        go(86.2, 77.5, 8);
        push(E, 40);
        hold(190);
      }
      if (p().z < -3 && p().z > -5 && p().x < 92) {
        go(88.4, 81.4, -4);
        go(87.7, 83.3, -4);
        push(S, 40);
        hold(170);
      }
      if (p().z < -8) {
        go(98.5, 91.2, -12);
        push(N, 20);
        climb(true, -4);
      }
      if (p().z < 0) {
        go(113.5, 88.8, -4);
        push(N, 20);
        climb(true, 2);
      }
      go(125, 83, 5);
      go(112.5, 82, 8);
      go(107.5, 77.5, 8);
      go(95.5, 77.7, 8);
      hold(20);
      go(93.7, 77.5, 8);
      let n = 0;
      while (!F.plank && n++ < 200) {
        T({ ang: W, mag: 0.1, atk: n % 20 === 1 ? 1 : 0 });
      }
      hold(60);
      go(82, 77.5, 8);
      go(56.5, 75.8, 8);
      go(60.5, 61.2, 5);
      push(S, 20);
      climb(false, 0);
      rest();
    },
  ],
  [
    'S5',
    () => F.s5,
    () => {
      if (p().z > -5 && p().x > 95) {
        go(98.5, 88.4, -4);
        push(S, 20);
        climb(false, -12);
      } else {
        go(38, 75.2, 0);
        push(S, 60);
        hold(20);
        push(Math.atan2(80.6 - p().y, 34.5 - p().x), 60);
        hold(20);
        push(S, 80);
        hold(20);
      }
      go(46.5, 71.5, -12);
      go(26.3, 67.7, -1.5);
      use();
      go(27.5, 58.6, 2);
      rest();
    },
  ],
  [
    'S2 (golem)',
    () => F.s2,
    () => {
      go(27.5, 58.8, 2);
      go(26.3, 67.7, -1.5);
      go(66, 66.5, -12);
      const g = G.foes.find((f) => f.type === 'golem' && !f.dead);
      if (g) {
        if (g.st === 'sit') {
          go(70.5, 66.4, -12);
          use();
          hold(50);
        }
        fight();
      }
      go(84.3, 64.3, -12);
      use();
      go(82.5, 66.5, -12);
      hold(3);
      use();
      ride(0);
      hold(80);
      rest();
    },
  ],
  [
    'drain',
    () => F.drain,
    () => {
      go(82.5, 66.5, 0);
      if (G.ob.well.z < -1) {
        let n = 0;
        while (G.ob.well.mov || G.ob.well.z < -1) {
          T({});
          if (n++ > 900) break;
        }
      }
      use();
      ride(-12);
      go(82.9, 56, -9.2);
      go(77.3, 45.5, -9);
      dash(E);
      go(95.2, 38.5, -9);
      use();
    },
  ],
  [
    'S3',
    () => F.s3,
    () => {
      if (p().z > -5) {
        go(82.5, 66.5, 0);
        use();
        ride(-12);
        go(82.9, 56, -9.2);
      } else if (p().x > 79) {
        go(80.6, 45.5, -9);
        dash(W);
      }
      go(66.5, 50.5, -9.2);
      go(90.8, 37, -15);
      go(91, 31.5, -15);
      go(102.2, 28.5, -7.5);
      go(87.5, 29, 0);
      go(74, 55, 0);
      fight();
      go(70.5, 57.2, 0);
      use();
      go(74.5, 64.2, 0);
      rest();
    },
  ],
  [
    'S4',
    () => F.s4,
    () => {
      go(74.5, 62.5, 0);
      go(65, 57, 0);
      go(65.5, 43, 6);
      go(68, 57, 6);
      go(83, 55.5, 6);
      go(83, 42.4, 12);
      go(74, 47, 12);
      go(77.5, 55, 12);
      go(77.5, 58.5, 12);
      go(69, 60.5, 12);
      go(69.5, 63.2, 12);
      go(84, 63, 18);
      go(69.6, 59.4, 18);
      use();
      go(66.5, 61.3, 18);
      push(S, 22);
      use();
      ride(0.06);
      rest();
    },
  ],
];
if (process.env.GRAVE) {
  legs.length = 0;
  G.lampLit = 1;
  G._cmd && G._cmd('unlock');
  for (let i = 0; i < (+process.env.GRAVE || 3); i++) G.levelUp(i % 2 ? 'at' : 'hp');
  p().hp = p().hpMax;
  legs.push([
    'graves',
    () => F.house,
    () => {
      p().place(46.5, 97.6, -12, S);
      hold(5);
      push(S, 20);
      climb(false, -20);
      hold(30);
      go(46.8, 90, -20);
      fight();
      go(46.8, 80, -20);
      fight();
      go(46.6, 74.5, -20);
      fight();
      go(35, 73.3, -20);
      go(29.5, 73.4, -20);
      fight();
      go(27.5, 69.2, -19.2);
      hold(20);
      {
        let n = 0;
        while (G.lock && n++ < 200) T({ use: 1 });
      }
      go(25, 65, -20);
      go(26, 61.4, -20);
      go(33, 61.4, -20);
      fight();
      go(39.5, 61.5, -20);
      push(N, 20);
      climb(true, 2);
      go(43, 63.4, 2);
      use();
      go(43, 66.4, 2);
    },
  ]);
}
const t0 = {};
let guard = 0;
for (const [name, done, f] of legs.slice(0, +(process.env.LEGN || 99))) {
  const a = G.stats.time,
    d0 = deaths;
  let tries = 0;
  while (!done()) {
    if (++tries > 25) {
      console.log(name, 'GAVE UP');
      break;
    }
    try {
      f();
    } catch (e) {
      if (e instanceof Dead) continue;
      console.log(name, 'ERR', e.message);
      if (++guard > 6) process.exit(1);
      p().hurt(1e4, 0, { pierce: 1 });
      try {
        T({});
        T({});
      } catch (_) {}
    }
  }
  t0[name] = [Math.round(G.stats.time - a), deaths - d0];
  if (process.env.LVS)
    console.log(
      '  after',
      name.padEnd(11),
      'levels',
      Object.values(p().lv).join('/'),
      'sparks',
      p().sparks,
      'earned',
      G.stats.sparks,
      'kills',
      G.stats.kills,
      'lost',
      G.lost ? G.lost.n : 0,
    );
}
console.log(
  'skill',
  process.argv[2],
  'seed',
  process.argv[3],
  '| total',
  (G.stats.time / 60).toFixed(1) + 'min deaths',
  deaths,
  '| ' +
    Object.entries(t0)
      .map(([k, v]) => `${k}:${v[0]}s/${v[1]}d`)
      .join('  '),
);
console.log(
  '   zones ' +
    Object.entries(zone)
      .map(([k, z]) => `${k} ${z.t | 0}s dmg${z.dmg | 0} d${z.deaths}`)
      .join(' | '),
  '| lv',
  JSON.stringify(p().lv),
  'kills',
  G.stats.kills,
  'dodges',
  G.stats.dodges || 0,
  'parry',
  G.stats.parry || 0,
  'sneak',
  G.stats.sneak || 0,
  'items',
  G.items.filter((i) => i.got).length,
  Object.keys(G.player.has).join('+'),
);
