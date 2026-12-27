const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const run = async (data, block) => {
    const c = await b.newContext({ viewport: { width: 480, height: 270 } });
    const p = await c.newPage();
    p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 600)));
    await p.addInitScript(
      ([d, block]) => {
        if (block)
          Object.defineProperty(window, 'localStorage', {
            get() {
              throw new Error('blocked');
            },
          });
        window.claude = {
          hot: {
            snapshot(f) {
              window.__snap = f;
            },
            ready(f) {
              setTimeout(() => f(d || {}), 50);
            },
          },
        };
      },
      [data, block],
    );
    await p.goto('http://localhost:8123/index.html');
    await p.waitForFunction(() => document.getElementById('load') === null, { timeout: 20000 });
    await p.waitForTimeout(400);
    return p;
  };
  let p = await run(null, true);
  await p.evaluate(() => {
    Z.V.noAuto = 1;
    Z.UI.newGame();
  });
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    const G = Z.G;
    G.lampLit = 1;
    G.flags.s1 = 1;
    G.flags.t3 = 1;
    G.player.sparks = 321;
    G.foes = [];
    G.player.place(44, 41, 7, 0);
  });
  await p.waitForTimeout(1500);
  const d = await p.evaluate(() => window.__snap());
  console.log(
    'snapshot',
    JSON.stringify(d).length,
    'bytes on',
    d.on,
    'at',
    JSON.stringify(d.save.at && [d.save.at.x, d.save.at.y, d.save.at.z]),
  );
  await p.close();
  p = await run(d, true);
  console.log(
    'after the reload',
    JSON.stringify(
      await p.evaluate(() => [
        Z.UI.mode,
        Z.G.player.x,
        Z.G.player.y,
        Z.G.player.z,
        Z.G.player.sparks,
        Object.keys(Z.G.flags),
        Z.UI.items && Z.UI.items.map((i) => i.s),
      ]),
    ),
  );
  await p.close();
  p = await run(null, false);
  console.log('first visit', await p.evaluate(() => [Z.UI.mode, Z.UI.items && Z.UI.items.length]));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
