// how often does the bot really run short of stamina? node tools/stamina.js skill seed
const [, , skill = '.5', seed = '3'] = process.argv;
process.argv = [process.argv[0], process.argv[1], skill, seed, ''];
const B = require('./bot.js');
const { Z, G } = B;
if (process.env.VAR) {
  const v = JSON.parse(process.env.VAR),
    C = Z.PC;
  if (v.l) v.l.forEach((c, i) => (C.light[i].c = c));
  if (v.d) C.dashC = v.d;
  if (v.h) C.heavy.c = v.h;
  if (v.t) C.thrust.c = v.t;
  Object.assign(C.sta, v.s || {});
}
const lv0 = +(process.env.LV || 0);
const st0 = G.step;
let fight = 0,
  out = 0,
  low = 0,
  ev = 0,
  ref = 0,
  sum = 0,
  was = false,
  n = 0,
  sw = 0,
  ds = 0,
  burst = 0,
  maxB = 0,
  quiet = 0;
const hist = {};
G.step = (I, dt) => {
  if (lv0 && G.player.lv.st < lv0) G.player.lv.st = lv0;
  const p = G.player,
    a =
      G.foes &&
      G.foes.some(
        (f) =>
          f.alert &&
          !f.dead &&
          !f.hidden &&
          f.st !== 'return' &&
          Math.abs(f.z - p.z) < 2 &&
          Math.hypot(f.x - p.x, f.y - p.y) < 8,
      );
  const act = p && p.act;
  const r = st0(I, dt);
  const q = G.player;
  n++;
  if (a && !q.dead) {
    fight++;
    sum += q.st / q.stMax;
    if (q.st <= 0) out++;
    if (q.st < Z.PC.dashC) low++;
    if (q.st <= 0 && !was) ev++;
    if ((I.atk || I.dash) && q.st <= 0) ref++;
  }
  was = q.st <= 0;
  return r;
};
const log = console.log;
const lines = [];
console.log = (...a) => lines.push(a.join(' '));
require('./run.js');
console.log = log;
log(
  lines
    .filter((l) => /^skill|GAVE|ERR|items/.test(l))
    .map((l) => l.slice(0, l.includes('items') ? 420 : 230))
    .join('\n'),
);
log(
  `   in fights ${(fight / 60).toFixed(0)} s | average bar ${((100 * sum) / fight).toFixed(0)}% | less than one dodge left ${((100 * low) / fight).toFixed(1)}% | empty ${((100 * out) / fight).toFixed(1)}% of the time, ${(ev / (fight / 3600)).toFixed(1)} times a minute | final max ${G.player.stMax} levels ${JSON.stringify(G.player.lv)}`,
);
