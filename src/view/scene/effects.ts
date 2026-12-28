// 攻撃の軌跡や爆発などの効果、飛ぶ物、火
import { easeOut, clamp01, lerp, TAU, angleDifference, smoothstep } from '../../math/numbers';
import { hash } from '../../math/random';
import { game } from '../../rules/game_state';
import { PLACES } from '../../stage/places';
import { addLight, AMBER, MAGENTA } from './lights';
import { drawGlow, rgb, drawDot, drawDottedLine, drawSprite, drawArea } from './brushes';
import { view, lookOf, between } from './view_state';
import { addParticle, drawParticles } from './particles';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Gfx } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { EffectOfKind, Telegraph, Pot, Arrow, Bolt } from '../../rules/types';
import type { Vec3 } from '../../math/vector';

const drawSlash = (gfx: Gfx, effect: EffectOfKind<'slash'>, progress: number) => {
  const source = effect.source,
    side = effect.side,
    halfAngle = effect.action === 'thrust' ? 0 : effect.action === 'heavy' ? 2.05 : effect.combo === 2 ? 1.75 : 1.32;
  const x = source.x,
    y = source.y,
    z = source.z + 0.5;
  const color: Vec3 = effect.amber ? [255, 196, 96] : [120, 240, 240];
  if (effect.action === 'thrust') {
    const length = effect.radius * 16 * (0.7 + 0.5 * easeOut(progress));
    gfx.addEffect(
      EFFECT_SHAPES.line,
      x,
      y,
      z,
      length + 4,
      length + 4,
      180,
      250,
      250,
      220 * (1 - progress),
      effect.dir,
      length,
      3.4 * (1 - progress * 0.6),
      1,
      1,
      6,
      0.5,
    );
    return;
  }
  const startAngle = effect.dir - side * halfAngle,
    endAngle = effect.dir + side * halfAngle;
  const eased = easeOut(clamp01(progress * 1.9));
  const head = lerp(startAngle, endAngle, eased),
    sweep = side * Math.min(effect.action === 'heavy' ? 3.5 : 2.5, Math.abs(head - startAngle) + 0.12);
  gfx.addEffect(
    EFFECT_SHAPES.slash,
    x,
    y,
    z,
    effect.radius * 16 + 3,
    effect.radius * 16 + 3,
    ...color,
    255,
    head,
    sweep,
    Math.max(0, progress * 1.3 - 0.3),
    effect.action === 'heavy' ? 0.5 : 0.58,
    1,
    6,
    0.06,
  );
  if (progress < 0.4)
    addLight(
      x + Math.cos(effect.dir),
      y + Math.sin(effect.dir),
      z + 0.3,
      3.6,
      effect.amber ? AMBER : [0.5, 0.95, 1],
      0.8 * (1 - progress * 2),
    );
};

const drawFoeSlash = (gfx: Gfx, effect: EffectOfKind<'eslash'>, progress: number) => {
  const source = effect.source,
    halfAngle = Math.min(3.1, effect.half + 0.25),
    startAngle = effect.dir - effect.side * halfAngle,
    endAngle = effect.dir + effect.side * halfAngle,
    head = lerp(startAngle, endAngle, easeOut(clamp01(progress * 1.8)));
  if (effect.half < 0.4) {
    const length = effect.radius * 16 * (0.8 + 0.3 * progress);
    gfx.addEffect(
      EFFECT_SHAPES.line,
      source.x,
      source.y,
      source.z + 0.55,
      length + 4,
      length + 4,
      255,
      120,
      160,
      210 * (1 - progress),
      effect.dir,
      length,
      3 * (1 - progress * 0.6),
      1,
      1,
      6,
      0.5,
    );
  } else
    gfx.addEffect(
      EFFECT_SHAPES.slash,
      source.x,
      source.y,
      source.z + 0.55,
      effect.radius * 16 + 2,
      effect.radius * 16 + 2,
      255,
      40,
      110,
      250,
      head,
      effect.side * Math.min(2.6, Math.abs(head - startAngle) + 0.1),
      Math.max(0, progress * 1.3 - 0.3),
      0.66,
      1,
      6,
      0.25,
    );
};

const drawRing = (gfx: Gfx, effect: EffectOfKind<'ring'>, progress: number) => {
  const color = rgb(effect.color),
    radius = effect.radius * 16 * easeOut(progress);
  gfx.addEffect(
    EFFECT_SHAPES.ring,
    effect.x,
    effect.y,
    effect.z + 0.02,
    radius + 3,
    radius + 3,
    ...color,
    235 * (1 - progress),
    radius,
    Math.max(1.2, effect.width * (1 - progress)),
    0,
    0,
    1,
    2,
    0.6,
  );
};

const drawExplosion = (gfx: Gfx, effect: EffectOfKind<'boom'>, progress: number) => {
  drawGlow(effect.x, effect.y, effect.z, effect.radius * 30 * (0.6 + progress * 0.6), 0xffb25a, 230 * (1 - progress));
  gfx.addEffect(
    EFFECT_SHAPES.puff,
    effect.x,
    effect.y,
    effect.z + progress * 0.5,
    effect.radius * 17,
    effect.radius * 15,
    255,
    214,
    150,
    255,
    effect.x * 3,
    progress * 4,
    1.05 - progress * 0.8,
    1 - progress,
    -1,
    9,
    0.2,
  );
  addLight(effect.x, effect.y, effect.z + 0.8, effect.radius * 4.5, AMBER, 1.9 * (1 - progress));
};

const drawStar = (gfx: Gfx, effect: EffectOfKind<'star'>, progress: number) => {
  const color = rgb(effect.color),
    radius = effect.radius * (1 - progress * 0.4);
  gfx.addEffect(
    EFFECT_SHAPES.star,
    effect.x,
    effect.y,
    effect.z,
    radius * 1.6,
    radius * 1.6,
    ...color,
    255,
    7.5,
    0,
    0,
    0,
    -1,
    14,
    0.3,
  );
  drawGlow(effect.x, effect.y, effect.z, radius * 1.6, effect.color, 80 * (1 - progress));
};

const drawAfterimage = (player: Player, effect: EffectOfKind<'ghost'>, progress: number) => {
  const sprite = view.playerSprite;
  if (!sprite) return;
  {
    const distance = Math.hypot(effect.x - player.x, effect.y - player.y);
    if (distance < 0.55 || (effect.y > player.y + 0.1 && distance < 1.25)) return;
  }
  view.puppetSprites.push({
    ...sprite,
    scaleX: 1,
    scaleY: 1,
    offsetX: -40,
    offsetY: -52,
    x: effect.x,
    y: effect.y - 0.3,
    z: effect.z - 0.3,
    alpha: progress < 0.12 ? 255 : 235 * (1 - progress),
    red: progress < 0.3 ? 128 : lerp(124, 62, progress),
    green: progress < 0.3 ? 96 : lerp(52, 14, progress),
    blue: progress < 0.3 ? 50 : lerp(40, 28, progress),
    flash: 255,
    flags: 64 | 16 | 8,
  });
};

const drawCut = (gfx: Gfx, effect: EffectOfKind<'cut'>, progress: number) => {
  const length = effect.radius * 16 * (0.7 + 0.5 * easeOut(progress)),
    width = 1.7 * (1 - progress * progress),
    cos = Math.cos(effect.angle),
    sin = Math.sin(effect.angle);
  for (let i = -1; i <= 1; i += 0.06) {
    const distance = (i * length) / 16,
      size = Math.max(1, width * 2 * (1 - i * i));
    gfx.addEffect(
      EFFECT_SHAPES.dot,
      effect.x + cos * distance,
      effect.y,
      effect.z - sin * distance * 0.8,
      size,
      size,
      255,
      255,
      255,
      255,
      0,
      0,
      0,
      0,
      -1,
      22,
      0.3,
    );
  }
};

const drawDust = (gfx: Gfx, effect: EffectOfKind<'dust'>, progress: number) => {
  const count = 9,
    radius = effect.radius * easeOut(progress);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + effect.x,
      spread = 0.75 + 0.4 * hash(i, 5),
      size = (7 + 5 * hash(i, 9)) * (1 - progress * 0.35);
    gfx.addEffect(
      EFFECT_SHAPES.puff,
      effect.x + Math.cos(angle) * radius * spread,
      effect.y + Math.sin(angle) * radius * spread * 0.85,
      effect.z + 0.2 + progress * 0.35,
      size,
      size * 0.8,
      176,
      162,
      188,
      215,
      i * 3.1,
      progress * 2,
      1.0 - progress * 0.7,
      1 - progress * progress,
      -1,
      3,
      0,
    );
  }
};

const drawOrbTrail = (player: Player, effect: EffectOfKind<'orb'>, progress: number) => {
  const eased = progress * progress,
    x = lerp(effect.x + effect.velocityX * effect.age * 0.5, player.x, eased),
    y = lerp(effect.y + effect.velocityY * effect.age * 0.5, player.y, eased),
    z = lerp(effect.z + effect.velocityZ * effect.age * 0.5, player.z + 0.8, eased);
  drawDot(x, y, z, 2, 0xffd890, 255, 0.4, 10);
  drawGlow(x, y, z, 5, 0xec8a32, 130);
};

const drawWarningGlint = (gfx: Gfx, effect: EffectOfKind<'glint'>, progress: number) => {
  const source = effect.source,
    height = effect.offsetZ || (source.type === 'archer' ? 1.3 : source.type === 'golem' ? 3 : 1.75),
    radius = 8 * Math.sin(clamp01(progress) * Math.PI) + 2;
  gfx.addEffect(
    EFFECT_SHAPES.star,
    source.x + Math.cos(source.dir) * 0.2,
    source.y,
    source.z + height,
    radius * 1.5,
    radius * 1.5,
    255,
    255,
    255,
    255,
    6,
    0,
    0,
    0,
    -1,
    26,
    0.4,
  );
  drawGlow(source.x, source.y, source.z + height, 18, 0xffffff, 120 * (1 - progress));
};

const drawEffects = (gfx: Gfx, player: Player) => {
  for (const effect of game.effects) {
    const progress = effect.age / effect.life;
    switch (effect.kind) {
      case 'slash':
        drawSlash(gfx, effect, progress);
        break;
      case 'eslash':
        drawFoeSlash(gfx, effect, progress);
        break;
      case 'ring':
        drawRing(gfx, effect, progress);
        break;
      case 'boom':
        drawExplosion(gfx, effect, progress);
        break;
      case 'star':
        drawStar(gfx, effect, progress);
        break;
      case 'ghost':
        drawAfterimage(player, effect, progress);
        break;
      case 'cut':
        drawCut(gfx, effect, progress);
        break;
      case 'dust':
        drawDust(gfx, effect, progress);
        break;
      case 'orb':
        drawOrbTrail(player, effect, progress);
        break;
      case 'glint':
        drawWarningGlint(gfx, effect, progress);
        break;
    }
  }
};

const drawLaser = (laser: Extract<Telegraph, { kind: 'laser' }>) => {
  let reach = 0;
  const maxLength = laser.length || 24,
    magnitude = Math.hypot(1, laser.slope),
    directionX = Math.cos(laser.dir) / magnitude,
    directionY = Math.sin(laser.dir) / magnitude,
    directionZ = laser.slope / magnitude;
  while (
    reach < maxLength &&
    !game.geometry.isSolid(
      laser.x + directionX * reach,
      laser.y + directionY * reach,
      laser.z + directionZ * reach - 0.03,
      laser.z + directionZ * reach + 0.03,
    )
  )
    reach += 0.25;
  if (laser.length)
    drawDottedLine(
      laser.x + directionX,
      laser.y + directionY,
      laser.z + directionZ,
      directionX,
      directionY,
      directionZ,
      Math.min(reach, laser.length),
      laser.hot ? 0xffffff : 0xff4a7e,
      250 * Math.min(1, laser.opacity * 2),
      2,
      4,
    );
  else
    drawDottedLine(
      laser.x + directionX * 0.7,
      laser.y + directionY * 0.7,
      laser.z + directionZ * 0.7,
      directionX,
      directionY,
      directionZ,
      reach - 0.7,
      laser.hot ? 0xffffff : 0xff3a74,
      240 * laser.opacity,
      1,
      laser.hot ? 1.5 : 2.5,
    );
};

const drawWaves = (gfx: Gfx) => {
  for (const wave of game.waves || []) {
    const radius = wave.radius * 16,
      lampX = PLACES.greatLamp.x - wave.x,
      lampY = PLACES.greatLamp.y - wave.y,
      lampAngle = Math.atan2(lampY, lampX);
    let gapWidth = 0;
    if (wave.radius > Math.hypot(lampX, lampY) - 1)
      for (const [cornerX, cornerY] of [
        [-1.5, -1.5],
        [1.5, -1.5],
        [-1.5, 1.5],
        [1.5, 1.5],
      ])
        gapWidth = Math.max(
          gapWidth,
          Math.abs(angleDifference(lampAngle, Math.atan2(lampY + cornerY, lampX + cornerX))),
        );
    /* broken in the shadow of the dead lamp: there it does not hurt */ gfx.addEffect(
      EFFECT_SHAPES.ring,
      wave.x,
      wave.y,
      wave.z + 0.1,
      radius + 3,
      radius + 3,
      255,
      96,
      140,
      240,
      radius,
      7,
      -gapWidth,
      lampAngle,
      1,
      3,
      0.45,
    );
    gfx.addEffect(
      EFFECT_SHAPES.ring,
      wave.x,
      wave.y,
      wave.z + 0.3,
      radius + 1,
      radius + 1,
      255,
      220,
      190,
      230,
      radius - 1,
      2,
      -gapWidth,
      lampAngle,
      1,
      4,
      0.5,
    );
  }
};

const drawPot = (pot: Pot, x: number, y: number, z: number) => {
  if (pot.fire) {
    drawDot(x, y, z, 5, 0xffb050, 255, 0.8, 8);
    drawDot(x, y, z, 3, 0xfff2bf, 255, 0.9, 9);
    drawGlow(x, y, z, 15, 0xec8a32, 190);
    for (let i = 0; i < 2; i++)
      addParticle(
        x + hash(game.frame, i + 40) * 0.3 - 0.15,
        y,
        z + hash(game.frame, i + 50) * 0.3 - 0.15,
        0,
        0,
        0.4,
        0.35,
        2,
        i ? 0xec8a32 : 0xffc35e,
        { gravity: -0.05, glow: 1, floor: 0 },
      );
  } else drawSprite(view.atlas.cells.jar, x, y, z - 0.3, { sky: 255, flags: 16 | (Math.floor(pot.age * 14) & 1) });
  drawGlow(x, y, z + 0.2, 9, pot.mine ? 0xffa94a : 0xff4a7e, 160);
  addLight(x, y, z, 2.6, pot.mine ? AMBER : MAGENTA, 0.6);
  if (game.frame % 2 === 0)
    addParticle(x, y, z + 0.3, 0, 0, 0.5, 0.3, 1, pot.mine ? 0xffc35e : 0xff6a9c, { gravity: 0, glow: 1, floor: 0 });
  if (!pot.reflected)
    drawArea(
      EFFECT_SHAPES.disc,
      pot.targetX,
      pot.targetY,
      pot.targetZ,
      1.45,
      230,
      23,
      clamp01(pot.age / pot.flightTime),
    );
};

const drawArrow = (shot: Arrow | Bolt, x: number, y: number, z: number) => {
  const speed = Math.hypot(shot.velocityX, shot.velocityY, shot.velocityZ),
    directionX = shot.velocityX / speed,
    directionY = shot.velocityY / speed,
    directionZ = shot.velocityZ / speed;
  const color = shot.kind === 'bolt' ? 0xffd890 : shot.reflected ? 0x9ff6ff : shot.feather ? 0x9a8af0 : 0xff6a9c;
  const length = shot.kind === 'bolt' ? 0.55 : 0.95;
  for (let i = 0; i < length * 16; i += 1)
    drawDot(
      x - (directionX * i) / 16,
      y - (directionY * i) / 16,
      z - (directionZ * i) / 16,
      i < 5 && shot.kind === 'bolt' ? 2 : i < 3 ? 2 : 1,
      i < 4 ? 0xffffff : color,
      255 - i * 9,
      0.3,
      8,
    );
  drawGlow(x, y, z, 10, color, 150);
  addLight(x, y, z, 3, shot.mine ? AMBER : MAGENTA, 0.6);
};

const drawFlames = (gfx: Gfx) => {
  for (const flame of game.flames) {
    const progress = flame.age / flame.life,
      strength = smoothstep(0, 0.1, progress) * (1 - smoothstep(0.72, 1, progress)),
      cos = Math.cos(flame.dir),
      sin = Math.sin(flame.dir);
    for (const side of [-1, 1]) {
      gfx.addEffect(
        EFFECT_SHAPES.slash,
        flame.x - cos * 1.35,
        flame.y - sin * 1.35,
        flame.z + 0.34,
        35,
        35,
        255,
        176,
        74,
        255 * strength,
        flame.dir,
        side * 0.82,
        0,
        0.7,
        1,
        6,
        0.4,
      );
      gfx.addEffect(
        EFFECT_SHAPES.slash,
        flame.x - cos * 1.3,
        flame.y - sin * 1.3,
        flame.z + 0.42,
        33,
        33,
        255,
        244,
        200,
        230 * strength,
        flame.dir,
        side * 0.5,
        0,
        0.84,
        1,
        7,
        0.5,
      );
    }
    drawGlow(flame.x, flame.y, flame.z + 0.5, 30, 0xff9a3c, 170 * strength);
    addLight(flame.x, flame.y, flame.z + 0.9, 5.6, AMBER, 1.7 * strength);
  }
};

const drawFires = (gfx: Gfx) => {
  for (const fire of game.fires) {
    const strength = smoothstep(0, 0.15, fire.age) * (1 - smoothstep(fire.life - 0.4, fire.life, fire.age));
    gfx.addEffect(
      EFFECT_SHAPES.glow,
      fire.x,
      fire.y,
      fire.z + 0.05,
      fire.radius * 19,
      fire.radius * 17,
      fire.mine ? 255 : 255,
      fire.mine ? 150 : 90,
      fire.mine ? 60 : 110,
      170 * strength,
      0,
      0,
      0,
      0,
      1,
      1.6,
      0.8,
    );
    addLight(fire.x, fire.y, fire.z + 0.5, 3.2, fire.mine ? AMBER : [1, 0.4, 0.35], 0.85 * strength);
  }
};

const drawOrb = () => {
  if (game.orb) {
    const orb = game.orb,
      destination = PLACES.greatLamp.orb;
    const time = (lookOf(orb).time = (lookOf(orb).time || 0) + view.dt);
    const blend = smoothstep(2.2, 5.4, time),
      x = lerp(orb.x, destination[0], blend),
      y = lerp(orb.y, destination[1], blend),
      z = lerp(orb.z, destination[2], blend) + Math.sin(time * 2) * 0.2;
    if (!game.ended) {
      drawGlow(x, y, z, 40, 0xec8a32, 150);
      drawGlow(x, y, z, 16, 0xfff2bf, 240);
      addLight(x, y, z, 9, AMBER, 1.2);
      if (game.frame % 2 === 0)
        addParticle(x, y, z, hash(game.frame, 1) - 0.5, hash(game.frame, 2) - 0.5, 0.6, 0.9, 1, 0xffc35e, {
          gravity: 0.1,
          glow: 1,
          floor: 0,
        });
    }
  }
};

// 効果、攻撃の印、飛ぶ物、火、粒
export const drawAttacksAndEffects = (blend: number) => {
  const gfx = view.gfx,
    player = game.player;
  drawEffects(gfx, player);
  // 敵の攻撃が来る所の印
  for (const telegraph of game.telegraphs) {
    if (telegraph.kind === 'laser') drawLaser(telegraph);
    else if (telegraph.kind === 'disc')
      drawArea(
        EFFECT_SHAPES.disc,
        telegraph.x,
        telegraph.y,
        telegraph.z,
        telegraph.radius,
        230,
        telegraph.radius * 16,
        telegraph.progress,
      );
    else if (telegraph.kind === 'cone')
      drawArea(
        EFFECT_SHAPES.cone,
        telegraph.x,
        telegraph.y,
        telegraph.z,
        telegraph.radius,
        220,
        telegraph.dir,
        telegraph.half,
        telegraph.radius * 16,
        telegraph.progress,
      );
    else if (telegraph.kind === 'line')
      drawArea(
        EFFECT_SHAPES.line,
        telegraph.x,
        telegraph.y,
        telegraph.z,
        telegraph.length,
        220,
        telegraph.dir,
        telegraph.length * 16,
        telegraph.width * 16,
        telegraph.progress,
      );
  }
  drawWaves(gfx);
  for (const shot of game.shots) {
    const [x, y, z] = between(shot, blend);
    if (shot.kind === 'pot') drawPot(shot, x, y, z);
    else drawArrow(shot, x, y, z);
  }
  drawFlames(gfx);
  drawFires(gfx);
  drawParticles(gfx);
  drawOrb();
};
