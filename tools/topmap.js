// what lies highest at each tile below a given height: node tools/topmap.js x0 y0 x1 y1 ztop
const [, , x0, y0, x1, y1, zt] = process.argv;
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
G.sfx = () => {};
G.init(Z.makeLevel());
let h = '     ';
for (let x = +x0; x <= +x1; x++) h += String(x % 100).padStart(4);
console.log(h);
for (let y = +y0; y <= +y1; y++) {
  let s = String(y).padStart(4) + ' ';
  for (let x = +x0; x <= +x1; x++) {
    const g = G.groundAt(x + 0.5, y + 0.5, +zt, 0.05);
    const w = G.L.wet.get(y * G.geo.W + x);
    s += (g < -90 ? '..' : g.toFixed(0) + (w !== undefined ? '~' : '')).padStart(4);
  }
  console.log(s);
}
