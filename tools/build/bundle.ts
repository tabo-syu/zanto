// src/ の TypeScript を、ブラウザがそのまま読める 1 つの JavaScript にまとめる。
// ES モジュールのまま配ると、index.html を直接開く（file://）遊び方ができないので、普通のスクリプトにする。
// node tools/build/bundle.ts          dist/zanto.js を書く
// node tools/build/bundle.ts --check  dist/zanto.js が src/ と合っているかを調べる
import { type BuildOptions, buildSync } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.join(import.meta.dirname, '..', '..');
export const GAME_SCRIPT = path.join(ROOT, 'dist', 'zanto.js');

/** まとめたスクリプト。entry には、入り口のファイルと、書き出した物を入れる変数の名前を渡す */
export const bundle = (entry: BuildOptions) =>
  buildSync({
    ...entry,
    absWorkingDir: ROOT,
    tsconfig: 'tsconfig.game.json',
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2022',
    charset: 'utf8',
    logLevel: 'warning',
  }).outputFiles[0].text;

/**
 * ゲーム全体。圧縮した物が dist/zanto.js の中身になる。
 * 圧縮すると、変数と関数の名前が短くなり、空白と改行がなくなる。項目の名前は、端末に残る記録にも使うので、そのまま残る。
 * 式の書き換え（minifySyntax）は使わない。大きさは 2% しか減らず、描く物を並べる処理が 2 割ほど遅くなる
 */
export const bundleGame = ({ minify = true } = {}) =>
  bundle({
    entryPoints: ['src/index.ts'],
    globalName: 'zanto',
    minifyIdentifiers: minify,
    minifyWhitespace: minify,
    banner: { js: '// 自動で作ったファイル。直接書き換えず、src/ を直して npm run build で作り直す' },
  });

/** dist/zanto.js が、今の src/ から作った物と同じか */
export const isGameScriptFresh = () =>
  fs.existsSync(GAME_SCRIPT) && fs.readFileSync(GAME_SCRIPT, 'utf8') === bundleGame();

if (import.meta.main) {
  if (process.argv.includes('--check')) {
    if (!isGameScriptFresh()) {
      console.error('dist/zanto.js が src/ と合っていない。npm run build で作り直す');
      process.exit(1);
    }
    console.log('dist/zanto.js は src/ と合っている');
  } else {
    const script = bundleGame();
    fs.mkdirSync(path.dirname(GAME_SCRIPT), { recursive: true });
    fs.writeFileSync(GAME_SCRIPT, script);
    console.log('dist/zanto.js', script.length >> 10, 'KB');
  }
}
