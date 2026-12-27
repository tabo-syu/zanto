// 町の記憶の場面を描く
import { lerp, sat, smooth, damp } from '../../math/numbers';
import { hash } from '../../math/random';
import { PUP, OUTC } from '../art/characters';
import { G } from '../../rules/game_state';
import { V, own } from './view_state';
import { AMB, MAG, light } from './lights';
import { addParticle } from './particles';
import { drawn } from './cut_away';
import { isInMist } from './mood';
import { isFolk } from '../art/folk';
import { memOf, EPILOGUE } from '../../stage/memories';
import type { XYZ, Vec4, Vec3 } from '../../math/vector';
import type { FolkPose } from '../art/folk';
import type { Keys, Track, Actor, ThingKind, Scene } from '../../stage/memories';
import type { Env } from '../webgl/renderer';

// ------------------------------------------------------------------ where an actor is at a given moment
const step = <T>(L: Keys<T> | undefined, t: number, d: T): [T, T, number] => {
  let v = d,
    was = d,
    t0 = -9;
  if (L)
    for (const [q, x] of L) {
      if (t < q) break;
      was = t0 < -8 ? x : v;
      v = x;
      t0 = q;
    }
  return [v, was, t - t0];
};
const num = <D extends number | undefined>(L: Track | undefined, t: number, d: D): number | D => {
  if (L === undefined) return d;
  if (typeof L === 'number') return L;
  if (t <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++)
    if (t < L[i][0]) return lerp(L[i - 1][1], L[i][1], (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
  return L[L.length - 1][1];
};
const where = (P: Actor['p'], t: number) => {
  let s = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1],
      b = P[i],
      D = Math.hypot(b[1] - a[1], b[2] - a[2]);
    if (t < b[0]) {
      const u = sat((t - a[0]) / (b[0] - a[0]));
      return {
        x: lerp(a[1], b[1], u),
        y: lerp(a[2], b[2], u),
        z: lerp(a[3] || 0, b[3] || 0, u),
        v: t > a[0] ? D / (b[0] - a[0]) : 0,
        s: s + D * u,
        d: Math.atan2(b[2] - a[2], b[1] - a[1]),
      };
    }
    s += D;
  }
  const q = P[P.length - 1],
    w = P.length > 1 ? P[P.length - 2] : null;
  return { x: q[1], y: q[2], z: q[3] || 0, v: 0, s, d: w ? Math.atan2(q[2] - w[2], q[1] - w[1]) : null };
};
export const memPose = (o: Actor, t: number, time: number, seed: number): XYZ & { s: FolkPose } => {
  // everything a puppet needs, for the moment t
  const w = where(o.p, t),
    mv = o.mvk === 0 ? 0 : sat((w.v - 0.12) * 1.6),
    [dg] = step<number | undefined>(o.d, t, undefined);
  const dir = o.face !== undefined ? o.face : mv > 0.2 || dg === undefined ? (w.d ?? Math.PI / 2) : dg;
  const [a, from, at] = step<FolkPose['pose']>(o.a, t, o.k === 'bird' ? 'idle' : 'stand'),
    [hold] = step(o.h, t, null),
    g = o.g ?? 1;
  return {
    x: w.x,
    y: w.y,
    z: w.z,
    s: {
      k: o.k,
      dir,
      pose: a,
      from,
      pk: smooth(0, 0.26, at),
      ph: w.s * (o.k === 'bird' ? 3.4 / g : o.k === 'girl' ? 5.4 : 3.6),
      mv,
      hold,
      lamp: num(o.lamp, t, 1),
      lit: num(o.lit, t, 1),
      cap: num(o.cap, t, 0),
      tip: num(o.tip, t, undefined),
      g,
      fire: num(o.fire, t, 0),
      gk: num(o.gk, t, 1),
      py: o.py || 0,
      n: step(o.n, t, 0)[0],
      shake: num(o.shake, t, 0),
      a: num(o.a0, t, 0),
      wind: num(o.wind, t, 0),
      hue: o.bad && t > o.bad ? 'bad' : null,
      time,
      seed,
      real: o.real,
    },
  };
};
const CELL: Record<'folk' | ThingKind, Vec4> = {
  folk: [46, 48, 23, 40],
  nest: [16, 10, 8, 8],
  egg: [12, 10, 6, 8],
  shell: [14, 8, 7, 6],
  floorlamp: [12, 14, 6, 12],
  post: [12, 32, 6, 29],
  bowl: [48, 46, 24, 42],
  crank: [28, 30, 14, 26],
  vat: [22, 26, 11, 23],
  boat: [50, 24, 22, 21],
  flame: [24, 30, 12, 27],
};
export const memKind = (o: Actor) => (o.k === 'bird' ? 'mbird' : isFolk(o.k) ? 'folk' : 'mthing');

export const memCell = (o: Actor): Vec4 => {
  if (o.k === 'bird') {
    const g = o.g ?? 1;
    return [Math.ceil(44 * g + 26), Math.ceil(30 * g + 14), Math.ceil(22 * g + 13), Math.ceil(25 * g + 9)];
  }
  return CELL[isFolk(o.k) ? 'folk' : o.k];
};

// ------------------------------------------------------------------ drawing one moment of a scene into the world
const scene = (m: Scene, O: XYZ, t: number, k: number, br: number, still: number) => {
  m.act.forEach((o, i) => {
    let f = (o.in === undefined ? 1 : sat((t - o.in) * 3.2)) * (o.out === undefined ? 1 : sat((o.out - t) * 3.2)) * k;
    if (f < 0.02) return;
    const q = memPose(o, t, G.time, i * 0.37),
      x = O.x + q.x,
      y = O.y + q.y,
      z = O.z + q.z;
    const c = V.stage.cell(...memCell(o));
    if (!c) return;
    const bird = o.k === 'bird',
      L = q.s;
    PUP[memKind(o)](V.stage.p, L);
    if (o.real) V.stage.outline(OUTC);
    V.dyn.push({
      x,
      y,
      z,
      u: c.u,
      v: c.v,
      w: c.w,
      h: c.h,
      ox: c.ox,
      oy: c.oy,
      r: 128 * br,
      g: 128 * br,
      b: 128 * br,
      a: 255 * f,
      sky: 255,
      flags: 8 | 16,
    });
    if (!o.real)
      V.g.fx(
        1,
        x,
        y + 0.1,
        z + (bird ? 0.9 * L.g : 0.6),
        bird ? 26 * L.g : 15,
        bird ? 24 * L.g : 17,
        255,
        150,
        60,
        34 * f * br,
        0,
        0,
        0,
        0,
        -1,
        2,
        1,
      );
    f *= still ? 0.42 : 1; /* what waits only glimmers */
    if (L.cap > 0.5 && L.lit > 0.1) light(x, y + 0.2, z + 1.3, L.hue ? 3 : 3.4, L.hue ? MAG : AMB, 0.6 * f * L.lit);
    else if (L.hold === 'lamp' || L.hold === 'lamps' || L.hold === 'big')
      light(x, y + 0.3, z + 0.8, L.hold === 'big' ? 3.4 : 4.6, AMB, (L.hold === 'big' ? 0.55 : 0.95) * f * L.lamp);
    else if (o.k === 'post') light(x, y + 0.3, z + 1.4, 4, AMB, 0.85 * f * L.lamp);
    else if (o.k === 'floorlamp') light(x, y + 0.3, z + 0.5, 3.6, AMB, 0.9 * f * L.lamp);
    else if (o.k === 'bowl' || o.k === 'flame') light(x, y + 0.4, z + 1.2, 7.5, AMB, 1.5 * f * L.lamp);
    else if (bird && L.fire > 0.05) light(x, y + 0.3, z + 0.9 * L.g, 3 + 3 * L.g, AMB, 1.2 * f * L.fire);
    if (memKind(o) === 'folk' && !o.real) light(x, y + 0.3, z + 0.7, 1.9, AMB, 0.38 * f);
    if (!still && !o.real && G.frame % 5 === i % 5 && memKind(o) !== 'mthing')
      addParticle(
        x + (hash(G.frame, i) - 0.5) * 0.5,
        y,
        z + hash(G.frame, i, 2) * 1.1,
        0,
        0,
        0.7 + hash(G.frame, i, 3) * 0.6,
        0.8,
        1,
        hash(G.frame, i, 4) < 0.5 ? 0xffc35e : 0xec8a32,
        { g: -0.02, em: 1, floor: 0, sway: 2 },
      );
  });
};
// the ones still waiting, and the one that is being told
export const drawMemories = (dt: number) => {
  const p = G.player;
  for (const i of G.items) {
    if (i.kind !== 'mem' || i.got || (i.after && !G.flags[i.after])) continue;
    const m = memOf(i.id);
    if (
      !m ||
      Math.abs(i.x * 16 - V.x0 - V.vw / 2) > V.vw / 2 + 90 ||
      Math.abs((i.y - i.z) * 16 - V.y0 - V.vh / 2) > V.vh / 2 + 90 ||
      !drawn(i.x, i.y, i.z) ||
      isInMist(i.x, i.y, i.z)
    )
      continue;
    const d = Math.hypot(i.x - p.x, i.y - p.y),
      near = sat(1.6 - d / 5);
    const o = own(i);
    o.k = damp(o.k ?? 0, 1, 2, dt);
    const n = Math.sin(G.time * 1.9 + i.x) * 0.06 + (hash(G.frame >> 2, i.x | 0) < 0.05 ? -0.22 : 0);
    scene(m, i, 0, o.k, 0.5 + 0.22 * near + n, 1);
    V.g.fx(
      3,
      i.x,
      i.y + 0.1,
      i.z + 0.04,
      17,
      17,
      255,
      178,
      92,
      80,
      9 + Math.sin(G.time * 1.7) * 1.4,
      1.1,
      0,
      0,
      1,
      1.3,
      0.7,
    );
    if (G.frame % 9 === 0)
      addParticle(
        i.x + (hash(G.frame, 1) - 0.5) * 1.6,
        i.y + (hash(G.frame, 2) - 0.5) * 0.7,
        i.z + 0.1,
        0,
        0,
        0.9,
        1.3,
        1,
        hash(G.frame, 3) < 0.5 ? 0xffc35e : 0xec8a32,
        { g: -0.02, em: 1, floor: 0, sway: 2 },
      );
  }
  const M = G.memo;
  if (M) {
    const m = M.m,
      t = M.t,
      k = sat(0.72 + t) * sat((M.end - t) * 1.4);
    scene(m, M.o, Math.min(t, m.len), k, lerp(0.7, 1, sat(t * 1.4)), 0);
    if (m.wind && t < m.wind)
      for (let i = 0; i < 2; i++)
        addParticle(
          M.o.x - 6 + hash(G.frame, i) * 3,
          M.o.y - 2.4 + hash(G.frame, i, 2) * 4.4,
          M.o.z + hash(G.frame, i, 3) * 2.6,
          15,
          0.4,
          0.2,
          0.5,
          1,
          0x9ab0e0,
          { g: 0, em: 0, drag: 0.2, floor: 0 },
        );
    if (t > M.end - 1 && G.frame % 2 === 0)
      for (const o of m.act) {
        if (memKind(o) === 'mthing' || o.real || (o.out !== undefined && o.out < m.len)) continue;
        const w = where(o.p, m.len);
        addParticle(
          M.o.x + w.x + (hash(G.frame, 7) - 0.5) * 0.7,
          M.o.y + w.y,
          M.o.z + w.z + hash(G.frame, 8) * 1.3,
          0,
          0,
          2.2,
          0.9,
          1,
          hash(G.frame, 9) < 0.5 ? 0xffe0a0 : 0xec8a32,
          { g: -0.05, em: 1, floor: 0, sway: 3 },
        );
      }
  }
  if (M && M.m === EPILOGUE) {
    const t = M.t,
      u = sat(t / 4.2),
      x = M.o.x + 0.1,
      y = M.o.y + lerp(9.2, 2.5, smooth(0, 1, u)),
      a = t < 4.1 ? V.at.map['cat' + (((t * 7) | 0) & 1)] : V.at.map[t > 6.5 ? 'cat2' : 'cat0'];
    V.g.sprite({
      x,
      y,
      z: M.o.z + (t < 4.1 ? Math.abs(Math.sin(t * 11)) * 0.06 : 0),
      u: a.u,
      v: a.v,
      w: a.w,
      h: a.h,
      ox: -a.ax,
      oy: -a.ay,
      flags: 0,
      sky: 255,
    });
    V.g.fx(1, x, y + 0.05, M.o.z + 0.03, 9, 4, 8, 3, 20, 110, 0, 0, 0, 0, 1, 1.2, 0);
    if (t > 5.2 && t < 10.4) light(M.o.x + 1.4, M.o.y + 1.2, M.o.z + 1, 3.4, AMB, 0.7);
  }
  V.memK = damp(V.memK, M && M.t < M.end - 0.7 ? num(M.m.dark, M.t, 0.8) : 0, 2.6, dt);
};
// the evening gives way while something is remembered
export const darkenForMemory = (E: Env, k: number): Env => {
  const c = ([r, g, b]: Vec3, q: number): Vec3 => [r * (1 - q * k), g * (1 - q * k), b * (1 - q * k)];
  return {
    ...E,
    sunI: E.sunI * (1 - 0.74 * k),
    amb: c(E.amb, 0.48),
    ambLo: c(E.ambLo, 0.4),
    fog: c(E.fog, 0.5),
    bg0: c(E.bg0, 0.55),
    bg1: c(E.bg1, 0.55),
    vig: lerp(E.vig, 0.7, k),
    bloom: lerp(E.bloom, 1.0, k),
  };
};
