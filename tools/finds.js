// every fighting find by itself: life lost and time over a fixed set of encounters
const L = require(process.env.D + '/tools/lab.js');
const cs = (process.env.CS || 'soldier3,shieldsold,shieldthrow,watch').split(',');
const N = +(process.env.N || 12);
const sets = (process.env.SETS || 'none pole tube beads watch charm rich,flask doll').split(' ');
for (const h of sets) {
  const has = {};
  for (const k of h.split(',')) if (k !== 'none') has[k] = 1;
  let row = h.padEnd(18),
    T = 0,
    D = 0,
    W = 0;
  for (const c of cs) {
    let t = 0,
      d = 0,
      w = 0,
      e = 0;
    for (let s = 1; s <= N; s++) {
      const r = L.fight(c, s, 0.7, has, { hp: 1, st: 0, at: 1 });
      t += r.t / N;
      d += r.taken / N;
      w += r.win / N;
      e += r.st / N;
    }
    row += ` | ${c} ${t.toFixed(1)}s -${d.toFixed(0)}hp bar ${(100 * e).toFixed(0)}%${w < 1 ? ' win ' + Math.round(w * 100) + '%' : ''}`;
    T += t;
    D += d;
  }
  console.log(row + ` || sum ${T.toFixed(1)}s -${D.toFixed(0)}hp`);
}
