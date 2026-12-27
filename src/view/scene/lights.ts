// 光。物に付いた灯のほか、決まった場所の灯と、建物に差しこむ夕日
import { lerp, smoothstep, damp } from '../../math/numbers';
import { hash } from '../../math/random';
import { game } from '../../rules/game_state';
import { PLACES, inBox } from '../../stage/places';
import { view } from './view_state';
import { isInView } from './camera';
import { addParticle } from './particles';
import { drawGlow } from './brushes';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Vec3 } from '../../math/vector';
import type { SortedLight } from './view_state';

/** このコマの光 */
export const lights: SortedLight[] = [];
export const addLight = (x: number, y: number, z: number, radius: number, color: Vec3, brightness: number) => {
  lights.push({ x, y, z, radius, color, brightness });
};
/** 灯の色。だいだい、桃、水色 */
export const AMBER: Vec3 = [1, 0.6, 0.26],
  MAGENTA: Vec3 = [1, 0.16, 0.46],
  CYAN: Vec3 = [0.3, 0.9, 1];

// 建物と地下に差しこむ夕日
export const drawSunbeams = () => {
  // sunlight falling through openings
  const windows = game.region && PLACES.windows[game.region.name];
  if (windows)
    for (const [x, y, z, floor] of windows) {
      const topScreenY = y - z,
        height = z - floor,
        length = 4.2 + height,
        bottomScreenY = topScreenY + length,
        flicker = 0.9 + 0.1 * Math.sin(game.time * 0.7 + x);
      if (!isInView(x, topScreenY + length / 2, 110)) continue;
      const centerX = x + 0.9,
        centerY = y + 3.2;
      view.gfx.addEffect(
        EFFECT_SHAPES.beam,
        centerX,
        centerY,
        centerY - (topScreenY + bottomScreenY) / 2,
        30,
        length * 8,
        255,
        150,
        120,
        150 * flicker,
        0.48,
        0,
        0,
        0,
        0,
        0,
        1,
      );
      view.gfx.addEffect(
        EFFECT_SHAPES.glow,
        x + 1.9,
        floor + bottomScreenY,
        floor + 0.04,
        30,
        17,
        255,
        150,
        110,
        120 * flicker,
        0,
        0,
        0,
        0,
        1,
        1.4,
        1,
      );
      addLight(x + 1.8, floor + bottomScreenY - 0.4, floor + 1.6, 5.6, [1, 0.56, 0.44], 0.95 * flicker);
    }
  // the gate lets the evening in
  const gate = PLACES.greatGate;
  if (game.region && game.region.name === 'f1' && game.objectById.great.progress > 0.03) {
    view.gateTime = game.objectById.great.progress < 1 ? 0 : view.gateTime + view.dt;
    const strength =
        Math.min(1, game.objectById.great.progress * 1.15) * lerp(1, 0.55, smoothstep(3, 10, view.gateTime)),
      width = 74 * Math.min(1, game.objectById.great.progress * 1.15);
    view.gfx.addEffect(
      EFFECT_SHAPES.beam,
      ...gate.beams[0],
      width,
      -92,
      255,
      160,
      112,
      105 * strength,
      0.44,
      0,
      0,
      0,
      1,
      1.3,
      1,
    );
    view.gfx.addEffect(
      EFFECT_SHAPES.beam,
      ...gate.beams[1],
      width * 0.5,
      -112,
      255,
      206,
      160,
      62 * strength,
      0.5,
      0,
      0,
      0,
      1,
      1.5,
      1,
    );
    addLight(...gate.lights[0], 9, [1, 0.6, 0.4], 0.85 * strength);
    addLight(...gate.lights[1], 7, [1, 0.56, 0.42], 0.7 * strength);
    if (game.frame % 4 === 0) {
      const spread = hash(game.frame, 1) * 9;
      addParticle(
        gate.motes[0] + spread * 0.55 + hash(game.frame, 3) * 3,
        gate.motes[1] - spread,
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
  const well = PLACES.well;
  if (game.region && game.region.name === 'cave' && game.objectById.welllid.progress > 0.2) {
    const veiled = !game.slice && inBox(game.player, well.behind),
      strength = game.objectById.welllid.progress * (game.slice ? 0.55 : 1),
      beamStrength = strength * (view.beam = damp(view.beam, veiled ? 0.22 : 1, 5, view.dt));
    /* whoever stands behind the shaft of light is still to be seen */ view.gfx.addEffect(
      EFFECT_SHAPES.beam,
      ...well.beam,
      25,
      100,
      255,
      190,
      120,
      235 * beamStrength,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
    );
    view.gfx.addEffect(
      EFFECT_SHAPES.beam,
      ...well.core,
      12,
      100,
      255,
      224,
      170,
      200 * beamStrength,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
    );
    view.gfx.addEffect(EFFECT_SHAPES.glow, ...well.spot, 34, 26, 255, 206, 140, 190 * strength, 0, 0, 0, 0, 1, 1.4, 1);
    addLight(...well.light, 7.5, [1, 0.74, 0.46], 1.5 * strength);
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
  const pool = PLACES.pool;
  if (game.region && game.region.name === 'cave' && game.objectById.pool.progress > 0.1) {
    const strength = Math.min(1, game.objectById.pool.progress * 1.3);
    for (const [beam, width, opacity] of [
      [pool.beams[0], 24, 235],
      [pool.beams[1], 11, 200],
    ] as const)
      view.gfx.addEffect(
        EFFECT_SHAPES.beam,
        ...beam,
        width,
        62,
        255,
        196,
        124,
        opacity * strength,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
      );
    view.gfx.addEffect(EFFECT_SHAPES.glow, ...pool.spot, 34, 22, 255, 206, 140, 180 * strength, 0, 0, 0, 0, 1, 1.4, 1);
    addLight(...pool.lights[0], 8, [1, 0.74, 0.46], 1.5 * strength);
    addLight(...pool.lights[1], 6, [1, 0.74, 0.46], 1.2 * strength);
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

export const drawFixedLights = () => {
  for (const light of game.level.lights)
    if (isInView(light.x, light.y - light.z, 90)) {
      const flicker = light.flicker
        ? 0.92 + Math.sin(game.time * 9 + light.x * 7) * 0.05 + Math.sin(game.time * 15 + light.y) * 0.03
        : 1;
      addLight(light.x, light.y, light.z, light.radius, light.color, light.brightness * flicker);
      if (light.flicker) drawGlow(light.x, light.y, light.z, 9, 0xec8a32, 70 * flicker);
    }
};

// 画面の中心に近い灯から順に並べる。主人公の灯はいつも先頭
export const sortLights = (viewWidth: number, viewHeight: number) => {
  const lamp = lights.shift()!; // 主人公の灯は、いつもある（player.ts の drawLantern）
  const focusX = view.left / 16 + viewWidth / 32,
    focusY = view.top / 16 + viewHeight / 32;
  for (const light of lights)
    light.distance = Math.max(
      0,
      Math.abs(light.x - focusX) + Math.abs(light.y - light.z - focusY) * 1.3 - light.radius,
    );
  lights.sort((first, second) => (first.distance ?? 0) - (second.distance ?? 0));
  if (view.quality < 1) lights.length = Math.min(lights.length, 13);
  lights.unshift(lamp);
};
