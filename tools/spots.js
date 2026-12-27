// pictures of places: node tools/spots.js out.png '[[x,y,z,dir,"js before","js each frame"],...]' [w h cols frames]
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [, , out, js, w = 300, h = 220, cols = 3, frames = 80, sc = 2] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => console.log('[e]', String(e).slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('[c]', m.text().slice(0, 600)));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/tools/play.html');
  await p.waitForTimeout(400);
  const d = await p.evaluate(
    ([w, h, js, cols, frames, sc]) => {
      size(w, h, 1);
      G.god = 1;
      const L = JSON.parse(js);
      const c = document.createElement('canvas');
      c.width = cols * (w * sc + 4);
      c.height = Math.ceil(L.length / cols) * (h * sc + 4);
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      const I = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
      L.forEach(([X, Y, Z0, dir, pre, each], k) => {
        if (pre) eval(pre);
        tp(X, Y, Z0, dir ?? 1.57);
        const f = each ? new Function('i', 'I', each) : null;
        const J = { ...I };
        for (let i = 0; i < frames; i++) {
          V.prev();
          if (f) f(i, J);
          G.step({ ...J }, Z.DT);
          if (i > frames - 4 || i % 6 === 0) draw(1);
        }
        x.drawImage(V.canvas, (k % cols) * (w * sc + 4), Math.floor(k / cols) * (h * sc + 4), w * sc, h * sc);
      });
      return c.toDataURL('image/png');
    },
    [+w, +h, js, +cols, +frames, +sc],
  );
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
