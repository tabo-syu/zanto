// 描く物を描画へ渡す、共通の道具
import { clamp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { groundAt } from '../../rules/physics';
import { view } from './view_state';
import type { Cell } from '../art/tiles';
import type { Sprite } from '../webgl/renderer';
import type { Vec3 } from '../../math/vector';

/** 0xrrggbb を 3 つの値に分ける */
export const rgb = (h: number): Vec3 => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

/** 用意してある絵を置く */
export const spr = (a: Cell, x: number, y: number, z: number, o: Partial<Sprite> = {}) =>
  view.g.sprite({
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
/** 小さな四角（s はドットの数） */
export const px = (x: number, y: number, z: number, s: number, c: number, a = 255, add = 1, bias = 6) => {
  view.g.fx(0, x, y, z, s, s, (c >> 16) & 255, (c >> 8) & 255, c & 255, a, 0, 0, 0, 0, -1, bias, add);
};
/** 向き（dx, dy, dz）へ伸びる点線。len はタイルの数 */
export const line3 = (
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

/** 攻撃が来る所の床の印。ty が 4: 円、5: 扇、6: 帯。タイルごとに置くので、段差に沿い、床の終わりで切れる */
export const area = (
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
  const geo = game.geometry;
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
      let g = groundAt(cx, cy, z + 0.35, 0.8);
      if (Math.abs(g - z) > 1.15) continue;
      const sp = geo.lastSpan;
      if (sp) g += (Math.abs(sp.slopeX || 0) + Math.abs(sp.slopeY || 0)) / 2;
      if (geo.isSolid(cx, cy, g + 0.45, g + 1)) continue;
      view.g.fx(ty + 10, cx, cy, g + 0.03, 8, 8, 255, 50, 110, a, p0, p1, p2, p3, 1, x, y);
    }
};
/** その場所から見える空の広さ 0..255 */
export const skyAt = (x: number, y: number, z: number) =>
  Math.round(
    255 *
      game.geometry.sky(
        clamp(Math.floor(x), 0, game.level.width - 1),
        clamp(Math.floor(y), 0, game.level.height - 1),
        z,
      ),
  );

/** にじむ光の丸。plane が 1 なら床に寝かせる */
export const glowAt = (x: number, y: number, z: number, r: number, c: number, a: number, plane = -1, bias = 8) => {
  view.g.fx(1, x, y, z, r, r, (c >> 16) & 255, (c >> 8) & 255, c & 255, a, 0, 0, 0, 0, plane, bias, 1);
};
