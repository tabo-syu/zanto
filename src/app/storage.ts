// 端末に残す記録と設定
export const SAVE_KEY = 'zanto.save.v1';
export const OPTIONS_KEY = 'zanto.opt.v1';

/** 端末に残せない時も、ページを閉じるまでは覚えておく */
const mem: Record<string, string> = {};
export const store = {
  ok: true,
  get<T extends { t?: number }>(k: string): T | null {
    let a: T | null = null;
    const b: T | null = mem[k] ? (JSON.parse(mem[k]) as T) : null;
    try {
      a = JSON.parse(localStorage.getItem(k) ?? 'null') as T | null;
    } catch (e) {
      if (!(e instanceof SyntaxError)) store.ok = false;
    }
    return b && !(a && (a.t ?? 0) > (b.t ?? 0)) ? b : a;
  },
  set(k: string, v: unknown) {
    mem[k] = JSON.stringify(v);
    try {
      localStorage.setItem(k, mem[k]);
      store.ok = true;
    } catch {
      store.ok = false;
    }
  },
  del(k: string) {
    delete mem[k];
    try {
      localStorage.removeItem(k);
    } catch {
      /* same */
    }
  },
};
