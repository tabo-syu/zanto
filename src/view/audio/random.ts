// 音の計算に使う、同じ値から始められる乱数と、音の高さの計算

export const TAU = Math.PI * 2;
export const mf = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
let rs = 0x1f2e3d4c;
/** 同じ値から始めると、いつも同じ音になる */
export const seedRandom = (seed: number) => {
  rs = seed | 0;
};
export const rn = () => {
  rs ^= rs << 13;
  rs ^= rs >>> 17;
  rs ^= rs << 5;
  return rs * 4.656612873077393e-10;
}; // -1..1
export const r1 = () => rn() * 0.5 + 0.5,
  rr = (a: number, b: number) => a + (b - a) * (rn() * 0.5 + 0.5);
