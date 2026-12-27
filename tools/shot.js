// usage: node tools/shot.js page.html "js expr evaluated in page" out.png [w h]
const { chromium } = require('playwright-core');
(async () => {
  const [, , page, expr, out, w = '960', h = '540'] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', (m) => console.log('[c]', m.text().slice(0, 900)));
  p.on('pageerror', (e) => console.log('[e]', String(e).slice(0, 1500)));
  await p.goto('http://localhost:8123/' + page);
  await p.waitForTimeout(300);
  const list = expr.split('@@'),
    outs = out.split(',');
  for (let i = 0; i < list.length; i++) {
    const r = await p.evaluate(list[i]);
    if (r !== undefined) console.log(JSON.stringify(r));
    if (outs[i]) await p.screenshot({ path: outs[i] });
  }
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
