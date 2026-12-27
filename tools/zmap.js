// print walkable heights in a rectangle: node tools/zmap.js x0 y0 x1 y1 zmin zmax
const { G, N, g } = require('./reach.js');
const [x0, y0, x1, y1, a, b] = process.argv.slice(2).map(Number);
let h = '      ';
for (let x = x0; x <= x1; x++) h += String(x).padStart(5);
console.log(h);
for (let y = y0; y <= y1; y++) {
  let r = String(y).padStart(4) + ': ';
  for (let x = x0; x <= x1; x++) {
    const l = (g.navAt[y * g.W + x] || []).filter((n) => n.z >= a && n.z <= b);
    r += l.length
      ? l
          .map((n) => n.z.toFixed(1) + (n.block ? 'x' : ''))
          .join('/')
          .padStart(5)
      : '    .';
  }
  console.log(r);
}
