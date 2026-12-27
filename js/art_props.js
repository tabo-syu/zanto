'use strict';
// Hand-placed pixel props and wall/floor decals, painted once into the atlas at start-up.
(() => {
  const { Pix, RNG, col, glow, half, mixHex, vnoise, hash, clamp, crack } = Z;
  const St = [0x2a253e, 0x4a4564, 0x6b6686, 0x8c87a4, 0xb6b0c6],
    Wd = [0x26182a, 0x4a323e, 0x6d4e52, 0x906e68, 0xba9884],
    Bn = [0x3a3250, 0x6f6582, 0xa79bae, 0xd9cdd2, 0xf6eee6];
  const Pk = [0x53284f, 0x8f3f6b, 0xc66079, 0xef9a96, 0xffd3bb],
    Tl = [0x113a47, 0x1b5b63, 0x2f877e, 0x62b697, 0xb6e6b9],
    Mt = [0x20283a, 0x3a465c, 0x5a6980, 0x8294aa, 0xb9cad6];
  const Am = [0x9a4a1e, 0xec8a32, 0xffc35e, 0xfff2bf],
    Cy = [0x14606f, 0x27b0c0, 0x6ff0ec, 0xdcfffb],
    Mg = [0x7a1450, 0xe0256e, 0xff6a9c, 0xffd3de];
  Z.RAMPS = { St, Wd, Bn, Pk, Tl, Mt, Am, Cy, Mg };
  const C = col;
  // cylinder-like vertical shading
  const cyl = (p, x, y, w, h, R, f) => {
    for (let i = 0; i < w; i++) {
      const t = (i + 0.5) / w;
      const k = t < 0.12 ? 2 : t < 0.34 ? 4 : t < 0.62 ? 3 : t < 0.84 ? 2 : 1;
      for (let j = 0; j < h; j++) p.set(x + i, y + j, C(f ? f(R[k], i, j) : R[k]));
    }
  };
  const slab = (p, x, y, w, h, R) => {
    p.rect(x, y, w, h, C(R[2]));
    p.hl(x, y, w, C(R[4]));
    p.vl(x, y, h, C(R[3]));
    p.vl(x + w - 1, y, h, C(R[1]));
    p.hl(x, y + h - 1, w, C(R[1]));
  };
  const DEF = {};
  const prop = (n, w, h, f, o = {}) => {
    DEF[n] = { w, h, f, o };
  };
  const out = (p) => p.outline(C(0x181128));

  // ---- stone lantern (the lamp). lit / unlit
  const lantern = (lit) => (p) => {
    const R = St;
    slab(p, 5, 44, 22, 5, R);
    slab(p, 7, 40, 18, 4, R);
    cyl(p, 11, 26, 10, 14, R);
    p.hl(11, 32, 10, C(R[1]));
    p.hl(11, 33, 10, C(R[4]));
    slab(p, 6, 22, 20, 4, R);
    p.hl(8, 26, 16, C(R[0]));
    p.rect(9, 12, 14, 10, C(R[1]));
    p.rect(9, 12, 2, 10, C(R[3]));
    p.rect(21, 12, 2, 10, C(R[1]));
    p.rect(15, 12, 2, 10, C(R[2]));
    const w = lit ? [glow(Am[2]), glow(Am[3])] : [C(0x1b1530), C(0x241c3c)];
    for (const x of [11, 17]) {
      p.rect(x, 13, 4, 8, w[0]);
      p.rect(x + 1, 15, 2, 5, w[1]);
    }
    p.poly([2, 12, 30, 12, 24, 6, 8, 6], C(R[2]));
    p.hl(2, 11, 28, C(R[1]));
    p.hl(3, 10, 26, C(R[3]));
    p.hl(8, 6, 16, C(R[4]));
    p.set(1, 10, C(R[3]));
    p.set(1, 9, C(R[3]));
    p.set(30, 10, C(R[2]));
    p.set(30, 9, C(R[2]));
    p.set(2, 11, C(R[2]));
    p.rect(13, 3, 6, 3, C(R[2]));
    p.hl(13, 3, 6, C(R[4]));
    p.rect(14, 0, 4, 3, C(R[3]));
    p.vl(14, 0, 3, C(R[4]));
    if (lit) {
      for (const x of [8, 23]) p.vl(x, 13, 8, half(Am[1]));
    }
    p.set(9, 45, C(Tl[2]));
    p.set(10, 45, C(Tl[3]));
    p.hl(20, 46, 4, C(Tl[2]));
    out(p);
  };
  prop('lantern', 33, 51, lantern(false), { ax: 16, ay: 47 });
  prop('lantern_on', 33, 51, lantern(true), { ax: 16, ay: 47 });
  // street lamp with paper lantern
  const post = (lit) => (p) => {
    cyl(p, 6, 6, 3, 34, Wd);
    p.hl(5, 40, 5, C(Wd[1]));
    p.line(7, 7, 14, 4, C(Wd[2]), 1);
    p.line(7, 8, 14, 5, C(Wd[1]), 1);
    p.vl(14, 5, 3, C(Wd[0]));
    const g = lit ? [glow(Am[1]), glow(Am[2]), glow(Am[3])] : [C(0x5b4a5c), C(0x776476), C(0x8d7a88)];
    p.hl(12, 8, 5, C(0x2a1c30));
    p.rect(11, 9, 7, 8, g[0]);
    p.rect(12, 9, 5, 8, g[1]);
    p.rect(13, 10, 3, 6, g[2]);
    for (const y of [11, 13, 15]) p.hl(11, y, 7, lit ? half(0xd8782c) : C(0x4c3c50));
    p.hl(12, 17, 5, C(0x2a1c30));
    p.set(14, 18, C(0xc66079));
    p.set(14, 19, C(0xc66079));
    out(p);
  };
  prop('post', 20, 43, post(false), { ax: 7, ay: 41 });
  prop('post_on', 20, 43, post(true), { ax: 7, ay: 41 });
  // small stone lantern of the plaza: one for every way that leads back to the lamp. Nobody lights it by hand, so it must not look like a street lamp
  const toro = (lit) => (p) => {
    const R = St;
    slab(p, 2, 23, 13, 4, R);
    cyl(p, 6, 15, 5, 8, R);
    slab(p, 3, 12, 11, 3, R);
    p.rect(4, 6, 9, 6, C(R[1]));
    p.vl(4, 6, 6, C(R[3]));
    const w = lit ? [glow(Am[2]), glow(Am[3])] : [C(0x1b1530), C(0x241c3c)];
    p.rect(6, 7, 5, 5, w[0]);
    p.rect(7, 8, 3, 3, w[1]);
    p.poly([0, 6, 16, 6, 12, 2, 4, 2], C(R[2]));
    p.hl(1, 5, 15, C(R[1]));
    p.hl(2, 4, 13, C(R[3]));
    p.hl(4, 2, 9, C(R[4]));
    p.rect(7, 0, 3, 2, C(R[3]));
    p.set(4, 24, C(Tl[2]));
    p.set(5, 24, C(Tl[3]));
    p.set(12, 25, C(Tl[2]));
    out(p);
  };
  prop('toro', 17, 29, toro(false), { ax: 8, ay: 26 });
  prop('toro_on', 17, 29, toro(true), { ax: 8, ay: 26 });
  // ---- the lit house: a sunken hearth with a kettle, a bed, a writing desk, and who lives there now
  prop(
    'irori',
    36,
    28,
    (p) => {
      p.rect(1, 7, 34, 17, C(Wd[3]));
      p.hl(1, 7, 34, C(Wd[4]));
      p.vl(1, 7, 17, C(Wd[4]));
      p.vl(34, 8, 16, C(Wd[2]));
      p.rect(1, 24, 34, 3, C(Wd[1]));
      p.hl(1, 24, 34, C(Wd[2]));
      p.rect(5, 10, 26, 11, C(0x4c3c50));
      p.hl(5, 10, 26, C(0x2a1c30));
      p.hl(5, 11, 26, C(0x3a2c42));
      const r = new RNG(5);
      for (let i = 0; i < 46; i++) p.set(r.i(6, 29), r.i(12, 20), C(r.chance(0.5) ? 0x776476 : 0x5b4a5c));
      p.disc(18, 16.5, 7, 3.2, half(Am[0]));
      p.disc(18, 16.5, 5, 2.2, glow(Am[1]));
      p.disc(18, 17, 2.8, 1.2, glow(Am[2]));
      p.rect(10, 16, 16, 2, C(0x2a1c30));
      p.line(11, 15, 24, 18, C(Wd[1]));
      p.disc(18, 9, 5.6, 4.6, C(Mt[1]));
      p.disc(16.6, 8, 3.4, 2.8, C(Mt[2]));
      p.hl(14, 6, 3, C(Mt[3]));
      p.hl(13, 5, 10, C(Mt[0]));
      p.hl(16, 4, 4, C(Mt[2]));
      p.set(24, 8, C(Mt[1]));
      p.set(25, 7, C(Mt[2]));
      p.line(13, 5, 15, 1, C(Mt[1]));
      p.line(23, 5, 21, 1, C(Mt[1]));
      p.hl(15, 0, 7, C(Mt[1]));
      p.hl(14, 12, 8, half(Am[0]));
      out(p);
    },
    { ax: 18, ay: 17 },
  );
  prop(
    'futon',
    42,
    26,
    (p) => {
      p.rect(0, 1, 42, 24, C(0xb3a0a8));
      p.rect(1, 1, 40, 22, C(0xd9cdd2));
      p.hl(1, 1, 40, C(0xf6eee6));
      p.rect(33, 5, 6, 14, C(0xf6eee6));
      p.vl(38, 5, 14, C(0xb3a0a8));
      p.rect(0, 2, 29, 22, C(0x2c5a86));
      p.vl(28, 2, 22, C(0x7ea6c4));
      p.vl(27, 2, 22, C(0x4a80a8));
      p.hl(0, 23, 29, C(0x1d3d60));
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 5; i++) {
          const x = 3 + i * 5 + (j & 1) * 2,
            y = 5 + j * 5;
          p.set(x, y, C(0x9cc4dc));
          p.set(x + 1, y + 1, C(0x9cc4dc));
          p.set(x + 1, y - 1, C(0x9cc4dc));
          p.set(x + 2, y, C(0x9cc4dc));
        }
      p.line(2, 14, 14, 20, C(0x1d3d60));
    },
    { floor: 1 },
  );
  prop(
    'desk',
    26,
    17,
    (p) => {
      p.rect(1, 3, 24, 8, C(Wd[3]));
      p.hl(1, 3, 24, C(Wd[4]));
      p.rect(1, 11, 24, 2, C(Wd[2]));
      p.rect(2, 13, 3, 3, C(Wd[1]));
      p.rect(21, 13, 3, 3, C(Wd[1]));
      p.rect(7, 4, 10, 6, C(0xf6eee6));
      for (const x of [9, 11, 14]) p.vl(x, 5, 4, C(0x4c3c50));
      p.line(19, 9, 22, 4, C(0x2a1c30));
      p.set(22, 4, C(0xd9cdd2));
      out(p);
    },
    { ay: 13 },
  );
  {
    const K = {
        W: C(0xf6eee6),
        w: C(0xcfc2cc),
        O: C(0xe08a3e),
        o: C(0xb8622c),
        B: C(0x443a58),
        n: C(0xef9a96),
        k: C(0x4a323e),
        e: glow(0xb6e6b9),
      },
      art = (l) => (p) => {
        l.forEach((r, j) => [...r].forEach((q, i) => K[q] && p.set(i + 1, j + 1, K[q])));
        out(p);
      };
    const cat = [
      `
......WWOOOW....
....WWWOOOOWWW..
..WWWWWWOOWWWBBW
.WWWWWWWWWWWWBBB
OWWWWOWWWWWWWWBB
OOWWOOWWWWwwWWWW
WkkWWkkWwwwwwwWW
WWWnWWWwOOOOOwww
.WWWWWwOOOOOOoo.
...www.oooooo...`,
      `
................
......WWOOOW....
....WWWOOOOWWW..
..WWWWWWOOWWWBBW
OWWWWOWWWWWWWBBB
OOWWOOWWWWWWWWBB
WkkWWkkWWwwwwWWW
WWWnWWWwOOOOOwww
.WWWWWwOOOOOOoo.
...www.oooooo...`,
      `
O....O..........
OO..OO..........
OWWWWO.WWOOOW...
WeWWeWWWOOOOWWW.
WWWnWWWWWOOWWBBW
.WWWWWWWWWWWWBBB
..WWWWWWWWwwWWBB
..WWwWWWwwwwwWWW
..WWwWwOOOOOOwww
...wwwwoooooooo.`,
    ];
    cat.forEach((s, i) =>
      prop('cat' + i, 18, 12, art(s.trim().split('\n').length === 10 ? s.slice(1).split('\n') : s.split('\n')), {
        ax: 8,
        ay: 9,
      }),
    );
  }
  prop(
    'andon',
    14,
    20,
    (p) => {
      p.rect(3, 4, 8, 12, glow(Am[1]));
      p.rect(4, 5, 6, 10, glow(Am[2]));
      p.rect(5, 7, 4, 6, glow(Am[3]));
      p.frame(2, 3, 10, 14, C(Wd[0]));
      p.vl(7, 4, 12, half(Am[0]));
      p.hl(1, 2, 12, C(Wd[2]));
      p.vl(3, 16, 3, C(Wd[1]));
      p.vl(10, 16, 3, C(Wd[1]));
      out(p);
    },
    { ay: 18 },
  );
  // breakables
  prop(
    'crate',
    17,
    19,
    (p) => {
      p.rect(1, 1, 14, 6, C(Wd[3]));
      p.hl(1, 1, 14, C(Wd[4]));
      p.vl(5, 1, 6, C(Wd[2]));
      p.vl(10, 1, 6, C(Wd[2]));
      p.rect(1, 7, 14, 10, C(Wd[2]));
      p.frame(1, 7, 14, 10, C(Wd[1]));
      p.line(2, 8, 13, 15, C(Wd[3]));
      p.line(2, 9, 13, 16, C(Wd[1]));
      p.hl(1, 7, 14, C(Wd[3]));
      out(p);
    },
    { ay: 16 },
  );
  prop(
    'barrel',
    15,
    20,
    (p) => {
      p.disc(7, 4, 5.5, 3, C(Wd[3]));
      p.disc(7, 4, 3.6, 1.6, C(Wd[1]));
      cyl(p, 1, 5, 12, 12, Wd);
      p.hl(1, 7, 12, C(Mt[2]));
      p.hl(1, 14, 12, C(Mt[2]));
      p.disc(7, 4, 5.5, 3, C(Wd[3]));
      p.disc(7, 4, 4, 1.8, C(Wd[1]));
      p.hl(2, 17, 10, C(Wd[0]));
      out(p);
    },
    { ay: 17 },
  );
  prop(
    'jar',
    13,
    17,
    (p) => {
      const R = [0x2f2440, 0x5a3d5a, 0x855872, 0xb37a86, 0xe3b2a4];
      p.disc(6, 9, 5, 5.5, C(R[2]));
      p.disc(5, 8, 3.2, 3.6, C(R[3]));
      p.set(3, 6, C(R[4]));
      p.set(4, 5, C(R[4]));
      p.rect(3, 2, 7, 2, C(R[3]));
      p.hl(3, 1, 7, C(R[1]));
      p.hl(4, 4, 5, C(R[1]));
      p.hl(2, 10, 9, C(R[1]));
      p.disc(9, 11, 1.8, 2.6, C(R[1]));
      out(p);
    },
    { ay: 14 },
  );
  prop(
    'jar2',
    16,
    13,
    (p) => {
      const R = [0x232e44, 0x35506a, 0x4d7889, 0x76a8a8, 0xb9dcc8];
      p.disc(7.5, 6.5, 6.5, 4.6, C(R[2]));
      p.disc(6, 5.5, 4, 2.6, C(R[3]));
      p.hl(4, 1, 7, C(R[1]));
      p.hl(4, 2, 7, C(R[3]));
      p.hl(2, 8, 11, C(R[1]));
      p.set(4, 4, C(R[4]));
      out(p);
    },
    { ay: 10 },
  );
  // columns and rubble
  const pillar = (h, brk) => (p) => {
    slab(p, 1, h - 6, 16, 6, St);
    cyl(p, 3, 8, 12, h - 14, St);
    for (let y = 16; y < h - 8; y += 13) {
      p.hl(3, y, 12, C(St[1]));
      p.hl(3, y + 1, 12, C(St[4]));
    }
    if (brk) {
      const r = new RNG(h);
      for (let x = 2; x < 16; x++) {
        const c = 8 + r.i(0, 6) + (x > 9 ? x - 9 : 0);
        for (let y = 0; y < c; y++) p.set(x, y, 0);
        p.set(x, c, C(St[4]));
      }
    } else {
      slab(p, 1, 3, 16, 5, St);
      p.hl(1, 2, 16, C(St[4]));
    }
    p.hl(4, h - 3, 5, C(Tl[2]));
    p.set(5, h - 4, C(Tl[3]));
    out(p);
  };
  prop('pillar_s', 19, 26, pillar(25, 1), { ay: 21 });
  prop('pillar_m', 19, 44, pillar(43, 1), { ay: 39 });
  prop('pillar_t', 19, 66, pillar(65, 0), { ay: 61 });
  for (let k = 1; k <= 3; k++)
    prop(
      'rubble' + k,
      14 + k * 6,
      8 + k * 3,
      (p) => {
        const r = new RNG(k * 31);
        const w = p.w - 2,
          h = p.h - 2;
        for (let i = 0; i < 3 + k * 3; i++) {
          const s = r.i(3, 4 + k * 2),
            x = r.i(1, w - s),
            y = h - s + r.i(-(k * 2), 0);
          const t = Math.max(1, y);
          p.poly([x, t + s, x, t + 2, x + s * 0.4, t, x + s, t + 1, x + s, t + s], C(St[2]));
          p.hl(x + 1, t + 1, Math.max(1, s - 2), C(St[4]));
          p.vl(x + s - 1, t + 2, s - 2, C(St[1]));
        }
        out(p);
      },
      { ay: 6 + k * 3 },
    );
  // plants
  const tuft = (n, w, h, s, R) => (p) => {
    const r = new RNG(s);
    for (let i = 0; i < n; i++) {
      const x = r.i(2, w - 3),
        t = r.i(1, h - 5),
        l = x + r.i(-2, 2),
        c = r.pick([R[2], R[2], R[3], R[1]]);
      p.line(x, h - 1, l, t, C(c));
      p.set(l, t, C(R[4]));
      p.set(x, h - 1, C(R[1]));
    }
  };
  prop('grass1', 14, 10, tuft(6, 14, 10, 3, Tl), { ay: 9, sway: 1 });
  prop('grass2', 18, 13, tuft(9, 18, 13, 5, Tl), { ay: 12, sway: 1 });
  prop('grass3', 12, 8, tuft(5, 12, 8, 9, Tl), { ay: 7, sway: 1 });
  prop('grassp', 14, 11, tuft(6, 14, 11, 7, Pk), { ay: 10, sway: 1 });
  prop(
    'reed',
    16,
    28,
    (p) => {
      const r = new RNG(4);
      for (let i = 0; i < 7; i++) {
        const x = r.i(4, 11),
          t = r.i(2, 12),
          l = x + r.i(-3, 3);
        p.line(x, 27, l, t, C(r.pick([Tl[1], Tl[2], Tl[3]])));
        if (i < 4) {
          p.vl(l, t - 1, 5, C(0x7a4a50));
          p.set(l, t - 2, C(0xba8a78));
        }
      }
    },
    { ay: 27, sway: 1 },
  );
  prop(
    'fern',
    24,
    16,
    (p) => {
      for (const [dx, dy] of [
        [-10, -6],
        [-8, -10],
        [-3, -12],
        [3, -12],
        [8, -10],
        [10, -5],
      ])
        for (let t = 0; t <= 1; t += 0.07) {
          const x = 12 + dx * t,
            y = 14 + dy * Math.sin(t * 2.2) * 0.95;
          p.set(x, y, C(Tl[2]));
          p.set(x, y + 1, C(t > 0.8 ? Tl[2] : Tl[1]));
          if (((t * 14) | 0) % 2) p.set(x, y - 1, C(Tl[3]));
        }
    },
    { ay: 14, sway: 1 },
  );
  prop(
    'bush',
    28,
    20,
    (p) => {
      p.disc(9, 12, 8, 6.5, C(Tl[1]));
      p.disc(18, 11, 8.5, 7, C(Tl[1]));
      p.disc(12, 8, 7, 5.5, C(Tl[2]));
      p.disc(19, 8, 6, 4.5, C(Tl[2]));
      const r = new RNG(8);
      for (let i = 0; i < 26; i++) {
        const x = r.i(3, 24),
          y = r.i(3, 14);
        if (p.get(x, y)) {
          p.set(x, y, C(Tl[3]));
          p.set(x + 1, y, C(Tl[3]));
          if (r.chance(0.4)) p.set(x, y - 1, C(Tl[4]));
        }
      }
      out(p);
    },
    { ay: 17, sway: 1 },
  );
  const tree = (seed, w, h, R, dense) => (p) => {
    // trunk by random branching, foliage in flat clusters
    const r = new RNG(seed),
      tips = [];
    const br = (x, y, a, l, t) => {
      const n = l | 0;
      for (let i = 0; i < n; i++) {
        x += Math.cos(a);
        y += Math.sin(a);
        a += r.r(-0.16, 0.16);
        const k = Math.max(1, Math.round(t * (1 - (i / n) * 0.4)));
        p.rect(Math.round(x - k / 2), Math.round(y), k, 1, C(Wd[2]));
        p.set(Math.round(x - k / 2), Math.round(y), C(Wd[3]));
        p.set(Math.round(x + k / 2 - 0.6), Math.round(y), C(Wd[1]));
      }
      if (t > 1.6) {
        br(x, y, a - r.r(0.35, 0.8), l * r.r(0.55, 0.8), t * 0.6);
        br(x, y, a + r.r(0.35, 0.8), l * r.r(0.55, 0.8), t * 0.6);
        if (r.chance(0.4)) br(x, y, a + r.r(-0.3, 0.3), l * 0.6, t * 0.5);
      } else tips.push([x, y]);
    };
    br(w / 2, h - 3, -Math.PI / 2, h * 0.3, 6);
    p.line(w / 2 - 5, h - 2, w / 2 - 2, h - 7, C(Wd[2]), 2);
    p.line(w / 2 + 5, h - 2, w / 2 + 2, h - 7, C(Wd[1]), 2);
    if (dense) {
      const cl = tips.map(([x, y]) => [x, y, r.r(6, 11)]);
      for (const [x, y, q] of cl) p.disc(x, y + 2, q, q * 0.7, C(R[0]));
      for (const [x, y, q] of cl) p.disc(x - 1, y, q * 0.92, q * 0.62, C(R[1]));
      for (const [x, y, q] of cl) p.disc(x - 2, y - 2, q * 0.7, q * 0.45, C(R[2]));
      for (const [x, y, q] of cl) {
        for (let i = 0; i < q * 1.6; i++) {
          const X = x + r.r(-q, q * 0.6),
            Y = y + r.r(-q * 0.7, q * 0.3);
          if (p.get(X, Y)) {
            p.hl(X, Y, 2, C(r.chance(0.35) ? R[4] : R[3]));
          }
        }
        for (let i = 0; i < 4; i++) p.vl(x + r.r(-q, q), y + q * 0.3, r.i(2, 5), C(R[1]));
      }
    }
    out(p);
  };
  prop('tree1', 84, 92, tree(12, 84, 92, Pk, 1), { ay: 88, sway: 0.25 });
  prop('tree2', 64, 74, tree(77, 64, 74, Pk, 0), { ay: 70 });
  prop('tree3', 78, 84, tree(5, 78, 84, Tl, 1), { ay: 80, sway: 0.25 });
  const mush = (s, n) => (p) => {
    const r = new RNG(s);
    for (let i = 0; i < n; i++) {
      const x = r.i(4, p.w - 6),
        h = r.i(4, p.h - 6),
        y = p.h - 2;
      p.vl(x, y - h, h, C(0x8a86b8));
      p.set(x + 1, y - h + 1, C(0x5b5790));
      const q = r.i(2, 4);
      p.disc(x, y - h, q, q * 0.6, half(0x7f94e8));
      p.hl(x - q + 1, y - h - 1, q, glow(0xbccaff));
      p.set(x, y - h + 1, C(0x4d4a86));
    }
  };
  prop('mush1', 16, 14, mush(3, 3), { ay: 12 });
  prop('mush2', 24, 20, mush(6, 5), { ay: 18 });
  prop('mush3', 14, 26, mush(9, 2), { ay: 24 });
  prop(
    'bigmush',
    44,
    52,
    (p) => {
      cyl(p, 18, 22, 8, 27, [0x2c2a52, 0x55528c, 0x7a78b4, 0x9d9cd2, 0xc6c8f0]);
      p.disc(22, 18, 20, 11, C(0x4e58a8));
      p.disc(20, 15, 17, 8, half(0x7486e0));
      p.disc(16, 12, 9, 4, half(0x9fb0fa));
      for (const [x, y] of [
        [10, 17],
        [20, 20],
        [30, 15],
        [34, 20],
        [25, 11],
      ])
        p.disc(x, y, 2, 1.4, glow(0xd8e0ff));
      for (let x = 6; x < 39; x += 3) p.vl(x, 26, 2, C(0x343a7c));
      p.hl(4, 25, 36, C(0x343a7c));
      out(p);
    },
    { ay: 48 },
  );
  // statues, tablets, signs
  prop(
    'statue',
    28,
    54,
    (p) => {
      slab(p, 2, 44, 24, 8, St);
      p.poly([6, 44, 22, 44, 19, 18, 9, 18], C(St[2]));
      p.poly([6, 44, 12, 44, 12, 18, 9, 18], C(St[3]));
      for (const x of [10, 14, 17]) p.line(x, 22, x - 1 + (x > 13 ? 2 : 0), 43, C(St[1]));
      p.disc(14, 15, 7, 4, C(St[3]));
      p.poly([7, 16, 14, 26, 21, 16], C(St[2]));
      p.rect(11, 22, 6, 5, C(St[3]));
      p.hl(11, 22, 6, C(St[4]));
      p.hl(11, 11, 5, C(St[4]));
      p.hl(12, 10, 4, C(St[1]));
      p.hl(4, 45, 8, C(Tl[2]));
      p.set(6, 44, C(Tl[3]));
      out(p);
    },
    { ay: 48 },
  );
  prop(
    'statue2',
    30,
    40,
    (p) => {
      slab(p, 2, 31, 26, 7, St);
      p.poly([5, 31, 25, 31, 22, 16, 9, 14], C(St[2]));
      p.disc(15, 12, 6, 6, C(St[2]));
      p.disc(13, 11, 4.5, 4.5, C(St[3]));
      p.poly([9, 7, 21, 7, 15, 1], C(St[3]));
      p.hl(7, 8, 16, C(St[4]));
      p.hl(12, 12, 1, C(St[0]));
      p.hl(16, 12, 1, C(St[0]));
      p.line(7, 24, 15, 27, C(St[4]));
      p.hl(18, 32, 7, C(Tl[2]));
      out(p);
    },
    { ay: 34 },
  );
  prop(
    'tablet',
    18,
    22,
    (p) => {
      p.poly([2, 20, 16, 20, 15, 5, 11, 1, 6, 1, 3, 4], C(St[2]));
      p.vl(3, 5, 14, C(St[4]));
      p.hl(6, 1, 5, C(St[4]));
      p.vl(15, 6, 14, C(St[1]));
      for (const [y, a, b] of [
        [6, 6, 5],
        [9, 5, 7],
        [12, 6, 4],
        [15, 5, 6],
      ])
        p.hl(a, y, b, glow(Cy[1]));
      out(p);
    },
    { ay: 19 },
  );
  prop(
    'moor',
    12,
    20,
    (p) => {
      cyl(p, 3, 4, 6, 14, Wd);
      p.disc(6, 4.5, 3, 1.6, C(Wd[4]));
      for (const y of [8, 10]) {
        p.hl(2, y, 8, C(0xb79a78));
        p.hl(3, y + 1, 7, C(0x7c6350));
      }
      p.line(9, 10, 11, 15, C(0x9c7a5c));
      out(p);
    },
    { ay: 17 },
  );
  prop(
    'coil',
    16,
    10,
    (p) => {
      p.disc(8, 5, 6.5, 3.6, C(0x7c6350));
      p.disc(8, 4.4, 5.4, 2.8, C(0xb79a78));
      p.disc(8, 4.6, 3.6, 1.7, C(0x7c6350));
      p.disc(8, 4.6, 2.2, 1, C(0x3c2c38));
      p.line(13, 6, 15, 9, C(0xb79a78));
      out(p);
    },
    { ay: 8 },
  );
  prop(
    'tide',
    16,
    14,
    (p) => {
      const r = new RNG(31);
      for (const [y, c, k] of [
        [0, 0xa8b0c8, 0.86],
        [1, 0x6f7a9e, 0.7],
        [4, 0x7f8ab0, 0.55],
        [8, 0x5c6690, 0.42],
      ])
        for (let x = 0; x < 16; x++) if (r.f() < k) p.set(x, y + (r.f() < 0.18 ? 1 : 0), C(c));
      for (let i = 0; i < 5; i++) {
        const x = r.i(1, 14);
        p.vl(x, 2, r.i(2, 9), C(0x4a7a78));
      }
    },
    { face: 1 },
  );
  prop(
    'sign',
    18,
    24,
    (p) => {
      cyl(p, 8, 10, 2, 13, Wd);
      p.rect(1, 3, 15, 8, C(Wd[2]));
      p.hl(1, 3, 15, C(Wd[4]));
      p.hl(1, 10, 15, C(Wd[1]));
      p.line(4, 7, 11, 7, C(Bn[3]));
      p.line(9, 5, 11, 7, C(Bn[3]));
      p.line(9, 9, 11, 7, C(Bn[3]));
      out(p);
    },
    { ay: 22 },
  );
  prop(
    'torii',
    100,
    84,
    (p) => {
      cyl(p, 16, 20, 8, 62, [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e]);
      cyl(p, 76, 20, 8, 62, [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e]);
      p.rect(10, 26, 80, 6, C(0xa03c58));
      p.hl(10, 26, 80, C(0xd0706a));
      p.hl(10, 31, 80, C(0x5c2040));
      p.poly([2, 8, 98, 6, 92, 17, 8, 17], C(0x8c3452));
      p.hl(6, 16, 88, C(0x4c1c3a));
      p.poly([0, 4, 50, 7, 100, 2, 98, 9, 50, 11, 2, 9], C(St[1]));
      p.line(2, 5, 50, 8, C(St[3]));
      p.line(50, 8, 98, 4, C(St[3]));
      p.rect(46, 17, 8, 9, C(0x6c2648));
      p.rect(64, 6, 14, 26, 0);
      p.line(63, 8, 60, 31, C(0x4c1c3a));
      slab(p, 13, 76, 14, 7, St);
      slab(p, 73, 76, 14, 7, St);
      out(p);
    },
    { ay: 80 },
  );
  const gateF = (H) => (p) => {
    const T = [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e];
    for (const x of [8, 73]) {
      cyl(p, x, 15, 7, H - 21, T);
      slab(p, x - 2, H - 8, 11, 6, St);
      p.rect(x, H - 15, 7, 5, C(0x2a2138));
      p.hl(x, H - 15, 7, C(0x54496a));
    }
    p.rect(3, 22, 82, 5, C(T[2]));
    p.hl(3, 22, 82, C(0xd0706a));
    p.hl(3, 26, 82, C(0x5c2040));
    p.poly([2, 7, 86, 7, 82, 14, 6, 14], C(0x8c3452));
    p.hl(5, 13, 78, C(0x4c1c3a));
    p.poly([0, 1, 10, 4, 78, 4, 88, 1, 86, 7, 2, 7], C(St[1]));
    p.line(1, 2, 10, 5, C(St[3]));
    p.hl(10, 4, 68, C(St[3]));
    p.line(78, 5, 86, 2, C(St[3]));
    p.rect(39, 14, 10, 8, C(0x3a1a34));
    p.rect(40, 14, 8, 7, C(0xc79a62));
    p.vl(43, 15, 5, C(0x5a3a3a));
    p.vl(45, 15, 5, C(0x5a3a3a));
    for (const x of [22, 34, 54, 66]) {
      p.rect(x, 27, 3, 3, C(Bn[4]));
      p.rect(x + 1, 30, 3, 3, C(Bn[3]));
      p.set(x + 1, 33, C(Bn[2]));
    }
    out(p);
  };
  prop('torii2', 88, 66, gateF(66), { ay: 62 });
  prop('torii3', 88, 92, gateF(92), { ay: 88 }); // whole gates for the long stair, the second one tall enough to frame whoever stands behind it
  prop(
    'boat',
    78,
    36,
    (p) => {
      p.poly([2, 14, 14, 30, 60, 32, 76, 12, 66, 18, 14, 19], C(Wd[2]));
      p.poly([2, 14, 14, 19, 66, 18, 76, 12, 62, 15, 16, 16], C(Wd[1]));
      p.line(2, 14, 14, 19, C(Wd[4]));
      p.line(14, 19, 66, 18, C(Wd[4]));
      p.line(66, 18, 76, 12, C(Wd[4]));
      p.line(8, 21, 66, 24, C(Wd[1]));
      p.line(12, 26, 62, 28, C(Wd[1]));
      p.poly([34, 22, 44, 21, 46, 30, 37, 31], C(Wd[0]));
      p.line(30, 17, 40, 1, C(Wd[3]), 2);
      p.line(39, 1, 54, 8, C(Wd[2]));
      p.poly([40, 3, 54, 9, 46, 14], C(0x8a7c94));
      out(p);
    },
    { ay: 30 },
  );
  // tall cloth banner on a pole: 12 phases of the wave at 4 strengths of wind, 0 indigo (town) and 1 red (tower)
  const FLG = [
      [0x141c3e, 0x20306a, 0x2f4a94, 0xd9cdd2],
      [0x4e1730, 0x7e2438, 0xab3c44, 0xf0dcc0],
    ],
    FLM = ['..#..####', '#.#.#..#.', '#.##...#.', '..#....#.', '.#.#...#.', '.#..#..#.', '#...#.##.'];
  const flagF = (k, g, ph) => (p) => {
    const [d, m, l, e] = FLG[k].map((h) => C(h)),
      H = 40,
      X = 6,
      Y = 56;
    p.rect(X - 1, Y - H - 10, 2, H + 10, C(Wd[2]));
    p.vl(X - 1, Y - H - 10, H + 10, C(Wd[4]));
    p.hl(X - 2, Y - H - 11, 4, C(Wd[4]));
    p.hl(X, Y - H - 7, 13, C(Wd[3]));
    for (let j = 0; j < H; j++) {
      const u = j / H,
        a = (ph / 12) * 6.2832 - j * 0.21,
        o = g * 5 * u * u;
      for (let i = 0; i < 11; i++) {
        if (j > H - 7 && hash(i >> 1, k * 9 + 5, 4) * 7 < j - H + 7) continue;
        const q = a + i * 0.42,
          c = Math.cos(q),
          r = Math.hypot(i - 5, (j - 8) * 0.95),
          G = FLM[j - 18],
          mk = Math.abs(r - 3.4) < 0.7 || r < 1 || (G && G[i - 1] === '#');
        p.set(
          X + 1 + i + Math.round((o * i) / 10),
          Y - H - 6 + j + Math.round((Math.sin(q) * u * 1.7 * i) / 10 - (o * 0.5 * i) / 10),
          mk ? e : c > 0.45 ? l : c < -0.4 ? d : m,
        );
      }
    }
    out(p);
  };
  for (const k of [0, 1])
    for (let g = 0; g < 4; g++)
      for (let i = 0; i < 12; i++) prop('flag' + k + g + '_' + i, 26, 60, flagF(k, g / 3, i), { ax: 6, ay: 56 });
  // bones of the giant
  prop(
    'skull',
    96,
    74,
    (p) => {
      p.disc(50, 32, 40, 28, C(Bn[2]));
      p.disc(46, 28, 36, 23, C(Bn[3]));
      p.disc(38, 20, 22, 11, C(Bn[4]));
      p.poly([18, 44, 84, 46, 76, 68, 28, 68], C(Bn[2]));
      p.poly([18, 44, 60, 46, 56, 66, 28, 66], C(Bn[3]));
      p.disc(34, 39, 10, 9, C(Bn[0]));
      p.disc(64, 40, 9, 8.5, C(Bn[0]));
      p.disc(36, 41, 6, 6, C(0x231a38));
      p.disc(65, 42, 6, 5.6, C(0x231a38));
      p.poly([48, 45, 53, 45, 55, 54, 46, 54], C(Bn[0]));
      for (let x = 30; x < 76; x += 6) {
        p.rect(x, 60, 5, 10, C(x < 58 ? Bn[4] : Bn[2]));
        p.vl(x + 5, 59, 11, C(Bn[0]));
      }
      const r = new RNG(3);
      crack(p, r, 58, 6, 30, C(Bn[1]));
      crack(p, r, 24, 14, 16, C(Bn[1]));
      p.hl(10, 62, 18, C(Tl[2]));
      out(p);
    },
    { ay: 66 },
  );
  const rib = (f) => (p) => {
    for (let t = 0; t <= 1; t += 0.004) {
      const a = -Math.PI * 0.5 - t * Math.PI * 0.62,
        x = 42 + Math.cos(a) * 34,
        y = 50 + Math.sin(a) * 46,
        w = 2.5 + 2.5 * Math.sin(t * 3.1);
      p.disc(x, y, w, w, C(Bn[2]));
    }
    for (let t = 0; t <= 1; t += 0.004) {
      const a = -Math.PI * 0.5 - t * Math.PI * 0.62,
        x = 41 + Math.cos(a) * 34,
        y = 49 + Math.sin(a) * 46,
        w = 0.8 + 1.2 * Math.sin(t * 3.1);
      p.disc(x, y, w, w, C(Bn[4]));
    }
    if (f) {
      const q = p.d.slice();
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) p.d[y * p.w + x] = q[y * p.w + p.w - 1 - x];
    }
    out(p);
  };
  prop('rib', 48, 78, rib(0), { ax: 10, ay: 72 });
  prop('rib_r', 48, 78, rib(1), { ax: 38, ay: 72 });
  prop(
    'spine',
    26,
    18,
    (p) => {
      p.disc(13, 9, 11, 7, C(Bn[2]));
      p.disc(11, 8, 8, 4.6, C(Bn[4]));
      p.vl(13, 0, 7, C(Bn[3]));
      p.vl(14, 0, 7, C(Bn[1]));
      p.hl(4, 13, 18, C(Bn[1]));
      out(p);
    },
    { ay: 13 },
  );
  prop(
    'bones',
    22,
    12,
    (p) => {
      p.line(2, 9, 14, 5, C(Bn[3]), 2);
      p.disc(17, 6, 3.2, 3, C(Bn[3]));
      p.set(16, 6, C(Bn[0]));
      p.set(18, 6, C(Bn[0]));
      p.line(5, 4, 12, 10, C(Bn[2]), 2);
      out(p);
    },
    { ay: 9 },
  );
  prop(
    'corpse',
    26,
    13,
    (p) => {
      p.poly([2, 10, 6, 5, 15, 4, 22, 7, 23, 11, 5, 12], C(0x3c3a5c));
      p.poly([6, 6, 14, 5, 18, 8, 9, 9], C(0x54527c));
      p.disc(20, 8, 3, 2.6, C(0x8d7a88));
      p.hl(18, 6, 4, C(0xb3a0a8));
      p.line(3, 11, 0, 12, C(Bn[2]));
      p.line(12, 11, 16, 12, C(0x2a2846));
      out(p);
    },
    { ay: 9 },
  );
  // machinery
  prop(
    'lever',
    16,
    22,
    (p) => {
      slab(p, 2, 14, 12, 7, Mt);
      p.line(8, 14, 3, 3, C(Mt[3]), 2);
      p.disc(3, 3, 2.2, 2.2, glow(Cy[1]));
      p.set(2, 2, glow(Cy[3]));
      p.hl(5, 16, 6, glow(Cy[1]));
      out(p);
    },
    { ay: 17 },
  );
  prop(
    'lever_dn',
    16,
    22,
    (p) => {
      slab(p, 2, 14, 12, 7, Mt);
      p.line(8, 14, 13, 6, C(Mt[3]), 2);
      p.disc(13, 5, 2.2, 2.2, glow(Am[1]));
      p.set(12, 4, glow(Am[3]));
      p.hl(5, 16, 6, glow(Am[1]));
      out(p);
    },
    { ay: 17 },
  );
  // the same valve while its wheel is missing: only the square spindle sticks out
  prop(
    'valve0',
    26,
    30,
    (p) => {
      cyl(p, 11, 16, 4, 12, Mt);
      slab(p, 5, 24, 16, 5, Mt);
      p.rect(9, 13, 8, 4, C(Mt[2]));
      p.hl(9, 13, 8, C(Mt[4]));
      p.hl(9, 16, 8, C(Mt[0]));
      p.rect(11, 6, 4, 7, C(Mt[3]));
      p.vl(11, 6, 7, C(Mt[4]));
      p.vl(14, 6, 7, C(Mt[1]));
      p.rect(12, 7, 2, 2, glow(Cy[2]));
      p.hl(11, 5, 4, C(Mt[4]));
      out(p);
    },
    { ay: 26 },
  );
  prop(
    'valve',
    26,
    30,
    (p) => {
      cyl(p, 11, 16, 4, 12, Mt);
      slab(p, 5, 24, 16, 5, Mt);
      p.ring(13, 11, 9, 3, C(0xa8484e));
      p.ring(13, 10, 9, 1, C(0xe08a76));
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        p.line(13, 11, 13 + Math.cos(a) * 7, 11 + Math.sin(a) * 7, C(0xa8484e));
      }
      p.disc(13, 11, 2.2, 2.2, glow(Cy[2]));
      out(p);
    },
    { ay: 26 },
  );
  prop(
    'winch',
    24,
    20,
    (p) => {
      slab(p, 1, 13, 22, 6, Wd);
      cyl(p, 4, 5, 3, 9, Wd);
      cyl(p, 17, 5, 3, 9, Wd);
      p.rect(5, 6, 14, 5, C(Wd[3]));
      for (let x = 7; x < 17; x += 2) p.vl(x, 6, 5, C(Wd[4]));
      p.disc(20, 8, 3, 3, C(Mt[2]));
      p.disc(20, 8, 1.2, 1.2, glow(Cy[2]));
      out(p);
    },
    { ay: 16 },
  );
  prop(
    'chainv',
    7,
    32,
    (p) => {
      for (let y = 0; y < 32; y += 8) {
        p.frame(1, y, 5, 5, C(Mt[2]));
        p.vl(1, y, 5, C(Mt[4]));
        p.vl(3, y + 4, 5, C(Mt[3]));
      }
    },
    { ax: 3, ay: 32 },
  );
  const gearF = (R, rot) => (p) => {
    const c = p.w / 2 - 0.5,
      k0 = R - 7;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832 + rot;
      for (let k = k0 - 2; k < R; k += 0.5)
        for (let w = -4; w <= 4; w += 0.5)
          p.set(
            c + Math.cos(a) * k - Math.sin(a) * w,
            c + Math.sin(a) * k + Math.cos(a) * w,
            C(k > R - 1.6 ? Mt[3] : Mt[2]),
          );
    }
    p.disc(c, c, k0, k0, C(Mt[2]));
    p.ring(c, c, k0 - 0.3, 2, C(Mt[3]));
    p.disc(c, c, k0 - 5, k0 - 5, C(Mt[1]));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832 + rot;
      for (let k = 4; k < k0 - 3; k += 0.5)
        for (let w = -3; w <= 3; w += 0.5)
          p.set(
            c + Math.cos(a) * k - Math.sin(a) * w,
            c + Math.sin(a) * k + Math.cos(a) * w,
            C(w < -1.6 ? Mt[3] : w > 1.6 ? 0x46546a : Mt[2]),
          );
    }
    p.disc(c, c, R * 0.24, R * 0.24, C(Mt[2]));
    p.ring(c, c, R * 0.24, 1.4, C(Mt[4]));
    p.disc(c, c, R * 0.1, R * 0.1, C(0xa06a58));
  };
  const gearT = (R, rot) => (p) => {
    const q = new Pix(p.w, p.h);
    gearF(R, rot)(q);
    for (let k = 5; k > 0; k--)
      for (let y = 0; y < p.h - k; y++)
        for (let x = 0; x < p.w; x++) if (q.d[y * p.w + x]) p.d[(y + k) * p.w + x] = C(k > 3 ? 0x141a2a : 0x232c40);
    for (let i = 0; i < q.d.length; i++) if (q.d[i]) p.d[i] = q.d[i];
  };
  for (let i = 0; i < 8; i++) prop('gear' + i, 90, 90, gearT(41, (i / 8) * 1.0472), { ax: 45, ay: 45 });
  prop('gear', 66, 66, gearF(32, 0.2), { ax: 33, ay: 33 });
  const wheelF = (rot) => (p) => {
    const c = 97.5;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832 + rot,
        ca = Math.cos(a),
        sa = Math.sin(a);
      for (let k = 10; k < 86; k += 0.5)
        for (let w = -2; w <= 2; w += 0.5)
          p.set(c + ca * k - sa * w, c + sa * k + ca * w, C(w < -0.6 ? Wd[3] : w > 1 ? Wd[1] : Wd[2]));
      for (let k = 78; k < 96; k += 0.5)
        for (let w = -9; w <= 1; w += 0.5)
          p.set(c + ca * k - sa * w, c + sa * k + ca * w, C(k > 93 || w < -7.4 || w > 0 ? Wd[1] : Wd[2]));
    }
    p.ring(97, 97, 88, 5, C(Wd[2]));
    p.ring(97, 97, 88, 1, C(Wd[4]));
    p.ring(97, 97, 84, 1, C(Wd[0]));
    p.ring(97, 97, 62, 4, C(Wd[2]));
    p.ring(97, 97, 62, 1, C(Wd[3]));
    p.ring(97, 97, 59, 1, C(Wd[0]));
    p.disc(c, c, 14, 14, C(Mt[1]));
    p.ring(97, 97, 14, 2, C(Mt[3]));
    p.disc(c, c, 5, 5, C(Mt[3]));
  };
  for (let i = 0; i < 6; i++) prop('wheel' + i, 196, 196, wheelF((i / 6) * 0.3927), { ax: 98, ay: 98 });
  const rail = (name, post) =>
    prop(
      name,
      16,
      17,
      (p) => {
        // stone balustrade, one tile
        p.rect(0, 13, 16, 3, C(St[2]));
        p.hl(0, 13, 16, C(St[3]));
        p.hl(0, 16, 16, C(St[0]));
        for (const x of [2, 7, 12]) {
          p.rect(x, 7, 3, 6, C(St[1]));
          p.vl(x, 7, 6, C(St[2]));
          p.set(x + 1, 9, C(St[2]));
          p.hl(x, 7, 3, C(St[0]));
        }
        p.rect(0, 3, 16, 4, C(St[2]));
        p.hl(0, 3, 16, C(St[4]));
        p.hl(0, 4, 16, C(St[3]));
        p.hl(0, 6, 16, C(St[1]));
        if (post) {
          p.rect(4, 0, 8, 17, C(St[2]));
          p.vl(4, 1, 15, C(St[3]));
          p.vl(11, 1, 15, C(St[1]));
          p.rect(3, 0, 10, 3, C(St[3]));
          p.hl(3, 0, 10, C(St[4]));
          p.hl(3, 2, 10, C(St[1]));
          p.hl(4, 16, 8, C(St[0]));
          p.set(7, 8, C(St[1]));
          p.set(8, 8, C(St[1]));
          p.set(7, 9, C(St[4]));
        }
      },
      { ax: 0, ay: 14 },
    );
  rail('rail', 0);
  rail('railpost', 1);
  // the footbridge while it still stands: hinge on the right, tip up on the left, two ropes to its posts
  prop(
    'footbridge',
    100,
    132,
    (p) => {
      const hx = 52,
        tx = 26,
        up = 74;
      for (let i = 0; i < 8; i++) {
        const y = up + 8 + i * 6,
          c = [Wd[2], Wd[3], Wd[2], Wd[1]][i & 3];
        p.poly([hx, y, hx, y + 5, tx, y + 5 - up, tx, y - up], C(c));
        p.line(hx, y, tx, y - up, C(Wd[3]), 1);
        p.line(hx, y + 5, tx, y + 5 - up, C(Wd[0]), 1);
      }
      p.poly([tx - 1, 8, tx + 1, 8, tx + 1, 54, tx - 1, 54], C(Wd[4]));
      p.line(hx - 6, up + 0, hx - 6, up + 46, C(Mt[1]), 1);
      p.line(tx + 5, 2, tx + 5, 48, C(Mt[1]), 1);
      p.line(hx - 14, up - 24, hx - 14, up + 22, C(Mt[1]), 1);
      for (const y of [77, 119]) {
        cyl(p, 58, y - 26, 4, 32, Wd);
        p.hl(57, y - 26, 6, C(Wd[4]));
        p.rect(60, y - 20, 3, 2, C(Mt[2]));
        const y1 = y === 77 ? 9 : 52;
        for (let k = 0; k <= 46; k++) {
          const t = k / 46;
          p.set(tx + (59 - tx) * t, y1 + (y - 24 - y1) * t + Math.sin(t * Math.PI) * 6, C(k & 1 ? 0xd9b98a : 0x9c7a5c));
        }
      }
      out(p);
    },
    { ax: 52, ay: 131 },
  );
  // water running down the wooden trough
  prop(
    'trough',
    16,
    112,
    (p) => {
      p.rect(0, 0, 16, 112, C(Wd[2]));
      p.rect(0, 0, 2, 112, C(Wd[4]));
      p.vl(2, 0, 112, C(Wd[0]));
      p.rect(14, 0, 2, 112, C(Wd[3]));
      p.vl(13, 0, 112, C(Wd[0]));
      p.rect(3, 0, 10, 112, C(0x2a7f8e));
      const r = new RNG(5);
      for (let i = 0; i < 46; i++) {
        const x = r.i(4, 11),
          y = r.i(0, 104);
        p.vl(x, y, r.i(3, 9), C(r.chance(0.4) ? 0xa8ecea : 0x4fb3bb));
      }
      for (let y = 10; y < 112; y += 26) {
        p.rect(0, y, 16, 3, C(Wd[3]));
        p.hl(0, y + 2, 16, C(Wd[0]));
      }
    },
    { floor: 1 },
  );
  prop(
    'railw',
    16,
    14,
    (p) => {
      p.rect(0, 2, 16, 2, C(Wd[3]));
      p.hl(0, 4, 16, C(Wd[0]));
      p.rect(0, 8, 16, 1, C(Wd[2]));
      cyl(p, 2, 1, 3, 12, Wd);
    },
    { ax: 0, ay: 12 },
  );
  prop(
    'bars',
    80,
    80,
    (p) => {
      for (let x = 3; x < 80; x += 9) {
        cyl(p, x, 0, 3, 80, Mt);
      }
      for (const y of [10, 38, 66]) {
        p.rect(0, y, 80, 4, C(Mt[2]));
        p.hl(0, y, 80, C(Mt[4]));
        p.hl(0, y + 3, 80, C(Mt[0]));
        for (let x = 4; x < 80; x += 9) p.set(x, y + 1, C(Mt[4]));
      }
      for (let x = 3; x < 80; x += 9) {
        p.set(x, 79, C(Mt[4]));
        p.set(x + 1, 79, C(Mt[4]));
      }
    },
    { ax: 40, ay: 80 },
  );
  prop(
    'brazier',
    76,
    46,
    (p) => {
      const Z4 = [0x2e2436, 0x5a4450, 0x86685e, 0xb8966c, 0xe8cf92];
      p.poly([4, 14, 72, 14, 58, 34, 18, 34], C(Z4[2]));
      p.poly([4, 14, 30, 14, 30, 34, 18, 34], C(Z4[3]));
      p.disc(37.5, 13, 35, 8, C(Z4[1]));
      p.disc(37.5, 13, 31, 6, C(0x1c1528));
      p.ring(37, 13, 35, 1, C(Z4[4]), 0.23);
      p.hl(12, 24, 52, C(Z4[1]));
      p.hl(12, 25, 52, C(Z4[4]));
      p.rect(26, 34, 24, 6, C(Z4[2]));
      p.hl(26, 34, 24, C(Z4[4]));
      p.rect(20, 40, 36, 5, C(Z4[1]));
      p.hl(20, 40, 36, C(Z4[3]));
      for (const x of [16, 30, 45, 58]) p.disc(x, 19, 2, 2, C(Z4[4]));
      const r = new RNG(3);
      for (let i = 0; i < 14; i++) p.rect(r.i(14, 58), r.i(9, 15), r.i(2, 6), 2, C(0x3a2c3c));
      out(p);
    },
    { ay: 42 },
  );
  // the frame of a passage into the rock: stone jambs, a rope, and darkness that hangs from the lintel, so that a hole in a cliff is seen as one
  prop(
    'maw',
    64,
    66,
    (p) => {
      const dk = C(0x0b0816);
      for (let y = 11; y < 44; y++)
        for (let x = 7; x < 57; x++) {
          const q = (y - 11) / 33,
            e = Math.min(x - 7, 56 - x) / 9,
            d = 1 - q * 1.15 + Math.max(0, 0.5 - e) * 0.5;
          if (((x & 1) * 2 + (y & 1) * 3 + (((x >> 1) + (y >> 1)) & 1) * 0.5 + 0.4) / 6 < d) p.set(x, y, dk);
        }
      for (const x of [0, 56]) {
        for (let i = 0; i < 8; i++)
          for (let y = 9; y < 64; y++) p.set(x + i, y, C(St[i < 1 ? 3 : i < 3 ? 4 : i < 6 ? 2 : 1]));
        for (const y of [22, 37, 52]) {
          p.hl(x, y, 8, C(St[1]));
          p.hl(x, y + 1, 8, C(St[4]));
        }
        p.rect(x - 1, 59, 10, 6, C(St[2]));
        p.hl(x - 1, 59, 10, C(St[4]));
        p.hl(x - 1, 64, 10, C(St[0]));
      }
      slab(p, 0, 2, 64, 9, St);
      p.hl(0, 1, 64, C(St[4]));
      for (const x of [14, 29, 44]) {
        p.rect(x, 4, 6, 4, C(St[1]));
        p.hl(x, 8, 6, C(St[3]));
      }
      for (let x = 6; x < 58; x++) {
        const y = (13 + Math.sin(((x - 6) / 52) * Math.PI) * 5) | 0;
        p.set(x, y, C((x >> 1) & 1 ? 0xd9b27a : 0x9a7048));
        p.set(x, y + 1, C((x >> 1) & 1 ? 0x9a7048 : 0xd9b27a));
        p.set(x, y + 2, C(0x5a3d3a));
      }
      for (const x of [15, 25, 37, 47]) {
        const y = (16 + Math.sin(((x - 6) / 52) * Math.PI) * 5) | 0;
        p.rect(x, y, 3, 3, C(Bn[4]));
        p.rect(x - 1, y + 3, 3, 3, C(Bn[3]));
        p.rect(x, y + 6, 3, 3, C(Bn[4]));
      }
      out(p);
    },
    { ax: 32, ay: 64 },
  );
  // a railing of poles for wooden bridges and decks
  prop(
    'wrail',
    18,
    14,
    (p) => {
      for (const y of [3, 8]) {
        p.hl(0, y, 17, C(Wd[3]));
        p.hl(0, y + 1, 17, C(Wd[1]));
      }
      for (const x of [1, 9]) {
        p.rect(x, 1, 2, 11, C(Wd[2]));
        p.vl(x, 1, 11, C(Wd[4]));
        p.hl(x, 0, 2, C(Wd[4]));
      }
      out(p);
    },
    { ax: 0, ay: 11 },
  );
  // the bell that fell from its frame: it lies on its side with the mouth towards you, cracked, moss on its back. Struck hard it still rings
  prop(
    'bellF',
    74,
    52,
    (p) => {
      const B5 = [0x2e2436, 0x5a4450, 0x86685e, 0xb8966c, 0xe8cf92],
        cx = 15,
        cy = 24,
        R = 21,
        L = 60,
        r = new RNG(41);
      for (let y = 0; y < 52; y++)
        for (let x = 0; x < 74; x++) {
          for (let k = 0; k < 1; k++) {
            let rr = R;
            const v0 = (y - cy) / R;
            if (Math.abs(v0) >= 1) continue;
            const e0 = Math.sqrt(1 - v0 * v0) * 8,
              ax = x - e0;
            if (ax < cx - 8 || x < cx) continue;
            const t = (x - cx) / (L - cx);
            rr =
              R *
              (1 - 0.16 * Math.pow(Math.max(0, t), 1.6)) *
              (t > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.82) / 0.24, 2))) : 1);
            const v = (y - cy - (R - rr) * 0.35) / rr;
            if (Math.abs(v) >= 1 || t > 1.02) continue;
            const e = Math.sqrt(1 - v * v) * 8,
              s = x - e;
            const q = v + (vnoise(x * 0.16, y * 0.2, 5) - 0.5) * 0.16;
            let c = q < -0.86 ? 2 : q < -0.42 ? 4 : q < -0.05 ? 3 : q < 0.36 ? 2 : q < 0.74 ? 1 : 0;
            const band = [18, 21, 36, 39, 52].some((b) => Math.abs(s - b) < 0.8),
              hi = [19, 37, 53].some((b) => Math.abs(s - b) < 0.8);
            if (band) c = Math.max(0, c - 1);
            else if (hi) c = Math.min(4, c + 1);
            if (s > 40 && s < 51 && Math.floor(s) % 4 === 1 && Math.floor((v + 1) * 9) % 3 === 1)
              c = Math.min(4, c + 1);
            p.set(x, y, C(B5[c]));
          }
        }
      // mouth
      for (let y = 0; y < 52; y++)
        for (let x = 0; x < 30; x++) {
          const q = Math.hypot((x - cx) / 9, (y - cy) / (R + 1));
          if (q > 1) continue;
          const a = (y - cy) / R;
          p.set(
            x,
            y,
            C(
              q > 0.86
                ? a < -0.1
                  ? B5[4]
                  : a < 0.45
                    ? B5[3]
                    : B5[2]
                : q > 0.76
                  ? B5[1]
                  : x > cx + 2 && a > -0.3
                    ? 0x2a2038
                    : x > cx - 2
                      ? 0x1d1630
                      : 0x140f24,
            ),
          );
        }
      // the crack, and a bite out of the rim
      for (const [x, y] of [
        [22, 34],
        [23, 33],
        [24, 33],
        [25, 32],
        [26, 31],
        [27, 31],
        [28, 30],
        [29, 29],
        [30, 29],
        [31, 27],
        [32, 27],
        [33, 26],
        [34, 26],
        [35, 25],
      ]) {
        p.set(x, y, C(0x140f24));
        p.set(x, y + 1, C(B5[1]));
        p.set(x + 1, y - 1, C(B5[4]));
      }
      p.disc(20.5, 36, 3.2, 3.2, C(0x140f24));
      p.disc(21, 38, 1.8, 1.6, 0);
      // dragon loop at the crown
      p.rect(60, 18, 5, 12, C(B5[1]));
      p.rect(65, 15, 5, 5, C(B5[2]));
      p.rect(65, 28, 5, 5, C(B5[1]));
      p.rect(68, 19, 3, 10, C(B5[2]));
      p.hl(61, 18, 4, C(B5[3]));
      p.hl(65, 15, 5, C(B5[4]));
      // moss on the back
      for (let i = 0; i < 46; i++) {
        const x = r.i(26, 58),
          y = (3 + Math.abs(x - 42) * 0.16 + r.i(0, 5)) | 0;
        p.set(x, y, C(Tl[r.i(1, 3)]));
        p.set(x + 1, y, C(Tl[r.i(1, 2)]));
      }
      for (const x of [31, 46, 53])
        for (let j = 0; j < 7 + (x % 5); j++) p.set(x + (j % 3 === 2 ? 1 : 0), 7 + j, C(Tl[2]));
      // chocks: broken timber
      p.poly([24, 47, 58, 44, 60, 48, 25, 51], C(Wd[2]));
      p.line(25, 47, 58, 44, C(Wd[4]));
      p.line(26, 50, 58, 47, C(Wd[0]));
      p.poly([4, 46, 20, 44, 21, 48, 5, 50], C(Wd[2]));
      p.line(5, 46, 20, 44, C(Wd[3]));
      out(p);
    },
    { ax: 36, ay: 47 },
  );
  // what is left of its frame
  prop(
    'bellframe',
    92,
    84,
    (p) => {
      const post = (x, h, w = 6) => {
        for (let i = 0; i < w; i++)
          for (let y = 82 - h; y < 82; y++) p.set(x + i, y, C(Pk[i < 1 ? 1 : i < 3 ? 2 : i < 5 ? 1 : 0]));
        p.rect(x - 2, 77, w + 4, 6, C(St[2]));
        p.hl(x - 2, 77, w + 4, C(St[4]));
        p.hl(x - 2, 82, w + 4, C(St[0]));
      };
      post(8, 66);
      post(76, 44);
      for (let i = 0; i < 6; i++) p.vl(76 + i, 38, [3, 1, 4, 2, 5, 3][i], 0);
      p.poly([2, 14, 46, 21, 47, 28, 2, 20], C(Pk[1]));
      p.line(2, 14, 46, 21, C(Pk[3]), 1);
      p.line(3, 20, 46, 27, C(Pk[0]), 1);
      for (const [x, y] of [
        [46, 21],
        [47, 23],
        [48, 22],
        [49, 24],
        [47, 26],
        [48, 25],
      ])
        p.set(x, y, C(Wd[3])); // the beam, broken off in the middle
      p.poly([0, 8, 26, 10, 27, 15, 0, 13], C(St[1]));
      p.hl(0, 8, 14, C(St[3]));
      p.line(0, 8, 26, 10, C(St[3])); // a rest of the roof
      p.rect(8, 40, 6, 3, C(Bn[2]));
      p.rect(8, 42, 6, 1, C(Bn[0]));
      p.vl(40, 28, 12, C(Mt[2]));
      p.vl(41, 28, 9, C(Mt[1]));
      for (let y = 29; y < 40; y += 3) p.set(40, y, C(Mt[4])); // rope and a torn chain
      p.poly([50, 74, 84, 60, 86, 64, 53, 79], C(Pk[1]));
      p.line(50, 74, 84, 60, C(Pk[3]), 1);
      p.line(53, 79, 86, 64, C(Pk[0]), 1);
      out(p);
    },
    { ax: 46, ay: 80 },
  );
  prop(
    'bell',
    40,
    50,
    (p) => {
      cyl(p, 5, 14, 30, 30, [0x2e2436, 0x5a4450, 0x86685e, 0xb8966c, 0xe8cf92]);
      p.disc(20, 14, 15, 11, C(0x86685e));
      p.disc(17, 12, 10, 7, C(0xb8966c));
      p.hl(3, 43, 34, C(0xe8cf92));
      p.rect(3, 44, 34, 4, C(0x86685e));
      p.hl(3, 47, 34, C(0x2e2436));
      p.hl(5, 28, 30, C(0x5a4450));
      p.hl(5, 30, 30, C(0xe8cf92));
      p.rect(17, 0, 6, 4, C(0x5a4450));
      for (const x of [9, 16, 23, 30]) for (const y of [20, 24]) p.set(x, y, C(0xe8cf92));
      out(p);
    },
    { ay: 48 },
  );

  // ---- near things: only shapes at the lower edge of the picture, they pass faster than the ground
  const FG = C(0x0b0e2a),
    FG2 = C(0x131a40),
    FGL = C(0x3a4c8e),
    fgRim = (p) => {
      const q = p.d.slice();
      for (let y = 1; y < p.h; y++)
        for (let x = 1; x < p.w; x++)
          if (q[y * p.w + x] && (!q[(y - 1) * p.w + x] || !q[y * p.w + x - 1])) p.d[y * p.w + x] = FGL;
    };
  prop(
    'fg1',
    200,
    130,
    (p) => {
      for (const [x0, h, s] of [
        [30, 112, 1],
        [92, 126, 1.2],
        [150, 104, 0.9],
      ])
        for (let t = 0; t <= 1; t += 0.003) {
          const a = -0.1 + t * 1.7,
            x = x0 + (1 - Math.cos(a)) * 34 * s,
            y = 132 - Math.sin(Math.min(1.57, a + 0.1)) * h,
            w = 10 * s * (1 - t * 0.7);
          p.disc(x, y, w, w, FG);
          if (w > 3) p.disc(x + w * 0.3, y, w * 0.45, w * 0.5, FG2);
        }
      fgRim(p);
    },
    { ay: 130 },
  );
  prop(
    'fg2',
    170,
    130,
    (p) => {
      const r = new RNG(12);
      for (const [x, y, w] of [
        [44, 34, 30],
        [118, 62, 22],
      ]) {
        p.rect(x - 4, y, 9, 130 - y, FG);
        p.disc(x, y, w, w * 0.5, FG);
        p.disc(x + 4, y + 3, w * 0.6, w * 0.2, FG2);
      }
      for (let i = 0; i < 22; i++) {
        const x = r.i(6, 164),
          t = r.i(40, 96),
          l = x + r.i(-9, 9);
        p.line(x, 129, l, t, FG, 2);
        p.line(l, t, l + r.i(-3, 3), t - 6, FG, 1);
        if (i % 3 === 0) p.rect(l - 1, t - 2, 4, 10, FG);
      }
      fgRim(p);
    },
    { ay: 130, sway: 0.4 },
  );
  // ---- floor decals
  prop(
    'mural',
    224,
    160,
    (p) => {
      const cx = 111.5,
        cy = 79.5,
        ln = C(0x5c5478),
        l2 = C(0xaaa3bd),
        au = C(0xa07a62);
      const ring = (r, c, t = 1) => {
        for (let a = 0; a < 6.2832; a += 0.5 / r)
          for (let k = 0; k < t; k++) p.set(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k) * 0.72, c);
      };
      ring(108, ln, 2);
      ring(105, l2);
      ring(96, ln);
      ring(72, ln, 2);
      ring(69, l2);
      ring(40, ln, 2);
      ring(37, au);
      ring(22, ln);
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * 6.2832;
        const f = (r, c) => p.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72, c);
        for (let r = 97; r < 104; r++) f(r, i % 4 ? ln : au);
        if (i % 4 === 0) for (let r = 41; r < 70; r++) f(r, ln);
      }
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.5) / 16) * 6.2832,
          x = Math.round(cx + Math.cos(a) * 84),
          y = Math.round(cy + Math.sin(a) * 84 * 0.72);
        p.frame(x - 3, y - 3, 7, 7, ln);
        p.set(x, y, au);
        if (i % 2) {
          p.hl(x - 1, y - 1, 3, ln);
          p.hl(x - 1, y + 1, 3, ln);
        } else p.vl(x, y - 1, 3, au);
      }
      const r = new RNG(5);
      for (let i = 0; i < 900; i++) {
        const x = r.i(0, 223),
          y = r.i(0, 159);
        if (vnoise(x / 14, y / 14, 3) > 0.56) p.rect(x, y, 3, 2, 0);
      }
    },
    { floor: 1 },
  );
  prop(
    'liftmark',
    48,
    48,
    (p) => {
      p.frame(0, 0, 48, 48, C(0x3c3658));
      p.frame(1, 1, 46, 46, C(0xa39db6));
      p.frame(4, 4, 40, 40, C(0x4c4668));
      p.frame(9, 9, 30, 30, C(0x4c4668));
      for (const [x, y] of [
        [4, 4],
        [36, 4],
        [4, 36],
        [36, 36],
      ]) {
        p.rect(x + 1, y + 1, 6, 6, C(0x5c5478));
        p.rect(x + 2, y + 2, 4, 4, C(0x27a0b0));
      }
      for (let i = 0; i < 10; i++) {
        p.hl(23 - i, 14 + i, 2 * i + 2, C(i > 7 ? 0x3c3658 : 0x5c5478));
      }
      p.rect(20, 24, 8, 9, C(0x5c5478));
    },
    { floor: 1 },
  );
  prop(
    'grate',
    48,
    48,
    (p) => {
      p.disc(23.5, 23.5, 23, 23, C(St[1]));
      p.disc(23.5, 23.5, 21, 21, C(0x120d22));
      p.disc(23.5, 27, 14, 13, half(0x1a4a5c));
      p.disc(23.5, 29, 7, 6, half(0x2c7a88));
      for (let i = 4; i < 48; i += 8)
        for (let k = 0; k < 48; k++) {
          const f = (x, y, c) => {
            if (Math.hypot(x - 23.5, y - 23.5) < 21) p.set(x, y, c);
          };
          f(i, k, C(Mt[2]));
          f(i + 1, k, C(Mt[1]));
          f(k, i, C(Mt[3]));
          f(k, i + 1, C(Mt[1]));
        }
      p.ring(23, 23, 23, 3, C(St[2]));
      p.ring(23, 23, 23, 1, C(St[4]));
    },
    { floor: 1 },
  );
  prop(
    'grate_open',
    48,
    48,
    (p) => {
      p.disc(23.5, 23.5, 23, 23, C(St[1]));
      p.disc(23.5, 23.5, 21, 21, C(0x0d0918));
      p.ring(23, 23, 23, 3, C(St[2]));
      p.ring(23, 23, 23, 1, C(St[4]));
    },
    { floor: 1 },
  );
  for (let k = 1; k <= 4; k++)
    prop(
      'moss' + k,
      32 + k * 8,
      24 + k * 6,
      (p) => {
        const r = new RNG(k * 9);
        p.each((x, y) => {
          const d = Math.hypot(((x - p.w / 2) / p.w) * 2, ((y - p.h / 2) / p.h) * 2);
          const n = vnoise(x / 7, y / 7, k * 5) * 0.8 + (hash(x, y, k) - 0.5) * 0.16;
          return n > 0.3 + d * 0.5 ? C(mixHex(n > 0.62 + d * 0.3 ? Tl[2] : Tl[1], 0x6f6b7c, 0.34)) : 0;
        });
        for (let i = 0; i < 26; i++) {
          const x = r.i(1, p.w - 2),
            y = r.i(2, p.h - 2);
          if (p.get(x, y)) {
            p.set(x, y, C(Tl[3]));
            p.set(x, y - 1, C(r.chance(0.3) ? Tl[4] : Tl[3]));
          }
        }
      },
      { floor: 1 },
    );
  // mud pools of the canyon, painted to the same ellipses the rules use
  for (const [k, rx, ry] of [
    [1, 3.6, 1.7],
    [2, 2.8, 1.5],
    [3, 3.2, 1.6],
    [4, 3, 1.5],
    [5, 6.75, 4],
  ])
    prop(
      'mud' + k,
      Math.round(rx * 32),
      Math.round(ry * 32),
      (p) => {
        const f = (x, y) =>
          k === 5 && y < 54 && x > 83 && x < 132
            ? 0 /* the clean sill of the niche; pit and rock cut themselves out */
            : 1 -
              Math.hypot(((x - p.w / 2) / p.w) * 2, ((y - p.h / 2) / p.h) * 2) +
              (vnoise(x / 9 + k * 7, y / 7, k * 5) - 0.5) * 0.34;
        p.each((x, y) => {
          const v = f(x, y);
          if (v < 0.06) return 0;
          if (v < 0.12) return C(0x494362);
          const n = vnoise(x / 14, y / 6, k * 3);
          return C(v < 0.17 ? 0x261a34 : n > 0.64 ? 0x4b3a56 : n > 0.38 ? 0x3b2c48 : 0x31243f);
        });
        const r = new RNG(k * 41);
        for (let i = 0; i < 15 * rx; i++) {
          const x = r.i(2, p.w - 8),
            y = r.i(2, p.h - 3),
            w = r.i(2, 6);
          if (f(x, y) > 0.2 && f(x + w, y) > 0.2) {
            p.hl(x, y, w, C(0x75618a));
            if (r.chance(0.35)) p.hl(x + 1, y - 1, w - 1, C(0xa08cb0));
          }
        }
        for (let i = 0; i < 5; i++) {
          const x = r.i(8, p.w - 9),
            y = r.i(5, p.h - 6);
          if (f(x, y) > 0.3) {
            p.ring(x, y, 3, 1, C(0x75618a));
            p.set(x - 1, y - 1, C(0xb7a3c4));
          }
        }
      },
      { floor: 1 },
    );
  for (let k = 1; k <= 3; k++)
    prop(
      'crack' + k,
      40,
      28,
      (p) => {
        const r = new RNG(k * 17);
        for (let i = 0; i < 3; i++) crack(p, r, 20, 14, 26, C(0x3c3652), C(0x9a94ae));
      },
      { floor: 1 },
    );
  for (let k = 1; k <= 2; k++)
    prop(
      'petals' + k,
      48,
      40,
      (p) => {
        const r = new RNG(k * 23);
        for (let i = 0; i < 70; i++) {
          const x = r.i(0, 47),
            y = r.i(0, 39);
          if (Math.hypot((x - 24) / 24, (y - 20) / 20) < r.f() * 1.2) {
            p.set(x, y, C(r.pick([Pk[2], Pk[3], Pk[4]])));
            if (r.chance(0.4)) p.set(x + 1, y, C(Pk[2]));
          }
        }
      },
      { floor: 1 },
    );
  // a beam along every hole in a floor of the tower: the edge can be seen even where hole and shade have the same colour
  prop(
    'beamx',
    16,
    5,
    (p) => {
      p.rect(0, 0, 16, 5, C(Wd[3]));
      p.hl(0, 0, 16, C(Wd[4]));
      p.hl(0, 1, 16, C(0xa07c72));
      p.hl(0, 4, 16, C(Wd[1]));
      p.vl(15, 0, 5, C(Wd[2]));
      p.set(3, 2, C(Wd[1]));
      p.set(11, 2, C(Wd[1]));
      p.hl(5, 3, 4, C(Wd[2]));
    },
    { floor: 1 },
  );
  prop(
    'beamy',
    5,
    16,
    (p) => {
      p.rect(0, 0, 5, 16, C(Wd[3]));
      p.vl(0, 0, 16, C(Wd[4]));
      p.vl(1, 0, 16, C(0xa07c72));
      p.vl(4, 0, 16, C(Wd[1]));
      p.hl(0, 15, 5, C(Wd[2]));
      p.set(2, 3, C(Wd[1]));
      p.set(2, 11, C(Wd[1]));
      p.vl(3, 5, 4, C(Wd[2]));
    },
    { floor: 1 },
  );
  prop(
    'rug',
    48,
    128,
    (p) => {
      const a = C(0x453059),
        b = C(0x322345),
        g = C(0xc0935c);
      p.rect(0, 0, 48, 128, a);
      for (let y = 0; y < 128; y++) {
        p.set(0, y, b);
        p.set(47, y, b);
        p.set(3, y, g);
        p.set(44, y, g);
        if (y % 4 < 2) {
          p.set(5, y, g);
          p.set(42, y, g);
        }
      }
      for (let k = 0; k < 4; k++) {
        const y = 16 + k * 32;
        for (let i = 0; i < 12; i++) {
          p.set(23 - i, y - 12 + i, g);
          p.set(24 + i, y - 12 + i, g);
          p.set(23 - i, y + 12 - i, g);
          p.set(24 + i, y + 12 - i, g);
        }
        p.rect(21, y - 3, 6, 6, b);
        p.rect(22, y - 2, 4, 4, g);
      }
      const r = new RNG(2);
      for (let i = 0; i < 26; i++) {
        const x = r.i(6, 40),
          y = r.i(0, 124);
        p.rect(x, y, r.i(2, 6), r.i(1, 3), b);
      }
      for (let i = 0; i < 14; i++) p.rect(r.chance(0.5) ? 0 : 44, r.i(0, 125), 4, r.i(1, 3), 0);
    },
    { floor: 1 },
  );
  prop(
    'arena',
    336,
    304,
    (p) => {
      const cx = 167.5,
        cy = 151.5,
        l = C(0x2f2a4a),
        h = C(0x7a7498),
        g = C(0x9a745c),
        k = 0.9;
      const ring = (r, c, t = 1) => {
        for (let a = 0; a < 6.2832; a += 0.4 / r)
          for (let i = 0; i < t; i++) p.set(cx + Math.cos(a) * (r - i), cy + Math.sin(a) * (r - i) * k, c);
      };
      ring(160, l, 3);
      ring(156, g);
      ring(140, l, 2);
      ring(137, h);
      ring(96, l, 3);
      ring(92, g);
      ring(56, l, 2);
      ring(53, h);
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * 6.2832;
        for (let r = 141; r < 156; r++)
          if (i % 2 || r > 150) p.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * k, i % 4 ? l : g);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.2832;
        for (let r = 97; r < 137; r++)
          for (let w = -1; w < 1; w++)
            p.set(cx + Math.cos(a) * r - Math.sin(a) * w, cy + (Math.sin(a) * r + Math.cos(a) * w) * k, l);
        const b = a + 0.2618,
          X = cx + Math.cos(b) * 117,
          Y = cy + Math.sin(b) * 117 * k;
        for (let q = 0; q < 6.28; q += 0.08) {
          p.set(X + Math.cos(q) * 10, Y + Math.sin(q) * 9, l);
          p.set(X + Math.cos(q) * 7, Y + Math.sin(q) * 6, g);
        }
        p.disc(X, Y, 2, 2, g);
      }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 6.2832,
          a2 = a + 0.13;
        for (let t = 0; t <= 1; t += 0.02) {
          const r = 57 + t * 36,
            b = t < 0.5 ? a + (a2 - a) * t * 2 : a2 + (a - a2) * (t - 0.5) * 2;
          p.set(cx + Math.cos(b) * r, cy + Math.sin(b) * r * k, i % 2 ? l : h);
        }
      }
      const r = new RNG(5);
      for (let i = 0; i < 1500; i++) {
        const x = r.i(0, 335),
          y = r.i(0, 303);
        if (vnoise(x / 18, y / 18, 8) > 0.62) p.rect(x, y, 3, 2, 0);
      }
    },
    { floor: 1 },
  );
  prop(
    'scorch',
    40,
    30,
    (p) => {
      p.each((x, y) => {
        const d = Math.hypot((x - 20) / 20, (y - 15) / 15),
          n = vnoise(x / 5, y / 5, 3);
        return n > 0.25 + d * 0.7 ? C(0x2a1f38) : 0;
      });
    },
    { floor: 1 },
  );

  // grass hanging over a cliff edge (goes on the south face under every grass tile)
  for (let k = 1; k <= 3; k++)
    prop(
      'lip' + k,
      16,
      14,
      (p) => {
        const r = new RNG(k * 57);
        for (let x = 0; x < 16; x++) {
          const e = Math.min(x, 15 - x),
            l = 3 + Math.round(vnoise(x / 3.2, k * 3, 7) * 5) + (r.chance(0.22) ? 3 : 0) - (e < 1 ? 1 : 0);
          for (let y = 0; y < l; y++)
            p.set(x, y, C(y < 2 ? Tl[3] : y > l - 2 ? Tl[1] : r.chance(0.24) ? Tl[3] : Tl[2]));
          p.set(x, l, C(0x15273a));
          if (r.chance(0.5)) p.set(x, l + 1, C(0x1c2440));
          if (r.chance(0.12)) p.set(x, 1, C(Tl[4]));
        }
      },
      { face: 1 },
    );
  // roof: ridge beam, its end tiles and the row of round tile ends under the eave
  prop(
    'ridge',
    16,
    11,
    (p) => {
      const R = [0x2f1730, 0x55283e, 0x8a4255, 0xb65f66, 0xe39a86];
      p.rect(0, 0, 16, 1, C(R[0]));
      p.rect(0, 1, 16, 1, C(R[4]));
      p.rect(0, 2, 16, 3, C(R[3]));
      p.rect(0, 5, 16, 2, C(R[2]));
      p.rect(0, 7, 16, 1, C(R[1]));
      p.rect(0, 8, 16, 3, C(R[0]));
      for (const x of [0, 8]) {
        p.vl(x, 1, 7, C(R[1]));
        p.vl(x + 1, 1, 6, C(R[4]));
      }
    },
    { floor: 1 },
  );
  prop(
    'ridgecap',
    11,
    16,
    (p) => {
      const R = [0x2f1730, 0x55283e, 0x8a4255, 0xb65f66, 0xe39a86];
      p.disc(5, 7, 5, 6.4, C(R[0]));
      p.disc(5, 6.4, 4, 5.2, C(R[2]));
      p.disc(4.4, 5.6, 2.8, 3.6, C(R[3]));
      p.ring(5, 6, 2, 1, C(R[1]));
      p.set(3, 2, C(R[4]));
      p.set(4, 2, C(R[4]));
      p.rect(1, 12, 9, 3, C(R[0]));
    },
    { floor: 1 },
  );
  prop(
    'eave',
    16,
    8,
    (p) => {
      const R = [0x2a1430, 0x55283e, 0x8a4255, 0xb65f66, 0xdc8a7e];
      p.rect(0, 0, 16, 2, C(R[1]));
      for (const x of [0, 8]) {
        p.rect(x + 1, 0, 6, 5, C(R[2]));
        p.rect(x + 2, 0, 3, 4, C(R[3]));
        p.set(x + 2, 1, C(R[4]));
        p.hl(x + 2, 5, 4, C(R[1]));
        p.vl(x + 7, 0, 5, C(R[0]));
        p.vl(x, 0, 5, C(R[0]));
      }
      p.rect(0, 6, 16, 2, C(R[0]));
    },
    { face: 1 },
  );
  // ---- small signs of the place
  prop(
    'noren',
    32,
    17,
    (p) => {
      const I = [0x141c3e, 0x20306a, 0x2f4a94, 0x4c74bc];
      p.rect(0, 0, 32, 2, C(Wd[3]));
      p.hl(0, 2, 32, C(Wd[0]));
      for (const [x, w] of [
        [1, 9],
        [11, 10],
        [22, 9],
      ])
        for (let i = 0; i < w; i++) {
          const l = 12 - (i === 0 || i === w - 1 ? 1 : 0) + ((x + i) % 5 === 0 ? 1 : 0);
          p.vl(x + i, 3, l, C(i === 0 ? I[3] : i === w - 1 ? I[0] : i % 4 === 3 ? I[1] : I[2]));
        }
      p.ring(15.5, 8, 3.4, 1, C(Bn[4]));
      p.rect(15, 7, 2, 3, C(Bn[4]));
      for (const x of [5, 26]) {
        p.vl(x, 6, 5, C(Bn[3]));
        p.hl(x - 1, 8, 3, C(Bn[3]));
      }
    },
    { face: 1, sw: 1 },
  );
  prop(
    'jizo',
    14,
    21,
    (p) => {
      slab(p, 1, 15, 12, 4, St);
      p.poly([3, 15, 11, 15, 10, 8, 4, 8], C(St[2]));
      p.vl(4, 9, 6, C(St[3]));
      p.disc(6.5, 5, 3.6, 3.8, C(St[2]));
      p.disc(5.8, 4.4, 2.6, 2.8, C(St[3]));
      p.set(5, 3, C(St[4]));
      p.set(5, 5, C(St[0]));
      p.set(8, 5, C(St[0]));
      p.poly([3, 8, 11, 8, 9, 13, 5, 13], C(0xb0303e));
      p.hl(3, 8, 8, C(0xe2483c));
      p.hl(5, 13, 4, C(0x74202e));
      p.hl(2, 18, 4, C(Tl[2]));
      out(p);
    },
    { ay: 18 },
  );
  prop(
    'rope',
    112,
    26,
    (p) => {
      // straw rope with paper strips, hangs over the great gate
      for (let x = 0; x < 112; x++) {
        const t = x / 111,
          y = 3 + Math.sin(t * Math.PI) * 8,
          w = 2.2 + Math.sin(t * Math.PI) * 2.6;
        for (let j = -w; j <= w; j++)
          p.set(
            x,
            y + j,
            C((x + Math.round(j)) % 5 < 2 ? 0x8a6a44 : j < -w * 0.3 ? 0xf0dba4 : j > w * 0.5 ? 0x6b4e3a : 0xcfae72),
          );
      }
      for (const x of [18, 42, 68, 92]) {
        let y = 10 + Math.sin((x / 111) * Math.PI) * 4;
        for (let k = 0; k < 3; k++) {
          p.rect(x + (k & 1 ? 3 : 0), y, 4, 4, C(k & 1 ? Bn[3] : Bn[4]));
          p.hl(x + (k & 1 ? 3 : 0), y + 3, 4, C(Bn[2]));
          y += 4;
        }
      }
      for (const x of [30, 56, 80])
        for (let i = -2; i <= 2; i++)
          p.vl(x + i, 9 + Math.sin((x / 111) * Math.PI) * 5, 9 - Math.abs(i) * 2, C(i < 0 ? 0xcfae72 : 0x8a6a44));
    },
    { face: 1, sw: 1 },
  );
  const stringF = (lit) => (p) => {
    const n = 6;
    for (let x = 0; x < p.w; x++) p.set(x, 2 + Math.sin((x / (p.w - 1)) * Math.PI) * 9, C(0x2a1c30));
    for (let i = 0; i < n; i++) {
      const x = 8 + i * 18,
        y = Math.round(3 + Math.sin((x / (p.w - 1)) * Math.PI) * 9),
        on = lit && (i === 1 || i === 4);
      const g = on ? [glow(Am[1]), glow(Am[2]), glow(Am[3])] : [C(0x5b3a4c), C(0x8c5a62), C(0xb88a84)];
      p.hl(x - 2, y, 4, C(0x2a1c30));
      p.rect(x - 4, y + 1, 8, 8, g[0]);
      p.rect(x - 3, y + 1, 5, 8, g[1]);
      p.rect(x - 2, y + 2, 2, 6, g[2]);
      for (const j of [3, 6]) p.hl(x - 4, y + j, 8, on ? half(0xd8782c) : C(0x4c3040));
      p.hl(x - 2, y + 9, 4, C(0x2a1c30));
      p.vl(x, y + 10, 2, C(0xc66079));
    }
  };
  prop('string', 112, 26, stringF(0), { ax: 56, ay: 26 });
  prop('string_on', 112, 26, stringF(1), { ax: 56, ay: 26 });
  // ---- wall decals (hang from their top edge)
  const win = (lit) => (p) => {
    p.rect(1, 1, 14, 20, C(Wd[1]));
    p.frame(1, 1, 14, 20, C(Wd[0]));
    p.hl(1, 1, 14, C(Wd[3]));
    const g = lit ? [glow(Am[1]), glow(Am[2])] : [C(0x1c1530), C(0x261d3e)];
    p.rect(3, 3, 10, 15, g[0]);
    p.rect(4, 4, 8, 10, g[1]);
    p.vl(7, 3, 15, C(Wd[1]));
    p.vl(8, 3, 15, C(Wd[0]));
    p.hl(3, 9, 10, C(Wd[1]));
    p.hl(0, 21, 16, C(Wd[2]));
    p.hl(0, 22, 16, C(Wd[0]));
  };
  prop('win', 16, 23, win(0), { face: 1 });
  prop('win_on', 16, 23, win(1), { face: 1 });
  prop(
    'winbig',
    32,
    52,
    (p) => {
      p.rect(2, 8, 28, 42, C(0x1a1430));
      p.disc(16, 10, 14, 9, C(0x1a1430));
      p.ring(16, 10, 14, 1, C(St[3]));
      for (let y = 10; y < 50; y++) {
        p.set(2, y, C(St[3]));
        p.set(29, y, C(St[1]));
      }
      for (let y = 4; y < 50; y += 8) for (let x = 3; x < 29; x++) if (p.get(x, y)) p.set(x, y, C(Mt[1]));
      for (let x = 9; x < 29; x += 7) for (let y = 2; y < 50; y++) if (p.get(x, y)) p.set(x, y, C(Mt[1]));
      for (const [x, y] of [
        [4, 13],
        [18, 21],
        [11, 37],
        [25, 29],
      ]) {
        p.rect(x, y, 4, 6, half(0x40507a));
      }
      p.rect(0, 50, 32, 2, C(St[3]));
    },
    { face: 1 },
  );
  const door = (lit, bar) => (p) => {
    p.rect(0, 0, 32, 40, C(Wd[0]));
    p.rect(2, 2, 28, 38, C(Wd[2]));
    for (let x = 2; x < 30; x += 7) {
      p.vl(x, 2, 38, C(Wd[1]));
      p.vl(x + 1, 2, 38, C(Wd[3]));
    }
    p.vl(15, 2, 38, C(Wd[0]));
    p.vl(16, 2, 38, C(Wd[0]));
    for (const y of [8, 28]) {
      p.rect(2, y, 28, 3, C(Mt[1]));
      p.hl(2, y, 28, C(Mt[3]));
    }
    p.rect(12, 18, 2, 4, C(Mt[3]));
    p.rect(18, 18, 2, 4, C(Mt[3]));
    if (lit) p.rect(14, 12, 4, 2, glow(Cy[1]));
    if (bar) {
      p.rect(0, 20, 32, 5, C(Wd[3]));
      p.hl(0, 20, 32, C(Wd[4]));
      p.hl(0, 24, 32, C(Wd[0]));
    }
  };
  prop('door', 32, 40, door(0, 0), { face: 1 });
  prop('door_bar', 32, 40, door(1, 1), { face: 1 });
  prop(
    'creeper',
    38,
    54,
    (p) => {
      const r = new RNG(77),
        D = [0x261a2a, 0x3e2c36, 0x5c4242, 0x7a5c4c, 0x98785a].map((h) => C(h));
      for (let k = 0; k < 15; k++) {
        let x = r.r(0, 37);
        const l = r.i(34, 53),
          s = k & 1;
        for (let y = 0; y < l; y++) {
          x += Math.sin(y * 0.23 + k * 1.7) * 0.55 + r.r(-0.35, 0.35);
          p.set(x, y, D[1 + s]);
          p.set(x + 1, y, D[s ? 1 : 0]);
          if (r.chance(0.2)) {
            const q = r.chance(0.5) ? 1 : -1;
            p.set(x + q, y, D[3]);
            p.set(x + q * 2, y - 1, D[r.chance(0.4) ? 4 : 3]);
            p.set(x + q * 2, y, D[2]);
          }
        }
      }
      for (let k = 0; k < 9; k++) {
        let y = 3 + k * 5.6 + r.r(-2, 2);
        for (let x = 0; x < 38; x++) {
          y += Math.sin(x * 0.3 + k) * 0.45;
          p.set(x, y, D[k % 3 ? 1 : 2]);
          if (r.chance(0.14)) {
            p.set(x, y - 1, D[3]);
            p.set(x + 1, y - 1, D[4]);
          }
        }
      }
      p.rect(0, 0, 38, 2, D[1]);
      for (let x = 0; x < 38; x += 3) p.rect(x, 2, 2, r.i(1, 4), D[2]);
    },
    { ax: 0, ay: 0 },
  );
  for (let k = 1; k <= 3; k++)
    prop(
      'vine' + k,
      26,
      34 + k * 12,
      (p) => {
        const r = new RNG(k * 41);
        for (let i = 0; i < 7; i++) {
          let x = r.i(2, 23),
            l = r.i(p.h * 0.3, p.h - 1);
          for (let y = 0; y < l; y++) {
            if (r.chance(0.25)) x += r.i(-1, 1);
            p.set(x, y, C(y < l * 0.5 ? Tl[1] : Tl[2]));
            if (y % 3 === i % 3) {
              p.set(x - 1, y, C(Tl[2]));
              p.set(x + 1, y + 1, C(Tl[y > l * 0.6 ? 3 : 2]));
            }
          }
          p.set(x, l, C(Tl[3]));
        }
        p.rect(0, 0, 26, 2, C(Tl[1]));
        for (let x = 0; x < 26; x += 2) p.set(x, 0, C(Tl[3]));
      },
      { face: 1, sw: 2 },
    );
  prop(
    'banner',
    22,
    68,
    (p) => {
      const a = C(0x8a2e55),
        b = C(0x64203f),
        g = C(0xc79a62);
      p.rect(1, 2, 20, 56, a);
      p.vl(18, 2, 56, b);
      p.vl(19, 2, 56, b);
      p.vl(20, 2, 56, b);
      p.poly([1, 58, 21, 58, 11, 68], a);
      p.rect(0, 0, 22, 3, C(Wd[2]));
      p.hl(0, 0, 22, C(Wd[4]));
      p.vl(3, 3, 54, g);
      p.vl(16, 3, 54, g);
      p.ring(10, 24, 6, 1, g);
      p.vl(10, 16, 17, g);
      p.disc(10, 24, 2, 3, g);
      p.hl(6, 38, 9, g);
      p.hl(7, 42, 7, g);
      const r = new RNG(6);
      for (let i = 0; i < 9; i++) p.rect(r.i(2, 17), r.i(50, 64), r.i(1, 3), r.i(2, 6), 0);
    },
    { face: 1, sw: 2 },
  );
  prop(
    'gateframe',
    128,
    104,
    (p) => {
      // surround of the great gate, opening 80x80 at (24,24)
      const R = St;
      p.rect(0, 12, 128, 92, C(R[2]));
      for (let y = 12; y < 104; y += 14) {
        p.hl(0, y, 128, C(R[1]));
        p.hl(0, y + 1, 128, C(R[3]));
      }
      p.rect(8, 16, 112, 88, C(R[1]));
      p.rect(10, 18, 108, 86, C(R[2]));
      p.frame(16, 20, 96, 90, C(R[3]));
      p.frame(18, 22, 92, 90, C(R[1]));
      p.poly([0, 14, 128, 14, 118, 4, 10, 4], C(R[3]));
      p.hl(10, 4, 108, C(R[4]));
      p.hl(0, 13, 128, C(R[0]));
      p.poly([44, 4, 84, 4, 76, 0, 52, 0], C(R[2]));
      p.ring(64, 13, 8, 2, C(0xb08a5a));
      p.disc(64, 13, 3, 4, half(0x9a6038));
      for (const x of [2, 108]) {
        p.rect(x + 2, 26, 14, 72, C(R[2]));
        p.vl(x + 2, 26, 72, C(R[4]));
        p.vl(x + 15, 26, 72, C(R[0]));
        for (let y = 32; y < 96; y += 16) {
          p.frame(x + 5, y, 8, 10, C(R[1]));
          p.frame(x + 7, y + 3, 4, 4, C(0xb08a5a));
          p.set(x + 8, y + 4, C(0xb08a5a));
        }
      }
      p.rect(24, 24, 80, 80, 0);
      p.vl(23, 24, 80, C(R[4]));
      p.vl(104, 24, 80, C(R[0]));
      p.hl(24, 23, 80, C(R[0]));
    },
    { face: 1 },
  );
  prop(
    'relief',
    176,
    176,
    (p) => {
      // big emblem of the lamp on the tower
      const a = C(0x3e3959),
        b = C(0x7a7498),
        g = C(0x9a7a5c),
        cx = 87.5;
      const ring = (r, c, t = 1, y = 88) => {
        for (let q = 0; q < 6.2832; q += 0.4 / r)
          for (let k = 0; k < t; k++) p.set(cx + Math.cos(q) * (r - k), y + Math.sin(q) * (r - k), c);
      };
      ring(86, a, 3);
      ring(83, b);
      ring(72, a, 2);
      ring(70, g);
      for (let i = 0; i < 24; i++) {
        const q = (i / 24) * 6.2832;
        for (let r = 73; r < 83; r++) p.set(cx + Math.cos(q) * r, 88 + Math.sin(q) * r, i % 3 ? a : g);
      }
      p.poly([48, 70, 128, 70, 108, 44, 68, 44], a);
      p.poly([54, 67, 122, 67, 105, 47, 71, 47], C(0x625d7e));
      p.hl(48, 70, 80, b);
      p.rect(58, 74, 60, 40, a);
      p.rect(62, 78, 52, 32, C(0x231c38));
      p.rect(80, 34, 16, 10, a);
      p.rect(50, 116, 76, 8, a);
      p.hl(50, 116, 76, b);
      p.rect(76, 126, 24, 28, a);
      p.vl(76, 126, 28, b);
      p.poly([87, 82, 96, 96, 92, 107, 84, 107, 79, 96], C(0x3c2c48));
      p.poly([87, 90, 91, 98, 89, 105, 85, 105, 83, 98], C(0x56405a));
      const r = new RNG(9);
      for (let i = 0; i < 420; i++) {
        const x = r.i(0, 175),
          y = r.i(0, 175);
        if (vnoise(x / 12, y / 12, 4) > 0.64) p.rect(x, y, 3, 3, 0);
      }
    },
    { face: 1 },
  );
  prop(
    'liftrail',
    48,
    128,
    (p) => {
      p.rect(0, 0, 48, 128, C(0x2a2542));
      p.rect(3, 0, 42, 128, C(0x332d4e));
      for (const x of [2, 40]) {
        cyl(p, x, 0, 6, 128, Mt);
        for (let y = 4; y < 128; y += 16) {
          p.rect(x - 1, y, 8, 3, C(Mt[2]));
          p.hl(x - 1, y, 8, C(Mt[4]));
        }
      }
      for (let y = 0; y < 128; y += 32) {
        p.hl(8, y, 32, C(0x231e38));
        p.hl(8, y + 1, 32, C(0x4a4466));
      }
      p.vl(0, 0, 128, C(St[3]));
      p.vl(47, 0, 128, C(St[0]));
    },
    { face: 1 },
  );
  prop(
    'niche',
    24,
    32,
    (p) => {
      p.disc(12, 10, 10, 9, C(0x1c1632));
      p.rect(2, 10, 21, 20, C(0x1c1632));
      p.ring(12, 10, 10, 1, C(St[3]));
      p.vl(1, 10, 20, C(St[3]));
      p.vl(23, 10, 20, C(St[1]));
      p.poly([7, 30, 17, 30, 15, 14, 9, 14], C(St[2]));
      p.vl(8, 19, 11, C(St[3]));
      p.vl(9, 15, 4, C(St[3]));
      p.disc(12, 11, 3.4, 3.4, C(St[3]));
      p.hl(10, 9, 3, C(St[4]));
      p.set(11, 11, C(St[1]));
      p.set(13, 11, C(St[1]));
      p.poly([8, 16, 16, 16, 14, 20, 10, 20], C(0xa8323e));
      p.hl(9, 16, 7, C(0xd6504c));
      for (const x of [4, 19]) {
        p.rect(x, 27, 2, 3, C(St[4]));
        p.set(x, 26, glow(Am[2]));
        p.set(x + 1, 26, glow(Am[1]));
        p.set(x, 25, glow(Am[3]));
      }
      /* somebody still brings candles: a shrine in the wall, not a door */ p.hl(0, 30, 24, C(St[4]));
      p.hl(0, 31, 24, C(St[1]));
    },
    { face: 1 },
  );
  prop(
    'pipe',
    14,
    128,
    (p) => {
      cyl(p, 3, 0, 8, 128, Mt);
      for (let y = 10; y < 128; y += 40) {
        p.rect(1, y, 12, 5, C(Mt[2]));
        p.hl(1, y, 12, C(Mt[4]));
        p.hl(1, y + 4, 12, C(Mt[0]));
      }
      for (let y = 0; y < 128; y++) if (hash(y, 3) < 0.2) p.set(4 + ((hash(y, 5) * 6) | 0), y, C(0x8a5a58));
    },
    { face: 1 },
  );
  prop(
    'drip',
    20,
    56,
    (p) => {
      const r = new RNG(12);
      for (let i = 0; i < 12; i++) p.vl(r.i(1, 18), 0, r.i(10, 54), C(r.pick([0x37325a, 0x403b60])));
    },
    { face: 1 },
  );
  prop(
    'arch',
    96,
    64,
    (p) => {
      // arch filling between aqueduct piers: opaque where stone
      p.each((x, y) => {
        const d = Math.hypot((x - 47.5) / 47.5, (y - 64) / 58);
        return d > 1
          ? C(
              d < 1.06
                ? St[3]
                : d < 1.1
                  ? St[0]
                  : ((y >> 3) + ((x + ((y >> 3) & 1) * 8) >> 4)) % 3
                    ? 0x565174
                    : 0x4c4769,
            )
          : 0;
      });
    },
    { face: 1 },
  );
  prop(
    'ladder',
    16,
    16,
    (p) => {
      for (const x of [2, 12]) {
        p.vl(x, 0, 16, C(Wd[4]));
        p.vl(x + 1, 0, 16, C(Wd[2]));
      }
      for (const y of [2, 7, 12]) {
        p.hl(3, y, 10, C(Wd[3]));
        p.hl(3, y + 1, 10, C(Wd[1]));
      }
    },
    { face: 1 },
  );
  prop(
    'ladder_m',
    16,
    16,
    (p) => {
      for (const x of [2, 12]) {
        p.vl(x, 0, 16, C(Mt[4]));
        p.vl(x + 1, 0, 16, C(Mt[1]));
      }
      for (const y of [2, 7, 12]) {
        p.hl(3, y, 10, C(Mt[3]));
        p.hl(3, y + 1, 10, C(Mt[1]));
      }
    },
    { face: 1 },
  );
  prop(
    'ladder_roll',
    16,
    20,
    (p) => {
      for (let y = 1; y < 18; y += 4) {
        p.rect(1, y, 14, 3, C(Wd[3]));
        p.hl(1, y, 14, C(Wd[4]));
        p.hl(1, y + 2, 14, C(Wd[1]));
      }
      p.vl(3, 0, 19, C(Wd[0]));
      p.vl(12, 0, 19, C(Wd[0]));
    },
    { face: 1 },
  );
  prop(
    'gateL',
    40,
    80,
    (p) => {
      p.rect(0, 0, 40, 80, C(Wd[1]));
      for (let x = 0; x < 40; x += 8) {
        p.rect(x, 0, 7, 80, C(Wd[2]));
        p.vl(x, 0, 80, C(Wd[3]));
        p.vl(x + 7, 0, 80, C(Wd[0]));
      }
      for (const y of [4, 36, 68]) {
        p.rect(0, y, 40, 7, C(Mt[1]));
        p.hl(0, y, 40, C(Mt[3]));
        p.hl(0, y + 6, 40, C(Mt[0]));
        for (let x = 3; x < 40; x += 8) {
          p.disc(x, y + 3, 1.6, 1.6, C(Mt[3]));
        }
      }
      p.vl(39, 0, 80, C(Wd[0]));
      p.ring(40, 50, 12, 2, C(0xb08a5a));
      p.ring(40, 50, 8, 1, C(0x7c5c4a));
    },
    { face: 1 },
  );
  prop(
    'gateR',
    40,
    80,
    (p) => {
      p.rect(0, 0, 40, 80, C(Wd[1]));
      for (let x = 0; x < 40; x += 8) {
        p.rect(x, 0, 7, 80, C(Wd[2]));
        p.vl(x, 0, 80, C(Wd[3]));
        p.vl(x + 7, 0, 80, C(Wd[0]));
      }
      for (const y of [4, 36, 68]) {
        p.rect(0, y, 40, 7, C(Mt[1]));
        p.hl(0, y, 40, C(Mt[3]));
        p.hl(0, y + 6, 40, C(Mt[0]));
        for (let x = 4; x < 40; x += 8) {
          p.disc(x, y + 3, 1.6, 1.6, C(Mt[3]));
        }
      }
      p.vl(0, 0, 80, C(Wd[3]));
      p.ring(-1, 50, 12, 2, C(0xb08a5a));
      p.ring(-1, 50, 8, 1, C(0x7c5c4a));
    },
    { face: 1 },
  );
  prop(
    'face_giant',
    128,
    112,
    (p) => {
      // a sleeping stone giant; its open mouth is the way in
      const R = [0x142433, 0x24424f, 0x3a6470, 0x5f8f90, 0xa5cbb8],
        S5 = (a, b, v) => {
          const t = clamp((v - a) / (b - a), 0, 1);
          return t * t * (3 - 2 * t);
        },
        g = (v, s) => Math.exp(-(v / s) * (v / s));
      const mouth = (x, y) => Math.max(Math.abs(x) - 15.5, y < 94 ? Math.hypot(x, (y - 94) * 1.5) - 15.5 : -99);
      const H = (x, y) => {
        x -= 63.5;
        const a = Math.abs(x),
          e = 1 - (x / 59) ** 2 - ((y - 58) / 62) ** 2;
        if (e <= 0) return 0;
        let h = 46 * Math.sqrt(e);
        h += 15 * g(x, 4.5 + Math.max(0, y - 44) * 0.16) * S5(34, 70, y) * (1 - S5(73, 79, y));
        h += 6.5 * g(y - (41 - 5 * Math.sin(Math.min(1, a / 46) * 3.1)), 3.4) * S5(5, 12, a) * (1 - S5(42, 52, a));
        h += 8 * g(a - 26, 13) * g(y - 53, 5.5);
        h -= 5 * g(a - 26, 15) * g(y - 61, 2.4);
        h += 5 * g(a - 34, 11) * g(y - 78, 11);
        const m = mouth(x, y);
        h += 7 * g(m - 4, 3);
        return h;
      };
      p.each((x, y) => {
        const X = x - 63.5,
          a = Math.abs(X),
          e = 1 - (X / 59) ** 2 - ((y - 58) / 62) ** 2;
        const ear = a > 55 && a < 63 && y > 38 && y < 98;
        if (e <= 0 && !ear) return 0;
        const m = mouth(X, y);
        if (m < 0) return 0;
        if (m < 1.2) return C(R[0]);
        if (ear && e <= 0) return C(a > 61 || y < 40 || y > 95 ? R[0] : a > 58 ? R[X < 0 ? 2 : 1] : R[1]);
        const hx = (H(x + 1, y) - H(x - 1, y)) / 2,
          hy = (H(x, y + 1) - H(x, y - 1)) / 2,
          d = (hx * 0.5 + hy * 0.66 + 0.56) / Math.sqrt(1 + hx * hx + hy * hy) + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.05;
        return C(d < 0.1 ? R[0] : d < 0.34 ? R[1] : d < 0.62 ? R[2] : d < 0.84 ? R[3] : R[4]);
      });
      for (const s of [-1, 1])
        for (let i = -15; i <= 15; i++) {
          const x = 63.5 + s * 26 + i,
            y = 58 + Math.round(3.4 * (1 - (i / 15) ** 2));
          p.set(x, y, C(R[0]));
          p.set(x, y + 1, C(R[1]));
          if (i % 5 === 0) p.set(x, y + 2, C(R[0]));
        }
      for (let i = 0; i < 6; i++) {
        const x = 51 + i * 4.4;
        if (i !== 3) p.rect(x, 84 + Math.abs(i - 2.6) * 1.3, 3, 5, C(i < 3 ? R[4] : R[3]));
      } // teeth, one missing
      p.disc(63, 24, 4, 4, C(R[0]));
      p.disc(63, 24, 2.6, 2.6, half(0x2c7a88));
      p.set(62, 23, half(0x6ff0ec));
      const r = new RNG(14);
      for (let i = 0; i < 5; i++) crack(p, r, r.i(24, 104), r.i(6, 70), r.i(16, 40), C(R[0]), C(R[3]));
      for (let x = 4; x < 124; x++) {
        if (p.get(x, 21)) {
          p.mix(x, 21, 0xdcf6e6, 0.5);
          if (hash(x, 2) < 0.5) p.mix(x, 22, 0xdcf6e6, 0.25);
        }
      }
      for (let i = 0; i < 46; i++) {
        const x = r.i(6, 121),
          l = r.i(4, 26);
        for (let y = 22; y < 22 + l; y++) if (p.get(x, y)) p.set(x, y, C(y > 18 + l ? Tl[2] : Tl[1]));
      }
    },
    { face: 1 },
  );

  const buildProps = (atlas) => {
    for (const n in DEF) {
      const d = DEF[n];
      let p = new Pix(d.w, d.h);
      d.f(p);
      const m = d.o.sw ? d.o.sw * 2 : 0;
      if (m) {
        const q = new Pix(d.w + m * 2, d.h);
        for (let y = 0; y < d.h; y++) q.d.set(p.d.subarray(y * d.w, (y + 1) * d.w), y * q.w + m);
        p = q;
      }
      atlas.add(n, p, {
        pad: m,
        sw: d.o.sw || 0,
        ax: d.o.ax ?? d.w >> 1,
        ay: d.o.ay ?? d.h,
        sway: d.o.sway || 0,
        floor: d.o.floor,
        face: d.o.face,
      });
    }
  };
  Z.buildProps = buildProps;
  Z.PROPDEF = DEF;
  void clamp;
  void Mg;
  void mixHex;
})();
