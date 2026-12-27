// is the hero visible wherever one can stand? node tools/seen.js [step=2] [out.png]   (with tools/withserver.sh)
const log = console.log;
console.log = () => {};
const R = require('./reach.js');
const { N, show, open } = R;
show('start');
for (const f of [
  's1',
  'court',
  's5',
  's2',
  'cw1',
  'v_yard',
  'drain',
  'v_face',
  's3',
  'cell',
  's4',
  'plank',
  'shrine',
  'house',
])
  try {
    open(f);
  } catch (e) {}
const S = show('x');
console.log = log;
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const st = +(process.argv[2] || 2),
    out = process.argv[3] || 'shots/seen.png';
  const P = [];
  for (const n of N)
    if (S.has(n.id) && !n.block && n.x % st === 0 && n.y % st === 0) P.push([n.x + 0.5, n.y + 0.5, n.z]);
  log('places', P.length);
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => log('[e]', String(e).slice(0, 600)));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/tools/play.html');
  await p.waitForTimeout(400);
  await p.evaluate(() => {
    size(260, 200, 1);
    G.god = 1;
    G.lampLit = 1;
    for (const k of [
      's1',
      'court',
      's5',
      's2',
      'cw1',
      'v_yard',
      'drain',
      'v_face',
      's3',
      'cell',
      's4',
      'plank',
      'shrine',
      'house',
    ])
      G.flags[k] = 1;
    G.applyFlags();
    G.items.forEach((i) => (i.got = 1));
    window.I0 = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
    let pc = null;
    Object.defineProperty(V, 'pcell', {
      get() {
        return pc;
      },
      set(o) {
        if (window.NOH) o.a = 0;
        pc = o;
      },
    });
    const c = document.createElement('canvas');
    const x = c.getContext('2d', { willReadFrequently: true });
    const grab = () => {
      V.frame(0, 1);
      c.width = V.canvas.width;
      c.height = V.canvas.height;
      x.drawImage(V.canvas, 0, 0);
      return x.getImageData(0, 0, c.width, c.height).data;
    };
    window.look = (l) =>
      l.map(([X, Y, Z0]) => {
        const pl = G.player;
        G.foes = [];
        pl.hp = pl.hpMax;
        pl.dead = 0;
        G.dead = null;
        G.region = null;
        pl.place(X, Y, Z0, 1.57);
        G.lock = 0;
        V.jump = 1;
        V.snap = 1;
        V.prev();
        G.step({ ...I0 }, Z.DT);
        const dz = Math.abs(pl.z - Z0);
        for (let i = 0; i < 9; i++) {
          for (let k = 0; k < 3; k++) {
            G.foes = [];
            V.prev();
            G.step({ ...I0 }, Z.DT);
          }
          pl.place(X, Y, Z0, 1.57);
          V.prev();
          V.frame(0.05, 1);
        }
        window.NOH = 0;
        const a = grab();
        window.NOH = 1;
        const b = grab();
        window.NOH = 0;
        let n = 0;
        for (let i = 0; i < a.length; i += 4)
          if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++;
        return [n, +dz.toFixed(1), G.region ? G.region.name : ''];
      });
  });
  const res = [];
  for (let i = 0; i < P.length; i += 20) {
    const r = await p.evaluate((l) => look(l), P.slice(i, i + 20));
    r.forEach((q, k) => res.push([...P[i + k], ...q]));
    if (i % 400 === 0) log(i, new Date().toISOString().slice(14, 19));
  }
  fs.writeFileSync('shots/seen.json', JSON.stringify(res));
  const v = res.map((r) => r[3]).sort((a, b) => a - b);
  log('median', v[v.length >> 1], 'p5', v[Math.floor(v.length * 0.05)], 'min', v[0]);
  const M = v[v.length >> 1];
  const bad = res.filter((r) => r[3] < M * 0.35);
  log('hidden places', bad.length);
  for (const r of bad.slice(0, 80)) log(r.join(' '));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
