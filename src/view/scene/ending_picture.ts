// 結末の絵。ステージの全体を 1 枚に写し取り、歩いた道を重ねて見せる
import { game } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { easeInOut, lerp, clamp01, smoothstep } from '../../math/numbers';
import { element } from '../page';
import { UI } from '../ui/ui_state';
import { view } from './view_state';
import { drawFrame } from './frame';
import { finishEndingPicture } from '../../rules/ending';
import type { Vec3, Vec4 } from '../../math/vector';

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
export const discardPicture = () => {
  shot = null;
  view.override = null;
};
export const cancelUnfinishedPicture = () => {
  if (shot && !shot.done) discardPicture();
};
/** ステージの全体を少しずつ写し取っている。その間、カメラはこの処理が動かす */
export const isCapturingPicture = () => !!game.ending && game.ending.time > 4.4 && !shot?.done;

/** 今の画面を写し取る時に使う、ステージの範囲。k: 絵の大きさの倍率 */
const PX = { ...PL.picture, k: 0.5 };
const capture = (e: Panorama) => {
  // a few tiles per frame
  const i = e.n++,
    cx = i % e.nx,
    cy = (i / e.nx) | 0;
  if (cy >= e.ny) {
    view.override = null;
    e.done = true;
    return;
  }
  const X = PX.left * 16 + cx * e.iw + e.iw / 2,
    Y = PX.top * 16 + cy * e.ih + e.ih / 2;

  view.override = { x: X / 16, s: Y / 16, zoom: 1 };
  view.still = view.flat = 1;
  drawFrame(0, 1);
  view.still = view.flat = 0;
  const k = view.canvas.width / view.vw;
  e.cx.drawImage(
    view.canvas,
    20 * k,
    20 * k,
    (view.vw - 40) * k,
    (view.vh - 40) * k,
    cx * e.iw * PX.k,
    cy * e.ih * PX.k,
    (view.vw - 40) * PX.k,
    (view.vh - 40) * PX.k,
  );
};
// できた絵のふちをぼかす
const fadeEdges = (e: Panorama) => {
  finishEndingPicture();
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
    x.lineWidth = 4.2 * view.dpr;
    x.strokeStyle = 'rgba(255,150,60,.15)';
    way(0, n);
    x.lineWidth = 1.2 * view.dpr;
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
    x.arc(tx(q), ty(q), 3.4 * view.dpr * 0.7, 0, 7);
    x.fill();
  }
};

const drawDeaths = (t: number, x: CanvasRenderingContext2D, tx: (q: Vec3) => number, ty: (q: Vec3) => number) => {
  if (t > 10)
    for (const d of game.deaths) {
      x.strokeStyle = 'rgba(255,60,110,.9)';
      x.lineWidth = 1.6 * view.dpr * 0.7;
      const r = 3.2 * view.dpr * 0.7,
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
  const c = element('pic'),
    x = c.getContext('2d')!,
    u = easeInOut(clamp01((t - 5.6) / 3.8));
  const W = c.width,
    H = c.height;
  const fit = Math.min(W / e.cv.width, H / e.cv.height) * 0.97,
    z0 = W / (view.baseW * PX.k) / Math.max(1, view.cam.zoom),
    z = Math.exp(lerp(Math.log(z0), Math.log(fit), u));
  const lx = (PL.greatLamp.look.x - PX.left) * 16 * PX.k,
    ly = (PL.greatLamp.look.y - PL.greatLamp.look.z - PX.top) * 16 * PX.k;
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
  const P = game.path,
    n = Math.floor(P.length * smoothstep(9.2, 18, t));
  const tx = (q: Vec3) => W / 2 + ((q[0] - PX.left) * 16 * PX.k - fx) * z,
    ty = (q: Vec3) => H / 2 + ((q[1] - q[2] - PX.top) * 16 * PX.k - fy) * z;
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

/** 終わりの場面を描く。世界を描かなくてよければ真を返す */
export const drawEnding = () => {
  const end = game.ending;
  if (!end) return false;
  const t = end.time;
  view.white = t > 3.4 ? 0 : 0.85 * smoothstep(0.7, 1.1, t) * (1 - smoothstep(1.1, 2.6, t));
  if (isCapturingPicture()) {
    if (!shot) {
      const q = element('pic'),
        qx = q.getContext('2d')!;
      drawFrame(0, 1);
      qx.imageSmoothingEnabled = false;
      qx.drawImage(view.canvas, 0, 0, q.width, q.height);
      q.style.opacity = '1';
      q.style.display = 'block';
      // assembled at half size
      const cv = document.createElement('canvas');
      cv.width = PX.width * 16 * PX.k;
      cv.height = PX.height * 16 * PX.k;
      const cx = cv.getContext('2d')!,
        iw = Math.min(view.baseW, view.g.maxW) - 40,
        ih = Math.min(view.baseH, view.g.maxH) - 40;
      cx.imageSmoothingEnabled = true;
      shot = {
        cv,
        cx,
        n: 0,
        nx: Math.ceil((PX.width * 16) / iw),
        ny: Math.ceil((PX.height * 16) / ih),
        iw,
        ih,
        done: false,
      };
    }
    for (let i = 0; i < 2 && !shot.done; i++) capture(shot);
    return true;
  }
  if (!shot) return false;
  if (!end.pictureDone) fadeEdges(shot);
  showPicture(shot, end.time);
  return true;
};
