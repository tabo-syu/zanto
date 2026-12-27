import { expect, test } from 'vitest';
import { store, storedOptions, storeOptions } from './storage';

test('前に残した設定を、同じ名前で読み書きする', () => {
  expect(storedOptions()).toEqual({});
  // oxlint-disable-next-line id-length -- 端末に残っている名前なので、変えられない
  const stored = { vol: 0.3, mus: 0.5, shake: 0, hap: 0, lum: 2, q: 1, qa: 2, full: 1 };
  store.set('zanto.opt.v1', stored);
  const options = {
    volume: 0.3,
    music: 0.5,
    shake: 0,
    vibration: 0,
    brightness: 2,
    quality: 1,
    autoQuality: 2,
    fullscreen: 1,
  };
  expect(storedOptions()).toEqual(options);
  storeOptions(options);
  expect(store.get('zanto.opt.v1')).toEqual(stored);
});

test('端末に残っていない項目は返さない', () => {
  store.set('zanto.opt.v1', { lum: 2 });
  expect(storedOptions()).toEqual({ brightness: 2 });
});
