// 仕掛けと、落ちている物の絵
import { clamp01, smoothstep, lerp } from '../../math/numbers';
import { hash } from '../../math/random';
import { halfGlow } from '../art/pixels';
import { OUTLINE } from '../art/characters';
import { game } from '../../rules/game_state';
import { isBehindDoor } from '../../rules/objects/gates';
import { PLACES } from '../../stage/places';
import { ICONS, ICON_COLORS } from '../art/icons';
import {
  BRIDGE_POSES,
  bridgeTilt,
  MILL_STAMPS,
  TROUGH_FRAMES,
  WHEEL_FRAMES,
  WHEEL_SHAFT_FRAMES,
  WHEEL_WATER_FRAMES,
} from '../art/props';
import { view, lookOf } from './view_state';
import { skyAt, rgb, drawDot, drawSprite, drawGlow } from './brushes';
import { isShown } from './cut_away';
import { addLight, AMBER, CYAN, MAGENTA } from './lights';
import { addParticle } from './particles';
import { isInView } from './camera';
import { isInMist } from './mood';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { CellMap } from '../art/tiles';
import type { Player } from '../../rules/player/player';
import type {
  Post,
  Lamp,
  Ladder,
  Gate,
  Lid,
  Lift,
  Plank,
  Vine,
  Crackwall,
  Gear,
  Wheel,
  Lever,
  Valve,
  Cat,
  Bell,
  Fog,
  GreatLamp,
  ObjectKind,
  ObjectOfKind,
  StageObject,
  Shortcut,
} from '../../stage/types';
import type { Vec3 } from '../../math/vector';

// a find lies there as what it is, a little above the ground
const itemDots: Record<string, Vec3[]> = {};
const drawLyingItem = (kind: string, x: number, y: number, z: number, bob: number) => {
  const dots = (itemDots[kind] ??= (ICONS[kind] || '')
      .trim()
      .split('\n')
      .flatMap((row, j) =>
        [...row].flatMap((letter, i): Vec3[] =>
          ICON_COLORS[letter] ? [[i - 8, j - 16, halfGlow(parseInt(ICON_COLORS[letter].slice(1), 16))]] : [],
        ),
      )),
    cell = dots.length ? view.puppetSheet.cell(20, 21, 10, 18) : null;
  if (!cell) return false;
  for (const [i, j, color] of dots) view.puppetSheet.image.set(i, j, color);
  view.puppetSheet.outline(OUTLINE);
  view.puppetSprites.push({
    x,
    y,
    z: z + 0.26 + bob,
    atlasX: cell.atlasX,
    atlasY: cell.atlasY,
    width: cell.width,
    height: cell.height,
    offsetX: cell.offsetX,
    offsetY: cell.offsetY,
    sky: Math.max(120, skyAt(x, y, z)),
    flags: 0,
  });
  view.gfx.addEffect(EFFECT_SHAPES.glow, x, y + 0.06, z + 0.03, 8, 4.4, 8, 3, 20, 150, 0, 0, 0, 0, 1, 1.3, 0);
  return true;
};
export const drawItemGlint = (x: number, y: number, z: number, kind: string, fake?: number) => {
  const phase = game.time * 2.2 + x,
    bob = Math.sin(phase) * 0.06,
    isItem = kind !== 'spark';
  if (isItem && drawLyingItem(kind, x, y, z, bob)) {
    drawGlow(x, y, z + 0.7, 15, 0x9ff6ff, 74);
    view.gfx.addEffect(
      EFFECT_SHAPES.ring,
      x,
      y,
      z + 0.04,
      14,
      14,
      159,
      246,
      255,
      90,
      8 + Math.sin(phase) * 1.2,
      1.1,
      0,
      0,
      1,
      1.3,
      0.7,
    );
    const size = 1.6 + Math.max(0, Math.sin(phase * 0.9)) * 3.2;
    view.gfx.addEffect(
      EFFECT_SHAPES.star,
      x + 0.36,
      y,
      z + 1.12 + bob,
      size,
      size,
      220,
      255,
      251,
      255,
      4.5,
      0,
      0,
      0,
      -1,
      9,
      0.8,
    );
    addLight(x, y, z + 0.7, 2.8, CYAN, 0.62);
    return;
  }
  const color = isItem ? 0x9ff6ff : 0xffc35e;
  drawGlow(x, y, z + 0.42 + bob, isItem ? 13 : 9, color, isItem ? 110 : 90);
  const size = 2.4 + Math.abs(Math.sin(phase * 1.3)) * (isItem ? 3.4 : 2.2);
  const channels = rgb(color);
  view.gfx.addEffect(
    EFFECT_SHAPES.star,
    x,
    y,
    z + 0.42 + bob,
    size,
    size,
    channels[0],
    channels[1],
    channels[2],
    255,
    4.5,
    0,
    0,
    0,
    -1,
    7,
    0.8,
  );
  if (!fake)
    view.gfx.addEffect(
      EFFECT_SHAPES.ring,
      x,
      y,
      z + 0.04,
      14,
      14,
      channels[0],
      channels[1],
      channels[2],
      70,
      7 + Math.sin(phase) * 1.2,
      1.1,
      0,
      0,
      1,
      1.3,
      0.7,
    );
  addLight(x, y, z + 0.6, isItem ? 2.6 : 1.7, isItem ? CYAN : AMBER, isItem ? 0.5 : 0.36);
  if (isItem && game.frame % 14 === 0)
    addParticle(
      x + hash(game.frame, 1) * 0.6 - 0.3,
      y + hash(game.frame, 2) * 0.4 - 0.2,
      z + 0.2,
      0,
      0,
      0.8,
      0.9,
      1,
      color,
      {
        gravity: 0,
        glow: 1,
        floor: 0,
      },
    );
};

// the giant's skull is a lantern too: fire in both eyes
const drawSkullFire = (post: Post, litTime: number, strength: number) => {
  for (const eyeX of [-0.86, 0.8]) {
    const x = post.x + eyeX,
      y = post.y - 1.38,
      z = post.z + 1.62,
      phase = game.time * 9 + eyeX * 7;
    if (!post.activated) {
      const pulse = 0.5 + 0.5 * Math.sin(game.time * 2.1 + eyeX * 3);
      drawDot(x, y, z - 0.12, 2, 0xec8a32, 110 + 90 * pulse, 0.9, 14);
      drawGlow(x, y, z, 8, 0xec7a32, 36 + 34 * pulse, -1, 14);
      continue;
    }
    drawGlow(x, y, z, 17, 0xffb050, 150 * strength, -1, 14);
    drawGlow(x, y, z, 8, 0xfff0c0, 200 * strength, -1, 15);
    for (let i = 0; i < 5; i++)
      drawDot(
        x + (Math.sin(phase + i * 1.7) * 0.1 * (5 - i)) / 5,
        y,
        z - 0.2 + i * 0.1,
        i < 3 ? 3 : 2,
        i < 2 ? 0xfff2bf : i < 4 ? 0xffc35e : 0xec8a32,
        255 * strength,
        0.8,
        16,
      );
    if ((game.frame + (eyeX > 0 ? 7 : 0)) % 11 === 0)
      addParticle(x, y + 0.1, z + 0.2, (hash(game.frame, 1) - 0.5) * 0.4, 0, 1.3, 1.3, 1, 0xffc35e, {
        gravity: -0.03,
        glow: 1,
        floor: 0,
        sway: 2,
      });
  }
  if (post.activated) {
    const flicker = 1 + Math.sin(game.time * 7.3) * 0.05 + Math.sin(game.time * 12.9) * 0.03;
    addLight(
      post.x,
      post.y + 0.5,
      post.z + 1.5,
      8.5 * strength + 0.1,
      AMBER,
      (1.15 + 0.8 * (1 - clamp01(litTime / 1.6))) * flicker,
    );
  }
};

const drawLamp = (lamp: Lamp, cells: CellMap) => {
  const isLit = game.lampLit;
  drawSprite(cells[isLit ? 'lantern_on' : 'lantern'], lamp.x, lamp.y, lamp.z, { sky: 255 });
  if (isLit) {
    const flicker = 1 + Math.sin(game.time * 6.1) * 0.04 + Math.sin(game.time * 13.7) * 0.03,
      strength = smoothstep(0, 1.2, game.lampTime);
    addLight(lamp.x, lamp.y + 0.3, lamp.z + 1.9, 10 * strength + 0.1, AMBER, 1.25 * flicker);
    drawGlow(lamp.x, lamp.y, lamp.z + 1.9, 36, 0xec8a32, 88 * flicker);
    drawGlow(lamp.x, lamp.y + 0.1, lamp.z + 1.9, 15, 0xffe2a0, 90);
    if (game.frame % 9 === 0)
      addParticle(
        lamp.x + hash(game.frame, 1) - 0.5,
        lamp.y + 0.2,
        lamp.z + 2,
        (hash(game.frame, 2) - 0.5) * 0.5,
        0,
        1.2 + hash(game.frame, 3),
        1.6,
        1,
        0xffc35e,
        { gravity: -0.03, glow: 1, floor: 0, sway: 3 },
      );
  }
};

const drawPost = (post: Post, cells: CellMap) => {
  if (!isInView(post.x, post.y - post.z, 110)) return;
  const litTime = post.activated ? game.time - (post.litAt ?? -99) : 0,
    strength = post.activated ? smoothstep(0, 0.5, litTime) : 0;
  if (post.skull) {
    drawSkullFire(post, litTime, strength);
    return;
  }
  const sky = (lookOf(post).sky ??= skyAt(post.x, post.y, post.z));
  if (post.auto) {
    drawSprite(cells[post.activated ? 'toro_on' : 'toro'], post.x, post.y, post.z, { sky });
    if (post.activated) {
      const flicker = 1 + Math.sin(game.time * 7.3 + post.x) * 0.04 + Math.sin(game.time * 12.9 + post.y) * 0.03,
        flare = 1 - clamp01(litTime / 1.6);
      addLight(
        post.x,
        post.y + 0.2,
        post.z + 1.1,
        4.8 * strength + 3 * flare * strength + 0.1,
        AMBER,
        0.8 * flicker + 0.8 * flare,
      );
      drawGlow(post.x, post.y, post.z + 1.05, 12, 0xffb050, 80 * strength * flicker);
    }
    return;
  }
  drawSprite(cells[post.activated ? 'post_on' : 'post'], post.x, post.y, post.z, { sky });
  if (post.activated) {
    const flicker = 1 + Math.sin(game.time * 7.3 + post.x) * 0.04 + Math.sin(game.time * 12.9 + post.y) * 0.03;
    addLight(
      post.x + 0.4,
      post.y + 0.15,
      post.z + 1.9,
      5.4 * strength + 3 * (1 - clamp01(litTime / 1.6)) * strength + 0.1,
      AMBER,
      0.8 * flicker + 0.8 * (1 - clamp01(litTime / 1.6)),
    );
    drawGlow(post.x + 0.42, post.y, post.z + 1.75, 13, 0xffb050, 70 * strength * flicker);
  } else if (post.flag) {
    const pulse = 0.5 + 0.5 * Math.sin(game.time * 2.1 + post.x);
    drawDot(post.x + 0.42, post.y + 0.05, post.z + 1.62, 2, 0xec8a32, 120 + 90 * pulse, 0.9, 4);
    drawGlow(post.x + 0.42, post.y, post.z + 1.65, 7, 0xec7a32, 40 + 40 * pulse);
  }
};

// The rope of the well, from the pulley down. While the cleat at the bottom holds it, the bucket hangs under the beam and only its thin other end reaches the bottom
const drawWellRope = (rope: Ladder, cells: CellMap) => {
  const gfx = view.gfx,
    pulleyZ = rope.topZ + 0.5,
    progress = rope.rolled ? rope.progress : 1,
    bucketZ = lerp(rope.topZ - 0.9, rope.bottomZ, progress);
  if (rope.y - pulleyZ - 1 > (view.top + view.viewHeight) / 16 || rope.y - rope.bottomZ < view.top / 16 - 2) return;
  for (let z = pulleyZ; z > bucketZ + 1; z--)
    gfx.addQuad('wellrope', rope.x, rope.y + 0.12, z, 1, Math.min(1, z - bucketZ - 1), { face: 1, sky: 0.9 });
  if (progress < 1)
    for (let z = pulleyZ; z > rope.bottomZ + 1.2; z--)
      gfx.addQuad('wellline', rope.x - 0.65, rope.y + 0.08, z, 1, 1, { face: 1, sky: 0.9 });
  if (progress < 1) drawSprite(cells.bucket, rope.x + 0.5, rope.y + 0.2, bucketZ, { sky: 220 });
  else drawSprite(cells.bucket_fallen, rope.x + 1.35, rope.y + 0.55, rope.bottomZ, { sky: 200 });
};

const drawLadder = (ladder: Ladder, cells: CellMap) => {
  if (ladder.rope) {
    drawWellRope(ladder, cells);
    return;
  }
  const gfx = view.gfx;
  const height = ladder.topZ - ladder.bottomZ,
    rungs = Math.max(ladder.rolled ? 2 : 0, Math.ceil(height * (ladder.rolled ? ladder.progress : 1)));
  if (ladder.y - ladder.topZ > (view.top + view.viewHeight) / 16 + 2 || ladder.y - ladder.bottomZ < view.top / 16 - 2)
    return;
  for (let i = 0; i < rungs; i++)
    gfx.addQuad('ladder', ladder.x, ladder.y + 0.06, ladder.topZ - i, 1, 1, { face: 1, sky: 0.9 });
  if (ladder.rolled) {
    gfx.addQuad('ladder_roll', ladder.x, ladder.y + 0.1, ladder.topZ + 0.1, 1, 1.25, { face: 1, sky: 1 });
    const pulse = 0.5 + 0.5 * Math.sin(game.time * 2.4);
    drawGlow(ladder.x + 0.5, ladder.y + 0.1, ladder.topZ - 0.35, 9, 0x27b0c0, 70 + 60 * pulse);
    drawDot(ladder.x + 0.5, ladder.y + 0.12, ladder.topZ - 0.3, 1, 0xdcfffb, 150 + 100 * pulse);
  }
};

const drawGate = (gate: Gate, cells: CellMap, player: Player) => {
  const gfx = view.gfx;
  if (gate.kind === 'great') {
    const opening = gate.progress * 2.55;
    if (gate.progress < 1) {
      gfx.addQuad('gateL', gate.minX - opening, gate.y + 0.5, 5, 2.5, 5, { face: 1, sky: 0.8 });
      gfx.addQuad('gateR', gate.minX + 2.5 + opening, gate.y + 0.5, 5, 2.5, 5, { face: 1, sky: 0.8 });
    }
  } else if (gate.kind === 'door') {
    const width = 2 * (1 - gate.progress);
    if (width > 0.06)
      gfx.addQuad(
        isBehindDoor(gate, player) ? 'door_bar' : 'door',
        gate.minX,
        gate.y + 1.02,
        gate.topZ,
        width,
        gate.topZ - gate.bottomZ,
        {
          face: 1,
          sky: 0.9,
        },
      );
  } else if (gate.progress < 1)
    gfx.addQuad('bars', gate.minX, gate.y + 0.6, gate.topZ + gate.progress * 4.7, 5, 5, { face: 1, sky: 0.5 });
};

const drawLid = (lid: Lid) => {
  const gfx = view.gfx;
  if (lid.progress >= 1 && lid.kind !== 'wood') return;
  if (lid.kind === 'wood') {
    const shift = lid.progress * 3.4;
    gfx.addBox(
      lid.minX + shift,
      lid.minY + 0.02,
      lid.maxX + 1 + shift,
      lid.maxY + 0.98,
      lid.z,
      lid.z + 0.22,
      'planky',
      'woodf',
      0.95,
    );
    gfx.addQuad('lidmark', lid.minX + shift, lid.minY, lid.z + 0.23, 3, 3, { sky: 0.95 });
  } else
    gfx.addBox(
      lid.minX,
      lid.minY - lid.progress * 6,
      lid.maxX + 1,
      lid.maxY + 1 - lid.progress * 6,
      lid.z - 0.3 - lid.progress * 0.7,
      lid.z - lid.progress * 0.7,
      'slab',
      'brick',
      0.9,
    );
};

const drawLift = (lift: Lift, cells: CellMap) => {
  const gfx = view.gfx;
  const flags = game.flags;
  const isVisible = lift.id === 'well' ? flags.s2lid || ['cave', 'root'].includes(game.region?.name ?? '') : 1;
  if (!isVisible || !isInView(lift.minX + 1.5, lift.minY + 1.5 - lift.z, 120)) return;
  gfx.addBox(
    lift.minX + 0.03,
    lift.minY + 0.03,
    lift.maxX + 0.97,
    lift.maxY + 0.97,
    lift.z - 0.3,
    lift.z,
    lift.id === 'well' ? 'planky' : 'slab',
    lift.id === 'well' ? 'woodf' : 'metalf',
    lift.id === 'well' ? 0.5 : 1,
  );
  if (lift.id === 's4') gfx.addQuad('liftmark', lift.minX, lift.minY, lift.z + 0.01, 3, 3, { sky: 1 });
  const chainTop = lift.id === 'well' ? Math.min(1.5, lift.z + 9) : PLACES.towerLift.chainTop,
    chain = cells.chainv;
  const links = Math.min(12, Math.ceil((chainTop - lift.z) / 2));
  for (const chainX of lift.id === 'well' ? [lift.minX + 0.35, lift.maxX + 0.65] : [lift.minX + 0.3, lift.maxX + 0.7])
    for (let i = 0; i < links; i++) {
      const z = lift.z + i * 2,
        above = Math.max(0, chain.height - Math.round((chainTop - z) * 16)); // the last link ends where the chain runs over its wheel
      drawSprite(chain, chainX, lift.id === 'well' ? lift.minY + 0.15 : PLACES.towerLift.chainY, z, {
        atlasY: chain.atlasY + above,
        height: chain.height - above,
        offsetY: above - chain.anchorY,
        sky: 210,
        flags: 16,
      });
    }
};

const drawPlank = (plank: Plank, cells: CellMap) => {
  const gfx = view.gfx;
  const { minY, maxY } = PLACES.drawbridge,
    right = plank.maxX + 1,
    length = right - plank.minX + 0.32,
    look = lookOf(plank);
  look.time = plank.progress < 1 ? 0 : (look.time ?? 9) + view.dt; // since it hit the ground
  // it falls slowly at first, then faster and faster, and jumps up once where it lands
  const isBouncing = look.time > 0.05 && look.time < 0.15,
    lastPose = BRIDGE_POSES - 1,
    pose = isBouncing ? lastPose - 1 : Math.floor(lastPose * plank.progress ** 2.2 + 1e-6);
  if (pose === lastPose) gfx.addBox(right - length, minY, right, maxY, plank.z - 0.22, plank.z, 'planky', 'woodf', 1);
  else {
    const tilt = bridgeTilt(pose);
    gfx.addLeaningFloor(
      'planky',
      right,
      plank.z,
      right - Math.sin(tilt) * length,
      plank.z + Math.cos(tilt) * length,
      length,
      minY,
      maxY,
    );
  }
  for (const y of [minY, maxY]) {
    drawSprite(cells['bridge_side' + pose], right, y + 0.02, plank.z, { sky: 255, flags: 16 });
    drawSprite(cells.bridge_post, right + 0.5, y + 0.02, plank.z, { sky: 255 });
    if (pose === lastPose)
      for (let x = plank.minX; x < right; x++) drawSprite(cells.wrail, x, y + 0.02, plank.z, { sky: 255 });
  }
  if (!plank.activated) {
    /* the catch is only a peg in the post; whoever has read about it sees it glimmer */ if (game.seen.catch) {
      const catchX = plank.catchX + 0.02,
        catchY = plank.catchY;
      drawGlow(catchX, catchY - 0.1, plank.z + 1.35, 9, 0x6ff0ec, 120 + Math.sin(game.time * 4) * 40);
      gfx.addEffect(
        EFFECT_SHAPES.star,
        catchX,
        catchY,
        plank.z + 1.35,
        4,
        4,
        111,
        240,
        236,
        255,
        4,
        0,
        0,
        0,
        -1,
        9,
        0.6,
      );
      addLight(plank.catchX, plank.catchY, plank.z + 1, 2.4, CYAN, 0.5);
    }
  }
};

const drawVine = (vine: Vine) => {
  const gfx = view.gfx;
  const burnTime = game.time - (vine.burnedAt ?? -9);
  if (vine.activated && burnTime > 0.8) return;
  const burned = vine.activated ? clamp01(burnTime / 0.8) : 0,
    width = vine.maxX - vine.minX + 1,
    height = (vine.topZ - vine.bottomZ) * (1 - burned);
  gfx.addQuad('creeper', vine.minX - 0.15, vine.y + 1.03, vine.bottomZ + height + 0.1, width + 0.3, height + 0.1, {
    face: 1,
    sky: 0.55,
  });
  if (vine.activated)
    addLight(vine.minX + width / 2, vine.y + 1.4, vine.bottomZ + height * 0.6, 6, AMBER, 1.8 * (1 - burned));
};

const drawCrackwall = (wall: Crackwall) => {
  const gfx = view.gfx;
  if (!wall.activated) {
    gfx.addBox(wall.minX, wall.y, wall.maxX + 1, wall.y + 1, wall.bottomZ, wall.topZ, null, 'inwall', 0.3);
    gfx.addQuad('crack1', wall.minX - 0.4, wall.y + 1.02, wall.topZ - 0.3, 1.8, 1.6, { face: 1, sky: 0.4 });
  }
};

const drawGear = (gear: Gear, cells: CellMap) => {
  const angle = ((gear.angle % 1.0472) + 1.0472) % 1.0472,
    frame = Math.floor((angle / 1.0472) * 8) % 8;
  drawSprite(cells['gear' + frame], gear.x, gear.y, gear.z, { offsetX: -45, offsetY: -45, flags: 2, sky: 90 });
  view.gfx.addEffect(EFFECT_SHAPES.glow, gear.x, gear.y + 0.2, 0.04, 44, 40, 4, 2, 16, 120, 0, 0, 0, 0, 1, 1, 0);
};

/** 1 回りのうちの、どこまで来たか（0 から 1）。逆に回っていてもよい */
const fraction = (turns: number) => ((turns % 1) + 1) % 1;
// 水車が回す、壁の歯車と、菜種をつぶす杵
const drawWorks = (wheel: Wheel, cells: CellMap) => {
  for (const [x, y, z, ratio, start] of PLACES.works.gears) {
    if (!isInView(x, y - z, 40)) continue;
    const turned = fraction((wheel.angle * ratio + start) / 1.0472);
    drawSprite(cells['wallgear' + Math.floor(turned * 8)], x, y, z, { sky: 60, flags: 16 });
  }
  const [x, y, z] = PLACES.works.mill;
  if (isInView(x, y - z, 60))
    MILL_STAMPS.forEach((left, i) => {
      // the cam lifts it slowly, then it falls. The wheel turns to the left: its angle goes down
      const lift = fraction((-wheel.angle / Math.PI) * 2 + i * 0.28);
      drawSprite(
        cells.millstamp,
        x + (left - cells.mill.anchorX) / 16,
        y - 0.1,
        z + 0.45 + 0.6 * Math.min(lift, (1 - lift) * 6),
        {
          sky: 60,
          flags: 16,
        },
      );
    });
};

// 水車と、水車を回す水
const drawWheel = (wheel: Wheel, cells: CellMap, player: Player) => {
  drawWorks(wheel, cells);
  view.isBehindWheel =
    player.y < wheel.y && Math.hypot(player.x - wheel.x, player.y - player.z - 0.7 - wheel.y + wheel.z) < 5.4;
  if (!isInView(wheel.x, wheel.y - wheel.z - 3, 220)) return;
  // the pictures cover the way from one spoke to the next
  const turned = fraction(wheel.angle / (Math.PI / 4)),
    frame = Math.floor(turned * WHEEL_FRAMES) % WHEEL_FRAMES,
    { x, y, z } = wheel;
  drawSprite(
    cells['wheelshaft' + (Math.floor(turned * WHEEL_SHAFT_FRAMES) % WHEEL_SHAFT_FRAMES)],
    x,
    y - 0.5,
    z + 0.4,
    {
      flags: 2,
      sky: 200,
    },
  );
  // the wheel is as wide as the trough: its far side stands behind the near one
  drawSprite(cells['wheel' + frame], x, y - 0.5, z, { sky: 200, red: 84, green: 80, blue: 92, flags: 16 });
  if (game.flags.drain)
    drawSprite(cells['wheelwater' + (frame % WHEEL_WATER_FRAMES)], x, y - 0.25, z, { sky: 220, flags: 16 });
  drawSprite(cells['wheel' + frame], x, y, z, { sky: 220 });
  const step = Math.floor(game.time * 16) % TROUGH_FRAMES;
  // no water before the sluice is open
  if (game.flags.drain) {
    view.gfx.addQuad('troughwater' + step, 129, 81, 2.02, 1, 10);
    view.gfx.addQuad('flumewater' + step, 125, 90, 2.02, 4, 1);
  }
  for (let tieY = 81.6; tieY < 89; tieY += 1.6) view.gfx.addQuad('troughtie', 129, tieY, 2.04, 1, 0.1875);
};

const drawLever = (lever: Lever, cells: CellMap) => {
  const name = lever.look ?? 'lever',
    isPulled = lever.activated && (lever.swing || 0) > 0.5;
  drawSprite(cells[isPulled ? name + '_dn' : name], lever.x, lever.y, lever.z, { sky: 200 });
  if (!lever.activated) {
    drawGlow(lever.x - 0.3, lever.y, lever.z + 0.9, 9, 0x27b0c0, 90 + Math.sin(game.time * 4) * 30);
    addLight(lever.x, lever.y + 0.3, lever.z + 0.9, 2.6, CYAN, 0.5);
  }
};

const drawValve = (valve: Valve, cells: CellMap, player: Player) => {
  const has = player.has.handle || valve.activated;
  drawSprite(valve.activated ? cells.valve : cells.valve0, valve.x, valve.y, valve.z, {
    sky: 160,
    flags: valve.activated ? Math.floor((valve.turn || 0) * 1.5) & 1 : 0,
  });
  if (!valve.activated) {
    drawGlow(valve.x, valve.y, valve.z + 1.1, 9, 0x27b0c0, has ? 110 : 40);
    addLight(valve.x, valve.y + 0.3, valve.z + 1, 2.6, CYAN, 0.5);
  }
};

const drawCat = (cat: Cat, cells: CellMap) => {
  if (!isInView(cat.x, cat.y - cat.z, 30)) return;
  const petTime = game.time - (cat.pet ?? -99),
    isUp = petTime > 0.25 && petTime < 4.6;
  drawSprite(isUp ? cells.cat2 : Math.sin(game.time * 2.1) > 0 ? cells.cat0 : cells.cat1, cat.x, cat.y, cat.z, {
    sky: 130,
  });
  view.gfx.addEffect(
    EFFECT_SHAPES.glow,
    cat.x,
    cat.y + 0.05,
    cat.z + 0.03,
    11,
    5,
    8,
    3,
    20,
    130,
    0,
    0,
    0,
    0,
    1,
    1.2,
    0,
  );
  if (isUp && petTime < 2.4 && game.frame % 24 === 0)
    addParticle(cat.x + 0.1, cat.y, cat.z + 0.9, 0.12, 0, 0.8, 1.2, 2, 0xffa0b4, { gravity: -0.02, glow: 1, floor: 0 });
};

const drawBell = (bell: Bell, cells: CellMap, player: Player) => {
  if (bell.fallen) {
    const swing = Math.sin(game.time * 31) * bell.swing * 1.6;
    drawSprite(cells.bellF, bell.x + swing / 16, bell.y + 0.5, bell.z, { sky: 255, flags: 0 });
    view.gfx.addEffect(
      EFFECT_SHAPES.glow,
      bell.x,
      bell.y + 0.3,
      bell.z + 0.03,
      44,
      15,
      5,
      2,
      18,
      190,
      0,
      0,
      0,
      0,
      1,
      1.2,
      0,
    );
  } else {
    const swing = Math.sin(game.time * 5.5) * bell.swing * 5;
    drawSprite(cells.bell, bell.x + swing / 16, bell.y, bell.z + 1.2, {
      sky: 120,
      flags: 0,
      alpha:
        player.z > bell.z - 1 &&
        player.z < bell.z + 1 &&
        Math.abs(player.x - bell.x) < 1.5 &&
        player.y < bell.y + 0.2 &&
        player.y > bell.y - 3.6
          ? 96
          : 255,
    });
    drawSprite(cells.bellhook, bell.x + swing / 32, bell.y + 0.05, bell.z + 4, { sky: 120, flags: 16 });
    view.gfx.addEffect(EFFECT_SHAPES.glow, bell.x, bell.y, bell.z + 0.03, 20, 13, 5, 2, 18, 170, 0, 0, 0, 0, 1, 1.2, 0);
  }
};

const drawFog = (fog: Fog) => {
  const flags = game.flags;
  if (!flags.bossDead) {
    view.gfx.addEffect(
      EFFECT_SHAPES.fog,
      fog.minX + 1.5,
      fog.y + 0.7,
      fog.z + 1.8,
      33,
      31,
      255,
      214,
      170,
      235,
      0,
      0,
      0,
      0,
      0,
      4,
      0.35,
    );
    drawGlow(fog.minX + 1.5, fog.y + 0.8, fog.z + 1.2, 34, 0xffb08a, 90);
    addLight(fog.minX + 1.5, fog.y + 1, fog.z + 1, 5.5, [1, 0.7, 0.5], 0.8);
  }
};

const drawGreatLamp = (lamp: GreatLamp, cells: CellMap) => {
  const [x, y, z] = PLACES.greatLamp.fire;
  const lit = lamp.lit || 0,
    dimming = 1 - 0.72 * (lamp.calm || 0);
  drawSprite(cells.brazier, ...PLACES.greatLamp.brazier, { sky: 255 });
  if (lit > 0) {
    addLight(x, y, z + 1, 26 * lit, AMBER, 1.8 * lit * dimming);
    drawGlow(x, y, z + 0.4, 90 * lit, 0xffa94a, 150 * lit * dimming);
    drawGlow(x, y, z + 0.2, 40 * lit, 0xfff2bf, 200 * lit * lerp(1, dimming, 0.5));
    for (let i = 0; i < 3 * lit; i++)
      addParticle(
        x + (hash(game.frame, i) - 0.5) * 2.6,
        y + 0.2,
        z - 0.4,
        0,
        0,
        3 + hash(game.frame, i, 2) * 4,
        0.7,
        3,
        [0xffc35e, 0xec8a32, 0xfff2bf][i % 3],
        { gravity: -0.1, glow: 1, floor: 0 },
      );
  }
};

const drawBarrels = (cells: CellMap) => {
  for (const barrel of game.barrels)
    if (!barrel.dead && isInView(barrel.x, barrel.y - barrel.z, 30)) {
      drawSprite(
        cells.barrel,
        barrel.x,
        barrel.y,
        barrel.z + (barrel.still ? 0 : Math.abs(Math.sin(barrel.angle)) * 0.08),
        {
          sky: skyAt(barrel.x, barrel.y, barrel.z),
          flags: Math.floor(barrel.angle * 0.8) & 1,
          flash: barrel.fuse ? 160 : 0,
        },
      );
      if (barrel.burn) {
        addLight(barrel.x, barrel.y, barrel.z + 0.8, 3.4, barrel.mine ? AMBER : MAGENTA, 0.8);
        drawGlow(barrel.x, barrel.y, barrel.z + 0.7, 15, barrel.mine ? 0xec8a32 : 0xff4a7e, 100);
      }
    }
};

const drawItems = (cells: CellMap) => {
  for (const item of game.items)
    if (
      !item.got &&
      !isInMist(item.x, item.y, item.z) &&
      item.kind !== 'mem' &&
      !(item.after && !game.flags[item.after]) &&
      !(item.kind === 'mask' && game.memory) &&
      isInView(item.x, item.y - item.z, 40)
    ) {
      if (item.body) drawSprite(cells.corpse, item.x - 0.5, item.y + 0.1, item.z, { sky: 200 });
      drawItemGlint(item.x, item.y, item.z, item.kind);
    }
};

// 倒れた所に残した火種
const drawLost = () => {
  if (game.lost && isInView(game.lost.x, game.lost.y - game.lost.z, 60)) {
    const lost = game.lost,
      bob = Math.sin(game.time * 3) * 0.1;
    drawGlow(lost.x, lost.y, lost.z + 0.7 + bob, 20, 0xffa94a, 130);
    drawGlow(lost.x, lost.y, lost.z + 0.7 + bob, 8, 0xfff2bf, 220);
    addLight(lost.x, lost.y, lost.z + 0.8, 4, AMBER, 0.9);
    if (game.frame % 5 === 0)
      addParticle(lost.x + hash(game.frame, 4) - 0.5, lost.y, lost.z + 0.2, 0, 0, 1.6, 1, 1, 0xffc35e, {
        gravity: 0,
        glow: 1,
        floor: 0,
        sway: 3,
      });
  }
};

// 仕掛けの種類（src/rules/objects/object_kinds.ts の KINDS）ごとの絵
const DRAW: { [Kind in ObjectKind]?: (object: ObjectOfKind<Kind>, cells: CellMap, player: Player) => void } = {
  lamp: drawLamp,
  post: drawPost,
  ladder: drawLadder,
  gate: drawGate,
  lid: drawLid,
  lift: drawLift,
  plank: drawPlank,
  vine: drawVine,
  crackwall: drawCrackwall,
  gear: drawGear,
  wheel: drawWheel,
  lever: drawLever,
  valve: drawValve,
  cat: drawCat,
  bell: drawBell,
  fog: drawFog,
  greatlamp: drawGreatLamp,
};
export const drawObjects = (player: Player) => {
  const cells = view.atlas.cells;
  for (const object of game.objects)
    (DRAW[object.type] as ((object: StageObject, cells: CellMap, player: Player) => void) | undefined)?.(
      object,
      cells,
      player,
    );
  drawBarrels(cells);
  drawItems(cells);
  drawLost();
};
// amber light running along the plaza floor from every opened way to the lamp. The ways from one side share the last
// stretch: it is measured from the lamp, so that their dots fall on the same spots, and each spot is drawn once
const GROOVE_STEP = 0.125;
const grooveSpots = new Set<number>();
export const drawGrooves = () => {
  if (!isInView(...PLACES.groovesMid, 240)) return;
  // on the way down into the well the pavement goes first
  if (view.region === 'slice' && !isShown(...PLACES.groovesMid, 0.02)) return;
  grooveSpots.clear();
  for (const shortcut of Object.keys(game.grooves) as Shortcut[]) {
    const progress = game.grooves[shortcut] ?? 0;
    if (progress <= 0) continue;
    const points = PLACES.grooves[shortcut];
    let total = 0;
    for (let i = 1; i < points.length; i++)
      total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    const unlit = total * (1 - smoothstep(0, 1, progress));
    let passed = 0,
      toLamp = 0;
    for (let i = points.length - 1; i > 0; i--) {
      const [nearX, nearY] = points[i],
        [farX, farY] = points[i - 1],
        length = Math.hypot(farX - nearX, farY - nearY),
        directionX = (farX - nearX) / length,
        directionY = (farY - nearY) / length;
      if (progress < 1 && unlit >= passed && unlit < passed + length) {
        const x = nearX + directionX * (unlit - passed),
          y = nearY + directionY * (unlit - passed);
        drawGlow(x, y, 0.1, 16, 0xffc35e, 200);
        addLight(x, y, 0.5, 3, AMBER, 1);
      }
      for (; toLamp < passed + length; toLamp += GROOVE_STEP) {
        if (toLamp < unlit) continue;
        const x = nearX + directionX * (toLamp - passed),
          y = nearY + directionY * (toLamp - passed),
          spot = Math.round(x * 16) * 4096 + Math.round(y * 16);
        if (grooveSpots.has(spot)) continue;
        grooveSpots.add(spot);
        const pulse = 0.62 + 0.38 * Math.sin(game.time * 3 + toLamp * 1.4);
        drawDot(x, y, 0.02, 2, pulse > 0.9 ? 0xffe0a0 : 0xec8a32, 120 + 110 * pulse, 0.35, 0.8);
      }
      passed += length;
    }
  }
};
