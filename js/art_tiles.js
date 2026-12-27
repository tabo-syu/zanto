'use strict';
// Seamless 128x128 material blocks (8x8 tiles) and the shared texture atlas packer.
(() => {
  const { Pix, RNG, col, glow, half, mixHex, scaleHex, hash, vnoise, clamp } = Z;
  const S = 128;

  class Atlas {
    constructor(w, h) {
      this.pix = new Pix(w, h);
      this.shelf = [];
      this.y = 0;
      this.map = {};
    }
    alloc(w, h) {
      let best = null;
      for (const s of this.shelf)
        if (s.h >= h && s.h <= h * 1.6 + 4 && s.x + w <= this.pix.w && (!best || s.h < best.h)) best = s;
      if (!best) {
        best = { x: 0, y: this.y, h };
        this.y += h;
        if (this.y > this.pix.h) throw new Error('atlas full');
        this.shelf.push(best);
      }
      const r = { x: best.x, y: best.y, w, h };
      best.x += w;
      return r;
    }
    add(name, src, o = {}) {
      const r = this.alloc(src.w + 1, src.h + 1);
      const p = this.pix;
      for (let j = 0; j < src.h; j++) p.d.set(src.d.subarray(j * src.w, (j + 1) * src.w), (r.y + j) * p.w + r.x);
      const e = { u: r.x, v: r.y, w: src.w, h: src.h, ax: o.ax ?? src.w / 2, ay: o.ay ?? src.h, ...o };
      this.map[name] = e;
      return e;
    }
  }
  class TPix extends Pix {
    // wrapping writes
    set(x, y, c) {
      x = (((x | 0) % this.w) + this.w) % this.w;
      y = (((y | 0) % this.h) + this.h) % this.h;
      this.d[y * this.w + x] = c;
    }
    get(x, y) {
      x = (((x | 0) % this.w) + this.w) % this.w;
      y = (((y | 0) % this.h) + this.h) % this.h;
      return this.d[y * this.w + x];
    }
  }
  const voro = (x, y, cell, seed, per) => {
    // returns [id, d1, d2, dx, dy]
    const cx = Math.floor(x / cell),
      cy = Math.floor(y / cell),
      n = per / cell;
    let d1 = 1e9,
      d2 = 1e9,
      id = 0,
      ox = 0,
      oy = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const gx = cx + i,
          gy = cy + j,
          wx = ((gx % n) + n) % n,
          wy = ((gy % n) + n) % n;
        const px = (gx + 0.15 + 0.7 * hash(wx, wy, seed)) * cell,
          py = (gy + 0.15 + 0.7 * hash(wx, wy, seed + 7)) * cell;
        const d = Math.hypot(px - x, (py - y) * 1.15);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          id = wy * 97 + wx;
          ox = px - x;
          oy = py - y;
        } else if (d < d2) d2 = d;
      }
    return [id, d1, d2, ox, oy];
  };
  const crack = (p, r, x, y, n, c, c2) => {
    let a = r.r(0, 6.28);
    for (let i = 0; i < n; i++) {
      p.set(x, y, c);
      if (c2) {
        const u = p.get(x, y + 1);
        if (u !== c) p.set(x, y + 1, c2);
      }
      a += r.r(-0.7, 0.7);
      x += Math.cos(a) * 1.2;
      y += Math.sin(a);
    }
  };

  const MATS = {};
  const def = (name, face, fn) => {
    MATS[name] = { name, face, fn };
  };

  // ---------- tops
  def('slab', 0, (p, r) => {
    const M = 0x85808e,
      L = 0x918c99,
      D = 0x787383,
      seam = 0x524d62,
      hi = 0xaaa5b1;
    for (let row = 0; row < 8; row++) {
      let x = r.i(0, 20);
      const end = x + S;
      while (x < end) {
        let w = r.pick([20, 24, 28, 32, 36]);
        if (end - x - w < 16) w = end - x;
        const c = r.pick([M, M, M, L, D]);
        const y = row * 16;
        p.rect(x, y, w, 16, col(c));
        p.hl(x, y, w - 1, col(mixHex(c, hi, 0.34)));
        p.vl(x, y, 15, col(mixHex(c, hi, 0.2)));
        p.hl(x, y + 15, w, col(seam));
        p.vl(x + w - 1, y, 16, col(seam));
        if (r.chance(0.4)) {
          const k = r.i(1, 3);
          for (let i = 0; i < k; i++) for (let j = 0; j < k - i; j++) p.set(x + w - 2 - i, y + 14 - j, col(seam));
        }
        if (r.chance(0.22))
          crack(
            p,
            r,
            x + r.i(4, w - 5),
            y + r.i(3, 12),
            r.i(5, 14),
            col(mixHex(c, seam, 0.75)),
            col(mixHex(c, hi, 0.25)),
          );
        if (r.chance(0.12)) {
          const gx = x + (w >> 1) - 3,
            gy = y + 5;
          p.frame(gx, gy, 6, 6, col(mixHex(c, seam, 0.5)));
          p.set(gx + 2, gy + 2, col(mixHex(c, seam, 0.5)));
          p.set(gx + 3, gy + 3, col(mixHex(c, seam, 0.5)));
        }
        for (let i = 0; i < 3; i++)
          p.set(x + r.i(2, w - 4), y + r.i(2, 13), col(mixHex(c, r.chance(0.5) ? seam : hi, 0.22)));
        x += w;
      }
    }
  });
  def('street', 0, (p) => {
    const M = 0x6f6b7c,
      L = 0x7c7888,
      D = 0x625e70,
      seam = 0x474357,
      hi = 0x95909f;
    p.each((x, y) => {
      const [id, d1, d2, ox, oy] = voro(x + 0.5, y + 0.5, 8, 11, S);
      const h = hash(id, 3);
      let c = h < 0.25 ? L : h < 0.5 ? D : M;
      if (d2 - d1 < 1.25) c = seam;
      else if (d2 - d1 < 2.6 && ox > 0 && oy > 0) c = mixHex(c, hi, 0.5);
      else if (d2 - d1 < 2.4 && oy < 0) c = mixHex(c, seam, 0.35);
      return col(c);
    });
  });
  def('grass', 0, (p, r) => {
    const M = 0x2f7c78,
      L = 0x3b8f82,
      D = 0x276c6e,
      DD = 0x205c63,
      hi = 0x74c9a6;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 16, 5, 8) * 0.65 + vnoise(x / 8, y / 8, 9, 16) * 0.35 + (hash(x, y, 2) - 0.5) * 0.1;
      return col(n > 0.62 ? L : n > 0.42 ? M : n > 0.3 ? D : DD);
    });
    for (let i = 0; i < 210; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127),
        c = r.pick([hi, 0x58b096, 0x4aa08d]);
      p.set(x, y, col(mixHex(M, c, 0.75)));
      p.set(x, y - 1, col(c));
      if (r.chance(0.45)) {
        p.set(x + 1, y, col(mixHex(M, c, 0.5)));
        p.set(x + 1, y - 1, col(mixHex(M, c, 0.7)));
        p.set(x + 1, y - 2, col(c));
      }
      p.set(x, y + 1, col(DD));
    }
    for (let i = 0; i < 14; i++) p.set(r.i(0, 127), r.i(0, 127), col(r.pick([0xf2b8c6, 0xf7e3d0, 0xf2b8c6])));
  });
  def('roof', 0, (p) => {
    const M = 0x9c4e5e,
      L = 0xb86268,
      D = 0x7e3d50,
      line = 0x56283f,
      hi = 0xdc8a7e;
    p.each((x, y) => {
      const row = y >> 3,
        yy = y & 7,
        xx = (x + (row & 1) * 4) & 7,
        t = hash(((x + (row & 1) * 4) >> 3) & 15, row & 15, 4);
      let c = xx === 0 ? D : xx < 3 ? L : xx < 6 ? M : D;
      if (t < 0.09) c = mixHex(c, 0x3e2540, 0.4);
      else if (t > 0.9) c = mixHex(c, hi, 0.35);
      if (yy === 7) c = line;
      else if (yy === 6) c = mixHex(c, line, 0.5);
      else if (yy === 0) c = mixHex(c, hi, xx > 0 && xx < 5 ? 0.5 : 0.15);
      return col(c);
    });
  });
  def('planky', 0, (p, r) => {
    // boards running north-south
    const M = 0x7c5b5c,
      L = 0x8f6d69,
      D = 0x67494f,
      line = 0x35243a,
      hi = 0xb08a7c;
    for (let i = 0; i < 16; i++) {
      const c = r.pick([M, M, L, D]),
        x = i * 8;
      for (let y = 0; y < S; y++) {
        p.hl(x, y, 8, col(c));
        p.set(x + 7, y, col(line));
        p.set(x, y, col(mixHex(c, hi, 0.4)));
      }
      for (let k = 0; k < 7; k++) {
        const gx = x + r.i(2, 5),
          gy = r.i(0, 127);
        p.vl(gx, gy, r.i(5, 16), col(mixHex(c, line, 0.28)));
      }
      const cut = r.i(0, 127);
      p.hl(x, cut, 8, col(line));
      p.hl(x, cut + 1, 7, col(mixHex(c, hi, 0.5)));
      p.set(x + 3, cut + 3, col(line));
      p.set(x + 3, cut - 3, col(line));
    }
  });
  def('plankx', 0, (p, r) => {
    const M = 0x7c5b5c,
      L = 0x8f6d69,
      D = 0x67494f,
      line = 0x35243a,
      hi = 0xb08a7c;
    for (let i = 0; i < 16; i++) {
      const c = r.pick([M, M, L, D]),
        y = i * 8;
      p.rect(0, y, S, 8, col(c));
      p.hl(0, y + 7, S, col(line));
      p.hl(0, y, S, col(mixHex(c, hi, 0.4)));
      for (let k = 0; k < 7; k++) p.hl(r.i(0, 127), y + r.i(2, 5), r.i(5, 16), col(mixHex(c, line, 0.28)));
      const cut = r.i(0, 127);
      p.vl(cut, y, 8, col(line));
      p.set(cut + 3, y + 3, col(line));
      p.set(cut - 3, y + 3, col(line));
    }
  });
  def('rock', 0, (p, r) => {
    const M = 0x4b4f70,
      L = 0x575c7e,
      D = 0x40435f,
      seam = 0x2b2d48,
      hi = 0x767c9c;
    p.each((x, y) => {
      const wx = x + (vnoise(x / 8, y / 8, 3, 16) - 0.5) * 7,
        wy = y + (vnoise(x / 8, y / 8, 6, 16) - 0.5) * 7;
      const [id, d1, d2, , oy] = voro(wx, wy, 32, 21, S);
      const h = hash(id, 5);
      let c = h < 0.3 ? L : h < 0.6 ? D : M;
      if (d2 - d1 < 1 && hash(id, 8) < 0.7) c = seam;
      else if (d2 - d1 < 2.2 && oy > 0) c = mixHex(c, hi, 0.38);
      return col(c);
    });
    for (let i = 0; i < 60; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127),
        w = r.i(1, 3);
      p.hl(x, y, w, col(hi));
      p.hl(x, y + 1, w, col(L));
      p.hl(x, y + 2, w, col(seam));
    }
  });
  def('dirt', 0, (p, r) => {
    const M = 0x6b566c,
      L = 0x78627a,
      D = 0x5b475e,
      dd = 0x47364d,
      hi = 0x9a8296;
    p.each((x, y) => {
      const n =
        vnoise(x / 16, y / 16, 15, 8) * 0.6 + vnoise(x / 8, y / 8, 19, 16) * 0.4 + (hash(x, y, 12) - 0.5) * 0.06;
      return col(n > 0.6 ? L : n > 0.36 ? M : D);
    });
    for (let i = 0; i < 70; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127),
        w = r.i(1, 3);
      p.hl(x, y, w, col(hi));
      p.hl(x, y + 1, w, col(dd));
    }
  });
  def('mud', 0, (p, r) => {
    const M = 0x3a2c4c,
      L = 0x4a3a5c,
      D = 0x2e2240;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 8, 35, 8);
      return col(n > 0.62 ? L : n > 0.4 ? M : D);
    });
    for (let i = 0; i < 40; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127);
      p.hl(x, y, r.i(3, 7), col(0x6c5a80));
    }
  });
  def('intile', 0, (p, r) => {
    const A = 0x565276,
      B = 0x4d4a6c,
      line = 0x343054,
      hi = 0x716d92,
      gold = 0x9c7a5c;
    p.each((x, y) => {
      const tx = x >> 4,
        ty = y >> 4,
        xx = x & 15,
        yy = y & 15;
      let c = (tx + ty) & 1 ? A : B;
      const h = hash(tx, ty, 44);
      c = mixHex(c, h < 0.5 ? line : hi, Math.abs(h - 0.5) * 0.24);
      if (xx === 15 || yy === 15) c = line;
      else if (yy === 0) c = mixHex(c, hi, 0.4);
      if ((tx & 3) === 1 && (ty & 3) === 1) {
        const d = Math.abs(xx - 7) + Math.abs(yy - 7);
        if (d === 5 || d === 1 || d === 0) c = gold;
      }
      return col(c);
    });
    for (let i = 0; i < 9; i++) crack(p, r, r.i(0, 127), r.i(0, 127), r.i(6, 18), col(line));
  });
  def('metal', 0, (p) => {
    const M = 0x56637c,
      L = 0x687790,
      D = 0x465269,
      line = 0x2a3348,
      hi = 0x8fa0b6,
      rust = 0x66594f;
    p.each((x, y) => {
      const xx = x & 31,
        yy = y & 31,
        tx = x >> 5,
        ty = y >> 5;
      let c = hash(tx, ty, 77) < 0.4 ? D : M;
      if (xx === 31 || yy === 31) c = line;
      else if (xx === 0 || yy === 0) c = L;
      else {
        const gx = x & 3,
          gy = y & 3;
        if (xx > 4 && xx < 27 && yy > 4 && yy < 27) {
          if (hash(tx, ty, 78) < 0.62) {
            if (gx < 2 && gy < 2) c = line;
            else c = mixHex(c, L, gx === 2 ? 0.3 : 0);
          }
        }
        if ((xx === 2 || xx === 29) && (yy === 2 || yy === 29)) c = hi;
      }
      const n = vnoise(x / 16, y / 16, 31, 8);
      if (n > 0.7 && hash(x, y, 9) < (n - 0.66) * 5) c = mixHex(c, rust, 0.6);
      return col(c);
    });
  });
  def('grate', 0, (p) => {
    const M = 0x7f8a9f,
      L = 0x98a2b2,
      D = 0x6c768c,
      line = 0x2c3850;
    p.each((x, y) => {
      const xx = x & 31,
        yy = y & 31,
        t = hash(x >> 5, y >> 5, 77);
      let c = t < 0.35 ? D : M;
      if (xx === 31 || yy === 31) c = line;
      else if (xx === 0 || yy === 0) c = L;
      else if (t < 0.5 && xx > 5 && xx < 26 && yy > 5 && yy < 26 && (x & 3) < 2 && (y & 3) < 2)
        c = mixHex(c, line, 0.7);
      else if ((xx === 2 || xx === 29) && (yy === 2 || yy === 29)) c = L;
      return col(c);
    });
  });
  def('sand', 0, (p, r) => {
    // dry river bed: broad tones, ripples only here and there, some grit
    const M = 0x5d617b,
      L = 0x666a84,
      D = 0x545872,
      dd = 0x474b66,
      hi = 0x868aa3;
    p.each((x, y) => {
      const n = vnoise(x / 32, y / 16, 51, 4) * 0.62 + vnoise(x / 16, y / 8, 52, 8) * 0.38,
        m = vnoise(x / 32, y / 32, 53, 4);
      let c = n > 0.6 ? L : n < 0.36 ? D : M;
      if (m > 0.56) {
        const q = (y + vnoise(x / 32, y / 32, 54, 4) * 26 + 64) % 9;
        if (q < 1) c = mixHex(c, dd, 0.55);
        else if (q < 2) c = mixHex(c, hi, 0.28);
      }
      return col(c);
    });
    for (let i = 0; i < 46; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127),
        w = r.i(1, 3);
      p.hl(x, y, w, col(hi));
      p.hl(x, y + 1, w, col(dd));
    }
    for (let i = 0; i < 5; i++) crack(p, r, r.i(0, 127), r.i(0, 127), r.i(8, 16), col(dd), col(mixHex(M, hi, 0.3)));
  });

  // ---------- faces (x along the wall, y downwards, 16px = one height unit)
  def('brick', 1, (p, r) => {
    const M = 0x575370,
      L = 0x625e7b,
      D = 0x4b4763,
      seam = 0x322e49,
      hi = 0x807b95;
    for (let row = 0; row < 8; row++) {
      let x = r.i(0, 24);
      const end = x + S;
      while (x < end) {
        let w = r.pick([16, 20, 24, 28, 32]);
        if (end - x - w < 14) w = end - x;
        const c = r.pick([M, M, M, L, D]),
          y = row * 16;
        p.rect(x, y, w, 16, col(c));
        p.hl(x, y, w, col(mixHex(c, hi, 0.5)));
        p.vl(x, y, 16, col(mixHex(c, hi, 0.22)));
        p.hl(x, y + 14, w, col(mixHex(c, seam, 0.4)));
        p.hl(x, y + 15, w, col(seam));
        p.vl(x + w - 1, y, 16, col(seam));
        const t = r.f();
        if (t < 0.1) {
          p.rect(x + (w >> 1) - 4, y + 3, 8, 9, col(mixHex(c, seam, 0.55)));
          p.hl(x + (w >> 1) - 4, y + 12, 8, col(mixHex(c, hi, 0.5)));
          const gx = x + (w >> 1) - 2;
          p.frame(gx, y + 5, 4, 5, col(mixHex(c, hi, 0.4)));
        } else if (t < 0.3) crack(p, r, x + r.i(3, w - 4), y + 2, r.i(6, 14), col(mixHex(c, seam, 0.8)));
        if (r.chance(0.3)) {
          const k = r.i(2, 4);
          for (let i = 0; i < k; i++) for (let j = 0; j < k - i; j++) p.set(x + i, y + 15 - j, col(seam));
        }
        x += w;
      }
    }
  });
  def('cliff', 1, (p, r) => {
    const M = 0x3f3f60,
      L = 0x4d4d71,
      D = 0x33324f,
      DD = 0x27263f,
      hi = 0x6d6d92;
    const edges = [];
    let x = 0;
    while (x < S) {
      edges.push(x);
      x += r.i(6, 15);
    }
    p.each((X, y) => {
      const wob = (vnoise(y / 32, 1, 61, 4) - 0.5) * 13 + (vnoise(y / 16, Math.floor(X / 32), 62, 8) - 0.5) * 3;
      const q = (((X + wob) % S) + S) % S;
      let i = edges.length - 1;
      while (i > 0 && edges[i] > q) i--;
      const a = edges[i],
        b = edges[i + 1] ?? S,
        t = (q - a) / (b - a);
      const h = hash(i, 0, 63);
      let c = h < 0.33 ? L : h < 0.66 ? M : D;
      const seg = Math.floor((y + h * 60) / (22 + h * 20));
      c = mixHex(c, hash(i, seg, 64) < 0.5 ? DD : hi, 0.12);
      if (q - a < 1.2) c = mixHex(c, hi, 0.55);
      else if (b - q < 1.6) c = DD;
      else if (t > 0.66) c = mixHex(c, DD, 0.4);
      return col(c);
    });
    for (let i = 0; i < 26; i++) {
      const X = r.i(0, 127),
        y = r.i(0, 127),
        w = r.i(5, 16);
      p.hl(X, y, w, col(hi));
      p.hl(X, y + 1, w, col(L));
      p.hl(X + 1, y + 2, w - 1, col(DD));
      p.hl(X + 2, y + 3, w - 3, col(DD));
    }
  });
  def('plaster', 1, (p, r) => {
    const M = 0x8c8096,
      L = 0x9a8ea2,
      D = 0x786c84,
      beam = 0x46324a,
      beamL = 0x66485c,
      seam = 0x2c1f36;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 16, 71, 8);
      return col(n > 0.62 ? L : n > 0.34 ? M : D);
    });
    for (let i = 0; i < 12; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127);
      crack(p, r, x, y, r.i(8, 20), col(D));
    }
    for (let i = 0; i < 6; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127),
        w = r.i(6, 14),
        h = r.i(4, 9);
      for (let j = 0; j < h; j++) p.hl(x + r.i(0, 2), y + j, w - r.i(0, 3), col(0x5d5168));
      for (let j = 1; j < h - 1; j += 3) p.hl(x + 2, y + j, w - 4, col(0x49405a));
    }
    for (const x of [0, 48, 96]) {
      p.rect(x, 0, 5, S, col(beam));
      p.vl(x, 0, S, col(beamL));
      p.vl(x + 4, 0, S, col(seam));
    }
    for (const y of [0, 48, 96]) {
      p.rect(0, y, S, 5, col(beam));
      p.hl(0, y, S, col(beamL));
      p.hl(0, y + 4, S, col(seam));
    }
  });
  def('woodf', 1, (p, r) => {
    const M = 0x68494f,
      L = 0x7b5a5b,
      D = 0x523844,
      line = 0x2c1c30;
    p.each((x, y) => col((y & 15) < 3 ? ((y & 15) === 0 ? L : D) : M));
    for (let i = 0; i < 32; i++) {
      const x = i * 4,
        c = r.pick([M, L, D]);
      for (let y = 0; y < S; y++)
        if ((y & 15) >= 3) {
          p.rect(x, y, 3, 1, col(c));
          p.set(x + 3, y, col(line));
        }
    }
    for (let y = 0; y < S; y += 16) p.hl(0, y + 3, S, col(line));
  });
  def('metalf', 1, (p) => {
    const M = 0x4c586f,
      L = 0x5f6d86,
      D = 0x3d475c,
      line = 0x232b3e,
      hi = 0x8595ab,
      rust = 0x5e5049;
    p.each((x, y) => {
      const xx = x & 31,
        yy = y & 31;
      let c = hash(x >> 5, y >> 5, 81) < 0.4 ? D : M;
      if (xx === 31 || yy === 31) c = line;
      else if (xx === 0 || yy === 0) c = L;
      if ((xx === 3 || xx === 28) && (yy & 7) === 4) c = hi;
      const n = vnoise(x / 16, y / 32, 83, 8);
      if (n > 0.66) c = mixHex(c, rust, (n - 0.6) * 1.6);
      return col(c);
    });
  });
  def('inwall', 1, (p, r) => {
    // interior panelled wall
    const M = 0x454168,
      L = 0x524e78,
      D = 0x393558,
      line = 0x25213f,
      hi = 0x6f6a96,
      gold = 0x8d6d58;
    p.each((x, y) => {
      const xx = x & 31,
        yy = y & 63;
      let c = M;
      if (yy < 4) c = yy === 0 ? hi : yy === 3 ? line : gold;
      else if (yy > 59) c = yy === 60 ? line : D;
      else if (xx < 3) c = xx === 0 ? hi : xx === 2 ? line : L;
      else if (xx > 5 && xx < 28 && yy > 9 && yy < 54) {
        c = xx === 6 || yy === 10 ? line : xx === 27 || yy === 53 ? L : D;
        const d = Math.abs(xx - 16.5) + Math.abs(yy - 32) * 0.5;
        if (d > 6 && d < 7.2) c = L;
      }
      return col(c);
    });
    for (let i = 0; i < 12; i++) crack(p, r, r.i(0, 127), r.i(0, 127), r.i(8, 20), col(line));
  });
  def('cave', 1, (p) => {
    const M = 0x303353,
      L = 0x3d4164,
      D = 0x262842,
      DD = 0x1b1d33,
      hi = 0x585e85;
    p.each((x, y) => {
      const wx = x + (vnoise(x / 8, y / 8, 91, 16) - 0.5) * 9,
        wy = y * 1.0 + (vnoise(x / 8, y / 8, 92, 16) - 0.5) * 9;
      const [id, d1, d2, , oy] = voro(wx, wy, 16, 93, S);
      const h = hash(id, 94);
      let c = h < 0.3 ? L : h < 0.62 ? M : D;
      if (d2 - d1 < 1.3) c = DD;
      else if (d2 - d1 < 3 && oy > 1) c = mixHex(c, hi, 0.55);
      return col(c);
    });
  });

  // broken basalt shelves: few long lines, big quiet planes, light from the upper left
  def('cliff', 1, (p) => {
    const M = 0x3d3c5c,
      L = 0x47466a,
      D = 0x343251,
      DD = 0x24223a,
      hi = 0x686690;
    const B = [0, 30, 54, 92],
      n = B.length;
    const E = B.map((_, k) => {
      const e = [];
      let x = Math.floor(hash(k, 3, 60) * 9);
      while (x < S - 8) {
        e.push(x);
        x += 11 + Math.floor(hash(k, e.length, 61) * 17);
      }
      return e;
    });
    p.each((x, y) => {
      let k = n - 1,
        t = 0,
        i = 0,
        q = 0,
        W = 1;
      for (let g = 0; g < n; g++) {
        const kk = (n - 1 - g + n) % n,
          e = E[kk];
        let j = e.length - 1;
        while (j >= 0 && e[j] > x) j--;
        const a = j < 0 ? e[e.length - 1] - S : e[j],
          b = j < 0 ? e[0] : (e[j + 1] ?? e[0] + S);
        const J = (j + e.length) % e.length,
          top = B[kk] + Math.floor(hash(J, kk, 62) * 9);
        const Y = y < B[0] + Math.floor(hash(J, 0, 62) * 9) && kk === n - 1 ? y + S : y;
        if (Y >= top) {
          k = kk;
          t = Y - top;
          i = J;
          q = x - a;
          W = b - a;
          break;
        }
      }
      const h = hash(i, k, 64);
      let c = h < 0.28 ? L : h < 0.7 ? M : D;
      const fold = W * (0.45 + 0.3 * hash(i, k, 65));
      if (q >= fold) c = mixHex(c, DD, 0.34);
      if (q < 1) c = mixHex(c, hi, 0.3);
      if (W - q <= 1) c = DD;
      if (t < 1) c = mixHex(c, hi, 0.75);
      else if (t < 3) c = mixHex(c, hi, q < fold ? 0.28 : 0.1);
      const m = vnoise(x / 16, y / 16, 66, 8);
      if (m > 0.7) c = mixHex(c, DD, 0.16);
      return col(c);
    });
    const r = new RNG(5);
    for (let i = 0; i < 16; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 127),
        w = r.i(3, 7);
      p.hl(x, y, w, col(mixHex(D, DD, 0.7)));
      p.hl(x, y + 1, w - 1, col(mixHex(M, hi, 0.3)));
    }
  });
  // stairs: two treads per tile. steps = climbing north/south, stepsx = climbing east/west
  const STEP = { M: 0x85808e, L: 0x928d9b, D: 0x6d6879, R: 0x4c475d, hi: 0xb9b3c0 };
  def('steps', 0, (p, r) => {
    const { M, L, D, R, hi } = STEP;
    for (let y = 0; y < S; y += 8)
      for (let x = 0; x < S; x++) {
        const a = hash(x >> 5, y >> 3, 31),
          c = a < 0.3 ? D : a > 0.72 ? L : M;
        for (let j = 0; j < 8; j++)
          p.set(x, y + j, col(j < 4 ? c : j === 4 ? mixHex(c, hi, 0.75) : j === 5 ? R : mixHex(R, D, 0.25)));
        if ((x & 31) === 31) for (let j = 0; j < 4; j++) p.set(x, y + j, col(mixHex(c, R, 0.6)));
      }
    for (let i = 0; i < 22; i++) {
      const x = r.i(0, 127),
        y = r.i(0, 15) * 8,
        w = r.i(2, 5);
      p.hl(x, y + 4, w, col(R));
      p.hl(x, y + 3, w, col(mixHex(M, hi, 0.3)));
    }
  });
  def('stepsx', 0, (p, r) => {
    const { M, L, D, R, hi } = STEP;
    for (let x = 0; x < S; x += 8)
      for (let y = 0; y < S; y++) {
        const a = hash(y >> 5, x >> 3, 32),
          c = a < 0.3 ? D : a > 0.72 ? L : M;
        for (let j = 0; j < 8; j++)
          p.set(x + j, y, col(j === 0 ? mixHex(c, hi, 0.7) : j < 6 ? c : j === 6 ? mixHex(c, R, 0.45) : R));
        if ((y & 31) === 31) for (let j = 1; j < 6; j++) p.set(x + j, y, col(mixHex(c, R, 0.5)));
      }
    for (let i = 0; i < 18; i++) {
      const x = r.i(0, 15) * 8,
        y = r.i(0, 127);
      p.vl(x, y, r.i(2, 5), col(R));
    }
  });
  // coping stones: the top of every parapet and pier. darker and cooler than anything you can walk on
  def('cope', 0, (p) => {
    const M = 0x5d5971,
      L = 0x676380,
      D = 0x545068,
      seam = 0x3a3650,
      hi = 0x918da6;
    p.each((x, y) => {
      const xx = x & 15,
        yy = y & 15,
        h = hash(x >> 4, y >> 4, 41),
        k = hash(x >> 4, y >> 4, 42);
      let c = h < 0.3 ? L : h < 0.65 ? M : D;
      if (xx === 0 || yy === 0) c = mixHex(c, hi, 0.42);
      else if (xx === 15 || yy === 15) c = seam;
      else if (k > 0.86) {
        const d = Math.max(Math.abs(xx - 7), Math.abs(yy - 7));
        if (d === 3) c = mixHex(c, seam, 0.6);
      } else if (k < 0.16 && xx + yy > 24) c = mixHex(c, seam, 0.5);
      return col(c);
    });
  });
  // far slope of a gabled roof
  def('roofn', 0, (p) => {
    const M = 0x6b3348,
      L = 0x7a3c50,
      D = 0x55283e,
      line = 0x3a1c33;
    p.each((x, y) => {
      const row = Math.floor(y / 5.34),
        yy = y - Math.floor(row * 5.34),
        xx = (x + (row & 1) * 4) & 7;
      let c = xx === 0 ? D : xx < 3 ? L : xx < 6 ? M : D;
      const t = hash(((x + (row & 1) * 4) >> 3) & 15, row, 4);
      if (t < 0.08) c = mixHex(c, line, 0.4);
      if (yy >= 4) c = line;
      return col(c);
    });
  });
  // indoor floor: worn 2x2 flags, broken by a gold inlay every four tiles
  // the lamp floor on the roof: pale worn stone, so that a dark bird stands out on it
  def('arenaf', 0, (p, r) => {
    const A = 0x8d9a92,
      B = 0x838f8b,
      line = 0x515c68,
      hi = 0xaeb6ac;
    p.each((x, y) => {
      const ty = y >> 5,
        X = (x + (ty & 1) * 16) & 127,
        tx = X >> 5,
        xx = X & 31,
        yy = y & 31,
        h = hash(tx, ty, 46),
        n = vnoise(x / 16, y / 16, 47, 8);
      let c = h < 0.5 ? A : B;
      c = mixHex(c, n > 0.5 ? hi : line, Math.abs(n - 0.5) * 0.3);
      if (xx === 31 || yy === 31) c = line;
      else if (yy === 0 || xx === 0) c = mixHex(c, hi, 0.4);
      return col(c);
    });
    for (let i = 0; i < 9; i++) crack(p, r, r.i(0, 127), r.i(0, 127), r.i(8, 22), col(line), col(mixHex(A, hi, 0.4)));
  });
  def('intile', 0, (p, r) => {
    const A = 0x565276,
      B = 0x504c70,
      line = 0x3d395c,
      hi = 0x6b678c,
      gold = 0x9c7a5c;
    p.each((x, y) => {
      const ty = y >> 5,
        X = (x + (ty & 1) * 16) & 127,
        tx = X >> 5,
        xx = X & 31,
        yy = y & 31,
        h = hash(tx, ty, 44);
      let c = mixHex(h < 0.5 ? A : B, h < 0.25 ? hi : line, h < 0.25 ? 0.16 : h > 0.8 ? 0.22 : 0);
      if (xx === 31 || yy === 31) c = line;
      else if (yy === 0 || xx === 0) c = mixHex(c, hi, 0.35);
      return col(c);
    });
    for (const [x, y] of [
      [31, 32],
      [95, 32],
      [15, 96],
      [79, 96],
    ])
      for (let j = -5; j <= 5; j++)
        for (let i = -5; i <= 5; i++) {
          const d = Math.abs(i) + Math.abs(j);
          if (d === 5 || d < 2) p.set(x + i, y + j, col(gold));
          else if (d < 5) p.set(x + i, y + j, col(0x47436a));
        }
    for (let i = 0; i < 7; i++) crack(p, r, r.i(0, 127), r.i(0, 127), r.i(8, 22), col(line), col(mixHex(A, hi, 0.3)));
  });

  const buildMaterials = (atlas) => {
    let k = 0;
    for (const n in MATS) {
      const m = MATS[n],
        p = new TPix(S, S);
      m.fn(p, new RNG(1000 + k * 77));
      m.k = k++;
      const r = atlas.alloc(S, S);
      m.u = r.x;
      m.v = r.y;
      for (let j = 0; j < S; j++) atlas.pix.d.set(p.d.subarray(j * S, (j + 1) * S), (r.y + j) * atlas.pix.w + r.x);
    }
    return MATS;
  };
  Object.assign(Z, { Atlas, TPix, MATS, buildMaterials, voro, crack });
  void glow;
  void half;
  void scaleHex;
  void clamp;
})();
