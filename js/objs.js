'use strict';
// Mechanisms, items, breakables, the lamp, death and saving.
(() => {
  const { clamp, lerp, sat, angDiff, approach, INF, TAU, hash, smooth, rnd } = Z;
  const G = Z.G;
  const ITEM = (Z.ITEM = {
    // the lantern raises numbers (body, breath, blade). What lies in the stage lets you do one new thing, and each has its price
    ember: ['帰りの火種', '広場の灯籠へ 帰る\n火の粉は 減らない　三度まで'],
    mask: ['敵の灯籠', 'かぶると 敵に気づかれない\n体力が 減りつづける'],
    flint: ['火打ち石', '溜めきって 斬ると 炎が走る\n灯や 枯れたつたに 火がつく'],
    mirror: ['銅の鏡', '回避の 出だしの一瞬だけ\n矢や壺を はね返す'],
    drop: ['雫の器', '持てる雫が 1つ増える'],
    handle: ['水門の取っ手', '井戸の底の 先にある\n水門を 開けられる'],
    spark: ['火の粉', ''],
    mem: ['町の記憶', ''],
  });
  // what you carry follows from what you have picked up
  G.own = () => {
    const p = G.player,
      h = (p.has = {});
    let n = 0;
    for (const i of G.items)
      if (i.got) {
        if (i.kind === 'drop') n++;
        else if (i.kind !== 'spark' && i.kind !== 'mem') h[i.kind] = 1;
      }
    p.dropMax = 3 + n;
    if (!h.mask) p.mask = 0;
  };
  G.memN = () => [
    G.items.filter((i) => i.kind === 'mem' && i.got).length,
    G.L.items.filter((i) => i.kind === 'mem').length,
  ];
  const SURF = {
    slab: 'stone',
    street: 'stone',
    roof: 'tile',
    planky: 'wood',
    plankx: 'wood',
    metal: 'metal',
    grass: 'grass',
    rock: 'stone',
    sand: 'dirt',
    dirt: 'dirt',
    mud: 'mud',
    intile: 'stone',
  };
  G.surface = (e) => {
    if (G.wade(e.x, e.y, e.z) > 0.02) return 'water';
    if (G.inMud(e.x, e.y, e.z)) return 'mud';
    G.geo.ground(e.x, e.y, e.z);
    const s = G.geo.lastSpan;
    return s ? SURF[s.m] || 'stone' : 'metal';
  };
  G.inMud = (x, y, z) =>
    z < -11.7 &&
    z > -12.3 &&
    G.L.mud.some(
      (m) => !(y < m[4] && Math.abs(x - m[0]) < 2) && Math.hypot((x - m[0]) / m[2], (y - m[1]) / m[3]) < 0.92,
    );
  G.flag = (k, v = 1) => {
    G.flags[k] = v;
  };

  // ------------------------------------------------------------------ set-up
  G.init = (L, save) => {
    G.L = L;
    const geo = (G.geo = L.geo);
    G.solidAt = [];
    G.loop = save ? save.loop || 0 : 0;
    G.fires = [];
    G.shots = [];
    G.flames = [];
    G.memo = null;
    G.ember = Z.PC.ember.n;
    G.parts = [];
    G.fx = [];
    G.pops = [];
    G.grooves = {};
    G.seq = null;
    G.lock = 0;
    G.lost = null;
    G.slice = null;
    G.ended = 0;
    G.bossOn = 0;
    G.region = null;
    G.zone = null;
    G.seen = {};
    G.boss = null;
    G.tokens = 0;
    G.time = 0;
    G.heads = [];
    G.lastStrike = 0;
    G.view = null;
    G.wind = 0.6;
    G.dead = null;
    G.hubShot = 0;
    G.grace = 0;
    G.path = [];
    G.deaths = [];
    G.water = { z: new Float32Array(8), on: new Float32Array(8), col: new Float32Array(24) };
    const wt = (i, z, c) => {
      G.water.z[i] = z;
      G.water.on[i] = 1;
      G.water.col.set(c, i * 3);
    };
    wt(0, -11.78, [0.07, 0.54, 0.5]);
    wt(1, -11.79, [0.07, 0.54, 0.5]);
    wt(2, -9.75, [0.07, 0.26, 0.36]);
    wt(3, 1.94, [0.06, 0.42, 0.5]);
    for (const s of L.solids) G.addSolid({ ...s });
    G.props = L.props.map((p) => ({ ...p }));
    for (const p of G.props)
      if (p.brk) {
        p.solid = G.addSolid({ x: p.x, y: p.y - 0.1, z: p.z, r: 0.4, h: 1, prop: p });
      }
    G.objs = L.objs.map((o) => ({ ...o }));
    for (const o of G.objs)
      if (o.rolled)
        o.stop = [0.05, 0.5, 0.95].map((q) =>
          G.addSolid({ x: o.x + q, y: o.y - 0.05, z: o.z1, r: 0.42, h: 0.9, free: [] }),
        );
    /* a rolled-up ladder is in the way: nobody walks off the edge there by mistake */ G.ob = {};
    G.gears = [];
    G.barrels = [];
    const dyn = (o, x0, y0, x1, y1, a, b, x = {}) => {
      o.sp = { a, b, gx: 0, gy: 0, m: x.m || 'slab', f: x.f || 'brick', dyn: 1, ...x };
      geo.each(x0, y0, x1, y1, (X, Y, c) => {
        c.push(o.sp);
        geo.sort(c);
      });
      o.cells = [x0, y0, x1, y1];
    };
    for (const o of G.objs) {
      if (o.id) G.ob[o.id] = o;
      o.k = 0;
      if (o.t === 'gate') dyn(o, o.x0, o.y, o.x1, o.y, o.z0, o.z1, { m: 'plankx' });
      if (o.t === 'lid')
        dyn(o, o.x0, o.y0, o.x1, o.y1, o.z - o.th, o.z, {
          nav: 1,
          m: o.kind === 'wood' ? 'planky' : 'slab',
          f: o.kind === 'wood' ? 'woodf' : 'brick',
        });
      if (o.t === 'lift') dyn(o, o.x0, o.y0, o.x1, o.y1, o.z - 0.3, o.z, { m: 'slab', lift: 1 });
      if (o.t === 'plank') {
        dyn(o, o.x0, o.y0, o.x1, o.y1, o.z - 0.3, o.z, { nav: 1, m: 'planky', f: 'woodf' });
        o.sp.ghost = 1;
        o.rail = [o.y0 - 1, o.y1 + 1].map((y) => {
          const r = {};
          dyn(r, o.x0, y, o.x1, y, o.z - 0.3, o.z + 0.9, { m: 'planky', f: 'woodf' });
          r.sp.ghost = 1;
          return r.sp;
        }); /* once it lies its ropes hold: no way down here any more */
      }
      if (o.t === 'crackwall' || o.t === 'vine')
        dyn(o, o.x0, o.y, o.x1, o.y, o.z0, o.z1, {
          m: 'slab',
          f: 'brick',
          lift: o.t === 'vine' ? 1 : 0,
        }); /* creepers are no wall to the cut-away: the opening behind them stays an opening */
      if (o.t === 'gear') {
        o.a = 0;
        G.gears.push(o);
      }
      if (o.t === 'barrel')
        G.barrels.push({ x: o.x, y: o.y, z: o.z, vx: 0, vy: 0, vz: 0, r: 0.4, h: 0.9, home: o, still: 1, a: 0 });
      if (o.t === 'bell') {
        o.cd = 0;
        o.sw = 0;
        if (o.fallen)
          for (const q of [-1.1, -0.2, 0.7]) G.addSolid({ x: o.x + q, y: o.y - 0.25, z: o.z, r: 0.78, h: 2 });
      }
      if (o.t === 'lamp') G.addSolid({ x: o.x, y: o.y, z: o.z, r: 0.62, h: 3 });
      if (o.t === 'valve' || o.t === 'lever') G.addSolid({ x: o.x, y: o.y, z: o.z, r: 0.3, h: 1 });
      if (o.t === 'fog') {
        dyn(o, o.x0, o.y, o.x1, o.y, o.z, o.z + 4);
      }
      if (o.t === 'greatlamp') o.lit = 0;
      if (o.t === 'post' && !o.skull) G.addSolid({ x: o.x, y: o.y, z: o.z, r: 0.18, h: 2 });
      if (o.t === 'roller') o.cd = 1;
    }
    geo.buildNav();
    G.flow.d = null;
    const blk = (o, v) => {
      const [x0, y0, x1, y1] = o.cells;
      geo.each(x0, y0, x1, y1, (x, y, c, i) => {
        for (const n of geo.navAt[i] || [])
          if (
            o.t === 'plank'
              ? n.s === o.sp
              : (o.t === 'gate' || o.t === 'crackwall' || o.t === 'vine' || o.t === 'fog') &&
                n.z < o.sp.b - 0.2 &&
                n.z > o.sp.a - 1
          )
            n.block = v;
      });
    };
    G.navBlock = blk;
    for (const o of G.objs) if (o.sp && ['gate', 'crackwall', 'vine', 'fog', 'plank'].includes(o.t)) blk(o, 1);
    for (const l of G.solidAt)
      if (l)
        for (const s of l) {
          const w = Math.ceil(s.r - 0.6);
          for (let j = -w; j <= w; j++)
            for (let i = -w; i <= w; i++) {
              const n = geo.nodeAt(s.x + i, s.y + j, s.z, 0.7);
              if (n && Math.hypot(n.x + 0.5 - s.x, n.y + 0.5 - s.y) < s.r + 0.22) {
                n.block = 1;
                if (s.prop) s.prop.node = n;
                if (s.free) s.free.push(n);
              }
            }
        }
    G.items = L.items.map((i) => ({ ...i }));
    G.player = new Z.Player();
    G.player.place(L.spawn.x, L.spawn.y, L.spawn.z, L.spawn.dir);
    G.flags = {};
    G.stats = { time: 0, deaths: 0, kills: 0 };
    G.lampLit = 0;
    G.safe = null;
    G.loadSlain = null;
    if (save) G.load(save);
    G.spawnFoes(1);
    G.applyFlags();
    for (const o of [G.ob.well, G.ob.s4]) {
      const p = G.player;
      if (p.z < o.z && p.z > o.z - 1.8 && p.x > o.x0 - 0.3 && p.x < o.x1 + 1.3 && p.y > o.y0 - 0.3 && p.y < o.y1 + 1.3)
        p.place(p.x, p.y, o.z, p.dir);
    }
    if (G.loadSlain) {
      for (const k of G.loadSlain) G.slain[k] = 1;
      G.foes = G.foes.filter(
        (f) => !G.slain[G.L.enemies.indexOf(f.d)] && (f.d.once || Math.hypot(f.x - G.player.x, f.y - G.player.y) > 2.2),
      );
    }
  };
  // put every mechanism into the state its flag says, without ceremony
  const unstop = (o) => {
    for (const q of o.stop) {
      q.dead = 1;
      for (const n of q.free) n.block = 0;
    }
  };
  G.applyFlags = () => {
    const f = G.flags;
    delete f.fallLook;
    G.fallK = f.drain ? 0 : 1;
    if (f.dead_boss) f.bossDead = 1;
    for (const o of G.objs) {
      const on = o.flag && (f[o.flag] || (o.flag === 's2' && f.s2lid));
      if (!on) continue;
      o.on = 1;
      if (o.t === 'gate' || o.t === 'lid' || o.t === 'crackwall' || o.t === 'vine') {
        o.k = 1;
        o.sp.ghost = 1;
        if (o.t !== 'lid') G.navBlock(o, 0);
      }
      if (o.t === 'plank') {
        o.k = 1;
        o.sp.ghost = 0;
        for (const r of o.rail) r.ghost = 0;
        G.navBlock(o, 0);
      }
      if (o.t === 'lift') {
        o.active = 1;
      }
      if (o.t === 'post') o.on = 1;
      if (o.t === 'valve') {
        G.water.z[2] = -15.4;
        G.water.on[2] = 0;
      }
    }
    if (f.s3) f.gateOpen = 1;
    if (f.s1) {
      G.ob.s1.rolled = 0;
      G.ob.s1.k = 1;
      unstop(G.ob.s1);
    }
    if (f.s3 && !f.s4) {
      const l = G.ob.s4;
      l.z = 18;
      l.sp.a = l.z - 0.3;
      l.sp.b = l.z;
    }
    if (f.s4) {
      const l = G.ob.s4;
      if (l.z > 9 && !l.keep) {
        l.z = 18;
      }
      l.sp.a = l.z - 0.3;
      l.sp.b = l.z;
    }
    if (f.s2 || f.s2lid) {
      const l = G.ob.well;
      l.z = 0;
      l.sp.a = -0.3;
      l.sp.b = 0;
    }
    for (const k of ['s1', 's2', 's3', 's4', 's5'])
      if (f[k]) {
        G.grooves[k] = 1;
        G.ob['a_' + k].on = 1;
      }
    if (f.s5) {
      f.s5open = 1;
      G.water.on[3] = G.water.on[1] = 0;
    } else delete f.s5open;
    if (f.bossDead) {
      G.ob.fog.sp.ghost = 1;
      G.navBlock(G.ob.fog, 0);
    }
  };

  // ------------------------------------------------------------------ ladders
  const ladOk = (l) => l.t === 'ladder' && !l.rolled;
  G.ladderTop = (p) => {
    for (const l of G.objs)
      if (
        ladOk(l) &&
        l.hole &&
        Math.abs(p.z - l.z1) < 0.5 &&
        p.x > l.x - 0.5 &&
        p.x < l.x + 1.5 &&
        p.y > l.y - 0.6 &&
        p.y < l.y + l.hole + 0.5
      )
        return l;
    /* a hatch: from whichever side one comes, one takes the ladder */ for (const l of G.objs)
      if (
        ladOk(l) &&
        Math.abs(p.x - l.x - 0.5) < 0.75 &&
        Math.abs(p.y - (l.y - 0.3)) < 0.8 &&
        Math.abs(p.z - l.z1) < 0.5
      )
        return l;
    return null;
  };
  // pushing up anywhere near its foot is enough: a ladder draws you in
  G.ladderPull = (p, I) => {
    if (Math.sin(I.ang) > -0.6) return null;
    for (const l of G.objs) {
      if (!ladOk(l) || Math.abs(p.z - l.z0) > 0.6) continue;
      const dx = l.x + 0.5 - p.x,
        dy = p.y - l.y;
      if (dy > -0.3 && dy < 2 && Math.abs(dx) < 1.15 && Math.cos(I.ang) * dx > -0.35) return [dx, dy];
    }
    return null;
  };
  G.ladderFoot = (p, I) => {
    if (Math.sin(I.ang) > -0.45) return null;
    for (const l of G.objs)
      if (
        ladOk(l) &&
        Math.abs(p.x - l.x - 0.5) < 0.7 &&
        Math.abs(p.y - (l.y + 0.3)) < 0.6 &&
        Math.abs(p.z - l.z0) < 0.6
      )
        return l;
    return null;
  };

  // ------------------------------------------------------------------ breaking and hitting things
  const CR = {
    crate: [0x906e68, 0x6d4e52, 0xba9884],
    barrel: [0x906e68, 0x5a6980, 0xba9884],
    jar: [0x855872, 0xb37a86, 0xe3b2a4],
    jar2: [0x4d7889, 0x76a8a8, 0xb9dcc8],
  };
  G.breakProp = (p) => {
    if (p.dead) return;
    p.dead = 1;
    if (p.node) p.node.block = 0;
    G.rmSolid(p.solid);
    const jar = p.name.startsWith('jar');
    G.sfx(jar ? 'jar' : 'crate', p.x, p.y, p.z);
    G.burst(p.x, p.y, p.z + 0.5, 16, CR[p.name] || CR.crate, { sp: 4.5, up: 4, life: 0.8, size: 2 });
    if (jar) G.gain(4 + ((rnd() * 6) | 0), p.x, p.y, p.z + 0.5);
  }; // a jar always holds a few sparks, a crate never does: worth learning
  G.breakAround = (x, y, z, r) => {
    for (const p of G.props)
      if (p.brk && !p.dead && Math.abs(p.z - z) < 1.4 && Math.hypot(p.x - x, p.y - y) < r + 0.4) G.breakProp(p);
    for (const b of G.barrels)
      if (!b.dead && Math.abs(b.z - z) < 1.4 && Math.hypot(b.x - x, b.y - y) < r + 0.4 && !b.boom) {
        b.boom = 0.08 + rnd() * 0.1;
      }
  };
  // what a flame does besides hurting: it lights the dead lamps along the way, and dry creepers burn away
  G.kindleAt = (x, y, z) => {
    for (const o of G.objs) {
      if (o.on) continue;
      if (
        o.t === 'post' &&
        !o.auto &&
        o.flag &&
        Math.abs(o.z - z) < 2.2 &&
        Math.hypot(o.x - x, o.y - y) < 1.15 + (o.skull ? 1 : 0)
      ) {
        kindle(o, G.player);
        G.save();
      }
      if (o.t === 'vine' && Math.abs(o.z0 - z) < 2 && x > o.x0 - 0.5 && x < o.x1 + 1.5 && Math.abs(y - o.y - 0.5) < 1.3)
        burnVine(o);
    }
  };
  const burnVine = (o) => {
    o.on = 1;
    o.k = 0;
    o.t0 = G.time;
    G.flag(o.flag);
    G.sfx('wave', o.x0 + 1, o.y, o.z0);
    G.sfx('regain', o.x0 + 1, o.y, o.z0);
    G.after(0.75, () => {
      o.sp.ghost = 1;
      G.navBlock(o, 0);
      G.dirtyClip = 1;
      G.save();
    });
    for (const d of G.L.enemies) if (d.after === o.flag && !G.foes.some((f) => f.d === d)) G.foes.push(Z.makeFoe(d));
    for (let i = 0; i < 26; i++)
      G.after(i * 0.035, () => {
        const x = o.x0 + rnd() * (o.x1 - o.x0 + 1),
          z = o.z0 + rnd() * (o.z1 - o.z0);
        G.part(x, o.y + 1.05, z, rnd(1) - 0.5, 0.4, 2 + rnd(2), 0.5 + rnd(0.3), 3, 0, {
          kind: 'fire',
          g: -0.05,
          em: 1,
          floor: 0,
          drag: 2,
        });
        G.part(x, o.y + 1.1, z, rnd(2) - 1, 0.5, 1.6, 1.4, 1, rnd() < 0.5 ? 0xffc35e : 0xec8a32, {
          g: -0.02,
          em: 1,
          floor: 0,
          sway: 3,
        });
      });
  };
  G.breakWalls = (x, y, z, r) => {
    for (const o of G.objs)
      if (
        o.t === 'crackwall' &&
        !o.on &&
        Math.abs(z - o.z0) < 3 &&
        Math.hypot(x - o.x0 - 0.5, y - o.y - 0.5) < r + 1.2
      ) {
        o.on = 1;
        o.k = 1;
        o.sp.ghost = 1;
        G.navBlock(o, 0);
        G.flag(o.flag);
        G.sfx('wallbreak', o.x0, o.y, o.z0);
        G.quake(4, 0.3);
        for (let i = 0; i < 3; i++)
          G.burst(o.x0 + 0.5, o.y + 0.8, o.z0 + 0.6 + i * 0.7, 14, [0x6b6686, 0x4a4564, 0x8c87a4], {
            sp: 4,
            up: 3,
            life: 0.9,
            size: 3,
          });
        G.dirtyClip = 1;
      }
  };
  G.hitThings = (p, m, big, set) => {
    const inArc = (x, y, z, pad = 0) => {
      const dx = x - p.x,
        dy = y - p.y,
        d = Math.hypot(dx, dy);
      return (
        d < m.reach + pad &&
        Math.abs(z - p.z) < 1.7 &&
        (d < 0.7 || Math.abs(angDiff(p.dir, Math.atan2(dy, dx))) < m.half + 0.3)
      );
    };
    for (const q of G.props)
      if (
        q.brk &&
        !q.dead &&
        inArc(q.x, q.y, q.z, 0.2) &&
        (Math.hypot(q.x - p.x, q.y - p.y) < 0.8 || G.geo.los(p.x, p.y, p.z + 0.7, q.x, q.y, q.z + 0.7))
      ) {
        G.breakProp(q);
        G.freeze(0.022);
        G.quake(1.2, 0.1);
      }
    for (const b of G.barrels)
      if (!b.dead && !set.has(b) && inArc(b.x, b.y, b.z, 0.3)) {
        set.add(b);
        b.still = 0;
        b.burn = 1;
        b.mine = 1;
        b.vx = Math.cos(p.dir) * 7.5;
        b.vy = Math.sin(p.dir) * 7.5;
        G.sfx('barrel', b.x, b.y, b.z);
        G.freeze(0.04);
        G.quake(2, 0.12);
      }
    for (const o of G.objs) {
      if (o.t === 'crackwall' && !o.on && inArc(o.x0 + 0.5, o.y + 1, o.z0, 0.4)) {
        if (big) G.breakWalls(o.x0 + 0.5, o.y + 0.5, o.z0, 1);
        else if (!set.has(o)) {
          set.add(o);
          G.sfx('crackhit', o.x0, o.y, o.z0);
          G.burst(o.x0 + 0.5, o.y + 1.1, o.z0 + 1, 8, [0x6b6686, 0x8c87a4], { sp: 3, up: 2, life: 0.5 });
          o.hp = (o.hp ?? 3) - 1;
          if (o.hp <= 0) G.breakWalls(o.x0 + 0.5, o.y + 0.5, o.z0, 1);
        }
      }
      if (o.t === 'plank' && !o.on && inArc(o.hx, o.hy, o.z, 0.3)) dropPlank(o);
      if (o.t === 'bell' && !set.has(o) && inArc(o.x, o.y, o.z, 1.2)) {
        set.add(o);
        ringBell(o, big);
      }
    }
  };
  const dropPlank = (o) => {
    o.on = 1;
    G.flag(o.flag);
    o.anim = 0;
    G.sfx('chain', o.hx, o.hy, o.z);
    G.burst(o.hx, o.hy, o.z + 1.2, 10, [0x6ff0ec, 0xffffff], { sp: 4, up: 2, life: 0.3, em: 1 });
    G.say('跳ね橋が 下りた', 2.2);
    if (Math.hypot(G.player.x - o.hx, G.player.y - o.hy) > 5 && !G.seq) {
      const c = { x: (o.x0 + o.hx) / 2, y: o.hy, z: o.z, k: 1 };
      G.play(
        1.7,
        (t) => {
          G.camTo = t > 0.05 && t < 1.2 ? c : null;
        },
        () => {
          G.camTo = null;
        },
        { free: 1 },
      );
    }
  };
  const ringBell = (o, big) => {
    o.sw = 1;
    if (!big || o.cd > 0) {
      G.sfx('bellS', o.x, o.y, o.z);
      return;
    }
    o.cd = 3;
    G.sfx(o.fallen ? 'bellC' : 'bell', o.x, o.y, o.z);
    if (o.fallen)
      G.burst(o.x, o.y + 0.3, o.z + 0.2, 22, [0x9a92b0, 0xba9884, 0x62b697], { sp: 5, up: 3, life: 0.7, size: 2 });
    G.quake(6, 0.5);
    G.ring(o.x, o.y, o.z + 0.2, 9, 0xe8cf92, 0.5, 5);
    G.ring(o.x, o.y, o.z + 0.2, 6, 0xfff2bf, 0.4, 3);
    for (const f of G.foes)
      if (!f.dead && Math.abs(f.z - o.z) < 2 && Math.hypot(f.x - o.x, f.y - o.y) < 9.5)
        f.hurt(12, Math.atan2(f.y - o.y, f.x - o.x), { push: 15, heavy: 1, big: 1, kind: 'bell' });
    const p = G.player;
    if (Math.abs(p.z - o.z) < 2 && p.inv <= 0) {
      const a = Math.atan2(p.y - o.y, p.x - o.x);
      p.vx = Math.cos(a) * 13;
      p.vy = Math.sin(a) * 13;
      p.set('hurt');
      p.offEdge = 1;
    }
  };
  G.targets = () => {
    const r = [];
    for (const o of G.objs) {
      if (o.t === 'plank' && !o.on) r.push({ x: o.hx, y: o.hy, z: o.z + 0.5, r: 0.4, h: 1.2, obj: o });
      if (o.t === 'bell') r.push({ x: o.x, y: o.y, z: o.z + 0.6, r: 0.8, h: 2, obj: o });
    }
    return r;
  };
  G.shotHit = (s) => {
    for (const t of G.targets())
      if (Math.hypot(s.x - t.x, s.y - t.y) < t.r + 0.3 && Math.abs(s.z - t.z - 0.3) < 1.6) {
        if (t.obj.t === 'plank') dropPlank(t.obj);
        else ringBell(t.obj, 0);
        return true;
      }
    for (const b of G.barrels)
      if (!b.dead && Math.hypot(s.x - b.x, s.y - b.y) < 0.55 && Math.abs(s.z - b.z - 0.4) < 0.8) {
        b.boom = 0.01;
        b.mine = 1;
        return true;
      }
    for (const p of G.props)
      if (p.brk && !p.dead && Math.hypot(s.x - p.x, s.y - p.y) < 0.5 && s.z > p.z && s.z < p.z + 1.2) {
        G.breakProp(p);
        return true;
      }
    for (const f of G.foes)
      if (f.type === 'angler' && f.lying && Math.hypot(s.x - f.x, s.y - f.y) < 1 && Math.abs(s.z - f.z) < 1.4) {
        f.wake();
        return true;
      }
    return false;
  };
  G.gain = (n, x, y, z) => {
    G.player.sparks += n;
    G.stats.sparks = (G.stats.sparks || 0) + n;
    const k = Math.min(14, (2 + n / 12) | 0);
    for (let i = 0; i < k; i++)
      G.addFx({
        k: 'orb',
        x,
        y,
        z,
        vx: (rnd() - 0.5) * 5,
        vy: (rnd() - 0.5) * 5,
        vz: 2 + rnd() * 3,
        life: 0.55 + rnd() * 0.35,
      });
    G.gainT = 0.5;
  };

  // ------------------------------------------------------------------ foes: spawning and resting
  G.spawnFoes = (first) => {
    G.foes = G.foes.filter((f) => (first ? false : f.keep && !f.dead));
    G.slain = {};
    for (const d of G.L.enemies) {
      if (d.once && G.flags['dead_' + d.id]) continue;
      if (d.after && !G.flags[d.after]) continue;
      G.foes.push(Z.makeFoe(d));
    }
    G.shots = [];
    G.fires = [];
    for (const p of G.props)
      if (p.dead && p.brk) {
        p.dead = 0;
        p.solid.dead = 0;
        if (p.node) p.node.block = 1;
      }
    for (const b of G.barrels)
      if (b.home) {
        Object.assign(b, {
          x: b.home.x,
          y: b.home.y,
          z: b.home.z,
          vx: 0,
          vy: 0,
          vz: 0,
          still: 1,
          burn: 0,
          dead: 0,
          boom: 0,
          mine: 0,
          air: 0,
        });
      }
    G.barrels = G.barrels.filter((b) => b.home);
    G.tokens = 0;
  };
  // a husk's lantern over your own head. The ordinary ones take you for one of them; it burns what keeps you alive
  G.wear = (on) => {
    const p = G.player;
    if (on && (!p.has.mask || p.dead || G.bossOn || p.air)) return;
    p.mask = on ? 1 : 0;
    G.sfx(on ? 'maskOn' : 'maskOff', p.x, p.y, p.z);
    G.burst(p.x, p.y, p.z + 1.3, 12, on ? [0xff6a9c, 0xe0256e] : [0xffc35e, 0xfff2bf], {
      sp: 2.4,
      up: 2,
      life: 0.5,
      em: 1,
      g: 0.2,
    });
    if (on && !G.seen.mask) {
      G.seen.mask = 1;
      G.say('どのボタンでも 外れる', 3);
    }
    if (!on)
      for (const f of G.foes)
        if (
          !f.dead &&
          !f.alert &&
          f.st === 'idle' &&
          Math.hypot(f.x - p.x, f.y - p.y) < 3.2 &&
          Math.abs(f.z - p.z) < 1.5
        ) {
          f.alert = 1;
          f.set('notice');
        }
  };
  // the last ember of the lamplighter before you: back to the great lantern with all you carry, three times in a journey. It takes a moment, and a blow ends it
  G.canHome = () =>
    !G.lampLit
      ? '広場の灯籠に 火がない'
      : G.bossOn
        ? '霧の中では 使えない'
        : G.ember <= 0
          ? '火種は もう 残っていない'
          : null;
  G.goHome = () => {
    const p = G.player;
    if (G.canHome() || p.dead || p.air || !['idle', 'run', 'home'].includes(p.act)) return;
    p.mask = 0;
    p.set('home');
    p.vx = p.vy = 0;
    G.sfx('kindle', p.x, p.y, p.z);
  };
  G.arrive = () => {
    const p = G.player,
      l = G.L.lamp;
    G.ember--;
    G.burst(p.x, p.y, p.z + 0.6, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
      sp: 4,
      up: 7,
      life: 1,
      g: -0.05,
      em: 1,
      floor: 0,
    });
    p.set('idle');
    p.lad = null;
    p.place(l.x, l.y + 1.5, 0, Math.PI / 2);
    p.inv = 1;
    G.slice = null;
    G.sliceUp = 0;
    G.warp = 1;
    G.sfx('regain', p.x, p.y, p.z);
    for (const f of G.foes)
      if (f.alert && !f.dead && f.type !== 'boss') {
        f.free();
        f.set('return');
      }
    G.ring(p.x, p.y, 0.06, 5, 0xffc35e, 0.6, 4);
    G.burst(p.x, p.y, 0.4, 30, [0xffc35e, 0xfff2bf], { sp: 3, up: 5, life: 1, g: -0.05, em: 1, floor: 0 });
    G.stats.home = (G.stats.home || 0) + 1;
    G.save();
  };
  G.rest = () => {
    const p = G.player;
    p.mask = 0;
    p.hp = p.hpMax;
    p.st = p.stMax;
    p.drops = p.dropMax;
    p.ammo = p.ammoMax;
    G.spawnFoes();
    G.bossOn = 0;
    G.boss = null;
    G.save();
  };

  // ------------------------------------------------------------------ death
  G.onDeath = (why, by) => {
    G.stats.deaths++;
    G.deaths.push([+G.player.x.toFixed(1), +G.player.y.toFixed(1), +G.player.z.toFixed(1)]);
    G.dead = { t: 0, why };
    G.freeze(0.14);
    G.slow = 0.5;
    G.sfx('die', G.player.x, G.player.y, G.player.z);
    G.vib(220);
    G.burst(G.player.x, G.player.y, G.player.z + 0.7, 30, [0xffc35e, 0xec8a32, 0xfff2bf], {
      sp: 2,
      up: 4.2,
      life: 1.9,
      g: -0.05,
      em: 1,
      floor: 0,
      sway: 6,
    });
    const p = G.player,
      here = why === 'hit' || why === 'mask',
      w = here ? [p.x, p.y, p.z] : p.safe;
    if (here && p.air) {
      w[0] = p.safe[0];
      w[1] = p.safe[1];
      w[2] = p.safe[2];
    }
    if (p.sparks > 0) G.lost = { x: w[0], y: w[1], z: w[2], n: p.sparks, t: 0 };
    p.sparks = 0;
    p.mask = 0;
    G.memo = null;
    if (by) {
      G.stats.killer = by.type;
      if (by.type === 'golem') G.seen.golem = (G.seen.golem || 0) + 1;
    }
    G.save();
  };
  G.respawn = () => {
    const p = G.player,
      l = G.L,
      fell = G.dead && !['hit', 'mask'].includes(G.dead.why),
      sk = fell ? 'lostFell' : 'lost';
    p.dead = 0;
    p.drown = 0;
    p.hp = p.hpMax;
    p.st = p.stMax;
    p.drops = p.dropMax;
    p.ammo = p.ammoMax;
    p.set('idle');
    p.lad = null;
    p.buf = null;
    G.slice = null;
    G.sliceUp = 0;
    p.inv = 0.5;
    if (G.lampLit) p.place(l.lamp.x, l.lamp.y + 1.3, 0, Math.PI / 2);
    else p.place(l.spawn.x, l.spawn.y, l.spawn.z, l.spawn.dir);
    G.dead = null;
    G.spawnFoes();
    G.bossOn = 0;
    G.boss = null;
    if (!G.flags.bossDead) {
      G.ob.fog.sp.ghost = 0;
    }
    for (const o of [G.ob.well, G.ob.s4]) {
      if (o.id === 's4' && G.flags.s3 && !G.flags.s4) o.z = 18;
      else if (o.active) o.z = o.stops.reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b));
      o.mov = 0;
      o.rise = 0;
      o.sp.a = o.z - 0.3;
      o.sp.b = o.z;
    }
    G.lock = 0;
    G.seq = null;
    if (G.lost && !G.seen[sk]) {
      G.seen[sk] = 1;
      G.say(fell ? '火の粉は 落ちる前に立っていた所に残っている' : '火の粉は 倒れた場所に残っている', 4.5);
    } else if (G.seen.golem >= 3 && !G.seen.golemTip) {
      G.seen.golemTip = 1;
      G.say('長押しの溜め攻撃なら\n石の体を 崩せる', 5);
    }
    G.save();
    G.respawned = 1;
  };

  // ------------------------------------------------------------------ saving
  G.save = () => {
    const p = G.player;
    const s = {
      v: 3,
      ember: G.ember,
      at:
        G.safe && !p.dead
          ? {
              ...G.safe,
              hp: Math.max(1, Math.round(p.hp)),
              drops: p.drops,
              ammo: Math.floor(p.ammo),
              slain: Object.keys(G.slain || {}),
            }
          : null,
      flags: G.flags,
      got: G.items.filter((i) => i.got).map((i) => i.id),
      lv: p.lv,
      loop: G.loop || 0,
      sparks: p.sparks,
      lost: G.lost,
      lit: G.lampLit,
      stats: G.stats,
      path: G.path.slice(-2600),
      deaths: G.deaths.slice(-60),
      seen: G.seen,
    };
    G.onSave && G.onSave(s);
    return s;
  };
  G.load = (s) => {
    s = { got: [], sparks: 0, lost: null, lit: 1, ...s };
    const p = G.player;
    G.flags = { ...s.flags };
    for (const i of G.items) if (s.got.includes(i.id)) i.got = 1;
    G.ember = s.ember ?? Z.PC.ember.n;
    G.own();
    G.loop = s.loop || 0;
    Object.assign(p.lv, s.lv);
    p.sparks = s.sparks;
    G.lost = s.lost;
    G.lampLit = s.lit;
    G.stats = { ...G.stats, ...s.stats };
    G.path = s.path || [];
    G.deaths = s.deaths || [];
    G.seen = s.seen || {};
    p.hp = p.hpMax;
    p.st = p.stMax;
    p.drops = p.dropMax;
    p.ammo = p.ammoMax;
    if (G.lampLit) p.place(G.L.lamp.x, G.L.lamp.y + 1.3, 0, Math.PI / 2);
    const q = s.at;
    if (q && [q.x, q.y, q.z].every((v) => Math.abs(v) < 200) && q.hp > 0) {
      const ok = (x, y) => G.groundAt(x, y, q.z, 0.3) > q.z - 0.3,
        x0 = q.x,
        y0 = q.y;
      for (let i = 0; i < 90 && !ok(q.x, q.y); i++) {
        q.x = x0 + Math.cos(i * 0.7) * i * 0.01;
        q.y = y0 + Math.sin(i * 0.7) * i * 0.01;
      }
      const rock = G.groundAt(q.x, q.y, q.z, 0.3) < -60;
      /* a place that is solid rock by now: back to the lantern */ if (!rock) p.place(q.x, q.y, q.z, q.dir);
      p.hp = Math.min(p.hpMax, q.hp);
      p.drops = Math.min(p.dropMax, q.drops);
      p.ammo = Math.min(p.ammoMax, q.ammo);
      G.loadSlain = q.slain;
      p.inv = 1.2;
      G.safe = rock ? { x: p.x, y: p.y, z: p.z, dir: p.dir } : { x: q.x, y: q.y, z: q.z, dir: q.dir };
    }
  };
  // once more from the start, with everything you have become: finds and growth stay, the stage closes again and its people hit harder
  G.nextLoop = (s) => {
    const keep = new Set(G.L.items.filter((i) => i.kind !== 'spark' && i.kind !== 'handle').map((i) => i.id));
    return {
      v: 3,
      loop: (s.loop || 0) + 1,
      lv: s.lv,
      got: (s.got || []).filter((i) => keep.has(i)),
      sparks: s.sparks || 0,
      lost: null,
      lit: 0,
      flags: {},
      stats: {},
      seen: { ...s.seen, boat: 0, plaza: 0 },
    };
  };
  // how many cuts in a row, and how many dodges, a full bar is worth
  G.stCount = (max) => {
    const C = Z.PC,
      n = (f) => {
        let s = max,
          k = 0;
        while (s > 0 && k < 40) s -= f(k++);
        return k;
      };
    return [n((k) => C.light[k % 3].c), n(() => C.dashC)];
  };
  G.cost = () => {
    const l = G.player.lv,
      n = l.hp + l.st + l.at;
    return Math.round((160 + n * 85 + n * n * 13) / 10) * 10;
  };
  G.levelUp = (k) => {
    const c = G.cost(),
      p = G.player;
    if (p.sparks < c || p.lv[k] >= 12) return false;
    p.sparks -= c;
    p.lv[k]++;
    p.hp = p.hpMax;
    p.st = p.stMax;
    G.sfx('level', p.x, p.y, p.z);
    G.burst(p.x, p.y, p.z + 0.6, 26, [0xffc35e, 0xfff2bf], { sp: 3, up: 6, life: 0.9, g: -0.05, em: 1, floor: 0 });
    G.save();
    return true;
  };

  // ------------------------------------------------------------------ where are we
  const zoneAt = (p, reg = G.region) => {
    const r = reg && reg.name;
    if (r === 'cave') return 'cave';
    if (r === 'grave') return 'grave';
    if (r === 'cist' || r === 'shaft' || r === 'throat') return 'cist';
    if (r === 'f1' || r === 'f2' || r === 'f3') return 'tower';
    if (r === 'pump' || r === 'fallcave') return 'works';
    if (p.z > 11.5 && p.x > 61 && p.x < 88 && p.y < 66) return 'roof';
    if ((p.x > 99.5 && p.z > -7) || (p.x > 96 && p.y > 80.5 && p.z > -7 && p.z < 3)) return 'works';
    if (p.z < -7) return 'canyon';
    if (p.z > 6.4 && p.y > 70 && p.x > 49) return 'aqua';
    if (p.x < 59.5 && p.z > (p.x < 40 ? -1 : 0.9) && p.y < 71) return 'town';
    return 'plaza';
  };
  G.zoneOf = (i) => zoneAt(i, G.geo.regionAt(i.x, i.y, i.z + 0.4));
  const NAMES = {
    plaza: '塔の下の広場',
    town: '石段の町',
    aqua: '水道橋',
    works: '水車の断崖',
    canyon: '骨の谷',
    cave: '町の底',
    grave: '灯籠の墓場',
    cist: '貯水の間',
    tower: '大灯の塔',
    roof: '塔の頂',
  };
  Z.ZNAMES = NAMES;

  // ------------------------------------------------------------------ scripted moments
  const seqRun = (dt) => {
    const s = G.seq;
    if (!s) return;
    s.t += dt;
    s.f(s.t, dt);
    if (s.t >= s.len) {
      G.seq = null;
      if (!s.keepLock) G.lock = 0;
      if (!s.free) G.grace = G.time + 0.6;
      s.end && s.end();
    }
  };
  G.play = (len, f, end, o = {}) => {
    G.seq = { t: 0, len, f, end, ...o };
    G.lock = o.free ? 0 : 1;
  };
  const groove = (k) => {
    if (G.grooves[k] === undefined) {
      G.grooves[k] = 0;
      G.sfx('groove', G.L.lamp.x, G.L.lamp.y, 0);
    }
  };
  G.openShortcut = (k) => {
    G.flag(k);
    groove(k);
    G.sfx('shortcut', G.player.x, G.player.y, G.player.z);
    G.stats.cuts = ['s1', 's2', 's3', 's4', 's5'].filter((q) => G.flags[q]).length;
    G.save();
  };

  // nothing is worked with a hostile lantern at your back: mechanisms are the reward for clearing the way
  const chased = (p) =>
    G.foes.some(
      (f) =>
        f.alert &&
        !f.dead &&
        !f.hidden &&
        !f.fly &&
        f.st !== 'return' &&
        f.type !== 'boss' &&
        Math.abs(f.z - p.z) < 1.6 &&
        Math.hypot(f.x - p.x, f.y - p.y) < 6.5 &&
        G.flowAt(f) < 11,
    );
  // a dead lantern: lighting it is worth one full recovery, once. It stays lit, so it also marks the way you came
  const kindle = (o, p) => {
    o.on = 1;
    o.t0 = G.time;
    G.flag(o.flag);
    const n = G.objs.filter((q) => q.t === 'post' && q.flag && q.on).length;
    G.sfx('kindleS', o.x, o.y, o.z, n);
    p.hp = p.hpMax;
    p.st = p.stMax;
    p.drown = 0;
    G.vib(18);
    for (const x of o.skull ? [-0.84, 0.84] : [0.4])
      G.burst(o.x + x, o.y - (o.skull ? 1.4 : 0), o.z + 1.8, 22, [0xffc35e, 0xfff2bf, 0xec8a32], {
        sp: 2.4,
        up: 3,
        life: 0.9,
        g: -0.05,
        em: 1,
        floor: 0,
      });
    G.ring(o.x, o.y + 0.1, o.z + 0.05, 4.5, 0xffc35e, 0.6, 3);
    for (let i = 0; i < 12; i++)
      G.part(
        p.x + Math.cos(i * 0.52) * 0.5,
        p.y + Math.sin(i * 0.52) * 0.35,
        p.z + 0.1,
        0,
        0,
        1.4 + (i % 3) * 0.5,
        0.8,
        1,
        0xffd890,
        { g: -0.02, em: 1, floor: 0 },
      );
    if (!G.seen.post) {
      G.seen.post = 1;
      G.say('道の明かりを灯すと 体力が全部戻る\n一つにつき 一度だけ', 5);
    } else G.say('道の明かり ' + n + ' / ' + G.L.nPost, 1.8);
  };
  const use = (o, p) => {
    if (o.t === 'mimic') {
      const f = G.foes.find((q) => q.id === 'golem' && !q.dead);
      if (!f) return;
      p.mask = 0;
      p.set('rest');
      p.dir = Math.atan2(f.y - p.y, f.x - p.x);
      p.vx = p.vy = 0;
      G.sfx('rest', p.x, p.y, p.z);
      G.play(
        0.72,
        (t) => {
          if (t > 0.4 && !o.eye) {
            o.eye = 1;
            f.eye = 1;
            G.sfx('golemUp', f.x, f.y, f.z);
            G.quake(2, 0.4);
          }
        },
        () => {
          o.eye = 0;
          f.eye = 0;
          if (p.dead) return;
          p.set('idle');
          f.bite();
        },
        { free: 1 },
      );
      return;
    }
    if (o.t !== 'lamp' && o.t !== 'fog' && o.t !== 'greatlamp' && chased(p)) {
      G.sfx('locked', p.x, p.y, p.z);
      G.say(o.t === 'post' ? '敵がいる間は 灯せない' : '敵がいる間は 動かせない', 1.5);
      return;
    }
    if (o.t === 'post') {
      if (o.on) return;
      p.set('light');
      p.dir = Math.atan2(o.y - p.y, o.x - p.x);
      G.play(
        0.8,
        (t) => {
          if (t > 0.36 && !o.on) kindle(o, p);
        },
        () => {
          p.set('idle');
          G.save();
        },
      );
      return;
    }
    if (o.t === 'lamp') {
      if (!G.lampLit) {
        G.lampLit = 1;
        G.lampT = 0;
        G.sfx('kindle', o.x, o.y, o.z);
        G.burst(o.x, o.y + 0.1, 2, 40, [0xffc35e, 0xfff2bf, 0xec8a32], {
          sp: 4,
          up: 6,
          life: 1,
          g: -0.05,
          em: 1,
          floor: 0,
        });
        G.ring(o.x, o.y, 0.1, 8, 0xffc35e, 0.7, 4);
        G.quake(2, 0.3);
        G.rest();
        G.play(
          1.5,
          () => {
            p.dir = Math.atan2(o.y - p.y, o.x - p.x);
          },
          () => {
            G.panTower = 1;
          },
        );
        return;
      }
      p.set('rest');
      p.dir = Math.atan2(o.y - p.y, o.x - p.x);
      G.rest();
      G.sfx('rest', o.x, o.y, o.z);
      G.openRest && G.openRest();
      return;
    }
    if (o.t === 'ladder' && o.rolled) {
      p.set('kick');
      p.dir = Math.PI / 2;
      p.x = lerp(p.x, o.x + 0.5, 0.8);
      o.anim = 0;
      o.rolled = 2;
      unstop(o);
      G.sfx('kick', o.x, o.y, o.z1);
      G.after(0.22, () => {
        G.sfx('ladder', o.x, o.y, o.z0);
        G.quake(3, 0.3);
      });
      G.camTo = { x: 67.4, y: 62.6, z: 0, k: 1.12 };
      G.play(
        3.4,
        (t) => {
          o.k = sat((t - 0.22) / 0.5);
          if (t > 0.74 && !o.hit) {
            o.hit = 1;
            G.burst(o.x + 0.5, o.y + 0.4, o.z0, 14, [0x9a92b0, 0xba9884], { sp: 3, up: 2, life: 0.5 });
            G.openShortcut('s1');
          }
        },
        () => {
          o.rolled = 0;
          o.k = 1;
          G.camTo = null;
        },
      );
      return;
    }
    if (o.t === 'gate' && o.kind === 'door') {
      if (p.y > o.y + 0.5) {
        G.sfx('locked', p.x, p.y, p.z);
        G.say('向こう側から かんぬきが掛かっている', 3, [p.x, p.y]);
        return;
      }
      G.flag(o.flag);
      o.on = 1;
      G.sfx('bolt', o.x0 + 1, o.y, o.z0);
      const out = { shrine: { x: 79.4, y: 71.4, z: 0, k: 1.1 }, house: { x: 37.6, y: 66.4, z: 2, k: 1.12 } }[o.id];
      /* where have I come out? one look says it */ G.play(
        out ? 3.2 : 1.1,
        (t) => {
          o.k = smooth(0.25, 1, t);
          if (o.k > 0.5 && !o.sp.ghost) {
            o.sp.ghost = 1;
            G.navBlock(o, 0);
            if (out) {
              G.dirtyClip = 1;
              G.reveal = [o.x0 + 1, o.y + 1];
            }
          }
          if (out) G.camTo = t > 0.5 && t < 2.5 ? out : null;
        },
        () => {
          o.k = 1;
          G.camTo = null;
          G.save();
        },
      );
      return;
    }
    if (o.t === 'gate') {
      G.sfx('locked', p.x, p.y, p.z);
      G.say(o.kind === 'great' ? '押しても びくともしない' : '格子の向こうに 何かある');
      return;
    }
    if (o.t === 'lever') {
      if (o.on) return;
      o.on = 1;
      o.sw = 0;
      G.sfx('lever', o.x, o.y, o.z);
      G.quake(1.5, 0.15);
      if (o.flag === 's3') {
        G.flag('s3');
        const gt = G.ob.great,
          sl = G.ob.s4;
        gt.on = 1;
        let rum = 0;
        G.camTo = { x: 74.5, y: 61.5, z: 1.5, k: 1.6 };
        G.play(
          6.2,
          (t, dt) => {
            if (t > 4) G.camTo = { x: 69, y: 62.5, z: sl.z, k: 1.45 };
            /* and there goes the slab, up along the tower */ gt.k = smooth(0.7, 3.6, t);
            rum -= dt;
            if (t > 0.6 && t < 3.7 && rum < 0) {
              rum = 0.1;
              G.quake(2.2, 0.16);
              G.burst(72 + rnd() * 5, 61.8, rnd() * 5, 2, [0x8c87a4, 0x6b6686], { sp: 1, up: 0.5, life: 0.8 });
            }
            if (t > 0.6 && !gt.snd) {
              gt.snd = 1;
              G.sfx('gate', 74.5, 61, 1);
            }
            if (gt.k > 0.55) gt.sp.ghost = 1;
            if (!sl.active) {
              sl.z = lerp(0.06, 18, smooth(0.8, 9, t));
              sl.sp.a = sl.z - 0.3;
              sl.sp.b = sl.z;
            }
            if (gt.k > 0.5 && !G.flags.gateOpen) {
              G.flags.gateOpen = 1;
              G.dirtyClip = 1;
              G.reveal = [74.5, 61];
            }
          },
          () => {
            gt.k = 1;
            gt.sp.ghost = 1;
            G.navBlock(gt, 0);
            G.camTo = null;
            if (!sl.active) sl.rise = 1;
            G.openShortcut('s3');
          },
        );
      } else if (o.flag === 's2') {
        G.sfx('chain', o.x, o.y, o.z);
        G.camTo = { x: 82.5, y: 66.5, z: -9, k: 1 };
        const lid = G.ob.welllid;
        G.play(
          3.4,
          (t) => {
            lid.k = smooth(0.7, 2.2, t);
            if (t > 0.7 && !lid.snd) {
              lid.snd = 1;
              G.sfx('lid', 82.5, 66, -2);
            }
            if (lid.k > 0.3) lid.sp.ghost = 1;
          },
          () => {
            G.camTo = null;
            lid.k = 1;
            lid.on = 1;
            const w = G.ob.well;
            w.active = 1;
            G.flag('s2lid');
            G.save();
          },
        );
      } else if (o.flag === 's5') {
        const lid = G.ob.pool,
          w = G.water,
          z0 = w.z[3];
        G.camTo = { x: 27.5, y: 64.5, z: 0, k: 1 };
        // the basin overhead runs dry down its own stairs; only then its floor slides away, and there is the town
        G.play(
          5,
          (t) => {
            w.z[3] = lerp(z0, 1.5, smooth(0.5, 2, t));
            if (t > 2) w.on[3] = w.on[1] = 0;
            G.gush = smooth(0.42, 0.62, t) * (1 - smooth(1.7, 2.7, t));
            if (t > 0.4 && !lid.wet) {
              lid.wet = 1;
              G.sfx('gush', 27.5, 65, 0);
              G.quake(1.8, 0.6);
            }
            if (G.gush > 0.06) {
              for (let i = 0; i < 3; i++)
                if (rnd() < G.gush)
                  G.part(
                    26.1 + rnd() * 2.8,
                    65 + rnd() * 1.1,
                    -0.9 + rnd() * 0.7,
                    (rnd() - 0.5) * 2.6,
                    2 + rnd() * 4,
                    1 + rnd() * 2.2,
                    0.5,
                    rnd() < 0.5 ? 2 : 1,
                    rnd() < 0.4 ? 0xf2ffff : 0x8fd0d6,
                    { g: 0.9, floor: 0 },
                  );
              if (G.frame % 3 === 0)
                G.burst(25.6 + rnd() * 3.2, 67 + rnd() * 2.4, -1.45, 1, 0xb9dcc8, { sp: 1.8, up: 1.2, life: 0.45 });
            }
            lid.k = smooth(2.1, 4, t);
            if (t > 2.1 && !lid.snd) {
              lid.snd = 1;
              G.sfx('lid', 27.5, 63, 1);
            }
            if (lid.k > 0.25) {
              lid.sp.ghost = 1;
              if (!G.flags.s5open) {
                G.flags.s5open = 1;
                G.dirtyClip = 1;
                G.reveal = [27.5, 61];
              }
            }
          },
          () => {
            G.camTo = null;
            G.gush = 0;
            lid.k = 1;
            lid.on = 1;
            G.openShortcut('s5');
          },
        );
      } else if (o.flag === 's4') {
        G.flag('s4');
        G.ob.s4.active = 1;
        G.sfx('chain', o.x, o.y, o.z);
        G.say('昇降機が動くようになった');
        G.save();
      } else {
        const t = G.objs.find((q) => q.flag === o.flag && q.t === 'gate');
        G.flag(o.flag);
        if (t) {
          t.on = 1;
          G.sfx('bars', t.x0, t.y, t.z0);
          G.play(
            1.3,
            (tt) => {
              t.k = smooth(0.2, 1.2, tt);
              if (t.k > 0.7) t.sp.ghost = 1;
            },
            () => {
              t.k = 1;
              t.sp.ghost = 1;
              G.navBlock(t, 0);
              G.save();
            },
          );
        }
      }
      return;
    }
    if (o.t === 'valve') {
      if (o.on) return;
      if (!p.has.handle) {
        G.sfx('locked', p.x, p.y, p.z);
        G.say('取っ手がなくて 回せない\n橋番が 持っていったはずだ', 4.5);
        return;
      }
      o.on = 1;
      G.sfx('valve', o.x, o.y, o.z);
      G.camTo = { x: 80, y: 42, z: -11, k: 1.7 };
      const z0 = G.water.z[2];
      G.play(
        6.2,
        (t, dt) => {
          o.turn = (o.turn || 0) + dt * (t < 1.6 ? 5 : 0);
          const q = smooth(1.2, 5.8, t);
          G.water.z[2] = lerp(z0, -15.4, q);
          if (t > 1.2 && !o.snd) {
            o.snd = 1;
            G.sfx('drain', 80, 45, -12);
          }
          if (t > 1.2 && G.frame % 7 === 0) G.quake(1.4, 0.14);
          if (G.frame % 3 === 0)
            G.burst(66 + rnd() * 28, 38 + rnd() * 15, G.water.z[2], 1, 0xb9dcc8, { sp: 1.5, up: 2.5, life: 0.5 });
        },
        () => {
          G.water.on[2] = 0;
          G.camTo = null;
          G.flag('drain');
          for (const d of G.L.enemies) if (d.after === 'drain') G.foes.push(Z.makeFoe(d));
          G.save();
          dryFall();
        },
      );
      return;
    }
    if (o.t === 'lift') {
      moveLift(o);
      return;
    }
    if (o.t === 'cat') {
      p.set('light');
      p.dir = Math.atan2(o.y - p.y, o.x - p.x);
      o.pet = G.time;
      G.play(
        1.1,
        (t) => {
          if (t > 0.3 && !o.purr) {
            o.purr = 1;
            G.sfx('cat', o.x, o.y, o.z);
            G.vib(12);
          }
        },
        () => {
          p.set('idle');
          o.purr = 0;
        },
      );
      return;
    }
    if (o.t === 'fog') {
      G.sfx('fog', p.x, p.y, p.z);
      p.act = 'run';
      const y0 = p.y;
      G.play(
        1,
        (t) => {
          p.y = lerp(y0, o.y - 1.6, smooth(0, 1, t));
          p.x = lerp(p.x, 74.5, 0.1);
          p.ph += 0.16;
          p.act = 'run';
          p.dir = -Math.PI / 2;
        },
        () => {
          p.set('idle');
          o.sp.ghost = 0;
          G.bossOn = 1;
          G.startBoss && G.startBoss();
        },
      );
      return;
    }
    if (o.t === 'greatlamp') {
      G.ending && G.ending();
      return;
    }
  };
  // the great fall outside lived on the same water: it thins out and stops, and there is a hole in the rock where it came down
  const dryFall = () => {
    G.flags.fallLook = 1;
    G.dirtyClip = 1;
    G.reveal = [93.5, 82];
    G.play(
      4.2,
      (t) => {
        G.camTo = t < 3.3 ? { x: 93.5, y: 82, z: -4.6, k: 1 } : null;
        G.fallK = 1 - smooth(1, 2.3, t);
      },
      () => {
        G.fallK = 0;
        delete G.flags.fallLook;
        G.dirtyClip = 1;
        G.camTo = null;
      },
    );
  };
  const moveLift = (o, to) => {
    if (o.mov) return;
    const s = o.stops;
    o.to = to ?? (Math.abs(o.z - s[0]) < 0.5 ? s[1] : s[0]);
    if (Math.abs(o.to - o.z) < 0.1) return;
    o.mov = 1;
    o.v = 0;
    G.sfx(o.id === 'well' ? 'winch' : 'liftGo', o.x0 + 1.5, o.y0 + 1.5, o.z);
  };
  G.moveLift = moveLift;
  const label = (o, p) => {
    switch (o.t) {
      case 'lamp':
        return G.lampLit ? '休む' : '火を灯す';
      case 'ladder':
        return o.rolled === 1 && Math.abs(p.z - o.z1) < 0.5 ? '梯子を蹴り下ろす' : null;
      case 'gate':
        return o.on ? null : o.kind === 'door' ? (p.y < o.y + 0.5 ? 'かんぬきを外す' : '調べる') : '調べる';
      case 'lever':
        return o.on ? null : o.act;
      case 'valve':
        return o.on ? null : '回す';
      case 'post':
        return o.on || o.auto ? null : '火を灯す';
      case 'lift':
        return o.active &&
          !o.mov &&
          Math.abs(p.z - o.z) < 0.4 &&
          p.x > o.x0 + 0.2 &&
          p.x < o.x1 + 0.8 &&
          p.y > o.y0 + 0.2 &&
          p.y < o.y1 + 0.8
          ? Math.abs(o.z - o.stops[0]) < 1
            ? '上がる'
            : '下りる'
          : null;
      case 'fog':
        return !G.flags.bossDead && !G.bossOn && p.y > o.y ? '霧に入る' : null;
      case 'cat':
        return 'なでる';
      case 'mimic':
        return G.foes.some((f) => f.id === 'golem' && f.st === 'sit') ? '休む' : null;
      case 'greatlamp':
        return G.flags.bossDead && !G.ended ? '大灯に火を灯す' : null;
    }
    return null;
  };
  const lampSide = (o, p) => {
    const a = Math.atan2(p.y - 45.5, p.x - o.x);
    return [o.x + Math.cos(a) * 1.8, 45.5 + Math.sin(a) * 1.8, o.z];
  }; // the great lamp is lit from every side
  const posOf = (o) =>
    o.t === 'greatlamp'
      ? lampSide(o, G.player)
      : o.t === 'gate'
        ? [clamp(G.player.x, o.x0 + 0.3, o.x1 + 0.7), o.y + 0.5, o.z0]
        : o.t === 'ladder'
          ? [o.x + 0.5, o.y - 0.4, o.z1]
          : o.t === 'lift'
            ? [(o.x0 + o.x1 + 1) / 2, (o.y0 + o.y1 + 1) / 2, o.z]
            : o.t === 'fog'
              ? [clamp(G.player.x, 73.3, 75.7), o.y + 0.7, o.z]
              : [o.x, o.y, o.z];
  const timers = [];
  G.after = (t, f) => timers.push({ t, f });

  // touching what is left of a moment: it goes on where it stopped, and leaves a little warmth
  const recall = (i, p) => {
    const m = Z.memOf ? Z.memOf(i.id) : { id: i.id, n: 0, len: 5, act: [] };
    G.memo = { m, o: i, t: 0, end: m.len + 0.6, note: 0, cam: 0 };
    G.flag('rem_' + i.id);
    G.gain(120, i.x, i.y, i.z + 0.6);
    G.sfx('kindleS', i.x, i.y, i.z, m.n % 8);
    G.ring(i.x, i.y, i.z + 0.05, 5, 0xffc35e, 0.7, 3);
    G.burst(i.x, i.y, i.z + 0.5, 26, [0xffc35e, 0xfff2bf, 0xec8a32], {
      sp: 2.6,
      up: 3,
      life: 1.1,
      g: -0.04,
      em: 1,
      floor: 0,
    });
    p.set('light');
    p.vx = p.vy = 0;
    G.vib(16);
    G.stats.mem = G.memN()[0];
  };

  G.stepObjs = (I, dt) => {
    const p = G.player;
    for (let i = timers.length - 1; i >= 0; i--)
      if ((timers[i].t -= dt) <= 0) {
        const f = timers[i].f;
        timers.splice(i, 1);
        f();
      }
    seqRun(dt);
    if (!G.dead && !G.ended) G.stats.time += dt;
    if (G.lampLit) G.lampT = (G.lampT || 0) + dt;
    if (G.gainT > 0) G.gainT -= dt;
    // region and zone
    {
      const q = G.L.split,
        lip =
          !p.dead &&
          !G.region &&
          !G.flags.plank &&
          p.z > 6.5 &&
          p.y > 74.8 &&
          p.y < 80 &&
          p.x > q.x0 - 4.5 &&
          p.x < q.x1 + 3.5;
      /* he stands where the bridge breaks off: the mist below him parts */ if (
        lip &&
        !G.lip &&
        G.time > (G.lipT || 0)
      ) {
        G.sfx('part', q.x0 + 2.5, 77, 2);
        G.lipT = G.time + 20;
      }
      if (lip) G.lipT = Math.max(G.lipT, G.time + 6);
      G.lip = lip;
      if (lip && G.frame % 7 === 0) {
        const m = G.L.mushes.filter((m) => m.x > q.x0 && m.z > -5),
          k = m[((G.frame / 7) | 0) % m.length];
        G.part(
          k.x + Math.sin(G.frame) * 1.1,
          k.y + Math.cos(G.frame * 1.7) * 0.8,
          k.z + 2.1,
          0,
          0,
          1.6 + Math.sin(G.frame * 0.3) * 0.5,
          3.6,
          1,
          [0x9fb0fa, 0xd8e0ff, 0x7486e0][G.frame % 3],
          { g: 0, drag: 0.1, em: 1, sway: 1.4, floor: 0 },
        );
      }
    }
    const r = p.dead && p.why === 'fall' ? G.region : G.geo.regionAt(p.x, p.y, p.z + 0.4);
    if (r && !G.seen['r_' + r.name]) G.seen['r_' + r.name] = 1;
    if (r !== G.region) {
      G.prevRegion = G.region;
      G.region = r;
      G.regionT = 0;
      G.regionP = [p.x, p.y];
    }
    const z = zoneAt(p);
    if (z !== G.zone) {
      G.zone = z;
      G.zoneT = 0;
    }
    G.zoneT += dt;
    if (!G.seen[z] && G.zoneT > 0.5 && !p.dead && (z !== 'plaza' || p.x > 60)) {
      G.seen[z] = 1;
      G.zoneName = { s: NAMES[z], t: 0, k: z };
      G.sfx('zone', p.x, p.y, p.z);
      if (z === 'plaza' && !G.lampLit) G.hubShot = 2.7;
    }
    // the first step into the hub: one wide look at everything that will open later
    if (G.hubShot > 0 && !G.seq) {
      G.hubShot -= dt;
      const v = G.view || [0, 0, 20, 12],
        cy = Math.max(63.4, p.y - p.z + 1.8 - v[3]);
      const ok =
        G.hubShot > 0 &&
        !p.dead &&
        Math.abs(p.x - 73.4) < Math.max(v[2], 14.5) &&
        !G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 8);
      G.camTo = ok ? { x: 73.4, y: cy, z: 0, k: 1.22 } : null;
      if (!ok) G.hubShot = 0;
    }
    // out of the basin for the first time: one look down at the boat the journey began with
    if (
      G.flags.s5 &&
      !G.seen.boat &&
      !G.region &&
      !G.seq &&
      !p.air &&
      p.x > 19 &&
      p.x < 35 &&
      p.y > 56.5 &&
      p.y < 68.8 &&
      Math.abs(p.z - 2) < 0.7 &&
      !G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 9)
    ) {
      G.seen.boat = 1;
      const c = { x: 24.4, y: 68.6, z: 0, k: 1.1 };
      G.play(
        2.6,
        (t) => {
          G.camTo = t > 0.5 && t < 2.1 ? c : null;
        },
        () => {
          G.camTo = null;
        },
        { free: 1 },
      );
    }
    // the first quiet moment on the terrace: somebody up on the tower is looking at you
    if (
      !G.seen.bird &&
      !G.flags.bossDead &&
      !G.region &&
      !G.seq &&
      !p.air &&
      p.x > 46.5 &&
      p.x < 54 &&
      p.y > 37 &&
      p.y < 48.5 &&
      p.z > 6 &&
      p.z < 7.4 &&
      !G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 9)
    ) {
      G.seen.bird = 1;
      const c = { x: 58.4, y: 43.4, z: 7, k: 1.12 };
      G.play(
        2.9,
        (t) => {
          G.camTo = t > 0.3 && t < 2.3 ? c : null;
        },
        () => {
          G.camTo = null;
        },
        { free: 1 },
      );
    }
    // a quiet spot to come back to when the page is closed; written out every few seconds
    G.safeT = (G.safeT || 0) + dt;
    if (G.safeT > 0.5) {
      G.safeT = 0;
      if (
        !p.dead &&
        !p.air &&
        (p.act === 'idle' || p.act === 'run') &&
        !G.bossOn &&
        !G.seq &&
        !G.lock &&
        !(p.drown > 0)
      ) {
        G.geo.ground(p.x, p.y, p.z);
        const g = G.geo.lastSpan;
        if (
          g &&
          !g.dyn &&
          G.groundAt(p.x, p.y, p.z, 0.3) > p.z - 0.3 &&
          !G.fires.some((f) => Math.hypot(f.x - p.x, f.y - p.y) < f.r + 1)
        )
          G.safe = { x: p.x, y: p.y, z: p.z, dir: +p.dir.toFixed(2) };
      }
      if (p.dead) G.safe = null;
      G.saveT = (G.saveT || 0) + 0.5;
      if (G.saveT > 5 && !p.dead && !G.bossOn && !G.seq) {
        G.saveT = 0;
        G.save();
      }
    }
    // path record for the last picture
    G.pathT = (G.pathT || 0) + dt;
    if (G.pathT > 0.6 && !p.dead) {
      G.pathT = 0;
      const q = G.path[G.path.length - 1];
      if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) + Math.abs(q[2] - p.z) > 0.8) {
        G.path.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]);
        if (G.path.length > 2600) G.path = G.path.filter((_, i) => i % 2 || i > 1300);
      }
    }
    // prompt
    let b = null,
      bd = 1;
    if (!p.dead && !G.lock && !G.panTower && !p.air && p.act !== 'climb' && p.act !== 'rest')
      for (const o of G.objs) {
        const s = posOf(o);
        if (Math.abs(p.z - s[2]) > 0.8) continue;
        const reach = o.t === 'lift' ? 1.9 : o.t === 'lamp' || o.t === 'mimic' ? 2.6 : 1.75;
        const d = Math.hypot(p.x - s[0], p.y - s[1]) / reach;
        if (d < bd) {
          const l = label(o, p);
          if (l) {
            bd = d;
            b = { o, label: l, x: s[0], y: s[1], z: s[2] };
          }
        }
      }
    let txt = null;
    for (const t of G.L.texts) if (Math.abs(t.z - p.z) < 0.6 && Math.hypot(t.x - p.x, t.y - p.y) < 1.6) txt = t;
    if (txt && !b) b = { label: '読む', text: txt, x: txt.x, y: txt.y, z: txt.z };
    if (b && !b.text && !['lamp', 'fog', 'greatlamp', 'mimic'].includes(b.o.t)) b.off = chased(p);
    G.prompt = b;
    G.useT = (G.useT || 0) - dt;
    if (b && G.useT > -dt && !p.busy) {
      G.useT = -9;
      if (b.text) {
        if (b.text.know) G.seen[b.text.know] = 1;
        G.say(b.text.s, 4.5, [p.x, p.y]);
        G.sfx('read', p.x, p.y, p.z);
      } else use(b.o, p);
    }
    // objects
    for (const o of G.objs)
      switch (o.t) {
        case 'lift': {
          if (o.id === 's4' && !G.flags.s3 && !G.flags.s4) {
            const on =
              !p.air && Math.abs(p.z - o.z) < 0.3 && p.x > o.x0 && p.x < o.x1 + 1 && p.y > o.y0 && p.y < o.y1 + 1;
            if (on && !o.was) {
              G.sfx('chain', o.x0 + 1.5, o.y0, 1);
              G.quake(1.6, 0.14);
              for (const x of [o.x0 + 0.3, o.x1 + 0.7])
                G.burst(x, o.y0 + 0.2, 3.5, 5, [0x8c87a4, 0x6b6686], { sp: 0.6, up: 0.2, life: 0.7 });
            }
            o.was = on;
          } // it gives a little under your feet: something could move this
          if (o.rise) {
            o.z = approach(o.z, 18, dt * lerp(2, 5, sat(o.z / 6)));
            o.sp.a = o.z - 0.3;
            o.sp.b = o.z;
            if (o.z >= 18) o.rise = 0;
          }
          if (o.mov) {
            const d = Math.abs(o.to - o.z);
            const near = Math.abs(p.z - o.z) < 0.5 && p.x > o.x0 && p.x < o.x1 + 1 && p.y > o.y0 && p.y < o.y1 + 1,
              vm = near ? (o.id === 'well' ? 3.6 : 4.2) : 8.5;
            const under =
              o.to < o.z &&
              p.x > o.x0 - 0.3 &&
              p.x < o.x1 + 1.3 &&
              p.y > o.y0 - 0.3 &&
              p.y < o.y1 + 1.3 &&
              p.z < o.z - 0.35 &&
              p.z > o.z - 2.6;
            o.v = under ? 0 : Math.min(o.v + dt * (near ? 2.6 : 12), vm, 0.35 + d * 2.2);
            o.z = approach(o.z, o.to, o.v * dt);
            o.sp.a = o.z - 0.3;
            o.sp.b = o.z;
            o.hum = (o.hum || 0) - dt;
            if (o.hum < 0) {
              o.hum = 0.34 / Math.max(0.4, o.v / vm);
              G.sfx('ratchet', o.x0 + 1.5, o.y0 + 1.5, o.z);
            }
            const on = Math.abs(p.z - o.z) < 0.5 && p.x > o.x0 && p.x < o.x1 + 1 && p.y > o.y0 && p.y < o.y1 + 1;
            if (o.id === 'well' && !on && G.slice && !G.sliceUp) G.slice = null;
            if (o.id === 'well' && on) {
              G.slice = { z: o.z, up: o.to > o.z };
              if (!G.flags.s2 && o.z > -1.2) {
                G.openShortcut('s2');
              }
            }
            if (o.id === 's4' && on && !G.grooves.s4 && o.z < 3) G.openShortcut('s4');
            if (o.z === o.to) {
              o.mov = 0;
              if (near) G.quake(2.6, 0.22);
              G.sfx('liftStop', o.x0 + 1.5, o.y0 + 1.5, o.z);
              if (G.slice) {
                if (o.to < -1) G.slice = null;
                else G.sliceUp = 1;
              }
            }
          }
          // the platform comes to meet you: no waiting, no open shaft next to the lamp
          if (o.active && !o.mov && !p.dead) {
            const cx = (o.x0 + o.x1 + 1) / 2,
              cy = (o.y0 + o.y1 + 1) / 2;
            const st = o.stops.find((s) => Math.abs(p.z - s) < 0.8);
            if (st !== undefined && Math.abs(st - o.z) > 1 && Math.hypot(p.x - cx, p.y - cy) < 17) {
              o.callT = (o.callT || 0) + dt;
              if (o.callT > 0.3) {
                o.callT = 0;
                moveLift(o, st);
              }
            } else o.callT = 0;
          }
          break;
        }
        case 'gear':
          o.a += o.w * dt;
          break;
        case 'wheel':
          o.a = (o.a || 0) + o.w * dt;
          break;
        case 'plank':
          if (o.on && o.k < 1) {
            o.anim = (o.anim || 0) + dt;
            o.k = sat(o.anim / 0.55);
            if (o.k >= 1) {
              o.sp.ghost = 0;
              for (const r of o.rail) r.ghost = 0;
              G.navBlock(o, 0);
              G.sfx('plank', o.x0, o.y0, o.z);
              G.quake(3.4, 0.25);
              G.burst(o.x0 + 0.5, 77.5, 8, 16, [0xba9884, 0x906e68], { sp: 3, up: 2, life: 0.6 });
              G.save();
            }
          }
          break;
        case 'bell':
          o.cd = Math.max(0, o.cd - dt);
          o.sw *= Math.exp(-1.6 * dt);
          break;
        case 'roller': {
          const by = G.foes.find((f) => f.id === o.by && !f.dead);
          if (!by || !by.alert) {
            o.cd = Math.max(o.cd, 0.8);
            break;
          }
          const inr =
            o.dir === undefined
              ? p.x > 13 && p.x < 22 && p.y > 43.5 && p.y < 63 && p.z > 1.4 && p.z < 7
              : p.x > 88 && p.y < 32 && p.z > -14 && p.z < -0.2;
          if (!inr) break;
          o.cd -= dt;
          if (o.cd <= 0) {
            o.cd = (o.id === 'roller' ? 2.2 : 1.8) + rnd() * 0.4;
            by.kick = 0.4;
            const a = o.dir ?? Math.PI / 2;
            G.barrels.push({
              x: o.x + (o.dir === undefined ? (rnd() - 0.5) * 2.4 : 0),
              y: o.y + (o.dir === undefined ? 0 : (rnd() - 0.5) * 1.4),
              z: o.z,
              vx: Math.cos(a) * 5,
              vy: Math.sin(a) * 5,
              vz: 0,
              r: 0.4,
              h: 0.9,
              burn: 1,
              a: 0,
            });
            G.sfx('barrel', o.x, o.y, o.z);
          }
          break;
        }
        case 'post':
          if (o.auto && !o.on && G.grooves[o.auto] > 0.55) {
            o.on = 1;
            o.t0 = G.time;
            G.sfx('kindleS', o.x, o.y, o.z, (G.stats.cuts || 1) - 1);
            G.burst(o.x, o.y, o.z + 1.1, 14, [0xffc35e, 0xfff2bf], {
              sp: 2,
              up: 2,
              life: 0.8,
              g: -0.05,
              em: 1,
              floor: 0,
            });
          }
          break;
        case 'crackwall':
          break;
        case 'lever':
          if (o.on) o.sw = sat((o.sw || 0) + dt * 6);
          break;
      }
    // slab hoisted by the gate, slice after the well ride
    // the long ladder: while you climb the rock is cut at your own height, and all that the shaft passes slides by
    if (p.act === 'climb' && p.lad && p.lad.slice && p.z > -16.2 && p.z < 1.42) G.slice = { z: p.z, lad: 1 };
    else if (G.slice && G.slice.lad) G.slice = null;
    if (G.sliceUp && G.slice) {
      G.slice.z += dt * lerp(4, 16, sat(G.slice.z / 14));
      if (G.slice.z > 24) {
        G.slice = null;
        G.sliceUp = 0;
      }
    } else if (G.slice && !G.slice.lad && !G.ob.well.mov) {
      if (G.ob.well.z < -1) G.slice = null;
      else G.sliceUp = 1;
    }
    for (const k in G.grooves) if (G.grooves[k] < 1) G.grooves[k] = Math.min(1, G.grooves[k] + dt * 0.55);
    // barrels
    const slow = G.foeK ?? 1,
      step = dt;
    for (const b of G.barrels) {
      if (b.dead) continue;
      const dt = b.mine ? step : step * slow;
      if (b.boom) {
        b.boom -= dt;
        if (b.boom <= 0) {
          b.dead = 1;
          G.explode(b.x, b.y, b.z, 1.6, 26, { mine: b.mine, all: 1, fire: 1.4 });
          continue;
        }
      }
      if (b.still) {
        const d = Math.hypot(p.x - b.x, p.y - b.y),
          m = b.r + p.r;
        if (d < m && Math.abs(p.z - b.z) < 0.9 && d > 0.01) {
          p.x += ((p.x - b.x) / d) * (m - d);
          p.y += ((p.y - b.y) / d) * (m - d);
        }
        continue;
      }
      G.geo.ground(b.x, b.y, b.z);
      const s = G.geo.lastSpan;
      if (s && !b.air) {
        b.vx -= s.gx * 16 * dt;
        b.vy -= s.gy * 16 * dt;
      }
      const v0 = Math.hypot(b.vx, b.vy);
      const k = Math.exp(-0.35 * dt);
      b.vx *= k;
      b.vy *= k;
      const m = G.move(b, dt);
      b.a += v0 * dt * 2.4;
      b.life = (b.life || 0) + dt;
      if (b.burn && G.frame % 3 === 0)
        G.part(b.x, b.y, b.z + 0.6, 0, 0, 2, 0.4, 2, rnd() < 0.5 ? 0xffc35e : b.mine ? 0xec8a32 : 0xff6a9c, {
          g: -0.05,
          em: 1,
          floor: 0,
        });
      if (G.frame % 16 === 0 && v0 > 2) G.sfx('roll', b.x, b.y, b.z);
      if (m.land > 2) {
        b.boom = 0.001;
      }
      if (m.wall && v0 > 2.6) {
        b.boom = 0.001;
        continue;
      }
      if (
        !b.mine &&
        Math.hypot(p.x - b.x, p.y - b.y) < b.r + p.r + 0.05 &&
        Math.abs(p.z - b.z) < 1 &&
        p.inv <= 0 &&
        !p.dead
      ) {
        b.boom = 0.001;
        continue;
      }
      for (const f of G.foes)
        if (
          !f.dead &&
          !f.fly &&
          f.id !== 'kicker' &&
          f.id !== 'kicker2' &&
          (b.mine || b.life > 0.8) &&
          Math.hypot(f.x - b.x, f.y - b.y) < b.r + f.r &&
          Math.abs(f.z - b.z) < 1
        ) {
          b.boom = 0.001;
          b.mine = b.mine || 0;
          break;
        }
      if (v0 < 0.8 && b.life > 1.2 && !b.boom) b.boom = 0.6;
      if (b.life > 9 || b.z < -30) b.dead = 1;
    }
    if (G.frame % 120 === 0) G.barrels = G.barrels.filter((b) => b.home || !b.dead);
    // items
    if (!p.dead)
      for (const i of G.items) {
        if (i.got || (i.after && !G.flags[i.after]) || (i.kind === 'mask' && G.memo)) continue;
        if (Math.abs(i.z - p.z) < 0.9 && Math.hypot(i.x - p.x, i.y - p.y) < (i.kind === 'mem' ? 1.95 : 1)) {
          if (i.kind === 'mem') {
            if (
              G.seq ||
              G.memo ||
              G.lock ||
              p.air ||
              !['idle', 'run'].includes(p.act) ||
              G.foes.some(
                (f) =>
                  f.alert && !f.dead && !f.hidden && Math.hypot(f.x - p.x, f.y - p.y) < 7 && Math.abs(f.z - p.z) < 2,
              )
            )
              continue;
            i.got = 1;
            recall(i, p);
            continue;
          }
          i.got = 1;
          const d = ITEM[i.kind];
          if (i.kind === 'spark') {
            G.gain(i.n, i.x, i.y, i.z + 0.4);
            G.pop(d[0], '+' + i.n, i.kind);
          } else {
            G.own();
            if (i.kind === 'drop') p.drops++;
            p.vx = p.vy = 0;
            if (G.found) G.found(i.kind);
            else G.pop(d[0], d[1].split('\n')[0], i.kind);
          }
          G.sfx(i.kind === 'spark' ? 'item' : 'itemBig', i.x, i.y, i.z);
          G.burst(i.x, i.y, i.z + 0.4, 18, i.kind === 'spark' ? [0xffc35e, 0xfff2bf] : [0xdcfffb, 0x6ff0ec, 0xffffff], {
            sp: 2.4,
            up: 5,
            life: 0.7,
            em: 1,
            g: 0.3,
          });
          G.freeze(0.05);
          G.save();
        }
      }
    // what is being remembered goes on by itself. You may walk about in it, or walk away
    if (G.memo) {
      const M = G.memo;
      M.t += dt;
      if (M.t * 2 > M.note && M.note < 9) G.sfx('memo', M.o.x, M.o.y, M.o.z, M.note++ + M.m.n);
      if (M.t < 0.6 && p.act === 'light') {
        const dx = p.x - M.o.x,
          dy = p.y - M.o.y + 0.01,
          d = Math.hypot(dx, dy);
        if (d < 2.6) {
          p.vx = (dx / d) * 2.4;
          p.vy = (dy / d) * 2.4;
          p.guard = 1;
          G.move(p, dt);
          p.vx = p.vy = 0;
        }
      }
      /* a step back, to see it */ if (M.t > 0.7 && !M.cam) {
        M.cam = 1;
        G.camTo = { x: M.o.x, y: M.o.y - 0.3, z: M.o.z, k: 0.84 };
      }
      if (M.cam === 1 && (I.mag > 0.3 || M.t > M.end - 0.5)) {
        M.cam = 2;
        G.camTo = null;
      }
      if (p.dead || p.act === 'hurt' || Math.hypot(p.x - M.o.x, p.y - M.o.y) > 12) M.end = Math.min(M.end, M.t + 0.7);
      if (M.t > M.end) {
        if (M.cam === 1) G.camTo = null;
        G.memo = null;
        if (M.o.id === 'm11') {
          G.burst(96, 69.7, 4.4, 14, [0xff6a9c, 0xffc35e], { sp: 2, up: 3, life: 0.8, em: 1 });
        }
        G.save();
      }
    }
    if (G.lost) {
      G.lost.t += dt;
      if (!p.dead && Math.abs(G.lost.z - p.z) < 1.2 && Math.hypot(G.lost.x - p.x, G.lost.y - p.y) < 0.9) {
        G.gain(G.lost.n, G.lost.x, G.lost.y, G.lost.z + 0.4);
        G.pop('火の粉', '取り戻した +' + G.lost.n, 'spark');
        G.sfx('regain', p.x, p.y, p.z);
        G.lost = null;
        G.save();
      }
    }
    if (G.dead) {
      G.dead.t += dt;
    }
  };
  G.pop = (a, b, kind) => {
    G.pops.push({ a, b, kind, t: 0 });
  };
  void hash;
  void INF;
  void TAU;
})();
