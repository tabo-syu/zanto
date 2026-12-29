// Everything that stands in the stage: mechanisms, enemies, items, lights, dressing.
import { clamp } from '../math/numbers';
import { hash, Random } from '../math/random';
import { PLACES } from './places';
import { addGrave, furnishOldGraves } from './old_graves';
import { furnishTunnels } from './dug_graves';
import type { Grave } from './old_graves';
import type { Geometry } from './geometry';
import type { Decal, FoeDefinition, FoeType, Item, ItemKind, Level, Light, ObjectDefinition, Prop } from './types';
import type { Vec2, Vec3 } from '../math/vector';

const PI = Math.PI,
  SOUTH = PI / 2,
  NORTH = -PI / 2,
  EAST = 0,
  WEST = PI;

type PutDecal = (name: string, x: number, y: number, z: number, options?: Partial<Decal>) => void;
/** level.ts が渡す、物を置く道具 */
export interface Kit {
  geometry: Geometry;
  random: Random;
  addFloorDecal: PutDecal;
  addWallDecal: PutDecal;
  addProp: (name: string, x: number, y: number, z: number, options?: Partial<Prop>) => void;
  addObject: (object: ObjectDefinition) => void;
  addFoe: (type: FoeType, x: number, y: number, z: number, dir: number, options?: Partial<FoeDefinition>) => void;
  addItem: (kind: ItemKind, x: number, y: number, z: number, options: Partial<Item> & { id: string }) => void;
  addLight: (
    x: number,
    y: number,
    z: number,
    radius: number,
    color: Vec3,
    brightness?: number,
    options?: Partial<Light>,
  ) => void;
  AMBER: Vec3;
  CYAN: Vec3;
  BLUE: Vec3;
}

export const levelContent = (level: Level, kit: Kit) => {
  const { geometry, addFloorDecal, addWallDecal, addProp, addObject, addFoe, addItem, addLight, AMBER, CYAN, BLUE } =
    kit;
  level.spawn = { x: 21.5, y: 74.5, z: 0, dir: EAST };
  level.lamp = { x: 74.5, y: 66.5, z: 0 };

  // ================================================================= mechanisms
  addObject({ type: 'lamp', id: 'lamp', x: 74.5, y: 66.2, z: 0 });
  // S1 ladder
  addObject({ type: 'ladder', id: 's1', x: 60, y: 62, bottomZ: 0, topZ: 5, rolled: 1, groove: 's1' });
  addLight(60.5, 62.9, 3.5, 2.8, CYAN, 0.8);
  // S3 great gate, its lever inside, and the slab that is its counterweight (S4)
  addObject({ type: 'gate', id: 'great', minX: 72, maxX: 76, y: 61, bottomZ: 0, topZ: 5, kind: 'great', flag: 's3' });
  addObject({ type: 'lever', id: 'lv_great', x: 70.5, y: 58.4, z: 0, flag: 's3', actionLabel: '門を開ける' });
  addObject({
    type: 'lift',
    id: 's4',
    minX: 65,
    minY: 62,
    maxX: 67,
    maxY: 64,
    stops: [0.06, 18],
    z: 0.06,
    kind: 'slab',
    flag: 's4',
  });
  addObject({ type: 'lever', id: 'lv_lift', x: 69.6, y: 60.4, z: 18, flag: 's4', actionLabel: '昇降機を動かす' });
  // S2 the well
  addObject({
    type: 'lift',
    id: 'well',
    minX: 81,
    minY: 65,
    maxX: 83,
    maxY: 67,
    stops: [-12, 0],
    z: -12,
    kind: 'well',
    flag: 's2',
  });
  addObject({
    type: 'lid',
    id: 'welllid',
    minX: 81,
    minY: 65,
    maxX: 83,
    maxY: 67,
    z: 0,
    thickness: 0.35,
    kind: 'wood',
    flag: 's2',
  });
  // under the lift: the people of the town shut the way down to the graves
  addObject({
    type: 'lid',
    id: 'gravelid',
    minX: 81,
    minY: 65,
    maxX: 83,
    maxY: 67,
    z: -12.3,
    thickness: 0.35,
    kind: 'stone',
    flag: 'gravelift',
  });
  addObject({ type: 'lever', id: 'lv_well', x: 84.6, y: 63.4, z: -12, flag: 's2', actionLabel: 'レバーを引く' });
  // S5 the dry well: the rope with its bucket is drawn up, and the catch that holds it is at the bottom
  addObject({
    type: 'ladder',
    id: 'wellrope',
    x: 26.5,
    y: 61,
    bottomZ: -12,
    topZ: 2.4,
    hole: 2,
    slice: 1,
    rolled: 1,
    rope: 1,
  });
  addObject({
    type: 'lever',
    id: 'lv_rope',
    x: 26.35,
    y: 61.1,
    z: -12,
    flag: 's5',
    look: 'cleat',
    actionLabel: '縄の留め具を外す',
  });
  // court door, opened from the yard
  addObject({
    type: 'gate',
    id: 'court',
    minX: 34,
    maxX: 35,
    y: 58,
    bottomZ: 2,
    topZ: 4.7,
    kind: 'door',
    flag: 'court',
    from: 'n',
  });
  // the shrine beside the lantern, opened from its cellar; from inside, the open door shows the plaza
  addObject({
    type: 'gate',
    id: 'shrine',
    minX: 84,
    maxX: 85,
    y: 78,
    bottomZ: 0,
    topZ: 2.6,
    kind: 'door',
    flag: 'shrine',
    from: 'n',
  });
  addObject({ type: 'ladder', id: 'lG', x: 84, y: 76, bottomZ: -6, topZ: 0, hole: 2 });
  for (const [minX, minY, maxX, maxY] of [
    [62, 62, 88, 69],
    [62, 70, 86, 73],
    [62, 74, 81, 78],
    [62, 79, 86, 80],
  ])
    geometry.regionByName.shrine.extra.push({
      minX,
      minY,
      maxX,
      maxY,
      flag: 'shrine',
      clip: 5.4,
      reveal: 1,
      z: 0,
    });
  // out of the cave behind the water one sees where one can go
  geometry.regionByName.fallcave.extra.push(
    { minX: 86, minY: 81, maxX: 102, maxY: 92, clip: -3.4, reveal: 1, z: -12 },
    { minX: 98, minY: 80, maxX: 102, maxY: 80, clip: -3.4, reveal: 1, z: -4 }, // the rock behind the deck
  );
  // lobby cell
  addObject({ type: 'gate', id: 'cell', minX: 80, maxX: 84, y: 50, bottomZ: 0, topZ: 5, kind: 'bars', flag: 'cell' });
  addObject({ type: 'lever', id: 'lv_cell', x: 83.6, y: 55.2, z: 0, flag: 'cell', actionLabel: 'レバーを引く' });
  addObject({ type: 'valve', id: 'valve', x: 95.5, y: 37.4, z: -9, flag: 'drain', needs: 'handle' });
  addObject({ type: 'ladder', id: 'lA', x: 113, y: 88, bottomZ: -4, topZ: 2 });
  addObject({ type: 'ladder', id: 'lB', x: 98, y: 90, bottomZ: -12, topZ: -4 });
  addObject({ type: 'ladder', id: 'lF', x: 93, y: 81, bottomZ: -12.3, topZ: -6 });
  addObject({ type: 'ladder', id: 'lC', x: 38, y: 76, bottomZ: -4, topZ: 0 });
  addObject({ type: 'ladder', id: 'lE', x: 18, y: 78, bottomZ: -6, topZ: 0 }); // the ledges below the causeway can be left again: going further down is a decision
  addObject({ type: 'gear', id: 'g1', x: 73.0, y: 48.8, z: 6, radius: 2.7, spinSpeed: 0.85 });
  addObject({ type: 'gear', id: 'g2', x: 76.9, y: 52.7, z: 6, radius: 2.7, spinSpeed: -0.85 });
  addObject({
    type: 'plank',
    id: 'plank',
    minX: 87,
    maxX: 91,
    minY: 76,
    maxY: 78,
    z: 8,
    catchX: 92.4,
    catchY: 77.5,
    flag: 'plank',
  }); // drawn up from the far side. A shot at its catch lets it down: written where one only gets by going round, so that it is a way for those who have been here before
  addObject({ type: 'vine', id: 'v_yard', minX: 40, maxX: 41, y: 45, bottomZ: 2, topZ: 5.2, flag: 'v_yard' });
  addObject({ type: 'vine', id: 'v_face', minX: 79, maxX: 80, y: 35, bottomZ: -15, topZ: -12.4, flag: 'v_face' });
  addObject({ type: 'crackwall', id: 'cw1', minX: 93, maxX: 93, y: 73, bottomZ: -6, topZ: -3.4, flag: 'cw1' });
  addObject({ type: 'bell', id: 'bell', x: 74.5, y: 50, z: 12 });
  addObject({ type: 'bell', id: 'bell0', x: 43.4, y: 41.9, z: 7, fallen: 1 }); // the upper terrace: what a hard blow on a bell does can be learnt here
  // the frame it hangs in stands clear of the ways over the gaps in the floor
  for (const x of [69.4, 79.6]) addProp('bellpost', x, 50.35, 12, { radius: 0.3, height: 4 });
  addProp('bellbeam', 74.5, 50.35, 15.6, { ghost: 1, noShadow: 1 });
  addObject({ type: 'fog', id: 'fog', minX: 73, maxX: 75, y: 57, z: 18 });
  addObject({ type: 'greatlamp', id: 'greatlamp', x: 74.5, y: 47.3, z: 18 });
  // Under the end of the trough, with its top a hand's breadth below. South of the deck (up to y 90), its lowest point three tiles over the ground, clear of
  // the shelf in the east (x 130, z -6). Its radius is 5. The water falls on the left of its top, so the left side goes down
  addObject({ type: 'wheel', x: 125.45, y: 90.6, z: -3.8, spinSpeed: -0.6 });
  for (const [x, y] of [
    [15.8, 42],
    [17.6, 42.2],
    [16.7, 40.8],
  ])
    addObject({ type: 'barrel', x, y, z: 7 });
  addObject({ type: 'roller', id: 'roller', x: 16.9, y: 42.4, z: 7, throwerId: 'kicker' }); // endless burning barrels while their thrower lives

  geometry.regionByName.cave.extra.push({ minX: 80, minY: 50, maxX: 86, maxY: 55, clip: -4.7, reveal: 0.9, z: -9 });
  // from inside the lobby the plaza stays black until the gate has opened
  geometry.regionByName.f1.extra.push({
    minX: 54,
    minY: 62,
    maxX: 92,
    maxY: 82,
    flag: 'gateOpen',
    clip: 5.4,
    reveal: 1,
    z: 0,
  });
  // the end of the great stair: a door in the side wall, and the light of the hall behind it
  geometry.regionByName.shaft.extra.push({ minX: 82, minY: 40, maxX: 84, maxY: 43, clip: 3.2, reveal: 0.8, z: 0 });
  addLight(84.4, 42, 1.5, 5, [1, 0.62, 0.42], 1);
  // when the valve has been turned: the place outside where the great fall came down
  geometry.regionByName.cist.extra.push({
    minX: 87,
    minY: 80,
    maxX: 99,
    maxY: 93,
    flag: 'fallLook',
    clip: 4.2,
    reveal: 1,
    z: -12,
  });

  // ================================================================= enemies
  // causeway and town
  addFoe('soldier', 45, 74.4, 0, EAST, { still: 1, id: 'first' });
  addFoe('soldier', 49.5, 66.8, 2, WEST, {
    patrol: [
      [49.5, 66.8],
      [42, 66.8],
    ],
  });
  addFoe('soldier', 38, 67.2, 2, EAST, { still: 1 });
  addFoe('thrower', 39.5, 64.74, 5, SOUTH, {});
  addFoe('shield', 31, 64.5, 2, EAST, {});
  addFoe('soldier', 23.5, 60.2, 2, SOUTH, { still: 1 });
  addFoe('soldier', 19.4, 51.9, 4.3, WEST, { lurk: 1 });
  addFoe('thrower', 16.6, 40.6, 7, SOUTH, { id: 'kicker', roll: 1, range: 22 });
  addFoe('soldier', 28.6, 52.8, 5, WEST, { still: 1 });
  addFoe('archer', 36, 40.3, 7, WEST, { range: 12 });
  addFoe('soldier', 44, 45.9, 4.2, NORTH, { climb: [44, 44.4, 7], trigger: [42, 37, 47, 45] });
  addFoe('shield', 51.5, 43, 7, WEST, {});
  addFoe('shield', 40, 52, 2, EAST, {});
  addFoe('soldier', 46, 47.2, 2, SOUTH, { lurk: 1 });
  addFoe('soldier', 40.8, 44.1, 2, SOUTH, { camp: 1, trigger: [39.6, 45.4, 42.4, 47.4], after: 'v_yard' });
  addFoe('soldier', 44.6, 64.5, 5, SOUTH, { roof: 1, trigger: [42.4, 65.3, 47, 68.9, 2] });
  addFoe('soldier', 54.5, 51.6, 9, WEST, { roof: 1, trigger: [51.1, 48.4, 53.9, 52.8, 6] });
  addFoe('soldier', 60.4, 60.6, 5, SOUTH, { still: 1 });
  // aqueduct
  addFoe('soldier', 64.5, 77.5, 8, WEST, {
    patrol: [
      [64.5, 77.5],
      [69.5, 77],
    ],
  });
  addFoe('shield', 75.5, 77.5, 8, WEST, {});
  addFoe('soldier', 84.2, 77.5, 8, WEST, { still: 1 });
  addFoe('soldier', 97.6, 77, 8, WEST, { still: 1 });
  addFoe('archer', 106.5, 73.4, 10.5, WEST, { range: 30, big: 1, id: 'sniper' });
  // sluice tower, scaffold, pump room
  // one comes up from below: boards, machine room, boards, ladder, ramp, ramp. The sniper and the man at the bridge have their backs to that way
  addFoe('thrower', 102.4, 84.6, -4, WEST, {});
  addFoe('soldier', 104.5, 74.6, -4, WEST, {});
  addFoe('thrower', 101.8, 73.2, -4, SOUTH, {});
  addFoe('shield', 111, 77, -4, WEST, {});
  addFoe('soldier', 118.9, 81.7, -4, EAST, { camp: 1, trigger: [119.7, 79.6, 122.4, 82.4] });
  addFoe('soldier', 115.6, 85.6, -4, NORTH, { still: 1 });
  addFoe('shield', 112, 84.5, 2, SOUTH, {});
  addFoe('thrower', 104.5, 84.5, 2, EAST, {});
  addFoe('soldier', 125, 82.6, 5, WEST, { still: 1 });
  addFoe('soldier', 115, 82, 8, EAST, { still: 1 });
  addFoe('angler', 118.4, 71.5, 6, SOUTH, { bait: 1 });
  // canyon
  addFoe('angler', 86.6, 90.3, -12, SOUTH, { bait: 1 });
  addFoe('soldier', 82, 85.5, -12, EAST, {});
  addFoe('angler', 72.4, 89.8, -12, SOUTH, { bait: 1 });
  addFoe('angler', 60, 87, -12, EAST, {});
  addFoe('archer', 57.4, 82.8, -12, EAST, { range: 9 });
  addFoe('angler', 28, 88.5, -12, SOUTH, { bait: 1 });
  addFoe('angler', 25, 83, -12, EAST, {});
  // caves
  addFoe('soldier', 49, 69.3, -12, WEST, { camp: 1, trigger: [45, 67.9, 48, 70.3] });
  for (const [x, y, z] of [
    [38.4, 66.4, -10.2],
    [36.8, 66, -9.8],
    [31.6, 64.6, -10.2],
  ])
    addFoe('moth', x, y, z, EAST, {});
  addFoe('soldier', 48, 64, -12, SOUTH, { still: 1 });
  addFoe('soldier', 55, 64.5, -12, WEST, {});
  for (const [x, y] of [
    [58.5, 61.5],
    [60, 62],
    [61.5, 66],
    [62, 67.5],
  ])
    addFoe('moth', x, y, -10, SOUTH, {});
  addFoe('angler', 61.4, 67.2, -12, NORTH, { lurk: 1 });
  addFoe('golem', 70.5, 63.8, -12, SOUTH, { id: 'golem', once: 1 });
  addObject({ type: 'mimic', id: 'mimic', x: 70.5, y: 63.8, z: -12 }); // it offers a rest like the real one
  // cistern
  addFoe('shield', 73.5, 46, -9, WEST, {});
  addFoe('soldier', 76, 53, -9, EAST, {});
  addFoe('soldier', 84.7, 54.4, -9, WEST, { camp: 1, trigger: [82, 52.8, 84, 55.2] });
  for (const [x, y] of [
    [69, 47],
    [71, 43],
    [74, 47],
    [83, 47],
    [90, 43],
  ])
    addFoe('moth', x, y, -7.6, SOUTH, {});
  addFoe('archer', 89.6, 50, -9, WEST, { range: 14 });
  addFoe('soldier', 65, 41, -9, SOUTH, { still: 1 });
  addFoe('soldier', 90, 45, -9, WEST, {});
  addFoe('archer', 95, 40.5, -9, WEST, { range: 11 });
  addFoe('angler', 84, 49, -15, WEST, { after: 'drain' });
  addFoe('angler', 74, 41, -15, EAST, { after: 'drain' });
  addFoe('soldier', 91.7, 37.3, -15, SOUTH, { after: 'drain', still: 1 }); // guards the door that was under water; from the walkway you see him before you jump
  // great stair
  addFoe('soldier', 96, 32.4, -15, WEST, {});
  addFoe('shield', 102.2, 28, -8.2, WEST, {});
  addFoe('thrower', 87.4, 25.4, 0, EAST, { id: 'kicker2', roll: 1, range: 17 });
  addObject({ type: 'roller', id: 'roller2', x: 88.6, y: 25.5, z: 0, throwerId: 'kicker2', dir: 0 });
  addFoe('soldier', 87, 38.5, 0, NORTH, { still: 1 });
  // lobby, gears, loft
  addFoe('watch', 74.5, 52, 0, SOUTH, {
    id: 'watch1',
    once: 1,
    elite: 1,
    patrol: [
      [74.5, 57],
      [74.5, 46.6],
    ],
  });
  /* he walks between the gate and the far wall: who waits at the door meets the others first and him alone */ addFoe(
    'soldier',
    69,
    44,
    0,
    EAST,
    {},
  );
  addFoe('soldier', 84.3, 43.7, 0, NORTH, { camp: 1, trigger: [82.4, 41, 85.2, 43] });
  addFoe('archer', 80.5, 43.5, 0, NORTH, { range: 13 });
  addFoe('shield', 68, 50, 6, NORTH, {});
  addFoe('soldier', 67.5, 44, 6, WEST, { camp: 1, trigger: [64, 43.4, 67, 45.4] });
  addFoe('thrower', 77, 58, 6, NORTH, { range: 12 });
  addFoe('soldier', 72, 57.6, 6, WEST, {});
  addFoe('archer', 78.4, 42.6, 6, WEST, { range: 13 });
  for (const [x, y] of [
    [73, 50],
    [76, 48],
  ])
    addFoe('moth', x, y, 7.6, SOUTH, {});
  addFoe('soldier', 83, 41, 12, SOUTH, {});
  addFoe('watch', 73, 53, 12, NORTH, { id: 'watch2', once: 1, elite: 1 });
  addFoe('archer', 82.6, 58, 12, WEST, { range: 16 });
  addFoe('soldier', 65, 58, 12, NORTH, { still: 1 });
  addFoe('boss', 74.5, 41, 18, SOUTH, { id: 'boss', once: 1 });

  // ================================================================= items
  // four things that can do something new, each with a price. Three vessels. The rest is what happened here (src/stage/memories.ts), and sparks
  addItem('ember', 37.4, 78, -4, { id: 'i_ember', body: 1 }); // somebody from the town who went to look for fire before the hero did, and fell: he never used it
  addItem('flint', 38.5, 47.5, 2, { id: 'i_yard' }); // dry creepers cover a hole in the wall of the same yard
  addItem('mask', 96, 69.7, 4, { id: 'i_mask', after: 'rem_m11' }); // left behind where the people of the town put theirs on
  addItem('handle', 95.7, 77.9, 8, { id: 'i_handle', body: 1 }); // the keeper of the bridge drew it up behind him and stayed there
  addItem('drop', 16.3, 88.4, -6, { id: 'i_body' });
  addItem('drop', 82, 58, 0, { id: 'i_cell' });
  addItem('drop', 69.2, 62.5, 6, { id: 'i_sill' });
  for (const [id, x, y, z, after] of [
    ['m1', 24.4, 55.2, 5],
    ['m2', 30.4, 50.6, 5],
    ['m3', 51.3, 77.3, 8],
    ['m4', 56.7, 50.2, 9],
    ['m5', 133.6, 80.4, -6],
    ['m6', 16.5, 85.2, -6],
    ['m7', 95.5, 38.3, -9],
    ['m8', 89.7, 79.3, -4],
    ['m9', 76.5, 80.2, -12],
    ['m10', 74.4, 55.2, 0, 'dead_watch1'],
    ['m11', 96, 69.3, 4],
    ['m12', 79.9, 33, -15],
    ['m13', 67.6, 66.6, -12, 'dead_golem'],
    ['m14', 74.5, 52.9, 12, 'dead_watch2'],
    ['m15', 72.4, 44, -30.5, 'dead_sexton'],
  ] as const)
    addItem('mem', x, y, z, { id, after });
  // What is left where these things happened, after so many years: stone, iron, clay, thick wood, marks in the ground. Nothing that rots or that the wind can take
  addFloorDecal('scorch', 30.1, 49.9, 5);
  addProp('handlamp', 31.35, 50.8, 5);
  addProp('drum', 57.2, 48.3, 9, { radius: 0.9, height: 2.6 });
  addProp('jar', 132.6, 79.6, -6, { breakable: 1 });
  addProp('barrel', 134.8, 79.2, -6, { breakable: 1 });
  addProp('barrel', 134.2, 78.5, -6, { breakable: 1 });
  addProp('post_fallen', 90.3, 78.6, -4);
  addProp('jar_fallen', 88.6, 79.7, -4);
  addFloorDecal('claws', 74.9, 78.6, -12);
  for (const [x, y, z] of [
    [75.5, 79.5, -12],
    [77.3, 79.2, -12],
    [77.5, 80.4, -12],
    [95.9, 74.8, -6], // on the way she took to it, behind the water
  ])
    addProp('handlamp', x, y, z);
  addFloorDecal('scorch', 76.3, 55.4, 0);
  addFloorDecal('claws', 76.4, 52.8, 0);
  addFloorDecal('sasumata', 68.4, 54.8, 0);
  addLight(76.5, 83.4, -14.4, 3.6, [0.28, 0.5, 0.95], 0.9);
  for (const [id, x, y, z, amount] of [
    ['i_fall', 94.6, 76, -6, 380],
    ['i_pump', 118.6, 73.6, -4, 300],
    ['i_creep', 41, 43.8, 2, 260],
    ['i_ribs', 78.6, 94, -12, 320],
    ['i_boat', 117.2, 96.5, -12, 300],
    ['i_ledge', 88.2, 66.5, -6, 280],
    ['i_cave', 58.7, 68.7, -12, 300],
    ['i_fall2', 93.5, 68.2, -6, 340],
    ['i_well', 24, 91.5, -12, 360],
    ['i_cist', 65, 37, -9, 340],
    ['i_cist2', 95.4, 53, -15, 400],
    ['i_shaft', 102.6, 30.8, -8.2, 320],
    ['i_f2', 65, 41, 6, 400],
    ['i_high', 70.3, 63.2, 12, 460],
    ['i_grave', 56.3, 71.8, -20, 520],
  ] as const)
    addItem('spark', x, y, z, { id, amount });

  // ================================================================= lights and lamps
  const addPost = (x: number, y: number, z: number, isLit = 1) => {
    addProp(isLit ? 'post_on' : 'post', x, y, z, { radius: 0.18, height: 2 });
    if (isLit) addLight(x + 0.4, y + 0.15, z + 1.9, 5.2, AMBER, 0.75, { flicker: 1 });
  };
  // the daughter has lit the way for her father. Where the water stood until the sluice was opened, she could not
  const addAndon = (x: number, y: number, z: number, isLit = 1) => {
    addProp(isLit ? 'andon' : 'andon_off', x, y, z, { radius: 0.25, height: 1 });
    if (isLit) addLight(x, y + 0.1, z + 0.7, 4, AMBER, 0.7, { flicker: 1 });
  };
  addPost(28.4, 73.3, 0);
  addPost(60.6, 76.2, 0);
  addPost(53.4, 65.4, 2);
  addPost(23.4, 67.8, 2);
  addPost(14.6, 42.6, 7);
  addPost(48.6, 37.6, 7);
  addPost(50.6, 61.3, 5);
  [
    [43.2, 73.3, 0],
    [36.4, 65.3, 2],
    [14.6, 58.4, 2],
    [34.4, 38, 7],
    [55.4, 75.6, 8],
    [91.4, 64.6, 4],
    [126.8, 67.2, 6],
    [61.4, 91.7, -12],
    [75.7, 58.8, -8],
    [70.4, 36.7, -9],
    [103.2, 31.4, -8.2],
    [65.3, 45.6, 12],
    [30.4, 75.4, -20],
  ].forEach(([x, y, z], i) =>
    addObject({ type: 'post', id: 't' + (i + 1), x, y, z, flag: 't' + (i + 1), skull: i === 7 }),
  );
  level.postCount = 13;
  for (const [shortcut, x, y] of [
    ['s1', 62, 62.8],
    ['s4', 64.2, 62.8],
    ['s3', 77.4, 62.8],
    ['s2', 84.6, 64.6],
    ['s5', 60.7, 70.4],
  ] as const)
    addObject({ type: 'post', id: 'a_' + shortcut, x, y, z: 0, auto: shortcut });
  addAndon(108.5, 78.4, 8);
  addAndon(122.6, 81.4, 5.2);
  addAndon(105, 82.7, 2);
  addAndon(122.6, 82, -4);
  addAndon(97.7, 82, -4);
  addAndon(110, 74.6, -4);
  addAndon(105.6, 79, -4);
  addLight(121, 80.5, -2.8, 3.5, AMBER, 0.9);
  addAndon(50.6, 62.4 + 0.7, -12);
  addAndon(44.7, 65.2, -12);
  addAndon(34.6, 62.4, -12);
  addAndon(65.4, 60.7, -8);
  addAndon(84.5, 61.3, -12);
  addAndon(83.7, 55.7, -9.35);
  addAndon(64.6, 52.4, -9);
  addAndon(94.4, 46.6, -9);
  addAndon(91.8, 36.5, -15, 0);
  addAndon(89.35, 30.5, -15, 0);
  addAndon(86.4, 40.35, 0);
  addAndon(103.4, 24.6, -8.2);
  addAndon(86.5, 33.4, 0);
  addAndon(67.6, 40.7, 0);
  addAndon(83.6, 44.6, 0);
  addAndon(71.6, 59.3, 0);
  addAndon(67.6, 40.7, 6);
  addAndon(79.6, 57.5 + 1.2, 6);
  addAndon(84.4, 40.6, 12);
  addAndon(64.6, 59.2, 12);
  addAndon(84.4, 62.4, 18);
  addAndon(63, 60.8, 18);
  for (const [x, y, z, name] of [
    [87.7, 87, -12, 'bigmush'],
    [38.3, 83, -12, 'bigmush'],
    [73.2, 84.2, -12, 'bigmush'],
    [76.5, 82.5, -12, 'bigmush'],
    [41.6, 86.4, -12, 'bigmush'],
    [34.2, 86.2, -12, 'bigmush'],
    [88.2, 75.7, -4, 'bigmush'],
    [90.5, 76.9, -4, 'bigmush'],
    [88.4, 77.9, -4, 'bigmush'],
    [90.6, 72.3, -2.6, 'bigmush'],
    [87.7, 71.5, -2.6, 'mush2'],
    [92.3, 74.9, -4, 'mush3'],
    [92.2, 78.7, -4, 'mush1'],
    [51.4, 64.6, -12, 'mush2'],
    [62.8, 61.4, -12, 'mush3'],
    [78.6, 63.8, -12, 'mush2'],
    [55.6, 63.5, -12, 'mush1'],
    [66, 69.6, -12, 'mush1'],
    [97.6, 95, -12, 'mush2'],
    [62, 96, -12, 'mush2'],
    [94.6, 80.5, -6, 'mush3'],
    [93.4, 80.7, -6, 'mush1'],
    [85.6, 66.4, -6, 'mush2'],
    [89.2, 66.6, -6, 'mush1'],
    [38, 92, -12, 'mush2'],
  ] as const) {
    addProp(
      name,
      x,
      y,
      z,
      name === 'bigmush' ? { radius: 0.4, height: 1.4, catchHeight: x === 76.5 || z > -5 ? 13 : 11 } : {},
    );
    if (name === 'bigmush') (level.mushrooms ||= []).push(level.props[level.props.length - 1]);
    addLight(x, y, z + 1.2, name === 'bigmush' ? 5.5 : 3.2, BLUE, name === 'bigmush' ? 0.85 : 0.5);
  }

  // ================================================================= dressing
  const random = new Random(9001);
  // plaza
  addFloorDecal('mural', 74.5 - 7, 66.5 - 4.4, 0);
  addProp('tree1', 63.3, 70.2, 0, { radius: 0.45, height: 3 });
  addFloorDecal('petals1', 61.6, 69.4, 0);
  addProp('statue', 70.3, 63.4, 0, { radius: 0.7, height: 3 });
  addProp('statue', 78.6, 63.4, 0, { radius: 0.7, height: 3 });
  addProp('pedestal', 81.3, 63.4, 0, { radius: 0.7, height: 0.6 });
  addProp('bush', 88, 64.6, 0, { radius: 0.5 });
  addProp('jar', 81.5, 74.6, 0, { breakable: 1 });
  addProp('jar2', 81.4, 75.5, 0, { breakable: 1 });
  // the slab took the oil up to the great lamp
  for (const [x, y, z] of [
    [63.4, 63.3, 0],
    [62.9, 64.3, 0],
    [63.9, 64.2, 0],
    [64.2, 60.6, 18],
    [64.9, 61.2, 18],
  ])
    addProp('barrel', x, y, z, { breakable: 1 });
  for (let x = 61; x < 86; x++)
    if (x !== 76) {
      addProp(x % 5 === 2 ? 'railpost' : 'rail', x, 80.8, 0, { rail: 1 });
      level.solids.push({ x: x + 0.5, y: 80.72, z: 0, radius: 0.36, height: 1 });
    }
  for (const x of [87, 88]) {
    addProp('rail', x, 69.9, 0, { rail: 1 });
    level.solids.push({ x: x + 0.5, y: 69.7, z: 0, radius: 0.36, height: 1 });
  }
  addProp('rubble2', 68, 80, 0);
  addProp('rubble1', 82.8, 80.2, 0);
  // tower face
  addWallDecal('gateframe', 70.5, 62, 6.5);
  addWallDecal('relief', 69, 62, 17.6);
  for (const [z, heightPixels] of [
    [18, 128],
    [10, 128],
    [2, 31],
  ])
    addWallDecal('liftrail', 65, 62, z, { heightPixels });
  for (const x of [65.3, 67.7]) addProp('liftwheel', x, 62.05, 17.7, { noShadow: 1 });
  for (const [x, z] of [
    [62.4, 9.5],
    [84, 9.5],
    [84, 15.2],
  ])
    addWallDecal('winbig', x, 62, z);
  addWallDecal('banner', 78.3, 62, 9.6);
  addWallDecal('banner', 68.9, 62, 10.8);
  addWallDecal('vine2', 62.6, 62, 17.8);
  addWallDecal('vine3', 81, 62, 6.5);
  addWallDecal('vine1', 84.6, 62, 5);
  addWallDecal('pipe', 86, 62, 8);
  addWallDecal('ladder_roll', 60, 62, 5);
  addWallDecal('niche', 79, 62, 4);
  // town houses
  for (const x of [22.4, 30.4]) addWallDecal('win', x, 58, 4.4); // nobody is at home
  addWallDecal('door', 24.6, 58, 4.5);
  addWallDecal('vine1', 21.6, 58, 4.9);
  for (const [x, isLit] of [
    [37.4, 0],
    [40, 1],
    [45.6, 0],
  ])
    addWallDecal(isLit ? 'win_on' : 'win', x, 65, 4.4);
  addLight(40.5, 65.6, 3.6, 3.6, AMBER, 0.5);
  addWallDecal('vine2', 36.2, 65, 4.9);
  // the roof keeps leaves and birds out of the water: it covers the whole mouth. The eaves are high enough to see the bucket under them
  addFloorDecal('wellframe', 25, 60, 2.4);
  for (const x of [25.25, 28.75])
    for (const y of [60.4, 63.7]) addProp('wellpost', x, y, 2.4, { radius: 0.25, height: 3 });
  for (let y = 60; y < 64; y++) addProp('wellrafter', 27, y + 0.4, 5.7, { ghost: 1 });
  addProp('wellpulley', 27, 61.1, 2.8, { ghost: 1, noShadow: 1 });
  addWallDecal('welldark', 26, 61, 2.3);
  addProp('wellroof', 27, 63.95, 6, { ghost: 1, noShadow: 1 });
  for (const [x, y, z, name] of [
    [33, 61, 2, 'crate'],
    [33.2, 62, 2, 'jar'],
    [22.8, 65.8, 2, 'jar'],
    [22.7, 66.9, 2, 'jar2'],
    [47.5, 65.6, 2, 'crate'],
    [46.6, 65.5, 2, 'jar'],
    [52.8, 67.8, 2, 'crate'],
    [45.4, 46.8, 2, 'crate'],
    [46.8, 46.6, 2, 'crate'],
    [47.2, 48.2, 2, 'crate'],
    [36, 53.4, 2, 'jar'],
    [36.8, 53.8, 2, 'jar2'],
    [51.5, 57.3, 5, 'crate'],
    [59.6, 55, 5, 'jar'],
    [60.6, 55.4, 5, 'jar2'],
    [23.6, 38, 7, 'jar2'],
    [22.6, 38.2, 7, 'jar'],
    [47, 37.6, 7, 'jar'],
    [39.6, 38, 7, 'jar'],
    [40.6, 38.3, 7, 'jar2'],
    [17.6, 60, 2, 'jar'],
  ] as const)
    addProp(name, x, y, z, { breakable: 1 });
  addProp('tree1', 44, 56.6, 2.7, { radius: 0.4, height: 3 });
  addProp('tree2', 38.6, 56.8, 2.7, { radius: 0.4, height: 3 });
  addProp('bush', 41.6, 56.8, 2.7, { radius: 0.4 });
  addProp('sign', 53.6, 68.6, 2, { radius: 0.2 });
  addProp('sign', 60.8, 65.9, 0, { flip: 1 });
  addAndon(60.5, 65.5, 0);
  addWallDecal('vine3', 24, 71, 2);
  addWallDecal('vine2', 49, 71, 2);
  addWallDecal('pipe', 41, 71, 1);
  addWallDecal('drip', 33, 71, 1.4);
  addWallDecal('drip', 45, 71, -4);
  addWallDecal('vine1', 53, 71, 1);
  addWallDecal('vine2', 43.4, 71, -5);
  addWallDecal('vine1', 48.2, 71, -6);
  addWallDecal('banner', 37, 46, 6.9);
  addWallDecal('banner', 47, 46, 6.9);
  addWallDecal('vine2', 41.6, 46, 6.9);
  addWallDecal('winbig', 43.4, 46, 5.6);
  addWallDecal('vine1', 21, 43, 6.9);
  addWallDecal('vine3', 55, 54, 8.9);
  addWallDecal('niche', 57.6, 54, 8.2);
  for (const [x, y, z] of [
    [120, 81, -1.15],
    [101, 81, -1.15],
  ]) {
    addWallDecal('noren', x, y + 0.01, z);
    addLight(x + 1, y + 0.3, z - 1.6, 3.4, AMBER, 1.1, { flicker: 1 });
  }
  addWallDecal('rope', 71, 62.02, 6.2);
  for (const [x, y, z] of [
    [34.6, 73.1, 0],
    [35.4, 73.0, 0],
    [36.3, 73.15, 0],
    [21.6, 63.4, 4],
    [58.4, 70.5, 2.4],
  ])
    addProp('jizo', x, y, z, { radius: 0.25, height: 1.1 });
  addProp('string_on', 50.6, 65.1, 4.6, { noShadow: 1 });
  addLight(48.6, 65.5, 4, 3.4, AMBER, 0.45, { flicker: 1 });
  addLight(52, 65.5, 4, 3.4, AMBER, 0.45, { flicker: 1 });
  for (let x = 22; x < 54; x++) addProp(x % 5 === 2 ? 'railpost' : 'rail', x, 69.4, 2.6, { rail: 1 }); // the street ends at a parapet, not at a pavement you cannot step on
  for (let x = 22; x < 54; x += 0.4) level.solids.push({ x, y: 69.36, z: 2.6, radius: 0.36, height: 1 }); // so close that nobody slips through
  for (const y of [47.8, 48.95, 50.1, 51.25, 52.4, 53.6]) addProp('railpost', 54.3, y, 9, { rail: 1 });
  addProp('railpost', 61.6, 61.9, 5, { rail: 1, radius: 0.42, height: 0.9 });
  for (const x of [55.6, 57, 58.4]) addProp('railpost', x, 53.8, 9, { rail: 1 }); // the balcony over the gatehouse is a storey higher than the stairs beside it
  // the long stair: a gate at its foot and one at its head, paper lanterns strung across
  addProp('torii2', 17, 58.7, 2, { ghost: 1 });
  level.solids.push(
    { x: 14.95, y: 58.7, z: 2, radius: 0.26, height: 4 },
    { x: 19.05, y: 58.7, z: 2, radius: 0.26, height: 4 },
  );
  addProp('torii3', 17, 42.95, 7, { ghost: 1 });
  level.solids.push(
    { x: 14.95, y: 42.95, z: 7, radius: 0.26, height: 4 },
    { x: 19.05, y: 42.95, z: 7, radius: 0.26, height: 4 },
  );
  for (const [y, z] of [
    [54.2, 7.0],
    [48.4, 8.9],
  ]) {
    addProp('string_on', 17.2, y, z, { noShadow: 1 });
    addLight(15.4, y + 0.2, z - 1.7, 4.4, AMBER, 0.85, { flicker: 1 });
    addLight(18.8, y + 0.2, z - 1.7, 4.4, AMBER, 0.85, { flicker: 1 });
  }
  // where the drop hides behind the platform itself, there is a railing, and it holds: the causeway, the wooden bridge of the town, the lower ramp of the scaffold
  const block = (x: number, y: number, z: number) => level.solids.push({ x, y, z, radius: 0.36, height: 1 });
  for (let x = 27; x < 55; x++) {
    addProp(x % 5 === 2 ? 'railpost' : 'rail', x, 73.02, 0, { rail: 1 });
    block(x + 0.5, 72.72, 0);
  }
  for (let x = 25; x < 34; x++) {
    addProp('wrail', x, 39.12, 7, { rail: 1 });
    block(x + 0.5, 38.8, 7);
  }
  for (let x = 117; x < 122; x++) {
    addProp('wrail', x, 83.06, 2.25 + (x - 117) * 0.5, { rail: 1 });
    block(x + 0.5, 82.72, 2.25 + (x - 117) * 0.5);
  }
  // the way into the rock behind the lit gate in the gorge
  addProp('maw', 46.5, 71.06, -12, { ghost: 1 });
  // the upper terrace of the town: a bell hung here in a small house of its own, four posts and a roof. The beam broke in the middle and the bell came down
  addFloorDecal('bellbase', 40.45, 39.15, 7);
  addProp('bellpost', 41.4, 40, 7, { ghost: 1 });
  addProp('bellbeam_hanging', 41.4, 40.05, 11.1, { ghost: 1 });
  addProp('bellpost_snapped', 45.7, 40, 7, { ghost: 1 });
  addProp('bellbeam_fallen', 45.7, 40.35, 7.3, { ghost: 1 });
  addFloorDecal('bellroof_fallen', 47.3, 40.3, 7);
  addProp('bellroof_tiles', 51.6, 43.9, 7, { ghost: 1 });
  level.solids.push(
    { x: 41.4, y: 40, z: 7, radius: 0.32, height: 4 },
    { x: 45.7, y: 40, z: 7, radius: 0.32, height: 3 },
  );
  addProp('rubble2', 47.2, 40.6, 7);
  addProp('rubble1', 40.3, 42.8, 7);
  // causeway, start
  // the first gate stands across the road: one walks through under its beams
  const gateX = 32.5,
    gateY = 75.6875;
  addProp('torii_post', gateX, gateY, 0, { radius: 0.3, height: 4 });
  addProp('torii_post', gateX - 1.5, gateY - 2.5, 0, { radius: 0.3, height: 4 });
  for (let i = 0; i < 6; i++) {
    const offsetX = i * 8 - 32, // in pixels, as in the picture
      beamX = gateX + offsetX / 16,
      beamY = gateY + Math.round((offsetX * 5) / 3) / 16;
    // The same place on the screen, but one a quarter further back and lower, the other nearer and higher: the lower beam goes through the posts, the upper one
    // lies on them
    addProp('torii_beam' + i, beamX, beamY - 0.25, -0.25, { ghost: 1, noShadow: 1 });
    addProp('torii_top' + i, beamX, beamY + 0.25, 0.25, { ghost: 1, noShadow: 1 });
  }
  addProp('boat_laid', 20.4, 72.4, 0, { radius: 0.8 });
  for (let x = 27; x < 60; x++)
    if (!(x >= 36 && x <= 38) && !(x >= 55 && x <= 57)) {
      addProp(x % 5 === 2 ? 'railpost' : 'rail', x, 75.8, 0, { rail: 1 });
      block(x + 0.5, 75.72, 0);
    }
  addProp('rubble2', 35.6, 75.4, 0);
  addProp('rubble1', 39.3, 75.6, 0);
  // the old landing stage under the start
  for (const [x, y] of [
    [14.9, 83.4],
    [18.3, 83.5],
    [15.2, 88.7],
  ])
    addProp('moor', x, y, -6, { radius: 0.22 });
  addProp('coil', 18.9, 82.2, -6);
  addProp('crate', 19.3, 80.6, -6, { breakable: 1 });
  // what the last boat had no room for
  for (const [x, y] of [
    [14.7, 80.7],
    [14.8, 82],
    [18.6, 81.4],
    [15.5, 85.6],
    [15.6, 86.8],
  ])
    addProp('crate', x, y, -6, { breakable: 1 });
  addProp('jar', 15.5, 80.6, -6, { breakable: 1 });
  addProp('boat', 18.6, 90.6, -12, { radius: 0.8 });
  // the piles the pier once stood on, broken where it broke off. They show from above why one does not leap down here
  for (const [name, x, y] of [
    ['pile_t', 15.4, 92.2],
    ['pile_t', 18, 92.6],
    ['pile_t', 20.6, 87.4],
    ['pile_m', 15.8, 94.4],
    ['pile_m', 18.6, 94.8],
    ['pile_m', 20.4, 84.6],
    ['pile_m', 23, 86.2],
    ['stakes', 16.8, 91.4],
    ['stakes', 14.6, 90.8],
    ['stakes', 17, 93.6],
    ['stakes', 19.6, 86],
    ['stakes', 20.2, 89],
    ['stakes', 21.4, 91.6],
    ['stakes', 22.2, 88.4],
    ['stakes', 21.8, 84.8],
    ['stakes', 21.2, 81.6],
    ['stakes', 22.8, 79.8],
    ['stakes', 23.4, 83.4],
    ['stakes', 24.6, 81.2],
    ['stakes', 25.4, 85],
    ['pile_m', 26.6, 82.4],
    ['stakes', 27.4, 86.8],
    ['stakes', 25.2, 88.6],
    ['stakes', 27.6, 80],
  ] as const)
    addProp(name, x, y, -12, { radius: name === 'stakes' ? 0.45 : 0.25, height: name === 'pile_t' ? 5 : 1.4 });
  for (let x = 20; x < 27; x++) {
    addWallDecal('tide', x, 78, -5.7);
  }
  for (let x = 14; x < 20; x++) addWallDecal('tide', x, 84, -6.6);
  for (let x = 27; x < 35; x++) addWallDecal('tide', x, 71, -5.7);
  // and in the way of the water to the well
  for (const [minX, maxX, y] of [
    [25, 28, 61],
    [30, 32, 63],
    [33, 35, 62],
    [36, 39, 64],
    [40, 42, 65],
  ])
    for (let x = minX; x <= maxX; x++) addWallDecal('tide', x, y, -9.9);
  // aqueduct: it brought water to the town. The frost broke it, and since then a bridge of wood closes the gap
  for (let x = 50; x < 100; x++)
    if (x < 87 || x > 91)
      addFloorDecal(x === 50 || x === 86 || x === 92 ? 'channel_end' : 'channel', x, 77, 8, { flip: x === 86 ? 0 : 1 });
  for (const x of [64, 72]) addWallDecal('arch', x, 79, 7);
  addWallDecal('vine2', 60, 80, 7.8);
  addWallDecal('vine1', 75, 80, 7.8);
  addWallDecal('vine3', 83, 80, 7.8);
  addWallDecal('vine1', 54, 80, 7.8);
  for (const [x, y] of [
    [60.5, 78.3],
    [68.3, 76.4],
    [85.4, 78.6],
    [93.6, 78.6],
  ])
    addProp('rubble2', x, y, 8);
  addProp('grass2', 74.6, 78.5, 8);
  addProp('grass1', 71, 78.6, 8);
  addProp('jar', 97.6, 76.5, 8, { breakable: 1 });
  addProp('jar', 98.4, 78.3, 8, { breakable: 1 });
  addProp('tablet', 94.4, 76.4, 8, { radius: 0.25 });
  level.texts.push({ x: 94.4, y: 76.4, z: 8, text: '向こう岸に 取り残された者は\n留め具を 射よ', know: 'catch' });
  // shrine
  addWallDecal('win_on', 82.6, 79, 3.4);
  addAndon(83.4, 75.5, 0);
  addProp('jizo', 83.4, 76.7, 0, { radius: 0.25, height: 1.1 });
  addLight(84.5, 77, -2.6, 5, AMBER, 0.7);
  addLight(83, 79.5, 2.6, 3.4, AMBER, 0.5);
  // waterworks
  for (const [x, z] of [
    [101, 7.6],
    [112.4, 7.2],
  ])
    addWallDecal('pipe', x, 81, z);
  addWallDecal('vine2', 114, 81, 5.8);
  addWallDecal('vine3', 128, 81, 5.8);
  addWallDecal('drip', 105, 81, 6);
  addWallDecal('winbig', 104.4, 81, 6.2);
  level.falls.push(
    { x: 94.5, y: 81.12, topZ: 3, bottomZ: -11.7, width: 2.6, gone: 1, mouth: 1 },
    { x: 119, y: 81.1, topZ: 6, bottomZ: -4, width: 1.1 }, // onto the deck
    // onto the wheel: its water has been kept in the cistern since the river sank, and what the cistern could not hold is the great fall
    { x: 129.5, y: 81.12, topZ: 5.1, bottomZ: 2, width: 0.7, mouth: 1, after: 'drain' },
    { x: 124.75, y: 90.75, topZ: 1.85, bottomZ: 0.7, width: 0.6, after: 'drain' }, // from the trough into the buckets of the wheel
    { x: 122.5, y: 90.75, topZ: -7.4, bottomZ: -12, width: 1, after: 'drain' }, // where the buckets tip over
  );
  // where the water comes out of the rock
  addWallDecal('outlet', 93, 81, 3.8);
  addWallDecal('spout', 128.875, 81, 5.7);
  addFloorDecal('trough', 129, 81, 2);
  addFloorDecal('flume', 125, 90, 2);
  addWallDecal('spout', 124.83, 81, -3.2); // the shaft of the wheel goes into the rock
  for (let i = 0; i < 3; i++)
    addProp('wheelstand' + i, 125.45, 89.9, 1.375 - i * 4.5, { down: 4.5, noShadow: 1, ghost: 1 });
  for (const [x, y, z, name] of [
    [111, 82, 8, 'barrel'],
    [126.6, 83.4, 5, 'crate'],
    [125.8, 83.6, 5, 'barrel'],
    [104, 86.3, 2, 'crate'],
    [104.6, 87, 2, 'jar'],
    [121.4, 88.3, -4, 'crate'],
    [120.6, 88.5, -4, 'jar'],
    [111, 88.4, -4, 'barrel'],
    [98, 88.6, -4, 'crate'],
    [120.2, 72.8, -4, 'crate'],
    [121.2, 72.9, -4, 'crate'],
    [120.8, 73.8, -4, 'crate'],
    [107.4, 73, -4, 'jar'],
    [108.2, 72.7, -4, 'jar2'],
    [101, 78.6, -4, 'barrel'],
    [101.1, 77.5, -4, 'barrel'],
    [103.4, 78.8, -4, 'barrel'],
  ] as const)
    addProp(name, x, y, z, { breakable: 1 });
  // the machine room made the oil: the wheel drives the pestles that crush the seed (drawWorks). What was made stood on the shelves
  const [millX, millY, millZ] = PLACES.works.mill;
  addProp('mill', millX, millY, millZ);
  for (let x = millX - 2; x <= millX + 2; x++)
    level.solids.push({ x, y: millY - 0.1, z: millZ, radius: 0.55, height: 3 });
  for (const x of [103.6, 105.8]) {
    addProp('shelf', x, 72.7, -4, { flip: x > 105 ? 1 : 0 });
    for (const side of [-0.5, 0.5]) level.solids.push({ x: x + side, y: 72.5, z: -4, radius: 0.5, height: 2.4 });
  }
  for (const [x, y, name] of [
    [137.2, 79, 'tree3'],
    [138, 88, 'tree3'],
    [137, 97, 'tree3'],
  ] as const)
    addProp(name, x, y, 4);
  addProp('tree2', 133.6, 71.6, 8);
  addProp('tree3', 137.4, 71.2, 8);
  addProp('tree3', 134.8, 68.6, 10);
  for (const [x, y, name] of [
    [132, 78, 'tree2'],
    [131.4, 91.6, 'rubble3'],
    [132.6, 85, 'rubble2'],
    [131.4, 80.4, 'fern'],
  ] as const)
    addProp(name, x, y, -6);
  // canyon bones: a headless giant
  for (let i = 0; i < 7; i++) {
    const x = 66 + i * 3.1;
    addProp('spine', x, 87.4 + Math.sin(i) * 0.3, -12, { radius: 0.5, height: 0.8 });
    addProp('rib', x, 87.7, -12);
    if (i % 2) addProp('rib_r', x + 1.4, 92.6, -12, {});
  }
  addProp('skull', 61.4, 90.2, -12, { radius: 1.7, height: 2.6 });
  // it fell with its arm stretched out. What it carried here was fire
  addFloorDecal('handbones', 54.1, 89.4, -12);
  addProp('giantbowl', 51.9, 91.25, -12);
  for (const x of [50.4, 51.9, 53.4]) level.solids.push({ x, y: 90.3, z: -12, radius: 1.1, height: 2 });
  // whoever went down to look for fire lies beside a light that has gone out
  const addBones = (x: number, y: number, z: number) => {
    addProp('bones', x, y, z);
    addProp('andon_fallen', x + 1.1, y + 0.3, z);
  };
  addBones(64.6, 91.6, -12);
  addBones(88, 93, -12);
  addBones(93, 70, -6);
  // columns on both sides of the road that leads down to the graves
  for (const [x, y, name] of [
    [44.1, 78.4, 'pillar_m'],
    [49, 78.4, 'pillar_s'],
    [44.1, 83.4, 'pillar_s'],
    [49, 83.4, 'pillar_m'],
    [44.1, 96.6, 'pillar_m'],
    [49, 96.6, 'pillar_s'],
  ] as const)
    addProp(name, x, y, -12, { radius: 0.5, height: 2 });
  for (const [x, y] of [
    [107.5, 90.5],
    [96, 86],
    [84.6, 83.4],
    [66.6, 84.6],
    [54.4, 95],
    [50.6, 84],
    [40, 86.4],
    [33, 85],
    [85.4, 96],
  ])
    addProp('rubble3', x, y, -12);
  addProp('boat', 116, 95.5, -12, { radius: 0.8 });
  addProp('torii', 46.5, 75.6, -12, { ghost: 1 });
  level.solids.push(
    { x: 44.7, y: 75.6, z: -12, radius: 0.3, height: 4 },
    { x: 48.3, y: 75.6, z: -12, radius: 0.3, height: 4 },
  );
  addAndon(43.8, 71.7, -12);
  addAndon(49.2, 71.7, -12);
  for (const y of [80.6, 86.2]) for (const x of [44.4, 48.6]) addAndon(x, y, -12);
  addLight(46.5, 69.6, -10.6, 5.5, [1, 0.5, 0.28], 1, { flicker: 0 });
  addAndon(96.9, 90.8, -12);
  addWallDecal('vine3', 63, 81, -0.2);
  addWallDecal('vine2', 71, 81, -0.4);
  addWallDecal('vine3', 80, 81, -0.2);
  // the source of the river, in the rock right under the great lamp: frozen since the lamp grew weak
  addWallDecal('springmouth', 64.5, 81, -3.1);
  level.falls.push({ x: 66.5, y: 81.12, topZ: -4, bottomZ: -11.9, width: 3, mouth: 1, frozen: 1 });
  addWallDecal('pipe', 77, 81, -0.4);
  addWallDecal('niche_dark', 65, 81, -0.4); // to the source below it. Nobody can bring it candles any more
  // caves
  for (const [x, y] of [
    [49.6, 63.4],
    [53.4, 63.4],
    [60.6, 69.4],
    [57, 60.6],
  ])
    addProp('rubble2', x, y, -12);
  addBones(62.4, 63.4, -12);
  addBones(67.4, 70.6, -12);
  addProp('statue', 75.4, 61.6, -12, { radius: 0.6, height: 3 });
  addProp('statue', 66, 61.8, -12, { radius: 0.6, height: 3 });
  addProp('pillar_m', 72.8, 70.6, -12, { radius: 0.5, height: 2.6 });
  addProp('pillar_s', 68.2, 63.6, -12, { radius: 0.5, height: 1.8 });
  addWallDecal('chainv', 0, 81, 0, { skip: 1 });
  // cistern
  addWallDecal('face_giant', 76, 36, -8);
  addLight(76.6, 38, -11.5, 6, [0.45, 0.85, 0.8], 0.85);
  addLight(83.4, 38, -11.5, 6, [0.45, 0.85, 0.8], 0.85);
  addProp('altar', 80, 31.8, -15, { radius: 0.6, height: 1.2 });
  addAndon(78, 32.3, -15, 0);
  addAndon(82, 32.3, -15, 0);
  addWallDecal('pipe', 70, 36, -5);
  addWallDecal('pipe', 87, 36, -5);
  addWallDecal('drip', 72, 36, -5);
  addWallDecal('winbig', 93.2, 36, -5.4);
  addProp('valve', 0, 0, -99);
  // stair shaft, lobby, tower rooms
  addWallDecal('winbig', 92, 24, 2.6);
  addWallDecal('winbig', 97, 24, 2.6);
  addFloorDecal('rug', 73, 42, 0);
  addFloorDecal('rug', 73, 50, 0);
  addWallDecal('winbig', 68, 40, 4.6);
  addWallDecal('winbig', 79, 40, 4.6);
  addWallDecal('relief', 0, 0, -99, { skip: 1 });
  for (const x of [70.4, 78.6]) for (const y of [44.6, 50.4]) addProp('pillar_t', x, y, 0, { radius: 0.55, height: 4 });
  addProp('statue', 71.4, 41, 0, { radius: 0.6, height: 3 });
  addProp('statue', 77.6, 41, 0, { radius: 0.6, height: 3 });
  for (const [x, y, z, name] of [
    [68.6, 58.6, 0, 'crate'],
    [68.4, 42, 6, 'crate'],
    [78.6, 41, 6, 'barrel'],
    [79.6, 41.4, 6, 'crate'],
    [66.4, 58.4, 6, 'jar'],
    [70, 58.6, 6, 'jar2'],
    [79, 48, 12, 'crate'],
    [70, 47, 12, 'jar'],
  ] as const)
    addProp(name, x, y, z, { breakable: 1 });
  addWallDecal('winbig', 74, 40, 16);
  // behind bars, the last of the oil was kept: one drop is left. The shelf stands along the wall
  addProp('shelf_side', 80.75, 54.3, 0, { noShadow: 1 });
  for (const y of [52, 52.7, 53.4, 54]) level.solids.push({ x: 80.7, y, z: 0, radius: 0.45, height: 2.4 });
  addProp('jar_fallen', 82.9, 57.4, 0);
  addProp('jar_fallen', 81, 58.5, 0, { flip: 1 });
  // cloth in the wind: indigo in the town, red on the tower
  level.flagPoles = [
    [37.7, 73.2, 0, 0],
    [27.0, 58.7, 2, 0],
    [61.55, 61.65, 5, 0],
    [63.6, 75.6, 8.55, 0],
    [79.7, 75.6, 8.55, 0],
    [96.5, 75.6, 8.55, 0],
    [34.7, 45.6, 7, 0],
    [62.5, 37.6, 18.7, 1],
    [62.5, 44.6, 18.7, 1],
    [62.5, 51.6, 18.7, 1],
    [86.5, 37.6, 18.7, 1],
    [86.5, 44.6, 18.7, 1],
    [86.5, 51.6, 18.7, 1],
    [71.7, 57.7, 19.4, 1],
    [77.2, 57.7, 19.4, 1],
  ].map(([x, y, z, kind], i) => ({ x, y, z, kind, seed: hash(i, 77) }));
  // roof
  addFloorDecal('arena', 74.5 - 10.5, 45.5 - 9.5, 18);
  for (const [x, y] of [
    [63.6, 36],
    [85.2, 36],
    [63.6, 55.4],
    [85.2, 55.4],
  ])
    addProp('pillar_m', x, y, 18, { radius: 0.5, height: 2.4 });
  // they bore a roof over the great lamp. It came down in the great cold, and the wind got at the fire
  addProp('lamproof_beam', 66.6, 37.2, 18);
  addProp('lamproof_tiles', 65.4, 38.6, 18);
  addProp('lamproof_tiles', 83.6, 37.4, 18, { flip: 1 });
  addProp('lamproof_beam', 82.4, 55, 18, { flip: 1 });
  addProp('bellroof_tiles', 65.4, 54.6, 18);
  // where the bird sits
  addFloorDecal('claws', 63.2, 49.6, 18);
  addFloorDecal('claws', 70.4, 47.6, 18);
  // Trees with blossoms were planted, in the town and on the plaza. What grows wild is green, and the nearer to the tower, the more of it died in the great cold
  const wildTree = (x: number, y: number) =>
    hash(x, y, 8) < 1.1 - Math.hypot(x - level.lamp.x, y - 45) / 45 ? 'tree2' : 'tree3';
  // scenery far north: groves
  for (let i = 0; i < 70; i++) {
    const x = random.between(6, 133),
      y = random.between(10, 48);
    const column = geometry.columnAt(x | 0, y | 0),
      topSpan = column[column.length - 1];
    if (!topSpan || topSpan.topTile !== 'grass' || topSpan.top < 5.5) continue;
    addProp(random.chance(0.2) ? 'bush' : wildTree(x, y), x, y, topSpan.top, { flip: hash(i, 5) < 0.5 });
  }
  for (const [x, y] of [
    [92, 66],
    [98.7, 67.4],
    [98, 64],
    [118, 70],
    [124, 74],
    [128, 69],
    [121, 78],
    [7, 50],
    [9.6, 58],
    [6, 66],
    [16.4, 66],
    [58, 40],
    [56, 44],
    [90, 48],
    [97, 55],
    [101, 40],
    [92, 58],
    [110, 56],
    [122, 60],
    [130, 54],
  ]) {
    const column = geometry.columnAt(x | 0, y | 0),
      topSpan = column[column.length - 1];
    if (topSpan && topSpan.topTile === 'grass')
      addProp(wildTree(x, y), x, y, topSpan.top, {
        radius: 0.4,
        height: 3,
        flip: ((x * 7) | 0) & 1,
      });
  }
  // grass and moss scatter on suitable tops
  for (let y = 8; y < 99; y++)
    for (let x = 5; x < 134; x++)
      for (const span of geometry.columnAt(x, y)) {
        if (span.slopeX || span.slopeY || span.top < -13) continue;
        const roll = hash(x, y, Math.round(span.top) + 50);
        const z = span.top;
        let clear = 1;
        for (const other of geometry.columnAt(x, y))
          if (other !== span && other.bottom < z + 2 && other.top > z + 0.1) clear = 0;
        if (!clear) continue;
        if (span.topTile === 'grass' && roll < 0.5)
          addProp(
            roll < 0.16 ? 'grass2' : roll < 0.3 ? 'grass1' : roll < 0.42 ? 'grass3' : 'fern',
            x + 0.2 + roll,
            y + 0.3 + hash(x, y, 3) * 0.6,
            z,
          );
        else if ((span.topTile === 'slab' || span.topTile === 'street') && z > -1 && roll < 0.045)
          addProp(roll < 0.02 ? 'grass3' : 'grass1', x + 0.5, y + 0.6, z);
        else if (span.topTile === 'sand' && roll < 0.05) addProp(roll < 0.02 ? 'rubble1' : 'reed', x + 0.5, y + 0.5, z);
        const wall = [
          [1, 0],
          [-1, 0],
          [0, -1],
          [1, -1],
          [-1, -1],
        ].some(([i, j]) =>
          geometry.columnAt(x + i, y + j).some((other) => other.bottom < z + 0.5 && other.top > z + 0.45),
        );
        if ((span.topTile === 'slab' || span.topTile === 'street') && hash(x, y, 71) < (wall ? 0.11 : 0.006))
          addFloorDecal('moss' + (1 + ((hash(x, y, 5) * 4) | 0)), x, y, z);
        if (
          (span.topTile === 'slab' || span.topTile === 'intile' || span.topTile === 'street') &&
          hash(x, y, 72) < 0.02
        )
          addFloorDecal('crack' + (1 + ((hash(x, y, 6) * 3) | 0)), x, y, z);
      }
  for (let y = 8; y < 103; y++)
    for (let x = 4; x < 136; x++)
      for (const span of geometry.columnAt(x, y)) {
        if (span.topTile !== 'grass' || span.slopeX || span.slopeY) continue;
        const isOpen = (tileX: number, tileY: number) =>
            !geometry
              .columnAt(tileX, tileY)
              .some((other) => other.bottom < span.top - 0.3 && other.top > span.top - 0.3),
          roll = hash(x, y, 91);
        if (isOpen(x, y + 1)) addWallDecal('lip' + (1 + ((roll * 3) | 0)), x, y + 1, span.top);
        if (isOpen(x - 1, y) && roll < 0.75)
          addProp(roll < 0.4 ? 'grass1' : 'grass3', x + 0.12, y + 0.35 + roll * 0.5, span.top);
        if (isOpen(x + 1, y) && roll > 0.25)
          addProp(roll > 0.6 ? 'grass1' : 'grass3', x + 0.9, y + 0.3 + roll * 0.6, span.top);
      }
  // 落ちても無傷ですむ所には、厚いこけを隙間なく敷く。盛り上がったこけは、置いてある物を隠さない所にだけ置く
  const covered = level.props.filter((prop) => !/^(grass|fern)/.test(prop.name));
  for (const { minX, minY, maxX, maxY, z } of level.soft)
    for (let y = minY; y < maxY; y++)
      for (let x = minX; x < maxX; x++) {
        if (!geometry.columnAt(x, y).some((span) => span.topTile === 'grass' && Math.abs(span.top - z) < 0.1)) continue;
        const roll = hash(x, y, 113);
        addFloorDecal('mossbed' + (1 + ((roll * 3) | 0)), x - 0.3, y - 0.3, z);
        const cushionX = clamp(x + 0.3 + roll * 0.4, minX + 0.65, maxX - 0.65), // 岩棚の端より外へは、はみ出させない
          cushionY = y + 0.3 + hash(x, y, 115) * 0.6,
          hides = covered.some(
            (prop) => Math.abs(prop.x - cushionX) < 1.2 && cushionY > prop.y - 0.2 && cushionY < prop.y + 1,
          );
        if (!hides)
          addProp('cushion' + (1 + ((hash(x, y, 114) * 3) | 0)), cushionX, cushionY, z, {
            flip: hash(x, y, 116) < 0.5,
          });
      }
  level.decals = level.decals.filter((decal) => !decal.skip);

  // ================================================================= water. body ids: 0 river, 2 cistern, 4 the river at the end
  const wetTiles = new Map<number, number>();
  const wet = (x: number, y: number, id: number) => wetTiles.set(y * level.width + x, id);
  // the basin under the fall is dug a little deeper than the rest of the canyon floor
  const isRiverbed = (x: number, y: number) =>
    geometry.columnAt(x, y).some((span) => span.top > -13 && span.top < -11.9);
  for (let x = 14; x < 134; x++) {
    const riverY = level.river(x);
    for (let y = 88; y < 101; y++) if (Math.abs(y + 0.5 - riverY) < 2.2 && isRiverbed(x, y)) wet(x, y, 0);
  }
  for (let y = 81; y < 93; y++)
    for (let x = 86; x < 101; x++)
      if (Math.hypot((x - 93) / 5, (y - 83.5) / 4.4) < 1 || (Math.abs(x - 92.5 - (y - 86) * 0.2) < 1.6 && y > 85))
        if (isRiverbed(x, y)) wet(x, y, wetTiles.get(y * level.width + x) ?? 0);
  // two outflows: the river pours over the brink
  for (const [minX, maxX] of [
    [56, 58],
    [101, 103],
  ]) {
    for (let x = minX; x <= maxX; x++)
      for (let y = Math.floor(level.river(x)); y < level.brink(x); y++) if (isRiverbed(x, y)) wet(x, y, 0);
    level.falls.push({
      x: (minX + maxX + 1) / 2,
      y: level.brink(minX) + 0.1,
      topZ: -11.9,
      bottomZ: -34,
      width: maxX - minX + 0.7,
      void: 1,
    });
  }
  // under the wheel
  for (let y = 89; y < 95; y++) for (let x = 121; x < 125; x++) if (isRiverbed(x, y)) wet(x, y, 0);
  for (let y = 36; y < 55; y++) for (let x = 64; x < 97; x++) wet(x, y, 2);
  for (const x of [90, 91]) wet(x, 35, 2);
  for (const x of [79, 80]) wet(x, 35, 2);
  for (let y = 31; y < 35; y++) for (let x = 77; x < 83; x++) wet(x, y, 2);
  for (const [i, id] of wetTiles) {
    const x = i % level.width,
      y = (i / level.width) | 0;
    const isEdge = (tileX: number, tileY: number) => (wetTiles.get(tileY * level.width + tileX) !== id ? 1 : 0);
    if (id === 2)
      level.waters.push([
        x,
        y,
        id,
        isEdge(x, y - 1) | (isEdge(x + 1, y) << 1) | (isEdge(x, y + 1) << 2) | (isEdge(x - 1, y) << 3),
        1,
        1,
        1,
        1,
      ]);
  }
  level.wet = wetTiles;
  // body 4: the river as it was before the great lamp grew weak. The whole gorge, up to the landing stage
  const { body: fullRiver, height: fullHeight } = PLACES.fullRiver;
  const isFlooded = (x: number, y: number) =>
    y >= 70 && !geometry.columnAt(x, y).some((span) => span.bottom < fullHeight && span.top > fullHeight);
  for (let y = 70; y < level.height; y++)
    for (let x = 0; x < level.width; x++)
      if (isFlooded(x, y)) {
        const edges =
          (isFlooded(x, y - 1) ? 0 : 1) |
          (x + 1 >= level.width || isFlooded(x + 1, y) ? 0 : 2) |
          (y + 1 >= level.height || isFlooded(x, y + 1) ? 0 : 4) |
          (x === 0 || isFlooded(x - 1, y) ? 0 : 8);
        level.waters.push([x, y, fullRiver, edges, 1, 1, 1, 1]);
      }
  // the river keeps a soft field instead of tile edges: 1 in the stream, .5 on the shore line
  const isWet = (x: number, y: number) => {
      const body = wetTiles.get(y * level.width + x);
      return body === 0 || body === 1;
    },
    wetness = (x: number, y: number) =>
      isWet(x, y)
        ? 1
        : isRiverbed(x, y)
          ? 0
          : isWet(x + 1, y) || isWet(x - 1, y) || isWet(x, y + 1) || isWet(x, y - 1)
            ? 0.85
            : 0;
  const cornerCache = new Map<number, number>();
  const cornerWetness = (x: number, y: number) => {
    const index = y * level.width + x;
    const had = cornerCache.get(index);
    if (had !== undefined) return had;
    let total = 0,
      weights = 0;
    for (let j = -2; j < 2; j++)
      for (let i = -2; i < 2; i++) {
        const weight = (i === -1 || i === 0) && (j === -1 || j === 0) ? 2.4 : 1;
        total += wetness(x + i, y + j) * weight;
        weights += weight;
      }
    cornerCache.set(index, total / weights);
    return total / weights;
  };
  for (let y = 78; y < 103; y++)
    for (let x = 14; x < 134; x++) {
      if (!isRiverbed(x, y)) continue;
      const corners = [
        cornerWetness(x, y),
        cornerWetness(x + 1, y),
        cornerWetness(x + 1, y + 1),
        cornerWetness(x, y + 1),
      ];
      if (Math.max(...corners) < 0.3) continue;
      level.waters.push([x, y, wetTiles.get(y * level.width + x) ?? 0, 0, ...corners]);
    }
  level.shore = (x: number, y: number) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      ratioX = x - i,
      ratioY = y - j;
    return isRiverbed(i, j)
      ? (cornerWetness(i, j) * (1 - ratioX) + cornerWetness(i + 1, j) * ratioX) * (1 - ratioY) +
          (cornerWetness(i, j + 1) * (1 - ratioX) + cornerWetness(i + 1, j + 1) * ratioX) * ratioY
      : 0;
  };
  // mud: no dashing
  level.mud = [
    [68.5, 90, 3.6, 1.7],
    [56, 87.8, 2.8, 1.5],
    [44, 91.2, 3.2, 1.6],
    [104.5, 94, 3, 1.5],
    [76.5, 82.625, 6.75, 4, 82],
  ];
  level.mud.forEach((pool, i) => addFloorDecal('mud' + (i + 1), pool[0] - pool[2], pool[1] - pool[3], -12));
  for (const [x, y] of [
    [26.4, 62],
    [28.6, 63.4],
    [27.4, 61.2],
  ])
    level.moths.push({ x, y, z: 2.8 });
  for (const [x, y, z] of [
    [92.6, 82.2, -4.2],
    [94.2, 82.6, -3.6],
    [93.4, 82.9, -5],
  ])
    level.moths.push({ x, y, z });
  for (const [x, y, z] of [
    [66.6, 70.6, 0],
    [67.6, 71.4, 0],
    [69, 69.8, 0],
    [80, 71, 0],
    [38, 60.4, 5],
    [44, 61, 5],
    [30.4, 74.2, 0],
    [31.6, 74.8, 0],
    [57.6, 57, 5],
    [46, 41, 7],
  ])
    level.birds.push({ x, y, z });

  // beams along the holes in the floors of the tower
  const rim = (
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    z: number,
    north = 1,
    east = 1,
    south = 1,
    west = 1,
  ) => {
    for (let x = minX; x <= maxX; x++) {
      if (north) addFloorDecal('beamx', x, minY - 0.3125, z);
      if (south) addFloorDecal('beamx', x, maxY + 1, z);
    }
    for (let y = minY; y <= maxY; y++) {
      if (west) addFloorDecal('beamy', minX - 0.3125, y, z);
      if (east) addFloorDecal('beamy', maxX + 1, y, z);
    }
  };
  rim(67, 44, 68, 48, 12, 0);
  rim(69, 43, 75, 43, 12, 0, 0, 1, 0);
  rim(67, 50, 68, 55, 12);
  rim(64, 54, 65, 55, 12, 1, 0, 1, 0);
  rim(69, 56, 76, 56, 12, 0, 1, 1, 0);
  rim(78, 56, 80, 56, 12, 1, 0, 1, 1);
  rim(81, 46, 81, 55, 12, 0, 0, 0, 1);
  rim(70, 46, 79, 55, 6);
  rim(81, 56, 83, 58, 6);

  // ================================================================= under the gorge: the graves of the lanterns
  addObject({ type: 'ladder', id: 'lH', x: 46, y: 99, bottomZ: -17, topZ: -12 });
  addObject({ type: 'ladder', id: 'lI', x: 39, y: 60, bottomZ: -20, topZ: 2, slice: 1 });
  addProp('tablet', 50.2, 97.5, -12, { radius: 0.25 });
  level.texts.push({ x: 50.2, y: 97.5, z: -12, text: '下りて 戻った者は いない' });
  // a dead lantern remembers: it glows while your own light is near. Where something false lies in wait it stays dark
  const addOldLantern = (x: number, y: number, z: number) =>
    addProp('toro', x, y, z, { radius: 0.32, height: 1.5, oldLantern: 1 });
  addOldLantern(44.5, 98.2, -12);
  addOldLantern(48.5, 98.2, -12);
  addOldLantern(43.8, 100.8, -20);
  addOldLantern(51.4, 100.3, -20);
  addOldLantern(80.7, 64.2, -12); // set down where the shaft ends, and never carried on
  addAndon(48.9, 99.8, -20);
  // 娘が、上から持ってきた火を、最初の 1 本にともした
  addProp('toro', 42.9, 87.1, -20, { radius: 0.32, height: 1.5, oldLantern: 1, kept: 1 });
  // 山ぎわの列は、昔の人が並べた墓。そこから手前は、大寒波の冬に運び込まれて、並べる間もなく置かれた物
  const fieldGraves: [grave: Grave, places: Vec2[]][] = [
    [
      'standing',
      [
        [49.7, 86.3],
        [43.2, 88.8],
        [50.7, 89.9],
        [45, 92.6],
        [38.7, 68.4],
        [40.6, 68.4],
        [42.5, 68.4],
        [46.3, 68.4],
        [48.2, 68.4],
        [50.1, 68.4],
        [53.9, 69.2],
        [37.8, 71],
        [41.6, 71],
        [43.5, 71],
        [47.3, 71],
        [49.2, 71],
        [36.4, 77.2],
        [42, 79.9],
        [44.7, 75.4],
        [49.1, 77],
        [50.9, 74.9],
        [55.4, 76.9],
        [24.3, 69.5],
        [30.6, 69.5],
        [24.3, 74.4],
        [27.4, 75.9],
        [38.5, 62.5],
      ],
    ],
    [
      'down',
      [
        [44.4, 68.2],
        [45.4, 70.8],
        [51.2, 71],
        [44.6, 77.6],
        [52.4, 77.2],
        [39.4, 79.2],
        [48.2, 79.6],
        [54.2, 74.4],
      ],
    ],
    [
      'buried',
      [
        [52, 68.4],
        [39.7, 71],
        [40.6, 76.6],
        [42.6, 77.4],
        [46.6, 78.8],
        [51.6, 79.4],
        [37.4, 74.8],
        [53, 73],
      ],
    ],
  ];
  for (const [grave, places] of fieldGraves) for (const [x, y] of places) addGrave(kit, grave, x, y, -20);
  for (const [x, y, z, name] of [
    [43.4, 90.6, -20, 'jizo'],
    [36.6, 70, -20, 'jizo'],
    [56.4, 75.6, -20, 'jizo'],
    [40.9, 80.3, -20, 'corpse'],
    [42.2, 80.7, -20, 'andon_fallen'],
    [55.6, 78.2, -20, 'mush1'],
    [57.3, 73.2, -20, 'mush1'],
    [34.6, 71.3, -20, 'mush1'],
    [48.9, 92.6, -20, 'mush1'],
  ] as const)
    addProp(name, x, y, z, name === 'jizo' ? { radius: 0.25, height: 1 } : {});
  addBones(52.8, 80.3, -20);
  addBones(35.4, 76, -20);
  addFoe('digger', 49.2, 87.8, -20, EAST, { still: 1, until: 'dead_sexton' });
  addFoe('digger', 47.2, 74.4, -20, NORTH, { until: 'dead_sexton' });
  addFoe('soldier', 49.6, 91.6, -20, WEST, { lurk: 1 });
  for (const [x, y] of [
    [43.1, 78.8],
    [54.2, 78.6],
    [36.7, 73],
  ])
    addFoe('angler', x, y, -20, SOUTH, { bait: 1 });
  for (const [x, y] of [
    [41, 74],
    [50.4, 73.6],
    [52.4, 78],
  ])
    addFoe('moth', x, y, -18.2, SOUTH, {});
  addItem('mirror', 27.5, 69, -19.2, { id: 'i_mirror' });
  addFoe('shield', 27.5, 72.7, -20, NORTH, { still: 1 });
  addLight(27.5, 69.4, -17.6, 4.6, CYAN, 0.7);
  addFoe('archer', 36.6, 60.6, -20, WEST, { range: 13 });
  addFoe('archer', 36.6, 62.4, -20, WEST, { range: 13 });
  furnishOldGraves(kit);
  furnishTunnels(kit);
  // the house: somebody has kept a fire in
  addObject({
    type: 'gate',
    id: 'house',
    minX: 42,
    maxX: 43,
    y: 64,
    bottomZ: 2,
    topZ: 4.6,
    kind: 'door',
    flag: 'house',
    from: 'n',
  });
  geometry.regionByName.house.extra.push({
    minX: 25,
    minY: 65,
    maxX: 53,
    maxY: 70,
    flag: 'house',
    clip: 5.6,
    reveal: 1,
    z: 2,
  });
  addProp('irori', 41.2, 62.1, 2);
  level.solids.push({ x: 41.2, y: 61.55, z: 2, radius: 0.55, height: 0.4 });
  addLight(41.2, 61.7, 2.7, 6.5, AMBER, 1.25, { flicker: 1 });
  addLight(39.5, 60.5, 0.6, 4, AMBER, 0.5);
  // three beds side by side along the wall, away from the fire, with the child in the middle
  addProp('futon_hers', 44.25, 61.7, 2);
  addProp('futon_child', 45.35, 61.14, 2);
  addProp('futon_his', 46.42, 61.7, 2);
  addWallDecal('hatpegs', 38.3, 59, 4.1);
  addProp('jar', 41.3, 59.5, 2, { radius: 0.25, height: 0.8 });
  addProp('jar2', 42.1, 59.4, 2, { radius: 0.25, height: 0.8 });
  addProp('crate', 37.6, 63.4, 2, { radius: 0.4, height: 1 });
  addProp('desk', 37.8, 61.6, 2, { radius: 0.35, height: 0.5 });
  level.texts.push({ x: 37.8, y: 61.6, z: 2, text: 'お父さんが 帰るまで\n火を 絶やさない' });
  addObject({ type: 'cat', x: 42.95, y: 61.7, z: 2 });
  addProp('smokevent', 41.2, 60.9, 5, { radius: 0.85, height: 1.8 }); // over the hearth
  level.smoke = [41.2, 60.2, 5.8];
};
