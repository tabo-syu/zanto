// 音の計算に使う、同じ値から始められる乱数と、音の高さの計算

export const midiToHz = (pitch: number) => 440 * Math.pow(2, (pitch - 69) / 12);
let state = 0x1f2e3d4c;
/** 同じ値から始めると、いつも同じ音になる */
export const seedRandom = (seed: number) => {
  state = seed | 0;
};
export const randomSigned = () => {
  state ^= state << 13;
  state ^= state >>> 17;
  state ^= state << 5;
  return state * 4.656612873077393e-10;
}; // -1..1
export const randomUnit = () => randomSigned() * 0.5 + 0.5,
  randomBetween = (low: number, high: number) => low + (high - low) * (randomSigned() * 0.5 + 0.5);
