'use strict';
// Characters are drawn live, every frame, as small 3-D rigs flattened to pixels: any facing, any pose.
(() => {
  const { Pix, col, glow, half, clamp, lerp, sat, hash, RAMPS, easeOut, smooth } = Z;
  const { St, Wd, Bn, Am, Cy, Mg, Mt } = RAMPS;
  const OUT = col(0x120d20);
  const g3 = (a) => a.map(glow),
    c3 = (a) => a.map((h) => col(h));

  class CPix extends Pix {
    // clipped writes into one cell of the live page
    constructor(w, h) {
      super(w, h);
      this.a = 0;
      this.b = 0;
      this.c = w;
      this.e = h;
    }
    set(x, y, c) {
      x = Math.floor(x + this.ox);
      y = Math.floor(y + this.oy);
      if (x >= this.a && y >= this.b && x < this.c && y < this.e) this.d[y * this.w + x] = c;
    }
    get(x, y) {
      x = Math.floor(x + this.ox);
      y = Math.floor(y + this.oy);
      return x >= this.a && y >= this.b && x < this.c && y < this.e ? this.d[y * this.w + x] : 0;
    }
    rect(x, y, w, h, c) {
      x = Math.floor(x + this.ox);
      y = Math.floor(y + this.oy);
      const d = this.d,
        W = this.w,
        x0 = Math.max(this.a, x),
        x1 = Math.min(this.c, x + Math.ceil(w)),
        y1 = Math.min(this.e, y + Math.ceil(h));
      for (let j = Math.max(this.b, y); j < y1; j++) for (let i = j * W + x0, e = j * W + x1; i < e; i++) d[i] = c;
    }
    hl(x, y, w, c) {
      this.rect(x, y, w, 1, c);
    }
    vl(x, y, h, c) {
      this.rect(x, y, 1, h, c);
    }
    poly(p, c) {
      const n = p.length,
        d = this.d;
      let y0 = 1e9,
        y1 = -1e9;
      for (let i = 1; i < n; i += 2) {
        if (p[i] < y0) y0 = p[i];
        if (p[i] > y1) y1 = p[i];
      }
      const yb = Math.min(y1, this.e - 1 - this.oy);
      for (let y = Math.max(Math.floor(y0), this.b - this.oy); y <= yb; y++) {
        const yy = y + 0.5;
        let m = 0;
        for (let i = 0; i < n; i += 2) {
          const j = i + 2 < n ? i + 2 : 0,
            ay = p[i + 1],
            by = p[j + 1];
          if (ay <= yy !== by <= yy) {
            const v = p[i] + ((yy - ay) / (by - ay)) * (p[j] - p[i]);
            let k = m++;
            while (k > 0 && XS[k - 1] > v) {
              XS[k] = XS[k - 1];
              k--;
            }
            XS[k] = v;
          }
        }
        const r = (y + this.oy) * this.w + this.ox;
        for (let i = 0; i + 1 < m; i += 2)
          for (
            let x = Math.max(Math.round(XS[i]), this.a - this.ox),
              e = Math.min(Math.round(XS[i + 1]), this.c - this.ox);
            x < e;
            x++
          )
            d[r + x] = c;
      }
    }
  }
  const XS = new Float64Array(64),
    OL = new Int32Array(236 * 210);
  class Stage {
    // shelf allocator, reset every frame
    constructor(w = 1024, h = 512) {
      this.p = new CPix(w, h);
      this.reset();
    }
    reset() {
      this.x = 0;
      this.y = 0;
      this.rh = 0;
    }
    cell(w, h, ax, ay) {
      const p = this.p;
      if (this.x + w > p.w) {
        this.x = 0;
        this.y += this.rh;
        this.rh = 0;
      }
      if (this.y + h > p.h) return null;
      const x = this.x,
        y = this.y;
      this.x += w;
      this.rh = Math.max(this.rh, h);
      for (let j = 0; j < h; j++) p.d.fill(0, (y + j) * p.w + x, (y + j) * p.w + x + w);
      p.a = x;
      p.b = y;
      p.c = x + w;
      p.e = y + h;
      p.ox = x + ax;
      p.oy = y + ay;
      return { u: x, v: y, w, h, ox: -ax, oy: -ay };
    }
    get rows() {
      return this.y + this.rh;
    }
    outline(c, rim = 0) {
      const p = this.p,
        W = p.w,
        d = p.d;
      const o = OL;
      let n = 0;
      for (let y = p.b; y < p.e; y++)
        for (let x = p.a; x < p.c; x++) {
          const i = y * W + x;
          if (d[i]) continue;
          if ((x > p.a && d[i - 1]) || (x < p.c - 1 && d[i + 1]) || (y > p.b && d[i - W]) || (y < p.e - 1 && d[i + W]))
            o[n++] = i;
        }
      for (let k = 0; k < n; k++) d[o[k]] = c;
      if (rim)
        for (let k = 0, i; k < n; k++)
          if (
            ((i = o[k]),
            (d[i + W] && d[i + W] !== c && d[i + W] !== rim) || (d[i + 1] && d[i + 1] !== c && d[i + 1] !== rim))
          )
            d[i] = rim;
    }
  }
  class Rig {
    constructor(p, a) {
      this.p = p;
      this.c = Math.cos(a);
      this.s = Math.sin(a);
      this.L = [];
    }
    pt(f, r, u) {
      const x = f * this.c - r * this.s,
        y = f * this.s + r * this.c;
      return [x, y - u, y + u * 0.6];
    }
    ball(f, r, u, R, C, o = 0) {
      const [x, y, d] = this.pt(f, r, u);
      this.L.push([d + o, () => ball(this.p, x, y, R, C)]);
      return this;
    }
    seg(a, b, C, w = 1, o = 0) {
      const A = this.pt(...a),
        B = this.pt(...b);
      this.L.push([(A[2] + B[2]) / 2 + o, () => this.p.line(A[0], A[1], B[0], B[1], C, w)]);
      return this;
    }
    add(d, f) {
      this.L.push([d, f]);
      return this;
    }
    draw() {
      this.L.sort((a, b) => a[0] - b[0]);
      for (const l of this.L) l[1]();
    }
  }
  const ball = (p, x, y, R, C) => {
    // C: [deep, dark, mid, light, hi]
    const ry = R,
      X = Math.floor(x + p.ox),
      Y = Math.floor(y + p.oy),
      d = p.d;
    for (let j = Math.max(Math.ceil(-ry), p.b - Y); j <= ry && Y + j < p.e; j++) {
      const w = R * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)),
        r = (Y + j) * p.w + X;
      for (let i = Math.max(Math.ceil(-w), p.a - X), e = Math.min(w, p.c - 1 - X); i <= e; i++) {
        const k = (-i * 0.55 - j * 0.83) / R;
        d[r + i] = k > 0.62 && R > 2.4 ? C[4] : k > 0.15 ? C[3] : k > -0.35 ? C[2] : k > -0.75 ? C[1] : C[0];
      }
    }
  };
  // robe: stack of rows from hem to neck, shaded left to right
  const robe = (p, x0, yh, wh, x1, yn, wn, C, o = {}) => {
    const n = yh - yn;
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        cx = lerp(x0, x1, t),
        w = lerp(wh, wn, Math.pow(t, o.pow || 0.8));
      const y = yh - j,
        Y = Math.floor(y + p.oy);
      if (Y < p.b || Y >= p.e) continue;
      const r = Y * p.w + p.ox,
        fd = o.fold && t < 0.75,
        rc = Math.round(cx);
      for (
        let i = Math.max(Math.round(cx - w), p.a - p.ox), e = Math.min(Math.round(cx + w), p.c - 1 - p.ox);
        i <= e;
        i++
      ) {
        const k = (i - cx) / (w + 0.01);
        if (o.rag && j < 3 && hash(i + (o.seed || 0), j, 5) < 0.28 - j * 0.08) continue;
        let c = k < -0.55 ? C[3] : k < 0.15 ? C[2] : k < 0.65 ? C[1] : C[0];
        if (fd && (i - rc + 40) % o.fold === 0) c = C[k < 0.2 ? 1 : 0];
        p.d[r + i] = c;
      }
    }
  };
  const legs = (p, R, ph, amp, C, hip = 6, w = 2) => {
    for (const s of [-1, 1]) {
      const sw = Math.sin(ph + (s > 0 ? Math.PI : 0)),
        lift = Math.max(0, Math.cos(ph + (s > 0 ? Math.PI : 0))) * amp;
      const [hx, hy] = R.pt(0, s * 1.8, hip),
        [fx, fy] = R.pt(sw * 3.6 * amp, s * 1.8, lift * 2.2);
      p.line(hx, hy, fx, fy, C[s > 0 ? 1 : 2], w);
      const X = fx + Math.sign(R.c || 0.1) * (Math.abs(R.c) > 0.4 ? 1 : 0);
      p.set(X, fy, C[0]);
      if (C.foot) {
        p.rect(X - 1, fy - (C.iron ? 0 : 1), C.iron ? 3 : 2, 1, C.foot);
        if (C.iron) {
          p.set(X - 1, fy + 1, C.iron);
          p.set(X + 1, fy + 1, C.iron);
        }
      }
    }
  };

  const PUP = {};
  // ---------------------------------------------------------------- the lamplighter
  const HAT = c3([0x74523e, 0xab8458, 0xd8b680, 0xf2dda8, 0xfff6d8]),
    CLK = c3([0x0c1a3c, 0x13305e, 0x1c4a86, 0x2c6eb0, 0x7cc4dc]),
    SCF = [col(0x9c2436), col(0xe2483c), col(0xff8a5a)],
    LEG = c3([0x17132a, 0x2a2442, 0x3a3458]);
  const TABI = Object.assign(LEG.slice(), { foot: col(0xe8e2f0) }),
    GETA = Object.assign(LEG.slice(), { foot: col(0xb6b0c6), iron: col(0x5a5474) });
  PUP.player = (p, s) => {
    const a = s.dir,
      R = new Rig(p, a),
      act = s.act,
      t = s.at || 0,
      fx = R.c,
      fy = R.s,
      H = s.has || {}; // what was found is worn
    let bob = 0,
      lean = 0,
      low = 0,
      amp = 0,
      hem = s.hem || [0, 0];
    const dn = s.down ?? -1;
    if (dn > 0.16 && dn < 0.62) return lying(p, s, fx, H);
    if (act === 'idle') bob = Math.sin(s.time * 2.4) > 0.3 ? 1 : 0;
    if (act === 'run') {
      amp = 1.1;
      const q = Math.abs(Math.sin(s.ph));
      bob = q > 0.8 ? 2 : q > 0.35 ? 1 : 0;
      lean = 2;
      hem = [hem[0] + Math.round(Math.sin(s.ph) * 1.6), hem[1]];
    }
    if (act === 'dash') {
      lean = s.back ? -4 : 5;
      low = 3;
      amp = 1.2;
    }
    if (act === 'atk' || act === 'thrust' || act === 'heavy') {
      const q = s.sw || 0;
      lean = q < 0 ? -2.4 : q < 0.07 ? 5 : Math.max(1.2, 5 - (q - 0.07) * 24);
      low = q < 0 ? 1 : q < 0.1 ? 3 : 2;
      amp = q < 0 ? 0.4 : 0.9;
    }
    if (act === 'charge') {
      const q = s.chg || 0;
      lean = -1.6 - 1.4 * q;
      low = 2 + Math.round(q * 1.5);
      if (q > 0.75 && q < 1) lean += (s.time * 40) & 1 ? 1 : -1;
    }
    if (act === 'heal') {
      low = 1 + Math.round(3 * smooth(0, 0.3, t) * (1 - smooth(0.62, 0.8, t)));
    }
    if (act === 'hurt') {
      lean = -3;
      low = 1;
      if (dn >= 0) {
        lean = dn < 0.3 ? -5.5 : (3 * (1 - dn)) / 0.38;
        low = dn < 0.3 ? 4 : (9 * (1 - dn)) / 0.38;
      }
    }
    if (act === 'rest' || act === 'home') {
      low = 6;
    }
    if (act === 'die') {
      low = Math.min(11, t * 16);
      lean = 3 * t;
    }
    if (act === 'fall' || act === 'plunge') {
      bob = 0;
      amp = 0.5;
    }
    if (act === 'kick') {
      lean = -2;
    }
    const bx = fx * lean * 0.8,
      by = fy * lean * 0.5,
      hipY = -6 + low;
    // legs
    if (act !== 'rest' && act !== 'home' && !(act === 'die' && t > 0.5)) {
      const ph =
        act === 'run'
          ? s.ph
          : act === 'fall'
            ? 1.1
            : act === 'dash'
              ? 1.4
              : act === 'atk' || act === 'heavy' || act === 'thrust'
                ? 1.3
                : act === 'climb'
                  ? s.ph
                  : 0;
      if (act === 'climb') {
        for (const q of [-1, 1]) p.line(q * 2, -7, q * 2, -2 - Math.max(0, Math.sin(ph) * q) * 4, LEG[1], 2);
      } else if (act === 'kick') {
        const k = t < 0.4 ? t / 0.4 : 1 - (t - 0.4) / 0.6;
        p.line(-1, -6, -1, 0, LEG[1], 2);
        const [kx, ky] = R.pt(2 + k * 8, 1, 6);
        p.line(1, -7, kx, ky, LEG[2], 2);
      } else legs(p, R, ph, amp, H.geta ? GETA : H.tabi ? TABI : LEG, 6 - low * 0.6);
    }
    const back = fy < -0.25; // seen from behind
    const lampSide = 1,
      held =
        (!s.mask && !act) ||
        (!s.mask && act === 'idle') ||
        (!s.mask && act === 'run') ||
        act === 'fall' ||
        act === 'kick' ||
        act === 'heal' ||
        act === 'light' ||
        act === 'hurt',
      up = act === 'light' ? smooth(0, 0.4, t) * (1 - smooth(0.78, 1, t)) : 0,
      sw = held ? Math.round(Math.sin((s.ph || 0) + s.time * 2.2) * (act === 'run' ? 1.2 : 0.6)) : 0;
    const vx = Math.abs(fx) < 0.3 ? (fy > 0 ? -1 : 1) : Math.sign(fx),
      diag = Math.abs(fy) > 0.55;
    const [lx, ly] = !held
      ? R.pt(1.5, 5.2 * lampSide, 7 - low * 0.6)
      : diag
        ? [vx * (fy > 0 ? 9 : 10) - vx * up * 3, (fy > 0 ? -4 : -7) + low * 0.6 - up * 15]
        : [vx * 10 + vx * up * 2, -6.5 + low * 0.6 - up * 14];
    const drawLamp = () => {
      const gl = s.lampOut || s.mask ? c3([0x40344a, 0x5a4a5c, 0x7c6a74]) : g3([Am[1], Am[2], Am[3]]);
      const q = Math.round(Math.sin((s.ph || 0) * 1) * amp);
      if (held) {
        const ax = vx * 3.4,
          ay = -9.5 + low * 0.6,
          tx = lx,
          ty = ly - 7 + bob;
        p.line(bx, -11 + low + bob, ax, ay + bob, CLK[2], 2);
        p.line(ax, ay + bob, tx, ty, HAT[1], 1);
        p.set(tx, ty, HAT[3]);
        p.vl(tx, ty + 1, 3, OUT);
        p.rect(ax - 1, ay - 1 + bob, 2, 2, HAT[2]);
      }
      const L0 = held ? sw : 0;
      p.rect(lx - 2 + L0, ly - 2 + bob, 4, 5, gl[0]);
      p.rect(lx - 1 + L0, ly - 1 + bob, 2, 3, gl[2]);
      p.hl(lx - 2 + L0, ly - 3 + bob, 4, OUT);
      p.hl(lx - 2 + L0, ly + 3 + bob, 4, OUT);
      void q;
    };
    const scarf = () => {
      if (!s.scarf) return;
      const n = s.scarf.length;
      for (let i = n - 1; i > 0; i--) {
        const A = s.scarf[i],
          B = s.scarf[i - 1],
          w = i < n * 0.35 ? 3 : i < n * 0.75 ? 3 : 2;
        p.line(A[0], A[1], B[0], B[1], i % 5 === 4 ? SCF[0] : i < 3 ? SCF[1] : SCF[1], w);
      }
      for (let i = n - 1; i > 0; i--) {
        const A = s.scarf[i],
          B = s.scarf[i - 1];
        p.line(A[0], A[1] - 1, B[0], B[1] - 1, i % 5 === 4 ? SCF[1] : SCF[2], 1);
      }
    };
    const lampFront = Math.sin(a) * 0 + (R.pt(0, 1, 0)[1] > -0.2);
    if (!lampFront) drawLamp();
    if (!back) scarf();
    // cloak
    const hx = hem[0],
      hy = hem[1];
    const yH = Math.round(-3 + low * 0.55 + Math.max(-1, Math.min(1, hy)) + bob * 0),
      yN = Math.round(-15 + low + bob),
      wide = act === 'rest' || act === 'home' ? 7.5 : act === 'dash' ? 5 : 5.4;
    robe(p, hx, yH, wide, bx, yN + by, 2.8, CLK, { pow: 0.75, fold: 4 });
    p.hl(Math.round(hx - wide), yH, Math.round(wide * 2 + 1), CLK[4]);
    if (!back) {
      p.vl(Math.round(bx + fx * 1.5), yN + 4, Math.max(1, yH - yN - 5), CLK[0]);
    }
    if (act !== 'rest' && act !== 'die') {
      const wY = Math.round(yH - 5),
        sx = fx > 0.2 ? -1 : 1;
      if (s.doll) {
        const X = Math.round(hx + sx * 4),
          q = Math.round(Math.sin(s.time * 3 + (s.ph || 0)) * 0.6);
        p.rect(X - 1 + q, wY, 3, 1, HAT[2]);
        p.rect(X + q, wY - 1, 1, 4, HAT[3]);
        p.set(X + q, wY + 1, SCF[1]);
      }
      if (H.chime) {
        const X = Math.round(hx - sx * 4),
          q = Math.round(Math.sin(s.time * 4 + 1 + (s.ph || 0)) * 0.6);
        p.rect(X + q, wY + 1, 2, 2, glow(Am[2]));
        p.set(X + q, wY, SCF[1]);
      }
    }
    if (lampFront) drawLamp();
    if (back) scarf();
    // collar
    p.rect(bx - 3, yN + by - 1, 7, 3, SCF[1]);
    p.hl(bx - 3, yN + by - 1, 7, SCF[2]);
    p.hl(bx - 2, yN + by + 1, 5, SCF[0]);
    // head
    const hX = Math.round(bx * 1.25),
      hY = Math.round(yN - 3 + by);
    if (!back) {
      p.rect(hX - 3, hY - 2, 7, 5, col(0x1f1428));
      p.rect(hX - 2 + (fx > 0.3 ? 1 : fx < -0.3 ? -1 : 0), hY, 5, 2, col(0x6a4448));
      const ex = Math.round(fx * 2.2),
        e = s.blink ? col(0x8a6a68) : glow(0xfff6da);
      if (Math.abs(fx) < 0.85) {
        p.set(hX + ex - 1, hY, e);
        p.set(hX + ex + 1 + (Math.abs(fx) < 0.3 ? 0 : 0), hY, e);
      } else p.set(hX + ex, hY, e);
    }
    if (s.mask) {
      lantern(p, hX, hY + 4, 11, 11, 0.86 + Math.sin(s.time * 7) * 0.06);
      slit(p, hX, hY - 1, fx, fy, 11, 1);
      p.poly([hX - fx * 5 - 5, yN + 4, hX - fx * 5 + 4, yN + 4, hX - fx * 5, yN - 1], HAT[1]);
      return;
    } // one of them now; the hat hangs on the back
    // hat: rim ellipse then cone
    const tilt = fx * 0.9 + bx * 0.2,
      rx = 8,
      ry = 3.4,
      cY = hY - 4;
    for (let j = -3; j <= 3; j++) {
      const w = rx * Math.sqrt(1 - (j / ry) ** 2 * 0.82);
      for (let i = Math.round(-w); i <= Math.round(w); i++)
        p.set(hX + i, cY + j, j > 1 ? HAT[1] : i < -3 ? HAT[3] : i > 4 ? HAT[1] : HAT[2]);
    }
    for (let j = 0; j <= 6; j++) {
      const w = lerp(6.4, 0.6, j / 6);
      const cx = hX - tilt * j * 0.12;
      for (let i = Math.round(cx - w); i <= Math.round(cx + w); i++) {
        const k = (i - cx) / (w + 0.3);
        p.set(i, cY - 1 - j, k < -0.45 ? HAT[4] : k < 0.15 ? HAT[3] : k < 0.6 ? HAT[2] : HAT[1]);
      }
    }
    p.set(hX - 5, cY + 1, HAT[1]);
    p.set(hX - 1, cY - 2, HAT[1]);
    p.set(hX + 3, cY, HAT[0]);
    p.set(hX - 3, cY - 1, HAT[2]);
    if (H.feather) {
      const q = fx > 0.15 ? -1 : 1,
        lift = Math.max(-1, Math.min(1, -(s.vz || 0) / 9)),
        x0 = hX + q * 4,
        y0 = cY - 1,
        x1 = x0 + q * (5 - lift * 2) + Math.sin(s.time * 3.1) * 0.8,
        y1 = y0 - 7 - lift * 4;
      p.line(x0, y0, x1, y1, col(0x2f6fb4), 2);
      p.line(x0, y0, x1, y1, half(0xfff6da), 1);
      p.rect(x1 - (q < 0 ? 1 : 0), y1 - 1, 2, 2, glow(Am[2]));
    }
    // sword and arm
    const B0 = glow(0xffffff),
      B1 = glow(Cy[2]),
      B2 = glow(Cy[1]);
    const blade = (az, el, len, hf = 3, hu = 9, c0 = B0, c1 = B1) => {
      if (H.pole) {
        len += 3;
        hf += 3;
      }
      const ca = Math.cos(az),
        sa = Math.sin(az),
        ce = Math.cos(el),
        se = Math.sin(el);
      const h = [ca * hf + bx, sa * hf - hu + low + by],
        q = [h[0] + ca * ce * len, h[1] + sa * ce * len - se * len];
      p.line(bx, -11 + low + by, h[0], h[1], CLK[2], 2);
      p.line(h[0], h[1], q[0], q[1], c1, 2);
      p.line(h[0], h[1], q[0], q[1], c0, 1);
      p.rect(h[0] - 1, h[1] - 1, 2, 2, HAT[2]);
      return q;
    };
    if (act === 'atk' || act === 'heavy')
      blade(
        a + (s.blade || 0),
        (s.sw || 0) < 0 ? 0.5 : 0.08,
        act === 'heavy' ? 18 : 15,
        4,
        8,
        B0,
        s.amber ? glow(Am[2]) : B1,
      );
    else if (act === 'charge') {
      const f = s.chg || 0;
      blade(a - 2.5 - 0.5 * f, 0.35 + 0.25 * f, 15 + f * 2, 2, 9, B0, f >= 1 ? glow(Am[2]) : B1);
    } else if (act === 'thrust') blade(a, 0.04, t < 0.75 ? 18 : 12, 6, 8, B0, s.amber ? glow(Am[2]) : B1);
    else if (act === 'plunge') {
      p.line(bx, -10, bx, 5, B1, 3);
      p.line(bx, -10, bx, 6, B0, 1);
      p.rect(bx - 3, -11, 7, 2, HAT[2]);
    } else if (act === 'shoot') {
      const [ax, ay] = R.pt(8, 1, 10);
      p.line(bx, -11, ax, ay, CLK[2], 2);
      p.rect(ax - 1, ay - 1, 3, 3, Mtl(3));
      const [mx, my] = R.pt(11, 1, 10);
      p.line(ax, ay, mx, my, Mtl(4), 1);
      p.set(mx, my, glow(Am[3]));
    } else if (act === 'heal') {
      const up = smooth(0, 0.35, t) * (1 - smooth(0.85, 1, t));
      const [ax, ay] = R.pt(3, 0, 9 + up * 7);
      p.line(bx, -10 + low, ax, ay, CLK[2], 2);
      p.rect(ax - 2, ay - 4, 5, 6, glow(Am[1]));
      p.rect(ax - 1, ay - 3, 3, 4, glow(Am[2]));
      p.set(ax, ay - 2, glow(Am[3]));
      p.rect(ax - 1, ay - 6, 3, 2, HAT[1]);
    } else if (act === 'home') {
      const [ax, ay] = R.pt(4.5, 0, 6),
        q = 1 + Math.round(1.5 * smooth(0.2, 1.4, t));
      p.line(bx, -8, ax, ay, CLK[3], 2);
      p.rect(ax - q, ay - q - 1, q * 2 + 1, q * 2 + 1, glow(Am[2]));
      p.rect(ax - q + 1, ay - q, q * 2 - 1, q * 2 - 1, glow(0xffffff));
    } else if (act !== 'die' && act !== 'climb' && act !== 'rest') {
      // sheathed on the back
      const A = R.pt(-2.5, -4, 13 - low),
        Bb = R.pt(-3.5, 5, 4 - low);
      if (back) {
        p.line(A[0], A[1], Bb[0], Bb[1], col(0x2a2240), 2);
        p.set(A[0], A[1], HAT[2]);
        p.set(A[0], A[1] - 1, B2);
      } else {
        const q = R.pt(-3, -6, 14 - low);
        p.line(q[0], q[1] + 3, q[0] + (fx > 0 ? -1 : 1), q[1], HAT[1], 1);
      }
    }
  };
  // on the ground: thrown on his back, the head away from whoever struck
  const lying = (p, s, fx, H) => {
    const d = fx < 0 ? -1 : 1;
    for (const y of [-2, 0]) {
      p.line(d * 3, y - 1, d * 9, y, LEG[1], 2);
      p.rect(d * 9, y - 1, 2, 2, LEG[0]);
    }
    if (s.scarf)
      for (let i = Math.min(5, s.scarf.length - 1); i > 0; i--)
        p.line(-d * (6 + i * 1.5), -3 + i * 0.8, -d * (4.5 + i * 1.5), -3 + (i - 1) * 0.8, SCF[i & 1], 2);
    for (let j = -6; j <= 1; j++) {
      const w = 6.6 * Math.sqrt(Math.max(0, 1 - ((j + 2.5) / 4.2) ** 2));
      for (let i = Math.round(-w); i <= Math.round(w); i++)
        p.set(i - d, j, j < -4 ? CLK[4] : j < -2 ? CLK[3] : j < 0 ? CLK[2] : CLK[1]);
    }
    p.hl(-d - 5, 1, 11, CLK[0]);
    p.line(d * 1, -1, d * 6, 2, CLK[2], 2);
    p.rect(-d * 8 - 2, -5, 5, 5, col(0x1f1428));
    p.rect(-d * 8 - 1, -4, 3, 2, col(0x6a4448));
    p.rect(-d * 5 - 1, -4, 2, 5, SCF[1]);
    for (let i = 0; i <= 7; i++) {
      const h = lerp(6.4, 0.6, i / 7),
        x = -d * (9 + i);
      for (let j = Math.round(-h); j <= Math.round(h); j++)
        p.set(x, j - 2, j < -h * 0.3 ? HAT[4] : j < h * 0.3 ? HAT[3] : j < h * 0.7 ? HAT[2] : HAT[1]);
    }
    const lx = d * 6,
      ly = 5;
    p.rect(lx - 2, ly - 2, 5, 4, glow(Am[1]));
    p.rect(lx - 1, ly - 1, 3, 2, glow(Am[3]));
    p.vl(lx + d * 3, ly - 2, 4, OUT);
    void H;
  };
  const Mtl = (i) => col(Mt[i]);

  // ---------------------------------------------------------------- lantern heads
  const PAPER = c3([0x2c2236, 0x4c3e52, 0x6e5c6c, 0x8f7c86, 0xb7a4a6]);
  const lantern = (p, x, y, w, h, lit, o = {}) => {
    // centre-bottom anchored paper lantern. lit 0..1, 2 = white flash
    if (lit > 1.5) {
      w += 2;
      h += 1;
    }
    const hot = lit > 0.02,
      W = w / 2;
    for (let j = 0; j < h; j++) {
      const t = (j + 0.5) / h,
        b = o.box ? 1 : o.round ? Math.sqrt(1 - (t * 2 - 1) ** 2 * 0.92) : 0.8 + 0.2 * Math.sin(t * Math.PI);
      const hw = W * b;
      for (let i = Math.round(-hw); i < Math.round(hw); i++) {
        const k = (i + 0.5) / hw;
        let c;
        if (hot) {
          const e = Math.hypot(k * 0.9, (t - 0.55) * 1.8);
          const v = lit * 1.02 - e;
          c =
            lit > 1.5
              ? glow(0xffffff)
              : v > 0.5
                ? glow(Mg[3])
                : v > 0.05
                  ? glow(Mg[2])
                  : v > -0.5
                    ? glow(Mg[1])
                    : half(Mg[0]);
        } else c = k < -0.5 ? PAPER[3] : k < 0.2 ? PAPER[2] : k < 0.7 ? PAPER[1] : PAPER[0];
        if (j % 3 === 2 && !o.box) c = hot ? half(lit > 0.6 ? 0xa81450 : Mg[0]) : PAPER[k < 0.2 ? 1 : 0];
        p.set(x + i, y - h + j, c);
      }
    }
    const cap = col(0x1c1228),
      cl = col(0x4c3444);
    p.hl(Math.round(x - W * 0.7), y - h - 1, Math.round(w * 0.7) + 1, cap);
    p.hl(Math.round(x - W * 0.7), y - h, Math.round(w * 0.7), cl);
    p.hl(Math.round(x - W * 0.7), y, Math.round(w * 0.7) + 1, cap);
    if (o.box) {
      p.vl(x - W, y - h, h, cap);
      p.vl(x + W - 1, y - h, h, cap);
      p.vl(x, y - h, h, hot ? half(Mg[0]) : cap);
    }
  };
  const slit = (p, x, y, fx, fy, w, hot) => {
    // torn face: only when facing us
    if (fy < -0.3) return;
    const c = col(0x150a1c),
      ex = Math.round(fx * w * 0.36);
    p.set(x + ex - 1 - (Math.abs(fx) < 0.5 ? 1 : 0), y - 2, c);
    if (Math.abs(fx) < 0.75) p.set(x + ex + 2, y - 2, c);
    for (let i = -1; i <= 2; i++) p.set(x + ex + i - (fx > 0.5 ? 1 : 0), y + (i & 1), c);
    void hot;
  };
  PUP.head = (p, s) => {
    // a lantern that came off: drawn upright or on its side
    const side = Math.abs(Math.sin(s.a)) > 0.7,
      box = s.k === 'shield',
      w = s.k === 'archer' ? 9 : s.k === 'thrower' ? 13 : 11,
      h = s.k === 'archer' ? 13 : 11;
    if (side) {
      for (let j = -5; j < 5; j++)
        for (let i = -6; i < 6; i++) {
          const e = Math.hypot(i / 6.5, j / 5.5);
          if (e > 1) continue;
          const hot = s.lit - e * 0.7;
          p.set(
            i,
            j,
            s.lit > 0.05
              ? hot > 0.5
                ? glow(Mg[3])
                : hot > 0.1
                  ? glow(Mg[2])
                  : half(Mg[0])
              : (i + 9) % 3 === 0
                ? PAPER[0]
                : j < -1
                  ? PAPER[3]
                  : j < 2
                    ? PAPER[2]
                    : PAPER[1],
          );
        }
      p.vl(-7, -3, 6, col(0x1c1228));
      p.vl(6, -3, 6, col(0x1c1228));
    } else lantern(p, 0, 5, w, h, s.lit, { box, round: s.k === 'thrower' });
  };
  const ROBE = {
    soldier: c3([0x1d1730, 0x322845, 0x4a3a5c, 0x695475, 0x8d7894]),
    shield: c3([0x1a1c34, 0x2b3150, 0x3e4a6c, 0x5a6c8c, 0x8398ae]),
    archer: c3([0x241630, 0x40243f, 0x5e3350, 0x824a62, 0xb06e74]),
    thrower: c3([0x2a1a20, 0x4a2f30, 0x6d4640, 0x936450, 0xc08e68]),
    watch: c3([0x14121f, 0x242236, 0x37364e, 0x565873, 0x9aa0b4]),
  };
  const steel = c3([0x3c3a50, 0x6b6a80, 0xa7a9b8, 0xdfe3ea]);
  const weapon = (R, az, el, len, o = {}) => {
    const p = R.p,
      ca = Math.cos(az),
      sa = Math.sin(az),
      ce = Math.cos(el),
      se = Math.sin(el),
      hf = o.hf ?? 5,
      hu = o.hu ?? 11;
    const h = [ca * hf + (o.bx || 0), sa * hf - hu + (o.by || 0)],
      q = [h[0] + ca * ce * len, h[1] + sa * ce * len - se * len];
    const d = sa * 6 + (se > 0.5 ? 4 : 0);
    R.add(d + (o.o || 0), () => {
      p.line(o.bx || 0, -(o.sh ?? 14), h[0], h[1], o.arm || col(0x4a3a5c), 2);
      if (o.pole) {
        const b = [h[0] - ca * ce * o.pole, h[1] - sa * ce * o.pole + se * o.pole];
        p.line(b[0], b[1], q[0], q[1], col(Wd[2]), 1);
        const m = [lerp(h[0], q[0], 0.62), lerp(h[1], q[1], 0.62)];
        p.line(m[0], m[1], q[0], q[1], o.hot ? glow(0xffffff) : steel[2], 2);
        p.line(m[0], m[1], q[0], q[1], o.hot ? glow(0xffffff) : steel[3], 1);
      } else {
        p.line(h[0], h[1], q[0], q[1], o.hot ? glow(Mg[3]) : steel[1], o.w || 2);
        p.line(h[0], h[1], q[0], q[1], o.hot ? glow(0xffffff) : steel[3], 1);
      }
    });
    return q;
  };

  // while the lantern is out the head hangs; it comes up as the light comes on
  const bowOf = (s) => (s.phase || s.stun ? 0 : clamp(1.15 - s.lit * 1.9, 0, 1));
  // ragged mantle over the shoulders: without it a husk is a post
  const mantle = (p, bx, y, w0, w1, h, C, seed) => {
    for (let j = 0; j < h; j++) {
      const t = j / (h - 1),
        w = lerp(w0, w1, Math.sqrt(t));
      for (let i = Math.round(bx - w); i <= Math.round(bx + w); i++) {
        const k = (i - bx) / (w + 0.01);
        if (j > h - 4 && hash(i + seed, j >> 1, 8) < (j - h + 4) * 0.24) continue;
        p.set(i, y + j, j === 0 ? C[4] : k < -0.5 ? C[4] : k < 0.1 ? C[3] : k < 0.6 ? C[2] : C[1]);
      }
    }
  };
  // common stance: s = {dir, ph, mv, lit, act, at (0..1 of the current phase), phase: 'wind'|'hit'|'rec', k (attack index), stun, time}
  const swing = (s, a, from, to) => {
    if (s.phase === 'wind') return a + from * easeOut(sat(s.at * 1.6));
    if (s.phase === 'hit') return a + lerp(from, to, easeOut(s.at));
    if (s.phase === 'rec') return a + lerp(to, 1.3, smooth(0.4, 1, s.at));
    return a + 1.3;
  };
  PUP.soldier = (p, s) => {
    const R = new Rig(p, s.dir),
      a = s.dir,
      fx = R.c,
      fy = R.s,
      act = s.phase;
    const lean =
      act === 'wind'
        ? -2.2 * sat(s.at * 2)
        : act === 'hit'
          ? 4.5
          : act === 'rec'
            ? 3 * (1 - s.at)
            : s.stun
              ? -3
              : s.mv * 1.4;
    const bob = s.mv > 0.1 ? (Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0) : Math.sin(s.time * 2 + s.seed) > 0.2 ? 1 : 0;
    const bx = fx * lean,
      by = fy * lean * 0.5;
    legs(p, R, s.ph, s.mv, c3([0x17102a, 0x2c2040, 0x3f3056]), 7, 2);
    robe(p, 0, -3, 5.6, bx, -17 + bob, 3, ROBE.soldier, { rag: 1, seed: (s.seed * 9) | 0, fold: 4 });
    p.hl(bx - 4, -8 + bob, 8, col(0x8d5a5c));
    p.hl(bx - 3, -7 + bob, 7, col(0x4c2f40));
    mantle(p, bx, -18 + bob, 3.4, 7.4, 9, ROBE.soldier, (s.seed * 40) | 0);
    const bow = bowOf(s);
    const el =
      act === 'wind' ? (s.k ? 0.75 : 1.0 * sat(s.at * 2.4)) : act === 'hit' ? 0.05 : act === 'rec' ? -0.1 : -0.75;
    const hot = act === 'wind' && s.at > 0.72;
    weapon(R, swing(s, a, s.k ? 1.9 : -2.0, s.k ? -1.2 : 1.2), el, act === 'wind' ? 19 : 16, {
      bx,
      by,
      hot,
      w: act === 'wind' ? 3 : 2,
      hu: act === 'wind' ? 14 : 9,
    });
    R.add(6, () => {
      const hx = Math.round(bx * 1.3 + fx * 3 * bow),
        hy = Math.round(-17 + bob + by + (fy > -0.3 ? 2.6 : 1) * bow);
      p.rect(hx - 1, hy - 1, 3, 2, OUT);
      lantern(p, hx, hy - 1, 11, 12, s.lit);
      slit(p, hx, hy - 6, fx, fy, 11, s.lit);
    });
    R.draw();
  };
  PUP.shield = (p, s) => {
    const R = new Rig(p, s.dir),
      a = s.dir,
      fx = R.c,
      fy = R.s,
      act = s.phase;
    const bash = act === 'wind' && !s.k ? sat(s.at * 3) : 0;
    const lean = act === 'wind' ? (s.k ? -3 : -7) * sat(s.at * 2.4) : act === 'hit' ? 6 : s.stun ? -4 : s.mv;
    const bob = s.mv > 0.1 ? (Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0) : Math.round(bash * 3);
    const bx = fx * lean,
      by = fy * lean * 0.5;
    legs(p, R, s.ph, s.mv, c3([0x141628, 0x252a44, 0x363e60]), 7, 2);
    robe(p, 0, -3, 6.6, bx, -18 + bob, 4, ROBE.shield, { fold: 5, seed: (s.seed * 7) | 0 });
    const bow = bowOf(s);
    R.add(5, () => {
      const hx = Math.round(bx * 1.2 + fx * 2.4 * bow),
        hy = Math.round(-18 + bob + by + 2 * bow);
      lantern(p, hx, hy, 12, 12, s.lit, { box: 1 });
      slit(p, hx, hy - 5, fx, fy, 11, s.lit);
    });
    const open = act === 'wind' && s.k === 1 ? 0.9 : act === 'hit' && s.k === 1 ? 1.1 : s.stun ? 1.2 : 0;
    const sa = a + open + (R.c > 0 ? 1 : -1) * 0.62 * Math.min(1, Math.abs(R.c) * 1.2) * (R.s > -0.4 ? 1 : 0),
      sf = 6 + (act === 'hit' && s.k === 0 ? 5 : 0) - bash * 7;
    const S = new Rig(p, sa + bash * 0.35);
    const dn = s.stun ? 5 : bash * 3;
    R.add(Math.sin(sa) * 8 + 1, () => {
      const q = [
        [1.5, -8, 21 - dn],
        [1.5, 8, 21 - dn],
        [1.5, 8, 2 - dn],
        [1.5, -8, 2 - dn],
      ].map(([f, r, u]) => S.pt(sf + f, r, u));
      const b = q.map((v) => [v[0] - S.c * 3, v[1] - S.s * 3]);
      const P = (l) => l.flatMap((v) => [v[0] + bx * 0.5, v[1]]);
      p.poly(P(b), col(Wd[1]));
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        p.poly(P([q[i], q[j], b[j], b[i]]), col(i === 0 ? Wd[3] : Wd[1]));
      }
      const front = fy > -0.35 || Math.abs(fx) > 0.5;
      p.poly(P(q), col(front ? Wd[2] : Wd[1]));
      const m = (u, v) => {
        const A = q[0],
          B = q[1],
          D = q[3];
        return [A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v + bx * 0.5, A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v];
      };
      const L = (u0, v0, u1, v1, c, w) => {
        const A = m(u0, v0),
          B = m(u1, v1);
        p.line(A[0], A[1], B[0], B[1], c, w);
      };
      L(0, 0, 1, 0, col(Wd[4]));
      L(0, 0, 0, 1, col(Wd[3]));
      L(1, 0, 1, 1, col(Wd[0]));
      L(0, 0.22, 1, 0.22, col(Mt[3]));
      L(0, 0.8, 1, 0.8, col(Mt[3]));
      L(0, 0.26, 1, 0.26, col(Mt[1]));
      L(0, 0.84, 1, 0.84, col(Mt[1]));
      if (Math.sin(sa) > 0.2) {
        const c = m(0.5, 0.52);
        p.ring(c[0], c[1], 3, 1, s.lit > 0.1 ? glow(Mg[1]) : col(0xb08a5a));
      }
    });
    if (act && s.k === 1)
      weapon(R, act === 'wind' ? a - 0.5 : a, act === 'wind' ? 0.3 : 0, act === 'hit' ? 20 : 13, {
        bx,
        by,
        pole: 8,
        hot: act === 'wind' && s.at > 0.72,
        hf: act === 'hit' ? 8 : 2,
        o: 3,
      });
    R.draw();
  };
  PUP.archer = (p, s) => {
    const R = new Rig(p, s.dir),
      a = s.dir,
      fx = R.c,
      fy = R.s,
      act = s.phase;
    const lean = act === 'hit' ? -2 : s.stun ? -3 : s.mv;
    const bob = s.mv > 0.1 ? (Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0) : Math.sin(s.time * 1.6 + s.seed) > 0.3 ? 1 : 0,
      bx = fx * lean,
      by = fy * lean * 0.5;
    legs(p, R, s.ph, s.mv, c3([0x1c1026, 0x351e38, 0x4a2a48]), 9, 2);
    robe(p, 0, -5, 4.4, bx, -21 + bob, 2.4, ROBE.archer, { rag: 1, seed: (s.seed * 5) | 0, fold: 3 });
    mantle(p, bx, -22 + bob, 2.6, 6.2, 9, ROBE.archer, (s.seed * 30) | 0);
    const bow = bowOf(s);
    R.add(4, () => {
      const hx = Math.round(bx * 1.2 + fx * 3 * bow),
        hy = Math.round(-21 + bob + by + 2.6 * bow);
      lantern(p, hx, hy, 9, 15, s.lit);
      slit(p, hx, hy - 7, fx, fy, 9, s.lit);
    });
    const aim = act === 'wind' || act === 'hit';
    const f = aim ? 7 : 3,
      pull = act === 'wind' ? sat(s.at * 1.5) * 5 : 0;
    R.add(fy * 7 + 1, () => {
      let prev = null;
      for (let i = 0; i <= 10; i++) {
        const t = (i / 10) * 2 - 1,
          q = R.pt(f + (1 - t * t) * 5, aim ? 0 : 4, 13 + t * 12 - bob);
        if (prev) p.line(prev[0], prev[1], q[0], q[1], col(i > 3 && i < 8 ? Wd[4] : Wd[3]), i > 3 && i < 8 ? 2 : 1);
        prev = q;
      }
      const A = R.pt(f, aim ? 0 : 4, 25 - bob),
        B = R.pt(f, aim ? 0 : 4, 1 - bob),
        M = R.pt(f - pull, aim ? 0 : 4, 13 - bob);
      p.line(A[0], A[1], M[0], M[1], col(0xd9cdd2));
      p.line(M[0], M[1], B[0], B[1], col(0xd9cdd2));
      if (act === 'wind') {
        const T = R.pt(f + 9 - pull, 0, 13 - bob);
        p.line(M[0], M[1], T[0], T[1], s.at > 0.75 ? glow(0xffffff) : glow(Mg[2]), 1);
        p.disc(T[0], T[1], 1.4, 1.4, glow(Mg[3]));
      }
      p.line(bx, -17, M[0], M[1], ROBE.archer[2], 2);
    });
    R.draw();
  };
  PUP.thrower = (p, s) => {
    const R = new Rig(p, s.dir),
      fx = R.c,
      fy = R.s,
      act = s.phase;
    const lean = act === 'wind' ? -2.5 * sat(s.at * 2) : act === 'hit' ? 4 : s.stun ? -3 : s.mv;
    const bob = s.mv > 0.1 ? (Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0) : Math.sin(s.time * 2.4 + s.seed) > 0 ? 1 : 0,
      bx = fx * lean,
      by = fy * lean * 0.5;
    legs(p, R, s.ph, s.mv, c3([0x20141c, 0x38242a, 0x4c3438]), 6, 2);
    robe(p, 0, -3, 7.4, bx, -14 + bob, 4.6, ROBE.thrower, { fold: 5, seed: (s.seed * 3) | 0, pow: 1.4 });
    p.hl(bx - 6, -8, 13, col(0x2a1a20));
    for (const i of [-4, 0, 4]) p.disc(bx + i, -7, 1.6, 1.8, col(0x855872));
    const bow = bowOf(s);
    R.add(4, () => {
      const hx = Math.round(bx * 1.2 + fx * 2.4 * bow),
        hy = Math.round(-14 + bob + by + 2 * bow);
      lantern(p, hx, hy, 14, 13, s.lit, { round: 1 });
      slit(p, hx, hy - 6, fx, fy, 12, s.lit);
    });
    if (act !== 'hit') {
      const up = act === 'wind' ? sat(s.at * 1.8) : 0;
      const [jx, jy] = R.pt(lerp(6, -3, up), 5, lerp(8, 24, up));
      R.add(fy * 5 + up * 9, () => {
        p.line(bx + 2, -12, jx, jy + 2, ROBE.thrower[2], 2);
        ball(p, jx, jy, 4, c3([0x2f2440, 0x5a3d5a, 0x855872, 0xb37a86, 0xe3b2a4]));
        p.rect(jx - 1, jy - 6, 3, 2, col(0x5a3d5a));
        if (s.lit > 0.1) {
          p.set(jx, jy - 7, glow(Mg[3]));
          p.set(jx + ((s.time * 20) & 1), jy - 8, glow(Mg[2]));
        }
      });
    }
    R.draw();
  };
  PUP.watch = (p, s) => {
    // night watch, elite duelist
    const R = new Rig(p, s.dir),
      a = s.dir,
      fx = R.c,
      fy = R.s,
      act = s.phase;
    const lean =
      act === 'wind' ? -3 * sat(s.at * 2) : act === 'hit' ? 6 : act === 'rec' ? 3 * (1 - s.at) : s.stun ? -4 : s.mv * 2;
    const bob = s.mv > 0.1 ? (Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0) : 0,
      bx = fx * lean,
      by = fy * lean * 0.5;
    legs(p, R, s.ph, s.mv, c3([0x0f0d18, 0x1d1b2c, 0x2c2b40]), 10, 2);
    const cp = s.cape || [0, 0];
    robe(p, cp[0], -3, 7.6, bx, -24 + bob, 4, ROBE.watch, { rag: 1, seed: 3, fold: 5, pow: 0.9 });
    p.poly([bx - 7, -25 + bob, bx + 7, -25 + bob, bx + 5, -18 + bob, bx - 5, -18 + bob], ROBE.watch[3]);
    p.hl(bx - 7, -25 + bob, 14, ROBE.watch[4]);
    p.hl(bx - 5, -12 + bob, 11, col(0xb08a5a));
    p.vl(bx, -18 + bob, 6, col(0xb08a5a));
    const bow = bowOf(s);
    R.add(8, () => {
      const hx = Math.round(bx * 1.2 + fx * 2.4 * bow),
        hy = Math.round(-25 + bob + by + 2 * bow);
      lantern(p, hx, hy, 11, 13, s.lit);
      p.poly([hx - 6, hy - 13, hx + 6, hy - 13, hx + 3, hy - 18, hx - 3, hy - 18], ROBE.watch[2]);
      p.hl(hx - 8, hy - 13, 16, ROBE.watch[3]);
      p.vl(hx - 5, hy - 21, 8, col(0xb08a5a));
      p.vl(hx + 5, hy - 21, 8, col(0xb08a5a));
      slit(p, hx, hy - 6, fx, fy, 11, s.lit);
    });
    const th = s.k === 2;
    const az = th ? (act === 'wind' ? a : a) : swing(s, a, s.k ? 2.2 : -2.3, s.k ? -1.5 : 1.5),
      el = act === 'wind' ? (th ? 0.1 : 0.8) : act === 'hit' ? 0 : -0.2;
    weapon(R, act ? az : a + 1.0, act ? el : 0.9, th && act === 'hit' ? 26 : 21, {
      bx,
      by,
      pole: 11,
      hot: act === 'wind' && s.at > 0.7,
      hu: 13,
      hf: th && act === 'hit' ? 9 : th && act === 'wind' ? -3 : 4,
      sh: 19,
      arm: ROBE.watch[2],
    });
    R.draw();
  };
  // ---------------------------------------------------------------- beasts
  PUP.moth = (p, s) => {
    const f = Math.abs(Math.sin(s.time * 22 + s.seed * 7)),
      w = 3 + f * 5,
      c = c3([0x3a3a62, 0x6c6e9c, 0xa3a6cc, 0xdcdcf4]),
      hot = s.phase === 'wind' || s.phase === 'hit';
    const y = 0;
    for (const k of [-1, 1]) {
      p.poly([k, y - 1, k * w, y - 4 - f * 3, k * (w + 1), y, k * 2, y + 2], hot ? glow(Mg[2]) : c[k < 0 ? 2 : 1]);
      p.poly([k, y, k * w * 0.7, y + 4, k * 1, y + 3], hot ? glow(Mg[1]) : c[1]);
      p.set(k * (w - 2), y - 2, hot ? glow(0xffffff) : c[3]);
    }
    p.rect(-1, y - 2, 2, 6, col(0x221c38));
    const ex = Math.cos(s.dir) * 2;
    p.set(ex - 1, y - 2, glow(Mg[2]));
    p.set(ex + 1, y - 2, glow(Mg[2]));
    p.set(-2, y - 5, c[2]);
    p.set(2, y - 5, c[2]);
  };
  const FUR = c3([0x0b1026, 0x152042, 0x22345e, 0x35527e, 0x6f97b4]),
    BONE = c3([0x453a58, 0x7d7290, 0xb3a7b8, 0xe0d5d8, 0xfaf4ea]);
  PUP.angler = (p, s) => {
    // a low beast under a mask of bone; the lamp on its stalk is the bait
    const R = new Rig(p, s.dir),
      act = s.phase,
      cr = act === 'wind' ? 3.4 * sat(s.at * 2) : 0,
      st = act === 'hit' ? 6 : 0,
      gait = s.mv,
      hide = s.hide || 0,
      sink = hide * 7,
      u = 9 - cr * 0.7 + (act === 'hit' ? 3 : 0) + (gait > 0.1 ? Math.abs(Math.sin(s.ph * 1.3)) * 1.2 : 0),
      br = Math.sin(s.time * 3 + s.seed * 9) * 0.4;
    const k = lerp(0.52, 1, Math.min(1, Math.abs(R.c) * 1.35)),
      wd = lerp(1.25, 1, Math.min(1, Math.abs(R.c) * 1.35)),
      P = (f, r, h) => R.pt(f * k, r * wd, h); // from the front or behind the body is shortened, or it would be a tube
    for (const [f, r, o] of [
      [6, 5, 0],
      [6, -5, 3.1],
      [-8, 4.4, 3.4],
      [-8, -4.4, 0.3],
    ]) {
      if (hide > 0.5) break;
      const q = f > 0 ? 1 : -1,
        sw = Math.sin(s.ph * 1.3 + o) * 5 * gait + (act === 'hit' ? q * 9 : act === 'wind' ? q * 1.5 : 0),
        l = Math.max(0, Math.cos(s.ph * 1.3 + o)) * 3.4 * gait + (act === 'hit' ? 2.5 : 0),
        J = [(f + sw * 0.4 - q) * k, r * 1.55 * wd, 4.6 + l * 0.4],
        T = [(f + sw + 1) * k, r * 1.5 * wd, l + 0.5];
      R.seg([f * k, r * wd, u - 1], J, FUR[2], 3).seg(J, T, FUR[1], 3);
      R.add(R.pt(...T)[2] + 1, () => {
        const z = R.pt(T[0] + 1.6, T[1], T[2]);
        p.hl(Math.round(z[0]) - 1, Math.round(z[1]), 3, BONE[2]);
      });
    }
    const tw = Math.sin(s.time * 5 + s.seed) * 3;
    R.seg([-12 * k, 0, u + 1 - sink], [-19 * k, tw, u + 6 - sink * 0.6], FUR[1], 3).ball(
      -19.5 * k,
      tw,
      u + 6.5 - sink * 0.6,
      2,
      FUR,
    );
    R.ball(-8.5 * k, 0, u - 0.2 - sink + br, 5.2 * wd, FUR)
      .ball(-1 * k, 0, u + 1.6 - sink + br, 6.6 * wd, FUR)
      .ball(6 * k, 0, u + 2.6 - cr * 0.5 - sink, 6.4 * wd, FUR);
    for (let i = 0; i < 5; i++) {
      const f = -9 + i * 3.8,
        h = 3.2 + (i > 0 && i < 4 ? 1.8 : 0) + (act ? 1.4 : 0),
        z = u + 6.2 + (i > 1 ? 1.4 : 0) - sink;
      R.add(P(f, 0, u + 11)[2] + 3, () => {
        const q = P(f, 0, z),
          t = P(f - 2.6, 0, z + h);
        p.line(q[0], q[1], t[0], t[1], BONE[1], 2);
        p.set(t[0], t[1], BONE[3]);
      });
    }
    const jaw = act === 'wind' ? 1.5 + 4 * sat(s.at * 1.5) : act === 'hit' ? 5.5 : s.lit > 0.5 ? 1.6 : 0.4,
      hf = 12.5 + st,
      hu = u + 3.6 - cr * 0.5 - sink,
      hot = s.lit > 0.1;
    R.ball((hf + 2.5) * k, 0, hu - 5 - jaw * 0.75, 3.6 * wd, FUR, -2);
    R.add(P(hf + 5, 0, hu)[2] + 1, () => {
      if (jaw < 1) return;
      const q = P(hf + 4, 0, hu - 3.4 - jaw * 0.3);
      p.disc(q[0], q[1], 3.2 * wd, 1 + jaw * 0.5, hot ? glow(Mg[1]) : col(0x1a0f24));
    });
    R.add(P(hf + 5, 0, hu)[2] + 4, () => {
      for (const r of [-4.4, 4.4]) {
        const h0 = P(hf - 2, r, hu + 4),
          h1 = P(hf - 7, r * 1.45, hu + 6.8);
        p.line(h0[0], h0[1], h1[0], h1[1], BONE[1], 2);
        p.set(h1[0], h1[1], BONE[3]);
      }
      const A = P(hf, 0, hu + 1),
        B = P(hf + 5.5, 0, hu - 1.4);
      ball(p, A[0], A[1], 5.8 * wd, BONE);
      ball(p, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.4, 4.9 * wd, BONE);
      ball(p, B[0], B[1], 4 * wd, BONE);
      if (R.s > -0.6)
        for (const r of [-3.4, 3.4]) {
          const e = P(hf + 3.4, r, hu + 0.8),
            n = P(hf + 8.8, r * 0.35, hu - 1);
          p.disc(e[0], e[1], 2, 1.8, OUT);
          if (hot) p.rect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 2, 2, glow(s.lit > 1.5 ? 0xffffff : Mg[2]));
          if (R.s > 0.2) p.set(n[0], n[1], OUT);
        }
      if (R.s > -0.5)
        for (const r of [-2.8, 0, 2.8]) {
          const t = P(hf + 7, r, hu - 4.4);
          p.vl(Math.round(t[0]), Math.round(t[1]), 2, BONE[4]);
        }
    });
    // the lure
    const L0 = P(hf - 1, 0, hu + 5.5),
      up = hide > 0.5 ? 7 : 12,
      sway = Math.sin(s.time * 1.9 + s.seed) * 2,
      L1 = P(hf + 4, sway, hu + up),
      L2 = P(hf + 9.5, sway * 1.4, hu + up - 4.5);
    R.add(30, () => {
      p.line(L0[0], L0[1], L1[0], L1[1], FUR[3]);
      p.line(L1[0], L1[1], L2[0], L2[1], FUR[3]);
      const c = s.lit > 0.3 ? [glow(Mg[1]), glow(Mg[2]), glow(Mg[3])] : [glow(Am[1]), glow(Am[2]), glow(Am[3])];
      p.disc(L2[0], L2[1] + 1, 2.2, 2.4, c[0]);
      p.disc(L2[0], L2[1] + 1, 1.3, 1.5, c[1]);
      p.set(L2[0], L2[1] + 1, c[2]);
      p.hl(Math.round(L2[0]) - 1, Math.round(L2[1]) - 2, 3, OUT);
    });
    R.draw();
    s.lure = L2;
  };
  const STONE = c3(St);
  PUP.golem = (p, s) => {
    // the false lamp
    const R = new Rig(p, s.dir),
      act = s.phase,
      up = s.rise ?? 1,
      k = s.k || 0;
    const lean = act === 'wind' ? -3 * sat(s.at * 1.6) : act === 'hit' ? 7 : act === 'rec' ? 5 * (1 - s.at) : 0;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) * 2 : 0,
      h = lerp(0, 16, up),
      bx = R.c * lean,
      by = R.s * lean * 0.5;
    for (const r of [-6, 6]) {
      const o = r > 0 ? Math.PI : 0,
        sw = Math.sin(s.ph + o) * 5 * s.mv,
        l = Math.max(0, Math.cos(s.ph + o)) * 4 * s.mv;
      if (up > 0.2) {
        R.seg([0, r, h], [sw, r * 1.2, 4 + l], STONE[1], 7, -4);
        R.ball(sw + 1, r * 1.2, 3 + l, 5, STONE, -3);
      }
    }
    const T = (x, y, w, hh, C = STONE) => {
      p.rect(x, y, w, hh, C[2]);
      p.hl(x, y, w, C[4]);
      p.vl(x, y, hh, C[3]);
      p.vl(x + 1, y, hh, C[3]);
      p.vl(x + w - 1, y, hh, C[1]);
      p.vl(x + w - 2, y, hh, C[1]);
      p.hl(x, y + hh - 1, w, C[1]);
    };
    R.add(3, () => {
      const X = Math.round(bx),
        Y = Math.round(-h - bob + by * 0.5);
      T(X - 10, Y - 5, 21, 6);
      T(X - 8, Y - 20, 17, 16);
      p.hl(X - 8, Y - 13, 17, STONE[1]);
      T(X - 12, Y - 25, 25, 5);
    });
    R.add(9, () => {
      const X = Math.round(bx * 1.5),
        Y = Math.round(-h - bob - 25 + by);
      T(X - 8, Y - 12, 17, 12);
      const L = s.lit,
        a = s.fake
          ? [glow(0xffa04a), glow(0xffd890)]
          : L > 1.5
            ? [glow(0xffffff), glow(0xffffff)]
            : L > 0.1
              ? [glow(Mg[1]), glow(Mg[3])]
              : [col(0x1b1530), col(0x241c3c)];
      p.rect(X - 6, Y - 10, 5, 8, a[0]);
      p.rect(X + 2, Y - 10, 5, 8, a[0]);
      p.rect(X - 5, Y - 8, 3, 5, a[1]);
      p.rect(X + 3, Y - 8, 3, 5, a[1]);
      p.poly([X - 16, Y - 12, X + 17, Y - 12, X + 9, Y - 19, X - 8, Y - 19], STONE[2]);
      p.hl(X - 16, Y - 13, 33, STONE[1]);
      p.hl(X - 14, Y - 14, 29, STONE[3]);
      p.hl(X - 8, Y - 19, 17, STONE[4]);
      T(X - 3, Y - 23, 7, 4);
      p.set(X - 17, Y - 14, STONE[3]);
      p.set(X + 17, Y - 14, STONE[2]);
      p.hl(X - 6, Y - 20, 5, col(0x2f877e));
    });
    if (up > 0.3)
      for (const r of [-1, 1]) {
        const main = k === 1 ? r === 1 : true;
        let az = r * 1.25,
          el = -0.9,
          len = 13;
        if (act && main) {
          if (k === 0) {
            az = r * lerp(0.9, 0.25, act === 'wind' ? sat(s.at * 2) : 1);
            el =
              act === 'wind'
                ? lerp(-0.6, 1.35, easeOut(sat(s.at * 1.5)))
                : act === 'hit'
                  ? lerp(1.35, -0.5, easeOut(s.at))
                  : -0.55;
            len = 16;
          } else if (k === 1) {
            az =
              act === 'wind' ? lerp(1.2, 2.5, sat(s.at * 1.5)) : act === 'hit' ? lerp(2.5, -1.4, easeOut(s.at)) : -1.2;
            el = -0.15;
            len = 18;
          } else {
            el = act === 'wind' ? 1.2 : -1.2;
          }
        }
        const ca = Math.cos(az),
          sa = Math.sin(az),
          sh = [lean * 0.8, r * 11, h + 18 + bob],
          el2 = [
            sh[0] + ca * Math.cos(el) * len * 0.5,
            sh[1] + sa * Math.cos(el) * len * 0.5,
            sh[2] + Math.sin(el) * len * 0.5,
          ],
          hd = [sh[0] + ca * Math.cos(el) * len, sh[1] + sa * Math.cos(el) * len, sh[2] + Math.sin(el) * len];
        R.ball(sh[0], sh[1], sh[2], 4.6, STONE);
        R.seg(sh, el2, STONE[2], 5);
        R.seg(el2, hd, STONE[1], 5);
        R.ball(hd[0], hd[1], hd[2], 6.4, STONE, 2);
      }
    R.draw();
  };
  // ---------------------------------------------------------------- small birds, ambience
  PUP.bird = (p, s) => {
    const c = c3([0x2a2440, 0x54506e, 0xa8a2b8]);
    if (s.fly) {
      const f = Math.sin(s.time * 26 + s.seed) > 0;
      p.rect(-1, -1, 3, 2, c[1]);
      if (f) {
        p.line(-1, -1, -4, -4, c[2]);
        p.line(1, -1, 4, -4, c[2]);
      } else {
        p.line(-1, 0, -4, 2, c[2]);
        p.line(1, 0, 4, 2, c[2]);
      }
    } else {
      const d = Math.cos(s.dir) > 0 ? 1 : -1,
        pk = s.peck ? 2 : 0;
      p.rect(-1, -4, 3, 3, c[1]);
      p.set(d * 2, -5 + pk, c[2]);
      p.set(d * 3, -5 + pk, col(0xec8a32));
      p.set(-d * 2, -3, c[0]);
      p.set(0, -1, c[0]);
      p.set(1, -1, c[0]);
    }
  };
  Object.assign(Z, { Stage, CPix, Rig, PUP, ball, robe, legs, puLantern: lantern, OUTC: OUT, steel });
  void clamp;
  void Cy;
})();
