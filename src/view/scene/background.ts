// 置物、旗、水、小鳥や花びらなど、まわりの景色
import { damp, clamp01, clamp, lerp, smoothstep, TAU } from '../../math/numbers';
import { hash } from '../../math/random';
import { PUPPETS, OUTLINE } from '../art/characters';
import { game } from '../../rules/game_state';
import { isBeyondRock } from '../../rules/foes/foes';
import { isBurning } from '../../rules/objects/old_lanterns';
import { inBox, PLACES } from '../../stage/places';
import { view, lookOf } from './view_state';
import { isInView } from './camera';
import { isShown } from './cut_away';
import { addLight, AMBER, MAGENTA } from './lights';
import { drawGlow, drawDot, skyAt, drawSprite } from './brushes';
import { addParticle } from './particles';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Gfx, Sprite } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { Mote, PlacedProp } from './view_state';
import type { Fall } from '../../stage/types';
import type { Vec3 } from '../../math/vector';

// ------------------------------------------------------------------ living background
/** 墓の灯籠の、火の入った絵と、火の高さと、火が照らす広さ */
export const OLD_LANTERN_LOOKS: Record<string, { lit: string; fireHeight: number; reach: number }> = {
  toro: { lit: 'toro_on', fireHeight: 1.1, reach: 8 },
  lantern: { lit: 'lantern_on', fireHeight: 1.9, reach: 11 },
};
// the dead lanterns remember: one glows while your own light is near, and each adds a note. Beside a false light they stay dark
export const lightMemoryLanterns = (dt: number) => {
  const player = game.player;
  for (const lantern of view.memoryLanterns) {
    const prop = lantern.prop;
    if (
      isBeyondRock(prop.z) ||
      !isInView(prop.x, prop.y - prop.z, isBurning(prop) ? 150 : 60) ||
      !isShown(prop.x, prop.y, prop.z)
    ) {
      lantern.glow = lantern.lit = lantern.fire = 0;
      continue;
    }
    const distance = Math.hypot(prop.x - player.x, prop.y - player.y),
      isNear =
        !player.dead &&
        !prop.buried &&
        Math.abs(prop.z - player.z) < 2.5 &&
        distance < (lantern.lit ? 3.4 : 2.7) &&
        !game.foes.some((foe) => foe.state === 'bait' && !foe.dead && Math.hypot(foe.x - prop.x, foe.y - prop.y) < 2.4),
      isAwake = isBurning(prop) || (player.has.mirror && inBox(prop, PLACES.mirrorRoom));
    if (isNear && !isAwake && !lantern.lit && !(lantern.glow > 0.35))
      game.sfx('memo', prop.x, prop.y, prop.z, view.memoryCount++);
    lantern.lit = isNear ? 1 : 0;
    lantern.glow = damp(lantern.glow, isNear || isAwake ? 1 : 0, isNear || isAwake ? 7 : 0.9, dt);
    lantern.fire = damp(lantern.fire, isBurning(prop) ? 1 : 0, 6, dt);
    if (lantern.glow > 0.02) {
      const strength =
        lantern.glow *
        (0.94 + Math.sin(game.time * 8 + prop.x * 5) * 0.04 + Math.sin(game.time * 13 + prop.y * 3) * 0.03);
      const look = OLD_LANTERN_LOOKS[prop.name];
      // a memory only glows at its own feet. A real fire opens up the dark around it
      addLight(
        prop.x,
        prop.y + 0.3,
        prop.z + look.fireHeight,
        lerp(3.6, look.reach, lantern.fire),
        AMBER,
        lerp(0.9, game.flags.dead_sexton ? 0.75 : 1.3, lantern.fire) * strength,
      );
      drawGlow(prop.x, prop.y + 0.1, prop.z + look.fireHeight, 15 * look.fireHeight, 0xffb050, 120 * strength);
    }
  }
};
// 場所ごとに、花びら、胞子、霧、火の粉、ほこりが漂う
const drawMotes = (player: Player, zone: string | null, motes: Mote[], dt: number) => {
  const kind =
    zone === 'plaza' || zone === 'town' || zone === 'aqua'
      ? 'petal'
      : zone === 'canyon' || zone === 'cave'
        ? 'spore'
        : zone === 'works' || zone === 'cist'
          ? 'mist'
          : zone === 'roof'
            ? 'ember'
            : 'dust';
  const want = kind === 'mist' ? 14 : 22;
  while (motes.length < want)
    motes.push({
      x: view.left / 16 + (hash(motes.length, game.frame) * view.viewWidth) / 16,
      screenY: view.top / 16 + (hash(motes.length, game.frame, 2) * view.viewHeight) / 16,
      age: hash(motes.length, 3) * 9,
      kind,
      timeLeft: 4 + hash(motes.length, 5) * 5,
      seed: hash(motes.length, 7),
    });
  for (let i = motes.length - 1; i >= 0; i--) {
    const mote = motes[i];
    mote.age += dt;
    mote.timeLeft -= dt;
    const ownKind = mote.kind;
    if (ownKind === 'petal') {
      mote.x += (1.1 + Math.sin(mote.age * 1.3 + mote.seed * 9) * 0.7) * dt;
      mote.screenY += (0.55 + Math.cos(mote.age * 1.7) * 0.4) * dt;
    } else if (ownKind === 'ember') {
      mote.x += (0.8 + Math.sin(mote.age * 2)) * dt;
      mote.screenY -= 1.1 * dt;
    } else {
      mote.x += Math.sin(mote.age * 0.6 + mote.seed * 9) * 0.3 * dt;
      mote.screenY -= 0.16 * dt;
    }
    if (mote.timeLeft < 0 || !isInView(mote.x, mote.screenY, 20)) {
      motes.splice(i, 1);
      continue;
    }
    const opacity = clamp01(mote.timeLeft) * clamp01(mote.age * 1.5);
    const height = player.z + 1.4 + 4;
    const y = mote.screenY + height;
    if (ownKind === 'petal') {
      const turn = Math.floor(mote.age * 5 + mote.seed * 9) & 3,
        color = mote.seed < 0.4 ? 0xf6b0ac : mote.seed < 0.75 ? 0xe07a8a : 0xc4587a;
      drawDot(mote.x, y, height, 1, color, 235 * opacity, 0, 30);
      if (turn)
        drawDot(mote.x + (turn > 1 ? 0.0625 : 0), y, height + (turn < 3 ? 0.0625 : 0), 1, color, 235 * opacity, 0, 30);
    } else if (ownKind === 'ember') drawDot(mote.x, y, height, 1, 0xffb25a, 255 * opacity, 0.7, 30);
    else if (ownKind === 'spore') {
      drawDot(mote.x, y, height, 1, 0xa9baff, 200 * opacity, 0.8, 30);
      drawGlow(mote.x, y, height, 4, 0x7f94e8, 70 * opacity, -1, 30);
    } else if (ownKind === 'mist')
      view.gfx.addEffect(
        EFFECT_SHAPES.glow,
        mote.x,
        y,
        height,
        90 + mote.seed * 60,
        20 + mote.seed * 12,
        120,
        170,
        200,
        34 * opacity,
        0,
        0,
        0,
        0,
        -1,
        30,
        0.3,
      );
    else drawDot(mote.x, y, height, 1, 0xd9cdd2, 110 * opacity, 0.5, 30);
  }
};

const drawBirds = (player: Player, dt: number) => {
  for (const bird of view.birds) {
    if (!isInView(bird.x, bird.y - bird.z, 60) && !bird.fly) continue;
    const distance = Math.hypot(player.x - bird.x, player.y - bird.y);
    if (
      !bird.fly &&
      distance < 3.1 &&
      Math.abs(player.z - bird.z) < 2 &&
      Math.hypot(player.velocityX, player.velocityY) > 1.2
    ) {
      bird.fly = 0.01;
      bird.dir = Math.atan2(bird.y - player.y, bird.x - player.x) + (hash(bird.index, 3) - 0.5);
      game.sfx('bird', bird.x, bird.y, bird.z);
    }
    if (bird.fly) {
      bird.fly += dt;
      const speed = 6;
      bird.x += Math.cos(bird.dir) * speed * dt;
      bird.y += Math.sin(bird.dir) * speed * dt * 0.6;
      bird.z += 4.5 * dt;
      if (bird.fly > 5) {
        bird.fly = 0;
        bird.away = 1;
      }
    }
    if (bird.away) {
      if (distance > 24 || !isInView(bird.homeX, bird.homeY - bird.homeZ, 40)) {
        bird.x = bird.homeX;
        bird.y = bird.homeY;
        bird.z = bird.homeZ;
        bird.away = 0;
      }
      continue;
    }
    const cell = view.puppetSheet.cell(14, 14, 7, 11);
    if (!cell) continue;
    PUPPETS.bird(view.puppetSheet.image, {
      time: game.time,
      seed: bird.index,
      dir: bird.dir,
      fly: bird.fly,
      peck: Math.sin(game.time * 3 + bird.index * 2) > 0.7,
    });
    view.puppetSprites.push({
      x: bird.x,
      y: bird.y,
      z: bird.z,
      atlasX: cell.atlasX,
      atlasY: cell.atlasY,
      width: cell.width,
      height: cell.height,
      offsetX: cell.offsetX,
      offsetY: cell.offsetY,
      sky: 255,
      flags: 0,
    });
  }
};

export const drawAmbient = (dt: number) => {
  const player = game.player,
    zone = game.zone,
    motes = view.motes;
  drawMotes(player, zone, motes, dt);
  // somebody in there keeps a fire
  const smoke = game.level.smoke;
  if (smoke && !game.region && game.frame % 13 === 0 && isInView(smoke[0], smoke[1] - smoke[2], 60))
    addParticle(
      smoke[0] + hash(game.frame, 5) * 0.8 - 0.4,
      smoke[1],
      smoke[2],
      0.3 + hash(game.frame, 6) * 0.3,
      0,
      0.9 + hash(game.frame, 7) * 0.3,
      3.4,
      2 + hash(game.frame, 8) * 1.5,
      0xa89cb8,
      { gravity: -0.02, floor: 0, sway: 0.6, drag: 0.4, kind: 'smoke' },
    );
  for (const moth of view.moths) {
    const phase = game.time * 1.6 + moth.index * 2,
      x = moth.x + Math.cos(phase) * 0.9 + Math.sin(phase * 2.3) * 0.3,
      y = moth.y + Math.sin(phase * 1.2) * 0.8,
      z = moth.z + Math.sin(phase * 1.9) * 0.35;
    if (!isInView(x, y - z, 10)) continue;
    const size = Math.sin(game.time * 30 + moth.index) > 0 ? 2 : 1;
    drawDot(x - 0.06, y, z, size, 0xdcdcf4, 230, 0, 8);
    drawDot(x + 0.08, y, z + (size > 1 ? 0.06 : 0), size, 0xa3a6cc, 230, 0, 8);
  }
  drawBirds(player, dt);
};

// 凍った川の源。大灯の熱が届くと、橙に光ってから、とけて消える
const ICE_LIGHT: Vec3 = [0.42, 0.6, 1];
const drawIce = (fall: Fall) => {
  if (!isInView(fall.x, fall.y - fall.bottomZ - 4, 140)) return;
  const warmth = smoothstep(0, 0.4, game.thaw),
    melted = smoothstep(0.35, 0.95, game.thaw);
  drawSprite(view.atlas.cells.icefall, fall.x, fall.y + 0.02, fall.bottomZ, {
    alpha: 255 * (1 - melted),
    red: 128 + 90 * warmth,
    green: 128 + 30 * warmth,
    blue: 128 - 50 * warmth,
    sky: 150,
    flags: 16,
  });
  addLight(fall.x, fall.y + 1.6, fall.bottomZ + 4, 6.5, warmth > 0.2 ? AMBER : ICE_LIGHT, 0.55 + warmth * (1 - melted));
  if (game.frame % 14 === 0)
    addParticle(
      fall.x + (hash(game.frame, 5) - 0.5) * 4,
      fall.y + 0.4,
      fall.bottomZ + 0.4 + hash(game.frame, 6) * 2,
      (hash(game.frame, 7) - 0.5) * 0.4,
      0.3,
      -0.12,
      1.8,
      1,
      0xcfe6f4,
      { gravity: 0 },
    );
};
export const drawFallingWater = () => {
  // 結末で川の水が戻ると、滝は水面で終わる
  const { body } = PLACES.fullRiver,
    riverZ = game.water.filled[body] ? game.water.z[body] : -Infinity;
  for (const fall of game.level.falls) {
    const flow = fall.gone ? (game.fallFlow ?? 1) : fall.frozen ? smoothstep(0.35, 1, game.thaw) : 1;
    const isVisible = (game.region ? game.region.name === 'fallcave' || (fall.gone && game.flags.fallLook) : true)
      ? 1
      : 0;
    const look = lookOf(fall);
    look.visibility = view.jumped
      ? isVisible
      : damp(look.visibility ?? isVisible, isVisible, isVisible ? 5 : 16, view.dt);
    if (fall.frozen && look.visibility > 0.5 && game.thaw < 1) drawIce(fall);
    /* fades in with the outside, or it would hang in the cut-open room for a moment */ if (
      flow < 0.02 ||
      look.visibility < 0.03
    )
      continue;
    if (fall.after && !game.flags[fall.after]) continue;
    const fallY = fall.y,
      bottomZ = Math.max(fall.bottomZ, riverZ),
      topZ = game.region?.name === 'fallcave' ? Math.min(fall.topZ, -6.05) : fall.topZ;
    /* from the cave behind it only what falls past its mouth */ if (
      topZ < bottomZ + 0.5 ||
      !isInView(fall.x, fallY - (topZ + bottomZ) / 2, 200)
    )
      continue;
    const height = topZ - bottomZ;
    view.gfx.addEffect(
      EFFECT_SHAPES.waterfall,
      fall.x,
      fallY,
      (topZ + bottomZ) / 2,
      fall.width * 8 * (0.25 + 0.75 * flow),
      height * 8,
      90,
      190,
      205,
      220 * Math.min(1, flow * 1.6) * look.visibility,
      fall.x,
      fall.mouth && topZ === fall.topZ ? 8 : 0,
      0,
      0,
      0,
      1,
      0.1,
    );
    if (look.visibility > 0.5 && game.frame % 2 === 0)
      addParticle(
        fall.x + (hash(game.frame, 1) - 0.5) * fall.width,
        fallY + 0.3,
        bottomZ + 0.1,
        (hash(game.frame, 2) - 0.5) * 2.4,
        hash(game.frame, 3) * 1.6,
        1.6 + hash(game.frame, 4) * 2,
        0.5,
        2,
        0xdff6f4,
        { gravity: 0.5, floor: 0 },
      );
    view.gfx.addEffect(
      EFFECT_SHAPES.puff,
      fall.x,
      fallY + 0.4,
      bottomZ + 0.4,
      fall.width * 13 * flow,
      12,
      190,
      230,
      235,
      255 * flow * look.visibility,
      game.time * 0.7,
      game.time * 0.2,
      1,
      0.28,
      -1,
      12,
      0.15,
    );
  }
};
// ------------------------------------------------------------------ a frame
const NONE: PlacedProp[] = [],
  propSprite: Sprite = {
    x: 0,
    y: 0,
    z: 0,
    atlasX: 0,
    atlasY: 0,
    width: 0,
    height: 0,
    offsetX: 0,
    offsetY: 0,
    flags: 0,
    sway: 0,
    sky: 0,
  };

// 置物。主人公を隠すものがあれば 1 を返す
export const drawProps = (gfx: Gfx, playerX: number, playerY: number, playerZ: number) => {
  // props
  let isHidden = Math.abs(playerX - game.level.lamp.x) < 0.8 && playerY < 66 && playerY > 63.6 && playerZ < 1 ? 1 : 0;
  const playerScreenX = playerX * 16,
    playerScreenY = (playerY - playerZ) * 16 - 11;
  for (
    let blockY = Math.max(0, (view.top - 110 + 512) >> 7), lastBlockY = (view.top + view.viewHeight + 110 + 512) >> 7;
    blockY <= lastBlockY;
    blockY++
  )
    for (
      let blockX = Math.max(0, (view.left - 110) >> 7),
        lastBlockX = Math.min(31, (view.left + view.viewWidth + 110) >> 7);
      blockX <= lastBlockX;
      blockX++
    )
      for (const placed of view.blocks[blockX + 32 * blockY] || NONE) {
        const prop = placed.prop;
        if (prop.dead || !isInView(prop.x, prop.y - prop.z, 110)) continue;
        const cell = prop.buried
          ? view.atlas.cells.lantern_buried
          : placed.glow > 0.3
            ? view.atlas.cells[OLD_LANTERN_LOOKS[prop.name].lit]
            : placed.cell;
        if (cell.height > 34 && cell.width > 20 && !prop.down && prop.y + prop.z > playerY + playerZ + 0.2) {
          const left = prop.x * 16 - cell.anchorX,
            top = (prop.y - prop.z) * 16 - cell.anchorY;
          if (
            playerScreenX > left + 3 &&
            playerScreenX < left + cell.width - 3 &&
            playerScreenY > top - 2 &&
            playerScreenY < top + cell.height - 6 &&
            isShown(prop.x, prop.y, prop.z)
          )
            isHidden = 1;
        }
        const sprite = propSprite;
        sprite.x = prop.x;
        sprite.y = prop.y;
        sprite.z = prop.z;
        sprite.atlasX = cell.atlasX;
        sprite.atlasY = cell.atlasY;
        sprite.width = cell.width;
        sprite.height = prop.down ? Math.min(cell.height, Math.round(prop.down * 16)) : cell.height;
        sprite.offsetX = -cell.anchorX;
        sprite.offsetY = prop.down ? 0 : -cell.anchorY;
        sprite.flags = (prop.flip ? 1 : 0) | (prop.noShadow || prop.rail ? 16 : 0);
        sprite.sway = Math.round((cell.sway || 0) * 255);
        sprite.sky = placed.sky;
        if (prop.shakenAt !== undefined && prop.shakenAt > game.time - 1.2) {
          const time = game.time - prop.shakenAt,
            bounce = (prop.shakeStrength || 1) * Math.exp(-4.5 * time) * Math.cos(21 * time);
          sprite.scaleX = 1 + 0.2 * bounce;
          sprite.scaleY = 1 - 0.26 * bounce;
          sprite.offsetX *= sprite.scaleX;
          sprite.offsetY *= sprite.scaleY;
          gfx.addSprite(sprite);
          sprite.scaleX = sprite.scaleY = 1;
        } else gfx.addSprite(sprite);
      }
  return isHidden;
};

// 谷の手前の岸。骨と葦が、下の崖の前を通る。歩ける所は隠さない
export const drawNearBank = (player: Player, gfx: Gfx, viewWidth: number, viewHeight: number, dt: number) => {
  const mouth = PLACES.graveMouth;
  const want =
    game.zone === 'canyon' &&
    !game.dead &&
    !(player.y > mouth.clear.y && Math.abs(player.x - mouth.x) < mouth.clear.half)
      ? 1
      : 0;
  view.nearBank = view.jumped ? want : damp(view.nearBank, want, 2.4, dt);
  const bottom = view.top + viewHeight,
    top = Math.max(bottom - 92, PLACES.nearBank * 16) + (1 - view.nearBank) * 130;
  if (view.nearBank > 0.03 && top < bottom - 6) {
    const scroll = view.left * 0.4,
      z = -10;
    for (let i = Math.floor(scroll / 250) - 1; i < (scroll + viewWidth) / 250 + 1; i++) {
      const cell = view.atlas.cells[hash(i, 31) < 0.55 ? 'fg1' : 'fg2'],
        screenX = view.left + i * 250 + hash(i, 32) * 60 - scroll,
        screenY = top + hash(i, 33) * 26,
        x = clamp(screenX / 16, 1, game.level.width - 2);
      gfx.addSprite({
        x,
        y: screenY / 16 + z,
        z,
        atlasX: cell.atlasX,
        atlasY: cell.atlasY,
        width: cell.width,
        height: cell.height,
        offsetX: screenX - x * 16,
        offsetY: 0,
        flags: 16 | 8,
        sway: Math.round((cell.sway || 0) * 255),
        sky: 150,
      });
    }
  }
};

export const drawHeads = () => {
  for (const head of game.heads) {
    if (!isInView(head.x, head.y - head.z, 20)) continue;
    const lit = head.age < 1.2 ? 1 - head.age / 1.2 : 0,
      cell = view.puppetSheet.cell(22, 22, 11, 11);
    if (!cell) break;
    PUPPETS.head(view.puppetSheet.image, {
      kind: head.foeType,
      angle: head.angle,
      lit: head.age < 0.5 ? 1 : lit * 0.8,
    });
    view.puppetSheet.outline(OUTLINE);
    view.puppetSprites.push({
      x: head.x,
      y: head.y,
      z: head.z + 0.3,
      atlasX: cell.atlasX,
      atlasY: cell.atlasY,
      width: cell.width,
      height: cell.height,
      offsetX: cell.offsetX,
      offsetY: cell.offsetY,
      alpha: head.age > 7.5 ? 255 * (1 - (head.age - 7.5) / 1.5) : 255,
      sky: skyAt(head.x, head.y, head.z),
      flags: 0,
    });
    if (lit > 0) addLight(head.x, head.y, head.z + 0.4, 2.6, MAGENTA, 0.7 * lit);
  }
};

export const drawFlags = (playerX: number, playerY: number, playerZ: number, dt: number) => {
  for (const pole of game.level.flagPoles || []) {
    if (!isInView(pole.x, pole.y - pole.z - 1.5, 50)) continue;
    // 風。頂点シェーダーと同じ式（the same wind for things that are drawn live）
    const windTime = game.time * 0.62,
      windValue =
        Math.sin(pole.x * 0.33 - windTime * 3.1) * 0.5 + Math.sin(pole.x * 0.13 - windTime * 1.7 + pole.y * 0.1) * 0.5,
      gust = smoothstep(-0.1, 0.9, windValue) * (game.wind ?? 0.6) * 1.5;
    const look = lookOf(pole);
    look.phase = (look.phase ?? pole.seed * 9) + dt * (3.4 + gust * 2.4);
    drawSprite(
      view.atlas.cells[
        'flag' +
          pole.kind +
          Math.min(3, Math.round(gust * 3.3)) +
          '_' +
          (((Math.floor((look.phase / TAU) * 12) % 12) + 12) % 12)
      ],
      pole.x,
      pole.y,
      pole.z,
      {
        sky: (look.sky ??= skyAt(pole.x, pole.y, pole.z)),
        alpha:
          pole.y > playerY &&
          Math.abs(playerX - pole.x - 0.4) < 1.5 &&
          playerY - playerZ - (pole.y - pole.z) > -4.4 &&
          playerY - playerZ < pole.y - pole.z &&
          Math.abs(pole.z - playerZ) < 1.5
            ? 80
            : 255,
      },
    );
  }
};
