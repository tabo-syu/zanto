// what can be reached from where, with walking, hopping down, dashing over gaps, ladders, lifts and levers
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
G.sfx = () => {};
const L = Z.makeLevel();
G.init(L);
const g = G.geo,
  N = g.nav,
  W = g.W;
const top = (n, fx, fy) => g.top(n.s, fx, fy);
const solidLine = (ax, ay, bx, by, z) => {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t;
    if (g.solid3(x, y, z + 0.5, z + 1.2)) return true;
  }
  return false;
};
const LETHAL = 10.3;
const D8 = [];
for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x || y) D8.push([x, y]);
// static jump/drop edges are computed lazily per node because gates change solidity
const wetBlock = () => {
  for (const n of N) n.wet = G.deepWater(n.x + 0.5, n.y + 0.5, n.z + 0.01) !== null;
};
wetBlock();
const jumps = (n) => {
  const r = [];
  let edge = false;
  for (let i = 0; i < 4; i++) if (n.e[i] < 0) edge = true;
  if (!edge) return r;
  const z = n.z;
  for (const [dx, dy] of D8) {
    const X = n.x + dx,
      Y = n.y + dy;
    if (X < 0 || Y < 0 || X >= W || Y >= g.H) continue;
    const gx = Math.max(0, Math.abs(dx) - 1),
      gy = Math.max(0, Math.abs(dy) - 1);
    const gap = Math.hypot(gx, gy);
    if (gap > 3.25) continue;
    const ax = n.x + 0.5 + Math.sign(dx) * 0.42,
      ay = n.y + 0.5 + Math.sign(dy) * 0.42,
      bx = X + 0.5 - Math.sign(dx) * 0.3,
      by = Y + 0.5 - Math.sign(dy) * 0.3;
    if (solidLine(ax, ay, bx, by, z)) continue;
    const gr = g.ground(X + 0.5, Y + 0.5, z, 0.42);
    if (gr < -60) continue;
    const h = z - gr;
    if (h < -0.45) continue;
    const l = g.navAt[Y * W + X];
    if (!l) continue;
    const m = l.find((q) => Math.abs(q.z - gr) < 0.3);
    if (!m || m.block) continue;
    const wet = G.deepWater(X + 0.5, Y + 0.5, gr + 0.01);
    if (wet !== null) continue;
    r.push([m.id, h]);
  }
  return r;
};
const near = (o, x, y, z, r = 1.7) =>
  N.filter((n) => !n.block && Math.abs(n.z - z) < 0.8 && Math.hypot(n.x + 0.5 - x, n.y + 0.5 - y) < r).map((n) => n.id);
const links = () => {
  const e = [];
  for (const o of G.objs) {
    if (o.t === 'ladder' && !(o.rolled && !G.flags.s1)) {
      const a = near(o, o.x + 0.5, o.y + 0.5, o.z0, 1),
        b = near(o, o.x + 0.5, o.y - 0.5, o.z1, 1);
      for (const i of a)
        for (const j of b) {
          e.push([i, j]);
          e.push([j, i]);
        }
    }
    if (o.t === 'gate' && o.kind === 'door' && !G.flags[o.flag]) {
      const a = near(o, o.x0 + 1, o.y - 0.4, o.z0, 1.2),
        b = near(o, o.x0 + 1, o.y + 1.6, o.z0, 1.2);
      for (const i of a) for (const j of b) e.push([i, j]);
    } // a barred door opens from its north side
    if (o.t === 'lift' && (o.id === 's4' ? G.flags.s4 : G.flags.s2)) {
      const cx = o.x0 + 1.5,
        cy = o.y0 + 1.5;
      const a = near(o, cx, cy, o.stops[0], 2.6),
        b = near(o, cx, cy, o.stops[1], 2.6);
      for (const i of a)
        for (const j of b) {
          e.push([i, j]);
          e.push([j, i]);
        }
      if (o.id === 's4') {
        const s = near(o, 68.5, 62.5, 6, 0.9);
        for (const i of a) for (const j of s) e.push([i, j]);
      }
    }
  }
  return e;
};
const flood = (starts, rev = false) => {
  const E = new Map();
  for (const [a, b] of links()) {
    const k = rev ? b : a,
      v = rev ? a : b;
    (E.get(k) || E.set(k, []).get(k)).push([v, 0]);
  }
  const seen = new Map();
  const q = [];
  for (const s of starts) {
    seen.set(s, 0);
    q.push(s);
  }
  if (!rev) {
    for (let i = 0; i < q.length; i++) {
      const n = N[q[i]];
      const add = (m, h) => {
        if (!seen.has(m) && !N[m].block && !N[m].wet && h < LETHAL) {
          seen.set(m, h);
          q.push(m);
        }
      };
      for (let d = 0; d < 4; d++) if (n.e[d] >= 0) add(n.e[d], 0);
      for (const [m, h] of jumps(n)) add(m, h);
      for (const [m] of E.get(n.id) || []) add(m, 0);
    }
    return seen;
  }
  // reverse: build full forward graph once
  const R = new Map();
  const put = (a, b) => {
    (R.get(b) || R.set(b, []).get(b)).push(a);
  };
  for (const n of N) {
    if (n.block || n.wet) continue;
    for (let d = 0; d < 4; d++) if (n.e[d] >= 0 && !N[n.e[d]].block) put(n.id, n.e[d]);
    for (const [m, h] of jumps(n)) if (h < LETHAL) put(n.id, m);
  }
  for (const [a, b] of links()) put(a, b);
  for (let i = 0; i < q.length; i++)
    for (const m of R.get(q[i]) || [])
      if (!seen.has(m)) {
        seen.set(m, 0);
        q.push(m);
      }
  return seen;
};
const has = (R, x, y, z, r = 1.6) => near(null, x, y, z, r).some((i) => R.has(i));
const spawn = near(null, L.spawn.x, L.spawn.y, 0, 1);
const report = [];
const show = (tag) => {
  const R = flood(spawn);
  const lev = G.objs
    .filter((o) => ['lever', 'valve', 'fog', 'greatlamp'].includes(o.t))
    .filter((o) => has(R, o.x ?? 74.5, o.y ?? 57, o.z))
    .map((o) => o.id);
  const it = G.items.filter((i) => has(R, i.x, i.y, i.z)).map((i) => i.id);
  const mis = G.items.filter((i) => !has(R, i.x, i.y, i.z)).map((i) => i.id);
  const lad = has(R, 60.5, 61.5, 5, 0.8);
  console.log(
    `\n[${tag}] reach ${R.size} nodes; levers: ${lev.join(',') || '-'}; ladderTop:${lad}; courtDoorN:${has(R, 34.9, 57.4, 2, 0.9)}`,
  );
  console.log('  items ok:', it.join(' '));
  console.log('  items NOT:', mis.join(' '));
  return R;
};
const open = (f) => {
  G.flags[f] = 1;
  for (const o of G.objs) {
    if (o.flag === f) {
      if (o.t === 'gate' || o.t === 'crackwall' || o.t === 'vine') {
        o.sp.ghost = 1;
        G.navBlock(o, 0);
      }
      if (o.t === 'lid') {
        o.sp.ghost = 1;
        for (const n of N) if (n.s === o.sp) n.block = 1;
      }
      if (o.t === 'plank') {
        o.sp.ghost = 0;
        G.navBlock(o, 0);
      }
      if (o.t === 'valve') {
        G.water.on[2] = 0;
        wetBlock();
      }
    }
  }
  if (f === 's1') G.ob.s1.rolled = 0;
};
module.exports = { Z, G, g, N, L, flood, show, open, has, near, spawn, jumps };
if (require.main === module) {
  const stuck = (R, tag) => {
    const lamp = near(null, 74.5, 68, 0, 1.2);
    const B = flood(lamp, true);
    const bad = [...R.keys()].filter((i) => !B.has(i) && !N[i].block);
    const cl = {};
    for (const i of bad) {
      const n = N[i];
      const k = [n.x >> 3, n.y >> 3, Math.round(n.z)].join(',');
      (cl[k] = cl[k] || []).push(n);
    }
    console.log(
      '  no way back to the lamp from',
      bad.length,
      'nodes:',
      Object.entries(cl)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 14)
        .map(([k, v]) => `(${v[0].x},${v[0].y},${v[0].z.toFixed(1)})x${v.length}`)
        .join(' '),
    );
  };
  let R = show('start');
  stuck(R);
  for (const f of ['s1', 'court', 's5', 's2', 'cw1', 'v_yard', 'drain', 'v_face', 's3', 'cell', 's4']) {
    open(f);
    R = show('+' + f);
    stuck(R);
  }
}
