// 墓掘りが掘った所。野原の真下の掘りかけの墓と、井戸の底から上の段へ灯籠を運んだ道
import { addGrave, type Grave } from './old_graves';
import type { Geometry } from './geometry';
import type { Kit } from './level_content';
import type { Vec3 } from '../math/vector';

const PI = Math.PI,
  EAST = 0,
  SOUTH = PI / 2,
  WEST = PI,
  NORTH = -PI / 2;
const FIELD = -20,
  /** 墓掘りの寝床と、段の墓の 2 段目 */
  DEN = -23.5,
  /** 掘りかけの墓を見下ろす足場、段の墓の 3 段目、運び道の出口の穴 */
  LEDGE = -27,
  DEEPEST = -30.5;

export const digTunnels = (geometry: Geometry) => {
  // 上下に交わる道と、手前の高い所が奥の低い所を隠す道は、別の部屋に分ける
  for (const name of ['den', 'burrow', 'drift', 'haul']) geometry.region(name, { solid: 1, pillars: 1 });
  type Area = [minX: number, minY: number, maxX: number, maxY: number];
  const dig = (name: string, area: Area, floor: number, ceiling: number, floorTile = 'dirt', wallTile = 'cave') =>
    geometry.room(name, ...area, floor, ceiling, floorTile, wallTile);

  // 前の間の扉の裏から、墓掘りの寝床へ下りる段
  geometry.box(38, 81, 45, 81, FIELD, -14.6, 'dirt', 'cave');
  dig('den', [43, 84, 44, 84], FIELD, -17.4);
  dig('den', [43, 82, 44, 83], FIELD, -17.2);
  for (let x = 37; x <= 42; x++) dig('den', [x, 82, x, 83], DEN, -20.5 + (x - 36) * 0.5);
  geometry.ramp(37, 82, 42, 83, DEN, FIELD, 'e', 'dirt', 'cave');
  dig('den', [31, 82, 36, 87], DEN, -20.5);
  for (let y = 75; y <= 81; y++) dig('den', [33, y, 34, y], LEDGE, -24.2 + (y - 74) * 0.5);
  geometry.ramp(33, 75, 34, 81, LEDGE, DEN, 's', 'dirt', 'cave');
  dig('burrow', [33, 70, 34, 74], LEDGE, -24.2);
  dig('burrow', [35, 70, 41, 71], LEDGE, -24.2);

  // 掘りかけの墓。北と東の足場から、掘り下げた底が見える
  dig('burrow', [42, 68, 56, 71], LEDGE, -23.4);
  dig('burrow', [42, 72, 53, 82], DEEPEST, -23.4);
  dig('burrow', [54, 72, 56, 75], DEEPEST, -23.4);
  dig('burrow', [54, 76, 56, 81], LEDGE, -23.4);
  dig('burrow', [50, 83, 53, 86], DEEPEST, -23.4);
  dig('burrow', [57, 80, 59, 81], LEDGE, -24.2); // 段の墓の 3 段目から
  dig('burrow', [54, 85, 59, 86], DEEPEST, -28); // 灯籠の山の底から
  // 天井を支えるために、掘らずに残した岩
  for (const [x, y] of [
    [46, 75],
    [50, 75],
    [46, 79],
    [50, 79],
  ])
    geometry.box(x, y, x, y, DEEPEST, -23.4, 'dirt', 'cave');
  geometry.box(42, 79, 43, 79, DEEPEST, -23.4, 'dirt', 'cave');
  geometry.box(42, 82, 43, 82, DEEPEST, -23.4, 'dirt', 'cave');

  // 底から川の根へ抜ける道と、その上を渡って、川の根を見下ろす岩棚へ出る道
  dig('drift', [46, 61, 47, 71], DEEPEST, -28.1);
  dig('drift', [46, 59, 57, 60], DEEPEST, -28.1);
  dig('burrow', [51, 55, 52, 67], LEDGE, -24.4);
  dig('burrow', [51, 53, 57, 54], LEDGE, -24.4);

  // 運び道。井戸の底から坂を上り、昇降機の広間の真上を通って、灯籠の山を見下ろす穴へ出る
  dig('root', [87, 67, 87, 68], DEEPEST, -27.4, 'slab', 'inwall');
  dig('haul', [88, 67, 90, 69], DEEPEST, -20.6, 'slab');
  dig('haul', [88, 55, 90, 66], DEEPEST, -20.6, 'slab');
  geometry.ramp(88, 55, 90, 66, DEEPEST, DEN, 'n', 'slab', 'cave');
  dig('haul', [85, 52, 90, 54], DEN, -20.6, 'slab');
  dig('haul', [85, 55, 87, 73], DEN, -20.6, 'slab');
  for (let x = 79; x <= 84; x++) dig('haul', [x, 71, x, 73], LEDGE, -23.8 + (x - 79) * 0.6, 'slab');
  geometry.ramp(79, 71, 84, 73, LEDGE, DEN, 'e', 'slab', 'cave');
  dig('haul', [77, 71, 78, 79], LEDGE, -24.4, 'slab');
};

export const furnishTunnels = (kit: Kit) => {
  const { geometry, addProp, addWallDecal, addObject, addFoe, addItem } = kit;
  addObject({
    type: 'gate',
    id: 'dugdoor',
    minX: 43,
    maxX: 44,
    y: 84,
    bottomZ: FIELD,
    topZ: -17.4,
    kind: 'door',
    flag: 'dugdoor',
    from: 'n',
    barredRoom: 'den',
  });
  // 扉が開いていれば、裏からも前の間が見える
  geometry.regionByName.den.extra.push({
    minX: 42,
    minY: 85,
    maxX: 51,
    maxY: 91,
    flag: 'dugdoor',
    clip: -16.4,
    reveal: 1,
    z: FIELD,
  });
  addObject({ type: 'ladder', id: 'lM', x: 43, y: 72, bottomZ: DEEPEST, topZ: LEDGE });
  addWallDecal('shoring', 45.6, 72.02, LEDGE - 0.55);
  addWallDecal('shoring', 50.6, 68.02, LEDGE + 2.75);
  // 運び道の出口。穴の下の足場が、寒波で割れた岩と一緒に落ちた。穴の縁からは、下の灯籠の山が見える
  addWallDecal('shoring', 76.6, 80.02, LEDGE + 2.75);
  geometry.regionByName.haul.extra.push({ minX: 71, minY: 80, maxX: 79, maxY: 88, clip: -24, reveal: 1, z: DEEPEST });

  const graves: [grave: Grave, places: Vec3[]][] = [
    [
      'standing',
      [
        [35.6, 82.6, DEN],
        [34.4, 70.5, LEDGE],
        [44.2, 68.6, LEDGE],
        [49.4, 68.6, LEDGE],
        [55.6, 68.6, LEDGE],
        [56.4, 78.4, LEDGE],
        [51.4, 53.6, LEDGE],
        [58.6, 53.5, LEDGE],
        [44.8, 74.2, DEEPEST],
        [48.6, 77.6, DEEPEST],
        [55.6, 73, DEEPEST],
        [52.8, 82.6, DEEPEST],
        [46.5, 59.4, DEEPEST],
        [90.5, 68.8, DEEPEST],
        [85.6, 52.6, DEN],
        [85.4, 62.6, DEN],
        [78.6, 71.5, LEDGE],
      ],
    ],
    [
      'down',
      [
        [86.4, 57.4, DEN],
        [87.2, 58.8, DEN],
        [86.8, 72.6, DEN],
      ],
    ],
    [
      'buried',
      [
        [46.6, 68.7, LEDGE],
        [53, 68.8, LEDGE],
        [48.4, 74.6, DEEPEST],
        [52.4, 74.2, DEEPEST],
        [44.6, 77.4, DEEPEST],
        [52.4, 77.4, DEEPEST],
        [48.4, 80.6, DEEPEST],
      ],
    ],
  ];
  for (const [grave, places] of graves) for (const [x, y, z] of places) addGrave(kit, grave, x, y, z);
  for (const [name, x, y, z, radius, height] of [
    ['soil', 49.4, 82.4, DEEPEST, 0.9, 1],
    ['soil', 55.4, 75.4, DEEPEST, 0.9, 1],
    ['soil', 43.4, 75.6, DEEPEST, 0.9, 1],
    ['soil', 32.4, 86.8, DEN, 0.9, 1],
    ['soil', 39.4, 70.6, LEDGE, 0, 0],
    ['jar', 31.6, 82.6, DEN, 0.25, 0.8],
    ['jar2', 32.5, 82.5, DEN, 0.25, 0.8],
    ['jar_fallen', 34.8, 86.9, DEN, 0, 0],
    ['andon_off', 31.6, 84.6, DEN, 0, 0],
    ['sledge', 86.2, 56, DEN, 0, 0],
  ] as const)
    addProp(name, x, y, z, radius ? { radius, height } : {});

  const DIGGER = { until: 'dead_sexton' };
  addFoe('digger', 33.4, 85.4, DEN, WEST, { ...DIGGER, still: 1 });
  addFoe('shield', 38.6, 71, LEDGE, EAST, { still: 1 });
  addFoe('digger', 50.4, 69.6, LEDGE, NORTH, DIGGER);
  addFoe('thrower', 48.6, 71, LEDGE, SOUTH, { range: 11 });
  addFoe('soldier', 55, 77.4, LEDGE, SOUTH, { lurk: 1 });
  addFoe('digger', 48.6, 78.8, DEEPEST, NORTH, DIGGER);
  addFoe('digger', 54.6, 74.2, DEEPEST, WEST, DIGGER);
  addFoe('soldier', 44.6, 81, DEEPEST, EAST, { lurk: 1 });
  addFoe('shield', 47, 64.4, DEEPEST, SOUTH, { still: 1 });
  addFoe('soldier', 53.6, 60, DEEPEST, WEST);
  addFoe('archer', 60.6, 54.8, LEDGE, SOUTH, { range: 12 });
  addFoe('archer', 89.4, 53.6, DEN, SOUTH, { range: 13 });
  addFoe('shield', 88.6, 54.4, DEN, SOUTH, { still: 1 });
  addFoe('digger', 86.4, 64, DEN, NORTH, DIGGER);
  addFoe('soldier', 77.4, 72.4, LEDGE, EAST, { lurk: 1 });
  for (const [x, y] of [
    [51.6, 60.4],
    [52.2, 58.6],
  ])
    addFoe('moth', x, y, -25.4, SOUTH, {});
  for (const [id, x, y, z, amount] of [
    ['i_burrow', 42.8, 80.9, DEEPEST, 480],
    ['i_haul', 77.5, 78.2, LEDGE, 560],
  ] as const)
    addItem('spark', x, y, z, { id, amount });
};
