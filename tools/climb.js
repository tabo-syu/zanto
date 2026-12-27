// the long ladder, cut open at several heights. node tools/climb.js out.png w h cols z z z …
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [, , out, w, h, cols, ...zs] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => console.log('[e]', String(e).slice(0, 900)));
  p.on('console', (m) => {
    if (!/GL Driver|404/.test(m.text())) console.log('[c]', m.text().slice(0, 400));
  });
  await p.goto((process.env.QA_BASE || 'http://localhost:8123') + '/tools/play.html');
  await p.waitForTimeout(400);
  const d = await p.evaluate(
    ([w, h, cols, zs]) => {
      size(w, h, 1);
      G.god = 1;
      G.lampLit = 1;
      G.applyFlags();
      G.foes = [];
      const c = document.createElement('canvas');
      c.width = cols * (w + 4);
      c.height = Math.ceil(zs.length / cols) * (h + 4);
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.font = '11px sans-serif';
      const l = G.objs.find((o) => o.id === 'lI');
      zs.forEach((z, i) => {
        tp(39.5, 61.2, -20, -1.57);
        run(3);
        G.player.startClimb(l, 0);
        G.player.z = Math.max(-19.7, z - 0.8);
        let n = 0;
        while (G.player.act === 'climb' && G.player.z < z && n++ < 60) {
          G.step({ mag: 1, ang: -1.5708, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 }, Z.DT);
          if (n % 3 === 0) draw(1);
        }
        draw(2);
        const X = (i % cols) * (w + 4),
          Y = Math.floor(i / cols) * (h + 4);
        x.drawImage(V.canvas, X, Y, w, h);
        x.fillStyle = '#ff0';
        x.fillText(
          'z ' + G.player.z.toFixed(1) + ' ' + (G.slice ? 'slice' : '') + ' ' + (G.region ? G.region.name : '-'),
          X + 4,
          Y + 12,
        );
      });
      return c.toDataURL('image/png');
    },
    [+w, +h, +cols, zs.map(Number)],
  );
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
