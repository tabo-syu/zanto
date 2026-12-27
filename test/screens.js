// 画面のテスト。実際のページで test/scenes.js の筋書きを動かし、基準（test/base/screens.json と test/base/*.png）と比べる。
// node test/screens.js [--update] [名前の一部]    違った画像は shots/ に「_今回」「_基準」「_違い」を書く
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { serve, launch, Game, ROOT } = require('./browser');
const { scenes, SETUP } = require('./scenes');

const DIR = path.join(__dirname, 'base');
const BASE = path.join(DIR, 'screens.json');
const SHOTS = path.join(ROOT, 'shots');
// 画像は、機械や Chromium の版の違いで少し変わる。1 色の差が 12 を超える点が 0.5% を超えたら違いとする
const DIFF = 12;
const SHARE = 0.005;
const KINDS = {
  state: 'ゲームの状態',
  draw: '描画への入力',
  ui: '文字とメニューの描画',
  event: '音・せりふなどの出来事',
};

const args = process.argv.slice(2);
const update = args.includes('--update');
const only = args.find((a) => !a.startsWith('--'));
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};

// 基準の画像は、容量を減らすために縦横半分で残す
const half = async (png) => {
  const { width, height } = await sharp(png).metadata();
  return sharp(png)
    .resize(width >> 1, height >> 1, { kernel: 'cubic' })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
};
const raw = async (f) => sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const compareImage = async (png, file, name) => {
  if (!fs.existsSync(file)) return '基準の画像がない';
  const [a, b] = await Promise.all([raw(png), raw(file)]);
  if (a.info.width !== b.info.width || a.info.height !== b.info.height)
    return `画像の大きさが違う（基準 ${b.info.width}x${b.info.height}、今回 ${a.info.width}x${a.info.height}）`;
  const n = a.info.width * a.info.height;
  const mark = Buffer.alloc(n * 3);
  let bad = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.max(
      Math.abs(a.data[i * 3] - b.data[i * 3]),
      Math.abs(a.data[i * 3 + 1] - b.data[i * 3 + 1]),
      Math.abs(a.data[i * 3 + 2] - b.data[i * 3 + 2]),
    );
    if (d > DIFF) {
      bad++;
      mark[i * 3] = 255;
    } else mark.fill(a.data[i * 3 + 1] >> 2, i * 3, i * 3 + 3);
  }
  if (bad <= n * SHARE) return null;
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.writeFileSync(path.join(SHOTS, name + '_今回.png'), png);
  fs.copyFileSync(file, path.join(SHOTS, name + '_基準.png'));
  await sharp(mark, { raw: { width: a.info.width, height: a.info.height, channels: 3 } })
    .png()
    .toFile(path.join(SHOTS, name + '_違い.png'));
  return `画像の ${((bad / n) * 100).toFixed(1)}% が違う（shots/${name}_違い.png）`;
};

const play = async (browser, url, name) => {
  const t0 = Date.now();
  const lines = [];
  const g = await Game.open(browser, url, SETUP[name]);
  const next = {};
  const shot = async (label, { picture = 1 } = {}) => {
    const png = picture ? await half(Buffer.from(await g.eval(() => takePicture()), 'base64')) : null;
    const rec = await g.eval(() => ({ ...takeRecord(), mode: Z.UI.mode }));
    const why = [];
    next[label] = rec;
    const old = base[name] && base[name][label];
    if (!update) {
      if (!old) why.push('基準がない（--update で作る）');
      else {
        for (const k in KINDS) if (rec[k] !== old[k]) why.push(`${KINDS[k]}が基準と違う`);
        if (rec.mode !== old.mode) why.push(`画面の種類が違う（基準 ${old.mode}、今回 ${rec.mode}）`);
      }
    }
    if (png) {
      const id = `${name}_${label}`.replace(/ /g, '-');
      const file = path.join(DIR, id + '.png');
      if (update) fs.writeFileSync(file, png);
      else {
        const c = await compareImage(png, file, id);
        if (c) why.push(c);
      }
    }
    if (why.length) lines.push(`      ${label}: ${why.join('、')}`);
  };
  const check = async (label, f) => {
    const value = await g.eval(f);
    next[label] = value;
    if (!update && (!base[name] || base[name][label] !== value)) lines.push(`      ${label}: 基準と違う`);
  };
  try {
    await scenes[name](g, shot, check);
  } catch (e) {
    lines.push('      途中で止まった: ' + String(e.stack || e).slice(0, 700));
  }
  for (const e of g.errors) lines.push('      ページのエラー: ' + e);
  await g.close();
  if (update) base[name] = next;
  console.log(
    [`${lines.length ? 'FAIL' : 'ok  '}  画面: ${name}（${((Date.now() - t0) / 1000).toFixed(0)} 秒）`, ...lines].join(
      '\n',
    ),
  );
  return !lines.length;
};

(async () => {
  const server = await serve();
  const list = Object.keys(scenes).filter((n) => !only || n.includes(only));
  let ok = true;
  // 1 つのブラウザの中で 2 つずつ動かす
  let i = 0;
  const worker = async () => {
    const browser = await launch();
    while (i < list.length) ok = (await play(browser, server.url, list[i++])) && ok;
    await browser.close();
  };
  await Promise.all([worker(), worker(), worker()]);
  server.close();
  if (update) {
    fs.writeFileSync(
      BASE,
      JSON.stringify(
        Object.fromEntries(
          Object.keys(scenes)
            .filter((n) => base[n])
            .map((n) => [n, base[n]]),
        ),
        null,
        1,
      ) + '\n',
    );
    console.log('基準を書いた: test/base');
  }
  process.exit(ok ? 0 : 1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
