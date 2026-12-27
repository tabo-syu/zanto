// 光。物に付いた灯のほか、決まった場所の灯と、建物に差しこむ夕日
import { lerp, smooth, damp } from '../../math/numbers';
import { hash } from '../../math/random';
import { G } from '../../rules/game_state';
import { PLACES as PL, inBox } from '../../stage/places';
import { V } from './view_state';
import { inView } from './camera';
import { addParticle } from './particles';
import { glowAt } from './brushes';
import type { Vec3 } from '../../math/vector';
import type { SortedLight } from './view_state';

/** このコマの光 */
export const L: SortedLight[] = [];
export const light = (x: number, y: number, z: number, r: number, c: Vec3, k: number) => {
  L.push({ x, y, z, r, c, k });
};
/** 灯の色。だいだい、桃、水色 */
export const AMB: Vec3 = [1, 0.6, 0.26],
  MAG: Vec3 = [1, 0.16, 0.46],
  CYA: Vec3 = [0.3, 0.9, 1];

// 建物と地下に差しこむ夕日
export const sunbeams = () => {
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
  // the gate lets the evening in
  const gate = PL.greatGate;
  if (G.region && G.region.name === 'f1' && G.ob.great.k > 0.03) {
    V.gateT = G.ob.great.k < 1 ? 0 : V.gateT + V.dt;
    const k = Math.min(1, G.ob.great.k * 1.15) * lerp(1, 0.55, smooth(3, 10, V.gateT)),
      w = 74 * Math.min(1, G.ob.great.k * 1.15);
    V.g.fx(7, ...gate.beams[0], w, -92, 255, 160, 112, 105 * k, 0.44, 0, 0, 0, 1, 1.3, 1);
    V.g.fx(7, ...gate.beams[1], w * 0.5, -112, 255, 206, 160, 62 * k, 0.5, 0, 0, 0, 1, 1.5, 1);
    light(...gate.lights[0], 9, [1, 0.6, 0.4], 0.85 * k);
    light(...gate.lights[1], 7, [1, 0.56, 0.42], 0.7 * k);
    if (G.frame % 4 === 0) {
      const q = hash(G.frame, 1) * 9;
      addParticle(
        gate.motes[0] + q * 0.55 + hash(G.frame, 3) * 3,
        gate.motes[1] - q,
        gate.motes[2] + hash(G.frame, 2) * 2.6,
        0.25,
        -0.35,
        0.12,
        2.6,
        1,
        0xffd8b0,
        { g: 0, em: 1, floor: 0, sway: 1 },
      );
    }
  }
  const well = PL.well;
  if (G.region && G.region.name === 'cave' && G.ob.welllid.k > 0.2) {
    const q = G.player,
      veiled = !G.slice && inBox(q, well.behind),
      k = G.ob.welllid.k * (G.slice ? 0.55 : 1),
      kb = k * (V.beam = damp(V.beam, veiled ? 0.22 : 1, 5, V.dt));
    /* whoever stands behind the shaft of light is still to be seen */ V.g.fx(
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
    V.g.fx(7, ...well.core, 12, 100, 255, 224, 170, 200 * kb, 0, 0, 0, 0, 0, 0, 1);
    V.g.fx(1, ...well.spot, 34, 26, 255, 206, 140, 190 * k, 0, 0, 0, 0, 1, 1.4, 1);
    light(...well.light, 7.5, [1, 0.74, 0.46], 1.5 * k);
    if (G.frame % 8 === 0)
      addParticle(
        well.motes[0] + (hash(G.frame, 1) - 0.5) * 2.4,
        well.motes[1],
        well.motes[2] + hash(G.frame, 2) * 6,
        0,
        0,
        0.15,
        2.4,
        1,
        0xffe0b0,
        { g: 0, em: 1, floor: 0, sway: 0.8 },
      );
  }
  const pool = PL.pool;
  if (G.region && G.region.name === 'cave' && G.ob.pool.k > 0.1) {
    const k = Math.min(1, G.ob.pool.k * 1.3);
    for (const [b, w, a] of [
      [pool.beams[0], 24, 235],
      [pool.beams[1], 11, 200],
    ] as const)
      V.g.fx(7, ...b, w, 62, 255, 196, 124, a * k, 0, 0, 0, 0, 0, 0, 1);
    V.g.fx(1, ...pool.spot, 34, 22, 255, 206, 140, 180 * k, 0, 0, 0, 0, 1, 1.4, 1);
    light(...pool.lights[0], 8, [1, 0.74, 0.46], 1.5 * k);
    light(...pool.lights[1], 6, [1, 0.74, 0.46], 1.2 * k);
    if (G.frame % 8 === 0)
      addParticle(
        pool.motes[0] + (hash(G.frame, 1) - 0.5) * 2.4,
        pool.motes[1],
        pool.motes[2] + hash(G.frame, 2) * 4,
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

export const fixedLights = () => {
  for (const l of G.L.lights)
    if (inView(l.x, l.y - l.z, 90)) {
      const k = l.fl ? 0.92 + Math.sin(G.time * 9 + l.x * 7) * 0.05 + Math.sin(G.time * 15 + l.y) * 0.03 : 1;
      light(l.x, l.y, l.z, l.r, l.c, l.k * k);
      if (l.fl) glowAt(l.x, l.y, l.z, 9, 0xec8a32, 70 * k);
    }
};

// 画面の中心に近い灯から順に並べる。主人公の灯はいつも先頭
export const sortLights = (vw: number, vh: number) => {
  const lamp = L.shift()!; // 主人公の灯は、いつもある（playerLantern）
  const fx = V.x0 / 16 + vw / 32,
    fy = V.y0 / 16 + vh / 32;
  for (const l of L) l.d = Math.max(0, Math.abs(l.x - fx) + Math.abs(l.y - l.z - fy) * 1.3 - l.r);
  L.sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  if (V.quality < 1) L.length = Math.min(L.length, 13);
  L.unshift(lamp);
};
