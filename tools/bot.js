// walks the whole critical path with real inputs. usage: node tools/bot.js [foes]
const Z = require('./load')([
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
const says = [];
G.say = (s) => says.push(s);
G.init(Z.makeLevel());
const withFoes = process.argv[2] === 'foes';
G.god = !withFoes;
G._spawn = G.spawnFoes;
if (!withFoes) {
  G.foes = [];
  const sp = G.spawnFoes;
  G.spawnFoes = () => {
    sp();
    G.foes = G.foes.filter((f) => f.type === 'boss');
  };
  G.foes = [];
}
if (process.env.REC) {
  const LOG = [];
  let ins = 0;
  const step = G.step;
  G.step = (I, dt) => {
    LOG.push(I);
    ins = 1;
    const r = step(I, dt);
    ins = 0;
    return r;
  };
  for (const k of ['levelUp', 'rest', 'respawn']) {
    const f = G[k];
    G[k] = (...a) => {
      if (!ins) LOG.push([k, ...a]);
      return f(...a);
    };
  }
  G._log = LOG;
  process.on('exit', () =>
    require('fs').writeFileSync(
      process.env.REC,
      JSON.stringify({
        seed: +(process.argv[3] ?? 1),
        log: LOG,
        end: [G.player.x, G.player.y, G.player.z, G.stats.deaths, G.stats.kills],
      }),
    ),
  );
}
G._cmd = (k) => {
  G._log && G._log.push(['cmd', k]);
  if (k === 'unlock') {
    G.panTower = 0;
    G.lock = 0;
  }
};
const I0 = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
const p = () => G.player;
let ticks = 0;
const st = (o = {}) => {
  G.step({ ...I0, ...o }, Z.DT);
  ticks++;
};
const wait = (n) => {
  for (let i = 0; i < n; i++) st();
};
const pos = () => `(${p().x.toFixed(1)},${p().y.toFixed(1)},${p().z.toFixed(1)}) ${p().act} ${G.zone}`;
const path = (tx, ty, tz) => {
  const g = G.geo,
    N = g.nav;
  const nr = (x, y, z) => {
    let b = null,
      bd = 9;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const n = g.nodeAt(x + i, y + j, z, 1.2);
        if (n && !n.block) {
          const d = Math.hypot(n.x + 0.5 - x, n.y + 0.5 - y);
          if (d < bd) {
            bd = d;
            b = n;
          }
        }
      }
    return b;
  };
  const a = nr(p().x, p().y, p().z),
    b = nr(tx, ty, tz);
  if (!a || !b) return null;
  const par = new Map([[a.id, -1]]),
    q = [a.id];
  for (let i = 0; i < q.length; i++) {
    if (q[i] === b.id) break;
    for (let d = 0; d < 4; d++) {
      const m = N[q[i]].e[d];
      if (
        m >= 0 &&
        !N[m].block &&
        !par.has(m) &&
        !(N[m].wet = G.deepWater(N[m].x + 0.5, N[m].y + 0.5, N[m].z + 0.01) !== null)
      ) {
        par.set(m, q[i]);
        q.push(m);
      }
    }
  }
  if (!par.has(b.id)) return null;
  const r = [];
  let c = b.id;
  while (c !== -1) {
    r.push(N[c]);
    c = par.get(c);
  }
  return r.reverse();
};
const go = (tx, ty, tz, o = {}) => {
  const P = path(tx, ty, tz);
  if (!P) throw new Error(`no path from ${pos()} to ${tx},${ty},${tz}`);
  let i = 0,
    stuck = 0,
    lx = 0,
    ly = 0;
  const T0 = ticks;
  while (i < P.length) {
    const last = i === P.length - 1;
    const n = P[i];
    const gx = last ? tx : n.x + 0.5,
      gy = last ? ty : n.y + 0.5;
    const dx = gx - p().x,
      dy = gy - p().y,
      d = Math.hypot(dx, dy);
    if (d < (last ? 0.22 : 0.42) || (last && d < 0.75 && stuck > 0)) {
      i++;
      continue;
    }
    st({ mag: last && d < 0.6 ? 0.5 : 1, ang: Math.atan2(dy, dx), ...(o.act ? o.act() : {}) });
    if ((ticks - T0) % 30 === 0) {
      if (Math.hypot(p().x - lx, p().y - ly) < 0.12 && !G.lock && p().act !== 'light') {
        if (++stuck > 5)
          throw new Error(`stuck at ${pos()} going to ${tx},${ty},${tz} next ${gx},${gy},${n.z.toFixed(1)}`);
        st({ dash: 1, mag: 1, ang: Math.atan2(dy, dx) + (stuck % 2 ? 0.8 : -0.8) });
        wait(12);
      } else stuck = 0;
      lx = p().x;
      ly = p().y;
    }
    if (p().dead) throw new Error('died at ' + pos() + ' ' + p().why);
    if (ticks - T0 > 60 * 90) throw new Error('timeout ' + pos());
  }
  return ticks - T0;
};
const use = (name) => {
  wait(2);
  const l = G.prompt && G.prompt.label;
  if (!l) throw new Error(`no prompt for ${name} at ${pos()}`);
  st({ use: 1 });
  let n = 0;
  while ((G.lock || G.seq || p().act === 'kick') && n++ < 900) st();
  log(`use ${name}: "${l}" → ${pos()}`);
};
const push = (ang, n) => {
  for (let i = 0; i < n; i++) st({ mag: 1, ang });
};
const dash = (ang) => {
  st({ mag: 1, ang, dash: 1 });
  for (let i = 0; i < 14; i++) st({ mag: 1, ang });
};
const climb = (up, zEnd) => {
  let n = 0;
  while (Math.abs(p().z - zEnd) > 0.3 || p().act === 'climb') {
    st({ mag: 1, ang: up ? -Math.PI / 2 : Math.PI / 2 });
    if (n++ > 900) throw new Error('climb ' + pos());
  }
  wait(3);
};
const ride = (zEnd) => {
  let n = 0;
  while (Math.abs(p().z - zEnd) > 0.2) {
    st();
    if (n++ > 1500)
      throw new Error(
        'ride ' +
          pos() +
          ' lift ' +
          JSON.stringify(G.objs.filter((o) => o.t === 'lift').map((o) => [o.id, o.z, o.mov])),
      );
  }
  wait(5);
};
const log = (s) => console.log(`${(ticks / 60).toFixed(1).padStart(6)}s  ${s}`);
const E = 0,
  W = Math.PI,
  Nn = -Math.PI / 2,
  S = Math.PI / 2;
module.exports = {
  Z,
  G,
  st,
  wait,
  go,
  use,
  push,
  dash,
  climb,
  ride,
  log,
  pos,
  p,
  path,
  I0,
  E,
  W,
  Nn,
  S,
  says,
  get ticks() {
    return ticks;
  },
};
if (require.main === module) {
  try {
    go(74.5, 67.9, 0);
    use('lamp');
    wait(330);
    G.lock = 0;
    G.panTower = 0;
    go(57, 57.5, 5);
    log('gatehouse roof ' + pos());
    go(60.5, 61.2, 5);
    use('ladder');
    log('ladder down');
    climb(false, 0);
    log(pos());
    push(Nn, 20);
    climb(true, 5);
    log('up again ' + pos());
    go(56.5, 64.5, 5);
    go(56.5, 75.8, 8);
    go(86.2, 77.5, 8);
    log('gap ' + pos());
    push(E, 45);
    wait(190);
    log('in the split ' + pos());
    go(87.7, 83.3, -4);
    push(S, 40);
    wait(170);
    log('canyon ' + pos());
    go(98.5, 91.2, -12);
    push(Nn, 20);
    climb(true, -4);
    log('deck B west ' + pos());
    go(113.5, 88.8, -4);
    log('deck B east ' + pos());
    push(Nn, 20);
    climb(true, 2);
    log('deck A ' + pos());
    go(125, 83, 5);
    go(112.5, 82, 8);
    go(107.5, 77.5, 8);
    go(95.6, 77.8, 8);
    log('handle: ' + p().has.handle);
    go(94.8, 77.4, 8);
    wait(3);
    use('sign');
    go(93.6, 77.5, 8);
    {
      let n = 0;
      while (!G.flags.plank && n++ < 200) st({ mag: 0.1, ang: Math.PI, atk: n % 20 === 1 ? 1 : 0 });
    }
    wait(60);
    go(84, 77.5, 8);
    log('over the lowered bridge ' + pos() + ' ' + !!G.flags.plank);
    go(107.5, 77.5, 8);
    go(125, 83, 5);
    go(113.5, 86.5, 2);
    push(S, 20);
    climb(false, -4);
    go(98.5, 88.4, -4);
    push(S, 20);
    climb(false, -12);
    log('canyon again ' + pos());
    go(46.5, 71.5, -12);
    log('cave mouth ' + pos());
    go(26.3, 67.7, -1.5);
    use('pool');
    go(27.5, 58.6, 2);
    log('fountain court ' + pos());
    go(26.3, 67.7, -1.5);
    go(70, 63.5, -12);
    log('false lamp room ' + pos());
    go(84.3, 64.3, -12);
    use('well');
    go(82.5, 66.5, -12);
    wait(3);
    use('lift up');
    ride(0);
    log('at the lamp ' + pos() + ' flags ' + Object.keys(G.flags));
    wait(200);
    go(82.5, 66.5, 0);
    use('lift down');
    ride(-12);
    go(82.9, 56, -9.2);
    go(77.3, 45.5, -9);
    log('cistern gap ' + pos());
    dash(E);
    log('over ' + pos());
    go(95.2, 38.5, -9);
    use('valve');
    log('drained ' + G.water.on[2]);
    go(80.6, 45.5, -9);
    dash(W);
    go(66.5, 50.5, -9.2);
    go(90.8, 37, -15);
    log('low floor ' + pos());
    go(91, 31.5, -15);
    go(102.2, 28.5, -7.5);
    go(87.5, 29, 0);
    log('top of the great stair ' + pos());
    go(70.5, 57.2, 0);
    use('great gate');
    go(74.5, 64.2, 0);
    log('through the gate ' + pos());
    go(65, 57, 0);
    go(65.5, 43, 6);
    log('gear room ' + pos());
    go(83, 55.5, 6);
    go(83, 42.4, 12);
    log('bell loft ' + pos());
    go(74, 47, 12);
    go(66, 50, 12);
    go(63.3, 50, 12);
    log('west window ' + pos());
    go(77.5, 55, 12);
    go(77.5, 58.5, 12);
    go(69, 60.5, 12);
    go(69.5, 63.2, 12);
    go(84, 63, 18);
    log('roof ' + pos());
    go(69.6, 59.4, 18);
    use('lift lever');
    go(66.5, 61.3, 18);
    push(S, 22);
    use('lift');
    ride(0.06);
    log('down at the plaza ' + pos());
    wait(30);
    use('lift');
    ride(18);
    push(Nn, 22);
    go(74.5, 58.6, 18);
    use('fog');
    log('boss: ' + G.bossOn + ' ' + pos());
    wait(60);
    G.boss.hurt(9999, 0, {});
    wait(400);
    log('boss dead flag ' + G.flags.bossDead + ' ' + pos());
    G.ob.fog.sp.ghost = 1;
    go(74.5, 48.2, 18);
    wait(2);
    log('prompt ' + (G.prompt && G.prompt.label));
    console.log(
      'ALL OK, seconds',
      (ticks / 60).toFixed(0),
      'items got',
      G.items.filter((i) => i.got).length,
      '/',
      G.items.length,
      says.join(' | '),
    );
  } catch (e) {
    console.log('FAIL', e.message);
    process.exit(1);
  }
}
