// 色と、点を打って描く絵。canvas を使わないので、Node.js でも動く
import { lerp } from '../../math/numbers';
import { hash } from '../../math/random';

// smooth value noise (tileable when period given)
export const valueNoise = (x: number, y: number, seed = 0, period = 0) => {
  const cellX = Math.floor(x),
    cellY = Math.floor(y),
    fractionX = x - cellX,
    fractionY = y - cellY;
  const wrap = (index: number) => (period ? ((index % period) + period) % period : index);
  const blendX = fractionX * fractionX * (3 - 2 * fractionX),
    blendY = fractionY * fractionY * (3 - 2 * fractionY);
  return lerp(
    lerp(hash(wrap(cellX), wrap(cellY), seed), hash(wrap(cellX + 1), wrap(cellY), seed), blendX),
    lerp(hash(wrap(cellX), wrap(cellY + 1), seed), hash(wrap(cellX + 1), wrap(cellY + 1), seed), blendX),
    blendY,
  );
};

// ---- colour: 0xRRGGBB → ABGR uint32. alpha 255 = lit, 250 = fully emissive, 245 = half emissive
export const solid = (hex: number, alpha = 255) =>
  ((alpha << 24) | ((hex & 255) << 16) | (hex & 0xff00) | (hex >>> 16)) >>> 0;
export const glow = (hex: number) => solid(hex, 250);
export const halfGlow = (hex: number) => solid(hex, 245);
/** 色の並びを、そのままの色と、光る色にする */
export const solidColors = (colors: number[]) => colors.map((color) => solid(color));
export const glowColors = (colors: number[]) => colors.map((color) => glow(color));
export const mixColors = (from: number, to: number, ratio: number) => {
  const red = lerp((from >> 16) & 255, (to >> 16) & 255, ratio),
    green = lerp((from >> 8) & 255, (to >> 8) & 255, ratio),
    blue = lerp(from & 255, to & 255, ratio);
  return (Math.round(red) << 16) | (Math.round(green) << 8) | Math.round(blue);
};

// ---- PixelImage: a raw RGBA pixel buffer with aliased primitives (no canvas, works in node too)
export class PixelImage {
  width: number;
  height: number;
  pixels: Uint32Array;
  /** 書く位置に足す、原点のずれ */
  originX: number;
  originY: number;
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.pixels = new Uint32Array(width * height);
    this.originX = 0;
    this.originY = 0;
  }
  set(x: number, y: number, color: number) {
    x = (x + this.originX) | 0;
    y = (y + this.originY) | 0;
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.pixels[y * this.width + x] = color;
  }
  get(x: number, y: number) {
    x = (x + this.originX) | 0;
    y = (y + this.originY) | 0;
    return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.pixels[y * this.width + x] : 0;
  }
  // tint an existing pixel, keeps alpha
  mix(x: number, y: number, hex: number, ratio: number) {
    const current = this.get(x, y);
    if (!current) return;
    const red = lerp(current & 255, (hex >> 16) & 255, ratio) | 0,
      green = lerp((current >> 8) & 255, (hex >> 8) & 255, ratio) | 0,
      blue = lerp((current >> 16) & 255, hex & 255, ratio) | 0;
    this.set(x, y, ((current & 0xff000000) | (blue << 16) | (green << 8) | red) >>> 0);
  }
  rect(x: number, y: number, width: number, height: number, color: number) {
    for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) this.set(x + i, y + j, color);
  }
  row(x: number, y: number, width: number, color: number) {
    for (let i = 0; i < width; i++) this.set(x + i, y, color);
  }
  column(x: number, y: number, height: number, color: number) {
    for (let i = 0; i < height; i++) this.set(x, y + i, color);
  }
  frame(x: number, y: number, width: number, height: number, color: number) {
    this.row(x, y, width, color);
    this.row(x, y + height - 1, width, color);
    this.column(x, y, height, color);
    this.column(x + width - 1, y, height, color);
  }
  line(fromX: number, fromY: number, toX: number, toY: number, color: number, thickness = 1) {
    fromX = Math.round(fromX);
    fromY = Math.round(fromY);
    toX = Math.round(toX);
    toY = Math.round(toY);
    const distanceX = Math.abs(toX - fromX),
      distanceY = -Math.abs(toY - fromY),
      stepX = fromX < toX ? 1 : -1,
      stepY = fromY < toY ? 1 : -1;
    let error = distanceX + distanceY;
    for (let count = 0; count < 4000; count++) {
      if (thickness <= 1) this.set(fromX, fromY, color);
      else {
        const offset = (thickness - 1) >> 1;
        this.rect(fromX - offset, fromY - offset, thickness, thickness, color);
      }
      if (fromX === toX && fromY === toY) break;
      const doubledError = 2 * error;
      if (doubledError >= distanceY) {
        error += distanceY;
        fromX += stepX;
      }
      if (doubledError <= distanceX) {
        error += distanceX;
        fromY += stepY;
      }
    }
  }
  disc(centerX: number, centerY: number, radiusX: number, radiusY: number, color: number) {
    radiusY = radiusY ?? radiusX;
    for (let y = Math.ceil(centerY - radiusY); y <= centerY + radiusY; y++) {
      const squared = 1 - ((y - centerY) / radiusY) ** 2;
      if (squared < 0) continue;
      const halfWidth = radiusX * Math.sqrt(squared);
      for (let x = Math.ceil(centerX - halfWidth); x <= centerX + halfWidth; x++) this.set(x, y, color);
    }
  }
  ring(centerX: number, centerY: number, radius: number, thickness: number, color: number, squash = 1) {
    for (let y = -radius - 1; y <= radius + 1; y++)
      for (let x = -radius - 1; x <= radius + 1; x++) {
        const distance = Math.hypot(x, y / squash);
        if (distance <= radius + 0.3 && distance > radius - thickness + 0.3) this.set(centerX + x, centerY + y, color);
      }
  }
  polygon(points: number[], color: number) {
    // points: flat [x,y,x,y…], even-odd scanline fill
    let top = 1e9,
      bottom = -1e9;
    for (let i = 1; i < points.length; i += 2) {
      top = Math.min(top, points[i]);
      bottom = Math.max(bottom, points[i]);
    }
    for (let y = Math.floor(top); y <= bottom; y++) {
      const scanY = y + 0.5,
        crossings = [];
      for (let i = 0; i < points.length; i += 2) {
        const j = (i + 2) % points.length,
          startY = points[i + 1],
          endY = points[j + 1];
        if (startY <= scanY !== endY <= scanY)
          crossings.push(points[i] + ((scanY - startY) / (endY - startY)) * (points[j] - points[i]));
      }
      crossings.sort((first, second) => first - second);
      for (let i = 0; i + 1 < crossings.length; i += 2)
        for (let x = Math.round(crossings[i]); x < Math.round(crossings[i + 1]); x++) this.set(x, y, color);
    }
  }
  // 1px outline around opaque pixels
  outline(color: number) {
    const { width, height, pixels } = this,
      before = pixels.slice();
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        if (before[y * width + x]) continue;
        const isFilled = (i: number, j: number) => i >= 0 && j >= 0 && i < width && j < height && before[j * width + i];
        if (isFilled(x - 1, y) || isFilled(x + 1, y) || isFilled(x, y - 1) || isFilled(x, y + 1))
          pixels[y * width + x] = color;
      }
    return this;
  }
  // per pixel function: paint(x, y, current) → colour | undefined
  each(paint: (x: number, y: number, color: number) => number | undefined) {
    for (let y = 0; y < this.height; y++)
      for (let x = 0; x < this.width; x++) {
        const result = paint(x, y, this.pixels[y * this.width + x]);
        if (result !== undefined) this.pixels[y * this.width + x] = result;
      }
    return this;
  }
}
