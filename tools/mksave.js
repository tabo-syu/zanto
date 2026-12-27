// a save game for a newcomer who goes on in a newer version: node tools/mksave.js log.txt out.json '{"hp":1}'
const fs = require('fs');
const [, , log, out, lv = '{}'] = process.argv;
process.argv = [process.argv[0], process.argv[1], '0'];
const B = require('./bot.js');
const { Z, G } = B;
G.init(Z.makeLevel());
const L = fs
  .readFileSync(log, 'utf8')
  .trim()
  .split('\n')
  .map((l) => JSON.parse(l));
const got = new Set();
let last = null;
for (const e of L) {
  const [x, y, z, f] = e.pos.split(',');
  last = { x: +x, y: +y, z: +z, f };
  if ((e.o.events || []).some((q) => /picked/.test(q))) {
    let b = null,
      bd = 9;
    for (const i of G.items) {
      const d = Math.hypot(i.x - x, i.y - y) + Math.abs(i.z - z) * 0.5;
      if (d < bd && !got.has(i.id)) {
        bd = d;
        b = i;
      }
    }
    if (b && bd < 6) {
      got.add(b.id);
      console.log('item', b.id, b.kind, 'distance', bd.toFixed(1));
    } else console.log('? at', e.pos.slice(0, 20));
  }
}
const p = G.player;
for (const f of last.f.split('+').filter(Boolean)) G.flags[f] = 1;
for (const i of G.items) if (got.has(i.id)) i.got = 1;
G.own();
Object.assign(p.lv, JSON.parse(lv));
G.lampLit = 1;
G.applyFlags();
p.place(74.5, 67.8, 0, -1.57);
p.hp = p.hpMax;
p.drops = p.dropMax;
p.ammo = p.ammoMax;
G.safe = { x: 74.5, y: 67.8, z: 0, dir: -1.57 };
const st = L[L.length - 1].o.time.match(/(\d+)s played, deaths (\d+)/);
G.stats.time = +st[1];
G.stats.deaths = +st[2];
G.stats.cuts = ['s1', 's2', 's3', 's4', 's5'].filter((k) => G.flags[k]).length;
for (const k of ['plaza', 'town', 'canyon', 'cave', 'aqua']) G.seen[k] = 1;
G.seen.post = 1;
G.seen.lost = 1;
G.seen.boat = 1;
let S = null;
G.onSave = (s) => (S = s);
G.save();
S.t = Date.now();
fs.writeFileSync(out, JSON.stringify(S));
console.log(
  'hpMax',
  p.hpMax,
  'drops',
  p.dropMax,
  'has',
  Object.keys(p.has).join('+'),
  'flags',
  Object.keys(G.flags).join(),
);
