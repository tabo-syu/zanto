// every ladder, up from the foot and down from the top, from the middle and a little beside it
process.argv[2] = '0';
const B = require('./bot.js');
const { Z, G, I0 } = B;
const p = () => G.player;
let bad = 0;
G.init(Z.makeLevel());
const L = G.L.objs.filter((o) => o.t === 'ladder');
for (const sy of [1.7, 0.9, 0.45, 0.15])
  for (const l of L)
    for (const dx of [-1, -0.7, -0.4, -0.2, 0, 0.2, 0.4, 0.7, 1])
      for (const up of [1, 0]) {
        if ((!up && Math.abs(dx) > 0.5) || (up && l.id === 'lH')) continue;
        G.init(Z.makeLevel());
        for (const k of ['s1']) G.flags[k] = 1;
        G.applyFlags();
        G.foes = [];
        G.god = 1;
        for (const i of G.items) i.got = 1;
        const top = l.z1;
        if (!up && sy < 1.7) continue;
        p().place(l.x + 0.5 + dx, up ? l.y + sy : l.y - 1.4, up ? l.z0 : l.z1, up ? -1.57 : 1.57);
        let c = 0,
          i = 0;
        for (; i < 400; i++) {
          G.step({ ...I0, mag: 1, ang: up ? -1.5708 : 1.5708 }, Z.DT);
          if (p().act === 'climb') c++;
          else if (c) break;
        }
        const ok = c > 10 && Math.abs(p().z - (up ? l.z1 : l.z0)) < 0.2;
        if (!ok) {
          bad++;
          console.log(
            'FAIL',
            l.id,
            up ? 'up' : 'down',
            'dx',
            dx,
            'from',
            sy,
            '→',
            p().x.toFixed(2),
            p().y.toFixed(2),
            p().z.toFixed(2),
            p().act,
            'climb ticks',
            c,
          );
        }
      }
console.log(bad ? bad + ' failures' : L.length + ' ladders ok, both ways');
