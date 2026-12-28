// 敵の絵
import { clamp01, TAU, clamp, lerpAngle, smoothstep } from '../../math/numbers';
import { halfGlow } from '../art/pixels';
import { PUPPETS, OUTLINE } from '../art/characters';
import { game } from '../../rules/game_state';
import { groundAt } from '../../rules/physics';
import { PLACES } from '../../stage/places';
import { isBoss } from '../../rules/foes/foe';
import { SCOOP_SECONDS } from '../../rules/foes/burying';
import { isBeyondRock, isTownsman } from '../../rules/foes/foes';
import { view, lookOf, between } from './view_state';
import { addLight, AMBER, MAGENTA } from './lights';
import { drawGlow, drawDot, skyAt } from './brushes';
import { isOccluded, isShown } from './cut_away';
import { isInView } from './camera';
import { drawItemGlint } from './objects';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Foe } from '../../rules/foes/foe';
import type { Boss } from '../../rules/types';
import type { FoeType } from '../../stage/types';
import type { Vec4, Vec2 } from '../../math/vector';
import type { FoePose } from '../art/characters';

// 敵の種類ごとの絵の決まり。cell: 絵の大きさと足もとの位置、lanternHeight: 額の灯の高さ、light / glow: 灯の届く広さとにじみ、
// bar: 体力の棒の高さと長さ。書いていない項目は、下の値になる
interface FoeLook {
  cell: Vec4;
  lanternHeight: number;
  light: number;
  glow: number;
  bar: Vec2;
}
const foeLook = (cell: Vec4, overrides: Partial<FoeLook> = {}): FoeLook => ({
  cell,
  lanternHeight: 1.45,
  light: 3.1,
  glow: 13,
  bar: [0.8, 18],
  ...overrides,
});
const FOE_LOOKS: Record<FoeType, FoeLook> = {
  soldier: foeLook([58, 60, 29, 45]),
  shield: foeLook([58, 60, 29, 45]),
  archer: foeLook([58, 64, 29, 48], { lanternHeight: 1.8 }),
  thrower: foeLook([56, 60, 28, 45], { lanternHeight: 1.25 }),
  digger: foeLook([80, 76, 40, 54]),
  sexton: foeLook([150, 150, 75, 114], { lanternHeight: 2.2, light: 5.5, glow: 22 }),
  watch: foeLook([88, 88, 44, 65], { bar: [1, 30] }),
  moth: foeLook([30, 28, 15, 15], { lanternHeight: 0, light: 1.8, glow: 9 }),
  angler: foeLook([80, 64, 40, 45]),
  golem: foeLook([112, 144, 56, 104], { light: 5, glow: 22 }),
  boss: foeLook([236, 210, 118, 168]),
};

const RIM_COLOR = halfGlow(0x504a86);
// 腹の火と、くちばしの火と、大きな影。大灯にぶつかった時は、あとどれだけひるんでいるかも。presence: 鳥の姿の濃さ 0..1
const drawBossLights = (boss: Boss, x: number, y: number, z: number, presence: number) => {
  if (presence <= 0) return;
  if (boss.lampStun) {
    const recovered = 1 - clamp01(boss.stateTime / boss.stunLength);
    view.gfx.addEffect(
      EFFECT_SHAPES.slash,
      x,
      y,
      z + 0.05,
      46,
      46,
      255,
      196,
      96,
      220,
      -Math.PI / 2 + TAU * recovered,
      TAU * recovered - 0.01,
      0,
      0.9,
      1,
      1.5,
      0.4,
    );
  }
  const belly = boss.belly;
  addLight(x + Math.cos(boss.dir) * 0.3, y + 0.5, z + 1.4, 5.5 + belly * 1.4, AMBER, 0.75 * belly * presence);
  drawGlow(x + Math.cos(boss.dir) * 0.3, y + 0.4, z + boss.bodyHeight - 0.3, 26, 0xec8a32, 60 * belly * presence);
  const beakPoint = boss.neck[8];
  if (boss.beak > 0.3) addLight(beakPoint.x, beakPoint.y, beakPoint.z, 4, AMBER, boss.beak * 0.8 * presence);
  // 跳んでいる間は、体が画面の外に出るので、真下に落ちる影で居場所がわかるようにする
  const airborne = clamp01(boss.jumpHeight / 3);
  view.gfx.addEffect(
    EFFECT_SHAPES.glow,
    x,
    y,
    PLACES.greatLamp.z + 0.03,
    34 + 26 * airborne,
    20 + 17 * airborne,
    10,
    4,
    24,
    (170 + 85 * airborne) * presence,
    0,
    0,
    0,
    0,
    1,
    1.2,
    0,
  );
};

// 大灯がともると、赤い灯が消え、元の橙の灯がともる
const isRecalled = (foe: Foe) => game.recalled > 0.5 && isTownsman(foe);
const lanternLight = (foe: Foe) =>
  isRecalled(foe) ? 1.8 * (game.recalled - 0.5) : foe.lit * (1 - Math.min(1, 2 * game.recalled));

// 額の灯。灯の高さを返す
const drawFoeLantern = (foe: Foe, x: number, y: number, z: number) => {
  const look = FOE_LOOKS[foe.type],
    light = lanternLight(foe),
    lanternZ = z + (foe.type === 'golem' ? 2.4 * (foe.rise || 0.4) + 0.3 : look.lanternHeight);
  if (foe.type === 'golem' && foe.fake) {
    addLight(x, y + 0.3, z + 1.9, 9.5, AMBER, 1.2 + Math.sin(game.time * 7) * 0.06);
    drawGlow(x, y, z + 1.5, 36, 0xec8a32, 88);
    drawGlow(x, y + 0.1, z + 1.5, 15, 0xffe2a0, 80);
    if (foe.eye) {
      addLight(x, y + 0.4, z + 1.6, 6, MAGENTA, 2.4);
      for (const eyeX of [-0.2, 0.2]) {
        drawGlow(x + eyeX, y + 0.3, z + 1.62, 9, 0xff2a6e, 240, -1, 20);
        drawDot(x + eyeX, y + 0.3, z + 1.62, 3, 0xffffff, 255, 0.6, 21);
      }
    }
  } else if (isRecalled(foe)) {
    addLight(x, y + 0.15, lanternZ, look.light, AMBER, 0.62 * light);
    drawGlow(x, y, lanternZ, look.glow, 0xec8a32, 54 * light);
  } else if (light > 0.2) {
    const strength = light > 1.5 ? 1.7 : light;
    addLight(x, y + 0.15, lanternZ, look.light, MAGENTA, strength * (foe.fly ? 0.4 : 0.62));
    drawGlow(x, y, lanternZ, look.glow, light > 1.5 ? 0xffffff : 0xff2a6e, light > 1.5 ? 130 : 54);
  }
  if (foe.type === 'angler' && !foe.alert)
    addLight(x + Math.cos(foe.dir) * 1.2, y + Math.sin(foe.dir) * 1.2, z + 1, 2, AMBER, 0.4);
  return lanternZ;
};

// 壁や屋根のむこうから追ってくる者の灯は、透けて見える
const drawFoeBehindWall = (foe: Foe, x: number, y: number, z: number, lanternZ: number) => {
  const look = lookOf(foe);
  // someone who is after you behind a wall, a roof or under a walkway: his lantern shows through
  if (
    !foe.fly &&
    foe.type !== 'boss' &&
    foe.lit > 0.2 &&
    Math.abs(z - game.player.z) < 7 &&
    Math.hypot(x - game.player.x, y - game.player.y) < 8
  ) {
    if ((look.occlusionTime = (look.occlusionTime ?? foe.seed * 0.12) - view.dt) < 0) {
      look.occlusionTime = 0.12;
      look.occluded = isOccluded(foe);
    }
    if (look.occluded) {
      const bias = clamp(1700 - (y + lanternZ) * 16, 0, 640);
      view.gfx.addEffect(EFFECT_SHAPES.glow, x, y, lanternZ, 11, 11, 255, 42, 110, 170, 0, 0, 0, 0, -1, bias, 1);
      drawDot(x - 0.09, y, lanternZ, 2, 0xffc0d4, 235, 0.6, bias);
      drawDot(x + 0.11, y, lanternZ, 2, 0xffc0d4, 235, 0.6, bias);
    }
  } else look.occluded = false;
};

// ボス以外の敵の、絵の描き方に渡す値
const poseFoe = (foe: Foe): FoePose => {
  // 今の動作がどこまで進んだか（0〜1）
  let progress = 0;
  if (foe.state === 'camp') progress = 0.82;
  else if (foe.state === 'drop') progress = 0.2;
  else if (foe.blow) {
    if (foe.state === 'wind') progress = clamp01(foe.stateTime / foe.windupTime);
    else if (foe.state === 'hit') progress = clamp01(foe.stateTime / foe.blow.active);
    else if (foe.state === 'rec') progress = clamp01(foe.stateTime / foe.blow.recovery);
  }
  return {
    dir: foe.dir,
    walkPhase: foe.stridePhase,
    moving: foe.moveAmount,
    lit: foe.flash > 0.05 && foe.type !== 'golem' ? 2 : lanternLight(foe),
    recalled: isRecalled(foe),
    phase:
      foe.state === 'camp'
        ? 'wind'
        : foe.state === 'drop'
          ? 'hit'
          : foe.state === 'wind' || foe.state === 'hit' || foe.state === 'rec'
            ? foe.state
            : null,
    progress,
    attack: foe.blow ? foe.blow.index : 0,
    stun: ['stun', 'broken', 'stag'].includes(foe.state) ? 1 : 0,
    time: game.time,
    seed: foe.seed,
    rise: foe.rise,
    fake: foe.fake,
    hide: foe.hide,
    cape: [clamp(-foe.velocityX * 0.5, -3, 3), 0],
    burying: foe.state === 'bury' ? (foe.stateTime / SCOOP_SECONDS) % 1 : -1,
    packed: foe.packed,
  };
};

export const drawFoe = (foe: Foe, blend: number) => {
  if (foe.hidden) return;
  const cellSize = FOE_LOOKS[foe.type].cell;
  const look = lookOf(foe),
    [x, y, z] = between(foe, blend);
  if (
    foe.type === 'boss'
      ? game.region ||
        x * 16 < view.left - 124 ||
        x * 16 > view.left + view.viewWidth + 124 ||
        // 高く跳んでいる間も、床の影は写るので、上の端だけは床の高さで比べる
        (y - PLACES.greatLamp.z) * 16 < view.top - 50 ||
        (y - z) * 16 > view.top + view.viewHeight + 172
      : (!foe.alert && isBeyondRock(foe)) || !isInView(x, y - z, 90) || !isShown(x, y, z)
  )
    return;
  if (foe.state === 'bait') {
    drawItemGlint(x + Math.sin(game.time * 1.6 + foe.seed * 9) * 0.12, y, z, 'spark', 1);
    view.gfx.addEffect(
      EFFECT_SHAPES.puff,
      x,
      y + 0.05,
      z + 0.12,
      15,
      7,
      58,
      64,
      98,
      200,
      foe.seed * 9,
      0,
      0.85,
      0.55,
      -1,
      1,
      0,
    );
    return;
  }
  const cell = view.puppetSheet.cell(...cellSize);
  if (!cell) return;
  const shake = game.stop > 0 && foe.flash > 0 ? (game.frame & 1 ? 1.5 : -1.5) / 16 : 0;
  if (foe.type === 'boss') PUPPETS.boss(view.puppetSheet.image, foe.pose!());
  else {
    const pose = poseFoe(foe);
    if (foe.kick > 0) {
      pose.phase = 'hit';
      pose.progress = 1 - foe.kick / 0.4;
    }
    PUPPETS[foe.type](view.puppetSheet.image, pose);
  }
  view.puppetSheet.outline(OUTLINE, (look.sky ?? 255) < 110 && foe.type !== 'boss' ? RIM_COLOR : 0);
  let opacity = 255,
    scaleX = 1,
    scaleY = 1;
  if (foe.squashTime > 0 && foe.type !== 'boss') {
    const squash = foe.squashTime / 0.12,
      amount = foe.mass > 5 ? 0.3 : 1;
    scaleX = 1 + 0.22 * squash * amount;
    scaleY = 1 - 0.16 * squash * amount;
  }
  if (foe.dead) {
    // the bird stands until it has given the fire back
    const fade = clamp01(foe.type === 'boss' ? (foe.deadTime - 0.7) / 1.9 : foe.deadTime / 0.5);
    opacity = 255 * (1 - fade);
    scaleY = 1 - 0.45 * fade;
    scaleX = 1 + 0.22 * fade;
  }
  const sky = (look.sky = look.skyFrame === game.frame >> 4 ? look.sky : skyAt(x, y, z));
  look.skyFrame = game.frame >> 4;
  view.puppetSprites.push({
    x: x + shake,
    y,
    z,
    atlasX: cell.atlasX,
    atlasY: cell.atlasY,
    width: cell.width,
    height: cell.height,
    offsetX: cell.offsetX * scaleX,
    offsetY: cell.offsetY * scaleY,
    scaleX,
    scaleY,
    alpha: opacity,
    flash: foe.flash > 0.04 ? 210 : 0,
    sky,
    flags:
      32 |
      (z - game.player.z < 1.6 && !(foe.type === 'boss' && view.isBehindBird) ? 8 : 0) |
      (foe.flash > 0.03 ? 4 : 0),
  });
  if (!foe.fly && !foe.air && foe.type !== 'boss')
    view.gfx.addEffect(
      EFFECT_SHAPES.glow,
      x,
      y + 0.06,
      z + 0.03,
      foe.radius * 26,
      foe.radius * 15,
      10,
      4,
      24,
      120,
      0,
      0,
      0,
      0,
      1,
      1.2,
      0,
    );
  else if (foe.type !== 'moth') {
    const ground = groundAt(x, y, z, 0.2);
    if (ground > PLACES.bottom)
      view.gfx.addEffect(
        EFFECT_SHAPES.glow,
        x,
        y,
        ground + 0.03,
        foe.radius * 24,
        foe.radius * 14,
        10,
        4,
        24,
        150,
        0,
        0,
        0,
        0,
        1,
        1.2,
        0,
      );
  }
  if (isBoss(foe)) {
    drawBossLights(foe, x, y, z, opacity / 255);
    return;
  }
  if (foe.dead) return;
  const lanternZ = drawFoeLantern(foe, x, y, z);
  drawFoeBehindWall(foe, x, y, z, lanternZ);
  if (foe.staggerImmunity > 0 && !foe.fly)
    view.gfx.addEffect(
      EFFECT_SHAPES.ring,
      x,
      y,
      z + 0.04,
      18,
      18,
      255,
      90,
      150,
      120,
      11,
      1.2,
      6,
      game.time * 0.7,
      1,
      1.4,
      0.4,
    );
  const [above, width] = FOE_LOOKS[foe.type].bar;
  if (foe.type === 'sexton') return; // 体力の棒は、画面の下に出る
  if (foe.type === 'golem') {
    if (foe.alert && foe.state !== 'rising') addHealthBar(x, y, z + 3.6, foe.health / foe.maxHealth, 40);
  } else if (foe.healthBarTime > 0 && foe.health < foe.maxHealth)
    addHealthBar(x, y, z + foe.height + above, foe.health / foe.maxHealth, width);
};

/** 灯を取り戻して、その場に残った墓守 */
export const drawRestingSexton = () => {
  const { x, y, z, dir, activated, freedAt } = game.objectById.sexton;
  if (!activated || !isInView(x, y - z, 120) || !isShown(x, y, z)) return;
  const look = FOE_LOOKS.sexton,
    cell = view.puppetSheet.cell(...look.cell);
  if (!cell) return;
  // 灯は、いったん消えてから、橙にともる
  const kindled = freedAt === undefined ? 1 : smoothstep(0.7, 2, game.time - freedAt),
    light = kindled * (1 + Math.sin(game.time * 7) * 0.04);
  PUPPETS.sexton(view.puppetSheet.image, {
    dir: lerpAngle(dir, Math.PI / 2, kindled),
    walkPhase: 0,
    moving: 0,
    lit: light,
    recalled: 1,
    phase: null,
    progress: 0,
    attack: 0,
    stun: 0,
    time: game.time,
    seed: 0,
    fake: 0,
    hide: 0,
    cape: [0, 0],
    burying: -1,
    packed: 0,
  });
  view.puppetSheet.outline(OUTLINE, 0);
  view.puppetSprites.push({
    x,
    y,
    z,
    atlasX: cell.atlasX,
    atlasY: cell.atlasY,
    width: cell.width,
    height: cell.height,
    offsetX: cell.offsetX,
    offsetY: cell.offsetY,
    sky: skyAt(x, y, z),
    flags: 32,
  });
  view.gfx.addEffect(EFFECT_SHAPES.glow, x, y + 0.06, z + 0.03, 20, 11, 10, 4, 24, 120, 0, 0, 0, 0, 1, 1.2, 0);
  addLight(x, y + 0.15, z + look.lanternHeight, 9, AMBER, 1.1 * light);
  drawGlow(x, y, z + look.lanternHeight, 26, 0xec8a32, 90 * light);
};

const addHealthBar = (x: number, y: number, z: number, ratio: number, width: number) => {
  view.healthBars.push({ x, y, z, ratio: Math.max(0, ratio), width });
};
