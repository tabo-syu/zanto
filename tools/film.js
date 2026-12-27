// node tools/film.js out.png "setup js" "strip(...) js"
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const [, , out, setup, expr] = process.argv;
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', (e) => console.log('[e]', String(e.stack || e).slice(0, 900)));
  await p.goto('http://localhost:8123/tools/play.html');
  await p.waitForTimeout(400);
  const r0 = await p.evaluate(setup);
  if (r0 !== undefined) console.log(JSON.stringify(r0));
  const outs = out.split(','),
    ex = expr.split('@@');
  for (let i = 0; i < ex.length; i++) {
    const d = await p.evaluate(ex[i]);
    if (typeof d === 'string' && d.startsWith('data:'))
      fs.writeFileSync(outs[i], Buffer.from(d.split(',')[1], 'base64'));
    else console.log(JSON.stringify(d));
  }
  await b.close();
})().catch((e) => {
  console.error(String(e).slice(0, 900));
  process.exit(1);
});
