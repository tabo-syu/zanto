// scripted UI tour in the real page: node tools/ui.js w h dpr touch
const { chromium } = require('playwright-core');
(async () => {
  const [, , w = 960, h = 540, dpr = 1, touch = 0, only = ''] = process.argv;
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
    .waitForFunction(() => (window.Z && 0) || document.getElementById('load') === null, { timeout: 20000 })
    .catch(() => console.log('no boot'));
  await p.evaluate(() => {
    Z.V.noAuto = 1;
  });
  await p.waitForTimeout(1200);
  const shot = (n) => p.screenshot({ path: `shots/ui_${n}.png` });
  const ev = (f) => p.evaluate(f);
  const steps = {
    title: async () => {},
    start: async () => {
      await ev(() => {
        Z.UI.newGame();
      });
      await p.waitForTimeout(1800);
    },
    lamp: async () => {
      await ev(() => {
        const G = Z.G;
        G.lampLit = 1;
        G.lampT = 5;
        G.player.place(74.5, 68.2, 0, -1.57);
        Z.V.snap = 1;
        G.panTower = 0;
      });
      await p.waitForTimeout(700);
    },
    rest: async () => {
      await ev(() => {
        Z.G.player.sparks = 900;
        Z.G.player.set('rest');
        Z.G.rest();
        Z.G.openRest();
      });
      await p.waitForTimeout(600);
    },
    fight: async () => {
      await ev(() => {
        Z.UI.go('play');
        Z.G.player.set('idle');
        Z.G.player.place(41, 67.3, 2, 3.1);
        Z.V.snap = 1;
        Z.G.player.hp = 62;
        Z.G.player.sparks = 340;
      });
      await p.waitForTimeout(900);
    },
    pop: async () => {
      await ev(() => {
        Z.G.pop('身代わり人形', '身代わりになった', 'doll');
      });
      await p.waitForTimeout(400);
    },
    dead: async () => {
      await ev(() => {
        Z.UI.pops = [];
        Z.G.player.hurt(500, 1, {});
      });
      await p.waitForTimeout(2300);
    },
    pause: async () => {
      await p.waitForTimeout(3000);
      await ev(() => {
        Z.UI.go('pause');
      });
      await p.waitForTimeout(300);
    },
    controls: async () => {
      await ev(() => {
        Z.UI.go('controls');
      });
      await p.waitForTimeout(300);
    },
  };
  for (const k in steps) {
    await steps[k]();
    if (!only || only.split(',').includes(k)) await shot(k);
  }
  console.log(
    JSON.stringify(
      await ev(() => ({
        mode: Z.UI.mode,
        base: [Z.V.baseW, Z.V.baseH],
        ui: [Z.UI.w, Z.UI.h],
        cv: [document.getElementById('c').width, document.getElementById('c').height],
        st: Z.V.g.stats,
      })),
    ),
  );
  await b.close();
})();
