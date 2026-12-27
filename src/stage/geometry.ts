// World geometry: every tile is a column of solid spans [a,b] (b may slope). All collision, sight,
// cut-away maps, navigation and the render mesh come from this one structure.
import { clamp } from '../math/numbers';
import type { Collider, Column, NavNode, Region, RegionCell, Span } from './types';

export const FAR_AWAY = 1e6;
type Side = 'n' | 'e' | 's' | 'w';

export class Geometry {
  width: number;
  height: number;
  columns: Column[];
  regions: Region[];
  regionByName: Record<string, Region>;
  emptyColumn: Column;
  roomWalls: Map<number, { bottom: number; top: number; sideTile: string }[]>;
  /** 列ごとの、いちばん高い所。finish が作る */
  declare highest: Float32Array;
  // 敵の歩ける面。buildNav が作る
  declare navNodes: NavNode[];
  declare navNodesAt: (NavNode[] | null)[];
  declare directions: number[][];
  /** ground が最後に見つけた区間 */
  declare lastSpan: Span | null;
  constructor(W: number, H: number) {
    this.width = W;
    this.height = H;
    this.columns = Array.from({ length: W * H }, () => []);
    this.regions = [];
    this.regionByName = {};
    this.emptyColumn = [];
    this.roomWalls = new Map(); // idx → [{a,b,f}] : wall material seen from inside a room
  }
  columnAt(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.width || y >= this.height ? this.emptyColumn : this.columns[y * this.width + x];
  }
  each(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, c: Column, i: number) => void) {
    for (let y = Math.max(0, y0); y <= Math.min(this.height - 1, y1); y++)
      for (let x = Math.max(0, x0); x <= Math.min(this.width - 1, x1); x++)
        f(x, y, this.columns[y * this.width + x], y * this.width + x);
  }

  // ---- constructive ops
  subtract(c: Span[], a: number, b: number, fm?: string, ff?: string) {
    // remove volume [a,b] from a column
    for (let i = c.length - 1; i >= 0; i--) {
      const s = c[i],
        hi = s.top + Math.max(0, s.slopeX) + Math.max(0, s.slopeY);
      if (s.bottom >= b - 1e-6 || hi <= a + 1e-6) continue;
      c.splice(i, 1);
      if (s.bottom < a - 1e-6)
        c.push({
          bottom: s.bottom,
          top: a,
          slopeX: 0,
          slopeY: 0,
          topTile: fm ?? s.topTile,
          sideTile: ff ?? s.sideTile,
        });
      if (hi > b + 1e-6) c.push({ ...s, bottom: b });
    }
  }
  sort(c: Span[]) {
    c.sort((p, q) => p.bottom - q.bottom);
  }
  box(x0: number, y0: number, x1: number, y1: number, a: number, b: number, m: string, f: string) {
    this.each(x0, y0, x1, y1, (x, y, c) => {
      this.subtract(c, a, b);
      c.push({ bottom: a, top: b, slopeX: 0, slopeY: 0, topTile: m, sideTile: f });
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
      this.subtract(c, a, b, fm, ff);
      this.sort(c);
    });
    return this;
  }
  paint(x0: number, y0: number, x1: number, y1: number, z: number, m: string, f?: string) {
    this.each(x0, y0, x1, y1, (x, y, c) => {
      for (const s of c)
        if (Math.abs(s.top - z) < 0.51) {
          if (m) s.topTile = m;
          if (f) s.sideTile = f;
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
      this.subtract(c, a, hi);
      c.push({ bottom: a, top: b, slopeX: gx, slopeY: gy, topTile: m, sideTile: f });
      this.sort(c);
    });
    return this;
  }

  // ---- interiors (cut-away regions)
  region(name: string, o: Partial<Region> = {}) {
    const r = { id: this.regions.length + 1, name, cells: new Map(), extra: [], dark: 1, ...o };
    this.regions.push(r);
    this.regionByName[name] = r;
    return r;
  }
  room(name: string, x0: number, y0: number, x1: number, y1: number, zf: number, zc: number, fm: string, ff: string) {
    this.carve(x0, y0, x1, y1, zf, zc, fm);
    if (ff)
      this.each(x0, y0, x1, y1, (x, y, c, i) => {
        if (!this.roomWalls.has(i)) this.roomWalls.set(i, []);
        this.roomWalls.get(i)!.push({ bottom: zf, top: zc, sideTile: ff });
      });
    this.addCells(name, x0, y0, x1, y1, zc, zf);
    return this;
  }
  addCells(name: string, x0: number, y0: number, x1: number, y1: number, zc: number, zlo = -FAR_AWAY) {
    const r = this.regionByName[name];
    this.each(x0, y0, x1, y1, (x, y, c, i) => r.cells.set(i, { ceiling: zc, bottom: zlo, floor: 0 }));
    return this;
  }

  // ---- queries (all in tile units, continuous)
  surfaceAt(s: Span, fx: number, fy: number) {
    return s.top + s.slopeX * fx + s.slopeY * fy;
  }
  ground(x: number, y: number, z: number, step = 0.42) {
    // highest surface not above z+step
    const tx = Math.floor(x),
      ty = Math.floor(y),
      c = this.columnAt(tx, ty),
      fx = x - tx,
      fy = y - ty;
    let best = -FAR_AWAY,
      sp = null;
    for (const s of c) {
      if (s.ghost) continue;
      const t = s.top + s.slopeX * fx + s.slopeY * fy;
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
    const c = this.columnAt(Math.floor(x), Math.floor(y));
    let best = FAR_AWAY;
    for (const s of c) if (!s.ghost && s.bottom >= z - 0.05 && s.bottom < best) best = s.bottom;
    return best;
  }
  isSolid(x: number, y: number, lo: number, hi: number) {
    // is there matter in [lo,hi] at this point
    const tx = Math.floor(x),
      ty = Math.floor(y),
      c = this.columnAt(tx, ty),
      fx = x - tx,
      fy = y - ty;
    for (const s of c) if (!s.ghost && s.bottom < hi && s.top + s.slopeX * fx + s.slopeY * fy > lo) return true;
    return false;
  }
  hasLineOfSight(ax: number, ay: number, az: number, bx: number, by: number, bz: number, stepLen = 0.3) {
    const d = Math.hypot(bx - ax, by - ay, bz - az),
      n = Math.ceil(d / stepLen);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const z = az + (bz - az) * t;
      if (this.isSolid(ax + (bx - ax) * t, ay + (by - ay) * t, z - 0.02, z + 0.02)) return false;
    }
    return true;
  }
  // push a vertical cylinder out of walls. returns true if touched
  collide(e: Collider, step = 0.42) {
    let hit = false;
    const r = e.radius;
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
          const c = this.columnAt(tx, ty);
          let block = false;
          for (const s of c) {
            if (s.ghost) continue;
            const t = s.top + s.slopeX * (nx - tx) + s.slopeY * (ny - ty);
            if (s.bottom < e.z + e.height && t > e.z + step) {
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
              if (l < ml && !this.isSolid(px, py, e.z + step, e.z + e.height)) {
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
        e.pushX = bx;
        e.pushY = by;
      }
      if (!moved) break;
    }
    return hit;
  }

  // ---- finishing: sky exposure, region floors
  finish() {
    const { width: W, height: H } = this;
    for (const r of this.regions)
      for (const [i, c] of r.cells) {
        let g = -FAR_AWAY,
          b = -FAR_AWAY;
        for (const s of this.columns[i]) {
          const t = this.surfaceAt(s, 0.5, 0.5);
          if (t < c.ceiling - 0.3 && t > g) g = t;
          if (t < c.ceiling - 0.3 && t > b && (s.bottom < -30 || s.bottom < b + 1.2)) b = t;
        }
        c.floor = g;
        c.groundFloor = b > -FAR_AWAY ? b : g;
      }
    // open sky per column top: height of the highest thing
    this.highest = new Float32Array(W * H).fill(-FAR_AWAY);
    for (let i = 0; i < W * H; i++)
      for (const s of this.columns[i])
        if (!s.dynamic)
          this.highest[i] = Math.max(this.highest[i], s.top + Math.max(0, s.slopeX) + Math.max(0, s.slopeY));
  }
  sky(x: number, y: number, z: number) {
    // 0..1, how much sky a surface point sees
    let v = 0,
      w = 0;
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        const X = x + i,
          Y = y + j;
        if (X < 0 || Y < 0 || X >= this.width || Y >= this.height) continue;
        const k = 1 / (1 + i * i + j * j),
          d = this.highest[Y * this.width + X] - z;
        w += k;
        v += d < 0.6 ? k : k * clamp(1 - (d - 0.6) / (3 + Math.hypot(i, j) * 4), 0, 1) * (i || j ? 0.8 : 0);
      }
    return w ? clamp((v / w) * 1.12, 0, 1) : 1;
  }
  regionAt(x: number, y: number, z: number) {
    const i = Math.floor(y) * this.width + Math.floor(x);
    let best = null,
      bz = FAR_AWAY;
    for (const r of this.regions) {
      const c = r.cells.get(i);
      if (
        c &&
        z < c.ceiling + 0.3 &&
        z > (r.deep ? c.bottom : Math.max(c.bottom, c.floor - 6)) - 1.2 &&
        c.ceiling < bz
      ) {
        bz = c.ceiling;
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
      if (this.columns[i].some((s) => !s.dynamic && !s.ghost && s.bottom < c.ceiling - 0.3 && s.top > c.ceiling - 0.05))
        pil[i] = 1;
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
    for (const [i, c] of cells) if (airAt(i, c.floor + 1)) q.push([i, c.floor + 1]);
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
    const { width: W, height: H } = this,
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
    const lim = new Float32Array(W * H).fill(FAR_AWAY),
      rev = new Float32Array(W * H),
      base = new Float32Array(W * H).fill(FAR_AWAY);
    const vis = new Uint8Array(W * H),
      zr = new Float32Array(W * H),
      seen = new Uint8Array(W * H),
      wall = new Uint8Array(W * H);
    let zmin = FAR_AWAY;
    // a rock pillar that reaches the ceiling is wall like any other wall: cut at the floor and outlined, so that it cannot be taken for a pit
    const cells = r.pillars
      ? new Map(
          [...r.cells].filter(
            ([i, c]) =>
              !this.columns[i].some(
                (s) => !s.dynamic && !s.ghost && s.bottom < c.floor + 0.5 && s.top > c.ceiling - 0.3,
              ),
          ),
        )
      : r.cells;
    for (const [i, c] of cells) {
      vis[i] = 1;
      zmin = Math.min(zmin, c.floor);
    }
    for (const [i, c] of cells) {
      const x = i % W,
        y = (i / W) | 0;
      for (let n = 1, N = Math.max(12, Math.ceil(c.ceiling - c.floor) + 1); n <= N && y + n < H; n++) {
        const k = i + n * W;
        if (!vis[k]) lim[k] = Math.min(lim[k], Math.max(c.floor, r.floor ?? -99) + n - 1 + 0.3);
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
            zr[k] = c.floor + 1;
          }
          if (d <= 2 || base[k] === FAR_AWAY) base[k] = Math.min(base[k], c.ceiling);
        }
    }
    // open air next to a room belongs to the picture only where the room really opens onto it: walk outwards through the air, four tiles at most
    const airAt = (k: number, z: number) => {
        for (const s of this.columns[k]) if (!s.ghost && !s.lift && s.bottom < z && s.top > z) return false;
        return true;
      },
      topAt = (k: number, z: number) => {
        let t = -99;
        for (const s of this.columns[k]) if (!s.ghost && !s.lift && s.top <= z + 0.01 && s.top > t) t = s.top;
        return t;
      };
    {
      this.openAir(W, H, vis, seen, cells, airAt, topAt);
    }
    for (let k = 0; k < W * H; k++)
      if (!vis[k] && rev[k] > 0 && seen[k] !== 2) {
        if (airAt(k, zr[k])) rev[k] = 0;
        else {
          const t = Math.max(
            ...this.columns[k].filter((s) => !s.ghost && s.bottom < zr[k] && s.top > zr[k]).map((s) => s.top),
          );
          if (t < Math.min(lim[k], base[k]) - 0.3) rev[k] = 0;
          else wall[k] = 2;
        }
      }
    for (let i = 0; i < W * H; i++) {
      let clip, rv;
      if (vis[i]) {
        clip = r.cells.get(i)!.ceiling;
        rv = 1;
      } else {
        rv = rev[i];
        clip = Math.min(lim[i], rv > 0 ? base[i] : zmin);
      }
      out[i * 4] = enc(clip);
      out[i * 4 + 1] = Math.round(rv * 255);
      // blocker: top of the span that stands in the room at this tile
      out[i * 4 + 3] = vis[i]
        ? enc(r.solid || r.cells.get(i)!.solid ? r.cells.get(i)!.floor : r.cells.get(i)!.groundFloor!)
        : seen[i] === 2
          ? enc(topAt(i, zr[i] || 0))
          : 255;
    }
    for (const e of r.extra)
      if (!e.flag || flags[e.flag])
        this.each(e.minX, e.minY, e.maxX, e.maxY, (x, y, c, i) => {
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
        (out[i * 4 + 1] & 248) |
        f |
        wall[i] |
        ((vis[i] && (r.solid || r.cells.get(i)!.solid)) || seen[i] === 2 ? 4 : 0);
    }
    return out;
  }

  // ---- navigation: one node per standable surface
  buildNav(clear = 1.7) {
    const { width: W, height: H } = this;
    const N: NavNode[] = [];
    const at: (NavNode[] | null)[] = Array.from({ length: W * H }, () => null);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = this.columns[y * W + x];
        for (const s of c) {
          if (s.dynamic && !s.navigable) continue;
          if ((s.ghost && !(s.dynamic && s.navigable)) || s.noWalk)
            continue; /* a bridge that is still up gets its nodes too: they are blocked until it lies */
          const z = this.surfaceAt(s, 0.5, 0.5);
          let ok = true;
          for (const o of c)
            if (o !== s && !o.dynamic && !o.ghost && o.bottom < z + clear && this.surfaceAt(o, 0.5, 0.5) > z + 0.05) {
              ok = false;
              break;
            }
          if (!ok) continue;
          const n = { id: N.length, x, y, z, span: s, neighbours: [-1, -1, -1, -1], blocked: 0 };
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
        const za = this.surfaceAt(n.span, 0.5 + D[d][0] * 0.5, 0.5 + D[d][1] * 0.5);
        for (const m of l) {
          const zb = this.surfaceAt(m.span, 0.5 - D[d][0] * 0.5, 0.5 - D[d][1] * 0.5);
          if (Math.abs(za - zb) <= 0.42) {
            n.neighbours[d] = m.id;
            break;
          }
        }
      }
    this.navNodes = N;
    this.navNodesAt = at;
    this.directions = D;
    return N;
  }
  nodeAt(x: number, y: number, z: number, tol = 1.2) {
    const tx = Math.floor(x),
      ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return null;
    const l = this.navNodesAt[ty * this.width + tx];
    if (!l) return null;
    let b = null,
      bd = tol;
    for (const n of l) {
      const d = Math.abs(this.surfaceAt(n.span, x - tx, y - ty) - z);
      if (d < bd) {
        bd = d;
        b = n;
      }
    }
    return b;
  }
}
