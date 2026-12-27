// 主人公の絵と、足もとの印
import { clamp, TAU, lerp, damp, clamp01, easeOut, smoothstep } from '../../math/numbers';
import { PUPPETS, OUTLINE } from '../art/characters';
import { game } from '../../rules/game_state';
import { groundAt, fallDamage, isInMud } from '../../rules/physics';
import { PLAYER_CONFIG } from '../../rules/player/player_config';
import { view, lookOf } from './view_state';
import { addParticle } from './particles';
import { lights, AMBER, MAGENTA } from './lights';
import { drawGlow, skyAt } from './brushes';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Sprite } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { Vec3, Vec2 } from '../../math/vector';

// 足もとの影。落ちている間は、着く所と痛みの色も
const drawShadow = (player: Player, x: number, y: number, z: number) => {
  if (player.action !== 'climb') {
    const ground = player.air || player.float ? groundAt(x, y, z, 0.3) : z;
    if (ground > -30) {
      const height = z - ground;
      view.gfx.addEffect(
        EFFECT_SHAPES.glow,
        x,
        y + 0.05,
        ground + 0.03,
        10 - Math.min(4, height * 0.5),
        5.6 - Math.min(2, height * 0.3),
        8,
        3,
        20,
        170 - Math.min(70, height * 9),
        0,
        0,
        0,
        0,
        1,
        1.3,
        0,
      );
      if (player.air && player.aimed > 0 && player.mushroom)
        view.gfx.addEffect(
          EFFECT_SHAPES.ring,
          player.mushroom.x,
          player.mushroom.y,
          player.mushroom.z + 2,
          17,
          17,
          140,
          245,
          240,
          170,
          12,
          1.4,
          0,
          0,
          1,
          40,
          0.5,
        );
      else if (player.air && height > 1) {
        const loss = fallDamage((player.fallStartZ ?? z) - ground, x, y, ground),
          color: Vec3 = loss >= player.health ? [255, 50, 100] : loss > 0 ? [255, 190, 90] : [140, 245, 240];
        view.gfx.addEffect(EFFECT_SHAPES.ring, x, y, ground + 0.04, 15, 15, ...color, 170, 11, 1.3, 0, 0, 1, 1.5, 0.5);
      }
    }
  }
};

// 足もとの輪に出る持久力
const drawStaminaRing = (player: Player, x: number, y: number, z: number) => {
  if (player.action === 'charge') {
    const charge = player.charge,
      ratio = clamp(player.stamina / player.maxStamina, 0.02, 1),
      isLow = ratio < 0.34 && (game.frame >> 3) & 1;
    view.gfx.addEffect(
      EFFECT_SHAPES.slash,
      x,
      y + 0.04,
      z + 0.05,
      16,
      16,
      isLow ? 255 : ratio < 0.34 ? 255 : 130,
      isLow ? 230 : ratio < 0.34 ? 90 : 230,
      isLow ? 230 : ratio < 0.34 ? 130 : 200,
      235,
      -Math.PI / 2 + TAU * ratio,
      TAU * ratio - 0.01,
      0,
      0.78,
      1,
      1.5,
      0.15,
    );
    /* the breath that is left runs out round his feet */ view.gfx.addEffect(
      EFFECT_SHAPES.ring,
      x,
      y + 0.04,
      z + 0.05,
      30,
      30,
      charge >= 1 ? 255 : 120,
      charge >= 1 ? 196 : 240,
      charge >= 1 ? 96 : 240,
      210,
      lerp(26, 9, charge),
      1.6 + charge,
      0,
      0,
      1,
      1.5,
      0.4,
    );
  }
  const dashCost = PLAYER_CONFIG.dashCost;
  if (!player.dead && player.stamina >= dashCost && player.stamina < dashCost * 2 && !player.calm) {
    const ratio = clamp((player.stamina - dashCost) / dashCost, 0.05, 1);
    view.gfx.addEffect(
      EFFECT_SHAPES.slash,
      x,
      y + 0.04,
      z + 0.05,
      13,
      13,
      130,
      230,
      200,
      230,
      Math.PI / 2 + Math.PI * ratio,
      TAU * ratio - 0.01,
      0,
      0.72,
      1,
      1.5,
      0.1,
    );
  }
  if (!player.dead && player.stamina <= 0 && game.frame % 22 === 0)
    for (let i = 0; i < 3; i++)
      addParticle(
        x + Math.cos(player.dir) * 0.3 + (i - 1) * 0.08,
        y + 0.1,
        z + 0.95,
        Math.cos(player.dir) * 1.1 + (i - 1) * 0.2,
        0.1,
        0.35,
        0.7,
        2,
        0xd9e6ee,
        { gravity: -0.1, drag: 2.4, floor: 0 },
      ); // the second dodge runs out as a ring that closes in front of the feet; with less than one left the bar of src/view/ui/play_display.ts takes over; out of breath: puffs
};

// 縁に立った時、下のどこへ落ちるか
const updateEdgeMark = (player: Player) => {
  const place = player.edge || player.look;
  if (place && !player.dead && (place.drop > 0.7 || place.wet)) {
    const edge = place,
      opacity = player.edge ? 1 : 0.62;
    const isHurt = edge.loss > 0,
      isDeadly = edge.dead && !edge.veil;
    const color: Vec3 = edge.veil
      ? [152, 144, 190]
      : isDeadly
        ? [255, 50, 100]
        : isHurt
          ? [255, 190, 90]
          : [140, 245, 240];
    if (edge.mushroom && !edge.veil) {
      const phase = game.time * (player.edge ? 7 : 3.2);
      view.gfx.addEffect(
        EFFECT_SHAPES.ring,
        edge.x,
        edge.y,
        edge.z + 0.05,
        20,
        20,
        236,
        255,
        252,
        255 * (player.edge ? 1 : 0.86),
        12.5 + Math.sin(phase) * 1.6,
        2.6,
        6,
        game.time * 0.45,
        1,
        40,
        0.9,
      );
      view.gfx.addEffect(
        EFFECT_SHAPES.ring,
        edge.x,
        edge.y,
        edge.z + 0.05,
        8,
        8,
        236,
        255,
        252,
        235,
        4.4 - Math.sin(phase) * 0.8,
        1.8,
        0,
        0,
        1,
        40,
        0.9,
      );
    } /* on a shining cap a thin ring drowns */ else if (edge.z > -25 && !edge.veil) {
      view.gfx.addEffect(
        EFFECT_SHAPES.ring,
        edge.x,
        edge.y,
        edge.z + 0.05,
        16,
        16,
        ...color,
        210 * opacity,
        9 + Math.sin(game.time * (player.edge ? 8 : 3)),
        1.6,
        8,
        game.time * 0.5,
        1,
        edge.mushroom ? 40 : 1.6,
        0.5,
      );
      view.gfx.addEffect(
        EFFECT_SHAPES.glow,
        edge.x,
        edge.y,
        edge.z + 0.05,
        12,
        12,
        ...color,
        110 * opacity,
        0,
        0,
        0,
        0,
        1,
        edge.mushroom ? 39 : 1.5,
        1,
      );
    }
    view.edgeMark = {
      x: player.x + edge.normalX * 0.75,
      y: player.y + edge.normalY * 0.75,
      z: player.z + 0.25,
      progress: edge.progress,
      color,
      dead: isDeadly,
      look: !player.edge,
      loss: edge.veil ? 0 : edge.loss,
    };
  } else view.edgeMark = null;
};

// 手に持った灯
const drawLantern = (player: Player, x: number, y: number, z: number, sky: number) => {
  const dark = 1 - sky / 255,
    flicker = 1 + Math.sin(game.time * 11) * 0.03 + Math.sin(game.time * 17.3) * 0.02;
  const cos = Math.cos(player.dir),
    sin = Math.sin(player.dir),
    lanternX = x + (Math.abs(cos) < 0.3 ? (sin > 0 ? -1 : 1) : Math.sign(cos)) * 0.6,
    lanternY = y + sin * 0.3 + 0.12;
  view.lampDark = damp(view.lampDark ?? dark, dark, 4, view.dt);
  if (!player.dead || player.actionTime < 0.5) {
    const isInWall = game.geometry.isSolid(lanternX, lanternY, z + 0.5, z + 1);
    /* close to a wall the lantern would hang inside it and light nothing */ lights.unshift({
      x: isInWall ? x : lanternX,
      y: isInWall ? y + 0.02 : lanternY,
      z: z + 0.75,
      radius:
        lerp(4.2, 9.2, view.lampDark) *
        (player.action === 'heal'
          ? lerp(1, 1.6, clamp01(player.actionTime / 0.6))
          : player.action === 'charge'
            ? lerp(1, 0.62, player.charge)
            : 1),
      color: player.mask ? MAGENTA : AMBER,
      brightness:
        lerp(0.42, 1.5, view.lampDark) *
        flicker *
        (player.mask ? 0.8 : 1) *
        (player.action === 'heal' ? lerp(1, 1.7, clamp01(player.actionTime / 0.6)) : 1),
    });
    drawGlow(
      player.mask ? x : lanternX,
      player.mask ? y : lanternY,
      z + (player.mask ? 1.4 : 0.5),
      player.mask ? 13 : 8,
      player.mask ? 0xff2a6e : 0xffa94a,
      player.mask ? 70 : lerp(26, 80, view.lampDark),
    );
  } else lights.unshift({ x, y, z, radius: 0.1, color: AMBER, brightness: 0 });
};

// 今の動作の絵を描く
const drawPuppet = (player: Player, scarf: Vec2[]) => {
  const action = player.action === 'plunge' && !player.air ? 'heavy' : player.action;
  const blow = player.blow,
    progress =
      player.action === 'attack' || player.action === 'thrust' || player.action === 'heavy'
        ? clamp01(player.actionTime / (blow.windup + blow.active + blow.recovery * 0.6))
        : player.action === 'heal'
          ? player.actionTime / PLAYER_CONFIG.healTime
          : player.action === 'shoot'
            ? player.actionTime / 0.2
            : player.action === 'die'
              ? Math.min(1, player.actionTime / 1.1)
              : player.action === 'kick'
                ? player.actionTime / 0.5
                : player.action === 'light'
                  ? player.actionTime / 0.8
                  : player.actionTime;
  // the blade rides just behind the head of its own smear
  let swingTime = 0,
    blade = 0;
  if (blow && (action === 'attack' || action === 'heavy' || action === 'thrust')) {
    swingTime = player.action === 'plunge' ? 0.1 : player.actionTime - blow.windup;
    const isHeavy = action === 'heavy',
      halfAngle = isHeavy ? 2.05 : player.combo === 2 ? 1.75 : 1.32,
      side = !isHeavy && player.combo === 1 ? -1 : 1,
      eased = easeOut(clamp01((swingTime / (isHeavy ? 0.26 : 0.17)) * 1.9));
    blade = swingTime < 0 ? -side * (halfAngle + 0.35) : side * (lerp(-halfAngle, halfAngle, eased) - 0.14);
  }
  PUPPETS.player(view.puppetSheet.image, {
    dir: player.dir,
    action,
    progress,
    swingTime,
    blade,
    amber: player.action === 'heavy' ? player.full : player.sharp > 0,
    back: player.back && player.action === 'dash',
    walkPhase: player.stridePhase,
    charge: player.charge,
    scarf,
    hem: player.hem,
    time: game.time,
    blink: (game.time * 0.31 + 3) % 1 < 0.04,
    lampOut: player.dead && player.actionTime > 0.5,
    mask: player.mask,
    down: player.action === 'hurt' && player.knockedDown ? player.actionTime / PLAYER_CONFIG.down.time : -1,
  });
  view.puppetSheet.outline(OUTLINE);
};

export const drawPlayer = (player: Player, x: number, y: number, z: number) => {
  const cell = view.puppetSheet.cell(80, 72, 40, 52)!;
  const scarf = player.scarf.map((point): Vec2 => [
    (point.x - player.x) * 16,
    (point.y - player.y - (point.z - player.z)) * 16,
  ]);
  drawPuppet(player, scarf);
  let opacity = 255;
  if (player.dead) opacity = 255 * (1 - smoothstep(1.0, 1.7, player.actionTime));
  else if (player.invincible > 0 && player.action !== 'dash' && (game.frame >> 2) & 1 && !game.lock) opacity = 150;
  const sky = skyAt(x, y, z),
    squash = player.squashTime > 0 ? player.squashTime / player.squashDuration : 0,
    scaleX = lerp(1, player.squashX || 1, squash),
    scaleY = lerp(1, player.squashY || 1, squash);
  const sink = (lookOf(player).sink = damp(
      lookOf(player).sink || 0,
      !player.air && isInMud(x, y, z) ? 4 : 0,
      14,
      view.dt,
    )),
    sinkDots = Math.round(sink);
  const sprite: Sprite = {
    x,
    y,
    z,
    atlasX: cell.atlasX,
    atlasY: cell.atlasY,
    width: cell.width,
    height: sinkDots ? cell.offsetY - sinkDots + 1 : cell.height,
    offsetX: cell.offsetX * scaleX,
    offsetY: (cell.offsetY - sinkDots) * scaleY,
    scaleX,
    scaleY,
    alpha: opacity,
    flash: player.flash > 0.03 ? 225 : 0,
    sky,
    flags: 8 | 32,
  };
  view.playerSprite = sprite;
  view.puppetSprites.push(sprite);
  if (player.action === 'plunge' && player.air && !(player.hang > 0)) {
    view.gfx.addEffect(EFFECT_SHAPES.beam, x, y, z + 3.1, 7, 40, 190, 250, 255, 230, 0, 0, 0, 0, -1, 2, 0.8);
    view.gfx.addEffect(EFFECT_SHAPES.beam, x, y, z + 2.2, 3, 26, 255, 255, 255, 255, 0, 0, 0, 0, -1, 3, 0.8);
  }
  drawShadow(player, x, y, z);
  drawStaminaRing(player, x, y, z);
  updateEdgeMark(player);
  drawLantern(player, x, y, z, sky);
};
