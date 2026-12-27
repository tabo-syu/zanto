'use strict';
// World state, physics, particles, damage, the player. No drawing, no DOM: runs headless for the test bots.
(() => {
  const { clamp, lerp, sat, angDiff, angLerp, approach, RNG, INF, TAU } = Z;
  const PL = Z.PLACES;
  const DT = 1 / 60,
    GRAV = 30,
    STEP = 0.42;
  // 1 回の遊びの間だけ続く値。新しく始める時も、続きから始める時も、二周目も、G.init がここから作り直す。
  // 遊びの間に変わる値を G に足すときは、必ずここに書く。地形と物から作る値（objs、items など）は G.init が作る
  const freshState = () => ({
    // 時間と、画面を止める・遅くする・揺らす効果
    time: 0,
    realT: 0, // 止めたり遅くしたりしない時間
    stop: 0,
    slow: 0,
    shake: 0,
    shakeT: 0,
    shake0: 0,
    shakeT0: 0,
    kx: 0,
    ky: 0,
    hurtFlash: 0,
    timers: [], // G.after の予約
    // 進み具合
    flags: {},
    stats: { time: 0, deaths: 0, kills: 0 },
    seen: {},
    loop: 0,
    lampLit: 0,
    ember: Z.PC.ember.n,
    lost: null, // 落とした火の粉
    path: [], // 歩いた道（結末の絵に使う）
    pathT: 0,
    deaths: [],
    safe: null, // 続きを始める場所
    safeT: 0,
    saveT: 0,
    slain: {},
    loadSlain: null,
    // 主人公のまわり
    dead: null,
    grace: 0,
    prompt: null, // いま調べられる物
    useT: 0,
    lampT: 0,
    gainT: 0,
    noSt: 0,
    zone: null,
    zoneT: 0,
    region: null,
    hubShot: 0,
    warp: 0,
    lip: false, // 跳ね橋の端に立っている
    lipT: 0,
    grooves: {},
    wind: 0.6,
    // 敵
    boss: null,
    bossOn: 0,
    tokens: 0,
    crowd: 0,
    lastStrike: 0,
    // 飛んでいる物、広がる物、見えるだけの物
    shots: [],
    fires: [],
    flames: [],
    waves: [],
    heads: [],
    parts: [],
    fx: [],
    tele: [],
    // 演出
    seq: null,
    lock: 0,
    memo: null,
    slice: null,
    sliceUp: 0,
    gush: 0,
    camTo: null,
    panTower: 0,
    panT: 0,
    reveal: null,
    dirtyClip: 0,
    view: null,
    orb: null,
    dawn: 0,
    ended: 0,
    endS: null,
    // 画面に出す知らせ
    pops: [],
    zoneName: null,
    bossName: null,
    bossWin: null,
  });
  // frame と rng は、遊びをまたいで進み続ける（始めるたびに敵が同じ動きをするのを避けるため）
  const G = (Z.G = {
    frame: 0,
    rng: new RNG(20261227),
    sfx: () => {},
    vib: () => {},
    say: () => {},
    foes: [],
  });
  G.reset = () => {
    Object.assign(G, freshState());
    Object.assign(G.flow, { d: null, node: -1, t: 0 });
  };
  Z.DT = DT;
  Z.GRAV = GRAV;
  const rnd = (a = 1, b) => (b === undefined ? G.rng.f() * a : a + (b - a) * G.rng.f());
  Z.rnd = rnd;

  // ------------------------------------------------------------------ particles and one-shot effects
  G.part = (x, y, z, vx, vy, vz, life, size, c, o = {}) => {
    if (G.parts.length > 900) G.parts.shift();
    G.parts.push({
      x,
      y,
      z,
      vx,
      vy,
      vz,
      life,
      t: 0,
      size,
      c,
      g: o.g ?? 1,
      drag: o.drag ?? 1.5,
      em: o.em ?? 0,
      floor: o.floor ?? 1,
      sway: o.sway || 0,
      fade: o.fade ?? 1,
      gz: -INF,
      kind: o.kind || 0,
    });
  };
  G.burst = (x, y, z, n, c, o = {}) => {
    const sp = o.sp ?? 5,
      up = o.up ?? 3;
    for (let i = 0; i < n; i++) {
      const a = o.dir === undefined ? rnd(TAU) : o.dir + (rnd() - 0.5) * (o.spread ?? 1.6),
        s = sp * (0.35 + rnd() * 0.9);
      const cc = Array.isArray(c) ? c[(rnd() * c.length) | 0] : c;
      G.part(
        x + (rnd() - 0.5) * 0.3,
        y + (rnd() - 0.5) * 0.3,
        z + rnd() * 0.4,
        Math.cos(a) * s,
        Math.sin(a) * s,
        up * (0.3 + rnd() * 0.9),
        (o.life ?? 0.5) * (0.6 + rnd() * 0.8),
        o.size ?? (rnd() < 0.4 ? 2 : 1),
        cc,
        o,
      );
    }
  };
  G.addFx = (f) => {
    G.fx.push({ t: 0, ...f });
  };
  G.ring = (x, y, z, r, c, life = 0.3, w = 3) => G.addFx({ k: 'ring', x, y, z, r, c, life, w });
  G.quake = (m, t = 0.25) => {
    G.shake = Math.max(G.shake, m);
    G.shakeT = Math.max(G.shakeT, t);
    G.shake0 = G.shake;
    G.shakeT0 = G.shakeT;
  };
  G.freeze = (t) => {
    G.stop = Math.max(G.stop, t);
  };
  G.kick = (a, px) => {
    G.kx = G.kx + Math.cos(a) * px;
    G.ky = G.ky + Math.sin(a) * px;
  }; // the camera is pushed along a blow
  const stepParts = (dt) => {
    const P = G.parts,
      geo = G.geo;
    let j = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      p.t += dt;
      if (p.t >= p.life) continue;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy *= k;
      p.vz -= GRAV * 0.75 * p.g * dt;
      if (p.sway) {
        p.vx += Math.sin(p.t * 5 + i) * p.sway * dt;
        p.vy += Math.cos(p.t * 4 + i * 2) * p.sway * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.floor && p.vz < 0) {
        const g = geo.ground(p.x, p.y, p.z + 0.3, 0.2);
        if (p.z < g) {
          p.z = g;
          p.vz *= -0.35;
          p.vx *= 0.55;
          p.vy *= 0.55;
          if (Math.abs(p.vz) < 0.6) p.vz = 0;
        }
      }
      P[j++] = p;
    }
    P.length = j;
    j = 0;
    for (const f of G.fx) {
      f.t += dt;
      if (f.t < f.life) G.fx[j++] = f;
    }
    G.fx.length = j;
  };

  // ------------------------------------------------------------------ bodies
  G.solidAt = []; // prop colliders hashed by tile
  G.addSolid = (s) => {
    const x0 = Math.floor(s.x - s.r),
      x1 = Math.floor(s.x + s.r),
      y0 = Math.floor(s.y - s.r),
      y1 = Math.floor(s.y + s.r);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) (G.solidAt[y * G.geo.W + x] ??= []).push(s);
    return s;
  };
  G.rmSolid = (s) => {
    s.dead = 1;
  };
  const hitSolids = (e) => {
    const W = G.geo.W;
    let hit = 0;
    const seen = [];
    for (let ty = Math.floor(e.y - e.r - 0.1); ty <= Math.floor(e.y + e.r + 0.1); ty++)
      for (let tx = Math.floor(e.x - e.r - 0.1); tx <= Math.floor(e.x + e.r + 0.1); tx++) {
        const l = G.solidAt[ty * W + tx];
        if (!l) continue;
        for (const s of l) {
          if (s.dead || seen.includes(s)) continue;
          seen.push(s);
          if (e.z > s.z + s.h - 0.3 || e.z + e.h < s.z) continue;
          const dx = e.x - s.x,
            dy = e.y - s.y,
            d = Math.hypot(dx, dy),
            m = e.r + s.r;
          if (d < m) {
            if (d < 1e-4) {
              e.y += 0.01;
              continue;
            }
            e.x += (dx / d) * (m - d);
            e.y += (dy / d) * (m - d);
            hit = s;
          }
        }
      }
    return hit;
  };
  G.hitSolids = hitSolids;
  const gearAt = (x, y, z) => {
    for (const g of G.gears || []) if (Math.abs(z - g.z) < 0.5 && Math.hypot(x - g.x, y - g.y) < g.r) return g;
    return null;
  };
  G.groundAt = (x, y, z, step = STEP) => {
    let g = G.geo.ground(x, y, z, step);
    const sp = G.geo.lastSpan;
    for (const q of G.gears || [])
      if (q.z <= z + step && q.z > g && Math.hypot(x - q.x, y - q.y) < q.r) {
        g = q.z;
        G.geo.lastSpan = null;
        return g;
      }
    G.geo.lastSpan = sp;
    return g;
  };
  // move with sub-steps. e.guard: refuse to walk over an edge. returns {edge:[nx,ny]|null, wall:bool}
  G.move = (e, dt) => {
    const out = { edge: null, wall: 0, land: 0 };
    const L = Math.hypot(e.vx, e.vy) * dt,
      n = Math.max(1, Math.ceil(L / 0.2));
    const sd = dt / n;
    for (let i = 0; i < n; i++) {
      const ox = e.x,
        oy = e.y;
      e.x += e.vx * sd;
      e.y += e.vy * sd;
      if (G.geo.collide(e)) out.wall = 1;
      const so = hitSolids(e);
      if (so) {
        out.wall = 1;
        out.solid = so;
        if (G.geo.collide(e)) out.wall = 1;
      }
      if (e.guard && !e.air) {
        const pl = e === G.player,
          ok = (x, y) => {
            const g = G.groundAt(x, y, e.z);
            return g > e.z - 0.62 && !(pl && G.deepWater(x, y, g + 0.01) !== null);
          }; // deep water counts as an edge: you have to mean it
        if (!ok(e.x, e.y)) {
          const mx = e.x - ox,
            my = e.y - oy;
          let nx = 0,
            ny = 0;
          if (ok(e.x, oy) && Math.abs(mx) > 1e-5) {
            e.y = oy;
            ny = Math.sign(my);
          } else if (ok(ox, e.y) && Math.abs(my) > 1e-5) {
            e.x = ox;
            nx = Math.sign(mx);
          } else {
            e.x = ox;
            e.y = oy;
            nx = Math.sign(mx);
            ny = Math.sign(my);
          }
          out.edge = [nx, ny];
        }
      }
      // vertical
      const g = G.groundAt(e.x, e.y, e.z);
      if (!e.air) {
        if (g > e.z - 0.5) {
          e.z = g;
          e.vz = 0;
        } else if (e.float) {
          /* dashing over a gap */
        } else {
          e.air = 1;
          e.fz = e.z;
          e.vz = Math.min(e.vz || 0, 0);
        }
      }
      if (e.air) {
        e.vz -= GRAV * sd * (e.gmul ?? 1);
        if (e.vz < -26) e.vz = -26;
        const nz = e.z + e.vz * sd;
        const g2 = G.groundAt(e.x, e.y, e.z, 0.12);
        if (e.vz <= 0 && nz <= g2) {
          e.z = g2;
          e.air = 0;
          out.land = Math.max(0.001, e.fz - g2);
          out.vz = e.vz;
          e.vz = 0;
        } else {
          e.z = nz;
          if (e.vz > 0) {
            const c = G.geo.ceiling(e.x, e.y, e.z + e.h * 0.8);
            if (c < e.z + e.h) e.vz = 0;
          }
        }
      }
    }
    if (!e.air) {
      const gr = gearAt(e.x, e.y, e.z);
      if (gr) {
        const a = gr.w * dt,
          dx = e.x - gr.x,
          dy = e.y - gr.y,
          c = Math.cos(a),
          s = Math.sin(a);
        e.x = gr.x + dx * c - dy * s;
        e.y = gr.y + dx * s + dy * c;
        if (e.dir !== undefined) e.dir += a;
      }
    }
    return out;
  };
  G.deepWater = (x, y, z) => {
    if (z < PL.graveRoof) return null;
    /* the graves lie under the river */ const id = G.L.wet.get(Math.floor(y) * G.geo.W + Math.floor(x));
    if (id === undefined) return null;
    const w = G.water;
    if (!w.on[id] || id === 3) return null;
    const f = G.geo.ground(x, y, z, 0.5);
    return z < w.z[id] - 0.2 && w.z[id] - f > 1.1 ? w.z[id] : null;
  };
  G.wade = (x, y, z) => {
    let id = G.L.wet.get(Math.floor(y) * G.geo.W + Math.floor(x));
    if (id !== 2 && z < PL.river + 1 && z > PL.river - 0.2) id = G.L.shore(x, y) > 0.5 ? 0 : undefined;
    if (id === undefined || !G.water.on[id] || (id === 3 && z < 1.4)) return 0;
    const d = G.water.z[id] - z;
    return d > 0.02 && d < 1.3 ? d : 0;
  };

  // ------------------------------------------------------------------ flow field for the husks
  const F = { d: null, node: -1, t: 0 };
  G.flow = F;
  G.updateFlow = (dt) => {
    F.t -= dt;
    const p = G.player,
      n = G.geo.nodeAt(p.x, p.y, p.z, 1.3);
    if (!n || (n.id === F.node && F.t > 0)) return;
    F.t = 0.5;
    F.node = n.id;
    const N = G.geo.nav;
    if (!F.d) {
      F.d = new Int16Array(N.length);
      F.s = new Int32Array(N.length);
      F.k = 0;
      F.q = new Int32Array(N.length);
    }
    F.k++;
    let h = 0,
      t = 0;
    F.q[t++] = n.id;
    F.d[n.id] = 0;
    F.s[n.id] = F.k;
    while (h < t && t < 2600) {
      const a = N[F.q[h++]],
        da = F.d[a.id];
      if (da > 34) break;
      for (let i = 0; i < 4; i++) {
        const b = a.e[i];
        if (b < 0 || F.s[b] === F.k || N[b].block) continue;
        F.s[b] = F.k;
        F.d[b] = da + 1;
        F.q[t++] = b;
      }
    }
  };
  G.flowAt = (e) => {
    const n = G.geo.nodeAt(e.x, e.y, e.z, 1.3);
    return n && F.d && F.s[n.id] === F.k ? F.d[n.id] : 999;
  };
  G.flowDir = (e) => {
    // unit step towards the player along walkable ground
    const n = G.geo.nodeAt(e.x, e.y, e.z, 1.3);
    if (!n || !F.d || F.s[n.id] !== F.k) return null;
    let b = null,
      bd = F.d[n.id];
    const N = G.geo.nav;
    for (let i = 0; i < 4; i++) {
      const m = n.e[i];
      if (m >= 0 && !N[m].block && F.s[m] === F.k && F.d[m] < bd) {
        bd = F.d[m];
        b = N[m];
      }
    }
    if (!b) return null;
    const dx = b.x + 0.5 - e.x,
      dy = b.y + 0.5 - e.y,
      d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d];
  };
  G.see = (a, b, h = 1) => G.geo.los(a.x, a.y, a.z + h, b.x, b.y, b.z + 0.8);

  // ------------------------------------------------------------------ the player
  const PC = (Z.PC = {
    run: 5.6,
    acc: 62,
    dec: 74,
    dashT: 0.17,
    dashV: 23.4,
    dashI: 0.183,
    dashC: 28,
    // stamina is counted in actions; one is allowed while anything is left. A full bar without upgrades: 5 cuts, or 4 dodges, or one exchange (combo 64 + dodge 28) and one last action.
    // A charged blow: the first cut 18, holding the stance `hold` a second, the blow 40. Let go at once it does as much harm for its breath as three cuts; who stands waiting in the stance pays for it, and when nothing is left the arm comes down. Every upgrade adds one to at least one count: 6 cuts and 5 dodges, 7 cuts, 8 cuts and 6 dodges …
    // Out of breath: 1.3 s until the next action. Away from enemies breath comes back twice as fast. A dodge at the last moment gives back what it cost, and so does most of a charged blow that breaks a guard: that is what it is for.
    sta: {
      base: 100,
      lv: 17,
      rate: 44,
      calm: 84,
      hold: 22,
      wait: 0.45,
      calmWait: 0.25,
      out: 0.9,
      floor: -20,
      perfect: 28,
      guard: 28,
    },
    light: [
      { s: 0.055, a: 0.085, r: 0.16, d: 20, c: 18, lunge: 0.55, reach: 1.85, half: 1.15, push: 6.2 },
      { s: 0.055, a: 0.085, r: 0.16, d: 20, c: 18, lunge: 0.6, reach: 1.85, half: 1.15, push: 6.2 },
      { s: 0.085, a: 0.1, r: 0.27, d: 32, c: 28, lunge: 1.0, reach: 2.05, half: 1.4, push: 10.5 },
    ],
    thrust: { s: 0.04, a: 0.12, r: 0.2, d: 27, c: 18, lunge: 1.55, reach: 2.15, half: 0.5, push: 6 },
    heavy: { s: 0.08, a: 0.12, r: 0.32, d: 38, full: 60, c: 40, lunge: 0.9, reach: 2.25, half: 1.62, push: 12 },
    // A blow that lands ends whatever you were doing. A light one: you stagger. A heavy one (it throws you `push` or further): you are on the ground and have to get up. You may roll away before you may cut.
    flinch: { t: 0.46, dash: 0.3 },
    down: { push: 8, t: 0.9, dash: 0.5 },
    blow: 1.18,
    soft: 1.25,
    deep: 2.2,
    chargeAt: 0.2,
    chargeFull: 0.55,
    shotCd: 0.26,
    shotD: 13,
    healT: 1.0,
    healAt: 0.6,
    healHp: 50,
    // the four things: a flame that lights but hardly hurts; the first instant of a dodge that turns arrows; a stolen lantern that eats life; three embers home
    wave: { d: 5, v: 15.5, life: 0.56 },
    turn: 0.075,
    mask: { drain: 3, v: 3.1 },
    ember: { n: 3, t: 1.5 },
  });
  // a body may have a second, softer part that sometimes comes down to where a sword reaches: the nearer of the two is what you hit
  const partOf = (f, q) => (f.soft && f.soft(q)) || f;
  class Player {
    constructor() {
      Object.assign(this, {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        r: 0.3,
        h: 1.35,
        dir: 0,
        air: 0,
        fz: 0,
        guard: 1,
        float: 0,
        act: 'idle',
        at: 0,
        ph: 0,
        combo: 0,
        hp: 100,
        st: 100,
        ammo: 4,
        drops: 3,
        inv: 0,
        stDelay: 0,
        edgeT: 0,
        edge: null,
        chg: 0,
        chgOn: 0,
        buf: null,
        bufT: 0,
        scarf: [],
        hem: [0, 0],
        blink: 0,
        stepD: 0,
        dead: 0,
        safe: [0, 0, 0],
        safeT: 0,
        sparks: 0,
        mudT: 0,
        lastHit: 0,
        combT: 0,
        flash: 0,
        lampK: 1,
      });
      this.lv = { hp: 0, st: 0, at: 0 };
      this.dropMax = 3;
      this.ammoMax = 4;
      this.has = {};
      this.doll = 0;
      for (let i = 0; i < 11; i++) this.scarf.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 });
    }
    get hpMax() {
      return 100 + this.lv.hp * 12;
    }
    get stMax() {
      return PC.sta.base + this.lv.st * PC.sta.lv;
    }
    get atk() {
      return 1 + this.lv.at * 0.08;
    }
    get healHp() {
      return PC.healHp;
    }
    get busy() {
      return !['idle', 'run', 'charge'].includes(this.act);
    }
    set(act) {
      this.act = act;
      this.at = 0;
      this.hitSet = null;
      this.fired = 0;
    }
    spend(c) {
      const S = PC.sta;
      this.st = Math.max(S.floor, this.st - c);
      this.stDelay = this.calm ? S.calmWait : this.st <= 0 ? S.out : S.wait;
    }
    place(x, y, z, d) {
      this.x = x;
      this.y = y;
      this.z = z;
      if (d !== undefined) this.dir = d;
      this.vx = this.vy = this.vz = 0;
      this.air = 0;
      this.safe = [x, y, z];
      for (const s of this.scarf) {
        s.x = x;
        s.y = y;
        s.z = z + 0.8;
        s.vx = s.vy = s.vz = 0;
      }
    }
    // direction an attack should take: aim device > stick > facing, then bent towards a close target
    aimDir(I, reach, cone) {
      let a = I.aim !== null ? I.aim : I.mag > 0.3 ? I.ang : this.dir;
      let best = null,
        bs = 1e9;
      for (const f of G.foes) {
        if (f.dead || f.hidden) continue;
        const b = partOf(f, this),
          dx = b.x - this.x,
          dy = b.y - this.y,
          d = Math.hypot(dx, dy) - b.r;
        if (d > reach || Math.abs(b.z - this.z) > 1.8) continue;
        const da = Math.abs(angDiff(a, Math.atan2(dy, dx)));
        const c = I.aim !== null ? cone * 0.45 : cone;
        if (da > c && d > 0.5 && !(I.touch && f.alert && d < 1.9)) continue;
        const s = d + da * (I.touch && f.alert ? 0.7 : 1.6);
        if (s < bs) {
          bs = s;
          best = b;
        }
      }
      if (best) a = Math.atan2(best.y - this.y, best.x - this.x);
      return a;
    }
    buffer(k) {
      this.buf = k;
      this.bufT = 0.25;
    }
    squash(sx, sy, t) {
      this.sx0 = sx;
      this.sy0 = sy;
      this.sqT = this.sqD = t;
    }
    can() {
      return this.st > 0;
    }
    // 回避を始められるか
    freeDash(go) {
      return this.buf === 'dash' && this.can() && !this.air && !go.mud && this.dashCd <= 0;
    }
    startDash(I, go) {
      this.buf = null;
      this.set('dash');
      this.back =
        I.mag <= 0.25 &&
        G.foes.some(
          (f) =>
            f.alert &&
            !f.dead &&
            !f.hidden &&
            Math.abs(f.z - this.z) < 1.5 &&
            Math.hypot(f.x - this.x, f.y - this.y) < 3.4 &&
            Math.abs(angDiff(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1.2,
        );
      this.dashDir = I.mag > 0.25 ? I.ang : this.back ? this.dir + Math.PI : this.dir;
      if (!this.back) this.dir = this.dashDir;
      const V0 = PC.dashV * (this.back ? 0.76 : 1);
      this.vx = Math.cos(this.dashDir) * V0;
      this.vy = Math.sin(this.dashDir) * V0;
      go.steer = 0;
      this.float = this.back ? 0 : 1;
      this.guard = this.back ? 1 : 0;
      this.squash(0.82, 1.14, 0.06);
      this.inv = Math.max(this.inv, PC.dashI);
      this.spend(PC.dashC);
      this.chg = 0;
      this.wantAtk = 0;
      G.sfx('dash', this.x, this.y, this.z);
      G.burst(this.x, this.y, this.z + 0.1, 7, [0xb9b0c8, 0x8d86a6], {
        sp: 3,
        up: 1.4,
        life: 0.35,
        dir: this.dashDir + Math.PI,
        spread: 1.4,
      });
      this.ghosts = 0;
      this.perf = 0;
      G.stats.dash = (G.stats.dash || 0) + 1;
    }
    // 持久力の増減
    breathe(dt) {
      if (this.act === 'charge') {
        this.st -= PC.sta.hold * dt;
        if (this.st <= 0) {
          this.st = 0;
          this.stDelay = PC.sta.out;
          this.set('idle');
          this.chg = 0;
          G.sfx('empty', this.x, this.y, this.z);
        }
      } else if (this.stDelay > 0) this.stDelay -= dt;
      else this.st = Math.min(this.stMax, this.st + (this.calm ? PC.sta.calm : PC.sta.rate) * dt);
    }

    // 押されたボタンを少しの間おぼえておき、動けるようになったら使う
    readButtons(I, dt) {
      if ((I.atk || I.dash) && this.st <= 0) {
        G.noSt = 0.4;
        G.sfx('empty', this.x, this.y, this.z);
        if (!G.seen.breath && !G.lock) {
          G.seen.breath = 1;
          G.say('持久力が切れると 剣も回避も 出せない\n離れて 息を整える', 3.6);
        }
      }
      if (I.atk) this.buffer('atk');
      if (I.dash) this.buffer('dash');
      if (I.shoot) this.buffer('shoot');
      if (I.heal) this.buffer('heal');
      if (
        this.bufT > 0 &&
        !(this.act === 'hurt' && this.buf === 'dash') &&
        !(this.act === 'light' && this.buf === 'heal')
      ) {
        this.bufT -= dt;
        if (this.bufT <= 0) this.buf = null;
      }
    }

    inDash(I, go) {
      const u = this.at / PC.dashT;
      if (this.buf === 'atk' && this.can()) {
        this.wantAtk = 1;
        this.buf = null;
      }
      if (this.z - G.groundAt(this.x, this.y, this.z, 0.3) > 0.8) this.gapped = 1;
      if (u >= 1) {
        if (this.gapped && this.z - G.groundAt(this.x, this.y, this.z, 0.3) < 0.3) G.stats.leap = 1;
        this.gapped = 0;
        this.float = 0;
        this.vx *= 0.25;
        this.vy *= 0.25;
        if (this.wantAtk) this.attack('thrust', I);
        else this.set(I.mag > 0.2 ? 'run' : 'idle');
        this.dashEnd = 1;
        this.dashCd = 0.066;
        this.squash(1.14, 0.88, 0.07);
        const g = G.groundAt(this.x, this.y, this.z);
        if (g < this.z - 0.6) this.catchLedge();
      } else {
        const v = PC.dashV * (this.back ? 0.76 : 1) * (1 - 0.55 * u * u);
        this.vx = Math.cos(this.dashDir) * v;
        this.vy = Math.sin(this.dashDir) * v;
        this.float = this.back ? 0 : 1;
        this.guard = this.back ? 1 : 0;
        go.steer = 0;
        if ((this.ghosts || 0) * 0.035 < this.at) {
          this.ghosts = (this.ghosts || 0) + 1;
          G.addFx({ k: 'ghost', x: this.x, y: this.y, z: this.z, dir: this.dir, life: 0.26 });
        }
      }
    }

    // 刃が出る瞬間
    swing(A, m) {
      if (!this.swung) {
        this.swung = 1;
        G.addFx({
          k: 'slash',
          src: this,
          dir: this.dir,
          act: A,
          combo: this.combo,
          r: m.reach,
          life: A === 'heavy' ? 0.26 : 0.17,
          sgn: A === 'atk' && this.combo === 1 ? -1 : 1,
          amber: A === 'heavy' ? this.full : this.sharp > 0,
        });
        if (A === 'heavy' && this.full && this.has.flint) G.flame(this);
        G.sfx(
          A === 'heavy' ? 'swingH' : A === 'thrust' ? 'thrust' : this.combo === 2 ? 'swing3' : 'swing',
          this.x,
          this.y,
          this.z,
        );
      }
    }

    // 斬り、突き、溜め攻撃
    inBlow(I, A, go, dt) {
      const m = this.mv,
        tot = m.s + m.a + m.r;
      go.steer = 0.12;
      go.spd *= 0.5;
      const active = this.at >= m.s && this.at < m.s + m.a;
      if (this.at < m.s + m.a) {
        const v =
          (m.lunge / (m.s + m.a)) *
          (G.foes.some(
            (f) =>
              !f.dead &&
              !f.hidden &&
              !f.fly &&
              Math.hypot(f.x - this.x, f.y - this.y) < f.r + 0.7 &&
              Math.abs(f.z - this.z) < 1.5 &&
              Math.abs(angDiff(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1,
          )
            ? 0.1
            : 1);
        this.vx = Math.cos(this.dir) * v;
        this.vy = Math.sin(this.dir) * v;
        go.steer = 0;
      } else {
        this.vx = approach(this.vx, 0, 40 * dt);
        this.vy = approach(this.vy, 0, 40 * dt);
      }
      if (active || (this.at >= m.s && !this.swung)) {
        this.swing(A, m);
        this.strike(m, A);
      }
      if (this.at >= m.s + m.a && this.freeDash(go)) this.startDash(I, go);
      else if (this.at > m.s + m.a && I.atkHeld && A !== 'heavy' && this.held > PC.chargeAt && this.can()) {
        if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
        this.set('charge');
        this.chg = 0;
      } else if (
        this.at > m.s + m.a + (A === 'atk' && this.combo === 2 ? 0.2 : 0.02) &&
        this.buf === 'atk' &&
        this.can() &&
        A !== 'heavy'
      )
        this.attack('atk', I);
      else if (this.at >= tot) {
        if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
        this.set(I.mag > 0.2 ? 'run' : 'idle');
        this.combT = 0.28;
      }
    }

    inCharge(I, go) {
      go.spd *= 0.42;
      this.chg = Math.min(1, this.at / PC.chargeFull);
      if (this.chg >= 1 && !this.fired) {
        this.fired = 1;
        G.sfx('chargeOk', this.x, this.y, this.z);
        this.flash = 0.1;
        G.freeze(0.034);
        G.vib(12);
        G.ring(this.x, this.y, this.z + 0.1, 1.7, 0xffc35e, 0.26, 3);
      }
      if ((G.frame & 3) === 0) {
        const a = rnd(TAU);
        G.part(
          this.x + Math.cos(a) * 1.1,
          this.y + Math.sin(a) * 1.1,
          this.z + 0.2,
          -Math.cos(a) * 4,
          -Math.sin(a) * 4,
          1.5,
          0.24,
          1,
          this.chg >= 1 ? 0xffc35e : 0x6ff0ec,
          { g: 0, em: 1, floor: 0 },
        );
      }
      if (this.freeDash(go)) this.startDash(I, go);
      else if (this.buf === 'shoot' && this.ammo >= 1 && this.shotCd <= 0) {
        this.buf = null;
        this.set('shoot');
        this.shotCd = PC.shotCd;
      } else if (this.buf === 'heal' && this.drops > 0 && this.hp < this.hpMax) {
        this.buf = null;
        this.set('heal');
        G.sfx('drink', this.x, this.y, this.z);
      } else if (!I.atkHeld) {
        this.full = this.chg >= 1;
        this.attack('heavy', I);
      }
    }

    inShoot(I, go) {
      go.spd *= 0.55;
      if (this.at < 0.13) go.steer = 0.12;
      if (!this.fired && this.at > 0.05) {
        this.fired = 1;
        this.fire(I);
      }
      if (this.at > 0.1 && this.freeDash(go)) this.startDash(I, go);
      else if (this.at > 0.2) this.set('idle');
    }

    inHeal(I, go) {
      go.spd *= 0.38;
      if (!this.fired && this.at > PC.healAt) {
        this.fired = 1;
        this.drops--;
        this.hp = Math.min(this.hpMax, this.hp + this.healHp);
        G.sfx('heal', this.x, this.y, this.z);
        G.burst(this.x, this.y, this.z + 0.6, 16, [0xffc35e, 0xfff2bf, 0xec8a32], {
          sp: 1.6,
          up: 4,
          life: 0.8,
          g: -0.12,
          em: 1,
          floor: 0,
        });
        G.stats.heals = (G.stats.heals || 0) + 1;
        this.flash = 0.055;
        this.healT = 0.34;
        G.ring(this.x, this.y, this.z + 0.08, 2, 0xffc35e, 0.26, 4);
        G.vib(18);
      }
      if (this.at > PC.healAt + 0.08 && this.freeDash(go)) this.startDash(I, go);
      else if (this.at > PC.healT) this.set('idle');
    }

    inHurt(I, go, dt) {
      const H = this.dn ? PC.down : PC.flinch;
      go.steer = 0;
      this.vx = approach(this.vx, 0, 26 * dt);
      this.vy = approach(this.vy, 0, 26 * dt);
      this.guard = !this.offEdge;
      if (this.at > H.dash && this.freeDash(go)) this.startDash(I, go);
      else if (this.at > H.t) {
        this.dn = 0;
        this.set('idle');
      }
    }

    inPlunge(I, go, dt) {
      go.steer = 0;
      if (this.hang > 0) {
        this.hang -= dt;
        this.vz = Math.max(0.2, this.vz);
        if (this.hang <= 0) this.vz = -24;
      }
      this.vx *= 0.9;
      this.vy *= 0.9;
      this.guard = 0;
      if (!this.air && this.at > 0.02 && !this.landed) {
        this.landed = 1;
      }
      if (this.landed && this.at > this.landT + 0.26) this.set('idle');
      if (this.landed && this.freeDash(go)) this.startDash(I, go);
    }

    inFall(go) {
      go.steer = this.aimed > 0 ? 0.04 : 0.22;
      if (this.buf === 'atk' && this.air) {
        const g = G.groundAt(this.x, this.y, this.z, 0.1);
        if (this.z - g > 1.1) {
          this.buf = null;
          this.set('plunge');
          this.vz = 1.5;
          this.hang = 0.084;
          this.landed = 0;
          this.squash(0.86, 1.16, 0.1);
          G.sfx('plunge', this.x, this.y, this.z);
        }
      }
    }

    // 立っている時と走っている時
    inWalk(I, go) {
      // idle / run
      if (this.buf === 'dash' && go.mud && this.can()) {
        this.buf = null;
        G.sfx('mud', this.x, this.y, this.z);
        this.squash(1.18, 0.82, 0.16);
        G.burst(this.x, this.y + 0.1, this.z + 0.05, 9, [0x6a4a52, 0x4a3348, 0x8d6a62], {
          sp: 2.2,
          up: 2.6,
          life: 0.45,
          size: 2,
        });
        if (!G.seen.mud) {
          G.seen.mud = 1;
          G.say('ぬかるみでは 回避できない', 2.4);
        }
      }
      if (this.freeDash(go)) this.startDash(I, go);
      else if (this.buf === 'atk' && this.can()) this.attack('atk', I);
      else if (this.buf === 'shoot' && this.shotCd <= 0) {
        this.buf = null;
        if (this.ammo >= 1) {
          this.set('shoot');
          this.shotCd = PC.shotCd;
        } else {
          G.sfx('empty', this.x, this.y, this.z);
          if (!G.seen.ammo) {
            G.seen.ammo = 1;
            G.say('光弾は 剣を当てるたびに\n少しずつ 戻る', 3.2);
          }
        }
      } else if (this.buf === 'heal') {
        this.buf = null;
        if (this.drops > 0 && this.hp < this.hpMax) {
          this.set('heal');
          G.sfx('drink', this.x, this.y, this.z);
        } else G.sfx('empty', this.x, this.y, this.z);
      }
      if (this.act === 'idle' && I.mag > 0.15) this.set('run');
      if (this.act === 'run' && I.mag <= 0.15) this.set('idle');
    }

    // スティックの向きへ速度を変え、はしごの前へ寄せる
    steer(I, go, dt) {
      // --- steering
      if (go.steer > 0) {
        const tx = Math.cos(I.ang || 0) * I.mag * go.spd,
          ty = Math.sin(I.ang || 0) * I.mag * go.spd;
        const rate = (I.mag > 0.1 ? PC.acc : PC.dec) * go.steer * dt;
        const dx = tx - this.vx,
          dy = ty - this.vy,
          d = Math.hypot(dx, dy);
        if (d <= rate) {
          this.vx = tx;
          this.vy = ty;
        } else {
          this.vx += (dx / d) * rate;
          this.vy += (dy / d) * rate;
        }
        if (I.mag > 0.15 && go.steer === 1) this.dir = angLerp(this.dir, I.ang, 1 - Math.exp(-26 * dt));
      }
      const pull = go.steer === 1 && I.mag > 0.4 && !this.air && this.act === 'run' ? G.ladderPull(this, I) : null;
      if (pull) {
        const [dx, dy] = pull;
        this.vx = clamp(dx * 9, -4.4, 4.4);
        if (Math.abs(dx) > 0.6 && dy < 0.7) this.vy = Math.max(0, 0.1 - dy) * 6;
        else if (Math.abs(dx) > 0.3) this.vy *= 0.8; // beside its foot you slide in front of it first
      }
    }

    // きのこの上に落ちると跳ねる
    bounce(I) {
      if (this.air && this.vz < -1) {
        const q = G.mushAt(this.x, this.y, this.z);
        if (q && this.z > q.z + 1.1 && this.z < q.z + 2.3) {
          const v = Math.min(10.2, -this.vz * 0.8),
            dx = this.x - q.x,
            dy = this.y - q.y,
            d = Math.hypot(dx, dy) || 1;
          q.boing = G.time;
          q.bk = 1;
          this.aimed = 0;
          this.z = q.z + 2;
          if (v > 5) {
            this.vz = v;
            this.set('fall');
            this.squash(1.3, 0.7, 0.12);
            G.quake(2, 0.15);
            G.vib(20);
          } else {
            this.vz = 3;
            this.vx += (I.mag > 0.2 ? Math.cos(I.ang) : dx / d) * 3;
            this.vy += (I.mag > 0.2 ? Math.sin(I.ang) : dy / d) * 3;
          }
          this.fz = this.z + (this.vz * this.vz) / (2 * GRAV);
          G.sfx('mush', this.x, this.y, this.z);
          G.burst(this.x, this.y, this.z, 16, [0x9fb0fa, 0xd8e0ff, 0x7486e0], {
            sp: 3.4,
            up: 3,
            life: 0.9,
            g: 0.1,
            em: 1,
            sway: 2,
          });
        }
      }
    }

    nudgeMush(m) {
      if (m.solid && this.act === 'run' && G.L.mushes)
        for (const q of G.L.mushes)
          if (
            !(q.boing > G.time - 0.7) &&
            Math.abs(q.z - this.z) < 0.5 &&
            Math.hypot(q.x - this.x, q.y - this.y) < 0.95
          ) {
            q.boing = G.time;
            q.bk = 0.4;
            G.sfx('hop', q.x, q.y, q.z);
          } // it gives when you walk into it: a hint what it is good for
    }

    leanOnEdge(I, m, dt) {
      // --- edges: lean on one for a moment to hop down
      this.edge = null;
      if (m.edge && !this.air && I.mag > 0.5 && (this.act === 'run' || this.act === 'idle')) {
        const l = Math.hypot(...m.edge) || 1,
          nx = m.edge[0] / l,
          ny = m.edge[1] / l;
        const push = Math.cos(I.ang) * nx + Math.sin(I.ang) * ny;
        if (push > 0.55 && !G.geo.solid3(this.x + nx * 1.05, this.y + ny * 1.05, this.z + 0.35, this.z + 1)) {
          const cap = G.mushAhead(this, nx, ny),
            lx = cap ? cap.x : this.x + nx * 1.05,
            ly = cap ? cap.y : this.y + ny * 1.05,
            g = cap ? cap.z + 1.95 : G.groundAt(lx, ly, this.z - 0.5, 0.1),
            wet = cap ? null : g > -90 && G.deepWater(lx, ly, g + 0.01),
            h = this.z - g,
            loss = cap ? 0 : wet ? this.hp : G.fallLoss(h, lx, ly, g),
            dead = loss >= this.hp,
            veil = G.veiled(this, g),
            need = dead || veil ? 0.85 : loss ? 0.42 : 0.24; // the worse the fall, the longer you must mean it
          this.edge = {
            nx,
            ny,
            x: lx,
            y: ly,
            z: wet ?? g,
            h,
            loss,
            dead,
            veil,
            wet: !!wet,
            cap: !!cap,
            k: sat(this.edgeT / need),
            leap:
              h > 0.7 &&
              [2.45, 2.75].some(
                (q) => Math.abs(G.groundAt(this.x + nx * q, this.y + ny * q, this.z, 0.5) - this.z) < 0.55,
              ) &&
              !G.objs.some((l) => l.t === 'ladder' && Math.hypot(l.x + 0.5 - this.x, l.y - this.y) < 2.4),
          };
          /* leap: there is ground at this height again behind a gap that a dash crosses */ if (
            loss &&
            !veil &&
            this.edgeT < 0.1 &&
            this.edgeT + dt >= 0.1
          ) {
            G.burst(
              this.x + nx * 0.45,
              this.y + ny * 0.45,
              this.z + 0.05,
              dead ? 7 : 4,
              [0x8c87a4, 0x6b6686, 0xb6b0c6],
              { sp: 0.9, up: 0.5, life: 0.9 },
            );
            G.sfx('tick', this.x, this.y, this.z);
            if (dead) G.vib(10);
          }
          this.edgeT += dt;
          const lad = G.ladderTop(this);
          if (lad) {
            this.edgeT = 0;
            this.edge = null;
            this.startClimb(lad, 1);
          } else if (this.edgeT > need) {
            this.edgeT = 0;
            this.vx = nx * 3.7;
            this.vy = ny * 3.7;
            if (cap) {
              const H = h + 0.17,
                T = (3.2 + Math.sqrt(2 * GRAV * H)) / GRAV;
              this.vx = (cap.x - this.x) / T;
              this.vy = (cap.y - this.y) / T;
              this.aimed = T + 0.15;
              this.cap = cap;
            }
            this.air = 1;
            this.fz = this.z;
            this.vz = 3.2;
            this.set('fall');
            G.sfx('hop', this.x, this.y, this.z);
          }
        } else this.edgeT = 0;
      } else if (!m.edge) this.edgeT = 0;
    }

    lookOverEdge() {
      // standing at an edge and looking over it: where you would land shows before you lean
      if (this.edge || this.air || G.ob.s4.mov || G.ob.well.mov) this.look = null;
      else if (G.frame % 5 === 0) {
        this.look = null;
        const c = Math.cos(this.dir),
          s = Math.sin(this.dir);
        if (
          (this.act === 'idle' || this.act === 'run') &&
          Math.hypot(this.vx, this.vy) < 1.6 &&
          G.groundAt(this.x + c * 0.66, this.y + s * 0.66, this.z) < this.z - 0.7 &&
          !G.geo.solid3(this.x + c * 0.66, this.y + s * 0.66, this.z + 0.35, this.z + 1) &&
          !G.geo.solid3(this.x + c * 1.05, this.y + s * 1.05, this.z + 0.35, this.z + 1) &&
          !G.ladderTop(this)
        ) {
          const cap = G.mushAhead(this, c, s),
            x = cap ? cap.x : this.x + c * 1.05,
            y = cap ? cap.y : this.y + s * 1.05,
            g = cap ? cap.z + 1.95 : G.groundAt(x, y, this.z - 0.5, 0.1),
            wet = cap ? null : g > -90 && G.deepWater(x, y, g + 0.01),
            h = this.z - g,
            loss = cap ? 0 : wet ? this.hp : G.fallLoss(h, x, y, g);
          if (h > 0.7)
            this.look = {
              nx: c,
              ny: s,
              x,
              y,
              z: wet ?? g,
              h,
              loss,
              dead: loss >= this.hp,
              veil: G.veiled(this, g),
              wet: !!wet,
              cap: !!cap,
              k: 0,
            };
        }
      }
    }

    grabLadderFoot(I, m) {
      // a ladder below a deck has no wall behind it: there you take hold when you reach its plane
      if (I.mag > 0.4 && !this.air && !this.busy) {
        const lad = G.ladderFoot(this, I);
        if (lad && (m.wall || this.y < lad.y + 0.5)) this.startClimb(lad, 0);
      }
    }

    // 水に落ちる、谷底へ落ちる
    hazards() {
      // --- hazards
      const dw = G.deepWater(this.x, this.y, this.z);
      if (dw !== null && !this.dead) {
        G.burst(this.x, this.y, dw, 24, [0xb9dcc8, 0x76a8a8, 0xffffff], { sp: 4, up: 6, life: 0.7 });
        G.sfx('splash', this.x, this.y, dw);
        this.drown = 1;
        this.die('water');
      }
      if (this.z < PL.bottom && !this.dead) {
        this.die('fall');
      }
    }

    footsteps(go, dt) {
      const sp = Math.hypot(this.vx, this.vy);
      if (this.act === 'run') {
        this.ph += sp * dt * 3.1;
        this.stepD += sp * dt;
        if (this.stepD > 1.02) {
          this.stepD = 0;
          G.sfx('step', this.x, this.y, this.z, G.surface(this));
          if (go.wade > 0.02) {
            G.burst(this.x, this.y, this.z + go.wade, 5, [0xb9dcc8, 0xffffff], { sp: 1.6, up: 2.4, life: 0.35 });
          } else if (go.mud)
            G.burst(this.x, this.y + 0.1, this.z + 0.05, 4, [0x6a4a52, 0x4a3348, 0x8d6a62], {
              sp: 1.3,
              up: 2.1,
              life: 0.4,
              size: 2,
            });
          else if (rnd() < 0.6) G.burst(this.x, this.y, this.z, 2, 0x9a92b0, { sp: 0.8, up: 0.8, life: 0.3, size: 1 });
        }
      }
    }

    // 落ちた時に戻す、足もとの確かな場所
    rememberFooting(dt) {
      if (!this.air && !this.float && this.act !== 'hurt') {
        this.safeT += dt;
        const b = G.geo.lastSpan;
        if (this.safeT > 0.3 && !(b && b.dyn) && !gearAt(this.x, this.y, this.z)) {
          this.safeT = 0;
          const ok = [
            [0.6, 0],
            [-0.6, 0],
            [0, 0.6],
            [0, -0.6],
          ].every(([a, c]) => G.groundAt(this.x + a, this.y + c, this.z) > this.z - 0.7);
          if (ok) this.safe = [this.x, this.y, this.z];
        }
      }
    }

    // 帰りの火種を使っている間
    inHome(I, dt) {
      this.vx = this.vy = 0;
      if (G.frame % 2 === 0) {
        const a = this.at * 9 + G.frame,
          r = 1.5 * (1 - this.at / PC.ember.t) + 0.2;
        G.part(
          this.x + Math.cos(a) * r,
          this.y + Math.sin(a) * r * 0.7,
          this.z + 0.1,
          -Math.cos(a),
          -Math.sin(a),
          2.6 + this.at * 2,
          0.8,
          1,
          rnd() < 0.5 ? 0xffc35e : 0xfff2bf,
          { g: -0.04, em: 1, floor: 0 },
        );
      }
      if (I.mag > 0.6 && this.at < PC.ember.t * 0.6 && this.at > 0.25) {
        this.set('idle');
        return;
      }
      if (this.at > PC.ember.t) G.arrive();
      this.cloth(dt);
    }

    // 面を着けている間は体力が減っていく。何かしようとすると外れる。使える入力を返す
    wearMask(I, dt) {
      if (I.atk || I.dash || I.shoot || I.heal) {
        G.wear(0);
        this.buf = null;
        I = { ...I, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0 };
      } else if (!G.lock) {
        this.hp -= PC.mask.drain * dt;
        if (this.hp <= 0) {
          this.die('mask');
          return I;
        }
        if (G.frame % 9 === 0)
          G.part(
            this.x + rnd(0.4) - 0.2,
            this.y,
            this.z + 1.9,
            rnd(0.6) - 0.3,
            0,
            1.6,
            0.9,
            1,
            rnd() < 0.5 ? 0xff2a6e : 0xffc35e,
            { g: -0.03, em: 1, floor: 0, sway: 3 },
          );
      }
      return I;
    }
    countDown(dt) {
      this.at += dt;
      this.inv = Math.max(0, this.inv - dt);
      this.flash = Math.max(0, this.flash - dt);
      this.combT = Math.max(0, this.combT - dt);
      this.shotCd = Math.max(0, (this.shotCd || 0) - dt);
      if (this.sharp > 0 && !(this.act === 'atk' || this.act === 'thrust' || this.act === 'heavy')) this.sharp -= dt;
      if (G.frame % 6 === 0)
        this.calm =
          !G.bossOn &&
          !G.foes.some(
            (f) => f.alert && !f.dead && !f.hidden && f.st !== 'return' && Math.hypot(f.x - this.x, f.y - this.y) < 14,
          ); // nobody is after you
    }
    step(I, dt) {
      // I: {mag, ang, aim, atk, atkHeld, dash, shoot, heal, use}
      this.countDown(dt);
      this.breathe(dt);
      if (this.dead) {
        this.vx *= 0.86;
        this.vy *= 0.86;
        this.guard = 1;
        if (!this.drown) G.move(this, dt);
        else this.z -= dt * 1.5;
        this.cloth(dt);
        return;
      }
      this.readButtons(I, dt);
      this.sqT = Math.max(0, (this.sqT || 0) - dt);
      this.dashCd = Math.max(0, (this.dashCd || 0) - dt);
      if (this.mask) {
        I = this.wearMask(I, dt);
        if (this.dead) return;
      }
      if (G.lock) {
        I = { mag: 0, ang: 0, aim: null };
        this.buf = null;
      }
      this.held = I.atkHeld ? (this.held || 0) + dt : 0;
      const A = this.act;
      const mud = G.inMud(this.x, this.y, this.z),
        wade = G.wade(this.x, this.y, this.z);
      // この tick の歩き方。spd: 速さの上限、steer: 向きを変えられる度合い（0 なら動作が速度を決める）
      const go = { mud, wade, steer: 1, spd: (this.mask ? PC.mask.v : PC.run) * (mud ? 0.5 : wade > 0.1 ? 0.82 : 1) };
      this.float = 0;
      this.guard = 1;
      switch (A) {
        // 動けない間
        case 'climb':
          this.climb(I, dt);
          return;
        case 'rest':
          this.vx = this.vy = 0;
          this.cloth(dt);
          return;
        case 'home':
          this.inHome(I, dt);
          return;
        case 'light':
          this.vx = this.vy = 0;
          if (this.at > 1) this.set('idle');
          this.cloth(dt);
          return;
        case 'kick':
          if (this.at > 0.5) this.set('idle');
          this.vx = this.vy = 0;
          this.cloth(dt);
          return;
        // 動ける間。このあと歩き、落ち、周りの物に触れる
        case 'dash':
          this.inDash(I, go);
          break;
        case 'atk':
        case 'thrust':
        case 'heavy':
          this.inBlow(I, A, go, dt);
          break;
        case 'charge':
          this.inCharge(I, go);
          break;
        case 'shoot':
          this.inShoot(I, go);
          break;
        case 'heal':
          this.inHeal(I, go);
          break;
        case 'hurt':
          this.inHurt(I, go, dt);
          break;
        case 'plunge':
          this.inPlunge(I, go, dt);
          break;
        case 'fall':
          this.inFall(go);
          break;
        default:
          this.inWalk(I, go);
      }
      this.steer(I, go, dt);
      if (this.air) this.guard = 0;
      const wasAir = this.air,
        m = G.move(this, dt);
      if (this.air && !wasAir && this.act !== 'plunge' && this.act !== 'hurt') {
        this.set('fall');
      }
      if (this.aimed > 0) this.aimed -= dt;
      this.bounce(I);
      this.nudgeMush(m);
      if (m.land) this.land(m.land);
      this.leanOnEdge(I, m, dt);
      this.lookOverEdge();
      this.grabLadderFoot(I, m);
      this.hazards();
      // --- bookkeeping
      this.footsteps(go, dt);
      this.rememberFooting(dt);
      if (this.hp < this.hpMax * 0.28) this.lowT = (this.lowT || 0) + dt;
      this.cloth(dt);
    }
    attack(kind, I) {
      if (this.hitSet && this.hitSet.size) this.sharp = 0;
      this.buf = null;
      if (kind === 'atk') {
        this.combo = this.act === 'atk' || this.combT > 0 ? (this.combo + 1) % 3 : 0;
        if (this.act === 'thrust') this.combo = 1;
        this.mv = PC.light[this.combo];
      } else if (kind === 'thrust') {
        this.mv = PC.thrust;
      } else {
        this.mv = PC.heavy;
      }
      this.dir = this.aimDir(I, this.mv.reach + this.mv.lunge + 0.7, 1.15);
      this.set(kind);
      this.swung = 0;
      this.hitSet = new Set();
      this.spend(this.mv.c);
      this.chg = 0;
      G.stats.swings = (G.stats.swings || 0) + 1;
    }
    // 剣が届くか。b: 当たる所（ボスは頭か足）
    reaches(f, b, m, kind) {
      const dx = b.x - this.x,
        dy = b.y - this.y,
        d = Math.hypot(dx, dy);
      if (d - b.r > m.reach || f.z - this.z > 1.9 + (f.fly || 0) || this.z - f.z > f.h + 0.3) return false;
      if (kind === 'thrust') {
        const u = dx * Math.cos(this.dir) + dy * Math.sin(this.dir),
          v = Math.abs(-dx * Math.sin(this.dir) + dy * Math.cos(this.dir));
        if (u < -0.3 || v > 0.5 + b.r) return false;
      } else if (d > b.r + 0.3 && Math.abs(angDiff(this.dir, Math.atan2(dy, dx))) > m.half + Math.atan2(b.r, d))
        return false;
      return G.geo.los(
        this.x,
        this.y,
        this.z + 0.7,
        b.x,
        b.y,
        Math.max(f.z + 0.3, Math.min(this.z + 0.7, f.z + f.h)),
        0.25,
      );
    }
    strike(m, kind) {
      // called every active frame, each target once
      const dmg = (kind === 'heavy' ? (this.full ? m.full : m.d) : m.d) * this.atk * (this.sharp > 0 ? PC.deep : 1),
        big = kind === 'heavy' || this.sharp > 0 || (kind === 'atk' && this.combo === 2);
      for (const f of G.foes) {
        if (f.dead || f.hidden || this.hitSet.has(f)) continue;
        const b = partOf(f, this),
          soft = b !== f;
        if (!this.reaches(f, b, m, kind)) continue;
        this.hitSet.add(f);
        const r = f.hurt(soft ? dmg * PC.soft : dmg, Math.atan2(b.y - this.y, b.x - this.x), {
          push: m.push,
          heavy: kind === 'heavy',
          big: big || soft,
          src: this,
          kind,
          at: soft ? b : null,
        });
        if (r) {
          this.ammo = Math.min(this.ammoMax, this.ammo + (r === 'block' ? 0.1 : 0.34));
          G.freeze(r === 'kill' ? 0.085 : big || soft ? 0.075 : 0.042);
          G.quake(r === 'kill' ? 2.4 : big ? 2 : 0.8, 0.16);
          G.kick(this.dir, r === 'kill' ? 5 : big ? 4 : 2);
          G.vib(big ? 26 : 14);
          if (r === 'block') {
            this.vx -= Math.cos(this.dir) * 5;
            this.vy -= Math.sin(this.dir) * 5;
          }
        }
      }
      // arrows and pots can be batted back
      for (const s of G.shots) {
        if (s.mine || s.done || this.hitSet.has(s)) continue;
        const dx = s.x - this.x,
          dy = s.y - this.y,
          d = Math.hypot(dx, dy);
        if (d > m.reach + 0.5 || Math.abs(s.z - this.z - 0.7) > 1.4) continue;
        if (Math.abs(angDiff(this.dir, Math.atan2(dy, dx))) > m.half + 0.35) continue;
        this.hitSet.add(s);
        G.deflect(s, this);
      }
      G.hitThings(this, m, big, this.hitSet);
    }
    fire(I) {
      let a = I.aim !== null ? I.aim : I.mag > 0.3 ? I.ang : this.dir,
        best = null,
        bs = 1e9,
        bz = 0;
      const cone = I.aim !== null ? 0.12 : 0.42;
      const cand = [
        ...G.foes.filter((f) => !f.dead && !f.hidden),
        ...G.targets().filter((t) => t.obj.t !== 'plank' || G.seen.catch),
      ]; // nothing bends a shot towards the catch before one has read about it; a shot that is aimed there hits it all the same
      for (const f of cand) {
        const dx = f.x - this.x,
          dy = f.y - this.y,
          d = Math.hypot(dx, dy);
        if (d > 11) continue;
        const sa = Math.abs(angDiff(a, Math.atan2(dy - f.z + this.z, dx))),
          da = I.aim !== null ? sa : Math.min(sa, Math.abs(angDiff(a, Math.atan2(dy, dx))));
        if (da > cone + 0.35 / Math.max(d, 0.5) && !(I.aim === null && I.mag <= 0.3 && f.alert && !f.lying)) continue;
        const zt = (f.fly ? [0] : [0.7, 1.2])
          .map((h) => f.z + h)
          .find((z) => G.geo.los(this.x, this.y, this.z + 0.6, f.x, f.y, z - 0.06));
        if (zt === undefined) continue;
        const s = d * 0.25 + da * 6;
        if (s < bs) {
          bs = s;
          best = f;
          bz = zt;
        }
      }
      let vz = 0;
      const V = 19;
      if (best) {
        a = Math.atan2(best.y - this.y, best.x - this.x);
        const d = Math.hypot(best.y - this.y, best.x - this.x);
        vz = ((bz - (this.z + 0.65)) / Math.max(0.4, d)) * V;
      }
      this.dir = a;
      G.stats.shots = (G.stats.shots || 0) + 1;
      this.ammo -= 1;
      const c = Math.cos(a),
        s = Math.sin(a);
      G.shots.push({
        k: 'bolt',
        mine: 1,
        x: this.x + c * 0.5,
        y: this.y + s * 0.5,
        z: this.z + 0.65,
        vx: c * V,
        vy: s * V,
        vz,
        r: 0.16,
        life: 0.62,
        dmg: PC.shotD * this.atk,
        t: 0,
      });
      this.vx -= c * 3.4;
      this.vy -= s * 3.4;
      G.kick(a + Math.PI, 1.5);
      G.sfx('shot', this.x, this.y, this.z);
      G.quake(1, 0.08);
      G.burst(this.x + c * 0.7, this.y + s * 0.7, this.z + 0.65, 6, [0xffc35e, 0xfff2bf], {
        sp: 4,
        up: 0.5,
        life: 0.2,
        dir: a,
        spread: 1,
        em: 1,
        g: 0,
      });
    }
    land(h) {
      const plunge = this.act === 'plunge';
      const w = G.wade(this.x, this.y, this.z);
      this.fell = h;
      let dmg = G.fallLoss(h, this.x, this.y, this.z);
      if (plunge) {
        this.landed = 1;
        this.landT = this.at;
        let hit = 0;
        const R = 1.7,
          D = clamp(42 + 13 * h, 50, 120) * this.atk;
        for (const f of G.foes) {
          if (f.dead || f.hidden) continue;
          const d = Math.hypot(f.x - this.x, f.y - this.y);
          if (
            d - f.r < R &&
            Math.abs(f.z - this.z) < 2.4 &&
            G.geo.los(this.x, this.y, this.z + 0.7, f.x, f.y, f.z + 0.7)
          ) {
            const r = f.hurt(D, Math.atan2(f.y - this.y, f.x - this.x), {
              push: 7,
              heavy: 1,
              big: 1,
              plunge: h,
              src: this,
              kind: 'plunge',
            });
            if (r) hit = 1;
          }
        }
        G.hitThings(this, { reach: R, half: 3.2 }, 1, new Set());
        if (hit) {
          dmg = 0;
          G.freeze(0.12);
          G.vib(50);
          G.kick(Math.PI / 2, 5);
        } else dmg *= 0.7;
        G.ring(this.x, this.y, this.z + 0.05, 1.9, 0xdcfffb, 0.28, 4);
        G.addFx({ k: 'dust', x: this.x, y: this.y, z: this.z, r: 2.1, life: 0.5 });
        G.addFx({ k: 'star', x: this.x, y: this.y, z: this.z + 0.3, c: 0xdcfffb, r: hit ? 22 : 14, life: 0.15 });
        G.quake(hit ? 6 : 3.6, 0.3);
        G.burst(this.x, this.y, this.z + 0.1, 22, [0xdcfffb, 0x6ff0ec, 0x8c87a4], { sp: 6, up: 3.4, life: 0.5 });
        G.sfx('plungeHit', this.x, this.y, this.z);
      } else {
        G.sfx(h > 3.2 ? 'landH' : 'land', this.x, this.y, this.z, G.surface(this));
        G.burst(this.x, this.y, this.z, h > 2 ? 14 : 6, [0x9a92b0, 0xb6b0c6], {
          sp: h > 2 ? 3.4 : 2,
          up: 1.2,
          life: 0.4,
        });
        if (h > 2) G.quake(Math.min(5, h * 0.8), 0.2);
        if (w > 0.02) {
          G.sfx('splash', this.x, this.y, this.z);
          G.burst(this.x, this.y, this.z + w, 18, [0xb9dcc8, 0xffffff], { sp: 3, up: 5, life: 0.6 });
        }
        this.set('idle');
        this.vx *= 0.4;
        this.vy *= 0.4;
        if (h > 1.2) this.squash(1.25, 0.75, 0.1);
      }
      if (dmg > 1) {
        this.hp -= Math.round(dmg);
        this.flash = 0.12;
        G.hurtFlash = clamp(dmg / 40, 0.3, 1);
        G.vib(60);
        G.stats.fall = (G.stats.fall || 0) + dmg;
        if (this.hp <= 0) this.die('fall');
        else if (!plunge && dmg > 9) {
          this.set('hurt');
          this.offEdge = 0;
        }
      }
    }
    catchLedge() {
      // a dash that ends just short still grabs on
      let b = null,
        bd = 9;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        for (const r of [0.25, 0.45, 0.62]) {
          const x = this.x + Math.cos(a) * r,
            y = this.y + Math.sin(a) * r,
            g = G.groundAt(x, y, this.z, 0.6);
          if (
            g > this.z - 0.5 &&
            r + Math.abs(angDiff(a, this.dashDir)) * 0.12 < bd &&
            !G.geo.solid3(x, y, g + 0.5, g + 1.2)
          ) {
            bd = r + Math.abs(angDiff(a, this.dashDir)) * 0.12;
            b = [x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, g];
          }
        }
      }
      if (b) {
        this.x = b[0];
        this.y = b[1];
        this.z = b[2];
        this.air = 0;
        this.vx = this.vy = 0;
      }
    }
    hurt(d, dir, o = {}) {
      // returns true if it connected
      d *= PC.blow * (1 + 0.3 * G.loop);
      if (this.dead || G.god || G.lock || G.grace > G.time) return false;
      if (this.inv > 0 && !o.pierce) {
        if (this.act === 'dash' && !this.perf) {
          this.perf = 1;
          G.stats.dodges = (G.stats.dodges || 0) + 1;
          if (this.at < 0.125) {
            // slipped it at the last moment: time thins out, breath comes back, the next cut bites deeper
            this.sharp = 0.9;
            this.st = Math.min(this.stMax, this.st + PC.sta.perfect);
            this.stDelay = 0;
            G.slow = Math.max(G.slow, 0.16);
            G.stats.perfect = (G.stats.perfect || 0) + 1;
            G.sfx('perfect', this.x, this.y, this.z);
            G.vib(20);
            G.ring(this.x, this.y, this.z + 0.5, 1.5, 0xdcfffb, 0.3, 3);
            G.addFx({ k: 'star', x: this.x, y: this.y, z: this.z + 0.8, c: 0xdcfffb, r: 12, life: 0.2 });
          }
        }
        return false;
      }
      if (this.act === 'climb') {
        this.leaveLadder();
        this.air = 1;
        this.fz = this.z;
      }
      this.hp -= Math.round(d);
      this.lastHit = G.time;
      G.stats.taken = (G.stats.taken || 0) + d;
      G.stats.hits = (G.stats.hits || 0) + 1;
      this.flash = 0.14;
      this.chg = 0;
      this.buf = null;
      if (this.mask) G.wear(0);
      const p = o.push ?? 6;
      this.offEdge = !!o.edge;
      this.vx = Math.cos(dir) * p;
      this.vy = Math.sin(dir) * p;
      if (!this.air) {
        this.set('hurt');
        this.dn = p >= PC.down.push ? 1 : 0;
      }
      this.inv = Math.max(0.55, this.act === 'hurt' && this.dn ? PC.down.t + 0.12 : PC.flinch.t + 0.1);
      this.dir = dir + Math.PI;
      G.hurtFlash = 1;
      G.freeze(0.09);
      G.quake(3.6, 0.26);
      G.kick(dir, 5);
      G.vib(45);
      G.sfx('hurt', this.x, this.y, this.z);
      G.burst(this.x, this.y, this.z + 0.8, 12, [0xff6a9c, 0xe0256e, 0xffffff], {
        sp: 6,
        up: 2.5,
        life: 0.4,
        dir,
        spread: 1.8,
        em: 1,
      });
      if (this.hp <= 0) this.die('hit', o.by);
      return true;
    }
    die(why, by) {
      if (this.dead) return;
      this.hp = 0;
      this.dead = 1;
      this.deadT = 0;
      this.why = why;
      this.set('die');
      G.onDeath(why, by);
    }
    startClimb(l, top) {
      this.set('climb');
      this.edge = this.look = null;
      this.edgeT = 0;
      this.slide = 0;
      this.lad = l;
      this.vx = this.vy = this.vz = 0;
      this.air = 0;
      this.x = l.x + 0.5;
      this.y = l.y + 0.34;
      this.z = top ? l.z1 - 0.5 : l.z0 + 0.3;
      this.dir = -Math.PI / 2;
      G.sfx('grab', this.x, this.y, this.z);
    }
    leaveLadder() {
      this.lad = null;
      this.set('idle');
    }
    climb(I, dt) {
      const l = this.lad;
      if (this.buf === 'dash') {
        this.buf = null;
        this.slide = 1;
      }
      let v = 0;
      if (this.slide) {
        v = -11;
        if (I.mag > 0.4 && Math.sin(I.ang) < -0.4) this.slide = 0;
      } else if (I.mag > 0.25) v = -Math.sin(I.ang) * 4.6 * I.mag;
      this.z += v * dt;
      this.ph += Math.abs(v) * dt * 3.4;
      this.stepD += Math.abs(v) * dt;
      if (this.stepD > 0.55) {
        this.stepD = 0;
        G.sfx('rung', this.x, this.y, this.z);
      }
      this.x = l.x + 0.5;
      this.y = l.y + 0.34;
      this.vx = this.vy = 0;
      if (this.z >= l.z1 - 0.12) {
        this.slide = 0;
        this.y = l.y - 0.42;
        this.z = l.z1;
        this.leaveLadder();
        this.vy = -2;
      } else if (this.z <= l.z0 + 0.04) {
        this.slide = 0;
        this.z = l.z0;
        this.y = l.y + 0.5;
        this.leaveLadder();
        if (G.groundAt(this.x, this.y, this.z) > this.z - 0.5) G.sfx('land', this.x, this.y, this.z);
      }
      this.cloth(dt);
    }
    cloth(dt) {
      // scarf: a short verlet-like chain in world space
      const S = this.scarf,
        fx = Math.cos(this.dir),
        fy = Math.sin(this.dir);
      const hx = this.x - fx * 0.12,
        hy = this.y - fy * 0.1,
        hz = this.z + (this.act === 'rest' ? 0.55 : this.act === 'die' ? 0.3 : 0.92);
      S[0].x = hx;
      S[0].y = hy;
      S[0].z = hz;
      const seg = 0.15;
      const w = G.wind || 0.6;
      for (let i = 1; i < S.length; i++) {
        const s = S[i],
          p = S[i - 1];
        s.vx += (Math.sin(G.time * 5.2 + i * 0.75) * 2.2 * w + w * 2.4) * dt * 3;
        s.vy += Math.cos(G.time * 4.1 + i * 0.6) * 1.5 * w * dt * 3;
        s.vz -= 9 * dt;
        const k = Math.exp(-5.5 * dt);
        s.vx *= k;
        s.vy *= k;
        s.vz *= k;
        let nx = s.x + s.vx * dt,
          ny = s.y + s.vy * dt,
          nz = s.z + s.vz * dt;
        const dx = nx - p.x,
          dy = ny - p.y,
          dz = nz - p.z,
          d = Math.hypot(dx, dy, dz) || 1e-4;
        if (d > seg) {
          const q = seg / d;
          nx = p.x + dx * q;
          ny = p.y + dy * q;
          nz = p.z + dz * q;
        }
        if (nz < this.z + 0.08 && !this.air) nz = this.z + 0.08;
        if (i < 5 && Math.hypot(nx - this.x, ny - this.y) < 0.16) {
          nx -= fx * 0.03;
          ny -= fy * 0.03;
        }
        s.vx = ((nx - s.x) / dt) * 0.92;
        s.vy = ((ny - s.y) / dt) * 0.92;
        s.vz = ((nz - s.z) / dt) * 0.92;
        s.x = nx;
        s.y = ny;
        s.z = nz;
      }
      const sp = 1 - Math.exp(-14 * dt);
      this.hem[0] = lerp(this.hem[0], clamp(-this.vx * 0.42, -3, 3), sp);
      this.hem[1] = lerp(this.hem[1], clamp(-this.vy * 0.2, -1.4, 1.4), sp);
    }
  }
  Z.Player = Player;

  // ------------------------------------------------------------------ projectiles
  // what a drop costs
  // the big mushrooms of the gorge catch whoever falls on them, and throw him up once more
  G.mushAt = (x, y, z) => {
    for (const q of G.L.mushes || [])
      if (Math.hypot(x - q.x, y - q.y) < 1.25 && z > q.z - 0.3 && z < q.z + 2.7) return q;
    return null;
  };
  G.mushAhead = (p, nx, ny) => {
    for (const q of G.L.mushes || []) {
      const dx = q.x - p.x,
        dy = q.y - p.y,
        f = dx * nx + dy * ny;
      if (q.z + 2.4 < p.z && p.z - q.z < (q.hi || 11) && f > 0.7 && f < 4.1 && Math.abs(dx * ny - dy * nx) < 0.95)
        return q;
    }
    return null;
  };
  // the gorge lies under mist for whoever looks down from the west: no mark, no promise. After the first visit the marks tell the truth there too
  G.veiled = (p, g) => !G.region && !G.seen.canyon && p.x < PL.pastBridge && p.z > -7.5 && g < -10;
  G.softAt = (x, y, z) =>
    (G.L.soft || []).some((q) => x >= q.x0 && x < q.x1 && y >= q.y0 && y < q.y1 && Math.abs(z - q.z) < 0.6);
  G.fallLoss = (h, x, y, z) => {
    if (G.mushAt(x, y, z) || G.softAt(x, y, z)) return 0;
    const free = 3.2 + (G.wade(x, y, z) > 0.1 ? 1.2 : 0);
    return h > free ? Math.round(14 * (h - free)) : 0;
  };
  G.deflect = (s, p, home) => {
    if (s.k === 'arrow') {
      const f = s.by && !s.by.dead ? s.by : null;
      const a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir;
      const V = 21;
      s.vx = Math.cos(a) * V;
      s.vy = Math.sin(a) * V;
      const d = f ? Math.hypot(f.x - s.x, f.y - s.y) : 8;
      s.vz = f ? ((f.z + 0.8 - s.z) / Math.max(0.5, d)) * V : 0;
      s.mine = 1;
      s.refl = 1;
      s.dmg = 34;
      s.life = 1.6;
    } else if (s.k === 'pot') {
      const f = home && s.by && !s.by.dead ? s.by : null,
        a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir,
        d = f ? clamp(Math.hypot(f.x - s.x, f.y - s.y), 2, 10) : 5;
      const T = f ? 0.35 + d * 0.05 : 0.55;
      s.vx = (Math.cos(a) * d) / T;
      s.vy = (Math.sin(a) * d) / T;
      s.vz = 15 * T;
      s.mine = 1;
      s.refl = 1;
      s.tx = s.x + s.vx * T;
      s.ty = s.y + s.vy * T;
      s.t = 0;
      s.T = T * 2.2;
    } else return;
    G.freeze(0.05);
    G.quake(2.4, 0.15);
    G.sfx('parry', s.x, s.y, s.z);
    G.addFx({ k: 'star', x: s.x, y: s.y, z: s.z, c: 0xffffff, r: 9, life: 0.16 });
    G.burst(s.x, s.y, s.z, 12, [0xffffff, 0x6ff0ec], { sp: 7, up: 2, life: 0.3, em: 1 });
    G.stats.parry = (G.stats.parry || 0) + 1;
  };
  G.explode = (x, y, z, r, dmg, o = {}) => {
    G.addFx({ k: 'boom', x, y, z: z + 0.3, r, life: 0.34 });
    G.ring(x, y, z + 0.06, r * 1.25, o.mine ? 0xffc35e : 0xff6a9c, 0.3, 4);
    G.quake(4, 0.28);
    G.sfx('boom', x, y, z);
    G.burst(x, y, z + 0.2, 26, o.mine ? [0xffc35e, 0xec8a32, 0xfff2bf] : [0xff6a9c, 0xe0256e, 0xffc35e], {
      sp: 7,
      up: 5,
      life: 0.55,
      em: 1,
    });
    G.burst(x, y, z + 0.3, 10, [0x4a3a5c, 0x2a2040], { sp: 2, up: 3, life: 1, g: -0.05, size: 3, floor: 0 });
    const p = G.player;
    if (!o.mine || o.self) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < r + p.r && Math.abs(p.z - z) < 1.5 && G.geo.los(x, y, z + 0.7, p.x, p.y, p.z + 0.7))
        p.hurt(dmg, Math.atan2(p.y - y, p.x - x), { push: 7, by: o.by });
    }
    for (const f of G.foes) {
      if (f.dead || f.hidden) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < r + f.r && Math.abs(f.z - z) < 1.6 && (o.mine || o.all))
        f.hurt(dmg * (o.mine ? 1.6 : 1.2), Math.atan2(f.y - y, f.x - x), {
          push: 8,
          heavy: 1,
          big: 1,
          kind: 'boom',
          src: null,
        });
    }
    G.breakAround(x, y, z, r);
    if (o.fire !== 0) G.fires.push({ x, y, z, r: r * 0.72, t: 0, life: o.fire ?? 2.4, mine: o.mine });
    G.breakWalls(x, y, z, r);
  };
  const shotMeetsPlayer = (s) => {
    const p = G.player;
    if (
      Math.hypot(p.x - s.x, p.y - s.y) < p.r + s.r + 0.08 &&
      s.z > p.z - 0.1 &&
      s.z < p.z + p.h + 0.2 &&
      s.k !== 'pot'
    ) {
      if (p.has.mirror && p.act === 'dash' && p.at < PC.turn && !p.dead) {
        p.hurt(s.dmg, Math.atan2(s.vy, s.vx), { by: s.by });
        G.deflect(s, p, 1);
        return true;
      }
      /* the mirror turns it, but only in the first instant of a dodge */ if (
        p.hurt(s.dmg, Math.atan2(s.vy, s.vx), { push: s.push ?? 5, by: s.by })
      )
        s.done = 1;
    }
    return false;
  };

  const shotMeetsFoes = (s) => {
    for (const f of G.foes) {
      if (f.dead || f.hidden || s.k === 'pot') continue;
      const b = partOf(f, s);
      if (Math.hypot(b.x - s.x, b.y - s.y) < b.r + s.r + 0.12 && s.z > f.z - 0.3 && s.z < f.z + f.h + 0.35) {
        const r = f.hurt(b === f ? s.dmg : s.dmg * PC.soft, Math.atan2(s.vy, s.vx), {
          push: 3,
          kind: s.refl ? 'reflect' : 'shot',
          heavy: s.refl,
          src: G.player,
        });
        if (r) {
          G.freeze(0.02);
          G.quake(1.2, 0.1);
        }
        s.done = 1;
        break;
      }
    }
  };

  const moveShot = (s, n, dt) => {
    const d = dt / n;
    if (s.k === 'pot') s.vz -= 30 * d;
    s.x += s.vx * d;
    s.y += s.vy * d;
    s.z += s.vz * d;
    if (
      s.k === 'pot' &&
      !s.mine &&
      G.player.has.mirror &&
      G.player.act === 'dash' &&
      G.player.at < PC.turn &&
      Math.hypot(G.player.x - s.x, G.player.y - s.y) < 0.8 &&
      s.z > G.player.z - 0.1 &&
      s.z < G.player.z + 1.7
    ) {
      G.deflect(s, G.player, 1);
      return;
    }
    if (s.k === 'pot') {
      const g = G.groundAt(s.x, s.y, s.z, 0.3);
      if (s.z <= g + 0.1 || G.geo.solid3(s.x, s.y, s.z, s.z + 0.1)) {
        s.done = 1;
        const gz = Math.max(g, -40);
        if (gz > -30) {
          G.explode(s.x, s.y, gz, 1.45, s.dmg, { mine: s.mine, by: s.by });
          if (s.fire) G.fires.push({ x: s.x, y: s.y, z: gz, r: 0.85, t: 0, life: 2.7, mine: s.mine });
        }
      }
    } else if (G.geo.solid3(s.x, s.y, s.z - 0.05, s.z + 0.05)) {
      s.done = 1;
      s.stuck = 1;
      G.sfx('tick', s.x, s.y, s.z);
      G.burst(s.x - s.vx * 0.02, s.y - s.vy * 0.02, s.z, 6, s.mine ? [0xffc35e, 0xffffff] : [0xff6a9c, 0x8c87a4], {
        sp: 3,
        up: 1.5,
        life: 0.25,
        em: 1,
      });
      if (s.mine) G.shotHit(s);
    }
    if (s.done) return;
    if (!s.mine) {
      if (shotMeetsPlayer(s)) return;
    }
    if (s.mine) {
      if (G.shotHit(s)) {
        s.done = 1;
        return;
      }
      shotMeetsFoes(s);
    }
  };

  const stepShots = (mine, foes) => {
    for (const s of G.shots) {
      if (s.done) continue;
      const dt = s.mine ? mine : foes;
      s.t += dt;
      s.life -= dt;
      const n = 2;
      for (let i = 0; i < n && !s.done; i++) {
        moveShot(s, n, dt);
      }
      if (s.life <= 0) s.done = 1;
    }
    G.shots = G.shots.filter((s) => !s.done);
  };
  // a wave of fire that runs along the ground, over gaps and through everything that lives, until a wall stops it. It lights lamps and dry creepers; what lives only starts back
  G.flames = [];
  G.flame = (p) => {
    const c = Math.cos(p.dir),
      s = Math.sin(p.dir);
    G.flames.push({
      x: p.x + c * 0.7,
      y: p.y + s * 0.7,
      z: p.z,
      dir: p.dir,
      t: 0,
      life: PC.wave.life,
      dmg: PC.wave.d * p.atk,
      hit: p.hitSet,
    });
    G.sfx('wave', p.x + c, p.y + s, p.z);
  };
  const stepFlames = (dt) => {
    for (const f of G.flames) {
      f.t += dt;
      const c = Math.cos(f.dir),
        s = Math.sin(f.dir),
        v = (PC.wave.v * (1 - (0.3 * f.t) / f.life) * dt) / 2;
      for (let i = 0; i < 2 && f.t < f.life; i++) {
        const nx = f.x + c * v,
          ny = f.y + s * v,
          g = G.groundAt(nx, ny, f.z, 0.95);
        if (G.geo.solid3(nx, ny, Math.max(f.z, g) + 0.45, Math.max(f.z, g) + 0.9)) {
          f.t = f.life;
          G.burst(f.x, f.y, f.z + 0.5, 12, [0xffc35e, 0xec8a32, 0xfff2bf], { sp: 4, up: 4, life: 0.4, em: 1 });
          break;
        }
        f.x = nx;
        f.y = ny;
        f.z = g > f.z ? g : Math.max(g, f.z - 5 * dt);
        for (const q of G.foes) {
          if (q.dead || q.hidden || f.hit.has(q)) continue;
          if (
            Math.hypot(q.x - f.x, q.y - f.y) > q.r + 0.85 ||
            q.z - f.z > 1.7 ||
            f.z - q.z > q.h + 0.4 ||
            !G.geo.los(f.x, f.y, f.z + 0.6, q.x, q.y, q.z + 0.6)
          )
            continue;
          f.hit.add(q);
          const r = q.hurt(f.dmg, f.dir, { push: 3, start: 1, kind: 'wave', src: G.player });
          if (r) G.quake(1, 0.1);
        }
        if (G.kindleAt) G.kindleAt(f.x, f.y, f.z);
        G.hitThings({ x: f.x, y: f.y, z: f.z, dir: f.dir }, { reach: 0.75, half: 3.2 }, 1, f.hit);
      }
      for (let i = -2; i <= 2; i++) {
        const e = i * 0.3 + rnd(0.2) - 0.1,
          u = 1 - Math.abs(i) * 0.22;
        G.part(
          f.x - s * e - c * Math.abs(i) * 0.12,
          f.y + c * e - s * Math.abs(i) * 0.12,
          f.z + 0.08,
          c * 4,
          s * 4,
          1.4 + rnd(2.4) * u,
          0.24 + 0.14 * u,
          3,
          0,
          { kind: 'fire', g: -0.05, em: 1, floor: 0, drag: 5 },
        );
      }
    }
    G.flames = G.flames.filter((f) => f.t < f.life);
  };
  const stepFires = (dt) => {
    for (const f of G.fires) {
      f.t += dt;
      if (G.frame % 4 === 0) {
        const a = rnd(TAU),
          r = Math.sqrt(rnd()) * f.r;
        G.part(
          f.x + Math.cos(a) * r,
          f.y + Math.sin(a) * r * 0.9,
          f.z + 0.1,
          0,
          0,
          1.6 + rnd() * 1.5,
          0.5,
          rnd() < 0.5 ? 2 : 1,
          rnd() < 0.5 ? 0xffc35e : f.mine ? 0xec8a32 : 0xff6a9c,
          { g: -0.06, em: 1, floor: 0 },
        );
      }
      if (!f.mine && f.t < f.life - 0.3) {
        const p = G.player;
        if (Math.hypot(p.x - f.x, p.y - f.y) < f.r + 0.1 && Math.abs(p.z - f.z) < 0.6 && p.inv <= 0)
          p.hurt(10, Math.atan2(p.y - f.y, p.x - f.x), { push: 4 });
      }
    }
    G.fires = G.fires.filter((f) => f.t < f.life);
  };

  // a husk's lantern flies off, bounces once, glows out and stays for a while
  G.heads = [];
  G.dropHead = (f, dir, v) => {
    if (f.fly || ['golem', 'boss', 'angler'].includes(f.type)) return;
    if (G.heads.length > 14) G.heads.shift();
    G.heads.push({
      x: f.x,
      y: f.y,
      z: f.z + f.h * 0.8,
      vx: Math.cos(dir) * v * 0.55,
      vy: Math.sin(dir) * v * 0.55,
      vz: 4 + rnd(1.4),
      t: 0,
      a: rnd(6),
      w: (rnd() - 0.5) * 16,
      k: f.type,
      still: 0,
    });
  };
  const stepHeads = (dt) => {
    for (const h of G.heads) {
      h.t += dt;
      if (h.still) continue;
      h.vz -= GRAV * 0.8 * dt;
      const nx = h.x + h.vx * dt,
        ny = h.y + h.vy * dt;
      if (G.geo.solid3(nx, ny, h.z + 0.1, h.z + 0.3)) {
        h.vx *= -0.4;
        h.vy *= -0.4;
      } else {
        h.x = nx;
        h.y = ny;
      }
      h.a += h.w * dt;
      const g = G.groundAt(h.x, h.y, h.z + 0.3, 0.2);
      h.z += h.vz * dt;
      if (h.z < g) {
        h.z = g;
        if (h.vz < -2.4) {
          h.vz *= -0.35;
          h.vx *= 0.5;
          h.vy *= 0.5;
          h.w *= 0.4;
          G.sfx('headfall', h.x, h.y, h.z);
        } else {
          h.vz = 0;
          h.still = 1;
          h.a = (Math.round(h.a / (Math.PI / 2)) * Math.PI) / 2;
        }
      }
    }
    G.heads = G.heads.filter((h) => h.t < 9 && h.z > PL.bottom - 4);
  };

  // ------------------------------------------------------------------ one tick
  G.step = (I, dt = DT) => {
    if (I.use) G.useT = 0.2;
    G.frame++;
    G.realT += dt;
    G.kx = G.kx * 0.6;
    G.ky = G.ky * 0.6;
    if (G.shakeT > 0) {
      G.shakeT -= dt;
      if (G.shakeT <= 0) G.shake = 0;
    }
    G.hurtFlash = Math.max(0, G.hurtFlash - dt * 3.2);
    if (G.stop > 0) {
      G.stop -= dt;
      for (const k of ['atk', 'dash', 'shoot', 'heal']) if (I[k]) G.player.buffer(k);
      stepParts(dt * 0.25);
      return;
    }
    if (G.slow > 0) {
      G.slow -= dt;
      dt *= 0.3;
    }
    G.time += dt;
    G.tele.length = 0;
    G.player.step(I, dt);
    G.updateFlow(dt);
    G.stepFoes(dt);
    stepShots(dt, dt);
    stepFlames(dt);
    stepFires(dt);
    stepHeads(dt);
    G.stepObjs(I, dt);
    stepParts(dt);
  };
})();
