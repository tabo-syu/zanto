'use strict';
// 町の記憶: fourteen small scenes. Where something happened, its first moment stands still as embers; touch it and it goes on.
(() => {
  const { clamp, lerp, sat, smooth, damp, hash, PUP } = Z;
  const G = Z.G,
    V = Z.V,
    PI = Math.PI;
  // one entry per scene, in the order in which it happened. s: what is said. len: seconds. act: the actors, in tiles from the place
  //   p [[t, x, y, z?], …] way   d [[t, direction]] while it stands   a [[t, pose]]   h [[t, what it holds]]   everything else: a number, or [[t, number], …] in between which it glides
  const S = (Z.MEMS = [
    {
      id: 'm1',
      s: '屋根の上で 火守りの娘が\n卵を 見つけた',
      len: 6.4,
      act: [
        {
          k: 'nest',
          p: [[0, 0.62, 0.34]],
          n: [
            [0, 1],
            [1.5, 0],
          ],
        },
        {
          k: 'girl',
          p: [[0, 0, 0]],
          d: [
            [0, 0.5],
            [2.4, 1.4],
            [3.6, 0.1],
          ],
          a: [
            [0, 'crouch'],
            [0.6, 'low'],
            [1.7, 'hold'],
            [2.5, 'up'],
            [3.8, 'hold'],
          ],
          h: [[1.5, 'egg']],
        },
        {
          k: 'keeper',
          in: 1.1,
          p: [
            [1.2, 3.6, -0.5],
            [2.9, 1.15, 0.1],
          ],
          d: [[2.9, 3.0]],
          a: [
            [3.2, 'low'],
            [5, 'stand'],
          ],
        },
      ],
    },
    {
      id: 'm2',
      s: 'かえった ひなは\n灯籠の火を 食べた',
      len: 6.4,
      act: [
        {
          k: 'floorlamp',
          p: [[0, 0.95, 0.1]],
          lamp: [
            [0, 1],
            [2.8, 1],
            [3.1, 0],
          ],
        },
        {
          k: 'egg',
          out: 1.75,
          p: [[0, 0.22, 0.34]],
          shake: [
            [0.3, 0],
            [0.6, 1],
          ],
          n: [[1.1, 1]],
        },
        { k: 'shell', in: 1.7, p: [[0, 0.22, 0.36]] },
        {
          k: 'bird',
          g: 0.32,
          in: 1.6,
          p: [
            [1.7, 0.24, 0.34],
            [2.1, 0.24, 0.34],
            [2.45, 0.55, 0.26],
          ],
          d: [[0, 0]],
          a: [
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
          k: 'girl',
          p: [[0, -0.62, 0]],
          d: [[0, 0.15]],
          a: [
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
      s: '飛べない鳥は 娘と\n風に乗ることを 覚えた',
      len: 6,
      act: [
        {
          k: 'bird',
          g: 0.78,
          p: [
            [0, -0.35, 0.3, 0],
            [2.3, -0.35, 0.3, 0],
            [2.7, -1.2, 0.3, 0.5],
            [5.2, -8, 1.7, -4.4],
          ],
          d: [[0, PI]],
          a: [
            [0, 'idle'],
            [0.9, 'flap'],
            [2.4, 'glide'],
          ],
        },
        {
          k: 'girl',
          p: [[0, 0.72, 0]],
          d: [[0, 2.9]],
          a: [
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
      s: '祭りの夜 鳥は 娘を乗せて\n町を 歩いた',
      len: 6.8,
      act: [
        {
          k: 'bird',
          g: 1,
          p: [
            [0, -1.2, 0.7],
            [1.5, 0.1, 1.3],
            [3, 1.4, 0.6],
            [4.4, 0.3, -0.3],
            [5.8, -1.1, 0.3],
            [6.8, -1.6, 0.9],
          ],
        },
        {
          k: 'girl',
          p: [
            [0, -1.2, 0.72, 0.74],
            [1.5, 0.1, 1.32, 0.74],
            [3, 1.4, 0.62, 0.74],
            [4.4, 0.3, -0.28, 0.74],
            [5.8, -1.1, 0.32, 0.74],
            [6.8, -1.6, 0.92, 0.74],
          ],
          a: [
            [0, 'sit'],
            [1, 'up'],
            [2.4, 'sit'],
            [3.6, 'wave'],
          ],
          mvk: 0,
        },
        { k: 'woman', p: [[0, -1.9, -1.4]], d: [[0, 1.2]], a: [[0, 'dance']], h: [[0, 'lamps']] },
        { k: 'man', p: [[0, 1.8, -1.5]], d: [[0, 1.9]], a: [[0, 'dance']] },
        { k: 'old', p: [[0, 1.9, 1.7]], d: [[0, 2.6]], a: [[0, 'dance']], h: [[0, 'lamp']] },
      ],
    },
    {
      id: 'm5',
      s: '水車が 油をしぼり\nその油で 町の灯が ともった',
      len: 6.6,
      act: [
        {
          k: 'vat',
          p: [[0, 1.1, -1]],
          n: [
            [0, 0],
            [0.5, 3],
          ],
        },
        {
          k: 'man',
          p: [[0, 0.25, -0.85]],
          d: [[0, 0]],
          a: [
            [0, 'reach'],
            [3.4, 'stand'],
          ],
        },
        {
          k: 'man',
          p: [
            [0, -1.6, 3.2],
            [2.6, -1.5, 0.4],
          ],
          d: [[2.6, -0.6]],
          a: [
            [2.8, 'low'],
            [4, 'stand'],
          ],
          h: [[0, 'yoke']],
        },
        {
          k: 'woman',
          p: [[0, 1.75, 0.5]],
          d: [[0, 2.9]],
          a: [
            [0, 'stand'],
            [2.6, 'reach'],
            [4.4, 'stand'],
          ],
          h: [[0, 'lamp']],
        },
        {
          k: 'girl',
          p: [
            [0, -0.4, 1.5],
            [1.2, -0.4, 1.5],
            [2.7, 0.75, 0.75],
          ],
          d: [[0, -0.6]],
          a: [
            [0, 'hold'],
            [3.4, 'up'],
          ],
          h: [[0, 'lamp']],
          lamp: [
            [0, 0],
            [3, 0],
            [3.4, 1],
          ],
        },
      ],
    },
    {
      id: 'm6',
      s: '川が細ると 荷の舟は 来なくなり\n人は 最後の舟で 町を出た',
      len: 8.4,
      act: [
        {
          k: 'boat',
          p: [
            [0, 3.1, 0.9],
            [6.2, 3.1, 0.9],
            [8.4, 9.2, 3.4],
          ],
        },
        {
          k: 'woman',
          out: 2.7,
          p: [
            [0, 0.3, 0.4],
            [0.5, 0.3, 0.4],
            [2.4, 2.5, 0.8],
          ],
        },
        {
          k: 'man',
          out: 3.8,
          p: [
            [0, -0.2, 1.5],
            [1.2, -0.2, 1.5],
            [3.6, 2.5, 1.1],
          ],
          h: [[0, 'bundle']],
        },
        {
          k: 'old',
          out: 6.2,
          p: [
            [0, -0.5, -0.5],
            [1.8, -0.5, -0.5],
            [2.9, 0.4, 0.1],
            [4.4, 0.4, 0.1],
            [6.1, 2.4, 0.8],
          ],
          d: [
            [0, 0],
            [2.9, -PI / 2],
          ],
          a: [
            [0, 'stand'],
            [3.1, 'bow'],
            [4.2, 'stand'],
          ],
          h: [[0, 'bundle']],
        },
        {
          k: 'teen',
          p: [[0, 0.4, 2.6]],
          d: [
            [0, 0],
            [6.6, 0.5],
          ],
          a: [
            [0, 'stand'],
            [1.4, 'wave'],
            [7.4, 'droop'],
          ],
        },
      ],
    },
    {
      id: 'm7',
      s: '残りの水を守るため 水門を閉めた\nその日から 水車は 動かない',
      len: 6.4,
      act: [
        {
          k: 'crank',
          p: [[0, 0, -0.9]],
          a0: [
            [0, 0],
            [2.8, 5.4],
          ],
        },
        {
          k: 'man',
          p: [
            [0, -1.05, -0.7],
            [0.7, -0.85, -0.6],
            [1.4, -1.05, -0.7],
            [2.1, -0.85, -0.6],
            [2.8, -1, -0.7],
          ],
          d: [[0, 0]],
          a: [
            [0, 'push'],
            [3.1, 'droop'],
          ],
          face: 0,
        },
        {
          k: 'watch',
          p: [
            [0, 0.95, -0.6],
            [0.7, 1.15, -0.7],
            [1.4, 0.95, -0.6],
            [2.1, 1.15, -0.7],
            [2.8, 1.05, -0.6],
          ],
          d: [[0, PI]],
          a: [
            [0, 'push'],
            [3.4, 'sit'],
          ],
          face: PI,
        },
        {
          k: 'keeper',
          p: [[0, 0.1, 1.1]],
          d: [
            [0, -1.4],
            [3.6, 1.2],
          ],
          a: [
            [0, 'stand'],
            [4, 'droop'],
          ],
          h: [[0, 'lamp']],
        },
      ],
    },
    {
      id: 'm8',
      s: '油が尽き 町の灯は\n一つずつ 消された',
      len: 7,
      dark: [
        [0, 0.5],
        [4, 1],
      ],
      act: [
        ...[-1.2, -0.2, 0.8, 1.8].map((x, i) => ({
          k: 'post',
          p: [[0, x, 1.05]],
          lamp: [
            [1 + i * 0.95, 1],
            [1.2 + i * 0.95, 0],
          ],
        })),
        {
          k: 'woman',
          p: [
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
          d: [
            [0, 1.2],
            [5.2, 3.3],
          ],
          a: [
            [0, 'reach'],
            [4.6, 'stand'],
            [5.3, 'low'],
          ],
          h: [
            [0, 'snuff'],
            [4.6, null],
          ],
          tip: 1.15,
        },
        {
          k: 'girl',
          p: [[0, 0.55, -0.3]],
          d: [
            [0, 1.6],
            [4.6, 0.1],
          ],
          a: [[0, 'hold']],
          h: [[0, 'lamp']],
        },
      ],
    },
    {
      id: 'm9',
      s: '腹をすかせた鳥に\n娘は 自分の灯を 分けた',
      len: 6.6,
      dark: 1,
      act: [
        {
          k: 'bird',
          g: 1.25,
          p: [[0, -0.45, -0.7]],
          d: [[0, 0]],
          a: [
            [0, 'sit'],
            [2.2, 'peck'],
            [3.5, 'sit'],
          ],
          py: 7,
          fire: [
            [2.7, 0],
            [3.3, 0.9],
          ],
        },
        {
          k: 'teen',
          p: [
            [0, 1.1, 1.3],
            [0.4, 1.1, 1.3],
            [1.6, 0.95, -0.1],
            [3.6, 0.95, -0.1],
            [4.2, 0.35, -0.3],
          ],
          d: [
            [1.6, PI],
            [4.2, 3],
          ],
          a: [
            [0, 'stand'],
            [1.7, 'crouch'],
            [3.4, 'stand'],
            [4.2, 'hug'],
          ],
          h: [[0, 'lamp']],
          lamp: [
            [2.6, 1],
            [3, 0],
          ],
        },
      ],
    },
    {
      id: 'm10',
      s: '火を盗む鳥を 夜番が追った\n娘は その前に 立った',
      len: 6.6,
      act: [
        {
          k: 'floorlamp',
          p: [[0, 2.2, 0]],
          lamp: [
            [0, 1],
            [0.7, 0.3],
          ],
        },
        {
          k: 'bird',
          g: 1.3,
          p: [
            [0, 0.6, -0.2],
            [2.6, 0.6, -0.2],
            [5, 7, -0.8],
          ],
          d: [[0, 0]],
          a: [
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
          k: 'watch',
          p: [
            [0, -3.3, 0.5],
            [0.5, -3.3, 0.5],
            [1.5, -1.7, 0.2],
            [3.4, -1.7, 0.2],
            [4.2, -2.2, 0.3],
          ],
          d: [[0, 0]],
          a: [
            [0, 'swing'],
            [2.8, 'guard'],
            [4.3, 'droop'],
          ],
          h: [[0, 'blade']],
          tip: [
            [0, 0.95],
            [2.6, 0.95],
            [3.1, -0.1],
          ],
          face: 0,
        },
        {
          k: 'teen',
          in: 0.9,
          p: [
            [0.9, -0.3, -2.6],
            [1.55, -0.6, 0.1],
          ],
          d: [[1.55, PI]],
          a: [
            [1.45, 'spread'],
            [4.4, 'stand'],
          ],
        },
      ],
    },
    {
      id: 'm11',
      s: '闇の中で 見失わないように\n人は 灯籠を かぶった',
      len: 7,
      dark: 1,
      act: [
        ['man', -1.2, 0.4],
        ['woman', -0.4, 0.05],
        ['old', 0.45, 0.1],
        ['teen', 1.25, 0.45],
      ].map(([k, x, y], i) => ({
        k,
        p: [[0, x, y]],
        d: [
          [0, PI / 2],
          [4.9, i & 1 ? PI : 0],
        ],
        a: [
          [0, 'hold'],
          [0.8 + i * 0.75, 'head'],
          [1.9 + i * 0.75, 'stand'],
          [5, i & 1 ? 'bow' : 'reach'],
        ],
        h: [
          [0, 'big'],
          [1 + i * 0.75, null],
        ],
        cap: [
          [0.99 + i * 0.75, 0],
          [1 + i * 0.75, 0.01],
          [1.6 + i * 0.75, 1],
        ],
      })),
    },
    {
      id: 'm12',
      s: 'かぶった灯が 消えると\n人は 自分が誰かを 忘れた',
      len: 7.4,
      dark: 1,
      act: [
        {
          k: 'man',
          cap: 1,
          p: [
            [0, -1.5, 0.2],
            [2.4, -1.5, 0.2],
          ],
          d: [
            [0, 0.2],
            [1.6, 1.6],
          ],
          a: [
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
          k: 'woman',
          cap: 1,
          p: [
            [0, 0, 0],
            [1.7, 0, 0],
            [2.1, -0.6, 0.1],
            [3.2, -0.6, 0.1],
            [3.6, 0.5, 0.1],
          ],
          d: [
            [0, 1.6],
            [2.1, PI],
            [3.6, 0],
            [4.9, 1.6],
          ],
          a: [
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
          k: 'teen',
          cap: 1,
          p: [[0, 1.5, 0.3]],
          d: [
            [0, 2.9],
            [3.1, 1.6],
          ],
          a: [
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
      s: '火守りは 火を探して 谷へ下り\n戻って こなかった',
      len: 7.2,
      dark: 0.9,
      act: [
        {
          k: 'keeper',
          out: 6.4,
          p: [
            [0, -0.2, 0],
            [3.4, -0.2, 0],
            [6.4, -5.8, 0.7],
          ],
          d: [
            [0, 0],
            [2, 0.5],
          ],
          a: [
            [0, 'reach'],
            [2, 'low'],
            [3.1, 'stand'],
          ],
          h: [[0, 'lamp']],
        },
        {
          k: 'woman',
          p: [[0, 1.5, -0.1]],
          d: [[0, PI]],
          a: [
            [0, 'reach'],
            [1.8, 'hold'],
            [5, 'droop'],
          ],
          h: [[0, 'lamp']],
          lamp: [
            [1, 0],
            [1.4, 1],
          ],
        },
        {
          k: 'teen',
          p: [
            [0, 1, 0.75],
            [3.6, 1, 0.75],
            [4.4, -0.7, 0.7],
          ],
          d: [
            [0, 3.3],
            [4.4, PI],
          ],
          a: [
            [0, 'stand'],
            [4.4, 'reach'],
            [6, 'droop'],
          ],
        },
      ],
    },
    {
      id: 'm14',
      s: '消えかけた 大灯の火を\n鳥は のみこんで 守った',
      len: 7.8,
      dark: 1,
      wind: 3.4,
      act: [
        {
          k: 'bowl',
          p: [[0, 0, -0.2]],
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
          k: 'bird',
          g: 1.6,
          p: [
            [0, -3.3, 0.1],
            [1.3, -1.45, 0],
          ],
          d: [[1.3, 0]],
          a: [
            [0, 'idle'],
            [1.4, 'shield'],
            [2.9, 'peck'],
            [3.9, 'gulp'],
            [5.6, 'sit'],
          ],
          py: 9,
          fire: [
            [3.5, 0],
            [4.6, 1.25],
          ],
          gk: [
            [3.9, 0],
            [4.7, 1],
          ],
        },
        {
          k: 'teen',
          p: [
            [0, 1.5, 0.25],
            [4.9, 1.5, 0.25],
            [5.9, -0.35, 0.45],
          ],
          d: [
            [0, PI],
            [5.9, PI],
          ],
          a: [
            [0, 'spread'],
            [3, 'hold'],
            [4.9, 'stand'],
            [5.9, 'hug'],
          ],
        },
      ],
    },
  ]);
  S.forEach((m, i) => {
    m.n = i;
  });
  // for whoever has found them all: at dawn somebody comes up the stairs. She has kept the fire in the house, as her mother wrote
  Z.EPILOGUE = {
    id: 'epilogue',
    n: 0,
    s: 'おかえりなさい',
    at: 6.3,
    len: 11,
    dark: 0,
    act: [
      {
        k: 'egg',
        real: 1,
        out: 5.05,
        p: [[0, 1.75, 0.35]],
        shake: [
          [3.2, 0],
          [3.5, 0.5],
          [3.8, 0],
        ],
      },
      {
        k: 'teen',
        real: 1,
        p: [
          [0, 0.5, 7.6],
          [3.6, 1.35, 1.25],
          [4.2, 1.35, 1.0],
        ],
        d: [
          [4.2, -0.6],
          [6, -2.4],
        ],
        a: [
          [0, 'stand'],
          [4.3, 'crouch'],
          [5.4, 'hold'],
        ],
        h: [
          [0, 'lamp'],
          [4.2, null],
          [5, 'egg'],
        ],
      },
      {
        k: 'keeper',
        in: 7,
        out: 10.4,
        p: [[0, -1.9, 1.9]],
        d: [[0, -0.5]],
        a: [
          [0, 'stand'],
          [8.4, 'bow'],
          [9.6, 'stand'],
        ],
      },
      { k: 'woman', in: 7.3, out: 10.4, p: [[0, -2.9, 1.6]], d: [[0, -0.3]], a: [[0, 'stand']] },
      {
        k: 'bird',
        g: 1.7,
        in: 7.6,
        out: 10.6,
        p: [[0, 3.6, 1.7]],
        d: [[0, PI]],
        a: [
          [0, 'idle'],
          [8.8, 'sit'],
        ],
      },
    ],
  };
  Z.memOf = (id) => S.find((m) => m.id === id);

  // ------------------------------------------------------------------ where an actor is at a given moment
  const step = (L, t, d) => {
    let v = d,
      was = d,
      t0 = -9;
    if (L)
      for (const [q, x] of L) {
        if (t < q) break;
        was = t0 < -8 ? x : v;
        v = x;
        t0 = q;
      }
    return [v, was, t - t0];
  };
  const num = (L, t, d) => {
    if (L === undefined) return d;
    if (typeof L === 'number') return L;
    if (t <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++)
      if (t < L[i][0]) return lerp(L[i - 1][1], L[i][1], (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
    return L[L.length - 1][1];
  };
  const where = (P, t) => {
    let s = 0;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1],
        b = P[i],
        D = Math.hypot(b[1] - a[1], b[2] - a[2]);
      if (t < b[0]) {
        const u = sat((t - a[0]) / (b[0] - a[0]));
        return {
          x: lerp(a[1], b[1], u),
          y: lerp(a[2], b[2], u),
          z: lerp(a[3] || 0, b[3] || 0, u),
          v: t > a[0] ? D / (b[0] - a[0]) : 0,
          s: s + D * u,
          d: Math.atan2(b[2] - a[2], b[1] - a[1]),
        };
      }
      s += D;
    }
    const q = P[P.length - 1],
      w = P.length > 1 ? P[P.length - 2] : null;
    return { x: q[1], y: q[2], z: q[3] || 0, v: 0, s, d: w ? Math.atan2(q[2] - w[2], q[1] - w[1]) : null, last: q[0] };
  };
  const pose = (o, t, time, seed) => {
    // everything a puppet needs, for the moment t
    const w = where(o.p, t),
      mv = o.mvk === 0 ? 0 : sat((w.v - 0.12) * 1.6),
      [dg, , dt] = step(o.d, t, undefined);
    let dir = o.face !== undefined ? o.face : mv > 0.2 || dg === undefined ? (w.d ?? PI / 2) : dg;
    void dt;
    const [a, from, at] = step(o.a, t, o.k === 'bird' ? 'idle' : 'stand'),
      [hold] = step(o.h, t, null);
    return {
      x: w.x,
      y: w.y,
      z: w.z,
      s: {
        k: o.k,
        dir,
        pose: a || 'stand',
        from: from || 'stand',
        pk: smooth(0, 0.26, at),
        ph: w.s * (o.k === 'bird' ? 3.4 / (o.g || 1) : o.k === 'girl' ? 5.4 : 3.6),
        mv,
        hold,
        lamp: num(o.lamp, t, 1),
        lit: num(o.lit, t, 1),
        cap: num(o.cap, t, 0),
        tip: num(o.tip, t, undefined),
        g: o.g,
        fire: num(o.fire, t, 0),
        gk: num(o.gk, t, 1),
        py: o.py || 0,
        n: Array.isArray(o.n) ? step(o.n, t, 0)[0] : o.n,
        shake: num(o.shake, t, 0),
        a: num(o.a0, t, 0),
        wind: num(o.wind, t, 0),
        hue: o.bad && t > o.bad ? 'bad' : null,
        time,
        seed,
        real: o.real,
      },
    };
  };
  const CELL = {
    folk: [46, 48, 23, 40],
    nest: [16, 10, 8, 8],
    egg: [12, 10, 6, 8],
    shell: [14, 8, 7, 6],
    floorlamp: [12, 14, 6, 12],
    post: [12, 32, 6, 29],
    bowl: [48, 46, 24, 42],
    crank: [28, 30, 14, 26],
    vat: [22, 26, 11, 23],
    boat: [50, 24, 22, 21],
    flame: [24, 30, 12, 27],
  };
  const kindOf = (o) => (o.k === 'bird' ? 'mbird' : Z.FOLK.KIND[o.k] ? 'folk' : 'mthing');
  Z.memKind = kindOf;
  Z.memPose = pose;
  Z.memCell = (o) => {
    const k = kindOf(o);
    if (k === 'mbird') {
      const g = o.g;
      return [Math.ceil(44 * g + 26), Math.ceil(30 * g + 14), Math.ceil(22 * g + 13), Math.ceil(25 * g + 9)];
    }
    return CELL[k === 'folk' ? 'folk' : o.k];
  };
  const AMB = [1, 0.6, 0.26],
    MAG = [1, 0.16, 0.46];

  // ------------------------------------------------------------------ drawing one moment of a scene into the world
  const scene = (m, O, t, k, br, still) => {
    m.act.forEach((o, i) => {
      let f = (o.in === undefined ? 1 : sat((t - o.in) * 3.2)) * (o.out === undefined ? 1 : sat((o.out - t) * 3.2)) * k;
      if (f < 0.02) return;
      const q = pose(o, t, G.time, i * 0.37),
        x = O.x + q.x,
        y = O.y + q.y,
        z = O.z + q.z;
      const c = V.stage.cell(...Z.memCell(o));
      if (!c) return;
      PUP[kindOf(o)](V.stage.p, q.s);
      if (o.real) V.stage.outline(Z.OUTC);
      V.dyn.push({
        x,
        y,
        z,
        u: c.u,
        v: c.v,
        w: c.w,
        h: c.h,
        ox: c.ox,
        oy: c.oy,
        r: 128 * br,
        g: 128 * br,
        b: 128 * br,
        a: 255 * f,
        sky: 255,
        flags: 8 | 16,
      });
      if (!o.real)
        V.g.fx(
          1,
          x,
          y + 0.1,
          z + (o.k === 'bird' ? 0.9 * o.g : 0.6),
          o.k === 'bird' ? 26 * o.g : 15,
          o.k === 'bird' ? 24 * o.g : 17,
          255,
          150,
          60,
          34 * f * br,
          0,
          0,
          0,
          0,
          -1,
          2,
          1,
        );
      const bird = o.k === 'bird',
        L = q.s;
      f *= still ? 0.42 : 1; /* what waits only glimmers */
      if (L.cap > 0.5 && L.lit > 0.1) V.lamp(x, y + 0.2, z + 1.3, L.hue ? 3 : 3.4, L.hue ? MAG : AMB, 0.6 * f * L.lit);
      else if (L.hold === 'lamp' || L.hold === 'lamps' || L.hold === 'big')
        V.lamp(x, y + 0.3, z + 0.8, L.hold === 'big' ? 3.4 : 4.6, AMB, (L.hold === 'big' ? 0.55 : 0.95) * f * L.lamp);
      else if (o.k === 'post') V.lamp(x, y + 0.3, z + 1.4, 4, AMB, 0.85 * f * L.lamp);
      else if (o.k === 'floorlamp') V.lamp(x, y + 0.3, z + 0.5, 3.6, AMB, 0.9 * f * L.lamp);
      else if (o.k === 'bowl' || o.k === 'flame') V.lamp(x, y + 0.4, z + 1.2, 7.5, AMB, 1.5 * f * L.lamp);
      else if (bird && L.fire > 0.05) V.lamp(x, y + 0.3, z + 0.9 * o.g, 3 + 3 * o.g, AMB, 1.2 * f * L.fire);
      if (kindOf(o) === 'folk' && !o.real) V.lamp(x, y + 0.3, z + 0.7, 1.9, AMB, 0.38 * f);
      if (!still && !o.real && G.frame % 5 === i % 5 && kindOf(o) !== 'mthing')
        G.part(
          x + (hash(G.frame, i) - 0.5) * 0.5,
          y,
          z + hash(G.frame, i, 2) * 1.1,
          0,
          0,
          0.7 + hash(G.frame, i, 3) * 0.6,
          0.8,
          1,
          hash(G.frame, i, 4) < 0.5 ? 0xffc35e : 0xec8a32,
          { g: -0.02, em: 1, floor: 0, sway: 2 },
        );
    });
  };
  // the ones still waiting, and the one that is being told
  V.scenes = (dt) => {
    const p = G.player;
    for (const i of G.items) {
      if (i.kind !== 'mem' || i.got || (i.after && !G.flags[i.after])) continue;
      const m = Z.memOf(i.id);
      if (
        !m ||
        Math.abs(i.x * 16 - V.x0 - V.vw / 2) > V.vw / 2 + 90 ||
        Math.abs((i.y - i.z) * 16 - V.y0 - V.vh / 2) > V.vh / 2 + 90 ||
        !V.drawn(i.x, i.y, i.z) ||
        V.veil(i.x, i.y, i.z)
      )
        continue;
      const d = Math.hypot(i.x - p.x, i.y - p.y),
        near = sat(1.6 - d / 5);
      i.k = damp(i.k ?? 0, 1, 2, dt);
      const n = Math.sin(G.time * 1.9 + i.x) * 0.06 + (hash(G.frame >> 2, i.x | 0) < 0.05 ? -0.22 : 0);
      scene(m, i, 0, i.k, 0.5 + 0.22 * near + n, 1);
      V.g.fx(
        3,
        i.x,
        i.y + 0.1,
        i.z + 0.04,
        17,
        17,
        255,
        178,
        92,
        80,
        9 + Math.sin(G.time * 1.7) * 1.4,
        1.1,
        0,
        0,
        1,
        1.3,
        0.7,
      );
      if (G.frame % 9 === 0)
        G.part(
          i.x + (hash(G.frame, 1) - 0.5) * 1.6,
          i.y + (hash(G.frame, 2) - 0.5) * 0.7,
          i.z + 0.1,
          0,
          0,
          0.9,
          1.3,
          1,
          hash(G.frame, 3) < 0.5 ? 0xffc35e : 0xec8a32,
          { g: -0.02, em: 1, floor: 0, sway: 2 },
        );
    }
    const M = G.memo;
    if (M) {
      const m = M.m,
        t = M.t,
        k = sat(0.72 + t) * sat((M.end - t) * 1.4);
      scene(m, M.o, Math.min(t, m.len), k, lerp(0.7, 1, sat(t * 1.4)), 0);
      if (m.wind && t < m.wind)
        for (let i = 0; i < 2; i++)
          G.part(
            M.o.x - 6 + hash(G.frame, i) * 3,
            M.o.y - 2.4 + hash(G.frame, i, 2) * 4.4,
            M.o.z + hash(G.frame, i, 3) * 2.6,
            15,
            0.4,
            0.2,
            0.5,
            1,
            0x9ab0e0,
            { g: 0, em: 0, drag: 0.2, floor: 0 },
          );
      if (t > M.end - 1 && G.frame % 2 === 0)
        for (const o of m.act) {
          if (kindOf(o) === 'mthing' || o.real || o.out < m.len) continue;
          const w = where(o.p, m.len);
          G.part(
            M.o.x + w.x + (hash(G.frame, 7) - 0.5) * 0.7,
            M.o.y + w.y,
            M.o.z + w.z + hash(G.frame, 8) * 1.3,
            0,
            0,
            2.2,
            0.9,
            1,
            hash(G.frame, 9) < 0.5 ? 0xffe0a0 : 0xec8a32,
            { g: -0.05, em: 1, floor: 0, sway: 3 },
          );
        }
    }
    if (M && M.m === Z.EPILOGUE) {
      const t = M.t,
        u = sat(t / 4.2),
        x = M.o.x + lerp(0.1, 0.1, u),
        y = M.o.y + lerp(9.2, 2.5, smooth(0, 1, u)),
        a = t < 4.1 ? V.at.map['cat' + (((t * 7) | 0) & 1)] : V.at.map[t > 6.5 ? 'cat2' : 'cat0'];
      V.g.sprite({
        x,
        y,
        z: M.o.z + (t < 4.1 ? Math.abs(Math.sin(t * 11)) * 0.06 : 0),
        u: a.u,
        v: a.v,
        w: a.w,
        h: a.h,
        ox: -a.ax,
        oy: -a.ay,
        flags: 0,
        sky: 255,
      });
      V.g.fx(1, x, y + 0.05, M.o.z + 0.03, 9, 4, 8, 3, 20, 110, 0, 0, 0, 0, 1, 1.2, 0);
      if (t > 5.2 && t < 10.4) V.lamp(M.o.x + 1.4, M.o.y + 1.2, M.o.z + 1, 3.4, AMB, 0.7);
    }
    V.memK = damp(V.memK || 0, M && M.t < M.end - 0.7 ? num(M.m.dark, M.t, 0.8) : 0, 2.6, dt);
  };
  // the evening gives way while something is remembered
  V.night = (E, k) => {
    const c = (a, q) => a.map((v) => v * (1 - q * k));
    return {
      ...E,
      sunI: E.sunI * (1 - 0.74 * k),
      amb: c(E.amb, 0.48),
      ambLo: c(E.ambLo, 0.4),
      fog: c(E.fog, 0.5),
      bg0: c(E.bg0, 0.55),
      bg1: c(E.bg1, 0.55),
      vig: lerp(E.vig, 0.7, k),
      bloom: lerp(E.bloom, 1.0, k),
    };
  };
  void clamp;
})();
