// Turns the column geometry (plus painted decals) into one static vertex buffer, split in chunks for culling.
import { clamp } from '../../math/numbers';
import { MATS } from '../art/tiles';
import { FAR_AWAY } from '../../stage/geometry';
import type { Atlas } from '../art/tiles';
import type { Geometry } from '../../stage/geometry';
import type { Decal } from '../../stage/types';
import type { Vec2, Vec3 } from '../../math/vector';

const CH = 12;

export class Quads {
  // growing vertex store, 28 bytes per vertex
  /** 頂点の数と、置ける数 */
  n = 0;
  cap!: number;
  buf!: ArrayBuffer;
  // buf を、値の種類ごとに読み書きする窓
  f!: Float32Array;
  u16!: Uint16Array;
  i16!: Int16Array;
  u8!: Uint8Array;
  constructor(n = 4096) {
    this.alloc(n);
  }
  alloc(n: number) {
    const b = new ArrayBuffer(n * 28);
    if (this.buf) new Uint8Array(b).set(new Uint8Array(this.buf));
    this.buf = b;
    this.f = new Float32Array(b);
    this.u16 = new Uint16Array(b);
    this.i16 = new Int16Array(b);
    this.u8 = new Uint8Array(b);
    this.cap = n;
  }
  v(
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    tx: number,
    ty: number,
    kind: number,
    sky: number,
    z0: number,
    m1: number,
    m2: number,
    m3: number,
    zt: number,
    zb: number,
  ) {
    if (this.n >= this.cap) this.alloc(this.cap * 2);
    const i = this.n++,
      f = i * 7,
      h = i * 14,
      b = i * 28;
    this.f[f] = x;
    this.f[f + 1] = y;
    this.f[f + 2] = z;
    this.u16[h + 6] = u;
    this.u16[h + 7] = v;
    this.u8[b + 16] = tx;
    this.u8[b + 17] = ty;
    this.u8[b + 18] = kind;
    this.u8[b + 19] = clamp(sky * 255, 0, 255);
    this.u8[b + 20] = clamp(Math.round(z0 * 4) + 160, 0, 255);
    this.u8[b + 21] = m1;
    this.u8[b + 22] = m2;
    this.u8[b + 23] = m3;
    this.i16[h + 12] = Math.round(clamp(zt, -500, 500) * 64);
    this.i16[h + 13] = Math.round(clamp(zb, -500, 500) * 64);
  }
}

// push a horizontal quad with four corner heights
export const topQuad = (
  q: Quads,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z: number[],
  u: number,
  v: number,
  uw: number,
  vh: number,
  tx: number,
  ty: number,
  kind: number,
  sky: number[],
  z0: number,
  m1: number,
  m2: number,
) => {
  const zt = Math.max(z[0], z[1], z[2], z[3]);
  q.v(x0, y0, z[0], u, v, tx, ty, kind, sky[0], z0, m1, m2, 0, zt, z0);
  q.v(x1, y0, z[1], u + uw, v, tx, ty, kind, sky[1], z0, m1, m2, 0, zt, z0);
  q.v(x1, y1, z[2], u + uw, v + vh, tx, ty, kind, sky[2], z0, m1, m2, 0, zt, z0);
  q.v(x0, y1, z[3], u, v + vh, tx, ty, kind, sky[3], z0, m1, m2, 0, zt, z0);
};
export const faceQuad = (
  q: Quads,
  x0: number,
  x1: number,
  y: number,
  zl: number,
  zr: number,
  zb: number,
  u: number,
  v: number,
  uw: number,
  vl: number,
  vr: number,
  tx: number,
  ty: number,
  kind: number,
  sky: number,
  z0: number,
  m1: number,
  zt: number,
  zbot: number,
) => {
  q.v(x0, y, zl, u, v, tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
  q.v(x1, y, zr, u + uw, v + (vl - vr), tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
  q.v(x1, y, zb, u + uw, v + vl, tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
  q.v(x0, y, zb, u, v + vl, tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
};

/** 頂点の列のうち、一区画の分。i: 始まり、n: 数、残りは画面の上での範囲 */
interface Part {
  i: number;
  n: number;
  ax: number;
  bx: number;
}
export interface MeshData {
  verts: Uint8Array;
  idx: Uint32Array;
  list: (Part & { as: number; bs: number })[];
  /** 日の影のための三角形 */
  shadow: Float32Array;
  slist: (Part & { ay: number; by: number })[];
  nv: number;
}
export const buildMesh = (geo: Geometry, decals: Decal[], atlas: Atlas): MeshData => {
  const { width: W, height: H } = geo,
    chunks: { base: Quads; dec: Quads; sh: number[] }[] = [],
    CW = Math.ceil(W / CH),
    CHh = Math.ceil(H / CH);
  for (let i = 0; i < CW * CHh; i++) chunks.push({ base: new Quads(1024), dec: new Quads(256), sh: [] });
  const chunkOf = (x: number, y: number) =>
    chunks[Math.floor(clamp(y, 0, H - 1) / CH) * CW + Math.floor(clamp(x, 0, W - 1) / CH)];
  let shadow: number[]; // triangles for the sun map, kept per block
  const sq = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) => {
    shadow.push(...a, ...b, ...c, ...a, ...c, ...d);
  };
  const skyC = new Map<number, number>();
  const skyAt = (x: number, y: number, z: number) => {
    const k = (y * W + x) * 1024 + Math.round((z + 40) * 4);
    let v = skyC.get(k);
    if (v === undefined) {
      v = geo.sky(x, y, z);
      skyC.set(k, v);
    }
    return v;
  };
  const relAt = (x: number, y: number, ex: number, ey: number, z: number) => {
    // neighbour relation at a shared edge point: 1 = wall, -1 = drop, 0 = level
    const c = geo.columnAt(x, y);
    let g = -FAR_AWAY;
    for (const s of c) {
      if (s.dynamic || s.ghost) continue;
      const t = geo.surfaceAt(s, ex, ey);
      if (s.bottom < z + 1.2 && t > z + 0.45) return 1;
      if (t <= z + 0.45 && t > g) g = t;
    }
    return g < z - 0.3 ? -1 : 0;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = geo.columns[y * W + x];
      if (!c.length) continue;
      const ck = chunkOf(x, y),
        q = ck.base;
      shadow = ck.sh;
      for (let si = 0; si < c.length; si++) {
        const s = c[si];
        if (s.dynamic || s.ghost) continue;
        const z = [s.top, s.top + s.slopeX, s.top + s.slopeX + s.slopeY, s.top + s.slopeY],
          hi = Math.max(...z);
        // top surface (hidden when another span rests on it)
        let covered = false;
        for (const o of c)
          if (
            o !== s &&
            !o.dynamic &&
            !o.ghost &&
            o.bottom <= s.top + 0.01 &&
            geo.surfaceAt(o, 0.5, 0.5) > s.top + 0.01
          )
            covered = true;
        if (s.top > -33) {
          const m = MATS[s.topTile ?? 'slab'] || MATS.slab,
            u = m.u + (x & 7) * 16,
            v = m.v + (y & 7) * 16;
          let d = 0,
            w = 0;
          const zc = geo.surfaceAt(s, 0.5, 0.5),
            N = relAt(x, y - 1, 0.5, 1, geo.surfaceAt(s, 0.5, 0)),
            E = relAt(x + 1, y, 0, 0.5, geo.surfaceAt(s, 1, 0.5)),
            S = relAt(x, y + 1, 0.5, 0, geo.surfaceAt(s, 0.5, 1)),
            Wt = relAt(x - 1, y, 1, 0.5, geo.surfaceAt(s, 0, 0.5));
          if (N < 0) d |= 1;
          if (E < 0) d |= 2;
          if (S < 0) d |= 4;
          if (Wt < 0) d |= 8;
          if (N > 0) w |= 1;
          if (E > 0) w |= 2;
          if (S > 0) w |= 4;
          if (Wt > 0) w |= 8;
          if (relAt(x - 1, y - 1, 1, 1, zc) > 0) w |= 16;
          if (relAt(x + 1, y - 1, 0, 1, zc) > 0) w |= 32;
          const k = [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ].map(([i, j]) => {
            let a = 0,
              n = 0;
            for (let jj = -1; jj < 1; jj++)
              for (let ii = -1; ii < 1; ii++) {
                const X = x + i + ii,
                  Y = y + j + jj;
                if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                a += skyAt(X, Y, zc);
                n++;
              }
            return n ? a / n : 1;
          });
          topQuad(q, x, y, x + 1, y + 1, z, u, v, 16, 16, x, y, 0, k, s.bottom < -32 ? -60 : s.bottom, d, w);
          if (!covered) sq([x, y, z[0]], [x + 1, y, z[1]], [x + 1, y + 1, z[2]], [x, y + 1, z[3]]);
        }
        // south face
        const zl = z[3],
          zr = z[2];
        const nb = geo.columnAt(x, y + 1);
        let slant = Math.abs(zl - zr) > 0.01;
        let segs: Vec2[];
        if (!slant) {
          segs = [[Math.max(s.bottom, -33), zl]];
          for (const o of nb) {
            if (o.dynamic || o.ghost) continue;
            const ot = Math.min(o.top, o.top + o.slopeX),
              nx: Vec2[] = [];
            for (const [a, b] of segs) {
              if (o.bottom >= b || ot <= a) {
                nx.push([a, b]);
                continue;
              }
              if (a < o.bottom - 0.01) nx.push([a, o.bottom]);
              if (ot < b - 0.01) nx.push([ot, b]);
            }
            segs = nx;
          }
        } else {
          let g = Math.max(s.bottom, -33);
          for (const o of nb)
            if (!o.dynamic && !o.ghost) {
              const o0 = o.top,
                o1 = o.top + o.slopeX;
              if (Math.abs(o0 - zl) < 0.02 && Math.abs(o1 - zr) < 0.02) g = FAR_AWAY;
              else if (o.bottom < Math.min(zl, zr)) g = Math.max(g, Math.min(o0, o1));
            }
          segs = g < Math.max(zl, zr) - 0.01 ? [[g, Math.max(zl, zr)]] : [];
          if (!segs.length) {
            slant = false;
            segs = [[Math.max(s.bottom, -33), Math.min(zl, zr)]];
            for (const o of nb) {
              if (o.dynamic || o.ghost) continue;
              const ot = Math.min(o.top, o.top + o.slopeX),
                nx: Vec2[] = [];
              for (const [a, b] of segs) {
                if (o.bottom >= b || ot <= a) {
                  nx.push([a, b]);
                  continue;
                }
                if (a < o.bottom - 0.01) nx.push([a, o.bottom]);
                if (ot < b - 0.01) nx.push([ot, b]);
              }
              segs = nx;
            }
          }
        }
        const airS = geo.roomWalls.get((y + 1) * W + x);
        for (const [a, b] of segs) {
          if (b - a < 0.02) continue;
          let fname = s.sideTile;
          if (airS) for (const q of airS) if (q.bottom < (a + b) / 2 && q.top > (a + b) / 2) fname = q.sideTile;
          const fm = MATS[fname ?? 'brick'] || MATS.brick;
          let e = 0;
          const mid = (a + b) / 2;
          const side = (X: number) => {
            for (const o of geo.columnAt(X, y))
              if (!o.dynamic && !o.ghost && o.bottom <= mid && geo.surfaceAt(o, 0.5, 1) >= mid) {
                let cov = false;
                for (const n of geo.columnAt(X, y + 1))
                  if (!n.dynamic && !n.ghost && n.bottom <= mid && geo.surfaceAt(n, 0.5, 0) >= mid) cov = true;
                return !cov;
              }
            return false;
          };
          if (!side(x - 1)) e |= 8;
          if (!side(x + 1)) e |= 2;
          const sky = 0.25 + 0.75 * skyAt(x, Math.min(H - 1, y + 1), b - 0.6 > a ? Math.max(a, b - 2) : a);
          if (slant) {
            const L = b;
            const zb = a;
            const vv = (((-L * 16) % 128) + 128) % 128;
            const v0 = fm.v + Math.min(vv, 128 - Math.min(128, (L - zb) * 16));
            faceQuad(
              q,
              x,
              x + 1,
              y + 1,
              zl,
              zr,
              zb,
              fm.u + (x & 7) * 16,
              v0 + Math.round((L - zl) * 16),
              16,
              Math.round((zl - zb) * 16),
              Math.round((zr - zb) * 16),
              x,
              y,
              1,
              sky,
              s.bottom < -32 ? -60 : s.bottom,
              e,
              L,
              zb,
            );
          } else {
            let t = b;
            while (t > a + 0.001) {
              const nxt = Math.max(a, Math.ceil(t / 8 - 1e-6) * 8 - 8);
              const vv = Math.round((((-t * 16) % 128) + 128) % 128);
              faceQuad(
                q,
                x,
                x + 1,
                y + 1,
                t,
                t,
                nxt,
                fm.u + (x & 7) * 16,
                fm.v + vv,
                16,
                Math.round((t - nxt) * 16),
                Math.round((t - nxt) * 16),
                x,
                y,
                1,
                sky,
                s.bottom < -32 ? -60 : s.bottom,
                e,
                b,
                a,
              );
              t = nxt;
            }
          }
          sq([x, y + 1, zl], [x + 1, y + 1, zr], [x + 1, y + 1, a], [x, y + 1, a]);
        }
        // west side, only for the sun
        {
          let g = Math.max(s.bottom, -33);
          for (const o of geo.columnAt(x - 1, y))
            if (!o.dynamic && !o.ghost && o.bottom <= g + 0.01)
              g = Math.max(g, Math.min(o.top + o.slopeX, o.top + o.slopeX + o.slopeY));
          if (g < hi - 0.02) sq([x, y, z[0]], [x, y + 1, z[3]], [x, y + 1, g], [x, y, g]);
        }
      }
    }
  // decals: {name, x, y, z, face, w?, h?, flip?} in tiles; tops anchor top-left, faces anchor (x, plane y, top z)
  for (const d of decals) {
    const a = atlas.map[d.name];
    if (!a) throw new Error('decal? ' + d.name);
    const ah = d.heightPixels || a.h,
      hT = ah / 16,
      sk = d.sky ?? null;
    if (d.face) {
      let px = 0;
      while (px < a.w) {
        const X = d.x + (px - (a.pad || 0)) / 16,
          tx = Math.floor(X + 1e-4),
          n = Math.min(a.w - px, Math.round((tx + 1 - X) * 16)) || 16;
        const ty = Math.round(d.y) - 1;
        const q = chunkOf(tx, ty).dec,
          sky = sk ?? 0.25 + 0.75 * skyAt(clamp(tx, 0, W - 1), clamp(ty + 1, 0, H - 1), d.z - hT / 2);
        const zb = d.z - hT;
        const u0 = d.flip ? a.u + a.w - px : a.u + px,
          du = d.flip ? -n : n;
        faceQuad(
          q,
          X,
          X + n / 16,
          d.y,
          d.z,
          d.z,
          zb,
          u0,
          a.v,
          du,
          ah,
          ah,
          clamp(tx, 0, W - 1),
          clamp(ty, 0, H - 1),
          3,
          sky,
          d.bottomZ ?? -60,
          a.sw || 0,
          d.z,
          zb,
        );
        px += n;
      }
    } else {
      for (let py = 0; py < a.h;) {
        const Y = d.y + py / 16,
          ty = Math.floor(Y + 1e-4),
          nh = Math.min(a.h - py, Math.round((ty + 1 - Y) * 16)) || 16;
        for (let px = 0; px < a.w;) {
          const X = d.x + px / 16,
            tx = Math.floor(X + 1e-4),
            nw = Math.min(a.w - px, Math.round((tx + 1 - X) * 16)) || 16;
          let sp = null;
          for (const s of geo.columnAt(tx, ty))
            if (!s.dynamic && Math.abs(geo.surfaceAt(s, 0.5, 0.5) - d.z) < 0.3) sp = s;
          if (sp || d.force) {
            const q = chunkOf(tx, ty).dec;
            const z = sp
              ? [
                  [X, Y],
                  [X + nw / 16, Y],
                  [X + nw / 16, Y + nh / 16],
                  [X, Y + nh / 16],
                ].map(([i, j]) => geo.surfaceAt(sp, i - tx, j - ty))
              : [d.z, d.z, d.z, d.z];
            const k = skyAt(clamp(tx, 0, W - 1), clamp(ty, 0, H - 1), d.z);
            topQuad(
              q,
              X,
              Y,
              X + nw / 16,
              Y + nh / 16,
              z,
              a.u + px,
              a.v + py,
              nw,
              nh,
              tx,
              ty,
              2,
              [k, k, k, k],
              sp ? (sp.bottom < -32 ? -60 : sp.bottom) : -60,
              0,
              0,
            );
          }
          px += nw;
        }
        py += nh;
      }
    }
  }
  // merge
  let nv = 0;
  for (const c of chunks) nv += c.base.n + c.dec.n;
  const out = new Uint8Array(nv * 28),
    idx = new Uint32Array((nv / 4) * 6),
    list: MeshData['list'] = [];
  let v = 0,
    i = 0;
  for (const c of chunks) {
    const i0 = i,
      v0 = v;
    for (const q of [c.base, c.dec]) {
      out.set(new Uint8Array(q.buf, 0, q.n * 28), v * 28);
      for (let k = 0; k < q.n; k += 4) {
        idx[i++] = v + k;
        idx[i++] = v + k + 1;
        idx[i++] = v + k + 2;
        idx[i++] = v + k;
        idx[i++] = v + k + 2;
        idx[i++] = v + k + 3;
      }
      v += q.n;
    }
    if (i > i0) {
      const f = new Float32Array(out.buffer, v0 * 28, (v - v0) * 7);
      let ax = 1e9,
        bx = -1e9,
        as = 1e9,
        bs = -1e9;
      for (let k = 0; k < f.length; k += 7) {
        ax = Math.min(ax, f[k]);
        bx = Math.max(bx, f[k]);
        const s = f[k + 1] - f[k + 2];
        as = Math.min(as, s);
        bs = Math.max(bs, s);
      }
      list.push({ i: i0, n: i - i0, ax, bx, as, bs });
    }
  }
  const sh = new Float32Array(chunks.reduce((a, c) => a + c.sh.length, 0)),
    slist: MeshData['slist'] = [];
  let o = 0; // position on the sun map: x + z, y - 1.25 z (Gfx.sun)
  for (const { sh: t } of chunks)
    if (t.length) {
      let ax = 1e9,
        bx = -1e9,
        ay = 1e9,
        by = -1e9;
      for (let k = 0; k < t.length; k += 3) {
        const X = t[k] + t[k + 2],
          Y = t[k + 1] - 1.25 * t[k + 2];
        ax = Math.min(ax, X);
        bx = Math.max(bx, X);
        ay = Math.min(ay, Y);
        by = Math.max(by, Y);
      }
      sh.set(t, o);
      slist.push({ i: o / 3, n: t.length / 3, ax, bx, ay, by });
      o += t.length;
    }
  return { verts: out, idx, list, shadow: sh, slist, nv };
};
