// 粒
import { game } from '../../rules/game_state';
import { GRAVITY } from '../../rules/physics';
import { view } from './view_state';
import { isInView } from './camera';
import { rgb, drawGlow } from './brushes';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Gfx } from '../webgl/renderer';
import type { ParticleOptions } from '../../rules/types';

// ------------------------------------------------------------------ particles
export const addParticle = (
  x: number,
  y: number,
  z: number,
  velocityX: number,
  velocityY: number,
  velocityZ: number,
  life: number,
  size: number,
  color: number,
  options: ParticleOptions = {},
) => {
  if (view.particles.length > 900) view.particles.shift();
  view.particles.push({
    x,
    y,
    z,
    velocityX,
    velocityY,
    velocityZ,
    life,
    age: 0,
    size,
    color,
    gravity: options.gravity ?? 1,
    drag: options.drag ?? 1.5,
    glow: options.glow ?? 0,
    floor: options.floor ?? 1,
    sway: options.sway || 0,
    fade: options.fade ?? 1,
    kind: options.kind,
  });
};
export const stepParticles = (dt: number) => {
  const particles = view.particles,
    geometry = game.geometry;
  let kept = 0;
  for (let i = 0; i < particles.length; i++) {
    const particle = particles[i];
    particle.age += dt;
    if (particle.age >= particle.life) continue;
    const damping = Math.exp(-particle.drag * dt);
    particle.velocityX *= damping;
    particle.velocityY *= damping;
    particle.velocityZ -= GRAVITY * 0.75 * particle.gravity * dt;
    if (particle.sway) {
      particle.velocityX += Math.sin(particle.age * 5 + i) * particle.sway * dt;
      particle.velocityY += Math.cos(particle.age * 4 + i * 2) * particle.sway * dt;
    }
    particle.x += particle.velocityX * dt;
    particle.y += particle.velocityY * dt;
    particle.z += particle.velocityZ * dt;
    if (particle.floor && particle.velocityZ < 0) {
      const ground = geometry.ground(particle.x, particle.y, particle.z + 0.3, 0.2);
      if (particle.z < ground) {
        particle.z = ground;
        particle.velocityZ *= -0.35;
        particle.velocityX *= 0.55;
        particle.velocityY *= 0.55;
        if (Math.abs(particle.velocityZ) < 0.6) particle.velocityZ = 0;
      }
    }
    particles[kept++] = particle;
  }
  particles.length = kept;
};

export const drawParticles = (gfx: Gfx) => {
  for (const particle of view.particles) {
    if (!isInView(particle.x, particle.y - particle.z, 6)) continue;
    const progress = particle.age / particle.life,
      color = rgb(
        particle.kind === 'fire'
          ? progress < 0.18
            ? 0xfff2bf
            : progress < 0.4
              ? 0xffc35e
              : progress < 0.68
                ? 0xec7a32
                : 0xc8285a
          : particle.color,
      );
    if (particle.kind === 'fire') {
      const radius = (2.5 + particle.size * 0.8) * (1 + progress * 2.6);
      gfx.addEffect(
        EFFECT_SHAPES.puff,
        particle.x,
        particle.y,
        particle.z + 0.1,
        radius,
        radius * 0.82,
        color[0],
        color[1],
        color[2],
        255,
        particle.x * 3.1 + particle.velocityX,
        progress * 3 - game.time * 5,
        1.12 - progress * 0.55,
        1 - progress * progress * progress * 0.7,
        -1,
        5 + (1 - progress) * 6,
        0.16,
      );
      if (((particle.velocityX * 97) | 0) % 5 === 0)
        drawGlow(
          particle.x,
          particle.y,
          particle.z,
          radius * 2.4,
          progress < 0.4 ? 0xffc35e : 0xec5a32,
          95 * (1 - progress),
        );
      continue;
    }
    if (particle.kind === 'smoke') {
      const radius = particle.size + progress * 6;
      gfx.addEffect(
        EFFECT_SHAPES.puff,
        particle.x,
        particle.y,
        particle.z,
        radius,
        radius * 0.85,
        color[0],
        color[1],
        color[2],
        255,
        particle.size * 90 + progress * 2,
        progress * 3,
        1.15 - progress * 0.2,
        0.8 * Math.min(1, progress * 8) * (1 - progress),
        -1,
        6,
        0,
      );
      continue;
    }
    /* tongues, not squares */ gfx.addEffect(
      EFFECT_SHAPES.dot,
      particle.x,
      particle.y,
      particle.z,
      particle.size,
      particle.size,
      color[0],
      color[1],
      color[2],
      particle.glow ? 255 * (1 - progress * progress) : 255 * (particle.fade ? 1 - progress * progress * 0.8 : 1),
      0,
      0,
      0,
      0,
      -1,
      5,
      particle.glow ? 0.55 : 0,
    );
  }
};
