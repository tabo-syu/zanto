// src/ の TypeScript を、ブラウザがそのまま読める 1 つの JavaScript にまとめる。
// ES モジュールのまま配ると、index.html を直接開く（file://）遊び方ができないので、普通のスクリプトにする。
// node tools/bundle.js          dist/zanto.js を書く
// node tools/bundle.js --check  dist/zanto.js が src/ と合っているかを調べる
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'zanto.js');

// entry の書き出しを持つ Z を作るスクリプトを、文字列で返す
const bundle = (entry) =>
  esbuild.buildSync({
    ...entry,
    absWorkingDir: ROOT,
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'Z',
    target: 'es2022',
    charset: 'utf8',
    logLevel: 'warning',
  }).outputFiles[0].text;

const game = () =>
  bundle({
    entryPoints: ['src/index.ts'],
    banner: { js: '// 自動で作ったファイル。直接書き換えず、src/ を直して npm run build で作り直す' },
  });

module.exports = { bundle };

if (require.main === module) {
  const js = game();
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== js) {
      console.error('dist/zanto.js が src/ と合っていない。npm run build で作り直す');
      process.exit(1);
    }
    console.log('dist/zanto.js は src/ と合っている');
  } else {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, js);
    console.log('dist/zanto.js', js.length >> 10, 'KB');
  }
}
