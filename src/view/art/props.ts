// Hand-placed pixel props and wall/floor decals, painted once into the atlas at start-up.
import { PixelImage, solid, glow, halfGlow, mixColors, valueNoise, solidColors } from './pixels';
import { Random, hash } from '../../math/random';
import { clamp, lerp } from '../../math/numbers';
import { drawCrack } from './tiles';
import type { Atlas, Placement } from './tiles';
import type { Vec2 } from '../../math/vector';

const STONE = [0x2a253e, 0x4a4564, 0x6b6686, 0x8c87a4, 0xb6b0c6],
  WOOD = [0x26182a, 0x4a323e, 0x6d4e52, 0x906e68, 0xba9884],
  STRAW = [0x3a2a2c, 0x6a4c36, 0x96744a, 0xc29c62, 0xe6c88c],
  BONE = [0x3a3250, 0x6f6582, 0xa79bae, 0xd9cdd2, 0xf6eee6];
const PINK = [0x53284f, 0x8f3f6b, 0xc66079, 0xef9a96, 0xffd3bb],
  TEAL = [0x113a47, 0x1b5b63, 0x2f877e, 0x62b697, 0xb6e6b9],
  METAL = [0x20283a, 0x3a465c, 0x5a6980, 0x8294aa, 0xb9cad6];
const AMBER = [0x9a4a1e, 0xec8a32, 0xffc35e, 0xfff2bf],
  CYAN = [0x14606f, 0x27b0c0, 0x6ff0ec, 0xdcfffb],
  MAGENTA = [0x7a1450, 0xe0256e, 0xff6a9c, 0xffd3de];
export const PALETTE = {
  stone: STONE,
  wood: WOOD,
  bone: BONE,
  pink: PINK,
  teal: TEAL,
  metal: METAL,
  amber: AMBER,
  cyan: CYAN,
  magenta: MAGENTA,
};
// cylinder-like vertical shading
const drawCylinder = (image: PixelImage, x: number, y: number, width: number, height: number, shades: number[]) => {
  for (let i = 0; i < width; i++) {
    const ratio = (i + 0.5) / width;
    const shade = ratio < 0.12 ? 2 : ratio < 0.34 ? 4 : ratio < 0.62 ? 3 : ratio < 0.84 ? 2 : 1;
    for (let j = 0; j < height; j++) image.set(x + i, y + j, solid(shades[shade]));
  }
};
const drawSlab = (image: PixelImage, x: number, y: number, width: number, height: number, shades: number[]) => {
  image.rect(x, y, width, height, solid(shades[2]));
  image.row(x, y, width, solid(shades[4]));
  image.column(x, y, height, solid(shades[3]));
  image.column(x + width - 1, y, height, solid(shades[1]));
  image.row(x, y + height - 1, width, solid(shades[1]));
};
const PROPS: Record<
  string,
  { width: number; height: number; paint: (image: PixelImage) => void; placement: Partial<Placement> }
> = {};
const defineProp = (
  name: string,
  width: number,
  height: number,
  paint: (image: PixelImage) => void,
  placement: Partial<Placement> = {},
) => {
  PROPS[name] = { width, height, paint, placement };
};
const outline = (image: PixelImage) => image.outline(solid(0x181128));

// ---- stone lantern (the lamp). lit / unlit
const paintLantern = (lit: boolean) => (image: PixelImage) => {
  const shades = STONE;
  drawSlab(image, 5, 44, 22, 5, shades);
  drawSlab(image, 7, 40, 18, 4, shades);
  drawCylinder(image, 11, 26, 10, 14, shades);
  image.row(11, 32, 10, solid(shades[1]));
  image.row(11, 33, 10, solid(shades[4]));
  drawSlab(image, 6, 22, 20, 4, shades);
  image.row(8, 26, 16, solid(shades[0]));
  image.rect(9, 12, 14, 10, solid(shades[1]));
  image.rect(9, 12, 2, 10, solid(shades[3]));
  image.rect(21, 12, 2, 10, solid(shades[1]));
  image.rect(15, 12, 2, 10, solid(shades[2]));
  const windowColors = lit ? [glow(AMBER[2]), glow(AMBER[3])] : [solid(0x1b1530), solid(0x241c3c)];
  for (const x of [11, 17]) {
    image.rect(x, 13, 4, 8, windowColors[0]);
    image.rect(x + 1, 15, 2, 5, windowColors[1]);
  }
  image.polygon([2, 12, 30, 12, 24, 6, 8, 6], solid(shades[2]));
  image.row(2, 11, 28, solid(shades[1]));
  image.row(3, 10, 26, solid(shades[3]));
  image.row(8, 6, 16, solid(shades[4]));
  image.set(1, 10, solid(shades[3]));
  image.set(1, 9, solid(shades[3]));
  image.set(30, 10, solid(shades[2]));
  image.set(30, 9, solid(shades[2]));
  image.set(2, 11, solid(shades[2]));
  image.rect(13, 3, 6, 3, solid(shades[2]));
  image.row(13, 3, 6, solid(shades[4]));
  image.rect(14, 0, 4, 3, solid(shades[3]));
  image.column(14, 0, 3, solid(shades[4]));
  if (lit) {
    for (const x of [8, 23]) image.column(x, 13, 8, halfGlow(AMBER[1]));
  }
  image.set(9, 45, solid(TEAL[2]));
  image.set(10, 45, solid(TEAL[3]));
  image.row(20, 46, 4, solid(TEAL[2]));
  outline(image);
};
defineProp('lantern', 33, 51, paintLantern(false), { anchorX: 16, anchorY: 47 });
defineProp('lantern_on', 33, 51, paintLantern(true), { anchorX: 16, anchorY: 47 });
// street lamp with paper lantern
const paintPost = (lit: boolean) => (image: PixelImage) => {
  drawCylinder(image, 6, 6, 3, 34, WOOD);
  image.row(5, 40, 5, solid(WOOD[1]));
  image.line(7, 7, 14, 4, solid(WOOD[2]), 1);
  image.line(7, 8, 14, 5, solid(WOOD[1]), 1);
  image.column(14, 5, 3, solid(WOOD[0]));
  const paperColors = lit
    ? [glow(AMBER[1]), glow(AMBER[2]), glow(AMBER[3])]
    : [solid(0x5b4a5c), solid(0x776476), solid(0x8d7a88)];
  image.row(12, 8, 5, solid(0x2a1c30));
  image.rect(11, 9, 7, 8, paperColors[0]);
  image.rect(12, 9, 5, 8, paperColors[1]);
  image.rect(13, 10, 3, 6, paperColors[2]);
  for (const y of [11, 13, 15]) image.row(11, y, 7, lit ? halfGlow(0xd8782c) : solid(0x4c3c50));
  image.row(12, 17, 5, solid(0x2a1c30));
  image.set(14, 18, solid(0xc66079));
  image.set(14, 19, solid(0xc66079));
  outline(image);
};
defineProp('post', 20, 43, paintPost(false), { anchorX: 7, anchorY: 41 });
defineProp('post_on', 20, 43, paintPost(true), { anchorX: 7, anchorY: 41 });
// small stone lantern of the plaza: one for every way that leads back to the lamp. Nobody lights it by hand, so it must not look like a street lamp
const paintSmallLantern = (lit: boolean) => (image: PixelImage) => {
  const shades = STONE;
  drawSlab(image, 2, 23, 13, 4, shades);
  drawCylinder(image, 6, 15, 5, 8, shades);
  drawSlab(image, 3, 12, 11, 3, shades);
  image.rect(4, 6, 9, 6, solid(shades[1]));
  image.column(4, 6, 6, solid(shades[3]));
  const windowColors = lit ? [glow(AMBER[2]), glow(AMBER[3])] : [solid(0x1b1530), solid(0x241c3c)];
  image.rect(6, 7, 5, 5, windowColors[0]);
  image.rect(7, 8, 3, 3, windowColors[1]);
  image.polygon([0, 6, 16, 6, 12, 2, 4, 2], solid(shades[2]));
  image.row(1, 5, 15, solid(shades[1]));
  image.row(2, 4, 13, solid(shades[3]));
  image.row(4, 2, 9, solid(shades[4]));
  image.rect(7, 0, 3, 2, solid(shades[3]));
  image.set(4, 24, solid(TEAL[2]));
  image.set(5, 24, solid(TEAL[3]));
  image.set(12, 25, solid(TEAL[2]));
  outline(image);
};
defineProp('toro', 17, 29, paintSmallLantern(false), { anchorX: 8, anchorY: 26 });
defineProp('toro_on', 17, 29, paintSmallLantern(true), { anchorX: 8, anchorY: 26 });
// in the graves many have fallen over, and those whose fire is long out were covered with earth
defineProp(
  'toro_down',
  29,
  17,
  (image) => {
    const upright = new PixelImage(17, 29);
    paintSmallLantern(false)(upright);
    for (let y = 0; y < 29; y++)
      for (let x = 0; x < 17; x++) {
        const color = upright.get(x, y);
        if (color) image.set(y, 16 - x, color);
      }
  },
  { anchorX: 14, anchorY: 14 },
);
const SOIL = [0x241a34, 0x35274a, 0x4a3859, 0x5f4a68];
const heapSoil = (image: PixelImage, centerX: number, top: number, bottom: number, topHalf: number, slope: number) => {
  for (let y = top; y < bottom; y++) {
    const half = topHalf + (y - top) * slope + (y > bottom - 4 ? (bottom - 3 - y) * 1.5 : 0);
    for (let x = Math.ceil(centerX - half); x <= centerX + half; x++) {
      const grain = hash(x, y, 7);
      image.set(x, y, solid(SOIL[y < top + 2 || grain > 0.7 ? 3 : grain > 0.35 ? 2 : x > centerX + 4 ? 0 : 1]));
    }
  }
};
defineProp(
  'toro_buried',
  25,
  20,
  (image) => {
    const upright = new PixelImage(17, 29);
    paintSmallLantern(false)(upright);
    // only the head still looks out of the heap
    for (let y = 0; y < 15; y++)
      for (let x = 0; x < 17; x++) {
        const color = upright.get(x, y);
        if (color) image.set(x + 4, y, color);
      }
    heapSoil(image, 12, 9, 20, 5, 0.8);
    outline(image);
  },
  { anchorX: 12, anchorY: 17 },
);
// what the diggers dug out and never carried away
defineProp(
  'soil',
  46,
  24,
  (image) => {
    heapSoil(image, 31, 9, 23, 3, 0.8);
    heapSoil(image, 17, 2, 24, 3, 0.62);
    outline(image);
  },
  { anchorX: 21, anchorY: 20 },
);
// the sledge the lanterns were hauled on. One runner is broken, and the load has slid off
defineProp(
  'sledge',
  46,
  26,
  (image) => {
    for (const [y, shade] of [
      [21, 1],
      [15, 2],
    ] as const) {
      image.rect(3, y, 38, 2, solid(WOOD[shade]));
      image.row(3, y, 38, solid(WOOD[shade + 1]));
      image.line(41, y, 44, y - 4, solid(WOOD[shade + 1]), 1);
    }
    image.rect(22, 21, 3, 3, 0); // the break
    for (const x of [6, 13, 27, 34]) {
      image.rect(x, 11, 4, 11, solid(WOOD[2]));
      image.column(x, 11, 11, solid(WOOD[4]));
      image.column(x + 3, 12, 10, solid(WOOD[1]));
    }
    image.line(5, 12, 1, 3, solid(WOOD[3]), 1);
    image.line(5, 18, 1, 9, solid(WOOD[2]), 1);
    outline(image);
  },
  { anchorX: 22, anchorY: 20 },
);
// the frame that holds up the rock over the mouth of a tunnel, two tiles wide
defineProp(
  'shoring',
  44,
  46,
  (image) => {
    for (const x of [2, 36]) {
      image.rect(x, 7, 5, 38, solid(WOOD[2]));
      image.column(x, 7, 38, solid(WOOD[3]));
      image.column(x + 4, 7, 38, solid(WOOD[1]));
      for (let y = 14; y < 44; y += 9) image.row(x + 1, y + (x % 3), 3, solid(WOOD[1]));
    }
    image.rect(0, 2, 43, 6, solid(WOOD[2]));
    image.row(0, 2, 43, solid(WOOD[4]));
    image.row(0, 7, 43, solid(WOOD[1]));
    image.line(7, 14, 13, 8, solid(WOOD[3]), 1);
    image.line(35, 14, 29, 8, solid(WOOD[3]), 1);
    outline(image);
  },
  { face: 1 },
);
// one of the oldest, just covered by the sexton
defineProp(
  'lantern_buried',
  57,
  53,
  (image) => {
    const upright = new PixelImage(33, 51);
    paintLantern(false)(upright);
    for (let y = 0; y < 51; y++)
      for (let x = 0; x < 33; x++) {
        const color = upright.get(x, y);
        if (color) image.set(x + 12, y, color);
      }
    heapSoil(image, 28, 17, 53, 9, 0.52);
    outline(image);
  },
  { anchorX: 28, anchorY: 48 },
);
// the head of one, in the air
defineProp(
  'toro_head',
  17,
  15,
  (image) => {
    const upright = new PixelImage(17, 29);
    paintSmallLantern(false)(upright);
    for (let y = 0; y < 15; y++)
      for (let x = 0; x < 17; x++) {
        const color = upright.get(x, y);
        if (color) image.set(x, y, color);
      }
  },
  { anchorX: 8, anchorY: 12 },
);
// ---- the lit house: a sunken hearth with a kettle, a bed, a writing desk, and who lives there now
defineProp(
  'irori',
  36,
  28,
  (image) => {
    image.rect(1, 7, 34, 17, solid(WOOD[3]));
    image.row(1, 7, 34, solid(WOOD[4]));
    image.column(1, 7, 17, solid(WOOD[4]));
    image.column(34, 8, 16, solid(WOOD[2]));
    image.rect(1, 24, 34, 3, solid(WOOD[1]));
    image.row(1, 24, 34, solid(WOOD[2]));
    image.rect(5, 10, 26, 11, solid(0x4c3c50));
    image.row(5, 10, 26, solid(0x2a1c30));
    image.row(5, 11, 26, solid(0x3a2c42));
    const random = new Random(5);
    for (let i = 0; i < 46; i++)
      image.set(random.integer(6, 29), random.integer(12, 20), solid(random.chance(0.5) ? 0x776476 : 0x5b4a5c));
    image.disc(18, 16.5, 7, 3.2, halfGlow(AMBER[0]));
    image.disc(18, 16.5, 5, 2.2, glow(AMBER[1]));
    image.disc(18, 17, 2.8, 1.2, glow(AMBER[2]));
    image.rect(10, 16, 16, 2, solid(0x2a1c30));
    image.line(11, 15, 24, 18, solid(WOOD[1]));
    image.disc(18, 9, 5.6, 4.6, solid(METAL[1]));
    image.disc(16.6, 8, 3.4, 2.8, solid(METAL[2]));
    image.row(14, 6, 3, solid(METAL[3]));
    image.row(13, 5, 10, solid(METAL[0]));
    image.row(16, 4, 4, solid(METAL[2]));
    image.set(24, 8, solid(METAL[1]));
    image.set(25, 7, solid(METAL[2]));
    image.line(13, 5, 15, 1, solid(METAL[1]));
    image.line(23, 5, 21, 1, solid(METAL[1]));
    image.row(15, 0, 7, solid(METAL[1]));
    image.row(14, 12, 8, halfGlow(AMBER[0]));
    outline(image);
  },
  { anchorX: 18, anchorY: 27 },
);
// a bed of the family, seen from above: the pillow lies at the wall, the cover is drawn up to it
const paintFuton = (cover: number[]) => (image: PixelImage) => {
  const { width, height } = image,
    fold = 11;
  image.rect(0, 0, width, height, solid(0xb3a0a8));
  image.rect(1, 0, width - 2, height - 1, solid(0xd9cdd2));
  image.rect(3, 2, width - 6, 6, solid(0xf6eee6));
  image.row(3, 7, width - 6, solid(0xb3a0a8));
  image.rect(0, fold, width, height - fold, solid(cover[1]));
  image.column(0, fold, height - fold, solid(cover[2]));
  image.column(width - 1, fold, height - fold, solid(cover[0]));
  image.rect(0, fold, width, 2, solid(cover[2]));
  image.row(0, height - 1, width, solid(cover[0]));
  for (let y = fold + 4, line = 0; y < height - 4; y += 5, line++)
    for (let x = 3 + (line & 1) * 3; x < width - 3; x += 6) {
      image.set(x, y, solid(cover[3]));
      image.set(x - 1, y + 1, solid(cover[3]));
      image.set(x + 1, y + 1, solid(cover[3]));
      image.set(x, y + 2, solid(cover[3]));
    }
};
defineProp('futon_his', 18, 38, paintFuton([0x1d3d60, 0x2c5a86, 0x4a80a8, 0x9cc4dc]), { floor: 1 });
defineProp('futon_hers', 18, 38, paintFuton([0x33425a, 0x4e6278, 0x71879a, 0xa9b9c4]), { floor: 1 });
defineProp('futon_child', 14, 29, paintFuton([0x6c2640, 0x9c4450, 0xc4685e, 0xe8a88c]), { floor: 1 });
defineProp(
  'desk',
  26,
  17,
  (image) => {
    image.rect(1, 3, 24, 8, solid(WOOD[3]));
    image.row(1, 3, 24, solid(WOOD[4]));
    image.rect(1, 11, 24, 2, solid(WOOD[2]));
    image.rect(2, 13, 3, 3, solid(WOOD[1]));
    image.rect(21, 13, 3, 3, solid(WOOD[1]));
    image.rect(7, 4, 10, 6, solid(0xf6eee6));
    for (const x of [9, 11, 14]) image.column(x, 5, 4, solid(0x4c3c50));
    image.line(19, 9, 22, 4, solid(0x2a1c30));
    image.set(22, 4, solid(0xd9cdd2));
    outline(image);
  },
  { anchorY: 13 },
);
{
  /* oxlint-disable id-length -- 絵の中の 1 文字が、1 つの色を表す */
  const letterColors: Record<string, number> = {
      W: solid(0xf6eee6),
      w: solid(0xcfc2cc),
      O: solid(0xe08a3e),
      o: solid(0xb8622c),
      B: solid(0x443a58),
      n: solid(0xef9a96),
      k: solid(0x4a323e),
      e: glow(0xb6e6b9),
      /* oxlint-enable id-length */
    },
    paintLetters = (rows: string[]) => (image: PixelImage) => {
      rows.forEach((row, j) =>
        [...row].forEach((letter, i) => letterColors[letter] && image.set(i + 1, j + 1, letterColors[letter])),
      );
      outline(image);
    };
  const catPictures = [
    `
......WWOOOW....
....WWWOOOOWWW..
..WWWWWWOOWWWBBW
.WWWWWWWWWWWWBBB
OWWWWOWWWWWWWWBB
OOWWOOWWWWwwWWWW
WkkWWkkWwwwwwwWW
WWWnWWWwOOOOOwww
.WWWWWwOOOOOOoo.
...www.oooooo...`,
    `
................
......WWOOOW....
....WWWOOOOWWW..
..WWWWWWOOWWWBBW
OWWWWOWWWWWWWBBB
OOWWOOWWWWWWWWBB
WkkWWkkWWwwwwWWW
WWWnWWWwOOOOOwww
.WWWWWwOOOOOOoo.
...www.oooooo...`,
    `
O....O..........
OO..OO..........
OWWWWO.WWOOOW...
WeWWeWWWOOOOWWW.
WWWnWWWWWOOWWBBW
.WWWWWWWWWWWWBBB
..WWWWWWWWwwWWBB
..WWwWWWwwwwwWWW
..WWwWwOOOOOOwww
...wwwwoooooooo.`,
  ];
  catPictures.forEach((picture, i) =>
    defineProp(
      'cat' + i,
      18,
      12,
      paintLetters(picture.trim().split('\n').length === 10 ? picture.slice(1).split('\n') : picture.split('\n')),
      {
        anchorX: 8,
        anchorY: 9,
      },
    ),
  );
}
// the lights somebody has set along the way, and those that have gone out: under water, and beside whoever carried them
const paintAndon = (isLit: boolean) => (image: PixelImage) => {
  const paper = isLit ? AMBER.slice(1).map(glow) : solidColors([0x4c3c50, 0x5b4a5c, 0x776476]);
  image.rect(3, 4, 8, 12, paper[0]);
  image.rect(4, 5, 6, 10, paper[1]);
  image.rect(5, 7, 4, 6, paper[2]);
  if (!isLit) image.polygon([4, 9, 7, 7, 10, 13, 6, 15], solid(0x1b1530)); // torn
  image.frame(2, 3, 10, 14, solid(WOOD[0]));
  image.column(7, 4, 12, isLit ? halfGlow(AMBER[0]) : solid(WOOD[1]));
  image.row(1, 2, 12, solid(WOOD[2]));
  image.column(3, 16, 3, solid(WOOD[1]));
  image.column(10, 16, 3, solid(WOOD[1]));
  outline(image);
};
defineProp('andon', 14, 20, paintAndon(true), { anchorY: 18 });
defineProp('andon_off', 14, 20, paintAndon(false), { anchorY: 18 });
defineProp(
  'andon_fallen',
  22,
  13,
  (image) => {
    image.rect(5, 2, 13, 8, solid(0x1b1530));
    image.polygon([5, 2, 12, 2, 8, 10, 5, 10], solid(0x5b4a5c));
    image.frame(4, 1, 15, 10, solid(WOOD[1]));
    image.row(4, 1, 15, solid(WOOD[3]));
    image.column(11, 2, 8, solid(WOOD[1]));
    image.column(19, 0, 12, solid(WOOD[2]));
    image.row(1, 2, 3, solid(WOOD[2]));
    image.row(1, 9, 3, solid(WOOD[2]));
    outline(image);
  },
  { anchorY: 10 },
);
// breakables
defineProp(
  'crate',
  17,
  19,
  (image) => {
    image.rect(1, 1, 14, 6, solid(WOOD[3]));
    image.row(1, 1, 14, solid(WOOD[4]));
    image.column(5, 1, 6, solid(WOOD[2]));
    image.column(10, 1, 6, solid(WOOD[2]));
    image.rect(1, 7, 14, 10, solid(WOOD[2]));
    image.frame(1, 7, 14, 10, solid(WOOD[1]));
    image.line(2, 8, 13, 15, solid(WOOD[3]));
    image.line(2, 9, 13, 16, solid(WOOD[1]));
    image.row(1, 7, 14, solid(WOOD[3]));
    outline(image);
  },
  { anchorY: 16 },
);
defineProp(
  'barrel',
  15,
  20,
  (image) => {
    image.disc(7, 4, 5.5, 3, solid(WOOD[3]));
    image.disc(7, 4, 3.6, 1.6, solid(WOOD[1]));
    drawCylinder(image, 1, 5, 12, 12, WOOD);
    image.row(1, 7, 12, solid(METAL[2]));
    image.row(1, 14, 12, solid(METAL[2]));
    image.disc(7, 4, 5.5, 3, solid(WOOD[3]));
    image.disc(7, 4, 4, 1.8, solid(WOOD[1]));
    image.row(2, 17, 10, solid(WOOD[0]));
    outline(image);
  },
  { anchorY: 17 },
);
defineProp(
  'jar',
  13,
  17,
  (image) => {
    const shades = [0x2f2440, 0x5a3d5a, 0x855872, 0xb37a86, 0xe3b2a4];
    image.disc(6, 9, 5, 5.5, solid(shades[2]));
    image.disc(5, 8, 3.2, 3.6, solid(shades[3]));
    image.set(3, 6, solid(shades[4]));
    image.set(4, 5, solid(shades[4]));
    image.rect(3, 2, 7, 2, solid(shades[3]));
    image.row(3, 1, 7, solid(shades[1]));
    image.row(4, 4, 5, solid(shades[1]));
    image.row(2, 10, 9, solid(shades[1]));
    image.disc(9, 11, 1.8, 2.6, solid(shades[1]));
    outline(image);
  },
  { anchorY: 14 },
);
defineProp(
  'jar2',
  16,
  13,
  (image) => {
    const shades = [0x232e44, 0x35506a, 0x4d7889, 0x76a8a8, 0xb9dcc8];
    image.disc(7.5, 6.5, 6.5, 4.6, solid(shades[2]));
    image.disc(6, 5.5, 4, 2.6, solid(shades[3]));
    image.row(4, 1, 7, solid(shades[1]));
    image.row(4, 2, 7, solid(shades[3]));
    image.row(2, 8, 11, solid(shades[1]));
    image.set(4, 4, solid(shades[4]));
    outline(image);
  },
  { anchorY: 10 },
);
// columns and rubble
const paintPillar = (height: number, isBroken: number) => (image: PixelImage) => {
  drawSlab(image, 1, height - 6, 16, 6, STONE);
  drawCylinder(image, 3, 8, 12, height - 14, STONE);
  for (let y = 16; y < height - 8; y += 13) {
    image.row(3, y, 12, solid(STONE[1]));
    image.row(3, y + 1, 12, solid(STONE[4]));
  }
  if (isBroken) {
    const random = new Random(height);
    for (let x = 2; x < 16; x++) {
      const top = 8 + random.integer(0, 6) + (x > 9 ? x - 9 : 0);
      for (let y = 0; y < top; y++) image.set(x, y, 0);
      image.set(x, top, solid(STONE[4]));
    }
  } else {
    drawSlab(image, 1, 3, 16, 5, STONE);
    image.row(1, 2, 16, solid(STONE[4]));
  }
  image.row(4, height - 3, 5, solid(TEAL[2]));
  image.set(5, height - 4, solid(TEAL[3]));
  outline(image);
};
defineProp('pillar_s', 19, 26, paintPillar(25, 1), { anchorY: 21 });
defineProp('pillar_m', 19, 44, paintPillar(43, 1), { anchorY: 39 });
defineProp('pillar_t', 19, 66, paintPillar(65, 0), { anchorY: 61 });
for (let size = 1; size <= 3; size++)
  defineProp(
    'rubble' + size,
    14 + size * 6,
    8 + size * 3,
    (image) => {
      const random = new Random(size * 31);
      const width = image.width - 2,
        height = image.height - 2;
      for (let i = 0; i < 3 + size * 3; i++) {
        const stoneSize = random.integer(3, 4 + size * 2),
          x = random.integer(1, width - stoneSize),
          y = height - stoneSize + random.integer(-(size * 2), 0);
        const ratio = Math.max(1, y);
        image.polygon(
          [
            x,
            ratio + stoneSize,
            x,
            ratio + 2,
            x + stoneSize * 0.4,
            ratio,
            x + stoneSize,
            ratio + 1,
            x + stoneSize,
            ratio + stoneSize,
          ],
          solid(STONE[2]),
        );
        image.row(x + 1, ratio + 1, Math.max(1, stoneSize - 2), solid(STONE[4]));
        image.column(x + stoneSize - 1, ratio + 2, stoneSize - 2, solid(STONE[1]));
      }
      outline(image);
    },
    { anchorY: 6 + size * 3 },
  );
// plants
const paintTuft =
  (count: number, width: number, height: number, seed: number, shades: number[]) => (image: PixelImage) => {
    const random = new Random(seed);
    for (let i = 0; i < count; i++) {
      const x = random.integer(2, width - 3),
        tipY = random.integer(1, height - 5),
        tipX = x + random.integer(-2, 2),
        color = random.pick([shades[2], shades[2], shades[3], shades[1]]);
      image.line(x, height - 1, tipX, tipY, solid(color));
      image.set(tipX, tipY, solid(shades[4]));
      image.set(x, height - 1, solid(shades[1]));
    }
  };
defineProp('grass1', 14, 10, paintTuft(6, 14, 10, 3, TEAL), { anchorY: 9, sway: 1 });
defineProp('grass2', 18, 13, paintTuft(9, 18, 13, 5, TEAL), { anchorY: 12, sway: 1 });
defineProp('grass3', 12, 8, paintTuft(5, 12, 8, 9, TEAL), { anchorY: 7, sway: 1 });
defineProp('grassp', 14, 11, paintTuft(6, 14, 11, 7, PINK), { anchorY: 10, sway: 1 });
defineProp(
  'reed',
  16,
  28,
  (image) => {
    const random = new Random(4);
    for (let i = 0; i < 7; i++) {
      const x = random.integer(4, 11),
        tipY = random.integer(2, 12),
        tipX = x + random.integer(-3, 3);
      image.line(x, 27, tipX, tipY, solid(random.pick([TEAL[1], TEAL[2], TEAL[3]])));
      if (i < 4) {
        image.column(tipX, tipY - 1, 5, solid(0x7a4a50));
        image.set(tipX, tipY - 2, solid(0xba8a78));
      }
    }
  },
  { anchorY: 27, sway: 1 },
);
defineProp(
  'fern',
  24,
  16,
  (image) => {
    for (const [leafX, leafY] of [
      [-10, -6],
      [-8, -10],
      [-3, -12],
      [3, -12],
      [8, -10],
      [10, -5],
    ])
      for (let ratio = 0; ratio <= 1; ratio += 0.07) {
        const x = 12 + leafX * ratio,
          y = 14 + leafY * Math.sin(ratio * 2.2) * 0.95;
        image.set(x, y, solid(TEAL[2]));
        image.set(x, y + 1, solid(ratio > 0.8 ? TEAL[2] : TEAL[1]));
        if (((ratio * 14) | 0) % 2) image.set(x, y - 1, solid(TEAL[3]));
      }
  },
  { anchorY: 14, sway: 1 },
);
defineProp(
  'bush',
  28,
  20,
  (image) => {
    image.disc(9, 12, 8, 6.5, solid(TEAL[1]));
    image.disc(18, 11, 8.5, 7, solid(TEAL[1]));
    image.disc(12, 8, 7, 5.5, solid(TEAL[2]));
    image.disc(19, 8, 6, 4.5, solid(TEAL[2]));
    const random = new Random(8);
    for (let i = 0; i < 26; i++) {
      const x = random.integer(3, 24),
        y = random.integer(3, 14);
      if (image.get(x, y)) {
        image.set(x, y, solid(TEAL[3]));
        image.set(x + 1, y, solid(TEAL[3]));
        if (random.chance(0.4)) image.set(x, y - 1, solid(TEAL[4]));
      }
    }
    outline(image);
  },
  { anchorY: 17, sway: 1 },
);
const paintTree =
  (seed: number, width: number, height: number, shades: number[], isDense: number) => (image: PixelImage) => {
    // trunk by random branching, foliage in flat clusters
    const random = new Random(seed),
      tips: Vec2[] = [];
    const growBranch = (x: number, y: number, angle: number, length: number, thickness: number) => {
      const steps = length | 0;
      for (let i = 0; i < steps; i++) {
        x += Math.cos(angle);
        y += Math.sin(angle);
        angle += random.between(-0.16, 0.16);
        const width = Math.max(1, Math.round(thickness * (1 - (i / steps) * 0.4)));
        image.rect(Math.round(x - width / 2), Math.round(y), width, 1, solid(WOOD[2]));
        image.set(Math.round(x - width / 2), Math.round(y), solid(WOOD[3]));
        image.set(Math.round(x + width / 2 - 0.6), Math.round(y), solid(WOOD[1]));
      }
      if (thickness > 1.6) {
        growBranch(x, y, angle - random.between(0.35, 0.8), length * random.between(0.55, 0.8), thickness * 0.6);
        growBranch(x, y, angle + random.between(0.35, 0.8), length * random.between(0.55, 0.8), thickness * 0.6);
        if (random.chance(0.4)) growBranch(x, y, angle + random.between(-0.3, 0.3), length * 0.6, thickness * 0.5);
      } else tips.push([x, y]);
    };
    growBranch(width / 2, height - 3, -Math.PI / 2, height * 0.3, 6);
    image.line(width / 2 - 5, height - 2, width / 2 - 2, height - 7, solid(WOOD[2]), 2);
    image.line(width / 2 + 5, height - 2, width / 2 + 2, height - 7, solid(WOOD[1]), 2);
    if (isDense) {
      const clusters = tips.map(([x, y]) => [x, y, random.between(6, 11)]);
      for (const [x, y, radius] of clusters) image.disc(x, y + 2, radius, radius * 0.7, solid(shades[0]));
      for (const [x, y, radius] of clusters) image.disc(x - 1, y, radius * 0.92, radius * 0.62, solid(shades[1]));
      for (const [x, y, radius] of clusters) image.disc(x - 2, y - 2, radius * 0.7, radius * 0.45, solid(shades[2]));
      for (const [x, y, radius] of clusters) {
        for (let i = 0; i < radius * 1.6; i++) {
          const spotX = x + random.between(-radius, radius * 0.6),
            spotY = y + random.between(-radius * 0.7, radius * 0.3);
          if (image.get(spotX, spotY)) {
            image.row(spotX, spotY, 2, solid(random.chance(0.35) ? shades[4] : shades[3]));
          }
        }
        for (let i = 0; i < 4; i++)
          image.column(x + random.between(-radius, radius), y + radius * 0.3, random.integer(2, 5), solid(shades[1]));
      }
    }
    outline(image);
  };
defineProp('tree1', 84, 92, paintTree(12, 84, 92, PINK, 1), { anchorY: 88, sway: 0.25 });
defineProp('tree2', 64, 74, paintTree(77, 64, 74, PINK, 0), { anchorY: 70 });
defineProp('tree3', 78, 84, paintTree(5, 78, 84, TEAL, 1), { anchorY: 80, sway: 0.25 });
const paintMushrooms = (seed: number, count: number) => (image: PixelImage) => {
  const random = new Random(seed);
  for (let i = 0; i < count; i++) {
    const x = random.integer(4, image.width - 6),
      height = random.integer(4, image.height - 6),
      y = image.height - 2;
    image.column(x, y - height, height, solid(0x8a86b8));
    image.set(x + 1, y - height + 1, solid(0x5b5790));
    const capRadius = random.integer(2, 4);
    image.disc(x, y - height, capRadius, capRadius * 0.6, halfGlow(0x7f94e8));
    image.row(x - capRadius + 1, y - height - 1, capRadius, glow(0xbccaff));
    image.set(x, y - height + 1, solid(0x4d4a86));
  }
};
defineProp('mush1', 16, 14, paintMushrooms(3, 3), { anchorY: 12 });
defineProp('mush2', 24, 20, paintMushrooms(6, 5), { anchorY: 18 });
defineProp('mush3', 14, 26, paintMushrooms(9, 2), { anchorY: 24 });
defineProp(
  'bigmush',
  44,
  52,
  (image) => {
    drawCylinder(image, 18, 22, 8, 27, [0x2c2a52, 0x55528c, 0x7a78b4, 0x9d9cd2, 0xc6c8f0]);
    image.disc(22, 18, 20, 11, solid(0x4e58a8));
    image.disc(20, 15, 17, 8, halfGlow(0x7486e0));
    image.disc(16, 12, 9, 4, halfGlow(0x9fb0fa));
    for (const [x, y] of [
      [10, 17],
      [20, 20],
      [30, 15],
      [34, 20],
      [25, 11],
    ])
      image.disc(x, y, 2, 1.4, glow(0xd8e0ff));
    for (let x = 6; x < 39; x += 3) image.column(x, 26, 2, solid(0x343a7c));
    image.row(4, 25, 36, solid(0x343a7c));
    outline(image);
  },
  { anchorY: 48 },
);
// statues, tablets, signs
// those who tended the great lamp before him: the same hat, the same lantern in the hand
defineProp(
  'statue',
  30,
  56,
  (image) => {
    drawSlab(image, 2, 46, 26, 8, STONE);
    image.polygon([7, 46, 23, 46, 20, 19, 10, 19], solid(STONE[2]));
    image.polygon([7, 46, 13, 46, 13, 19, 10, 19], solid(STONE[3]));
    for (const x of [12, 16, 19]) image.line(x, 30, x - 1 + (x > 14 ? 2 : 0), 45, solid(STONE[1]));
    image.row(10, 30, 11, solid(STONE[1]));
    image.rect(11, 13, 8, 6, solid(STONE[1])); // the face is in the shadow of the hat
    image.polygon([1, 14, 29, 14, 17, 2, 13, 2], solid(STONE[2]));
    image.polygon([1, 14, 13, 14, 15, 2, 13, 2], solid(STONE[3]));
    image.row(1, 14, 28, solid(STONE[1]));
    image.row(3, 13, 12, solid(STONE[4]));
    image.row(13, 1, 4, solid(STONE[4]));
    // the arm, and what it holds out
    image.line(19, 21, 24, 26, solid(STONE[3]), 3);
    image.column(24, 27, 3, solid(STONE[1]));
    image.rect(21, 30, 7, 9, solid(STONE[2]));
    image.row(20, 30, 9, solid(STONE[4]));
    image.row(20, 38, 9, solid(STONE[4]));
    image.rect(23, 32, 3, 5, solid(STONE[0]));
    image.row(4, 47, 8, solid(TEAL[2]));
    image.set(6, 46, solid(TEAL[3]));
    outline(image);
  },
  { anchorY: 50 },
);
// and the place that is kept for him
defineProp(
  'pedestal',
  30,
  17,
  (image) => {
    image.rect(2, 1, 26, 6, solid(STONE[3]));
    image.row(2, 1, 26, solid(STONE[4]));
    image.rect(7, 3, 6, 2, solid(STONE[2]));
    image.rect(17, 3, 6, 2, solid(STONE[2]));
    drawSlab(image, 2, 7, 26, 8, STONE);
    outline(image);
  },
  { anchorY: 11 },
);
defineProp(
  'tablet',
  18,
  22,
  (image) => {
    image.polygon([2, 20, 16, 20, 15, 5, 11, 1, 6, 1, 3, 4], solid(STONE[2]));
    image.column(3, 5, 14, solid(STONE[4]));
    image.row(6, 1, 5, solid(STONE[4]));
    image.column(15, 6, 14, solid(STONE[1]));
    for (const [y, startX, length] of [
      [6, 6, 5],
      [9, 5, 7],
      [12, 6, 4],
      [15, 5, 6],
    ])
      image.row(startX, y, length, glow(CYAN[1]));
    outline(image);
  },
  { anchorY: 19 },
);
defineProp(
  'moor',
  12,
  20,
  (image) => {
    drawCylinder(image, 3, 4, 6, 14, WOOD);
    image.disc(6, 4.5, 3, 1.6, solid(WOOD[4]));
    for (const y of [8, 10]) {
      image.row(2, y, 8, solid(0xb79a78));
      image.row(3, y + 1, 7, solid(0x7c6350));
    }
    image.line(9, 10, 11, 15, solid(0x9c7a5c));
    outline(image);
  },
  { anchorY: 17 },
);
// what a deck over the water stands on: hangs down from its underside, ground and water cover the rest
defineProp(
  'mast',
  10,
  80,
  (image) => {
    drawCylinder(image, 1, 0, 8, 80, WOOD);
    const random = new Random(12);
    for (let y = 6; y < 74; y += random.integer(9, 16))
      image.column(random.integer(2, 7), y, random.integer(3, 6), solid(WOOD[1]));
    image.rect(1, 10, 8, 4, solid(0x7c6350));
    image.row(1, 11, 8, solid(0x3c2c38));
    image.row(1, 13, 8, solid(0xb79a78));
    image.column(0, 0, 80, solid(0x181128));
    image.column(9, 0, 80, solid(0x181128));
  },
  { anchorX: 5 },
);
// 桟橋を支えていた杭の残り。上は折れて裂け、水につかっていた所には藻が残る
const PILE = [0x33253a, 0x5b4450, 0x836660, 0xb0917c, 0xe0c8a8];
const paintPile = (image: PixelImage, left: number, top: number, width: number, bottom: number, lean: number) => {
  for (let y = top; y < bottom; y++) {
    const x = left + Math.round(lean * (1 - (y - top) / (bottom - top)));
    // 先は、風上の側だけが長く残った裂け目
    const splinter = Math.min(width, 1 + Math.floor((y - top) / 2.4));
    drawCylinder(image, x, y, width, 1, PILE);
    if (splinter < width) image.rect(x + splinter, y, width - splinter, 1, 0);
    if (splinter < width) image.set(x + splinter - 1, y, solid(PILE[4]));
    if (y > bottom - 14 && (y * 7 + x) % 5 < 2) image.set(x + (y % width), y, solid(TEAL[y % 2 ? 1 : 2]));
  }
  image.column(left + 1 + Math.round(lean / 2), Math.round((top + bottom) / 2), 5, solid(PILE[1]));
};
defineProp(
  'pile_t',
  16,
  92,
  (image) => {
    paintPile(image, 4, 2, 7, 90, 2);
    for (const y of [22, 24]) {
      image.row(4, y, 9, solid(0xb79a78));
      image.row(5, y + 1, 8, solid(0x7c6350));
    }
    outline(image);
  },
  { anchorY: 88 },
);
defineProp(
  'pile_m',
  15,
  48,
  (image) => {
    paintPile(image, 4, 2, 7, 46, -2);
    outline(image);
  },
  { anchorY: 44 },
);
defineProp(
  'stakes',
  34,
  30,
  (image) => {
    paintPile(image, 13, 1, 5, 24, 1);
    paintPile(image, 4, 9, 5, 26, -2);
    paintPile(image, 24, 7, 5, 27, 3);
    paintPile(image, 18, 15, 4, 28, 1);
    outline(image);
  },
  { anchorY: 26 },
);
defineProp(
  'coil',
  16,
  10,
  (image) => {
    image.disc(8, 5, 6.5, 3.6, solid(0x7c6350));
    image.disc(8, 4.4, 5.4, 2.8, solid(0xb79a78));
    image.disc(8, 4.6, 3.6, 1.7, solid(0x7c6350));
    image.disc(8, 4.6, 2.2, 1, solid(0x3c2c38));
    image.line(13, 6, 15, 9, solid(0xb79a78));
    outline(image);
  },
  { anchorY: 8 },
);
defineProp(
  'tide',
  16,
  14,
  (image) => {
    const random = new Random(31);
    for (const [y, color, density] of [
      [0, 0xa8b0c8, 0.86],
      [1, 0x6f7a9e, 0.7],
      [4, 0x7f8ab0, 0.55],
      [8, 0x5c6690, 0.42],
    ])
      for (let x = 0; x < 16; x++)
        if (random.next() < density) image.set(x, y + (random.next() < 0.18 ? 1 : 0), solid(color));
    for (let i = 0; i < 5; i++) {
      const x = random.integer(1, 14);
      image.column(x, 2, random.integer(2, 9), solid(0x4a7a78));
    }
  },
  { face: 1 },
);
defineProp(
  'sign',
  18,
  24,
  (image) => {
    drawCylinder(image, 8, 10, 2, 13, WOOD);
    image.rect(1, 3, 15, 8, solid(WOOD[2]));
    image.row(1, 3, 15, solid(WOOD[4]));
    image.row(1, 10, 15, solid(WOOD[1]));
    image.line(4, 7, 11, 7, solid(BONE[3]));
    image.line(9, 5, 11, 7, solid(BONE[3]));
    image.line(9, 9, 11, 7, solid(BONE[3]));
    outline(image);
  },
  { anchorY: 22 },
);
defineProp(
  'torii',
  100,
  84,
  (image) => {
    drawCylinder(image, 16, 20, 8, 62, [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e]);
    drawCylinder(image, 76, 20, 8, 62, [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e]);
    image.rect(10, 26, 80, 6, solid(0xa03c58));
    image.row(10, 26, 80, solid(0xd0706a));
    image.row(10, 31, 80, solid(0x5c2040));
    image.polygon([2, 8, 98, 6, 92, 17, 8, 17], solid(0x8c3452));
    image.row(6, 16, 88, solid(0x4c1c3a));
    image.polygon([0, 4, 50, 7, 100, 2, 98, 9, 50, 11, 2, 9], solid(STONE[1]));
    image.line(2, 5, 50, 8, solid(STONE[3]));
    image.line(50, 8, 98, 4, solid(STONE[3]));
    image.rect(46, 17, 8, 9, solid(0x6c2648));
    image.rect(64, 6, 14, 26, 0);
    image.line(63, 8, 60, 31, solid(0x4c1c3a));
    drawSlab(image, 13, 76, 14, 7, STONE);
    drawSlab(image, 73, 76, 14, 7, STONE);
    outline(image);
  },
  { anchorY: 80 },
);
// the gate over a road that runs east and west, seen from beside it: two posts and the beams from one to the other.
// The far post stands 24 px to the left of and 40 px behind the near one. The beams are cut into strips 8 px wide, so that each strip lies at its own depth
const TORII_RED = [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e];
defineProp(
  'torii_post',
  16,
  62,
  (image) => {
    drawCylinder(image, 4, 1, 8, 54, TORII_RED);
    drawSlab(image, 1, 54, 14, 7, STONE);
    outline(image);
  },
  { anchorY: 58 },
);
// The lower beam goes through the posts, the upper one lies on them: the posts stand before the one and behind the other
const paintToriiBeam = (isUpper: boolean) => {
  const image = new PixelImage(48, 144),
    postX = 36,
    groundY = 126;
  // from: height of the underside, colours from below upwards, the last one is the upper side
  const drawBeam = (from: number, overhang: number, halfWidth: number, rise: number, colors: number[]) => {
    for (let along = 1 + overhang; along >= -overhang; along -= 0.004)
      for (let across = -halfWidth; across <= halfWidth; across += 0.5) {
        const x = postX - 24 * along - 0.857 * across,
          y = groundY - 40 * along + 0.514 * across - from - rise * Math.abs(2 * along - 1) ** 3;
        for (let i = 0; i < colors.length; i++) image.set(x, y - i, solid(colors[i]));
      }
  };
  if (isUpper) {
    const side = 0x8c3452;
    drawBeam(56, 0.24, 4, 3, [0x4c1c3a, side, side, side, side, 0x4c1c3a, STONE[1], STONE[1], STONE[2]]);
  } else {
    const red = TORII_RED[2];
    drawBeam(40, 0.24, 2, 0, [0x5c2040, red, red, red, red, 0xd0706a]);
    for (let height = 45; height < 60; height++)
      image.rect(postX - 15, groundY - 20 - height, 6, 1, solid(TORII_RED[1]));
  }
  outline(image);
  return image;
};
for (const [name, isUpper] of [
  ['torii_beam', false],
  ['torii_top', true],
] as const) {
  let beam: PixelImage | null = null;
  for (let i = 0; i < 6; i++)
    defineProp(
      name + i,
      8,
      144,
      (image) => {
        const whole = (beam ??= paintToriiBeam(isUpper));
        image.each((x, y) => whole.get(x + i * 8, y));
      },
      { anchorX: 4, anchorY: 126 + Math.round(((i * 8 + 4 - 36) * 5) / 3) },
    );
}
const paintGate = (height: number) => (image: PixelImage) => {
  const shades = [0x3c1838, 0x6c2648, 0xa03c58, 0xc75c62, 0xe89a7e];
  for (const x of [8, 73]) {
    drawCylinder(image, x, 15, 7, height - 21, shades);
    drawSlab(image, x - 2, height - 8, 11, 6, STONE);
    image.rect(x, height - 15, 7, 5, solid(0x2a2138));
    image.row(x, height - 15, 7, solid(0x54496a));
  }
  image.rect(3, 22, 82, 5, solid(shades[2]));
  image.row(3, 22, 82, solid(0xd0706a));
  image.row(3, 26, 82, solid(0x5c2040));
  image.polygon([2, 7, 86, 7, 82, 14, 6, 14], solid(0x8c3452));
  image.row(5, 13, 78, solid(0x4c1c3a));
  image.polygon([0, 1, 10, 4, 78, 4, 88, 1, 86, 7, 2, 7], solid(STONE[1]));
  image.line(1, 2, 10, 5, solid(STONE[3]));
  image.row(10, 4, 68, solid(STONE[3]));
  image.line(78, 5, 86, 2, solid(STONE[3]));
  image.rect(39, 14, 10, 8, solid(0x3a1a34));
  image.rect(40, 14, 8, 7, solid(0xc79a62));
  image.column(43, 15, 5, solid(0x5a3a3a));
  image.column(45, 15, 5, solid(0x5a3a3a));
  for (const x of [22, 34, 54, 66]) {
    image.rect(x, 27, 3, 3, solid(BONE[4]));
    image.rect(x + 1, 30, 3, 3, solid(BONE[3]));
    image.set(x + 1, 33, solid(BONE[2]));
  }
  outline(image);
};
defineProp('torii2', 88, 66, paintGate(66), { anchorY: 62 });
defineProp('torii3', 88, 92, paintGate(92), { anchorY: 88 }); // whole gates for the long stair, the second one tall enough to frame whoever stands behind it
defineProp(
  'boat',
  78,
  36,
  (image) => {
    image.polygon([2, 14, 14, 30, 60, 32, 76, 12, 66, 18, 14, 19], solid(WOOD[2]));
    image.polygon([2, 14, 14, 19, 66, 18, 76, 12, 62, 15, 16, 16], solid(WOOD[1]));
    image.line(2, 14, 14, 19, solid(WOOD[4]));
    image.line(14, 19, 66, 18, solid(WOOD[4]));
    image.line(66, 18, 76, 12, solid(WOOD[4]));
    image.line(8, 21, 66, 24, solid(WOOD[1]));
    image.line(12, 26, 62, 28, solid(WOOD[1]));
    image.polygon([34, 22, 44, 21, 46, 30, 37, 31], solid(WOOD[0]));
    image.line(30, 17, 40, 1, solid(WOOD[3]), 2);
    image.line(39, 1, 54, 8, solid(WOOD[2]));
    image.polygon([40, 3, 54, 9, 46, 14], solid(0x8a7c94));
    outline(image);
  },
  { anchorY: 30 },
);
// tall cloth banner on a pole: 12 phases of the wave at 4 strengths of wind, 0 indigo (town) and 1 red (tower)
const FLAG_COLORS = [
    [0x141c3e, 0x20306a, 0x2f4a94, 0xd9cdd2],
    [0x4e1730, 0x7e2438, 0xab3c44, 0xf0dcc0],
  ],
  FLAG_MARK = ['..#..####', '#.#.#..#.', '#.##...#.', '..#....#.', '.#.#...#.', '.#..#..#.', '#...#.##.'];
const paintFlag = (design: number, wind: number, phase: number) => (image: PixelImage) => {
  const [dark, mid, light, mark] = solidColors(FLAG_COLORS[design]),
    clothHeight = 40,
    poleX = 6,
    baseY = 56;
  image.rect(poleX - 1, baseY - clothHeight - 10, 2, clothHeight + 10, solid(WOOD[2]));
  image.column(poleX - 1, baseY - clothHeight - 10, clothHeight + 10, solid(WOOD[4]));
  image.row(poleX - 2, baseY - clothHeight - 11, 4, solid(WOOD[4]));
  image.row(poleX, baseY - clothHeight - 7, 13, solid(WOOD[3]));
  for (let j = 0; j < clothHeight; j++) {
    const ratio = j / clothHeight,
      waveAngle = (phase / 12) * 6.2832 - j * 0.21,
      blow = wind * 5 * ratio * ratio;
    for (let i = 0; i < 11; i++) {
      if (j > clothHeight - 7 && hash(i >> 1, design * 9 + 5, 4) * 7 < j - clothHeight + 7) continue;
      const angle = waveAngle + i * 0.42,
        wave = Math.cos(angle),
        distance = Math.hypot(i - 5, (j - 8) * 0.95),
        markRow = FLAG_MARK[j - 18],
        isMark = Math.abs(distance - 3.4) < 0.7 || distance < 1 || (markRow && markRow[i - 1] === '#');
      image.set(
        poleX + 1 + i + Math.round((blow * i) / 10),
        baseY - clothHeight - 6 + j + Math.round((Math.sin(angle) * ratio * 1.7 * i) / 10 - (blow * 0.5 * i) / 10),
        isMark ? mark : wave > 0.45 ? light : wave < -0.4 ? dark : mid,
      );
    }
  }
  outline(image);
};
for (const design of [0, 1])
  for (let wind = 0; wind < 4; wind++)
    for (let i = 0; i < 12; i++)
      defineProp('flag' + design + wind + '_' + i, 26, 60, paintFlag(design, wind / 3, i), { anchorX: 6, anchorY: 56 });
// bones of the giant
defineProp(
  'skull',
  96,
  74,
  (image) => {
    image.disc(50, 32, 40, 28, solid(BONE[2]));
    image.disc(46, 28, 36, 23, solid(BONE[3]));
    image.disc(38, 20, 22, 11, solid(BONE[4]));
    image.polygon([18, 44, 84, 46, 76, 68, 28, 68], solid(BONE[2]));
    image.polygon([18, 44, 60, 46, 56, 66, 28, 66], solid(BONE[3]));
    image.disc(34, 39, 10, 9, solid(BONE[0]));
    image.disc(64, 40, 9, 8.5, solid(BONE[0]));
    image.disc(36, 41, 6, 6, solid(0x231a38));
    image.disc(65, 42, 6, 5.6, solid(0x231a38));
    image.polygon([48, 45, 53, 45, 55, 54, 46, 54], solid(BONE[0]));
    for (let x = 30; x < 76; x += 6) {
      image.rect(x, 60, 5, 10, solid(x < 58 ? BONE[4] : BONE[2]));
      image.column(x + 5, 59, 11, solid(BONE[0]));
    }
    const random = new Random(3);
    drawCrack(image, random, 58, 6, 30, solid(BONE[1]));
    drawCrack(image, random, 24, 14, 16, solid(BONE[1]));
    image.row(10, 62, 18, solid(TEAL[2]));
    outline(image);
  },
  { anchorY: 66 },
);
const paintRib = (isMirrored: number) => (image: PixelImage) => {
  for (let ratio = 0; ratio <= 1; ratio += 0.004) {
    const angle = -Math.PI * 0.5 - ratio * Math.PI * 0.62,
      x = 42 + Math.cos(angle) * 34,
      y = 50 + Math.sin(angle) * 46,
      radius = 2.5 + 2.5 * Math.sin(ratio * 3.1);
    image.disc(x, y, radius, radius, solid(BONE[2]));
  }
  for (let ratio = 0; ratio <= 1; ratio += 0.004) {
    const angle = -Math.PI * 0.5 - ratio * Math.PI * 0.62,
      x = 41 + Math.cos(angle) * 34,
      y = 49 + Math.sin(angle) * 46,
      radius = 0.8 + 1.2 * Math.sin(ratio * 3.1);
    image.disc(x, y, radius, radius, solid(BONE[4]));
  }
  if (isMirrored) {
    const before = image.pixels.slice();
    for (let y = 0; y < image.height; y++)
      for (let x = 0; x < image.width; x++)
        image.pixels[y * image.width + x] = before[y * image.width + image.width - 1 - x];
  }
  outline(image);
};
defineProp('rib', 48, 78, paintRib(0), { anchorX: 10, anchorY: 72 });
defineProp('rib_r', 48, 78, paintRib(1), { anchorX: 38, anchorY: 72 });
defineProp(
  'spine',
  26,
  18,
  (image) => {
    image.disc(13, 9, 11, 7, solid(BONE[2]));
    image.disc(11, 8, 8, 4.6, solid(BONE[4]));
    image.column(13, 0, 7, solid(BONE[3]));
    image.column(14, 0, 7, solid(BONE[1]));
    image.row(4, 13, 18, solid(BONE[1]));
    outline(image);
  },
  { anchorY: 13 },
);
defineProp(
  'bones',
  22,
  12,
  (image) => {
    image.line(2, 9, 14, 5, solid(BONE[3]), 2);
    image.disc(17, 6, 3.2, 3, solid(BONE[3]));
    image.set(16, 6, solid(BONE[0]));
    image.set(18, 6, solid(BONE[0]));
    image.line(5, 4, 12, 10, solid(BONE[2]), 2);
    outline(image);
  },
  { anchorY: 9 },
);
defineProp(
  'corpse',
  26,
  13,
  (image) => {
    image.polygon([2, 10, 6, 5, 15, 4, 22, 7, 23, 11, 5, 12], solid(0x3c3a5c));
    image.polygon([6, 6, 14, 5, 18, 8, 9, 9], solid(0x54527c));
    image.disc(20, 8, 3, 2.6, solid(0x8d7a88));
    image.row(18, 6, 4, solid(0xb3a0a8));
    image.line(3, 11, 0, 12, solid(BONE[2]));
    image.line(12, 11, 16, 12, solid(0x2a2846));
    outline(image);
  },
  { anchorY: 9 },
);
// machinery
defineProp(
  'lever',
  16,
  22,
  (image) => {
    drawSlab(image, 2, 14, 12, 7, METAL);
    image.line(8, 14, 3, 3, solid(METAL[3]), 2);
    image.disc(3, 3, 2.2, 2.2, glow(CYAN[1]));
    image.set(2, 2, glow(CYAN[3]));
    image.row(5, 16, 6, glow(CYAN[1]));
    outline(image);
  },
  { anchorY: 17 },
);
defineProp(
  'lever_dn',
  16,
  22,
  (image) => {
    drawSlab(image, 2, 14, 12, 7, METAL);
    image.line(8, 14, 13, 6, solid(METAL[3]), 2);
    image.disc(13, 5, 2.2, 2.2, glow(AMBER[1]));
    image.set(12, 4, glow(AMBER[3]));
    image.row(5, 16, 6, glow(AMBER[1]));
    outline(image);
  },
  { anchorY: 17 },
);
// the same valve while its wheel is missing: only the square spindle sticks out
defineProp(
  'valve0',
  26,
  30,
  (image) => {
    drawCylinder(image, 11, 16, 4, 12, METAL);
    drawSlab(image, 5, 24, 16, 5, METAL);
    image.rect(9, 13, 8, 4, solid(METAL[2]));
    image.row(9, 13, 8, solid(METAL[4]));
    image.row(9, 16, 8, solid(METAL[0]));
    image.rect(11, 6, 4, 7, solid(METAL[3]));
    image.column(11, 6, 7, solid(METAL[4]));
    image.column(14, 6, 7, solid(METAL[1]));
    image.rect(12, 7, 2, 2, glow(CYAN[2]));
    image.row(11, 5, 4, solid(METAL[4]));
    outline(image);
  },
  { anchorY: 26 },
);
defineProp(
  'valve',
  26,
  30,
  (image) => {
    drawCylinder(image, 11, 16, 4, 12, METAL);
    drawSlab(image, 5, 24, 16, 5, METAL);
    image.ring(13, 11, 9, 3, solid(0xa8484e));
    image.ring(13, 10, 9, 1, solid(0xe08a76));
    for (let i = 0; i < 6; i++) {
      const angle = i * 1.047;
      image.line(13, 11, 13 + Math.cos(angle) * 7, 11 + Math.sin(angle) * 7, solid(0xa8484e));
    }
    image.disc(13, 11, 2.2, 2.2, glow(CYAN[2]));
    outline(image);
  },
  { anchorY: 26 },
);
defineProp(
  'winch',
  24,
  20,
  (image) => {
    drawSlab(image, 1, 13, 22, 6, WOOD);
    drawCylinder(image, 4, 5, 3, 9, WOOD);
    drawCylinder(image, 17, 5, 3, 9, WOOD);
    image.rect(5, 6, 14, 5, solid(WOOD[3]));
    for (let x = 7; x < 17; x += 2) image.column(x, 6, 5, solid(WOOD[4]));
    image.disc(20, 8, 3, 3, solid(METAL[2]));
    image.disc(20, 8, 1.2, 1.2, glow(CYAN[2]));
    outline(image);
  },
  { anchorY: 16 },
);
defineProp(
  'chainv',
  7,
  32,
  (image) => {
    for (let y = 0; y < 32; y += 8) {
      image.frame(1, y, 5, 5, solid(METAL[2]));
      image.column(1, y, 5, solid(METAL[4]));
      image.column(3, y + 4, 5, solid(METAL[3]));
    }
  },
  { anchorX: 3, anchorY: 32 },
);
// the wheel at the top of the lift, over which a chain runs into the tower
defineProp(
  'liftwheel',
  13,
  14,
  (image) => {
    image.rect(1, 9, 11, 4, solid(METAL[1]));
    image.row(1, 9, 11, solid(METAL[3]));
    image.disc(6, 6, 5, 5, solid(METAL[2]));
    image.disc(6, 6, 3.4, 3.4, solid(METAL[1]));
    image.disc(5.4, 5.4, 2.2, 2.2, solid(METAL[3]));
    image.set(6, 6, solid(METAL[0]));
    image.row(4, 1, 4, solid(METAL[4]));
    outline(image);
  },
  { anchorY: 13 },
);
const paintGear = (radius: number, rotation: number) => (image: PixelImage) => {
  const center = image.width / 2 - 0.5,
    rimRadius = radius - 7;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 6.2832 + rotation;
    for (let distance = rimRadius - 2; distance < radius; distance += 0.5)
      for (let offset = -4; offset <= 4; offset += 0.5)
        image.set(
          center + Math.cos(angle) * distance - Math.sin(angle) * offset,
          center + Math.sin(angle) * distance + Math.cos(angle) * offset,
          solid(distance > radius - 1.6 ? METAL[3] : METAL[2]),
        );
  }
  image.disc(center, center, rimRadius, rimRadius, solid(METAL[2]));
  image.ring(center, center, rimRadius - 0.3, 2, solid(METAL[3]));
  image.disc(center, center, rimRadius - 5, rimRadius - 5, solid(METAL[1]));
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * 6.2832 + rotation;
    for (let distance = 4; distance < rimRadius - 3; distance += 0.5)
      for (let offset = -3; offset <= 3; offset += 0.5)
        image.set(
          center + Math.cos(angle) * distance - Math.sin(angle) * offset,
          center + Math.sin(angle) * distance + Math.cos(angle) * offset,
          solid(offset < -1.6 ? METAL[3] : offset > 1.6 ? 0x46546a : METAL[2]),
        );
  }
  image.disc(center, center, radius * 0.24, radius * 0.24, solid(METAL[2]));
  image.ring(center, center, radius * 0.24, 1.4, solid(METAL[4]));
  image.disc(center, center, radius * 0.1, radius * 0.1, solid(0xa06a58));
};
const paintThickGear = (radius: number, rotation: number) => (image: PixelImage) => {
  const gear = new PixelImage(image.width, image.height);
  paintGear(radius, rotation)(gear);
  for (let depth = 5; depth > 0; depth--)
    for (let y = 0; y < image.height - depth; y++)
      for (let x = 0; x < image.width; x++)
        if (gear.pixels[y * image.width + x])
          image.pixels[(y + depth) * image.width + x] = solid(depth > 3 ? 0x141a2a : 0x232c40);
  for (let i = 0; i < gear.pixels.length; i++) if (gear.pixels[i]) image.pixels[i] = gear.pixels[i];
};
for (let i = 0; i < 8; i++)
  defineProp('gear' + i, 90, 90, paintThickGear(41, (i / 8) * 1.0472), { anchorX: 45, anchorY: 45 });
// smaller ones on the walls: they turn with the wheel of the works (drawWorks)
for (let i = 0; i < 8; i++)
  defineProp('wallgear' + i, 66, 66, paintGear(32, (i / 8) * 1.0472), { anchorX: 33, anchorY: 33 });
// The wheel of the works. The water comes over its top and falls into the buckets just behind the crown (an overshot wheel). It turns by the weight of
// the water in the buckets of the left side, which stand open towards the sky there, and pours it out again where they tip over, low on the left.
// Angles are those of the picture: a quarter turn is straight down, the left side is at half a turn
const WHEEL = { size: 168, center: 83.5, buckets: 16, rim: 80, sole: 62, lean: 0.26 },
  BUCKET_ANGLE = (Math.PI * 2) / WHEEL.buckets;
/** 水車の絵の枚数。輻 1 本分（羽根 2 つ分）を、この数で割って回す */
export const WHEEL_FRAMES = 12;
/** 羽根の中の水の絵の枚数。羽根 1 つ分で元に戻る */
export const WHEEL_WATER_FRAMES = WHEEL_FRAMES / 2;
/** 水車の軸の絵の枚数。軸は細いので、表面は水車の縁より遅く動く */
export const WHEEL_SHAFT_FRAMES = 5;
const paintWheel = (rotation: number) => (image: PixelImage) => {
  const { center, rim, sole, lean } = WHEEL;
  // the buckets: boards that lean from the sole towards the rim
  for (let i = 0; i < WHEEL.buckets; i++)
    for (let part = 0; part <= 1; part += 0.02) {
      const angle = i * BUCKET_ANGLE + rotation + lean * part,
        distance = sole + (rim - sole) * part;
      for (let offset = -1.5; offset <= 1.5; offset += 0.5)
        image.set(
          center + Math.cos(angle) * distance - Math.sin(angle) * offset,
          center + Math.sin(angle) * distance + Math.cos(angle) * offset,
          solid(WOOD[offset > 0.6 ? 4 : offset > -0.6 ? 3 : 1]),
        );
    }
  // eight spokes, in pairs over the hub
  for (let i = 0; i < 8; i++) {
    const angle = i * BUCKET_ANGLE * 2 + rotation,
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    for (let distance = 8; distance < sole; distance += 0.5)
      for (let offset = -3; offset <= 3; offset += 0.5)
        image.set(
          center + cos * distance - sin * offset,
          center + sin * distance + cos * offset,
          solid(offset < -1.6 ? WOOD[4] : offset > 1.6 ? WOOD[1] : WOOD[2]),
        );
  }
  const ring = (radius: number, thickness: number, color: number) =>
    image.ring(center, center, radius, thickness, solid(color));
  ring(sole, 4, WOOD[2]);
  ring(sole, 1, WOOD[4]);
  ring(sole - 4, 1, WOOD[0]);
  ring(rim + 1, 3, WOOD[2]);
  ring(rim + 1, 1, WOOD[4]);
  ring(rim - 2, 1, WOOD[0]);
  image.disc(center, center, 11, 11, solid(METAL[1]));
  ring(11, 2, METAL[3]);
  image.disc(center, center, 6, 6, solid(WOOD[2]));
  ring(6, 1, WOOD[0]);
  outline(image);
};
// what the buckets hold: water lies level, up to the lip of the board below it
const paintWheelWater = (rotation: number) => (image: PixelImage) => {
  const { center, rim, sole, lean } = WHEEL;
  image.each((x, y) => {
    const distance = Math.hypot(x - center, y - center);
    if (distance < sole + 1 || distance > rim - 2) return undefined;
    const angle = (Math.atan2(y - center, x - center) + Math.PI * 2) % (Math.PI * 2),
      board =
        Math.floor((angle - (lean * (distance - sole)) / (rim - sole) - rotation) / BUCKET_ANGLE) * BUCKET_ANGLE +
        rotation;
    // filled behind the crown, empty long before the lowest point
    if (board + BUCKET_ANGLE / 2 > Math.PI * 1.5 - 0.1 || board < Math.PI * 0.6) return undefined;
    const lip = center + Math.sin(board + lean) * rim,
      depth = y - lip;
    if (depth < 0) return undefined;
    return solid(depth < 1.5 ? 0xdff6f4 : depth < 3 ? 0xa8ecea : depth < 7 ? 0x4fb3bb : 0x2a7f8e);
  });
};
for (let i = 0; i < WHEEL_FRAMES; i++) {
  const rotation = (i / WHEEL_WATER_FRAMES) * BUCKET_ANGLE,
    placement = { anchorX: WHEEL.size / 2, anchorY: WHEEL.size / 2 };
  defineProp('wheel' + i, WHEEL.size, WHEEL.size, paintWheel(rotation), placement);
  if (i < WHEEL_WATER_FRAMES)
    defineProp('wheelwater' + i, WHEEL.size, WHEEL.size, paintWheelWater(rotation), placement);
}
// the shaft that takes the turning into the rock, to the pumps. It lies flat, seen from above
for (let i = 0; i < WHEEL_SHAFT_FRAMES; i++)
  defineProp(
    'wheelshaft' + i,
    14,
    150,
    (image) => {
      image.rect(0, 0, 14, 150, solid(WOOD[2]));
      image.rect(2, 0, 3, 150, solid(WOOD[4]));
      for (let x = i; x < 14; x += WHEEL_SHAFT_FRAMES) image.column(x, 0, 150, solid(WOOD[1]));
      image.column(12, 0, 150, solid(WOOD[0]));
      for (let y = 12; y < 150; y += 44) {
        image.rect(1, y, 12, 4, solid(METAL[1]));
        image.rect(2, y, 3, 4, solid(METAL[3]));
      }
      image.column(0, 0, 150, solid(0x181128));
      image.column(13, 0, 150, solid(0x181128));
    },
    { anchorX: 7, anchorY: 150 },
  );
// what carries the shaft, and above it the trough. In three pieces, one below the other: a picture as tall as this would be taken away with its foot still
// far below the edge of the screen
let wheelStand: PixelImage | null = null;
const paintWheelStand = () => {
  const image = new PixelImage(64, 216);
  drawCylinder(image, 27, 2, 9, 212, WOOD);
  for (let i = -3; i <= 3; i++) {
    image.line(27 + i, 84, 8 + i, 213, solid(WOOD[i < -1 ? 4 : i < 2 ? 2 : 1]), 1);
    image.line(36 + i, 84, 55 + i, 213, solid(WOOD[i < -1 ? 3 : i < 2 ? 2 : 0]), 1);
  }
  drawSlab(image, 14, 150, 36, 7, WOOD);
  drawSlab(image, 18, 86, 28, 8, WOOD);
  outline(image);
  return image;
};
for (let i = 0; i < 3; i++)
  defineProp(
    'wheelstand' + i,
    64,
    72,
    (image) => {
      const whole = (wheelStand ??= paintWheelStand());
      image.each((x, y) => whole.get(x, y + i * 72));
    },
    { anchorX: 31 },
  );
const defineRail = (name: string, hasPost: number) =>
  defineProp(
    name,
    16,
    17,
    (image) => {
      // stone balustrade, one tile
      image.rect(0, 13, 16, 3, solid(STONE[2]));
      image.row(0, 13, 16, solid(STONE[3]));
      image.row(0, 16, 16, solid(STONE[0]));
      for (const x of [2, 7, 12]) {
        image.rect(x, 7, 3, 6, solid(STONE[1]));
        image.column(x, 7, 6, solid(STONE[2]));
        image.set(x + 1, 9, solid(STONE[2]));
        image.row(x, 7, 3, solid(STONE[0]));
      }
      image.rect(0, 3, 16, 4, solid(STONE[2]));
      image.row(0, 3, 16, solid(STONE[4]));
      image.row(0, 4, 16, solid(STONE[3]));
      image.row(0, 6, 16, solid(STONE[1]));
      if (hasPost) {
        image.rect(4, 0, 8, 17, solid(STONE[2]));
        image.column(4, 1, 15, solid(STONE[3]));
        image.column(11, 1, 15, solid(STONE[1]));
        image.rect(3, 0, 10, 3, solid(STONE[3]));
        image.row(3, 0, 10, solid(STONE[4]));
        image.row(3, 2, 10, solid(STONE[1]));
        image.row(4, 16, 8, solid(STONE[0]));
        image.set(7, 8, solid(STONE[1]));
        image.set(8, 8, solid(STONE[1]));
        image.set(7, 9, solid(STONE[4]));
      }
    },
    { anchorX: 0, anchorY: 14 },
  );
defineRail('rail', 0);
defineRail('railpost', 1);
defineProp(
  'bridge_post',
  8,
  44,
  (image) => {
    drawCylinder(image, 2, 2, 4, 41, WOOD);
    image.row(1, 2, 6, solid(WOOD[4]));
    image.rect(4, 8, 3, 2, solid(METAL[2]));
    outline(image);
  },
  { anchorY: 42 },
);
// one side of the footbridge on its way from standing (pose 0) to lying (the last pose), seen from the south: the hinge on the right,
// railing and edge of the deck turn with it, a rope runs from the tip to the post beside the hinge (bridge_post). The deck itself is drawn by addLeaningFloor
export const BRIDGE_POSES = 14;
/** 橋の板の傾き。0 が垂直、π/2 が水平 */
export const bridgeTilt = (pose: number) => {
  const standing = 0.34;
  return standing + ((Math.PI / 2 - standing) * pose) / (BRIDGE_POSES - 1);
};
for (let pose = 0; pose < BRIDGE_POSES; pose++) {
  const along = Math.sin(bridgeTilt(pose)),
    upright = Math.cos(bridgeTilt(pose)),
    hingeX = Math.ceil(85 * along) + 3,
    hingeY = Math.max(44, Math.ceil(85 * upright + 12 * along) + 2);
  defineProp(
    'bridge_side' + pose,
    hingeX + 13,
    hingeY + 6,
    (image) => {
      // distance: from the hinge towards the tip, height: above the deck, both in pixels
      const set = (distance: number, height: number, color: number) =>
        image.set(
          Math.round(hingeX - distance * along + height * upright),
          Math.round(hingeY - distance * upright - height * along),
          solid(color),
        );
      const drawAlong = (length: number, height: number, color: number) => {
        for (let distance = 0; distance <= length; distance += 0.5) set(distance, height, color);
      };
      // lying it is a box with an edge of its own, and the railing stands in pieces that throw their own shadows
      if (pose < BRIDGE_POSES - 1) {
        for (let height = 0; height >= -3; height -= 0.5)
          drawAlong(85, height, WOOD[height > -1 ? 3 : height > -3 ? 1 : 0]);
        for (const height of [8, 3]) {
          drawAlong(80, height, WOOD[3]);
          drawAlong(80, height - 1, WOOD[1]);
        }
        for (let distance = 7; distance < 80; distance += 8)
          for (let height = 0; height <= 11; height += 0.5) {
            set(distance - 1, height, WOOD[height > 10 ? 4 : 2]);
            set(distance, height, WOOD[4]);
          }
      }
      const ropeX = hingeX - 79 * along + 10 * upright,
        ropeY = hingeY - 79 * upright - 10 * along,
        steps = Math.ceil(Math.hypot(hingeX + 6 - ropeX, hingeY - 37 - ropeY));
      for (let step = 0; step <= steps; step++) {
        const ratio = step / steps;
        image.set(
          Math.round(ropeX + (hingeX + 6 - ropeX) * ratio),
          Math.round(ropeY + (hingeY - 37 - ropeY) * ratio + Math.sin(ratio * Math.PI) * 6),
          solid(step % 3 ? 0xd9b98a : 0x9c7a5c),
        );
      }
      outline(image);
    },
    { anchorX: hingeX, anchorY: hingeY },
  );
}
// The wooden trough that feeds the wheel. It runs away from the rock, turns and ends over the top of the wheel. The boards are part of the ground,
// the water in it moves (troughwater, flumewater)
const WATER_COLORS = [0x2a7f8e, 0x4fb3bb, 0xa8ecea];
/** 樋を流れる水の絵の枚数。1 枚ごとに 4 ドット流れる */
export const TROUGH_FRAMES = 8;
const isWaterStreak = (along: number, across: number) => {
  const lane = hash(across, 5),
    place = (((along + Math.floor(lane * 32)) % 32) + 32) % 32;
  return place < 4 + lane * 7 ? (lane > 0.6 ? 2 : 1) : 0;
};
defineProp(
  'trough',
  16,
  160,
  (image) => {
    image.rect(0, 0, 16, 160, solid(WOOD[1]));
    image.rect(0, 0, 2, 144, solid(WOOD[4]));
    image.column(2, 0, 144, solid(WOOD[0]));
    image.rect(14, 0, 2, 160, solid(WOOD[3]));
    image.column(13, 0, 160, solid(WOOD[0]));
    image.rect(0, 144, 3, 3, solid(WOOD[4]));
    image.rect(0, 157, 16, 3, solid(WOOD[3]));
    image.row(0, 156, 14, solid(WOOD[0]));
  },
  { floor: 1 },
);
defineProp(
  'flume',
  64,
  16,
  (image) => {
    image.rect(0, 0, 64, 16, solid(WOOD[1]));
    image.rect(0, 0, 64, 3, solid(WOOD[4]));
    image.row(0, 3, 64, solid(WOOD[0]));
    image.row(0, 12, 64, solid(WOOD[0]));
    image.rect(0, 13, 64, 3, solid(WOOD[3]));
  },
  { floor: 1 },
);
// boards across the trough, over the water
defineProp(
  'troughtie',
  16,
  3,
  (image) => {
    image.rect(0, 0, 16, 2, solid(WOOD[3]));
    image.row(0, 2, 16, solid(WOOD[0]));
  },
  { floor: 1 },
);
for (let i = 0; i < TROUGH_FRAMES; i++) {
  defineProp(
    'troughwater' + i,
    16,
    160,
    (image) => {
      for (let y = 0; y < 156; y++)
        for (let x = y > 146 ? 0 : 3; x < 13; x++) image.set(x, y, solid(WATER_COLORS[isWaterStreak(y - i * 4, x)]));
    },
    { floor: 1 },
  );
  defineProp(
    'flumewater' + i,
    64,
    16,
    (image) => {
      for (let y = 4; y < 12; y++)
        for (let x = 0; x < 64; x++) image.set(x, y, solid(WATER_COLORS[isWaterStreak(-x - i * 4, y)]));
    },
    { floor: 1 },
  );
}
defineProp(
  'railw',
  16,
  14,
  (image) => {
    image.rect(0, 2, 16, 2, solid(WOOD[3]));
    image.row(0, 4, 16, solid(WOOD[0]));
    image.rect(0, 8, 16, 1, solid(WOOD[2]));
    drawCylinder(image, 2, 1, 3, 12, WOOD);
  },
  { anchorX: 0, anchorY: 12 },
);
defineProp(
  'bars',
  80,
  80,
  (image) => {
    for (let x = 3; x < 80; x += 9) {
      drawCylinder(image, x, 0, 3, 80, METAL);
    }
    for (const y of [10, 38, 66]) {
      image.rect(0, y, 80, 4, solid(METAL[2]));
      image.row(0, y, 80, solid(METAL[4]));
      image.row(0, y + 3, 80, solid(METAL[0]));
      for (let x = 4; x < 80; x += 9) image.set(x, y + 1, solid(METAL[4]));
    }
    for (let x = 3; x < 80; x += 9) {
      image.set(x, 79, solid(METAL[4]));
      image.set(x + 1, 79, solid(METAL[4]));
    }
  },
  { anchorX: 40, anchorY: 80 },
);
defineProp(
  'brazier',
  76,
  46,
  (image) => {
    const bronze = [0x2e2436, 0x5a4450, 0x86685e, 0xb8966c, 0xe8cf92];
    image.polygon([4, 14, 72, 14, 58, 34, 18, 34], solid(bronze[2]));
    image.polygon([4, 14, 30, 14, 30, 34, 18, 34], solid(bronze[3]));
    image.disc(37.5, 13, 35, 8, solid(bronze[1]));
    image.disc(37.5, 13, 31, 6, solid(0x1c1528));
    image.ring(37, 13, 35, 1, solid(bronze[4]), 0.23);
    image.row(12, 24, 52, solid(bronze[1]));
    image.row(12, 25, 52, solid(bronze[4]));
    image.rect(26, 34, 24, 6, solid(bronze[2]));
    image.row(26, 34, 24, solid(bronze[4]));
    image.rect(20, 40, 36, 5, solid(bronze[1]));
    image.row(20, 40, 36, solid(bronze[3]));
    for (const x of [16, 30, 45, 58]) image.disc(x, 19, 2, 2, solid(bronze[4]));
    const random = new Random(3);
    for (let i = 0; i < 14; i++)
      image.rect(random.integer(14, 58), random.integer(9, 15), random.integer(2, 6), 2, solid(0x3a2c3c));
    // the bird bent over it with both feet on the rim
    for (const x of [21, 48])
      for (let i = 0; i < 3; i++) {
        image.line(x + i * 4, 18, x + i * 4 - 2, 27 - Math.abs(i - 1) * 2, solid(bronze[0]));
        image.line(x + i * 4 + 1, 18, x + i * 4 - 1, 27 - Math.abs(i - 1) * 2, solid(bronze[4]));
      }
    outline(image);
  },
  { anchorY: 42 },
);
// the frame of a passage into the rock: stone jambs, a rope, and darkness that hangs from the lintel, so that a hole in a cliff is seen as one
defineProp(
  'maw',
  64,
  66,
  (image) => {
    const darkness = solid(0x0b0816);
    for (let y = 11; y < 44; y++)
      for (let x = 7; x < 57; x++) {
        const ratio = (y - 11) / 33,
          edge = Math.min(x - 7, 56 - x) / 9,
          density = 1 - ratio * 1.15 + Math.max(0, 0.5 - edge) * 0.5;
        if (((x & 1) * 2 + (y & 1) * 3 + (((x >> 1) + (y >> 1)) & 1) * 0.5 + 0.4) / 6 < density)
          image.set(x, y, darkness);
      }
    for (const x of [0, 56]) {
      for (let i = 0; i < 8; i++)
        for (let y = 9; y < 64; y++) image.set(x + i, y, solid(STONE[i < 1 ? 3 : i < 3 ? 4 : i < 6 ? 2 : 1]));
      for (const y of [22, 37, 52]) {
        image.row(x, y, 8, solid(STONE[1]));
        image.row(x, y + 1, 8, solid(STONE[4]));
      }
      image.rect(x - 1, 59, 10, 6, solid(STONE[2]));
      image.row(x - 1, 59, 10, solid(STONE[4]));
      image.row(x - 1, 64, 10, solid(STONE[0]));
    }
    drawSlab(image, 0, 2, 64, 9, STONE);
    image.row(0, 1, 64, solid(STONE[4]));
    for (const x of [14, 29, 44]) {
      image.rect(x, 4, 6, 4, solid(STONE[1]));
      image.row(x, 8, 6, solid(STONE[3]));
    }
    for (let x = 6; x < 58; x++) {
      const y = (13 + Math.sin(((x - 6) / 52) * Math.PI) * 5) | 0;
      image.set(x, y, solid((x >> 1) & 1 ? 0xd9b27a : 0x9a7048));
      image.set(x, y + 1, solid((x >> 1) & 1 ? 0x9a7048 : 0xd9b27a));
      image.set(x, y + 2, solid(0x5a3d3a));
    }
    for (const x of [15, 25, 37, 47]) {
      const y = (16 + Math.sin(((x - 6) / 52) * Math.PI) * 5) | 0;
      image.rect(x, y, 3, 3, solid(BONE[4]));
      image.rect(x - 1, y + 3, 3, 3, solid(BONE[3]));
      image.rect(x, y + 6, 3, 3, solid(BONE[4]));
    }
    outline(image);
  },
  { anchorX: 32, anchorY: 64 },
);
// a railing of poles for wooden bridges and decks
defineProp(
  'wrail',
  18,
  14,
  (image) => {
    for (const y of [3, 8]) {
      image.row(0, y, 17, solid(WOOD[3]));
      image.row(0, y + 1, 17, solid(WOOD[1]));
    }
    for (const x of [1, 9]) {
      image.rect(x, 1, 2, 11, solid(WOOD[2]));
      image.column(x, 1, 11, solid(WOOD[4]));
      image.row(x, 0, 2, solid(WOOD[4]));
    }
    outline(image);
  },
  { anchorX: 0, anchorY: 11 },
);
// the bell that fell from its frame: it lies on its side with the mouth towards you, cracked, moss on its back. Struck hard it still rings
defineProp(
  'bellF',
  88,
  52,
  (image) => {
    const bronze = [0x2e2436, 0x5a4450, 0x86685e, 0xb8966c, 0xe8cf92],
      mouthX = 15,
      centerY = 24,
      radius = 21,
      crownX = 60,
      random = new Random(41);
    for (let y = 0; y < 52; y++)
      for (let x = 0; x < 74; x++) {
        const mouthRatio = (y - centerY) / radius;
        if (Math.abs(mouthRatio) >= 1) continue;
        const mouthCurve = Math.sqrt(1 - mouthRatio * mouthRatio) * 8,
          innerX = x - mouthCurve;
        if (innerX < mouthX - 8 || x < mouthX) continue;
        const ratio = (x - mouthX) / (crownX - mouthX);
        const bodyRadius =
          radius *
          (1 - 0.16 * Math.pow(Math.max(0, ratio), 1.6)) *
          (ratio > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((ratio - 0.82) / 0.24, 2))) : 1);
        const heightRatio = (y - centerY - (radius - bodyRadius) * 0.35) / bodyRadius;
        if (Math.abs(heightRatio) >= 1 || ratio > 1.02) continue;
        const curve = Math.sqrt(1 - heightRatio * heightRatio) * 8,
          alongX = x - curve;
        const distance = heightRatio + (valueNoise(x * 0.16, y * 0.2, 5) - 0.5) * 0.16;
        let shade =
          distance < -0.86
            ? 2
            : distance < -0.42
              ? 4
              : distance < -0.05
                ? 3
                : distance < 0.36
                  ? 2
                  : distance < 0.74
                    ? 1
                    : 0;
        const isBand = [18, 21, 36, 39, 52].some((bandX) => Math.abs(alongX - bandX) < 0.8),
          isHighlight = [19, 37, 53].some((bandX) => Math.abs(alongX - bandX) < 0.8);
        if (isBand) shade = Math.max(0, shade - 1);
        else if (isHighlight) shade = Math.min(4, shade + 1);
        if (alongX > 40 && alongX < 51 && Math.floor(alongX) % 4 === 1 && Math.floor((heightRatio + 1) * 9) % 3 === 1)
          shade = Math.min(4, shade + 1);
        image.set(x, y, solid(bronze[shade]));
      }
    // mouth
    for (let y = 0; y < 52; y++)
      for (let x = 0; x < 30; x++) {
        const lightRatio = Math.hypot((x - mouthX) / 9, (y - centerY) / (radius + 1));
        if (lightRatio > 1) continue;
        const heightRatio = (y - centerY) / radius;
        image.set(
          x,
          y,
          solid(
            lightRatio > 0.86
              ? heightRatio < -0.1
                ? bronze[4]
                : heightRatio < 0.45
                  ? bronze[3]
                  : bronze[2]
              : lightRatio > 0.76
                ? bronze[1]
                : x > mouthX + 2 && heightRatio > -0.3
                  ? 0x2a2038
                  : x > mouthX - 2
                    ? 0x1d1630
                    : 0x140f24,
          ),
        );
      }
    // the crack, and a bite out of the rim
    for (const [x, y] of [
      [22, 34],
      [23, 33],
      [24, 33],
      [25, 32],
      [26, 31],
      [27, 31],
      [28, 30],
      [29, 29],
      [30, 29],
      [31, 27],
      [32, 27],
      [33, 26],
      [34, 26],
      [35, 25],
    ]) {
      image.set(x, y, solid(0x140f24));
      image.set(x, y + 1, solid(bronze[1]));
      image.set(x + 1, y - 1, solid(bronze[4]));
    }
    image.disc(20.5, 36, 3.2, 3.2, solid(0x140f24));
    image.disc(21, 38, 1.8, 1.6, 0);
    // dragon loop at the crown
    image.rect(60, 18, 5, 12, solid(bronze[1]));
    image.rect(65, 15, 5, 5, solid(bronze[2]));
    image.rect(65, 28, 5, 5, solid(bronze[1]));
    image.rect(68, 19, 3, 10, solid(bronze[2]));
    image.row(61, 18, 4, solid(bronze[3]));
    image.row(65, 15, 5, solid(bronze[4]));
    // the iron hook is still in it, and what tore off the beam with it
    image.ring(73, 24, 4, 2, solid(METAL[2]), 1);
    image.column(70, 22, 4, solid(METAL[4]));
    image.polygon([76, 21, 86, 25, 86, 29, 76, 25], solid(METAL[1]));
    image.line(76, 21, 86, 25, solid(METAL[3]), 1);
    // moss on the back
    for (let i = 0; i < 46; i++) {
      const x = random.integer(26, 58),
        y = (3 + Math.abs(x - 42) * 0.16 + random.integer(0, 5)) | 0;
      image.set(x, y, solid(TEAL[random.integer(1, 3)]));
      image.set(x + 1, y, solid(TEAL[random.integer(1, 2)]));
    }
    for (const x of [31, 46, 53])
      for (let j = 0; j < 7 + (x % 5); j++) image.set(x + (j % 3 === 2 ? 1 : 0), 7 + j, solid(TEAL[2]));
    // chocks: broken timber
    image.polygon([24, 47, 58, 44, 60, 48, 25, 51], solid(WOOD[2]));
    image.line(25, 47, 58, 44, solid(WOOD[4]));
    image.line(26, 50, 58, 47, solid(WOOD[0]));
    image.polygon([4, 46, 20, 44, 21, 48, 5, 50], solid(WOOD[2]));
    image.line(5, 46, 20, 44, solid(WOOD[3]));
    outline(image);
  },
  { anchorX: 36, anchorY: 47 },
);
// How a bell hangs in this town: two stout posts on foundation stones, a beam across them, an iron strap round the beam and a hook through the
// loop of the bell. The loft of the tower shows it whole (bellpost, bellbeam, bellhook), the upper terrace of the town shows it broken
const BELL_BRONZE = [0x2e2436, 0x5a4450, 0x86685e, 0xb8966c, 0xe8cf92],
  ROOF_RED = [0x2f1730, 0x55283e, 0x8a4255, 0xb65f66, 0xe39a86],
  BEAM_THICKNESS = 13;
const drawBellPost = (image: PixelImage, x: number, top: number, footY: number) => {
  const shades = [1, 3, 4, 3, 3, 2, 2, 2, 1, 1, 0];
  for (let i = 0; i < shades.length; i++) image.column(x + i, top, footY - top, solid(WOOD[shades[i]]));
  for (let y = top + 5; y < footY - 8; y += 9) image.column(x + 3 + ((y * 7) % 5), y, 5, solid(WOOD[1])); // grain
  drawSlab(image, x - 3, footY - 5, 17, 6, STONE);
};
const drawIronStrap = (image: PixelImage, x: number, y: number, height: number) => {
  image.rect(x, y, 4, height, solid(METAL[1]));
  image.column(x, y, height, solid(METAL[3]));
  for (let rivetY = y + 2; rivetY < y + height; rivetY += 4) image.set(x + 2, rivetY, solid(METAL[4]));
};
// a squared timber from (fromX, fromY) to (toX, toY), the points are on its upper edge
const drawTimber = (image: PixelImage, fromX: number, fromY: number, toX: number, toY: number) => {
  const shades = [4, 3, 3, 2, 2, 2, 2, 2, 1, 2, 1, 1, 0];
  for (let x = fromX; x <= toX; x++) {
    const y = Math.round(fromY + ((toY - fromY) * (x - fromX)) / (toX - fromX));
    for (let i = 0; i < BEAM_THICKNESS; i++)
      image.set(x, y + i, solid(WOOD[i === 5 && (x * 5) % 23 < 9 ? 1 : i === 8 && (x * 3) % 31 < 12 ? 2 : shades[i]]));
  }
};
// the end where it broke: long splinters, light inside
const drawSplinters = (image: PixelImage, x: number, y: number, direction: 1 | -1) => {
  const lengths = [3, 6, 5, 9, 7, 3, 5, 10, 6, 2, 4, 3];
  for (let i = 0; i < lengths.length; i++)
    for (let j = 0; j < lengths[i]; j++)
      image.set(x + j * direction, y + i, solid(j > lengths[i] - 3 ? WOOD[4] : i % 3 === 1 ? 0xa8806c : WOOD[3]));
};
defineProp(
  'bellpost',
  19,
  84,
  (image) => {
    drawBellPost(image, 4, 1, 81);
    outline(image);
  },
  { anchorX: 9, anchorY: 80 },
);
defineProp(
  'bellbeam',
  214,
  40,
  (image) => {
    // braces from the posts to the beam
    for (const [fromX, toX] of [
      [21, 41],
      [192, 172],
    ])
      for (let i = 0; i < 5; i++) image.line(fromX, 35 + i, toX, 15 + i, solid(WOOD[[4, 3, 2, 2, 0][i]]), 1);
    drawTimber(image, 2, 3, 211, 3);
    image.rect(2, 3, 3, BEAM_THICKNESS, solid(WOOD[4])); // end grain
    image.rect(3, 6, 1, 7, solid(WOOD[2]));
    for (const x of [13, 21, 189, 197]) drawIronStrap(image, x, 2, BEAM_THICKNESS + 2);
    for (const x of [98, 112]) drawIronStrap(image, x, 1, BEAM_THICKNESS + 4);
    image.rect(97, 15, 20, 4, solid(METAL[2]));
    image.row(97, 15, 20, solid(METAL[4]));
    image.row(97, 18, 20, solid(METAL[0]));
    outline(image);
  },
  { anchorX: 107, anchorY: 36 },
);
defineProp(
  'bellhook',
  12,
  13,
  (image) => {
    image.ring(5, 6, 4, 2, solid(METAL[2]), 1.2);
    image.column(1, 4, 5, solid(METAL[4]));
    image.column(2, 3, 2, solid(METAL[4]));
    image.rect(4, 0, 3, 3, solid(METAL[3]));
    outline(image);
  },
  { anchorX: 5, anchorY: 12 },
);
defineProp(
  'bell',
  42,
  52,
  (image) => {
    // the loop it hangs by
    image.ring(20, 5, 5, 3, solid(BELL_BRONZE[2]), 1);
    image.column(16, 3, 5, solid(BELL_BRONZE[4]));
    image.column(24, 3, 6, solid(BELL_BRONZE[1]));
    for (let y = 9; y < 50; y++) {
      const down = (y - 9) / 40,
        halfWidth =
          down < 0.2
            ? 14.5 * Math.sqrt(1 - ((0.2 - down) / 0.23) ** 2)
            : 14.5 + (down - 0.2) * 3.4 + (down > 0.88 ? 1.4 : 0);
      for (let x = Math.ceil(20.5 - halfWidth); x <= 20.5 + halfWidth; x++) {
        const across = (x - 20.5) / halfWidth + (valueNoise(x * 0.2, y * 0.16, 5) - 0.5) * 0.14,
          bend = Math.round((1 - ((x - 20.5) / halfWidth) ** 2) * 2.4), // the bands curve as on something round
          bandY = y - bend;
        let shade =
          across < -0.82 ? 2 : across < -0.36 ? 4 : across < 0.02 ? 3 : across < 0.44 ? 2 : across < 0.8 ? 1 : 0;
        if (bandY === 14 || bandY === 26 || bandY === 40) shade = Math.max(0, shade - 1);
        else if (bandY === 15 || bandY === 27 || bandY === 41) shade = Math.min(4, shade + 1);
        else if (bandY > 16 && bandY < 25 && bandY % 3 === 0 && (x + 1) % 4 === 0) shade = Math.min(4, shade + 1); // rows of studs
        if (bandY === 45) shade = Math.max(0, shade - 2);
        image.set(x, y, solid(BELL_BRONZE[shade]));
      }
    }
    // where the beam strikes it
    image.disc(20.5, 35, 4, 4, solid(BELL_BRONZE[3]));
    image.ring(20, 35, 4, 1, solid(BELL_BRONZE[1]));
    image.disc(20.5, 35, 1.4, 1.4, solid(BELL_BRONZE[4]));
    // the dark of the mouth
    image.disc(20.5, 49.4, 15, 1.4, solid(0x1d1630));
    outline(image);
  },
  { anchorX: 20, anchorY: 50 },
);
// ---- and how it broke: the near posts are gone but for their stones, the beam gave way in the middle where the bell hung
defineProp(
  'bellbase',
  100,
  88,
  (image) => {
    const random = new Random(23);
    for (let y = 0; y < 88; y++)
      for (let x = 0; x < 100; x++) {
        const edge = Math.min(x, y, 99 - x, 87 - y);
        if (edge > 6) continue;
        const along = edge === x || edge === 99 - x ? y : x;
        image.set(x, y, solid(STONE[edge === 0 || edge === 6 || along % 17 === 0 ? 1 : edge === 1 ? 4 : 3]));
      }
    for (let i = 0; i < 9; i++) {
      const x = random.integer(0, 92),
        y = random.chance(0.5) ? random.integer(0, 3) : random.integer(80, 84);
      image.rect(x, y, random.integer(2, 6), random.integer(1, 3), solid(TEAL[random.integer(1, 2)]));
    }
    for (const x of [15, 84]) {
      drawSlab(image, x - 8, 64, 17, 14, STONE);
      image.rect(x - 5, 67, 11, 8, solid(WOOD[1]));
      image.row(x - 5, 67, 11, solid(WOOD[0]));
      for (const offset of [-4, -1, 2, 4]) image.column(x + offset, 69 + (Math.abs(offset) % 3), 4, solid(WOOD[3]));
    }
  },
  { floor: 1 },
);
defineProp(
  'bellpost_snapped',
  22,
  54,
  (image) => {
    drawBellPost(image, 5, 12, 51);
    const heights = [2, 3, 5, 9, 11, 8, 6, 4, 5, 3, 1];
    for (let i = 0; i < heights.length; i++)
      for (let j = 0; j < heights[i]; j++)
        image.set(5 + i, 11 - j, solid(j > heights[i] - 3 ? WOOD[4] : i > 5 ? WOOD[2] : WOOD[3]));
    outline(image);
  },
  { anchorX: 10, anchorY: 50 },
);
defineProp(
  'bellbeam_hanging',
  78,
  50,
  (image) => {
    drawTimber(image, 4, 27, 56, 32);
    image.rect(4, 27, 3, BEAM_THICKNESS, solid(WOOD[4]));
    for (const x of [16, 25]) drawIronStrap(image, x, 27, BEAM_THICKNESS + 2);
    drawSplinters(image, 57, 32, 1);
    // half of the strap that carried the bell
    drawIronStrap(image, 53, 31, BEAM_THICKNESS + 5);
    image.line(56, 48, 60, 46, solid(METAL[3]), 1);
    outline(image);
  },
  { anchorX: 23, anchorY: 48 },
);
defineProp(
  'bellbeam_fallen',
  62,
  44,
  (image) => {
    drawTimber(image, 12, 27, 58, 3);
    drawSplinters(image, 11, 27, -1);
    image.rect(56, 4, 3, BEAM_THICKNESS, solid(WOOD[4]));
    drawIronStrap(image, 43, 10, BEAM_THICKNESS + 2);
    drawIronStrap(image, 16, 24, BEAM_THICKNESS + 2);
    outline(image);
  },
  { anchorX: 44, anchorY: 41 },
);
// its roof slid off when the beam broke, and lies beside it. What had sat down on it was too heavy: three claws went through the tiles
defineProp(
  'bellroof_fallen',
  84,
  58,
  (image) => {
    const LENGTH = 66,
      SLOPE = 32,
      turnX = Math.cos(0.24),
      turnY = Math.sin(0.24);
    const ragged = [0, 3, 1, 6, 4, 9, 7, 2];
    for (const [x, y] of [
      [12, 30],
      [27, 33],
      [42, 37],
      [57, 41],
    ])
      image.rect(x, y, 3, 14, solid(WOOD[3])); // rafters, bare where the tiles have slid off
    for (let y = 0; y < image.height; y++)
      for (let x = 0; x < image.width; x++) {
        const along = Math.round((x - 12) * turnX + (y - 3) * turnY),
          down = Math.round((y - 3) * turnX - (x - 12) * turnY);
        if (along < 0 || down < 0) continue;
        const end = LENGTH - ragged[Math.floor(down / 4) % 8],
          eave = SLOPE - (ragged[Math.floor(along / 7) % 8] >> 1);
        if (along >= end || down >= eave + 3) continue;
        const column = along % 7,
          claw = [0, 1, 2].some(
            (i) =>
              down > 6 + Math.abs(i - 1) * 3 && down < 27 - i * 3 && Math.abs(along - 22 - i * 9 + down * 0.4) < 1.6,
          );
        let color = ROOF_RED[down % 6 === 5 || column === 0 ? 1 : column === 1 ? 4 : column < 4 ? 3 : 2];
        if (down >= eave) color = WOOD[1];
        else if (down < 4) color = ROOF_RED[down === 0 ? 4 : down < 3 ? 3 : 0];
        else if (claw) color = 0x1b1226;
        image.set(x, y, solid(color));
      }
    outline(image);
  },
  { floor: 1 },
);
// tiles of its roof on the pavement, and of the roof that was over the great lamp until the great cold
const paintTiles = (seed: number, count: number) => (image: PixelImage) => {
  const random = new Random(seed);
  for (let i = 0; i < count; i++) {
    const x = random.integer(1, image.width - 8),
      y = random.integer(2, image.height - 7),
      width = random.integer(4, 7);
    image.rect(x, y, width, 3, solid(ROOF_RED[2]));
    image.row(x, y, width, solid(ROOF_RED[random.integer(3, 4)]));
    image.row(x, y + 3, width, solid(ROOF_RED[0]));
    image.column(x + 2, y, 3, solid(ROOF_RED[1]));
  }
  image.line(6, image.height - 4, image.width - 10, image.height - 8, solid(WOOD[3]), 2);
  outline(image);
};
defineProp('bellroof_tiles', 40, 22, paintTiles(8, 15), { anchorX: 20, anchorY: 18 });
defineProp('lamproof_tiles', 56, 24, paintTiles(21, 24), { anchorY: 20 });
defineProp(
  'lamproof_beam',
  76,
  30,
  (image) => {
    drawTimber(image, 12, 14, 66, 4);
    drawSplinters(image, 11, 14, -1);
    image.rect(64, 5, 3, BEAM_THICKNESS, solid(WOOD[4]));
    drawIronStrap(image, 48, 6, BEAM_THICKNESS + 2);
    for (const [x, y] of [
      [22, 9],
      [30, 7],
      [55, 1],
    ]) {
      image.rect(x, y, 7, 3, solid(ROOF_RED[2]));
      image.row(x, y, 7, solid(ROOF_RED[4]));
      image.row(x, y + 3, 7, solid(ROOF_RED[0]));
    }
    outline(image);
  },
  { anchorY: 24 },
);

// ---- near things: only shapes at the lower edge of the picture, they pass faster than the ground
const NEAR_DARK = solid(0x0b0e2a),
  NEAR_MID = solid(0x131a40),
  NEAR_RIM = solid(0x3a4c8e),
  drawNearRim = (image: PixelImage) => {
    const before = image.pixels.slice();
    for (let y = 1; y < image.height; y++)
      for (let x = 1; x < image.width; x++)
        if (before[y * image.width + x] && (!before[(y - 1) * image.width + x] || !before[y * image.width + x - 1]))
          image.pixels[y * image.width + x] = NEAR_RIM;
  };
defineProp(
  'fg1',
  200,
  130,
  (image) => {
    for (const [baseX, height, scale] of [
      [30, 112, 1],
      [92, 126, 1.2],
      [150, 104, 0.9],
    ])
      for (let ratio = 0; ratio <= 1; ratio += 0.003) {
        const angle = -0.1 + ratio * 1.7,
          x = baseX + (1 - Math.cos(angle)) * 34 * scale,
          y = 132 - Math.sin(Math.min(1.57, angle + 0.1)) * height,
          radius = 10 * scale * (1 - ratio * 0.7);
        image.disc(x, y, radius, radius, NEAR_DARK);
        if (radius > 3) image.disc(x + radius * 0.3, y, radius * 0.45, radius * 0.5, NEAR_MID);
      }
    drawNearRim(image);
  },
  { anchorY: 130 },
);
defineProp(
  'fg2',
  170,
  130,
  (image) => {
    const random = new Random(12);
    for (const [x, y, radius] of [
      [44, 34, 30],
      [118, 62, 22],
    ]) {
      image.rect(x - 4, y, 9, 130 - y, NEAR_DARK);
      image.disc(x, y, radius, radius * 0.5, NEAR_DARK);
      image.disc(x + 4, y + 3, radius * 0.6, radius * 0.2, NEAR_MID);
    }
    for (let i = 0; i < 22; i++) {
      const x = random.integer(6, 164),
        tipY = random.integer(40, 96),
        tipX = x + random.integer(-9, 9);
      image.line(x, 129, tipX, tipY, NEAR_DARK, 2);
      image.line(tipX, tipY, tipX + random.integer(-3, 3), tipY - 6, NEAR_DARK, 1);
      if (i % 3 === 0) image.rect(tipX - 1, tipY - 2, 4, 10, NEAR_DARK);
    }
    drawNearRim(image);
  },
  { anchorY: 130, sway: 0.4 },
);
// ---- floor decals
defineProp(
  'mural',
  224,
  160,
  (image) => {
    const centerX = 111.5,
      centerY = 79.5,
      lineColor = solid(0x5c5478),
      lightColor = solid(0xaaa3bd),
      goldColor = solid(0xa07a62);
    const drawRing = (radius: number, color: number, thickness = 1) => {
      for (let angle = 0; angle < 6.2832; angle += 0.5 / radius)
        for (let inset = 0; inset < thickness; inset++)
          image.set(
            centerX + Math.cos(angle) * (radius - inset),
            centerY + Math.sin(angle) * (radius - inset) * 0.72,
            color,
          );
    };
    drawRing(108, lineColor, 2);
    drawRing(105, lightColor);
    drawRing(96, lineColor);
    drawRing(72, lineColor, 2);
    drawRing(69, lightColor);
    drawRing(40, lineColor, 2);
    drawRing(37, goldColor);
    drawRing(22, lineColor);
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * 6.2832;
      const plot = (radius: number, color: number) =>
        image.set(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius * 0.72, color);
      for (let radius = 97; radius < 104; radius++) plot(radius, i % 4 ? lineColor : goldColor);
      if (i % 4 === 0) for (let radius = 41; radius < 70; radius++) plot(radius, lineColor);
    }
    for (let i = 0; i < 16; i++) {
      const angle = ((i + 0.5) / 16) * 6.2832,
        x = Math.round(centerX + Math.cos(angle) * 84),
        y = Math.round(centerY + Math.sin(angle) * 84 * 0.72);
      image.frame(x - 3, y - 3, 7, 7, lineColor);
      image.set(x, y, goldColor);
      if (i % 2) {
        image.row(x - 1, y - 1, 3, lineColor);
        image.row(x - 1, y + 1, 3, lineColor);
      } else image.column(x, y - 1, 3, goldColor);
    }
    const random = new Random(5);
    for (let i = 0; i < 900; i++) {
      const x = random.integer(0, 223),
        y = random.integer(0, 159);
      if (valueNoise(x / 14, y / 14, 3) > 0.56) image.rect(x, y, 3, 2, 0);
    }
  },
  { floor: 1 },
);
defineProp(
  'liftmark',
  48,
  48,
  (image) => {
    image.frame(0, 0, 48, 48, solid(0x3c3658));
    image.frame(1, 1, 46, 46, solid(0xa39db6));
    image.frame(4, 4, 40, 40, solid(0x4c4668));
    image.frame(9, 9, 30, 30, solid(0x4c4668));
    for (const [x, y] of [
      [4, 4],
      [36, 4],
      [4, 36],
      [36, 36],
    ]) {
      image.rect(x + 1, y + 1, 6, 6, solid(0x5c5478));
      image.rect(x + 2, y + 2, 4, 4, solid(0x27a0b0));
    }
    for (let i = 0; i < 10; i++) {
      image.row(23 - i, 14 + i, 2 * i + 2, solid(i > 7 ? 0x3c3658 : 0x5c5478));
    }
    image.rect(20, 24, 8, 9, solid(0x5c5478));
  },
  { floor: 1 },
);
defineProp(
  'grate',
  48,
  48,
  (image) => {
    image.disc(23.5, 23.5, 23, 23, solid(STONE[1]));
    image.disc(23.5, 23.5, 21, 21, solid(0x120d22));
    image.disc(23.5, 27, 14, 13, halfGlow(0x1a4a5c));
    image.disc(23.5, 29, 7, 6, halfGlow(0x2c7a88));
    for (let i = 4; i < 48; i += 8)
      for (let along = 0; along < 48; along++) {
        const plot = (x: number, y: number, color: number) => {
          if (Math.hypot(x - 23.5, y - 23.5) < 21) image.set(x, y, color);
        };
        plot(i, along, solid(METAL[2]));
        plot(i + 1, along, solid(METAL[1]));
        plot(along, i, solid(METAL[3]));
        plot(along, i + 1, solid(METAL[1]));
      }
    image.ring(23, 23, 23, 3, solid(STONE[2]));
    image.ring(23, 23, 23, 1, solid(STONE[4]));
  },
  { floor: 1 },
);
defineProp(
  'grate_open',
  48,
  48,
  (image) => {
    image.disc(23.5, 23.5, 23, 23, solid(STONE[1]));
    image.disc(23.5, 23.5, 21, 21, solid(0x0d0918));
    image.ring(23, 23, 23, 3, solid(STONE[2]));
    image.ring(23, 23, 23, 1, solid(STONE[4]));
  },
  { floor: 1 },
);
for (let size = 1; size <= 4; size++)
  defineProp(
    'moss' + size,
    32 + size * 8,
    24 + size * 6,
    (image) => {
      const random = new Random(size * 9);
      image.each((x, y) => {
        const distance = Math.hypot(
          ((x - image.width / 2) / image.width) * 2,
          ((y - image.height / 2) / image.height) * 2,
        );
        const noise = valueNoise(x / 7, y / 7, size * 5) * 0.8 + (hash(x, y, size) - 0.5) * 0.16;
        return noise > 0.3 + distance * 0.5
          ? solid(mixColors(noise > 0.62 + distance * 0.3 ? TEAL[2] : TEAL[1], 0x6f6b7c, 0.34))
          : 0;
      });
      for (let i = 0; i < 26; i++) {
        const x = random.integer(1, image.width - 2),
          y = random.integer(2, image.height - 2);
        if (image.get(x, y)) {
          image.set(x, y, solid(TEAL[3]));
          image.set(x, y - 1, solid(random.chance(0.3) ? TEAL[4] : TEAL[3]));
        }
      }
    },
    { floor: 1 },
  );
// 裂け目の底と手前の岩棚のこけ。高い所から落ちても無傷ですむ理由なので、足が沈むほど厚く、丸く盛り上がって見えるように描く
const paintCushion = (image: PixelImage, centerX: number, centerY: number, radiusX: number, radiusY: number) => {
  for (let y = Math.ceil(-radiusY); y <= radiusY; y++)
    for (let x = Math.ceil(-radiusX); x <= radiusX; x++) {
      const across = x / radiusX,
        down = y / radiusY;
      if (across * across + down * down > 1) continue;
      const pixelX = Math.round(centerX + x),
        pixelY = Math.round(centerY + y);
      const light = 0.55 - down * 0.62 - across * 0.24 + (hash(pixelX, pixelY, 17) - 0.5) * 0.34;
      image.set(pixelX, pixelY, solid(TEAL[light > 0.98 ? 3 : light > 0.5 ? 2 : light > 0.02 ? 1 : 0]));
    }
};
for (let kind = 1; kind <= 3; kind++) {
  defineProp(
    'mossbed' + kind,
    26,
    26,
    (image) => {
      const random = new Random(kind * 23);
      for (let y = 5; y < 23; y += 4)
        for (let x = 5; x < 23; x += 7)
          paintCushion(
            image,
            x + random.between(-1.5, 1.5) + ((y >> 2) & 1) * 3 - 1,
            y + random.between(-1, 1),
            random.between(4, 5.5),
            random.between(3, 4),
          );
    },
    { floor: 1 },
  );
  defineProp(
    'cushion' + kind,
    28,
    15,
    (image) => {
      const random = new Random(kind * 41);
      paintCushion(image, 14 + random.between(-3, 3), 8, random.between(7.5, 9), 6);
      paintCushion(image, 6.5 + random.between(-1, 1), 10, random.between(4.8, 5.8), 4.2);
      paintCushion(image, 20.5 + random.between(-1, 1), 9.5, random.between(5.2, 6.4), 4.6);
      for (let i = 0; i < 7; i++) {
        const x = random.integer(5, 22);
        let top = 0;
        while (top < 12 && !image.get(x, top)) top++;
        image.set(x, top - 1, solid(TEAL[3]));
        if (random.chance(0.3)) image.set(x, top - 2, solid(TEAL[4]));
      }
    },
    { anchorY: 13 },
  );
}
// mud pools of the canyon, painted to the same ellipses the rules use
for (const [pool, radiusX, radiusY] of [
  [1, 3.6, 1.7],
  [2, 2.8, 1.5],
  [3, 3.2, 1.6],
  [4, 3, 1.5],
  [5, 6.75, 4],
])
  defineProp(
    'mud' + pool,
    Math.round(radiusX * 32),
    Math.round(radiusY * 32),
    (image) => {
      const depthAt = (x: number, y: number) =>
        pool === 5 && y < 54 && x > 83 && x < 132
          ? 0 /* the clean sill of the niche; pit and rock cut themselves out */
          : 1 -
            Math.hypot(((x - image.width / 2) / image.width) * 2, ((y - image.height / 2) / image.height) * 2) +
            (valueNoise(x / 9 + pool * 7, y / 7, pool * 5) - 0.5) * 0.34;
      image.each((x, y) => {
        const depth = depthAt(x, y);
        if (depth < 0.06) return 0;
        if (depth < 0.12) return solid(0x494362);
        const noise = valueNoise(x / 14, y / 6, pool * 3);
        return solid(depth < 0.17 ? 0x261a34 : noise > 0.64 ? 0x4b3a56 : noise > 0.38 ? 0x3b2c48 : 0x31243f);
      });
      const random = new Random(pool * 41);
      for (let i = 0; i < 15 * radiusX; i++) {
        const x = random.integer(2, image.width - 8),
          y = random.integer(2, image.height - 3),
          width = random.integer(2, 6);
        if (depthAt(x, y) > 0.2 && depthAt(x + width, y) > 0.2) {
          image.row(x, y, width, solid(0x75618a));
          if (random.chance(0.35)) image.row(x + 1, y - 1, width - 1, solid(0xa08cb0));
        }
      }
      for (let i = 0; i < 5; i++) {
        const x = random.integer(8, image.width - 9),
          y = random.integer(5, image.height - 6);
        if (depthAt(x, y) > 0.3) {
          image.ring(x, y, 3, 1, solid(0x75618a));
          image.set(x - 1, y - 1, solid(0xb7a3c4));
        }
      }
    },
    { floor: 1 },
  );
for (let kind = 1; kind <= 3; kind++)
  defineProp(
    'crack' + kind,
    40,
    28,
    (image) => {
      const random = new Random(kind * 17);
      for (let i = 0; i < 3; i++) drawCrack(image, random, 20, 14, 26, solid(0x3c3652), solid(0x9a94ae));
    },
    { floor: 1 },
  );
for (let kind = 1; kind <= 2; kind++)
  defineProp(
    'petals' + kind,
    48,
    40,
    (image) => {
      const random = new Random(kind * 23);
      for (let i = 0; i < 70; i++) {
        const x = random.integer(0, 47),
          y = random.integer(0, 39);
        if (Math.hypot((x - 24) / 24, (y - 20) / 20) < random.next() * 1.2) {
          image.set(x, y, solid(random.pick([PINK[2], PINK[3], PINK[4]])));
          if (random.chance(0.4)) image.set(x + 1, y, solid(PINK[2]));
        }
      }
    },
    { floor: 1 },
  );
// a beam along every hole in a floor of the tower: the edge can be seen even where hole and shade have the same colour
defineProp(
  'beamx',
  16,
  5,
  (image) => {
    image.rect(0, 0, 16, 5, solid(WOOD[3]));
    image.row(0, 0, 16, solid(WOOD[4]));
    image.row(0, 1, 16, solid(0xa07c72));
    image.row(0, 4, 16, solid(WOOD[1]));
    image.column(15, 0, 5, solid(WOOD[2]));
    image.set(3, 2, solid(WOOD[1]));
    image.set(11, 2, solid(WOOD[1]));
    image.row(5, 3, 4, solid(WOOD[2]));
  },
  { floor: 1 },
);
defineProp(
  'beamy',
  5,
  16,
  (image) => {
    image.rect(0, 0, 5, 16, solid(WOOD[3]));
    image.column(0, 0, 16, solid(WOOD[4]));
    image.column(1, 0, 16, solid(0xa07c72));
    image.column(4, 0, 16, solid(WOOD[1]));
    image.row(0, 15, 5, solid(WOOD[2]));
    image.set(2, 3, solid(WOOD[1]));
    image.set(2, 11, solid(WOOD[1]));
    image.column(3, 5, 4, solid(WOOD[2]));
  },
  { floor: 1 },
);
defineProp(
  'rug',
  48,
  128,
  (image) => {
    const clothColor = solid(0x453059),
      darkColor = solid(0x322345),
      goldColor = solid(0xc0935c);
    image.rect(0, 0, 48, 128, clothColor);
    for (let y = 0; y < 128; y++) {
      image.set(0, y, darkColor);
      image.set(47, y, darkColor);
      image.set(3, y, goldColor);
      image.set(44, y, goldColor);
      if (y % 4 < 2) {
        image.set(5, y, goldColor);
        image.set(42, y, goldColor);
      }
    }
    for (let medallion = 0; medallion < 4; medallion++) {
      const y = 16 + medallion * 32;
      for (let i = 0; i < 12; i++) {
        image.set(23 - i, y - 12 + i, goldColor);
        image.set(24 + i, y - 12 + i, goldColor);
        image.set(23 - i, y + 12 - i, goldColor);
        image.set(24 + i, y + 12 - i, goldColor);
      }
      image.rect(21, y - 3, 6, 6, darkColor);
      image.rect(22, y - 2, 4, 4, goldColor);
    }
    const random = new Random(2);
    for (let i = 0; i < 26; i++) {
      const x = random.integer(6, 40),
        y = random.integer(0, 124);
      image.rect(x, y, random.integer(2, 6), random.integer(1, 3), darkColor);
    }
    for (let i = 0; i < 14; i++)
      image.rect(random.chance(0.5) ? 0 : 44, random.integer(0, 125), 4, random.integer(1, 3), 0);
  },
  { floor: 1 },
);
defineProp(
  'arena',
  336,
  304,
  (image) => {
    const centerX = 167.5,
      centerY = 151.5,
      lineColor = solid(0x2f2a4a),
      lightColor = solid(0x7a7498),
      goldColor = solid(0x9a745c),
      squash = 0.9;
    const drawRing = (radius: number, color: number, thickness = 1) => {
      for (let angle = 0; angle < 6.2832; angle += 0.4 / radius)
        for (let i = 0; i < thickness; i++)
          image.set(centerX + Math.cos(angle) * (radius - i), centerY + Math.sin(angle) * (radius - i) * squash, color);
    };
    drawRing(160, lineColor, 3);
    drawRing(156, goldColor);
    drawRing(140, lineColor, 2);
    drawRing(137, lightColor);
    drawRing(96, lineColor, 3);
    drawRing(92, goldColor);
    drawRing(56, lineColor, 2);
    drawRing(53, lightColor);
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * 6.2832;
      for (let radius = 141; radius < 156; radius++)
        if (i % 2 || radius > 150)
          image.set(
            centerX + Math.cos(angle) * radius,
            centerY + Math.sin(angle) * radius * squash,
            i % 4 ? lineColor : goldColor,
          );
    }
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * 6.2832;
      for (let radius = 97; radius < 137; radius++)
        for (let offset = -1; offset < 1; offset++)
          image.set(
            centerX + Math.cos(angle) * radius - Math.sin(angle) * offset,
            centerY + (Math.sin(angle) * radius + Math.cos(angle) * offset) * squash,
            lineColor,
          );
      const ringAngle = angle + 0.2618,
        ringX = centerX + Math.cos(ringAngle) * 117,
        ringY = centerY + Math.sin(ringAngle) * 117 * squash;
      for (let turn = 0; turn < 6.28; turn += 0.08) {
        image.set(ringX + Math.cos(turn) * 10, ringY + Math.sin(turn) * 9, lineColor);
        image.set(ringX + Math.cos(turn) * 7, ringY + Math.sin(turn) * 6, goldColor);
      }
      image.disc(ringX, ringY, 2, 2, goldColor);
    }
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * 6.2832,
        nextAngle = angle + 0.13;
      for (let ratio = 0; ratio <= 1; ratio += 0.02) {
        const radius = 57 + ratio * 36,
          ringAngle =
            ratio < 0.5 ? angle + (nextAngle - angle) * ratio * 2 : nextAngle + (angle - nextAngle) * (ratio - 0.5) * 2;
        image.set(
          centerX + Math.cos(ringAngle) * radius,
          centerY + Math.sin(ringAngle) * radius * squash,
          i % 2 ? lineColor : lightColor,
        );
      }
    }
    const random = new Random(5);
    for (let i = 0; i < 1500; i++) {
      const x = random.integer(0, 335),
        y = random.integer(0, 303);
      if (valueNoise(x / 18, y / 18, 8) > 0.62) image.rect(x, y, 3, 2, 0);
    }
  },
  { floor: 1 },
);
defineProp(
  'scorch',
  40,
  30,
  (image) => {
    image.each((x, y) => {
      const distance = Math.hypot((x - 20) / 20, (y - 15) / 15),
        noise = valueNoise(x / 5, y / 5, 3);
      return noise > 0.25 + distance * 0.7 ? solid(0x2a1f38) : 0;
    });
  },
  { floor: 1 },
);

// grass hanging over a cliff edge (goes on the south face under every grass tile)
for (let kind = 1; kind <= 3; kind++)
  defineProp(
    'lip' + kind,
    16,
    14,
    (image) => {
      const random = new Random(kind * 57);
      for (let x = 0; x < 16; x++) {
        const edge = Math.min(x, 15 - x),
          length =
            3 + Math.round(valueNoise(x / 3.2, kind * 3, 7) * 5) + (random.chance(0.22) ? 3 : 0) - (edge < 1 ? 1 : 0);
        for (let y = 0; y < length; y++)
          image.set(x, y, solid(y < 2 ? TEAL[3] : y > length - 2 ? TEAL[1] : random.chance(0.24) ? TEAL[3] : TEAL[2]));
        image.set(x, length, solid(0x15273a));
        if (random.chance(0.5)) image.set(x, length + 1, solid(0x1c2440));
        if (random.chance(0.12)) image.set(x, 1, solid(TEAL[4]));
      }
    },
    { face: 1 },
  );
// roof: ridge beam, its end tiles and the row of round tile ends under the eave
defineProp(
  'ridge',
  16,
  11,
  (image) => {
    const shades = [0x2f1730, 0x55283e, 0x8a4255, 0xb65f66, 0xe39a86];
    image.rect(0, 0, 16, 1, solid(shades[0]));
    image.rect(0, 1, 16, 1, solid(shades[4]));
    image.rect(0, 2, 16, 3, solid(shades[3]));
    image.rect(0, 5, 16, 2, solid(shades[2]));
    image.rect(0, 7, 16, 1, solid(shades[1]));
    image.rect(0, 8, 16, 3, solid(shades[0]));
    for (const x of [0, 8]) {
      image.column(x, 1, 7, solid(shades[1]));
      image.column(x + 1, 1, 6, solid(shades[4]));
    }
  },
  { floor: 1 },
);
defineProp(
  'ridgecap',
  11,
  16,
  (image) => {
    const shades = [0x2f1730, 0x55283e, 0x8a4255, 0xb65f66, 0xe39a86];
    image.disc(5, 7, 5, 6.4, solid(shades[0]));
    image.disc(5, 6.4, 4, 5.2, solid(shades[2]));
    image.disc(4.4, 5.6, 2.8, 3.6, solid(shades[3]));
    image.ring(5, 6, 2, 1, solid(shades[1]));
    image.set(3, 2, solid(shades[4]));
    image.set(4, 2, solid(shades[4]));
    image.rect(1, 12, 9, 3, solid(shades[0]));
  },
  { floor: 1 },
);
defineProp(
  'eave',
  16,
  8,
  (image) => {
    const shades = [0x2a1430, 0x55283e, 0x8a4255, 0xb65f66, 0xdc8a7e];
    image.rect(0, 0, 16, 2, solid(shades[1]));
    for (const x of [0, 8]) {
      image.rect(x + 1, 0, 6, 5, solid(shades[2]));
      image.rect(x + 2, 0, 3, 4, solid(shades[3]));
      image.set(x + 2, 1, solid(shades[4]));
      image.row(x + 2, 5, 4, solid(shades[1]));
      image.column(x + 7, 0, 5, solid(shades[0]));
      image.column(x, 0, 5, solid(shades[0]));
    }
    image.rect(0, 6, 16, 2, solid(shades[0]));
  },
  { face: 1 },
);
// a little roof on the ridge, open at the sides: the smoke of the hearth below goes out through it
defineProp(
  'smokevent',
  40,
  38,
  (image) => {
    const shades = [0x2f1730, 0x55283e, 0x8a4255, 0xb65f66, 0xe39a86];
    image.rect(6, 22, 28, 14, solid(0x1a1020));
    for (let y = 23; y < 34; y += 4) {
      image.row(7, y, 26, solid(WOOD[3]));
      image.row(7, y + 1, 26, solid(WOOD[1]));
      image.row(9, y + 2, 22, solid(0x4a2430));
    }
    for (const x of [6, 18, 31]) {
      image.rect(x, 21, 3, 15, solid(WOOD[2]));
      image.column(x, 21, 15, solid(WOOD[4]));
    }
    image.rect(4, 34, 32, 3, solid(shades[1]));
    image.row(4, 34, 32, solid(shades[3]));
    // the slope towards the viewer in two rows of tiles, a strip of the one behind the ridge
    for (let y = 1; y < 21; y++) {
      const row = y < 5 ? 0 : y < 13 ? 1 : 2,
        rowEnd = row === 0 ? 4 : row === 1 ? 12 : 20;
      for (let x = 1; x < 39; x++) {
        const inTile = (x + (row & 1) * 4) & 7;
        const shade = y === rowEnd ? 0 : inTile === 0 || inTile > 5 ? 1 : inTile < 3 && row > 0 ? 3 : 2;
        image.set(x, y, solid(shades[shade]));
      }
    }
    image.rect(0, 5, 40, 5, solid(shades[3]));
    image.row(0, 5, 40, solid(shades[4]));
    image.row(0, 8, 40, solid(shades[2]));
    image.row(0, 9, 40, solid(shades[0]));
    for (let x = 0; x < 40; x += 8) image.column(x, 6, 3, solid(shades[1]));
    outline(image);
  },
  { anchorY: 36 },
);
// ---- small signs of the place
defineProp(
  'noren',
  32,
  17,
  (image) => {
    const indigo = [0x141c3e, 0x20306a, 0x2f4a94, 0x4c74bc];
    image.rect(0, 0, 32, 2, solid(WOOD[3]));
    image.row(0, 2, 32, solid(WOOD[0]));
    for (const [x, width] of [
      [1, 9],
      [11, 10],
      [22, 9],
    ])
      for (let i = 0; i < width; i++) {
        const length = 12 - (i === 0 || i === width - 1 ? 1 : 0) + ((x + i) % 5 === 0 ? 1 : 0);
        image.column(
          x + i,
          3,
          length,
          solid(i === 0 ? indigo[3] : i === width - 1 ? indigo[0] : i % 4 === 3 ? indigo[1] : indigo[2]),
        );
      }
    // the sign of the oil shop: a drop
    image.column(15, 4, 7, solid(BONE[4]));
    image.rect(14, 6, 3, 5, solid(BONE[4]));
    image.rect(13, 8, 5, 2, solid(BONE[4]));
    for (const x of [5, 26]) {
      image.column(x, 6, 5, solid(BONE[3]));
      image.row(x - 1, 8, 3, solid(BONE[3]));
    }
  },
  { face: 1, swayWidth: 1 },
);
defineProp(
  'jizo',
  14,
  21,
  (image) => {
    drawSlab(image, 1, 15, 12, 4, STONE);
    image.polygon([3, 15, 11, 15, 10, 8, 4, 8], solid(STONE[2]));
    image.column(4, 9, 6, solid(STONE[3]));
    image.disc(6.5, 5, 3.6, 3.8, solid(STONE[2]));
    image.disc(5.8, 4.4, 2.6, 2.8, solid(STONE[3]));
    image.set(5, 3, solid(STONE[4]));
    image.set(5, 5, solid(STONE[0]));
    image.set(8, 5, solid(STONE[0]));
    image.polygon([3, 8, 11, 8, 9, 13, 5, 13], solid(0xb0303e));
    image.row(3, 8, 8, solid(0xe2483c));
    image.row(5, 13, 4, solid(0x74202e));
    image.row(2, 18, 4, solid(TEAL[2]));
    outline(image);
  },
  { anchorY: 18 },
);
defineProp(
  'rope',
  112,
  26,
  (image) => {
    // straw rope with paper strips, hangs over the great gate
    for (let x = 0; x < 112; x++) {
      const ratio = x / 111,
        y = 3 + Math.sin(ratio * Math.PI) * 8,
        halfWidth = 2.2 + Math.sin(ratio * Math.PI) * 2.6;
      for (let j = -halfWidth; j <= halfWidth; j++)
        image.set(
          x,
          y + j,
          solid(
            (x + Math.round(j)) % 5 < 2
              ? 0x8a6a44
              : j < -halfWidth * 0.3
                ? 0xf0dba4
                : j > halfWidth * 0.5
                  ? 0x6b4e3a
                  : 0xcfae72,
          ),
        );
    }
    for (const x of [18, 42, 68, 92]) {
      let y = 10 + Math.sin((x / 111) * Math.PI) * 4;
      for (let fold = 0; fold < 3; fold++) {
        image.rect(x + (fold & 1 ? 3 : 0), y, 4, 4, solid(fold & 1 ? BONE[3] : BONE[4]));
        image.row(x + (fold & 1 ? 3 : 0), y + 3, 4, solid(BONE[2]));
        y += 4;
      }
    }
    for (const x of [30, 56, 80])
      for (let i = -2; i <= 2; i++)
        image.column(
          x + i,
          9 + Math.sin((x / 111) * Math.PI) * 5,
          9 - Math.abs(i) * 2,
          solid(i < 0 ? 0xcfae72 : 0x8a6a44),
        );
  },
  { face: 1, swayWidth: 1 },
);
const paintLanternString = (lit: number) => (image: PixelImage) => {
  const count = 6;
  for (let x = 0; x < image.width; x++)
    image.set(x, 2 + Math.sin((x / (image.width - 1)) * Math.PI) * 9, solid(0x2a1c30));
  for (let i = 0; i < count; i++) {
    const x = 8 + i * 18,
      y = Math.round(3 + Math.sin((x / (image.width - 1)) * Math.PI) * 9),
      isLit = lit && (i === 1 || i === 4);
    const paperColors = isLit
      ? [glow(AMBER[1]), glow(AMBER[2]), glow(AMBER[3])]
      : [solid(0x5b3a4c), solid(0x8c5a62), solid(0xb88a84)];
    image.row(x - 2, y, 4, solid(0x2a1c30));
    image.rect(x - 4, y + 1, 8, 8, paperColors[0]);
    image.rect(x - 3, y + 1, 5, 8, paperColors[1]);
    image.rect(x - 2, y + 2, 2, 6, paperColors[2]);
    for (const j of [3, 6]) image.row(x - 4, y + j, 8, isLit ? halfGlow(0xd8782c) : solid(0x4c3040));
    image.row(x - 2, y + 9, 4, solid(0x2a1c30));
    image.column(x, y + 10, 2, solid(0xc66079));
  }
};
defineProp('string', 112, 26, paintLanternString(0), { anchorX: 56, anchorY: 26 });
defineProp('string_on', 112, 26, paintLanternString(1), { anchorX: 56, anchorY: 26 });
// ---- wall decals (hang from their top edge)
const paintWindow = (lit: number) => (image: PixelImage) => {
  image.rect(1, 1, 14, 20, solid(WOOD[1]));
  image.frame(1, 1, 14, 20, solid(WOOD[0]));
  image.row(1, 1, 14, solid(WOOD[3]));
  const glassColors = lit ? [glow(AMBER[1]), glow(AMBER[2])] : [solid(0x1c1530), solid(0x261d3e)];
  image.rect(3, 3, 10, 15, glassColors[0]);
  image.rect(4, 4, 8, 10, glassColors[1]);
  image.column(7, 3, 15, solid(WOOD[1]));
  image.column(8, 3, 15, solid(WOOD[0]));
  image.row(3, 9, 10, solid(WOOD[1]));
  image.row(0, 21, 16, solid(WOOD[2]));
  image.row(0, 22, 16, solid(WOOD[0]));
};
defineProp('win', 16, 23, paintWindow(0), { face: 1 });
defineProp('win_on', 16, 23, paintWindow(1), { face: 1 });
defineProp(
  'winbig',
  32,
  52,
  (image) => {
    image.rect(2, 8, 28, 42, solid(0x1a1430));
    image.disc(16, 10, 14, 9, solid(0x1a1430));
    image.ring(16, 10, 14, 1, solid(STONE[3]));
    for (let y = 10; y < 50; y++) {
      image.set(2, y, solid(STONE[3]));
      image.set(29, y, solid(STONE[1]));
    }
    for (let y = 4; y < 50; y += 8) for (let x = 3; x < 29; x++) if (image.get(x, y)) image.set(x, y, solid(METAL[1]));
    for (let x = 9; x < 29; x += 7) for (let y = 2; y < 50; y++) if (image.get(x, y)) image.set(x, y, solid(METAL[1]));
    for (const [x, y] of [
      [4, 13],
      [18, 21],
      [11, 37],
      [25, 29],
    ]) {
      image.rect(x, y, 4, 6, halfGlow(0x40507a));
    }
    image.rect(0, 50, 32, 2, solid(STONE[3]));
  },
  { face: 1 },
);
const paintDoor = (lit: number, isBarred: number) => (image: PixelImage) => {
  image.rect(0, 0, 32, 40, solid(WOOD[0]));
  image.rect(2, 2, 28, 38, solid(WOOD[2]));
  for (let x = 2; x < 30; x += 7) {
    image.column(x, 2, 38, solid(WOOD[1]));
    image.column(x + 1, 2, 38, solid(WOOD[3]));
  }
  image.column(15, 2, 38, solid(WOOD[0]));
  image.column(16, 2, 38, solid(WOOD[0]));
  for (const y of [8, 28]) {
    image.rect(2, y, 28, 3, solid(METAL[1]));
    image.row(2, y, 28, solid(METAL[3]));
  }
  image.rect(12, 18, 2, 4, solid(METAL[3]));
  image.rect(18, 18, 2, 4, solid(METAL[3]));
  if (lit) image.rect(14, 12, 4, 2, glow(CYAN[1]));
  if (isBarred) {
    image.rect(0, 20, 32, 5, solid(WOOD[3]));
    image.row(0, 20, 32, solid(WOOD[4]));
    image.row(0, 24, 32, solid(WOOD[0]));
  }
};
defineProp('door', 32, 40, paintDoor(0, 0), { face: 1 });
defineProp('door_bar', 32, 40, paintDoor(1, 1), { face: 1 });
defineProp(
  'creeper',
  38,
  54,
  (image) => {
    const random = new Random(77),
      stems = solidColors([0x261a2a, 0x3e2c36, 0x5c4242, 0x7a5c4c, 0x98785a]);
    for (let index = 0; index < 15; index++) {
      let x = random.between(0, 37);
      const length = random.integer(34, 53),
        tone = index & 1;
      for (let y = 0; y < length; y++) {
        x += Math.sin(y * 0.23 + index * 1.7) * 0.55 + random.between(-0.35, 0.35);
        image.set(x, y, stems[1 + tone]);
        image.set(x + 1, y, stems[tone ? 1 : 0]);
        if (random.chance(0.2)) {
          const side = random.chance(0.5) ? 1 : -1;
          image.set(x + side, y, stems[3]);
          image.set(x + side * 2, y - 1, stems[random.chance(0.4) ? 4 : 3]);
          image.set(x + side * 2, y, stems[2]);
        }
      }
    }
    for (let index = 0; index < 9; index++) {
      let y = 3 + index * 5.6 + random.between(-2, 2);
      for (let x = 0; x < 38; x++) {
        y += Math.sin(x * 0.3 + index) * 0.45;
        image.set(x, y, stems[index % 3 ? 1 : 2]);
        if (random.chance(0.14)) {
          image.set(x, y - 1, stems[3]);
          image.set(x + 1, y - 1, stems[4]);
        }
      }
    }
    image.rect(0, 0, 38, 2, stems[1]);
    for (let x = 0; x < 38; x += 3) image.rect(x, 2, 2, random.integer(1, 4), stems[2]);
  },
  { anchorX: 0, anchorY: 0 },
);
for (let size = 1; size <= 3; size++)
  defineProp(
    'vine' + size,
    26,
    34 + size * 12,
    (image) => {
      const random = new Random(size * 41);
      for (let i = 0; i < 7; i++) {
        let x = random.integer(2, 23);
        const length = random.integer(image.height * 0.3, image.height - 1);
        for (let y = 0; y < length; y++) {
          if (random.chance(0.25)) x += random.integer(-1, 1);
          image.set(x, y, solid(y < length * 0.5 ? TEAL[1] : TEAL[2]));
          if (y % 3 === i % 3) {
            image.set(x - 1, y, solid(TEAL[2]));
            image.set(x + 1, y + 1, solid(TEAL[y > length * 0.6 ? 3 : 2]));
          }
        }
        image.set(x, length, solid(TEAL[3]));
      }
      image.rect(0, 0, 26, 2, solid(TEAL[1]));
      for (let x = 0; x < 26; x += 2) image.set(x, 0, solid(TEAL[3]));
    },
    { face: 1, swayWidth: 2 },
  );
defineProp(
  'banner',
  22,
  68,
  (image) => {
    const clothColor = solid(0x8a2e55),
      shadeColor = solid(0x64203f),
      goldColor = solid(0xc79a62);
    image.rect(1, 2, 20, 56, clothColor);
    image.column(18, 2, 56, shadeColor);
    image.column(19, 2, 56, shadeColor);
    image.column(20, 2, 56, shadeColor);
    image.polygon([1, 58, 21, 58, 11, 68], clothColor);
    image.rect(0, 0, 22, 3, solid(WOOD[2]));
    image.row(0, 0, 22, solid(WOOD[4]));
    image.column(3, 3, 54, goldColor);
    image.column(16, 3, 54, goldColor);
    image.ring(10, 24, 6, 1, goldColor);
    image.column(10, 16, 17, goldColor);
    image.disc(10, 24, 2, 3, goldColor);
    image.row(6, 38, 9, goldColor);
    image.row(7, 42, 7, goldColor);
    const random = new Random(6);
    for (let i = 0; i < 9; i++)
      image.rect(random.integer(2, 17), random.integer(50, 64), random.integer(1, 3), random.integer(2, 6), 0);
  },
  { face: 1, swayWidth: 2 },
);
defineProp(
  'gateframe',
  128,
  104,
  (image) => {
    // surround of the great gate, opening 80x80 at (24,24)
    const shades = STONE;
    image.rect(0, 12, 128, 92, solid(shades[2]));
    for (let y = 12; y < 104; y += 14) {
      image.row(0, y, 128, solid(shades[1]));
      image.row(0, y + 1, 128, solid(shades[3]));
    }
    image.rect(8, 16, 112, 88, solid(shades[1]));
    image.rect(10, 18, 108, 86, solid(shades[2]));
    image.frame(16, 20, 96, 90, solid(shades[3]));
    image.frame(18, 22, 92, 90, solid(shades[1]));
    image.polygon([0, 14, 128, 14, 118, 4, 10, 4], solid(shades[3]));
    image.row(10, 4, 108, solid(shades[4]));
    image.row(0, 13, 128, solid(shades[0]));
    image.polygon([44, 4, 84, 4, 76, 0, 52, 0], solid(shades[2]));
    image.ring(64, 13, 8, 2, solid(0xb08a5a));
    image.disc(64, 13, 3, 4, halfGlow(0x9a6038));
    for (const x of [2, 108]) {
      image.rect(x + 2, 26, 14, 72, solid(shades[2]));
      image.column(x + 2, 26, 72, solid(shades[4]));
      image.column(x + 15, 26, 72, solid(shades[0]));
      for (let y = 32; y < 96; y += 16) {
        image.frame(x + 5, y, 8, 10, solid(shades[1]));
        image.frame(x + 7, y + 3, 4, 4, solid(0xb08a5a));
        image.set(x + 8, y + 4, solid(0xb08a5a));
      }
    }
    image.rect(24, 24, 80, 80, 0);
    image.column(23, 24, 80, solid(shades[4]));
    image.column(104, 24, 80, solid(shades[0]));
    image.row(24, 23, 80, solid(shades[0]));
  },
  { face: 1 },
);
defineProp(
  'relief',
  176,
  176,
  (image) => {
    // big emblem of the lamp on the tower
    const darkColor = solid(0x3e3959),
      lightColor = solid(0x7a7498),
      goldColor = solid(0x9a7a5c),
      centerX = 87.5;
    const drawRing = (radius: number, color: number, thickness = 1, y = 88) => {
      for (let angle = 0; angle < 6.2832; angle += 0.4 / radius)
        for (let inset = 0; inset < thickness; inset++)
          image.set(centerX + Math.cos(angle) * (radius - inset), y + Math.sin(angle) * (radius - inset), color);
    };
    drawRing(86, darkColor, 3);
    drawRing(83, lightColor);
    drawRing(72, darkColor, 2);
    drawRing(70, goldColor);
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * 6.2832;
      for (let radius = 73; radius < 83; radius++)
        image.set(centerX + Math.cos(angle) * radius, 88 + Math.sin(angle) * radius, i % 3 ? darkColor : goldColor);
    }
    image.polygon([48, 70, 128, 70, 108, 44, 68, 44], darkColor);
    image.polygon([54, 67, 122, 67, 105, 47, 71, 47], solid(0x625d7e));
    image.row(48, 70, 80, lightColor);
    image.rect(58, 74, 60, 40, darkColor);
    image.rect(62, 78, 52, 32, solid(0x231c38));
    image.rect(80, 34, 16, 10, darkColor);
    image.rect(50, 116, 76, 8, darkColor);
    image.row(50, 116, 76, lightColor);
    image.rect(76, 126, 24, 28, darkColor);
    image.column(76, 126, 28, lightColor);
    image.polygon([87, 82, 96, 96, 92, 107, 84, 107, 79, 96], solid(0x3c2c48));
    image.polygon([87, 90, 91, 98, 89, 105, 85, 105, 83, 98], solid(0x56405a));
    const random = new Random(9);
    for (let i = 0; i < 420; i++) {
      const x = random.integer(0, 175),
        y = random.integer(0, 175);
      if (valueNoise(x / 12, y / 12, 4) > 0.64) image.rect(x, y, 3, 3, 0);
    }
  },
  { face: 1 },
);
defineProp(
  'liftrail',
  48,
  128,
  (image) => {
    image.rect(0, 0, 48, 128, solid(0x2a2542));
    image.rect(3, 0, 42, 128, solid(0x332d4e));
    for (const x of [2, 40]) {
      drawCylinder(image, x, 0, 6, 128, METAL);
      for (let y = 4; y < 128; y += 16) {
        image.rect(x - 1, y, 8, 3, solid(METAL[2]));
        image.row(x - 1, y, 8, solid(METAL[4]));
      }
    }
    for (let y = 0; y < 128; y += 32) {
      image.row(8, y, 32, solid(0x231e38));
      image.row(8, y + 1, 32, solid(0x4a4466));
    }
    image.column(0, 0, 128, solid(STONE[3]));
    image.column(47, 0, 128, solid(STONE[0]));
  },
  { face: 1 },
);
// a shrine in the wall, not a door. Somebody still brings candles to those one can reach
const paintNiche = (isLit: boolean) => (image: PixelImage) => {
  image.disc(12, 10, 10, 9, solid(0x1c1632));
  image.rect(2, 10, 21, 20, solid(0x1c1632));
  image.ring(12, 10, 10, 1, solid(STONE[3]));
  image.column(1, 10, 20, solid(STONE[3]));
  image.column(23, 10, 20, solid(STONE[1]));
  image.polygon([7, 30, 17, 30, 15, 14, 9, 14], solid(STONE[2]));
  image.column(8, 19, 11, solid(STONE[3]));
  image.column(9, 15, 4, solid(STONE[3]));
  image.disc(12, 11, 3.4, 3.4, solid(STONE[3]));
  image.row(10, 9, 3, solid(STONE[4]));
  image.set(11, 11, solid(STONE[1]));
  image.set(13, 11, solid(STONE[1]));
  image.polygon([8, 16, 16, 16, 14, 20, 10, 20], solid(0xa8323e));
  image.row(9, 16, 7, solid(0xd6504c));
  for (const x of [4, 19]) {
    image.rect(x, 27, 2, 3, solid(STONE[4]));
    if (!isLit) continue;
    image.set(x, 26, glow(AMBER[2]));
    image.set(x + 1, 26, glow(AMBER[1]));
    image.set(x, 25, glow(AMBER[3]));
  }
  image.row(0, 30, 24, solid(STONE[4]));
  image.row(0, 31, 24, solid(STONE[1]));
};
defineProp('niche', 24, 32, paintNiche(true), { face: 1 });
defineProp('niche_dark', 24, 32, paintNiche(false), { face: 1 });
defineProp(
  'pipe',
  14,
  128,
  (image) => {
    drawCylinder(image, 3, 0, 8, 128, METAL);
    for (let y = 10; y < 128; y += 40) {
      image.rect(1, y, 12, 5, solid(METAL[2]));
      image.row(1, y, 12, solid(METAL[4]));
      image.row(1, y + 4, 12, solid(METAL[0]));
    }
    for (let y = 0; y < 128; y++) if (hash(y, 3) < 0.2) image.set(4 + ((hash(y, 5) * 6) | 0), y, solid(0x8a5a58));
  },
  { face: 1 },
);
defineProp(
  'drip',
  20,
  56,
  (image) => {
    const random = new Random(12);
    for (let i = 0; i < 12; i++)
      image.column(random.integer(1, 18), 0, random.integer(10, 54), solid(random.pick([0x37325a, 0x403b60])));
  },
  { face: 1 },
);
// holes in the rock that water comes out of
defineProp(
  'outlet',
  48,
  30,
  (image) => {
    image.rect(4, 5, 40, 21, solid(0x120d22));
    for (const [x, width] of [
      [4, 6],
      [38, 6],
    ])
      image.rect(x, 5, width, 21, solid(0x1c1632));
    // lintel, two jambs and a sill of dressed stone
    for (let x = 0; x < 48; x += 12) drawSlab(image, x, 0, 12, 6, STONE);
    image.row(4, 6, 40, solid(STONE[0]));
    for (let y = 6; y < 26; y += 10) {
      drawSlab(image, 0, y, 5, 10, STONE);
      drawSlab(image, 43, y, 5, 10, STONE);
    }
    for (let x = 0; x < 48; x += 16) drawSlab(image, x, 25, 16, 4, STONE);
    image.row(0, 29, 48, solid(STONE[0]));
    for (let x = 1; x < 47; x++) {
      const length = Math.floor(hash(x, 21) * 5) - 1;
      if (length > 0) image.column(x, 0, length, solid(length > 2 ? TEAL[2] : TEAL[1]));
    }
  },
  { face: 1 },
);
// the source of the river: a mouth in the rock with a holy rope over it, and the water that froze as it fell
defineProp(
  'springmouth',
  64,
  40,
  (image) => {
    image.rect(6, 8, 52, 26, solid(0x120d22));
    for (let x = 0; x < 64; x += 16) drawSlab(image, x, 0, 16, 9, STONE);
    image.row(6, 9, 52, solid(STONE[0]));
    for (let y = 9; y < 34; y += 9) {
      drawSlab(image, 0, y, 7, 9, STONE);
      drawSlab(image, 57, y, 7, 9, STONE);
    }
    for (let x = 0; x < 64; x += 16) drawSlab(image, x, 34, 16, 5, STONE);
    for (let x = 3; x < 61; x++) {
      const sag = Math.round(Math.sin(((x - 3) / 57) * Math.PI) * 5);
      image.column(x, 5 + sag, 4, solid((x + sag) % 4 < 2 ? 0xd9b98a : 0x9c7a5c));
      image.set(x, 9 + sag, solid(0x5b4136));
    }
    for (const x of [14, 29, 44]) {
      const top = 10 + Math.round(Math.sin(((x - 3) / 57) * Math.PI) * 5);
      for (const [step, shift] of [0, 2, 0].entries())
        image.rect(x + shift, top + step * 3, 4, 3, solid(BONE[4 - (step & 1)]));
    }
  },
  { face: 1 },
);
const ICE = [0x2f3f70, 0x5674a6, 0x86a9cc, 0xbcd8ea, 0xf0fbff];
defineProp(
  'icefall',
  84,
  136,
  (image) => {
    const drawIcicle = (x: number, top: number, width: number, length: number) => {
      for (let y = 0; y < length; y++) {
        // it swells where it froze over again and again, and ends in a point
        const swell = Math.sin(y * 0.16 + x) * 0.8,
          taper = Math.min(1, (length - y) / (width * 1.6)),
          half = Math.max(0.5, (width / 2 + swell) * taper);
        for (let across = Math.ceil(-half); across < half; across++) {
          const ratio = (across + half) / (half * 2),
            shade = ratio < 0.18 ? 2 : ratio < 0.4 ? 4 : ratio < 0.66 ? 3 : ratio < 0.86 ? 2 : 1;
          image.set(Math.round(x + across), top + y, solid(ICE[shade]));
        }
      }
    };
    // the long ones reach the ground and grow into each other, the short ones hang in front
    for (let i = 0; i < 9; i++) drawIcicle(16 + i * 6.5, 2 + ((i * 5) % 4), 9 + ((i * 7) % 4), 150);
    for (let i = 0; i < 13; i++) drawIcicle(9 + i * 5.5, 0, 4 + ((i * 3) % 4), 22 + hash(i, 61) * 58);
    for (let i = 0; i < 11; i++) {
      const height = 9 + hash(i, 62) * 15;
      const x = 6 + i * 7.2;
      for (let y = 0; y < height; y++) {
        const half = 1 + (y / height) * 5;
        for (let across = Math.ceil(-half); across < half; across++)
          image.set(
            Math.round(x + across),
            135 - Math.floor(height) + y,
            solid(ICE[across < -half / 2 ? 4 : across < half / 3 ? 3 : 1]),
          );
      }
    }
    for (let i = 0; i < 26; i++) image.set(12 + hash(i, 63) * 60, 10 + hash(i, 64) * 110, solid(0xffffff));
    image.outline(solid(ICE[0]));
  },
  { anchorY: 135 },
);
defineProp(
  'spout',
  20,
  18,
  (image) => {
    image.disc(9.5, 8.5, 9.5, 8.5, solid(STONE[0]));
    image.disc(9.5, 8.2, 8.6, 7.8, solid(STONE[2]));
    image.disc(9.5, 7.6, 8, 6.8, solid(STONE[3]));
    image.disc(9.5, 8.5, 6.6, 6, solid(STONE[1]));
    image.disc(9.5, 9, 6.2, 5.6, solid(0x120d22));
    image.row(4, 1, 11, solid(STONE[4]));
    for (let x = 3; x < 17; x++) {
      const length = Math.floor(hash(x, 8) * 5) - 1;
      if (length > 0) image.column(x, 0, length, solid(length > 2 ? TEAL[2] : TEAL[1]));
    }
  },
  { face: 1 },
);
defineProp(
  'arch',
  96,
  64,
  (image) => {
    // arch filling between aqueduct piers: opaque where stone
    image.each((x, y) => {
      const distance = Math.hypot((x - 47.5) / 47.5, (y - 64) / 58);
      return distance > 1
        ? solid(
            distance < 1.06
              ? STONE[3]
              : distance < 1.1
                ? STONE[0]
                : ((y >> 3) + ((x + ((y >> 3) & 1) * 8) >> 4)) % 3
                  ? 0x565174
                  : 0x4c4769,
          )
        : 0;
    });
  },
  { face: 1 },
);
defineProp(
  'ladder',
  16,
  16,
  (image) => {
    for (const x of [2, 12]) {
      image.column(x, 0, 16, solid(WOOD[4]));
      image.column(x + 1, 0, 16, solid(WOOD[2]));
    }
    for (const y of [2, 7, 12]) {
      image.row(3, y, 10, solid(WOOD[3]));
      image.row(3, y + 1, 10, solid(WOOD[1]));
    }
  },
  { face: 1 },
);
defineProp(
  'ladder_m',
  16,
  16,
  (image) => {
    for (const x of [2, 12]) {
      image.column(x, 0, 16, solid(METAL[4]));
      image.column(x + 1, 0, 16, solid(METAL[1]));
    }
    for (const y of [2, 7, 12]) {
      image.row(3, y, 10, solid(METAL[3]));
      image.row(3, y + 1, 10, solid(METAL[1]));
    }
  },
  { face: 1 },
);
defineProp(
  'ladder_roll',
  16,
  20,
  (image) => {
    for (let y = 1; y < 18; y += 4) {
      image.rect(1, y, 14, 3, solid(WOOD[3]));
      image.row(1, y, 14, solid(WOOD[4]));
      image.row(1, y + 2, 14, solid(WOOD[1]));
    }
    image.column(3, 0, 19, solid(WOOD[0]));
    image.column(12, 0, 19, solid(WOOD[0]));
  },
  { face: 1 },
);
// ---- the well of the town: a frame of crossed timbers round its mouth, four posts, a roof over all of it, and a bucket on a knotted rope
defineProp(
  'wellframe',
  64,
  64,
  (image) => {
    // the light comes from the upper left; the two timbers that run from left to right lie on the other two
    const drawTimber = (x: number, y: number, width: number, height: number) => {
      const isLevel = width > height;
      image.rect(x, y, width, height, solid(WOOD[4]));
      if (isLevel) {
        image.row(x, y, width, solid(0xd9b8a0));
        for (let i = 3; i < width - 3; i += 7) image.row(x + i, y + 3 + (i % 2), 5, solid(WOOD[3]));
        image.rect(x, y + height, width, 3, solid(WOOD[1]));
        image.row(x, y + height + 3, width, solid(WOOD[0]));
        for (const end of [x, x + width - 2]) image.rect(end, y, 2, height, solid(WOOD[end === x ? 4 : 1]));
      } else {
        image.column(x, y, height, solid(0xd9b8a0));
        image.column(x + width - 1, y, height, solid(WOOD[2]));
        for (let i = 4; i < height - 3; i += 7) image.column(x + 3 + (i % 2), y + i, 5, solid(WOOD[3]));
        image.rect(x, y + height - 3, width, 3, solid(WOOD[1]));
      }
    };
    for (const x of [10, 48]) {
      drawTimber(x, 4, 6, 57);
    }
    for (const y of [9, 48]) drawTimber(4, y, 56, 6);
    // a peg where they cross
    for (const x of [12, 50]) for (const y of [11, 50]) image.rect(x, y, 2, 2, solid(WOOD[0]));
  },
  { floor: 1 },
);
defineProp(
  'wellpost',
  9,
  62,
  (image) => {
    drawCylinder(image, 2, 1, 5, 58, WOOD);
    for (const y of [14, 36]) image.column(4, y, 6, solid(WOOD[1]));
    // it stands in a socket of stone
    image.rect(1, 55, 7, 5, solid(STONE[2]));
    image.row(1, 55, 7, solid(STONE[4]));
    image.row(1, 59, 7, solid(STONE[1]));
    outline(image);
  },
  { anchorX: 4, anchorY: 59 },
);
// a board under the roof. The roof itself is one large picture and its shadow would fall in the wrong place: these throw it instead
defineProp('wellrafter', 80, 14, (image) => image.rect(0, 0, 80, 14, solid(WOOD[1])), { anchorX: 40, anchorY: 13 });
defineProp(
  'wellpulley',
  15,
  20,
  (image) => {
    // in its iron strap: the rope goes up on its right and down on its left, and has worn the wood bright
    image.rect(6, 0, 3, 9, solid(METAL[2]));
    image.column(6, 0, 9, solid(METAL[4]));
    image.disc(7.5, 12.5, 5.6, 5.6, solid(WOOD[1]));
    image.disc(7.5, 12.5, 4.4, 4.4, solid(WOOD[3]));
    image.disc(6.8, 11.8, 2.6, 2.6, solid(WOOD[4]));
    image.disc(7.5, 12.5, 1.2, 1.2, solid(METAL[1]));
    outline(image);
  },
  { anchorX: 7, anchorY: 12 },
);
defineProp(
  'wellroof',
  88,
  74,
  (image) => {
    // straw, on four slopes that meet at a short ridge. The sun stands low on the left: each slope has a light of its own
    const [left, right, top, eaves] = [2, 86, 4, 65],
      [ridgeLeft, ridgeRight, ridgeY] = [29, 59, 14];
    const setStraw = (x: number, y: number, light: number) =>
      image.set(x, y, solid(STRAW[Math.round(clamp(light, 0, 4))]));
    for (let y = top; y < eaves; y++)
      for (let x = left; x < right; x++) {
        // how far down the slope from the ridge (0) to the eaves (1), for each of the four
        const toLeft = (ridgeLeft - x) / (ridgeLeft - left),
          toRight = (x - ridgeRight) / (right - ridgeRight),
          toFront = (y - ridgeY) / (eaves - ridgeY),
          toBack = (ridgeY - y) / (ridgeY - top),
          way = Math.max(toLeft, toRight, toFront, toBack),
          isFront = way === toFront,
          isSide = way === toLeft || way === toRight;
        // the corners are trimmed round
        const [insetX, insetY] = [Math.min(x - left, right - 1 - x), Math.min(y - top, eaves + 3 - y)];
        if (insetX + insetY < 4) continue;
        // bundles of straw, combed down the slope: their ends are not cut quite level
        const across = isSide ? y : x,
          along = isSide ? x : y,
          bundle = hash(Math.floor(across / 3), isSide ? 7 : 3),
          grain = hash(across, Math.floor((along + bundle * 9) / 9)) * 1.5 - 0.75;
        // it was laid in three courses: each ends in a thick edge that shades the next
        const course = (way * 3 + bundle * 0.07) % 1,
          edge = way > 0.95 ? 0.3 : course > 0.9 ? 0.8 : course < 0.1 && way > 0.3 ? -1.3 : 0;
        const light = isFront ? 2.7 : way === toLeft ? 3.4 : way === toRight ? 1.4 : 0.9;
        setStraw(x, y, light + grain + edge);
      }
    // the cut ends of the straw: a thick edge, dark on its lower side
    for (let x = left + 1; x < right - 1; x++) {
      const depth = 4 + Math.round(hash(Math.floor(x / 2), 11));
      for (let i = 0; i < depth; i++) setStraw(x, eaves + i, i < 1 ? 3.6 : i < 3 ? 1.2 + hash(x, i) : 0);
    }
    // the hips, and moss on the side that the sun never dries
    for (const [fromX, toX, light] of [
      [ridgeLeft, left, 3.8],
      [ridgeRight, right - 1, 3],
    ])
      for (let i = 0; i < eaves - ridgeY - 1; i++) {
        const x = Math.round(lerp(fromX, toX, i / (eaves - ridgeY)));
        setStraw(x, ridgeY + i, light);
      }
    for (const [x, y, width] of [
      [66, 58, 8],
      [69, 57, 5],
      [44, 60, 6],
      [73, 40, 4],
      [20, 61, 5],
    ])
      image.row(x, y, width, solid(TEAL[2]));
    // a pole of bamboo along the ridge, bound with rope
    image.rect(ridgeLeft - 5, ridgeY - 4, ridgeRight - ridgeLeft + 10, 5, solid(WOOD[2]));
    image.row(ridgeLeft - 5, ridgeY - 4, ridgeRight - ridgeLeft + 10, solid(WOOD[4]));
    image.row(ridgeLeft - 5, ridgeY, ridgeRight - ridgeLeft + 10, solid(WOOD[0]));
    for (const x of [ridgeLeft, 43, ridgeRight - 3]) {
      image.rect(x, ridgeY - 5, 3, 8, solid(STRAW[4]));
      image.column(x + 2, ridgeY - 5, 8, solid(STRAW[1]));
    }
    outline(image);
  },
  { anchorX: 44, anchorY: 69 },
);
const drawBucket = (image: PixelImage, x: number, y: number) => {
  drawCylinder(image, x, y, 10, 10, WOOD);
  for (const column of [2, 5, 8]) image.column(x + column, y, 10, solid(WOOD[1]));
  for (const row of [2, 7]) image.row(x, y + row, 10, solid(METAL[3]));
  image.row(x, y, 10, solid(WOOD[4]));
  image.rect(x + 1, y + 1, 8, 1, solid(WOOD[0]));
};
defineProp(
  'bucket',
  14,
  20,
  (image) => {
    image.line(2, 9, 6, 3, solid(METAL[3]), 1);
    image.line(11, 9, 7, 3, solid(METAL[3]), 1);
    image.rect(6, 0, 2, 4, solid(0xb0905e));
    drawBucket(image, 2, 8);
    outline(image);
  },
  { anchorX: 7, anchorY: 18 },
);
defineProp(
  'bucket_fallen',
  24,
  15,
  (image) => {
    // on its side, its mouth to the right, what is left of the rope beside it
    for (let y = 0; y < 10; y++) {
      const shade = y < 1 ? 2 : y < 3 ? 4 : y < 6 ? 3 : y < 8 ? 2 : 1;
      image.row(8, 3 + y, 12, solid(WOOD[shade]));
    }
    for (const y of [5, 8, 11]) image.row(8, y, 12, solid(WOOD[1]));
    for (const x of [10, 16]) image.column(x, 3, 10, solid(METAL[3]));
    image.disc(20, 8, 2.2, 5, solid(WOOD[4]));
    image.disc(20, 8, 1.3, 3.8, solid(WOOD[0]));
    image.ring(4, 10, 3, 1.8, solid(0xb0905e), 1.2);
    image.row(4, 13, 6, solid(0x8a6a44));
    outline(image);
  },
  { anchorX: 10, anchorY: 13 },
);
defineProp(
  'wellrope',
  16,
  16,
  (image) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 3; x++)
        image.set(6 + x, y, solid((x + y) % 4 < 1 ? 0x5e4630 : x === 0 ? 0xd2b480 : x === 1 ? 0xb0905e : 0x8a6a44));
    // knots to hold on to
    for (const y of [3, 11]) {
      image.rect(5, y, 5, 3, solid(0xb0905e));
      image.row(5, y, 5, solid(0xe2c894));
      image.row(5, y + 2, 5, solid(0x5e4630));
    }
  },
  { face: 1 },
);
// the wall of the shaft goes down into the dark: no bottom to be seen
defineProp(
  'welldark',
  32,
  32,
  (image) => {
    const dither = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++)
        if (y / 26 > (dither[(y & 3) * 4 + (x & 3)] + 0.5) / 16) image.set(x, y, solid(0x0b0a1c));
  },
  { face: 1 },
);
defineProp(
  'wellline',
  16,
  16,
  (image) => {
    image.column(7, 0, 16, solid(0xb0905e));
    image.column(8, 0, 16, solid(0x5e4630));
  },
  { face: 1 },
);
// the cleat at the bottom that holds the rope, and with it the bucket at the top
for (const isLoose of [false, true])
  defineProp(
    isLoose ? 'cleat_dn' : 'cleat',
    16,
    24,
    (image) => {
      drawCylinder(image, 5, 6, 6, 16, WOOD);
      image.row(5, 6, 6, solid(WOOD[4]));
      for (const y of [9, 16]) {
        image.rect(2, y, 12, 2, solid(METAL[3]));
        image.row(2, y, 12, solid(METAL[4]));
      }
      if (isLoose) {
        image.set(7, 13, glow(AMBER[3]));
        image.rect(7, 12, 2, 2, glow(AMBER[1]));
      } else {
        // wound around both pegs in a figure of eight, and up out of sight
        image.column(7, 0, 9, solid(0xb0905e));
        image.column(8, 0, 9, solid(0x5e4630));
        for (let i = 0; i < 3; i++) {
          image.line(3 + i, 9, 11 - i, 17, solid(i === 1 ? 0xe2c894 : 0xb0905e), 1);
          image.line(12 - i, 9, 4 + i, 17, solid(i === 1 ? 0x8a6a44 : 0xb0905e), 1);
        }
        image.rect(7, 12, 2, 2, glow(CYAN[2]));
        image.row(6, 13, 4, glow(CYAN[1]));
      }
      outline(image);
    },
    { anchorY: 21 },
  );
defineProp(
  'gateL',
  40,
  80,
  (image) => {
    image.rect(0, 0, 40, 80, solid(WOOD[1]));
    for (let x = 0; x < 40; x += 8) {
      image.rect(x, 0, 7, 80, solid(WOOD[2]));
      image.column(x, 0, 80, solid(WOOD[3]));
      image.column(x + 7, 0, 80, solid(WOOD[0]));
    }
    for (const y of [4, 36, 68]) {
      image.rect(0, y, 40, 7, solid(METAL[1]));
      image.row(0, y, 40, solid(METAL[3]));
      image.row(0, y + 6, 40, solid(METAL[0]));
      for (let x = 3; x < 40; x += 8) {
        image.disc(x, y + 3, 1.6, 1.6, solid(METAL[3]));
      }
    }
    image.column(39, 0, 80, solid(WOOD[0]));
    image.ring(40, 50, 12, 2, solid(0xb08a5a));
    image.ring(40, 50, 8, 1, solid(0x7c5c4a));
  },
  { face: 1 },
);
defineProp(
  'gateR',
  40,
  80,
  (image) => {
    image.rect(0, 0, 40, 80, solid(WOOD[1]));
    for (let x = 0; x < 40; x += 8) {
      image.rect(x, 0, 7, 80, solid(WOOD[2]));
      image.column(x, 0, 80, solid(WOOD[3]));
      image.column(x + 7, 0, 80, solid(WOOD[0]));
    }
    for (const y of [4, 36, 68]) {
      image.rect(0, y, 40, 7, solid(METAL[1]));
      image.row(0, y, 40, solid(METAL[3]));
      image.row(0, y + 6, 40, solid(METAL[0]));
      for (let x = 4; x < 40; x += 8) {
        image.disc(x, y + 3, 1.6, 1.6, solid(METAL[3]));
      }
    }
    image.column(0, 0, 80, solid(WOOD[3]));
    image.ring(-1, 50, 12, 2, solid(0xb08a5a));
    image.ring(-1, 50, 8, 1, solid(0x7c5c4a));
  },
  { face: 1 },
);
defineProp(
  'face_giant',
  128,
  112,
  (image) => {
    // a sleeping stone giant; its open mouth is the way in
    const shades = [0x142433, 0x24424f, 0x3a6470, 0x5f8f90, 0xa5cbb8],
      smoothBetween = (from: number, to: number, value: number) => {
        const ratio = clamp((value - from) / (to - from), 0, 1);
        return ratio * ratio * (3 - 2 * ratio);
      },
      bump = (value: number, width: number) => Math.exp(-(value / width) * (value / width));
    const mouthDistance = (x: number, y: number) =>
      Math.max(Math.abs(x) - 15.5, y < 94 ? Math.hypot(x, (y - 94) * 1.5) - 15.5 : -99);
    const heightAt = (x: number, y: number) => {
      x -= 63.5;
      const side = Math.abs(x),
        inside = 1 - (x / 59) ** 2 - ((y - 58) / 62) ** 2;
      if (inside <= 0) return 0;
      let height = 46 * Math.sqrt(inside);
      height +=
        15 * bump(x, 4.5 + Math.max(0, y - 44) * 0.16) * smoothBetween(34, 70, y) * (1 - smoothBetween(73, 79, y));
      height +=
        6.5 *
        bump(y - (41 - 5 * Math.sin(Math.min(1, side / 46) * 3.1)), 3.4) *
        smoothBetween(5, 12, side) *
        (1 - smoothBetween(42, 52, side));
      height += 8 * bump(side - 26, 13) * bump(y - 53, 5.5);
      height -= 5 * bump(side - 26, 15) * bump(y - 61, 2.4);
      height += 5 * bump(side - 34, 11) * bump(y - 78, 11);
      const mouthGap = mouthDistance(x, y);
      height += 7 * bump(mouthGap - 4, 3);
      return height;
    };
    image.each((x, y) => {
      const offsetX = x - 63.5,
        side = Math.abs(offsetX),
        inside = 1 - (offsetX / 59) ** 2 - ((y - 58) / 62) ** 2;
      const isEar = side > 55 && side < 63 && y > 38 && y < 98;
      if (inside <= 0 && !isEar) return 0;
      const mouthGap = mouthDistance(offsetX, y);
      if (mouthGap < 0) return 0;
      if (mouthGap < 1.2) return solid(shades[0]);
      if (isEar && inside <= 0)
        return solid(side > 61 || y < 40 || y > 95 ? shades[0] : side > 58 ? shades[offsetX < 0 ? 2 : 1] : shades[1]);
      const slopeX = (heightAt(x + 1, y) - heightAt(x - 1, y)) / 2,
        slopeY = (heightAt(x, y + 1) - heightAt(x, y - 1)) / 2,
        light =
          (slopeX * 0.5 + slopeY * 0.66 + 0.56) / Math.sqrt(1 + slopeX * slopeX + slopeY * slopeY) +
          (hash(x >> 1, y >> 1, 3) - 0.5) * 0.05;
      return solid(
        light < 0.1
          ? shades[0]
          : light < 0.34
            ? shades[1]
            : light < 0.62
              ? shades[2]
              : light < 0.84
                ? shades[3]
                : shades[4],
      );
    });
    for (const side of [-1, 1])
      for (let i = -15; i <= 15; i++) {
        const x = 63.5 + side * 26 + i,
          y = 58 + Math.round(3.4 * (1 - (i / 15) ** 2));
        image.set(x, y, solid(shades[0]));
        image.set(x, y + 1, solid(shades[1]));
        if (i % 5 === 0) image.set(x, y + 2, solid(shades[0]));
      }
    for (let i = 0; i < 6; i++) {
      const x = 51 + i * 4.4;
      if (i !== 3) image.rect(x, 84 + Math.abs(i - 2.6) * 1.3, 3, 5, solid(i < 3 ? shades[4] : shades[3]));
    } // teeth, one missing
    image.disc(63, 24, 4, 4, solid(shades[0]));
    image.disc(63, 24, 2.6, 2.6, halfGlow(0x2c7a88));
    image.set(62, 23, halfGlow(0x6ff0ec));
    const random = new Random(14);
    for (let i = 0; i < 5; i++)
      drawCrack(
        image,
        random,
        random.integer(24, 104),
        random.integer(6, 70),
        random.integer(16, 40),
        solid(shades[0]),
        solid(shades[3]),
      );
    for (let x = 4; x < 124; x++) {
      if (image.get(x, 21)) {
        image.mix(x, 21, 0xdcf6e6, 0.5);
        if (hash(x, 2) < 0.5) image.mix(x, 22, 0xdcf6e6, 0.25);
      }
    }
    for (let i = 0; i < 46; i++) {
      const x = random.integer(6, 121),
        length = random.integer(4, 26);
      for (let y = 22; y < 22 + length; y++)
        if (image.get(x, y)) image.set(x, y, solid(y > 18 + length ? TEAL[2] : TEAL[1]));
    }
  },
  { face: 1 },
);

// ---- what the works made, and how. The wheel turned a shaft, its cams lifted the pestles and let them fall into the mortars
defineProp(
  'mill',
  88,
  53,
  (image) => {
    for (const x of [2, 41, 79]) {
      drawCylinder(image, x, 1, 7, 47, WOOD);
      drawSlab(image, x - 1, 46, 9, 6, STONE);
    }
    for (const y of [4, 19]) {
      image.rect(1, y, 86, 5, solid(WOOD[2]));
      image.row(1, y, 86, solid(WOOD[4]));
      image.row(1, y + 4, 86, solid(WOOD[0]));
    }
    // the shaft with its cams, and the small wheel on its end
    image.rect(1, 29, 82, 5, solid(WOOD[1]));
    image.row(1, 29, 82, solid(WOOD[3]));
    image.row(1, 33, 82, solid(WOOD[0]));
    for (const [x, tilt] of [
      [13, -3],
      [28, 2],
      [53, -2],
      [68, 3],
    ]) {
      image.line(x + 6, 31, x + 6 + tilt, 25, solid(WOOD[3]), 3);
      image.line(x + 6, 31, x + 6 - tilt, 37, solid(WOOD[1]), 3);
    }
    image.disc(83, 31, 3.6, 7, solid(METAL[2]));
    image.disc(82, 31, 2.4, 5, solid(METAL[1]));
    for (const x of [10, 25, 50, 65]) {
      image.polygon([x, 42, x + 13, 42, x + 11, 51, x + 2, 51], solid(STONE[2]));
      image.polygon([x, 42, x + 5, 42, x + 5, 51, x + 2, 51], solid(STONE[3]));
      image.disc(x + 6, 42, 6.6, 2.2, solid(STONE[4]));
      image.disc(x + 6, 42, 4.6, 1.3, solid(STONE[0]));
    }
    outline(image);
  },
  { anchorY: 50 },
);
/** 臼の杵の場所。mill の絵の左の端からのドットの数 */
export const MILL_STAMPS = [17, 32, 57, 72];
defineProp(
  'millstamp',
  9,
  40,
  (image) => {
    image.rect(2, 1, 5, 32, solid(WOOD[3]));
    image.column(2, 1, 32, solid(WOOD[4]));
    image.column(6, 1, 32, solid(WOOD[1]));
    image.rect(1, 22, 7, 2, solid(WOOD[1])); // the peg the cam takes it by
    image.rect(1, 32, 7, 6, solid(STONE[2]));
    image.column(1, 32, 6, solid(STONE[4]));
    image.row(1, 37, 7, solid(STONE[1]));
    outline(image);
  },
  { anchorY: 39 },
);
// a shelf for the oil jars, against a wall behind it
defineProp(
  'shelf',
  34,
  42,
  (image) => {
    image.rect(3, 3, 28, 36, solid(0x1b1530));
    for (const [x, y, shade, light] of [
      [6, 5, 0x855872, 0xb37a86],
      [14, 5, 0x4c6a74, 0x76a8a8],
      [21, 18, 0x855872, 0xb37a86],
      [7, 30, 0x855872, 0xb37a86],
    ]) {
      image.row(x + 1, y, 5, solid(light));
      image.row(x + 2, y + 1, 3, solid(shade));
      image.row(x + 1, y + 2, 5, solid(shade));
      image.rect(x, y + 3, 7, 4, solid(shade));
      image.row(x + 1, y + 7, 5, solid(shade));
      image.rect(x + 1, y + 3, 2, 2, solid(light));
    }
    for (const x of [1, 30]) {
      image.rect(x, 1, 3, 40, solid(WOOD[2]));
      image.column(x, 1, 40, solid(WOOD[4]));
    }
    for (const y of [1, 13, 26, 38]) {
      image.rect(2, y, 30, 2, solid(WOOD[3]));
      image.row(2, y, 30, solid(WOOD[4]));
      image.row(4, y + 2, 26, solid(WOOD[0]));
    }
    outline(image);
  },
  { anchorY: 38 },
);
// the same shelf along a wall at its side: one sees its end and its top
defineProp(
  'shelf_side',
  16,
  80,
  (image) => {
    image.rect(1, 1, 14, 42, solid(WOOD[2]));
    image.rect(1, 1, 14, 1, solid(WOOD[4]));
    image.column(14, 1, 42, solid(WOOD[3]));
    for (const y of [14, 28]) image.row(1, y, 14, solid(WOOD[1]));
    image.rect(1, 43, 14, 35, solid(WOOD[1]));
    image.rect(1, 43, 14, 2, solid(WOOD[4]));
    for (const x of [5, 10]) image.column(x, 45, 33, solid(WOOD[0]));
    for (const y of [55, 66]) image.row(1, y, 14, solid(WOOD[2]));
    image.row(1, 77, 14, solid(WOOD[0]));
    outline(image);
  },
  { anchorY: 78 },
);
defineProp(
  'jar_fallen',
  21,
  13,
  (image) => {
    const shades = [0x2f2440, 0x5a3d5a, 0x855872, 0xb37a86, 0xe3b2a4];
    image.disc(8, 6, 6, 4.8, solid(shades[2]));
    image.disc(7, 5, 4, 2.6, solid(shades[3]));
    image.row(4, 3, 3, solid(shades[4]));
    image.column(10, 2, 9, solid(shades[1]));
    image.rect(14, 3, 3, 7, solid(shades[3]));
    image.disc(17.5, 6.5, 1.4, 3, solid(0x1b1530));
    image.column(17, 3, 7, solid(shades[1]));
    outline(image);
  },
  { anchorY: 10 },
);
// ---- where the bird has been: feathers are long gone with the wind, what its feet did to the stone is not
defineProp(
  'claws',
  46,
  30,
  (image) => {
    for (const [left, top] of [
      [3, 9],
      [25, 2],
    ])
      for (let toe = 0; toe < 3; toe++)
        for (let ratio = 0; ratio <= 1; ratio += 0.05) {
          const x = left + toe * 6 - ratio * 3 + Math.sin(ratio * 2.6) * 3,
            y = top + Math.abs(toe - 1) * 3 + ratio * (18 - Math.abs(toe - 1) * 2),
            width = ratio > 0.2 && ratio < 0.75 ? 2 : 1;
          image.rect(x, y, width, 1, solid(STONE[0]));
          image.set(x + width, y, solid(STONE[4]));
        }
  },
  { floor: 1 },
);
// the small lantern of the daughter: iron with a red cap. She carried one to it wherever it was, and it ate the fire
defineProp(
  'handlamp',
  13,
  18,
  (image) => {
    image.ring(6, 4, 3, 1, solid(METAL[3]));
    image.polygon([1, 9, 12, 9, 9, 5, 4, 5], solid(0xa03c58));
    image.row(4, 5, 5, solid(0xe89a7e));
    image.row(1, 8, 11, solid(0x6c2648));
    image.rect(2, 9, 9, 6, solid(0x1b1530));
    for (const x of [2, 6, 10]) image.column(x, 9, 6, solid(METAL[2]));
    image.column(2, 9, 6, solid(METAL[4]));
    image.set(8, 10, solid(METAL[4])); // the light falls on what is left of its glass
    image.set(7, 11, solid(METAL[3]));
    image.rect(1, 15, 11, 2, solid(METAL[1]));
    image.row(1, 15, 11, solid(METAL[3]));
    outline(image);
  },
  { anchorY: 15 },
);
// the pole a night watch pins a thief down with
defineProp(
  'sasumata',
  72,
  18,
  (image) => {
    image.line(1, 13, 54, 8, solid(WOOD[3]), 2);
    image.line(1, 14, 54, 9, solid(WOOD[1]));
    image.line(46, 9, 58, 8, solid(METAL[1]), 3);
    image.line(46, 8, 58, 7, solid(METAL[3]));
    image.line(58, 8, 62, 2, solid(METAL[3]), 2);
    image.line(62, 2, 70, 2, solid(METAL[4]), 1);
    image.line(58, 8, 63, 14, solid(METAL[2]), 2);
    image.line(63, 15, 70, 14, solid(METAL[3]), 1);
    outline(image);
  },
  { floor: 1 },
);
// ---- the house of the lamplighter: two pegs for two hats, and one hat
defineProp(
  'hatpegs',
  46,
  24,
  (image) => {
    image.rect(0, 2, 46, 4, solid(WOOD[2]));
    image.row(0, 2, 46, solid(WOOD[4]));
    image.row(0, 6, 46, solid(WOOD[0]));
    for (const x of [10, 34]) {
      image.rect(x, 4, 3, 5, solid(WOOD[4]));
      image.set(x + 2, 8, solid(WOOD[1]));
    }
    image.polygon([1, 20, 23, 20, 13, 8, 10, 8], solid(0xc79a5e));
    image.polygon([1, 20, 12, 20, 12, 8, 10, 8], solid(0xe8c27c));
    for (const x of [5, 17]) image.line(11, 9, x, 19, solid(0x9a6c44));
    image.row(1, 20, 22, solid(0x6d4a38));
    image.row(28, 20, 15, solid(0x2a1c30)); // the other one has left its shadow on the boards
    image.line(28, 19, 34, 10, solid(0x2a1c30));
    image.line(42, 19, 36, 10, solid(0x2a1c30));
  },
  { face: 1 },
);
// ---- the giant: it lies where it fell, and before its hand what it carried here
defineProp(
  'handbones',
  74,
  42,
  (image) => {
    const bone = (points: number[], thickness: number) => {
      for (let i = 0; i + 3 < points.length; i += 2) {
        image.line(points[i], points[i + 1], points[i + 2], points[i + 3], solid(BONE[2]), thickness);
        image.line(points[i], points[i + 1] - 1, points[i + 2], points[i + 3] - 1, solid(BONE[4]), thickness - 2);
      }
      for (let i = 0; i < points.length; i += 2) {
        image.disc(points[i], points[i + 1], thickness * 0.7, thickness * 0.6, solid(BONE[3]));
        image.set(points[i] + 1, points[i + 1] + 1, solid(BONE[1]));
      }
    };
    bone([69, 12, 56, 17], 6);
    bone([69, 25, 56, 22], 6);
    for (const [x, y] of [
      [52, 15],
      [50, 21],
      [53, 26],
    ])
      image.disc(x, y, 4, 3.2, solid(BONE[2]));
    bone([45, 13, 30, 7, 19, 6, 11, 9], 4);
    bone([44, 18, 27, 15, 15, 15, 6, 18], 4);
    bone([44, 23, 27, 23, 15, 25, 7, 28], 4);
    bone([46, 27, 32, 31, 22, 34, 15, 37], 4);
    bone([53, 29, 45, 36, 36, 39], 4);
    outline(image);
  },
  { floor: 1 },
);
defineProp(
  'giantbowl',
  92,
  58,
  (image) => {
    // a bowl of stone as wide as a house, tipped towards who looks at it. Its inside is black from the fire
    image.disc(46, 32, 43, 23, solid(STONE[2]));
    image.disc(38, 29, 33, 18, solid(STONE[3]));
    image.disc(46, 22, 42, 17, solid(STONE[4]));
    image.disc(46, 22, 38, 14.4, solid(0x1c1424));
    image.disc(47, 25, 32, 10, solid(0x120c1a));
    const random = new Random(41);
    for (let i = 0; i < 60; i++) {
      const x = random.integer(12, 80),
        y = random.integer(10, 34);
      if (Math.hypot((x - 46) / 37, (y - 22) / 13.4) < 1) image.rect(x, y, random.integer(1, 4), 1, solid(0x33222e));
    }
    // soot over the rim
    for (let x = 10; x < 82; x++) {
      const height = 3 + valueNoise(x / 4, 3, 9) * 9,
        rimY = 22 + 16 * Math.sqrt(Math.max(0, 1 - ((x - 46) / 42) ** 2));
      for (let y = 0; y < height; y++) if (hash(x, y, 3) > y / height) image.set(x, rimY + y, solid(0x2a1f38));
    }
    // a piece has broken out of it
    image.polygon([66, 0, 92, 0, 92, 23, 82, 24, 74, 18, 69, 11], 0);
    image.line(70, 11, 75, 18, solid(STONE[4]), 2);
    image.line(75, 18, 84, 24, solid(STONE[4]), 2);
    drawCrack(image, random, 24, 38, 16, solid(STONE[0]));
    image.row(18, 48, 14, solid(TEAL[2]));
    image.row(24, 50, 18, solid(TEAL[1]));
    outline(image);
  },
  { anchorY: 55 },
);
// in the mouth of the stone face: a table for what was brought to it
defineProp(
  'altar',
  46,
  27,
  (image) => {
    drawSlab(image, 2, 8, 42, 5, STONE);
    image.rect(3, 4, 40, 4, solid(STONE[3]));
    image.row(3, 4, 40, solid(STONE[4]));
    image.rect(6, 13, 34, 11, solid(STONE[1]));
    image.rect(6, 13, 5, 11, solid(STONE[2]));
    image.rect(35, 13, 5, 11, solid(STONE[2]));
    for (const x of [15, 23, 31]) {
      image.disc(x, 5, 3.4, 1.8, solid(0x76a8a8));
      image.disc(x, 5, 2.2, 0.9, solid(0x232e44));
      image.row(x - 1, 7, 3, solid(0x35506a));
    }
    for (const x of [6, 38]) {
      image.rect(x, 1, 3, 5, solid(METAL[2]));
      image.row(x - 1, 5, 5, solid(METAL[1]));
      image.set(x + 1, 0, solid(0x1b1530)); // burnt down
    }
    image.row(8, 22, 12, solid(TEAL[1]));
    outline(image);
  },
  { anchorY: 23 },
);
// ---- the aqueduct: the bed of the water on it, dry
for (const [name, isBroken] of [
  ['channel', 0],
  ['channel_end', 1],
] as const)
  defineProp(
    name,
    16,
    16,
    (image) => {
      image.rect(0, 0, 16, 16, solid(STONE[1]));
      image.rect(0, 0, 16, 2, solid(STONE[4]));
      image.row(0, 2, 16, solid(STONE[0]));
      image.row(0, 3, 16, solid(STONE[0]));
      image.rect(0, 13, 16, 1, solid(STONE[4]));
      image.rect(0, 14, 16, 2, solid(STONE[3]));
      image.column(15, 0, 2, solid(STONE[1]));
      image.column(15, 14, 2, solid(STONE[1]));
      for (const [x, y] of [
        [2, 7],
        [9, 5],
        [12, 10],
        [5, 11],
      ])
        image.row(x, y, 3, solid(STONE[0]));
      image.row(1, 12, 4, solid(TEAL[1]));
      if (isBroken)
        for (let y = 0; y < 16; y++) {
          const edge = 7 + Math.round(hash(y >> 1, 5) * 6);
          for (let x = edge; x < 16; x++) image.set(x, y, 0);
          image.set(edge - 1, y, solid(STONE[0]));
        }
    },
    { floor: 1 },
  );
// ---- the boat above the river: still loaded, and half mended
defineProp(
  'boat_laid',
  78,
  42,
  (image) => {
    for (const [x, y] of [
      [22, 9],
      [48, 7],
    ]) {
      image.rect(x, y, 13, 4, solid(WOOD[4]));
      image.rect(x, y + 4, 13, 11, solid(WOOD[3]));
      image.frame(x, y + 4, 13, 11, solid(WOOD[1]));
      image.line(x + 1, y + 5, x + 11, y + 13, solid(WOOD[1]));
    }
    image.polygon([2, 20, 14, 36, 60, 38, 76, 18, 66, 24, 14, 25], solid(WOOD[2]));
    image.line(2, 20, 14, 25, solid(WOOD[4]));
    image.line(14, 25, 66, 24, solid(WOOD[4]));
    image.line(66, 24, 76, 18, solid(WOOD[4]));
    image.line(8, 27, 66, 30, solid(WOOD[1]));
    image.line(12, 32, 62, 34, solid(WOOD[1]));
    image.polygon([34, 28, 44, 27, 46, 36, 37, 37], solid(WOOD[0]));
    // the new boards over the hole: one is on, the other hangs by a nail
    image.rect(31, 28, 18, 3, solid(0xc7a080));
    image.row(31, 28, 18, solid(0xe6c8a0));
    image.line(33, 33, 47, 38, solid(0xc7a080), 3);
    for (const [x, y] of [
      [32, 29],
      [47, 29],
      [33, 33],
    ])
      image.set(x, y, solid(METAL[0]));
    // stones keep it upright
    for (const x of [16, 55]) {
      image.rect(x, 36, 8, 4, solid(STONE[2]));
      image.row(x, 36, 8, solid(STONE[4]));
    }
    outline(image);
  },
  { anchorY: 38 },
);
// the lid of the shaft: the lanterns of the dead went down here
defineProp(
  'lidmark',
  48,
  48,
  (image) => {
    const mark = solid(WOOD[0]);
    image.ring(23, 23, 19, 2, mark);
    image.polygon([12, 20, 35, 20, 29, 13, 18, 13], mark);
    image.rect(21, 9, 5, 4, mark);
    image.frame(16, 21, 15, 9, mark);
    image.frame(17, 22, 13, 7, mark);
    image.rect(14, 30, 19, 2, mark);
    image.rect(20, 32, 7, 4, mark);
    image.rect(15, 36, 17, 2, mark);
  },
  { floor: 1 },
);
// ---- the night of the feast: the great drum still stands where it was beaten
defineProp(
  'drum',
  50,
  54,
  (image) => {
    for (const [fromX, toX] of [
      [8, 2],
      [41, 47],
    ])
      image.line(fromX, 28, toX, 50, solid(WOOD[3]), 4);
    image.rect(1, 44, 48, 4, solid(WOOD[2]));
    image.row(1, 44, 48, solid(WOOD[4]));
    image.disc(24, 23, 22.6, 22.6, solid(0x6c2648));
    image.disc(22, 21, 19, 19, solid(0xa03c58));
    image.disc(24, 24, 18, 18, solid(BONE[2]));
    image.disc(22, 21, 14, 13, solid(BONE[3]));
    image.ring(24, 24, 18, 1, solid(WOOD[0]));
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2;
      image.set(24.5 + Math.cos(angle) * 20.5, 24 + Math.sin(angle) * 20.5, solid(METAL[4]));
    }
    // the skin has burst
    image.polygon([15, 15, 26, 11, 24, 20, 35, 22, 29, 28, 31, 38, 22, 31, 12, 33, 18, 25], solid(0x1b1226));
    image.line(26, 11, 24, 20, solid(BONE[4]));
    image.line(35, 22, 29, 28, solid(BONE[1]));
    image.line(12, 33, 18, 25, solid(BONE[4]));
    outline(image);
  },
  { anchorY: 48 },
);
// ---- a street lamp that came down from the bridge
defineProp(
  'post_fallen',
  50,
  19,
  (image) => {
    image.line(1, 14, 36, 9, solid(WOOD[2]), 3);
    image.line(1, 13, 36, 8, solid(WOOD[4]));
    image.line(1, 16, 36, 11, solid(WOOD[1]));
    image.line(33, 9, 36, 3, solid(WOOD[2]), 2);
    image.rect(38, 5, 9, 9, solid(0x1b1530));
    image.polygon([38, 5, 46, 5, 42, 9, 38, 13], solid(0x776476));
    image.frame(38, 4, 9, 10, solid(0x5b4a5c));
    image.column(37, 4, 10, solid(WOOD[0]));
    image.column(47, 5, 8, solid(WOOD[0]));
    outline(image);
  },
  { anchorY: 14 },
);

export const buildProps = (atlas: Atlas) => {
  for (const name in PROPS) {
    const definition = PROPS[name];
    let image = new PixelImage(definition.width, definition.height);
    definition.paint(image);
    const margin = definition.placement.swayWidth ? definition.placement.swayWidth * 2 : 0;
    if (margin) {
      const widened = new PixelImage(definition.width + margin * 2, definition.height);
      for (let y = 0; y < definition.height; y++)
        widened.pixels.set(
          image.pixels.subarray(y * definition.width, (y + 1) * definition.width),
          y * widened.width + margin,
        );
      image = widened;
    }
    atlas.add(name, image, {
      padding: margin,
      swayWidth: definition.placement.swayWidth || 0,
      anchorX: definition.placement.anchorX ?? definition.width >> 1,
      anchorY: definition.placement.anchorY ?? definition.height,
      sway: definition.placement.sway || 0,
      floor: definition.placement.floor,
      face: definition.placement.face,
    });
  }
};
