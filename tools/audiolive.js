// the real page with sound running: starts by a real key press, fights, rides, opens; reports errors and what the engine says
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 480, height: 270 } });
  p.on('console', (m) => {
    const t = m.text();
    if (!/GL Driver|404/.test(t)) console.log('[c]', t.slice(0, 600));
  });
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 900)));
  await p.goto('http://localhost:8123/index.html');
  await p.waitForFunction(() => document.getElementById('load') === null, { timeout: 20000 });
  await p.evaluate(() => {
    Z.V.noAuto = 1;
    Z.UI.t0 = Z.UI.t - 6;
    window.names = {};
    const f = Z.Audio.sfx;
    Z.Audio.sfx = (n, o) => {
      names[n] = (names[n] || 0) + 1;
      return f(n, o);
    };
  });
  await p.waitForFunction(() => Z.UI.items && Z.UI.items.length);
  await p.keyboard.press('KeyJ');
  await p.waitForFunction(() => Z.UI.mode === 'play', { timeout: 9000 });
  await p.waitForTimeout(800);
  console.log('after start', JSON.stringify(await p.evaluate(() => Z.Audio.stats && Z.Audio.stats())));
  await p.evaluate(() => {
    const G = Z.G;
    G.lampLit = 1;
    G.god = 1;
    G.player.place(41, 67, 2, 0);
    Z.V.snap = 1;
  });
  for (let i = 0; i < 14; i++) {
    await p.keyboard.press(i % 5 === 4 ? 'Space' : 'KeyJ');
    await p.waitForTimeout(260);
  }
  console.log('fight', JSON.stringify(await p.evaluate(() => [Z.G.zone, Z.Audio.stats && Z.Audio.stats(), names])));
  await p.evaluate(() => {
    const G = Z.G;
    G.player.place(60.5, 61.2, 5, 1.57);
    Z.V.snap = 1;
    G.foes = [];
  });
  await p.waitForTimeout(500);
  await p.keyboard.press('KeyE');
  await p.waitForTimeout(3500);
  console.log('s1', await p.evaluate(() => [Z.G.flags.s1, names.shortcut, names.kick, names.ladder]));
  await p.evaluate(() => {
    const G = Z.G;
    for (const k of ['s2', 's3', 's4', 's5']) G.flags[k] = 1;
    G.applyFlags();
    G.player.place(74.5, 55.5, 18, -1.57);
    Z.V.snap = 1;
    G.spawnFoes();
  });
  await p.waitForTimeout(700);
  await p.evaluate(() => {
    Z.G.player.place(74.5, 58.2, 18, -1.57);
  });
  await p.waitForTimeout(300);
  await p.keyboard.press('KeyE');
  await p.waitForTimeout(8000);
  console.log(
    'boss',
    JSON.stringify(
      await p.evaluate(() => [Z.G.bossOn, Z.G.boss && Z.G.boss.st, Z.Audio.stats && Z.Audio.stats(), names]),
    ),
  );
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
