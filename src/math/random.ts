// 決まった順に出る乱数。同じ種からは、いつも同じ値になる

// deterministic hash in [0,1)
export const hash = (x: number, y = 0, seed = 0) => {
  let mixed = (x | 0) * 374761393 + (y | 0) * 668265263 + (seed | 0) * 1274126177;
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  mixed ^= mixed >>> 16;
  return (mixed >>> 0) / 4294967296;
};
export class Random {
  state: number;
  constructor(seed = 1) {
    this.state = seed >>> 0;
  }
  next() {
    let mixed = (this.state += 0x6d2b79f5);
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    this.state = this.state >>> 0;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  }
  between(low: number, high: number) {
    return low + (high - low) * this.next();
  }
  integer(low: number, high: number) {
    return Math.floor(this.between(low, high + 1));
  }
  pick<Item>(items: readonly Item[]): Item {
    return items[Math.floor(this.next() * items.length)];
  }
  chance(probability: number) {
    return this.next() < probability;
  }
}
