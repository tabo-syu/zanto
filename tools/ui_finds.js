// pictures of the card for a find and of the list: node tools/ui_finds.js prefix w h dpr touch
const { chromium } = require('playwright-core');
(async () => {
  const [, , pre, w = 960, h = 540, dpr = 1, touch = 0] = process.argv;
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
  await p
    .waitForFunction(() => document.getElementById('load') === null, { timeout: 20000 })
    .catch(() => console.log('no boot'));
  await p.evaluate(() => {
    Z.V.noAuto = 1;
  });
  await p.waitForTimeout(900);
  const ev = (f, a) => p.evaluate(f, a),
    shot = (n) => p.screenshot({ path: `${pre}_${n}.png` });
  await ev(() => {
    Z.UI.newGame();
    const G = Z.G;
    G.lampLit = 1;
    G.seen.boat = 1;
    G.player.place(38.5, 48.9, 2, -1.57);
    Z.V.snap = 1;
  });
  await p.waitForTimeout(1500);
  await ev(() => {
    const G = Z.G,
      i = G.items.find((i) => i.id === 'i_yard');
    G.player.place(i.x, i.y, i.z);
  });
  await p.waitForTimeout(2300);
  await shot('card');
  console.log('mode', await ev(() => Z.UI.mode));
  if (+touch) await p.touchscreen.tap(w / 2, h / 3);
  else await p.keyboard.press('KeyE');
  await p.waitForTimeout(400);
  console.log('mode after closing', await ev(() => Z.UI.mode));
  await ev(() => {
    const G = Z.G;
    for (const id of [
      'i_body',
      'i_h3',
      'i_shrine',
      'i_stub',
      'i_boat',
      'i_wheel',
      'i_sill',
      'i_balcony',
      'i_handle',
      'i_fall2',
    ])
      G.items.find((i) => i.id === id).got = 1;
    G.own();
    G.player.drops = 4;
    G.player.hp = 70;
  });
  await p.waitForTimeout(500);
  await shot('hud');
  await ev(() => {
    Z.UI.go('pause');
  });
  await p.waitForTimeout(300);
  await shot('pause');
  await ev(() => {
    Z.UI.go('bag');
    Z.UI.sel = 5;
  });
  await p.waitForTimeout(300);
  await shot('bag');
  if (!+touch) {
    for (const k of ['ArrowRight', 'ArrowDown', 'ArrowDown', 'Enter'])
      (await p.keyboard.press(k), await p.waitForTimeout(120));
    console.log('after the keys', await ev(() => [Z.UI.mode, Z.UI.sel]));
  }
  console.log(JSON.stringify(await ev(() => ({ ui: [Z.UI.w, Z.UI.h] }))));
  await b.close();
})();
