// the fighting bot plays inside the real page while the camera films.
// node tools/live.js skill seed outPrefix everySeconds [w h scale] [drawEvery]
const { chromium } = require('playwright-core');
const fs = require('fs'),
  path = require('path');
(async () => {
  const [, , skill = '.5', seed = '2', out = 'shots/live1/a', every = 12, w = 480, h = 270, sc = 1, de = 10] =
    process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 900)));
  p.on('console', (m) => {
    const t = m.text();
    if (!/GL Driver|404/.test(t)) console.log(t.slice(0, 700));
  });
  let n = 0;
  const list = [];
  await p.exposeFunction('_shot', (d, info) => {
    const f = `${out}_${String(n++).padStart(3, '0')}.png`;
    fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
    list.push([f, info]);
  });
  await p.goto('http://localhost:8123/tools/play.html');
  await p.waitForTimeout(400);
  const src = {};
  for (const k of ['bot', 'play', 'run']) src[k] = fs.readFileSync(path.join(__dirname, k + '.js'), 'utf8');
  const r = await p.evaluate(
    ([src, skill, seed, every, w, h, sc, de, env]) => {
      size(w, h, sc);
      V.noAuto = 1;
      window.process = {
        argv: ['', '', String(skill), String(seed), ''],
        env,
        exit(c) {
          throw new Error('exit ' + c);
        },
        on() {},
      };
      const mods = {};
      window.require = (n) => {
        n = n.replace('./', '').replace('.js', '');
        if (n === 'load') return () => Z;
        if (n === 'fs') return {};
        if (mods[n]) return mods[n].exports;
        const m = (mods[n] = { exports: {} });
        new Function('module', 'exports', 'require', 'process', src[n])(m, m.exports, require, window.process);
        return m.exports;
      };
      const step = G.step;
      let t = 0;
      const errs = {};
      const ev = Math.round(every * 60);
      const shots = [];
      G.step = (I, dt) => {
        V.prev();
        step(I, dt);
        t++;
        const q = ev - (t % ev || ev);
        try {
          if (q === 44) V.snap = 1;
          if (q < 44 ? q % 2 === 0 : t % de === 0) V.frame(q < 44 ? 2 / 60 : de / 60, 1);
        } catch (e) {
          const k = String(e.stack).split('\n').slice(0, 3).join(' ');
          errs[k] = (errs[k] || 0) + 1;
        }
        if (q === 0) {
          const P = G.player;
          shots.push([
            V.canvas.toDataURL('image/png'),
            `${(t / 60) | 0}s ${G.zone} (${P.x.toFixed(0)},${P.y.toFixed(0)},${P.z.toFixed(1)}) hp${P.hp | 0}/${P.hpMax} ${P.act} deaths${G.stats.deaths}`,
          ]);
        }
      };
      let fail = null;
      try {
        require('run');
      } catch (e) {
        fail = String(e.stack || e).slice(0, 400);
      }
      for (const s of shots) _shot(...s);
      return { ticks: t, errs, fail, gl: V.g.gl.getError() };
    },
    [src, skill, seed, +every, +w, +h, +sc, +de, { GRAVE: process.env.GRAVE, HAS: process.env.HAS }],
  );
  await p.waitForTimeout(600);
  console.log(JSON.stringify(r, null, 1));
  fs.writeFileSync(out + '.txt', list.map((s) => s.join(' | ')).join('\n'));
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
