const B = require('./bot.js');
const { G, p } = B;
const pts = JSON.parse(process.argv[2]);
p().place(...pts[0]);
for (let i = 1; i < pts.length; i++) {
  const P = B.path(...pts[i]);
  console.log(JSON.stringify(pts[i - 1]), '→', JSON.stringify(pts[i]), P ? P.length + ' steps' : 'NONE');
  p().place(...pts[i]);
}
