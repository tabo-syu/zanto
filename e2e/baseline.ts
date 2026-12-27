// 基準のファイル（e2e/base/）。`vitest run -u` で動かした時は、今回の結果で書き直す
import fs from 'node:fs';
import path from 'node:path';
import { inject } from 'vitest';

declare module 'vitest' {
  interface ProvidedContext {
    updateBaselines: boolean;
  }
}

const DIR = path.join(import.meta.dirname, 'base');

/** 基準の中身を返す。書き直す時は、今回の結果 current を書いて、それを返す。基準がなければ null */
export const readBaseline = (name: string, current: string | Buffer) => {
  const file = path.join(DIR, name);
  if (inject('updateBaselines')) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, current);
  }
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
};
export const readTextBaseline = (name: string, current: string) => readBaseline(name, current)?.toString() ?? null;
