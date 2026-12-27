// タッチの画面のテスト。縦に持った時と横に持った時で、同じ手順を動かす
import type { CDPSession } from 'playwright-core';
import { describe } from 'vitest';
import { NORTH } from '../../src/rules/testing';
import { type GamePage, test } from './game_page';
import { ScreenRecorder } from './recorder';

declare global {
  interface Window {
    /** ページに届いた、指の動きの数 */
    touchEvents: number;
  }
}

class Finger {
  private readonly game: GamePage;
  private readonly devtools: CDPSession;
  private constructor(game: GamePage, devtools: CDPSession) {
    this.game = game;
    this.devtools = devtools;
  }

  static async connect(game: GamePage) {
    await game.evaluate(() => {
      window.touchEvents = 0;
      for (const type of ['pointerdown', 'pointermove', 'pointerup'])
        addEventListener(type, () => window.touchEvents++, true);
    });
    return new Finger(game, await game.page.context().newCDPSession(game.page));
  }

  /** 指の動きは遅れてページに届くことがあるので、届いたのを確かめてから次へ進む */
  private async send(type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) {
    const eventsBefore = await this.game.evaluate(() => window.touchEvents);
    await this.devtools.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y), id: 1 })),
    });
    await this.game.page.waitForFunction((count) => window.touchEvents > count, eventsBefore, {
      polling: 5,
      timeout: 5000,
    });
  }
  private centerOf(selector: string) {
    return this.game.evaluate((target) => {
      const { left, top, width, height } = document.querySelector(target)!.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2 };
    }, selector);
  }

  /** 画面のボタンに触れて、離してから frames コマ進める */
  async press(selector: string, frames = 12) {
    await this.send('touchStart', [await this.centerOf(selector)]);
    await this.game.step(3);
    await this.send('touchEnd', []);
    await this.game.step(frames);
  }
  /** メニューの index 番目の項目に触れる */
  async pressMenuItem(index: number) {
    const center = await this.game.evaluate((item) => {
      const { ui } = zanto;
      const { x, y, width, height } = ui.hitAreas[item];
      const { left, top } = document.getElementById('overlay')!.getBoundingClientRect();
      return { x: left + (x + width / 2) * ui.cssScale, y: top + (y + height / 2) * ui.cssScale };
    }, index);
    await this.send('touchStart', [center]);
    await this.game.step(2);
    await this.send('touchEnd', []);
    await this.game.step(12);
  }
  /** 移動の輪に触れて、右上へなぞる */
  async drag() {
    const { x, y } = await this.centerOf('#pad');
    await this.send('touchStart', [{ x, y }]);
    for (let i = 1; i <= 6; i++) {
      await this.send('touchMove', [{ x: x + i * 9, y: y - i * 2 }]);
      await this.game.step(8);
    }
    await this.send('touchEnd', []);
    await this.game.step(5);
  }
}

describe.concurrent('タッチの画面', () => {
  test.for([
    { name: 'タッチ 縦', width: 390, height: 700 },
    { name: 'タッチ 横', width: 640, height: 320 },
  ])('$name', async ({ name, width, height }, { openGame }) => {
    const game = await openGame({ width, height, touch: true });
    const screen = new ScreenRecorder(game, name);
    const finger = await Finger.connect(game);
    // 横に持っている時だけ、触れると全画面になる。切り替わりは遅れて届くので待つ
    const isLandscape = width > height;
    const waitForFullscreen = (expected: boolean) =>
      game.page.waitForFunction((isFull) => !!document.fullscreenElement === isFull, expected, {
        polling: 20,
        timeout: 10_000,
      });
    await game.step(240);
    await screen.recordWithPicture('題名の画面');
    await finger.pressMenuItem(0);
    await waitForFullscreen(isLandscape);
    await game.step(90);
    await screen.recordWithPicture('遊び始め');
    await finger.drag();
    await finger.press('.attack');
    await finger.press('.dash', 25);
    await finger.press('.shoot', 20);
    await finger.press('.heal', 60);
    await screen.recordWithPicture('指で動かす');
    await game.lightLantern();
    await game.place(74.5, 67.9, 0, NORTH);
    await game.evaluate(() => {
      zanto.game.player.sparks = 900;
    });
    await game.step(30);
    await finger.press('#use', 60);
    await screen.recordWithPicture('休む');
    await game.evaluate(() => zanto.leaveRest());
    await game.step(10);
    await finger.press('#pause', 20);
    await screen.recordWithPicture('一時停止');
    await finger.pressMenuItem(1);
    await screen.recordWithPicture('持ち物');
    await game.evaluate(() => zanto.ui.back());
    await game.step(5);
    await finger.pressMenuItem(2);
    await screen.record('操作の説明');
    await game.evaluate(() => zanto.ui.back());
    await game.step(5);
    await finger.pressMenuItem(3);
    await screen.recordWithPicture('設定');
    const fullscreenItem = 16;
    await finger.pressMenuItem(fullscreenItem);
    await waitForFullscreen(false);
    // 同じ項目に触れるたびに、全画面のありとなしが切り替わる
    await finger.pressMenuItem(fullscreenItem);
    await waitForFullscreen(isLandscape);
    screen.expectSameAsBaseline();
  });
});
