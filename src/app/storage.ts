// 端末に残す記録と設定
import type { Options } from '../view/ui/ui_state';

export const SAVE_KEY = 'zanto.save.v1';
const OPTIONS_KEY = 'zanto.opt.v1';

/** 端末に残せない時も、ページを閉じるまでは覚えておく */
const remembered: Record<string, string> = {};
export const store = {
  isAvailable: true,
  // oxlint-disable-next-line id-length -- 端末に残っている名前なので、変えられない
  get<Value extends { t?: number }>(key: string): Value | null {
    let stored: Value | null = null;
    const kept: Value | null = remembered[key] ? (JSON.parse(remembered[key]) as Value) : null;
    try {
      stored = JSON.parse(localStorage.getItem(key) ?? 'null') as Value | null;
    } catch (error) {
      if (!(error instanceof SyntaxError)) store.isAvailable = false;
    }
    return kept && !(stored && (stored.t ?? 0) > (kept.t ?? 0)) ? kept : stored;
  },
  set(key: string, value: unknown) {
    remembered[key] = JSON.stringify(value);
    try {
      localStorage.setItem(key, remembered[key]);
      store.isAvailable = true;
    } catch {
      store.isAvailable = false;
    }
  },
  remove(key: string) {
    delete remembered[key];
    try {
      localStorage.removeItem(key);
    } catch {
      /* same */
    }
  },
};

/** 設定を端末に残す時の、項目の名前。変えると、前に残した設定が読めなくなる */
const STORED_OPTION_NAMES: Record<keyof Options, string> = {
  volume: 'vol',
  music: 'mus',
  shake: 'shake',
  vibration: 'hap',
  brightness: 'lum',
  quality: 'q',
  autoQuality: 'qa',
  fullscreen: 'full',
};
const OPTION_NAMES = Object.keys(STORED_OPTION_NAMES) as (keyof Options)[];
export const storeOptions = (options: Options) =>
  store.set(OPTIONS_KEY, Object.fromEntries(OPTION_NAMES.map((name) => [STORED_OPTION_NAMES[name], options[name]])));
/** 端末に残っている項目だけを返す */
export const storedOptions = (): Partial<Options> => {
  const stored = store.get<Record<string, number>>(OPTIONS_KEY) ?? {};
  return Object.fromEntries(
    OPTION_NAMES.filter((name) => STORED_OPTION_NAMES[name] in stored).map((name) => [
      name,
      stored[STORED_OPTION_NAMES[name]],
    ]),
  );
};
