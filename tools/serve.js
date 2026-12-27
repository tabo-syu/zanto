// 開発用サーバー: node tools/serve.js [ポート]
// このパソコンからだけ開ける。同じネットワークのスマホで試す時は、HOST=0.0.0.0 を付けて起動する
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const { OUT, game } = require('./bundle');
const root = path.join(__dirname, '..');
const T = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.css': 'text/css',
};
http
  .createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root + path.sep)) {
      r.writeHead(403);
      return r.end();
    }
    if (f.endsWith('/')) f += 'index.html';
    // ページが読む dist/zanto.js は、いつも今の src/ からまとめて返す。作り直し忘れで、古いコードを試すことがない
    if (f === OUT) {
      try {
        r.writeHead(200, { 'content-type': T['.js'], 'cache-control': 'no-store' });
        return r.end(game());
      } catch (e) {
        return r.end(`throw new Error(${JSON.stringify(String(e))})`);
      }
    }
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        return r.end('no');
      }
      r.writeHead(200, {
        'content-type': T[path.extname(f)] || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      r.end(d);
    });
  })
  .listen(+process.argv[2] || 8123, process.env.HOST || '127.0.0.1', () => console.log('up'));
