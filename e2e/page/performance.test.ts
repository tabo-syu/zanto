// パフォーマンスのテスト。実際のページで、起動と 1 コマの処理にかかる時間を測って表にする。
// 数字は機械によって変わるので、上限は大きく遅くなった時だけ失敗するように、今の 5〜10 倍にしてある。
// npm run record:performance で動かすと、最後のコミットの結果を docs/performance.md の履歴に足す。
// 小さな差が積み重なったことがわかるように、いつも同じ版（REFERENCE）と交互に動かして、その版との差も残す
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import type { Browser } from 'playwright-core';
import { expect, inject, test } from 'vitest';
import type { Vec3 } from '../../src/math/vector';
import { GAME_SCRIPT, ROOT } from '../../tools/build/bundle';
import { launchBrowser } from './game_page';

const HISTORY = path.join(ROOT, 'docs', 'performance.md');
/** 履歴で、いつも比べる版（PR 23）。measureFrames が使う項目の名前を変えて動かなくなったら、新しい版に替えて、履歴の表も分ける */
const REFERENCE = 'ecab0a65ebb8cc90a1b10a2776d0d71a5e3d5798';
const PLACES: Vec3[] = [
  [74, 69, 0], // 広場
  [40, 67, 2], // 町
  [112, 85, 2], // 水車小屋
  [75, 90, -12], // 谷
  [60, 65, -12], // 洞窟
  [46.6, 75.8, -20], // 灯籠の墓地
  [74, 50, 0], // 塔
];

/** ページの中で動く。各場所を歩き回り、1 コマあたりの平均の時間（ミリ秒）を返す */
const measureFrames = (places: Vec3[]) => {
  const { view, TICK_SECONDS, ui } = zanto,
    state = zanto.game;
  const WARM_UP = 60;
  const FRAMES = 240;
  const PAINTED_FRAMES = 5;
  const noInput = { tilt: 0, angle: 0, aim: null, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
  const total = { warmUp: 0, rules: 0, arrange: 0, paint: 0 };
  const timed = (kind: keyof typeof total, run: () => void) => {
    const start = performance.now();
    run();
    total[kind] += performance.now() - start;
  };
  const painter = view.gfx;
  const render = painter.render.bind(painter);
  const drawFrame = () => zanto.drawFrame(1 / 60, 1);
  ui.newGame();
  view.noAuto = 1;
  state.god = 1;
  for (const [x, y, z] of places) {
    state.player.place(x, y, z, 1);
    view.snap = 1;
    view.jump = 1;
    view.first = 0;
    painter.render = () => {};
    for (let frame = -WARM_UP; frame < FRAMES; frame++) {
      zanto.rememberPositions();
      timed(frame < 0 ? 'warmUp' : 'rules', () =>
        zanto.stepGame({ ...noInput, tilt: 0.4, angle: frame * 0.1 }, TICK_SECONDS),
      );
      timed(frame < 0 ? 'warmUp' : 'arrange', drawFrame);
    }
    painter.render = render;
    const pixel = new Uint8Array(4);
    const { gl } = painter;
    for (let frame = 0; frame < PAINTED_FRAMES; frame++)
      timed('paint', () => {
        drawFrame();
        // 塗り終わるのを待つ
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      });
  }
  return {
    rules: total.rules / (places.length * FRAMES),
    arrange: total.arrange / (places.length * FRAMES),
    paint: total.paint / (places.length * PAINTED_FRAMES),
  };
};

/** 測る物。前の版も測れるように、ファイルの中身で渡す */
interface Version {
  html: Buffer;
  script: Buffer;
}
const git = (...options: string[]) => execFileSync('git', options, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
const committedVersion = (commit: string): Version => ({
  html: git('show', `${commit}:index.html`),
  script: git('show', `${commit}:dist/zanto.js`),
});

/** 新しいページで 1 回動かして、かかった時間（ミリ秒）を測る */
const measure = async (browser: Browser, { html, script }: Version) => {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.route('**/index.html', (route) => route.fulfill({ contentType: 'text/html', body: html }));
  await page.route('**/dist/zanto.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: script }));
  const start = performance.now();
  await page.goto(inject('serverUrl') + '/index.html');
  await page.waitForFunction(() => document.getElementById('load') === null, null, { polling: 5, timeout: 60_000 });
  const boot = performance.now() - start;
  const times = { boot, ...(await page.evaluate(measureFrames, PLACES)) };
  await page.close();
  return times;
};
type Times = Awaited<ReturnType<typeof measure>>;

const median = (values: number[]) => {
  const sorted = values.toSorted((first, second) => first - second),
    half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
};
const kilobytes = ({ script }: Version) => ({ raw: script.length / 1024, gzip: gzipSync(script).length / 1024 });

test('起動と 1 コマの処理が、遅くなりすぎていない', async () => {
  const browser = await launchBrowser();
  const version = { html: fs.readFileSync(path.join(ROOT, 'index.html')), script: fs.readFileSync(GAME_SCRIPT) };
  const rounds: Times[] = [];
  for (let round = 0; round < 3; round++) rounds.push(await measure(browser, version));
  await browser.close();

  const time = (kind: keyof Times) => median(rounds.map((round) => round[kind]));
  const size = kilobytes(version);
  const results = {
    '起動して、題名の画面が出るまで（ミリ秒）': { 今回: time('boot'), 上限: 20_000 },
    'ルールを 1 回進める（ミリ秒）': { 今回: time('rules'), 上限: 3 },
    '描く物を 1 コマ分並べる（ミリ秒）': { 今回: time('arrange'), 上限: 8 },
    // GPU がない機械では、塗る時間が何倍にもなるので、上限を決めない
    '1 コマを塗り終わるまで（ミリ秒）': { 今回: time('paint'), 上限: Infinity },
    'dist/zanto.js（KB）': { 今回: size.raw, 上限: 700 },
    'dist/zanto.js を gzip した大きさ（KB）': { 今回: size.gzip, 上限: 250 },
  };
  console.table(
    Object.fromEntries(
      Object.entries(results).map(([name, { 今回, 上限 }]) => [name, { 今回: Number(今回.toFixed(3)), 上限 }]),
    ),
  );
  for (const [name, { 今回, 上限 }] of Object.entries(results)) expect(今回, name).toBeLessThan(上限);
});

if (process.env.RECORD)
  test('最後のコミットの結果を、速さの履歴に足す', { timeout: 1_200_000 }, async () => {
    const uncommitted = git('status', '--porcelain', '--', 'src', 'dist', 'index.html', 'index.src.html').toString();
    expect(uncommitted, '先に、測る変更をコミットしてください').toBe('');
    const title = git('log', '-1', '--format=%s').toString().trim().replaceAll('|', '／');
    const current = committedVersion('HEAD'),
      reference = committedVersion(REFERENCE);
    const browser = await launchBrowser();
    const rounds: { current: Times; reference: Times }[] = [];
    // 公平になるように、交互に動かし、どちらを先に動かすかも半分ずつにする（回数は偶数にする）
    for (let round = 0; round < 8; round++) {
      const before = round % 2 ? await measure(browser, reference) : null;
      const times = await measure(browser, current);
      rounds.push({ current: times, reference: before ?? (await measure(browser, reference)) });
    }
    await browser.close();

    const withDifference = (value: number, digits: number, ratio: number) => {
      const percent = (ratio - 1) * 100;
      return `${value.toFixed(digits)}（${percent < 0 ? '' : '+'}${percent.toFixed(1)}%）`;
    };
    const time = (kind: keyof Times, digits: number) =>
      withDifference(
        median(rounds.map((round) => round.current[kind])),
        digits,
        median(rounds.map((round) => round.current[kind] / round.reference[kind])),
      );
    const size = kilobytes(current),
      referenceSize = kilobytes(reference);
    const row = [
      new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' }),
      title,
      time('boot', 0),
      time('rules', 3),
      time('arrange', 3),
      time('paint', 1),
      withDifference(size.raw, 0, size.raw / referenceSize.raw),
      withDifference(size.gzip, 0, size.gzip / referenceSize.gzip),
    ];
    fs.appendFileSync(HISTORY, `| ${row.join(' | ')} |\n`);
  });
