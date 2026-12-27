// node -r ./test/probe.js tools/xxx.js … : tools のスクリプトを変えずに、ゲームの状態を記録する。
// 出力は環境変数 TRACE のファイル。1 秒（60 tick）ごとに値を 1 つ、10 秒ごとに読める要約を 1 つ残す。
const fs = require('fs');
const path = require('path');
const D = require('./digest');

const loadPath = path.join(__dirname, '..', 'tools', 'load.js');
const load = require(loadPath);
const out = { ticks: 0, hash: '', brief: [] };
let h = 0x811c9dc5;

const watch = (Z) => {
  const G = Z.G;
  if (!G || !G.step || G.traced) return Z;
  G.traced = 1;
  D.events(G, ['say', 'sfx', 'vib'], (s) => {
    h = D.hash(s, h);
  });
  const step = G.step;
  G.step = (I, dt) => {
    const r = step(I, dt);
    out.ticks++;
    // 全部の状態は 0.1 秒ごと、その間は主人公と乱数だけ（全部を毎 tick 読むと、テストの時間が 2 倍になる）
    const p = G.player;
    h = D.hash(
      out.ticks % 6 === 0 ? D.state(G) : `${D.num(p.x)},${D.num(p.y)},${D.num(p.z)},${D.num(p.hp)},${p.act},${G.rng.s}`,
      h,
    );
    if (out.ticks % 60 === 0) out.hash += D.hex(h);
    if (out.ticks % 600 === 0) out.brief.push(D.brief(G));
    return r;
  };
  return Z;
};
require.cache[loadPath].exports = (...a) => watch(load(...a));

process.on('exit', () => {
  out.hash += D.hex(h);
  if (process.env.TRACE) fs.writeFileSync(process.env.TRACE, JSON.stringify(out));
});
