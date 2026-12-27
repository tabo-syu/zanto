// edges whose drop cannot be seen: the ground falls away behind the platform (to the north), and what the picture shows right above the edge is something that looks attached to it
process.argv[2] = '0';
const B = require('./bot.js');
const { Z, G } = B;
G.init(Z.makeLevel());
const g = G.geo,
  N = g.nav;
const vis = (x, s) => {
  // first surface met by the view ray of screen row s (tiles), from the front
  for (let y = 107.9; y > 8; y -= 0.1) {
    const z = y - s;
    if (z < -33 || z > 34) continue;
    const c = g.col(Math.floor(x), Math.floor(y));
    for (const q of c)
      if (!q.ghost && z <= q.b + 0.001 && z >= q.a) return { x, y, z, top: Math.abs(z - q.b) < 0.13, b: q.b };
  }
  return null;
};
const runs = {};
let n = 0;
for (const k of N) {
  if (k.z < -12.5) continue;
  const X = k.x + 0.5,
    gy = G.groundAt(X, k.y - 0.5, k.z);
  if (gy > k.z - 4) continue;
  if (g.regionAt(X, k.y + 0.5, k.z + 0.5)) continue;
  const s = k.y - k.z - 0.15,
    v = vis(X, s);
  if (!v) continue;
  const dist = k.y - v.y; // how far behind the edge the thing really is
  if (dist < 0.6) continue;
  const look = v.top
    ? Math.abs(v.b - k.z) < 1.2
      ? 'floor at about the same height'
      : 'floor ' + (v.b - k.z).toFixed(1)
    : 'wall';
  const h = k.z - gy;
  const key = [k.y, k.z.toFixed(1), look.split(' ')[0]].join('|');
  (runs[key] ??= []).push([k.x, h.toFixed(0), dist.toFixed(1), look]);
  n++;
}
for (const [k, l] of Object.entries(runs)) {
  l.sort((a, b) => a[0] - b[0]);
  const [y, z] = k.split('|');
  console.log(
    `y ${y} z ${z}: x ${l[0][0]}–${l[l.length - 1][0]} (${l.length} tiles) drop ${[...new Set(l.map((q) => q[1]))].join('/')} ; looks like: ${[...new Set(l.map((q) => q[3]))].slice(0, 3).join(', ')} ; really ${Math.min(...l.map((q) => +q[2]))}–${Math.max(...l.map((q) => +q[2]))} tiles behind`,
  );
}
console.log(n, 'tiles');
