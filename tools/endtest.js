const { chromium } = require('playwright-core');
(async () => {
  const [, , w = 960, h = 540, dpr = 1, touch = 0] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const c = await b.newContext({
    viewport: { width: +w, height: +h },
    deviceScaleFactor: +dpr,
    hasTouch: !!+touch,
    isMobile: !!+touch,
  });
  const p = await c.newPage();
  p.on('console', (m) => {
    const t = m.text();
    if (!/GL Driver|404/.test(t)) console.log('[c]', t.slice(0, 600));
  });
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 900)));
  await p.goto('http://localhost:8123/index.html');
  await p.waitForFunction(() => document.getElementById('load') === null, { timeout: 20000 });
  await p.evaluate(() => {
    Z.V.noAuto = 1;
    Z.UI.newGame();
    const G = Z.G;
    G.lampLit = 1;
    for (const k of ['s1', 's2', 's3', 's4', 's5', 'court', 'drain', 'plank', 'bossDead']) G.flags[k] = 1;
    G.applyFlags();
    G.stats.time = 2712;
    G.stats.deaths = 14;
    G.path = [];
    let x = 21,
      y = 74;
    const P = [
      [21, 74, 0],
      [45, 74, 0],
      [60, 74, 0],
      [74, 68, 0],
      [60, 67, 0],
      [50, 67, 2],
      [28, 67, 2],
      [17, 61, 2],
      [17, 42, 7],
      [30, 40, 7],
      [50, 40, 7],
      [52, 50, 6],
      [57, 58, 5],
      [60, 61, 5],
      [60, 63, 0],
      [60, 61, 5],
      [56, 66, 5],
      [56, 77, 8],
      [100, 77, 8],
      [112, 82, 8],
      [124, 82, 5],
      [112, 85, 2],
      [113, 87, -4],
      [116, 76, -4],
      [102, 78, -4],
      [98, 88, -4],
      [98, 91, -12],
      [60, 88, -12],
      [46, 98, -12],
      [46, 100, -20],
      [46, 76, -20],
      [28, 73, -20],
      [27, 70, -19],
      [25, 61, -20],
      [39, 61, -20],
      [39, 60, 2],
      [43, 63, 2],
      [43, 66, 2],
      [22, 72, 0],
      [36, 78, -4],
      [46, 72, -12],
      [44, 67, -12],
      [28, 68, -2],
      [27, 60, 2],
      [44, 67, -12],
      [60, 65, -12],
      [70, 64, -12],
      [82, 66, -12],
      [82, 66, 0],
      [82, 66, -12],
      [82, 56, -9],
      [66, 52, -9],
      [66, 45, -9],
      [95, 45, -9],
      [95, 38, -9],
      [80, 45, -9],
      [66, 50, -9],
      [78, 51, -15],
      [91, 37, -15],
      [91, 31, -15],
      [102, 28, -7],
      [88, 25, 0],
      [87, 42, 0],
      [74, 50, 0],
      [74, 64, 0],
      [65, 57, 0],
      [65, 43, 6],
      [68, 57, 6],
      [83, 55, 6],
      [83, 42, 12],
      [74, 48, 12],
      [77, 58, 12],
      [69, 61, 12],
      [69, 63, 12],
      [84, 63, 18],
      [66, 60, 18],
      [66, 63, 18],
      [66, 63, 0],
      [66, 63, 18],
      [74, 58, 18],
      [74, 49, 18],
    ];
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1],
        q = P[i];
      const n = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.abs(q[2] - a[2]));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        G.path.push([a[0] + (q[0] - a[0]) * t, a[1] + (q[1] - a[1]) * t, a[2] + (q[2] - a[2]) * t]);
      }
    }
    G.deaths = [
      [40, 67, 2],
      [17, 52, 4],
      [72, 77, 8],
      [112, 85, 2],
      [70, 66, -12],
      [70, 65, -12],
      [90, 46, -9],
      [74, 52, 0],
      [74, 44, 18],
    ];
    G.player.place(74.5, 48.6, 18, -1.57);
    Z.V.snap = 1;
    for (let i = 0; i < 30; i++) G.step({ mag: 0, ang: 0, aim: null }, 1 / 60);
    G.ending();
  });
  const shots = process.argv[6] ? process.argv[6].split(',') : [2, 4, 6.5, 8, 14, 20];
  let last = 0;
  const t0 = Date.now();
  for (const s of shots) {
    await p
      .waitForFunction((q) => Z.G.endS && Z.G.endS.t >= q, s, { timeout: 240000 })
      .catch(() => console.log('timeout at', s));
    await p.screenshot({ path: `shots/end_${s}.png` });
    console.log(s, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
