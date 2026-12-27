// 切り口。部屋の天井や、頭上の橋など、主人公を隠すものを消す
import { clamp, damp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLACES as PL, inBox } from '../../stage/places';
import { view } from './view_state';
import type { Geometry } from '../../stage/geometry';
import type { Player } from '../../rules/player/player';
import type { Slice } from '../../rules/types';
import type { Region } from '../../stage/types';
import type { Point3, Vec2 } from '../../math/vector';
import type { Over } from './view_state';

// is something at this place part of the picture? same rules as the shaders: inside the wave the new cut counts, outside still the old one
export const drawn = (x: number, y: number, z: number) => {
  const w = view.wave,
    X = Math.floor(x),
    Y = Math.floor(y),
    a = Math.hypot(X + 0.5 - w[0], Y + 0.5 - w[1]) < w[2] - 2.5 ? view.curClip : view.oldClip || view.curClip,
    i = (Y * game.level.width + X) * 4;
  return (
    !(i >= 0 && i < a.length) ||
    (z < (a[i] - 128) / 4 + 0.1 && a[i + 1] >= 128 && !(a[i + 1] & 4 && z < (a[i + 3] - 128) / 4 - 0.8))
  );
};

export const occluded = (p: Point3) => {
  const fog = game.objectById.fog;
  for (const o of [0, -0.22, 0.22])
    for (const h of [0.4, 1.1])
      for (let t = 0.5; t < 15; t += 0.5) {
        const x = p.x + o,
          y = p.y + t,
          z = p.z + h + t;
        if (Math.floor(y) === fog.y && z > fog.z + 1.5 && x > fog.minX && x < fog.maxX + 1) continue;
        /* the fog gate is solid but not seen */ if (game.geometry.isSolid(x, y, z - 0.1, z + 0.1) && drawn(x, y, z))
          return true;
      }
  return false;
};

// ------------------------------------------------------------------ the cut-away
// what spans the plaza overhead (the aqueduct, the stairs that lead up to it) is taken away while you walk beneath or behind it, as a ceiling would be. Its shadow stays on the ground
export const OVER: Over = { name: 'over' };
const beneath = (p: Player) => {
  if (game.region || p.dead) return false;
  const on = view.region === OVER,
    m = on ? 0.9 : 0;
  const o = PL.overhead,
    [x0, x1, y0, y1] = o.plaza;
  if (p.z > o.pit[4] && p.z < o.pit[5]) return inBox(p, o.pit, m);
  if (p.z > o.below) return false;
  return inBox(p, [x0, x1, y0 - m * 0.6, y1], m) || inBox(p, [o.stairs[0] - m, o.stairs[1], o.stairs[2], o.stairs[3]]);
};
const overClip = () => {
  if (view.overClip) return view.overClip;
  const { width: W, height: H } = game.level,
    a = (view.overClip = view.clip0.slice()),
    cut = new Uint8Array(W * H),
    enc = (z: number) => Math.floor(z * 4 + 128 + 1e-3),
    at = (i: number) => game.geometry.columns[i].some((s) => !s.dynamic && !s.ghost && s.bottom < 2 && s.top > 6);
  game.geometry.each(...PL.overhead.bridgeTiles, (x, y, c, i) => {
    cut[i] = at(i) ? 2 : 1;
    a[i * 4] = enc(c.some((s) => !s.dynamic && s.top > 2.5 && s.top < 6.5) ? 6.75 : 2.5);
  }); // the small house under it stays whole
  game.geometry.each(...PL.overhead.stairTiles, (x, y, c, i) => {
    cut[i] = at(i) || (y < PL.overhead.stairWall[1] && y > PL.overhead.stairWall[0]) ? 2 : 1;
    a[i * 4] = enc(2.5);
  });
  for (let i = W; i < W * H - W; i++)
    if (cut[i] === 2) {
      const n = (k: number, b: number) => (cut[k] === 2 ? 0 : b);
      a[i * 4 + 2] =
        n(i - W, 1) |
        n(i + 1, 2) |
        n(i + W, 4) |
        n(i - 1, 8) |
        n(i - W - 1, 16) |
        n(i - W + 1, 32) |
        n(i + W + 1, 64) |
        n(i + W - 1, 128);
    }
  return a;
};
const stateKey = () => {
  let k = '';
  for (const o of game.objects) if ('span' in o) k += o.span.ghost ? 1 : 0;
  return k + (game.flags.gateOpen ? 1 : 0) + (game.flags.s5open ? 1 : 0) + (game.flags.fallLook ? 1 : 0);
};
const clipOf = (r: Region) => {
  const k = stateKey();
  if (view.clipK !== k) {
    view.clipK = k;
    view.clips = {};
    view.warm = game.geometry.regions.slice();
  }
  return (view.clips[r.name] ||= game.geometry.clipMap(r, game.flags));
};
const isRoom = (r: Region | Over | null): r is Region => !!r && r !== OVER;
const storey = (r: Region | Over | null): Vec2 => (isRoom(r) && r.floor ? [r.last! + 1 - r.floor, r.floor] : [0, 0]);
// はしごや昇降台で地下へ移る間は、高さで切る
const sliceClip = (geo: Geometry, s: Slice, high: boolean) => {
  const z = s.z + 0.9,
    W = game.level.width * game.level.height,
    a = (view.sliceClip ||= new Uint8Array(W * 4));
  const e = clamp(Math.floor(z * 4 + 128), 0, 255);
  for (let i = 0; i < W; i++) {
    a[i * 4] = e;
    a[i * 4 + 1] = 249;
    a[i * 4 + 2] = 0;
    a[i * 4 + 3] = 255;
  }
  for (const n of ['fallcave', 'cist', 'shaft', 'grave'])
    if (!game.seen['r_' + n]) for (const i of geo.regionByName[n].cells.keys()) a[i * 4 + 1] = 0;
  /* rooms he has not found yet stay earth */ if (high)
    for (const [x0, y0, x1, y1, top] of PL.closedHouses)
      for (let y = y0; y <= y1; y++) {
        const j = (y * game.level.width + x0) * 4;
        if (top) for (let x = 0; x <= x1 - x0; x++) a[j + x * 4] = Math.max(e, Math.floor(top * 4 + 128));
        else a.set(view.clip0.subarray(j, j + (x1 - x0 + 1) * 4), j);
      }
  view.g.setClip(a, a);
  view.wave = [0, 0, 9999, 0];
  view.region = 'slice';
  view.clipped = true;
  view.curClip = view.oldClip = view.clip0;
};

// 部屋に出入りした時、見せる範囲を切り替える
const switchClip = (r: Region | Over | null) => {
  const at = game.reveal !== view.revealed ? game.reveal : null;
  const c = isRoom(r) ? clipOf(r) : r ? overClip() : view.clip0;
  if (r === view.region && !at) {
    view.curClip = c;
    view.g.setClip(c, null);
  } else {
    const p = game.player;
    view.oldClip = view.quick ? c : view.curClip;
    view.st1 = view.quick ? storey(r) : view.st0;
    view.bg1 = view.quick ? isRoom(r) : view.bg0;
    view.st0 = storey(r);
    view.bg0 = isRoom(r);
    view.g.setClip(c, view.oldClip);
    view.quick = 0;
    view.curClip = c;
    view.wave = at ? [...at, 0, 0] : [p.x, p.y, 0, 0];
    view.revealed = game.reveal;
    view.waveT = 0;
    if (view.jump) {
      view.wave[2] = 9999;
      view.g.setClip(c, c);
      view.oldClip = c;
      view.jump = 0;
    }
  }
  view.region = r;
  view.clipN = game.terrainVersion;
};

export const regionClip = (dt: number) => {
  const geo = game.geometry,
    s = game.slice,
    high = !!s && !s.onLadder && s.z > -0.95;
  /* above ground the cut must not show the inside of tower and houses before one has been there: on the way down it begins below the pavement, on the way up those stay whole */ if (
    s &&
    !(high && !s.rising && !game.sliceUp)
  ) {
    return sliceClip(geo, s, high);
  }
  const r = game.region || (beneath(game.player) ? OVER : null);
  if (view.region === 'slice') {
    view.region = undefined;
    view.quick = 1;
  }
  if (r !== view.region || game.terrainVersion !== view.clipN) {
    switchClip(r);
  } else if (view.jump) view.jump = 0;
  else {
    // これから入る部屋の切り口を、少しずつ作っておく。also on the title, where the world stands still
    view.tick++;
    if (view.warm.length) {
      if (!(view.tick & 7)) clipOf(view.warm.pop()!);
    } else if (!(view.tick & 63) && view.clipK !== stateKey()) clipOf(geo.regions[0]);
  }
  if (view.wave[2] < 400) {
    view.waveT += dt;
    view.wave[2] += dt * (10 + view.waveT * 90);
  }
  view.clipped = !!r || view.wave[2] < 90;
};

export const splitHouse = (lx: number, ly: number, lz: number, dt: number) => {
  const q = game.level.split,
    out = !game.region,
    ins = out && lx > q.minX - 0.3 && lx < q.maxX + 0.3 && ly > q.minY - 0.4 && ly < q.maxY + 3.2 && lz < 7.9,
    k = view.jumped ? 9 : dt;
  view.splitO = damp(view.splitO, ins || game.atBridgeEnd ? 1 : 0, ins ? 6 : 1.9, k);
  view.splitP = damp(view.splitP, out && !ins && lz > -1.6 && lz < 6.4 ? 1 : 0, 4, k);
};
