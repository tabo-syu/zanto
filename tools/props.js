const Z = require('./load')(['core.js', 'art_tiles.js', 'art_props.js']);
const png = require('./png');
(async () => {
  const t = Date.now();
  const a = new Z.Atlas(1024, 1400);
  Z.buildProps(a);
  console.log('ms', Date.now() - t, Object.keys(a.map).length, 'used h', a.y);
  const p = new Z.Pix(1024, a.y);
  p.d.set(a.pix.d.subarray(0, 1024 * a.y));
  await png(p, 'shots/props.png', 2, [70, 60, 96]);
})();
