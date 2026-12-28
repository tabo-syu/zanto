// 敵の攻撃が出た瞬間の見た目。何で打ったかと、どれだけ重いかで変える。どれも、実際に当たる範囲の端まで届く
import { clamp01, easeOut, lerp, TAU } from '../../math/numbers';
import { hash } from '../../math/random';
import { drawDot, drawGlow, drawStruckGround, struckGroundAt } from './brushes';
import { addLight, AMBER } from './lights';
import { EFFECT_SHAPES } from '../webgl/shaders';
import type { Foe } from '../../rules/foes/foe';
import type { Gfx } from '../webgl/renderer';
import type { EffectOfKind, ImpactWeapon, StrikeWeapon } from '../../rules/types';
import type { Vec3 } from '../../math/vector';

/**
 * 横払いと突きの見た目。crest: 刃の光る弧の太さ（半径に対する割合。0 なら描かない）、wind: 風の筋の多さ 0..9、
 * dust: 巻き上げるほこりの大きさ（ドットの数。0 なら舞わない）
 */
interface StrikeLook {
  color: Vec3;
  crest: number;
  wind: number;
  dust: number;
}
/** 床から立つほこりの色 */
export const FLOOR_DUST: Vec3 = [190, 170, 184];
const STEEL_WIND: Vec3 = [214, 206, 232],
  STONE_DUST: Vec3 = [196, 180, 178],
  GRAVE_SOIL: Vec3 = [122, 98, 122];
const STRIKE_LOOKS: Record<StrikeWeapon, StrikeLook> = {
  // 軽い刃は、細い弧だけ
  sword: { color: [255, 120, 150], crest: 0.24, wind: 0, dust: 0 },
  spear: { color: STEEL_WIND, crest: 0, wind: 3, dust: 0 },
  // 体当たりと蹴りには刃がないので、足もとのほこりだけ
  shove: { color: FLOOR_DUST, crest: 0, wind: 0, dust: 9 },
  // 夜番の大きい刀は、太い弧と、風の筋
  greatsword: { color: [255, 84, 124], crest: 0.36, wind: 5, dust: 5 },
  // 鋤は、広い鉄の刃が風を切り、足もとの土を引きずる
  spade: { color: [255, 96, 130], crest: 0.3, wind: 5, dust: 8 },
  // 土は、かたまりのまま飛ぶ
  soil: { color: GRAVE_SOIL, crest: 0, wind: 0, dust: 16 },
  // 石の腕は、光らずに、砂ぼこりを引きずる
  stoneArm: { color: STONE_DUST, crest: 0, wind: 6, dust: 14 },
  claw: { color: [226, 206, 255], crest: 0.1, wind: 0, dust: 6 },
  wing: { color: [214, 200, 250], crest: 0, wind: 7, dust: 8 },
  beak: { color: STEEL_WIND, crest: 0, wind: 2, dust: 5 },
};

/** ほこりのかたまり 1 つ。床の高さに合わせて置き、上がりながら薄れる */
export const drawDustPuff = (
  gfx: Gfx,
  x: number,
  y: number,
  z: number,
  size: number,
  color: Vec3,
  age: number,
  rise: number,
  seed: number,
) => {
  if (age <= 0 || age >= 1) return;
  const ground = struckGroundAt(x, y, z);
  if (ground === null) return;
  const grown = size * (0.5 + 0.5 * easeOut(age)),
    shade = 0.78 + 0.26 * hash(seed, 21);
  gfx.addEffect(
    EFFECT_SHAPES.puff,
    x,
    y,
    ground + 0.12 + rise * easeOut(age),
    grown,
    grown * 0.82,
    color[0] * shade,
    color[1] * shade,
    color[2] * shade,
    225,
    seed * 3.1,
    seed + age * 1.6,
    1.02 - age * age * 0.7,
    1 - age * age,
    -1,
    3,
    0,
  );
};

/** 突きが当たる幅の半分（0.45 マス）を、ドットの数で表した値 */
const STAB_HALF_WIDTH = 7;
/** 走った道に立つほこりの間（マスの数） */
const DUST_SPACING = 0.6;
const drawStab = (gfx: Gfx, effect: EffectOfKind<'eslash'>, progress: number) => {
  const { source, dir } = effect,
    look = STRIKE_LOOKS[effect.weapon],
    [startX, startY] = effect.from ?? [source.x, source.y],
    length = Math.hypot(source.x - startX, source.y - startY) + effect.radius * easeOut(clamp01(progress * 4));
  drawStruckGround(
    EFFECT_SHAPES.thrust,
    startX,
    startY,
    source.z,
    length,
    look.color,
    240,
    dir,
    length * 16,
    STAB_HALF_WIDTH,
    look.wind + Math.min(0.99, clamp01((progress - 0.3) / 0.7)),
  );
  if (!look.dust) return;
  // 大きい刀は、走った道の全部で、くちばしは、刺さった所だけでほこりが立つ
  const count = effect.from ? Math.floor(length / DUST_SPACING) : 4;
  for (let i = 0; i < count; i++) {
    const distance = effect.from ? (i + 0.5) * DUST_SPACING : effect.radius * 0.94,
      aside = (hash(i, 3) - 0.5) * 0.7,
      delay = 0.02 * distance;
    drawDustPuff(
      gfx,
      startX + Math.cos(dir) * distance - Math.sin(dir) * aside,
      startY + Math.sin(dir) * distance + Math.cos(dir) * aside,
      source.z,
      look.dust * (0.7 + 0.6 * hash(i, 7)),
      FLOOR_DUST,
      (effect.age - delay) / (effect.life - delay),
      0.3,
      i + 1,
    );
  }
};

// 翼で払うと、抜けた羽根が、風に乗って外へ飛ぶ
const drawTornFeathers = (source: Foe, radius: number, head: number, side: number, progress: number) => {
  for (let i = 0; i < 14; i++) {
    const angle = head - side * (0.2 + 5 * hash(i, 1)) * (1 - 0.3 * progress),
      distance = radius * (0.45 + 0.5 * hash(i, 2)) * (0.75 + 0.25 * easeOut(progress)),
      height = 0.25 + 0.9 * hash(i, 3) * (1 - progress * progress);
    for (let piece = 0; piece < 4; piece++)
      drawDot(
        source.x + Math.cos(angle - side * piece * 0.05) * distance,
        source.y + Math.sin(angle - side * piece * 0.05) * distance,
        source.z + height,
        piece === 1 || piece === 2 ? 2 : 1,
        i & 1 ? 0x3a2a72 : 0x6a4cb4,
        255 * (1 - progress ** 3),
        0,
        5,
      );
  }
};

/** 横払いの跡が、端から端まで届く時間。当たりは出た瞬間に決まるので、長く残る攻撃でも遅らせない */
const SWING_SECONDS = 0.13;
export const drawFoeSlash = (gfx: Gfx, effect: EffectOfKind<'eslash'>, progress: number) => {
  if (effect.half === 0) return drawStab(gfx, effect, progress);
  const { source, side, half, radius } = effect,
    look = STRIKE_LOOKS[effect.weapon],
    startAngle = effect.dir - side * half,
    swung = easeOut(clamp01(effect.age / SWING_SECONDS)),
    sweep = side * 2 * half * swung,
    head = startAngle + sweep,
    faded = clamp01((progress - 0.3) / 0.7);
  if (effect.weapon !== 'shove')
    drawStruckGround(
      EFFECT_SHAPES.sweep,
      source.x,
      source.y,
      source.z,
      radius,
      look.color,
      235,
      head,
      sweep,
      // 刃のある攻撃だけ、届いた端に細い線が残る
      look.wind + (look.crest ? 10 : 0) + Math.min(0.99, faded),
      radius * 16,
    );
  if (look.crest && progress < 0.7)
    // 爪は 3 本の細い弧、刃は 1 本
    for (const reach of effect.weapon === 'claw' ? [1, 0.84, 0.68] : [1])
      gfx.addEffect(
        EFFECT_SHAPES.slash,
        source.x,
        source.y,
        source.z + 0.1,
        radius * reach * 16 + 1,
        radius * reach * 16 + 1,
        ...look.color,
        250,
        head,
        side * Math.min(2.6, Math.abs(sweep) + 0.1),
        Math.max(0, progress * 1.7 - 0.4),
        1 - look.crest / reach,
        1,
        6,
        0.25,
      );
  if (effect.weapon === 'wing') drawTornFeathers(source, radius, head, side, progress);
  if (!look.dust) return;
  const count = Math.ceil(half * radius * (look.dust > 8 ? 7 : 1.7));
  for (let i = 0; i < count; i++) {
    const order = (i + 0.5) / count;
    // 腕が通った所から順に舞う
    if (order > swung) continue;
    const angle = startAngle + side * 2 * half * order,
      size = look.dust * (0.65 + 0.6 * hash(i, 9)),
      distance = Math.max(0.3, radius * (1 - 0.3 * hash(i, 5) ** 2) - size / 36) * (0.86 + 0.14 * easeOut(progress));
    drawDustPuff(
      gfx,
      source.x + Math.cos(angle) * distance,
      source.y + Math.sin(angle) * distance,
      source.z,
      size,
      effect.weapon === 'soil' ? GRAVE_SOIL : look.dust > 10 ? STONE_DUST : FLOOR_DUST,
      (effect.age - order * SWING_SECONDS) / (effect.life - order * SWING_SECONDS),
      look.dust * 0.045,
      i + 1,
    );
  }
};

/** 真下へ打つ攻撃の見た目。front: 床を走る衝撃波の太さ（0 なら描かない）、cracks: 床にひびが入る、dust: ほこりの大きさ */
interface ImpactLook {
  color: Vec3;
  front: number;
  cracks: boolean;
  dust: number;
  dustColor: Vec3;
}
const IMPACT_LOOKS: Record<ImpactWeapon, ImpactLook> = {
  stoneFist: { color: STONE_DUST, front: 5, cracks: true, dust: 15, dustColor: STONE_DUST },
  birdBody: { color: [206, 186, 214], front: 6, cracks: true, dust: 12, dustColor: FLOOR_DUST },
  // 鋤は、床に割れ目を入れて、土をはね上げる
  spade: { color: STEEL_WIND, front: 3, cracks: true, dust: 11, dustColor: GRAVE_SOIL },
  // 投げられた石灯籠
  lantern: { color: STONE_DUST, front: 5, cracks: false, dust: 14, dustColor: STONE_DUST },
  // 人が飛び降りただけでは、床は割れない
  body: { color: FLOOR_DUST, front: 0, cracks: false, dust: 9, dustColor: FLOOR_DUST },
  fire: { color: [255, 150, 70], front: 4, cracks: false, dust: 10, dustColor: [92, 68, 104] },
};

export const drawImpact = (gfx: Gfx, effect: EffectOfKind<'impact'>, progress: number) => {
  const { x, y, z, radius } = effect,
    look = IMPACT_LOOKS[effect.weapon];
  if (look.front)
    drawStruckGround(
      EFFECT_SHAPES.shock,
      x,
      y,
      z,
      radius,
      look.color,
      245,
      radius * 16 * easeOut(clamp01(effect.age / 0.14)),
      look.cracks ? 0.1 + hash(Math.floor(x * 7), Math.floor(y * 7)) * 0.9 : 0,
      look.front + Math.min(0.99, progress),
      radius * 16,
    );
  if (effect.weapon === 'fire') {
    drawGlow(x, y, z + 0.1, radius * 22, 0xff9a3c, 170 * (1 - progress));
    addLight(x, y, z + 0.6, radius * 3, AMBER, 1 - progress);
  }
  const spread = easeOut(clamp01(effect.age / 0.24));
  // 端に並ぶ輪と、内側に散る分
  for (const [share, rows] of [
    [1, look.dust > 10 ? 9 : 8],
    [0.55, look.dust > 10 ? 4 : 0],
  ]) {
    const count = Math.round(radius * rows);
    for (let i = 0; i < count; i++) {
      const seed = i + share * 40,
        size = look.dust * (0.6 + 0.6 * hash(seed, 9)),
        angle = ((i + 0.7 * hash(seed, 2)) / count) * TAU,
        distance = Math.max(0.2, radius * share - size / 32) * lerp(0.25, 1, spread) * (0.9 + 0.1 * hash(seed, 5));
      drawDustPuff(
        gfx,
        x + Math.cos(angle) * distance,
        y + Math.sin(angle) * distance,
        z,
        size,
        look.dustColor,
        progress * (0.8 + 0.5 * hash(seed, 13)),
        look.dust * (share < 1 ? 0.075 : 0.045),
        seed,
      );
    }
  }
};
