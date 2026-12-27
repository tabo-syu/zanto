// パフォーマンスのテスト。実際のページで、起動と 1 コマの処理にかかる時間を測って表にする。
// 数字は機械によって変わるので、上限は大きく遅くなった時だけ失敗するように、今の 5〜10 倍にしてある。
// 変更の前と後を比べる時は、両方のブランチで npm run test:performance を動かして、表を見比べる
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, inject, test } from 'vitest';
import type { Vec3 } from '../../src/math/vector';
import { GAME_SCRIPT } from '../../tools/build/bundle';
import { launchBrowser } from './game_page';

const ROUNDS = 3;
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

test('起動と 1 コマの処理が、遅くなりすぎていない', async () => {
  const browser = await launchBrowser();
  const rounds: ({ boot: number } & ReturnType<typeof measureFrames>)[] = [];
  for (let round = 0; round < ROUNDS; round++) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const start = performance.now();
    await page.goto(inject('serverUrl') + '/index.html');
    await page.waitForFunction(() => document.getElementById('load') === null, null, { polling: 5, timeout: 60_000 });
    const boot = performance.now() - start;
    rounds.push({ boot, ...(await page.evaluate(measureFrames, PLACES)) });
    await page.close();
  }
  await browser.close();

  const script = fs.readFileSync(GAME_SCRIPT);
  const median = (kind: keyof (typeof rounds)[number]) =>
    rounds.map((round) => round[kind]).sort((first, second) => first - second)[ROUNDS >> 1];
  const results = {
    '起動して、題名の画面が出るまで（ミリ秒）': { 今回: median('boot'), 上限: 20_000 },
    'ルールを 1 回進める（ミリ秒）': { 今回: median('rules'), 上限: 3 },
    '描く物を 1 コマ分並べる（ミリ秒）': { 今回: median('arrange'), 上限: 8 },
    // GPU がない機械では、塗る時間が何倍にもなるので、上限を決めない
    '1 コマを塗り終わるまで（ミリ秒）': { 今回: median('paint'), 上限: Infinity },
    'dist/zanto.js（KB）': { 今回: script.length / 1024, 上限: 1200 },
    'dist/zanto.js を gzip した大きさ（KB）': { 今回: gzipSync(script).length / 1024, 上限: 350 },
  };
  console.table(
    Object.fromEntries(
      Object.entries(results).map(([name, { 今回, 上限 }]) => [name, { 今回: Number(今回.toFixed(3)), 上限 }]),
    ),
  );
  for (const [name, { 今回, 上限 }] of Object.entries(results)) expect(今回, name).toBeLessThan(上限);
});
