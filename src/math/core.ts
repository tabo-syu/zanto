// 残灯 ZANTO — core: maths, random numbers, colour packing, pixel buffers

export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = sat((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const damp = (cur: number, target: number, rate: number, dt: number) =>
  lerp(cur, target, 1 - Math.exp(-rate * dt));
export const angDiff = (a: number, b: number) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
export const angLerp = (a: number, b: number, t: number) => a + angDiff(a, b) * t;
export const approach = (v: number, t: number, d: number) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
export const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
export const easeIn = (t: number) => t * t;
export const easeIO = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
export const backOut = (t: number) => {
  const c = 1.70158;
  t -= 1;
  return 1 + (c + 1) * t * t * t + c * t * t;
};

// deterministic hash in [0,1)
export const hash = (x: number, y = 0, s = 0) => {
  let h = (x | 0) * 374761393 + (y | 0) * 668265263 + (s | 0) * 1274126177;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
export class RNG {
  s: number;
  constructor(seed = 1) {
    this.s = seed >>> 0;
  }
  f() {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    this.s = this.s >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  r(a: number, b: number) {
    return a + (b - a) * this.f();
  }
  i(a: number, b: number) {
    return Math.floor(this.r(a, b + 1));
  }
  pick<T>(a: readonly T[]): T {
    return a[Math.floor(this.f() * a.length)];
  }
  chance(p: number) {
    return this.f() < p;
  }
}
// smooth value noise (tileable when period given)
export const vnoise = (x: number, y: number, s = 0, per = 0) => {
  const x0 = Math.floor(x),
    y0 = Math.floor(y),
    fx = x - x0,
    fy = y - y0;
  const w = (v: number) => (per ? ((v % per) + per) % per : v);
  const u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  return lerp(
    lerp(hash(w(x0), w(y0), s), hash(w(x0 + 1), w(y0), s), u),
    lerp(hash(w(x0), w(y0 + 1), s), hash(w(x0 + 1), w(y0 + 1), s), u),
    v,
  );
};

// ---- colour: 0xRRGGBB → ABGR uint32. alpha 255 = lit, 250 = fully emissive, 245 = half emissive
export const col = (hex: number, a = 255) => ((a << 24) | ((hex & 255) << 16) | (hex & 0xff00) | (hex >>> 16)) >>> 0;
export const glow = (hex: number) => col(hex, 250);
export const half = (hex: number) => col(hex, 245);
export const mixHex = (a: number, b: number, t: number) => {
  const r = lerp((a >> 16) & 255, (b >> 16) & 255, t),
    g = lerp((a >> 8) & 255, (b >> 8) & 255, t),
    c = lerp(a & 255, b & 255, t);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(c);
};
export const scaleHex = (a: number, k: number) => {
  const r = clamp(((a >> 16) & 255) * k, 0, 255),
    g = clamp(((a >> 8) & 255) * k, 0, 255),
    c = clamp((a & 255) * k, 0, 255);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(c);
};

// ---- Pix: a raw RGBA pixel buffer with aliased primitives (no canvas, works in node too)
export class Pix {
  w: number;
  h: number;
  d: Uint32Array;
  /** 書く位置に足す、原点のずれ */
  ox: number;
  oy: number;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.d = new Uint32Array(w * h);
    this.ox = 0;
    this.oy = 0;
  }
  clear() {
    this.d.fill(0);
    return this;
  }
  set(x: number, y: number, c: number) {
    x = (x + this.ox) | 0;
    y = (y + this.oy) | 0;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x: number, y: number) {
    x = (x + this.ox) | 0;
    y = (y + this.oy) | 0;
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0;
  }
  // tint an existing pixel, keeps alpha
  mul(x: number, y: number, k: number) {
    const c = this.get(x, y);
    if (!c) return;
    const r = clamp((c & 255) * k, 0, 255) | 0,
      g = clamp(((c >> 8) & 255) * k, 0, 255) | 0,
      b = clamp(((c >> 16) & 255) * k, 0, 255) | 0;
    this.set(x, y, ((c & 0xff000000) | (b << 16) | (g << 8) | r) >>> 0);
  }
  mix(x: number, y: number, hex: number, t: number) {
    const c = this.get(x, y);
    if (!c) return;
    const r = lerp(c & 255, (hex >> 16) & 255, t) | 0,
      g = lerp((c >> 8) & 255, (hex >> 8) & 255, t) | 0,
      b = lerp((c >> 16) & 255, hex & 255, t) | 0;
    this.set(x, y, ((c & 0xff000000) | (b << 16) | (g << 8) | r) >>> 0);
  }
  rect(x: number, y: number, w: number, h: number, c: number) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  hl(x: number, y: number, w: number, c: number) {
    for (let i = 0; i < w; i++) this.set(x + i, y, c);
  }
  vl(x: number, y: number, h: number, c: number) {
    for (let i = 0; i < h; i++) this.set(x, y + i, c);
  }
  frame(x: number, y: number, w: number, h: number, c: number) {
    this.hl(x, y, w, c);
    this.hl(x, y + h - 1, w, c);
    this.vl(x, y, h, c);
    this.vl(x + w - 1, y, h, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: number, t = 1) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0),
      dy = -Math.abs(y1 - y0),
      sx = x0 < x1 ? 1 : -1,
      sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (let n = 0; n < 4000; n++) {
      if (t <= 1) this.set(x0, y0, c);
      else {
        const o = (t - 1) >> 1;
        this.rect(x0 - o, y0 - o, t, t, c);
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) {
        e += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        e += dx;
        y0 += sy;
      }
    }
  }
  disc(cx: number, cy: number, rx: number, ry: number, c: number) {
    ry = ry ?? rx;
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const k = 1 - ((y - cy) / ry) ** 2;
      if (k < 0) continue;
      const w = rx * Math.sqrt(k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) this.set(x, y, c);
    }
  }
  ring(cx: number, cy: number, r: number, t: number, c: number, sq = 1) {
    for (let y = -r - 1; y <= r + 1; y++)
      for (let x = -r - 1; x <= r + 1; x++) {
        const d = Math.hypot(x, y / sq);
        if (d <= r + 0.3 && d > r - t + 0.3) this.set(cx + x, cy + y, c);
      }
  }
  poly(p: number[], c: number) {
    // p: flat [x,y,x,y…], even-odd scanline fill
    let y0 = 1e9,
      y1 = -1e9;
    for (let i = 1; i < p.length; i += 2) {
      y0 = Math.min(y0, p[i]);
      y1 = Math.max(y1, p[i]);
    }
    for (let y = Math.floor(y0); y <= y1; y++) {
      const yy = y + 0.5,
        xs = [];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length,
          ay = p[i + 1],
          by = p[j + 1];
        if (ay <= yy !== by <= yy) xs.push(p[i] + ((yy - ay) / (by - ay)) * (p[j] - p[i]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c);
    }
  }
  // ascii sprite: rows of chars, palette {char: colour}; '.' and ' ' transparent
  art(x: number, y: number, rows: string[], pal: Record<string, number>, flip = false) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = pal[r[flip ? r.length - 1 - i : i]];
        if (c) this.set(x + i, y + j, c);
      }
    }
  }
  blit(src: Pix, x: number, y: number, flip = false) {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const c = src.d[j * src.w + (flip ? src.w - 1 - i : i)];
        if (c) this.set(x + i, y + j, c);
      }
  }
  // 1px outline around opaque pixels
  outline(c: number, diag = false) {
    const { w, h, d } = this,
      o = d.slice();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (o[y * w + x]) continue;
        const g = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && o[j * w + i];
        if (
          g(x - 1, y) ||
          g(x + 1, y) ||
          g(x, y - 1) ||
          g(x, y + 1) ||
          (diag && (g(x - 1, y - 1) || g(x + 1, y - 1) || g(x - 1, y + 1) || g(x + 1, y + 1)))
        )
          d[y * w + x] = c;
      }
    return this;
  }
  // per pixel function: f(x,y,current) → colour | undefined
  each(f: (x: number, y: number, c: number) => number | undefined) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const r = f(x, y, this.d[y * this.w + x]);
        if (r !== undefined) this.d[y * this.w + x] = r;
      }
    return this;
  }
  bbox() {
    let a = this.w,
      b = this.h,
      c = -1,
      e = -1;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (this.d[y * this.w + x]) {
          a = Math.min(a, x);
          b = Math.min(b, y);
          c = Math.max(c, x);
          e = Math.max(e, y);
        }
    return [a, b, c - a + 1, e - b + 1];
  }
}
