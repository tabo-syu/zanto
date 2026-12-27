// node tools/trace.js tx ty tz  [x0,y0,x1,y1,za,zb ...blocked rects]  → shortest path in jumps/walks
const { G, N, g, near, spawn, jumps, open } = require('./reach.js');
const a = process.argv.slice(2);
const [tx, ty, tz] = a.splice(0, 3).map(Number);
for (const r of a) {
  if (r.startsWith('+')) {
    open(r.slice(1));
    continue;
  }
  const [x0, y0, x1, y1, c, d] = r.split(',').map(Number);
  for (const n of N) if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n.z >= c && n.z <= d) n.block = 1;
}
const goal = new Set(near(null, tx, ty, tz, 1.2));
const par = new Map();
const q = [...spawn];
for (const s of spawn) par.set(s, null);
let end = null;
const lad = [];
for (const o of G.objs)
  if (o.t === 'ladder' && !o.rolled) {
    const A = near(o, o.x + 0.5, o.y + 0.5, o.z0, 1),
      B = near(o, o.x + 0.5, o.y - 0.5, o.z1, 1);
    for (const i of A)
      for (const j of B) {
        lad.push([i, j]);
        lad.push([j, i]);
      }
  }
for (let i = 0; i < q.length; i++) {
  if (goal.has(q[i])) {
    end = q[i];
    break;
  }
  const n = N[q[i]];
  const add = (m, k) => {
    if (!par.has(m) && !N[m].block && !N[m].wet) {
      par.set(m, [n.id, k]);
      q.push(m);
    }
  };
  for (let d = 0; d < 4; d++) if (n.e[d] >= 0) add(n.e[d], 'w');
  for (const [m, h] of jumps(n)) if (h < 10.3) add(m, 'J' + h.toFixed(1));
  for (const [x, y] of lad) if (x === n.id) add(y, 'L');
}
if (end === null) console.log('unreachable');
else {
  const p = [];
  let c = end;
  while (par.get(c)) {
    const [b, k] = par.get(c);
    if (k !== 'w') {
      const A = N[b],
        B = N[c];
      p.push(`(${A.x},${A.y},${A.z.toFixed(1)}) ${k} (${B.x},${B.y},${B.z.toFixed(1)})`);
    }
    c = b;
  }
  console.log(p.reverse().join('\n'));
}
