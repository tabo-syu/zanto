// The people of the town, as embers remember them. Small rigs like all the others, but in one colour of light.
// Also the bird, from the chick to the size it had when it still let itself be ridden.
import { glow, solid, glowColors, solidColors } from './pixels';
import { lerp, smoothstep } from '../../math/numbers';
import { hash } from '../../math/random';
import { PUPPETS, Rig, drawLegs, drawRobe, drawBall } from './characters';
import type { PuppetImage } from './characters';
import type { Vec3, Vec2 } from '../../math/vector';
import type { Flag } from '../../stage/types';
import type { FolkKind, ThingKind, FolkStance, BirdStance, Held } from '../../stage/memories';

/** 町の記憶に出る、人・鳥・物の絵に渡す値 */
export interface FolkPose {
  kind: FolkKind | ThingKind | 'bird';
  dir: number;
  stance: FolkStance | BirdStance;
  /** 前の姿勢。stanceBlend が 0 から 1 になるまでに、previousStance から stance へ変わる */
  previousStance: FolkStance | BirdStance;
  stanceBlend: number;
  walkPhase: number;
  moving: number;
  held: Held | null;
  lamp: number;
  lit: number;
  /** 頭にかぶった灯籠。0..1 で下りてくる */
  cap: number;
  tip?: number;
  /** 鳥の大きさ。0.2（ひな）から 1.7 */
  scale: number;
  /** 鳥の腹の中の火 */
  fire: number;
  gulpProgress: number;
  peckHeight: number;
  amount: number;
  shake: number;
  angle: number;
  wind: number;
  hue: string | null;
  /** 首に赤い襟巻きを巻いている */
  scarf: Flag;
  time: number;
  seed: number;
  /** 記憶の色ではなく、本当の色で描く */
  real?: number;
}
// tones: cloth (deep … light), skin, hair, line of the face, bright things, wood
const EMBER = {
  cloth: glowColors([0x4a1e0a, 0x7e3d10, 0xb8661e, 0xe89a3a, 0xffcf80]),
  secondCloth: glowColors([0x5a2a0c, 0x96500f, 0xd08024, 0xf6b04c, 0xffe0a0]),
  skin: glowColors([0x8a4a18, 0xc07a30, 0xf0b060, 0xffd898, 0xfff0c8]),
  hair: glowColors([0x2e1206, 0x4a1e0a, 0x6e340e, 0x94501a, 0xc07a30]),
  eye: glow(0x2e1206),
  bright: glow(0xfff6da),
  sash: glow(0xffe0a0),
  wood: glowColors([0x5a2a0c, 0x96500f, 0xd08024]),
  core: glow(0xffffff),
  dim: glowColors([0x3a1808, 0x5a2a0c, 0x7e3d10]),
};
// the one thing that keeps its own colour in a memory: the hero wears the same
const SCARF = glowColors([0xb02a34, 0xf0483a, 0xff8a5a]);
const REAL = {
  cloth: solidColors([0x5a1428, 0x8c2438, 0xc03a44, 0xe2605a, 0xffa08a]),
  secondCloth: solidColors([0x1c4a86, 0x2c6eb0, 0x4c94cc, 0x7cc4dc, 0xc0ecf0]),
  skin: solidColors([0x8a5a50, 0xb88470, 0xe8bc9c, 0xffdcbc, 0xfff0dc]),
  hair: solidColors([0x120a18, 0x1f1428, 0x34243e, 0x54405e, 0x7a6480]),
  eye: solid(0x1f1428),
  bright: solid(0xfff6da),
  sash: solid(0xffd58a),
  wood: solidColors([0x4a2c22, 0x7a4c34, 0xa87850]),
  core: glow(0xfff6da),
  dim: solidColors([0x2a2440, 0x40385c, 0x5c5478]),
};
/** 人の体つき。knot からは、髪や持ち物の印 */
interface FolkBody {
  height: number;
  hemWidth: number;
  headRadius: number;
  /** 前かがみの深さ */
  bent?: number;
  knot?: number;
  bun?: number;
  long?: number;
  alt?: number;
  bob?: number;
  hat?: number;
  bald?: number;
  band?: number;
}
const FOLK_BODIES: Record<FolkKind, FolkBody> = {
  man: { height: 1, hemWidth: 5, headRadius: 3, knot: 1 },
  woman: { height: 0.95, hemWidth: 5.4, headRadius: 3, bun: 1, long: 1, alt: 1 },
  girl: { height: 0.62, hemWidth: 4, headRadius: 2.9, bob: 1, long: 1 },
  teen: { height: 0.82, hemWidth: 4.6, headRadius: 2.9, bob: 1, long: 1 },
  keeper: { height: 1, hemWidth: 5.4, headRadius: 3, hat: 1 },
  old: { height: 0.86, hemWidth: 5, headRadius: 3, bald: 1, bent: 2 },
  watch: { height: 1.08, hemWidth: 5.4, headRadius: 3, band: 1, knot: 1 },
  sexton: { height: 1.4, hemWidth: 7.4, headRadius: 3.2, hat: 1 },
};
interface Stance {
  low?: number;
  lean?: number;
  nod?: number;
  rightHand: Vec3;
  leftHand: Vec3;
}
const STANCES = {
  // low: how far the body sinks; lean: forwards; hands as [forwards, sideways, height] of a grown-up
  stand: { rightHand: [1, 4.4, 7], leftHand: [1, -4.4, 7] },
  crouch: { low: 5, lean: 1.6, rightHand: [5.4, 1.6, 8.6], leftHand: [5.4, -1.6, 8.6] },
  sit: { low: 6.5, rightHand: [4, 3, 7.5], leftHand: [4, -3, 7.5] },
  reach: { lean: 1.4, rightHand: [8, 1, 11], leftHand: [1, -4.4, 7] },
  low: { low: 3, lean: 2.4, rightHand: [8, 1.5, 5], leftHand: [7, -1.5, 5] },
  up: { rightHand: [2.4, 2.6, 21], leftHand: [2.4, -2.6, 21] },
  wave: { rightHand: [1, 5.6, 20], leftHand: [1, -4.4, 7] },
  hold: { rightHand: [5, 1.4, 11], leftHand: [5, -1.4, 11] },
  spread: { lean: 0.6, rightHand: [2, 9.5, 14], leftHand: [2, -9.5, 14] },
  bow: { low: 1, lean: 4.4, nod: 3, rightHand: [2.4, 2.6, 6.5], leftHand: [2.4, -2.6, 6.5] },
  droop: { low: 0.6, lean: 0.8, nod: 2.2, rightHand: [0.6, 3.8, 6], leftHand: [0.6, -3.8, 6] },
  hug: { lean: 1.6, nod: 1, rightHand: [6, 3, 11], leftHand: [6, -3, 11] },
  head: { rightHand: [1.4, 3.6, 20], leftHand: [1.4, -3.6, 20] },
  push: { lean: 3, rightHand: [7, 2, 11.5], leftHand: [7, -2, 11.5] },
  guard: { low: 1, lean: 1, rightHand: [5, 2, 12], leftHand: [3, -1.6, 9] },
  swing: { low: 2, lean: 3, rightHand: [5, 2.4, 17], leftHand: [3, 0, 15] },
} satisfies Record<Exclude<FolkStance, 'dance'>, Stance>;
const stanceOf = (name: FolkPose['stance']): Stance | undefined => (STANCES as Partial<Record<string, Stance>>)[name];
const mixPoints = (from: Vec3, to: Vec3, ratio: number): Vec3 => [
  lerp(from[0], to[0], ratio),
  lerp(from[1], to[1], ratio),
  lerp(from[2], to[2], ratio),
];
PUPPETS.folk = (image, pose) => {
  const body = FOLK_BODIES[pose.kind as FolkKind],
    colors = pose.real ? REAL : EMBER,
    rig = new Rig(image, pose.dir),
    facingX = rig.cos,
    facingY = rig.sin,
    height = body.height,
    stance: Stance = stanceOf(pose.stance) || STANCES.stand,
    previousStance: Stance = stanceOf(pose.previousStance) || stance,
    blend = pose.stanceBlend ?? 1,
    blended = (key: 'low' | 'lean' | 'nod') => lerp(previousStance[key] || 0, stance[key] || 0, blend);
  const moving = pose.moving || 0,
    step = Math.abs(Math.sin(pose.walkPhase || 0));
  const low = blended('low') * height,
    lean = blended('lean') + moving * 1.2 + (body.bent || 0),
    nod = blended('nod') + (body.bent || 0) * 0.5,
    bob = moving > 0.3 ? (step > 0.7 ? 1 : 0) : Math.sin((pose.time || 0) * 2.2 + (pose.seed || 0) * 9) > 0.35 ? 1 : 0,
    isSeenFromBehind = facingY < -0.3;
  const chestX = facingX * lean * 0.8,
    chestY = facingY * lean * 0.5,
    shoulderY = Math.round(-14 * height + low + bob * (moving > 0.3 ? 1 : 0.6) + chestY),
    cloth = body.alt ? colors.secondCloth : colors.cloth;
  if (!body.long || moving > 0.3)
    drawLegs(
      image,
      rig,
      pose.walkPhase || 0,
      moving * (body.long ? 0.55 : 1),
      colors.hair,
      Math.max(1.5, 6 * height - low * 0.6),
    );
  else if (low < 3) {
    image.rect(-2, -1, 1, 1, colors.skin[2]);
    image.rect(1, -1, 1, 1, colors.skin[2]);
  }
  const rightHand = mixPoints(previousStance.rightHand, stance.rightHand, blend),
    leftHand = mixPoints(previousStance.leftHand, stance.leftHand, blend);
  const placeHand = (target: Vec3, side: number): Vec2 => {
    let [forward, right, up] = target;
    if (moving > 0.3 && (pose.stance === 'stand' || !pose.stance))
      forward += Math.sin((pose.walkPhase || 0) + (side > 0 ? Math.PI : 0)) * 3;
    if (pose.stance === 'dance') {
      const wave = Math.sin((pose.time || 0) * 5 + (side > 0 ? 0 : Math.PI));
      forward = 2;
      right = side * 6;
      up = 13 + wave * 7;
    }
    const [x, y] = rig.point(forward * (height * 0.3 + 0.7), right * (height * 0.3 + 0.7), up * height - low);
    return [x + chestX * 0.4, y + bob * 0.6];
  };
  const hands: [Vec2, Vec2] = [placeHand(rightHand, 1), placeHand(leftHand, -1)];
  const drawArm = (i: number) => {
    const side = i ? -1 : 1,
      [shoulderX, shoulderOffset] = rig.point(0, side * 2.6 * (height * 0.4 + 0.6), 0),
      [x, y] = hands[i];
    image.line(shoulderX + chestX, shoulderY + 2 + shoulderOffset * 0.5, x, y, cloth[i ? 1 : 3], 2);
    image.rect(Math.round(x), Math.round(y), 2, 2, colors.skin[3]);
  };
  const farHand = rig.point(0, 1, 0)[1] < 0 ? 0 : 1;
  const drawItem = () => drawHeld(image, colors, pose, rig, hands, shoulderY, chestX, isSeenFromBehind);
  drawArm(farHand);
  if (isSeenFromBehind) drawItem();
  const hemY = Math.round(-(body.long ? 1.4 : 2.6) * height + low * 0.5),
    hemWidth = body.hemWidth * (height * 0.35 + 0.65) + (low > 3 ? 1.2 : 0);
  drawRobe(image, 0, hemY, hemWidth, chestX, shoulderY + 1, 2.6 * (height * 0.3 + 0.7), cloth, {
    taper: 0.8,
    foldSpacing: 4,
  });
  image.row(Math.round(-hemWidth), hemY, Math.round(hemWidth * 2 + 1), cloth[4]);
  {
    const y = Math.round(lerp(shoulderY, hemY, 0.46)),
      halfWidth = Math.round(lerp(2.6, hemWidth, 0.4)) + 1;
    image.rect(Math.round(chestX * 0.6) - halfWidth, y, halfWidth * 2 + 1, height > 0.7 ? 2 : 1, colors.sash);
    if (isSeenFromBehind && body.long) image.rect(Math.round(chestX * 0.6) - 2, y - 1, 5, 4, colors.sash);
  }
  if (body.bun || body.bob || body.hat) image.row(Math.round(chestX) - 2, shoulderY + 1, 5, colors.bright);
  if (pose.scarf) drawScarf(image, chestX, shoulderY, facingX, moving, pose.time);
  // head
  const headRadius = body.headRadius,
    headX = Math.round(chestX * 1.2 + facingX * nod * 0.7),
    headY = Math.round(shoulderY - headRadius - 0.4 + nod * 0.7);
  const cap = pose.cap || 0;
  if (cap < 1) {
    drawBall(image, headX, headY, headRadius + 0.2, isSeenFromBehind ? colors.hair : colors.skin);
    if (!isSeenFromBehind) {
      const eyeOffset = Math.round(facingX * 1.6),
        eyeColor = colors.eye;
      if (Math.abs(facingX) < 0.85) {
        image.set(headX + eyeOffset - 1, headY + 1, eyeColor);
        image.set(headX + eyeOffset + 1, headY + 1, eyeColor);
      } else image.set(headX + eyeOffset, headY + 1, eyeColor);
    }
    if (body.hat) {
      for (let j = -2; j <= 2; j++) {
        const halfWidth = 7 * Math.sqrt(1 - (j / 3.1) ** 2);
        for (let i = Math.round(-halfWidth); i <= Math.round(halfWidth); i++)
          image.set(
            headX + i,
            headY - 2 + j,
            j > 0
              ? colors.secondCloth[1]
              : i < -2
                ? colors.secondCloth[4]
                : i > 3
                  ? colors.secondCloth[1]
                  : colors.secondCloth[3],
          );
      }
      for (let j = 0; j <= 5; j++) {
        const halfWidth = lerp(5.4, 0.5, j / 5);
        for (let i = Math.round(-halfWidth); i <= Math.round(halfWidth); i++)
          image.set(
            headX + i,
            headY - 3 - j,
            i < -halfWidth * 0.3
              ? colors.secondCloth[4]
              : i > halfWidth * 0.4
                ? colors.secondCloth[1]
                : colors.secondCloth[3],
          );
      }
    } else {
      if (!body.bald) {
        for (let j = -headRadius - 1; j <= (isSeenFromBehind ? headRadius - 1 : -1); j++) {
          const halfWidth = (headRadius + 0.6) * Math.sqrt(Math.max(0, 1 - (j / (headRadius + 1.2)) ** 2));
          for (let i = Math.round(-halfWidth); i <= Math.round(halfWidth); i++)
            if (isSeenFromBehind || j < -1 || Math.abs(i) > halfWidth - 1.4)
              image.set(headX + i, headY + j, i < -halfWidth * 0.4 && j < 0 ? colors.hair[3] : colors.hair[1]);
        }
      }
      if (body.knot) image.rect(headX - 1, headY - headRadius - 3, 2, 2, colors.hair[2]);
      if (body.bun) {
        drawBall(image, headX - facingX * 2.4, headY - headRadius - 0.4 + (isSeenFromBehind ? 1 : 0), 1.9, colors.hair);
        image.set(headX - Math.round(facingX * 2.4) + 1, headY - headRadius - 1, colors.bright);
      }
      if (body.bob) {
        const halfWidth = headRadius + 1;
        for (const side of [-1, 1])
          if (isSeenFromBehind || side * facingX < 0.5)
            image.column(headX + side * halfWidth, headY - 1, 4, colors.hair[2]);
        if (isSeenFromBehind) image.rect(headX - headRadius, headY + 1, headRadius * 2 + 1, 2, colors.hair[1]);
        const ribbonSide = facingX > 0.2 ? -1 : 1;
        image.rect(headX + ribbonSide * 2, headY - headRadius - 2, 2, 2, colors.bright);
        image.set(headX + ribbonSide * 4, headY - headRadius - 1, colors.bright);
      }
      if (body.band) {
        image.row(headX - headRadius, headY - 1, headRadius * 2 + 1, colors.bright);
      }
    }
  }
  if (cap > 0) {
    const y = lerp(headY - 9, headY + 3, smoothstep(0, 1, cap)),
      lit = pose.lit ?? 1,
      capHalfWidth = 5;
    for (let j = 0; j < 10; j++) {
      const ratio = (j + 0.5) / 10,
        halfWidth = capHalfWidth * (0.8 + 0.2 * Math.sin(ratio * Math.PI));
      for (let i = Math.round(-halfWidth); i < Math.round(halfWidth); i++) {
        const distance = Math.hypot(((i + 0.5) / halfWidth) * 0.9, (ratio - 0.55) * 1.8),
          brightness = lit * 1.05 - distance,
          flameColors =
            pose.hue === 'bad'
              ? [glow(0xffb0cc), glow(0xff2a6e), glow(0xa81450)]
              : [colors.core, glow(0xffd070), glow(0xec8a32)];
        image.set(
          headX + i,
          y - 10 + j,
          j % 3 === 2
            ? colors.dim[lit > 0.3 ? 2 : 1]
            : brightness > 0.45
              ? flameColors[0]
              : brightness > 0
                ? flameColors[1]
                : brightness > -0.5 && lit > 0.05
                  ? flameColors[2]
                  : colors.dim[i < 0 ? 2 : 1],
        );
      }
    }
    image.row(headX - 3, y - 11, 7, colors.dim[0]);
    image.row(headX - 3, y, 7, colors.dim[0]);
  }
  drawArm(1 - farHand);
  if (!isSeenFromBehind) drawItem();
};
// round the neck, one end down the back; it streams behind whoever walks
const drawScarf = (
  image: PuppetImage,
  chestX: number,
  shoulderY: number,
  facingX: number,
  moving: number,
  time: number,
) => {
  const back = facingX > 0 ? -1 : 1;
  let x = chestX + back * 2.5,
    y = shoulderY + 1;
  for (let i = 0; i < 6; i++) {
    const wave = Math.sin(time * 6 - i * 0.9) * (0.4 + moving * 0.8),
      nextX = x + back * lerp(0.5, 1.9, moving),
      nextY = y + lerp(1.7, 0.4, moving) + wave * 0.5;
    image.line(x, y, nextX, nextY, SCARF[i % 3 === 2 ? 0 : 1], 2);
    x = nextX;
    y = nextY;
  }
  image.rect(Math.round(chestX) - 3, shoulderY, 7, 3, SCARF[1]);
  image.row(Math.round(chestX) - 3, shoulderY, 7, SCARF[2]);
  image.row(Math.round(chestX) - 2, shoulderY + 2, 5, SCARF[0]);
};
// what the hands hold
const drawHeld = (
  image: PuppetImage,
  colors: typeof EMBER,
  pose: FolkPose,
  rig: Rig,
  hands: [Vec2, Vec2],
  shoulderY: number,
  chestX: number,
  isSeenFromBehind: boolean,
) => {
  const held = pose.held;
  if (!held) return;
  const [rightHand, leftHand] = hands,
    middle = [(rightHand[0] + leftHand[0]) / 2, (rightHand[1] + leftHand[1]) / 2],
    light = pose.lamp ?? 1;
  const drawLamp = (x: number, y: number) => {
    x = Math.round(x);
    y = Math.round(y);
    image.set(x, y, colors.wood[2]);
    image.row(x - 2, y + 1, 4, colors.dim[0]);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++)
        image.set(
          x - 2 + i,
          y + 2 + j,
          light > 0.06
            ? i > 0 && i < 3 && j < 3
              ? colors.core
              : glow(light > 0.5 ? 0xffc868 : 0xb8661e)
            : colors.dim[1],
        );
    image.row(x - 2, y + 6, 4, colors.dim[0]);
  };
  if (held === 'lamp') drawLamp(rightHand[0] + 1, rightHand[1] + 1);
  else if (held === 'lamps') {
    drawLamp(rightHand[0] + 1, rightHand[1] + 1);
    drawLamp(leftHand[0] + 1, leftHand[1] + 1);
  } else if (held === 'egg') {
    const x = Math.round(middle[0]) + 1,
      y = Math.round(middle[1]) - 1;
    image.rect(x - 1, y - 3, 3, 1, colors.core);
    image.rect(x - 2, y - 2, 5, 3, colors.core);
    image.rect(x - 1, y + 1, 3, 1, colors.skin[3]);
    image.set(x + 1, y - 1, colors.skin[3]);
  } else if (held === 'big') {
    const x = Math.round(middle[0]),
      y = Math.round(middle[1]) + 2;
    for (let j = 0; j < 9; j++) {
      const ratio = (j + 0.5) / 9,
        halfWidth = 4.6 * (0.8 + 0.2 * Math.sin(ratio * Math.PI));
      for (let i = Math.round(-halfWidth); i < Math.round(halfWidth); i++) {
        const brightness = 1.05 - Math.hypot(((i + 0.5) / halfWidth) * 0.9, (ratio - 0.55) * 1.8);
        image.set(
          x + i,
          y - 8 + j,
          j % 3 === 2
            ? colors.dim[2]
            : brightness > 0.45
              ? colors.core
              : brightness > 0
                ? glow(0xffd070)
                : glow(0xec8a32),
        );
      }
    }
    image.row(x - 3, y - 9, 7, colors.dim[0]);
    image.row(x - 3, y + 1, 7, colors.dim[0]);
  } else if (held === 'bundle') {
    const x = Math.round(chestX - rig.cos * 5),
      y = shoulderY + 4;
    drawBall(image, x, y, 3.8, colors.secondCloth);
    image.rect(x - 1, y - 5, 2, 2, colors.bright);
  } else if (held === 'yoke') {
    const y = shoulderY + 1;
    image.line(chestX - 10, y - 1, chestX + 10, y - 1, colors.wood[2], 1);
    for (const side of [-1, 1]) {
      const x = Math.round(chestX + side * 10);
      image.column(x, y, 5, colors.wood[1]);
      image.rect(x - 2, y + 5, 5, 4, colors.wood[1]);
      image.row(x - 2, y + 5, 5, light > 0.1 ? colors.core : colors.wood[2]);
    }
  } else if (held === 'scarf') {
    for (const [x, y] of hands) {
      image.line(x, y, middle[0], middle[1] + 2, SCARF[1], 3);
      image.rect(Math.round(x), Math.round(y) + 1, 2, 6, SCARF[1]);
      image.rect(Math.round(x), Math.round(y) + 7, 2, 1, SCARF[0]);
    }
    image.row(Math.round(middle[0]) - 1, Math.round(middle[1]) + 1, 3, SCARF[2]);
  } else if (held === 'cask') {
    const x = Math.round(middle[0] + 1),
      y = Math.round(middle[1]);
    image.rect(x - 3, y - 4, 7, 6, colors.wood[1]);
    image.row(x - 3, y - 4, 7, colors.wood[2]);
    image.row(x - 3, y - 1, 7, colors.dim[0]);
  } else if (held === 'snuff') {
    const [x, y] = leftHand,
      tipX = rightHand[0] + rig.cos * 7 + (Math.abs(rig.cos) < 0.3 ? 5 : 0),
      tipY = rightHand[1] - 9 * (pose.tip ?? 0.6);
    image.line(x, y, tipX, tipY, colors.wood[2], 1);
    image.rect(Math.round(tipX) - 1, Math.round(tipY), 3, 2, colors.dim[1]);
  } else if (held === 'spade') {
    const [topX, topY] = leftHand,
      length = Math.hypot(rightHand[0] - topX, rightHand[1] - topY) || 1,
      aimX = (rightHand[0] - topX) / length,
      aimY = (rightHand[1] - topY) / length,
      // 両手が重なって見える向きでは、まっすぐ立てる
      [x, y] = length < 3 ? [0, 1] : [aimX, aimY],
      neckX = rightHand[0] + x * 9,
      neckY = rightHand[1] + y * 9;
    image.line(rightHand[0] - x * 12, rightHand[1] - y * 12, neckX, neckY, colors.wood[2], 1);
    image.line(neckX, neckY, neckX + x * 5, neckY + y * 5, colors.bright, 5);
  } else if (held === 'blade') {
    const tilt = pose.tip ?? 0.7,
      side = Math.sign(rig.cos) || 1,
      x = rightHand[0],
      y = rightHand[1],
      tipX = x + side * lerp(15, 3, tilt),
      tipY = y - lerp(-1, 17, tilt);
    image.line(leftHand[0], leftHand[1], x, y, colors.wood[2], 1);
    image.line(x, y, tipX, tipY, colors.bright, 2);
  }
};
PUPPETS.memoryBird = (image, pose) => {
  const scale = pose.scale,
    colors = pose.real ? REAL : EMBER,
    facingX = Math.abs(Math.cos(pose.dir)) < 0.25 ? 0.25 * (Math.cos(pose.dir) < 0 ? -1 : 1) : Math.cos(pose.dir),
    facing = facingX < 0 ? -1 : 1,
    stance = pose.stance || 'idle',
    blend = pose.stanceBlend ?? 1,
    previousStance = pose.previousStance || 'idle',
    time = pose.time || 0;
  const amountOf = (name: BirdStance) =>
      stance === name ? (previousStance === name ? 1 : blend) : previousStance === name ? 1 - blend : 0,
    sit = amountOf('sit'),
    peck = amountOf('peck'),
    gulp = amountOf('gulp'),
    spread = amountOf('flap') + amountOf('glide') + amountOf('shield');
  const moving = pose.moving || 0,
    bob = moving > 0.3 ? Math.abs(Math.sin(pose.walkPhase || 0)) * 1.4 * scale : 0,
    legLength = lerp(7.5, 1.4, sit) * scale,
    bodyY = -legLength - 4.4 * scale - bob + (amountOf('glide') ? Math.sin(time * 9) * 0.5 : 0),
    bodyColors = [colors.hair[1], colors.hair[2], colors.cloth[1], colors.cloth[2], colors.cloth[3]];
  if (sit < 0.7 && !amountOf('glide'))
    for (const side of [-1, 1]) {
      const swing = Math.sin((pose.walkPhase || 0) + (side > 0 ? Math.PI : 0)) * moving,
        hipX = side * 1.6 * scale,
        footX = hipX + swing * 4 * scale * facing + (side > 0 ? 1 : 0),
        lift = Math.max(0, Math.cos((pose.walkPhase || 0) + (side > 0 ? Math.PI : 0))) * moving * 2 * scale;
      image.line(
        hipX,
        bodyY + 3 * scale,
        (hipX + footX) / 2 - facing * 1.2 * scale,
        bodyY + 3 * scale + legLength * 0.5,
        colors.skin[1],
        scale > 0.7 ? 2 : 1,
      );
      image.line(
        (hipX + footX) / 2 - facing * 1.2 * scale,
        bodyY + 3 * scale + legLength * 0.5,
        footX,
        -lift,
        colors.skin[1],
        scale > 0.7 ? 2 : 1,
      );
      image.row(
        Math.round(Math.min(footX, footX + facing * 2.4 * scale)),
        -lift,
        Math.max(1, Math.round(2.6 * scale)),
        colors.skin[2],
      );
    }
  // tail and flank: hanging feathers
  for (let i = 0; i < 5; i++) {
    const x = -facing * (2 + i * 1.3) * scale,
      y = bodyY - (1.6 - i * 0.5) * scale,
      length = (5 + i * 0.9 + Math.sin(time * 2 + i) * 0.4) * scale;
    image.line(x, y, x - facing * 1.6 * scale, y + length * 0.8, bodyColors[i & 1 ? 1 : 2], scale > 0.9 ? 2 : 1);
  }
  const drawWing = (side: number) => {
    const wingAngle = amountOf('glide')
      ? 0.15 + Math.sin(time * 7) * 0.06
      : amountOf('shield')
        ? 0.5
        : 0.35 + 0.55 * Math.sin(time * 17);
    for (let i = 0; i < 5; i++) {
      const length = (7 + i * 2.2) * scale * spread,
        featherAngle = -wingAngle - i * 0.13,
        x = side * (2 + i * 0.5) * scale;
      image.line(
        x,
        bodyY - 2 * scale,
        x + side * Math.cos(featherAngle) * length,
        bodyY - 2 * scale + Math.sin(featherAngle) * length + i * 0.9 * scale,
        bodyColors[2 + (i & 1)],
        scale > 0.7 ? 2 : 1,
      );
    }
  };
  if (spread > 0.05) {
    drawWing(-1);
    drawWing(1);
  }
  drawBall(image, -facing * 0.8 * scale, bodyY, 5.6 * scale, bodyColors);
  drawBall(image, facing * 2.2 * scale, bodyY - 0.8 * scale, 4.4 * scale, bodyColors);
  if (pose.fire > 0.02) {
    const radius = (1.6 + 2 * pose.fire) * scale;
    drawBall(image, facing * 1.4 * scale, bodyY + 0.6 * scale, radius + 1, [
      glow(0xec8a32),
      glow(0xec8a32),
      glow(0xffc868),
      glow(0xffc868),
      glow(0xffe8b0),
    ]);
    drawBall(image, facing * 1.4 * scale, bodyY + 0.6 * scale, radius, [
      colors.core,
      colors.core,
      colors.core,
      colors.core,
      colors.core,
    ]);
  }
  // neck and head
  const neckBase = [facing * 4.6 * scale, bodyY - 3 * scale];
  let head = [facing * 7.4 * scale, bodyY - 11.5 * scale + Math.sin(time * 1.7) * 0.5 * scale];
  const moveHead = (target: Vec2, weight: number) => {
    head = [lerp(head[0], target[0], weight), lerp(head[1], target[1], weight)];
  };
  moveHead([facing * 5 * scale, bodyY - 3.4 * scale], sit);
  moveHead(
    [facing * 11 * scale, -1.6 * scale - (pose.peckHeight || 0)],
    peck * (0.72 + 0.28 * Math.max(0, Math.sin(time * 11))),
  );
  moveHead([facing * 5.6 * scale, bodyY - 14 * scale], gulp);
  if (amountOf('shield')) moveHead([facing * 8.6 * scale, bodyY - 8 * scale], amountOf('shield'));
  if (amountOf('glide')) moveHead([facing * 11 * scale, bodyY - 6 * scale], amountOf('glide'));
  const bend = [
    lerp(neckBase[0], head[0], 0.5) + facing * (peck > 0.3 ? 2.6 : -1.2) * scale,
    Math.min(neckBase[1], head[1]) - (peck > 0.3 ? 1.5 : -3) * scale,
  ];
  let previous = neckBase;
  for (let i = 1; i <= 6; i++) {
    const ratio = i / 6,
      baseWeight = (1 - ratio) ** 2,
      bendWeight = 2 * ratio * (1 - ratio),
      headWeight = ratio * ratio,
      point = [
        neckBase[0] * baseWeight + bend[0] * bendWeight + head[0] * headWeight,
        neckBase[1] * baseWeight + bend[1] * bendWeight + head[1] * headWeight,
      ];
    image.line(
      previous[0],
      previous[1],
      point[0],
      point[1],
      pose.fire > 0.02 && gulp > 0.2 && Math.abs(ratio - (1 - (pose.gulpProgress ?? 1))) < 0.22
        ? colors.core
        : colors.skin[1],
      Math.max(1, Math.round((3.4 - 1.6 * ratio) * scale)),
    );
    previous = point;
  }
  drawBall(image, head[0], head[1], Math.max(1, 1.9 * scale), colors.skin);
  image.line(
    head[0] + facing * 1.4 * scale,
    head[1] + 0.3 * scale,
    head[0] + facing * 4.2 * scale,
    head[1] + 1 * scale + (gulp > 0.3 ? -2 * scale : 0),
    colors.bright,
    scale > 0.9 ? 2 : 1,
  );
  if (scale > 0.5) {
    image.polygon(
      [
        head[0] - facing * 1.8 * scale,
        head[1] - 1 * scale,
        head[0] + facing * 1.6 * scale,
        head[1] - 1 * scale,
        head[0] - facing * 0.2 * scale,
        head[1] - 4.4 * scale,
      ],
      colors.bright,
    );
  }
  image.set(head[0] + facing * 0.6 * scale, head[1] - 0.3 * scale, colors.eye);
  if (scale > 0.9)
    image.line(
      head[0] - facing * 0.4 * scale,
      head[1] + 2 * scale,
      head[0] - facing * 0.6 * scale,
      head[1] + 4 * scale,
      colors.cloth[3],
      1,
    );
};
// things that stand about
PUPPETS.memoryThing = (image, pose) => {
  const colors = pose.real ? REAL : EMBER,
    light = pose.lamp ?? 1,
    time = pose.time || 0;
  const drawFlame = (x: number, y: number, radius: number) => {
    if (radius < 0.4) return;
    for (let j = 0; j < radius * 2.6; j++) {
      const ratio = j / (radius * 2.6),
        halfWidth = radius * Math.sqrt(1 - ratio) * (0.75 + 0.25 * Math.sin(time * 13 + j * 1.3)),
        drift = Math.sin(time * 9 + j * 0.7) * ratio * radius * 0.5 + (pose.wind || 0) * ratio * ratio * radius * 2;
      for (let i = Math.round(-halfWidth); i <= Math.round(halfWidth); i++)
        image.set(
          x + i + drift,
          y - j,
          Math.abs(i) < halfWidth * 0.45 && ratio < 0.6 ? colors.core : ratio < 0.75 ? glow(0xffd070) : glow(0xec8a32),
        );
    }
  };
  if (pose.kind === 'nest') {
    for (let i = -5; i <= 5; i++) {
      image.set(i, -1 - (Math.abs(i) > 3 ? 1 : 0), colors.wood[1]);
      image.set(i, 0, colors.wood[hash(i, 3) < 0.5 ? 1 : 2]);
    }
    if (pose.amount) {
      image.rect(-1, -5, 3, 1, colors.core);
      image.rect(-2, -4, 5, 3, colors.core);
      image.set(1, -3, colors.skin[3]);
    }
  } else if (pose.kind === 'egg') {
    const shakeOffset = Math.round(Math.sin(time * 30) * (pose.shake || 0) * 1.4);
    image.rect(-1 + shakeOffset, -5, 3, 1, colors.core);
    image.rect(-2 + shakeOffset, -4, 5, 3, colors.core);
    image.rect(-1 + shakeOffset, -1, 3, 1, colors.skin[3]);
    image.set(1 + shakeOffset, -3, colors.skin[3]);
    if (pose.amount) {
      image.set(shakeOffset, -4, colors.eye);
      image.set(1 + shakeOffset, -3, colors.eye);
      image.set(shakeOffset, -2, colors.eye);
    }
  } else if (pose.kind === 'shell') {
    image.rect(-3, -1, 3, 1, colors.bright);
    image.set(-3, -2, colors.bright);
    image.set(1, 0, colors.bright);
    image.rect(2, -1, 2, 1, colors.bright);
    image.set(4, -2, colors.bright);
  } else if (pose.kind === 'floorlamp') {
    image.row(-3, -8, 6, colors.dim[0]);
    image.rect(-3, -7, 6, 6, light > 0.06 ? glow(light > 0.5 ? 0xffc868 : 0xb8661e) : colors.dim[1]);
    if (light > 0.06) image.rect(-2, -6, 4, 4, colors.core);
    image.row(-3, -1, 6, colors.dim[0]);
    image.set(0, -9, colors.wood[2]);
  } else if (pose.kind === 'post') {
    image.column(0, -19, 19, colors.wood[1]);
    image.row(-2, 0, 5, colors.wood[0]);
    image.row(-3, -26, 7, colors.dim[0]);
    image.rect(-3, -25, 7, 6, light > 0.06 ? glow(light > 0.5 ? 0xffc868 : 0xb8661e) : colors.dim[1]);
    if (light > 0.06) image.rect(-2, -24, 5, 4, colors.core);
    image.row(-3, -19, 7, colors.dim[0]);
  } else if (pose.kind === 'bowl') {
    image.polygon([-9, -8, 10, -8, 6, -3, -5, -3], colors.wood[1]);
    image.row(-9, -8, 19, colors.wood[2]);
    image.rect(-3, -3, 7, 3, colors.wood[0]);
    drawFlame(0, -9, 6.5 * light);
  } else if (pose.kind === 'crank') {
    const radius = 8;
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * 6.283;
      image.set(Math.cos(angle) * radius, -12 + Math.sin(angle) * radius, colors.wood[2]);
      image.set(Math.cos(angle) * (radius - 1), -12 + Math.sin(angle) * (radius - 1), colors.wood[1]);
    }
    for (let i = 0; i < 4; i++) {
      const angle = pose.angle + (i * Math.PI) / 2;
      image.line(0, -12, Math.cos(angle) * (radius + 2.4), -12 + Math.sin(angle) * (radius + 2.4), colors.wood[2], 1);
      image.rect(Math.cos(angle) * (radius + 2.4) - 1, -13 + Math.sin(angle) * (radius + 2.4), 2, 2, colors.bright);
    }
    image.rect(-1, -4, 3, 4, colors.wood[0]);
  } else if (pose.kind === 'vat') {
    image.rect(-6, -9, 13, 9, colors.wood[1]);
    image.row(-6, -9, 13, light > 0.1 ? colors.core : colors.wood[2]);
    image.row(-5, -10, 11, colors.wood[2]);
    image.row(-6, -5, 13, colors.dim[0]);
    image.row(-6, -1, 13, colors.dim[0]);
    if (pose.amount)
      for (let j = 0; j < 9; j++) image.set(pose.amount + Math.sin(time * 20 + j) * 0.4, -18 + j, colors.core);
  } else if (pose.kind === 'boat') {
    image.polygon([-19, -7, 21, -7, 14, 0, -12, 0], colors.wood[1]);
    image.row(-19, -7, 40, colors.wood[2]);
    image.row(-16, -4, 32, colors.dim[0]);
    image.line(19, -8, 23, -15, colors.wood[2], 1);
  } else if (pose.kind === 'flame') drawFlame(0, 0, 5 * light);
  else if (pose.kind === 'grave') {
    // 石灯籠。amount は、かかった土の量
    image.rect(-5, -3, 11, 3, colors.wood[0]);
    image.rect(-2, -11, 5, 8, colors.wood[1]);
    image.rect(-5, -13, 11, 2, colors.wood[1]);
    image.rect(-4, -20, 9, 7, colors.wood[0]);
    image.rect(-2, -19, 5, 5, light > 0.06 ? glow(light > 0.5 ? 0xffc868 : 0xb8661e) : colors.dim[0]);
    if (light > 0.3) image.rect(-1, -18, 3, 3, colors.core);
    image.polygon([-8, -20, 8, -20, 4, -24, -4, -24], colors.wood[1]);
    image.row(-4, -24, 9, colors.wood[2]);
    const covered = (pose.amount || 0) * 6;
    for (let j = 0; j < covered; j++) {
      const half = 5 + (covered - j) * 0.45;
      for (let i = Math.round(-half); i <= half; i++) image.set(i, -j, colors.dim[hash(i, j) < 0.5 ? 1 : 2]);
    }
  }
};
export const isFolk = (kind: string): kind is FolkKind => kind in FOLK_BODIES;
