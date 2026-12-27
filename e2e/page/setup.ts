// ページを配るサーバーを始めて、その URL をテストへ伝える
import type { TestProject } from 'vitest/node';
import { isGameScriptFresh } from '../../tools/build/bundle';
import { startServer } from '../../tools/build/serve';

declare module 'vitest' {
  interface ProvidedContext {
    serverUrl: string;
  }
}

export default async (project: TestProject) => {
  // ページが読むのは dist/zanto.js なので、古いままだと、src/ の間違いを見つけられない
  if (!isGameScriptFresh()) throw new Error('dist/zanto.js が src/ と合っていない。npm run build で作り直す');
  const server = await startServer();
  project.provide('serverUrl', server.url);
  return server.close;
};
