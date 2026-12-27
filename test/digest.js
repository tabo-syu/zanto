// ゲームの状態を短い値にまとめる。Node とブラウザの両方で使う。
// 項目の名前を変えるリファクタリングをしたら、このファイルの読み取り先だけを直す。基準の値は変えない。
((root) => {
  const num = (v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 || 0 : (v ?? null));

  // FNV-1a（32 ビット）
  const hash = (s, h = 0x811c9dc5) => {
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return h >>> 0;
  };
  const hex = (h) => h.toString(16).padStart(8, '0');

  const pick = (o, keys) => keys.map((k) => num(o[k]));
  const on = (o) =>
    Object.keys(o)
      .filter((k) => o[k])
      .sort()
      .join(' ');

  const PLAYER = [
    'x',
    'y',
    'z',
    'vx',
    'vy',
    'vz',
    'dir',
    'act',
    'at',
    'air',
    'combo',
    'hp',
    'st',
    'ammo',
    'drops',
    'dropMax',
    'inv',
    'stDelay',
    'chg',
    'buf',
    'dead',
    'sparks',
    'mudT',
    'doll',
    'mask',
  ];
  const FOE = [
    'type',
    'x',
    'y',
    'z',
    'vx',
    'vy',
    'dir',
    'hp',
    'st',
    't',
    'alert',
    'notice',
    'cd',
    'guard',
    'dead',
    'hidden',
    'lit',
    'side',
    'sub',
    'armor',
    'jump',
    'ph2',
  ];

  // 毎 tick 比べる値
  const state = (G) => {
    const p = G.player;
    if (!p) return '';
    const list = (name, keys) => (G[name] || []).map((o) => pick(o, keys));
    return JSON.stringify([
      num(G.time),
      G.frame,
      G.rng.s,
      num(G.lock),
      num(G.stop),
      num(G.slow),
      num(G.bossOn),
      num(G.lampLit),
      G.zone,
      G.region && G.region.name,
      num(G.ember),
      num(G.loop),
      num(G.ended),
      G.dead && num(G.dead.t),
      pick(p, PLAYER),
      p.lv,
      on(p.has),
      on(G.flags),
      on(G.seen),
      G.lost && pick(G.lost, ['x', 'y', 'z', 'n']),
      G.prompt && G.prompt.label,
      G.camTo && pick(G.camTo, ['x', 'y', 'z', 'k']),
      list('foes', FOE),
      list('shots', ['k', 'x', 'y', 'z', 'vx', 'vy', 'vz', 't', 'mine', 'fire']),
      list('fires', ['x', 'y', 'z', 'r', 't', 'life', 'mine']),
      list('flames', ['x', 'y', 'z', 'dir', 't']),
      list('barrels', ['x', 'y', 'z', 'vx', 'vy', 'burn', 'dead', 'still']),
      list('objs', ['id', 'k', 'z', 'on', 'mov', 'active', 'cd', 'lit', 'broken', 'dead']),
      list('waves', ['x', 'y', 'z', 'r', 't']),
      list('props', ['dead']),
      (G.items || []).map((i) => (i.got ? 1 : 0)).join(''),
      G.water && [...G.water.z, ...G.water.on].map(num),
      G.stats,
    ]);
  };

  // 一致しなかったときに人が読むための要約
  const brief = (G) => {
    const p = G.player;
    if (!p) return '';
    const r = (v) => Math.round(v * 100) / 100;
    const near = (G.foes || []).filter((f) => !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 8);
    return [
      `${r(p.x)},${r(p.y)},${r(p.z)}`,
      p.act,
      `hp${r(p.hp)}`,
      `st${r(p.st)}`,
      `sp${p.sparks}`,
      G.zone || '-',
      `kills${G.stats.kills}`,
      `deaths${G.stats.deaths}`,
      `rng${hex(G.rng.s >>> 0)}`,
      near.map((f) => `${f.type}:${f.st}@${r(f.x)},${r(f.y)}:${r(f.hp)}`).join('|'),
    ].join(' ');
  };

  // G の出来事（せりふ、音、振動など）を記録する。あとから差し替えられても記録は続く
  const events = (G, names, sink) => {
    for (const n of names) {
      let inner = G[n];
      const outer = (...a) => {
        sink(n + JSON.stringify(a.map((v) => (typeof v === 'object' && v ? Object.keys(v).length : num(v)))));
        return inner && inner(...a);
      };
      Object.defineProperty(G, n, {
        configurable: true,
        enumerable: true,
        get: () => outer,
        set: (f) => {
          if (f !== outer) inner = f;
        },
      });
    }
  };

  const api = { hash, hex, num, state, brief, events };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Digest = api;
})(typeof window === 'undefined' ? globalThis : window);
