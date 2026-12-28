// 灯籠の墓場の奥。墓場の東の端から下へ、段の墓、川の根の氷、墓守の間と続く。下りるほど古い
import type { Geometry } from './geometry';
import type { Kit } from './level_content';
import type { Level } from './types';
import type { Vec3 } from '../math/vector';

const PI = Math.PI,
  EAST = 0,
  SOUTH = PI / 2,
  WEST = PI,
  NORTH = -PI / 2;
/** 段の床の高さ。上から順に、墓場と同じ高さの段、2 段目、3 段目、底 */
const SHELVES = [-20, -23.5, -27, -30.5] as const,
  [FIRST, SECOND, THIRD, DEEPEST] = SHELVES;
/** 岩の天井。その上に、谷の川べりがある */
const ROOF = -15.5;
/** 谷の川べりの穴の真下にできた、投げ捨てられた灯籠の山。下から順に、広さと高さ */
const HEAP = [
  { minX: 74, maxX: 78, minY: 81, maxY: 83, top: -29.6 },
  { minX: 75, maxX: 77, minY: 81, maxY: 82, top: -28.8 },
];

export const digOldGraves = (geometry: Geometry, level: Level) => {
  // 上下に重なる部屋は、切り口の高さが 1 つしか持てないので、別の部屋に分ける
  geometry.region('deep', { pillars: 1 });
  geometry.region('root', { solid: 1, pillars: 1 });
  geometry.region('keep', { solid: 1, pillars: 1 });
  type Area = [minX: number, minY: number, maxX: number, maxY: number];
  const dig = (name: string, area: Area, floor: number, ceiling: number, floorTile = 'dirt', wallTile = 'cave') =>
      geometry.room(name, ...area, floor, ceiling, floorTile, wallTile),
    leaveRock = (area: Area, floor: number, top: number, floorTile = 'dirt') =>
      geometry.box(...area, floor, top, floorTile, 'cave');

  // 谷の川べりの穴には、底がある
  geometry.each(60, 70, 79, 92, (x, y, column) => {
    if (!column.some((span) => span.bottom < -30))
      column.push({ bottom: -34, top: DEEPEST, slopeX: 0, slopeY: 0, topTile: 'dirt', sideTile: 'cave' });
  });
  dig('grave', [58, 73, 59, 75], FIRST, -17);
  dig('deep', [60, 70, 79, 74], FIRST, ROOF);
  dig('deep', [60, 75, 79, 79], SECOND, ROOF);
  dig('deep', [60, 80, 70, 84], THIRD, ROOF);
  dig('deep', [71, 80, 79, 84], DEEPEST, ROOF);
  dig('deep', [60, 85, 79, 92], DEEPEST, ROOF);
  dig('deep', [68, 75, 70, 79], THIRD, ROOF); // 2 段目の床が抜けた所
  leaveRock([60, 70, 61, 71], FIRST, ROOF);
  leaveRock([78, 70, 79, 70], FIRST, ROOF);
  leaveRock([60, 90, 61, 92], DEEPEST, ROOF);
  leaveRock([76, 91, 79, 92], DEEPEST, ROOF);
  leaveRock([62, 92, 64, 92], DEEPEST, ROOF);
  for (const { minX, maxX, minY, maxY, top } of HEAP) {
    leaveRock([minX, minY, maxX, maxY], DEEPEST, top);
    level.deadly.push({ minX, minY, maxX: maxX + 1, maxY: maxY + 1, z: top, height: 12, damage: 999 });
  }
  level.deadly.push({ minX: 71, minY: 78, maxX: 80, maxY: 86, z: DEEPEST, height: 12, damage: 999 });
  geometry.solid(76, 82, 76, 82, -12, 'rock', 'cliff'); // 川べりの切り株を支える柱

  // 川の根。大灯の真下の凍った源から、氷がここまで下りている
  dig('root', [62, 67, 63, 84], DEEPEST, -27.7);
  dig('root', [58, 56, 69, 66], DEEPEST, -25, 'rock');
  leaveRock([58, 56, 59, 58], DEEPEST, -25, 'rock');
  leaveRock([68, 56, 69, 57], DEEPEST, -25, 'rock');
  leaveRock([58, 65, 60, 66], DEEPEST, -25, 'rock');
  leaveRock([64, 60, 65, 61], DEEPEST, -25, 'rock');
  // 町から灯籠を下ろした、井戸の昇降機の底
  dig('root', [70, 62, 71, 64], DEEPEST, -27.5, 'slab', 'inwall');
  dig('root', [72, 61, 86, 69], DEEPEST, -26.5, 'slab', 'inwall');
  geometry.carve(81, 65, 83, 67, -26.6, -12, 'slab', 'brick');
  geometry.addCells('root', 81, 65, 83, 67, -12.4, DEEPEST); // 井戸の底までの縦穴
  level.deadly.push({ minX: 81, minY: 65, maxX: 84, maxY: 68, z: DEEPEST, height: 12, damage: 999 });

  // 墓守の間。いちばん古い墓が、丸い部屋を囲む
  dig('keep', [74, 58, 75, 60], DEEPEST, -27.2, 'slab', 'inwall');
  dig('keep', [65, 40, 84, 57], DEEPEST, -24, 'intile');
  geometry.each(65, 40, 84, 57, (x, y) => {
    if (Math.hypot((x + 0.5 - 75) / 10, (y + 0.5 - 49) / 9) > 1.03) leaveRock([x, y, x, y], DEEPEST, -24, 'intile');
  });
};

/** 墓の灯籠の、今の姿。standing: 立っている（火が入る）、down: 倒れている、buried: 土をかけられて埋まっている */
export type Grave = 'standing' | 'down' | 'buried';
export const addGrave = ({ addProp }: Kit, grave: Grave, x: number, y: number, z: number) => {
  if (grave === 'standing') addProp('toro', x, y, z, { radius: 0.32, height: 1.5, oldLantern: 1 });
  else if (grave === 'down') addProp('toro_down', x, y + 0.4, z);
  else addProp('toro_buried', x, y + 0.2, z, { radius: 0.4, height: 0.7 });
};
export const furnishOldGraves = (kit: Kit) => {
  const { addProp, addObject, addFoe, addItem, addLight } = kit;
  addObject({ type: 'ladder', id: 'lJ', x: 77, y: 75, bottomZ: SECOND, topZ: FIRST });
  addObject({ type: 'ladder', id: 'lK', x: 62, y: 80, bottomZ: THIRD, topZ: SECOND });
  addObject({ type: 'ladder', id: 'lL', x: 69, y: 85, bottomZ: DEEPEST, topZ: THIRD });

  // ---------------------------------------------------------------- 段の墓。山ぎわに 1 列ずつ並ぶ
  const graves: [y: number, z: number, row: [x: number, grave: Grave][]][] = [
    [
      70.7,
      FIRST,
      [
        [62.7, 'standing'],
        [64.1, 'standing'],
        [65.4, 'down'],
        [66.9, 'standing'],
        [68.3, 'standing'],
        [69.7, 'buried'],
        [71.1, 'standing'],
        [72.4, 'down'],
        [73.9, 'standing'],
        [75.3, 'standing'],
      ],
    ],
    [
      75.8,
      SECOND,
      [
        [61.4, 'buried'],
        [62.8, 'standing'],
        [64.2, 'standing'],
        [65.6, 'buried'],
        [66.9, 'standing'],
        [72.1, 'standing'],
        [73.5, 'buried'],
        [74.9, 'standing'],
      ],
    ],
    [
      80.8,
      THIRD,
      [
        [64.1, 'buried'],
        [65.5, 'standing'],
        [66.9, 'buried'],
        [68.3, 'standing'],
        [69.6, 'buried'],
      ],
    ],
  ];
  for (const [y, z, row] of graves) for (const [x, grave] of row) addGrave(kit, grave, x, y, z);

  // ---------------------------------------------------------------- 底。穴から投げ捨てられた灯籠の山
  for (const [x, y, z, grave] of [
    [73.6, 84.6, -30.5, 'down'],
    [74.8, 85, -30.5, 'buried'],
    [76.4, 84.7, -30.5, 'down'],
    [78, 85.1, -30.5, 'down'],
    [79, 84.2, -30.5, 'buried'],
    [72.8, 83.6, -30.5, 'buried'],
    [73, 82.4, -30.5, 'down'],
    [79.2, 85.6, -30.5, 'down'],
    [71.8, 85.4, -30.5, 'buried'],
    [74.6, 83.7, -29.6, 'down'],
    [75.6, 83.8, -29.6, 'buried'],
    [77.4, 83.8, -29.6, 'down'],
    [78.4, 83.2, -29.6, 'down'],
    [74.4, 82.4, -29.6, 'down'],
    [78.6, 82, -29.6, 'down'],
    [75.4, 82.9, -28.8, 'down'],
    [77.6, 82.8, -28.8, 'buried'],
    [75.2, 82, -28.8, 'buried'],
    [77.5, 81.8, -28.8, 'down'],
  ] as const)
    addGrave(kit, grave, x, y, z);
  for (const [x, y] of [
    [66, 87],
    [68.2, 88.6],
    [71, 89.6],
    [65, 90.4],
    [73.4, 90.6],
  ])
    addGrave(kit, 'standing', x, y, DEEPEST);

  addObject({
    type: 'lever',
    id: 'lv_grave',
    x: 79.4,
    y: 61.7,
    z: DEEPEST,
    flag: 'gravelift',
    actionLabel: 'レバーを引く',
  });

  // ---------------------------------------------------------------- 川の根
  const ICE_LIGHT: Vec3 = [0.5, 0.72, 1];
  addProp('icefall', 63, 56.4, DEEPEST);
  addProp('icefall', 67.6, 58.6, DEEPEST);
  addLight(66, 58.5, -28, 8, ICE_LIGHT, 1.1);
  // 墓守の間。町でいちばん古い灯籠は、広場の灯籠と同じ形をしている
  for (const [x, y] of [
    [69, 45.5],
    [81, 45.5],
    [69.6, 53],
    [80.4, 53],
  ])
    addProp('lantern', x, y, DEEPEST, { radius: 0.7, height: 2.6, oldLantern: 1 });
  addProp('icefall', 75, 40.6, DEEPEST);
  addLight(75, 42.5, -27, 9, ICE_LIGHT, 1);

  addObject({ type: 'sexton', id: 'sexton', x: 75, y: 47, z: DEEPEST, dir: SOUTH, flag: 'dead_sexton' });
  // 昇降機のそばに、まだ墓に立てていない灯籠が残っている
  for (const [x, y] of [
    [73.2, 62],
    [84.9, 62],
    [85, 68.4],
  ])
    addGrave(kit, 'standing', x, y, DEEPEST);

  // ---------------------------------------------------------------- 墓の者と、下りたまま戻らなかった者
  const DIGGER = { until: 'dead_sexton' };
  addFoe('digger', 73.4, 77.6, SECOND, WEST, DIGGER);
  addFoe('digger', 65.4, 77.8, SECOND, WEST, DIGGER);
  addFoe('shield', 62.6, 77.6, SECOND, EAST, { still: 1 });
  addFoe('archer', 68.4, 83.4, THIRD, NORTH, { range: 12 });
  addFoe('golem', 75.8, 88.4, DEEPEST, SOUTH, { id: 'golem2', once: 1, dim: 1 });
  for (const [x, y] of [
    [65.4, 88.8],
    [71.6, 88.2],
  ])
    addFoe('angler', x, y, DEEPEST, SOUTH, { bait: 1 });
  addFoe('watch', 64.6, 62.6, DEEPEST, SOUTH, { id: 'watch3', once: 1 });
  addFoe('sexton', 75, 46.6, DEEPEST, NORTH, { id: 'sexton', once: 1, still: 1 });
  for (const [id, x, y, z, amount] of [
    ['i_shelf', 60.9, 73.4, FIRST, 380],
    ['i_heap', 78.6, 90.2, DEEPEST, 460],
    ['i_root', 58.9, 63.4, DEEPEST, 520],
  ] as const)
    addItem('spark', x, y, z, { id, amount });
};
