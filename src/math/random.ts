// 決まった順に出る乱数。同じ種からは、いつも同じ値になる

// deterministic hash in [0,1)
export const hash = (x: number, y = 0, s = 0) => {
  let h = (x | 0) * 374761393 + (y | 0) * 668265263 + (s | 0) * 1274126177;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
export class Random {
  state: number;
  constructor(seed = 1) {
    this.state = seed >>> 0;
  }
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    this.state = this.state >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  between(a: number, b: number) {
    return a + (b - a) * this.next();
  }
  integer(a: number, b: number) {
    return Math.floor(this.between(a, b + 1));
  }
  pick<T>(a: readonly T[]): T {
    return a[Math.floor(this.next() * a.length)];
  }
  chance(p: number) {
    return this.next() < p;
  }
}
