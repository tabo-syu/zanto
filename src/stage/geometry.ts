// World geometry: every tile is a column of solid spans [a,b] (b may slope). All collision, sight,
// cut-away maps, navigation and the render mesh come from this one structure.
import { clamp } from '../math/numbers';
import type { Collider, Column, NavNode, Region, RegionCell, Span } from './types';

export const INF = 1e6;
type Side = 'n' | 'e' | 's' | 'w';

export class Geo {
  W: number;
  H: number;
  cols: Column[];
  regions: Region[];
  regByName: Record<string, Region>;
  EMPTY: Column;
  air: Map<number, { a: number; b: number; f: string }[]>;
  /** 列ごとの、いちばん高い所。finish が作る */
  declare hi: Float32Array;
  // 敵の歩ける面。buildNav が作る
  declare nav: NavNode[];
  declare navAt: (NavNode[] | null)[];
  declare D4: number[][];
  /** ground が最後に見つけた区間 */
  declare lastSpan: Span | null;
  constructor(W: number, H: number) {
    this.W = W;
    this.H = H;
    this.cols = Array.from({ length: W * H }, () => []);
    this.regions = [];
    this.regByName = {};
    this.EMPTY = [];
    this.air = new Map(); // idx → [{a,b,f}] : wall material seen from inside a room
  }
  idx(x: number, y: number) {
    return y * this.W + x;
  }
  col(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.W || y >= this.H ? this.EMPTY : this.cols[y * this.W + x];
  }
  each(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, c: Column, i: number) => void) {
    for (let y = Math.max(0, y0); y <= Math.min(this.H - 1, y1); y++)
      for (let x = Math.max(0, x0); x <= Math.min(this.W - 1, x1); x++)
        f(x, y, this.cols[y * this.W + x], y * this.W + x);
  }

  // ---- constructive ops
  sub(c: Span[], a: number, b: number, fm?: string, ff?: string) {
    // remove volume [a,b] from a column
    for (let i = c.length - 1; i >= 0; i--) {
      const s = c[i],
        hi = s.b + Math.max(0, s.gx) + Math.max(0, s.gy);
      if (s.a >= b - 1e-6 || hi <= a + 1e-6) continue;
      c.splice(i, 1);
      if (s.a < a - 1e-6) c.push({ a: s.a, b: a, gx: 0, gy: 0, m: fm ?? s.m, f: ff ?? s.f });
      if (hi > b + 1e-6) c.push({ ...s, a: b });
    }
  }
  sort(c: Span[]) {
    c.sort((p, q) => p.a - q.a);
  }
  box(x0: number, y0: number, x1: number, y1: number, a: number, b: number, m: string, f: string) {
    this.each(x0, y0, x1, y1, (x, y, c) => {
      this.sub(c, a, b);
      c.push({ a, b, gx: 0, gy: 0, m, f });
      this.sort(c);
    });
    return this;
  }
  solid(x0: number, y0: number, x1: number, y1: number, top: number, m: string, f: string, base = -34) {
    return this.box(x0, y0, x1, y1, base, top, m, f);
  }
  clear(x0: number, y0: number, x1: number, y1: number) {
    this.each(x0, y0, x1, y1, (x, y, c) => {
      c.length = 0;
    });
    return this;
  }
  carve(x0: number, y0: number, x1: number, y1: number, a: number, b: number, fm?: string, ff?: string) {
    this.each(x0, y0, x1, y1, (x, y, c) => {
      this.sub(c, a, b, fm, ff);
      this.sort(c);
    });
    return this;
  }
  paint(x0: number, y0: number, x1: number, y1: number, z: number, m: string, f?: string) {
    this.each(x0, y0, x1, y1, (x, y, c) => {
      for (const s of c)
        if (Math.abs(s.b - z) < 0.51) {
          if (m) s.m = m;
          if (f) s.f = f;
        }
    });
    return this;
  }
  // slope rising towards dir from z0 (near edge) to z1 (far edge)
  ramp(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    z0: number,
    z1: number,
    dir: Side,
    m: string,
    f: string,
    base = -34,
    thick = 0,
  ) {
    if (m === 'slab' || m === 'street') m = dir === 'n' || dir === 's' ? 'steps' : 'stepsx';
    const L = dir === 'e' || dir === 'w' ? x1 - x0 + 1 : y1 - y0 + 1,
      g = (z1 - z0) / L;
    this.each(x0, y0, x1, y1, (x, y, c) => {
      let b = 0,
        gx = 0,
        gy = 0;
      if (dir === 'e') {
        b = z0 + (x - x0) * g;
        gx = g;
      }
      if (dir === 'w') {
        b = z1 - (x - x0) * g;
        gx = -g;
      }
      if (dir === 's') {
        b = z0 + (y - y0) * g;
        gy = g;
      }
      if (dir === 'n') {
        b = z1 - (y - y0) * g;
        gy = -g;
      }
      const lo = Math.min(b, b + gx, b + gy),
        hi = Math.max(b, b + gx, b + gy);
      const a = thick ? lo - thick : base;
      this.sub(c, a, hi);
      c.push({ a, b, gx, gy, m, f });
      this.sort(c);
    });
    return this;
  }

  // ---- interiors (cut-away regions)
  region(name: string, o: Partial<Region> = {}) {
    const r = { id: this.regions.length + 1, name, cells: new Map(), extra: [], dark: 1, ...o };
    this.regions.push(r);
    this.regByName[name] = r;
    return r;
  }
  room(name: string, x0: number, y0: number, x1: number, y1: number, zf: number, zc: number, fm: string, ff: string) {
    this.carve(x0, y0, x1, y1, zf, zc, fm);
    if (ff)
      this.each(x0, y0, x1, y1, (x, y, c, i) => {
        if (!this.air.has(i)) this.air.set(i, []);
        this.air.get(i)!.push({ a: zf, b: zc, f: ff });
      });
    this.reg(name, x0, y0, x1, y1, zc, zf);
    return this;
  }
  reg(name: string, x0: number, y0: number, x1: number, y1: number, zc: number, zlo = -INF) {
    const r = this.regByName[name];
    this.each(x0, y0, x1, y1, (x, y, c, i) => r.cells.set(i, { zc, zlo, zf: 0 }));
    return this;
  }

  // ---- queries (all in tile units, continuous)
  top(s: Span, fx: number, fy: number) {
    return s.b + s.gx * fx + s.gy * fy;
  }
  ground(x: number, y: number, z: number, step = 0.42) {
    // highest surface not above z+step
    const tx = Math.floor(x),
      ty = Math.floor(y),
      c = this.col(tx, ty),
      fx = x - tx,
      fy = y - ty;
    let best = -INF,
      sp = null;
    for (const s of c) {
      if (s.ghost) continue;
      const t = s.b + s.gx * fx + s.gy * fy;
      if (t <= z + step && t > best) {
        best = t;
        sp = s;
      }
    }
    this.lastSpan = sp;
    return best;
  }
  ceiling(x: number, y: number, z: number) {
    // lowest span bottom above z
    const c = this.col(Math.floor(x), Math.floor(y));
    let best = INF;
    for (const s of c) if (!s.ghost && s.a >= z - 0.05 && s.a < best) best = s.a;
    return best;
  }
  solid3(x: number, y: number, lo: number, hi: number) {
    // is there matter in [lo,hi] at this point
    const tx = Math.floor(x),
      ty = Math.floor(y),
      c = this.col(tx, ty),
      fx = x - tx,
      fy = y - ty;
    for (const s of c) if (!s.ghost && s.a < hi && s.b + s.gx * fx + s.gy * fy > lo) return true;
    return false;
  }
  los(ax: number, ay: number, az: number, bx: number, by: number, bz: number, stepLen = 0.3) {
    const d = Math.hypot(bx - ax, by - ay, bz - az),
      n = Math.ceil(d / stepLen);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const z = az + (bz - az) * t;
      if (this.solid3(ax + (bx - ax) * t, ay + (by - ay) * t, z - 0.02, z + 0.02)) return false;
    }
    return true;
  }
  // push a vertical cylinder out of walls. e: {x,y,z,r,h}. returns true if touched
  collide(e: Collider, step = 0.42) {
    let hit = false;
    const r = e.r;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      const x0 = Math.floor(e.x - r),
        x1 = Math.floor(e.x + r),
        y0 = Math.floor(e.y - r),
        y1 = Math.floor(e.y + r);
      let bd = 0,
        bx = 0,
        by = 0;
      for (let ty = y0; ty <= y1; ty++)
        for (let tx = x0; tx <= x1; tx++) {
          const nx = clamp(e.x, tx, tx + 1),
            ny = clamp(e.y, ty, ty + 1);
          const dx = e.x - nx,
            dy = e.y - ny,
            d2 = dx * dx + dy * dy;
          if (d2 >= r * r) continue;
          const c = this.col(tx, ty);
          let block = false;
          for (const s of c) {
            if (s.ghost) continue;
            const t = s.b + s.gx * (nx - tx) + s.gy * (ny - ty);
            if (s.a < e.z + e.h && t > e.z + step) {
              block = true;
              break;
            }
          }
          if (!block) continue;
          if (d2 > 1e-9) {
            const d = Math.sqrt(d2),
              p = r - d;
            if (p > bd) {
              bd = p;
              bx = (dx / d) * p;
              by = (dy / d) * p;
            }
          } else {
            // centre inside the tile: leave by the nearest open side
            const o = [
              [tx - r - e.x, 0],
              [tx + 1 + r - e.x, 0],
              [0, ty - r - e.y],
              [0, ty + 1 + r - e.y],
            ];
            let m = null,
              ml = 9;
            for (const v of o) {
              const l = Math.abs(v[0] + v[1]);
              const px = e.x + v[0],
                py = e.y + v[1];
              if (l < ml && !this.solid3(px, py, e.z + step, e.z + e.h)) {
                ml = l;
                m = v;
              }
            }
            if (m) {
              bd = 9;
              bx = m[0];
              by = m[1];
            }
          }
        }
      if (bd > 0) {
        e.x += bx;
        e.y += by;
        moved = hit = true;
        e.nx = bx;
        e.ny = by;
      }
      if (!moved) break;
    }
    return hit;
  }

  // ---- finishing: sky exposure, region floors
  finish() {
    const { W, H } = this;
    for (const r of this.regions)
      for (const [i, c] of r.cells) {
        let g = -INF,
          b = -INF;
        for (const s of this.cols[i]) {
          const t = this.top(s, 0.5, 0.5);
          if (t < c.zc - 0.3 && t > g) g = t;
          if (t < c.zc - 0.3 && t > b && (s.a < -30 || s.a < b + 1.2)) b = t;
        }
        c.zf = g;
        c.zb = b > -INF ? b : g;
      }
    // open sky per column top: height of the highest thing
    this.hi = new Float32Array(W * H).fill(-INF);
    for (let i = 0; i < W * H; i++)
      for (const s of this.cols[i])
        if (!s.dyn) this.hi[i] = Math.max(this.hi[i], s.b + Math.max(0, s.gx) + Math.max(0, s.gy));
  }
  sky(x: number, y: number, z: number) {
    // 0..1, how much sky a surface point sees
    let v = 0,
      w = 0;
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        const X = x + i,
          Y = y + j;
        if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) continue;
        const k = 1 / (1 + i * i + j * j),
          d = this.hi[Y * this.W + X] - z;
        w += k;
        v += d < 0.6 ? k : k * clamp(1 - (d - 0.6) / (3 + Math.hypot(i, j) * 4), 0, 1) * (i || j ? 0.8 : 0);
      }
    return w ? clamp((v / w) * 1.12, 0, 1) : 1;
  }
  regionAt(x: number, y: number, z: number) {
    const i = Math.floor(y) * this.W + Math.floor(x);
    let best = null,
      bz = INF;
    for (const r of this.regions) {
      const c = r.cells.get(i);
      if (c && z < c.zc + 0.3 && z > (r.deep ? c.zlo : Math.max(c.zlo, c.zf - 6)) - 1.2 && c.zc < bz) {
        bz = c.zc;
        best = r;
      }
    }
    return best;
  }
  // 切り口と部屋の床の境目に、ふちの線を引く向き
  cutEdges(W: number, H: number, out: Uint8Array, vis: Uint8Array, cells: Map<number, RegionCell>) {
    // edge mask between cut wall and room floor: N,E,S,W
    // (pillars inside a room that go up through its ceiling get the same outline as the walls)
    const pil = new Uint8Array(W * H);
    for (const [i, c] of cells)
      if (this.cols[i].some((s) => !s.dyn && !s.ghost && s.a < c.zc - 0.3 && s.b > c.zc - 0.05)) pil[i] = 1;
    const on = (k: number) => vis[k] && !pil[k];
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (on(i)) continue;
        out[i * 4 + 2] =
          (on(i - W) ? 1 : 0) |
          (on(i + 1) ? 2 : 0) |
          (on(i + W) ? 4 : 0) |
          (on(i - 1) ? 8 : 0) |
          (on(i - W - 1) ? 16 : 0) |
          (on(i - W + 1) ? 32 : 0) |
          (on(i + W + 1) ? 64 : 0) |
          (on(i + W - 1) ? 128 : 0);
      }
  }

  // 部屋の外の空き。部屋から空きをたどって 4 マスまで
  openAir(
    W: number,
    H: number,
    vis: Uint8Array,
    seen: Uint8Array,
    cells: Map<number, RegionCell>,
    airAt: (k: number, z: number) => boolean,
    topAt: (k: number, z: number) => number,
  ) {
    let q = [];
    for (const [i, c] of cells) if (airAt(i, c.zf + 1)) q.push([i, c.zf + 1]);
    for (let n = 0; n < 4 && q.length; n++) {
      const nx = [];
      for (const [i, z] of q)
        for (const k of [i - 1, i + 1, i - W, i + W])
          if (k >= 0 && k < W * H && !vis[k] && !seen[k] && airAt(k, z)) {
            seen[k] = topAt(k, z) > z - 4.2 ? 2 : 1;
            nx.push([k, z]);
          }
      q = nx;
    }
  }

  // clip height + reveal per tile, RGBA8: R = clip z*4+128, G = reveal, B = edge mask of cut surface, A = light blocker height
  clipMap(r: Region | null, flags: Record<string, number>) {
    const { W, H } = this,
      out = new Uint8Array(W * H * 4);
    const enc = (z: number) => clamp(Math.floor(z * 4 + 128 + 1e-3), 0, 255);
    if (!r) {
      for (let i = 0; i < W * H; i++) {
        out[i * 4] = 255;
        out[i * 4 + 1] = 249;
        out[i * 4 + 3] = 255;
      }
      return out;
    }
    const lim = new Float32Array(W * H).fill(INF),
      rev = new Float32Array(W * H),
      base = new Float32Array(W * H).fill(INF);
    const vis = new Uint8Array(W * H),
      zr = new Float32Array(W * H),
      seen = new Uint8Array(W * H),
      wall = new Uint8Array(W * H);
    let zmin = INF;
    // a rock pillar that reaches the ceiling is wall like any other wall: cut at the floor and outlined, so that it cannot be taken for a pit
    const cells = r.pillars
      ? new Map(
          [...r.cells].filter(
            ([i, c]) => !this.cols[i].some((s) => !s.dyn && !s.ghost && s.a < c.zf + 0.5 && s.b > c.zc - 0.3),
          ),
        )
      : r.cells;
    for (const [i, c] of cells) {
      vis[i] = 1;
      zmin = Math.min(zmin, c.zf);
    }
    for (const [i, c] of cells) {
      const x = i % W,
        y = (i / W) | 0;
      for (let n = 1, N = Math.max(12, Math.ceil(c.zc - c.zf) + 1); n <= N && y + n < H; n++) {
        const k = i + n * W;
        if (!vis[k]) lim[k] = Math.min(lim[k], Math.max(c.zf, r.floor ?? -99) + n - 1 + 0.3);
      }
      for (let j = -4; j <= 4; j++)
        for (let q = -4; q <= 4; q++) {
          const X = x + q,
            Y = y + j;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const k = Y * W + X;
          if (vis[k]) continue;
          const d = Math.max(Math.abs(q), Math.abs(j));
          const v = d <= 1 ? 1 : d === 2 ? 0.55 : d === 3 ? 0.22 : 0.06;
          if (v > rev[k]) {
            rev[k] = v;
            zr[k] = c.zf + 1;
          }
          if (d <= 2 || base[k] === INF) base[k] = Math.min(base[k], c.zc);
        }
    }
    // open air next to a room belongs to the picture only where the room really opens onto it: walk outwards through the air, four tiles at most
    const airAt = (k: number, z: number) => {
        for (const s of this.cols[k]) if (!s.ghost && !s.lift && s.a < z && s.b > z) return false;
        return true;
      },
      topAt = (k: number, z: number) => {
        let t = -99;
        for (const s of this.cols[k]) if (!s.ghost && !s.lift && s.b <= z + 0.01 && s.b > t) t = s.b;
        return t;
      };
    {
      this.openAir(W, H, vis, seen, cells, airAt, topAt);
    }
    for (let k = 0; k < W * H; k++)
      if (!vis[k] && rev[k] > 0 && seen[k] !== 2) {
        if (airAt(k, zr[k])) rev[k] = 0;
        else {
          const t = Math.max(...this.cols[k].filter((s) => !s.ghost && s.a < zr[k] && s.b > zr[k]).map((s) => s.b));
          if (t < Math.min(lim[k], base[k]) - 0.3) rev[k] = 0;
          else wall[k] = 2;
        }
      }
    for (let i = 0; i < W * H; i++) {
      let clip, rv;
      if (vis[i]) {
        clip = r.cells.get(i)!.zc;
        rv = 1;
      } else {
        rv = rev[i];
        clip = Math.min(lim[i], rv > 0 ? base[i] : zmin);
      }
      out[i * 4] = enc(clip);
      out[i * 4 + 1] = Math.round(rv * 255);
      // blocker: top of the span that stands in the room at this tile
      out[i * 4 + 3] = vis[i]
        ? enc(r.solid || r.cells.get(i)!.so ? r.cells.get(i)!.zf : r.cells.get(i)!.zb!)
        : seen[i] === 2
          ? enc(topAt(i, zr[i] || 0))
          : 255;
    }
    for (const e of r.extra)
      if (!e.flag || flags[e.flag])
        this.each(e.x0, e.y0, e.x1, e.y1, (x, y, c, i) => {
          if (!vis[i]) {
            seen[i] = 3;
            wall[i] = 0;
            out[i * 4] = enc(e.clip ?? 31);
            out[i * 4 + 1] = Math.round((e.reveal ?? 1) * 255);
            out[i * 4 + 3] = enc(e.z ?? 0);
          }
        });
    this.cutEdges(W, H, out, vis, cells);
    // the two lowest bits of the reveal. 1: the south face of this column may be seen, 2: solid wall at room height, only its cut is drawn and nothing below it, 4: nothing below the floor (channel A) either
    for (let i = 0; i < W * H; i++) {
      const f = i + W < W * H && (vis[i + W] || seen[i + W] > 1) ? 1 : 0;
      out[i * 4 + 1] =
        (out[i * 4 + 1] & 248) | f | wall[i] | ((vis[i] && (r.solid || r.cells.get(i)!.so)) || seen[i] === 2 ? 4 : 0);
    }
    return out;
  }

  // ---- navigation: one node per standable surface
  buildNav(clear = 1.7) {
    const { W, H } = this;
    const N: NavNode[] = [];
    const at: (NavNode[] | null)[] = Array.from({ length: W * H }, () => null);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = this.cols[y * W + x];
        for (const s of c) {
          if (s.dyn && !s.nav) continue;
          if ((s.ghost && !(s.dyn && s.nav)) || s.nowalk)
            continue; /* a bridge that is still up gets its nodes too: they are blocked until it lies */
          const z = this.top(s, 0.5, 0.5);
          let ok = true;
          for (const o of c)
            if (o !== s && !o.dyn && !o.ghost && o.a < z + clear && this.top(o, 0.5, 0.5) > z + 0.05) {
              ok = false;
              break;
            }
          if (!ok) continue;
          const n = { id: N.length, x, y, z, s, e: [-1, -1, -1, -1], block: 0 };
          N.push(n);
          (at[y * W + x] ??= []).push(n);
        }
      }
    const D = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ];
    for (const n of N)
      for (let d = 0; d < 4; d++) {
        const x = n.x + D[d][0],
          y = n.y + D[d][1];
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const l = at[y * W + x];
        if (!l) continue;
        const za = this.top(n.s, 0.5 + D[d][0] * 0.5, 0.5 + D[d][1] * 0.5);
        for (const m of l) {
          const zb = this.top(m.s, 0.5 - D[d][0] * 0.5, 0.5 - D[d][1] * 0.5);
          if (Math.abs(za - zb) <= 0.42) {
            n.e[d] = m.id;
            break;
          }
        }
      }
    this.nav = N;
    this.navAt = at;
    this.D4 = D;
    return N;
  }
  nodeAt(x: number, y: number, z: number, tol = 1.2) {
    const tx = Math.floor(x),
      ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= this.W || ty >= this.H) return null;
    const l = this.navAt[ty * this.W + tx];
    if (!l) return null;
    let b = null,
      bd = tol;
    for (const n of l) {
      const d = Math.abs(this.top(n.s, x - tx, y - ty) - z);
      if (d < bd) {
        bd = d;
        b = n;
      }
    }
    return b;
  }
}
