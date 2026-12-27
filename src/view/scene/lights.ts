// 光。物に付いた灯のほか、決まった場所の灯と、建物に差しこむ夕日
import { lerp, smoothstep, damp } from '../../math/numbers';
import { hash } from '../../math/random';
import { game } from '../../rules/game_state';
import { PLACES as PL, inBox } from '../../stage/places';
import { view } from './view_state';
import { inView } from './camera';
import { addParticle } from './particles';
import { glowAt } from './brushes';
import type { Vec3 } from '../../math/vector';
import type { SortedLight } from './view_state';

/** このコマの光 */
export const L: SortedLight[] = [];
export const light = (x: number, y: number, z: number, r: number, c: Vec3, k: number) => {
  L.push({ x, y, z, radius: r, color: c, brightness: k });
};
/** 灯の色。だいだい、桃、水色 */
export const AMB: Vec3 = [1, 0.6, 0.26],
  MAG: Vec3 = [1, 0.16, 0.46],
  CYA: Vec3 = [0.3, 0.9, 1];

// 建物と地下に差しこむ夕日
export const sunbeams = () => {
  // sunlight falling through openings
  const wl = game.region && PL.windows[game.region.name];
  if (wl)
    for (const [x, y, z, f] of wl) {
      const s0 = y - z,
        h = z - f,
        len = 4.2 + h,
        s1 = s0 + len,
        k = 0.9 + 0.1 * Math.sin(game.time * 0.7 + x);
      if (!inView(x, s0 + len / 2, 110)) continue;
      const cx = x + 0.9,
        cy = y + 3.2;
      view.g.fx(7, cx, cy, cy - (s0 + s1) / 2, 30, len * 8, 255, 150, 120, 150 * k, 0.48, 0, 0, 0, 0, 0, 1);
      view.g.fx(1, x + 1.9, f + s1, f + 0.04, 30, 17, 255, 150, 110, 120 * k, 0, 0, 0, 0, 1, 1.4, 1);
      light(x + 1.8, f + s1 - 0.4, f + 1.6, 5.6, [1, 0.56, 0.44], 0.95 * k);
    }
  // the gate lets the evening in
  const gate = PL.greatGate;
  if (game.region && game.region.name === 'f1' && game.objectById.great.progress > 0.03) {
    view.gateT = game.objectById.great.progress < 1 ? 0 : view.gateT + view.dt;
    const k = Math.min(1, game.objectById.great.progress * 1.15) * lerp(1, 0.55, smoothstep(3, 10, view.gateT)),
      w = 74 * Math.min(1, game.objectById.great.progress * 1.15);
    view.g.fx(7, ...gate.beams[0], w, -92, 255, 160, 112, 105 * k, 0.44, 0, 0, 0, 1, 1.3, 1);
    view.g.fx(7, ...gate.beams[1], w * 0.5, -112, 255, 206, 160, 62 * k, 0.5, 0, 0, 0, 1, 1.5, 1);
    light(...gate.lights[0], 9, [1, 0.6, 0.4], 0.85 * k);
    light(...gate.lights[1], 7, [1, 0.56, 0.42], 0.7 * k);
    if (game.frame % 4 === 0) {
      const q = hash(game.frame, 1) * 9;
      addParticle(
        gate.motes[0] + q * 0.55 + hash(game.frame, 3) * 3,
        gate.motes[1] - q,
        gate.motes[2] + hash(game.frame, 2) * 2.6,
        0.25,
        -0.35,
        0.12,
        2.6,
        1,
        0xffd8b0,
        { gravity: 0, glow: 1, floor: 0, sway: 1 },
      );
    }
  }
  const well = PL.well;
  if (game.region && game.region.name === 'cave' && game.objectById.welllid.progress > 0.2) {
    const q = game.player,
      veiled = !game.slice && inBox(q, well.behind),
      k = game.objectById.welllid.progress * (game.slice ? 0.55 : 1),
      kb = k * (view.beam = damp(view.beam, veiled ? 0.22 : 1, 5, view.dt));
    /* whoever stands behind the shaft of light is still to be seen */ view.g.fx(
      7,
      ...well.beam,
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
    view.g.fx(7, ...well.core, 12, 100, 255, 224, 170, 200 * kb, 0, 0, 0, 0, 0, 0, 1);
    view.g.fx(1, ...well.spot, 34, 26, 255, 206, 140, 190 * k, 0, 0, 0, 0, 1, 1.4, 1);
    light(...well.light, 7.5, [1, 0.74, 0.46], 1.5 * k);
    if (game.frame % 8 === 0)
      addParticle(
        well.motes[0] + (hash(game.frame, 1) - 0.5) * 2.4,
        well.motes[1],
        well.motes[2] + hash(game.frame, 2) * 6,
        0,
        0,
        0.15,
        2.4,
        1,
        0xffe0b0,
        { gravity: 0, glow: 1, floor: 0, sway: 0.8 },
      );
  }
  const pool = PL.pool;
  if (game.region && game.region.name === 'cave' && game.objectById.pool.progress > 0.1) {
    const k = Math.min(1, game.objectById.pool.progress * 1.3);
    for (const [b, w, a] of [
      [pool.beams[0], 24, 235],
      [pool.beams[1], 11, 200],
    ] as const)
      view.g.fx(7, ...b, w, 62, 255, 196, 124, a * k, 0, 0, 0, 0, 0, 0, 1);
    view.g.fx(1, ...pool.spot, 34, 22, 255, 206, 140, 180 * k, 0, 0, 0, 0, 1, 1.4, 1);
    light(...pool.lights[0], 8, [1, 0.74, 0.46], 1.5 * k);
    light(...pool.lights[1], 6, [1, 0.74, 0.46], 1.2 * k);
    if (game.frame % 8 === 0)
      addParticle(
        pool.motes[0] + (hash(game.frame, 1) - 0.5) * 2.4,
        pool.motes[1],
        pool.motes[2] + hash(game.frame, 2) * 4,
        0,
        0,
        0.15,
        2.4,
        1,
        0xffe0b0,
        {
          gravity: 0,
          glow: 1,
          floor: 0,
          sway: 0.8,
        },
      );
  }
};

export const fixedLights = () => {
  for (const l of game.level.lights)
    if (inView(l.x, l.y - l.z, 90)) {
      const k = l.flicker ? 0.92 + Math.sin(game.time * 9 + l.x * 7) * 0.05 + Math.sin(game.time * 15 + l.y) * 0.03 : 1;
      light(l.x, l.y, l.z, l.radius, l.color, l.brightness * k);
      if (l.flicker) glowAt(l.x, l.y, l.z, 9, 0xec8a32, 70 * k);
    }
};

// 画面の中心に近い灯から順に並べる。主人公の灯はいつも先頭
export const sortLights = (vw: number, vh: number) => {
  const lamp = L.shift()!; // 主人公の灯は、いつもある（playerLantern）
  const fx = view.x0 / 16 + vw / 32,
    fy = view.y0 / 16 + vh / 32;
  for (const l of L) l.d = Math.max(0, Math.abs(l.x - fx) + Math.abs(l.y - l.z - fy) * 1.3 - l.radius);
  L.sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  if (view.quality < 1) L.length = Math.min(L.length, 13);
  L.unshift(lamp);
};
