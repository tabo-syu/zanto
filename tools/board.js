// storyboard of a recorded bot run. node tools/board.js rec.json outPrefix count [w h scale] [from to]
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [, , rec, out, count = 32, w = 480, h = 270, sc = 1, from = 0, to = 1] = process.argv;
  const R = JSON.parse(fs.readFileSync(rec));
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 900)));
  await p.goto('http://localhost:8123/tools/play.html');
  await p.waitForTimeout(400);
  await p.evaluate(
    ([R, w, h, sc]) => {
      size(w, h, sc);
      V.noAuto = 1;
      G.rng = new Z.RNG(R.seed * 131 + 7);
      G.init(Z.makeLevel());
      G.god = false;
      V.level();
      window.R = R;
      window.at = 0;
      window.tick = 0;
      window.cmd = (c) => {
        if (c[0] === 'cmd') {
          if (c[1] === 'unlock') {
            G.panTower = 0;
            G.lock = 0;
          }
        } else G[c[0]](...c.slice(1));
      };
      window.adv = (to, lead) => {
        while (at < R.log.length && tick < to) {
          const e = R.log[at++];
          if (Array.isArray(e)) {
            cmd(e);
            continue;
          }
          V.prev();
          G.step(e, Z.DT);
          tick++;
          if (to - tick < lead) {
            if (to - tick === lead - 1) {
              V.snap = 1;
            }
            if ((to - tick) % 2 === 0) V.frame(2 / 60, 1);
          }
        }
      };
    },
    [R, +w, +h, +sc],
  );
  const total = R.log.filter((e) => !Array.isArray(e)).length,
    a = total * +from,
    z = total * +to;
  const shots = [];
  const t0 = Date.now();
  for (let i = 0; i < +count; i++) {
    const t = Math.round(a + ((z - a) * (i + 0.5)) / +count);
    const d = await p.evaluate(
      ([t]) => {
        adv(t, 44);
        const P = G.player;
        return {
          img: V.canvas.toDataURL('image/png'),
          info: `${(tick / 60) | 0}s ${G.zone} (${P.x.toFixed(0)},${P.y.toFixed(0)},${P.z.toFixed(1)}) hp${P.hp | 0} ${P.act} d${G.stats.deaths}`,
        };
      },
      [t],
    );
    const f = `${out}_${String(i).padStart(2, '0')}.png`;
    fs.writeFileSync(f, Buffer.from(d.img.split(',')[1], 'base64'));
    shots.push([f, d.info]);
  }
  const end = await p.evaluate(() => {
    adv(1e9, 0);
    return [G.player.x, G.player.y, G.player.z, G.stats.deaths, G.stats.kills];
  });
  console.log(
    'end page',
    JSON.stringify(end),
    'end node',
    JSON.stringify(R.end),
    (((Date.now() - t0) / 1000) | 0) + 's',
  );
  fs.writeFileSync(out + '.txt', shots.map((s) => s.join(' | ')).join('\n'));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
