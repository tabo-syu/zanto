// quick smoke test of the headless simulation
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
let t = Date.now();
const L = Z.makeLevel();
console.log('level ms', Date.now() - t);
t = Date.now();
G.init(L);
console.log('init ms', Date.now() - t, 'nav', G.geo.nav.length, 'foes', G.foes.length, 'items', G.items.length);
const I = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
G.sfx = () => {};
t = Date.now();
for (let i = 0; i < 600; i++) {
  G.step({ ...I, mag: 1, ang: 0, dash: i % 50 === 0, atk: i % 30 === 0 }, Z.DT);
}
console.log(
  '600 ticks ms',
  Date.now() - t,
  'player',
  G.player.x.toFixed(2),
  G.player.y.toFixed(2),
  G.player.z.toFixed(2),
  G.player.act,
  'hp',
  G.player.hp,
  'zone',
  G.zone,
  JSON.stringify(G.stats),
);
