// 実際のページ（index.html）を、時計を止めた状態で動かす。画面は step() を呼んだぶんだけ進む
import fs from 'node:fs';
import path from 'node:path';
import { type Browser, type BrowserContextOptions, chromium, type Page } from 'playwright-core';
import { expect, inject, test as baseTest } from 'vitest';
import { bundle } from '../../tools/build/bundle';

export const launchBrowser = () => {
  let installed = '';
  try {
    installed = chromium.executablePath();
  } catch {
    // playwright のブラウザが入っていない
  }
  return chromium.launch({
    executablePath: [process.env.CHROME, installed, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome'].find(
      (file) => file && fs.existsSync(file),
    ),
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
      '--autoplay-policy=no-user-gesture-required',
      '--font-render-hinting=none',
    ],
    // 文字の描き方の設定は機械ごとに違い、そのままだと大きな文字の形が基準の画像と変わる
    env: { ...process.env, FONTCONFIG_FILE: path.join(import.meta.dirname, 'fonts.conf') },
  });
};

const inPageScript = bundle({
  entryPoints: ['e2e/page/in_page.ts'],
  globalName: 'testing',
  footer: { js: 'globalThis.testing = testing;' },
});
export const addInPageScript = (page: Page) => page.addInitScript({ content: inPageScript });

interface OpenOptions {
  width?: number;
  height?: number;
  touch?: boolean;
  gamepad?: boolean;
  /** ゲームより先に、ページの中で動かす関数 */
  before?: () => void;
}

/** 1 つの画面の大きさで開いたゲーム */
export class GamePage {
  readonly errors: string[] = [];
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    page.on('pageerror', (error) => this.errors.push(error.stack ?? String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error' && !/404|GL Driver/.test(message.text())) this.errors.push(message.text());
    });
  }

  static async open(
    browser: Browser,
    { width = 480, height = 270, touch = false, gamepad = false, before }: OpenOptions,
  ) {
    const options: BrowserContextOptions = {
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      locale: 'ja-JP',
    };
    const game = new GamePage(await browser.newPage(options));
    await addInPageScript(game.page);
    if (gamepad) await game.page.addInitScript(() => testing.connectGamepad());
    if (before) await game.page.addInitScript(before);
    await game.reload();
    return game;
  }

  /** ページを開き直して、題名の画面の手前まで進める。端末に残した記録は消えない */
  async reload() {
    await this.page.goto(inject('serverUrl') + '/index.html');
    await this.page.waitForFunction(() => document.getElementById('load') === null, null, {
      timeout: 120_000,
      polling: 50,
    });
    await this.evaluate(() => testing.startRecording());
  }

  evaluate<Result>(run: () => Result): Promise<Result>;
  evaluate<Result, Argument>(run: (argument: Argument) => Result, argument: Argument): Promise<Result>;
  evaluate<Result, Argument>(run: (argument?: Argument) => Result, argument?: Argument) {
    return this.page.evaluate(run as (argument: unknown) => Result, argument);
  }
  step(frames = 1) {
    return this.evaluate((count) => testing.advance(count), frames);
  }
  /** キーを frames コマの間、押し続ける */
  async hold(key: string, frames: number) {
    await this.page.keyboard.down(key);
    await this.step(frames);
    await this.page.keyboard.up(key);
  }
  /** キーを短く押して、それから frames コマ進める */
  async tap(key: string, frames = 12) {
    await this.hold(key, 2);
    await this.step(frames);
  }
  /** ゲームパッドのボタンを短く押して、それから frames コマ進める */
  async pressGamepad(button: number, frames = 12) {
    for (const pressed of [true, false]) {
      await this.evaluate(
        ([index, isPressed]) =>
          Object.assign(testing.gamepad.buttons[index], { pressed: isPressed, value: +isPressed }),
        [button, pressed] as const,
      );
      await this.step(pressed ? 2 : frames);
    }
  }
  async tiltStick(x: number, y: number) {
    await this.evaluate(
      (axes) => {
        testing.gamepad.axes = axes;
      },
      [x, y, 0, 0],
    );
  }

  mode() {
    return this.evaluate(() => zanto.ui.mode);
  }
  /** 題名の画面から、「はじめから」で遊び始める */
  async startPlaying() {
    await this.step(200);
    await this.tap('KeyJ', 70);
    expect(await this.mode()).toBe('play');
  }
  /** 最初の灯籠がともった後にする。塔を見上げる場面は飛ばす */
  async lightLantern() {
    await this.evaluate(() => {
      const state = zanto.game;
      state.lampLit = 1;
      state.panTower = 0;
      state.lock = 0;
      state.cameraTarget = null;
    });
  }
  /** 進み具合の印を立てて、ステージに反映する */
  async setFlags(names: string[]) {
    await this.evaluate((flags) => {
      for (const flag of flags) zanto.game.flags[flag] = 1;
      zanto.applyFlags();
    }, names);
  }
  /** 立つ場所を変えて、カメラをすぐそこへ移す */
  async place(x: number, y: number, z: number, direction = Math.PI / 2) {
    await this.evaluate(
      ([atX, atY, atZ, direction]) => {
        const { view } = zanto,
          state = zanto.game;
        state.player.place(atX, atY, atZ, direction);
        state.region = state.geometry.regionAt(atX, atY, atZ + 0.4);
        view.snap = 1;
        view.jump = 1;
        view.first = 0;
      },
      [x, y, z, direction],
    );
  }
}

/** openGame でページを開くテスト。ページの中でエラーが出たら失敗にする */
export const test = baseTest.extend<{ openGame: (options?: OpenOptions) => Promise<GamePage> }>({
  // oxlint-disable-next-line no-empty-pattern -- Vitest は、1 つ目の引数を { } で書いた関数だけを受け付ける
  openGame: async ({}, use) => {
    const browser = await launchBrowser();
    const games: GamePage[] = [];
    await use(async (options = {}) => {
      const game = await GamePage.open(browser, options);
      games.push(game);
      return game;
    });
    await browser.close();
    expect(games.flatMap((game) => game.errors)).toEqual([]);
  },
});
