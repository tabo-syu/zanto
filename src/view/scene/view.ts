// Turns the world into a frame: camera, light, sprites, effects. Reads G, never changes the rules.
import { clamp, lerp, sat, smooth, damp, TAU, easeOut, angDiff } from '../../math/numbers';
import { hash } from '../../math/random';
import { half } from '../art/pixels';
import { PUP, Stage, OUTC } from '../art/characters';
import { G, GRAV, PC } from '../../rules/game';
import { PLACES as PL, inBox } from '../../stage/places';
import { isBoss } from '../../rules/foes';
import { Gfx } from '../webgl/renderer';
import { Atlas, buildMaterials } from '../art/tiles';
import { buildProps } from '../art/props';
import { buildMesh } from '../webgl/mesh';
import { ICON, IPAL } from '../art/icons';
import type { Cell, CellMap } from '../art/tiles';
import type { Foe } from '../../rules/foes';
import type { Geo } from '../../stage/geometry';
import type { Env, Frame, Sprite } from '../webgl/renderer';
import type { Player } from '../../rules/game';
import type { Arrow, Bolt, Boss, FxOf, Outlets, Pot, Slice, Tele } from '../../rules/types';
import type {
  Bell,
  CamTo,
  Cat,
  Crackwall,
  FoeType,
  Fog,
  Gate,
  Gear,
  GreatLamp,
  Ladder,
  LampObj,
  Lever,
  Lid,
  Lift,
  Light,
  Obj,
  ObjKind,
  ObjOf,
  Plank,
  Post,
  Prop,
  Region,
  Shortcut,
  Valve,
  Vine,
  Wheel,
} from '../../stage/types';
import type { Vec2, Vec3, Vec4, XYZ } from '../../math/vector';
import type { FoePose } from '../art/characters';

/** 置物を描くための値。p は G の物、ほかは描くための値（a: 絵、sk: 空の明るさ、mk と on: 記憶の灯籠のともり具合） */
interface Deco {
  p: Prop;
  a: Cell;
  sk: number;
  mk: number;
  on: number;
}
/** 空気に漂う物 */
interface Mote {
  x: number;
  /** 画面の縦の位置（y - z） */
  s: number;
  t: number;
  k: 'petal' | 'spore' | 'mist' | 'ember' | 'dust';
  /** 残りの時間 */
  l: number;
  h: number;
}
/** 近づくと飛び立つ小鳥 */
interface Bird extends XYZ {
  /** とまる場所 */
  hx: number;
  hy: number;
  hz: number;
  i: number;
  /** 飛び立ってからの時間 */
  fly: number;
  dir: number;
  away?: number;
}
interface Particle extends XYZ {
  vx: number;
  vy: number;
  vz: number;
  life: number;
  t: number;
  size: number;
  c: number;
  g: number;
  drag: number;
  em: number;
  floor: number;
  sway: number;
  fade: number;
  kind?: 'fire';
}
/** 光。d: 画面の中心からの遠さ */
type SortedLight = Light & { d?: number };
/** 広場の頭上の橋と階段。部屋の天井と同じように消す */
interface Over {
  name: 'over';
}
/** 切り口の形を持つ場所。'slice' は、地面の断面を見せている間 */
type Cut = Region | Over | 'slice' | null;
/** 描くためだけの値。物ごとに own() で引く */
interface Look {
  /** 前の tick の位置 */
  px?: number;
  py?: number;
  pz?: number;
  /** 壁に隠れているかと、次に調べるまでの時間 */
  occ?: boolean;
  occT?: number;
  /** 空の明るさと、測ったコマ */
  sk?: number;
  skT?: number;
  /** 泥に沈んだ深さ */
  sink?: number;
  /** 経った時間 */
  t?: number;
  /** 見えている割合 0..1 */
  v?: number;
  k?: number;
  /** 旗の揺れの進み */
  a?: number;
}
/** 縁に立った時の、落ちた先の知らせ。ui.ts が描く */
export interface EdgeMark extends XYZ {
  k: number;
  c: Vec3;
  dead: boolean;
  look: boolean;
  loss: number;
}
/** 描く側の、ただ一つの状態。ルールはこれを読まない */
export interface View {
  t: number;
  dt: number;
  canvas: HTMLCanvasElement;
  g: Gfx;
  at: Atlas;
  stage: Stage;
  /** 0: 軽い、1、2: きれい */
  quality: number;
  /** 画質を自動で下げない */
  noAuto?: number;
  env: Env;
  /** 画面の明るさ（設定） */
  lum: number;
  /** 揺れの大きさ（設定） */
  shakeK: number;
  dpr: number;

  // ---- カメラ
  cam: { x: number; y: number; ox: number; oy: number; zoom: number; to: number };
  baseW: number;
  baseH: number;
  /** 引いて見せる倍率の上限 */
  big: number;
  /** 横に見せるタイルの数の下限 */
  minTiles: number;
  /** 写す範囲の左上と大きさ（ドット） */
  x0: number;
  y0: number;
  vw: number;
  vh: number;
  /** 見ている所 */
  fx: number;
  fy: number;
  /** ルールに渡す、写っている範囲 */
  view: Vec4 | null;
  /** カメラを決まった所に置く */
  override: { x: number; s: number; zoom: number } | null;
  lastTo: CamTo | null;
  /** 1: 次のコマは、滑らかに動かさず切り替える */
  snap: number;
  jump: number;
  /** 1 の間は、動きをすべて終わった形にする（道具とテスト） */
  jumped?: number;
  first: number;
  /** 1 の間は、画面を揺らさない。1 の間は、縁を暗くしない（写真） */
  still: number;
  flat: number;
  /** 縁からのぞき込む向きと度合い */
  peek: Vec2;
  peekT: number;
  /** 部屋の広い方への寄せ方と、次に測るまでのコマ数 */
  rc: Vec2;
  rcT: number;
  rcR: Region | null;

  // ---- ステージ
  built: number;
  blocks: Deco[][];
  mems: Deco[];
  memN: number;
  ambient: (XYZ & { i: number })[];
  birds: Bird[];
  amb: Mote[];
  parts: Particle[];

  // ---- 切り口
  region: Cut | undefined;
  clip0: Uint8Array;
  curClip: Uint8Array;
  oldClip: Uint8Array;
  overClip: Uint8Array | null;
  sliceClip: Uint8Array | null;
  clips: Record<string, Uint8Array>;
  clipK: string | null;
  clipN: number;
  clipped: boolean;
  /** これから作っておく部屋の切り口 */
  warm: Region[];
  tick: number;
  quick: number;
  revealed: Vec2 | null;
  /** 切り口が切り替わる波 [x, y, 半径, …] と、経った時間 */
  wave: Vec4;
  waveT: number;
  st0: Vec2;
  st1: Vec2;
  bg0: boolean;
  bg1: boolean;

  // ---- 1 コマの間に集めるもの
  dyn: Sprite[];
  bars: (XYZ & { k: number; w: number })[];
  /** 主人公の絵。残像に使う */
  pcell: Sprite | null;
  edgeUI: EdgeMark | null;

  // ---- 少しずつ変わる値
  fade: number;
  white: number;
  /** 記憶を見ている度合い */
  memK: number;
  near: number;
  lampDark?: number;
  overBird: boolean;
  hole: number;
  splitO: number;
  splitP: number;
  ovK: number;
  deep: number;
  bgm: number;
  gnd: Vec2;
  gateT: number;
  beam: number;

  init: (canvas: HTMLCanvasElement) => void;
  initSoft: (canvas: HTMLCanvasElement, breathe: () => Promise<void>) => Promise<void>;
  level: () => void;
  size: (dw: number, dh: number, bw: number, bh: number) => void;
  frame: (dt: number, al: number) => void;
  /** 今の位置を、前の tick の位置として覚える */
  prev: () => void;
  part: Outlets['part'];
  stepParts: (dt: number) => void;
  own: (o: object) => Look;
  drawn: (x: number, y: number, z: number) => boolean;
  veil: (x: number, y: number, z: number) => boolean;
  lamp: (x: number, y: number, z: number, r: number, c: Vec3, k: number) => void;
  /** 画面の中の位置 0..1 */
  toScreen: (x: number, y: number, z: number) => Vec2;
  /** 町の記憶（memories.ts） */
  scenes: (dt: number) => void;
  night: (E: Env, k: number) => Env;
}
// init と level がほかの値を足す
export const V = {
  t: 0,
  cam: { x: 0, y: 0, ox: 0, oy: 0, zoom: 1, to: 0 },
  baseW: 480,
  baseH: 270,
  big: 2.02,
  amb: [],
  quality: 2,
  shakeK: 1,
  lum: 1,
  override: null,
  lastTo: null,
  snap: 0,
  jump: 0,
  first: 0,
  still: 0,
  flat: 0,
  peek: [0, 0],
  peekT: 0,
  rcT: 0,
  built: 0,
  overClip: null,
  sliceClip: null,
  clips: {},
  warm: [],
  tick: 0,
  quick: 0,
  edgeUI: null,
  pcell: null,
  fade: 0,
  white: 0,
  memK: 0,
  near: 0,
  hole: 0,
  splitO: 0,
  splitP: 0,
  ovK: 0,
  deep: 0,
  bgm: 0,
  gnd: [0, 0],
  gateT: 99,
  beam: 1,
} as Partial<View> as View;
const rgb = (h: number): Vec3 => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

// ------------------------------------------------------------------ mood per zone
const E0: Env = {
  sunI: 1,
  sun: [1.02, 0.6, 0.38],
  amb: [0.3, 0.35, 0.66],
  ambLo: [0.21, 0.22, 0.42],
  fog: [0.2, 0.22, 0.46],
  fogR: [3.5, 19],
  bg0: [0.24, 0.14, 0.38],
  bg1: [0.08, 0.28, 0.4],
  void: [0.03, 0.02, 0.062],
  cutA: [0.045, 0.032, 0.085],
  cutB: [0.08, 0.058, 0.15],
  bloom: 1,
  grad0: [0.6, 0.46, 0.56],
  grad1: [0.42, 0.52, 0.6],
  gradK: 0.38,
  cloud: 0,
  mist: 0,
  shT: [0.015, 0, 0.06],
  hiT: [1.05, 1, 0.96],
  vig: 0.34,
  below: 0.3,
};
const ENV: Record<string, Partial<Env>> = {
  // seen from the plaza, the causeway and the town the gorge is a sea of mist; only at the broken end of the bridge does it part
  plaza: { mist: 1, fogR: [3.5, 12] },
  town: { mist: 1, fogR: [4.5, 13], sun: [1.06, 0.62, 0.36], grad0: [0.62, 0.48, 0.5] },
  ledge: { mist: 1, fogR: [0.8, 6] },
  split: { fogR: [5, 22], fog: [0.07, 0.22, 0.3], amb: [0.29, 0.36, 0.62] },
  aqua: {
    mist: 1,
    sunI: 1.06,
    amb: [0.32, 0.37, 0.7],
    fogR: [3, 13],
    fog: [0.24, 0.22, 0.48],
    grad0: [0.6, 0.44, 0.6],
  },
  works: {
    sun: [1.02, 0.72, 0.52],
    amb: [0.34, 0.46, 0.74],
    fog: [0.12, 0.3, 0.44],
    fogR: [3, 15],
    grad0: [0.52, 0.48, 0.56],
    grad1: [0.36, 0.56, 0.6],
    bg0: [0.14, 0.16, 0.38],
    bg1: [0.06, 0.34, 0.42],
  },
  canyon: {
    sunI: 0.8,
    sun: [0.86, 0.66, 0.58],
    amb: [0.29, 0.35, 0.56],
    fog: [0.07, 0.22, 0.3],
    fogR: [2, 12],
    grad0: [0.42, 0.46, 0.6],
    grad1: [0.32, 0.52, 0.58],
    bg0: [0.05, 0.12, 0.28],
    bg1: [0.03, 0.16, 0.26],
    vig: 0.42,
  },
  cave: {
    sun: [1.25, 0.82, 0.5],
    amb: [0.26, 0.3, 0.56],
    ambLo: [0.215, 0.215, 0.43],
    grad0: [0.46, 0.46, 0.6],
    grad1: [0.44, 0.48, 0.58],
    fogR: [5, 20],
    fog: [0.04, 0.06, 0.14],
    vig: 0.46,
    bloom: 1.15,
    below: 0.45,
  },
  grave: {
    sun: [1.1, 0.8, 0.55],
    amb: [0.17, 0.2, 0.42],
    ambLo: [0.13, 0.14, 0.3],
    grad0: [0.46, 0.46, 0.6],
    grad1: [0.42, 0.46, 0.58],
    fogR: [4, 16],
    fog: [0.03, 0.04, 0.11],
    vig: 0.56,
    bloom: 1.3,
    below: 0.3,
  },
  cist: {
    sun: [1.1, 0.8, 0.55],
    amb: [0.2, 0.3, 0.5],
    ambLo: [0.2, 0.32, 0.47],
    grad0: [0.46, 0.5, 0.58],
    grad1: [0.38, 0.54, 0.58],
    fogR: [1.5, 15],
    fog: [0.03, 0.17, 0.21],
    vig: 0.42,
    bloom: 1.15,
    below: 0.18,
  },
  tower: {
    sun: [1.35, 0.84, 0.5],
    amb: [0.3, 0.28, 0.56],
    ambLo: [0.33, 0.27, 0.47],
    grad0: [0.6, 0.46, 0.54],
    grad1: [0.48, 0.45, 0.57],
    fogR: [2, 15],
    fog: [0.34, 0.11, 0.22],
    vig: 0.38,
    bloom: 1.1,
    below: 0.12,
  },
  roof: {
    sunI: 1,
    sun: [1.12, 0.6, 0.38],
    amb: [0.32, 0.33, 0.66],
    fog: [0.92, 0.43, 0.34],
    fogR: [2.5, 11],
    bg0: [0.8, 0.34, 0.34],
    bg1: [0.98, 0.56, 0.36],
    grad0: [0.58, 0.44, 0.52],
    grad1: [0.5, 0.47, 0.56],
    gradK: 0.36,
    vig: 0.34,
    below: 0,
    cloud: 1,
  },
  dawn: {
    sunI: 1.25,
    sun: [1.35, 1.02, 0.74],
    amb: [0.56, 0.56, 0.76],
    ambLo: [0.16, 0.14, 0.22],
    fog: [0.62, 0.56, 0.66],
    fogR: [8, 40],
    bg0: [0.62, 0.6, 0.78],
    bg1: [0.98, 0.76, 0.62],
    grad0: [0.6, 0.58, 0.6],
    grad1: [0.62, 0.54, 0.5],
    gradK: 0.3,
    vig: 0.22,
  },
};
const env: Env = JSON.parse(JSON.stringify({ ...E0, ...ENV.plaza })) as Env;
V.env = env;
V.veil = (x, y, z) => {
  const q = G.L.split;
  return (
    (V.splitP > 0.4 && z < -1 && x > q.x0 - 0.5 && x < q.x1 + 0.5 && y > q.y0 && y < q.y1 + 3.2) ||
    (!G.region && env.mist > 0.5 && !(V.splitO > 0.3) && G.player.z - z > env.fogR[1] - 2)
  );
}; // lies in the mist: nothing there glints
const mood = (z: string) => {
  const p = G.player;
  return z !== 'plaza' || G.region || p.z > -2.5
    ? z
    : p.x > PL.pastBridge
      ? 'split'
      : G.seen.canyon
        ? 'split'
        : 'ledge';
}; // on the ledges under the causeway nothing shows what is below, until one has been down there
const mixEnv = (z: string, k: number) => {
  const now = env as unknown as Record<string, number | number[]>,
    to: Record<string, number | number[]> = { ...E0, ...ENV[z] };
  for (const n in now) {
    const a = now[n],
      b = to[n];
    if (typeof a === 'number') now[n] = lerp(a, b as number, k);
    else for (let i = 0; i < a.length; i++) a[i] = lerp(a[i], (b as number[])[i], k);
  }
};

// ------------------------------------------------------------------ set-up
const boot = (canvas: HTMLCanvasElement) => {
  V.canvas = canvas;
  V.g = new Gfx(canvas);
  const at = (V.at = V.g.parts = new Atlas(2048, 2048));
  return [
    () => buildMaterials(at),
    () => buildProps(at),
    () => {
      V.g.ready();
      V.g.setAtlas(at.pix);
      V.stage = new Stage(1024, 512);
      at.pix.d = new Uint32Array(0);
    },
  ];
};
V.init = (canvas) => {
  for (const f of boot(canvas)) f();
};
V.initSoft = async (canvas, breathe) => {
  for (const f of boot(canvas)) {
    await breathe();
    f();
  }
};
V.level = () => {
  const L = G.L;
  V.clipK = null;
  V.warm = [];
  if (!V.built) {
    V.g.setLevel(buildMesh(L.geo, L.decals, V.at), L.W, L.H, L.waters);
    V.built = 1;
  }
  V.amb = [];
  V.parts = [];
  V.view = null;
  V.clipN = 0;
  V.revealed = null;
  V.clip0 = L.geo.clipMap(null, {});
  V.curClip = V.oldClip = V.clip0;
  V.st0 = V.st1 = [0, 0];
  V.bg0 = V.bg1 = false;
  V.wave = [0, 0, 9999, 0];
  V.g.setClip(V.clip0, V.clip0);
  V.region = null;
  V.snap = 1;
  V.ambient = L.moths.map((m, i) => ({ ...m, i }));
  V.birds = L.birds.map((b, i) => ({ ...b, hx: b.x, hy: b.y, hz: b.z, i, fly: 0, dir: i }));
  const items = G.props
    .filter((p) => V.at.map[p.name])
    .map((p) => ({ p, a: V.at.map[p.name], sk: skyAt(p.x, p.y, p.z), mk: 0, on: 0 }));
  V.mems = items.filter((e) => e.p.mem);
  V.memN = 0;
  V.blocks = [];
  for (const e of items) {
    const i = (e.p.x >> 3) + 32 * ((e.p.y - e.p.z + 32) >> 3);
    (V.blocks[i] ||= []).push(e);
  }
};
V.size = (dw, dh, bw, bh) => {
  V.canvas.width = dw;
  V.canvas.height = dh;
  V.baseW = bw;
  V.baseH = bh;
  V.g.resize(bw, bh, V.big);
};

// ------------------------------------------------------------------ camera
const ZOOM: Record<string, number> = {
  plaza: 1.08,
  town: 1,
  aqua: 1.22,
  works: 1.22,
  canyon: 1.1,
  cave: 1,
  grave: 1.04,
  cist: 1.18,
  tower: 1.1,
  roof: 1.2,
};
// is something at this place part of the picture? same rules as the shaders: inside the wave the new cut counts, outside still the old one
const drawn = (x: number, y: number, z: number) => {
  const w = V.wave,
    X = Math.floor(x),
    Y = Math.floor(y),
    a = Math.hypot(X + 0.5 - w[0], Y + 0.5 - w[1]) < w[2] - 2.5 ? V.curClip : V.oldClip || V.curClip,
    i = (Y * G.L.W + X) * 4;
  return (
    !(i >= 0 && i < a.length) ||
    (z < (a[i] - 128) / 4 + 0.1 && a[i + 1] >= 128 && !(a[i + 1] & 4 && z < (a[i + 3] - 128) / 4 - 0.8))
  );
};
V.drawn = drawn;
// 描くためだけの値（前のコマの位置、灯のにじみ、隠れているかなど）は、G の物に書かず、物ごとにここへ置く
const looks = new WeakMap<object, Look>();
const own = (o: object) => {
  let v = looks.get(o);
  if (!v) looks.set(o, (v = {}));
  return v;
};
V.own = own;
// 前の tick の位置と今の位置の間を取る
const between = (e: XYZ, al: number): Vec3 => {
  const q = own(e);
  return [lerp(q.px ?? e.x, e.x, al), lerp(q.py ?? e.y, e.y, al), lerp(q.pz ?? e.z, e.z, al)];
};

// ------------------------------------------------------------------ particles
V.part = (x, y, z, vx, vy, vz, life, size, c, o = {}) => {
  if (V.parts.length > 900) V.parts.shift();
  V.parts.push({
    x,
    y,
    z,
    vx,
    vy,
    vz,
    life,
    t: 0,
    size,
    c,
    g: o.g ?? 1,
    drag: o.drag ?? 1.5,
    em: o.em ?? 0,
    floor: o.floor ?? 1,
    sway: o.sway || 0,
    fade: o.fade ?? 1,
    kind: o.kind,
  });
};
V.stepParts = (dt) => {
  const P = V.parts,
    geo = G.geo;
  let j = 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i];
    p.t += dt;
    if (p.t >= p.life) continue;
    const k = Math.exp(-p.drag * dt);
    p.vx *= k;
    p.vy *= k;
    p.vz -= GRAV * 0.75 * p.g * dt;
    if (p.sway) {
      p.vx += Math.sin(p.t * 5 + i) * p.sway * dt;
      p.vy += Math.cos(p.t * 4 + i * 2) * p.sway * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.floor && p.vz < 0) {
      const g = geo.ground(p.x, p.y, p.z + 0.3, 0.2);
      if (p.z < g) {
        p.z = g;
        p.vz *= -0.35;
        p.vx *= 0.55;
        p.vy *= 0.55;
        if (Math.abs(p.vz) < 0.6) p.vz = 0;
      }
    }
    P[j++] = p;
  }
  P.length = j;
};

const occluded = (p: XYZ) => {
  const fog = G.ob.fog;
  for (const o of [0, -0.22, 0.22])
    for (const h of [0.4, 1.1])
      for (let t = 0.5; t < 15; t += 0.5) {
        const x = p.x + o,
          y = p.y + t,
          z = p.z + h + t;
        if (Math.floor(y) === fog.y && z > fog.z + 1.5 && x > fog.x0 && x < fog.x1 + 1) continue;
        /* the fog gate is solid but not seen */ if (G.geo.solid3(x, y, z - 0.1, z + 0.1) && drawn(x, y, z))
          return true;
      }
  return false;
};
// 進む向き、敵、鳥、縁の下が見えるように、画面をどちらへずらすか
const lookAhead = (dt: number, p: Player) => {
  let tx = 0,
    ty = -0.7;
  const sp = Math.hypot(p.vx, p.vy),
    calm = G.foes.some((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 7) ? 0.35 : 1;
  if (sp > 1 && p.act !== 'atk') {
    tx += (p.vx / sp) * 1.5 * Math.min(1, sp / 5.6) * calm;
    ty += (p.vy / sp) * 1.1 * Math.min(1, sp / 5.6) * calm;
  } else {
    tx += Math.cos(p.dir) * 0.5 * calm;
    ty += Math.sin(p.dir) * 0.4 * calm;
  }
  let n = 0,
    fx = 0,
    fy = 0;
  for (const f of G.foes)
    if (f.alert && !f.dead && !f.fly && f.type !== 'boss') {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < 7) {
        n++;
        fx += f.x - p.x;
        fy += f.y - f.z - (p.y - p.z);
      }
    }
  if (n) {
    tx += clamp((fx / n) * 0.22, -1.6, 1.6);
    ty += clamp((fy / n) * 0.22, -1.4, 1.4);
  }
  if (G.bossOn && G.boss && !G.boss.dead) {
    const b = G.boss;
    tx += clamp((b.x - p.x) * 0.42, -5, 5);
    ty += clamp((b.y - p.y) * 0.42 - 0.9, -4.5, 4);
  }
  // look over an edge when standing at one
  const e = p.edge || (p.calm ? p.look : null);
  if (e && !p.dead) {
    V.peekT = Math.min(1, V.peekT + dt * (p.edge ? 2.2 : 1.3));
    V.peek = [e.nx * 1.8, e.ny * 1.6 + clamp(e.h, 0, 14) * 0.36 + (G.lip && e.h > 8 ? 2.2 : 0)];
  } else if (V.peekT > 0) V.peekT = Math.max(0, V.peekT - dt * 2.4);
  const k = smooth(0, 1, V.peekT);
  tx += V.peek[0] * k;
  ty += V.peek[1] * k;
  return [tx, ty];
};
// 部屋の中では、部屋の広い方へ寄せる
const leanToRoom = (r: Region, px: number, py: number, pz: number, zoom0: number) => {
  const W = G.L.W,
    hw = (V.baseW * zoom0) / 32,
    hh = (V.baseH * zoom0) / 32;
  if (--V.rcT < 0 || V.snap || V.rcR !== r) {
    V.rcT = 12;
    V.rcR = r;
    const X = Math.floor(px),
      Y = Math.floor(py);
    let n = 0,
      sx = 0,
      sy = 0;
    for (let j = -Math.ceil(hh); j <= hh; j++)
      for (let i = -Math.ceil(hw); i <= hw; i++) {
        const c = r.cells.get((Y + j) * W + X + i);
        if (c) {
          n++;
          sx += i;
          sy += j - c.zf + pz;
        }
      }
    V.rc = n ? [sx / n, sy / n] : [0, 0];
  }
  return [clamp(V.rc[0] * 0.7, -hw * 0.36, hw * 0.36), clamp(V.rc[1] * 0.45, -hh * 0.26, hh * 0.26)];
};
const camera = (dt: number, p: Player, px: number, py: number, pz: number) => {
  const c = V.cam;
  const zoom0 =
    (ZOOM[G.zone ?? ''] || 1) *
    (G.bossOn && G.boss && !G.boss.dead
      ? (Math.max(1, (24 * 16) / V.baseW, (20 * 16) / V.baseH) / ZOOM.roof) *
        lerp(1, 1.26, smooth(9, 15, Math.hypot(G.boss.x - p.x, G.boss.y - p.y)))
      : 1);
  let zm = zoom0;
  if (V.minTiles) zm = Math.max(zm, (V.minTiles * 16) / V.baseW);
  let [tx, ty] = lookAhead(dt, p);
  if (G.region && !G.slice) {
    const [x, y] = leanToRoom(G.region, px, py, pz, zoom0);
    tx += x;
    ty += y;
  }
  if (G.zone === 'aqua' && V.baseW > V.baseH) ty += 1.2; // in a wide window the gorge below would be out of the picture
  if (p.act === 'climb') ty += -0.4;
  const rate = V.snap ? 1 : 1 - Math.exp(-(G.bossOn ? 5 : 4.2) * dt);
  c.ox = lerp(c.ox, tx * 16, rate);
  c.oy = lerp(c.oy, ty * 16, rate);
  const ct = G.camTo;
  c.to = damp(c.to, ct ? 1 : 0, 3.2, dt);
  if (ct) V.lastTo = ct;
  if (ct && ct.k) zm = ct.k < 1 ? zoom0 * ct.k : Math.max(zm, zoom0 * ct.k);
  c.zoom = V.snap ? zm : damp(c.zoom, zm, 2.2, dt);
  let bx = Math.round(px * 16) + c.ox,
    by = Math.round((py - pz) * 16) + c.oy;
  if (c.to > 0.001 && V.lastTo) {
    const k = smooth(0, 1, c.to),
      q = V.lastTo;
    bx = lerp(bx, q.x * 16, k);
    by = lerp(by, (q.y - q.z) * 16, k);
  }
  if (V.override) {
    bx = V.override.x * 16;
    by = V.override.s * 16;
    c.zoom = V.override.zoom || c.zoom;
  }
  V.fx = bx;
  V.fy = by;
  V.snap = 0;
};

// ------------------------------------------------------------------ helpers to push things into the renderer
const spr = (a: Cell, x: number, y: number, z: number, o: Partial<Sprite> = {}) =>
  V.g.sprite({
    x,
    y,
    z,
    u: a.u,
    v: a.v,
    w: a.w,
    h: a.h,
    ox: -a.ax,
    oy: -a.ay,
    flags: 0,
    ...o,
  });
const px = (x: number, y: number, z: number, s: number, c: number, a = 255, add = 1, bias = 6) => {
  V.g.fx(0, x, y, z, s, s, (c >> 16) & 255, (c >> 8) & 255, c & 255, a, 0, 0, 0, 0, -1, bias, add);
};
const glowAt = (x: number, y: number, z: number, r: number, c: number, a: number, plane = -1, bias = 8) => {
  V.g.fx(1, x, y, z, r, r, (c >> 16) & 255, (c >> 8) & 255, c & 255, a, 0, 0, 0, 0, plane, bias, 1);
};
const L: SortedLight[] = [];
const light = (x: number, y: number, z: number, r: number, c: Vec3, k: number) => {
  L.push({ x, y, z, r, c, k });
};
V.lamp = light;
const inView = (x: number, s: number, m: number) =>
  x * 16 > V.x0 - m && x * 16 < V.x0 + V.vw + m && s * 16 > V.y0 - m && s * 16 < V.y0 + V.vh + m;
const AMB: Vec3 = [1, 0.6, 0.26],
  MAG: Vec3 = [1, 0.16, 0.46],
  CYA: Vec3 = [0.3, 0.9, 1];
const line3 = (
  x: number,
  y: number,
  z: number,
  dx: number,
  dy: number,
  dz: number,
  len: number,
  c: number,
  a: number,
  size = 1,
  stepPx = 2,
) => {
  const n = (len * 16) / stepPx;
  for (let i = 0; i < n; i++) {
    const t = (i * stepPx) / 16;
    px(x + dx * t, y + dy * t, z + dz * t, size, c, a, 0.6, 5);
  }
};

// a marked area lies on the ground tile by tile: it goes up steps with the floor, and ends where the floor ends
const area = (
  ty: number,
  x: number,
  y: number,
  z: number,
  R: number,
  a: number,
  p0: number,
  p1: number,
  p2 = 0,
  p3 = 0,
) => {
  const geo = G.geo;
  for (let j = Math.floor(y - R); j <= Math.floor(y + R); j++)
    for (let i = Math.floor(x - R); i <= Math.floor(x + R); i++) {
      const cx = i + 0.5,
        cy = j + 0.5,
        dx = cx - x,
        dy = cy - y;
      if (dx * dx + dy * dy > (R + 0.72) * (R + 0.72)) continue;
      if (ty === 6) {
        const c = Math.cos(p0),
          s = Math.sin(p0),
          u = dx * c + dy * s;
        if (u < -0.72 || Math.abs(dy * c - dx * s) > p2 / 16 + 0.72) continue;
      }
      let g = G.groundAt(cx, cy, z + 0.35, 0.8);
      if (Math.abs(g - z) > 1.15) continue;
      const sp = geo.lastSpan;
      if (sp) g += (Math.abs(sp.gx || 0) + Math.abs(sp.gy || 0)) / 2;
      if (geo.solid3(cx, cy, g + 0.45, g + 1)) continue;
      V.g.fx(ty + 10, cx, cy, g + 0.03, 8, 8, 255, 50, 110, a, p0, p1, p2, p3, 1, x, y);
    }
};
const skyAt = (x: number, y: number, z: number) =>
  Math.round(255 * G.geo.sky(clamp(Math.floor(x), 0, G.L.W - 1), clamp(Math.floor(y), 0, G.L.H - 1), z));
// 敵の種類ごとの絵の決まり。cell: 絵の大きさと足もとの位置、hz: 額の灯の高さ、light / glow: 灯の届く広さとにじみ、
// bar: 体力の棒の高さと長さ。書いていない項目は、下の値になる
interface FoeLook {
  cell: Vec4;
  hz: number;
  light: number;
  glow: number;
  bar: Vec2;
}
const look = (cell: Vec4, o: Partial<FoeLook> = {}): FoeLook => ({
  cell,
  hz: 1.45,
  light: 3.1,
  glow: 13,
  bar: [0.8, 18],
  ...o,
});
const LOOK: Record<FoeType, FoeLook> = {
  soldier: look([58, 60, 29, 45]),
  shield: look([58, 60, 29, 45]),
  archer: look([58, 64, 29, 48], { hz: 1.8 }),
  thrower: look([56, 60, 28, 45], { hz: 1.25 }),
  watch: look([88, 88, 44, 65], { bar: [1, 30] }),
  moth: look([30, 28, 15, 15], { hz: 0, light: 1.8, glow: 9 }),
  angler: look([80, 64, 40, 45]),
  golem: look([104, 100, 52, 79], { light: 5, glow: 22 }),
  boss: look([236, 210, 118, 168]),
};

const gustAt = (x: number, y: number) => {
  const t = G.time * 0.62,
    v = Math.sin(x * 0.33 - t * 3.1) * 0.5 + Math.sin(x * 0.13 - t * 1.7 + y * 0.1) * 0.5;
  return smooth(-0.1, 0.9, v) * (G.wind ?? 0.6) * 1.5;
}; // the same wind for things that are drawn live
const RIM = half(0x504a86),
  FLOOR = (z: number) => z;
// 大灯にぶつかった鳥が、あとどれだけひるんでいるか
const bossStunClock = (f: Boss, x: number, y: number, z: number) => {
  if (f.lampStun) {
    const q = 1 - sat(f.t / f.stunL);
    V.g.fx(
      2,
      x,
      y,
      FLOOR(z) + 0.05,
      46,
      46,
      255,
      196,
      96,
      220,
      -Math.PI / 2 + TAU * q,
      TAU * q - 0.01,
      0,
      0.9,
      1,
      1.5,
      0.4,
    );
  }
};

const bossLight = (f: Boss, x: number, y: number, z: number) => {
  const k = f.belly;
  light(x + Math.cos(f.dir) * 0.3, y + 0.5, z + 1.4, 5.5 + k * 1.4, AMB, 0.75 * k * (1 - sat(f.deadT / 2 || 0)));
  glowAt(x + Math.cos(f.dir) * 0.3, y + 0.4, z + f.bh - 0.3, 26, 0xec8a32, 60 * k);
  const h = f.neck[8];
  if (f.beak > 0.3) light(h.x, h.y, h.z, 4, AMB, f.beak * 0.8);
  V.g.fx(1, x, y, PL.greatLamp.z + 0.03, 34, 20, 10, 4, 24, f.jump > 1 ? 150 : 170, 0, 0, 0, 0, 1, 1.2, 0);
};

// 額の灯。灯の高さを返す
const foeLantern = (f: Foe, x: number, y: number, z: number) => {
  const look = LOOK[f.type],
    hz = z + (f.type === 'golem' ? 2.4 * (f.rise || 0.4) + 0.3 : look.hz);
  if (f.type === 'golem' && f.fake) {
    light(x, y + 0.3, z + 1.9, 9.5, AMB, 1.2 + Math.sin(G.time * 7) * 0.06);
    glowAt(x, y, z + 1.5, 36, 0xec8a32, 88);
    glowAt(x, y + 0.1, z + 1.5, 15, 0xffe2a0, 80);
    if (f.eye) {
      light(x, y + 0.4, z + 1.6, 6, MAG, 2.4);
      for (const e of [-0.2, 0.2]) {
        glowAt(x + e, y + 0.3, z + 1.62, 9, 0xff2a6e, 240, -1, 20);
        px(x + e, y + 0.3, z + 1.62, 3, 0xffffff, 255, 0.6, 21);
      }
    }
  } else if (f.lit > 0.2) {
    const w = f.lit > 1.5 ? 1.7 : f.lit;
    light(x, y + 0.15, hz, look.light, MAG, w * (f.fly ? 0.4 : 0.62));
    glowAt(x, y, hz, look.glow, f.lit > 1.5 ? 0xffffff : 0xff2a6e, f.lit > 1.5 ? 130 : 54);
  }
  if (f.type === 'angler' && !f.alert) light(x + Math.cos(f.dir) * 1.2, y + Math.sin(f.dir) * 1.2, z + 1, 2, AMB, 0.4);
  return hz;
};

// 壁や屋根のむこうから追ってくる者の灯は、透けて見える
const foeBehindWall = (f: Foe, x: number, y: number, z: number, hz: number) => {
  const o = own(f);
  // someone who is after you behind a wall, a roof or under a walkway: his lantern shows through
  if (
    !f.fly &&
    f.type !== 'boss' &&
    f.lit > 0.2 &&
    Math.abs(z - G.player.z) < 7 &&
    Math.hypot(x - G.player.x, y - G.player.y) < 8
  ) {
    if ((o.occT = (o.occT ?? f.seed * 0.12) - V.dt) < 0) {
      o.occT = 0.12;
      o.occ = occluded(f);
    }
    if (o.occ) {
      const b = clamp(1700 - (y + hz) * 16, 0, 640);
      V.g.fx(1, x, y, hz, 11, 11, 255, 42, 110, 170, 0, 0, 0, 0, -1, b, 1);
      px(x - 0.09, y, hz, 2, 0xffc0d4, 235, 0.6, b);
      px(x + 0.11, y, hz, 2, 0xffc0d4, 235, 0.6, b);
    }
  } else o.occ = false;
};

const foeBar = (f: Foe, x: number, y: number, z: number) => {
  if (f.hpShow > 0 && f.type !== 'golem' && f.hp < f.hpMax)
    bar(x, y, z + f.h + LOOK[f.type].bar[0], f.hp / f.hpMax, LOOK[f.type].bar[1]);
  else if (f.type === 'golem' && f.alert && f.st !== 'rising') bar(x, y, z + 3.6, f.hp / f.hpMax, 40);
};

// 今の動作がどこまで進んだか（0〜1）
const foeAt = (f: Foe) => {
  if (f.st === 'camp') return 0.82;
  if (f.st === 'drop') return 0.2;
  if (!f.atk) return 0;
  if (f.st === 'wind') return sat(f.t / f.wt);
  if (f.st === 'hit') return sat(f.t / f.atk.hit);
  if (f.st === 'rec') return sat(f.t / f.atk.rec);
  return 0;
};
// ボス以外の敵の、絵の描き方に渡す値
const footLook = (f: Foe): FoePose => ({
  dir: f.dir,
  ph: f.ph,
  mv: f.mv,
  lit: f.flash > 0.05 && f.type !== 'golem' ? 2 : f.lit,
  phase:
    f.st === 'camp'
      ? 'wind'
      : f.st === 'drop'
        ? 'hit'
        : f.st === 'wind' || f.st === 'hit' || f.st === 'rec'
          ? f.st
          : null,
  at: foeAt(f),
  k: f.atk ? f.atk.k : 0,
  stun: ['stun', 'broken', 'stag'].includes(f.st) ? 1 : 0,
  time: G.time,
  seed: f.seed,
  rise: f.rise,
  fake: f.fake,
  hide: f.hide,
  cape: [clamp(-f.vx * 0.5, -3, 3), 0],
});

const drawFoe = (f: Foe, al: number) => {
  if (f.hidden) return;
  const c = LOOK[f.type].cell;
  const o = own(f),
    [x, y, z] = between(f, al);
  if (
    f.type === 'boss'
      ? G.region ||
        x * 16 < V.x0 - 124 ||
        x * 16 > V.x0 + V.vw + 124 ||
        (y - z) * 16 < V.y0 - 50 ||
        (y - z) * 16 > V.y0 + V.vh + 172
      : !inView(x, y - z, 90) || !drawn(x, y, z)
  )
    return;
  if (f.st === 'bait') {
    glint(x + Math.sin(G.time * 1.6 + f.seed * 9) * 0.12, y, z, 'spark', 1);
    V.g.fx(8, x, y + 0.05, z + 0.12, 15, 7, 58, 64, 98, 200, f.seed * 9, 0, 0.85, 0.55, -1, 1, 0);
    return;
  }
  const cl = V.stage.cell(...c);
  if (!cl) return;
  const shv = G.stop > 0 && f.flash > 0 ? (G.frame & 1 ? 1.5 : -1.5) / 16 : 0;
  if (f.type === 'boss') PUP.boss(V.stage.p, f.pose!());
  else {
    const s = footLook(f);
    if (f.kick > 0) {
      s.phase = 'hit';
      s.at = 1 - f.kick / 0.4;
    }
    PUP[f.type](V.stage.p, s);
  }
  V.stage.outline(OUTC, (o.sk ?? 255) < 110 && f.type !== 'boss' ? RIM : 0);
  let a = 255,
    sx = 1,
    sy = 1;
  if (f.sqT > 0 && f.type !== 'boss') {
    const q = f.sqT / 0.12,
      w = f.mass > 5 ? 0.3 : 1;
    sx = 1 + 0.22 * q * w;
    sy = 1 - 0.16 * q * w;
  }
  if (f.dead) {
    const u = sat(f.deadT / (f.type === 'boss' ? 2.4 : 0.5));
    a = 255 * (1 - u);
    sy = 1 - 0.45 * u;
    sx = 1 + 0.22 * u;
  }
  const sk = (o.sk = o.skT === G.frame >> 4 ? o.sk : skyAt(x, y, z));
  o.skT = G.frame >> 4;
  V.dyn.push({
    x: x + shv,
    y,
    z,
    u: cl.u,
    v: cl.v,
    w: cl.w,
    h: cl.h,
    ox: cl.ox * sx,
    oy: cl.oy * sy,
    sx,
    sy,
    a,
    flash: f.flash > 0.04 ? 210 : 0,
    sky: sk,
    flags: 32 | (z - G.player.z < 1.6 && !(f.type === 'boss' && V.overBird) ? 8 : 0) | (f.flash > 0.03 ? 4 : 0),
  });
  if (!f.fly && !f.air && f.type !== 'boss')
    V.g.fx(1, x, y + 0.06, z + 0.03, f.r * 26, f.r * 15, 10, 4, 24, 120, 0, 0, 0, 0, 1, 1.2, 0);
  else if (f.type !== 'moth') {
    const g = G.groundAt(x, y, z, 0.2);
    if (g > -30) V.g.fx(1, x, y, g + 0.03, f.r * 24, f.r * 14, 10, 4, 24, 150, 0, 0, 0, 0, 1, 1.2, 0);
  }
  if (isBoss(f)) {
    bossStunClock(f, x, y, z);
    bossLight(f, x, y, z);
    return;
  }
  if (f.dead) return;
  const hz = foeLantern(f, x, y, z);
  foeBehindWall(f, x, y, z, hz);
  if (f.res > 0 && !f.fly) V.g.fx(3, x, y, z + 0.04, 18, 18, 255, 90, 150, 120, 11, 1.2, 6, G.time * 0.7, 1, 1.4, 0.4);
  foeBar(f, x, y, z);
};
const bar = (x: number, y: number, z: number, k: number, w: number) => {
  V.bars.push({ x, y, z, k: Math.max(0, k), w });
};
// a find lies there as what it is, a little above the ground
const ART: Record<string, Vec3[]> = {},
  artOf = (k: string) =>
    (ART[k] ??= (ICON[k] || '')
      .trim()
      .split('\n')
      .flatMap((r, j) =>
        [...r].flatMap((q, i): Vec3[] => (IPAL[q] ? [[i - 8, j - 16, half(parseInt(IPAL[q].slice(1), 16))]] : [])),
      ));
const lying = (k: string, x: number, y: number, z: number, b: number) => {
  const A = artOf(k),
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
const glint = (x: number, y: number, z: number, kind: string, fake?: number) => {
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
    V.part(x + hash(G.frame, 1) * 0.6 - 0.3, y + hash(G.frame, 2) * 0.4 - 0.2, z + 0.2, 0, 0, 0.8, 0.9, 1, c, {
      g: 0,
      em: 1,
      floor: 0,
    });
};

// 足もとの影。落ちている間は、着く所と痛みの色も
const playerShadow = (p: Player, x: number, y: number, z: number) => {
  if (p.act !== 'climb') {
    const g = p.air || p.float ? G.groundAt(x, y, z, 0.3) : z;
    if (g > -30) {
      const h = z - g;
      V.g.fx(
        1,
        x,
        y + 0.05,
        g + 0.03,
        10 - Math.min(4, h * 0.5),
        5.6 - Math.min(2, h * 0.3),
        8,
        3,
        20,
        170 - Math.min(70, h * 9),
        0,
        0,
        0,
        0,
        1,
        1.3,
        0,
      );
      if (p.air && p.aimed > 0 && p.cap)
        V.g.fx(3, p.cap.x, p.cap.y, p.cap.z + 2, 17, 17, 140, 245, 240, 170, 12, 1.4, 0, 0, 1, 40, 0.5);
      else if (p.air && h > 1) {
        const loss = G.fallLoss((p.fz ?? z) - g, x, y, g),
          k: Vec3 = loss >= p.hp ? [255, 50, 100] : loss > 0 ? [255, 190, 90] : [140, 245, 240];
        V.g.fx(3, x, y, g + 0.04, 15, 15, ...k, 170, 11, 1.3, 0, 0, 1, 1.5, 0.5);
      }
    }
  }
};

// 足もとの輪に出る持久力
const playerBreath = (p: Player, x: number, y: number, z: number) => {
  if (p.act === 'charge') {
    const q = p.chg,
      k = clamp(p.st / p.stMax, 0.02, 1),
      low = k < 0.34 && (G.frame >> 3) & 1;
    V.g.fx(
      2,
      x,
      y + 0.04,
      z + 0.05,
      16,
      16,
      low ? 255 : k < 0.34 ? 255 : 130,
      low ? 230 : k < 0.34 ? 90 : 230,
      low ? 230 : k < 0.34 ? 130 : 200,
      235,
      -Math.PI / 2 + TAU * k,
      TAU * k - 0.01,
      0,
      0.78,
      1,
      1.5,
      0.15,
    );
    /* the breath that is left runs out round his feet */ V.g.fx(
      3,
      x,
      y + 0.04,
      z + 0.05,
      30,
      30,
      q >= 1 ? 255 : 120,
      q >= 1 ? 196 : 240,
      q >= 1 ? 96 : 240,
      210,
      lerp(26, 9, q),
      1.6 + q,
      0,
      0,
      1,
      1.5,
      0.4,
    );
  }
  const D1 = PC.dashC;
  if (!p.dead && p.st >= D1 && p.st < D1 * 2 && !p.calm) {
    const q = clamp((p.st - D1) / D1, 0.05, 1);
    V.g.fx(
      2,
      x,
      y + 0.04,
      z + 0.05,
      13,
      13,
      130,
      230,
      200,
      230,
      Math.PI / 2 + Math.PI * q,
      TAU * q - 0.01,
      0,
      0.72,
      1,
      1.5,
      0.1,
    );
  }
  if (!p.dead && p.st <= 0 && G.frame % 22 === 0)
    for (let i = 0; i < 3; i++)
      V.part(
        x + Math.cos(p.dir) * 0.3 + (i - 1) * 0.08,
        y + 0.1,
        z + 0.95,
        Math.cos(p.dir) * 1.1 + (i - 1) * 0.2,
        0.1,
        0.35,
        0.7,
        2,
        0xd9e6ee,
        { g: -0.1, drag: 2.4, floor: 0 },
      ); // the second dodge runs out as a ring that closes in front of the feet; with less than one left the bar of ui.ts takes over; out of breath: puffs
};

// 縁に立った時、下のどこへ落ちるか
const edgeMark = (p: Player) => {
  const over = p.edge || p.look;
  if (over && !p.dead && (over.h > 0.7 || over.wet)) {
    const e = over,
      dim = p.edge ? 1 : 0.62;
    const hurt = e.loss > 0,
      dead = e.dead && !e.veil;
    const k: Vec3 = e.veil ? [152, 144, 190] : dead ? [255, 50, 100] : hurt ? [255, 190, 90] : [140, 245, 240];
    if (e.cap && !e.veil) {
      const u = G.time * (p.edge ? 7 : 3.2);
      V.g.fx(
        3,
        e.x,
        e.y,
        e.z + 0.05,
        20,
        20,
        236,
        255,
        252,
        255 * (p.edge ? 1 : 0.86),
        12.5 + Math.sin(u) * 1.6,
        2.6,
        6,
        G.time * 0.45,
        1,
        40,
        0.9,
      );
      V.g.fx(3, e.x, e.y, e.z + 0.05, 8, 8, 236, 255, 252, 235, 4.4 - Math.sin(u) * 0.8, 1.8, 0, 0, 1, 40, 0.9);
    } /* on a shining cap a thin ring drowns */ else if (e.z > -25 && !e.veil) {
      V.g.fx(
        3,
        e.x,
        e.y,
        e.z + 0.05,
        16,
        16,
        ...k,
        210 * dim,
        9 + Math.sin(G.time * (p.edge ? 8 : 3)),
        1.6,
        8,
        G.time * 0.5,
        1,
        e.cap ? 40 : 1.6,
        0.5,
      );
      V.g.fx(1, e.x, e.y, e.z + 0.05, 12, 12, ...k, 110 * dim, 0, 0, 0, 0, 1, e.cap ? 39 : 1.5, 1);
    }
    V.edgeUI = {
      x: p.x + e.nx * 0.75,
      y: p.y + e.ny * 0.75,
      z: p.z + 0.25,
      k: e.k,
      c: k,
      dead,
      look: !p.edge,
      loss: e.veil ? 0 : e.loss,
    };
  } else V.edgeUI = null;
};

// 手に持った灯
const playerLantern = (p: Player, x: number, y: number, z: number, sk: number) => {
  const dark = 1 - sk / 255,
    fl = 1 + Math.sin(G.time * 11) * 0.03 + Math.sin(G.time * 17.3) * 0.02;
  const cd = Math.cos(p.dir),
    sd = Math.sin(p.dir),
    lx = x + (Math.abs(cd) < 0.3 ? (sd > 0 ? -1 : 1) : Math.sign(cd)) * 0.6,
    ly = y + sd * 0.3 + 0.12;
  V.lampDark = damp(V.lampDark ?? dark, dark, 4, V.dt);
  if (!p.dead || p.at < 0.5) {
    const W = G.geo.solid3(lx, ly, z + 0.5, z + 1);
    /* close to a wall the lantern would hang inside it and light nothing */ L.unshift({
      x: W ? x : lx,
      y: W ? y + 0.02 : ly,
      z: z + 0.75,
      r:
        lerp(4.2, 9.2, V.lampDark) *
        (p.act === 'heal' ? lerp(1, 1.6, sat(p.at / 0.6)) : p.act === 'charge' ? lerp(1, 0.62, p.chg) : 1),
      c: p.mask ? MAG : AMB,
      k: lerp(0.42, 1.5, V.lampDark) * fl * (p.mask ? 0.8 : 1) * (p.act === 'heal' ? lerp(1, 1.7, sat(p.at / 0.6)) : 1),
    });
    glowAt(
      p.mask ? x : lx,
      p.mask ? y : ly,
      z + (p.mask ? 1.4 : 0.5),
      p.mask ? 13 : 8,
      p.mask ? 0xff2a6e : 0xffa94a,
      p.mask ? 70 : lerp(26, 80, V.lampDark),
    );
  } else L.unshift({ x, y, z, r: 0.1, c: AMB, k: 0 });
};

// 今の動作の絵を描く
const playerPuppet = (p: Player, S: Vec2[]) => {
  const act = p.act === 'plunge' && !p.air ? 'heavy' : p.act;
  const m = p.mv,
    at =
      p.act === 'atk' || p.act === 'thrust' || p.act === 'heavy'
        ? sat(p.at / (m.s + m.a + m.r * 0.6))
        : p.act === 'heal'
          ? p.at / PC.healT
          : p.act === 'shoot'
            ? p.at / 0.2
            : p.act === 'die'
              ? Math.min(1, p.at / 1.1)
              : p.act === 'kick'
                ? p.at / 0.5
                : p.act === 'light'
                  ? p.at / 0.8
                  : p.at;
  // the blade rides just behind the head of its own smear
  let sw = 0,
    blade = 0;
  if (m && (act === 'atk' || act === 'heavy' || act === 'thrust')) {
    sw = p.act === 'plunge' ? 0.1 : p.at - m.s;
    const hv = act === 'heavy',
      w = hv ? 2.05 : p.combo === 2 ? 1.75 : 1.32,
      sg = !hv && p.combo === 1 ? -1 : 1,
      e = easeOut(sat((sw / (hv ? 0.26 : 0.17)) * 1.9));
    blade = sw < 0 ? -sg * (w + 0.35) : sg * (lerp(-w, w, e) - 0.14);
  }
  PUP.player(V.stage.p, {
    dir: p.dir,
    act,
    at,
    sw,
    blade,
    amber: p.act === 'heavy' ? p.full : p.sharp > 0,
    back: p.back && p.act === 'dash',
    ph: p.ph,
    combo: p.combo,
    chg: p.chg,
    scarf: S,
    hem: p.hem,
    time: G.time,
    blink: (G.time * 0.31 + 3) % 1 < 0.04,
    lampOut: p.dead && p.at > 0.5,
    has: p.has,
    mask: p.mask,
    down: p.act === 'hurt' && p.dn ? p.at / PC.down.t : -1,
  });
  V.stage.outline(OUTC);
};

const drawPlayer = (p: Player, x: number, y: number, z: number) => {
  const c = V.stage.cell(80, 72, 40, 52)!;
  const S = p.scarf.map((s): Vec2 => [(s.x - p.x) * 16, (s.y - p.y - (s.z - p.z)) * 16]);
  playerPuppet(p, S);
  let a = 255;
  if (p.dead) a = 255 * (1 - smooth(1.0, 1.7, p.at));
  else if (p.inv > 0 && p.act !== 'dash' && (G.frame >> 2) & 1 && !G.lock) a = 150;
  const sk = skyAt(x, y, z),
    qk = p.sqT > 0 ? p.sqT / p.sqD : 0,
    sx = lerp(1, p.sx0 || 1, qk),
    sy = lerp(1, p.sy0 || 1, qk);
  const sink = (own(p).sink = damp(own(p).sink || 0, !p.air && G.inMud(x, y, z) ? 4 : 0, 14, V.dt)),
    si = Math.round(sink);
  const o: Sprite = {
    x,
    y,
    z,
    u: c.u,
    v: c.v,
    w: c.w,
    h: si ? c.oy - si + 1 : c.h,
    ox: c.ox * sx,
    oy: (c.oy - si) * sy,
    sx,
    sy,
    a,
    flash: p.flash > 0.03 ? 225 : 0,
    sky: sk,
    flags: 8 | 32,
  };
  V.pcell = o;
  V.dyn.push(o);
  if (p.act === 'plunge' && p.air && !(p.hang > 0)) {
    V.g.fx(7, x, y, z + 3.1, 7, 40, 190, 250, 255, 230, 0, 0, 0, 0, -1, 2, 0.8);
    V.g.fx(7, x, y, z + 2.2, 3, 26, 255, 255, 255, 255, 0, 0, 0, 0, -1, 3, 0.8);
  }
  playerShadow(p, x, y, z);
  playerBreath(p, x, y, z);
  edgeMark(p);
  playerLantern(p, x, y, z, sk);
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
      V.part(x, y + 0.1, z + 0.2, (hash(G.frame, 1) - 0.5) * 0.4, 0, 1.3, 1.3, 1, 0xffc35e, {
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
      V.part(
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
    V.part(o.x + 0.1, o.y, o.z + 0.9, 0.12, 0, 0.8, 1.2, 2, 0xffa0b4, { g: -0.02, em: 1, floor: 0 });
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
      V.part(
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
      !V.veil(i.x, i.y, i.z) &&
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
      V.part(l.x + hash(G.frame, 4) - 0.5, l.y, l.z + 0.2, 0, 0, 1.6, 1, 1, 0xffc35e, {
        g: 0,
        em: 1,
        floor: 0,
        sway: 3,
      });
  }
};

// 仕掛けの種類（objects.ts の KINDS）ごとの絵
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
const drawObjs = (p: Player) => {
  const at = V.at.map;
  for (const o of G.objs) (DRAW[o.t] as ((o: Obj, at: CellMap, p: Player) => void) | undefined)?.(o, at, p);
  drawBarrels(at);
  drawItems(at);
  drawLost();
};
// amber light running along the plaza floor from every opened way to the lamp
const drawGrooves = () => {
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

const fxSlash = (g: Gfx, f: FxOf<'slash'>, u: number) => {
  const s = f.src,
    sg = f.sgn,
    w = f.act === 'thrust' ? 0 : f.act === 'heavy' ? 2.05 : f.combo === 2 ? 1.75 : 1.32;
  const x = s.x,
    y = s.y,
    z = s.z + 0.5;
  const c: Vec3 = f.amber ? [255, 196, 96] : [120, 240, 240];
  if (f.act === 'thrust') {
    const L0 = f.r * 16 * (0.7 + 0.5 * easeOut(u));
    g.fx(6, x, y, z, L0 + 4, L0 + 4, 180, 250, 250, 220 * (1 - u), f.dir, L0, 3.4 * (1 - u * 0.6), 1, 1, 6, 0.5);
    return;
  }
  const h0 = f.dir - sg * w,
    h1 = f.dir + sg * w;
  const e = easeOut(sat(u * 1.9));
  const head = lerp(h0, h1, e),
    sw = sg * Math.min(f.act === 'heavy' ? 3.5 : 2.5, Math.abs(head - h0) + 0.12);
  g.fx(
    2,
    x,
    y,
    z,
    f.r * 16 + 3,
    f.r * 16 + 3,
    ...c,
    255,
    head,
    sw,
    Math.max(0, u * 1.3 - 0.3),
    f.act === 'heavy' ? 0.5 : 0.58,
    1,
    6,
    0.06,
  );
  if (u < 0.4)
    light(x + Math.cos(f.dir), y + Math.sin(f.dir), z + 0.3, 3.6, f.amber ? AMB : [0.5, 0.95, 1], 0.8 * (1 - u * 2));
};

const fxFoeSlash = (g: Gfx, f: FxOf<'eslash'>, u: number) => {
  const s = f.src,
    w = Math.min(3.1, f.half + 0.25),
    h0 = f.dir - f.sgn * w,
    h1 = f.dir + f.sgn * w,
    head = lerp(h0, h1, easeOut(sat(u * 1.8)));
  if (f.half < 0.4) {
    const L0 = f.r * 16 * (0.8 + 0.3 * u);
    g.fx(
      6,
      s.x,
      s.y,
      s.z + 0.55,
      L0 + 4,
      L0 + 4,
      255,
      120,
      160,
      210 * (1 - u),
      f.dir,
      L0,
      3 * (1 - u * 0.6),
      1,
      1,
      6,
      0.5,
    );
  } else
    g.fx(
      2,
      s.x,
      s.y,
      s.z + 0.55,
      f.r * 16 + 2,
      f.r * 16 + 2,
      255,
      40,
      110,
      250,
      head,
      f.sgn * Math.min(2.6, Math.abs(head - h0) + 0.1),
      Math.max(0, u * 1.3 - 0.3),
      0.66,
      1,
      6,
      0.25,
    );
};

const fxRing = (g: Gfx, f: FxOf<'ring'>, u: number) => {
  const k = rgb(f.c),
    R = f.r * 16 * easeOut(u);
  g.fx(3, f.x, f.y, f.z + 0.02, R + 3, R + 3, ...k, 235 * (1 - u), R, Math.max(1.2, f.w * (1 - u)), 0, 0, 1, 2, 0.6);
};

const fxBoom = (g: Gfx, f: FxOf<'boom'>, u: number) => {
  glowAt(f.x, f.y, f.z, f.r * 30 * (0.6 + u * 0.6), 0xffb25a, 230 * (1 - u));
  g.fx(
    8,
    f.x,
    f.y,
    f.z + u * 0.5,
    f.r * 17,
    f.r * 15,
    255,
    214,
    150,
    255,
    f.x * 3,
    u * 4,
    1.05 - u * 0.8,
    1 - u,
    -1,
    9,
    0.2,
  );
  light(f.x, f.y, f.z + 0.8, f.r * 4.5, AMB, 1.9 * (1 - u));
};

const fxStar = (g: Gfx, f: FxOf<'star'>, u: number) => {
  const k = rgb(f.c),
    r = f.r * (1 - u * 0.4);
  g.fx(10, f.x, f.y, f.z, r * 1.6, r * 1.6, ...k, 255, 7.5, 0, 0, 0, -1, 14, 0.3);
  glowAt(f.x, f.y, f.z, r * 1.6, f.c, 80 * (1 - u));
};

const fxGhost = (p: Player, f: FxOf<'ghost'>, u: number) => {
  const o = V.pcell;
  if (!o) return;
  {
    const d = Math.hypot(f.x - p.x, f.y - p.y);
    if (d < 0.55 || (f.y > p.y + 0.1 && d < 1.25)) return;
  }
  V.dyn.push({
    ...o,
    sx: 1,
    sy: 1,
    ox: -40,
    oy: -52,
    x: f.x,
    y: f.y - 0.3,
    z: f.z - 0.3,
    a: u < 0.12 ? 255 : 235 * (1 - u),
    r: u < 0.3 ? 128 : lerp(124, 62, u),
    g: u < 0.3 ? 96 : lerp(52, 14, u),
    b: u < 0.3 ? 50 : lerp(40, 28, u),
    flash: 255,
    flags: 64 | 16 | 8,
  });
};

const fxCut = (g: Gfx, f: FxOf<'cut'>, u: number) => {
  const l = f.r * 16 * (0.7 + 0.5 * easeOut(u)),
    w = 1.7 * (1 - u * u),
    c = Math.cos(f.a),
    s = Math.sin(f.a);
  for (let i = -1; i <= 1; i += 0.06) {
    const t = (i * l) / 16,
      q = Math.max(1, w * 2 * (1 - i * i));
    g.fx(0, f.x + c * t, f.y, f.z - s * t * 0.8, q, q, 255, 255, 255, 255, 0, 0, 0, 0, -1, 22, 0.3);
  }
};

const fxDust = (g: Gfx, f: FxOf<'dust'>, u: number) => {
  const n = 9,
    R = f.r * easeOut(u);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + f.x,
      k = 0.75 + 0.4 * hash(i, 5),
      s = (7 + 5 * hash(i, 9)) * (1 - u * 0.35);
    g.fx(
      8,
      f.x + Math.cos(a) * R * k,
      f.y + Math.sin(a) * R * k * 0.85,
      f.z + 0.2 + u * 0.35,
      s,
      s * 0.8,
      176,
      162,
      188,
      215,
      i * 3.1,
      u * 2,
      1.0 - u * 0.7,
      1 - u * u,
      -1,
      3,
      0,
    );
  }
};

const fxOrb = (p: Player, f: FxOf<'orb'>, u: number) => {
  const e = u * u,
    x = lerp(f.x + f.vx * f.t * 0.5, p.x, e),
    y = lerp(f.y + f.vy * f.t * 0.5, p.y, e),
    z = lerp(f.z + f.vz * f.t * 0.5, p.z + 0.8, e);
  px(x, y, z, 2, 0xffd890, 255, 0.4, 10);
  glowAt(x, y, z, 5, 0xec8a32, 130);
};

const fxGlint = (g: Gfx, f: FxOf<'glint'>, u: number) => {
  const s = f.src,
    h = f.up || (s.type === 'archer' ? 1.3 : s.type === 'golem' ? 3 : 1.75),
    r = 8 * Math.sin(sat(u) * Math.PI) + 2;
  g.fx(10, s.x + Math.cos(s.dir) * 0.2, s.y, s.z + h, r * 1.5, r * 1.5, 255, 255, 255, 255, 6, 0, 0, 0, -1, 26, 0.4);
  glowAt(s.x, s.y, s.z + h, 18, 0xffffff, 120 * (1 - u));
};

const drawEffects = (g: Gfx, p: Player) => {
  for (const f of G.fx) {
    const u = f.t / f.life;
    switch (f.k) {
      case 'slash':
        fxSlash(g, f, u);
        break;
      case 'eslash':
        fxFoeSlash(g, f, u);
        break;
      case 'ring':
        fxRing(g, f, u);
        break;
      case 'boom':
        fxBoom(g, f, u);
        break;
      case 'star':
        fxStar(g, f, u);
        break;
      case 'ghost':
        fxGhost(p, f, u);
        break;
      case 'cut':
        fxCut(g, f, u);
        break;
      case 'dust':
        fxDust(g, f, u);
        break;
      case 'orb':
        fxOrb(p, f, u);
        break;
      case 'glint':
        fxGlint(g, f, u);
        break;
    }
  }
};

const teleLaser = (t: Extract<Tele, { k: 'laser' }>) => {
  let n = 0;
  const mx = t.len || 24,
    m = Math.hypot(1, t.s),
    dx = Math.cos(t.dir) / m,
    dy = Math.sin(t.dir) / m,
    dz = t.s / m;
  while (n < mx && !G.geo.solid3(t.x + dx * n, t.y + dy * n, t.z + dz * n - 0.03, t.z + dz * n + 0.03)) n += 0.25;
  if (t.len)
    line3(
      t.x + dx,
      t.y + dy,
      t.z + dz,
      dx,
      dy,
      dz,
      Math.min(n, t.len),
      t.hot ? 0xffffff : 0xff4a7e,
      250 * Math.min(1, t.a * 2),
      2,
      4,
    );
  else
    line3(
      t.x + dx * 0.7,
      t.y + dy * 0.7,
      t.z + dz * 0.7,
      dx,
      dy,
      dz,
      n - 0.7,
      t.hot ? 0xffffff : 0xff3a74,
      240 * t.a,
      1,
      t.hot ? 1.5 : 2.5,
    );
};

// 敵の攻撃が来る所の印
const drawTele = () => {
  for (const t of G.tele) {
    if (t.k === 'laser') {
      teleLaser(t);
    } else if (t.k === 'disc') area(4, t.x, t.y, t.z, t.r, 230, t.r * 16, t.u);
    else if (t.k === 'cone') area(5, t.x, t.y, t.z, t.r, 220, t.dir, t.half, t.r * 16, t.u);
    else if (t.k === 'line') area(6, t.x, t.y, t.z, t.len, 220, t.dir, t.len * 16, t.w * 16, t.u);
  }
};

const drawWaves = (g: Gfx) => {
  for (const w of G.waves || []) {
    const R = w.r * 16,
      dx = PL.greatLamp.x - w.x,
      dy = PL.greatLamp.y - w.y,
      ga = Math.atan2(dy, dx);
    let gw = 0;
    if (w.r > Math.hypot(dx, dy) - 1)
      for (const [i, j] of [
        [-1.5, -1.5],
        [1.5, -1.5],
        [-1.5, 1.5],
        [1.5, 1.5],
      ])
        gw = Math.max(gw, Math.abs(angDiff(ga, Math.atan2(dy + j, dx + i))));
    /* broken in the shadow of the dead lamp: there it does not hurt */ g.fx(
      3,
      w.x,
      w.y,
      w.z + 0.1,
      R + 3,
      R + 3,
      255,
      96,
      140,
      240,
      R,
      7,
      -gw,
      ga,
      1,
      3,
      0.45,
    );
    g.fx(3, w.x, w.y, w.z + 0.3, R + 1, R + 1, 255, 220, 190, 230, R - 1, 2, -gw, ga, 1, 4, 0.5);
  }
};

const drawPot = (s: Pot, x: number, y: number, z: number) => {
  if (s.fire) {
    px(x, y, z, 5, 0xffb050, 255, 0.8, 8);
    px(x, y, z, 3, 0xfff2bf, 255, 0.9, 9);
    glowAt(x, y, z, 15, 0xec8a32, 190);
    for (let i = 0; i < 2; i++)
      V.part(
        x + hash(G.frame, i + 40) * 0.3 - 0.15,
        y,
        z + hash(G.frame, i + 50) * 0.3 - 0.15,
        0,
        0,
        0.4,
        0.35,
        2,
        i ? 0xec8a32 : 0xffc35e,
        { g: -0.05, em: 1, floor: 0 },
      );
  } else spr(V.at.map.jar, x, y, z - 0.3, { sky: 255, flags: 16 | (Math.floor(s.t * 14) & 1) });
  glowAt(x, y, z + 0.2, 9, s.mine ? 0xffa94a : 0xff4a7e, 160);
  light(x, y, z, 2.6, s.mine ? AMB : MAG, 0.6);
  if (G.frame % 2 === 0)
    V.part(x, y, z + 0.3, 0, 0, 0.5, 0.3, 1, s.mine ? 0xffc35e : 0xff6a9c, { g: 0, em: 1, floor: 0 });
  if (!s.refl) area(4, s.tx, s.ty, s.tz, 1.45, 230, 23, sat(s.t / s.T));
};

const drawArrow = (s: Arrow | Bolt, x: number, y: number, z: number) => {
  const v = Math.hypot(s.vx, s.vy, s.vz),
    dx = s.vx / v,
    dy = s.vy / v,
    dz = s.vz / v;
  const c = s.k === 'bolt' ? 0xffd890 : s.refl ? 0x9ff6ff : s.fe ? 0x9a8af0 : 0xff6a9c;
  const len = s.k === 'bolt' ? 0.55 : 0.95;
  for (let i = 0; i < len * 16; i += 1)
    px(
      x - (dx * i) / 16,
      y - (dy * i) / 16,
      z - (dz * i) / 16,
      i < 5 && s.k === 'bolt' ? 2 : i < 3 ? 2 : 1,
      i < 4 ? 0xffffff : c,
      255 - i * 9,
      0.3,
      8,
    );
  glowAt(x, y, z, 10, c, 150);
  light(x, y, z, 3, s.mine ? AMB : MAG, 0.6);
};

const drawShots = (al: number) => {
  for (const s of G.shots) {
    const [x, y, z] = between(s, al);
    if (s.k === 'pot') {
      drawPot(s, x, y, z);
    } else {
      drawArrow(s, x, y, z);
    }
  }
};

const drawFlames = (g: Gfx) => {
  for (const f of G.flames) {
    const u = f.t / f.life,
      k = smooth(0, 0.1, u) * (1 - smooth(0.72, 1, u)),
      c = Math.cos(f.dir),
      s = Math.sin(f.dir);
    for (const q of [-1, 1]) {
      g.fx(
        2,
        f.x - c * 1.35,
        f.y - s * 1.35,
        f.z + 0.34,
        35,
        35,
        255,
        176,
        74,
        255 * k,
        f.dir,
        q * 0.82,
        0,
        0.7,
        1,
        6,
        0.4,
      );
      g.fx(
        2,
        f.x - c * 1.3,
        f.y - s * 1.3,
        f.z + 0.42,
        33,
        33,
        255,
        244,
        200,
        230 * k,
        f.dir,
        q * 0.5,
        0,
        0.84,
        1,
        7,
        0.5,
      );
    }
    glowAt(f.x, f.y, f.z + 0.5, 30, 0xff9a3c, 170 * k);
    light(f.x, f.y, f.z + 0.9, 5.6, AMB, 1.7 * k);
  }
};

const drawFires = (g: Gfx) => {
  for (const f of G.fires) {
    const k = smooth(0, 0.15, f.t) * (1 - smooth(f.life - 0.4, f.life, f.t));
    g.fx(
      1,
      f.x,
      f.y,
      f.z + 0.05,
      f.r * 19,
      f.r * 17,
      f.mine ? 255 : 255,
      f.mine ? 150 : 90,
      f.mine ? 60 : 110,
      170 * k,
      0,
      0,
      0,
      0,
      1,
      1.6,
      0.8,
    );
    light(f.x, f.y, f.z + 0.5, 3.2, f.mine ? AMB : [1, 0.4, 0.35], 0.85 * k);
  }
};

const drawParts = (g: Gfx) => {
  for (const q of V.parts) {
    if (!inView(q.x, q.y - q.z, 6)) continue;
    const u = q.t / q.life,
      k = rgb(q.kind === 'fire' ? (u < 0.18 ? 0xfff2bf : u < 0.4 ? 0xffc35e : u < 0.68 ? 0xec7a32 : 0xc8285a) : q.c);
    if (q.kind === 'fire') {
      const r = (2.5 + q.size * 0.8) * (1 + u * 2.6);
      g.fx(
        8,
        q.x,
        q.y,
        q.z + 0.1,
        r,
        r * 0.82,
        k[0],
        k[1],
        k[2],
        255,
        q.x * 3.1 + q.vx,
        u * 3 - G.time * 5,
        1.12 - u * 0.55,
        1 - u * u * u * 0.7,
        -1,
        5 + (1 - u) * 6,
        0.16,
      );
      if (((q.vx * 97) | 0) % 5 === 0) glowAt(q.x, q.y, q.z, r * 2.4, u < 0.4 ? 0xffc35e : 0xec5a32, 95 * (1 - u));
      continue;
    }
    /* tongues, not squares */ g.fx(
      0,
      q.x,
      q.y,
      q.z,
      q.size,
      q.size,
      k[0],
      k[1],
      k[2],
      q.em ? 255 * (1 - u * u) : 255 * (q.fade ? 1 - u * u * 0.8 : 1),
      0,
      0,
      0,
      0,
      -1,
      5,
      q.em ? 0.55 : 0,
    );
  }
};

const drawOrb = () => {
  if (G.orb) {
    const o = G.orb,
      to = PL.greatLamp.orb;
    const t = (own(o).t = (own(o).t || 0) + V.dt);
    const k = smooth(1.4, 5, t),
      x = lerp(o.x, to[0], k),
      y = lerp(o.y, to[1], k),
      z = lerp(o.z, to[2], k) + Math.sin(t * 2) * 0.2;
    if (!G.ended) {
      glowAt(x, y, z, 40, 0xec8a32, 150);
      glowAt(x, y, z, 16, 0xfff2bf, 240);
      light(x, y, z, 9, AMB, 1.2);
      if (G.frame % 2 === 0)
        V.part(x, y, z, hash(G.frame, 1) - 0.5, hash(G.frame, 2) - 0.5, 0.6, 0.9, 1, 0xffc35e, {
          g: 0.1,
          em: 1,
          floor: 0,
        });
    }
  }
};

const drawFx = (al: number) => {
  const g = V.g,
    p = G.player;
  drawEffects(g, p);
  drawTele();
  drawWaves(g);
  drawShots(al);
  drawFlames(g);
  drawFires(g);
  drawParts(g);
  drawOrb();
};

// ------------------------------------------------------------------ living background
// the dead lanterns remember: one glows while your own light is near, and each adds a note. Beside a false light they stay dark
const memories = (dt: number) => {
  const p = G.player;
  for (const e of V.mems) {
    const q = e.p;
    if (!inView(q.x, q.y - q.z, 60) || !drawn(q.x, q.y, q.z)) {
      e.mk = e.on = 0;
      continue;
    }
    const d = Math.hypot(q.x - p.x, q.y - p.y),
      near =
        !p.dead &&
        Math.abs(q.z - p.z) < 2.5 &&
        d < (e.on ? 3.4 : 2.7) &&
        !G.foes.some((f) => f.st === 'bait' && !f.dead && Math.hypot(f.x - q.x, f.y - q.y) < 2.4),
      stay = p.has.mirror && inBox(q, PL.mirrorRoom);
    if (near && !e.on && !(e.mk > 0.35)) G.sfx('memo', q.x, q.y, q.z, V.memN++);
    e.on = near ? 1 : 0;
    e.mk = damp(e.mk, near || stay ? 1 : 0, near || stay ? 7 : 0.9, dt);
    if (e.mk > 0.02) {
      const k = e.mk * (0.94 + Math.sin(G.time * 8 + q.x * 5) * 0.04 + Math.sin(G.time * 13 + q.y * 3) * 0.03);
      light(q.x, q.y + 0.3, q.z + 1.1, 3.6, AMB, 0.9 * k);
      glowAt(q.x, q.y + 0.1, q.z + 1.1, 15, 0xffb050, 120 * k);
    }
  }
};
// 場所ごとに、花びら、胞子、霧、火の粉、ほこりが漂う
const drift = (p: Player, z: string | null, n: Mote[], dt: number) => {
  const kind =
    z === 'plaza' || z === 'town' || z === 'aqua'
      ? 'petal'
      : z === 'canyon' || z === 'cave'
        ? 'spore'
        : z === 'works' || z === 'cist'
          ? 'mist'
          : z === 'roof'
            ? 'ember'
            : 'dust';
  const want = kind === 'mist' ? 14 : 22;
  while (n.length < want)
    n.push({
      x: V.x0 / 16 + (hash(n.length, G.frame) * V.vw) / 16,
      s: V.y0 / 16 + (hash(n.length, G.frame, 2) * V.vh) / 16,
      t: hash(n.length, 3) * 9,
      k: kind,
      l: 4 + hash(n.length, 5) * 5,
      h: hash(n.length, 7),
    });
  for (let i = n.length - 1; i >= 0; i--) {
    const a = n[i];
    a.t += dt;
    a.l -= dt;
    const c = a.k;
    if (c === 'petal') {
      a.x += (1.1 + Math.sin(a.t * 1.3 + a.h * 9) * 0.7) * dt;
      a.s += (0.55 + Math.cos(a.t * 1.7) * 0.4) * dt;
    } else if (c === 'ember') {
      a.x += (0.8 + Math.sin(a.t * 2)) * dt;
      a.s -= 1.1 * dt;
    } else {
      a.x += Math.sin(a.t * 0.6 + a.h * 9) * 0.3 * dt;
      a.s -= 0.16 * dt;
    }
    if (a.l < 0 || !inView(a.x, a.s, 20)) {
      n.splice(i, 1);
      continue;
    }
    const f = sat(a.l) * sat(a.t * 1.5);
    const zz = p.z + 1.4 + 4;
    const y = a.s + zz;
    if (c === 'petal') {
      const w = Math.floor(a.t * 5 + a.h * 9) & 3,
        k = a.h < 0.4 ? 0xf6b0ac : a.h < 0.75 ? 0xe07a8a : 0xc4587a;
      px(a.x, y, zz, 1, k, 235 * f, 0, 30);
      if (w) px(a.x + (w > 1 ? 0.0625 : 0), y, zz + (w < 3 ? 0.0625 : 0), 1, k, 235 * f, 0, 30);
    } else if (c === 'ember') px(a.x, y, zz, 1, 0xffb25a, 255 * f, 0.7, 30);
    else if (c === 'spore') {
      px(a.x, y, zz, 1, 0xa9baff, 200 * f, 0.8, 30);
      glowAt(a.x, y, zz, 4, 0x7f94e8, 70 * f, -1, 30);
    } else if (c === 'mist')
      V.g.fx(1, a.x, y, zz, 90 + a.h * 60, 20 + a.h * 12, 120, 170, 200, 34 * f, 0, 0, 0, 0, -1, 30, 0.3);
    else px(a.x, y, zz, 1, 0xd9cdd2, 110 * f, 0.5, 30);
  }
};

const chimney = () => {
  const sm = G.L.smoke;
  if (sm && !G.region && G.frame % 11 === 0 && inView(sm[0], sm[1] - sm[2], 60))
    V.part(
      sm[0] + hash(G.frame, 5) * 0.3,
      sm[1],
      sm[2],
      0.2 + hash(G.frame, 6) * 0.2,
      0,
      1 + hash(G.frame, 7) * 0.4,
      2.8,
      2 + (hash(G.frame, 8) > 0.6 ? 1 : 0),
      0x7d7498,
      { g: -0.015, floor: 0, sway: 1.4 },
    ); // somebody in there keeps a fire
};

const moths = () => {
  for (const m of V.ambient) {
    const t = G.time * 1.6 + m.i * 2,
      x = m.x + Math.cos(t) * 0.9 + Math.sin(t * 2.3) * 0.3,
      y = m.y + Math.sin(t * 1.2) * 0.8,
      z = m.z + Math.sin(t * 1.9) * 0.35;
    if (!inView(x, y - z, 10)) continue;
    const w = Math.sin(G.time * 30 + m.i) > 0 ? 2 : 1;
    px(x - 0.06, y, z, w, 0xdcdcf4, 230, 0, 8);
    px(x + 0.08, y, z + (w > 1 ? 0.06 : 0), w, 0xa3a6cc, 230, 0, 8);
  }
};

const birds = (p: Player, dt: number) => {
  for (const b of V.birds) {
    if (!inView(b.x, b.y - b.z, 60) && !b.fly) continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (!b.fly && d < 3.1 && Math.abs(p.z - b.z) < 2 && Math.hypot(p.vx, p.vy) > 1.2) {
      b.fly = 0.01;
      b.dir = Math.atan2(b.y - p.y, b.x - p.x) + (hash(b.i, 3) - 0.5);
      G.sfx('bird', b.x, b.y, b.z);
    }
    if (b.fly) {
      b.fly += dt;
      const v = 6;
      b.x += Math.cos(b.dir) * v * dt;
      b.y += Math.sin(b.dir) * v * dt * 0.6;
      b.z += 4.5 * dt;
      if (b.fly > 5) {
        b.fly = 0;
        b.away = 1;
      }
    }
    if (b.away) {
      if (d > 24 || !inView(b.hx, b.hy - b.hz, 40)) {
        b.x = b.hx;
        b.y = b.hy;
        b.z = b.hz;
        b.away = 0;
      }
      continue;
    }
    const c = V.stage.cell(14, 14, 7, 11);
    if (!c) continue;
    PUP.bird(V.stage.p, {
      time: G.time,
      seed: b.i,
      dir: b.dir,
      fly: b.fly,
      peck: Math.sin(G.time * 3 + b.i * 2) > 0.7,
    });
    V.dyn.push({ x: b.x, y: b.y, z: b.z, u: c.u, v: c.v, w: c.w, h: c.h, ox: c.ox, oy: c.oy, sky: 255, flags: 0 });
  }
};

const ambient = (dt: number) => {
  const p = G.player,
    z = G.zone,
    n = V.amb;
  drift(p, z, n, dt);
  chimney();
  moths();
  birds(p, dt);
};
const windowLight = () => {
  // sunlight falling through openings
  const wl = G.region && PL.windows[G.region.name];
  if (wl)
    for (const [x, y, z, f] of wl) {
      const s0 = y - z,
        h = z - f,
        len = 4.2 + h,
        s1 = s0 + len,
        k = 0.9 + 0.1 * Math.sin(G.time * 0.7 + x);
      if (!inView(x, s0 + len / 2, 110)) continue;
      const cx = x + 0.9,
        cy = y + 3.2;
      V.g.fx(7, cx, cy, cy - (s0 + s1) / 2, 30, len * 8, 255, 150, 120, 150 * k, 0.48, 0, 0, 0, 0, 0, 1);
      V.g.fx(1, x + 1.9, f + s1, f + 0.04, 30, 17, 255, 150, 110, 120 * k, 0, 0, 0, 0, 1, 1.4, 1);
      light(x + 1.8, f + s1 - 0.4, f + 1.6, 5.6, [1, 0.56, 0.44], 0.95 * k);
    }
};

const gateLight = () => {
  const at = PL.greatGate;
  if (G.region && G.region.name === 'f1' && G.ob.great.k > 0.03) {
    V.gateT = G.ob.great.k < 1 ? 0 : V.gateT + V.dt;
    const k = Math.min(1, G.ob.great.k * 1.15) * lerp(1, 0.55, smooth(3, 10, V.gateT)),
      w = 74 * Math.min(1, G.ob.great.k * 1.15);
    V.g.fx(7, ...at.beams[0], w, -92, 255, 160, 112, 105 * k, 0.44, 0, 0, 0, 1, 1.3, 1);
    V.g.fx(7, ...at.beams[1], w * 0.5, -112, 255, 206, 160, 62 * k, 0.5, 0, 0, 0, 1, 1.5, 1);
    light(...at.lights[0], 9, [1, 0.6, 0.4], 0.85 * k);
    light(...at.lights[1], 7, [1, 0.56, 0.42], 0.7 * k);
    if (G.frame % 4 === 0) {
      const q = hash(G.frame, 1) * 9;
      V.part(
        at.motes[0] + q * 0.55 + hash(G.frame, 3) * 3,
        at.motes[1] - q,
        at.motes[2] + hash(G.frame, 2) * 2.6,
        0.25,
        -0.35,
        0.12,
        2.6,
        1,
        0xffd8b0,
        { g: 0, em: 1, floor: 0, sway: 1 },
      );
    }
  } // the gate lets the evening in
};

const wellLight = () => {
  const at = PL.well;
  if (G.region && G.region.name === 'cave' && G.ob.welllid.k > 0.2) {
    const q = G.player,
      veiled = !G.slice && inBox(q, at.behind),
      k = G.ob.welllid.k * (G.slice ? 0.55 : 1),
      kb = k * (V.beam = damp(V.beam, veiled ? 0.22 : 1, 5, V.dt));
    /* whoever stands behind the shaft of light is still to be seen */ V.g.fx(
      7,
      ...at.beam,
      25,
      100,
      255,
      190,
      120,
      235 * kb,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
    );
    V.g.fx(7, ...at.core, 12, 100, 255, 224, 170, 200 * kb, 0, 0, 0, 0, 0, 0, 1);
    V.g.fx(1, ...at.spot, 34, 26, 255, 206, 140, 190 * k, 0, 0, 0, 0, 1, 1.4, 1);
    light(...at.light, 7.5, [1, 0.74, 0.46], 1.5 * k);
    if (G.frame % 8 === 0)
      V.part(
        at.motes[0] + (hash(G.frame, 1) - 0.5) * 2.4,
        at.motes[1],
        at.motes[2] + hash(G.frame, 2) * 6,
        0,
        0,
        0.15,
        2.4,
        1,
        0xffe0b0,
        { g: 0, em: 1, floor: 0, sway: 0.8 },
      );
  }
};

const poolLight = () => {
  const at = PL.pool;
  if (G.region && G.region.name === 'cave' && G.ob.pool.k > 0.1) {
    const k = Math.min(1, G.ob.pool.k * 1.3);
    for (const [b, w, a] of [
      [at.beams[0], 24, 235],
      [at.beams[1], 11, 200],
    ] as const)
      V.g.fx(7, ...b, w, 62, 255, 196, 124, a * k, 0, 0, 0, 0, 0, 0, 1);
    V.g.fx(1, ...at.spot, 34, 22, 255, 206, 140, 180 * k, 0, 0, 0, 0, 1, 1.4, 1);
    light(...at.lights[0], 8, [1, 0.74, 0.46], 1.5 * k);
    light(...at.lights[1], 6, [1, 0.74, 0.46], 1.2 * k);
    if (G.frame % 8 === 0)
      V.part(
        at.motes[0] + (hash(G.frame, 1) - 0.5) * 2.4,
        at.motes[1],
        at.motes[2] + hash(G.frame, 2) * 4,
        0,
        0,
        0.15,
        2.4,
        1,
        0xffe0b0,
        {
          g: 0,
          em: 1,
          floor: 0,
          sway: 0.8,
        },
      );
  }
};

const gush = () => {
  const at = PL.pool;
  if (G.gush > 0.02) {
    const q = G.gush;
    V.g.fx(9, ...at.sheet, 24, 17, 120, 205, 215, 235 * q, 3, 0, 0, 0, 0, 1, 0.1);
    for (const dx of [-1, 0, 1])
      V.g.fx(
        8,
        at.foam[0] + dx,
        at.foam[1],
        at.foam[2],
        15,
        9,
        205,
        238,
        240,
        235 * q,
        G.time * 0.8 + dx,
        G.time * 0.3,
        1,
        0.36,
        -1,
        12,
        0.12,
      );
  }
};

const waterfalls = () => {
  for (const f of G.L.falls) {
    const q = f.gone ? (G.fallK ?? 1) : 1;
    const on = (G.region ? G.region.name === (f.reg || 'fallcave') || (f.gone && G.flags.fallLook) : !f.reg) ? 1 : 0;
    const o = own(f);
    o.v = V.jumped ? on : damp(o.v ?? on, on, on ? 5 : 16, V.dt);
    /* fades in with the outside, or it would hang in the cut-open room for a moment */ if (q < 0.02 || o.v < 0.03)
      continue;
    if (f.flag && !G.water.on[3]) continue;
    const S = f.y,
      z0 = G.region && !f.reg && G.region.name === 'fallcave' ? Math.min(f.z0, -6.05) : f.z0;
    /* from the cave behind it only what falls past its mouth */ if (
      z0 < f.z1 + 0.5 ||
      !inView(f.x, S - (z0 + f.z1) / 2, 200)
    )
      continue;
    const h = z0 - f.z1;
    V.g.fx(
      9,
      f.x,
      S,
      (z0 + f.z1) / 2,
      f.w * 8 * (0.25 + 0.75 * q),
      h * 8,
      90,
      190,
      205,
      220 * Math.min(1, q * 1.6) * o.v,
      f.x,
      0,
      0,
      0,
      0,
      1,
      0.1,
    );
    if (o.v > 0.5 && G.frame % 2 === 0)
      V.part(
        f.x + (hash(G.frame, 1) - 0.5) * f.w,
        S + 0.3,
        f.z1 + 0.1,
        (hash(G.frame, 2) - 0.5) * 2.4,
        hash(G.frame, 3) * 1.6,
        1.6 + hash(G.frame, 4) * 2,
        0.5,
        2,
        0xdff6f4,
        { g: 0.5, floor: 0 },
      );
    V.g.fx(
      8,
      f.x,
      S + 0.4,
      f.z1 + 0.4,
      f.w * 13 * q,
      12,
      190,
      230,
      235,
      255 * q * o.v,
      G.time * 0.7,
      G.time * 0.2,
      1,
      0.28,
      -1,
      12,
      0.15,
    );
  }
};

const shafts = () => {
  windowLight();
  gateLight();
  wellLight();
  poolLight();
  gush();
  waterfalls();
};

// ------------------------------------------------------------------ the cut-away
// what spans the plaza overhead (the aqueduct, the stairs that lead up to it) is taken away while you walk beneath or behind it, as a ceiling would be. Its shadow stays on the ground
const OVER: Over = { name: 'over' };
const beneath = (p: Player) => {
  if (G.region || p.dead) return false;
  const on = V.region === OVER,
    m = on ? 0.9 : 0;
  const o = PL.overhead,
    [x0, x1, y0, y1] = o.plaza;
  if (p.z > o.pit[4] && p.z < o.pit[5]) return inBox(p, o.pit, m);
  if (p.z > o.below) return false;
  return inBox(p, [x0, x1, y0 - m * 0.6, y1], m) || inBox(p, [o.stairs[0] - m, o.stairs[1], o.stairs[2], o.stairs[3]]);
};
const overClip = () => {
  if (V.overClip) return V.overClip;
  const { W, H } = G.L,
    a = (V.overClip = V.clip0.slice()),
    cut = new Uint8Array(W * H),
    enc = (z: number) => Math.floor(z * 4 + 128 + 1e-3),
    at = (i: number) => G.geo.cols[i].some((s) => !s.dyn && !s.ghost && s.a < 2 && s.b > 6);
  G.geo.each(...PL.overhead.bridgeTiles, (x, y, c, i) => {
    cut[i] = at(i) ? 2 : 1;
    a[i * 4] = enc(c.some((s) => !s.dyn && s.b > 2.5 && s.b < 6.5) ? 6.75 : 2.5);
  }); // the small house under it stays whole
  G.geo.each(...PL.overhead.stairTiles, (x, y, c, i) => {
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
  for (const o of G.objs) if ('sp' in o) k += o.sp.ghost ? 1 : 0;
  return k + (G.flags.gateOpen ? 1 : 0) + (G.flags.s5open ? 1 : 0) + (G.flags.fallLook ? 1 : 0);
};
const clipOf = (r: Region) => {
  const k = stateKey();
  if (V.clipK !== k) {
    V.clipK = k;
    V.clips = {};
    V.warm = G.geo.regions.slice();
  }
  return (V.clips[r.name] ||= G.geo.clipMap(r, G.flags));
};
const isRoom = (r: Region | Over | null): r is Region => !!r && r !== OVER;
const storey = (r: Region | Over | null): Vec2 => (isRoom(r) && r.floor ? [r.last! + 1 - r.floor, r.floor] : [0, 0]);
// はしごや昇降台で地下へ移る間は、高さで切る
const sliceClip = (geo: Geo, s: Slice, high: boolean) => {
  const z = s.z + 0.9,
    W = G.L.W * G.L.H,
    a = (V.sliceClip ||= new Uint8Array(W * 4));
  const e = clamp(Math.floor(z * 4 + 128), 0, 255);
  for (let i = 0; i < W; i++) {
    a[i * 4] = e;
    a[i * 4 + 1] = 249;
    a[i * 4 + 2] = 0;
    a[i * 4 + 3] = 255;
  }
  for (const n of ['fallcave', 'cist', 'shaft', 'grave'])
    if (!G.seen['r_' + n]) for (const i of geo.regByName[n].cells.keys()) a[i * 4 + 1] = 0;
  /* rooms he has not found yet stay earth */ if (high)
    for (const [x0, y0, x1, y1, top] of PL.closedHouses)
      for (let y = y0; y <= y1; y++) {
        const j = (y * G.L.W + x0) * 4;
        if (top) for (let x = 0; x <= x1 - x0; x++) a[j + x * 4] = Math.max(e, Math.floor(top * 4 + 128));
        else a.set(V.clip0.subarray(j, j + (x1 - x0 + 1) * 4), j);
      }
  V.g.setClip(a, a);
  V.wave = [0, 0, 9999, 0];
  V.region = 'slice';
  V.clipped = true;
  V.curClip = V.oldClip = V.clip0;
};

// 部屋に出入りした時、見せる範囲を切り替える
const switchClip = (r: Region | Over | null) => {
  const at = G.reveal !== V.revealed ? G.reveal : null;
  const c = isRoom(r) ? clipOf(r) : r ? overClip() : V.clip0;
  if (r === V.region && !at) {
    V.curClip = c;
    V.g.setClip(c, null);
  } else {
    const p = G.player;
    V.oldClip = V.quick ? c : V.curClip;
    V.st1 = V.quick ? storey(r) : V.st0;
    V.bg1 = V.quick ? isRoom(r) : V.bg0;
    V.st0 = storey(r);
    V.bg0 = isRoom(r);
    V.g.setClip(c, V.oldClip);
    V.quick = 0;
    V.curClip = c;
    V.wave = at ? [...at, 0, 0] : [p.x, p.y, 0, 0];
    V.revealed = G.reveal;
    V.waveT = 0;
    if (V.jump) {
      V.wave[2] = 9999;
      V.g.setClip(c, c);
      V.oldClip = c;
      V.jump = 0;
    }
  }
  V.region = r;
  V.clipN = G.clipN;
};

const warmClips = (geo: Geo) => {
  V.tick++;
  if (V.warm.length) {
    if (!(V.tick & 7)) clipOf(V.warm.pop()!);
  } else if (!(V.tick & 63) && V.clipK !== stateKey()) clipOf(geo.regions[0]);
};

const regionClip = (dt: number) => {
  const geo = G.geo,
    s = G.slice,
    high = !!s && !s.lad && s.z > -0.95;
  /* above ground the cut must not show the inside of tower and houses before one has been there: on the way down it begins below the pavement, on the way up those stay whole */ if (
    s &&
    !(high && !s.up && !G.sliceUp)
  ) {
    return sliceClip(geo, s, high);
  }
  const r = G.region || (beneath(G.player) ? OVER : null);
  if (V.region === 'slice') {
    V.region = undefined;
    V.quick = 1;
  }
  if (r !== V.region || G.clipN !== V.clipN) {
    switchClip(r);
  } else if (V.jump) V.jump = 0;
  else {
    warmClips(geo);
  } /* also on the title, where the world stands still */
  if (V.wave[2] < 400) {
    V.waveT += dt;
    V.wave[2] += dt * (10 + V.waveT * 90);
  }
  V.clipped = !!r || V.wave[2] < 90;
};

const AIR: Record<string, number> = { f1: 0.7, f2: 1.7, f3: 2.4, house: 0.8, shrine: 0.8 };
const ground = (dt: number) => {
  const g = V.gnd,
    n = G.region && G.region.name,
    a = n ? AIR[n] || 0 : 0,
    k = V.jumped ? 1 : 1 - Math.exp(-4 * dt);
  if (n) {
    g[0] = lerp(g[0], a ? 0 : 1, k);
    g[1] = lerp(g[1], a, k);
  }
  return g;
};
// ------------------------------------------------------------------ a frame
const NONE: Deco[] = [],
  PS: Sprite = { x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, h: 0, ox: 0, oy: 0, flags: 0, sway: 0, sky: 0 };
// カメラの位置から、写す範囲を決める
const placeWindow = () => {
  const c = V.cam;
  const vw = Math.min(V.g.maxW, Math.round((V.baseW * c.zoom) / 2) * 2),
    vh = Math.min(V.g.maxH, Math.round((V.baseH * c.zoom) / 2) * 2);
  V.vw = vw;
  V.vh = vh;
  const sk = (V.still ? 0 : G.shake) * V.shakeK * (G.shakeT0 ? sat(G.shakeT / G.shakeT0) : 0);
  V.x0 = Math.round(V.fx - vw / 2 + (sk ? (hash(G.frame, 1) - 0.5) * sk * 2 : 0));
  V.y0 = Math.round(V.fy - vh * 0.5 + (sk ? (hash(G.frame, 2) - 0.5) * sk * 2 : 0));
  V.x0 += Math.round(G.kx);
  V.y0 += Math.round(G.ky);
  /* ルールは、これを入力として受け取る（main.ts） */ V.view = [
    V.x0 / 16 + vw / 32,
    V.y0 / 16 + vh / 32,
    vw / 32,
    vh / 32,
  ];
  return { vw, vh };
};

// 置物。主人公を隠すものがあれば 1 を返す
const drawProps = (g: Gfx, lx: number, ly: number, lz: number) => {
  // props
  let pocc = Math.abs(lx - G.L.lamp.x) < 0.8 && ly < 66 && ly > 63.6 && lz < 1 ? 1 : 0;
  const psx = lx * 16,
    psy = (ly - lz) * 16 - 11;
  for (let by = Math.max(0, (V.y0 - 110 + 512) >> 7), b1 = (V.y0 + V.vh + 110 + 512) >> 7; by <= b1; by++)
    for (let bx = Math.max(0, (V.x0 - 110) >> 7), b2 = Math.min(31, (V.x0 + V.vw + 110) >> 7); bx <= b2; bx++)
      for (const e of V.blocks[bx + 32 * by] || NONE) {
        const q = e.p;
        if (q.dead || !inView(q.x, q.y - q.z, 110)) continue;
        const a = e.mk > 0.3 ? V.at.map.toro_on : e.a;
        if (a.h > 34 && a.w > 20 && !q.down && q.y + q.z > ly + lz + 0.2) {
          const x0 = q.x * 16 - a.ax,
            y0 = (q.y - q.z) * 16 - a.ay;
          if (psx > x0 + 3 && psx < x0 + a.w - 3 && psy > y0 - 2 && psy < y0 + a.h - 6 && drawn(q.x, q.y, q.z))
            pocc = 1;
        }
        const o = PS;
        o.x = q.x;
        o.y = q.y;
        o.z = q.z;
        o.u = a.u;
        o.v = a.v;
        o.w = a.w;
        o.h = a.h;
        o.ox = -a.ax;
        o.oy = q.down ? 0 : -a.ay;
        o.flags = (q.flip ? 1 : 0) | (q.nosh || q.rail ? 16 : 0);
        o.sway = Math.round((a.sway || 0) * 255);
        o.sky = e.sk;
        if (q.boing !== undefined && q.boing > G.time - 1.2) {
          const t = G.time - q.boing,
            k = (q.bk || 1) * Math.exp(-4.5 * t) * Math.cos(21 * t);
          o.sx = 1 + 0.2 * k;
          o.sy = 1 - 0.26 * k;
          o.ox *= o.sx;
          o.oy *= o.sy;
          g.sprite(o);
          o.sx = o.sy = 1;
        } else g.sprite(o);
      }
  return pocc;
};

// 谷の手前の岸。骨と葦が、下の崖の前を通る。歩ける所は隠さない
const nearBank = (p: Player, g: Gfx, vw: number, vh: number, dt: number) => {
  {
    const mouth = PL.graveMouth;
    const want =
      G.zone === 'canyon' && !G.dead && !(p.y > mouth.clear.y && Math.abs(p.x - mouth.x) < mouth.clear.half) ? 1 : 0;
    V.near = V.jumped ? want : damp(V.near, want, 2.4, dt);
    const bot = V.y0 + vh,
      top = Math.max(bot - 92, PL.nearBank * 16) + (1 - V.near) * 130;
    if (V.near > 0.03 && top < bot - 6) {
      const q = V.x0 * 0.4,
        z = -10;
      for (let i = Math.floor(q / 250) - 1; i < (q + vw) / 250 + 1; i++) {
        const a = V.at.map[hash(i, 31) < 0.55 ? 'fg1' : 'fg2'],
          X = V.x0 + i * 250 + hash(i, 32) * 60 - q,
          S = top + hash(i, 33) * 26,
          x = clamp(X / 16, 1, G.L.W - 2);
        g.sprite({
          x,
          y: S / 16 + z,
          z,
          u: a.u,
          v: a.v,
          w: a.w,
          h: a.h,
          ox: X - x * 16,
          oy: 0,
          flags: 16 | 8,
          sway: Math.round((a.sway || 0) * 255),
          sky: 150,
        });
      }
    }
  } // the canyon has a near bank: bones and reeds pass in front of the lower cliff, never over walkable ground
};

const fixedLights = () => {
  for (const l of G.L.lights)
    if (inView(l.x, l.y - l.z, 90)) {
      const k = l.fl ? 0.92 + Math.sin(G.time * 9 + l.x * 7) * 0.05 + Math.sin(G.time * 15 + l.y) * 0.03 : 1;
      light(l.x, l.y, l.z, l.r, l.c, l.k * k);
      if (l.fl) glowAt(l.x, l.y, l.z, 9, 0xec8a32, 70 * k);
    }
};

const drawHeads = () => {
  for (const h of G.heads) {
    if (!inView(h.x, h.y - h.z, 20)) continue;
    const lit = h.t < 1.2 ? 1 - h.t / 1.2 : 0,
      c = V.stage.cell(22, 22, 11, 11);
    if (!c) break;
    PUP.head(V.stage.p, { k: h.k, a: h.a, lit: h.t < 0.5 ? 1 : lit * 0.8 });
    V.stage.outline(OUTC);
    V.dyn.push({
      x: h.x,
      y: h.y,
      z: h.z + 0.3,
      u: c.u,
      v: c.v,
      w: c.w,
      h: c.h,
      ox: c.ox,
      oy: c.oy,
      a: h.t > 7.5 ? 255 * (1 - (h.t - 7.5) / 1.5) : 255,
      sky: skyAt(h.x, h.y, h.z),
      flags: 0,
    });
    if (lit > 0) light(h.x, h.y, h.z + 0.4, 2.6, MAG, 0.7 * lit);
  }
};

const drawFlags = (lx: number, ly: number, lz: number, dt: number) => {
  for (const f of G.L.flags || []) {
    if (!inView(f.x, f.y - f.z - 1.5, 50)) continue;
    const g = gustAt(f.x, f.y);
    const o = own(f);
    o.a = (o.a ?? f.s * 9) + dt * (3.4 + g * 2.4);
    spr(
      V.at.map[
        'flag' + f.k + Math.min(3, Math.round(g * 3.3)) + '_' + (((Math.floor((o.a / TAU) * 12) % 12) + 12) % 12)
      ],
      f.x,
      f.y,
      f.z,
      {
        sky: (o.sk ??= skyAt(f.x, f.y, f.z)),
        a:
          f.y > ly &&
          Math.abs(lx - f.x - 0.4) < 1.5 &&
          ly - lz - (f.y - f.z) > -4.4 &&
          ly - lz < f.y - f.z &&
          Math.abs(f.z - lz) < 1.5
            ? 80
            : 255,
      },
    );
  }
};

// 画面の中心に近い灯から順に並べる。主人公の灯はいつも先頭
const sortLights = (vw: number, vh: number) => {
  const lamp = L.shift()!; // 主人公の灯は、いつもある（playerLantern）
  const fx = V.x0 / 16 + vw / 32,
    fy = V.y0 / 16 + vh / 32;
  for (const l of L) l.d = Math.max(0, Math.abs(l.x - fx) + Math.abs(l.y - l.z - fy) * 1.3 - l.r);
  L.sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  if (V.quality < 1) L.length = Math.min(L.length, 13);
  L.unshift(lamp);
};

const splitHouse = (lx: number, ly: number, lz: number, dt: number) => {
  const q = G.L.split,
    out = !G.region,
    ins = out && lx > q.x0 - 0.3 && lx < q.x1 + 0.3 && ly > q.y0 - 0.4 && ly < q.y1 + 3.2 && lz < 7.9,
    k = V.jumped ? 9 : dt;
  V.splitO = damp(V.splitO, ins || G.lip ? 1 : 0, ins ? 6 : 1.9, k);
  V.splitP = damp(V.splitP, out && !ins && lz > -1.6 && lz < 6.4 ? 1 : 0, 4, k);
};

// この画面で使う空気の色。頭上の橋を消している間は、切り口を石の色にする
const envNow = (dt: number): Env => {
  const ov = (V.ovK = damp(V.ovK, V.region === OVER ? 1 : 0, 6, dt)),
    mx = (a: Vec3, b: Vec3): Vec3 => [lerp(a[0], b[0], ov), lerp(a[1], b[1], ov), lerp(a[2], b[2], ov)];
  return V.flat
    ? { ...env, vig: 0, gradK: 0 }
    : ov > 0.01
      ? { ...env, cutA: mx(env.cutA, [0.4, 0.35, 0.52]), cutB: mx(env.cutB, [0.52, 0.46, 0.64]) }
      : env;
};

// 画面全体にかける色。傷ついた時、倒れた時、場面の変わり目
const tint = (
  p: Player,
): Pick<Frame, 'dead' | 'desat' | 'ab' | 'flashC' | 'flashK' | 'fade' | 'fadeC' | 'white' | 'lum'> => {
  const ld = G.dead ? G.dead.t : 0,
    low = p.hp < p.hpMax * 0.28 && !p.dead;
  return {
    dead: G.dead ? smooth(0.2, 1.7, ld) : 0,
    desat: G.dead ? smooth(0.3, 1.6, ld) * 0.92 : Math.max(0.4 * V.memK, low ? 0.18 + 0.1 * Math.sin(G.time * 5) : 0),
    ab: G.hurtFlash * 0.5,
    flashC: [1, 0.12, 0.36],
    flashK: G.hurtFlash * 0.26 + (low ? 0.05 + 0.03 * Math.sin(G.time * 5) : 0),
    fade: V.fade,
    fadeC: [0.02, 0.012, 0.04],
    white: V.white,
    lum: V.lum,
  };
};
V.frame = (dt, al) => {
  V.t += dt;
  V.dt = dt;
  const p = G.player,
    g = V.g;
  const [lx, ly, lz] = between(p, al);
  camera(dt, p, lx, ly, lz);
  const { vw, vh } = placeWindow();
  mixEnv(G.dawn ? 'dawn' : mood(G.zone || 'plaza'), V.first ? 1 - Math.exp(-1.7 * dt) : 1);
  V.first = 1;
  regionClip(dt);
  g.begin();
  V.stage.reset();
  V.dyn = [];
  V.bars = [];
  L.length = 0;
  const pocc = drawProps(g, lx, ly, lz);
  nearBank(p, g, vw, vh, dt);
  fixedLights();
  drawHeads();
  drawFlags(lx, ly, lz, dt);
  memories(dt);
  V.scenes(dt);
  drawObjs(p);
  drawGrooves();
  for (const f of G.foes) drawFoe(f, al);
  drawPlayer(p, lx, ly, lz);
  ambient(dt);
  shafts();
  drawFx(al);
  const nA = g.spr.n;
  for (const d of V.dyn) g.sprite(d);
  g.uploadDyn(V.stage.p, V.stage.rows);
  sortLights(vw, vh);
  // see-through hole when something stands between the lens and the lamplighter
  const b = G.boss;
  V.overBird =
    !!(G.bossOn && b && !b.dead && !p.dead && b.jump < 1) &&
    Math.abs(lx - b.x) < 2.5 &&
    ly < b.y + 0.2 &&
    ly > b.y - 4.4;
  /* the bird is taller than a man: where he stands behind it, it turns to a grating */
  const wall = !p.dead && (pocc || occluded(p)) && !G.slice,
    occ = wall || V.overBird;
  V.hole = damp(V.hole, wall ? 52 : occ ? 27 : 0, occ ? 9 : 6, dt);
  const hx = lx * 16 - V.x0,
    hy = vh - ((ly - lz) * 16 - 11 - V.y0);
  splitHouse(lx, ly, lz, dt);
  const E = envNow(dt);
  /* piers cut off in the open are stone, not holes */ g.render({
    cam: [V.x0, V.y0],
    vw,
    vh,
    time: G.time,
    env: V.memK > 0.01 ? V.night(E, V.memK) : E,
    lights: L,
    wave: V.wave,
    storey: [...V.st0, ...V.st1],
    bgW: [V.bg0 ? 1 : 0, V.bg1 ? 1 : 0],
    split: [G.L.split.x0, G.L.split.y0, G.L.split.x1, G.L.split.y1],
    splitK: [V.splitO, V.splitP],
    hole: [hx, hy, V.hole > 2 ? V.hole : 0, ly * 16],
    holeZ: lz * 16,
    pz: lz,
    py: ly,
    deep: (V.deep = damp(
      V.deep,
      lz < PL.graveMouth.z &&
        !p.dead &&
        (G.region
          ? G.region.name === 'grave'
          : ly > PL.graveMouth.brink && Math.abs(lx - PL.graveMouth.x) < PL.graveMouth.half)
        ? Math.max(-9, lz + 12.2)
        : 0,
      5,
      V.jumped ? 9 : dt,
    )),
    /* where one can climb down over the brink the haze gives way */ clipped: V.clipped,
    bgMix: (V.bgm = damp(V.bgm, G.region ? 1 : 0, 5, V.jumped ? 9 : dt)),
    lampSh: G.region && (V.lampDark ?? 0) > 0.35 && V.quality > 0 ? 1 : 0,
    ground: ground(dt),
    sprAtlas: nA,
    low: G.region && /^f\d$/.test(G.region.name) ? -0.7 : -99,
    water: G.water,
    wind: G.wind,
    ...tint(p),
  });
};
V.toScreen = (x, y, z) => [(x * 16 - V.x0) / V.vw, ((y - z) * 16 - V.y0) / V.vh];
V.prev = () => {
  const s = (e: XYZ) => {
    const o = own(e);
    o.px = e.x;
    o.py = e.y;
    o.pz = e.z;
  };
  s(G.player);
  for (const f of G.foes) s(f);
  for (const f of G.shots) s(f);
};
