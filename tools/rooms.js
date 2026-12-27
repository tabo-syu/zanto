// one picture per place: node tools/rooms.js list.txt out.png w h scale cols [extra js]. list lines: x,y,z[,dir]
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [, , list, out, w = 480, h = 270, sc = 1, cols = 4, extra = ''] = process.argv;
  const L = fs.readFileSync(list, 'utf8').trim().split('\n');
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
    ([L, w, h, sc, cols, extra]) => {
      size(w, h, 1);
      G.god = 1;
      for (const k of ['s1', 's2', 's2lid', 's3', 's5']) G.flags[k] = 1;
      G.lampLit = 1;
      G.applyFlags();
      if (extra) eval(extra);
      const c = document.createElement('canvas');
      c.width = cols * (w * sc + 4);
      c.height = Math.ceil(L.length / cols) * (h * sc + 4);
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.font = '11px sans-serif';
      L.forEach((l, i) => {
        const [a, b, z, dir] = l.split(',').map(Number);
        tp(a, b, z, dir ?? 1.57);
        run(8);
        draw(4);
        const X = (i % cols) * (w * sc + 4),
          Y = Math.floor(i / cols) * (h * sc + 4);
        x.drawImage(V.canvas, X, Y, w * sc, h * sc);
        x.fillStyle = '#ff0';
        x.fillText(l + ' ' + (G.region ? G.region.name : '-') + ' ' + G.zone, X + 4, Y + 12);
      });
      return c.toDataURL('image/png');
    },
    [L, +w, +h, +sc, +cols, extra],
  );
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
