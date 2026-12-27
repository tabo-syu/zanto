const http = require('http'),
  fs = require('fs'),
  path = require('path');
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
    if (!f.startsWith(root)) {
      r.writeHead(403);
      return r.end();
    }
    if (f.endsWith('/')) f += 'index.html';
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
  .listen(+process.argv[2] || 8123, () => console.log('up'));
