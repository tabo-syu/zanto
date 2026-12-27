const Z = require('./load')(['core.js', 'art_tiles.js']);
const png = require('./png');
(async () => {
  const t = Date.now();
  const a = new Z.Atlas(1024, 512);
  Z.buildMaterials(a);
  console.log(
    'ms',
    Date.now() - t,
    Object.keys(Z.MATS).length,
    Object.values(Z.MATS)
      .map((m) => m.name + ':' + m.u / 128 + ',' + m.v / 128)
      .join(' '),
  );
  const p = new Z.Pix(1024, 384);
  p.d.set(a.pix.d.subarray(0, 1024 * 384));
  await png(p, 'shots/mats.png', 2);
})();
