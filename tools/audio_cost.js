// node tools/audio_cost.js [port] — generation cost of every buffer in a cold page, real AudioContext start-up, scheduling cost of update()
const { chromium } = require('playwright-core');
(async () => {
  const port = process.argv[2] || 8177;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
  });
  for (let i = 0; i < 3; i++) {
    const c = await b.newContext(),
      p = await c.newPage();
    p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 600)));
    await p.goto(`http://localhost:${port}/tools/audio_test.html`);
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const C = new OfflineAudioContext(2, 128, 48000),
        mk = Z.Audio._makers(C),
        o = [];
      let tot = 0,
        first = 0;
      for (const k of [...Z.Audio._first, ...Object.keys(mk).filter((k) => !Z.Audio._first.includes(k))]) {
        const t = performance.now();
        mk[k]();
        const d = performance.now() - t;
        tot += d;
        if (Z.Audio._first.includes(k)) first += d;
        o.push(k + ' ' + d.toFixed(1));
      }
      return { first: first.toFixed(1), tot: tot.toFixed(1), o: o.join(', ') };
    });
    console.log(r.first, 'ms before the first sound,', r.tot, 'ms all —', i ? '' : r.o);
    await c.close();
  }
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 600)));
  await p.goto(`http://localhost:${port}/tools/audio_test.html`);
  await p.waitForTimeout(300);
  const r = await p.evaluate(async () => {
    const t0 = performance.now();
    Z.Audio.init();
    const init = performance.now() - t0;
    const u = [];
    let last = performance.now();
    const s = { zone: 'plaza', lamp: 1, cuts: { s1: 1, s2: 1, s3: 1, s4: 1, s5: 1 }, danger: 0, boss: 0, hp: 1 };
    const end = last + 9000;
    let n = 0;
    await new Promise((res) => {
      const f = () => {
        const t = performance.now();
        if (t > end) return res();
        if (n === 200) {
          s.zone = 'tower';
          s.danger = 1;
        }
        if (n === 350) s.boss = 2;
        if (n % 20 === 5) Z.Audio.sfx('hit', { vol: 1 });
        const a = performance.now();
        Z.Audio.update((t - last) / 1000, s);
        u.push(performance.now() - a);
        last = t;
        n++;
        requestAnimationFrame(f);
      };
      f();
    });
    u.sort((a, b) => a - b);
    return {
      init: init.toFixed(1),
      frames: n,
      median: u[u.length >> 1].toFixed(3),
      p95: u[(u.length * 0.95) | 0].toFixed(2),
      max: u[u.length - 1].toFixed(1),
      stats: JSON.stringify(Z.Audio.stats()),
    };
  });
  console.log('real context:', JSON.stringify(r));
  await b.close();
})();
