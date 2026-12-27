const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 900)));
  await p.goto('http://localhost:8123/tools/play.html');
  await p.waitForTimeout(400);
  for (const [n, x, y, z] of [
    ['plaza', 74, 69, 0],
    ['town', 40, 67, 2],
    ['works', 112, 85, 2],
    ['canyon', 75, 90, -12],
    ['cave', 60, 65, -12],
    ['graves', 46.6, 75.8, -20],
    ['brink', 46.5, 98.4, -12],
    ['tower', 74, 50, 0],
  ]) {
    const r = await p.evaluate(
      ([x, y, z]) => {
        G.god = 1;
        size(480, 270, 1);
        tp(x, y, z, 1);
        run(30);
        const t = { step: 0, view: 0, parts: {} };
        const N = 60;
        for (let i = 0; i < N; i++) {
          let a = performance.now();
          V.prev();
          G.step({ ...I0, mag: 0.4, ang: i * 0.1 }, Z.DT);
          let b = performance.now();
          const R = V.g.render;
          V.g.render = () => {};
          V.frame(1 / 60, 1);
          V.g.render = R;
          let c = performance.now();
          t.step += b - a;
          t.view += c - b;
        }
        const gl0 = performance.now();
        for (let i = 0; i < 10; i++) V.frame(1 / 60, 1);
        V.g.gl.finish();
        const gl = (performance.now() - gl0) / 10;
        return {
          step: +(t.step / N).toFixed(2),
          view: +(t.view / N).toFixed(2),
          fullSwiftshader: +gl.toFixed(1),
          spr: V.g.stats,
        };
      },
      [x, y, z],
    );
    console.log(n, JSON.stringify(r));
  }
  const g = await p.evaluate(() => {
    const o = {};
    const t = performance.now();
    Z.G.geo.clipMap(Z.G.geo.regions[1], {});
    o.clip = performance.now() - t;
    return o;
  });
  console.log(JSON.stringify(g));
  await b.close();
})();
