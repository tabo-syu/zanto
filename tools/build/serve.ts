// 開発用サーバー: node tools/build/serve.ts [ポート番号]
// このパソコンからだけ開ける。同じネットワークのスマホで試す時は、HOST=0.0.0.0 を付けて起動する
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { bundleGame, GAME_SCRIPT, ROOT } from './bundle.ts';

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/**
 * サーバーを始めて、その URL と止める関数を返す。
 * rebuild を付けると、ページが読む dist/zanto.js を、いつも今の src/ から作って返す。作り直し忘れで、古いコードを試すことがない。
 * 開発者ツールで読めるように、圧縮はしない
 */
export const startServer = async ({ port = 0, host = '127.0.0.1', rebuild = false } = {}) => {
  const read = async (file: string) => {
    if (!rebuild || file !== GAME_SCRIPT) return fs.promises.readFile(file);
    try {
      return bundleGame({ minify: false });
    } catch (error) {
      return `throw new Error(${JSON.stringify(String(error))})`;
    }
  };
  const server = http.createServer((request, response) => {
    const pathname = request.url?.split('?')[0] ?? '/';
    let file: string;
    try {
      file = path.join(ROOT, decodeURIComponent(pathname.endsWith('/') ? pathname + 'index.html' : pathname));
    } catch {
      // % の使い方が正しくない URL
      response.writeHead(400).end();
      return;
    }
    if (!file.startsWith(ROOT + path.sep)) {
      response.writeHead(403).end();
      return;
    }
    read(file).then(
      (body) => {
        response.writeHead(200, {
          'content-type': CONTENT_TYPES[path.extname(file)] ?? 'application/octet-stream',
          'cache-control': 'no-store',
        });
        response.end(body);
      },
      () => response.writeHead(404).end(),
    );
  });
  await new Promise<void>((resolve) => {
    server.listen(port, host, resolve);
  });
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
};

if (import.meta.main) {
  const { url } = await startServer({
    port: Number(process.argv[2] ?? 8123),
    host: process.env.HOST || '127.0.0.1',
    rebuild: true,
  });
  console.log(url);
}
