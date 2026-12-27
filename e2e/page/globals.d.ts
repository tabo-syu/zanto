// ページの中で動く関数（page.evaluate に渡すもの）から見える名前
import type * as Game from '../../src';
import type * as InPage from './in_page';

declare global {
  /** ゲーム本体（dist/zanto.js） */
  const zanto: typeof Game;
  /** テストのためにページへ入れるスクリプト */
  const testing: typeof InPage;
}
