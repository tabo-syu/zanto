// Encounter lab: one fight at a time, many seeds, a stand-in for an experienced player.
// node tools/lab.js "case,case" N skill [has=a,b] [lv=hp:st:at] [v]      skill 0..1: reaction .34->.20 s, timing error 90->25 ms, greed
const path = require('path');
const load = require('./load');
const Z = load([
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
const G = Z.G,
  DT = Z.DT,
  PC = Z.PC,
  TAU = Math.PI * 2;
const { angDiff, clamp } = Z;
// experiments with numbers: env PATCH, read in load.js
const I0 = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
const gauss = (r) => {
  let s = 0;
  for (let i = 0; i < 6; i++) s += r.f();
  return (s - 3) / 0.7071;
};
// place: [x,y,z] of the hero, foes: [type,dx,dy,opts]
const CASES = {
  soldier: { at: [70, 75, 0], f: [['soldier', 5, 0]] },
  soldier2: {
    at: [70, 75, 0],
    f: [
      ['soldier', 5, -1],
      ['soldier', 5.5, 1.5],
    ],
  },
  soldier3: {
    at: [70, 75, 0],
    f: [
      ['soldier', 5, -1],
      ['soldier', 5.5, 1.5],
      ['soldier', -5, 1],
    ],
  },
  shield: { at: [70, 75, 0], f: [['shield', 5, 0]] },
  shieldthrow: {
    at: [70, 75, 0],
    f: [
      ['shield', 4.5, 0],
      ['thrower', 8, -1],
    ],
  },
  shieldsold: {
    at: [70, 75, 0],
    f: [
      ['shield', 4.5, 0],
      ['soldier', 5, 2],
    ],
  },
  archer: { at: [70, 75, 0], f: [['archer', 9, 0]] },
  thrower: { at: [70, 75, 0], f: [['thrower', 7, 0]] },
  archsold: {
    at: [70, 75, 0],
    f: [
      ['archer', 9, 0],
      ['soldier', 5, 1],
    ],
  },
  angler: { at: [70, 75, 0], f: [['angler', 5, 0]] },
  angler2: {
    at: [70, 75, 0],
    f: [
      ['angler', 5, 0],
      ['angler', 5, 3],
    ],
  },
  moths: {
    at: [70, 75, 0],
    f: [
      ['moth', 4, 0, {}, 1.4],
      ['moth', 5, 1, {}, 1.4],
      ['moth', 4, -2, {}, 1.4],
      ['moth', 6, 0, {}, 1.4],
    ],
  },
  watch: { at: [70, 75, 0], f: [['watch', 5, 0]] },
  watch1: { at: [74.5, 56, 0], real: 'watch1' },
  golem: { at: [68.6, 66.5, -12], real: 'golem' },
  boss: { at: [74.5, 55.5, 18], real: 'boss' },
};
const NEED = {}; // strike info of a foe: {left: s until the blow can hit, reach, kind}
const strike = (f, P) => {
  if (f.type === 'boss') {
    const sp = f.ph2 ? 1.22 : 1,
      d = Math.hypot(P.x - f.x, P.y - f.y);
    if (f.st === 'peck') {
      const W = f.sub === 0 ? 0.56 : f.ph2 ? 0.34 : 0.42;
      if (f.t < W + 0.1 && !f.hitDone)
        return { left: W + 0.03 - f.t, line: 4.6, w: 0.42, key: 'p' + f.sub, need: d < 5.2 };
    }
    if (f.st === 'kick') {
      const W = 0.56 / sp;
      if (f.t < W + 0.16 && !f.hitDone) return { left: W + 0.0 - f.t, r: 3.0, key: 'k' + f.sub, need: d < 4.2 };
    }
    if (f.st === 'spin') {
      const W = 0.58 / sp;
      if (f.t < W + 0.24 && !f.hitDone) return { left: W - f.t, r: 3.1, key: 's', need: d < 3.8 };
    }
    if (f.st === 'charge') {
      const W = 0.92 / sp;
      if (!f.hitDone) {
        const v = 13.5 * sp;
        const u = (P.x - f.x) * Math.cos(f.dir) + (P.y - f.y) * Math.sin(f.dir),
          o = Math.abs(-(P.x - f.x) * Math.sin(f.dir) + (P.y - f.y) * Math.cos(f.dir));
        if (f.run) return u > -0.5 ? { left: (u - 1.7) / v, key: 'c', need: o < 2.1, run: 1 } : null;
        return { left: W - f.t + Math.max(0, (d - 1.7) / v), key: 'c', need: true };
      }
    }
    if (f.st === 'leap') {
      const HANG = f.ph2 ? 0.45 : 0.6,
        L = 1 + HANG + 0.2;
      if (f.t < L + 0.05) return { left: L - f.t, r: 2.3, key: 'l', need: d < 2.7 || f.t < 1.3, leap: 1 };
    }
    if (f.st === 'rage' && f.t < 0.3) return null;
    if (f.st === 'breath') {
      const W = 0.85;
      if (f.t < W + 1.7) return { left: Math.max(0, W - f.t), key: 'b', breath: 1, need: true };
    }
    return null;
  }
  if (f.fly) {
    if (f.st === 'wind')
      return { left: 0.47 - f.t + Math.max(0, (Math.hypot(P.x - f.x, P.y - f.y) - 0.6) / 8.6), key: 'm', need: true };
    return null;
  }
  if ((f.st === 'wind' || f.st === 'hit') && f.atk && !f.atk.shoot && !f.atk.lob && !f.hitDone) {
    const k = f.atk,
      d = Math.hypot(P.x - f.x, P.y - f.y);
    const reach = k.slam ? k.slam + k.off + 0.4 : k.leap ? 4.4 : (k.reach || 1) + (k.lunge || 0) + 0.45;
    const hit0 = k.slam ? k.hit * 0.5 : k.leap ? Math.max(0, (d - 0.9) / (4 / k.hit)) : 0;
    return { left: (f.st === 'wind' ? f.wt - f.t : -f.t) + hit0, key: 'w', need: d < reach, k };
  }
  return null;
};
const groundOk = (P, a, r) => {
  for (const q of [r * 0.35, r * 0.7, r]) {
    const x = P.x + Math.cos(a) * q,
      y = P.y + Math.sin(a) * q;
    const g = G.groundAt(x, y, P.z);
    if (g < P.z - 0.7 || G.geo.solid3(x, y, P.z + 0.5, P.z + 1.2)) return false;
  }
  return true;
};
class Brain {
  constructor(skill, rng, has) {
    this.k = skill;
    this.r = rng;
    this.has = has;
    this.react = 0.34 - 0.14 * skill;
    this.err = 0.09 - 0.065 * skill;
    this.greed = 0.5 - 0.45 * skill;
    this.plans = new Map();
    this.cuts = 0;
    this.want = 2;
    this.hold = 0;
    this.rest = 0;
    this.lead = 0.055;
  }
  plan(f, s) {
    const key = f.uid + ':' + s.key + ':' + Math.round((G.time - f.t) * 15);
    let p = this.plans.get(key);
    if (!p) {
      p = {
        t0: G.time + Math.max(0.12, this.react + gauss(this.r) * 0.04),
        e: gauss(this.r) * this.err,
        miss: this.r.f() < 0.1 * (1 - this.k),
        thru: this.r.f() < this.k * 0.6,
      };
      this.plans.set(key, p);
    }
    return p;
  }
  step() {
    const P = G.player,
      I = { ...I0 };
    if (P.dead || G.lock) return I;
    const r = this.r;
    const MODE = process.env.MODE;
    if (MODE === 'mash' || MODE === 'charge') {
      const n = G.foes
        .filter((f) => !f.dead && !f.hidden && f.st !== 'perch')
        .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
      const f = n[0];
      if (!f) return I;
      const d = Math.hypot(f.x - P.x, f.y - P.y),
        a = Math.atan2(f.y - P.y, f.x - P.x);
      I.ang = a;
      if (P.hp < P.hpMax * 0.4 && P.drops > 0 && P.act !== 'heal' && P.act !== 'atk') return { ...I, heal: 1 };
      if (P.st <= 0) this.wait = 1;
      if (P.st > 62) this.wait = 0;
      if (this.wait) {
        I.mag = 0.9;
        I.ang = a + Math.PI;
        if (!groundOk(P, I.ang, 1.2)) I.ang = a + 1.6;
        return I;
      }
      if (MODE === 'mash') {
        I.mag = 1;
        if (d < 2.5 + f.r) I.atk = G.frame % 4 === 0 ? 1 : 0;
        return I;
      }
      if (P.act === 'charge') {
        I.mag = 1;
        I.atkHeld = P.chg >= 1 && d < (P.has.flint ? 6.5 : 2.6 + f.r) ? 0 : 1;
        return I;
      }
      I.mag = 1;
      if (P.act === 'atk') {
        I.atkHeld = 1;
        return I;
      }
      if (d < (P.has.flint ? 7 : 4.4)) {
        I.atk = 1;
        I.atkHeld = 1;
      }
      return I;
    }
    const foes = G.foes.filter((f) => !f.dead && !f.hidden && f.st !== 'bait' && f.st !== 'sit' && f.st !== 'perch');
    // 1. dodge what is coming
    for (const f of foes) {
      const s = strike(f, P);
      if (!s || !s.need) continue;
      const p = this.plan(f, s);
      if (G.time < p.t0 || p.miss) continue;
      const a = Math.atan2(P.y - f.y, P.x - f.x),
        left =
          (G.hush > 0
            ? s.left / PC.hushK > G.hush
              ? s.left - G.hush * PC.hushK + G.hush
              : s.left / PC.hushK
            : s.left) + p.e;
      if (s.breath) {
        const rel = angDiff(f.dir, Math.atan2(P.y - f.y, P.x - f.x));
        const d = Math.hypot(P.x - f.x, P.y - f.y);
        if (d < 7.5) {
          const run = f.side; // run round to where the flame has been, or behind
          I.mag = 1;
          I.ang = a - run * (Math.PI / 2) * 0.98 + (d < 2.2 ? 0 : run * 0.5 * 0);
          if (Math.sign(rel) * run > 0 && Math.abs(rel) < 0.55 && P.st > 0 && f.t > 0.8)
            ((I.dash = 1), (I.ang = a - run * 1.6));
          return I;
        }
        continue;
      }
      if (s.leap && left > 0.12) {
        I.mag = 1;
        I.ang = Math.abs(Math.hypot(P.x - f.x, P.y - f.y)) < 0.3 ? r.f() * TAU : a;
        if (!groundOk(P, I.ang, 1.2)) I.ang += 1.6;
        return I;
      }
      if (P.act === 'hurt' ? left < 0.4 && P.at > 0.12 : left < this.lead && P.act !== 'dash' && P.st > 0) {
        /* while staggering a dodge is pressed early and comes as soon as it can */ // choose a side that keeps ground and room
        let best = null,
          bs = -1e9;
        for (const o of s.line || s.run
          ? [1.35, -1.35, 1.8, -1.8]
          : s.leap || s.r
            ? [0, 0.6, -0.6, 1.2, -1.2]
            : [1.2, -1.2, 2.6, -2.6, 0, Math.PI]) {
          const q = a + o;
          let v = r.f() * 0.6 + (groundOk(P, q, 3.2) ? 3 : groundOk(P, q, 1.6) ? 0.5 : -9);
          const x = P.x + Math.cos(q) * 3,
            y = P.y + Math.sin(q) * 3;
          for (const e of foes) v += Math.min(3.5, Math.hypot(e.x - x, e.y - y)) * 0.35;
          if (Math.abs(o) > 1.4 && this.k > 0.5) v += this.has.watch || this.has.charm ? 4 : p.thru ? 2.2 : 0.2;
          if (v > bs) {
            bs = v;
            best = q;
          }
        }
        I.mag = 1;
        I.ang = best;
        I.dash = 1;
        return I;
      }
      if (left < 0.35 && s.key !== 'c' && !s.leap && P.st <= 0) {
        I.mag = 1;
        I.ang = a;
        return I;
      }
    }
    for (const w of G.waves) {
      const d = Math.hypot(P.x - w.x, P.y - w.y);
      if (w.done || d < w.r - 0.3) continue;
      const left = (d - w.r - 0.3) / w.v;
      if (left < 0.35) {
        this.wp ??= new Map();
        if (!this.wp.has(w)) this.wp.set(w, gauss(r) * this.err);
        if (left + this.wp.get(w) < this.lead && P.act !== 'dash' && P.st > 0) {
          I.mag = 1;
          I.ang = Math.atan2(w.y - P.y, w.x - P.x);
          if (!groundOk(P, I.ang, 1.5)) I.ang += 1.4;
          I.dash = 1;
          return I;
        }
        if (this.k > 0.65 && left < 0.5) {
          I.mag = 0;
          if (P.st <= 0) {
            I.mag = 1;
            I.ang = Math.atan2(P.y - w.y, P.x - w.x);
          }
          return I;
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
        s.e ??= gauss(r) * this.err;
        if (cl > 0 && off < 0.65 && cl / v + s.e < this.lead + 0.04 && P.act !== 'dash' && P.st > 0 && s.t > 0.05) {
          I.dash = 1;
          I.mag = 1;
          const a = Math.atan2(s.vy, s.vx);
          I.ang = a + (groundOk(P, a + 1.4, 3) ? 1.4 : -1.4);
          return I;
        }
      } else if (s.k === 'pot' && Math.hypot(s.tx - P.x, s.ty - P.y) < 1.95 && s.t > this.react) {
        I.mag = 1;
        I.ang = Math.atan2(P.y - s.ty, P.x - s.tx);
        if (!groundOk(P, I.ang, 1.2)) I.ang += 1.6;
        if (s.T - s.t < 0.12 && P.st > 0 && P.act !== 'dash') I.dash = 1;
        return I;
      }
    }
    for (const f of G.fires)
      if (!f.mine && Math.hypot(f.x - P.x, f.y - P.y) < f.r + 0.45) {
        I.mag = 1;
        I.ang = Math.atan2(P.y - f.y, P.x - f.x);
        return I;
      }
    if (MODE === 'camp') {
      const f = G.foes.find((q) => q.type === 'boss');
      if (f && !f.dead) {
        const cx = 74.5,
          cy = 45.5,
          d = Math.hypot(f.x - P.x, f.y - P.y),
          a = Math.atan2(f.y - P.y, f.x - P.x);
        const free = f.st === 'stag' && f.stunL - f.t > 0.35;
        if (free) {
          if (d < PC.light[0].reach + f.r + 0.2) {
            if (P.st > 0) return { ...I, mag: 0.3, ang: a, atk: G.frame % 4 === 0 ? 1 : 0 };
            return I;
          }
          I.mag = 1;
          I.ang = a;
          const L = Math.hypot(P.x - cx, P.y - cy);
          if (L < 2.7 && Math.abs(angDiff(a, Math.atan2(cy - P.y, cx - P.x))) < 1.25)
            I.ang = a + 1.35 * (this.cs ??= 1);
          return I;
        }
        if (P.hp < P.hpMax * 0.5 && P.drops > 0 && P.act !== 'heal') return { ...I, heal: 1 };
        const want = Math.atan2(cy - f.y, cx - f.x),
          now = Math.atan2(P.y - cy, P.x - cx),
          L = Math.hypot(P.x - cx, P.y - cy),
          da = angDiff(now, want);
        const CR = +(process.env.CAMPR || 2.5);
        if (Math.abs(da) < 0.12 && Math.abs(L - CR) < 0.35) return I;
        I.mag = 1;
        const t = now + (Math.sign(da) * Math.PI) / 2,
          k = clamp((L - CR) * 1.2, -1, 1);
        I.ang =
          Math.abs(da) < 0.12
            ? L > CR
              ? now + Math.PI
              : now
            : Math.atan2(
                Math.sin(t) * Math.min(1, Math.abs(da) * 2) - Math.sin(now) * k,
                Math.cos(t) * Math.min(1, Math.abs(da) * 2) - Math.cos(now) * k,
              );
        return I;
      }
    }
    // 2. heal
    const near = foes
      .filter((f) => f.alert && (Math.abs(f.z - P.z) < 1.8 || f.type === 'boss'))
      .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    if (!near.length) return I;
    const busyNear = near.some(
      (f) =>
        (f.st === 'wind' || (f.type === 'boss' && !['stalk', 'stag'].includes(f.st))) &&
        Math.hypot(f.x - P.x, f.y - P.y) < 4.5,
    );
    if (P.act === 'heal') {
      const f = near[0];
      I.mag = 1;
      I.ang = Math.atan2(P.y - f.y, P.x - f.x);
      if (!groundOk(P, I.ang, 1)) I.ang += 1.5;
      return I;
    }
    if (
      P.hp < P.hpMax * 0.42 &&
      P.drops > 0 &&
      !busyNear &&
      (Math.hypot(near[0].x - P.x, near[0].y - P.y) > (P.has.flask ? 1.8 : 2.8) ||
        ['stun', 'broken', 'stag', 'rec'].includes(near[0].st))
    )
      return { ...I, heal: 1 };
    // 3. choose a target
    let T = near[0];
    if (near.length > 1)
      for (const f of near) {
        const d = Math.hypot(f.x - P.x, f.y - P.y);
        if (
          (f.type === 'archer' || f.type === 'thrower') &&
          d < 5 &&
          !near.some(
            (q) => q !== f && q.type !== 'archer' && q.type !== 'thrower' && Math.hypot(q.x - P.x, q.y - P.y) < 2.8,
          )
        )
          T = f;
        if (['stun', 'broken', 'stag'].includes(f.st) && d < 4) {
          T = f;
          break;
        }
      }
    const d = Math.hypot(T.x - P.x, T.y - P.y),
      a = Math.atan2(T.y - P.y, T.x - P.x);
    const reachP = (P.has.pole ? PC.light[0].reach * PC.reach : PC.light[0].reach) + T.r + 0.25;
    const open =
      ['stun', 'broken', 'stag', 'rec', 'rising'].includes(T.st) ||
      (G.hush > 0.25 && !['charge', 'leap'].includes(T.st)) ||
      (T.type === 'boss' &&
        ((T.st === 'peck' && T.sub >= (T.ph2 ? 3 : 2) && T.t > (T.ph2 ? 0.44 : 0.52)) ||
          (T.st === 'kick' && T.sub >= 1 && T.t > 0.75) ||
          (T.st === 'leap' && T.t > 1.75) ||
          (T.st === 'breath' && T.t > 0.9) ||
          (T.st === 'spin' && T.t > 0.85) ||
          (T.st === 'feather' && T.t > 0.6)));
    const winding = T.type !== 'boss' && T.st === 'wind' && T.t > this.react * 0.8 && !(G.hush > 0.25);
    if (P.act === 'charge') {
      I.mag = 0.5;
      I.ang = a;
      I.atkHeld = 1;
      const lim = (P.has.flint && d < 7.2) || d < PC.heavy.reach + T.r + 0.4;
      if (P.chg >= 1 && lim) I.atkHeld = 0;
      return I;
    }
    const cut = () => {
      const c = PC.light[P.act === 'atk' ? Math.min(2, (P.combo + 1) % 3) : 0].c;
      return P.st > c * 0.2 + (this.k > 0.45 && !open ? PC.dashC - 8 : 0) || (r.f() < this.greed * 0.2 && P.st > 0);
    };
    if (
      T.type === 'shield' &&
      P.has.tube &&
      !open &&
      !(T.st === 'wind' && T.t > 0.2) &&
      !(T.res > 0) &&
      P.ammo >= 1 &&
      d < 7 &&
      d > 1.6 &&
      (P.act === 'idle' || P.act === 'run')
    )
      return { ...I, shoot: 1, mag: 0.2, ang: a };
    if (T.type === 'shield' && P.has.tube && T.res > 0 && !open && !winding) {
      I.mag = 0.8;
      I.ang = d < 3 ? a + Math.PI : a + 1.5;
      if (!groundOk(P, I.ang, 1.2)) I.ang = a + 1.6;
      return I;
    }
    // shield: break the guard with a charge, or punish what comes after its blow
    if (T.type === 'shield' && !open && !winding) {
      if (
        d < 4.4 &&
        d > 1.2 &&
        P.st > PC.heavy.c * 0.8 &&
        !near.some(
          (f) => f !== T && f.type !== 'archer' && f.type !== 'thrower' && Math.hypot(f.x - P.x, f.y - P.y) < 3.2,
        ) &&
        (P.act === 'idle' || P.act === 'run') &&
        T.cd > -0.2
      ) {
        if (!this.hc || G.time - this.hc > 1.2) {
          this.hc = G.time;
        }
        if (G.time - this.hc < 0.12) return { ...I, mag: 0.3, ang: a, atk: 1, atkHeld: 1 };
        return { ...I, mag: 0.3, ang: a, atkHeld: 1 };
      }
    }
    if ((P.act === 'atk' || P.act === 'thrust') && P.held > 0 && T.type === 'shield' && !open)
      return { ...I, atkHeld: 1, mag: 0.2, ang: a };
    // the finds that ask for a charge
    if (
      (P.has.flint || P.has.rock) &&
      !winding &&
      (P.act === 'idle' || P.act === 'run') &&
      P.st > PC.heavy.c &&
      ((P.has.flint && d > 3.2 && d < 7 && Math.abs(T.z - P.z) < 1.5) ||
        (P.has.rock && d < 3.2 && T.type !== 'moth' && r.f() < 0.02)) &&
      T.st !== 'perch'
    ) {
      return { ...I, mag: 0.2, ang: a, atk: 1, atkHeld: 1 };
    }
    if (P.act === 'atk' && (P.has.flint || P.has.rock) && d > 3.4 && P.at > 0.1)
      return { ...I, atkHeld: 1, mag: 0.2, ang: a };
    if (
      T.type === 'golem' &&
      T.armor &&
      T.st !== 'wind' &&
      T.st !== 'hit' &&
      d < 3.6 &&
      P.st > PC.heavy.c &&
      (P.act === 'idle' || P.act === 'run')
    )
      return { ...I, mag: 0.2, ang: a, atk: 1, atkHeld: 1 };
    if (T.type === 'golem' && T.armor && P.act === 'atk' && P.at > 0.1) return { ...I, atkHeld: 1, mag: 0.2, ang: a };
    // 4. cut while it is safe, then step back
    if (P.act === 'atk' && P.at < DT * 1.5) this.cuts++;
    if (G.time - (this.last || 0) > 0.9) this.cuts = 0;
    if (P.act === 'atk') this.last = G.time;
    const lim = open ? 6 : T.type === 'boss' ? 3 : this.k > 0.6 ? 3 : 2 + (r.f() < this.greed ? 2 : 0);
    if (this.cuts >= lim && !open) {
      this.rest = G.time + 0.25 + r.f() * 0.35;
      this.cuts = 0;
    }
    if (G.time < this.rest && !open) {
      I.mag = 0.9;
      I.ang = a + Math.PI + 0.6 * (T.side || 1);
      if (!groundOk(P, I.ang, 1.2)) I.ang = a + 1.5 * (T.side || 1);
      return I;
    }
    if (winding && d < 3.6) {
      // wait at the edge of its reach
      if (T.t < T.wt * 0.36 && d < reachP && cut() && T.type !== 'golem')
        return { ...I, mag: 0.3, ang: a, atk: G.frame % 4 === 0 ? 1 : 0 };
      I.mag = 0.7;
      I.ang = a + 1.7 * (T.side || 1);
      if (!groundOk(P, I.ang, 1)) I.ang = a + Math.PI;
      return I;
    }
    if (T.type === 'boss' && !open) {
      if (T.st === 'stalk' && d < reachP && T.cd > 0.28 && cut())
        return { ...I, mag: 0.3, ang: a, atk: G.frame % 4 === 0 ? 1 : 0 };
      const w = T.st === 'stalk' ? 3.4 : 3.9;
      if (T.st === 'charge' && !T.run) {
        // stand with the dead lamp at one's back: he runs through where one stood and into it
        const lx = 74.5,
          ly = 45.5,
          b = Math.atan2(ly - T.y, lx - T.x),
          tx = lx - Math.cos(b) * 2.7,
          ty = ly - Math.sin(b) * 2.7;
        if (this.k > 0.5 && Math.hypot(tx - P.x, ty - P.y) < 9 && Math.hypot(tx - P.x, ty - P.y) > 0.6) {
          I.mag = 1;
          const go = Math.atan2(ty - P.y, tx - P.x);
          I.ang = go;
          const lampD = Math.hypot(P.x - lx, P.y - ly);
          if (lampD < 2.9 && Math.abs(angDiff(go, Math.atan2(ly - P.y, lx - P.x))) < 1.2) I.ang = go + 1.3;
          return I;
        }
      }
      I.mag = 1;
      const o = d < w ? Math.PI * 0.62 : d > w + 1.2 ? 0 : Math.PI / 2;
      I.ang = a + o * (this.side ??= 1);
      if (!groundOk(P, I.ang, 1.2)) {
        this.side *= -1;
        I.ang = a + o * this.side;
      }
      return I;
    }
    if (d < reachP && Math.abs(T.z - P.z) < 1.9) {
      if (cut()) return { ...I, mag: 0.4, ang: a, atk: G.frame % 4 === 0 ? 1 : 0 };
      if (P.st <= 0 || !open) {
        I.mag = 1;
        I.ang = a + Math.PI + 0.7 * (T.side || 1);
        if (!groundOk(P, I.ang, 1.2)) I.ang = a + 1.6 * (T.side || 1);
        return I;
      }
      return I;
    }
    if (P.st < PC.dashC && !open && d < 4) {
      I.mag = 0.8;
      I.ang = a + Math.PI + 0.7 * (T.side || 1);
      if (!groundOk(P, I.ang, 1.2)) I.ang = a + 1.6 * (T.side || 1);
      return I;
    } // get the breath back first
    if (T.type === 'archer' && d > 3 && P.ammo >= 1 && d < 9 && r.f() < 0.03 && (P.act === 'idle' || P.act === 'run'))
      return { ...I, shoot: 1, mag: 0.2, ang: a };
    if (T.type === 'moth' && P.ammo >= 1 && d > 1.5 && d < 5 && r.f() < 0.03)
      return { ...I, shoot: 1, mag: 0.2, ang: a };
    I.mag = 1;
    const fd = d > 2.6 ? dirTo(P, T) : null;
    I.ang = fd ?? a;
    const lamp =
      T.type === 'boss' &&
      Math.hypot(P.x - 74.5, P.y - 45.5) < 2.9 &&
      Math.abs(angDiff(I.ang, Math.atan2(45.5 - P.y, 74.5 - P.x))) < 1.2;
    if (lamp) I.ang += 1.3 * this.side;
    return I;
  }
}
const dirTo = (P, T) => null;
const fight = (name, seed, skill, has, lv, opt = {}) => {
  const c = CASES[name];
  G.init(Z.makeLevel());
  G.rng = new Z.RNG(seed * 7919 + 13);
  const P = G.player;
  G.lampLit = 1;
  G.seen = new Proxy({}, { get: () => 1, set: () => true });
  G.foes = [];
  G.bossOn = 0;
  G.waves = [];
  P.has = { ...has };
  Object.assign(P.lv, lv);
  P.hp = P.hpMax;
  P.st = P.stMax;
  P.place(...c.at, 0);
  G.updateFlow(1);
  const br = new Brain(skill, new Z.RNG(seed * 104729 + 7), has);
  let foes = [];
  if (c.real) {
    const d = G.L.enemies.find((e) => e.id === c.real) || G.L.enemies.find((e) => e.type === c.real);
    const f = Z.makeFoe(d);
    G.foes = [f];
    foes = [f];
    if (c.real === 'boss') {
      G.bossOn = 1;
      G.startBoss();
    } else if (c.real === 'golem') {
      f.wakeGolem();
    } else {
      f.alert = 1;
      f.st = 'chase';
    }
  } else
    for (const [t, dx, dy, o = {}, dz = 0] of c.f) {
      const f = Z.makeFoe({ type: t, x: c.at[0] + dx, y: c.at[1] + dy, z: c.at[2] + dz, dir: Math.PI, ...o });
      f.alert = 1;
      f.lit = 1;
      f.st = f.fly ? 'idle' : 'chase';
      f.cd = 0.3 + G.rng.f() * 0.6;
      G.foes.push(f);
      foes.push(f);
    }
  const R = {
    t: 0,
    taken: 0,
    hits: 0,
    dead: 0,
    st: 0,
    low: 0,
    out: 0,
    ev: 0,
    dodge: 0,
    perf: 0,
    cuts: 0,
    heals: 0,
    left: 0,
    noDash: 0,
    atk: {},
    by: {},
  };
  let was = 0,
    n = 0,
    hp = P.hp;
  const seen = new Set();
  G.onDeath = (w, b) => {
    G.dead = { t: 0, why: w };
    R.dead = 1;
    R.killer = b && b.type;
  };
  G.save = () => {};
  const ph = P.hurt.bind(P);
  P.hurt = (d, dir, o = {}) => {
    const h = P.hp,
      r = ph(d, dir, o);
    if (P.hp < h) {
      const f = o.by;
      const k = f
        ? f.type === 'boss'
          ? 'boss.' + f.st + (f.st === 'peck' || f.st === 'kick' ? f.sub : '') + (f.ph2 ? '*' : '')
          : f.type + (f.atk ? f.atk.k + (f.atk.shoot ? 'S' : f.atk.lob ? 'L' : '') : '')
        : o.push === 7
          ? 'ring'
          : o.push === 4
            ? 'fire'
            : '?';
      R.by[k] = (R.by[k] || 0) + (h - P.hp);
      R.n = R.n || {};
      R.n[k] = (R.n[k] || 0) + 1;
    }
    return r;
  };
  for (const f of foes) {
    const fh = f.hurt.bind(f);
    f.hurt = (d, dir, o = {}) => {
      const h = f.hp,
        st = f.st + (f.lampStun ? 'L' : '');
      const r = fh(d, dir, o);
      if (f.hp < h) {
        R.dealt = R.dealt || {};
        R.dealt[st] = (R.dealt[st] || 0) + h - Math.max(0, f.hp);
      }
      return r;
    };
  }
  const max = 60 * (name === 'boss' ? 240 : 90);
  while (n < max) {
    if (G.lock && G.seq) {
      G.step({ ...I0 }, DT);
      continue;
    }
    const I = br.step();
    if (process.env.HOOK) hook(I, P, foes);
    const st0 = P.st;
    G.step(I, DT);
    n++;
    R.t += DT;
    R.st += P.st / P.stMax;
    if (P.st < PC.dashC) R.low++;
    if (P.st <= 0) {
      R.out++;
      if (!was) R.ev++;
    }
    was = P.st <= 0;
    if (P.hp < hp) {
      R.hits++;
      R.taken += hp - P.hp;
    }
    hp = P.hp;
    for (const f of foes)
      if (f.st === 'wind' && f.t < DT * 1.5 && f.atk) {
        const k = f.type + (f.atk.shoot ? 'S' : f.atk.lob ? 'L' : f.atk.k);
        R.atk[k] = (R.atk[k] || 0) + 1;
      } else if (f.type === 'boss' && f.t < DT * 1.5 && !seen.has(f.st + G.frame)) {
        R.atk[f.st] = (R.atk[f.st] || 0) + 1;
      }
    if (P.dead) break;
    if (foes.every((f) => f.dead)) break;
  }
  R.left = foes.reduce((a, f) => a + Math.max(0, f.hp), 0);
  R.win = foes.every((f) => f.dead) ? 1 : 0;
  R.st /= n;
  R.low /= n;
  R.out /= n;
  const S = G.stats;
  R.dodge = S.dash || 0;
  R.good = S.dodges || 0;
  R.perf = S.perfect || 0;
  R.cuts = S.swings || 0;
  R.heals = S.heals || 0;
  R.bait = S.bait || 0;
  R.parry = S.parry || 0;
  return R;
};
module.exports = { Z, G, fight, CASES, Brain, strike };
if (require.main === module) {
  const [, , cs = 'soldier', N = '30', sk = '.7', ...rest] = process.argv;
  const has = {},
    lv = { hp: 0, st: 0, at: 0 };
  let v = 0;
  for (const q of rest) {
    if (q === 'v') v = 1;
    if (q.startsWith('has=')) for (const k of q.slice(4).split(',')) if (k) has[k] = 1;
    if (q.startsWith('lv=')) {
      const [a, b, c] = q.slice(3).split(':').map(Number);
      lv.hp = a;
      lv.st = b;
      lv.at = c;
    }
  }
  const list = cs === 'all' ? Object.keys(CASES) : cs.split(',');
  console.log(
    'case'.padEnd(12) +
      ' win%  time  taken hits | bar% <1dodge empty/min | cuts dodge good perf heal | attacks seen   skill ' +
      sk +
      ' ' +
      Object.keys(has).join('+') +
      ' lv ' +
      Object.values(lv),
  );
  for (const c of list) {
    const A = [];
    for (let s = 1; s <= +N; s++) {
      const r = fight(c, s, +sk, has, lv);
      A.push(r);
      if (v) console.log(s, JSON.stringify(r));
    }
    const m = (k) => A.reduce((a, r) => a + r[k], 0) / A.length;
    const at = {};
    for (const r of A) for (const k in r.atk) at[k] = (at[k] || 0) + r.atk[k] / A.length;
    const T = m('t');
    const med = A.map((r) => r.t).sort((a, b) => a - b)[A.length >> 1];
    console.log(
      c.padEnd(12) +
        ' ' +
        String(Math.round(100 * m('win'))).padStart(3) +
        ' ' +
        T.toFixed(1).padStart(6) +
        ' ' +
        m('taken').toFixed(0).padStart(5) +
        ' ' +
        m('hits').toFixed(1).padStart(4) +
        ' | ' +
        (100 * m('st')).toFixed(0).padStart(3) +
        ' ' +
        (100 * m('low')).toFixed(0).padStart(4) +
        '% ' +
        (A.reduce((a, r) => a + r.ev, 0) / (A.reduce((a, r) => a + r.t, 0) / 60)).toFixed(1).padStart(6) +
        ' | ' +
        ['cuts', 'dodge', 'good', 'perf', 'heals'].map((k) => m(k).toFixed(1).padStart(4)).join(' ') +
        ' | ' +
        Object.entries(at)
          .map(([k, q]) => k + ':' + q.toFixed(1))
          .join(' ') +
        (m('bait') ? ' bait:' + m('bait').toFixed(1) : '') +
        (m('parry') ? ' parry:' + m('parry').toFixed(1) : ''),
    );
    if (process.env.BY) {
      const S = {},
        Nn = {},
        D = {};
      for (const r of A) {
        for (const k in r.by) S[k] = (S[k] || 0) + r.by[k] / A.length;
        for (const k in r.n || {}) Nn[k] = (Nn[k] || 0) + r.n[k] / A.length;
        for (const k in r.dealt || {}) D[k] = (D[k] || 0) + r.dealt[k] / A.length;
      }
      console.log(
        '    hurt by: ' +
          Object.entries(S)
            .sort((a, b) => b[1] - a[1])
            .map(([k, q]) => k + ' ' + q.toFixed(0) + ' (' + Nn[k].toFixed(1) + 'x)')
            .join(', '),
      );
      console.log(
        '    damage dealt while it was: ' +
          Object.entries(D)
            .sort((a, b) => b[1] - a[1])
            .map(([k, q]) => k + ' ' + q.toFixed(0))
            .join(', '),
      );
    }
  }
}
