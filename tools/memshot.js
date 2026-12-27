// film of the memories: node tools/memshot.js out.png "m1,m2" "0,1.5,3,4.5" [w h scale]
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [, , out, ids, ts = '-1,1,3,5', w = 230, h = 150, sc = 2] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => console.log('[e]', String(e).slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && console.log('[c]', m.text().slice(0, 300)));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/tools/play.html');
  await p.waitForTimeout(400);
  const d = await p.evaluate(
    ([w, h, sc, ids, ts]) => {
      size(w, h, 1);
      G.god = 1;
      G.lampLit = 1;
      G.flags.drain = 1;
      G.applyFlags();
      G.foes = [];
      for (const f of ['dead_watch1', 'dead_golem', 'dead_watch2']) G.flags[f] = 1;
      const L = ids.split(','),
        T = ts.split(',').map(Number);
      const c = document.createElement('canvas');
      c.width = T.length * (w * sc + 4);
      c.height = L.length * (h * sc + 4);
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      const I = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
      L.forEach((id, r) => {
        const i = G.items.find((q) => q.id === id);
        G.foes = [];
        G.memo = null;
        G.camTo = null;
        V.memK = 0;
        const at = {
          m6: [16.4, 88.4, 16.4, 86.6],
          m3: [54.2, 77.5, 53, 77.5],
          m8: [89.6, 81.6, 89.6, 80.9],
          m9: [76.3, 84.7, 76.4, 81.6],
          m12: [79.9, 34.7, 79.9, 34.7],
          m11: [96, 71.8, 96, 71],
        }[id] || [i.x + 0.1, i.y + 2.4];
        tp(at[0], at[1], i.z, -1.57);
        const step = (n) => {
          for (let k = 0; k < n; k++) {
            G.foes = [];
            V.prev();
            G.step({ ...I }, Z.DT);
            if (k % 4 === 0 || k > n - 3) draw(1);
          }
        };
        step(40);
        let now = null;
        T.forEach((t, k) => {
          if (t < 0) {
            step(20);
          } else {
            if (now === null) {
              G.player.place(at[2] ?? i.x, at[3] ?? i.y + 1.7, i.z, -1.57);
              step(2);
              now = 0;
              if (!G.memo) throw new Error('no scene ' + id);
            }
            const n = Math.max(1, Math.round((t - G.memo.t) * 60));
            step(n);
          }
          x.drawImage(V.canvas, k * (w * sc + 4), r * (h * sc + 4), w * sc, h * sc);
        });
        for (let k = 0; k < 600 && G.memo; k++) G.step({ ...I }, Z.DT);
      });
      return c.toDataURL('image/png');
    },
    [+w, +h, +sc, ids, ts],
  );
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
