// 数と角度の計算
// 残灯 ZANTO — core: maths, random numbers, colour packing, pixel buffers

export const TAU = Math.PI * 2;
export const clamp = (value: number, low: number, high: number) => (value < low ? low : value > high ? high : value);
export const lerp = (from: number, to: number, ratio: number) => from + (to - from) * ratio;
export const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);
export const smoothstep = (start: number, end: number, value: number) => {
  const ratio = clamp01((value - start) / (end - start));
  return ratio * ratio * (3 - 2 * ratio);
};
export const damp = (current: number, target: number, rate: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-rate * dt));
export const angleDifference = (from: number, to: number) => {
  let difference = (to - from) % TAU;
  if (difference > Math.PI) difference -= TAU;
  if (difference < -Math.PI) difference += TAU;
  return difference;
};
export const lerpAngle = (from: number, to: number, ratio: number) => from + angleDifference(from, to) * ratio;
export const approach = (value: number, target: number, step: number) =>
  value < target ? Math.min(value + step, target) : Math.max(value - step, target);
export const easeOut = (ratio: number) => 1 - (1 - ratio) * (1 - ratio);
export const easeIn = (ratio: number) => ratio * ratio;
export const easeInOut = (ratio: number) => (ratio < 0.5 ? 2 * ratio * ratio : 1 - 2 * (1 - ratio) * (1 - ratio));
