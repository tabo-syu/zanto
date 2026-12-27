// node tools/audio_render.js jobs.json outdir [port]   jobs: [{id, dur, state|timeline, sfx, ...}]  → outdir/id.f32 + index.json
const { chromium } = require('playwright-core');
const fs = require('fs'),
  path = require('path');
(async () => {
  const [, , jobsF, out, port = '8177'] = process.argv;
  const jobs = JSON.parse(fs.readFileSync(jobsF, 'utf8'));
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'],
  });
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('[pageerror]', String(e.stack || e).slice(0, 900)));
  p.on('console', (m) => {
    const t = m.text();
    if (!/404|favicon/.test(t)) console.log('[c]', t.slice(0, 600));
  });
  await p.goto(`http://localhost:${port}/tools/audio_test.html`);
  const idx = [];
  const cdp = await b.newBrowserCDPSession(),
    cpu = async () =>
      (await cdp.send('SystemInfo.getProcessInfo')).processInfo
        .filter((q) => q.type === 'renderer')
        .reduce((a, q) => a + q.cpuTime, 0);
  for (const j of jobs) {
    const c0 = await cpu();
    const r = await p.evaluate((j) => render(j), j).catch((e) => ({ err: String(e) }));
    r.cpu = (await cpu()) - c0;
    if (r.pcm) {
      fs.writeFileSync(path.join(out, j.id + '.f32'), Buffer.from(r.pcm, 'base64'));
      delete r.pcm;
    }
    if (r.log) {
      fs.writeFileSync(path.join(out, j.id + '.log.json'), JSON.stringify(r.log));
      delete r.log;
    }
    if (r.err) console.log('ERR', j.id, r.err);
    idx.push({ id: j.id, ...r });
  }
  let old = [];
  try {
    old = JSON.parse(fs.readFileSync(path.join(out, 'index.json')));
  } catch (e) {}
  const ids = new Set(idx.map((i) => i.id));
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify([...old.filter((o) => !ids.has(o.id)), ...idx]));
  if (process.argv[5] === 'cpu')
    for (const i of idx)
      console.log(i.id.padEnd(10), 'cpu ' + ((i.cpu / i.dur) * 100).toFixed(1) + '% of one core', 'nodes', i.made);
  console.log(
    'rendered',
    idx.length,
    'jobs,',
    idx.reduce((a, i) => a + (i.dur || 0), 0).toFixed(0) + 's audio in',
    idx.reduce((a, i) => a + (i.ms || 0), 0).toFixed(0) + 'ms',
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
