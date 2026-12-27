// Boot, sizing, the loop, saving, sound placement and the picture at the end.
import { G, DT } from '../rules/game';
import { V } from '../view/scene/view';
import { UI } from '../view/ui/ui';
import { In } from '../view/input';
import { clamp, lerp, sat, smooth, easeIO } from '../math/core';
import { PLACES as PL } from '../stage/places';
import { Audio } from '../view/audio/audio';
import { memOf } from '../view/scene/memories';
import { makeLevel } from '../stage/level';
import type { Presses } from '../view/input';
import type { Options } from '../view/ui/ui';
import type { Input, Save, Vec3, Vec4 } from '../rules/types';

/** index.html にある要素 */
interface Page {
  c: HTMLCanvasElement;
  u: HTMLCanvasElement;
  pic: HTMLCanvasElement;
}
/** このページを載せている側が、新しい版に入れ替える時に渡すもの */
interface Carried {
  save: Save | null;
  /** 遊んでいる途中だった */
  on: boolean;
}
declare global {
  interface Window {
    claude?: {
      hot?: {
        data?: Carried;
        snapshot?: (take: () => Carried) => void;
        ready?: (back: (d?: Carried | null) => void) => void;
      };
    };
  }
}
const $ = <I extends string>(i: I) => document.getElementById(i) as I extends keyof Page ? Page[I] : HTMLElement;
const KEY = 'zanto.save.v1',
  OPT = 'zanto.opt.v1';
// 端末に残す。残せない時は、ページを閉じるまで覚えておく
const mem: Record<string, string> = {},
  store = {
    ok: true,
    get<T extends { t?: number }>(k: string): T | null {
      let a: T | null = null;
      const b: T | null = mem[k] ? (JSON.parse(mem[k]) as T) : null;
      try {
        a = JSON.parse(localStorage.getItem(k) ?? 'null') as T | null;
      } catch (e) {
        if (!(e instanceof SyntaxError)) store.ok = false;
      }
      return b && !(a && (a.t ?? 0) > (b.t ?? 0)) ? b : a;
    },
    set(k: string, v: unknown) {
      mem[k] = JSON.stringify(v);
      try {
        localStorage.setItem(k, mem[k]);
        store.ok = true;
      } catch {
        store.ok = false;
      }
    },
    del(k: string) {
      delete mem[k];
      try {
        localStorage.removeItem(k);
      } catch {
        /* same */
      }
    },
  };
let quality = 2,
  S = 2,
  last = 0,
  acc = 0,
  was = 0,
  skipT = 0,
  booted = false;
const slow: number[] = [];
const I0: Input = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };

// ------------------------------------------------------------------ layout
const touchLike = () => In.touch || (matchMedia && matchMedia('(pointer: coarse)').matches);
const layout = () => {
  const app = $('app'),
    W = innerWidth,
    H = innerHeight,
    d = Math.min(3.5, devicePixelRatio || 1),
    t = touchLike(),
    port = t && H > W * 1.12;
  document.body.classList.toggle('touch', t);
  document.body.classList.toggle('port', port);
  const gw = W;
  let gh = H;
  if (port) {
    gh = Math.round(Math.min(H - Math.max(230, H * 0.33), W * 1.5));
  }
  app.style.setProperty('--gh', gh + 'px');
  const st = $('stage');
  st.style.width = gw + 'px';
  st.style.height = gh + 'px';
  const dw = Math.max(200, Math.round(gw * d)),
    dh = Math.max(160, Math.round(gh * d));
  const target = port ? dw / 336 : Math.min(dh / 270, dw / 330);
  S = Math.max(1, Math.round(target));
  if (dw / S > 860) S = Math.ceil(dw / 860);
  const out = quality < 2 && S > 1 ? S / 2 : S;
  const bw = Math.ceil(dw / S),
    bh = Math.ceil(dh / S);
  V.minTiles = bw < 420 ? 23 : 0;
  V.big = Math.min(2.02, 1500 / Math.max(bw, bh));
  V.size(Math.round(bw * out), Math.round(bh * out), bw, bh);
  for (const c of [$('c'), $('u')]) {
    c.style.width = (bw * S) / d + 'px';
    c.style.height = (bh * S) / d + 'px';
  }
  const us = Math.max(S, Math.round(S * (bw > 640 ? 1.35 : 1)));
  UI.size(Math.ceil((bw * S) / us), Math.ceil((bh * S) / us), us);
  UI.k = us / d;
  UI.padTop = t && !port ? 26 : 0;
  In.stickR = port ? 56 : 50;
  In.stickRest?.();
  V.snap = 1;
  const p = $('pic');
  p.width = dw;
  p.height = dh;
  p.style.width = gw + 'px';
  p.style.height = gh + 'px';
  V.dpr = d;
  if (shot && !shot.done) {
    shot = null;
    V.override = null;
  }
};
// ------------------------------------------------------------------ full screen
// スマホを横に持つと、ブラウザのバーが画面の高さの多くを占めるので、横持ちの間は全画面にする。
// ブラウザが全画面を許すのは、指を離した時と、端末の向きが変わった時だけ。iPhone の Safari にはこの機能がない
const turned = screen.orientation as ScreenOrientation | undefined; // 古い Safari にはない
const fitScreen = () => {
  if (!document.fullscreenEnabled) return;
  const wide = turned ? turned.type.startsWith('landscape') : innerWidth > innerHeight,
    want = !!UI.opt.full && touchLike() && wide;
  if (want === !!document.fullscreenElement) return;
  // 切り替わる間に設定や向きが変わることがあるので、済んだらもう一度比べる。断られたら、次に指を離した時に試す
  (want ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.exitFullscreen())?.then(
    fitScreen,
    () => {},
  );
};
// ------------------------------------------------------------------ sound placement
const near = new Set(['ratchet', 'fstep', 'stomp', 'roll', 'step']);
const placed: typeof G.sfx = (n, x, y = 0, z = 0, mat) => {
  if (x === undefined) {
    Audio.sfx(n, { vol: 1, pan: 0, lp: 0 });
    return;
  }
  const p = G.player,
    dx = x - p.x,
    dy = y - p.y,
    dz = z - p.z,
    d = Math.hypot(dx, dy, dz * 1.25);
  if (d > 26) return;
  const v = 1 / (1 + (d / (near.has(n) ? 4 : 7)) ** 2);
  if (v < 0.05) return;
  const other = Math.abs(dz) > 3.2 ? sat((Math.abs(dz) - 3) / 7) : 0;
  Audio.sfx(n, { vol: v, pan: clamp(dx / 11, -0.8, 0.8), lp: Math.max(other * 0.8, d > 9 ? 0.35 : 0), mat });
};
let warped = 0;
const music = (dt: number) => {
  const p = G.player,
    L = G.L.lamp,
    dl = Math.hypot(p.x - L.x, p.y - L.y) + Math.abs(p.z) * 1.4;
  let dg = 0;
  for (const f of G.foes)
    if (f.alert && !f.dead && f.st !== 'return' && f.type !== 'boss') {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < 12) dg += f.type === 'golem' || f.type === 'watch' ? 1 : 0.4;
    }
  const f = G.flags,
    b = G.boss;
  let fall = 0;
  for (const w of G.L.falls) {
    if (
      w.void ||
      w.w < 0.3 ||
      (w.gone && !G.fallK) ||
      (w.flag && !G.water.on[3]) ||
      (G.region && G.region.name !== (w.reg || 'fallcave'))
    )
      continue;
    const d = Math.hypot(w.x - p.x, w.y - p.y, p.z - clamp(p.z, w.z1, w.z0));
    fall = Math.max(fall, sat(1 - d / 13) * Math.min(1, 0.45 + w.w * 0.4));
  }
  Audio.update(dt, {
    fall: G.flags.fallLook ? 0.75 * G.fallK : fall * fall,
    zone: G.zone || 'plaza',
    lamp: G.lampLit ? sat(1 - dl / 22) : 0,
    lit: !!G.lampLit,
    cuts: { s1: !!f.s1, s2: !!f.s2, s3: !!f.s3, s4: !!f.s4, s5: !!f.s5 },
    danger: sat(dg),
    boss: G.bossOn && b && !b.dead ? (b.ph2 ? 2 : 1) : 0,
    hp: p.hp / p.hpMax,
    dead: !!G.dead,
    dawn: !!G.dawn,
    title: UI.mode === 'title',
    paused: UI.mode === 'pause' || UI.mode === 'settings' || UI.mode === 'controls' || UI.mode === 'bag',
  });
};
const applyOpt = () => {
  V.shakeK = UI.opt.shake;
  V.lum = 1 + 0.12 * UI.opt.lum;
  In.haptic = UI.opt.hap;
  Audio.setVolume(UI.opt.vol, UI.opt.mus, 1);
};
UI.saveOpt = () => {
  store.set(OPT, UI.opt);
  applyOpt();
};
In.any = () => {
  if (!In.woke) {
    In.woke = true;
    try {
      Audio.init();
      applyOpt();
    } catch (e) {
      console.warn('audio', e);
    }
  }
  if (document.visibilityState !== 'hidden') Audio.resume();
};

// ------------------------------------------------------------------ states
let shown: number | null = null; // いま見えている世界の、記録の時刻
const world = (save: Save | null) => {
  UI.clearNotes();
  warped = 0;
  shot = null;
  V.override = null;
  V.fade = 0;
  V.white = 0;
  $('pic').style.display = 'none';
  G.init(makeLevel(), save);
  V.level();
  shown = save?.t ?? null;
  V.first = 0;
  V.jump = 1;
  V.snap = 1;
};
let stale = false; // ほかの画面で記録が新しくなった
const fresh = () => {
  if (stale && booted) {
    stale = false;
    UI.mode = 'title';
    UI.toTitle();
  }
};
const keep = () => {
  if (booted && !stale && UI.mode !== 'title' && G.player && !G.dead && !G.ended) G.save();
};
UI.toTitle = () => {
  if (UI.mode === 'pause') keep();
  const s = store.get<Save>(KEY);
  UI.noSave = !store.ok;
  UI.hasSave = !!s;
  UI.won = s && s.flags && s.flags.won ? (s.loop || 0) + 1 : 0;
  try {
    world(s);
  } catch (e) {
    console.warn(e);
    UI.hasSave = false;
    world(null);
  }
  UI.go('title');
  UI.confirm = 0;
  V.fade = 1;
  UI.fade = 0;
};
UI.newGame = () => {
  store.del(KEY);
  UI.hint = {};
  world(null);
  start();
};
UI.loop = () => {
  const old = store.get<Save>(KEY);
  if (!old) return;
  const s = G.nextLoop(old);
  s.t = Date.now();
  store.set(KEY, s);
  world(s);
  start();
};
UI.cont = () => {
  const s = store.get<Save>(KEY);
  if (!s || !s.t || s.t !== shown) world(s);
  start();
};
const land = () => {
  G.settle();
  V.jump = 1;
  V.snap = 1;
};
const start = () => {
  UI.go('play');
  V.fade = 1;
  UI.fade = 0;
  V.first = 0;
  land();
  In.press = {};
};
const PATH = PL.titlePath;
const cat = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const titleCam = () => {
  const n = PATH.length,
    q = UI.t / 9 + 1.6,
    i = Math.floor(q),
    t = q - i,
    P = (k: number) => PATH[(((i + k) % n) + n) % n];
  V.override = {
    x: cat(P(-1)[0], P(0)[0], P(1)[0], P(2)[0], t),
    s: cat(P(-1)[1], P(0)[1], P(1)[1], P(2)[1], t),
    zoom: Math.min(1.25, V.g.maxW / V.baseW),
  };
};

// ------------------------------------------------------------------ the last picture: the whole stage, and the way you took
/** 写し取っている途中の絵 */
interface Panorama {
  cv: HTMLCanvasElement;
  cx: CanvasRenderingContext2D;
  /** 写し終えた枚数と、横・縦の枚数、1 枚の大きさ */
  n: number;
  nx: number;
  ny: number;
  iw: number;
  ih: number;
  done: boolean;
}
let shot: Panorama | null = null;
const PX = { ...PL.picture, k: 0.5 };
// assembled at half size
const panorama = (): Panorama => {
  const cv = document.createElement('canvas');
  cv.width = PX.w * 16 * PX.k;
  cv.height = PX.h * 16 * PX.k;
  const cx = cv.getContext('2d')!,
    iw = Math.min(V.baseW, V.g.maxW) - 40,
    ih = Math.min(V.baseH, V.g.maxH) - 40;
  cx.imageSmoothingEnabled = true;
  return { cv, cx, n: 0, nx: Math.ceil((PX.w * 16) / iw), ny: Math.ceil((PX.h * 16) / ih), iw, ih, done: false };
};
const capture = (e: Panorama) => {
  // a few tiles per frame
  const i = e.n++,
    cx = i % e.nx,
    cy = (i / e.nx) | 0;
  if (cy >= e.ny) {
    V.override = null;
    e.done = true;
    return;
  }
  const X = PX.x0 * 16 + cx * e.iw + e.iw / 2,
    Y = PX.s0 * 16 + cy * e.ih + e.ih / 2;

  V.override = { x: X / 16, s: Y / 16, zoom: 1 };
  V.still = V.flat = 1;
  V.frame(0, 1);
  V.still = V.flat = 0;
  const k = V.canvas.width / V.vw;
  e.cx.drawImage(
    V.canvas,
    20 * k,
    20 * k,
    (V.vw - 40) * k,
    (V.vh - 40) * k,
    cx * e.iw * PX.k,
    cy * e.ih * PX.k,
    (V.vw - 40) * PX.k,
    (V.vh - 40) * PX.k,
  );
};
// できた絵のふちをぼかす
const fadeEdges = (e: Panorama) => {
  G.endPicture();
  const q = e.cx,
    W0 = e.cv.width,
    H0 = e.cv.height,
    F = 84;
  q.globalCompositeOperation = 'destination-out';
  for (const [x0, y0, x1, y1] of [
    [0, 0, F, 0],
    [W0, 0, W0 - F, 0],
    [0, 0, 0, F],
    [0, H0, 0, H0 - F],
  ]) {
    const g = q.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    q.fillStyle = g;
    q.fillRect(0, 0, W0, H0);
  }
  q.globalCompositeOperation = 'source-over';
};

// 歩いてきた道
const drawWay = (
  x: CanvasRenderingContext2D,
  P: Vec3[],
  n: number,
  tx: (q: Vec3) => number,
  ty: (q: Vec3) => number,
) => {
  if (n > 1) {
    x.lineJoin = x.lineCap = 'round';
    const way = (a: number, b: number) => {
      x.beginPath();
      let pr: Vec4 | null = null;
      for (let i = a; i < b; i++) {
        const q = P[i],
          X = tx(q),
          Y = ty(q);
        if (!pr || Math.hypot(q[0] - pr[2], q[1] - pr[3]) > 9) x.moveTo(X, Y);
        else x.quadraticCurveTo(pr[0], pr[1], (pr[0] + X) / 2, (pr[1] + Y) / 2);
        pr = [X, Y, q[0], q[1]];
      }
      if (pr) x.lineTo(pr[0], pr[1]);
      x.stroke();
    }; // the way you came, darker the longer ago it was
    x.lineWidth = 4.2 * V.dpr;
    x.strokeStyle = 'rgba(255,150,60,.15)';
    way(0, n);
    x.lineWidth = 1.2 * V.dpr;
    const C = ['200,92,58', '222,120,64', '240,150,76', '252,182,98', '255,210,132', '255,234,184'],
      K = C.length;
    for (let i = 0; i < K; i++) {
      const a = Math.floor((P.length * i) / K),
        b = Math.min(n, Math.floor((P.length * (i + 1)) / K) + 2);
      if (b - a > 1) {
        x.strokeStyle = 'rgba(' + C[i] + ',.9)';
        way(a, b);
      }
    }
    const q = P[n - 1];
    x.fillStyle = '#fff2cc';
    x.beginPath();
    x.arc(tx(q), ty(q), 3.4 * V.dpr * 0.7, 0, 7);
    x.fill();
  }
};

const drawDeaths = (t: number, x: CanvasRenderingContext2D, tx: (q: Vec3) => number, ty: (q: Vec3) => number) => {
  if (t > 10)
    for (const d of G.deaths) {
      x.strokeStyle = 'rgba(255,60,110,.9)';
      x.lineWidth = 1.6 * V.dpr * 0.7;
      const r = 3.2 * V.dpr * 0.7,
        a = tx(d),
        b = ty(d);
      x.beginPath();
      x.moveTo(a - r, b - r);
      x.lineTo(a + r, b + r);
      x.moveTo(a + r, b - r);
      x.lineTo(a - r, b + r);
      x.stroke();
    }
};

const showPicture = (e: Panorama, t: number) => {
  const c = $('pic'),
    x = c.getContext('2d')!,
    u = easeIO(sat((t - 5.6) / 3.8));
  const W = c.width,
    H = c.height;
  const fit = Math.min(W / e.cv.width, H / e.cv.height) * 0.97,
    z0 = W / (V.baseW * PX.k) / Math.max(1, V.cam.zoom),
    z = Math.exp(lerp(Math.log(z0), Math.log(fit), u));
  const lx = (PL.greatLamp.look.x - PX.x0) * 16 * PX.k,
    ly = (PL.greatLamp.look.y - PL.greatLamp.look.z - PX.s0) * 16 * PX.k;
  const off = W > H * 1.2 ? Math.min(W * 0.15, (W - e.cv.width * fit) / 2 - 8) : 0,
    fx = lerp(lx, e.cv.width / 2, u) + (off * u) / z,
    fy = lerp(
      ly,
      e.cv.height / 2 + (W < H ? Math.max(0, Math.min((H - e.cv.height * fit) / 2 - 6, (53 * W) / UI.w)) / z : 0),
      u,
    );
  const sk = x.createLinearGradient(0, 0, 0, H);
  sk.addColorStop(0, '#c98f86');
  sk.addColorStop(0.45, '#6d4f74');
  sk.addColorStop(1, '#241a3e');
  x.fillStyle = sk;
  x.fillRect(0, 0, W, H);
  x.imageSmoothingEnabled = z < 3;
  x.drawImage(e.cv, W / 2 - fx * z, H / 2 - fy * z, e.cv.width * z, e.cv.height * z);
  const P = G.path,
    n = Math.floor(P.length * smooth(9.2, 18, t));
  const tx = (q: Vec3) => W / 2 + ((q[0] - PX.x0) * 16 * PX.k - fx) * z,
    ty = (q: Vec3) => H / 2 + ((q[1] - q[2] - PX.s0) * 16 * PX.k - fy) * z;
  drawWay(x, P, n, tx, ty);
  drawDeaths(t, x, tx, ty);
  const g = x.createRadialGradient(
    W / 2 + (lx - fx) * z,
    H / 2 + (ly - 10 - fy) * z,
    0,
    W / 2 + (lx - fx) * z,
    H / 2 + (ly - 10 - fy) * z,
    170 * z * 0.6,
  );
  g.addColorStop(0, 'rgba(255,214,140,.5)');
  g.addColorStop(1, 'rgba(255,190,110,0)');
  x.globalCompositeOperation = 'lighter';
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
};

// 終わりの場面を進める。世界を描かなくてよければ真を返す
const ending = (dt: number) => {
  G.stepEnding(dt);
  const end = G.endS;
  if (!end) return false;
  const t = end.t;
  V.white = t > 3.4 ? 0 : 0.85 * smooth(0.7, 1.1, t) * (1 - smooth(1.1, 2.6, t));
  if (t > 4.4 && !shot?.done) {
    if (!shot) {
      const q = $('pic'),
        qx = q.getContext('2d')!;
      V.frame(0, 1);
      qx.imageSmoothingEnabled = false;
      qx.drawImage(V.canvas, 0, 0, q.width, q.height);
      q.style.opacity = '1';
      q.style.display = 'block';
      shot = panorama();
    }
    for (let i = 0; i < 2 && !shot.done; i++) capture(shot);
    return true;
  }
  if (!shot) return false;
  if (!end.pic) fadeEdges(shot);
  showPicture(shot, end.t);
  return true;
};

// ------------------------------------------------------------------ loop
const play = (skip: boolean, dt: number) => {
  if (G.ended) {
    skip = ending(dt);
  } else {
    acc = Math.min(acc + dt, 0.09);
    while (acc >= DT) {
      V.prev();
      G.step({ ...(UI.mode === 'play' ? In.sample() : I0), view: V.view }, DT);
      acc -= DT;
    }
  }
  if (warped) {
    warped = 0;
    land();
    UI.fade = 0.3;
  } // the doll fetched you back from the depths
  G.stepPan(dt);
  if (G.dead && G.dead.t > 3.1) {
    V.fade = sat((G.dead.t - 3.1) * 2.4);
    if (G.dead.t > 3.7) {
      G.respawn();
      land();
      UI.fade = 0;
    }
  }
  return skip;
};

const menuInput = (ui: Presses) => {
  const m = UI.mode;
  if (m !== 'play' || G.ended) {
    if (ui.pause && !G.ended && m !== 'title') UI.back();
    else UI.nav(ui);
    In.press = {};
  } else if (ui.pause && !G.dead && !G.ended && !G.seq) {
    UI.go('pause');
    G.sfx('pause');
  }
};

// 画面のボタンの見た目
// 今の見た目。変わった時だけ書き換える
const seen: { teach: string | null; drops: number; ammo: number } = { teach: null, drops: -1, ammo: -1 };
const setCount = (id: string, n: number) => {
  const e = $(id);
  e.textContent = String(n);
  e.parentElement!.classList.toggle('none', !n);
};
const updateButtons = () => {
  $('use').classList.toggle('show', !!G.prompt && UI.mode === 'play');
  if (UI.teach !== seen.teach) {
    seen.teach = UI.teach;
    for (const b of document.querySelectorAll<HTMLElement>('#keys [data-k]'))
      b.classList.toggle('teach', b.dataset.k === UI.teach);
  }
  document.body.classList.toggle('menu', (UI.mode !== 'play' && UI.mode !== 'found') || !!G.ended);
  /* the card of a find leaves the stick in your hand */ if (G.player) {
    const a = G.player.drops,
      b = Math.floor(G.player.ammo + 0.001);
    if (a !== seen.drops) setCount('nHeal', (seen.drops = a));
    if (b !== seen.ammo) setCount('nShot', (seen.ammo = b));
  }
};

// 遅い機械では画質を下げる
const watchSpeed = (now: number, dt: number) => {
  // step down on slow devices
  if (UI.mode === 'play' && !G.ended && !V.noAuto && !(UI.opt.q >= 0) && now > 6000 && slow.push(dt) >= 60) {
    const m = slow.sort((a, b) => a - b)[30],
      set = (q: number) => {
        V.quality = quality = q;
        layout();
      };
    slow.length = 0;
    if (skipT) skipT = 0;
    else if (was) {
      if (m > was * 0.9) {
        set(quality + 1);
        V.noAuto = 1;
      } else {
        UI.opt.qa = quality;
        UI.saveOpt();
      }
      was = 0;
    } else if (m > 0.0245 && quality > 0) {
      was = m;
      skipT = 1;
      set(quality - 1);
    }
  }
};

let failed = false;
const frame = (now: number) => {
  requestAnimationFrame(frame);
  if (!booted) return;
  const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
  last = now;
  In.poll();
  In.aimT -= dt;
  const ui = In.takeUI();
  menuInput(ui);
  if (UI.fade !== undefined) {
    UI.fade += dt;
    V.fade = 1 - sat(UI.fade / 0.9);
    if (UI.fade > 0.9) UI.fade = undefined;
  }
  let skip = false;
  if (UI.mode === 'play' || UI.mode === 'rest') {
    skip = play(skip, dt);
  } else if (UI.mode === 'title') {
    G.idle(dt);
    titleCam();
  }
  if (UI.mode !== 'title' && !(G.endS && !(shot && shot.done) && G.endS.t > 4.4)) V.override = null;
  if (!skip)
    try {
      V.frame(dt, UI.mode === 'play' ? acc / DT : 1);
    } catch (err) {
      if (!failed) {
        failed = true;
        console.error(err);
      }
    }
  UI.draw(dt);
  music(dt);
  updateButtons();
  watchSpeed(now, dt);
};
const load = async () => {
  try {
    const f = document.fonts;
    if (f && f.load)
      await Promise.race([
        Promise.all([f.load("16px 'ZantoDot'", '残灯'), f.load("40px 'ZantoMin'", '残灯')]).catch(() => 0),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
    const breathe = () => new Promise<void>((r) => setTimeout(r, 0));
    await V.initSoft($('c'), breathe);
    await breathe();
    UI.init($('u'));
    UI.opt.lum = touchLike() ? 1 : 0;
    UI.opt.full = Math.min(screen.width, screen.height) < 600 ? 1 : 0; // タブレットではバーが邪魔にならない
    Object.assign(UI.opt, store.get<Options & { t?: number }>(OPT));
    quality = V.quality = UI.opt.q >= 0 ? UI.opt.q : (UI.opt.qa ?? 2);
    UI.setQ = () => {
      V.quality = quality = UI.opt.q >= 0 ? UI.opt.q : (UI.opt.qa ?? 2);
      layout();
    };
    applyOpt();
    In.init($('stage'));
    In.initTouch($('pad'), [...document.querySelectorAll<HTMLElement>('[data-k]')]);
    addEventListener(
      'touchstart',
      () => {
        if (!In.touch) {
          In.touch = true;
          In.dev = 'touch';
          layout();
        }
      },
      { passive: true },
    );
    addEventListener('touchend', fitScreen);
    turned?.addEventListener('change', fitScreen);
    if (touchLike()) In.dev = 'touch';
    In.aimFn = (cx, cy) => {
      const r = $('c').getBoundingClientRect(),
        [u, v] = V.toScreen(G.player.x, G.player.y, G.player.z + 0.6);
      return Math.atan2(cy - r.top - v * r.height, cx - r.left - u * r.width);
    };
    addEventListener('focus', () => {
      UI.deaf = performance.now() + 220;
    });
    In.uiDown = (cx, cy) => {
      if (UI.mode === 'pause' && performance.now() < UI.deaf) return true;
      /* the click that brings the page back is not a choice */ const r = $('u').getBoundingClientRect();
      return UI.mode !== 'play' || G.ended
        ? UI.tap((cx - r.left) / UI.k, (cy - r.top) / UI.k) || UI.mode !== 'play'
        : false;
    };
    $('stage').addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      In.any?.();
      In.dev = 'touch';
      const r = $('u').getBoundingClientRect();
      UI.tap((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
    });
    $('pad').addEventListener('pointerdown', (e) => {
      if (UI.mode !== 'play' || G.ended) {
        const r = $('u').getBoundingClientRect();
        UI.tap((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
      }
    });
    layout();
    let rt: ReturnType<typeof setTimeout> | undefined;
    const halt = () => {
      if (UI.mode === 'play' && !G.dead && !G.ended && !G.seq) UI.go('pause');
    };
    let tall = innerHeight > innerWidth;
    addEventListener('resize', () => {
      const q = innerHeight > innerWidth;
      if (q !== tall) {
        tall = q;
        halt();
      }
      clearTimeout(rt);
      rt = setTimeout(layout, 120);
    });
    addEventListener('blur', () => {
      if (In.dev !== 'touch') halt();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        keep();
        Audio.suspend();
        if (UI.mode === 'play' && !G.dead && !G.ended && !G.seq) UI.go('pause');
      } else {
        fresh();
        if (In.woke) Audio.resume();
      }
    });
    $('c').addEventListener('webglcontextrestored', () => {
      try {
        V.init($('c'));
        V.built = 0;
        V.level();
        layout();
        $('err').style.display = 'none';
        booted = true;
        last = performance.now();
        if (UI.mode === 'play' && !G.dead && !G.ended && !G.seq) UI.go('pause');
      } catch {
        location.reload();
      }
    });
    $('c').addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      booted = false;
      $('err').textContent = '画面の描画が止まりました。ページを読み込み直してください。';
      $('err').style.display = 'flex';
    });
    UI.toTitle();
    booted = true;
    $('load').remove();
    last = performance.now();
    // a new version of the hosted page reloads it: take the running game along
    try {
      const h = window.claude?.hot;
      if (h) {
        h.snapshot?.(() => {
          keep();
          return { save: store.get<Save>(KEY), on: UI.mode !== 'title' && !G.ended && !G.dead };
        });
        const back = (d?: Carried | null) => {
          if (!d?.save || UI.mode !== 'title') return;
          store.set(KEY, d.save);
          if (d.on) {
            UI.cont();
            UI.go('pause');
          } else UI.toTitle();
        };
        if (h.ready) h.ready(back);
        else back(h.data);
      }
    } catch {
      /* not hosted */
    }
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    console.error(e);
    $('load').style.display = 'none';
    $('err').textContent =
      why === 'webgl2'
        ? 'この端末のブラウザは WebGL2 に対応していないため、遊べません。'
        : '起動に失敗しました: ' + why;
    $('err').style.display = 'flex';
  }
};
// ルールから外への知らせを、描画と画面の表示につなぐ（口の一覧は game.ts）。
// 音のテストは起動せずに中身だけを使うので、読み込んだだけではつながない（つなぐと、遊んだ記録を書き換えてしまう）
const connect = () => {
  G.sfx = placed;
  G.say = UI.say;
  G.pop = UI.pop;
  G.found = UI.found;
  G.openRest = UI.openRest;
  G.part = V.part;
  G.stepParts = V.stepParts;
  G.memOf = memOf;
  G.show = (what, o) => {
    if (what === 'warp') warped = 1;
    else UI.show(what, o);
  };
  G.vib = (ms) => {
    if (UI.opt.hap) In.rumble(Math.min(80, ms), ms > 40 ? 0.9 : 0.5);
  };
  G.onSave = (s) => {
    s.t = Date.now();
    store.set(KEY, s);
    UI.hasSave = true;
  };
  addEventListener('storage', (e) => {
    if (e.key === KEY && UI.mode !== 'title') stale = true;
  });
  addEventListener('focus', fresh);
  addEventListener('pagehide', keep);
};
export const boot = () => {
  connect();
  requestAnimationFrame(frame);
  setTimeout(load, 30);
};
export const dbg = { store, layout, world, start };
