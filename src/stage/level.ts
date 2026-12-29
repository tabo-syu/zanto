// The stage. Coordinates are tiles: x east, y south (towards the viewer), z up. See docs/stage.md for the intent.
import { Geometry } from './geometry';
import { Random, hash } from '../math/random';
import { levelContent } from './level_content';
import { digOldGraves } from './old_graves';
import { digTunnels } from './dug_graves';
import type { Kit } from './level_content';
import type { Level } from './types';
import type { Vec3 } from '../math/vector';

export const makeLevel = () => {
  const width = 140,
    height = 112,
    geometry = new Geometry(width, height);
  // river から後ろの値は、この下と level_content が入れていく
  const level = {
    geometry,
    width,
    height,
    decals: [],
    props: [],
    solids: [],
    enemies: [],
    items: [],
    objects: [],
    lights: [],
    waters: [],
    falls: [],
    texts: [],
    moths: [],
    birds: [],
  } as unknown as Level;
  const random = new Random(77);
  const addFloorDecal: Kit['addFloorDecal'] = (name, x, y, z, options = {}) =>
    level.decals.push({ name, x, y, z, ...options });
  const addWallDecal: Kit['addWallDecal'] = (name, x, y, z, options = {}) =>
    level.decals.push({ name, x, y, z, face: 1, ...options });
  const addProp: Kit['addProp'] = (name, x, y, z, options = {}) => {
    level.props.push({ name, x, y, z, ...options });
    if (options.radius) level.solids.push({ x, y, z, radius: options.radius, height: options.height || 1.6 });
  };
  const addObject: Kit['addObject'] = (object) => {
    level.objects.push(object);
    return object;
  };
  const addFoe: Kit['addFoe'] = (type, x, y, z, dir, options = {}) =>
    level.enemies.push({ type, x, y, z, dir, ...options });
  const addItem: Kit['addItem'] = (kind, x, y, z, options) => level.items.push({ kind, x, y, z, ...options });
  const addLight: Kit['addLight'] = (x, y, z, radius, color, brightness = 1, options = {}) =>
    level.lights.push({ x, y, z, radius, color, brightness, ...options });
  const AMBER: Vec3 = [1, 0.62, 0.28],
    CYAN: Vec3 = [0.3, 0.9, 1],
    BLUE: Vec3 = [0.5, 0.6, 1];

  // =================================================================== 1. rough masses
  geometry.solid(14, 71, 133, 103, -12, 'sand', 'cliff');
  // where the canyon floor breaks off into the void: long soft bays, never single notches (those read as battlements standing in front of you)
  level.river = (x) => 94.5 + Math.sin(x * 0.13) * 1.6 + Math.sin(x * 0.37) * 0.6;
  level.brink = (x) => {
    x = 14 + Math.floor((x - 14) / 3) * 3 + 1;
    return Math.max(
      Math.ceil(level.river(x) + 3.9),
      Math.round(99.6 + 1.6 * Math.sin(x * 0.17 + 2) + 0.8 * Math.sin(x * 0.41 + 0.5)),
    );
  };
  for (let x = 14; x <= 133; x++) geometry.clear(x, level.brink(x), x, 103);
  geometry.solid(12, 71, 19, 83, -6, 'rock', 'cliff');
  geometry.solid(7, 80, 13, 101, 2.5, 'grass', 'cliff');
  geometry.box(15, 84, 17, 88, -6.4, -6, 'planky', 'woodf');
  geometry.box(15, 89, 16, 89, -6.4, -6, 'planky', 'woodf');
  geometry.box(16, 90, 16, 90, -6.4, -6, 'planky', 'woodf');
  /* where the boats came in when the river still stood this high */ geometry.solid(
    130,
    71,
    135,
    97,
    -6,
    'rock',
    'cliff',
  );
  geometry.solid(130, 84, 131, 86, -1, 'rock', 'cliff');
  geometry.solid(130, 87, 132, 88, -3.5, 'rock', 'cliff');
  geometry.solid(128, 95, 129, 97, -9, 'rock', 'cliff');
  geometry.box(129, 81, 129, 90, 1.4, 2, 'planky', 'woodf'); // the trough that feeds the wheel, and the only way behind it
  geometry.box(125, 90, 128, 90, 1.4, 2, 'plankx', 'woodf'); // it turns and ends over the top of the wheel
  geometry.solid(136, 73, 139, 103, 4, 'grass', 'cliff');
  geometry.solid(135, 30, 139, 65, 9, 'grass', 'cliff');
  geometry.solid(131, 66, 139, 69, 10, 'grass', 'cliff');
  geometry.solid(131, 70, 139, 72, 8, 'grass', 'cliff'); // the world does not end beside the meadow
  // far north, only scenery
  geometry.solid(4, 8, 61, 21, 17, 'grass', 'cliff');
  geometry.solid(6, 22, 61, 35, 11, 'grass', 'cliff');
  geometry.solid(62, 14, 104, 33, 12, 'grass', 'cliff');
  geometry.solid(105, 30, 134, 49, 13, 'grass', 'cliff');
  geometry.solid(62, 34, 86, 61, 18, 'intile', 'brick');
  geometry.solid(87, 34, 104, 61, 6, 'grass', 'brick');
  geometry.solid(105, 50, 134, 65, 9, 'grass', 'cliff');

  // =================================================================== 2. the town (z2) and its roofs
  geometry.solid(4, 36, 59, 70, 2, 'street', 'brick');
  geometry.solid(4, 36, 13, 70, 9, 'grass', 'cliff');
  geometry.solid(14, 63, 21, 70, 4, 'grass', 'brick');
  geometry.solid(22, 69, 53, 70, 2.6, 'cope', 'brick');
  // street B: the long stair with alcoves
  geometry.solid(14, 43, 14, 57, 9, 'grass', 'brick');
  geometry.solid(19, 43, 20, 50, 8.5, 'cope', 'brick');
  geometry.solid(19, 51, 20, 57, 5.45, 'cope', 'brick');
  geometry.ramp(15, 43, 18, 57, 2, 7, 'n', 'street', 'brick');
  geometry.clear(19, 51, 19, 52);
  geometry.clear(14, 46, 14, 47);
  geometry.clear(14, 54, 14, 55);
  geometry.solid(19, 51, 19, 52, 4.3, 'street', 'brick');
  geometry.clear(20, 51, 20, 52);
  geometry.solid(20, 51, 20, 52, 4.66, 'street', 'brick');
  geometry.solid(14, 46, 14, 47, 5.83, 'street', 'brick');
  geometry.solid(14, 54, 14, 55, 3.17, 'street', 'brick'); // the middle alcove is a way out onto the roofs: over them to the gatehouse, past the top of the stair
  geometry.solid(12, 37, 24, 42, 7, 'slab', 'brick');
  geometry.solid(12, 36, 24, 36, 11, 'grass', 'cliff');
  geometry.clear(21, 43, 24, 47);
  // chasm with the plank bridge
  geometry.clear(25, 36, 33, 47);
  geometry.box(25, 39, 33, 41, 6.6, 7, 'planky', 'woodf');
  geometry.solid(34, 36, 53, 45, 7, 'slab', 'brick');
  geometry.solid(34, 36, 53, 36, 11, 'grass', 'cliff');
  geometry.carve(40, 43, 41, 45, 2, 5.4, 'street', 'brick'); // a store under the terrace, overgrown
  // houses
  geometry.solid(21, 48, 33, 57, 5, 'roof', 'plaster');
  geometry.solid(36, 58, 47, 64, 5, 'roof', 'plaster');
  geometry.solid(37, 55, 46, 57, 2.7, 'grass', 'brick');
  geometry.box(34, 58, 35, 58, 4.7, 5.3, 'roof', 'plaster');
  geometry.solid(54, 36, 61, 46, 10, 'grass', 'brick');
  geometry.solid(50, 54, 61, 61, 5, 'slab', 'brick');
  geometry.solid(54, 47, 59, 53, 9, 'slab', 'brick');
  geometry.solid(60, 47, 61, 53, 12, 'slab', 'brick');
  geometry.ramp(51, 46, 53, 53, 5, 7, 'n', 'slab', 'brick');
  geometry.solid(50, 46, 50, 53, 7.5, 'cope', 'brick');
  // the gap between the house and the gatehouse is walled up: out of the back yard only through its barred door. Lower than the roofs, so that between them stays a gap to leap
  geometry.solid(48, 58, 49, 61, 4.3, 'cope', 'brick');
  // the curb of the well in the court, low enough to step onto
  geometry.solid(25, 60, 28, 63, 2.4, 'cope', 'brick');

  // =================================================================== 3. hub: plaza, pass, wall-walk, causeway
  geometry.solid(60, 62, 88, 80, -3, 'rock', 'cliff');
  geometry.box(60, 62, 88, 80, -3, 0, 'slab', 'brick');
  geometry.carve(65, 62, 67, 64, -0.4, 0.01, 'metal');
  geometry.solid(89, 62, 99, 80, 4, 'grass', 'cliff');
  geometry.solid(54, 62, 59, 65, 5, 'slab', 'brick');
  geometry.carve(54, 66, 59, 69, -2, 2.05, 'slab', 'brick');
  geometry.ramp(54, 66, 59, 69, 0, 2, 'w', 'slab', 'brick');
  geometry.solid(58, 70, 59, 72, 2.4, 'cope', 'brick');
  geometry.ramp(55, 66, 57, 69, 5, 6.333, 's', 'slab', 'brick', 4.3);
  geometry.solid(54, 70, 54, 70, 2.6, 'cope', 'brick');
  geometry.solid(54, 71, 54, 72, -12, 'sand', 'cliff');
  geometry.ramp(55, 70, 57, 72, 6.333, 7.333, 's', 'slab', 'brick');
  geometry.ramp(55, 73, 57, 74, 7.333, 8, 's', 'slab', 'brick', 6.4);
  geometry.box(27, 73, 59, 75, -1, 0, 'slab', 'brick');
  for (const x of [30, 41, 51]) geometry.box(x, 74, x + 1, 74, -12, -1, 'slab', 'brick');
  geometry.solid(17, 71, 26, 77, 0, 'slab', 'cliff');
  geometry.solid(12, 71, 16, 79, 5, 'grass', 'cliff');
  geometry.solid(35, 76, 39, 79, -4, 'rock', 'cliff');
  geometry.box(37, 75, 39, 75, -12, -1, 'slab', 'brick');
  geometry.solid(82, 74, 86, 78, 4, 'roof', 'plaster');
  geometry.solid(86, 81, 89, 83, -4, 'grass', 'cliff');
  geometry.carve(87, 74, 92, 80, -4, 4.3, 'grass', 'cliff');
  geometry.carve(87, 70, 92, 73, -2.6, 4.3, 'grass', 'cliff');
  geometry.box(86, 70, 86, 73, 0, 0.9, 'cope', 'brick');
  geometry.box(86, 79, 86, 80, 0, 0.9, 'cope', 'brick');
  /* the lane ends at a wall */ level.split = { minX: 87, minY: 70, maxX: 93, maxY: 81 };
  level.soft = [
    { minX: 87, minY: 74, maxX: 93, maxY: 81, z: -4 },
    { minX: 87, minY: 70, maxX: 93, maxY: 74, z: -2.6 },
    { minX: 86, minY: 81, maxX: 90, maxY: 84, z: -4 },
    { minX: 90, minY: 81, maxX: 97, maxY: 88, z: -12.3 } /* the basin under the fall */,
  ];
  // the falling water has dug itself a basin, deep enough to stand in it up to the chest: that is why nobody is hurt who leaps into it
  geometry.carve(90, 82, 96, 85, -12.3, -11.9, 'rock', 'cliff');
  geometry.carve(91, 81, 95, 86, -12.3, -11.9, 'rock', 'cliff');
  geometry.carve(91, 82, 95, 84, -12.6, -12.2, 'rock', 'cliff');
  geometry.carve(92, 85, 94, 85, -12.6, -12.2, 'rock', 'cliff');
  // what is left of the pier when the river stood high: broken piles. Who falls among them is run through, unless his life has grown
  level.deadly = [
    { minX: 14, minY: 78, maxX: 29, maxY: 100, z: -12, height: 0, damage: 100 },
    {
      minX: 24,
      minY: 61,
      maxX: 30,
      maxY: 66,
      z: -12,
      height: 12,
      damage: 999,
    } /* the well: no life is long enough for that */,
  ];
  /* the split: overgrown so thick that nobody comes to harm who leaps down from the bridge */ geometry.solid(
    93,
    69,
    93,
    75,
    6.2,
    'grass',
    'cliff',
  );
  geometry.solid(93, 79, 93, 80, 6.2, 'grass', 'cliff');
  geometry.solid(94, 80, 99, 80, 5, 'grass', 'cliff'); // the bank ends in a dike: down from it only to the plaza
  geometry.carve(93, 80, 94, 80, -6, -2.8, 'rock');
  geometry.solid(
    89,
    69,
    92,
    69,
    6.2,
    'grass',
    'cliff',
  ); /* a ridge along the bank: who leaps askew does not come down on the meadow, but where everybody else does */

  // a niche in the rock below the plaza; the ground in front of it has fallen in
  geometry.carve(75, 78, 77, 80, -12, -8.2, 'rock', 'cliff');
  geometry.paint(75, 81, 77, 81, -12, 'rock', 'cliff');
  geometry.clear(73, 81, 74, 83);
  geometry.clear(78, 81, 79, 83);
  geometry.clear(75, 82, 75, 83);
  geometry.clear(77, 82, 77, 83);
  geometry.clear(76, 83, 76, 83);
  geometry.paint(
    76,
    82,
    76,
    82,
    -12,
    'rock',
    'cliff',
  ); /* one stump is left, and what grows on it throws you back up: from the plaza's edge you get in */

  // =================================================================== 4. aqueduct (deck y75-79, rails on the outer rows)
  geometry.box(50, 75, 99, 79, 7, 8, 'slab', 'brick');
  geometry.box(50, 75, 99, 75, 7, 8.55, 'cope', 'brick');
  geometry.box(50, 79, 99, 79, 7, 8.55, 'cope', 'brick');
  geometry.carve(55, 75, 57, 75, 8, 9);
  geometry.carve(87, 75, 91, 79, 7, 9);
  /* five wide: a dash carries three and a half, and he still gets hold of an edge at four */ for (const [x, y] of [
    [50, 75],
    [50, 79],
    [51, 79],
  ])
    geometry.carve(x, y, x, y, 7, 9);
  for (const [fromX, toX, y] of [
    [69, 72, 75],
    [76, 77, 79],
    [80, 81, 75],
    [95, 97, 75],
    [61, 62, 79],
  ])
    geometry.carve(fromX, y, toX, y, 8, 9); // broken rails
  for (const x of [50, 62, 70, 78, 93, 98])
    geometry.box(x, 76, x + 1, 78, x < 60 ? -12 : x > 88 ? 4 : 0, 7, 'slab', 'brick');
  for (const [x, y] of [
    [66, 78],
    [73, 76],
    [80, 78],
    [98, 78],
  ])
    geometry.box(x, y, x, y, 8, 9.6, 'cope', 'brick'); // cover
  // =================================================================== 5. sluice tower and the scaffold cliff
  geometry.solid(100, 62, 113, 80, 8, 'metal', 'metalf');
  geometry.solid(100, 62, 113, 67, 12, 'metal', 'metalf');
  geometry.solid(106, 68, 111, 73, 10.5, 'metal', 'metalf');
  geometry.ramp(102, 71, 105, 72, 8, 10.5, 'e', 'metal', 'metalf');
  geometry.solid(114, 66, 130, 80, 6, 'grass', 'cliff');
  geometry.solid(100, 74, 100, 74, 9, 'metal', 'metalf');
  geometry.solid(100, 80, 108, 80, 8.55, 'metal', 'metalf');
  geometry.box(109, 81, 116, 83, 7.6, 8, 'planky', 'woodf');
  geometry.ramp(117, 81, 122, 82, 5, 8, 'w', 'planky', 'woodf', 0, 0.5);
  geometry.box(123, 81, 127, 84, 4.6, 5, 'planky', 'woodf');
  geometry.ramp(117, 83, 122, 84, 2, 5, 'e', 'planky', 'woodf', 0, 0.5);
  geometry.box(103, 81, 116, 87, 1.5, 2, 'planky', 'woodf');
  geometry.carve(107, 85, 109, 87, 1.5, 2); // deck A
  geometry.box(110, 81, 123, 89, -4.5, -4, 'planky', 'woodf');
  geometry.box(97, 81, 104, 89, -4.5, -4, 'planky', 'woodf'); // deck B east / west
  // the posts under the decks, from the boards down to what they stand on
  for (const [x, y, topZ, bottomZ] of [
    [103, 87, 1.5, -4],
    [116, 87, 1.5, -4],
    [103, 83, 1.5, -4],
    [110, 89, -4.5, -12],
    [123, 89, -4.5, -12],
    [97, 89, -4.5, -12],
    [104, 89, -4.5, -12],
    [127, 84, 4.6, -12],
    [14.6, 84.4, -6.4, -12],
    [17.3, 84.4, -6.4, -12],
    [14.6, 87.9, -6.4, -12],
    [17.3, 87.9, -6.4, -12],
  ])
    for (let z = topZ; z > bottomZ; z -= 5)
      level.props.push({ name: 'mast', x: x + 0.5, y: y + 0.9, z, down: Math.min(5, z - bottomZ) });
  // the upper deck stands on the lower one: one walks around its posts
  for (const [x, y] of [
    [103.5, 87.9],
    [116.5, 87.9],
    [103.5, 83.9],
  ])
    level.solids.push({ x, y, z: -4, radius: 0.2, height: 5 });
  // pump room behind the cliff
  geometry.region('pump', { solid: 1 });
  geometry.room('pump', 100, 72, 121, 79, -4, -0.6, 'metal', 'metalf');
  geometry.box(107, 76, 108, 79, -4, -2.5, 'metal', 'metalf');
  geometry.box(
    109,
    72,
    109,
    73,
    -4,
    -2.5,
    'metal',
    'metalf',
  ); /* breast-high, so that the way round it is seen from either side */
  for (const [fromX, toX] of [
    [120, 121],
    [101, 102],
  ]) {
    geometry.carve(fromX, 80, toX, 80, -4, -1.2, 'metal');
    geometry.addCells('pump', fromX, 80, toX, 80, -1.2, -4);
  }
  // cave behind the waterfall, inner room behind a cracked wall
  geometry.region('fallcave', { solid: 1 });
  geometry.room('fallcave', 93, 74, 97, 79, -6, -2.6, 'rock', 'cave');
  geometry.carve(93, 80, 94, 80, -6, -2.8, 'rock');
  geometry.addCells('fallcave', 93, 80, 94, 80, -2.8, -6);
  geometry.room('fallcave', 93, 72, 93, 73, -6, -3.4, 'rock', 'cave');
  geometry.room('fallcave', 90, 66, 96, 71, -6, -3.1, 'intile', 'inwall');
  geometry.room('fallcave', 84, 66, 89, 66, -6, -3.4, 'rock', 'cave'); // the last one is a window in the well shaft
  // the little shrine beside the lantern is hollow: its cellar leads to the cave behind the waterfall
  geometry.room('fallcave', 85, 76, 92, 76, -6, -4.1, 'rock', 'cave');
  /* passes under the split */ geometry.region('shrine', { solid: 1 });
  geometry.room('shrine', 83, 75, 85, 77, 0, 3.2, 'planky', 'inwall');
  geometry.carve(84, 78, 85, 78, 0, 2.6, 'slab');
  geometry.addCells('shrine', 84, 78, 85, 78, 2.6, 0);
  geometry.carve(84, 76, 84, 77, -6, 0.1, 'rock');
  geometry.addCells('fallcave', 84, 76, 84, 77, 0.6, -6);

  // =================================================================== 6. under the town: caves
  geometry.region('cave', { pillars: 1 });
  const caveRoom = (
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    floor: number,
    ceiling: number,
    floorTile = 'dirt',
  ) => geometry.room('cave', minX, minY, maxX, maxY, floor, ceiling, floorTile, 'cave');
  caveRoom(43, 62, 51, 69, -12, -8);
  geometry.carve(45, 70, 47, 70, -12, -8.6, 'dirt');
  geometry.addCells('cave', 45, 70, 47, 70, -8.6, -12);
  geometry.box(43, 62, 44, 63, -12, -8, 'dirt', 'cave');
  geometry.box(50, 68, 51, 69, -12, -8, 'dirt', 'cave');
  // the way the water of the river once took through the rock, to the well of the town. River and well have run dry, and one can walk in it
  caveRoom(40, 65, 42, 68, -12, -8.6);
  caveRoom(36, 64, 39, 67, -12, -9.2);
  caveRoom(33, 62, 35, 65, -12, -8.8);
  caveRoom(30, 63, 32, 65, -12, -9.2);
  caveRoom(24, 61, 29, 65, -12, -8.4);
  geometry.box(24, 61, 24, 61, -12, -8.4, 'dirt', 'cave');
  geometry.box(29, 61, 29, 61, -12, -8.4, 'dirt', 'cave');
  // the shaft, fourteen deep. Nobody survives the leap: the way in is from below
  geometry.carve(26, 61, 27, 62, -12, 2.6, 'slab', 'brick');
  geometry.addCells('cave', 26, 61, 27, 62, -0.4, -12);
  for (const [i, cell] of geometry.regionByName.cave.cells) if (i % width < 43) cell.solid = 1; // nothing of the rooms below, among the graves
  caveRoom(52, 63, 57, 66, -12, -8.6);
  caveRoom(56, 59, 63, 69, -12, -6.4);
  geometry.box(59, 64, 60, 65, -12, -6.4, 'dirt', 'cave');
  geometry.box(56, 67, 57, 69, -12, -6.4, 'dirt', 'cave');
  caveRoom(64, 58, 76, 71, -12, -4.2, 'slab');
  geometry.box(64, 58, 76, 60, -12, -8, 'slab', 'brick');
  geometry.ramp(58, 59, 63, 60, -12, -8, 'e', 'slab', 'brick');
  geometry.box(64, 61, 64, 64, -12, -6.4, 'slab', 'cave');
  geometry.box(64, 68, 64, 71, -12, -4.2, 'slab', 'cave');
  caveRoom(77, 62, 78, 64, -12, -8.6, 'slab');
  caveRoom(79, 61, 87, 71, -12, -7.6, 'slab');
  geometry.box(79, 61, 80, 61, -12, -7.6, 'slab', 'cave');
  geometry.box(86, 69, 87, 71, -12, -7.6, 'slab', 'cave');
  geometry.carve(81, 65, 83, 67, -7.6, 0.1);
  geometry.addCells('cave', 81, 65, 83, 67, -0.4, -12); // the well shaft
  geometry.addCells('cave', 81, 65, 83, 67, -0.3, -12);
  caveRoom(82, 56, 83, 60, -12, -6.4, 'slab');
  geometry.ramp(82, 55, 83, 60, -12, -9, 'n', 'slab', 'brick');

  // =================================================================== 7. cistern and great stair
  geometry.region('cist');
  const cisternRoom = (
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    floor: number,
    ceiling: number,
    floorTile = 'intile',
    wallTile = 'brick',
  ) => geometry.room('cist', minX, minY, maxX, maxY, floor, ceiling, floorTile, wallTile);
  cisternRoom(64, 36, 96, 54, -15, -4.6, 'slab');
  cisternRoom(82, 55, 83, 55, -9.4, -6, 'slab');
  geometry.ramp(82, 55, 83, 60, -12, -9, 'n', 'slab', 'brick');
  const walkway = (minX: number, minY: number, maxX: number, maxY: number) =>
    geometry.box(minX, minY, maxX, maxY, -9.6, -9, 'grate', 'metalf');
  walkway(64, 52, 85, 54);
  walkway(64, 38, 66, 51);
  walkway(64, 36, 70, 38);
  walkway(67, 44, 77, 46);
  walkway(80, 44, 96, 46);
  walkway(94, 36, 96, 47);
  walkway(87, 49, 91, 51);
  walkway(89, 47, 89, 48);
  for (const [x, y] of [
    [70, 48],
    [80, 48],
    [86, 40],
    [72, 40],
    [92, 52],
  ])
    geometry.box(x, y, x + 1, y + 1, -15, -4.6, 'slab', 'brick');
  geometry.ramp(67, 49, 69, 50, -10.5, -9, 'w', 'slab', 'brick');
  geometry.ramp(70, 50, 79, 51, -15, -10.5, 'w', 'slab', 'brick');
  geometry.box(67, 51, 69, 51, -15, -10.5, 'slab', 'brick');
  geometry.ramp(67, 50, 69, 51, -10.5, -9, 'w', 'slab', 'brick');
  geometry.region('throat');
  geometry.room('throat', 79, 35, 80, 35, -15, -13.2, 'slab', 'brick');
  geometry.room('throat', 77, 31, 82, 34, -15, -12, 'intile', 'inwall'); // throat of the face
  geometry.region('shaft', { deep: 1 });
  /* the room reaches down under the upper flight */ const shaftRoom = (
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    floor: number,
    ceiling: number,
    floorTile = 'slab',
    wallTile = 'brick',
  ) => geometry.room('shaft', minX, minY, maxX, maxY, floor, ceiling, floorTile, wallTile);
  shaftRoom(90, 35, 91, 35, -15, -12.2);
  shaftRoom(86, 24, 103, 34, -15, 4);
  geometry.box(86, 24, 88, 34, -15, 0, 'slab', 'brick');
  geometry.box(101, 24, 103, 31, -15, -8.2, 'slab', 'brick');
  geometry.ramp(91, 27, 100, 29, -15, -8.2, 'e', 'slab', 'brick', -15); // two tiles of floor lie before the first step, and the flight is solid stone
  geometry.ramp(89, 24, 100, 26, 0, -8.2, 'e', 'slab', 'brick', 0, 1.2);
  shaftRoom(94, 23, 95, 23, -3.76, -0.4);
  geometry.addCells('shaft', 94, 23, 95, 23, 4, -3.76);
  shaftRoom(86, 33, 88, 43, 0, 3.6, 'slab', 'inwall');
  for (const [i, cell] of geometry.regionByName.shaft.cells) if (i % width < 89 && i / width > 35) cell.solid = 1; // nothing of the cistern below this corridor

  // =================================================================== 8. the tower
  geometry.region('f1', { solid: 1 });
  geometry.region('f2', { floor: 6, last: 59 });
  geometry.region('f3', { floor: 12, last: 59 });
  const towerRoom = (
    region: string,
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    floor: number,
    ceiling: number,
    floorTile = 'intile',
  ) => geometry.room(region, minX, minY, maxX, maxY, floor, ceiling, floorTile, 'inwall');
  towerRoom('f1', 64, 40, 84, 59, 0, 5.4);
  towerRoom('f1', 85, 41, 85, 42, 0, 3.2);
  geometry.addCells('shaft', 85, 41, 85, 42, 3.2, 0);
  for (const y of [41, 42]) geometry.regionByName.shaft.cells.get(y * width + 85)!.solid = 1; // the way out of the stairwell is seen from inside it
  geometry.carve(72, 60, 76, 61, 0, 5, 'slab', 'brick');
  geometry.addCells('f1', 72, 60, 76, 61, 5, 0);
  towerRoom('f2', 64, 40, 84, 59, 6, 11.4);
  towerRoom('f3', 64, 40, 84, 59, 12, 17.2);
  geometry.carve(64, 45, 66, 56, 0, 6.05);
  geometry.ramp(64, 45, 66, 56, 0, 6, 'n', 'slab', 'brick', 0);
  geometry.carve(70, 46, 79, 55, 5.4, 6);
  geometry.carve(81, 56, 83, 58, 5.4, 6);
  geometry.box(79, 51, 79, 59, 0, 5.4, 'intile', 'inwall'); // barred cell in the lobby
  geometry.box(80, 40, 81, 45, 6, 8.4, 'slab', 'brick');
  geometry.carve(82, 43, 84, 54, 11.4, 12.05);
  geometry.ramp(82, 43, 84, 54, 6, 12, 'n', 'slab', 'brick', 5.4);
  geometry.box(82, 40, 84, 42, 6, 11.4, 'slab', 'brick');
  for (const [minX, minY, maxX, maxY] of [
    [67, 40, 79, 43],
    [67, 44, 68, 48],
    [67, 50, 68, 55],
    [81, 46, 81, 55],
    [64, 54, 65, 55],
    [69, 56, 76, 56],
    [78, 56, 84, 56],
  ])
    geometry.carve(minX, minY, maxX, maxY, 11.4, 12); // open floor of the bell loft
  geometry.box(76, 42, 77, 43, 11.4, 12, 'plankx', 'woodf');
  geometry.box(78, 42, 81, 42, 11.4, 12, 'planky', 'woodf');
  geometry.carve(80, 43, 81, 45, 11.4, 12);
  geometry.carve(62, 49, 63, 50, 12, 15, 'slab', 'brick');
  geometry.addCells('f3', 62, 49, 63, 50, 15, 12);
  geometry.carve(68, 60, 69, 61, 12, 15, 'slab', 'brick');
  geometry.addCells('f3', 68, 60, 69, 61, 15, 12);
  // outside: sill of the secret, high balcony and the last stair on the tower's face
  geometry.box(68, 62, 69, 62, 5.4, 6, 'slab', 'brick');
  geometry.box(68, 62, 70, 64, 11.2, 12, 'slab', 'brick');
  geometry.ramp(71, 62, 82, 63, 12, 18, 'e', 'slab', 'brick', 0, 0.9);
  geometry.box(83, 62, 85, 63, 17.1, 18, 'slab', 'brick');
  // roof
  geometry.box(62, 57, 86, 57, 18, 19.4, 'cope', 'brick');
  geometry.carve(73, 57, 75, 57, 18, 20);
  geometry.box(62, 34, 86, 34, 18, 19, 'cope', 'brick');
  geometry.box(62, 35, 62, 56, 18, 18.7, 'cope', 'brick');
  geometry.box(86, 35, 86, 56, 18, 18.7, 'cope', 'brick');
  geometry.box(73, 44, 75, 46, 18, 20.6, 'slab', 'brick');

  // =================================================================== 9. under the gorge: where the lanterns that went out were thrown
  // the paved road from the cave goes on over the river and ends at the brink. The ladder there is three too short: who lets go has to find another way home
  geometry.solid(43, 99, 50, 103, -20, 'rock', 'cliff');
  geometry.solid(41, 99, 52, 101, -20, 'rock', 'cliff');
  geometry.region('grave', { solid: 1, pillars: 1 });
  const graveRoom = (
      minX: number,
      minY: number,
      maxX: number,
      maxY: number,
      ceiling: number,
      floorTile = 'dirt',
      wallTile = 'cave',
    ) => geometry.room('grave', minX, minY, maxX, maxY, -20, ceiling, floorTile, wallTile),
    graveWall = (minX: number, minY: number, maxX: number, maxY: number, top: number, sideTile = 'cave') =>
      geometry.box(minX, minY, maxX, maxY, -20, top, 'dirt', sideTile);
  graveRoom(46, 94, 47, 98, -17);
  graveRoom(42, 85, 51, 93, -15.6);
  graveRoom(46, 82, 47, 84, -17);
  graveWall(42, 85, 42, 85, -15.6);
  graveWall(51, 85, 51, 87, -15.6);
  graveWall(42, 92, 43, 93, -15.6);
  graveWall(50, 93, 51, 93, -15.6);
  graveRoom(34, 67, 57, 81, -14.6);
  graveWall(34, 67, 36, 68, -14.6);
  graveWall(34, 69, 34, 70, -14.6);
  graveWall(55, 67, 57, 68, -14.6);
  graveWall(57, 69, 57, 70, -14.6);
  graveWall(34, 80, 37, 81, -14.6);
  graveWall(34, 78, 34, 79, -14.6);
  graveWall(56, 79, 57, 81, -14.6);
  graveWall(53, 81, 55, 81, -14.6); // the graves
  graveRoom(32, 72, 33, 74, -17);
  graveRoom(23, 68, 31, 76, -15.4, 'intile', 'inwall');
  geometry.box(26, 68, 28, 69, -20, -19.2, 'slab', 'brick');
  geometry.ramp(26, 70, 28, 71, -20, -19.2, 'n', 'slab', 'brick'); // the room of the mirror
  graveRoom(24, 63, 25, 67, -17, 'slab', 'inwall');
  graveRoom(24, 60, 37, 62, -17, 'slab', 'inwall');
  graveRoom(38, 60, 40, 62, 1.5, 'slab', 'cave'); // a straight passage, and a shaft of twenty-two
  digOldGraves(geometry, level);
  digTunnels(geometry);
  // the lit house in the first street, and the hatch in its floor
  geometry.region('house', { solid: 1, floor: 2, last: 63 });
  geometry.room('house', 37, 59, 46, 63, 2, 4.6, 'planky', 'inwall');
  geometry.carve(39, 60, 39, 60, 1.4, 2.05);
  geometry.carve(42, 64, 43, 64, 2, 4.6, 'planky');
  geometry.addCells('house', 42, 64, 43, 64, 4.6, 2);

  for (const [minX, maxX, minY, ridgeY, maxY, z] of [
    [21, 33, 48, 51, 57, 5],
    [36, 47, 58, 60, 64, 5],
    [82, 86, 74, 75, 78, 4],
  ]) {
    geometry.paint(minX, minY, maxX, ridgeY - 1, z, 'roofn');
    for (let x = minX; x <= maxX; x++) {
      addFloorDecal('ridge', x, ridgeY - 0.34, z);
      addWallDecal('eave', x, maxY + 1, z);
    }
    addFloorDecal('ridgecap', minX, ridgeY - 0.5, z);
    addFloorDecal('ridgecap', maxX + 0.3, ridgeY - 0.5, z);
  }
  geometry.paint(63, 35, 85, 56, 18, 'arenaf');
  for (let y = 76; y < 91; y++)
    for (let x = 45; x < 48; x++) if (hash(x, y, 4) > (y > 86 ? 0.45 : 0.1)) geometry.paint(x, y, x, y, -12, 'slab'); // a paved way leads from the river to the mouth of the cave: whoever walks along the bank crosses it
  for (let y = 97; y < 99; y++)
    for (let x = 45; x < 48; x++) if (hash(x, y, 4) > 0.2) geometry.paint(x, y, x, y, -12, 'slab');
  const pave = (minX: number, minY: number, maxX: number, maxY: number, gaps = 0.22) =>
    geometry.each(minX, minY, maxX, maxY, (x, y) => {
      if (hash(x, y, 6) > gaps) geometry.paint(x, y, x, y, -20, 'slab');
    });
  pave(46, 82, 47, 100, 0.12);
  pave(46, 73, 47, 81);
  pave(32, 72, 45, 74, 0.3); // the same road, down there
  levelContent(level, {
    geometry,
    random,
    addFloorDecal,
    addWallDecal,
    addProp,
    addObject,
    addFoe,
    addItem,
    addLight,
    AMBER,
    CYAN,
    BLUE,
  });
  geometry.finish();
  for (const cell of geometry.regionByName.house.cells.values()) cell.floor = cell.groundFloor = 2; // the hatch counts as floor, or the wall in front of it would be cut away down to the bottom of the shaft
  return level;
};
