// 粒
import { game } from '../../rules/game_state';
import { GRAVITY } from '../../rules/physics';
import { view } from './view_state';
import { inView } from './camera';
import { rgb, glowAt } from './brushes';
import type { Gfx } from '../webgl/renderer';
import type { ParticleOptions } from '../../rules/types';

// ------------------------------------------------------------------ particles
export const addParticle = (
  x: number,
  y: number,
  z: number,
  vx: number,
  vy: number,
  vz: number,
  life: number,
  size: number,
  c: number,
  o: ParticleOptions = {},
) => {
  if (view.parts.length > 900) view.parts.shift();
  view.parts.push({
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
    g: o.gravity ?? 1,
    drag: o.drag ?? 1.5,
    em: o.glow ?? 0,
    floor: o.floor ?? 1,
    sway: o.sway || 0,
    fade: o.fade ?? 1,
    kind: o.kind,
  });
};
export const stepParticles = (dt: number) => {
  const P = view.parts,
    geo = game.geometry;
  let j = 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i];
    p.t += dt;
    if (p.t >= p.life) continue;
    const k = Math.exp(-p.drag * dt);
    p.vx *= k;
    p.vy *= k;
    p.vz -= GRAVITY * 0.75 * p.g * dt;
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

export const drawParts = (g: Gfx) => {
  for (const q of view.parts) {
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
        u * 3 - game.time * 5,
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
