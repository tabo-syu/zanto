// Seamless 128x128 material blocks (8x8 tiles) and the shared texture atlas packer.
import { PixelImage, solid, mixColors, valueNoise } from './pixels';
import { Random, hash } from '../../math/random';

const BLOCK_SIZE = 128;

/** 絵の一枚の、置き方 */
export interface Placement {
  /** 足元の点。絵の左上から */
  anchorX: number;
  anchorY: number;
  /** 風に揺れる幅と、そのために左右に空けた幅 */
  swayWidth?: number;
  padding?: number;
  sway?: number;
  /** 1: 床に寝かせる、壁に貼る */
  floor?: number;
  face?: number;
}
/** アトラスの中の一枚。左上の点と、大きさ */
export interface Cell extends Placement {
  atlasX: number;
  atlasY: number;
  width: number;
  height: number;
}
export type CellMap = Record<string, Cell>;
interface Shelf {
  x: number;
  y: number;
  height: number;
}
export class Atlas {
  image: PixelImage;
  /** 高さの近い絵を並べる段 */
  shelves: Shelf[] = [];
  y = 0;
  cells: CellMap = {};
  constructor(width: number, height: number) {
    this.image = new PixelImage(width, height);
  }
  allocate(width: number, height: number) {
    let best: Shelf | null = null;
    for (const shelf of this.shelves)
      if (
        shelf.height >= height &&
        shelf.height <= height * 1.6 + 4 &&
        shelf.x + width <= this.image.width &&
        (!best || shelf.height < best.height)
      )
        best = shelf;
    if (!best) {
      best = { x: 0, y: this.y, height };
      this.y += height;
      if (this.y > this.image.height) throw new Error('atlas full');
      this.shelves.push(best);
    }
    const area = { x: best.x, y: best.y, width, height };
    best.x += width;
    return area;
  }
  add(name: string, source: PixelImage, placement: Partial<Placement> = {}) {
    const area = this.allocate(source.width + 1, source.height + 1);
    const image = this.image;
    for (let j = 0; j < source.height; j++)
      image.pixels.set(
        source.pixels.subarray(j * source.width, (j + 1) * source.width),
        (area.y + j) * image.width + area.x,
      );
    const cell = {
      atlasX: area.x,
      atlasY: area.y,
      width: source.width,
      height: source.height,
      anchorX: placement.anchorX ?? source.width / 2,
      anchorY: placement.anchorY ?? source.height,
      ...placement,
    };
    this.cells[name] = cell;
    return cell;
  }
}
export class TileImage extends PixelImage {
  // wrapping writes
  override set(x: number, y: number, color: number) {
    x = (((x | 0) % this.width) + this.width) % this.width;
    y = (((y | 0) % this.height) + this.height) % this.height;
    this.pixels[y * this.width + x] = color;
  }
  override get(x: number, y: number) {
    x = (((x | 0) % this.width) + this.width) % this.width;
    y = (((y | 0) % this.height) + this.height) % this.height;
    return this.pixels[y * this.width + x];
  }
}
export const voronoi = (x: number, y: number, cell: number, seed: number, period: number) => {
  // returns [id, nearest, second, offsetX, offsetY]
  const cellX = Math.floor(x / cell),
    cellY = Math.floor(y / cell),
    cellsAcross = period / cell;
  let nearest = 1e9,
    second = 1e9,
    id = 0,
    offsetX = 0,
    offsetY = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const gridX = cellX + i,
        gridY = cellY + j,
        wrappedX = ((gridX % cellsAcross) + cellsAcross) % cellsAcross,
        wrappedY = ((gridY % cellsAcross) + cellsAcross) % cellsAcross;
      const pointX = (gridX + 0.15 + 0.7 * hash(wrappedX, wrappedY, seed)) * cell,
        pointY = (gridY + 0.15 + 0.7 * hash(wrappedX, wrappedY, seed + 7)) * cell;
      const distance = Math.hypot(pointX - x, (pointY - y) * 1.15);
      if (distance < nearest) {
        second = nearest;
        nearest = distance;
        id = wrappedY * 97 + wrappedX;
        offsetX = pointX - x;
        offsetY = pointY - y;
      } else if (distance < second) second = distance;
    }
  return [id, nearest, second, offsetX, offsetY];
};
export const drawCrack = (
  image: PixelImage,
  random: Random,
  x: number,
  y: number,
  length: number,
  color: number,
  edgeColor?: number,
) => {
  let angle = random.between(0, 6.28);
  for (let i = 0; i < length; i++) {
    image.set(x, y, color);
    if (edgeColor) {
      const below = image.get(x, y + 1);
      if (below !== color) image.set(x, y + 1, edgeColor);
    }
    angle += random.between(-0.7, 0.7);
    x += Math.cos(angle) * 1.2;
    y += Math.sin(angle);
  }
};

type Paint = (image: PixelImage, random: Random) => void;
/** 地面と壁の模様。atlasX と atlasY は、アトラスに描いた後で決まる */
interface Material {
  name: string;
  face: number;
  paint: Paint;
  atlasX: number;
  atlasY: number;
}
export const MATERIALS: Record<string, Material> = {};
const defineMaterial = (name: string, face: number, paint: Paint) => {
  MATERIALS[name] = { name, face, paint, atlasX: 0, atlasY: 0 };
};

// ---------- tops
defineMaterial('slab', 0, (image, random) => {
  const mid = 0x85808e,
    light = 0x918c99,
    dark = 0x787383,
    seam = 0x524d62,
    highlight = 0xaaa5b1;
  for (let row = 0; row < 8; row++) {
    let x = random.integer(0, 20);
    const end = x + BLOCK_SIZE;
    while (x < end) {
      let width = random.pick([20, 24, 28, 32, 36]);
      if (end - x - width < 16) width = end - x;
      const color = random.pick([mid, mid, mid, light, dark]);
      const y = row * 16;
      image.rect(x, y, width, 16, solid(color));
      image.row(x, y, width - 1, solid(mixColors(color, highlight, 0.34)));
      image.column(x, y, 15, solid(mixColors(color, highlight, 0.2)));
      image.row(x, y + 15, width, solid(seam));
      image.column(x + width - 1, y, 16, solid(seam));
      if (random.chance(0.4)) {
        const size = random.integer(1, 3);
        for (let i = 0; i < size; i++)
          for (let j = 0; j < size - i; j++) image.set(x + width - 2 - i, y + 14 - j, solid(seam));
      }
      if (random.chance(0.22))
        drawCrack(
          image,
          random,
          x + random.integer(4, width - 5),
          y + random.integer(3, 12),
          random.integer(5, 14),
          solid(mixColors(color, seam, 0.75)),
          solid(mixColors(color, highlight, 0.25)),
        );
      if (random.chance(0.12)) {
        const markX = x + (width >> 1) - 3,
          markY = y + 5;
        image.frame(markX, markY, 6, 6, solid(mixColors(color, seam, 0.5)));
        image.set(markX + 2, markY + 2, solid(mixColors(color, seam, 0.5)));
        image.set(markX + 3, markY + 3, solid(mixColors(color, seam, 0.5)));
      }
      for (let i = 0; i < 3; i++)
        image.set(
          x + random.integer(2, width - 4),
          y + random.integer(2, 13),
          solid(mixColors(color, random.chance(0.5) ? seam : highlight, 0.22)),
        );
      x += width;
    }
  }
});
defineMaterial('street', 0, (image) => {
  const mid = 0x6f6b7c,
    light = 0x7c7888,
    dark = 0x625e70,
    seam = 0x474357,
    highlight = 0x95909f;
  image.each((x, y) => {
    const [id, nearest, second, offsetX, offsetY] = voronoi(x + 0.5, y + 0.5, 8, 11, BLOCK_SIZE);
    const variant = hash(id, 3);
    let color = variant < 0.25 ? light : variant < 0.5 ? dark : mid;
    if (second - nearest < 1.25) color = seam;
    else if (second - nearest < 2.6 && offsetX > 0 && offsetY > 0) color = mixColors(color, highlight, 0.5);
    else if (second - nearest < 2.4 && offsetY < 0) color = mixColors(color, seam, 0.35);
    return solid(color);
  });
});
defineMaterial('grass', 0, (image, random) => {
  const mid = 0x2f7c78,
    light = 0x3b8f82,
    dark = 0x276c6e,
    deep = 0x205c63,
    highlight = 0x74c9a6;
  image.each((x, y) => {
    const noise =
      valueNoise(x / 16, y / 16, 5, 8) * 0.65 + valueNoise(x / 8, y / 8, 9, 16) * 0.35 + (hash(x, y, 2) - 0.5) * 0.1;
    return solid(noise > 0.62 ? light : noise > 0.42 ? mid : noise > 0.3 ? dark : deep);
  });
  for (let i = 0; i < 210; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127),
      color = random.pick([highlight, 0x58b096, 0x4aa08d]);
    image.set(x, y, solid(mixColors(mid, color, 0.75)));
    image.set(x, y - 1, solid(color));
    if (random.chance(0.45)) {
      image.set(x + 1, y, solid(mixColors(mid, color, 0.5)));
      image.set(x + 1, y - 1, solid(mixColors(mid, color, 0.7)));
      image.set(x + 1, y - 2, solid(color));
    }
    image.set(x, y + 1, solid(deep));
  }
  for (let i = 0; i < 14; i++)
    image.set(random.integer(0, 127), random.integer(0, 127), solid(random.pick([0xf2b8c6, 0xf7e3d0, 0xf2b8c6])));
});
defineMaterial('roof', 0, (image) => {
  const mid = 0x9c4e5e,
    light = 0xb86268,
    dark = 0x7e3d50,
    line = 0x56283f,
    highlight = 0xdc8a7e;
  image.each((x, y) => {
    const row = y >> 3,
      innerY = y & 7,
      innerX = (x + (row & 1) * 4) & 7,
      variant = hash(((x + (row & 1) * 4) >> 3) & 15, row & 15, 4);
    let color = innerX === 0 ? dark : innerX < 3 ? light : innerX < 6 ? mid : dark;
    if (variant < 0.09) color = mixColors(color, 0x3e2540, 0.4);
    else if (variant > 0.9) color = mixColors(color, highlight, 0.35);
    if (innerY === 7) color = line;
    else if (innerY === 6) color = mixColors(color, line, 0.5);
    else if (innerY === 0) color = mixColors(color, highlight, innerX > 0 && innerX < 5 ? 0.5 : 0.15);
    return solid(color);
  });
});
defineMaterial('planky', 0, (image, random) => {
  // boards running north-south
  const mid = 0x7c5b5c,
    light = 0x8f6d69,
    dark = 0x67494f,
    line = 0x35243a,
    highlight = 0xb08a7c;
  for (let i = 0; i < 16; i++) {
    const color = random.pick([mid, mid, light, dark]),
      x = i * 8;
    for (let y = 0; y < BLOCK_SIZE; y++) {
      image.row(x, y, 8, solid(color));
      image.set(x + 7, y, solid(line));
      image.set(x, y, solid(mixColors(color, highlight, 0.4)));
    }
    for (let count = 0; count < 7; count++) {
      const markX = x + random.integer(2, 5),
        markY = random.integer(0, 127);
      image.column(markX, markY, random.integer(5, 16), solid(mixColors(color, line, 0.28)));
    }
    const cut = random.integer(0, 127);
    image.row(x, cut, 8, solid(line));
    image.row(x, cut + 1, 7, solid(mixColors(color, highlight, 0.5)));
    image.set(x + 3, cut + 3, solid(line));
    image.set(x + 3, cut - 3, solid(line));
  }
});
defineMaterial('plankx', 0, (image, random) => {
  const mid = 0x7c5b5c,
    light = 0x8f6d69,
    dark = 0x67494f,
    line = 0x35243a,
    highlight = 0xb08a7c;
  for (let i = 0; i < 16; i++) {
    const color = random.pick([mid, mid, light, dark]),
      y = i * 8;
    image.rect(0, y, BLOCK_SIZE, 8, solid(color));
    image.row(0, y + 7, BLOCK_SIZE, solid(line));
    image.row(0, y, BLOCK_SIZE, solid(mixColors(color, highlight, 0.4)));
    for (let count = 0; count < 7; count++)
      image.row(
        random.integer(0, 127),
        y + random.integer(2, 5),
        random.integer(5, 16),
        solid(mixColors(color, line, 0.28)),
      );
    const cut = random.integer(0, 127);
    image.column(cut, y, 8, solid(line));
    image.set(cut + 3, y + 3, solid(line));
    image.set(cut - 3, y + 3, solid(line));
  }
});
defineMaterial('rock', 0, (image, random) => {
  const mid = 0x4b4f70,
    light = 0x575c7e,
    dark = 0x40435f,
    seam = 0x2b2d48,
    highlight = 0x767c9c;
  image.each((x, y) => {
    const warpedX = x + (valueNoise(x / 8, y / 8, 3, 16) - 0.5) * 7,
      warpedY = y + (valueNoise(x / 8, y / 8, 6, 16) - 0.5) * 7;
    const [id, nearest, second, , offsetY] = voronoi(warpedX, warpedY, 32, 21, BLOCK_SIZE);
    const variant = hash(id, 5);
    let color = variant < 0.3 ? light : variant < 0.6 ? dark : mid;
    if (second - nearest < 1 && hash(id, 8) < 0.7) color = seam;
    else if (second - nearest < 2.2 && offsetY > 0) color = mixColors(color, highlight, 0.38);
    return solid(color);
  });
  for (let i = 0; i < 60; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127),
      width = random.integer(1, 3);
    image.row(x, y, width, solid(highlight));
    image.row(x, y + 1, width, solid(light));
    image.row(x, y + 2, width, solid(seam));
  }
});
defineMaterial('dirt', 0, (image, random) => {
  const mid = 0x6b566c,
    light = 0x78627a,
    dark = 0x5b475e,
    deep = 0x47364d,
    highlight = 0x9a8296;
  image.each((x, y) => {
    const noise =
      valueNoise(x / 16, y / 16, 15, 8) * 0.6 + valueNoise(x / 8, y / 8, 19, 16) * 0.4 + (hash(x, y, 12) - 0.5) * 0.06;
    return solid(noise > 0.6 ? light : noise > 0.36 ? mid : dark);
  });
  for (let i = 0; i < 70; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127),
      width = random.integer(1, 3);
    image.row(x, y, width, solid(highlight));
    image.row(x, y + 1, width, solid(deep));
  }
});
defineMaterial('mud', 0, (image, random) => {
  const mid = 0x3a2c4c,
    light = 0x4a3a5c,
    dark = 0x2e2240;
  image.each((x, y) => {
    const noise = valueNoise(x / 16, y / 8, 35, 8);
    return solid(noise > 0.62 ? light : noise > 0.4 ? mid : dark);
  });
  for (let i = 0; i < 40; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127);
    image.row(x, y, random.integer(3, 7), solid(0x6c5a80));
  }
});
// indoor floor: worn 2x2 flags, broken by a gold inlay every four tiles
defineMaterial('intile', 0, (image, random) => {
  const light = 0x565276,
    dark = 0x504c70,
    line = 0x3d395c,
    highlight = 0x6b678c,
    gold = 0x9c7a5c;
  image.each((x, y) => {
    const tileY = y >> 5,
      shiftedX = (x + (tileY & 1) * 16) & 127,
      tileX = shiftedX >> 5,
      innerX = shiftedX & 31,
      innerY = y & 31,
      variant = hash(tileX, tileY, 44);
    let color = mixColors(
      variant < 0.5 ? light : dark,
      variant < 0.25 ? highlight : line,
      variant < 0.25 ? 0.16 : variant > 0.8 ? 0.22 : 0,
    );
    if (innerX === 31 || innerY === 31) color = line;
    else if (innerY === 0 || innerX === 0) color = mixColors(color, highlight, 0.35);
    return solid(color);
  });
  for (const [x, y] of [
    [31, 32],
    [95, 32],
    [15, 96],
    [79, 96],
  ])
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++) {
        const distance = Math.abs(i) + Math.abs(j);
        if (distance === 5 || distance < 2) image.set(x + i, y + j, solid(gold));
        else if (distance < 5) image.set(x + i, y + j, solid(0x47436a));
      }
  for (let i = 0; i < 7; i++)
    drawCrack(
      image,
      random,
      random.integer(0, 127),
      random.integer(0, 127),
      random.integer(8, 22),
      solid(line),
      solid(mixColors(light, highlight, 0.3)),
    );
});
defineMaterial('metal', 0, (image) => {
  const mid = 0x56637c,
    light = 0x687790,
    dark = 0x465269,
    line = 0x2a3348,
    highlight = 0x8fa0b6,
    rust = 0x66594f;
  image.each((x, y) => {
    const innerX = x & 31,
      innerY = y & 31,
      tileX = x >> 5,
      tileY = y >> 5;
    let color = hash(tileX, tileY, 77) < 0.4 ? dark : mid;
    if (innerX === 31 || innerY === 31) color = line;
    else if (innerX === 0 || innerY === 0) color = light;
    else {
      const grateX = x & 3,
        grateY = y & 3;
      if (innerX > 4 && innerX < 27 && innerY > 4 && innerY < 27) {
        if (hash(tileX, tileY, 78) < 0.62) {
          if (grateX < 2 && grateY < 2) color = line;
          else color = mixColors(color, light, grateX === 2 ? 0.3 : 0);
        }
      }
      if ((innerX === 2 || innerX === 29) && (innerY === 2 || innerY === 29)) color = highlight;
    }
    const noise = valueNoise(x / 16, y / 16, 31, 8);
    if (noise > 0.7 && hash(x, y, 9) < (noise - 0.66) * 5) color = mixColors(color, rust, 0.6);
    return solid(color);
  });
});
defineMaterial('grate', 0, (image) => {
  const mid = 0x7f8a9f,
    light = 0x98a2b2,
    dark = 0x6c768c,
    line = 0x2c3850;
  image.each((x, y) => {
    const innerX = x & 31,
      innerY = y & 31,
      variant = hash(x >> 5, y >> 5, 77);
    let color = variant < 0.35 ? dark : mid;
    if (innerX === 31 || innerY === 31) color = line;
    else if (innerX === 0 || innerY === 0) color = light;
    else if (variant < 0.5 && innerX > 5 && innerX < 26 && innerY > 5 && innerY < 26 && (x & 3) < 2 && (y & 3) < 2)
      color = mixColors(color, line, 0.7);
    else if ((innerX === 2 || innerX === 29) && (innerY === 2 || innerY === 29)) color = light;
    return solid(color);
  });
});
defineMaterial('sand', 0, (image, random) => {
  // dry river bed: broad tones, ripples only here and there, some grit
  const mid = 0x5d617b,
    light = 0x666a84,
    dark = 0x545872,
    deep = 0x474b66,
    highlight = 0x868aa3;
  image.each((x, y) => {
    const noise = valueNoise(x / 32, y / 16, 51, 4) * 0.62 + valueNoise(x / 16, y / 8, 52, 8) * 0.38,
      rippleArea = valueNoise(x / 32, y / 32, 53, 4);
    let color = noise > 0.6 ? light : noise < 0.36 ? dark : mid;
    if (rippleArea > 0.56) {
      const ripple = (y + valueNoise(x / 32, y / 32, 54, 4) * 26 + 64) % 9;
      if (ripple < 1) color = mixColors(color, deep, 0.55);
      else if (ripple < 2) color = mixColors(color, highlight, 0.28);
    }
    return solid(color);
  });
  for (let i = 0; i < 46; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127),
      width = random.integer(1, 3);
    image.row(x, y, width, solid(highlight));
    image.row(x, y + 1, width, solid(deep));
  }
  for (let i = 0; i < 5; i++)
    drawCrack(
      image,
      random,
      random.integer(0, 127),
      random.integer(0, 127),
      random.integer(8, 16),
      solid(deep),
      solid(mixColors(mid, highlight, 0.3)),
    );
});

// ---------- faces (x along the wall, y downwards, 16px = one height unit)
defineMaterial('brick', 1, (image, random) => {
  const mid = 0x575370,
    light = 0x625e7b,
    dark = 0x4b4763,
    seam = 0x322e49,
    highlight = 0x807b95;
  for (let row = 0; row < 8; row++) {
    let x = random.integer(0, 24);
    const end = x + BLOCK_SIZE;
    while (x < end) {
      let width = random.pick([16, 20, 24, 28, 32]);
      if (end - x - width < 14) width = end - x;
      const color = random.pick([mid, mid, mid, light, dark]),
        y = row * 16;
      image.rect(x, y, width, 16, solid(color));
      image.row(x, y, width, solid(mixColors(color, highlight, 0.5)));
      image.column(x, y, 16, solid(mixColors(color, highlight, 0.22)));
      image.row(x, y + 14, width, solid(mixColors(color, seam, 0.4)));
      image.row(x, y + 15, width, solid(seam));
      image.column(x + width - 1, y, 16, solid(seam));
      const decor = random.next();
      if (decor < 0.1) {
        image.rect(x + (width >> 1) - 4, y + 3, 8, 9, solid(mixColors(color, seam, 0.55)));
        image.row(x + (width >> 1) - 4, y + 12, 8, solid(mixColors(color, highlight, 0.5)));
        const markX = x + (width >> 1) - 2;
        image.frame(markX, y + 5, 4, 5, solid(mixColors(color, highlight, 0.4)));
      } else if (decor < 0.3)
        drawCrack(
          image,
          random,
          x + random.integer(3, width - 4),
          y + 2,
          random.integer(6, 14),
          solid(mixColors(color, seam, 0.8)),
        );
      if (random.chance(0.3)) {
        const size = random.integer(2, 4);
        for (let i = 0; i < size; i++) for (let j = 0; j < size - i; j++) image.set(x + i, y + 15 - j, solid(seam));
      }
      x += width;
    }
  }
});
// broken basalt shelves: few long lines, big quiet planes, light from the upper left
defineMaterial('cliff', 1, (image) => {
  const mid = 0x3d3c5c,
    light = 0x47466a,
    dark = 0x343251,
    deep = 0x24223a,
    highlight = 0x686690;
  const layerTops = [0, 30, 54, 92],
    layerCount = layerTops.length;
  const layerEdges = layerTops.map((_, layer) => {
    const edges = [];
    let x = Math.floor(hash(layer, 3, 60) * 9);
    while (x < BLOCK_SIZE - 8) {
      edges.push(x);
      x += 11 + Math.floor(hash(layer, edges.length, 61) * 17);
    }
    return edges;
  });
  image.each((x, y) => {
    let layer = layerCount - 1,
      innerY = 0,
      stoneIndex = 0,
      innerX = 0,
      stoneWidth = 1;
    for (let order = 0; order < layerCount; order++) {
      const candidate = (layerCount - 1 - order + layerCount) % layerCount,
        edges = layerEdges[candidate];
      let j = edges.length - 1;
      while (j >= 0 && edges[j] > x) j--;
      const left = j < 0 ? edges[edges.length - 1] - BLOCK_SIZE : edges[j],
        right = j < 0 ? edges[0] : (edges[j + 1] ?? edges[0] + BLOCK_SIZE);
      const stone = (j + edges.length) % edges.length,
        stoneTop = layerTops[candidate] + Math.floor(hash(stone, candidate, 62) * 9);
      const wrappedY =
        y < layerTops[0] + Math.floor(hash(stone, 0, 62) * 9) && candidate === layerCount - 1 ? y + BLOCK_SIZE : y;
      if (wrappedY >= stoneTop) {
        layer = candidate;
        innerY = wrappedY - stoneTop;
        stoneIndex = stone;
        innerX = x - left;
        stoneWidth = right - left;
        break;
      }
    }
    const variant = hash(stoneIndex, layer, 64);
    let color = variant < 0.28 ? light : variant < 0.7 ? mid : dark;
    const foldX = stoneWidth * (0.45 + 0.3 * hash(stoneIndex, layer, 65));
    if (innerX >= foldX) color = mixColors(color, deep, 0.34);
    if (innerX < 1) color = mixColors(color, highlight, 0.3);
    if (stoneWidth - innerX <= 1) color = deep;
    if (innerY < 1) color = mixColors(color, highlight, 0.75);
    else if (innerY < 3) color = mixColors(color, highlight, innerX < foldX ? 0.28 : 0.1);
    const patch = valueNoise(x / 16, y / 16, 66, 8);
    if (patch > 0.7) color = mixColors(color, deep, 0.16);
    return solid(color);
  });
  const random = new Random(5);
  for (let stoneIndex = 0; stoneIndex < 16; stoneIndex++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127),
      width = random.integer(3, 7);
    image.row(x, y, width, solid(mixColors(dark, deep, 0.7)));
    image.row(x, y + 1, width - 1, solid(mixColors(mid, highlight, 0.3)));
  }
});
defineMaterial('plaster', 1, (image, random) => {
  const mid = 0x8c8096,
    light = 0x9a8ea2,
    dark = 0x786c84,
    beam = 0x46324a,
    beamL = 0x66485c,
    seam = 0x2c1f36;
  image.each((x, y) => {
    const noise = valueNoise(x / 16, y / 16, 71, 8);
    return solid(noise > 0.62 ? light : noise > 0.34 ? mid : dark);
  });
  for (let i = 0; i < 12; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127);
    drawCrack(image, random, x, y, random.integer(8, 20), solid(dark));
  }
  for (let i = 0; i < 6; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 127),
      width = random.integer(6, 14),
      height = random.integer(4, 9);
    for (let j = 0; j < height; j++)
      image.row(x + random.integer(0, 2), y + j, width - random.integer(0, 3), solid(0x5d5168));
    for (let j = 1; j < height - 1; j += 3) image.row(x + 2, y + j, width - 4, solid(0x49405a));
  }
  for (const x of [0, 48, 96]) {
    image.rect(x, 0, 5, BLOCK_SIZE, solid(beam));
    image.column(x, 0, BLOCK_SIZE, solid(beamL));
    image.column(x + 4, 0, BLOCK_SIZE, solid(seam));
  }
  for (const y of [0, 48, 96]) {
    image.rect(0, y, BLOCK_SIZE, 5, solid(beam));
    image.row(0, y, BLOCK_SIZE, solid(beamL));
    image.row(0, y + 4, BLOCK_SIZE, solid(seam));
  }
});
defineMaterial('woodf', 1, (image, random) => {
  const mid = 0x68494f,
    light = 0x7b5a5b,
    dark = 0x523844,
    line = 0x2c1c30;
  image.each((x, y) => solid((y & 15) < 3 ? ((y & 15) === 0 ? light : dark) : mid));
  for (let i = 0; i < 32; i++) {
    const x = i * 4,
      color = random.pick([mid, light, dark]);
    for (let y = 0; y < BLOCK_SIZE; y++)
      if ((y & 15) >= 3) {
        image.rect(x, y, 3, 1, solid(color));
        image.set(x + 3, y, solid(line));
      }
  }
  for (let y = 0; y < BLOCK_SIZE; y += 16) image.row(0, y + 3, BLOCK_SIZE, solid(line));
});
defineMaterial('metalf', 1, (image) => {
  const mid = 0x4c586f,
    light = 0x5f6d86,
    dark = 0x3d475c,
    line = 0x232b3e,
    highlight = 0x8595ab,
    rust = 0x5e5049;
  image.each((x, y) => {
    const innerX = x & 31,
      innerY = y & 31;
    let color = hash(x >> 5, y >> 5, 81) < 0.4 ? dark : mid;
    if (innerX === 31 || innerY === 31) color = line;
    else if (innerX === 0 || innerY === 0) color = light;
    if ((innerX === 3 || innerX === 28) && (innerY & 7) === 4) color = highlight;
    const noise = valueNoise(x / 16, y / 32, 83, 8);
    if (noise > 0.66) color = mixColors(color, rust, (noise - 0.6) * 1.6);
    return solid(color);
  });
});
defineMaterial('inwall', 1, (image, random) => {
  // interior panelled wall
  const mid = 0x454168,
    light = 0x524e78,
    dark = 0x393558,
    line = 0x25213f,
    highlight = 0x6f6a96,
    gold = 0x8d6d58;
  image.each((x, y) => {
    const innerX = x & 31,
      innerY = y & 63;
    let color = mid;
    if (innerY < 4) color = innerY === 0 ? highlight : innerY === 3 ? line : gold;
    else if (innerY > 59) color = innerY === 60 ? line : dark;
    else if (innerX < 3) color = innerX === 0 ? highlight : innerX === 2 ? line : light;
    else if (innerX > 5 && innerX < 28 && innerY > 9 && innerY < 54) {
      color = innerX === 6 || innerY === 10 ? line : innerX === 27 || innerY === 53 ? light : dark;
      const distance = Math.abs(innerX - 16.5) + Math.abs(innerY - 32) * 0.5;
      if (distance > 6 && distance < 7.2) color = light;
    }
    return solid(color);
  });
  for (let i = 0; i < 12; i++)
    drawCrack(image, random, random.integer(0, 127), random.integer(0, 127), random.integer(8, 20), solid(line));
});
defineMaterial('cave', 1, (image) => {
  const mid = 0x303353,
    light = 0x3d4164,
    dark = 0x262842,
    deep = 0x1b1d33,
    highlight = 0x585e85;
  image.each((x, y) => {
    const warpedX = x + (valueNoise(x / 8, y / 8, 91, 16) - 0.5) * 9,
      warpedY = y * 1.0 + (valueNoise(x / 8, y / 8, 92, 16) - 0.5) * 9;
    const [id, nearest, second, , offsetY] = voronoi(warpedX, warpedY, 16, 93, BLOCK_SIZE);
    const variant = hash(id, 94);
    let color = variant < 0.3 ? light : variant < 0.62 ? mid : dark;
    if (second - nearest < 1.3) color = deep;
    else if (second - nearest < 3 && offsetY > 1) color = mixColors(color, highlight, 0.55);
    return solid(color);
  });
});
// stairs: two treads per tile. steps = climbing north/south, stepsx = climbing east/west
const STEP_COLORS = { mid: 0x85808e, light: 0x928d9b, dark: 0x6d6879, riser: 0x4c475d, highlight: 0xb9b3c0 };
defineMaterial('steps', 0, (image, random) => {
  const { mid, light, dark, riser, highlight } = STEP_COLORS;
  for (let y = 0; y < BLOCK_SIZE; y += 8)
    for (let x = 0; x < BLOCK_SIZE; x++) {
      const variant = hash(x >> 5, y >> 3, 31),
        color = variant < 0.3 ? dark : variant > 0.72 ? light : mid;
      for (let j = 0; j < 8; j++)
        image.set(
          x,
          y + j,
          solid(
            j < 4
              ? color
              : j === 4
                ? mixColors(color, highlight, 0.75)
                : j === 5
                  ? riser
                  : mixColors(riser, dark, 0.25),
          ),
        );
      if ((x & 31) === 31) for (let j = 0; j < 4; j++) image.set(x, y + j, solid(mixColors(color, riser, 0.6)));
    }
  for (let i = 0; i < 22; i++) {
    const x = random.integer(0, 127),
      y = random.integer(0, 15) * 8,
      width = random.integer(2, 5);
    image.row(x, y + 4, width, solid(riser));
    image.row(x, y + 3, width, solid(mixColors(mid, highlight, 0.3)));
  }
});
defineMaterial('stepsx', 0, (image, random) => {
  const { mid, light, dark, riser, highlight } = STEP_COLORS;
  for (let x = 0; x < BLOCK_SIZE; x += 8)
    for (let y = 0; y < BLOCK_SIZE; y++) {
      const variant = hash(y >> 5, x >> 3, 32),
        color = variant < 0.3 ? dark : variant > 0.72 ? light : mid;
      for (let j = 0; j < 8; j++)
        image.set(
          x + j,
          y,
          solid(
            j === 0
              ? mixColors(color, highlight, 0.7)
              : j < 6
                ? color
                : j === 6
                  ? mixColors(color, riser, 0.45)
                  : riser,
          ),
        );
      if ((y & 31) === 31) for (let j = 1; j < 6; j++) image.set(x + j, y, solid(mixColors(color, riser, 0.5)));
    }
  for (let i = 0; i < 18; i++) {
    const x = random.integer(0, 15) * 8,
      y = random.integer(0, 127);
    image.column(x, y, random.integer(2, 5), solid(riser));
  }
});
// coping stones: the top of every parapet and pier. darker and cooler than anything you can walk on
defineMaterial('cope', 0, (image) => {
  const mid = 0x5d5971,
    light = 0x676380,
    dark = 0x545068,
    seam = 0x3a3650,
    highlight = 0x918da6;
  image.each((x, y) => {
    const innerX = x & 15,
      innerY = y & 15,
      variant = hash(x >> 4, y >> 4, 41),
      decor = hash(x >> 4, y >> 4, 42);
    let color = variant < 0.3 ? light : variant < 0.65 ? mid : dark;
    if (innerX === 0 || innerY === 0) color = mixColors(color, highlight, 0.42);
    else if (innerX === 15 || innerY === 15) color = seam;
    else if (decor > 0.86) {
      const distance = Math.max(Math.abs(innerX - 7), Math.abs(innerY - 7));
      if (distance === 3) color = mixColors(color, seam, 0.6);
    } else if (decor < 0.16 && innerX + innerY > 24) color = mixColors(color, seam, 0.5);
    return solid(color);
  });
});
// far slope of a gabled roof
defineMaterial('roofn', 0, (image) => {
  const mid = 0x6b3348,
    light = 0x7a3c50,
    dark = 0x55283e,
    line = 0x3a1c33;
  image.each((x, y) => {
    const row = Math.floor(y / 5.34),
      innerY = y - Math.floor(row * 5.34),
      innerX = (x + (row & 1) * 4) & 7;
    let color = innerX === 0 ? dark : innerX < 3 ? light : innerX < 6 ? mid : dark;
    const variant = hash(((x + (row & 1) * 4) >> 3) & 15, row, 4);
    if (variant < 0.08) color = mixColors(color, line, 0.4);
    if (innerY >= 4) color = line;
    return solid(color);
  });
});
// the lamp floor on the roof: pale worn stone, so that a dark bird stands out on it
defineMaterial('arenaf', 0, (image, random) => {
  const light = 0x8d9a92,
    dark = 0x838f8b,
    line = 0x515c68,
    highlight = 0xaeb6ac;
  image.each((x, y) => {
    const tileY = y >> 5,
      shiftedX = (x + (tileY & 1) * 16) & 127,
      tileX = shiftedX >> 5,
      innerX = shiftedX & 31,
      innerY = y & 31,
      variant = hash(tileX, tileY, 46),
      noise = valueNoise(x / 16, y / 16, 47, 8);
    let color = variant < 0.5 ? light : dark;
    color = mixColors(color, noise > 0.5 ? highlight : line, Math.abs(noise - 0.5) * 0.3);
    if (innerX === 31 || innerY === 31) color = line;
    else if (innerY === 0 || innerX === 0) color = mixColors(color, highlight, 0.4);
    return solid(color);
  });
  for (let i = 0; i < 9; i++)
    drawCrack(
      image,
      random,
      random.integer(0, 127),
      random.integer(0, 127),
      random.integer(8, 22),
      solid(line),
      solid(mixColors(light, highlight, 0.4)),
    );
});

export const buildMaterials = (atlas: Atlas) => {
  let index = 0;
  for (const name in MATERIALS) {
    const material = MATERIALS[name],
      image = new TileImage(BLOCK_SIZE, BLOCK_SIZE);
    material.paint(image, new Random(1000 + index * 77));
    index++;
    const area = atlas.allocate(BLOCK_SIZE, BLOCK_SIZE);
    material.atlasX = area.x;
    material.atlasY = area.y;
    for (let j = 0; j < BLOCK_SIZE; j++)
      atlas.image.pixels.set(
        image.pixels.subarray(j * BLOCK_SIZE, (j + 1) * BLOCK_SIZE),
        (area.y + j) * atlas.image.width + area.x,
      );
  }
  return MATERIALS;
};
