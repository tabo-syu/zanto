// replays a recording headless and compares the end. node tools/replay.js rec.json
const fs = require('fs');
const Z = require('./load')([
  'core.js',
  'geom.js',
  'art_tiles.js',
  'art_props.js',
  'art_chars.js',
  'level.js',
  'level_content.js',
  'places.js',
  'sim.js',
  'objs.js',
  'foes.js',
  'boss.js',
]);
const G = Z.G;
G.say = () => {};
const R = JSON.parse(fs.readFileSync(process.argv[2]));
G.init(Z.makeLevel());
G.rng = new Z.RNG(R.seed * 131 + 7);
G.init(Z.makeLevel());
G.god = false;
let tick = 0,
  dl = 0;
for (const e of R.log) {
  if (Array.isArray(e)) {
    if (e[0] === 'cmd') {
      G.panTower = 0;
      G.lock = 0;
    } else G[e[0]](...e.slice(1));
    if (e[0] !== 'levelUp')
      console.log(
        tick,
        (tick / 60) | 0,
        e.join(' '),
        G.player.x.toFixed(2),
        G.player.y.toFixed(2),
        G.player.z.toFixed(2),
        G.player.act,
        'dead',
        !!G.dead,
      );
    continue;
  }
  G.step(e, Z.DT);
  tick++;
  if (G.stats.deaths > dl) {
    dl = G.stats.deaths;
    console.log(
      tick,
      'death',
      dl,
      G.zone,
      G.player.x.toFixed(2),
      G.player.y.toFixed(2),
      G.player.z.toFixed(2),
      G.player.why,
    );
  }
}
console.log('end', G.player.x, G.player.y, G.player.z, G.stats.deaths, G.stats.kills, 'rec', R.end.join(' '));
