// 音のテスト。すべての効果音と、場所ごとの音楽を計算で描き出し、楽譜（鳴らした音の列）と大きさの移り変わりを基準（test/base/sound.json）と比べる。
// node test/sound.js [--update]
const fs = require('fs');
const path = require('path');
const { hash, hex, num } = require('./digest');
const { serve, launch } = require('./browser');

const BASE = path.join(__dirname, 'base', 'sound.json');
const update = process.argv.includes('--update');
const RATE = 48000;
const WINDOW = 0.1; // 大きさを測る間隔（秒）
// 大きさの差をどこまで同じとみなすか（全体の最大に対する割合）。同じ楽譜でも、Chromium の計算の順によって波形が少し変わることがある
const LIMIT = 0.2;

const music = {
  '音楽 広場': [[0, { zone: 'plaza', lamp: 1, lit: true }]],
  '音楽 町と危険': [
    [0, { zone: 'town', lamp: 0.3 }],
    [4, { danger: 1, hp: 0.2 }],
  ],
  '音楽 洞窟': [[0, { zone: 'cave', cuts: { s1: true, s5: true } }]],
  '音楽 貯水槽': [[0, { zone: 'cist' }]],
  '音楽 塔': [[0, { zone: 'tower', cuts: { s1: true, s2: true, s3: true } }]],
  '音楽 ボス': [
    [0, { zone: 'roof', boss: 1 }],
    [5, { boss: 2 }],
  ],
  '音楽 夜明け': [[0, { zone: 'roof', dawn: true }]],
  '音楽 倒れた': [
    [0, { zone: 'canyon', fall: 0.8 }],
    [3, { dead: true, hp: 0 }],
  ],
  '音楽 題名と一時停止': [
    [0, { title: true }],
    [4, { title: false, zone: 'works', paused: true }],
  ],
};

(async () => {
  const server = await serve();
  const browser = await launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(server.url + '/tools/audio_test.html');
  const names = await page.evaluate(() => names());
  const jobs = Object.entries(music).map(([id, timeline]) => ({ id, dur: 9, timeline, seed: 7, wantLog: true }));
  for (let i = 0; i < names.length; i += 8) {
    const part = names.slice(i, i + 8);
    jobs.push({
      id: `効果音 ${part.join(' ')}`,
      dur: part.length * 1.2,
      noUpdate: true,
      raw: 1,
      seed: 7,
      wantLog: true,
      sfx: part.map((n, k) => [k * 1.2, n, { vol: 1, pan: (k % 3) / 4 - 0.25, lp: (k % 2) * 0.3 }]),
    });
  }
  const now = {};
  for (const j of jobs) {
    const r = await page.evaluate((q) => render(q), j);
    if (r.err) errors.push(`${j.id}: ${r.err}`);
    const b = Buffer.from(r.pcm, 'base64');
    const f = new Float32Array(b.buffer, b.byteOffset, b.length >> 2);
    const n = RATE * WINDOW * 2;
    const rms = [];
    for (let k = 0; k + n <= f.length; k += n)
      for (const side of [0, 1]) {
        let s = 0;
        for (let q = side; q < n; q += 2) s += f[k + q] ** 2;
        rms.push(+Math.sqrt(s / (n / 2)).toFixed(4));
      }
    now[j.id] = {
      notes: hex(hash(JSON.stringify(r.log, (k, v) => (num(v) === null || typeof v === 'object' ? v : num(v))))),
      level: rms,
    };
  }
  await browser.close();
  server.close();
  const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
  let bad = 0;
  if (update)
    fs.writeFileSync(
      BASE,
      '{\n' +
        Object.entries(now)
          .map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
          .join(',\n') +
        '\n}\n',
    );
  else {
    for (const id of new Set([...Object.keys(base), ...Object.keys(now)])) {
      const a = now[id];
      const b = base[id];
      let why = !a
        ? '今回は音がない'
        : !b
          ? '基準がない（--update で作る）'
          : a.notes !== b.notes
            ? '楽譜が違う'
            : a.level.length !== b.level.length
              ? '長さが違う'
              : null;
      if (!why) {
        const top = Math.max(...b.level, 1e-3);
        const i = a.level.findIndex((v, k) => Math.abs(v - b.level[k]) > top * LIMIT);
        if (i >= 0)
          why = `${(Math.floor(i / 2) * WINDOW).toFixed(1)} 秒の大きさが違う（基準 ${b.level[i]}、今回 ${a.level[i]}）`;
      }
      if (why) {
        bad++;
        console.log(`FAIL  ${id}: ${why}`);
      }
    }
  }
  if (Object.values(now).some((v) => Math.max(...v.level) < 1e-3)) {
    bad++;
    console.log(
      'FAIL  音が出ていない項目がある: ' +
        Object.keys(now)
          .filter((k) => Math.max(...now[k].level) < 1e-3)
          .join('、'),
    );
  }
  for (const e of errors) {
    bad++;
    console.log('FAIL  ' + e.slice(0, 600));
  }
  if (!bad) console.log(`ok    音（音楽 ${Object.keys(music).length}、効果音 ${names.length}）`);
  process.exit(bad ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
