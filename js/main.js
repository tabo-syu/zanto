'use strict';
// Boot, sizing, the loop, saving, sound placement and the ending.
(() => {
  const { G, V, UI, In, clamp, lerp, sat, smooth, easeIO, damp } = Z;
  const $ = (i) => document.getElementById(i);
  const KEY = 'zanto.save.v1',
    OPT = 'zanto.opt.v1';
  const mem = {},
    store = {
      ok: 1,
      get(k) {
        let a = null;
        const b = mem[k] ? JSON.parse(mem[k]) : null;
        try {
          a = JSON.parse(localStorage.getItem(k));
        } catch (e) {
          if (!(e instanceof SyntaxError)) store.ok = 0;
        }
        return b && !(a && a.t > b.t) ? b : a;
      },
      set(k, v) {
        mem[k] = JSON.stringify(v);
        try {
          localStorage.setItem(k, mem[k]);
          store.ok = 1;
        } catch (_) {
          store.ok = 0;
        }
      },
      del(k) {
        delete mem[k];
        try {
          localStorage.removeItem(k);
        } catch (_) {
          /* same */
        }
      },
    };
  let quality = 2,
    S = 2,
    last = 0,
    acc = 0,
    was = 0,
    skipT = 0,
    booted = false;
  const slow = [];
  const I0 = { mag: 0, ang: 0, aim: null, atk: 0, atkHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };

  // ------------------------------------------------------------------ layout
  const touchLike = () => In.touch || (matchMedia && matchMedia('(pointer: coarse)').matches);
  const layout = () => {
    const app = $('app'),
      W = innerWidth,
      H = innerHeight,
      d = Math.min(3.5, devicePixelRatio || 1),
      t = touchLike(),
      port = t && H > W * 1.12;
    document.body.classList.toggle('touch', t);
    document.body.classList.toggle('port', port);
    let gw = W,
      gh = H;
    if (port) {
      gh = Math.round(Math.min(H - Math.max(230, H * 0.33), W * 1.5));
    }
    app.style.setProperty('--gh', gh + 'px');
    const st = $('stage');
    st.style.width = gw + 'px';
    st.style.height = gh + 'px';
    const dw = Math.max(200, Math.round(gw * d)),
      dh = Math.max(160, Math.round(gh * d));
    const target = port ? dw / 336 : Math.min(dh / 270, dw / 330);
    S = Math.max(1, Math.round(target));
    if (dw / S > 860) S = Math.ceil(dw / 860);
    const out = quality < 2 && S > 1 ? S / 2 : S;
    const bw = Math.ceil(dw / S),
      bh = Math.ceil(dh / S);
    V.minTiles = bw < 420 ? 23 : 0;
    V.big = Math.min(2.02, 1500 / Math.max(bw, bh));
    V.size(Math.round(bw * out), Math.round(bh * out), bw, bh);
    for (const c of [$('c'), $('u')]) {
      c.style.width = (bw * S) / d + 'px';
      c.style.height = (bh * S) / d + 'px';
    }
    const us = Math.max(S, Math.round(S * (bw > 640 ? 1.35 : 1)));
    UI.size(Math.ceil((bw * S) / us), Math.ceil((bh * S) / us), us);
    UI.k = us / d;
    UI.padTop = t && !port ? 26 : 0;
    In.stickR = port ? 56 : 50;
    In.stickRest && In.stickRest();
    V.snap = 1;
    const p = $('pic');
    p.width = dw;
    p.height = dh;
    p.style.width = gw + 'px';
    p.style.height = gh + 'px';
    V.dpr = d;
    const e = G.endS;
    if (e && e.cv && !e.done) {
      e.cv = null;
      e.n = 0;
      V.override = null;
    }
  };
  // ------------------------------------------------------------------ sound placement
  const near = new Set(['ratchet', 'fstep', 'stomp', 'roll', 'step']);
  G.sfx = (n, x, y, z, mat) => {
    const A = Z.Audio;
    if (!A) return;
    if (x === undefined) {
      A.sfx(n, { vol: 1, pan: 0, lp: 0 });
      return;
    }
    const p = G.player,
      dx = x - p.x,
      dy = y - p.y,
      dz = z - p.z,
      d = Math.hypot(dx, dy, dz * 1.25);
    if (d > 26) return;
    const v = 1 / (1 + (d / (near.has(n) ? 4 : 7)) ** 2);
    if (v < 0.05) return;
    const other = Math.abs(dz) > 3.2 ? sat((Math.abs(dz) - 3) / 7) : 0;
    A.sfx(n, { vol: v, pan: clamp(dx / 11, -0.8, 0.8), lp: Math.max(other * 0.8, d > 9 ? 0.35 : 0), mat });
  };
  G.vib = (ms) => {
    if (UI.opt.hap) In.rumble(Math.min(80, ms), ms > 40 ? 0.9 : 0.5);
  };
  const music = (dt) => {
    const A = Z.Audio;
    if (!A || !A.update) return;
    const p = G.player,
      L = G.L.lamp,
      dl = Math.hypot(p.x - L.x, p.y - L.y) + Math.abs(p.z) * 1.4;
    let dg = 0;
    for (const f of G.foes)
      if (f.alert && !f.dead && f.st !== 'return' && f.type !== 'boss') {
        const d = Math.hypot(f.x - p.x, f.y - p.y);
        if (d < 12) dg += f.elite || f.type === 'golem' || f.type === 'watch' ? 1 : 0.4;
      }
    const f = G.flags,
      b = G.boss;
    let fall = 0;
    for (const w of G.L.falls) {
      if (
        w.void ||
        w.w < 0.3 ||
        (w.gone && !G.fallK) ||
        (w.flag && !G.water.on[3]) ||
        (G.region && G.region.name !== (w.reg || 'fallcave'))
      )
        continue;
      const d = Math.hypot(w.x - p.x, w.y - p.y, p.z - clamp(p.z, w.z1, w.z0));
      fall = Math.max(fall, sat(1 - d / 13) * Math.min(1, 0.45 + w.w * 0.4));
    }
    A.update(dt, {
      fall: G.flags.fallLook ? 0.75 * G.fallK : fall * fall,
      zone: G.zone || 'plaza',
      lamp: G.lampLit ? sat(1 - dl / 22) : 0,
      lit: !!G.lampLit,
      cuts: { s1: !!f.s1, s2: !!f.s2, s3: !!f.s3, s4: !!f.s4, s5: !!f.s5 },
      danger: sat(dg),
      boss: G.bossOn && b && !b.dead ? (b.ph2 ? 2 : 1) : 0,
      hp: p.hp / p.hpMax,
      dead: !!G.dead,
      dawn: !!G.dawn,
      title: UI.mode === 'title',
      paused: UI.mode === 'pause' || UI.mode === 'settings' || UI.mode === 'controls' || UI.mode === 'bag',
    });
  };
  const applyOpt = () => {
    V.shakeK = UI.opt.shake;
    V.lum = 1 + 0.12 * (UI.opt.lum || 0);
    In.haptic = UI.opt.hap;
    Z.Audio && Z.Audio.setVolume && Z.Audio.setVolume(UI.opt.vol, UI.opt.mus, 1);
  };
  UI.saveOpt = () => {
    store.set(OPT, UI.opt);
    applyOpt();
  };
  In.any = () => {
    if (!In.woke) {
      In.woke = 1;
      try {
        Z.Audio && Z.Audio.init && Z.Audio.init();
        applyOpt();
      } catch (e) {
        console.warn('audio', e);
      }
    }
    if (Z.Audio && Z.Audio.resume && document.visibilityState !== 'hidden') Z.Audio.resume();
  };

  // ------------------------------------------------------------------ states
  let shown = 0;
  const world = (save) => {
    G.dawn = 0;
    G.ended = 0;
    G.endS = null;
    G.orb = null;
    G.bossWin = null;
    G.dead = null;
    G.panTower = 0;
    G.panT = 0;
    G.zoneName = G.bossName = null;
    G.camTo = null;
    G.hurtFlash = G.shake = G.shakeT = G.stop = G.slow = G.sliceUp = G.noSt = G.kx = G.ky = 0;
    G.waves = [];
    UI.msg = null;
    V.override = null;
    V.fade = 0;
    V.white = 0;
    $('pic').style.display = 'none';
    G.init(Z.makeLevel(), save);
    V.level();
    shown = save && save.t;
    V.first = 0;
    V.jump = 1;
    V.snap = 1;
  };
  G.onSave = (s) => {
    s.t = Date.now();
    store.set(KEY, s);
    UI.hasSave = true;
  };
  let stale = 0;
  addEventListener('storage', (e) => {
    if (e.key === KEY && UI.mode !== 'title') stale = 1;
  });
  const fresh = () => {
    if (stale && booted) {
      stale = 0;
      UI.mode = 'title';
      UI.toTitle();
    }
  };
  addEventListener('focus', fresh);
  const keep = () => {
    if (booted && !stale && UI.mode !== 'title' && G.player && !G.dead && !G.ended) G.save();
  };
  addEventListener('pagehide', () => keep());
  UI.toTitle = () => {
    if (UI.mode === 'pause') keep();
    const s = store.get(KEY);
    UI.noSave = !store.ok;
    UI.hasSave = !!s;
    UI.won = s && s.flags && s.flags.won ? (s.loop || 0) + 1 : 0;
    try {
      world(s);
    } catch (e) {
      console.warn(e);
      UI.hasSave = false;
      world(null);
    }
    UI.go('title');
    UI.confirm = 0;
    V.fade = 1;
    UI.fade = 0;
  };
  UI.newGame = () => {
    store.del(KEY);
    UI.hint = {};
    world(null);
    start();
    G.introT = 0;
  };
  UI.loop = () => {
    const s = G.nextLoop(store.get(KEY));
    s.t = Date.now();
    store.set(KEY, s);
    world(s);
    start();
  };
  UI.cont = () => {
    const s = store.get(KEY);
    if (!s || !s.t || s.t !== shown) world(s);
    start();
  };
  const land = () => {
    const p = G.player;
    G.region = G.geo.regionAt(p.x, p.y, p.z + 0.4);
    V.jump = 1;
    V.snap = 1;
  };
  const start = () => {
    UI.go('play');
    V.fade = 1;
    UI.fade = 0;
    V.first = 0;
    land();
    In.press = {};
  };
  const PATH = [
    [74.5, 26],
    [74.5, 47],
    [74.5, 63],
    [57, 60],
    [33, 57],
    [37, 80],
    [70, 92],
    [108, 88],
    [112, 70],
    [92, 58],
  ];
  const cat = (a, b, c, d, t) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const titleCam = () => {
    const n = PATH.length,
      q = UI.t / 9 + 1.6,
      i = Math.floor(q),
      t = q - i,
      P = (k) => PATH[(((i + k) % n) + n) % n];
    V.override = {
      x: cat(P(-1)[0], P(0)[0], P(1)[0], P(2)[0], t),
      s: cat(P(-1)[1], P(0)[1], P(1)[1], P(2)[1], t),
      zoom: Math.min(1.25, V.g.maxW / V.baseW),
    };
  };

  // ------------------------------------------------------------------ the last picture: the whole stage, and the way you took
  G.ending = () => {
    G.flags.won = 1;
    G.save();
    G.ended = 1;
    G.lock = 1;
    G.endS = { t: 0, n: 0 };
    G.player.dir = Math.atan2(45.5 - G.player.y, 74.5 - G.player.x);
    G.player.set('idle');
    G.sfx('ending');
    G.camTo = { x: 74.5, y: 47, z: 20.5, k: 1.35 };
  };
  const PX = { x0: 5, s0: -7, w: 130, h: 118, k: 0.5 };
  const capture = (e) => {
    // a few tiles per frame, assembled at half size
    if (!e.cv) {
      e.cv = document.createElement('canvas');
      e.cv.width = PX.w * 16 * PX.k;
      e.cv.height = PX.h * 16 * PX.k;
      e.cx = e.cv.getContext('2d');
      e.cx.imageSmoothingEnabled = true;
      e.iw = Math.min(V.baseW, V.g.maxW) - 40;
      e.ih = Math.min(V.baseH, V.g.maxH) - 40;
      e.nx = Math.ceil((PX.w * 16) / e.iw);
      e.ny = Math.ceil((PX.h * 16) / e.ih);
      e.sv = { r: G.region };
    }
    const i = e.n++,
      cx = i % e.nx,
      cy = (i / e.nx) | 0;
    if (cy >= e.ny) {
      V.override = null;
      e.done = 1;
      return;
    }
    const X = PX.x0 * 16 + cx * e.iw + e.iw / 2,
      Y = PX.s0 * 16 + cy * e.ih + e.ih / 2;
    const keep = { vig: V.env.vig, gk: V.env.gradK };
    V.override = { x: X / 16, s: Y / 16, zoom: 1 };
    const sh = G.shake;
    G.shake = 0;
    const en = V.env;
    V.flat = 1;
    V.frame(0, 1);
    V.flat = 0;
    G.shake = sh;
    const k = V.canvas.width / V.vw;
    e.cx.drawImage(
      V.canvas,
      20 * k,
      20 * k,
      (V.vw - 40) * k,
      (V.vh - 40) * k,
      cx * e.iw * PX.k,
      cy * e.ih * PX.k,
      (V.vw - 40) * PX.k,
      (V.vh - 40) * PX.k,
    );
    void keep;
    void en;
  };
  const ending = (dt) => {
    const e = G.endS;
    if (!e) return;
    e.t += dt;
    const gl = G.ob.greatlamp;
    if (G.orb) G.orb = e.t > 0.8 ? null : G.orb;
    gl.lit = smooth(0.8, 3.2, e.t);
    if (e.t > 0.8 && !e.fl) {
      e.fl = 1;
      G.quake(5, 1.2);
      G.dawn = 1;
    }
    V.white = 0.85 * smooth(0.7, 1.1, e.t) * (1 - smooth(1.1, 2.6, e.t));
    G.time += dt;
    const all = G.memN();
    if (all[0] >= all[1] && e.t > 3.4 && !e.ep) {
      const p = G.player;
      if (!G.memo) {
        G.memo = { m: Z.EPILOGUE, o: { x: 74.5, y: 48.2, z: 18 }, t: 0, end: 11.4, note: 0, cam: 9 };
      }
      const M = G.memo;
      M.t += dt;
      gl.calm = smooth(0, 1.6, M.t) * (1 - smooth(M.end - 1, M.end, M.t));
      e.t = 3.41;
      V.white = 0;
      if (M.t * 1.7 > M.note && M.note < 16) G.sfx('memo', 74.5, 48, 18, M.note++);
      G.camTo = { x: 75.4, y: lerp(53, 50.4, smooth(0, 4, M.t)), z: 18.4, k: 0.44 };
      p.dir = lerp(-Math.PI / 2, 0.7, smooth(2.6, 3.4, M.t));
      if (M.t > M.end) {
        G.memo = null;
        e.ep = 1;
        G.camTo = { x: 74.5, y: 47, z: 20.5, k: 1.35 };
      }
    }
    if (e.t > 4.4 && !e.done) {
      V.white = 0;
      if (!e.cv) {
        const q = $('pic'),
          qx = q.getContext('2d');
        V.frame(0, 1);
        qx.imageSmoothingEnabled = false;
        qx.drawImage(V.canvas, 0, 0, q.width, q.height);
        q.style.opacity = 1;
        q.style.display = 'block';
      }
      for (let i = 0; i < 2 && !e.done; i++) capture(e);
      return true;
    }
    if (e.done && !e.pic) {
      e.pic = 1;
      e.t = 5.4;
      const q = e.cx,
        W0 = e.cv.width,
        H0 = e.cv.height,
        F = 84;
      q.globalCompositeOperation = 'destination-out';
      for (const [x0, y0, x1, y1] of [
        [0, 0, F, 0],
        [W0, 0, W0 - F, 0],
        [0, 0, 0, F],
        [0, H0, 0, H0 - F],
      ]) {
        const g = q.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        q.fillStyle = g;
        q.fillRect(0, 0, W0, H0);
      }
      q.globalCompositeOperation = 'source-over';
    }
    if (e.pic) {
      const c = $('pic'),
        x = c.getContext('2d'),
        u = easeIO(sat((e.t - 5.6) / 3.8));
      const W = c.width,
        H = c.height;
      const fit = Math.min(W / e.cv.width, H / e.cv.height) * 0.97,
        z0 = W / (V.baseW * PX.k) / Math.max(1, V.cam.zoom),
        z = Math.exp(lerp(Math.log(z0), Math.log(fit), u));
      const lx = (74.5 - PX.x0) * 16 * PX.k,
        ly = (47 - 20.5 - PX.s0) * 16 * PX.k;
      const off = W > H * 1.2 ? Math.min(W * 0.15, (W - e.cv.width * fit) / 2 - 8) : 0,
        fx = lerp(lx, e.cv.width / 2, u) + (off * u) / z,
        fy = lerp(
          ly,
          e.cv.height / 2 + (W < H ? Math.max(0, Math.min((H - e.cv.height * fit) / 2 - 6, (53 * W) / UI.w)) / z : 0),
          u,
        );
      const sk = x.createLinearGradient(0, 0, 0, H);
      sk.addColorStop(0, '#c98f86');
      sk.addColorStop(0.45, '#6d4f74');
      sk.addColorStop(1, '#241a3e');
      x.fillStyle = sk;
      x.fillRect(0, 0, W, H);
      x.imageSmoothingEnabled = z < 3;
      x.drawImage(e.cv, W / 2 - fx * z, H / 2 - fy * z, e.cv.width * z, e.cv.height * z);
      const P = G.path,
        n = Math.floor(P.length * smooth(9.2, 18, e.t));
      const tx = (q) => W / 2 + ((q[0] - PX.x0) * 16 * PX.k - fx) * z,
        ty = (q) => H / 2 + ((q[1] - q[2] - PX.s0) * 16 * PX.k - fy) * z;
      if (n > 1) {
        x.lineJoin = x.lineCap = 'round';
        const way = (a, b) => {
          x.beginPath();
          let pr = null;
          for (let i = a; i < b; i++) {
            const q = P[i],
              X = tx(q),
              Y = ty(q);
            if (!pr || Math.hypot(q[0] - pr[2], q[1] - pr[3]) > 9) x.moveTo(X, Y);
            else x.quadraticCurveTo(pr[0], pr[1], (pr[0] + X) / 2, (pr[1] + Y) / 2);
            pr = [X, Y, q[0], q[1]];
          }
          if (pr) x.lineTo(pr[0], pr[1]);
          x.stroke();
        }; // the way you came, darker the longer ago it was
        x.lineWidth = 4.2 * V.dpr;
        x.strokeStyle = 'rgba(255,150,60,.15)';
        way(0, n);
        x.lineWidth = 1.2 * V.dpr;
        const C = ['200,92,58', '222,120,64', '240,150,76', '252,182,98', '255,210,132', '255,234,184'],
          K = C.length;
        for (let i = 0; i < K; i++) {
          const a = Math.floor((P.length * i) / K),
            b = Math.min(n, Math.floor((P.length * (i + 1)) / K) + 2);
          if (b - a > 1) {
            x.strokeStyle = 'rgba(' + C[i] + ',.9)';
            way(a, b);
          }
        }
        const q = P[n - 1];
        x.fillStyle = '#fff2cc';
        x.beginPath();
        x.arc(tx(q), ty(q), 3.4 * V.dpr * 0.7, 0, 7);
        x.fill();
      }
      if (e.t > 10)
        for (const d of G.deaths) {
          x.strokeStyle = 'rgba(255,60,110,.9)';
          x.lineWidth = 1.6 * V.dpr * 0.7;
          const r = 3.2 * V.dpr * 0.7,
            a = tx(d),
            b = ty(d);
          x.beginPath();
          x.moveTo(a - r, b - r);
          x.lineTo(a + r, b + r);
          x.moveTo(a + r, b - r);
          x.lineTo(a - r, b + r);
          x.stroke();
        }
      const g = x.createRadialGradient(
        W / 2 + (lx - fx) * z,
        H / 2 + (ly - 10 - fy) * z,
        0,
        W / 2 + (lx - fx) * z,
        H / 2 + (ly - 10 - fy) * z,
        170 * z * 0.6,
      );
      g.addColorStop(0, 'rgba(255,214,140,.5)');
      g.addColorStop(1, 'rgba(255,190,110,0)');
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
      return true;
    }
    return false;
  };

  // ------------------------------------------------------------------ loop
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!booted) return;
    let dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    In.poll();
    In.aimT -= dt;
    const ui = In.takeUI();
    const m = UI.mode;
    if (m !== 'play' || G.ended) {
      if (ui.pause && !G.ended && m !== 'title') UI.back && UI.back();
      else UI.nav(ui);
      In.press = {};
    } else if (ui.pause && !G.dead && !G.ended && !G.seq) {
      UI.go('pause');
      G.sfx('pause');
    }
    if (UI.fade !== undefined) {
      UI.fade += dt;
      V.fade = 1 - sat(UI.fade / 0.9);
      if (UI.fade > 0.9) UI.fade = undefined;
    }
    let skip = false;
    if (UI.mode === 'play' || UI.mode === 'rest') {
      if (G.ended) {
        skip = ending(dt);
      } else {
        acc = Math.min(acc + dt, 0.09);
        while (acc >= Z.DT) {
          V.prev();
          G.step(UI.mode === 'play' ? In.sample() : I0, Z.DT);
          acc -= Z.DT;
        }
      }
      if (G.warp) {
        G.warp = 0;
        land();
        UI.fade = 0.3;
      } // the doll fetched you back from the depths
      if (G.panTower) {
        G.panT = (G.panT || 0) + dt;
        const t = G.panT;
        G.lock = 1;
        G.camTo = t < 4.2 ? { x: 74.5, y: 58, z: lerp(2, 20, easeIO(sat(t / 2.6))), k: 1.15 } : null;
        if (t > 5) {
          G.panTower = 0;
          G.panT = 0;
          G.lock = 0;
          G.camTo = null;
        }
      }
      if (G.dead && G.dead.t > 3.1) {
        V.fade = sat((G.dead.t - 3.1) * 2.4);
        if (G.dead.t > 3.7) {
          G.respawn();
          land();
          UI.fade = 0;
        }
      }
    } else if (UI.mode === 'title') {
      G.time += dt;
      for (const o of G.objs) if (o.w) o.a = (o.a || 0) + o.w * dt;
      titleCam();
    }
    if (UI.mode !== 'title' && !(G.endS && !G.endS.done && G.endS.t > 4.4)) V.override = null;
    if (!skip)
      try {
        V.frame(dt, UI.mode === 'play' ? acc / Z.DT : 1);
      } catch (err) {
        if (!V.err) {
          V.err = err;
          console.error(err);
        }
      }
    UI.draw(dt);
    music(dt);
    $('use').classList.toggle('show', !!G.prompt && UI.mode === 'play');
    if (UI.teach !== frame.t) {
      frame.t = UI.teach;
      for (const b of document.querySelectorAll('#keys [data-k]'))
        b.classList.toggle('teach', b.dataset.k === UI.teach);
    }
    document.body.classList.toggle('menu', (UI.mode !== 'play' && UI.mode !== 'found') || !!G.ended);
    /* the card of a find leaves the stick in your hand */ if (G.player) {
      const a = G.player.drops,
        b = Math.floor(G.player.ammo + 0.001);
      if (a !== frame.a) {
        frame.a = a;
        $('nHeal').textContent = a;
        $('nHeal').parentNode.classList.toggle('none', !a);
      }
      if (b !== frame.b) {
        frame.b = b;
        $('nShot').textContent = b;
        $('nShot').parentNode.classList.toggle('none', !b);
      }
    }
    // step down on slow devices
    if (UI.mode === 'play' && !G.ended && !V.noAuto && !(UI.opt.q >= 0) && now > 6000 && slow.push(dt) >= 60) {
      const m = slow.sort((a, b) => a - b)[30],
        set = (q) => {
          V.quality = quality = q;
          layout();
        };
      slow.length = 0;
      if (skipT) skipT = 0;
      else if (was) {
        if (m > was * 0.9) {
          set(quality + 1);
          V.noAuto = 1;
        } else {
          UI.opt.qa = quality;
          UI.saveOpt();
        }
        was = 0;
      } else if (m > 0.0245 && quality > 0) {
        was = m;
        skipT = 1;
        set(quality - 1);
      }
    }
  };
  const boot = async () => {
    try {
      const f = document.fonts;
      if (f && f.load)
        await Promise.race([
          Promise.all([f.load("16px 'ZantoDot'", '残灯'), f.load("40px 'ZantoMin'", '残灯')]).catch(() => 0),
          new Promise((r) => setTimeout(r, 4000)),
        ]);
      const breathe = () => new Promise((r) => setTimeout(r, 0));
      await V.initSoft($('c'), breathe);
      await breathe();
      UI.init($('u'));
      UI.opt.lum = touchLike() ? 1 : 0;
      Object.assign(UI.opt, store.get(OPT) || {});
      quality = V.quality = UI.opt.q >= 0 ? UI.opt.q : (UI.opt.qa ?? 2);
      UI.setQ = () => {
        V.quality = quality = UI.opt.q >= 0 ? UI.opt.q : (UI.opt.qa ?? 2);
        layout();
      };
      applyOpt();
      In.init($('stage'));
      In.initTouch($('pad'), [...document.querySelectorAll('[data-k]')]);
      addEventListener(
        'touchstart',
        () => {
          if (!In.touch) {
            In.touch = true;
            In.dev = 'touch';
            layout();
          }
        },
        { passive: true },
      );
      if (touchLike()) In.dev = 'touch';
      In.aimFn = (cx, cy) => {
        const r = $('c').getBoundingClientRect(),
          [u, v] = V.toScreen(G.player.x, G.player.y, G.player.z + 0.6);
        return Math.atan2(cy - r.top - v * r.height, cx - r.left - u * r.width);
      };
      addEventListener('focus', () => {
        UI.deaf = performance.now() + 220;
      });
      In.uiDown = (cx, cy) => {
        if (UI.mode === 'pause' && performance.now() < (UI.deaf || 0)) return true;
        /* the click that brings the page back is not a choice */ const r = $('u').getBoundingClientRect();
        return UI.mode !== 'play' || G.ended
          ? UI.tap((cx - r.left) / UI.k, (cy - r.top) / UI.k) || UI.mode !== 'play'
          : false;
      };
      $('stage').addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') return;
        e.preventDefault();
        In.any();
        In.dev = 'touch';
        const r = $('u').getBoundingClientRect();
        UI.tap((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
      });
      $('pad').addEventListener('pointerdown', (e) => {
        if (UI.mode !== 'play' || G.ended) {
          const r = $('u').getBoundingClientRect();
          UI.tap((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
        }
      });
      layout();
      let rt;
      const halt = () => {
        if (UI.mode === 'play' && !G.dead && !G.ended && !G.seq) UI.go('pause');
      };
      addEventListener('resize', () => {
        const q = innerHeight > innerWidth;
        if (q !== boot.q) {
          boot.q = q;
          halt();
        }
        clearTimeout(rt);
        rt = setTimeout(layout, 120);
      });
      boot.q = innerHeight > innerWidth;
      addEventListener('blur', () => {
        if (In.dev !== 'touch') halt();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          keep();
          Z.Audio && Z.Audio.suspend && Z.Audio.suspend();
          if (UI.mode === 'play' && !G.dead && !G.ended && !G.seq) UI.go('pause');
        } else {
          fresh();
          if (In.woke) Z.Audio && Z.Audio.resume && Z.Audio.resume();
        }
      });
      $('c').addEventListener('webglcontextrestored', () => {
        try {
          V.init($('c'));
          V.built = 0;
          V.level();
          layout();
          $('err').style.display = 'none';
          booted = true;
          last = performance.now();
          if (UI.mode === 'play' && !G.dead && !G.ended && !G.seq) UI.go('pause');
        } catch (_) {
          location.reload();
        }
      });
      $('c').addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        booted = false;
        $('err').textContent = '画面の描画が止まりました。ページを読み込み直してください。';
        $('err').style.display = 'flex';
      });
      UI.toTitle();
      booted = true;
      $('load').remove();
      last = performance.now();
      // a new version of the hosted page reloads it: take the running game along
      try {
        const h = self.claude && self.claude.hot;
        if (h) {
          h.snapshot &&
            h.snapshot(() => {
              keep();
              return { save: store.get(KEY), on: UI.mode !== 'title' && !G.ended && !G.dead ? 1 : 0 };
            });
          const back = (d) => {
            if (!d || !d.save || UI.mode !== 'title') return;
            store.set(KEY, d.save);
            if (d.on) {
              UI.cont();
              UI.go('pause');
            } else UI.toTitle();
          };
          if (h.ready) h.ready(back);
          else back(h.data);
        }
      } catch (_) {
        /* not hosted */
      }
    } catch (e) {
      console.error(e);
      $('load').style.display = 'none';
      $('err').textContent =
        String(e.message) === 'webgl2'
          ? 'この端末のブラウザは WebGL2 に対応していないため、遊べません。'
          : '起動に失敗しました: ' + e.message;
      $('err').style.display = 'flex';
    }
  };
  Z.boot = () => {
    requestAnimationFrame(frame);
    setTimeout(boot, 30);
  };
  Z.dbg = { store, layout, world, start };
  void damp;
})();
