// ステージの中の決まった場所。地形や物の配置は level.ts と level_content.ts、ここにはルール・描画・場面が使う座標を置く。
// 単位はタイル（x 東、y 南、z 上）。範囲は [minX, maxX, minY, maxY, minZ, maxZ]、カメラの行き先は { x, y, z, zoom: 倍率 }
import type { Box, Vec2, Vec4, Point3 } from '../math/vector';
import type { CameraTarget, Shortcut } from './types';

const ALL = Infinity;
// 範囲の中にいるか。grow: 四方へ広げる長さ
export const inBox = (point: Point3, [minX, maxX, minY, maxY, minZ = -ALL, maxZ = ALL]: Box, grow = 0) =>
  point.x > minX - grow &&
  point.x < maxX + grow &&
  point.y > minY - grow &&
  point.y < maxY + grow &&
  point.z > minZ &&
  point.z < maxZ;

// 数の並びを、長さの決まった組として扱わせる（[] を含めると、配列ではなく組として型が決まる）
type Place = number | string | [] | Place[] | Box | CameraTarget | Vec4[] | Vec2[] | { [name: string]: Place };

export const PLACES = {
  // ---------------------------------------------------------------- 高さ
  river: -12, // 谷の川べり
  fullRiver: { body: 4, height: -6.5 }, // 昔の川。結末で、水がこの高さまで戻る。body は水の番号
  bottom: -33, // これより下へ落ちたら戻れない
  graveRoof: -15.6, // 墓場の天井。この下に川の水はない
  graveFloor: -20, // 墓場の、いちばん高い床
  underGraveMouth: [41, 53, 99, 104], // 谷からのはしごの下。ここだけは、上が空いている
  aboveAll: 24, // 塔より高い。地面の断面を見せ終わる高さ

  // ---------------------------------------------------------------- どこにいるか
  // 部屋の名前 → 場所の名前
  regionZone: {
    cave: 'cave',
    grave: 'grave',
    deep: 'grave',
    root: 'grave',
    den: 'grave',
    burrow: 'grave',
    drift: 'grave',
    haul: 'grave',
    keep: 'grave',
    cist: 'cist',
    shaft: 'cist',
    throat: 'cist',
    f1: 'tower',
    f2: 'tower',
    f3: 'tower',
    pump: 'works',
    fallcave: 'works',
  } as Record<string, string>,
  // 部屋の外。上から順に調べ、どれにも入らなければ広場
  zones: [
    ['roof', [61, 88, -ALL, 66, 11.5, ALL]],
    ['works', [99.5, ALL, -ALL, ALL, -7, ALL]],
    ['works', [96, ALL, 80.5, ALL, -7, 3]],
    ['canyon', [-ALL, ALL, -ALL, ALL, -ALL, -7]],
    ['aqua', [49, ALL, 70, ALL, 6.4, ALL]],
    ['town', [-ALL, 40, -ALL, 71, -1, ALL]],
    ['town', [-ALL, 59.5, -ALL, 71, 0.9, ALL]],
  ],
  plazaFrom: 60, // 広場の名前は、ここより東で出す
  pastBridge: 80, // 壊れた橋より東

  // ---------------------------------------------------------------- 大灯と、鳥と戦う塔の頂
  greatLamp: {
    x: 74.5,
    y: 45.5,
    z: 18,
    brazier: [74.5, 46.3, 20.6],
    fire: [74.5, 46, 22],
    front: { x: 74.5, y: 48.2, z: 18 }, // 最後の思い出が現れる所
    look: { x: 74.5, y: 47, z: 20.5, zoom: 1.35 },
    epilogue: { x: 75.4, y: 50.4, z: 18.4, zoom: 0.44, from: 53 },
    orb: [74.5, 46.4, 24.4], // 鳥から出た火が帰る所
  },
  arena: {
    walk: [64.2, 84.8, 36.2, 55.8],
    leap: [64.4, 84.6, 36.4, 55.4],
    leapAim: [64.6, 84.4, 36.6, 55],
    spitAim: [64.6, 84.4, 36.6, 55.4],
    rim: { x: 64.1, minY: 44, maxY: 55, start: [63.9, 50.5] }, // 戦う前の鳥がとまる縁
    rimSeenFrom: [40, 62], // この間にいる相手をのぞき込む
    bird: { x: 73.9, y: 39.5 }, // 戦いの始まりに鳥が立つ所
    intro: { x: 74.5, y: 39.8, z: 19.6, zoom: 0.44 },
  },
  towerPan: { x: 74.5, y: 58, startZ: 2, endZ: 27, zoom: 1.15 }, // 灯をともした後、塔を見上げる。終わりは、火の消えた大灯と、縁にとまる鳥
  townAtDawn: { x: 42.5, y: 66, z: 2, zoom: 1 }, // 大灯をともした後、町の人が自分を思い出す所
  sourceAtDawn: { x: 66.5, y: 84, z: -8, zoom: 1 }, // その後、川の源の氷がとける所
  riverAtDawn: { x: 24, y: 86, z: -6, zoom: 1 }, // 最後に、川の水が船着き場へ戻る所

  // ---------------------------------------------------------------- 仕掛けの場面
  firstLadder: { look: { x: 67.4, y: 62.6, z: 0, zoom: 1.12 } },
  // 内側からかんぬきを外す戸。出た所を一度見せる
  doors: {
    shrine: { x: 79.4, y: 71.4, z: 0, zoom: 1.1 },
    house: { x: 37.6, y: 66.4, z: 2, zoom: 1.12 },
    dugdoor: { x: 46.4, y: 88.6, z: -20, zoom: 1.1 },
  } as Record<string, CameraTarget>,
  greatGate: {
    look: { x: 74.5, y: 61.5, z: 1.5, zoom: 1.6 },
    slab: { x: 69, y: 62.5, zoom: 1.45 }, // 続いて、塔の外を上がる昇降台
    sound: [74.5, 61, 1],
    dust: [72, 61.8, 5], // x, y, 幅
    open: [74.5, 61],
    // 開いた門から 1 階へ差す夕日
    beams: [
      [76.4, 56.4, 0.07],
      [76.6, 55.6, 0.09],
    ],
    lights: [
      [74.8, 59.6, 1.6],
      [77, 54.6, 1.2],
    ],
    motes: [73, 60.5, 0.3],
  },
  towerLift: { chainY: 62.16, chainTop: 18 },
  // 水車の軸が、岩の中で回す物
  works: {
    mill: [113, 72.7, -4], // 菜種をつぶす杵
    // 壁の歯車: x, y, z, 水車が 1 回まわる間に回る数, 始めの角度
    gears: [
      [117.7, 72.05, -2.7, 1.5, 0],
      [75.6, 40.05, 9.2, -1.5, 0],
      [71.8, 40.05, 8.4, 1.5, -0.15],
    ],
  },
  well: {
    look: { x: 82.5, y: 66.5, z: -9, zoom: 1 },
    sound: [82.5, 66, -2],
    beam: [82.5, 67.2, -6],
    core: [82.4, 67.2, -6],
    spot: [82.5, 66.5, -11.96],
    light: [82.5, 66.6, -10.8],
    motes: [82.5, 66.4, -11.5],
    behind: [80.1, 84.9, 54, 66.9], // ここに立つ人が光に隠れないよう、光を弱める
  },
  sexton: {
    sees: 10.5, // 墓守が、入ってきた者に気づく距離
    door: 55.5, // 墓守は、これより南の出口へは行かない
    intro: { x: 75, y: 47.4, z: -29.5, zoom: 0.75 },
    // 墓守が灯を取り戻すと、この順に灯籠がともる。start から end までの秒数、every: 何本ごとに曲を 1 音進めるか
    finale: [
      { room: 'keep', start: 1.8, end: 5.2, every: 1, look: { x: 75, y: 48, z: -30, zoom: 1 } },
      { room: 'deep', start: 5.9, end: 10.2, every: 3, look: { x: 69.5, y: 79, z: -25, zoom: 1.5 } },
      { room: 'grave', start: 10.9, end: 15, every: 4, look: { x: 46, y: 74, z: -20, zoom: 1.5 } },
    ],
  },
  // 井戸の昇降機の、いちばん下。石のふたが開くと、井戸から光が落ちてくる
  graveLift: {
    floor: -30.5,
    look: { x: 81.2, y: 65, z: -30, zoom: 1.06 },
    sound: [82.5, 66, -20],
    beam: [82.5, 64.7, -27],
    core: [82.4, 64.7, -27],
    spot: [82.5, 66.5, -30.46],
    light: [82.5, 66.6, -29.3],
    motes: [82.5, 66.4, -30],
    behind: [80.1, 84.9, 58, 66.9],
  },
  // 谷の川べりの穴。投げ捨てられた灯籠の山に、上から光が落ちる
  valleyHole: {
    beam: [76.5, 83.2, -22.6],
    core: [76.4, 83.2, -22.6],
    spot: [76.5, 82.6, -28.7],
    light: [76.5, 83, -27.4],
    motes: [76.5, 82.4, -28.4],
    behind: [74, 79.5, 76, 81],
  },
  townWell: {
    look: { x: 27, y: 63.6, z: -11, zoom: 1.1 },
    landing: [27, 62.3, -12],
    behind: [24, 30, 60, 62.6],
    beam: [27, 62.9, -5.5],
    core: [26.9, 62.9, -5.5],
    spot: [27, 62.2, -11.96],
    light: [27, 62.4, -10.6],
    motes: [27, 62.2, -11.6],
  },
  cistern: {
    look: { x: 80, y: 42, z: -11, zoom: 1.7 },
    sound: [80, 45, -12],
    ripples: [66, 38, 28, 15], // x, y, 幅, 奥行き
  },
  greatFall: { look: { x: 93.5, y: 82, z: -4.6, zoom: 1 }, open: [93.5, 82] },
  bridge: { end: [74.8, 80, 6.5], sound: [77, 2], dropped: [77.5, 8] }, // end は、跳ね橋の壊れた端: 北の端 y、南の端 y、下の端 z
  drawbridge: { minY: 76, maxY: 79 },
  longLadder: { aboveFoot: 3.8, endZ: 1.42 }, // 足元からこの高さを過ぎて、地上に出るまでは、地面の断面を見せる
  // 樽を転がす相手が、狙ってくる範囲
  rollers: { roller: [13, 22, 43.5, 63, 1.4, 7], roller2: [88, ALL, -ALL, 32, -14, -0.2] } as Record<string, Box>,
  lastMemory: { id: 'm11', position: [96, 69.7, 4.4] },
  mirrorRoom: [-ALL, 32, -ALL, ALL, -ALL, -19],

  // ---------------------------------------------------------------- 一度だけ見せる眺め
  hub: { x: 73.4, y: 63.4, z: 0, zoom: 1.22, near: 14.5 },
  boat: { from: [19, 35, 56.5, 68.8, 1.3, 2.7], look: { x: 24.4, y: 68.6, z: 0, zoom: 1.1 } },
  bird: { from: [46.5, 54, 37, 48.5, 6, 7.4], look: { x: 58.4, y: 43.4, z: 7, zoom: 1.12 } },

  // ---------------------------------------------------------------- 描画だけが使う場所
  // 開いた近道から広場の灯へ、床の溝を走る光
  grooves: {
    s1: [
      [60.5, 62.7],
      [60.5, 66.2],
      [73.8, 66.2],
    ],
    s4: [
      [66.5, 65.1],
      [66.5, 66.2],
      [73.8, 66.2],
    ],
    s3: [
      [76.5, 62.2],
      [76.5, 66.2],
      [75.2, 66.2],
    ],
    s2: [
      [80.9, 66.2],
      [75.2, 66.2],
    ],
    s5: [
      [60, 66.2],
      [73.8, 66.2],
    ],
  } as Record<Shortcut, Vec2[]>,
  groovesMid: [67, 65.4],
  // 部屋の窓: x, y, 窓の高さ, 床の高さ
  windows: {
    f1: [
      [69, 40, 3.4, 0],
      [80, 40, 3.4, 0],
    ],
    f2: [[69, 40, 9.2, 6]],
    f3: [[75, 40, 15.4, 12]],
    shaft: [
      [93, 24, 1.4, -4.5],
      [98, 24, 1.4, -4.5],
    ],
    cist: [[94.2, 36, -7, -9]],
  } as Record<string, Vec4[]>,
  // 頭上の水道橋と階段。下や陰を歩く間は消して見せる
  overhead: {
    pit: [88.9, 99.6, 73.6, 80.2, 3.4, 5.6], // 流れのあるくぼ地
    plaza: [59.4, 89.2, 66.9, 80.4],
    stairs: [53.4, 60.4, 65.7, 70.6],
    below: 2.7,
    bridgeTiles: [50, 75, 99, 79],
    stairTiles: [55, 66, 57, 74],
    stairWall: [69, 75],
  },
  // 地下へ降りる間も中を見せない建物: minX, minY, maxX, maxY, 高さ
  closedHouses: [
    [61, 34, 87, 61],
    [36, 58, 47, 64],
    [82, 74, 86, 78, 4.6],
  ],
  // 谷の縁から墓場へ降りる口
  graveMouth: { x: 46.5, brink: 98.8, half: 7.4, z: -12.4, clear: { y: 96, half: 11 } },
  // 滝つぼの深い所: 中心の x と y、横と縦の半径
  deepPool: [93.5, 84, 3.7, 3] as Vec4,
  nearBank: 114, // 谷の手前の岸が始まる行
  // 題名の画面でカメラが回る道
  titlePath: [
    [74.5, 26],
    [74.5, 47],
    [74.5, 63],
    [57, 60],
    [33, 57],
    [37, 80],
    [70, 92],
    [108, 88],
    [112, 70],
    [92, 58],
  ],
  picture: { left: 5, top: -7, width: 130, height: 118 }, // 最後の絵に写す範囲
} satisfies Record<string, Place>;
