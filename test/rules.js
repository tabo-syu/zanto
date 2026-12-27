// ルールのテスト。tools のスクリプトを並列に動かし、2 つを確かめる。
//   1. スクリプト自身の合否（want に一致し、BAD に一致しない）
//   2. ゲームの状態の移り変わりが、test/base/rules.json の基準と同じ
// node test/rules.js [--update] [名前の一部,…]
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE = path.join(__dirname, 'base', 'rules.json');
const BAD = /^FAIL|^BAD|[1-9]\d* FAILED|GAVE UP|no way back to the lamp from [1-9]/m;

const TESTS = [
  // 時間のかかるものから始める
  { name: '通しで遊ぶ 腕前0.5', cmd: 'run.js .5 2', want: /total/ },
  { name: '前半を遊ぶ 腕前0.8', cmd: 'run.js .8 1', env: { LEGN: '4' }, want: /total/ },
  { name: '最初からボスまでの道', cmd: 'bot.js', want: /ALL OK/ },
  { name: '灯籠の墓地で戦う', cmd: 'run.js .7 3', env: { GRAVE: '3' }, want: /total/ },
  { name: '敵の種類ごとの戦い', cmd: 'lab.js all 1 .7', want: /boss/ },
  { name: '敵の種類ごとの戦い 道具あり', cmd: 'lab.js all 1 .4 has=flint,mirror lv=2:1:2', want: /boss/ },
  { name: 'はしご', cmd: 'laddertest.js', want: /ladders ok/ },
  { name: '道の明かり', cmd: 'posttest.js', want: /posts ok/ },
  { name: '取れる物', cmd: 'itemtest.js', want: /ALL OK/ },
  { name: '戦いの決まり', cmd: 'combattest.js', want: /ALL OK/ },
  { name: '滝から祠まで', cmd: 'shrinetest.js', want: /ALL OK/ },
  { name: '灯籠の墓地', cmd: 'gravetest.js', want: /ALL OK/ },
  { name: '広場の下のくぼみ', cmd: 'nichetest.js', want: /^ok/m },
  { name: 'きのこ', cmd: 'mushtest.js', want: /ALL OK/ },
  { name: '橋の壊れた端', cmd: 'splittest.js', want: /ALL OK/ },
  { name: '戻れない場所がない', cmd: 'reach.js', want: /no way back to the lamp from 0 nodes/ },
];

const args = process.argv.slice(2);
const update = args.includes('--update');
const only = args.find((a) => !a.startsWith('--'));
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zanto-'));

const run = (t, i) =>
  new Promise((done) => {
    const trace = path.join(tmp, i + '.json');
    const [file, ...rest] = t.cmd.split(' ');
    const t0 = Date.now();
    const p = spawn(process.execPath, ['-r', path.join(__dirname, 'probe.js'), path.join('tools', file), ...rest], {
      cwd: ROOT,
      env: { ...process.env, ...t.env, TRACE: trace },
      timeout: 600e3,
    });
    let text = '';
    p.stdout.on('data', (d) => {
      text += d;
    });
    p.stderr.on('data', (d) => {
      text += d;
    });
    p.on('close', (code) => {
      const rec = fs.existsSync(trace) ? JSON.parse(fs.readFileSync(trace, 'utf8')) : null;
      done({ code, text, rec, sec: (Date.now() - t0) / 1000 });
    });
  });

// 基準と最初に違う 1 秒を探して説明する。同じなら null
const compare = (rec, old) => {
  if (!old) return '基準がない（--update で作る）';
  if (rec.hash === old.hash && rec.ticks === old.ticks) return null;
  let s = 0;
  while (s * 8 < rec.hash.length && rec.hash.substr(s * 8, 8) === old.hash.substr(s * 8, 8)) s++;
  const b = rec.brief.findIndex((v, i) => v !== old.brief[i]);
  const lines = [
    `開始から ${s} 秒と ${s + 1} 秒の間で、状態が基準と違う（全体は基準 ${old.ticks} tick、今回 ${rec.ticks} tick）`,
  ];
  if (b >= 0) lines.push(`${(b + 1) * 10} 秒の基準: ${old.brief[b]}`, `${(b + 1) * 10} 秒の今回: ${rec.brief[b]}`);
  return lines.join('\n      ');
};

(async () => {
  const list = TESTS.filter((t) => !only || only.split(',').some((s) => t.name.includes(s) || t.cmd.includes(s)));
  let next = 0;
  let bad = 0;
  const worker = async () => {
    while (next < list.length) {
      const i = next++;
      const t = list[i];
      const r = await run(t, i);
      const why = [];
      if (r.code !== 0 || !t.want.test(r.text) || BAD.test(r.text))
        why.push(
          'スクリプトが失敗した\n      ' +
            r.text
              .trim()
              .split('\n')
              .slice(-5)
              .map((s) => s.slice(0, 300))
              .join('\n      '),
        );
      if (!r.rec) why.push('記録が残らなかった');
      else if (update) base[t.name] = r.rec;
      else {
        const c = compare(r.rec, base[t.name]);
        if (c) why.push(c);
      }
      if (why.length) bad++;
      console.log(
        `${why.length ? 'FAIL' : 'ok  '}  ${t.name}（${r.sec.toFixed(0)} 秒）${why.map((w) => '\n      ' + w).join('')}`,
      );
    }
  };
  await Promise.all(Array.from({ length: Math.max(2, os.cpus().length) }, worker));
  fs.rmSync(tmp, { recursive: true, force: true });
  if (update) {
    for (const k in base) if (!TESTS.some((t) => t.name === k)) delete base[k];
    const sorted = Object.fromEntries(TESTS.filter((t) => base[t.name]).map((t) => [t.name, base[t.name]]));
    fs.writeFileSync(BASE, JSON.stringify(sorted, null, 1) + '\n');
    console.log('基準を書いた: test/base/rules.json');
  }
  process.exit(bad ? 1 : 0);
})();
