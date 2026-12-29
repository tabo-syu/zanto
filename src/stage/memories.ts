// 町の記憶の 15 の場面。何かが起きた場所に、その最初の瞬間が火の粉として止まっていて、触れると続きが動く

const PI = Math.PI;
/** [時刻, 値] の並び。その時刻から、次の値になる */
export type Keys<Value> = [number, Value][];
/** ずっと同じ数か、[時刻, 数] の並び。間は滑らかにつなぐ */
export type Track = number | Keys<number>;
/** 場面に出る人・鳥・物。場所は、場面の起きた所からのタイル数 */
export interface Actor {
  kind: FolkKind | ThingKind | 'bird';
  /** 道のり [時刻, x, y, z?] */
  path: [time: number, x: number, y: number, z?: number][];
  /** 立っている間の向き */
  facing?: Keys<number>;
  /** 向きを変えない */
  face?: number;
  /** 0: 動いても歩かない */
  stepRate?: number;
  /** 姿勢と、手に持つ物 */
  stance?: Keys<FolkStance | BirdStance>;
  held?: Keys<Held | null>;
  /** 現れる時刻と、消える時刻 */
  appearAt?: number;
  leaveAt?: number;
  /** 鳥の大きさ */
  scale?: number;
  /** 物の数や、割れ具合 */
  amount?: Keys<number>;
  angle?: Track;
  lamp?: Track;
  lit?: Track;
  cap?: Track;
  tip?: Track;
  fire?: Track;
  gulp?: Track;
  shake?: Track;
  wind?: Track;
  peckHeight?: number;
  /** かぶった灯が、赤く変わる時刻 */
  bad?: number;
  /** 首に赤い襟巻きを巻く時刻。主人公の襟巻きと同じ物 */
  scarfAt?: number;
  /** 道のりの終わりから主人公の所へ歩き、この時刻に重なる */
  joinsHeroAt?: number;
  real?: number;
}
/** 町の記憶の一場面 */
export interface Scene {
  id: string;
  /** 何番目に起きたか */
  order: number;
  /** 語られる言葉。2 行までにする */
  text: string;
  /** 長さ（秒） */
  length: number;
  actors: Actor[];
  /** まわりの暗さ */
  dark?: Track;
  /** 風が吹いている間の長さ */
  wind?: number;
  /** 吹雪いている間の長さ */
  snow?: number;
  /** 言葉が出るまでの時間 */
  textDelay?: number;
}
// one entry per scene, in the order in which it happened
const TOLD: Omit<Scene, 'order'>[] = [
  {
    id: 'm1',
    text: '屋根の上で 火守りの娘が\n卵を 見つけた',
    length: 6.4,
    actors: [
      {
        kind: 'nest',
        path: [[0, 0.62, 0.34]],
        amount: [
          [0, 1],
          [1.5, 0],
        ],
      },
      {
        kind: 'girl',
        path: [[0, 0, 0]],
        facing: [
          [0, 0.5],
          [2.4, 1.4],
          [3.6, 0.1],
        ],
        stance: [
          [0, 'crouch'],
          [0.6, 'low'],
          [1.7, 'hold'],
          [2.5, 'up'],
          [3.8, 'hold'],
        ],
        held: [[1.5, 'egg']],
      },
      {
        kind: 'keeper',
        appearAt: 1.1,
        path: [
          [1.2, 3.6, -0.5],
          [2.9, 1.15, 0.1],
        ],
        facing: [[2.9, 3.0]],
        stance: [
          [3.2, 'low'],
          [5, 'stand'],
        ],
      },
    ],
  },
  {
    id: 'm2',
    text: 'かえった ひなは\n灯籠の火を 食べた',
    length: 6.4,
    actors: [
      {
        kind: 'floorlamp',
        path: [[0, 0.95, 0.1]],
        lamp: [
          [0, 1],
          [2.8, 1],
          [3.1, 0],
        ],
      },
      {
        kind: 'egg',
        leaveAt: 1.75,
        path: [[0, 0.22, 0.34]],
        shake: [
          [0.3, 0],
          [0.6, 1],
        ],
        amount: [[1.1, 1]],
      },
      { kind: 'shell', appearAt: 1.7, path: [[0, 0.22, 0.36]] },
      {
        kind: 'bird',
        scale: 0.32,
        appearAt: 1.6,
        path: [
          [1.7, 0.24, 0.34],
          [2.1, 0.24, 0.34],
          [2.45, 0.55, 0.26],
        ],
        facing: [[0, 0]],
        stance: [
          [0, 'idle'],
          [2.5, 'peck'],
          [3.2, 'idle'],
          [3.7, 'flap'],
          [4.5, 'idle'],
        ],
        fire: [
          [2.8, 0],
          [3.2, 1],
        ],
      },
      {
        kind: 'girl',
        path: [[0, -0.62, 0]],
        facing: [[0, 0.15]],
        stance: [
          [0, 'sit'],
          [1.3, 'crouch'],
          [3.3, 'stand'],
          [3.6, 'up'],
          [4.7, 'crouch'],
        ],
      },
    ],
  },
  {
    id: 'm3',
    text: '飛べない鳥は 娘と\n風に乗ることを 覚えた',
    length: 6,
    actors: [
      {
        kind: 'bird',
        scale: 0.78,
        path: [
          [0, -0.35, 0.3, 0],
          [2.3, -0.35, 0.3, 0],
          [2.7, -1.2, 0.3, 0.5],
          [5.2, -8, 1.7, -4.4],
        ],
        facing: [[0, PI]],
        stance: [
          [0, 'idle'],
          [0.9, 'flap'],
          [2.4, 'glide'],
        ],
      },
      {
        kind: 'girl',
        path: [[0, 0.72, 0]],
        facing: [[0, 2.9]],
        stance: [
          [0, 'spread'],
          [0.5, 'up'],
          [0.85, 'spread'],
          [1.2, 'up'],
          [1.55, 'spread'],
          [1.9, 'up'],
          [3.6, 'wave'],
        ],
      },
    ],
  },
  {
    id: 'm4',
    text: '祭りの夜 鳥は 娘を乗せて\n町を 歩いた',
    length: 6.8,
    actors: [
      {
        kind: 'bird',
        scale: 1,
        path: [
          [0, -1.2, 0.7],
          [1.5, 0.1, 1.3],
          [3, 1.4, 0.6],
          [4.4, 0.3, -0.3],
          [5.8, -1.1, 0.3],
          [6.8, -1.6, 0.9],
        ],
      },
      {
        kind: 'girl',
        path: [
          [0, -1.2, 0.72, 0.74],
          [1.5, 0.1, 1.32, 0.74],
          [3, 1.4, 0.62, 0.74],
          [4.4, 0.3, -0.28, 0.74],
          [5.8, -1.1, 0.32, 0.74],
          [6.8, -1.6, 0.92, 0.74],
        ],
        stance: [
          [0, 'sit'],
          [1, 'up'],
          [2.4, 'sit'],
          [3.6, 'wave'],
        ],
        stepRate: 0,
      },
      { kind: 'woman', path: [[0, -1.9, -1.4]], facing: [[0, 1.2]], stance: [[0, 'dance']], held: [[0, 'lamps']] },
      { kind: 'man', path: [[0, 1.8, -1.5]], facing: [[0, 1.9]], stance: [[0, 'dance']] },
      { kind: 'old', path: [[0, 1.9, 1.7]], facing: [[0, 2.6]], stance: [[0, 'dance']], held: [[0, 'lamp']] },
    ],
  },
  {
    id: 'm5',
    text: '水車が 油をしぼり\nその油で 町の灯が ともった',
    length: 6.6,
    actors: [
      {
        kind: 'vat',
        path: [[0, 1.1, -1]],
        amount: [
          [0, 0],
          [0.5, 3],
        ],
      },
      {
        kind: 'man',
        path: [[0, 0.25, -0.85]],
        facing: [[0, 0]],
        stance: [
          [0, 'reach'],
          [3.4, 'stand'],
        ],
      },
      {
        kind: 'man',
        path: [
          [0, -1.6, 3.2],
          [2.6, -1.5, 0.4],
        ],
        facing: [[2.6, -0.6]],
        stance: [
          [2.8, 'low'],
          [4, 'stand'],
        ],
        held: [[0, 'yoke']],
      },
      {
        kind: 'woman',
        path: [[0, 1.75, 0.5]],
        facing: [[0, 2.9]],
        stance: [
          [0, 'stand'],
          [2.6, 'reach'],
          [4.4, 'stand'],
        ],
        held: [[0, 'lamp']],
      },
      {
        kind: 'girl',
        path: [
          [0, -0.4, 1.5],
          [1.2, -0.4, 1.5],
          [2.7, 0.75, 0.75],
        ],
        facing: [[0, -0.6]],
        stance: [
          [0, 'hold'],
          [3.4, 'up'],
        ],
        held: [[0, 'lamp']],
        lamp: [
          [0, 0],
          [3, 0],
          [3.4, 1],
        ],
      },
    ],
  },
  {
    id: 'm15',
    text: '火守りが 最後の火を ともし\n墓守が 土を かけた',
    length: 8,
    actors: [
      {
        kind: 'grave',
        path: [[0, 0, -0.2]],
        lamp: [
          [0, 0],
          [1.7, 0],
          [2.1, 1],
          [4.6, 0.8],
          [5.6, 0.15],
          [6.4, 0],
        ],
        amount: [
          [0, 0],
          [4.4, 1],
          [5.3, 2],
          [6.2, 3],
        ],
      },
      {
        kind: 'keeper',
        path: [
          [0, -1.1, 0.3],
          [2.6, -1.1, 0.3],
          [3.6, -2.3, 0.5],
        ],
        facing: [
          [0, -0.3],
          [3.6, -0.2],
        ],
        stance: [
          [0, 'crouch'],
          [1.2, 'low'],
          [2.4, 'stand'],
          [4.2, 'bow'],
        ],
        held: [
          [0, 'lamp'],
          [4.2, null],
        ],
      },
      {
        kind: 'sexton',
        path: [[0, 1.6, 0.2]],
        facing: [[0, PI]],
        stance: [
          [0, 'hold'],
          [3.9, 'low'],
          [4.3, 'swing'],
          [4.8, 'low'],
          [5.2, 'swing'],
          [5.7, 'low'],
          [6.1, 'swing'],
          [6.7, 'hold'],
        ],
        held: [[0, 'spade']],
      },
      {
        kind: 'woman',
        path: [[0, 0.5, 1.5]],
        facing: [[0, -1.7]],
        stance: [
          [0, 'stand'],
          [2.6, 'bow'],
        ],
      },
    ],
  },
  {
    id: 'm6',
    text: '大灯の熱でも 大寒波は 防げず\n川の源は 凍り 最後の舟が 出た',
    length: 8.4,
    snow: 8,
    actors: [
      {
        kind: 'boat',
        path: [
          [0, 3.1, 0.9],
          [6.2, 3.1, 0.9],
          [8.4, 9.2, 3.4],
        ],
      },
      {
        kind: 'woman',
        leaveAt: 2.7,
        path: [
          [0, 0.3, 0.4],
          [0.5, 0.3, 0.4],
          [2.4, 2.5, 0.8],
        ],
      },
      {
        kind: 'man',
        leaveAt: 3.8,
        path: [
          [0, -0.2, 1.5],
          [1.2, -0.2, 1.5],
          [3.6, 2.5, 1.1],
        ],
        held: [[0, 'bundle']],
      },
      {
        kind: 'old',
        leaveAt: 6.2,
        path: [
          [0, -0.5, -0.5],
          [1.8, -0.5, -0.5],
          [2.9, 0.4, 0.1],
          [4.4, 0.4, 0.1],
          [6.1, 2.4, 0.8],
        ],
        facing: [
          [0, 0],
          [2.9, -PI / 2],
        ],
        stance: [
          [0, 'stand'],
          [3.1, 'bow'],
          [4.2, 'stand'],
        ],
        held: [[0, 'bundle']],
      },
      {
        kind: 'teen',
        path: [[0, 0.4, 2.6]],
        facing: [
          [0, 0],
          [6.6, 0.5],
        ],
        stance: [
          [0, 'stand'],
          [1.4, 'wave'],
          [7.4, 'droop'],
        ],
      },
    ],
  },
  {
    id: 'm7',
    text: '残りの水を守るため 水門を閉めた\nその日から 水車は 動かない',
    length: 6.4,
    actors: [
      {
        kind: 'crank',
        path: [[0, 0, -0.9]], // on the valve itself
        angle: [
          [0, 0],
          [2.8, 5.4],
        ],
      },
      {
        kind: 'man',
        path: [
          [0, -1.05, -0.7],
          [0.7, -0.85, -0.6],
          [1.4, -1.05, -0.7],
          [2.1, -0.85, -0.6],
          [2.8, -1, -0.7],
        ],
        facing: [[0, 0]],
        stance: [
          [0, 'push'],
          [3.1, 'droop'],
        ],
        face: 0,
      },
      {
        kind: 'watch',
        path: [
          [0, 0.95, -0.6],
          [0.7, 1.15, -0.7],
          [1.4, 0.95, -0.6],
          [2.1, 1.15, -0.7],
          [2.8, 1.05, -0.6],
        ],
        facing: [[0, PI]],
        stance: [
          [0, 'push'],
          [3.4, 'sit'],
        ],
        face: PI,
      },
      {
        kind: 'keeper',
        path: [[0, 0.1, 0.7]],
        facing: [
          [0, -1.4],
          [3.6, 1.2],
        ],
        stance: [
          [0, 'stand'],
          [4, 'droop'],
        ],
        held: [[0, 'lamp']],
      },
    ],
  },
  {
    id: 'm8',
    text: '油が尽き 町の灯は\n一つずつ 消された',
    length: 7,
    dark: [
      [0, 0.5],
      [4, 1],
    ],
    actors: [
      ...[-1.2, -0.2, 0.8, 1.8].map((x, i): Actor => ({
        kind: 'post',
        path: [[0, x, 1.05]],
        lamp: [
          [1 + i * 0.95, 1],
          [1.2 + i * 0.95, 0],
        ],
      })),
      {
        kind: 'woman',
        path: [
          [0, -1.5, 0.35],
          [0.5, -1.5, 0.35],
          [0.8, -1.2, 0.35],
          [1.3, -1.2, 0.35],
          [1.75, -0.3, 0.35],
          [2.25, -0.3, 0.35],
          [2.7, 0.7, 0.35],
          [3.2, 0.7, 0.35],
          [3.65, 1.6, 0.35],
          [4.6, 1.6, 0.35],
          [5.2, 1.3, -0.1],
        ],
        facing: [
          [0, 1.2],
          [5.2, 3.3],
        ],
        stance: [
          [0, 'reach'],
          [4.6, 'stand'],
          [5.3, 'low'],
        ],
        held: [
          [0, 'snuff'],
          [4.6, null],
        ],
        tip: 1.15,
      },
      {
        kind: 'girl',
        path: [[0, 0.55, -0.3]],
        facing: [
          [0, 1.6],
          [4.6, 0.1],
        ],
        stance: [[0, 'hold']],
        held: [[0, 'lamp']],
      },
    ],
  },
  {
    id: 'm9',
    text: '腹をすかせた鳥に\n娘は 自分の灯を 分けた',
    length: 6.6,
    dark: 1,
    actors: [
      {
        kind: 'bird',
        scale: 1.25,
        path: [[0, -0.45, -0.7]],
        facing: [[0, 0]],
        stance: [
          [0, 'sit'],
          [2.2, 'peck'],
          [3.5, 'sit'],
        ],
        peckHeight: 7,
        fire: [
          [2.7, 0],
          [3.3, 0.9],
        ],
      },
      {
        kind: 'teen',
        path: [
          [0, 1.1, 1.3],
          [0.4, 1.1, 1.3],
          [1.6, 0.95, -0.1],
          [3.6, 0.95, -0.1],
          [4.2, 0.35, -0.3],
        ],
        facing: [
          [1.6, PI],
          [4.2, 3],
        ],
        stance: [
          [0, 'stand'],
          [1.7, 'crouch'],
          [3.4, 'stand'],
          [4.2, 'hug'],
        ],
        held: [[0, 'lamp']],
        lamp: [
          [2.6, 1],
          [3, 0],
        ],
      },
    ],
  },
  {
    id: 'm10',
    text: '火を盗んだと 夜番は 鳥を追い\n娘は その前に 立った',
    length: 6.6,
    actors: [
      {
        kind: 'floorlamp',
        path: [[0, 2.2, 0]],
        lamp: [
          [0, 1],
          [0.7, 0.3],
        ],
      },
      {
        kind: 'bird',
        scale: 1.3,
        path: [
          [0, 0.6, -0.2],
          [2.6, 0.6, -0.2],
          [5, 7, -0.8],
        ],
        facing: [[0, 0]],
        stance: [
          [0, 'peck'],
          [0.9, 'flap'],
          [2.4, 'idle'],
        ],
        fire: [
          [0, 0.2],
          [1, 0.7],
        ],
      },
      {
        kind: 'watch',
        path: [
          [0, -3.3, 0.5],
          [0.5, -3.3, 0.5],
          [1.5, -1.7, 0.2],
          [3.4, -1.7, 0.2],
          [4.2, -2.2, 0.3],
        ],
        facing: [[0, 0]],
        stance: [
          [0, 'swing'],
          [2.8, 'guard'],
          [4.3, 'droop'],
        ],
        held: [[0, 'blade']],
        tip: [
          [0, 0.95],
          [2.6, 0.95],
          [3.1, -0.1],
        ],
        face: 0,
      },
      {
        kind: 'teen',
        appearAt: 0.9,
        path: [
          [0.9, -0.3, -2.6],
          [1.55, -0.6, 0.1],
        ],
        facing: [[1.55, PI]],
        stance: [
          [1.45, 'spread'],
          [4.4, 'stand'],
        ],
      },
    ],
  },
  {
    id: 'm11',
    text: '闇の中で 見失わないように\n人は 灯籠を かぶった',
    length: 7,
    dark: 1,
    actors: [
      ...(
        [
          ['man', -1.75, 0.3, 0, 'reach'],
          ['watch', -0.95, -0.05, PI, 'bow'],
          ['old', 1.2, 0.5, 0, 'reach'],
        ] as const
      ).map(([kind, x, y, facing, lastStance], i): Actor => ({
        kind,
        path: [[0, x, y]],
        facing: [
          [0, PI / 2],
          [4.9, facing],
        ],
        stance: [
          [0, 'hold'],
          [0.8 + i * 0.85, 'head'],
          [1.9 + i * 0.85, 'stand'],
          [5, lastStance],
        ],
        held: [
          [0, 'big'],
          [1 + i * 0.85, null],
        ],
        cap: [
          [0.99 + i * 0.85, 0],
          [1 + i * 0.85, 0.01],
          [1.6 + i * 0.85, 1],
        ],
      })),
      {
        // the daughter alone does not put hers on: it is the lantern that lies here afterwards
        kind: 'teen',
        path: [[0, 0, 0.4]],
        facing: [
          [0, PI / 2],
          [1.7, PI],
          [3.4, 0],
          [4.9, PI / 2],
        ],
        stance: [[0, 'hold']],
        held: [[0, 'big']],
      },
    ],
  },
  {
    id: 'm12',
    text: 'かぶった灯が 消えると\n人は 自分が誰かを 忘れた',
    length: 7.4,
    dark: 1,
    actors: [
      {
        kind: 'man',
        cap: 1,
        path: [
          [0, -1.5, 0.2],
          [2.4, -1.5, 0.2],
        ],
        facing: [
          [0, 0.2],
          [1.6, 1.6],
        ],
        stance: [
          [0, 'stand'],
          [1.6, 'droop'],
        ],
        lit: [
          [0.8, 1],
          [1, 0.3],
          [1.2, 0.9],
          [1.6, 0],
          [5.7, 0],
          [6.1, 0.95],
        ],
        bad: 5.4,
      },
      {
        kind: 'watch',
        cap: 1,
        path: [
          [0, 0, 0],
          [1.7, 0, 0],
          [2.1, -0.6, 0.1],
          [3.2, -0.6, 0.1],
          [3.6, 0.5, 0.1],
        ],
        facing: [
          [0, 1.6],
          [2.1, PI],
          [3.6, 0],
          [4.9, 1.6],
        ],
        stance: [
          [0, 'stand'],
          [2.1, 'reach'],
          [3.2, 'stand'],
          [3.6, 'reach'],
          [4.9, 'droop'],
        ],
        lit: [
          [4, 1],
          [4.2, 0.3],
          [4.4, 0.8],
          [4.8, 0],
          [5.7, 0],
          [6.1, 0.95],
        ],
        bad: 5.4,
      },
      {
        kind: 'old',
        cap: 1,
        path: [[0, 1.5, 0.3]],
        facing: [
          [0, 2.9],
          [3.1, 1.6],
        ],
        stance: [
          [0, 'stand'],
          [3.1, 'droop'],
        ],
        lit: [
          [2.3, 1],
          [2.5, 0.4],
          [2.7, 0.9],
          [3.1, 0],
          [5.7, 0],
          [6.1, 0.95],
        ],
        bad: 5.4,
      },
    ],
  },
  {
    id: 'm13',
    text: '火守りは 火を探して 谷へ下り\n戻って こなかった',
    length: 8,
    dark: 0.9,
    actors: [
      {
        kind: 'keeper',
        leaveAt: 7.2,
        path: [
          [0, -0.2, 0],
          [4.2, -0.2, 0],
          [7.2, -5.8, 0.7],
        ],
        facing: [
          [0, 0],
          [1.9, 0.6],
        ],
        stance: [
          [0, 'reach'],
          [1.9, 'low'],
          [3.7, 'stand'],
        ],
        held: [[0, 'lamp']],
        scarfAt: 3,
      },
      {
        kind: 'woman',
        path: [[0, 1.5, -0.1]],
        facing: [[0, PI]],
        stance: [
          [0, 'reach'],
          [1.8, 'hold'],
          [5.8, 'droop'],
        ],
        held: [[0, 'lamp']],
        lamp: [
          [1, 0],
          [1.4, 1],
        ],
      },
      {
        kind: 'teen',
        path: [
          [0, 1, 0.75],
          [1.8, 1, 0.75],
          [2.4, 0.5, 0.5],
          [4.4, 0.5, 0.5],
          [5.2, -0.7, 0.7],
        ],
        facing: [
          [0, 3.3],
          [2.4, 3.4],
          [5.2, PI],
        ],
        stance: [
          [0, 'hold'],
          [2.5, 'hug'],
          [3.5, 'stand'],
          [5.2, 'reach'],
          [6.8, 'droop'],
        ],
        // she winds it round his neck: the hero has worn it from the first minute
        held: [
          [0, 'scarf'],
          [3, null],
        ],
      },
    ],
  },
  {
    id: 'm14',
    text: '消えかけた 大灯の火を\n鳥は のみこんで 守った',
    length: 7.8,
    dark: 1,
    wind: 3.4,
    actors: [
      {
        kind: 'bowl',
        path: [[0, 0, -0.2]],
        lamp: [
          [0, 0.8],
          [0.8, 0.5],
          [1.3, 0.75],
          [2, 0.38],
          [2.5, 0.5],
          [3.1, 0.2],
          [3.6, 0],
        ],
        wind: [
          [0, 1],
          [1.6, 0.5],
        ],
      },
      {
        kind: 'bird',
        scale: 1.6,
        path: [
          [0, -3.3, 0.1],
          [1.3, -1.45, 0],
        ],
        facing: [[1.3, 0]],
        stance: [
          [0, 'idle'],
          [1.4, 'shield'],
          [2.9, 'peck'],
          [3.9, 'gulp'],
          [5.6, 'sit'],
        ],
        peckHeight: 9,
        fire: [
          [3.5, 0],
          [4.6, 1.25],
        ],
        gulp: [
          [3.9, 0],
          [4.7, 1],
        ],
      },
      {
        kind: 'teen',
        path: [
          [0, 1.5, 0.25],
          [4.9, 1.5, 0.25],
          [5.9, -0.35, 0.45],
        ],
        facing: [
          [0, PI],
          [5.9, PI],
        ],
        stance: [
          [0, 'spread'],
          [3, 'hold'],
          [4.9, 'stand'],
          [5.9, 'hug'],
        ],
      },
    ],
  },
];
export const MEMORIES: Scene[] = TOLD.map((scene, i) => ({ ...scene, order: i }));
// for whoever has found them all: at dawn somebody comes up the stairs. She has kept the fire in the house, as her mother wrote
export const EPILOGUE: Scene = {
  id: 'epilogue',
  order: 0,
  text: 'おかえりなさい',
  textDelay: 6.3,
  length: 11,
  dark: 0,
  actors: [
    {
      kind: 'egg',
      real: 1,
      leaveAt: 5.05,
      path: [[0, 1.75, 0.35]],
      shake: [
        [3.2, 0],
        [3.5, 0.5],
        [3.8, 0],
      ],
    },
    {
      kind: 'teen',
      real: 1,
      path: [
        [0, 0.5, 7.6],
        [3.6, 1.35, 1.25],
        [4.2, 1.35, 1.0],
      ],
      facing: [
        [4.2, -0.6],
        [6, -2.4],
      ],
      stance: [
        [0, 'stand'],
        [4.3, 'crouch'],
        [5.4, 'hold'],
      ],
      held: [
        [0, 'lamp'],
        [4.2, null],
        [5, 'egg'],
      ],
    },
    {
      // he was the lamplighter all along
      kind: 'keeper',
      appearAt: 7,
      leaveAt: 10.1,
      path: [
        [0, -1.9, 1.9],
        [8.1, -1.9, 1.9],
      ],
      facing: [[0, -0.5]],
      stance: [[0, 'stand']],
      scarfAt: 0,
      joinsHeroAt: 9.7,
    },
    {
      kind: 'woman',
      appearAt: 7.3,
      leaveAt: 10.4,
      path: [[0, -2.9, 1.6]],
      facing: [[0, -0.3]],
      stance: [[0, 'stand']],
    },
    {
      kind: 'bird',
      scale: 1.7,
      appearAt: 7.6,
      leaveAt: 10.6,
      path: [[0, 3.6, 1.7]],
      facing: [[0, PI]],
      stance: [
        [0, 'idle'],
        [8.8, 'sit'],
      ],
    },
  ],
};
export const memoryOf = (id: string) => MEMORIES.find((scene) => scene.id === id);

export type FolkKind = 'man' | 'woman' | 'girl' | 'teen' | 'keeper' | 'old' | 'watch' | 'sexton';
export type ThingKind =
  | 'nest'
  | 'egg'
  | 'shell'
  | 'floorlamp'
  | 'post'
  | 'bowl'
  | 'crank'
  | 'vat'
  | 'boat'
  | 'flame'
  | 'grave';
/** 人の姿勢と、鳥の姿勢 */
export type FolkStance =
  | 'stand'
  | 'crouch'
  | 'sit'
  | 'reach'
  | 'low'
  | 'up'
  | 'wave'
  | 'hold'
  | 'spread'
  | 'bow'
  | 'droop'
  | 'hug'
  | 'head'
  | 'push'
  | 'guard'
  | 'swing'
  | 'dance';
export type BirdStance = 'idle' | 'walk' | 'peck' | 'gulp' | 'sit' | 'flap' | 'glide' | 'shield';
/** 手に持つ物 */
export type Held =
  | 'lamp'
  | 'lamps'
  | 'egg'
  | 'big'
  | 'bundle'
  | 'yoke'
  | 'cask'
  | 'snuff'
  | 'blade'
  | 'scarf'
  | 'spade';
