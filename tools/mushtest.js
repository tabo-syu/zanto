// the big mushrooms: who hops from a ledge towards one lands on it unhurt, with and without the feather; beside it the fall still costs. node tools/mushtest.js
process.argv[2] = '0';
const B = require('./bot.js');
const { Z, G, I0 } = B;
const p = () => G.player;
let bad = 0;
const ok = (c, m) => {
  console.log((c ? 'ok   ' : 'FAIL ') + m);
  if (!c) bad++;
};
G.init(Z.makeLevel());
console.log('mushrooms', G.L.mushes.map((q) => [q.x, q.y, q.z].join(',')).join(' | '));
const run = (name, x, y, z, a, has, n = 260) => {
  G.init(Z.makeLevel());
  G.foes = [];
  G.spawnFoes = () => {};
  G.lampLit = 1;
  p().has = has;
  p().place(x, y, z, a);
  const T = (I = {}, k = 1) => {
    for (let i = 0; i < k; i++) {
      G.foes = [];
      G.step({ ...I0, ...I }, Z.DT);
    }
  };
  T({}, 12);
  const look = p().look && { ...p().look };
  let e = null,
    b = 0,
    mz = 99;
  const h0 = p().hp;
  for (let i = 0; i < n; i++) {
    const air = p().air;
    T(!p().air && !b ? { mag: 1, ang: a } : {});
    if (p().edge) e = { ...p().edge };
    if (p().air && p().vz > 6 && !air === false) b++;
    if (b && !p().air) break;
    mz = Math.min(mz, p().z);
  }
  return { look, e, b, hp: p().hp, h0, pos: [p().x, p().y, p().z].map((v) => v.toFixed(1)).join(), dead: p().dead };
};
for (const [n, x, y, z, a] of [
  ['end of the landing stage, south', 16.5, 90.7, -6, Math.PI / 2],
  ['ledge under the plaza, south', 87.6, 83.6, -4, Math.PI / 2],
  ['ledge under the walkway, south', 38.3, 79.6, -4, Math.PI / 2],
])
  for (const has of [{}, { feather: 1 }]) {
    const r = run(n, x, y, z, a, has);
    ok(
      r.b > 0 && r.hp === r.h0 && !r.dead,
      `${n}${has.feather ? ' (feather)' : ''}: bounces ${r.b > 0}, hp ${r.h0} → ${r.hp}, ends ${r.pos}, mark ${r.look ? 'loss ' + r.look.loss + ' at z ' + r.look.z.toFixed(1) : 'none'}`,
    );
  }
{
  const r = run('beside', 19.6, 90.6, -6, 0, {});
  ok(r.hp < r.h0 && !r.b, `five tiles beside it: hp ${r.h0} → ${r.hp}, mark loss ${r.look && r.look.loss}`);
}
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
