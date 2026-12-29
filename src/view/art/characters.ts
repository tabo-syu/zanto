// Characters are drawn live, every frame, as small 3-D rigs flattened to pixels: any facing, any pose.
import { PixelImage, solid, glow, halfGlow, solidColors, glowColors } from './pixels';
import { clamp, lerp, clamp01, easeOut, smoothstep } from '../../math/numbers';
import { hash } from '../../math/random';
import { PALETTE } from './props';
import type { BirdPose } from '../../rules/foes/boss';
import type { FolkPose } from './folk';
import type { Flag, FoeType } from '../../stage/types';
import type { PlayerAction } from '../../rules/types';
import type { Vec2, Vec3 } from '../../math/vector';

const { stone, wood, amber, cyan, magenta, metal } = PALETTE;
export const OUTLINE = solid(0x120d20);

export class PuppetImage extends PixelImage {
  // clipped writes into one cell of the live page
  /** 書いてよい範囲。左上 (clipLeft, clipTop) から、(clipRight, clipBottom) の手前まで */
  clipLeft = 0;
  clipTop = 0;
  clipRight: number;
  clipBottom: number;
  constructor(width: number, height: number) {
    super(width, height);
    this.clipRight = width;
    this.clipBottom = height;
  }
  override set(x: number, y: number, color: number) {
    x = Math.floor(x + this.originX);
    y = Math.floor(y + this.originY);
    if (x >= this.clipLeft && y >= this.clipTop && x < this.clipRight && y < this.clipBottom)
      this.pixels[y * this.width + x] = color;
  }
  override get(x: number, y: number) {
    x = Math.floor(x + this.originX);
    y = Math.floor(y + this.originY);
    return x >= this.clipLeft && y >= this.clipTop && x < this.clipRight && y < this.clipBottom
      ? this.pixels[y * this.width + x]
      : 0;
  }
  override rect(x: number, y: number, width: number, height: number, color: number) {
    x = Math.floor(x + this.originX);
    y = Math.floor(y + this.originY);
    const pixels = this.pixels,
      imageWidth = this.width,
      left = Math.max(this.clipLeft, x),
      right = Math.min(this.clipRight, x + Math.ceil(width)),
      bottom = Math.min(this.clipBottom, y + Math.ceil(height));
    for (let j = Math.max(this.clipTop, y); j < bottom; j++)
      for (let i = j * imageWidth + left, rowEnd = j * imageWidth + right; i < rowEnd; i++) pixels[i] = color;
  }
  override row(x: number, y: number, width: number, color: number) {
    this.rect(x, y, width, 1, color);
  }
  override column(x: number, y: number, height: number, color: number) {
    this.rect(x, y, 1, height, color);
  }
  override polygon(points: number[], color: number) {
    const count = points.length,
      pixels = this.pixels;
    let top = 1e9,
      bottom = -1e9;
    for (let i = 1; i < count; i += 2) {
      if (points[i] < top) top = points[i];
      if (points[i] > bottom) bottom = points[i];
    }
    const lastY = Math.min(bottom, this.clipBottom - 1 - this.originY);
    for (let y = Math.max(Math.floor(top), this.clipTop - this.originY); y <= lastY; y++) {
      const scanY = y + 0.5;
      let crossingCount = 0;
      for (let i = 0; i < count; i += 2) {
        const j = i + 2 < count ? i + 2 : 0,
          startY = points[i + 1],
          endY = points[j + 1];
        if (startY <= scanY !== endY <= scanY) {
          const crossingX = points[i] + ((scanY - startY) / (endY - startY)) * (points[j] - points[i]);
          let slot = crossingCount++;
          while (slot > 0 && crossings[slot - 1] > crossingX) {
            crossings[slot] = crossings[slot - 1];
            slot--;
          }
          crossings[slot] = crossingX;
        }
      }
      const rowStart = (y + this.originY) * this.width + this.originX;
      for (let i = 0; i + 1 < crossingCount; i += 2)
        for (
          let x = Math.max(Math.round(crossings[i]), this.clipLeft - this.originX),
            end = Math.min(Math.round(crossings[i + 1]), this.clipRight - this.originX);
          x < end;
          x++
        )
          pixels[rowStart + x] = color;
    }
  }
}
const crossings = new Float64Array(64),
  edgePixels = new Int32Array(236 * 210);
export class PuppetSheet {
  // shelf allocator, reset every frame
  image: PuppetImage;
  /** 次に置く場所と、いまの段の高さ */
  x = 0;
  y = 0;
  rowHeight = 0;
  constructor(width = 1024, height = 512) {
    this.image = new PuppetImage(width, height);
  }
  reset() {
    this.x = 0;
    this.y = 0;
    this.rowHeight = 0;
  }
  cell(width: number, height: number, anchorX: number, anchorY: number) {
    const image = this.image;
    if (this.x + width > image.width) {
      this.x = 0;
      this.y += this.rowHeight;
      this.rowHeight = 0;
    }
    if (this.y + height > image.height) return null;
    const x = this.x,
      y = this.y;
    this.x += width;
    this.rowHeight = Math.max(this.rowHeight, height);
    for (let j = 0; j < height; j++) image.pixels.fill(0, (y + j) * image.width + x, (y + j) * image.width + x + width);
    image.clipLeft = x;
    image.clipTop = y;
    image.clipRight = x + width;
    image.clipBottom = y + height;
    image.originX = x + anchorX;
    image.originY = y + anchorY;
    return { atlasX: x, atlasY: y, width, height, offsetX: -anchorX, offsetY: -anchorY };
  }
  get rows() {
    return this.y + this.rowHeight;
  }
  outline(color: number, rim = 0) {
    const image = this.image,
      imageWidth = image.width,
      pixels = image.pixels;
    let count = 0;
    for (let y = image.clipTop; y < image.clipBottom; y++)
      for (let x = image.clipLeft; x < image.clipRight; x++) {
        const i = y * imageWidth + x;
        if (pixels[i]) continue;
        if (
          (x > image.clipLeft && pixels[i - 1]) ||
          (x < image.clipRight - 1 && pixels[i + 1]) ||
          (y > image.clipTop && pixels[i - imageWidth]) ||
          (y < image.clipBottom - 1 && pixels[i + imageWidth])
        )
          edgePixels[count++] = i;
      }
    for (let index = 0; index < count; index++) pixels[edgePixels[index]] = color;
    if (rim)
      for (let index = 0, i; index < count; index++)
        if (
          ((i = edgePixels[index]),
          (pixels[i + imageWidth] && pixels[i + imageWidth] !== color && pixels[i + imageWidth] !== rim) ||
            (pixels[i + 1] && pixels[i + 1] !== color && pixels[i + 1] !== rim))
        )
          pixels[i] = rim;
  }
}
/** 奥行きと、そこに描く物。奥から順に描く */
export type Layer = [depth: number, draw: () => void];
/** 向きのある体。前、右、上で指した点を、画面の上の点に直す */
export class Rig {
  image: PuppetImage;
  cos: number;
  sin: number;
  layers: Layer[] = [];
  constructor(image: PuppetImage, angle: number) {
    this.image = image;
    this.cos = Math.cos(angle);
    this.sin = Math.sin(angle);
  }
  point(forward: number, right: number, up: number): Vec3 {
    const x = forward * this.cos - right * this.sin,
      y = forward * this.sin + right * this.cos;
    return [x, y - up, y + up * 0.6];
  }
  ball(forward: number, right: number, up: number, radius: number, shades: number[], depthOffset = 0) {
    const [x, y, depth] = this.point(forward, right, up);
    this.layers.push([depth + depthOffset, () => drawBall(this.image, x, y, radius, shades)]);
    return this;
  }
  segment(from: Vec3, to: Vec3, color: number, width = 1, depthOffset = 0) {
    const start = this.point(...from),
      end = this.point(...to);
    this.layers.push([
      (start[2] + end[2]) / 2 + depthOffset,
      () => this.image.line(start[0], start[1], end[0], end[1], color, width),
    ]);
    return this;
  }
  add(depth: number, draw: () => void) {
    this.layers.push([depth, draw]);
    return this;
  }
  draw() {
    this.layers.sort((first, second) => first[0] - second[0]);
    for (const layer of this.layers) layer[1]();
  }
}
export const drawBall = (image: PuppetImage, x: number, y: number, radius: number, shades: number[]) => {
  // shades: deep, dark, mid, light, highlight
  const centerX = Math.floor(x + image.originX),
    centerY = Math.floor(y + image.originY),
    pixels = image.pixels;
  for (
    let j = Math.max(Math.ceil(-radius), image.clipTop - centerY);
    j <= radius && centerY + j < image.clipBottom;
    j++
  ) {
    const halfWidth = radius * Math.sqrt(Math.max(0, 1 - (j / radius) ** 2)),
      rowStart = (centerY + j) * image.width + centerX;
    for (
      let i = Math.max(Math.ceil(-halfWidth), image.clipLeft - centerX),
        rowEnd = Math.min(halfWidth, image.clipRight - 1 - centerX);
      i <= rowEnd;
      i++
    ) {
      const light = (-i * 0.55 - j * 0.83) / radius;
      pixels[rowStart + i] =
        light > 0.62 && radius > 2.4
          ? shades[4]
          : light > 0.15
            ? shades[3]
            : light > -0.35
              ? shades[2]
              : light > -0.75
                ? shades[1]
                : shades[0];
    }
  }
};
// robe: stack of rows from hem to neck, shaded left to right
export const drawRobe = (
  image: PuppetImage,
  hemX: number,
  hemY: number,
  hemWidth: number,
  neckX: number,
  neckY: number,
  neckWidth: number,
  shades: number[],
  style: { taper?: number; foldSpacing: number; isRagged?: number; seed?: number },
) => {
  const height = hemY - neckY;
  for (let j = 0; j <= height; j++) {
    const ratio = j / height,
      centerX = lerp(hemX, neckX, ratio),
      halfWidth = lerp(hemWidth, neckWidth, Math.pow(ratio, style.taper || 0.8));
    const y = hemY - j,
      sheetY = Math.floor(y + image.originY);
    if (sheetY < image.clipTop || sheetY >= image.clipBottom) continue;
    const rowStart = sheetY * image.width + image.originX,
      hasFolds = style.foldSpacing && ratio < 0.75,
      foldCenter = Math.round(centerX);
    for (
      let i = Math.max(Math.round(centerX - halfWidth), image.clipLeft - image.originX),
        end = Math.min(Math.round(centerX + halfWidth), image.clipRight - 1 - image.originX);
      i <= end;
      i++
    ) {
      const side = (i - centerX) / (halfWidth + 0.01);
      if (style.isRagged && j < 3 && hash(i + (style.seed || 0), j, 5) < 0.28 - j * 0.08) continue;
      let color = side < -0.55 ? shades[3] : side < 0.15 ? shades[2] : side < 0.65 ? shades[1] : shades[0];
      if (hasFolds && (i - foldCenter + 40) % style.foldSpacing === 0) color = shades[side < 0.2 ? 1 : 0];
      image.pixels[rowStart + i] = color;
    }
  }
};
export const drawLegs = (
  image: PuppetImage,
  rig: Rig,
  walkPhase: number,
  stride: number,
  shades: number[],
  hipHeight = 6,
  thickness = 2,
) => {
  for (const side of [-1, 1]) {
    const swing = Math.sin(walkPhase + (side > 0 ? Math.PI : 0)),
      lift = Math.max(0, Math.cos(walkPhase + (side > 0 ? Math.PI : 0))) * stride;
    const [hipX, hipY] = rig.point(0, side * 1.8, hipHeight),
      [footX, footY] = rig.point(swing * 3.6 * stride, side * 1.8, lift * 2.2);
    image.line(hipX, hipY, footX, footY, shades[side > 0 ? 1 : 2], thickness);
    const toeX = footX + Math.sign(rig.cos || 0.1) * (Math.abs(rig.cos) > 0.4 ? 1 : 0);
    image.set(toeX, footY, shades[0]);
  }
};

/** 敵の絵に渡す値 */
export interface FoePose {
  dir: number;
  /** 歩く足の進み */
  walkPhase: number;
  /** 歩いている割合 0..1 */
  moving: number;
  /** 灯の明るさ。2: 白く光る */
  lit: number;
  /** 自分が誰かを思い出した。灯は橙になる */
  recalled?: Flag;
  phase: 'wind' | 'hit' | 'rec' | null;
  /** 今の動きがどこまで進んだか 0..1 */
  progress: number;
  /** 攻撃の番号 */
  attack: number;
  stun: number;
  time: number;
  seed: number;
  rise?: number;
  fake: number;
  hide: number;
  cape: Vec2;
  /** 灯籠に土をかけている時、鋤を 1 回動かす間のどこか 0..1。していなければ -1 */
  burying: number;
  /** 背負っている石灯籠の数 */
  packed: number;
}
/** 主人公の絵に渡す値 */
export interface PlayerPose {
  dir: number;
  action: PlayerAction;
  progress: number;
  /** 刃が出てからの時間（出る前は負）と、刃の向き */
  swingTime: number;
  blade: number;
  amber: Flag;
  back: Flag;
  walkPhase: number;
  charge: number;
  scarf: Vec2[];
  hem: Vec2;
  time: number;
  blink: boolean;
  lampOut: Flag;
  mask?: number;
  /** 倒れてから起きるまで 0..1。倒れていなければ -1 */
  down: number;
}
/** 種類ごとの、体を描く関数 */
export interface Puppets extends Record<Exclude<FoeType, 'boss'>, (image: PuppetImage, pose: FoePose) => void> {
  player: (image: PuppetImage, pose: PlayerPose) => void;
  /** 落ちた灯籠の頭 */
  head: (image: PuppetImage, pose: { kind: FoeType; angle: number; lit: number }) => void;
  bird: (image: PuppetImage, pose: { time: number; seed: number; dir: number; fly: Flag; peck: Flag }) => void;
  boss: (image: PuppetImage, pose: BirdPose) => void;
  folk: (image: PuppetImage, pose: FolkPose) => void;
  memoryBird: (image: PuppetImage, pose: FolkPose) => void;
  memoryThing: (image: PuppetImage, pose: FolkPose) => void;
}
/** src/view/art の boss.ts、gravediggers.ts、folk.ts も、ここに自分の絵を足す */
export const PUPPETS = {} as Puppets;
// ---------------------------------------------------------------- the lamplighter
const HAT = solidColors([0x74523e, 0xab8458, 0xd8b680, 0xf2dda8, 0xfff6d8]),
  CLOAK = solidColors([0x0c1a3c, 0x13305e, 0x1c4a86, 0x2c6eb0, 0x7cc4dc]),
  SCARF = [solid(0x9c2436), solid(0xe2483c), solid(0xff8a5a)],
  LEG = solidColors([0x17132a, 0x2a2442, 0x3a3458]);
PUPPETS.player = (image, pose) => {
  const angle = pose.dir,
    rig = new Rig(image, angle),
    action = pose.action,
    progress = pose.progress || 0,
    facingX = rig.cos,
    facingY = rig.sin;
  let bob = 0,
    lean = 0,
    low = 0,
    stride = 0,
    hem = pose.hem || [0, 0];
  const downProgress = pose.down ?? -1;
  if (downProgress > 0.16 && downProgress < 0.62) return drawLying(image, pose, facingX);
  if (action === 'idle') bob = Math.sin(pose.time * 2.4) > 0.3 ? 1 : 0;
  if (action === 'run') {
    stride = 1.1;
    const stepHeight = Math.abs(Math.sin(pose.walkPhase));
    bob = stepHeight > 0.8 ? 2 : stepHeight > 0.35 ? 1 : 0;
    lean = 2;
    hem = [hem[0] + Math.round(Math.sin(pose.walkPhase) * 1.6), hem[1]];
  }
  if (action === 'dash') {
    lean = pose.back ? -4 : 5;
    low = 3;
    stride = 1.2;
  }
  if (action === 'attack' || action === 'thrust' || action === 'heavy') {
    const swingTime = pose.swingTime || 0;
    lean = swingTime < 0 ? -2.4 : swingTime < 0.07 ? 5 : Math.max(1.2, 5 - (swingTime - 0.07) * 24);
    low = swingTime < 0 ? 1 : swingTime < 0.1 ? 3 : 2;
    stride = swingTime < 0 ? 0.4 : 0.9;
  }
  if (action === 'charge') {
    const charge = pose.charge || 0;
    lean = -1.6 - 1.4 * charge;
    low = 2 + Math.round(charge * 1.5);
    if (charge > 0.75 && charge < 1) lean += (pose.time * 40) & 1 ? 1 : -1;
  }
  if (action === 'heal') {
    low = 1 + Math.round(3 * smoothstep(0, 0.3, progress) * (1 - smoothstep(0.62, 0.8, progress)));
  }
  if (action === 'hurt') {
    lean = -3;
    low = 1;
    if (downProgress >= 0) {
      lean = downProgress < 0.3 ? -5.5 : (3 * (1 - downProgress)) / 0.38;
      low = downProgress < 0.3 ? 4 : (9 * (1 - downProgress)) / 0.38;
    }
  }
  if (action === 'rest' || action === 'home') {
    low = 6;
  }
  if (action === 'die') {
    low = Math.min(11, progress * 16);
    lean = 3 * progress;
  }
  if (action === 'fall' || action === 'plunge') {
    bob = 0;
    stride = 0.5;
  }
  if (action === 'kick') {
    lean = -2;
  }
  const chestX = facingX * lean * 0.8,
    chestY = facingY * lean * 0.5;
  // legs
  if (action !== 'rest' && action !== 'home' && !(action === 'die' && progress > 0.5)) {
    const walkPhase =
      action === 'run'
        ? pose.walkPhase
        : action === 'fall'
          ? 1.1
          : action === 'dash'
            ? 1.4
            : action === 'attack' || action === 'heavy' || action === 'thrust'
              ? 1.3
              : action === 'climb'
                ? pose.walkPhase
                : 0;
    if (action === 'climb') {
      for (const side of [-1, 1])
        image.line(side * 2, -7, side * 2, -2 - Math.max(0, Math.sin(walkPhase) * side) * 4, LEG[1], 2);
    } else if (action === 'kick') {
      const reach = progress < 0.4 ? progress / 0.4 : 1 - (progress - 0.4) / 0.6;
      image.line(-1, -6, -1, 0, LEG[1], 2);
      const [footX, footY] = rig.point(2 + reach * 8, 1, 6);
      image.line(1, -7, footX, footY, LEG[2], 2);
    } else drawLegs(image, rig, walkPhase, stride, LEG, 6 - low * 0.6);
  }
  const isSeenFromBehind = facingY < -0.25; // seen from behind
  const isLampHeld =
      (!pose.mask && !action) ||
      (!pose.mask && action === 'idle') ||
      (!pose.mask && action === 'run') ||
      action === 'fall' ||
      action === 'kick' ||
      action === 'heal' ||
      action === 'light' ||
      action === 'hurt',
    raise = action === 'light' ? smoothstep(0, 0.4, progress) * (1 - smoothstep(0.78, 1, progress)) : 0,
    lampSwing = isLampHeld
      ? Math.round(Math.sin((pose.walkPhase || 0) + pose.time * 2.2) * (action === 'run' ? 1.2 : 0.6))
      : 0;
  const handSide = Math.abs(facingX) < 0.3 ? (facingY > 0 ? -1 : 1) : Math.sign(facingX),
    isVertical = Math.abs(facingY) > 0.55;
  const [lampX, lampY] = !isLampHeld
    ? rig.point(1.5, 5.2, 7 - low * 0.6)
    : isVertical
      ? [handSide * (facingY > 0 ? 9 : 10) - handSide * raise * 3, (facingY > 0 ? -4 : -7) + low * 0.6 - raise * 15]
      : [handSide * 10 + handSide * raise * 2, -6.5 + low * 0.6 - raise * 14];
  const drawLamp = () => {
    const lampColors =
      pose.lampOut || pose.mask
        ? solidColors([0x40344a, 0x5a4a5c, 0x7c6a74])
        : glowColors([amber[1], amber[2], amber[3]]);
    if (isLampHeld) {
      const handX = handSide * 3.4,
        handY = -9.5 + low * 0.6,
        poleTipX = lampX,
        poleTipY = lampY - 7 + bob;
      image.line(chestX, -11 + low + bob, handX, handY + bob, CLOAK[2], 2);
      image.line(handX, handY + bob, poleTipX, poleTipY, HAT[1], 1);
      image.set(poleTipX, poleTipY, HAT[3]);
      image.column(poleTipX, poleTipY + 1, 3, OUTLINE);
      image.rect(handX - 1, handY - 1 + bob, 2, 2, HAT[2]);
    }
    const swingOffset = isLampHeld ? lampSwing : 0;
    image.rect(lampX - 2 + swingOffset, lampY - 2 + bob, 4, 5, lampColors[0]);
    image.rect(lampX - 1 + swingOffset, lampY - 1 + bob, 2, 3, lampColors[2]);
    image.row(lampX - 2 + swingOffset, lampY - 3 + bob, 4, OUTLINE);
    image.row(lampX - 2 + swingOffset, lampY + 3 + bob, 4, OUTLINE);
  };
  const drawScarf = () => {
    if (!pose.scarf) return;
    const count = pose.scarf.length;
    for (let i = count - 1; i > 0; i--) {
      const from = pose.scarf[i],
        to = pose.scarf[i - 1],
        width = i < count * 0.75 ? 3 : 2;
      image.line(from[0], from[1], to[0], to[1], i % 5 === 4 ? SCARF[0] : SCARF[1], width);
    }
    for (let i = count - 1; i > 0; i--) {
      const from = pose.scarf[i],
        to = pose.scarf[i - 1];
      image.line(from[0], from[1] - 1, to[0], to[1] - 1, i % 5 === 4 ? SCARF[1] : SCARF[2], 1);
    }
  };
  const isLampInFront = rig.point(0, 1, 0)[1] > -0.2;
  if (!isLampInFront) drawLamp();
  if (!isSeenFromBehind) drawScarf();
  // cloak
  const hemX = hem[0],
    hemLift = hem[1];
  const hemY = Math.round(-3 + low * 0.55 + Math.max(-1, Math.min(1, hemLift))),
    neckY = Math.round(-15 + low + bob),
    hemWidth = action === 'rest' || action === 'home' ? 7.5 : action === 'dash' ? 5 : 5.4;
  drawRobe(image, hemX, hemY, hemWidth, chestX, neckY + chestY, 2.8, CLOAK, { taper: 0.75, foldSpacing: 4 });
  image.row(Math.round(hemX - hemWidth), hemY, Math.round(hemWidth * 2 + 1), CLOAK[4]);
  if (!isSeenFromBehind) {
    image.column(Math.round(chestX + facingX * 1.5), neckY + 4, Math.max(1, hemY - neckY - 5), CLOAK[0]);
  }
  if (isLampInFront) drawLamp();
  if (isSeenFromBehind) drawScarf();
  // collar
  image.rect(chestX - 3, neckY + chestY - 1, 7, 3, SCARF[1]);
  image.row(chestX - 3, neckY + chestY - 1, 7, SCARF[2]);
  image.row(chestX - 2, neckY + chestY + 1, 5, SCARF[0]);
  // head
  const headX = Math.round(chestX * 1.25),
    headY = Math.round(neckY - 3 + chestY);
  if (!isSeenFromBehind) {
    image.rect(headX - 3, headY - 2, 7, 5, solid(0x1f1428));
    image.rect(headX - 2 + (facingX > 0.3 ? 1 : facingX < -0.3 ? -1 : 0), headY, 5, 2, solid(0x6a4448));
    const eyeOffset = Math.round(facingX * 2.2),
      eyeColor = pose.blink ? solid(0x8a6a68) : glow(0xfff6da);
    if (Math.abs(facingX) < 0.85) {
      image.set(headX + eyeOffset - 1, headY, eyeColor);
      image.set(headX + eyeOffset + 1, headY, eyeColor);
    } else image.set(headX + eyeOffset, headY, eyeColor);
  }
  if (pose.mask) {
    drawLantern(image, headX, headY + 4, 11, 11, 0.86 + Math.sin(pose.time * 7) * 0.06);
    drawFace(image, headX, headY - 1, facingX, facingY, 11);
    image.polygon(
      [headX - facingX * 5 - 5, neckY + 4, headX - facingX * 5 + 4, neckY + 4, headX - facingX * 5, neckY - 1],
      HAT[1],
    );
    return;
  } // one of them now; the hat hangs on the back
  // hat: rim ellipse then cone
  const tilt = facingX * 0.9 + chestX * 0.2,
    rimRadiusX = 8,
    rimRadiusY = 3.4,
    rimY = headY - 4;
  for (let j = -3; j <= 3; j++) {
    const halfWidth = rimRadiusX * Math.sqrt(1 - (j / rimRadiusY) ** 2 * 0.82);
    for (let i = Math.round(-halfWidth); i <= Math.round(halfWidth); i++)
      image.set(headX + i, rimY + j, j > 1 ? HAT[1] : i < -3 ? HAT[3] : i > 4 ? HAT[1] : HAT[2]);
  }
  for (let j = 0; j <= 6; j++) {
    const halfWidth = lerp(6.4, 0.6, j / 6);
    const coneX = headX - tilt * j * 0.12;
    for (let i = Math.round(coneX - halfWidth); i <= Math.round(coneX + halfWidth); i++) {
      const side = (i - coneX) / (halfWidth + 0.3);
      image.set(i, rimY - 1 - j, side < -0.45 ? HAT[4] : side < 0.15 ? HAT[3] : side < 0.6 ? HAT[2] : HAT[1]);
    }
  }
  image.set(headX - 5, rimY + 1, HAT[1]);
  image.set(headX - 1, rimY - 2, HAT[1]);
  image.set(headX + 3, rimY, HAT[0]);
  image.set(headX - 3, rimY - 1, HAT[2]);
  // sword and arm
  const bladeCore = glow(0xffffff),
    bladeEdge = glow(cyan[2]),
    bladeDim = glow(cyan[1]);
  const drawBlade = (
    azimuth: number,
    elevation: number,
    length: number,
    handForward = 3,
    handHeight = 9,
    coreColor: number = bladeCore,
    edgeColor: number = bladeEdge,
  ) => {
    const azimuthCos = Math.cos(azimuth),
      azimuthSin = Math.sin(azimuth),
      elevationCos = Math.cos(elevation),
      elevationSin = Math.sin(elevation);
    const hand = [azimuthCos * handForward + chestX, azimuthSin * handForward - handHeight + low + chestY],
      tip = [
        hand[0] + azimuthCos * elevationCos * length,
        hand[1] + azimuthSin * elevationCos * length - elevationSin * length,
      ];
    image.line(chestX, -11 + low + chestY, hand[0], hand[1], CLOAK[2], 2);
    image.line(hand[0], hand[1], tip[0], tip[1], edgeColor, 2);
    image.line(hand[0], hand[1], tip[0], tip[1], coreColor, 1);
    image.rect(hand[0] - 1, hand[1] - 1, 2, 2, HAT[2]);
  };
  if (action === 'attack' || action === 'heavy')
    drawBlade(
      angle + (pose.blade || 0),
      (pose.swingTime || 0) < 0 ? 0.5 : 0.08,
      action === 'heavy' ? 18 : 15,
      4,
      8,
      bladeCore,
      pose.amber ? glow(amber[2]) : bladeEdge,
    );
  else if (action === 'charge') {
    const charge = pose.charge || 0;
    drawBlade(
      angle - 2.5 - 0.5 * charge,
      0.35 + 0.25 * charge,
      15 + charge * 2,
      2,
      9,
      bladeCore,
      charge >= 1 ? glow(amber[2]) : bladeEdge,
    );
  } else if (action === 'thrust')
    drawBlade(angle, 0.04, progress < 0.75 ? 18 : 12, 6, 8, bladeCore, pose.amber ? glow(amber[2]) : bladeEdge);
  else if (action === 'plunge') {
    image.line(chestX, -10, chestX, 5, bladeEdge, 3);
    image.line(chestX, -10, chestX, 6, bladeCore, 1);
    image.rect(chestX - 3, -11, 7, 2, HAT[2]);
  } else if (action === 'shoot') {
    const [handX, handY] = rig.point(8, 1, 10);
    image.line(chestX, -11, handX, handY, CLOAK[2], 2);
    image.rect(handX - 1, handY - 1, 3, 3, metalColor(3));
    const [muzzleX, muzzleY] = rig.point(11, 1, 10);
    image.line(handX, handY, muzzleX, muzzleY, metalColor(4), 1);
    image.set(muzzleX, muzzleY, glow(amber[3]));
  } else if (action === 'heal') {
    const raise = smoothstep(0, 0.35, progress) * (1 - smoothstep(0.85, 1, progress));
    const [handX, handY] = rig.point(3, 0, 9 + raise * 7);
    image.line(chestX, -10 + low, handX, handY, CLOAK[2], 2);
    image.rect(handX - 2, handY - 4, 5, 6, glow(amber[1]));
    image.rect(handX - 1, handY - 3, 3, 4, glow(amber[2]));
    image.set(handX, handY - 2, glow(amber[3]));
    image.rect(handX - 1, handY - 6, 3, 2, HAT[1]);
  } else if (action === 'home') {
    const [handX, handY] = rig.point(4.5, 0, 6),
      flameRadius = 1 + Math.round(1.5 * smoothstep(0.2, 1.4, progress));
    image.line(chestX, -8, handX, handY, CLOAK[3], 2);
    image.rect(handX - flameRadius, handY - flameRadius - 1, flameRadius * 2 + 1, flameRadius * 2 + 1, glow(amber[2]));
    image.rect(handX - flameRadius + 1, handY - flameRadius, flameRadius * 2 - 1, flameRadius * 2 - 1, glow(0xffffff));
  } else if (action !== 'die' && action !== 'climb' && action !== 'rest') {
    // sheathed on the back
    const hilt = rig.point(-2.5, -4, 13 - low),
      sheathTip = rig.point(-3.5, 5, 4 - low);
    if (isSeenFromBehind) {
      image.line(hilt[0], hilt[1], sheathTip[0], sheathTip[1], solid(0x2a2240), 2);
      image.set(hilt[0], hilt[1], HAT[2]);
      image.set(hilt[0], hilt[1] - 1, bladeDim);
    } else {
      const handle = rig.point(-3, -6, 14 - low);
      image.line(handle[0], handle[1] + 3, handle[0] + (facingX > 0 ? -1 : 1), handle[1], HAT[1], 1);
    }
  }
};
// on the ground: thrown on his back, the head away from whoever struck
const drawLying = (image: PuppetImage, pose: PlayerPose, facingX: number) => {
  const side = facingX < 0 ? -1 : 1;
  for (const y of [-2, 0]) {
    image.line(side * 3, y - 1, side * 9, y, LEG[1], 2);
    image.rect(side * 9, y - 1, 2, 2, LEG[0]);
  }
  if (pose.scarf)
    for (let i = Math.min(5, pose.scarf.length - 1); i > 0; i--)
      image.line(-side * (6 + i * 1.5), -3 + i * 0.8, -side * (4.5 + i * 1.5), -3 + (i - 1) * 0.8, SCARF[i & 1], 2);
  for (let j = -6; j <= 1; j++) {
    const halfWidth = 6.6 * Math.sqrt(Math.max(0, 1 - ((j + 2.5) / 4.2) ** 2));
    for (let i = Math.round(-halfWidth); i <= Math.round(halfWidth); i++)
      image.set(i - side, j, j < -4 ? CLOAK[4] : j < -2 ? CLOAK[3] : j < 0 ? CLOAK[2] : CLOAK[1]);
  }
  image.row(-side - 5, 1, 11, CLOAK[0]);
  image.line(side * 1, -1, side * 6, 2, CLOAK[2], 2);
  image.rect(-side * 8 - 2, -5, 5, 5, solid(0x1f1428));
  image.rect(-side * 8 - 1, -4, 3, 2, solid(0x6a4448));
  image.rect(-side * 5 - 1, -4, 2, 5, SCARF[1]);
  for (let i = 0; i <= 7; i++) {
    const halfHeight = lerp(6.4, 0.6, i / 7),
      x = -side * (9 + i);
    for (let j = Math.round(-halfHeight); j <= Math.round(halfHeight); j++)
      image.set(
        x,
        j - 2,
        j < -halfHeight * 0.3 ? HAT[4] : j < halfHeight * 0.3 ? HAT[3] : j < halfHeight * 0.7 ? HAT[2] : HAT[1],
      );
  }
  const lampX = side * 6,
    lampY = 5;
  image.rect(lampX - 2, lampY - 2, 5, 4, glow(amber[1]));
  image.rect(lampX - 1, lampY - 1, 3, 2, glow(amber[3]));
  image.column(lampX + side * 3, lampY - 2, 4, OUTLINE);
};
const metalColor = (shade: number) => solid(metal[shade]);

// ---------------------------------------------------------------- lantern heads
const PAPER = solidColors([0x2c2236, 0x4c3e52, 0x6e5c6c, 0x8f7c86, 0xb7a4a6]);
export const drawLantern = (
  image: PuppetImage,
  x: number,
  y: number,
  width: number,
  height: number,
  lit: number,
  shape: { isBox?: Flag; isRound?: Flag; recalled?: Flag } = {},
) => {
  // centre-bottom anchored paper lantern. lit 0..1, 2 = white flash
  if (lit > 1.5) {
    width += 2;
    height += 1;
  }
  // the light of someone who knows again who he is
  const isLit = lit > 0.02,
    light = shape.recalled ? amber : magenta,
    halfWidth = width / 2;
  for (let j = 0; j < height; j++) {
    const ratio = (j + 0.5) / height,
      bulge = shape.isBox
        ? 1
        : shape.isRound
          ? Math.sqrt(1 - (ratio * 2 - 1) ** 2 * 0.92)
          : 0.8 + 0.2 * Math.sin(ratio * Math.PI);
    const rowHalfWidth = halfWidth * bulge;
    for (let i = Math.round(-rowHalfWidth); i < Math.round(rowHalfWidth); i++) {
      const side = (i + 0.5) / rowHalfWidth;
      let color;
      if (isLit) {
        const distance = Math.hypot(side * 0.9, (ratio - 0.55) * 1.8);
        const brightness = lit * 1.02 - distance;
        color =
          lit > 1.5
            ? glow(0xffffff)
            : brightness > 0.5
              ? glow(light[3])
              : brightness > 0.05
                ? glow(light[2])
                : brightness > -0.5
                  ? glow(light[1])
                  : halfGlow(light[0]);
      } else color = side < -0.5 ? PAPER[3] : side < 0.2 ? PAPER[2] : side < 0.7 ? PAPER[1] : PAPER[0];
      if (j % 3 === 2 && !shape.isBox)
        color = isLit ? halfGlow(lit > 0.6 && !shape.recalled ? 0xa81450 : light[0]) : PAPER[side < 0.2 ? 1 : 0];
      image.set(x + i, y - height + j, color);
    }
  }
  const capColor = solid(0x1c1228),
    rimColor = solid(0x4c3444);
  image.row(Math.round(x - halfWidth * 0.7), y - height - 1, Math.round(width * 0.7) + 1, capColor);
  image.row(Math.round(x - halfWidth * 0.7), y - height, Math.round(width * 0.7), rimColor);
  image.row(Math.round(x - halfWidth * 0.7), y, Math.round(width * 0.7) + 1, capColor);
  if (shape.isBox) {
    image.column(x - halfWidth, y - height, height, capColor);
    image.column(x + halfWidth - 1, y - height, height, capColor);
    image.column(x, y - height, height, isLit ? halfGlow(light[0]) : capColor);
  }
};
export const drawFace = (image: PuppetImage, x: number, y: number, facingX: number, facingY: number, width: number) => {
  // torn face: only when facing us
  if (facingY < -0.3) return;
  const color = solid(0x150a1c),
    faceX = Math.round(facingX * width * 0.36);
  image.set(x + faceX - 1 - (Math.abs(facingX) < 0.5 ? 1 : 0), y - 2, color);
  if (Math.abs(facingX) < 0.75) image.set(x + faceX + 2, y - 2, color);
  for (let i = -1; i <= 2; i++) image.set(x + faceX + i - (facingX > 0.5 ? 1 : 0), y + (i & 1), color);
};
PUPPETS.head = (image, pose) => {
  // a lantern that came off: drawn upright or on its side
  const isOnSide = Math.abs(Math.sin(pose.angle)) > 0.7,
    isBox = pose.kind === 'shield',
    width = pose.kind === 'archer' ? 9 : pose.kind === 'thrower' ? 13 : 11,
    height = pose.kind === 'archer' ? 13 : 11;
  if (isOnSide) {
    for (let j = -5; j < 5; j++)
      for (let i = -6; i < 6; i++) {
        const distance = Math.hypot(i / 6.5, j / 5.5);
        if (distance > 1) continue;
        const brightness = pose.lit - distance * 0.7;
        image.set(
          i,
          j,
          pose.lit > 0.05
            ? brightness > 0.5
              ? glow(magenta[3])
              : brightness > 0.1
                ? glow(magenta[2])
                : halfGlow(magenta[0])
            : (i + 9) % 3 === 0
              ? PAPER[0]
              : j < -1
                ? PAPER[3]
                : j < 2
                  ? PAPER[2]
                  : PAPER[1],
        );
      }
    image.column(-7, -3, 6, solid(0x1c1228));
    image.column(6, -3, 6, solid(0x1c1228));
  } else drawLantern(image, 0, 5, width, height, pose.lit, { isBox, isRound: pose.kind === 'thrower' });
};
const ROBE = {
  soldier: solidColors([0x1d1730, 0x322845, 0x4a3a5c, 0x695475, 0x8d7894]),
  shield: solidColors([0x1a1c34, 0x2b3150, 0x3e4a6c, 0x5a6c8c, 0x8398ae]),
  archer: solidColors([0x241630, 0x40243f, 0x5e3350, 0x824a62, 0xb06e74]),
  thrower: solidColors([0x2a1a20, 0x4a2f30, 0x6d4640, 0x936450, 0xc08e68]),
  watch: solidColors([0x14121f, 0x242236, 0x37364e, 0x565873, 0x9aa0b4]),
};
export const STEEL = solidColors([0x3c3a50, 0x6b6a80, 0xa7a9b8, 0xdfe3ea]);
const addWeapon = (
  rig: Rig,
  azimuth: number,
  elevation: number,
  length: number,
  style: {
    chestX: number;
    chestY: number;
    isHot: boolean;
    width?: number;
    handHeight?: number;
    poleLength?: number;
    handForward?: number;
    shoulderHeight?: number;
    armColor?: number;
    depthOffset?: number;
  },
) => {
  const image = rig.image,
    azimuthCos = Math.cos(azimuth),
    azimuthSin = Math.sin(azimuth),
    elevationCos = Math.cos(elevation),
    elevationSin = Math.sin(elevation),
    handForward = style.handForward ?? 5,
    handHeight = style.handHeight ?? 11;
  const hand = [
      azimuthCos * handForward + (style.chestX || 0),
      azimuthSin * handForward - handHeight + (style.chestY || 0),
    ],
    tip = [
      hand[0] + azimuthCos * elevationCos * length,
      hand[1] + azimuthSin * elevationCos * length - elevationSin * length,
    ];
  const depth = azimuthSin * 6 + (elevationSin > 0.5 ? 4 : 0);
  rig.add(depth + (style.depthOffset || 0), () => {
    image.line(
      style.chestX || 0,
      -(style.shoulderHeight ?? 14),
      hand[0],
      hand[1],
      style.armColor || solid(0x4a3a5c),
      2,
    );
    if (style.poleLength) {
      const buttEnd = [
        hand[0] - azimuthCos * elevationCos * style.poleLength,
        hand[1] - azimuthSin * elevationCos * style.poleLength + elevationSin * style.poleLength,
      ];
      image.line(buttEnd[0], buttEnd[1], tip[0], tip[1], solid(wood[2]), 1);
      const bladeStart = [lerp(hand[0], tip[0], 0.62), lerp(hand[1], tip[1], 0.62)];
      image.line(bladeStart[0], bladeStart[1], tip[0], tip[1], style.isHot ? glow(0xffffff) : STEEL[2], 2);
      image.line(bladeStart[0], bladeStart[1], tip[0], tip[1], style.isHot ? glow(0xffffff) : STEEL[3], 1);
    } else {
      image.line(hand[0], hand[1], tip[0], tip[1], style.isHot ? glow(magenta[3]) : STEEL[1], style.width || 2);
      image.line(hand[0], hand[1], tip[0], tip[1], style.isHot ? glow(0xffffff) : STEEL[3], 1);
    }
  });
};

// while the lantern is out the head hangs; it comes up as the light comes on
export const droopOf = (pose: FoePose) => (pose.phase || pose.stun ? 0 : clamp(1.15 - pose.lit * 1.9, 0, 1));
// ragged mantle over the shoulders: without it a husk is a post
export const drawMantle = (
  image: PuppetImage,
  centerX: number,
  y: number,
  topWidth: number,
  bottomWidth: number,
  height: number,
  shades: number[],
  seed: number,
) => {
  for (let j = 0; j < height; j++) {
    const ratio = j / (height - 1),
      halfWidth = lerp(topWidth, bottomWidth, Math.sqrt(ratio));
    for (let i = Math.round(centerX - halfWidth); i <= Math.round(centerX + halfWidth); i++) {
      const side = (i - centerX) / (halfWidth + 0.01);
      if (j > height - 4 && hash(i + seed, j >> 1, 8) < (j - height + 4) * 0.24) continue;
      image.set(
        i,
        y + j,
        j === 0 ? shades[4] : side < -0.5 ? shades[4] : side < 0.1 ? shades[3] : side < 0.6 ? shades[2] : shades[1],
      );
    }
  }
};
// where the weapon points: drawn back in 'wind', through in 'hit', to rest in 'rec'
const swingAngle = (pose: FoePose, angle: number, from: number, to: number) => {
  if (pose.phase === 'wind') return angle + from * easeOut(clamp01(pose.progress * 1.6));
  if (pose.phase === 'hit') return angle + lerp(from, to, easeOut(pose.progress));
  if (pose.phase === 'rec') return angle + lerp(to, 1.3, smoothstep(0.4, 1, pose.progress));
  return angle + 1.3;
};
PUPPETS.soldier = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    angle = pose.dir,
    facingX = rig.cos,
    facingY = rig.sin,
    phase = pose.phase;
  const lean =
    phase === 'wind'
      ? -2.2 * clamp01(pose.progress * 2)
      : phase === 'hit'
        ? 4.5
        : phase === 'rec'
          ? 3 * (1 - pose.progress)
          : pose.stun
            ? -3
            : pose.moving * 1.4;
  const bob =
    pose.moving > 0.1
      ? Math.abs(Math.sin(pose.walkPhase)) > 0.5
        ? 1
        : 0
      : Math.sin(pose.time * 2 + pose.seed) > 0.2
        ? 1
        : 0;
  const chestX = facingX * lean,
    chestY = facingY * lean * 0.5;
  drawLegs(image, rig, pose.walkPhase, pose.moving, solidColors([0x17102a, 0x2c2040, 0x3f3056]), 7, 2);
  drawRobe(image, 0, -3, 5.6, chestX, -17 + bob, 3, ROBE.soldier, {
    isRagged: 1,
    seed: (pose.seed * 9) | 0,
    foldSpacing: 4,
  });
  image.row(chestX - 4, -8 + bob, 8, solid(0x8d5a5c));
  image.row(chestX - 3, -7 + bob, 7, solid(0x4c2f40));
  drawMantle(image, chestX, -18 + bob, 3.4, 7.4, 9, ROBE.soldier, (pose.seed * 40) | 0);
  const droop = droopOf(pose);
  const elevation =
    phase === 'wind'
      ? pose.attack
        ? 0.75
        : 1.0 * clamp01(pose.progress * 2.4)
      : phase === 'hit'
        ? 0.05
        : phase === 'rec'
          ? -0.1
          : -0.75;
  const isHot = phase === 'wind' && pose.progress > 0.72;
  addWeapon(
    rig,
    swingAngle(pose, angle, pose.attack ? 1.9 : -2.0, pose.attack ? -1.2 : 1.2),
    elevation,
    phase === 'wind' ? 19 : 16,
    {
      chestX,
      chestY,
      isHot,
      width: phase === 'wind' ? 3 : 2,
      handHeight: phase === 'wind' ? 14 : 9,
    },
  );
  rig.add(6, () => {
    const headX = Math.round(chestX * 1.3 + facingX * 3 * droop),
      headY = Math.round(-17 + bob + chestY + (facingY > -0.3 ? 2.6 : 1) * droop);
    image.rect(headX - 1, headY - 1, 3, 2, OUTLINE);
    drawLantern(image, headX, headY - 1, 11, 12, pose.lit, { recalled: pose.recalled });
    drawFace(image, headX, headY - 6, facingX, facingY, 11);
  });
  rig.draw();
};
PUPPETS.shield = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    angle = pose.dir,
    facingX = rig.cos,
    facingY = rig.sin,
    phase = pose.phase;
  const bash = phase === 'wind' && !pose.attack ? clamp01(pose.progress * 3) : 0;
  const lean =
    phase === 'wind'
      ? (pose.attack ? -3 : -7) * clamp01(pose.progress * 2.4)
      : phase === 'hit'
        ? 6
        : pose.stun
          ? -4
          : pose.moving;
  const bob = pose.moving > 0.1 ? (Math.abs(Math.sin(pose.walkPhase)) > 0.5 ? 1 : 0) : Math.round(bash * 3);
  const chestX = facingX * lean,
    chestY = facingY * lean * 0.5;
  drawLegs(image, rig, pose.walkPhase, pose.moving, solidColors([0x141628, 0x252a44, 0x363e60]), 7, 2);
  drawRobe(image, 0, -3, 6.6, chestX, -18 + bob, 4, ROBE.shield, { foldSpacing: 5, seed: (pose.seed * 7) | 0 });
  const droop = droopOf(pose);
  rig.add(5, () => {
    const headX = Math.round(chestX * 1.2 + facingX * 2.4 * droop),
      headY = Math.round(-18 + bob + chestY + 2 * droop);
    drawLantern(image, headX, headY, 12, 12, pose.lit, { isBox: 1, recalled: pose.recalled });
    drawFace(image, headX, headY - 5, facingX, facingY, 11);
  });
  const opening =
    phase === 'wind' && pose.attack === 1 ? 0.9 : phase === 'hit' && pose.attack === 1 ? 1.1 : pose.stun ? 1.2 : 0;
  const shieldAngle =
      angle + opening + (rig.cos > 0 ? 1 : -1) * 0.62 * Math.min(1, Math.abs(rig.cos) * 1.2) * (rig.sin > -0.4 ? 1 : 0),
    shieldForward = 6 + (phase === 'hit' && pose.attack === 0 ? 5 : 0) - bash * 7;
  const shieldRig = new Rig(image, shieldAngle + bash * 0.35);
  const shieldDrop = pose.stun ? 5 : bash * 3;
  rig.add(Math.sin(shieldAngle) * 8 + 1, () => {
    const corners = [
      [1.5, -8, 21 - shieldDrop],
      [1.5, 8, 21 - shieldDrop],
      [1.5, 8, 2 - shieldDrop],
      [1.5, -8, 2 - shieldDrop],
    ].map(([forward, right, up]) => shieldRig.point(shieldForward + forward, right, up));
    const backCorners = corners.map((corner) => [corner[0] - shieldRig.cos * 3, corner[1] - shieldRig.sin * 3]);
    const toPolygon = (points: number[][]) => points.flatMap((point) => [point[0] + chestX * 0.5, point[1]]);
    image.polygon(toPolygon(backCorners), solid(wood[1]));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      image.polygon(
        toPolygon([corners[i], corners[j], backCorners[j], backCorners[i]]),
        solid(i === 0 ? wood[3] : wood[1]),
      );
    }
    const isFront = facingY > -0.35 || Math.abs(facingX) > 0.5;
    image.polygon(toPolygon(corners), solid(isFront ? wood[2] : wood[1]));
    const pointOn = (across: number, down: number) => {
      const topLeft = corners[0],
        topRight = corners[1],
        bottomLeft = corners[3];
      return [
        topLeft[0] + (topRight[0] - topLeft[0]) * across + (bottomLeft[0] - topLeft[0]) * down + chestX * 0.5,
        topLeft[1] + (topRight[1] - topLeft[1]) * across + (bottomLeft[1] - topLeft[1]) * down,
      ];
    };
    const drawStripe = (fromAcross: number, fromDown: number, toAcross: number, toDown: number, color: number) => {
      const start = pointOn(fromAcross, fromDown),
        end = pointOn(toAcross, toDown);
      image.line(start[0], start[1], end[0], end[1], color);
    };
    drawStripe(0, 0, 1, 0, solid(wood[4]));
    drawStripe(0, 0, 0, 1, solid(wood[3]));
    drawStripe(1, 0, 1, 1, solid(wood[0]));
    drawStripe(0, 0.22, 1, 0.22, solid(metal[3]));
    drawStripe(0, 0.8, 1, 0.8, solid(metal[3]));
    drawStripe(0, 0.26, 1, 0.26, solid(metal[1]));
    drawStripe(0, 0.84, 1, 0.84, solid(metal[1]));
    if (Math.sin(shieldAngle) > 0.2) {
      const center = pointOn(0.5, 0.52);
      image.ring(
        center[0],
        center[1],
        3,
        1,
        pose.lit > 0.1 ? glow((pose.recalled ? amber : magenta)[1]) : solid(0xb08a5a),
      );
    }
  });
  if (phase && pose.attack === 1)
    addWeapon(rig, phase === 'wind' ? angle - 0.5 : angle, phase === 'wind' ? 0.3 : 0, phase === 'hit' ? 20 : 13, {
      chestX,
      chestY,
      poleLength: 8,
      isHot: phase === 'wind' && pose.progress > 0.72,
      handForward: phase === 'hit' ? 8 : 2,
      depthOffset: 3,
    });
  rig.draw();
};
PUPPETS.archer = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    facingX = rig.cos,
    facingY = rig.sin,
    phase = pose.phase;
  const lean = phase === 'hit' ? -2 : pose.stun ? -3 : pose.moving;
  const bob =
      pose.moving > 0.1
        ? Math.abs(Math.sin(pose.walkPhase)) > 0.5
          ? 1
          : 0
        : Math.sin(pose.time * 1.6 + pose.seed) > 0.3
          ? 1
          : 0,
    chestX = facingX * lean,
    chestY = facingY * lean * 0.5;
  drawLegs(image, rig, pose.walkPhase, pose.moving, solidColors([0x1c1026, 0x351e38, 0x4a2a48]), 9, 2);
  drawRobe(image, 0, -5, 4.4, chestX, -21 + bob, 2.4, ROBE.archer, {
    isRagged: 1,
    seed: (pose.seed * 5) | 0,
    foldSpacing: 3,
  });
  drawMantle(image, chestX, -22 + bob, 2.6, 6.2, 9, ROBE.archer, (pose.seed * 30) | 0);
  const droop = droopOf(pose);
  rig.add(4, () => {
    const headX = Math.round(chestX * 1.2 + facingX * 3 * droop),
      headY = Math.round(-21 + bob + chestY + 2.6 * droop);
    drawLantern(image, headX, headY, 9, 15, pose.lit, { recalled: pose.recalled });
    drawFace(image, headX, headY - 7, facingX, facingY, 9);
  });
  const isAiming = phase === 'wind' || phase === 'hit';
  const bowForward = isAiming ? 7 : 3,
    pull = phase === 'wind' ? clamp01(pose.progress * 1.5) * 5 : 0;
  rig.add(facingY * 7 + 1, () => {
    let previous = null;
    for (let i = 0; i <= 10; i++) {
      const ratio = (i / 10) * 2 - 1,
        point = rig.point(bowForward + (1 - ratio * ratio) * 5, isAiming ? 0 : 4, 13 + ratio * 12 - bob);
      if (previous)
        image.line(
          previous[0],
          previous[1],
          point[0],
          point[1],
          solid(i > 3 && i < 8 ? wood[4] : wood[3]),
          i > 3 && i < 8 ? 2 : 1,
        );
      previous = point;
    }
    const stringTop = rig.point(bowForward, isAiming ? 0 : 4, 25 - bob),
      stringBottom = rig.point(bowForward, isAiming ? 0 : 4, 1 - bob),
      nock = rig.point(bowForward - pull, isAiming ? 0 : 4, 13 - bob);
    image.line(stringTop[0], stringTop[1], nock[0], nock[1], solid(0xd9cdd2));
    image.line(nock[0], nock[1], stringBottom[0], stringBottom[1], solid(0xd9cdd2));
    if (phase === 'wind') {
      const arrowTip = rig.point(bowForward + 9 - pull, 0, 13 - bob);
      image.line(
        nock[0],
        nock[1],
        arrowTip[0],
        arrowTip[1],
        pose.progress > 0.75 ? glow(0xffffff) : glow(magenta[2]),
        1,
      );
      image.disc(arrowTip[0], arrowTip[1], 1.4, 1.4, glow(magenta[3]));
    }
    image.line(chestX, -17, nock[0], nock[1], ROBE.archer[2], 2);
  });
  rig.draw();
};
PUPPETS.thrower = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    facingX = rig.cos,
    facingY = rig.sin,
    phase = pose.phase;
  const lean =
    phase === 'wind' ? -2.5 * clamp01(pose.progress * 2) : phase === 'hit' ? 4 : pose.stun ? -3 : pose.moving;
  const bob =
      pose.moving > 0.1
        ? Math.abs(Math.sin(pose.walkPhase)) > 0.5
          ? 1
          : 0
        : Math.sin(pose.time * 2.4 + pose.seed) > 0
          ? 1
          : 0,
    chestX = facingX * lean,
    chestY = facingY * lean * 0.5;
  drawLegs(image, rig, pose.walkPhase, pose.moving, solidColors([0x20141c, 0x38242a, 0x4c3438]), 6, 2);
  drawRobe(image, 0, -3, 7.4, chestX, -14 + bob, 4.6, ROBE.thrower, {
    foldSpacing: 5,
    seed: (pose.seed * 3) | 0,
    taper: 1.4,
  });
  image.row(chestX - 6, -8, 13, solid(0x2a1a20));
  for (const i of [-4, 0, 4]) image.disc(chestX + i, -7, 1.6, 1.8, solid(0x855872));
  const droop = droopOf(pose);
  rig.add(4, () => {
    const headX = Math.round(chestX * 1.2 + facingX * 2.4 * droop),
      headY = Math.round(-14 + bob + chestY + 2 * droop);
    drawLantern(image, headX, headY, 14, 13, pose.lit, { isRound: 1, recalled: pose.recalled });
    drawFace(image, headX, headY - 6, facingX, facingY, 12);
  });
  if (phase !== 'hit') {
    const raise = phase === 'wind' ? clamp01(pose.progress * 1.8) : 0;
    const [jarX, jarY] = rig.point(lerp(6, -3, raise), 5, lerp(8, 24, raise));
    rig.add(facingY * 5 + raise * 9, () => {
      image.line(chestX + 2, -12, jarX, jarY + 2, ROBE.thrower[2], 2);
      drawBall(image, jarX, jarY, 4, solidColors([0x2f2440, 0x5a3d5a, 0x855872, 0xb37a86, 0xe3b2a4]));
      image.rect(jarX - 1, jarY - 6, 3, 2, solid(0x5a3d5a));
      if (pose.lit > 0.1) {
        const flame = pose.recalled ? amber : magenta;
        image.set(jarX, jarY - 7, glow(flame[3]));
        image.set(jarX + ((pose.time * 20) & 1), jarY - 8, glow(flame[2]));
      }
    });
  }
  rig.draw();
};
PUPPETS.watch = (image, pose) => {
  // night watch, elite duelist
  const rig = new Rig(image, pose.dir),
    angle = pose.dir,
    facingX = rig.cos,
    facingY = rig.sin,
    phase = pose.phase;
  const lean =
    phase === 'wind'
      ? -3 * clamp01(pose.progress * 2)
      : phase === 'hit'
        ? 6
        : phase === 'rec'
          ? 3 * (1 - pose.progress)
          : pose.stun
            ? -4
            : pose.moving * 2;
  const bob = pose.moving > 0.1 ? (Math.abs(Math.sin(pose.walkPhase)) > 0.5 ? 1 : 0) : 0,
    chestX = facingX * lean,
    chestY = facingY * lean * 0.5;
  drawLegs(image, rig, pose.walkPhase, pose.moving, solidColors([0x0f0d18, 0x1d1b2c, 0x2c2b40]), 10, 2);
  const capeOffset = pose.cape || [0, 0];
  drawRobe(image, capeOffset[0], -3, 7.6, chestX, -24 + bob, 4, ROBE.watch, {
    isRagged: 1,
    seed: 3,
    foldSpacing: 5,
    taper: 0.9,
  });
  image.polygon(
    [chestX - 7, -25 + bob, chestX + 7, -25 + bob, chestX + 5, -18 + bob, chestX - 5, -18 + bob],
    ROBE.watch[3],
  );
  image.row(chestX - 7, -25 + bob, 14, ROBE.watch[4]);
  image.row(chestX - 5, -12 + bob, 11, solid(0xb08a5a));
  image.column(chestX, -18 + bob, 6, solid(0xb08a5a));
  const droop = droopOf(pose);
  rig.add(8, () => {
    const headX = Math.round(chestX * 1.2 + facingX * 2.4 * droop),
      headY = Math.round(-25 + bob + chestY + 2 * droop);
    drawLantern(image, headX, headY, 11, 13, pose.lit, { recalled: pose.recalled });
    image.polygon(
      [headX - 6, headY - 13, headX + 6, headY - 13, headX + 3, headY - 18, headX - 3, headY - 18],
      ROBE.watch[2],
    );
    image.row(headX - 8, headY - 13, 16, ROBE.watch[3]);
    image.column(headX - 5, headY - 21, 8, solid(0xb08a5a));
    image.column(headX + 5, headY - 21, 8, solid(0xb08a5a));
    drawFace(image, headX, headY - 6, facingX, facingY, 11);
  });
  const isThrust = pose.attack === 2;
  const azimuth = isThrust ? angle : swingAngle(pose, angle, pose.attack ? 2.2 : -2.3, pose.attack ? -1.5 : 1.5),
    elevation = phase === 'wind' ? (isThrust ? 0.1 : 0.8) : phase === 'hit' ? 0 : -0.2;
  addWeapon(rig, phase ? azimuth : angle + 1.0, phase ? elevation : 0.9, isThrust && phase === 'hit' ? 26 : 21, {
    chestX,
    chestY,
    poleLength: 11,
    isHot: phase === 'wind' && pose.progress > 0.7,
    handHeight: 13,
    handForward: isThrust && phase === 'hit' ? 9 : isThrust && phase === 'wind' ? -3 : 4,
    shoulderHeight: 19,
    armColor: ROBE.watch[2],
  });
  rig.draw();
};
// ---------------------------------------------------------------- beasts
PUPPETS.moth = (image, pose) => {
  const flap = Math.abs(Math.sin(pose.time * 22 + pose.seed * 7)),
    wingWidth = 3 + flap * 5,
    shades = solidColors([0x3a3a62, 0x6c6e9c, 0xa3a6cc, 0xdcdcf4]),
    isAttacking = pose.phase === 'wind' || pose.phase === 'hit';
  for (const side of [-1, 1]) {
    image.polygon(
      [side, -1, side * wingWidth, -4 - flap * 3, side * (wingWidth + 1), 0, side * 2, 2],
      isAttacking ? glow(magenta[2]) : shades[side < 0 ? 2 : 1],
    );
    image.polygon([side, 0, side * wingWidth * 0.7, 4, side * 1, 3], isAttacking ? glow(magenta[1]) : shades[1]);
    image.set(side * (wingWidth - 2), -2, isAttacking ? glow(0xffffff) : shades[3]);
  }
  image.rect(-1, -2, 2, 6, solid(0x221c38));
  const eyeX = Math.cos(pose.dir) * 2;
  image.set(eyeX - 1, -2, glow(magenta[2]));
  image.set(eyeX + 1, -2, glow(magenta[2]));
  image.set(-2, -5, shades[2]);
  image.set(2, -5, shades[2]);
};
const FUR = solidColors([0x0b1026, 0x152042, 0x22345e, 0x35527e, 0x6f97b4]),
  BONE = solidColors([0x453a58, 0x7d7290, 0xb3a7b8, 0xe0d5d8, 0xfaf4ea]);
PUPPETS.angler = (image, pose) => {
  // a low beast under a mask of bone; the lamp on its stalk is the bait
  const rig = new Rig(image, pose.dir),
    phase = pose.phase,
    crouch = phase === 'wind' ? 3.4 * clamp01(pose.progress * 2) : 0,
    lunge = phase === 'hit' ? 6 : 0,
    gait = pose.moving,
    hide = pose.hide || 0,
    sink = hide * 7,
    bodyHeight =
      9 - crouch * 0.7 + (phase === 'hit' ? 3 : 0) + (gait > 0.1 ? Math.abs(Math.sin(pose.walkPhase * 1.3)) * 1.2 : 0),
    breath = Math.sin(pose.time * 3 + pose.seed * 9) * 0.4;
  const lengthScale = lerp(0.52, 1, Math.min(1, Math.abs(rig.cos) * 1.35)),
    widthScale = lerp(1.25, 1, Math.min(1, Math.abs(rig.cos) * 1.35)),
    pointAt = (forward: number, right: number, up: number) => rig.point(forward * lengthScale, right * widthScale, up); // from the front or behind the body is shortened, or it would be a tube
  for (const [forward, right, phaseOffset] of [
    [6, 5, 0],
    [6, -5, 3.1],
    [-8, 4.4, 3.4],
    [-8, -4.4, 0.3],
  ]) {
    if (hide > 0.5) break;
    const side = forward > 0 ? 1 : -1,
      swing =
        Math.sin(pose.walkPhase * 1.3 + phaseOffset) * 5 * gait +
        (phase === 'hit' ? side * 9 : phase === 'wind' ? side * 1.5 : 0),
      lift = Math.max(0, Math.cos(pose.walkPhase * 1.3 + phaseOffset)) * 3.4 * gait + (phase === 'hit' ? 2.5 : 0),
      knee: Vec3 = [(forward + swing * 0.4 - side) * lengthScale, right * 1.55 * widthScale, 4.6 + lift * 0.4],
      foot: Vec3 = [(forward + swing + 1) * lengthScale, right * 1.5 * widthScale, lift + 0.5];
    rig
      .segment([forward * lengthScale, right * widthScale, bodyHeight - 1], knee, FUR[2], 3)
      .segment(knee, foot, FUR[1], 3);
    rig.add(rig.point(...foot)[2] + 1, () => {
      const toe = rig.point(foot[0] + 1.6, foot[1], foot[2]);
      image.row(Math.round(toe[0]) - 1, Math.round(toe[1]), 3, BONE[2]);
    });
  }
  const tailSway = Math.sin(pose.time * 5 + pose.seed) * 3;
  rig
    .segment(
      [-12 * lengthScale, 0, bodyHeight + 1 - sink],
      [-19 * lengthScale, tailSway, bodyHeight + 6 - sink * 0.6],
      FUR[1],
      3,
    )
    .ball(-19.5 * lengthScale, tailSway, bodyHeight + 6.5 - sink * 0.6, 2, FUR);
  rig
    .ball(-8.5 * lengthScale, 0, bodyHeight - 0.2 - sink + breath, 5.2 * widthScale, FUR)
    .ball(-1 * lengthScale, 0, bodyHeight + 1.6 - sink + breath, 6.6 * widthScale, FUR)
    .ball(6 * lengthScale, 0, bodyHeight + 2.6 - crouch * 0.5 - sink, 6.4 * widthScale, FUR);
  for (let i = 0; i < 5; i++) {
    const forward = -9 + i * 3.8,
      spineLength = 3.2 + (i > 0 && i < 4 ? 1.8 : 0) + (phase ? 1.4 : 0),
      spineHeight = bodyHeight + 6.2 + (i > 1 ? 1.4 : 0) - sink;
    rig.add(pointAt(forward, 0, bodyHeight + 11)[2] + 3, () => {
      const spineRoot = pointAt(forward, 0, spineHeight),
        spineTip = pointAt(forward - 2.6, 0, spineHeight + spineLength);
      image.line(spineRoot[0], spineRoot[1], spineTip[0], spineTip[1], BONE[1], 2);
      image.set(spineTip[0], spineTip[1], BONE[3]);
    });
  }
  const jaw =
      phase === 'wind' ? 1.5 + 4 * clamp01(pose.progress * 1.5) : phase === 'hit' ? 5.5 : pose.lit > 0.5 ? 1.6 : 0.4,
    headForward = 12.5 + lunge,
    headHeight = bodyHeight + 3.6 - crouch * 0.5 - sink,
    isLit = pose.lit > 0.1;
  rig.ball((headForward + 2.5) * lengthScale, 0, headHeight - 5 - jaw * 0.75, 3.6 * widthScale, FUR, -2);
  rig.add(pointAt(headForward + 5, 0, headHeight)[2] + 1, () => {
    if (jaw < 1) return;
    const mouth = pointAt(headForward + 4, 0, headHeight - 3.4 - jaw * 0.3);
    image.disc(mouth[0], mouth[1], 3.2 * widthScale, 1 + jaw * 0.5, isLit ? glow(magenta[1]) : solid(0x1a0f24));
  });
  rig.add(pointAt(headForward + 5, 0, headHeight)[2] + 4, () => {
    for (const right of [-4.4, 4.4]) {
      const earRoot = pointAt(headForward - 2, right, headHeight + 4),
        earTip = pointAt(headForward - 7, right * 1.45, headHeight + 6.8);
      image.line(earRoot[0], earRoot[1], earTip[0], earTip[1], BONE[1], 2);
      image.set(earTip[0], earTip[1], BONE[3]);
    }
    const skull = pointAt(headForward, 0, headHeight + 1),
      snout = pointAt(headForward + 5.5, 0, headHeight - 1.4);
    drawBall(image, skull[0], skull[1], 5.8 * widthScale, BONE);
    drawBall(image, (skull[0] + snout[0]) / 2, (skull[1] + snout[1]) / 2 + 0.4, 4.9 * widthScale, BONE);
    drawBall(image, snout[0], snout[1], 4 * widthScale, BONE);
    if (rig.sin > -0.6)
      for (const right of [-3.4, 3.4]) {
        const eye = pointAt(headForward + 3.4, right, headHeight + 0.8),
          nostril = pointAt(headForward + 8.8, right * 0.35, headHeight - 1);
        image.disc(eye[0], eye[1], 2, 1.8, OUTLINE);
        if (isLit)
          image.rect(
            Math.round(eye[0]) - 1,
            Math.round(eye[1]) - 1,
            2,
            2,
            glow(pose.lit > 1.5 ? 0xffffff : magenta[2]),
          );
        if (rig.sin > 0.2) image.set(nostril[0], nostril[1], OUTLINE);
      }
    if (rig.sin > -0.5)
      for (const right of [-2.8, 0, 2.8]) {
        const tooth = pointAt(headForward + 7, right, headHeight - 4.4);
        image.column(Math.round(tooth[0]), Math.round(tooth[1]), 2, BONE[4]);
      }
  });
  // the lure
  const stalkRoot = pointAt(headForward - 1, 0, headHeight + 5.5),
    lureHeight = hide > 0.5 ? 7 : 12,
    sway = Math.sin(pose.time * 1.9 + pose.seed) * 2,
    stalkTop = pointAt(headForward + 4, sway, headHeight + lureHeight),
    lure = pointAt(headForward + 9.5, sway * 1.4, headHeight + lureHeight - 4.5);
  rig.add(30, () => {
    image.line(stalkRoot[0], stalkRoot[1], stalkTop[0], stalkTop[1], FUR[3]);
    image.line(stalkTop[0], stalkTop[1], lure[0], lure[1], FUR[3]);
    const lureColors =
      pose.lit > 0.3
        ? [glow(magenta[1]), glow(magenta[2]), glow(magenta[3])]
        : [glow(amber[1]), glow(amber[2]), glow(amber[3])];
    image.disc(lure[0], lure[1] + 1, 2.2, 2.4, lureColors[0]);
    image.disc(lure[0], lure[1] + 1, 1.3, 1.5, lureColors[1]);
    image.set(lure[0], lure[1] + 1, lureColors[2]);
    image.row(Math.round(lure[0]) - 1, Math.round(lure[1]) - 2, 3, OUTLINE);
  });
  rig.draw();
};
const STONE = solidColors(stone);
const mixPoints = (from: Vec3, to: Vec3, amount: number): Vec3 => [
  lerp(from[0], to[0], amount),
  lerp(from[1], to[1], amount),
  lerp(from[2], to[2], amount),
];
/** 石の敵の攻撃ごとの、拳を振りかぶる所と打ち下ろす所。前へたたきつける、片腕で払う、左右の足もとをたたく */
const GOLEM_BLOWS: ((right: number) => [Vec3, Vec3])[] = [
  (right) => [
    [2, right * 8, 72],
    [30, right * 7, 5],
  ],
  () => [
    [-22, 34, 42],
    [3, -36, 16],
  ],
  (right) => [
    [2, right * 34, 58],
    [4, right * 34, 5],
  ],
];
PUPPETS.golem = (image, pose) => {
  // the false lamp
  const rig = new Rig(image, pose.dir),
    phase = pose.phase,
    raised = pose.rise ?? 1,
    attack = pose.attack || 0;
  const lean =
    phase === 'wind'
      ? -3 * clamp01(pose.progress * 1.6)
      : phase === 'hit'
        ? 7
        : phase === 'rec'
          ? 5 * (1 - pose.progress)
          : 0;
  const bob = pose.moving > 0.1 ? Math.abs(Math.sin(pose.walkPhase)) * 2 : 0,
    hipHeight = lerp(0, 16, raised),
    chestX = rig.cos * lean,
    chestY = rig.sin * lean * 0.5;
  for (const right of [-6, 6]) {
    const phaseOffset = right > 0 ? Math.PI : 0,
      swing = Math.sin(pose.walkPhase + phaseOffset) * 5 * pose.moving,
      lift = Math.max(0, Math.cos(pose.walkPhase + phaseOffset)) * 4 * pose.moving;
    if (raised > 0.2) {
      rig.segment([0, right, hipHeight], [swing, right * 1.2, 4 + lift], STONE[1], 7, -4);
      rig.ball(swing + 1, right * 1.2, 3 + lift, 5, STONE, -3);
    }
  }
  const drawBlock = (x: number, y: number, width: number, height: number, shades: number[] = STONE) => {
    image.rect(x, y, width, height, shades[2]);
    image.row(x, y, width, shades[4]);
    image.column(x, y, height, shades[3]);
    image.column(x + 1, y, height, shades[3]);
    image.column(x + width - 1, y, height, shades[1]);
    image.column(x + width - 2, y, height, shades[1]);
    image.row(x, y + height - 1, width, shades[1]);
  };
  rig.add(3, () => {
    const centerX = Math.round(chestX),
      baseY = Math.round(-hipHeight - bob + chestY * 0.5);
    drawBlock(centerX - 10, baseY - 5, 21, 6);
    drawBlock(centerX - 8, baseY - 20, 17, 16);
    image.row(centerX - 8, baseY - 13, 17, STONE[1]);
    drawBlock(centerX - 12, baseY - 25, 25, 5);
  });
  rig.add(9, () => {
    const centerX = Math.round(chestX * 1.5),
      baseY = Math.round(-hipHeight - bob - 25 + chestY);
    drawBlock(centerX - 8, baseY - 12, 17, 12);
    const lit = pose.lit,
      eyeColors = pose.fake
        ? [glow(0xffa04a), glow(0xffd890)]
        : lit > 1.5
          ? [glow(0xffffff), glow(0xffffff)]
          : lit > 0.1
            ? [glow(magenta[1]), glow(magenta[3])]
            : [solid(0x1b1530), solid(0x241c3c)];
    image.rect(centerX - 6, baseY - 10, 5, 8, eyeColors[0]);
    image.rect(centerX + 2, baseY - 10, 5, 8, eyeColors[0]);
    image.rect(centerX - 5, baseY - 8, 3, 5, eyeColors[1]);
    image.rect(centerX + 3, baseY - 8, 3, 5, eyeColors[1]);
    image.polygon(
      [centerX - 16, baseY - 12, centerX + 17, baseY - 12, centerX + 9, baseY - 19, centerX - 8, baseY - 19],
      STONE[2],
    );
    image.row(centerX - 16, baseY - 13, 33, STONE[1]);
    image.row(centerX - 14, baseY - 14, 29, STONE[3]);
    image.row(centerX - 8, baseY - 19, 17, STONE[4]);
    drawBlock(centerX - 3, baseY - 23, 7, 4);
    image.set(centerX - 17, baseY - 14, STONE[3]);
    image.set(centerX + 17, baseY - 14, STONE[2]);
    image.row(centerX - 6, baseY - 20, 5, solid(0x2f877e));
  });
  if (raised > 0.3)
    for (const right of [-1, 1]) {
      const shoulder: Vec3 = [lean * 0.8, right * 11, hipHeight + 18 + bob],
        rest: Vec3 = [shoulder[0] + 3, right * 19, shoulder[2] - 10];
      let hand: Vec3 = [...rest];
      if (phase && (attack !== 1 || right === 1)) {
        // 振りかぶった所と、打ち下ろした所。打ち下ろす所は、攻撃が当たる所に合わせる
        const [drawn, struck] = GOLEM_BLOWS[attack](right);
        if (phase === 'wind') hand = mixPoints(rest, drawn, easeOut(clamp01(pose.progress * 1.5)));
        else if (phase === 'rec') hand = mixPoints(struck, rest, clamp01(pose.progress * 2 - 1));
        else if (attack === 1) {
          const angle = lerp(2.3, -1.5, easeOut(pose.progress));
          hand = [Math.cos(angle) * 36, Math.sin(angle) * 36, 16];
        } else hand = mixPoints(drawn, struck, easeOut(pose.progress));
      }
      // 足もとより手前に出た拳は、地面に隠れて見えなくなるので、足もとの高さで止める
      hand[2] = Math.max(hand[2], hand[0] * rig.sin + hand[1] * rig.cos + 3);
      const elbow = mixPoints(shoulder, hand, 0.5);
      elbow[1] += right * 4;
      rig.ball(...shoulder, 4.6, STONE);
      rig.segment(shoulder, elbow, STONE[2], 5);
      rig.segment(elbow, hand, STONE[1], 5);
      rig.ball(...hand, 6.4, STONE, 2);
    }
  rig.draw();
};
// ---------------------------------------------------------------- small birds, ambience
PUPPETS.bird = (image, pose) => {
  const shades = solidColors([0x2a2440, 0x54506e, 0xa8a2b8]);
  if (pose.fly) {
    const isWingUp = Math.sin(pose.time * 26 + pose.seed) > 0;
    image.rect(-1, -1, 3, 2, shades[1]);
    if (isWingUp) {
      image.line(-1, -1, -4, -4, shades[2]);
      image.line(1, -1, 4, -4, shades[2]);
    } else {
      image.line(-1, 0, -4, 2, shades[2]);
      image.line(1, 0, 4, 2, shades[2]);
    }
  } else {
    const side = Math.cos(pose.dir) > 0 ? 1 : -1,
      peckDepth = pose.peck ? 2 : 0;
    image.rect(-1, -4, 3, 3, shades[1]);
    image.set(side * 2, -5 + peckDepth, shades[2]);
    image.set(side * 3, -5 + peckDepth, solid(0xec8a32));
    image.set(-side * 2, -3, shades[0]);
    image.set(0, -1, shades[0]);
    image.set(1, -1, shades[0]);
  }
};
