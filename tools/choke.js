const { G, N, g, flood, near, spawn, has, open } = require('./reach.js');
const DROP = [31, 76, 40, 83, -13, -3];
const test = (name, rects, goal) => {
  rects = [...rects, DROP];
  const b = [];
  for (const n of N)
    for (const [x0, y0, x1, y1, a, c] of rects)
      if (!n.block && n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n.z >= a && n.z <= c) {
        n.block = 1;
        b.push(n);
      }
  const R = flood(spawn);
  for (const n of b) n.block = 0;
  console.log(name.padEnd(46), goal.map(([k, x, y, z]) => k + ':' + has(R, x, y, z, 1.2)).join('  '));
};
const gate = ['gatehouse', 56, 57, 5],
  aq = ['aqueduct', 66, 77, 8],
  sl = ['sluice', 110, 77, 8],
  pr = ['pump', 104, 75, -4],
  cn = ['canyon', 80, 90, -12],
  cv = ['caveW', 82, 66, -12],
  vl = ['valve', 95, 38.5, -9];
test('nothing blocked', [], [gate, aq, sl, pr, cn, cv, vl]);
test('no street B', [[14, 43, 20, 57, 2.5, 7.2]], [gate, aq, sl]);
test('no terrace T', [[12, 37, 24, 42, 6, 8]], [gate, aq]);
test('no plank bridge', [[25, 39, 33, 41, 6, 8]], [gate, aq]);
test('no H4 stairs', [[51, 46, 53, 53, 4, 7.5]], [gate, aq]);
test('no wall-walk', [[55, 66, 57, 74, 4, 8.2]], [aq, sl]);
test('no aqueduct middle', [[70, 75, 72, 79, 7, 9]], [sl, pr]);

test(
  'no causeway drop, no aqueduct middle',
  [
    [32, 77, 39, 82, -9, -3],
    [70, 75, 72, 79, 7, 9],
  ],
  [cn, cv],
);
test(
  'no drop, no pump room',
  [
    [32, 77, 39, 82, -9, -3],
    [100, 72, 120, 80, -5, -3],
  ],
  [cn, cv],
);
test(
  'no drop, no scaffold B west',
  [
    [32, 77, 39, 82, -9, -3],
    [97, 81, 104, 92, -9, -3],
  ],
  [cn, cv],
);
const R = flood(spawn);
const rows = [];
for (const n of N) if (R.has(n.id) && n.z > 8.7) rows.push(n);
console.log(
  'reachable above z8.7 at start:',
  rows.length,
  [...new Set(rows.map((n) => `${(n.x >> 2) << 2},${(n.y >> 2) << 2},${n.z.toFixed(1)}`))].slice(0, 20).join(' '),
);
const rf = N.filter((n) => R.has(n.id) && n.s.m === 'grass' && n.z > 1);
console.log(
  'grass tops reachable:',
  rf.length,
  [...new Set(rf.map((n) => `${(n.x >> 2) << 2},${(n.y >> 2) << 2},${n.z.toFixed(1)}`))].slice(0, 30).join(' '),
);
