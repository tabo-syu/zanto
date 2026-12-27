'use strict';
// The stage. Coordinates are tiles: x east, y south (towards the viewer), z up. See DESIGN.md for the intent.
(() => {
  const { Geo, RNG, hash, clamp } = Z;

  Z.makeLevel = () => {
    const W = 140,
      H = 112,
      g = new Geo(W, H);
    const L = {
      geo: g,
      W,
      H,
      decals: [],
      props: [],
      solids: [],
      enemies: [],
      items: [],
      objs: [],
      lights: [],
      waters: [],
      cams: [],
      zones: [],
      falls: [],
      texts: [],
      moths: [],
      birds: [],
    };
    const R = new RNG(77);
    const floorD = (name, x, y, z, o = {}) => L.decals.push({ name, x, y, z, ...o });
    const wallD = (name, x, y, z, o = {}) => L.decals.push({ name, x, y, z, face: 1, ...o });
    const prop = (name, x, y, z, o = {}) => {
      L.props.push({ name, x, y, z, ...o });
      if (o.r) L.solids.push({ x, y, z, r: o.r, h: o.h || 1.6 });
    };
    const obj = (o) => {
      L.objs.push(o);
      return o;
    };
    const foe = (type, x, y, z, dir, o = {}) => L.enemies.push({ type, x, y, z, dir, ...o });
    const item = (kind, x, y, z, o = {}) => L.items.push({ kind, x, y, z, ...o });
    const light = (x, y, z, r, c, k = 1, o = {}) => L.lights.push({ x, y, z, r, c, k, ...o });
    const AMB = [1, 0.62, 0.28],
      CYA = [0.3, 0.9, 1],
      BLU = [0.5, 0.6, 1],
      MAG = [1, 0.2, 0.5];

    // =================================================================== 1. rough masses
    g.solid(14, 71, 133, 103, -12, 'sand', 'cliff');
    // where the canyon floor breaks off into the void: long soft bays, never single notches (those read as battlements standing in front of you)
    L.river = (x) => 94.5 + Math.sin(x * 0.13) * 1.6 + Math.sin(x * 0.37) * 0.6;
    L.brink = (x) => {
      x = 14 + Math.floor((x - 14) / 3) * 3 + 1;
      return Math.max(
        Math.ceil(L.river(x) + 3.9),
        Math.round(99.6 + 1.6 * Math.sin(x * 0.17 + 2) + 0.8 * Math.sin(x * 0.41 + 0.5)),
      );
    };
    for (let x = 14; x <= 133; x++) g.clear(x, L.brink(x), x, 103);
    g.solid(12, 71, 19, 83, -6, 'rock', 'cliff');
    g.solid(7, 80, 13, 101, 2.5, 'grass', 'cliff');
    g.box(15, 84, 17, 88, -6.4, -6, 'planky', 'woodf');
    g.box(15, 89, 16, 89, -6.4, -6, 'planky', 'woodf');
    g.box(16, 90, 16, 90, -6.4, -6, 'planky', 'woodf');
    /* where the boats came in when the river still stood this high */ g.solid(130, 71, 135, 97, -6, 'rock', 'cliff');
    g.solid(130, 84, 131, 86, -1, 'rock', 'cliff');
    g.solid(130, 87, 132, 88, -3.5, 'rock', 'cliff');
    g.solid(128, 95, 129, 97, -9, 'rock', 'cliff');
    g.box(129, 81, 129, 87, 1.4, 2, 'planky', 'woodf'); // the trough that feeds the wheel, and the only way behind it
    g.solid(136, 73, 139, 103, 4, 'grass', 'cliff');
    g.solid(135, 30, 139, 65, 9, 'grass', 'cliff');
    g.solid(131, 66, 139, 69, 10, 'grass', 'cliff');
    g.solid(131, 70, 139, 72, 8, 'grass', 'cliff'); // the world does not end beside the meadow
    // far north, only scenery
    g.solid(4, 8, 61, 21, 17, 'grass', 'cliff');
    g.solid(6, 22, 61, 35, 11, 'grass', 'cliff');
    g.solid(62, 14, 104, 33, 12, 'grass', 'cliff');
    g.solid(105, 30, 134, 49, 13, 'grass', 'cliff');
    g.solid(62, 34, 86, 61, 18, 'intile', 'brick');
    g.solid(87, 34, 104, 61, 6, 'grass', 'brick');
    g.solid(105, 50, 134, 65, 9, 'grass', 'cliff');

    // =================================================================== 2. the town (z2) and its roofs
    g.solid(4, 36, 59, 70, 2, 'street', 'brick');
    g.solid(4, 36, 13, 70, 9, 'grass', 'cliff');
    g.solid(14, 63, 21, 70, 4, 'grass', 'brick');
    g.solid(22, 69, 53, 70, 2.6, 'cope', 'brick');
    // street B: the long stair with alcoves
    g.solid(14, 43, 14, 57, 9, 'grass', 'brick');
    g.solid(19, 43, 20, 50, 8.5, 'cope', 'brick');
    g.solid(19, 51, 20, 57, 5.45, 'cope', 'brick');
    g.ramp(15, 43, 18, 57, 2, 7, 'n', 'street', 'brick');
    g.clear(19, 51, 19, 52);
    g.clear(14, 46, 14, 47);
    g.clear(14, 54, 14, 55);
    g.solid(19, 51, 19, 52, 4.3, 'street', 'brick');
    g.clear(20, 51, 20, 52);
    g.solid(20, 51, 20, 52, 4.66, 'street', 'brick');
    g.solid(14, 46, 14, 47, 5.83, 'street', 'brick');
    g.solid(14, 54, 14, 55, 3.17, 'street', 'brick'); // the middle alcove is a way out onto the roofs: over them to the gatehouse, past the top of the stair
    g.solid(12, 37, 24, 42, 7, 'slab', 'brick');
    g.solid(12, 36, 24, 36, 11, 'grass', 'cliff');
    g.clear(21, 43, 24, 47);
    // chasm with the plank bridge
    g.clear(25, 36, 33, 47);
    g.box(25, 39, 33, 41, 6.6, 7, 'planky', 'woodf');
    g.solid(34, 36, 53, 45, 7, 'slab', 'brick');
    g.solid(34, 36, 53, 36, 11, 'grass', 'cliff');
    g.carve(40, 43, 41, 45, 2, 5.4, 'street', 'brick'); // a store under the terrace, overgrown
    // houses
    g.solid(21, 48, 33, 57, 5, 'roof', 'plaster');
    g.solid(36, 58, 47, 64, 5, 'roof', 'plaster');
    g.solid(37, 55, 46, 57, 2.7, 'grass', 'brick');
    g.box(34, 58, 35, 58, 4.7, 5.3, 'roof', 'plaster');
    g.solid(54, 36, 61, 46, 10, 'grass', 'brick');
    g.solid(50, 54, 61, 61, 5, 'slab', 'brick');
    g.solid(54, 47, 59, 53, 9, 'slab', 'brick');
    g.solid(60, 47, 61, 53, 12, 'slab', 'brick');
    g.ramp(51, 46, 53, 53, 5, 7, 'n', 'slab', 'brick');
    g.solid(50, 46, 50, 53, 7.5, 'cope', 'brick');
    // the alley beside the house ends on a wall: out of the back yard, not into it. So the barred door of the court is the way in, and the roofs are
    g.ramp(48, 56, 49, 59, 2, 4, 's', 'street', 'brick');
    g.solid(48, 60, 49, 61, 4, 'street', 'brick');
    // dry pool in the court: rim on three sides, floor is a lid (dynamic)
    g.solid(25, 59, 25, 66, 2.5, 'cope', 'brick');
    g.solid(29, 59, 29, 66, 2.5, 'cope', 'brick');
    g.solid(25, 66, 29, 66, 2.5, 'cope', 'brick');

    // =================================================================== 3. hub: plaza, pass, wall-walk, causeway
    g.solid(60, 62, 88, 80, -3, 'rock', 'cliff');
    g.box(60, 62, 88, 80, -3, 0, 'slab', 'brick');
    g.carve(65, 62, 67, 64, -0.4, 0.01, 'metal');
    g.solid(89, 62, 99, 80, 4, 'grass', 'cliff');
    g.solid(54, 62, 59, 65, 5, 'slab', 'brick');
    g.carve(54, 66, 59, 69, -2, 2.05, 'slab', 'brick');
    g.ramp(54, 66, 59, 69, 0, 2, 'w', 'slab', 'brick');
    g.solid(58, 70, 59, 72, 2.4, 'cope', 'brick');
    g.ramp(55, 66, 57, 69, 5, 6.333, 's', 'slab', 'brick', 4.3);
    g.solid(54, 70, 54, 70, 2.6, 'cope', 'brick');
    g.solid(54, 71, 54, 72, -12, 'sand', 'cliff');
    g.ramp(55, 70, 57, 72, 6.333, 7.333, 's', 'slab', 'brick');
    g.ramp(55, 73, 57, 74, 7.333, 8, 's', 'slab', 'brick', 6.4);
    g.box(27, 73, 59, 75, -1, 0, 'slab', 'brick');
    for (const x of [30, 41, 51]) g.box(x, 74, x + 1, 74, -12, -1, 'slab', 'brick');
    g.solid(17, 71, 26, 77, 0, 'slab', 'cliff');
    g.solid(12, 71, 16, 79, 5, 'grass', 'cliff');
    g.solid(35, 76, 39, 79, -4, 'rock', 'cliff');
    g.box(37, 75, 39, 75, -12, -1, 'slab', 'brick');
    g.solid(32, 80, 36, 82, -8, 'rock', 'cliff');
    g.carve(96, 80, 96, 80, 2, 4.3, 'rock', 'cliff');
    g.carve(97, 80, 97, 80, 0, 4.3, 'rock', 'cliff');
    g.carve(98, 80, 98, 80, -2, 4.3, 'rock', 'cliff');
    /* three broken steps from the bank down to the boards */ g.solid(82, 74, 86, 78, 4, 'roof', 'plaster');
    g.solid(86, 81, 89, 83, -4, 'grass', 'cliff');
    g.carve(87, 74, 92, 80, -4, 4.3, 'grass', 'cliff');
    g.carve(87, 70, 92, 73, -2.6, 4.3, 'grass', 'cliff');
    g.box(86, 70, 86, 73, 0, 0.9, 'cope', 'brick');
    g.box(86, 79, 86, 80, 0, 0.9, 'cope', 'brick');
    /* the lane ends at a wall */ L.split = { x0: 87, y0: 70, x1: 93, y1: 81 };
    L.soft = [
      { x0: 87, y0: 74, x1: 93, y1: 81, z: -4 },
      { x0: 87, y0: 70, x1: 93, y1: 74, z: -2.6 },
      { x0: 86, y0: 81, x1: 90, y1: 84, z: -4 },
      { x0: 90, y0: 81, x1: 97, y1: 88, z: -12 } /* the pool under the fall is deep enough to leap into */,
    ];
    /* the split: overgrown so thick that nobody comes to harm who leaps down from the bridge */ g.solid(
      93,
      69,
      93,
      75,
      6.2,
      'grass',
      'cliff',
    );
    g.solid(93, 79, 93, 80, 6.2, 'grass', 'cliff');
    g.carve(93, 80, 94, 80, -6, -2.8, 'rock');
    g.solid(
      89,
      69,
      92,
      69,
      6.2,
      'grass',
      'cliff',
    ); /* a ridge along the bank: who leaps askew does not come down on the meadow, but where everybody else does */

    // a niche in the rock below the plaza; the ground in front of it has fallen in
    g.carve(75, 78, 77, 80, -12, -8.2, 'rock', 'cliff');
    g.paint(75, 81, 77, 81, -12, 'rock', 'cliff');
    g.clear(73, 81, 74, 83);
    g.clear(78, 81, 79, 83);
    g.clear(75, 82, 75, 83);
    g.clear(77, 82, 77, 83);
    g.clear(76, 83, 76, 83);
    g.paint(
      76,
      82,
      76,
      82,
      -12,
      'rock',
      'cliff',
    ); /* one stump is left, and what grows on it throws you back up: from the plaza's edge you get in */

    // =================================================================== 4. aqueduct (deck y75-79, rails on the outer rows)
    g.box(50, 75, 99, 79, 7, 8, 'slab', 'brick');
    g.box(50, 75, 99, 75, 7, 8.55, 'cope', 'brick');
    g.box(50, 79, 99, 79, 7, 8.55, 'cope', 'brick');
    g.carve(55, 75, 57, 75, 8, 9);
    g.carve(87, 75, 91, 79, 7, 9);
    /* five wide: a dash carries three and a half, and he still gets hold of an edge at four */ for (const [x, y] of [
      [50, 75],
      [50, 79],
      [51, 79],
    ])
      g.carve(x, y, x, y, 7, 9);
    for (const [a, b, y] of [
      [69, 72, 75],
      [76, 77, 79],
      [80, 81, 75],
      [95, 97, 75],
      [61, 62, 79],
    ])
      g.carve(a, y, b, y, 8, 9); // broken rails
    for (const x of [50, 62, 70, 78, 93, 98])
      g.box(x, 76, x + 1, 78, x < 60 ? -12 : x > 88 ? 4 : 0, 7, 'slab', 'brick');
    for (const [x, y] of [
      [66, 78],
      [73, 76],
      [80, 78],
      [98, 78],
    ])
      g.box(x, y, x, y, 8, 9.6, 'cope', 'brick'); // cover
    // =================================================================== 5. sluice tower and the scaffold cliff
    g.solid(100, 62, 113, 80, 8, 'metal', 'metalf');
    g.solid(100, 62, 113, 67, 12, 'metal', 'metalf');
    g.solid(106, 68, 111, 73, 10.5, 'metal', 'metalf');
    g.ramp(102, 71, 105, 72, 8, 10.5, 'e', 'metal', 'metalf');
    g.solid(114, 66, 130, 80, 6, 'grass', 'cliff');
    g.solid(100, 74, 100, 74, 9, 'metal', 'metalf');
    g.solid(100, 80, 108, 80, 8.55, 'metal', 'metalf');
    g.box(109, 81, 116, 83, 7.6, 8, 'planky', 'woodf');
    g.ramp(117, 81, 122, 82, 5, 8, 'w', 'planky', 'woodf', 0, 0.5);
    g.box(123, 81, 127, 84, 4.6, 5, 'planky', 'woodf');
    g.ramp(117, 83, 122, 84, 2, 5, 'e', 'planky', 'woodf', 0, 0.5);
    g.box(103, 81, 116, 87, 1.5, 2, 'planky', 'woodf');
    g.carve(107, 85, 109, 87, 1.5, 2); // deck A
    g.box(110, 81, 123, 89, -4.5, -4, 'planky', 'woodf');
    g.box(97, 81, 104, 89, -4.5, -4, 'planky', 'woodf');
    g.box(96, 82, 96, 82, -4.5, -4, 'planky', 'woodf'); // deck B east / west, and the stump of a board that went on into the fall
    g.solid(101, 90, 106, 92, -8, 'rock', 'cliff');
    for (const [x, y, z] of [
      [103, 87, 1.5],
      [116, 87, 1.5],
      [103, 83, 1.5],
      [110, 89, -4.5],
      [123, 89, -4.5],
      [97, 89, -4.5],
      [104, 89, -4.5],
      [127, 84, 4.6],
      [14.6, 84.4, -6.4],
      [17.3, 84.4, -6.4],
      [14.6, 87.9, -6.4],
      [17.3, 87.9, -6.4],
    ])
      L.props.push({ name: 'mast', x: x + 0.5, y: y + 0.9, z, down: 1 });
    // pump room behind the cliff
    g.region('pump', { solid: 1 });
    g.room('pump', 100, 72, 121, 79, -4, -0.6, 'metal', 'metalf');
    g.box(107, 76, 108, 79, -4, -2.5, 'metal', 'metalf');
    g.box(
      109,
      72,
      109,
      73,
      -4,
      -2.5,
      'metal',
      'metalf',
    ); /* breast-high, so that the way round it is seen from either side */
    for (const [a, b] of [
      [120, 121],
      [101, 102],
    ]) {
      g.carve(a, 80, b, 80, -4, -1.2, 'metal');
      g.reg('pump', a, 80, b, 80, -1.2, -4);
    }
    // cave behind the waterfall, inner room behind a cracked wall
    g.region('fallcave', { solid: 1 });
    g.room('fallcave', 93, 74, 97, 79, -6, -2.6, 'rock', 'cave');
    g.carve(93, 80, 94, 80, -6, -2.8, 'rock');
    g.reg('fallcave', 93, 80, 94, 80, -2.8, -6);
    g.room('fallcave', 93, 72, 93, 73, -6, -3.4, 'rock', 'cave');
    g.room('fallcave', 90, 66, 96, 71, -6, -3.1, 'intile', 'inwall');
    g.room('fallcave', 84, 66, 89, 66, -6, -3.4, 'rock', 'cave'); // the last one is a window in the well shaft
    // the little shrine beside the lantern is hollow: its cellar leads to the cave behind the waterfall
    g.room('fallcave', 85, 76, 92, 76, -6, -4.1, 'rock', 'cave');
    /* passes under the split */ g.region('shrine', { solid: 1 });
    g.room('shrine', 83, 75, 85, 77, 0, 3.2, 'planky', 'inwall');
    g.carve(84, 78, 85, 78, 0, 2.6, 'slab');
    g.reg('shrine', 84, 78, 85, 78, 2.6, 0);
    g.carve(84, 76, 84, 77, -6, 0.1, 'rock');
    g.reg('fallcave', 84, 76, 84, 77, 0.6, -6);

    // =================================================================== 6. under the town: caves
    g.region('cave', { pillars: 1 });
    const cv = (x0, y0, x1, y1, a, b, m = 'dirt') => g.room('cave', x0, y0, x1, y1, a, b, m, 'cave');
    cv(43, 62, 51, 69, -12, -8);
    g.carve(45, 70, 47, 70, -12, -8.6, 'dirt');
    g.reg('cave', 45, 70, 47, 70, -8.6, -12);
    g.box(43, 62, 44, 63, -12, -8, 'dirt', 'cave');
    g.box(50, 68, 51, 69, -12, -8, 'dirt', 'cave');
    for (let i = 0; i < 16; i++) {
      const x = 44 - i,
        z = -12 + i * 0.65625;
      if (x < 43) cv(x, 66, x, 68, Math.floor(z * 2) / 2 - 0.5, Math.min(1.1, z + 4));
    }
    g.ramp(29, 66, 42, 68, -12 + 2 * 0.65625, -1.5, 'w', 'slab', 'cave');
    g.ramp(43, 66, 44, 68, -12, -12 + 2 * 0.65625, 'w', 'slab', 'cave');
    cv(25, 67, 28, 69, -1.5, 1.1, 'slab');
    g.carve(26, 60, 28, 65, -1.5, 2.6);
    g.reg('cave', 26, 64, 28, 66, 1.4, -1.5);
    g.ramp(26, 60, 28, 65, -1.5, 2, 'n', 'slab', 'brick');
    cv(26, 66, 28, 66, -1.5, 1.1, 'slab');
    g.box(25, 66, 29, 66, 1.1, 2.5, 'cope', 'brick');
    g.carve(27, 66, 27, 66, 1.75, 2.6, 'slab', 'brick');
    g.carve(27, 67, 27, 68, 1.75, 2.1, 'slab', 'brick');
    g.carve(27, 69, 27, 70, 1.75, 2.2, 'slab', 'brick'); // the full basin runs over: a notch, a gutter, a spout in the wall beside the first torii
    g.carve(22, 69, 23, 70, 2, 2.7, 'street', 'brick'); // broken parapet right above the boat
    for (const [x, z] of [
      [31, -1.4],
      [35, -4.2],
      [39, -6.8],
    ])
      g.carve(x, 69, x, 70, z, z + 1.5); // slits looking out on the gorge
    cv(52, 63, 57, 66, -12, -8.6);
    cv(56, 59, 63, 69, -12, -6.4);
    g.box(59, 64, 60, 65, -12, -6.4, 'dirt', 'cave');
    g.box(56, 67, 57, 69, -12, -6.4, 'dirt', 'cave');
    cv(64, 58, 76, 71, -12, -4.2, 'slab');
    g.box(64, 58, 76, 60, -12, -8, 'slab', 'brick');
    g.ramp(58, 59, 63, 60, -12, -8, 'e', 'slab', 'brick');
    g.box(64, 61, 64, 64, -12, -6.4, 'slab', 'cave');
    g.box(64, 68, 64, 71, -12, -4.2, 'slab', 'cave');
    cv(77, 62, 78, 64, -12, -8.6, 'slab');
    cv(79, 61, 87, 71, -12, -7.6, 'slab');
    g.box(79, 61, 80, 61, -12, -7.6, 'slab', 'cave');
    g.box(86, 69, 87, 71, -12, -7.6, 'slab', 'cave');
    g.carve(81, 65, 83, 67, -7.6, 0.1);
    g.reg('cave', 81, 65, 83, 67, -0.4, -12); // the well shaft
    g.reg('cave', 81, 65, 83, 67, -0.3, -12);
    for (const [x, y, z] of [
      [54, 65, 0],
      [47, 65, 0],
    ])
      void [x, y, z];
    cv(82, 56, 83, 60, -12, -6.4, 'slab');
    g.ramp(82, 55, 83, 60, -12, -9, 'n', 'slab', 'brick');

    // =================================================================== 7. cistern and great stair
    g.region('cist');
    const cs = (x0, y0, x1, y1, a, b, m = 'intile', f = 'brick') => g.room('cist', x0, y0, x1, y1, a, b, m, f);
    cs(64, 36, 96, 54, -15, -4.6, 'slab');
    cs(82, 55, 83, 55, -9.4, -6, 'slab');
    g.ramp(82, 55, 83, 60, -12, -9, 'n', 'slab', 'brick');
    const wk = (x0, y0, x1, y1) => g.box(x0, y0, x1, y1, -9.6, -9, 'grate', 'metalf');
    wk(64, 52, 85, 54);
    wk(64, 38, 66, 51);
    wk(64, 36, 70, 38);
    wk(67, 44, 77, 46);
    wk(80, 44, 96, 46);
    wk(94, 36, 96, 47);
    wk(87, 49, 91, 51);
    wk(89, 47, 89, 48);
    for (const [x, y] of [
      [70, 48],
      [80, 48],
      [86, 40],
      [72, 40],
      [92, 52],
    ])
      g.box(x, y, x + 1, y + 1, -15, -4.6, 'slab', 'brick');
    g.ramp(67, 49, 69, 50, -10.5, -9, 'w', 'slab', 'brick');
    g.ramp(70, 50, 79, 51, -15, -10.5, 'w', 'slab', 'brick');
    g.box(67, 51, 69, 51, -15, -10.5, 'slab', 'brick');
    g.ramp(67, 50, 69, 51, -10.5, -9, 'w', 'slab', 'brick');
    g.region('throat');
    g.room('throat', 79, 35, 80, 35, -15, -13.2, 'slab', 'brick');
    g.room('throat', 77, 31, 82, 34, -15, -12, 'intile', 'inwall'); // throat of the face
    g.region('shaft', { deep: 1 });
    /* the room reaches down under the upper flight */ const sf = (x0, y0, x1, y1, a, b, m = 'slab', f = 'brick') =>
      g.room('shaft', x0, y0, x1, y1, a, b, m, f);
    sf(90, 35, 91, 35, -15, -12.2);
    sf(86, 24, 103, 34, -15, 4);
    g.box(86, 24, 88, 34, -15, 0, 'slab', 'brick');
    g.box(101, 24, 103, 31, -15, -7.5, 'slab', 'brick');
    g.ramp(89, 27, 100, 29, -15, -7.5, 'e', 'slab', 'brick', 0, 1.2);
    g.ramp(89, 24, 100, 26, 0, -7.5, 'e', 'slab', 'brick', 0, 1.2);
    sf(94, 23, 95, 23, -3.44, -0.4);
    g.reg('shaft', 94, 23, 95, 23, 4, -3.44);
    sf(86, 33, 88, 43, 0, 3.6, 'slab', 'inwall');
    for (const [i, c] of g.regByName.shaft.cells) if (i % W < 89 && i / W > 35) c.so = 1; // nothing of the cistern below this corridor

    // =================================================================== 8. the tower
    g.region('f1', { solid: 1 });
    g.region('f2', { floor: 6, last: 59 });
    g.region('f3', { floor: 12, last: 59 });
    const F = (n, x0, y0, x1, y1, a, b, m = 'intile') => g.room(n, x0, y0, x1, y1, a, b, m, 'inwall');
    F('f1', 64, 40, 84, 59, 0, 5.4);
    F('f1', 85, 41, 85, 42, 0, 3.2);
    g.reg('shaft', 85, 41, 85, 42, 3.2, 0);
    for (const y of [41, 42]) g.regByName.shaft.cells.get(y * W + 85).so = 1; // the way out of the stairwell is seen from inside it
    g.carve(72, 60, 76, 61, 0, 5, 'slab', 'brick');
    g.reg('f1', 72, 60, 76, 61, 5, 0);
    F('f2', 64, 40, 84, 59, 6, 11.4);
    F('f3', 64, 40, 84, 59, 12, 17.2);
    g.carve(64, 45, 66, 56, 0, 6.05);
    g.ramp(64, 45, 66, 56, 0, 6, 'n', 'slab', 'brick', 0);
    g.carve(70, 46, 79, 55, 5.4, 6);
    g.carve(81, 56, 83, 58, 5.4, 6);
    g.box(79, 51, 79, 59, 0, 5.4, 'intile', 'inwall'); // barred cell in the lobby
    g.box(80, 40, 81, 45, 6, 8.4, 'slab', 'brick');
    g.carve(82, 43, 84, 54, 11.4, 12.05);
    g.ramp(82, 43, 84, 54, 6, 12, 'n', 'slab', 'brick', 5.4);
    g.box(82, 40, 84, 42, 6, 11.4, 'slab', 'brick');
    for (const [x0, y0, x1, y1] of [
      [67, 40, 79, 43],
      [67, 44, 68, 48],
      [67, 50, 68, 55],
      [81, 46, 81, 55],
      [64, 54, 65, 55],
      [69, 56, 76, 56],
      [78, 56, 84, 56],
    ])
      g.carve(x0, y0, x1, y1, 11.4, 12); // open floor of the bell loft
    g.box(76, 42, 77, 43, 11.4, 12, 'plankx', 'woodf');
    g.box(78, 42, 81, 42, 11.4, 12, 'planky', 'woodf');
    g.carve(80, 43, 81, 45, 11.4, 12);
    g.carve(62, 49, 63, 50, 12, 15, 'slab', 'brick');
    g.reg('f3', 62, 49, 63, 50, 15, 12);
    g.carve(68, 60, 69, 61, 12, 15, 'slab', 'brick');
    g.reg('f3', 68, 60, 69, 61, 15, 12);
    // outside: sill of the secret, high balcony and the last stair on the tower's face
    g.box(68, 62, 69, 62, 5.4, 6, 'slab', 'brick');
    g.box(68, 62, 70, 64, 11.2, 12, 'slab', 'brick');
    g.ramp(71, 62, 82, 63, 12, 18, 'e', 'slab', 'brick', 0, 0.9);
    g.box(83, 62, 85, 63, 17.1, 18, 'slab', 'brick');
    // roof
    g.box(62, 57, 86, 57, 18, 19.4, 'cope', 'brick');
    g.carve(73, 57, 75, 57, 18, 20);
    g.box(62, 34, 86, 34, 18, 19, 'cope', 'brick');
    g.box(62, 35, 62, 56, 18, 18.7, 'cope', 'brick');
    g.box(86, 35, 86, 56, 18, 18.7, 'cope', 'brick');
    g.box(73, 44, 75, 46, 18, 20.6, 'slab', 'brick');

    // =================================================================== 9. under the gorge: where the lanterns that went out were thrown
    // the paved road from the cave goes on over the river and ends at the brink. The ladder there is three too short: who lets go has to find another way home
    g.solid(43, 99, 50, 103, -20, 'rock', 'cliff');
    g.solid(41, 99, 52, 101, -20, 'rock', 'cliff');
    g.region('grave', { solid: 1 });
    const gv = (x0, y0, x1, y1, b, m = 'dirt', f = 'cave') => g.room('grave', x0, y0, x1, y1, -20, b, m, f),
      gx = (x0, y0, x1, y1, b, f = 'cave') => g.box(x0, y0, x1, y1, -20, b, 'dirt', f);
    gv(46, 94, 47, 98, -17);
    gv(42, 85, 51, 93, -15.6);
    gv(46, 82, 47, 84, -17);
    gx(42, 85, 43, 85, -15.6);
    gx(51, 85, 51, 87, -15.6);
    gx(42, 92, 43, 93, -15.6);
    gx(50, 93, 51, 93, -15.6);
    gv(34, 67, 57, 81, -14.6);
    gx(34, 67, 36, 68, -14.6);
    gx(34, 69, 34, 70, -14.6);
    gx(55, 67, 57, 68, -14.6);
    gx(57, 69, 57, 70, -14.6);
    gx(34, 80, 37, 81, -14.6);
    gx(34, 78, 34, 79, -14.6);
    gx(56, 79, 57, 81, -14.6);
    gx(53, 81, 55, 81, -14.6); // the graves
    gv(32, 72, 33, 74, -17);
    gv(23, 68, 31, 76, -15.4, 'intile', 'inwall');
    g.box(26, 68, 28, 69, -20, -19.2, 'slab', 'brick');
    g.ramp(26, 70, 28, 71, -20, -19.2, 'n', 'slab', 'brick'); // the room of the mirror
    gv(24, 63, 25, 67, -17, 'slab', 'inwall');
    gv(24, 60, 37, 62, -17, 'slab', 'inwall');
    gv(38, 60, 40, 62, 1.5, 'slab', 'cave'); // a straight passage, and a shaft of twenty-two
    // the lit house in the first street, and the hatch in its floor
    g.region('house', { solid: 1, floor: 2, last: 63 });
    g.room('house', 37, 59, 46, 63, 2, 4.6, 'planky', 'inwall');
    g.carve(39, 60, 39, 60, 1.4, 2.05);
    g.carve(42, 64, 43, 64, 2, 4.6, 'planky');
    g.reg('house', 42, 64, 43, 64, 4.6, 2);

    for (const [x0, x1, y0, yr, y1, z] of [
      [21, 33, 48, 51, 57, 5],
      [36, 47, 58, 60, 64, 5],
      [82, 86, 74, 75, 78, 4],
    ]) {
      g.paint(x0, y0, x1, yr - 1, z, 'roofn');
      for (let x = x0; x <= x1; x++) {
        floorD('ridge', x, yr - 0.34, z);
        wallD('eave', x, y1 + 1, z);
      }
      floorD('ridgecap', x0, yr - 0.5, z);
      floorD('ridgecap', x1 + 0.3, yr - 0.5, z);
    }
    g.paint(63, 35, 85, 56, 18, 'arenaf');
    for (let y = 76; y < 91; y++)
      for (let x = 45; x < 48; x++) if (hash(x, y, 4) > (y > 86 ? 0.45 : 0.1)) g.paint(x, y, x, y, -12, 'slab'); // a paved way leads from the river to the mouth of the cave: whoever walks along the bank crosses it
    for (let y = 97; y < 99; y++)
      for (let x = 45; x < 48; x++) if (hash(x, y, 4) > 0.2) g.paint(x, y, x, y, -12, 'slab');
    const pave = (x0, y0, x1, y1, q = 0.22) =>
      g.each(x0, y0, x1, y1, (x, y) => {
        if (hash(x, y, 6) > q) g.paint(x, y, x, y, -20, 'slab');
      });
    pave(46, 82, 47, 100, 0.12);
    pave(46, 73, 47, 81);
    pave(32, 72, 45, 74, 0.3); // the same road, down there
    Z.levelContent(L, { g, R, floorD, wallD, prop, obj, foe, item, light, AMB, CYA, BLU, MAG });
    g.finish();
    for (const c of g.regByName.house.cells.values()) c.zf = c.zb = 2; // the hatch counts as floor, or the wall in front of it would be cut away down to the bottom of the shaft
    return L;
  };
  void clamp;
})();
