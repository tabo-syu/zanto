// a rough human stand-in: sees telegraphs late, sometimes misses the dodge, gets greedy. node tools/play.js skill(0..1) seed [verbose]
const B = require('./bot.js');
const { Z, G, I0 } = B;
const skill = +(process.argv[2] ?? 0.5),
  seed = +(process.argv[3] ?? 1),
  verbose = process.argv[4] === 'v';
G.god = false;
G.spawnFoes = G._spawn;
const fs = require('fs');
// restore the real spawner (bot.js strips foes unless told otherwise)
const rng = new Z.RNG(seed * 977 + 3);
G.rng = new Z.RNG(seed * 131 + 7);
const react = 0.34 - 0.16 * skill,
  miss = 0.34 - 0.28 * skill,
  greed = 0.5 - 0.35 * skill;
const p = () => G.player;
let log = [];
const zone = {};
const rec = (k) => (zone[k] ??= { t: 0, dmg: 0, deaths: 0, heals: 0, kills: 0 });
const HEAVY = typeof process !== 'undefined' && process.env && process.env.HEAVY;
const HUMAN = typeof process !== 'undefined' && process.env && process.env.HUMAN;
let run = 0,
  restT = 0,
  lastT = 0,
  lastSw = 0,
  seenS = 0;
const plan = new Map();
const decide = () => {
  // returns input override or null
  const P = p();
  if (P.dead || G.lock) return {};
  const F = G.foes.filter(
    (f) =>
      !f.dead &&
      !f.hidden &&
      f.st !== 'bait' &&
      f.st !== 'sit' &&
      Math.hypot(f.x - P.x, f.y - P.y) < (f.type === 'archer' ? 13 : 9) &&
      Math.abs(f.z - P.z) < 5,
  );
  const I = { mag: 0, ang: 0 };
  // threats
  for (const f of F) {
    if (f.st === 'wind' && f.atk) {
      const key = f.uid + ':' + Math.round((G.time - f.t) * 20);
      if (!plan.has(key)) plan.set(key, { seen: G.time + react * (0.8 + rng.f() * 0.5), miss: rng.f() < miss });
      const pl = plan.get(key);
      if (G.time < pl.seen || pl.miss) continue;
      const left = f.wt - f.t,
        d = Math.hypot(f.x - P.x, f.y - P.y),
        k = f.atk;
      const reach = k.slam ? k.slam + k.off + 0.4 : k.leap ? 4.2 : (k.reach || 1) + (k.lunge || 0) + 0.45;
      if (!k.shoot && !k.lob && d < reach && left < 0.13 && P.st > 4 && P.act !== 'dash') {
        const a = Math.atan2(P.y - f.y, P.x - f.x);
        const c = [a + 1.5, a - 1.5, a, a + 2.4, a - 2.4];
        let best = a,
          bs = -1e9;
        for (const q of c) {
          const x = P.x + Math.cos(q) * 3.2,
            y = P.y + Math.sin(q) * 3.2,
            g = G.groundAt(x, y, P.z);
          let s = g < P.z - 0.7 ? -50 : 0;
          if (!G.geo.los(P.x, P.y, P.z + 0.7, x, y, P.z + 0.7)) s -= 8;
          for (const e of F) s += Math.min(3, Math.hypot(e.x - x, e.y - y)) * 0.5;
          s += rng.f();
          if (s > bs) {
            bs = s;
            best = q;
          }
        }
        if (bs > -20) return { mag: 1, ang: best, dash: 1 };
      }
    }
  }
  for (const s of G.shots) {
    if (s.mine) continue;
    const d = Math.hypot(s.x - P.x, s.y - P.y),
      v = Math.hypot(s.vx, s.vy) || 1;
    if (s.k === 'arrow') {
      const cl = ((P.x - s.x) * s.vx + (P.y - s.y) * s.vy) / v,
        off = Math.abs((P.x - s.x) * s.vy - (P.y - s.y) * s.vx) / v;
      if (cl > 0 && off < 0.6 && cl / v < 0.17 && P.act !== 'dash' && P.st > 4) {
        s.dg ??= rng.f() < miss * 1.2;
        if (!s.dg) {
          const a = Math.atan2(s.vy, s.vx) + (rng.f() < 0.5 ? 1.57 : -1.57);
          const x = P.x + Math.cos(a) * 3.2,
            y = P.y + Math.sin(a) * 3.2;
          if (G.groundAt(x, y, P.z) > P.z - 0.7) return { mag: 1, ang: a, dash: 1 };
          return {
            mag: 1,
            ang: a + Math.PI,
            dash: G.groundAt(P.x - Math.cos(a) * 3.2, P.y - Math.sin(a) * 3.2, P.z) > P.z - 0.7 ? 1 : 0,
          };
        }
      }
    } else if (s.k === 'pot') {
      const q = Math.hypot(s.tx - P.x, s.ty - P.y);
      if (q < 1.9 && s.t > react) {
        const a = Math.atan2(P.y - s.ty, P.x - s.tx);
        const g = G.groundAt(P.x + Math.cos(a), P.y + Math.sin(a), P.z);
        if (g > P.z - 0.7) return { mag: 1, ang: a };
        return { mag: 1, ang: a + 1.7 };
      }
    }
  }
  for (const b of G.barrels)
    if (
      !b.dead &&
      b.burn &&
      !b.still &&
      Math.abs(b.z - P.z) < 2.2 &&
      Math.hypot(b.x - P.x, b.y - P.y) < 2.1 &&
      P.act !== 'dash' &&
      P.st > 4
    ) {
      // aside if there is ground, otherwise through it: a dodge is safe for .18 s (until 27 Dec he leapt off the stair)
      const v = Math.atan2(b.vy, b.vx),
        ok = (q) =>
          [1.1, 2.2, 3.3].every((r) => {
            const g = G.groundAt(P.x + Math.cos(q) * r, P.y + Math.sin(q) * r, P.z, 1.6);
            return g > P.z - 1.7;
          });
      const c = [v + 1.57, v - 1.57].filter(ok);
      return { mag: 1, ang: c.length ? c[c.length > 1 && rng.f() < 0.5 ? 1 : 0] : v + Math.PI, dash: 1 };
    }
  for (const f of G.fires)
    if (!f.mine && Math.hypot(f.x - P.x, f.y - P.y) < f.r + 0.5) {
      const a = Math.atan2(P.y - f.y, P.x - f.x) || 0;
      return { mag: 1, ang: a };
    }
  const near = F.filter((f) => f.alert && f.st !== 'return').sort(
    (a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y),
  );
  if (
    P.hp < P.hpMax * (0.36 + 0.12 * skill) &&
    P.drops > 0 &&
    (!near[0] || Math.hypot(near[0].x - P.x, near[0].y - P.y) > 2.7) &&
    P.act !== 'heal'
  )
    return { heal: 1 };
  if (P.act === 'heal') return near[0] ? { mag: 1, ang: Math.atan2(P.y - near[0].y, P.x - near[0].x) } : {};
  let T = null;
  for (const f of near) {
    const d = Math.hypot(f.x - P.x, f.y - P.y);
    const same = Math.abs(f.z - P.z) < 1.3;
    if (!same && f.type !== 'moth') continue;
    const path = d < 2.2 || G.flowAt(f) < 40;
    if (!path) continue;
    T = f;
    break;
  }
  if (!T) return null;
  const d = Math.hypot(T.x - P.x, T.y - P.y),
    a = Math.atan2(T.y - P.y, T.x - P.x);
  if (P.act === 'charge')
    return P.chg < 1 || d > Z.PC.heavy.reach + T.r + 0.5
      ? { mag: P.chg < 1 ? 0.3 : 0.8, ang: a, atkHeld: 1 }
      : { mag: 0.3, ang: a };
  const safe = T.st !== 'wind' || rng.f() < greed * 0.1;
  const reach = 1.75 + T.r;
  // a guard is broken by a charge (until 27 Dec this never worked: the button was let go during the first cut). HEAVY=1: somebody who fights everybody like that
  if (
    (T.type === 'shield' || (HEAVY && T.type !== 'moth')) &&
    !['broken', 'stun', 'rec', 'hit'].includes(T.st) &&
    !(T.st === 'wind' && d < 3) &&
    d < (HEAVY ? 4.6 : 3.2)
  ) {
    const dear = Z.PC.sta.hold > 15 && Z.PC.heavy.c >= 40,
      need = P.act === 'atk' ? (dear ? 40 : 20) : HEAVY ? (dear ? 50 : 18) : dear ? 62 : 35;
    if (P.st > need) return { mag: 0.2, ang: a, atk: P.act === 'idle' || P.act === 'run' ? 1 : 0, atkHeld: 1 };
    if (T.type === 'shield') {
      const bx = P.x - Math.cos(a),
        by = P.y - Math.sin(a),
        back = G.groundAt(bx, by, P.z) > P.z - 0.7 && !G.geo.solid3(bx, by, P.z + 0.5, P.z + 1);
      return { mag: 0.9, ang: back ? a + Math.PI + (T.side || 1) * 0.35 : a + 1.6 * (T.side || 1) };
    }
  } // a stance is only taken with breath to spare; until then: away from him
  // HUMAN=1: a person cuts two or three times, steps out, looks, and comes back; keeps one dodge in hand when it is a careful one
  if (HUMAN) {
    if (P.act === 'atk' && P.swung !== seenS && P.at < 0.03) {
      seenS = P.swung;
      if (P.at < 0.03 && G.stats.swings !== lastSw) {
        lastSw = G.stats.swings;
        run++;
      }
    }
    if (G.time - lastT > 1.1) run = 0;
    if (P.act === 'atk') lastT = G.time;
    if (run >= 3 || P.st <= 0) {
      if (P.act !== 'atk') {
        restT = G.time + 0.35 + rng.f() * 0.55;
        run = 0;
      }
    }
    if (G.time < restT && !['stun', 'broken'].includes(T.st)) {
      const back = G.groundAt(P.x - Math.cos(a), P.y - Math.sin(a), P.z) > P.z - 0.7;
      return { mag: 0.85, ang: back ? a + Math.PI + (T.side || 1) * 0.5 : a + 1.5 * (T.side || 1) };
    }
  }
  if (
    d < reach &&
    safe &&
    P.st >
      (HUMAN
        ? skill > 0.45
          ? Z.PC.light[P.act === 'atk' ? Math.min(2, (P.combo + 1) % 3) : 0].c
          : 1
        : skill > 0.5
          ? 16
          : 4)
  )
    return { mag: 0.4, ang: a, atk: G.frame % 3 === 0 ? 1 : 0 };
  if (P.st < 20 && d < 3)
    return {
      mag: 1,
      ang:
        a + Math.PI + (T.side || 1) * 0.8 * (G.groundAt(P.x - Math.cos(a), P.y - Math.sin(a), P.z) < P.z - 0.7 ? 2 : 1),
    };
  if (T.type === 'archer' && d > 3 && P.ammo >= 1 && d < 9 && rng.f() < 0.02) return { mag: 0.3, ang: a, shoot: 1 };
  if (T.type === 'moth' && P.ammo >= 1 && d > 2 && d < 6 && rng.f() < 0.02) return { mag: 0.2, ang: a, shoot: 1 };
  if (T.st === 'wind' && d < 3.2 && d > 1.2) return { mag: 0.7, ang: a + Math.PI * 0.55 * (T.side || 1) };
  const v = toward(T);
  return v ? { mag: 1, ang: v } : { mag: 0.8, ang: a };
};
const toward = (T) => {
  const P = p(),
    d = Math.hypot(T.x - P.x, T.y - P.y);
  const direct = Math.atan2(T.y - P.y, T.x - P.x);
  if (d < 2.5 && Math.abs(T.z - P.z) < 0.8) return direct;
  const path = B.path(T.x, T.y, T.z);
  if (!path || path.length < 2) return null;
  const n = path[Math.min(1, path.length - 1)];
  return Math.atan2(n.y + 0.5 - P.y, n.x + 0.5 - P.x);
};
let lastHp = 100;
const tick = (I) => {
  const P = p();
  const z = G.zone || 'plaza',
    r = rec(z);
  const h = P.hp;
  G.step({ ...I0, ...I }, Z.DT);
  r.t += 1 / 60;
  if (P.hp < h) r.dmg += h - P.hp;
  if (P.hp > h && P.act === 'heal') r.heals++;
};
module.exports = { decide, tick, rec, zone, B, skill, p, rng };
