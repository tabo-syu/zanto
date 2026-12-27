// 仕掛けと、落ちている物の絵
import { sat, smooth, easeOut, lerp } from '../../math/numbers';
import { hash } from '../../math/random';
import { half } from '../art/pixels';
import { OUTC } from '../art/characters';
import { G } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { ICON, IPAL } from '../art/icons';
import { V, own } from './view_state';
import { skyAt, rgb, px, spr, glowAt } from './brushes';
import { light, AMB, CYA, MAG } from './lights';
import { addParticle } from './particles';
import { inView } from './camera';
import { isInMist } from './mood';
import type { CellMap } from '../art/tiles';
import type { Player } from '../../rules/player/player';
import type {
  Post,
  LampObj,
  Ladder,
  Gate,
  Lid,
  Lift,
  Plank,
  Vine,
  Crackwall,
  Gear,
  Wheel,
  Lever,
  Valve,
  Cat,
  Bell,
  Fog,
  GreatLamp,
  ObjKind,
  ObjOf,
  Obj,
  Shortcut,
} from '../../stage/types';
import type { Vec3 } from '../../math/vector';

// a find lies there as what it is, a little above the ground
const ART: Record<string, Vec3[]> = {};
const lying = (k: string, x: number, y: number, z: number, b: number) => {
  const A = (ART[k] ??= (ICON[k] || '')
      .trim()
      .split('\n')
      .flatMap((r, j) =>
        [...r].flatMap((q, i): Vec3[] => (IPAL[q] ? [[i - 8, j - 16, half(parseInt(IPAL[q].slice(1), 16))]] : [])),
      )),
    c = A.length ? V.stage.cell(20, 21, 10, 18) : null;
  if (!c) return false;
  for (const [i, j, q] of A) V.stage.p.set(i, j, q);
  V.stage.outline(OUTC);
  V.dyn.push({
    x,
    y,
    z: z + 0.26 + b,
    u: c.u,
    v: c.v,
    w: c.w,
    h: c.h,
    ox: c.ox,
    oy: c.oy,
    sky: Math.max(120, skyAt(x, y, z)),
    flags: 0,
  });
  V.g.fx(1, x, y + 0.06, z + 0.03, 8, 4.4, 8, 3, 20, 150, 0, 0, 0, 0, 1, 1.3, 0);
  return true;
};
export const glint = (x: number, y: number, z: number, kind: string, fake?: number) => {
  const t = G.time * 2.2 + x,
    b = Math.sin(t) * 0.06,
    big = kind !== 'spark';
  if (big && lying(kind, x, y, z, b)) {
    glowAt(x, y, z + 0.7, 15, 0x9ff6ff, 74);
    V.g.fx(3, x, y, z + 0.04, 14, 14, 159, 246, 255, 90, 8 + Math.sin(t) * 1.2, 1.1, 0, 0, 1, 1.3, 0.7);
    const s = 1.6 + Math.max(0, Math.sin(t * 0.9)) * 3.2;
    V.g.fx(10, x + 0.36, y, z + 1.12 + b, s, s, 220, 255, 251, 255, 4.5, 0, 0, 0, -1, 9, 0.8);
    light(x, y, z + 0.7, 2.8, CYA, 0.62);
    return;
  }
  const c = big ? 0x9ff6ff : 0xffc35e;
  glowAt(x, y, z + 0.42 + b, big ? 13 : 9, c, big ? 110 : 90);
  const s = 2.4 + Math.abs(Math.sin(t * 1.3)) * (big ? 3.4 : 2.2);
  const k = rgb(c);
  V.g.fx(10, x, y, z + 0.42 + b, s, s, k[0], k[1], k[2], 255, 4.5, 0, 0, 0, -1, 7, 0.8);
  if (!fake) V.g.fx(3, x, y, z + 0.04, 14, 14, k[0], k[1], k[2], 70, 7 + Math.sin(t) * 1.2, 1.1, 0, 0, 1, 1.3, 0.7);
  light(x, y, z + 0.6, big ? 2.6 : 1.7, big ? CYA : AMB, big ? 0.5 : 0.36);
  if (big && G.frame % 14 === 0)
    addParticle(x + hash(G.frame, 1) * 0.6 - 0.3, y + hash(G.frame, 2) * 0.4 - 0.2, z + 0.2, 0, 0, 0.8, 0.9, 1, c, {
      g: 0,
      em: 1,
      floor: 0,
    });
};

// the giant's skull is a lantern too: fire in both eyes
const skullFire = (o: Post, T: number, k: number) => {
  for (const e of [-0.86, 0.8]) {
    const x = o.x + e,
      y = o.y - 1.38,
      z = o.z + 1.62,
      n = G.time * 9 + e * 7;
    if (!o.on) {
      const q = 0.5 + 0.5 * Math.sin(G.time * 2.1 + e * 3);
      px(x, y, z - 0.12, 2, 0xec8a32, 110 + 90 * q, 0.9, 14);
      glowAt(x, y, z, 8, 0xec7a32, 36 + 34 * q, -1, 14);
      continue;
    }
    glowAt(x, y, z, 17, 0xffb050, 150 * k, -1, 14);
    glowAt(x, y, z, 8, 0xfff0c0, 200 * k, -1, 15);
    for (let i = 0; i < 5; i++)
      px(
        x + (Math.sin(n + i * 1.7) * 0.1 * (5 - i)) / 5,
        y,
        z - 0.2 + i * 0.1,
        i < 3 ? 3 : 2,
        i < 2 ? 0xfff2bf : i < 4 ? 0xffc35e : 0xec8a32,
        255 * k,
        0.8,
        16,
      );
    if ((G.frame + (e > 0 ? 7 : 0)) % 11 === 0)
      addParticle(x, y + 0.1, z + 0.2, (hash(G.frame, 1) - 0.5) * 0.4, 0, 1.3, 1.3, 1, 0xffc35e, {
        g: -0.03,
        em: 1,
        floor: 0,
        sway: 2,
      });
  }
  if (o.on) {
    const q = 1 + Math.sin(G.time * 7.3) * 0.05 + Math.sin(G.time * 12.9) * 0.03;
    light(o.x, o.y + 0.5, o.z + 1.5, 8.5 * k + 0.1, AMB, (1.15 + 0.8 * (1 - sat(T / 1.6))) * q);
  }
};

const drawLamp = (o: LampObj, at: CellMap) => {
  const on = G.lampLit;
  spr(at[on ? 'lantern_on' : 'lantern'], o.x, o.y, o.z, { sky: 255 });
  if (on) {
    const q = 1 + Math.sin(G.time * 6.1) * 0.04 + Math.sin(G.time * 13.7) * 0.03,
      k = smooth(0, 1.2, G.lampT);
    light(o.x, o.y + 0.3, o.z + 1.9, 10 * k + 0.1, AMB, 1.25 * q);
    glowAt(o.x, o.y, o.z + 1.9, 36, 0xec8a32, 88 * q);
    glowAt(o.x, o.y + 0.1, o.z + 1.9, 15, 0xffe2a0, 90);
    if (G.frame % 9 === 0)
      addParticle(
        o.x + hash(G.frame, 1) - 0.5,
        o.y + 0.2,
        o.z + 2,
        (hash(G.frame, 2) - 0.5) * 0.5,
        0,
        1.2 + hash(G.frame, 3),
        1.6,
        1,
        0xffc35e,
        { g: -0.03, em: 1, floor: 0, sway: 3 },
      );
  }
};

const drawPost = (o: Post, at: CellMap) => {
  if (!inView(o.x, o.y - o.z, 110)) return;
  const T = o.on ? G.time - (o.t0 ?? -99) : 0,
    k = o.on ? smooth(0, 0.5, T) : 0;
  if (o.skull) {
    skullFire(o, T, k);
    return;
  }
  const sky = (own(o).sk ??= skyAt(o.x, o.y, o.z));
  if (o.auto) {
    spr(at[o.on ? 'toro_on' : 'toro'], o.x, o.y, o.z, { sky });
    if (o.on) {
      const q = 1 + Math.sin(G.time * 7.3 + o.x) * 0.04 + Math.sin(G.time * 12.9 + o.y) * 0.03,
        e = 1 - sat(T / 1.6);
      light(o.x, o.y + 0.2, o.z + 1.1, 4.8 * k + 3 * e * k + 0.1, AMB, 0.8 * q + 0.8 * e);
      glowAt(o.x, o.y, o.z + 1.05, 12, 0xffb050, 80 * k * q);
    }
    return;
  }
  spr(at[o.on ? 'post_on' : 'post'], o.x, o.y, o.z, { sky });
  if (o.on) {
    const q = 1 + Math.sin(G.time * 7.3 + o.x) * 0.04 + Math.sin(G.time * 12.9 + o.y) * 0.03;
    light(
      o.x + 0.4,
      o.y + 0.15,
      o.z + 1.9,
      5.4 * k + 3 * (1 - sat(T / 1.6)) * k + 0.1,
      AMB,
      0.8 * q + 0.8 * (1 - sat(T / 1.6)),
    );
    glowAt(o.x + 0.42, o.y, o.z + 1.75, 13, 0xffb050, 70 * k * q);
  } else if (o.flag) {
    const q = 0.5 + 0.5 * Math.sin(G.time * 2.1 + o.x);
    px(o.x + 0.42, o.y + 0.05, o.z + 1.62, 2, 0xec8a32, 120 + 90 * q, 0.9, 4);
    glowAt(o.x + 0.42, o.y, o.z + 1.65, 7, 0xec7a32, 40 + 40 * q);
  }
};

const drawLadder = (o: Ladder) => {
  const g = V.g;
  const h = o.z1 - o.z0,
    n = Math.max(o.rolled ? 2 : 0, Math.ceil(h * (o.rolled ? o.k : 1)));
  if (o.y - o.z1 > (V.y0 + V.vh) / 16 + 2 || o.y - o.z0 < V.y0 / 16 - 2) return;
  for (let i = 0; i < n; i++) g.quad('ladder', o.x, o.y + 0.06, o.z1 - i, 1, 1, { face: 1, sky: 0.9 });
  if (o.rolled) {
    g.quad('ladder_roll', o.x, o.y + 0.1, o.z1 + 0.1, 1, 1.25, { face: 1, sky: 1 });
    const q = 0.5 + 0.5 * Math.sin(G.time * 2.4);
    glowAt(o.x + 0.5, o.y + 0.1, o.z1 - 0.35, 9, 0x27b0c0, 70 + 60 * q);
    px(o.x + 0.5, o.y + 0.12, o.z1 - 0.3, 1, 0xdcfffb, 150 + 100 * q);
  }
};

const drawGate = (o: Gate, at: CellMap, p: Player) => {
  const g = V.g;
  if (o.kind === 'great') {
    const w = o.k * 2.55;
    if (o.k < 1) {
      g.quad('gateL', o.x0 - w, o.y + 0.5, 5, 2.5, 5, { face: 1, sky: 0.8 });
      g.quad('gateR', o.x0 + 2.5 + w, o.y + 0.5, 5, 2.5, 5, { face: 1, sky: 0.8 });
    }
  } else if (o.kind === 'door') {
    const w = 2 * (1 - o.k);
    if (w > 0.06)
      g.quad(p.y < o.y + 0.5 ? 'door_bar' : 'door', o.x0, o.y + 1.02, o.z1, w, o.z1 - o.z0, {
        face: 1,
        sky: 0.9,
      });
  } else if (o.k < 1) g.quad('bars', o.x0, o.y + 0.6, o.z1 + o.k * 4.7, 5, 5, { face: 1, sky: 0.5 });
};

const drawLid = (o: Lid) => {
  const g = V.g;
  if (o.k >= 1 && o.kind !== 'wood') return;
  if (o.kind === 'wood') {
    const s = o.k * 3.4;
    g.box(o.x0 + s, o.y0 + 0.02, o.x1 + 1 + s, o.y1 + 0.98, o.z, o.z + 0.22, 'planky', 'woodf', 0.95);
  } else
    g.box(
      o.x0,
      o.y0 - o.k * 6,
      o.x1 + 1,
      o.y1 + 1 - o.k * 6,
      o.z - 0.3 - o.k * 0.7,
      o.z - o.k * 0.7,
      'slab',
      'brick',
      0.9,
    );
};

const drawLift = (o: Lift, at: CellMap) => {
  const g = V.g;
  const F = G.flags;
  const vis = o.id === 'well' ? F.s2lid || G.region?.name === 'cave' : 1;
  if (!vis || !inView(o.x0 + 1.5, o.y0 + 1.5 - o.z, 120)) return;
  g.box(
    o.x0 + 0.03,
    o.y0 + 0.03,
    o.x1 + 0.97,
    o.y1 + 0.97,
    o.z - 0.3,
    o.z,
    o.id === 'well' ? 'planky' : 'slab',
    o.id === 'well' ? 'woodf' : 'metalf',
    o.id === 'well' ? 0.5 : 1,
  );
  if (o.id === 's4') g.quad('liftmark', o.x0, o.y0, o.z + 0.01, 3, 3, { sky: 1 });
  const top = o.id === 'well' ? Math.min(1.5, o.z + 9) : PL.towerLift.chainTop,
    a = at.chainv;
  const n = Math.min(12, Math.ceil((top - o.z) / 2));
  for (const cx of o.id === 'well' ? [o.x0 + 0.35, o.x1 + 0.65] : [o.x0 + 0.3, o.x1 + 0.7])
    for (let i = 0; i < n; i++)
      spr(a, cx, o.id === 'well' ? o.y0 + 0.15 : PL.towerLift.chainY, o.z + i * 2, { sky: 210, flags: 16 });
};

const drawPlank = (o: Plank, at: CellMap) => {
  const g = V.g;
  const X = o.x1 + 1,
    n = X - o.x0 + 0.1;
  if (!o.on) {
    spr(at.footbridge, X, PL.drawbridge.y1, o.z, { sky: 255 });
    /* the catch is only a peg in the post; whoever has read about it sees it glimmer */ if (G.seen.catch) {
      const gx = o.hx + 0.02,
        gy = o.hy;
      glowAt(gx, gy - 0.1, o.z + 1.35, 9, 0x6ff0ec, 120 + Math.sin(G.time * 4) * 40);
      V.g.fx(10, gx, gy, o.z + 1.35, 4, 4, 111, 240, 236, 255, 4, 0, 0, 0, -1, 9, 0.6);
      light(o.hx, o.hy, o.z + 1, 2.4, CYA, 0.5);
    }
    return;
  }
  const k = easeOut(o.k),
    a = (k * Math.PI) / 2,
    w = Math.sin(a) * n + 0.22,
    h = Math.cos(a) * n + 0.22;
  g.box(X - w, PL.drawbridge.y0, X, PL.drawbridge.y1, o.z - 0.22, o.z - 0.22 + h, 'planky', 'woodf', 1);
  if (o.k > 0.98)
    for (let x = o.x0; x < X; x++) {
      spr(at.wrail, x, PL.drawbridge.y0 + 0.02, o.z, { sky: 255 });
      spr(at.wrail, x, PL.drawbridge.y1 + 0.02, o.z, { sky: 255 });
    }
};

const drawVine = (o: Vine) => {
  const g = V.g;
  const t = G.time - (o.t0 ?? -9);
  if (o.on && t > 0.8) return;
  const u = o.on ? sat(t / 0.8) : 0,
    n = o.x1 - o.x0 + 1,
    h = (o.z1 - o.z0) * (1 - u);
  g.quad('creeper', o.x0 - 0.15, o.y + 1.03, o.z0 + h + 0.1, n + 0.3, h + 0.1, { face: 1, sky: 0.55 });
  if (o.on) light(o.x0 + n / 2, o.y + 1.4, o.z0 + h * 0.6, 6, AMB, 1.8 * (1 - u));
};

const drawCrackwall = (o: Crackwall) => {
  const g = V.g;
  if (!o.on) {
    g.box(o.x0, o.y, o.x1 + 1, o.y + 1, o.z0, o.z1, null, 'inwall', 0.3);
    g.quad('crack1', o.x0 - 0.4, o.y + 1.02, o.z1 - 0.3, 1.8, 1.6, { face: 1, sky: 0.4 });
  }
};

const drawGear = (o: Gear, at: CellMap) => {
  const a = ((o.a % 1.0472) + 1.0472) % 1.0472,
    i = Math.floor((a / 1.0472) * 8) % 8;
  spr(at['gear' + i], o.x, o.y, o.z, { ox: -45, oy: -45, flags: 2, sky: 90 });
  V.g.fx(1, o.x, o.y + 0.2, 0.04, 44, 40, 4, 2, 16, 120, 0, 0, 0, 0, 1, 1, 0);
};

const drawWheel = (o: Wheel, at: CellMap) => {
  const i = Math.floor(((((o.a % 0.3927) + 0.3927) % 0.3927) / 0.3927) * 6) % 6;
  if (inView(o.x, o.y - o.z, 120)) spr(at['wheel' + i], o.x, o.y, o.z, { ox: -98, oy: -98, sky: 220 });
};

const drawLever = (o: Lever, at: CellMap) => {
  spr(at[o.on && (o.sw || 0) > 0.5 ? 'lever_dn' : 'lever'], o.x, o.y, o.z, { sky: 200 });
  if (!o.on) {
    glowAt(o.x - 0.3, o.y, o.z + 0.9, 9, 0x27b0c0, 90 + Math.sin(G.time * 4) * 30);
    light(o.x, o.y + 0.3, o.z + 0.9, 2.6, CYA, 0.5);
  }
};

const drawValve = (o: Valve, at: CellMap, p: Player) => {
  const has = p.has.handle || o.on;
  spr(o.on ? at.valve : at.valve0, o.x, o.y, o.z, {
    sky: 160,
    flags: o.on ? Math.floor((o.turn || 0) * 1.5) & 1 : 0,
  });
  if (!o.on) {
    glowAt(o.x, o.y, o.z + 1.1, 9, 0x27b0c0, has ? 110 : 40);
    light(o.x, o.y + 0.3, o.z + 1, 2.6, CYA, 0.5);
  }
};

const drawCat = (o: Cat, at: CellMap) => {
  if (!inView(o.x, o.y - o.z, 30)) return;
  const T = G.time - (o.pet ?? -99),
    up = T > 0.25 && T < 4.6;
  spr(up ? at.cat2 : Math.sin(G.time * 2.1) > 0 ? at.cat0 : at.cat1, o.x, o.y, o.z, { sky: 130 });
  V.g.fx(1, o.x, o.y + 0.05, o.z + 0.03, 11, 5, 8, 3, 20, 130, 0, 0, 0, 0, 1, 1.2, 0);
  if (up && T < 2.4 && G.frame % 24 === 0)
    addParticle(o.x + 0.1, o.y, o.z + 0.9, 0.12, 0, 0.8, 1.2, 2, 0xffa0b4, { g: -0.02, em: 1, floor: 0 });
};

const drawBell = (o: Bell, at: CellMap, p: Player) => {
  if (o.fallen) {
    const s = Math.sin(G.time * 31) * o.sw * 1.6;
    spr(at.bellF, o.x + s / 16, o.y + 0.5, o.z, { sky: 255, flags: 0 });
    V.g.fx(1, o.x, o.y + 0.3, o.z + 0.03, 44, 15, 5, 2, 18, 190, 0, 0, 0, 0, 1, 1.2, 0);
  } else {
    const s = Math.sin(G.time * 5.5) * o.sw * 5;
    spr(at.bell, o.x + s / 16, o.y, o.z + 1.35, {
      sky: 120,
      flags: 0,
      a: p.z > o.z - 1 && p.z < o.z + 1 && Math.abs(p.x - o.x) < 1.5 && p.y < o.y + 0.2 && p.y > o.y - 3.6 ? 96 : 255,
    });
    for (let i = 0; i < 2; i++) spr(at.chainv, o.x + s / 32, o.y - 0.05, o.z + 4.3 + i * 2, { sky: 90, flags: 16 });
    V.g.fx(1, o.x, o.y, o.z + 0.03, 20, 13, 5, 2, 18, 170, 0, 0, 0, 0, 1, 1.2, 0);
  }
};

const drawFog = (o: Fog) => {
  const F = G.flags;
  if (!F.bossDead) {
    V.g.fx(11, o.x0 + 1.5, o.y + 0.7, o.z + 1.8, 33, 31, 255, 214, 170, 235, 0, 0, 0, 0, 0, 4, 0.35);
    glowAt(o.x0 + 1.5, o.y + 0.8, o.z + 1.2, 34, 0xffb08a, 90);
    light(o.x0 + 1.5, o.y + 1, o.z + 1, 5.5, [1, 0.7, 0.5], 0.8);
  }
};

const drawGreatlamp = (o: GreatLamp, at: CellMap) => {
  const [x, y, z] = PL.greatLamp.fire;
  const lit = o.lit || 0,
    q = 1 - 0.72 * (o.calm || 0);
  spr(at.brazier, ...PL.greatLamp.brazier, { sky: 255 });
  if (lit > 0) {
    light(x, y, z + 1, 26 * lit, AMB, 1.8 * lit * q);
    glowAt(x, y, z + 0.4, 90 * lit, 0xffa94a, 150 * lit * q);
    glowAt(x, y, z + 0.2, 40 * lit, 0xfff2bf, 200 * lit * lerp(1, q, 0.5));
    for (let i = 0; i < 3 * lit; i++)
      addParticle(
        x + (hash(G.frame, i) - 0.5) * 2.6,
        y + 0.2,
        z - 0.4,
        0,
        0,
        3 + hash(G.frame, i, 2) * 4,
        0.7,
        3,
        [0xffc35e, 0xec8a32, 0xfff2bf][i % 3],
        { g: -0.1, em: 1, floor: 0 },
      );
  }
};

const drawBarrels = (at: CellMap) => {
  for (const b of G.barrels)
    if (!b.dead && inView(b.x, b.y - b.z, 30)) {
      spr(at.barrel, b.x, b.y, b.z + (b.still ? 0 : Math.abs(Math.sin(b.a)) * 0.08), {
        sky: skyAt(b.x, b.y, b.z),
        flags: Math.floor(b.a * 0.8) & 1,
        flash: b.boom ? 160 : 0,
      });
      if (b.burn) {
        light(b.x, b.y, b.z + 0.8, 3.4, b.mine ? AMB : MAG, 0.8);
        glowAt(b.x, b.y, b.z + 0.7, 15, b.mine ? 0xec8a32 : 0xff4a7e, 100);
      }
    }
};

const drawItems = (at: CellMap) => {
  for (const i of G.items)
    if (
      !i.got &&
      !isInMist(i.x, i.y, i.z) &&
      i.kind !== 'mem' &&
      !(i.after && !G.flags[i.after]) &&
      !(i.kind === 'mask' && G.memo) &&
      inView(i.x, i.y - i.z, 40)
    ) {
      if (i.body) spr(at.corpse, i.x - 0.5, i.y + 0.1, i.z, { sky: 200 });
      glint(i.x, i.y, i.z, i.kind);
    }
};

// 倒れた所に残した火種
const drawLost = () => {
  if (G.lost && inView(G.lost.x, G.lost.y - G.lost.z, 60)) {
    const l = G.lost,
      b = Math.sin(G.time * 3) * 0.1;
    glowAt(l.x, l.y, l.z + 0.7 + b, 20, 0xffa94a, 130);
    glowAt(l.x, l.y, l.z + 0.7 + b, 8, 0xfff2bf, 220);
    light(l.x, l.y, l.z + 0.8, 4, AMB, 0.9);
    if (G.frame % 5 === 0)
      addParticle(l.x + hash(G.frame, 4) - 0.5, l.y, l.z + 0.2, 0, 0, 1.6, 1, 1, 0xffc35e, {
        g: 0,
        em: 1,
        floor: 0,
        sway: 3,
      });
  }
};

// 仕掛けの種類（src/rules/objects/object_kinds.ts の KINDS）ごとの絵
const DRAW: { [K in ObjKind]?: (o: ObjOf<K>, at: CellMap, p: Player) => void } = {
  lamp: drawLamp,
  post: drawPost,
  ladder: drawLadder,
  gate: drawGate,
  lid: drawLid,
  lift: drawLift,
  plank: drawPlank,
  vine: drawVine,
  crackwall: drawCrackwall,
  gear: drawGear,
  wheel: drawWheel,
  lever: drawLever,
  valve: drawValve,
  cat: drawCat,
  bell: drawBell,
  fog: drawFog,
  greatlamp: drawGreatlamp,
};
export const drawObjs = (p: Player) => {
  const at = V.at.map;
  for (const o of G.objs) (DRAW[o.t] as ((o: Obj, at: CellMap, p: Player) => void) | undefined)?.(o, at, p);
  drawBarrels(at);
  drawItems(at);
  drawLost();
};
// amber light running along the plaza floor from every opened way to the lamp
export const drawGrooves = () => {
  if (!inView(...PL.groovesMid, 160)) return;
  for (const k of Object.keys(G.grooves) as Shortcut[]) {
    const u = G.grooves[k] ?? 0;
    if (u <= 0) continue;
    const P = PL.grooves[k];
    let tot = 0;
    for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    let left = tot * smooth(0, 1, u),
      acc = 0;
    for (let i = 1; i < P.length && left > 0; i++) {
      const [ax, ay] = P[i - 1],
        [bx, by] = P[i],
        l = Math.hypot(bx - ax, by - ay),
        m = Math.min(l, left),
        ux = (bx - ax) / l,
        uy = (by - ay) / l;
      for (let t = 0; t < m; t += 0.125) {
        const w = 0.62 + 0.38 * Math.sin(G.time * 3 - (acc + t) * 1.4);
        px(ax + ux * t, ay + uy * t, 0.02, 2, w > 0.9 ? 0xffe0a0 : 0xec8a32, 120 + 110 * w, 0.35, 0.8);
      }
      acc += l;
      left -= l;
      if (left <= 0 && u < 1) {
        glowAt(ax + ux * m, ay + uy * m, 0.1, 16, 0xffc35e, 200);
        light(ax + ux * m, ay + uy * m, 0.5, 3, AMB, 1);
      }
    }
  }
};
