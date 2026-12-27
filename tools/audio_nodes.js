// node tools/audio_nodes.js [minutes] [port] — counts live audio nodes over a long, busy simulated session (Chrome's own WebAudio inspector)
const { chromium } = require('playwright-core');
(async () => {
  const [, , min = '5', port = '8177'] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--js-flags=--expose-gc'],
  });
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('[e]', String(e).slice(0, 400)));
  const cdp = await p.context().newCDPSession(p);
  let made = 0,
    gone = 0;
  cdp.on('WebAudio.audioNodeCreated', () => made++);
  cdp.on('WebAudio.audioNodeWillBeDestroyed', () => gone++);
  await cdp.send('WebAudio.enable');
  await p.goto(`http://localhost:${port}/tools/audio_test.html`);
  await p.exposeFunction('probe', (t, st) => {
    console.log(
      `t=${String(Math.round(t)).padStart(3)}s  alive nodes ${made - gone}  (created ${made})  voices ${st.voices}  tracked sources ${st.src}  tracks ${st.tracks}`,
    );
  });
  const r = await p.evaluate(async (min) => {
    const dur = min * 60,
      C = new OfflineAudioContext(2, 48000 * dur, 48000),
      E = Z.Audio._build(C, { seed: 4 });
    await E.ready;
    const names = E.names,
      zones = ['plaza', 'town', 'aqua', 'works', 'canyon', 'cave', 'cist', 'tower', 'roof'],
      S = { lamp: 0.9, cuts: { s1: 1, s2: 1, s3: 1, s4: 1, s5: 1 }, hp: 1 };
    let last = 0,
      n = 0,
      next = 0,
      err = null,
      maxV = 0;
    const fr = (t) => {
      const m = t % 75;
      S.boss = m > 40 ? (m > 58 ? 2 : 1) : 0;
      S.zone = zones[((t / 8) | 0) % 9];
      S.danger = t % 20 > 12 ? 1 : 0;
      try {
        E.update(t - last, S);
        if (Math.random() < 0.3)
          E.sfx(names[(Math.random() * names.length) | 0], {
            vol: Math.random(),
            pan: Math.random() * 2 - 1,
            lp: Math.random() < 0.3 ? 0.6 : 0,
            mat: ['stone', 'wood', 'water', 'metal'][(Math.random() * 4) | 0],
          });
      } catch (e) {
        err = String(e.stack || e);
      }
      last = t;
      maxV = Math.max(maxV, E.stats().voices);
    };
    fr(0);
    await new Promise((ok) => {
      let k = 1;
      const step = () => {
        const q = (Math.round(((k++ / 20) * 48000) / 128) * 128) / 48000;
        if (q >= dur - 0.01) return;
        C.suspend(q).then(async () => {
          fr(C.currentTime);
          if (C.currentTime >= next) {
            next += 30;
            gc();
            await new Promise((r) => setTimeout(r, 60));
            gc();
            await new Promise((r) => setTimeout(r, 60));
            const st = E.stats();
            await probe(C.currentTime, { ...st, tracks: st.tracks.join('+') });
          }
          step();
          C.resume();
        });
      };
      step();
      C.startRendering().then(ok);
    });
    return { err, maxV };
  }, +min);
  console.log(JSON.stringify(r));
  await b.close();
})();
