// 墓の者の絵。鋤を持つ墓掘りと、石灯籠を背負った大きな墓守
import { glow, solid, solidColors } from './pixels';
import { clamp, clamp01, easeOut, lerp } from '../../math/numbers';
import {
  PUPPETS,
  Rig,
  STEEL,
  drawFace,
  drawLantern,
  drawLegs,
  drawMantle,
  drawRobe,
  droopOf,
  type FoePose,
  type PuppetImage,
} from './characters';
import type { Vec2 } from '../../math/vector';

const CLOTH = solidColors([0x17131f, 0x2a2331, 0x413645, 0x5d4d59, 0x84707a]),
  STRAW = solidColors([0x2b2130, 0x4a3a3e, 0x6b5648, 0x8f7758, 0xb59a72]),
  ROCK = solidColors([0x2a253e, 0x4a4564, 0x6b6686, 0x8c87a4, 0xb6b0c6]),
  SHAFT = solidColors([0x6d4a3a, 0x9a6c50]),
  BLADE_WOOD = solidColors([0x6d4a3a, 0x8a6450]);

/** 鋤の構え方。hand: 持つ手の場所、aim: 刃の先の向き（どちらも画面の上の点） */
interface SpadeHold {
  hand: Vec2;
  aim: Vec2;
  /** 手から刃の付け根までと、手から柄の端まで */
  reach: number;
  butt: number;
  depth: number;
}
/** 体の大きさに合わせた、鋤の寸法 */
interface SpadeSize {
  /** 手の高さと、体の中心から手までの広さ */
  height: number;
  aside: number;
  shaft: number;
  blade: number;
  bladeHalfWidth: number;
}
const DIGGER_SPADE: SpadeSize = { height: 11, aside: 7, shaft: 19, blade: 8, bladeHalfWidth: 3 },
  SEXTON_SPADE: SpadeSize = { height: 22, aside: 15, shaft: 42, blade: 17, bladeHalfWidth: 6 };

/** 振り下ろし。墓守には、退きながら振り下ろす技もある */
const isChop = (pose: FoePose) => pose.attack === 0 || pose.attack === 5;
// 鋤を、体のまわりのどこへ、どの向きに構えるか
const holdSpade = (pose: FoePose, rig: Rig, chest: Vec2, size: SpadeSize): SpadeHold => {
  const { height, aside, shaft } = size,
    { phase, progress } = pose,
    raised = phase === 'wind' ? easeOut(clamp01(progress * 1.8)) : 0;
  // 刃を下にして、体の横に立てる
  const upright: SpadeHold = {
    hand: [chest[0] + aside * (rig.sin < -0.5 ? -1 : 1), chest[1] - height * 1.35],
    aim: [0.04, 1],
    reach: shaft * 0.3,
    butt: shaft * 0.66,
    depth: rig.sin * 8 + 6,
  };
  // 体のまわりの向き angle へ、水平に突き出す。lift: 刃先を上げる高さ
  const extended = (angle: number, lift: number): SpadeHold => ({
    hand: [chest[0] + Math.cos(angle) * aside * 0.6, chest[1] + Math.sin(angle) * aside * 0.4 - height],
    aim: [Math.cos(angle), Math.sin(angle) * 0.8 + lift],
    reach: shaft * 0.52,
    butt: shaft * 0.45,
    depth: Math.sin(angle) * 9 + 3,
  });
  // すくってから、前へ放る
  const scooping = (thrown: number) => extended(pose.dir, lerp(0.95, -0.7, thrown));
  if (pose.burying >= 0) return scooping(clamp01((pose.burying - 0.62) * 5) * (1 - clamp01((pose.burying - 0.9) * 10)));
  if (!phase || pose.stun || pose.attack === 4) return upright;
  if (pose.attack === 3) return scooping(phase === 'hit' ? 1 : phase === 'rec' ? 1 - clamp01(progress * 1.5) : 0);
  if (isChop(pose)) {
    if (phase === 'wind')
      return {
        hand: [chest[0] + lerp(aside, rig.cos * aside * 0.5, raised), chest[1] - lerp(height, height * 1.8, raised)],
        aim: [0.25 * (rig.cos || 1), -1],
        reach: shaft * 0.7,
        butt: shaft * 0.38,
        depth: 12,
      };
    // 刃が床に刺さったまま、抜けるまで動かない
    return { ...extended(pose.dir, 0.55), reach: shaft * 0.42, butt: shaft * 0.62 };
  }
  // 突き。柄を引いてから、まっすぐ突き出す
  if (pose.attack === 6) {
    const pulled = phase === 'wind' ? raised : phase === 'hit' ? 1 - easeOut(clamp01(progress * 2.5)) : 0,
      hold = extended(pose.dir, -0.05);
    return { ...hold, reach: shaft * lerp(0.7, 0.1, pulled), butt: shaft * lerp(0.28, 0.88, pulled) };
  }
  // 横払い。2 回目は、逆から返す
  const side = pose.attack === 2 ? -1 : 1,
    from = side * 2.2,
    to = side * -1.7;
  if (phase === 'wind') return extended(pose.dir + from * raised, -0.05);
  if (phase === 'hit') return extended(pose.dir + lerp(from, to, easeOut(progress)), 0.1);
  return extended(pose.dir + to, 0.1 + 0.5 * progress);
};

const drawSpade = (image: PuppetImage, { hand, aim, reach, butt }: SpadeHold, size: SpadeSize, isHot: boolean) => {
  const length = Math.hypot(...aim),
    aimX = aim[0] / length,
    aimY = aim[1] / length,
    neck = [hand[0] + aimX * reach, hand[1] + aimY * reach],
    thickness = size.blade > 10 ? 3 : 2;
  image.line(hand[0] - aimX * butt, hand[1] - aimY * butt, neck[0], neck[1], SHAFT[0], thickness);
  image.line(hand[0] - aimX * butt, hand[1] - aimY * butt, neck[0], neck[1], SHAFT[1], 1);
  // 木の刃に、鉄の縁を付けた鋤
  const { blade, bladeHalfWidth: half } = size,
    rim = blade * 0.35;
  for (let along = 0; along <= blade; along += 0.5)
    for (let across = -half; across <= half; across += 0.5) {
      const narrowing = along > blade - 4 ? (along - blade + 4) * 0.9 : along < 2 ? 2 - along : 0;
      if (Math.abs(across) > half - narrowing) continue;
      const isIron = along > blade - rim || Math.abs(across) > half - half * 0.25,
        side = across < 0 ? 1 : 0;
      image.set(
        Math.round(neck[0] + aimX * along - aimY * across),
        Math.round(neck[1] + aimY * along + aimX * across),
        isHot ? glow(0xffffff) : isIron ? STEEL[2 + side] : BLADE_WOOD[side],
      );
    }
};
const isStriking = (pose: FoePose) => pose.phase === 'wind' && pose.attack !== 4 && pose.progress > 0.74;

// 体の傾き。構えで後ろへ引き、打つ時に前へ出る
const leanOf = (pose: FoePose, back: number, forward: number) => {
  if (pose.burying >= 0) return forward * 0.6;
  if (pose.phase === 'wind') return -back * clamp01(pose.progress * 2);
  if (pose.phase === 'hit') return forward;
  if (pose.phase === 'rec')
    return forward * (isChop(pose) ? 1 - clamp01(pose.progress * 1.6 - 0.6) : 1 - pose.progress);
  return pose.stun ? -back : pose.moving * 1.5;
};

PUPPETS.digger = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    lean = leanOf(pose, 2.4, 5),
    bob = pose.moving > 0.1 && Math.abs(Math.sin(pose.walkPhase)) > 0.5 ? 1 : 0,
    chestX = rig.cos * lean,
    chestY = rig.sin * lean * 0.5;
  drawLegs(image, rig, pose.walkPhase, pose.moving, [CLOTH[0], CLOTH[1], CLOTH[2]], 7, 3);
  drawRobe(image, 0, -3, 6.4, chestX, -16 + bob, 3.6, CLOTH, {
    isRagged: 1,
    seed: (pose.seed * 9) | 0,
    foldSpacing: 4,
  });
  // わらの蓑
  drawMantle(image, chestX, -17 + bob, 4, 9, 11, STRAW, (pose.seed * 40) | 0);
  const hold = holdSpade(pose, rig, [chestX, chestY + bob], DIGGER_SPADE);
  rig.add(hold.depth, () => {
    image.line(chestX, -13, hold.hand[0], hold.hand[1], CLOTH[3], 2);
    drawSpade(image, hold, DIGGER_SPADE, isStriking(pose));
  });
  const droop = droopOf(pose);
  rig.add(6, () => {
    const headX = Math.round(chestX * 1.3 + rig.cos * 3 * droop),
      headY = Math.round(-15 + bob + chestY + 2.4 * droop);
    drawLantern(image, headX, headY, 13, 11, pose.lit, { isRound: 1, recalled: pose.recalled });
    // 手ぬぐいを巻いている
    image.row(headX - 6, headY - 9, 12, solid(0x8b8096));
    image.row(headX - 5, headY - 10, 10, solid(0xb9aec0));
    image.rect(headX + (rig.cos > 0 ? -8 : 6), headY - 9, 2, 3, solid(0x8b8096));
    drawFace(image, headX, headY - 4, rig.cos, rig.sin, 11);
  });
  rig.draw();
};

// 背負子と、まだ載っている石灯籠の火袋
const drawPack = (image: PuppetImage, x: number, count: number) => {
  for (const side of [-6, 6]) image.line(x + side, -16, x + side, -32 - count * 13, SHAFT[0], 2);
  for (let i = 0; i <= count; i++) image.row(x - 7, -30 - i * 15, 15, SHAFT[1]);
  for (let i = 0; i < count; i++) drawPackedLantern(image, x + [0, -1, 1][i], -31 - i * 15);
};
const drawPackedLantern = (image: PuppetImage, x: number, y: number) => {
  image.rect(x - 6, y - 8, 13, 8, ROCK[1]);
  image.column(x - 6, y - 8, 8, ROCK[3]);
  image.column(x - 5, y - 8, 8, ROCK[2]);
  image.rect(x - 2, y - 7, 5, 6, solid(0x14101f));
  image.row(x - 7, y - 1, 15, ROCK[2]);
  image.row(x - 7, y, 15, ROCK[0]);
  image.polygon([x - 10, y - 8, x + 10, y - 8, x + 6, y - 13, x - 6, y - 13], ROCK[2]);
  image.row(x - 9, y - 9, 18, ROCK[1]);
  image.row(x - 8, y - 10, 16, ROCK[3]);
  image.row(x - 5, y - 13, 11, ROCK[4]);
  image.rect(x - 1, y - 15, 3, 2, ROCK[3]);
};

// 肩にかけた、大きなわらの蓑
const drawStrawCape = (image: PuppetImage, x: number, top: number) => {
  for (let j = 0; j < 20; j++) {
    const half = 8 + Math.sqrt(j / 19) * 9;
    for (let i = Math.round(-half); i <= half; i++) {
      if (j > 13 && ((i * 5 + 40) % 7) / 7 < (j - 13) * 0.16) continue;
      const side = i / half,
        shade = (side < -0.5 ? 4 : side < 0.1 ? 3 : side < 0.6 ? 2 : 1) - ((i + 60) % 3 === 0 ? 1 : 0);
      image.set(x + i, top + j, STRAW[clamp(shade, 0, 4)]);
    }
  }
  image.row(x - 9, top, 19, STRAW[4]);
};

PUPPETS.sexton = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    lean = leanOf(pose, 3.5, 7.5),
    chestX = Math.round(rig.cos * lean),
    chestY = rig.sin * lean * 0.5,
    breath = pose.phase || pose.moving > 0.1 ? 0 : Math.sin(pose.time * 1.8) > 0 ? 1 : 0,
    // 投げる時は、背から 1 つ下ろして、頭の上へ持ち上げる
    isHurling = pose.attack === 4 && pose.phase === 'wind',
    packed = pose.packed - (isHurling ? 1 : 0),
    backX = Math.round(-rig.cos * 8 + chestX * 0.4);
  if (pose.packed) rig.add(-rig.sin * 20 - 1, () => drawPack(image, backX, packed));
  for (const side of [-1, 1]) {
    const step = Math.sin(pose.walkPhase + (side > 0 ? Math.PI : 0)) * pose.moving * 3;
    image.rect(side * 5 - 2, -9 + step * 0.4, 5, 9, CLOTH[side < 0 ? 2 : 1]);
    image.row(side * 5 - 3, -1 + step * 0.4, 7, STRAW[2]);
  }
  rig.add(0, () => {
    drawRobe(image, 0, -5, 13, chestX, -32 + breath, 8, CLOTH, { isRagged: 1, seed: 3, foldSpacing: 5, taper: 0.9 });
    drawStrawCape(image, chestX, -33 + breath);
  });
  const droop = droopOf(pose);
  rig.add(9, () => {
    const headX = Math.round(chestX * 1.3 + rig.cos * (3 + 2 * droop)),
      headY = Math.round(-28 + breath + chestY + 1 + 3 * droop);
    drawLantern(image, headX, headY, 15, 16, pose.lit, { recalled: pose.recalled });
    // 提灯の上に、平たい笠
    image.polygon(
      [headX - 13, headY - 14, headX + 13, headY - 14, headX + 4, headY - 21, headX - 4, headY - 21],
      STRAW[2],
    );
    image.row(headX - 13, headY - 14, 27, STRAW[1]);
    image.row(headX - 11, headY - 15, 23, STRAW[3]);
    image.row(headX - 4, headY - 21, 9, STRAW[4]);
    drawFace(image, headX, headY - 7, rig.cos, rig.sin, 14);
  });
  const hold = holdSpade(pose, rig, [chestX, chestY], SEXTON_SPADE);
  rig.add(hold.depth, () => {
    if (isHurling) {
      const lifted = easeOut(clamp01(pose.progress * 2)),
        stoneY = lerp(-44, -58, lifted);
      for (const side of [-1, 1]) image.line(chestX + side * 9, -27, chestX + side * 7, stoneY + 4, CLOTH[3], 4);
      drawPackedLantern(image, chestX, Math.round(stoneY));
    } else {
      image.line(chestX + 10, -26, hold.hand[0], hold.hand[1], CLOTH[3], 4);
      image.line(chestX - 6, -25, hold.hand[0] - hold.aim[0] * 6, hold.hand[1] - hold.aim[1] * 6, CLOTH[2], 4);
    }
    drawSpade(image, hold, SEXTON_SPADE, isStriking(pose));
  });
  rig.draw();
};
