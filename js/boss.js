'use strict';
// 火喰鳥 — the cassowary that swallowed the great lamp. Feet are planted with IK, the neck is a chain that chases a target.
(() => {
  const { clamp, lerp, angDiff, TAU, rnd, smooth, easeOut, easeIn, col, glow, half, hash, ball, RAMPS, PUP, Rig } = Z;
  const G = Z.G;
  const PL = Z.PLACES,
    AR = PL.arena;
  const CX = PL.greatLamp.x,
    CY = PL.greatLamp.y,
    FL = PL.greatLamp.z,
    NK = 9;

  Z.bossInit = (f) => {
    f.st = 'perch';
    f.feet = [0, 1].map((i) => ({
      x: f.x,
      y: f.y + (i ? 0.6 : -0.6),
      z: FL,
      t: 1,
      fx: f.x,
      fy: f.y,
      tx: f.x,
      ty: f.y,
    }));
    f.neck = Array.from({ length: NK }, (_, i) => ({ x: f.x, y: f.y, z: f.z + 2.4 + i * 0.3 }));
    f.bh = 2.25;
    f.head = null;
    f.belly = 0.5;
    f.ph2 = 0;
    f.last = [];
    f.rd = 0;
    f.beak = 0;
    f.lean = 0;
    f.wing = 0;
    f.guard = 0;
    f.dir = Math.PI;
    [f.x, f.y] = AR.rim.start;
    f.jump = 0;
    f.trail = 0;
    f.once = 1;
    f.bossStep = step;
    f.onHurt = onHurt;
    f.soft = softHead;
    f.pose = pose;
    G.boss = f;
  };
  G.startBoss = () => {
    const f = G.foes.find((q) => q.type === 'boss');
    if (!f) return;
    G.player.mask = 0;
    G.boss = f;
    f.st = 'intro';
    f.t = 0;
    f.x = AR.bird.x;
    f.y = AR.bird.y;
    f.z = FL;
    f.dir = 0.8;
    for (const q of f.feet) {
      q.x = f.x;
      q.y = f.y;
      q.t = 1;
    }
    G.camTo = AR.intro;
    G.sfx('bossIntro', f.x, f.y, f.z);
    G.play(
      3.1,
      (t) => {
        if (t > 1.1 && !f.scr) {
          f.scr = 1;
          G.sfx('bossScream', f.x, f.y, f.z);
          G.quake(6, 0.9);
          G.ring(f.x, f.y, f.z + 2.8, 7, 0xffc35e, 0.6, 3);
          G.bossName = { t: 0 };
        }
      },
      () => {
        G.camTo = null;
        f.set('stalk');
        f.alert = 1;
        f.cd = 0.5;
        f.wing = 0;
      },
    );
  };

  const onHurt = function (dmg, o) {
    this.belly = Math.min(1.6, this.belly + 0.25);
    this.lean = Math.min(1, this.lean + 0.15);
    if (o.plunge && this.st !== 'stag') {
      this.set('stag');
      this.stunL = 1.3;
    }
  };
  // its head: within reach after a peck, after a landing, and while it is dazed
  const softHead = function (q) {
    const h = this.neck[NK - 1];
    return h.z - FL < 1.7 &&
      this.jump < 0.5 &&
      Math.hypot(h.x - q.x, h.y - q.y) - 0.5 < Math.hypot(this.x - q.x, this.y - q.y) - this.r
      ? { x: h.x, y: h.y, z: FL + 0.4, r: 0.5 }
      : null;
  };
  const lineHit = (f, len, w, dmg, push, edge) => {
    const p = G.player,
      c = Math.cos(f.dir),
      s = Math.sin(f.dir),
      dx = p.x - f.x,
      dy = p.y - f.y,
      u = dx * c + dy * s,
      v = -dx * s + dy * c;
    if (
      u > -0.3 &&
      u < len + p.r &&
      Math.abs(v) < w + p.r &&
      Math.abs(p.z - f.z) < 1.4 &&
      G.geo.los(f.x, f.y, FL + 0.8, p.x, p.y, p.z + 0.7)
    )
      return p.hurt(dmg, f.dir, { push, edge, by: f });
    return false;
  };
  const arcHit = (f, r, h, dmg, push, edge) => {
    const p = G.player,
      d = Math.hypot(p.x - f.x, p.y - f.y),
      a = Math.atan2(p.y - f.y, p.x - f.x);
    if (
      d < r + p.r &&
      Math.abs(p.z - f.z) < 1.4 &&
      Math.abs(angDiff(f.dir, a)) < h &&
      G.geo.los(f.x, f.y, FL + 0.8, p.x, p.y, p.z + 0.7)
    )
      return p.hurt(dmg, a, { push, edge, by: f });
    return false;
  };
  // how far a flame gets in this direction before the dead lamp stops it
  const free = (x, y, a) => {
    let l = 0;
    while (l < 7 && !G.geo.solid3(x + Math.cos(a) * l, y + Math.sin(a) * l, FL + 0.6, FL + 1)) l += 0.4;
    return l;
  };
  // the dead lamp stands between the two: it stops flame, beak, claw and feathers. So he does not run into it either, he comes over it or round it
  // twice he can be lured into the stone, each time it hurts him less; after that he has learnt, and from afar too he comes over it (f.bump counts; in his rage he forgets half of it)
  const behind = (f) => {
    const p = G.player;
    return (
      !p.dead &&
      (f.bump > 1 || Math.hypot(p.x - CX, p.y - CY) < 5.5) &&
      !G.geo.los(f.x, f.y, FL + 0.8, p.x, p.y, FL + 0.7)
    );
  };
  const pickOver = (f) => {
    const o = [
      ['leap', 3],
      ['spit', 4],
      ['round', 3],
    ].filter((q) => q[0] !== f.last[0]);
    let r = rnd() * o.reduce((t, q) => t + q[1], 0);
    for (const q of o) {
      r -= q[1];
      if (r <= 0) {
        f.last = [q[0], f.last[0]];
        return q[0];
      }
    }
    return 'leap';
  };
  const pick = (f, d, back) => {
    const o = [];
    const add = (n, w) => {
      if (w > 0 && !(f.last[0] === n && f.last[1] === n)) o.push([n, f.last[0] === n ? w * 0.35 : w]);
    };
    if (back && d < 3.4) {
      add('spin', 5);
      add('leap', 2);
    } else {
      add('kick', d < 3 ? 5 : 0);
      add('peck', d < 5.2 ? 4 : 0);
      add('charge', d > 4.6 ? 4 : 1);
      add('leap', d > 3.6 ? 3 : 1);
      add('feather', d > 4 ? 3 : 0.6);
      if (f.ph2) add('breath', d < 7 ? 4.5 : 1.5);
    }
    let t = 0;
    for (const q of o) t += q[1];
    let r = rnd() * t;
    for (const q of o) {
      r -= q[1];
      if (r <= 0) {
        f.last = [q[0], f.last[0]];
        return q[0];
      }
    }
    return 'peck';
  };
  // 次の技を始める
  const go = (f, n) => {
    f.set(n);
    f.sub = 0;
    f.hitDone = 0;
    f.gl = 0;
    f.wt = 0;
    f.pk = 0;
    f.up = 0;
    f.jump = 0;
    f.leg = 0;
    f.wing = 0;
    f.run = 0;
    f.rg = 0;
    f.lampStun = 0;
  };
  const pause = (f, a, b) => (f.ph2 ? 0.15 + rnd(0.25) : a + rnd(b));
  const glint = (f) => {
    if (!f.gl) {
      f.gl = 1;
      G.sfx('glint', f.x, f.y, f.z);
      G.addFx({ k: 'glint', src: f, life: 0.18, up: 3.3 });
    }
  };

  // 状態ごとの動き。f.st の名前で選ぶ。s: この tick の相手までの距離 d・向き a・速さの倍率 sp
  const STATES = {
    // 縁の上から見ている。戦う前
    perch(f, s, dt) {
      const p = G.player;
      // watches from the rim long before you meet
      f.x = AR.rim.x;
      f.y = clamp(p.y - p.z + 17, AR.rim.y0, AR.rim.y1);
      f.dir = Math.PI;
      const near = p.x > AR.rimSeenFrom[0] && p.x < AR.rimSeenFrom[1];
      f.head = near
        ? [f.x - 2.2, f.y + Math.sin(G.time * 0.8) * 0.3, FL + 2.0 + Math.sin(G.time * 1.3) * 0.2]
        : [f.x - 0.6, f.y + Math.sin(G.time * 0.5), FL + 4.2];
    },
    // 戦いの始まりの場面
    intro(f, s, dt) {
      f.head =
        f.t < 1
          ? [f.x + 1.6, f.y + 1.5, FL + 0.9 + Math.sin(f.t * 5) * 0.15]
          : [f.x + 0.75 + Math.sin(f.t * 40) * 0.1, f.y + 0.5, FL + 4.7];
      if (f.t > 1) {
        f.beak = 1;
        f.belly = 1.6;
        f.wing = Math.min(1, (f.t - 1) * 6) * (f.t < 2.6 ? 1 : Math.max(0, 1 - (f.t - 2.6) * 3));
        if (f.t < 2.4 && G.frame % 3 === 0)
          G.part(
            f.x + 1.2,
            f.y + 0.9,
            FL + 5,
            rnd(4) - 1,
            rnd(4) - 1,
            2 + rnd(4),
            0.9,
            2,
            [0xffc35e, 0xec8a32, 0xfff2bf][((G.frame % 9) / 3) | 0],
            { g: -0.04, em: 1, floor: 0, sway: 5 },
          );
      }
      f.dir = 0.8;
    },
    // 間合いを取って歩き、次の技を選ぶ
    stalk(f, { d, a, sp }, dt) {
      const p = G.player;
      f.cd -= dt;
      const back = Math.abs(angDiff(f.dir, a)) > 1.9;
      f.turn(a, 3.1 * sp, dt);
      const want = 4.2,
        r = clamp((d - want) * 0.8, -1, 1);
      const sx = -Math.sin(a) * f.side,
        sy = Math.cos(a) * f.side;
      f.vx = Math.cos(a) * r + sx * 0.7;
      f.vy = Math.sin(a) * r + sy * 0.7;
      const q = Math.hypot(f.vx, f.vy) || 1;
      f.vx = (f.vx / q) * 3.1 * sp;
      f.vy = (f.vy / q) * 3.1 * sp;
      f.sideT -= dt;
      if (f.sideT <= 0) {
        f.sideT = 1.4 + rnd(1.6);
        f.side *= -1;
      }
      f.head = [
        f.x + Math.cos(f.dir) * 1.7 + Math.cos(a) * 0.4,
        f.y + Math.sin(f.dir) * 1.7 + Math.sin(a) * 0.4,
        f.z + 3.7 + Math.sin(G.time * 5) * 0.12,
      ];
      if (p.dead) return;
      if (f.cd <= 0) {
        const n = f.next || (behind(f) ? pickOver(f) : pick(f, d, back));
        f.next = null;
        go(f, n);
      }
    },
    // くちばしで続けて突く
    peck(f, { a }, dt) {
      const p = G.player;
      const N = f.ph2 ? 4 : 3,
        W = f.sub === 0 ? 0.56 : f.ph2 ? 0.34 : 0.42,
        H = 0.1,
        R = f.sub === N - 1 ? 1.0 : 0.16;
      const L = 4.6;
      if (f.t < W) {
        const u = f.t / W;
        if (u < 0.72) f.turn(a, 7, dt);
        if (W - f.t < 0.24) glint(f);
        f.head = [
          f.x + Math.cos(f.dir) * lerp(1.6, 0.2, easeOut(u)),
          f.y + Math.sin(f.dir) * lerp(1.6, 0.2, easeOut(u)),
          f.z + 3.9,
        ];
        f.beak = u;
        G.tele.push({
          k: 'line',
          x: f.x + Math.cos(f.dir) * 0.9,
          y: f.y + Math.sin(f.dir) * 0.9,
          z: f.z,
          dir: f.dir,
          len: L - 0.9,
          w: 0.5,
          u,
        });
      } else if (f.t < W + H) {
        const u = (f.t - W) / H;
        f.head = [
          f.x + Math.cos(f.dir) * lerp(0.6, L, u),
          f.y + Math.sin(f.dir) * lerp(0.6, L, u),
          f.z + lerp(3.2, 0.5, u),
        ];
        f.snap = 1;
        if (!f.hitDone && u > 0.3 && lineHit(f, L, 0.42, 25, 7)) f.hitDone = 1;
        if (!f.pk) {
          f.pk = 1;
          G.sfx('peck', f.x, f.y, f.z);
          G.quake(3, 0.2);
          G.burst(f.x + Math.cos(f.dir) * L, f.y + Math.sin(f.dir) * L, f.z + 0.1, 12, [0x8c87a4, 0xffc35e, 0xffffff], {
            sp: 5,
            up: 4,
            life: 0.4,
          });
        }
      } else if (f.t < W + H + R) {
        f.head = [f.x + Math.cos(f.dir) * L * 0.96, f.y + Math.sin(f.dir) * L * 0.96, f.z + 0.45];
        f.bhT = 1.9;
      } else {
        f.pk = 0;
        f.sub++;
        f.hitDone = 0;
        f.gl = 0;
        if (f.sub >= N || p.dead) {
          f.set('stalk');
          f.cd = pause(f, 0.5, 0.4);
        } else f.t = 0;
      }
    },
    // 前へ蹴る
    kick(f, { d, a, sp }, dt) {
      const p = G.player;
      const W = 0.56 / sp,
        H = 0.16,
        R = 0.5;
      const n = f.ph2 ? 2 : 1;
      if (f.t < W) {
        const u = f.t / W;
        if (u < 0.7) f.turn(a, 5, dt);
        if (W - f.t < 0.24) glint(f);
        f.leg = u * 0.6;
        f.bhT = 2.5;
        f.vx = -Math.cos(f.dir) * 0.7;
        f.vy = -Math.sin(f.dir) * 0.7;
        G.tele.push({ k: 'cone', x: f.x, y: f.y, z: f.z, dir: f.dir, half: 0.85, r: 3.7, u });
      } else if (f.t < W + H) {
        f.leg = 1.6;
        f.vx = Math.cos(f.dir) * 4;
        f.vy = Math.sin(f.dir) * 4;
        if (!f.pk) {
          f.pk = 1;
          G.sfx('golemSwing', f.x, f.y, f.z);
          G.quake(4, 0.2);
          G.addFx({ k: 'eslash', src: f, dir: f.dir, r: 3.6, half: 0.9, life: 0.2, sgn: 1 });
        }
        if (!f.hitDone && arcHit(f, 3.0, 0.9, 32, 13, 1)) f.hitDone = 1;
      } else if (f.t < W + H + R) {
        f.leg = Math.max(0, 1.6 - (f.t - W - H) * 5);
      } else {
        f.pk = 0;
        f.leg = 0;
        f.sub++;
        f.hitDone = 0;
        f.gl = 0;
        if (f.sub > n || (f.sub >= n && d > 3.4) || p.dead) {
          f.set('stalk');
          f.cd = pause(f, 0.45, 0.4);
        } else f.t = W * 0.35;
      }
    },
    // その場で回って周りを払う
    spin(f, { d, a, sp }, dt) {
      const p = G.player;
      const W = 0.58 / sp,
        H = 0.24,
        R = 0.55;
      if (f.t < W) {
        const u = f.t / W;
        if (W - f.t < 0.24) glint(f);
        f.bhT = 1.7;
        G.tele.push({ k: 'disc', x: f.x, y: f.y, z: f.z, r: 3.1, u });
      } else if (f.t < W + H) {
        f.dir += ((dt * TAU) / H) * 0.9;
        f.wing = 1;
        if (!f.pk) {
          f.pk = 1;
          G.sfx('golemSwing', f.x, f.y, f.z);
          G.quake(4, 0.3);
          G.addFx({ k: 'eslash', src: f, dir: f.dir, r: 3.2, half: 3.1, life: 0.28, sgn: 1 });
        }
        if (!f.hitDone && d < 3.1 + p.r && p.hurt(26, a, { push: 13, edge: 1, by: f })) f.hitDone = 1;
      } else if (f.t > W + H + R) {
        f.pk = 0;
        f.wing = 0;
        f.set('stalk');
        f.cd = pause(f, 0.4, 0.4);
      }
    },
    // 跳び上がり、上から落ちる
    leap(f, { d, a }, dt) {
      const p = G.player;
      const W = 0.5,
        U = 0.5,
        HANG = f.ph2 ? 0.45 : 0.6,
        D = 0.2,
        R = 0.85;
      if (f.t < W) {
        f.bhT = 1.3;
        f.turn(a, 5, dt);
        if (f.t > W * 0.5) glint(f);
      } else if (f.t < W + U) {
        const u = (f.t - W) / U;
        if (!f.up) {
          f.up = 1;
          G.sfx('leap', f.x, f.y, f.z);
          G.quake(4, 0.25);
          G.burst(f.x, f.y, FL, 20, [0x8c87a4, 0x6b6686], { sp: 6, up: 2, life: 0.6 });
          f.sx = f.x;
          f.sy = f.y;
        }
        f.jump = easeOut(u) * 10;
        f.x = lerp(f.sx, p.x, u * 0.55);
        f.y = lerp(f.sy, p.y, u * 0.55);
      } else if (f.t < W + U + HANG) {
        f.jump = 10;
        const u = (f.t - W - U) / HANG;
        if (u < 0.72) {
          const k = 1 - Math.exp(-9 * dt);
          f.x = lerp(f.x, clamp(p.x + p.vx * 0.1, AR.leapAim[0], AR.leapAim[1]), k);
          f.y = lerp(f.y, clamp(p.y + p.vy * 0.1, AR.leapAim[2], AR.leapAim[3]), k);
        }
        G.tele.push({ k: 'disc', x: f.x, y: f.y, z: FL, r: 2.3, u });
      } else if (f.t < W + U + HANG + D) {
        const u = (f.t - W - U - HANG) / D;
        f.jump = 10 * (1 - easeIn(u));
        G.tele.push({ k: 'disc', x: f.x, y: f.y, z: FL, r: 2.3, u: 1 });
      } else {
        if (!f.pk) {
          f.pk = 1;
          f.jump = 0;
          G.sfx('slam', f.x, f.y, FL);
          G.quake(9, 0.5);
          G.vib(60);
          for (const q of f.feet) {
            q.x = f.x;
            q.y = f.y;
            q.t = 1;
          }
          if (d < 2.3 + p.r && Math.abs(p.z - FL) < 1.5) p.hurt(40, a, { push: 13, edge: 1, by: f });
          G.waves.push({ x: f.x, y: f.y, z: FL, r: 1.2, v: 7.2, max: 9.5, dmg: 20 });
          G.burst(f.x, f.y, FL, 34, [0x8c87a4, 0x6b6686, 0xffc35e], { sp: 9, up: 5, life: 0.7, size: 2 });
          if (f.ph2)
            for (let i = 0; i < 5; i++) {
              const q = (i / 5) * TAU + rnd();
              G.fires.push({
                x: f.x + Math.cos(q) * 2.4,
                y: f.y + Math.sin(q) * 2.4,
                z: FL,
                r: 0.7,
                t: 0,
                life: 2.6,
              });
            }
        }
        f.bhT = 1.5;
        f.head = [f.x + Math.cos(f.dir) * 2.2, f.y + Math.sin(f.dir) * 2.2, FL + 1.2];
        if (f.t > W + U + HANG + D + R) {
          f.pk = 0;
          f.up = 0;
          f.set('stalk');
          f.cd = pause(f, 0.4, 0.4);
        }
      }
    },
    // まっすぐ走る。大灯にぶつかると長くひるむ
    charge(f, { d, a, sp }, dt) {
      const p = G.player;
      const W = 0.92 / sp;
      if (f.t < W) {
        const u = f.t / W;
        if (u < 0.75) f.turn(a, 6, dt);
        else {
          if (!f.gl && behind(f)) {
            f.last = ['leap', 'charge'];
            go(f, 'leap');
            return;
          }
          /* gone behind the lamp before he had made up his mind */ glint(f);
        }
        f.bhT = 1.7;
        f.head = [f.x + Math.cos(f.dir) * 2.1, f.y + Math.sin(f.dir) * 2.1, f.z + 1.7];
        f.vx = -Math.cos(f.dir) * 1.1;
        f.vy = -Math.sin(f.dir) * 1.1;
        if (G.frame % 9 === 0) {
          G.sfx('scrape', f.x, f.y, f.z);
          G.burst(f.x - Math.cos(f.dir), f.y - Math.sin(f.dir), f.z, 5, 0x8c87a4, {
            sp: 4,
            up: 2,
            dir: f.dir + Math.PI,
            life: 0.4,
          });
        }
        G.tele.push({ k: 'line', x: f.x, y: f.y, z: f.z, dir: f.dir, len: 17, w: 1.4, u });
      } else {
        const v = 13.5 * sp;
        f.vx = Math.cos(f.dir) * v;
        f.vy = Math.sin(f.dir) * v;
        f.run = 1;
        f.head = [f.x + Math.cos(f.dir) * 2.4, f.y + Math.sin(f.dir) * 2.4, f.z + 1.4];
        if (G.frame % 3 === 0) G.burst(f.x, f.y, f.z, 3, 0x8c87a4, { sp: 3, up: 2, life: 0.4 });
        if (f.ph2 && G.frame % 6 === 0) G.fires.push({ x: f.x, y: f.y, z: FL, r: 0.75, t: 0, life: 2.8 });
        if (!f.hitDone && d < 1.7 && p.hurt(34, a, { push: 14, edge: 1, by: f })) f.hitDone = 1;
      }
    },
    // 羽根を扇の形に飛ばす
    feather(f, { a, sp }, dt) {
      const W = 0.7 / sp;
      const n = f.ph2 ? 9 : 6;
      if (f.t < W) {
        const u = f.t / W;
        f.wing = u;
        if (u < 0.75) f.turn(a, 6, dt);
        if (W - f.t < 0.24) glint(f);
        for (let i = 0; i < n; i++) {
          const q = f.dir + (i - (n - 1) / 2) * 0.2;
          if (u > 0.3)
            G.tele.push({
              k: 'laser',
              x: f.x,
              y: f.y,
              z: f.z + 1.1,
              dir: q,
              s: -0.03,
              a: u * 0.5,
              hot: u > 0.75,
              len: 9,
            });
        }
      } else if (!f.pk) {
        f.pk = 1;
        G.sfx('feather', f.x, f.y, f.z);
        for (let i = 0; i < n; i++) {
          const q = f.dir + (i - (n - 1) / 2) * 0.2;
          G.shots.push({
            k: 'arrow',
            fe: 1,
            x: f.x + Math.cos(q) * 1.4,
            y: f.y + Math.sin(q) * 1.4,
            z: f.z + 1.0,
            vx: Math.cos(q) * 14,
            vy: Math.sin(q) * 14,
            vz: -0.4,
            r: 0.14,
            life: 1.5,
            dmg: 17,
            by: f,
            t: 0,
          });
        }
        f.wing = 0;
      } else if (f.t > W + 0.55) {
        f.pk = 0;
        f.set('stalk');
        f.cd = pause(f, 0.35, 0.5);
      }
    },
    // 火を吐きながら向きを変える
    breath(f, { a }, dt) {
      const W = 0.85,
        H = 1.7;
      if (f.t < W) {
        const u = f.t / W;
        f.turn(a - 0.9 * f.side, 6, dt);
        if (u > 0.75) glint(f);
        f.beak = u;
        f.belly = 1 + u;
        f.head = [f.x + Math.cos(f.dir) * 1.2, f.y + Math.sin(f.dir) * 1.2, f.z + 3.6];
        G.tele.push({ k: 'cone', x: f.x, y: f.y, z: f.z, dir: f.dir, half: 0.3, r: 6.6, u });
        G.tele.push({ k: 'cone', x: f.x, y: f.y, z: f.z, dir: f.dir + 0.9 * f.side, half: 1.2, r: 6.6, u: 0 });
      } else if (f.t < W + H) {
        f.beak = 1;
        f.belly = 1.6;
        f.dir += f.side * dt * 1.15;
        const hx = f.x + Math.cos(f.dir) * 2.1,
          hy = f.y + Math.sin(f.dir) * 2.1;
        f.head = [hx, hy, f.z + 2];
        if (G.frame % 5 === 0) G.sfx('flame', hx, hy, f.z);
        for (let i = 0; i < 4; i++) {
          const q = f.dir + (rnd() - 0.5) * 0.5,
            v = 10 + rnd() * 5;
          G.part(
            hx,
            hy,
            f.z + 1.7,
            Math.cos(q) * v,
            Math.sin(q) * v,
            -2.6 + rnd() * 1.5,
            Math.min(0.5 + rnd() * 0.2, (free(hx, hy, q) / v) * 1.2 + 0.03),
            2 + ((rnd() * 3) | 0),
            0xffd890,
            { g: 0, em: 1, drag: 1.1, kind: 'fire' },
          );
        }
        f.brT = (f.brT || 0) - dt;
        if (f.brT <= 0 && arcHit(f, 6.5, 0.34, 15, 5)) f.brT = 0.5;
        if (G.frame % 13 === 0) {
          const r = 2.6 + rnd() * 3.6;
          if (r < 1.7 + free(hx, hy, f.dir))
            G.fires.push({
              x: f.x + Math.cos(f.dir) * r,
              y: f.y + Math.sin(f.dir) * r,
              z: FL,
              r: 0.7,
              t: 0,
              life: 2.4,
            });
        }
      } else if (f.t > W + H + 0.7) {
        f.set('stalk');
        f.cd = pause(f, 0.4, 0.4);
      }
    },
    // 火の玉を投げる
    spit(f, { a, sp }, dt) {
      const p = G.player;
      const W = 0.62 / sp,
        N = f.ph2 ? 5 : 3,
        g = 0.19,
        T = 0.92,
        hx = f.x + Math.cos(f.dir) * 1.1,
        hy = f.y + Math.sin(f.dir) * 1.1;
      f.bhT = 2.5;
      if (f.t < W) {
        const u = f.t / W;
        f.turn(a, 6, dt);
        if (W - f.t < 0.24) glint(f);
        f.beak = u;
        f.belly = 1 + u;
        f.head = [hx, hy, f.z + lerp(3.7, 5.3, easeOut(u))];
      } else if (f.sub < N) {
        f.beak = 1;
        f.belly = 1.6;
        f.head = [hx, hy, f.z + 5.3];
        if (f.t > W + f.sub * g) {
          const q = rnd() * TAU,
            r = f.sub ? 1.1 + rnd(1.1) : 0;
          let tx = clamp(p.x + p.vx * 0.4 + Math.cos(q) * r, AR.spitAim[0], AR.spitAim[1]),
            ty = clamp(p.y + p.vy * 0.4 + Math.sin(q) * r, AR.spitAim[2], AR.spitAim[3]);
          const l = Math.hypot(tx - CX, ty - CY);
          if (l < 2.5) {
            tx = CX + ((tx - CX) / (l || 1)) * 2.5;
            ty = CY + ((ty - CY) / (l || 1)) * 2.5;
          }
          const z0 = f.z + 5;
          G.shots.push({
            k: 'pot',
            fire: 1,
            x: hx,
            y: hy,
            z: z0,
            vx: (tx - hx) / T,
            vy: (ty - hy) / T,
            vz: (FL - z0 + 15 * T * T) / T,
            r: 0.22,
            life: 3,
            dmg: 20,
            by: f,
            t: 0,
            tx,
            ty,
            tz: FL,
            T,
          });
          G.sfx('flame', hx, hy, f.z);
          G.sfx('throw', hx, hy, f.z);
          G.burst(hx, hy, f.z + 5, 8, [0xffc35e, 0xec8a32, 0xfff2bf], { sp: 4, up: 4, life: 0.5, em: 1 });
          f.sub++;
        }
      } else if (f.t > W + N * g + 0.7) {
        f.set('stalk');
        f.cd = pause(f, 0.35, 0.4);
      }
    },
    // 大灯の陰に隠れた相手へ回り込む
    round(f, { d, sp }, dt) {
      const p = G.player;
      const q = Math.atan2(f.y - CY, f.x - CX),
        l = Math.hypot(f.x - CX, f.y - CY),
        v = 7.8 * sp;
      f.rd ||= angDiff(q, Math.atan2(p.y - CY, p.x - CX)) >= 0 ? 1 : -1;
      const k = clamp((4.3 - l) * 0.8, -1, 1),
        hid = behind(f);
      f.vx = (-Math.sin(q) * f.rd + Math.cos(q) * k) * v;
      f.vy = (Math.cos(q) * f.rd + Math.sin(q) * k) * v;
      f.turn(Math.atan2(f.vy, f.vx), 9, dt);
      f.bhT = 1.9;
      f.head = [f.x + Math.cos(f.dir) * 2.3, f.y + Math.sin(f.dir) * 2.3, f.z + 2];
      if (f.t > 0.25 && !hid) {
        f.rd = 0;
        go(f, d < 3 ? 'kick' : 'peck');
      } else if (f.t > 1.5) {
        f.rd = 0;
        go(f, 'leap');
      }
    },
    // 体力が減って怒る
    rage(f, s, dt) {
      f.head = [f.x + Math.sin(f.t * 40) * 0.12, f.y + 0.4, f.z + 5];
      f.beak = 1;
      f.belly = 1.6;
      f.wing = 1;
      if (G.frame % 2 === 0)
        G.burst(f.x, f.y, f.z + 2, 3, [0xffc35e, 0xec8a32, 0xfff2bf], { sp: 6, up: 6, life: 0.8, em: 1, g: -0.05 });
      if (f.t > 1.3 && !f.rg) {
        f.rg = 1;
        G.waves.push({ x: f.x, y: f.y, z: FL, r: 1, v: 7, max: 8, dmg: 16 });
        G.quake(6, 0.4);
        G.sfx('slam', f.x, f.y, FL);
      }
      if (f.t > 1.9) {
        f.wing = 0;
        f.set('stalk');
        f.cd = 0.2;
      }
    },
    // ひるんでいる
    stag(f, s, dt) {
      f.bhT = f.lampStun ? 0.85 : 1.15;
      if (f.lampStun) f.belly = 1.5 + Math.sin(f.t * 9) * 0.15;
      f.head = [f.x + Math.cos(f.dir) * 2.3 + Math.sin(f.t * 6) * 0.2, f.y + Math.sin(f.dir) * 2.3, f.z + 0.7];
      if (G.frame % 10 === 0)
        G.addFx({
          k: 'star',
          x: f.x + Math.cos(f.dir) * 1.8 + rnd(1) - 0.5,
          y: f.y + Math.sin(f.dir) * 1.8,
          z: f.z + 2 + rnd(0.6),
          c: 0xffc35e,
          r: 5,
          life: 0.25,
        });
      if (f.t > (f.stunL || 2)) {
        f.lampStun = 0;
        f.set('stalk');
        f.cd = 0.1;
      }
    },
  };

  // 走っていて壁か大灯にぶつかる
  const crash = (f) => {
    f.run = 0;
    const lamp = Math.hypot(f.x - CX, f.y - CY) < 3.6;
    G.sfx(lamp ? 'bell' : 'slam', f.x, f.y, f.z);
    G.quake(lamp ? 11 : 6, 0.6);
    G.burst(f.x + Math.cos(f.dir) * 1.2, f.y + Math.sin(f.dir) * 1.2, f.z + 1, 30, [0x8c87a4, 0xffffff, 0xffc35e], {
      sp: 8,
      up: 5,
      life: 0.7,
      size: 2,
    });
    f.set('stag');
    if (lamp) f.bump = (f.bump || 0) + 1;
    f.stunL = lamp ? [3.4, 2.7, 1.8][Math.min(2, f.bump - 1)] : 0.9;
    f.hitDone = 0;
    f.lampStun = lamp ? 1 : 0;
    if (lamp) {
      f.x -= Math.cos(f.dir) * 0.8;
      f.y -= Math.sin(f.dir) * 0.8;
      G.freeze(0.12);
      G.stats.bait = (G.stats.bait || 0) + 1;
    }
  };

  // 歩いて壁に当たる。走っている時に当たるとひるむ
  const walk = (f, dt) => {
    if (f.st !== 'perch' && f.st !== 'intro' && !(f.st === 'leap' && f.jump > 0.5)) {
      const e = { x: f.x, y: f.y, z: FL, r: f.r, h: 3, vx: f.vx, vy: f.vy, vz: 0, air: 0, guard: 0, float: 1 };
      const n = Math.ceil((Math.hypot(f.vx, f.vy) * dt) / 0.3) || 1;
      let wall = 0;
      for (let i = 0; i < n; i++) {
        e.x += (f.vx * dt) / n;
        e.y += (f.vy * dt) / n;
        if (G.geo.collide(e)) wall = 1;
      }
      const cx = clamp(e.x, AR.walk[0], AR.walk[1]),
        cy = clamp(e.y, AR.walk[2], AR.walk[3]);
      if (cx !== e.x || cy !== e.y) wall = 1;
      f.x = cx;
      f.y = cy;
      if (f.st === 'charge' && f.run && wall) {
        crash(f);
      }
    }
  };

  // 跳んでいる間も、場の外と大灯の上には出ない
  const keepInRing = (f) => {
    if (f.st === 'leap' && f.up) {
      f.x = clamp(f.x, AR.leap[0], AR.leap[1]);
      f.y = clamp(f.y, AR.leap[2], AR.leap[3]);
      const q = Math.hypot(f.x - CX, f.y - CY);
      if (q < 2.7) {
        f.x = CX + ((f.x - CX) / (q || 1)) * 2.7;
        f.y = CY + ((f.y - CY) / (q || 1)) * 2.7;
      }
    } else if (f.st !== 'leap') f.jump = 0;
  };

  const step = function (dt) {
    const p = G.player,
      f = this,
      dx = p.x - f.x,
      dy = p.y - f.y,
      d = Math.hypot(dx, dy) || 0.01,
      a = Math.atan2(dy, dx),
      sp = f.ph2 ? 1.22 : 1;
    f.lean *= Math.exp(-4 * dt);
    f.belly = lerp(f.belly, f.ph2 ? 1 : 0.62, 1 - Math.exp(-3 * dt));
    f.head = null;
    f.vx = f.vy = 0;
    f.beak = Math.max(0, f.beak - dt * 3);
    f.bhT = 2.25;
    f.lit = 1;
    if (
      !f.ph2 &&
      f.hp < f.hpMax * 0.55 &&
      !['perch', 'intro', 'leap', 'stag'].includes(f.st) &&
      !(f.st === 'charge' && f.run)
    ) {
      f.ph2 = 1;
      f.bump = Math.min(f.bump || 0, 1);
      f.next = 'breath';
      go(f, 'rage');
      G.sfx('bossScream', f.x, f.y, f.z);
      G.quake(8, 1);
      f.free();
    }
    STATES[f.st]?.(f, { d, a, sp }, dt);
    if (f.kn > 0) f.kn -= dt;
    f.bh = lerp(f.bh, f.bhT, 1 - Math.exp(-10 * dt));
    walk(f, dt);
    keepInRing(f);
    f.z = FL + f.jump;
    legs(f, dt);
    neck(f, dt);
  };
  const legs = (f, dt) => {
    const c = Math.cos(f.dir),
      s = Math.sin(f.dir),
      v = Math.hypot(f.vx, f.vy);
    f.feet.forEach((q, i) => {
      const sd = i ? 0.62 : -0.62;
      const hx = f.x - s * sd + f.vx * 0.16,
        hy = f.y + c * sd + f.vy * 0.16;
      if (f.jump > 0.3) {
        q.x = f.x - s * sd * 0.7 - c * 0.4;
        q.y = f.y + c * sd * 0.7 - s * 0.4;
        q.z = f.z + 0.55;
        q.t = 1;
        return;
      }
      if (f.leg && i === 1) {
        q.x = f.x + c * (f.leg * 1.9) - s * sd * 0.5;
        q.y = f.y + s * (f.leg * 1.9) + c * sd * 0.5;
        q.z = FL + Math.min(1.5, f.leg * 1.3);
        q.t = 1;
        return;
      }
      const o = f.feet[1 - i];
      const dd = Math.hypot(hx - q.x, hy - q.y);
      if (q.t >= 1 && dd > (v > 8 ? 0.9 : 0.55) && o.t > 0.5) {
        q.t = 0;
        q.fx = q.x;
        q.fy = q.y;
      }
      if (q.t < 1) {
        q.t = Math.min(1, q.t + dt * (v > 8 ? 9 : 5.2));
        const u = smooth(0, 1, q.t);
        q.x = lerp(q.fx, hx, u);
        q.y = lerp(q.fy, hy, u);
        q.z = FL + Math.sin(u * Math.PI) * 0.7;
        if (q.t >= 1) {
          G.sfx('stomp', q.x, q.y, FL);
          G.quake(v > 8 ? 2.4 : 1.1, 0.1);
          G.burst(q.x, q.y, FL, 4, 0x8c87a4, { sp: 2, up: 1, life: 0.3 });
        }
      } else q.z = FL;
    });
  };
  const neck = (f, dt) => {
    const c = Math.cos(f.dir),
      s = Math.sin(f.dir),
      N = f.neck,
      bx = f.x + c * 0.95,
      by = f.y + s * 0.95,
      bz = f.z + f.bh + 0.45;
    const h = f.head || [f.x + c * 1.8, f.y + s * 1.8, f.z + 3.9];
    const e = N[NK - 1],
      k = f.snap ? 1 : 1 - Math.exp(-(f.st === 'charge' ? 16 : 11) * dt);
    f.snap = 0;
    e.x = lerp(e.x, h[0], k);
    e.y = lerp(e.y, h[1], k);
    e.z = lerp(e.z, h[2], k); // bezier from chest to head, bowed upwards
    const mx = (bx + e.x) / 2 - c * 0.5,
      my = (by + e.y) / 2 - s * 0.5,
      mz = Math.max(bz, e.z) + 0.55;
    for (let i = 0; i < NK - 1; i++) {
      const t = i / (NK - 1),
        a = (1 - t) * (1 - t),
        b = 2 * t * (1 - t),
        d = t * t;
      N[i].x = bx * a + mx * b + e.x * d;
      N[i].y = by * a + my * b + e.y * d;
      N[i].z = bz * a + mz * b + e.z * d;
    }
  };
  const pose = (f) => {
    const r = (x, y, z) => [(x - f.x) * 16, (y - f.y - (z - f.z)) * 16, y - f.y + (z - f.z) * 0.6];
    return {
      dir: f.dir,
      bh: f.bh * 16,
      feet: f.feet.map((q) => r(q.x, q.y, q.z)),
      neck: f.neck.map((q, i) =>
        r(
          q.x,
          q.y,
          q.z +
            (i / 8) ** 1.5 *
              1.25 *
              clamp((Math.sin(f.dir) - 0.35) * 1.8, 0, 1) *
              smooth(1.6, 3, f.neck[NK - 1].z - f.z),
        ),
      ),
      belly: f.belly,
      beak: f.beak,
      wing: f.wing,
      time: G.time,
      vx: f.vx,
      vy: f.vy,
      ph2: f.ph2,
      stag: f.st === 'stag',
      leg: f.leg,
    };
  };

  // shock rings that must be dashed through
  G.waves = [];
  G.stepWaves = (dt) => {
    const p = G.player;
    for (const w of G.waves) {
      w.r += w.v * dt;
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      if (
        !w.done &&
        Math.abs(d - w.r) < 0.34 &&
        Math.abs(p.z - w.z) < 0.7 &&
        G.geo.los(w.x, w.y, w.z + 0.5, p.x, p.y, p.z + 0.5)
      ) {
        if (p.hurt(w.dmg, Math.atan2(p.y - w.y, p.x - w.x), { push: 7 })) w.done = 1;
      }
    }
    G.waves = G.waves.filter((w) => w.r < w.max);
  };
  const st0 = G.stepFoes;
  G.stepFoes = (dt) => {
    st0(dt);
    G.stepWaves(dt);
    const b = G.boss;
    if (b && b.dead && !G.flags.bossDead && b.deadT > 0.02) bossDown(b);
  };
  const bossDown = (b) => {
    G.flag('bossDead');
    G.bossOn = 0;
    G.waves = [];
    G.fires = [];
    G.shots = [];
    G.freeze(0.35);
    G.slow = 2.2;
    G.quake(12, 1.2);
    G.sfx('bossDie', b.x, b.y, b.z);
    G.bossWin = { t: 0 };
    G.orb = { x: b.x, y: b.y, z: b.z + 2, t: 0 };
    G.ob.fog.sp.ghost = 1;
    G.navBlock(G.ob.fog, 0);
    for (let i = 0; i < 5; i++)
      G.after(0.25 + i * 0.28, () => {
        G.burst(b.x + rnd(2) - 1, b.y + rnd(2) - 1, FL + 1 + rnd(1.5), 26, [0x2a2150, 0x3f3474, 0xffc35e, 0xfff2bf], {
          sp: 7,
          up: 7,
          life: 1.4,
          size: 2,
          sway: 6,
          g: 0.3,
        });
        G.quake(5, 0.3);
      });
    G.save();
  };

  // ------------------------------------------------------------------ drawing
  const F = [0x0e0a1e, 0x1a1336, 0x2a2054, 0x41357c, 0x7264bc].map((h) => col(h)),
    NKC = [0x1a1a58, 0x2b36a4, 0x4866ea, 0x7fa4ff, 0xcfe0ff].map((h) => col(h)),
    LG = [0x221c38, 0x3d3458, 0x5d527c, 0x857aa4, 0xb4abc8].map((h) => col(h)),
    BN = RAMPS.Bn.map((h) => col(h)),
    BZ = [0x3a2430, 0x7a5344, 0xb58658, 0xe8c488].map((h) => col(h));
  const drawLegs = (p, s, R, c, sn, H, L) => {
    // legs: hip, backwards ankle, foot with toes
    s.feet.forEach((f, i) => {
      const sd = i ? 8 : -8,
        hip = R.pt(-1, sd, H - 3),
        ft = f;
      const dx = ft[0] - hip[0],
        dy = ft[1] - hip[1],
        d = Math.hypot(dx, dy),
        LEN = 25,
        bend = Math.sqrt(Math.max(0, LEN * LEN - (d * d) / 4));
      const mx = (hip[0] + ft[0]) / 2 - c * bend * 0.75,
        my = (hip[1] + ft[1]) / 2 - sn * bend * 0.35 - Math.abs(c) * 2;
      const dep = ft[2] * 16 * 0.06 + (i ? c : -c) * 3 + sn * 2;
      L.push([
        dep - 6,
        () => {
          p.line(hip[0], hip[1], mx, my, LG[1], 6);
          p.line(hip[0] - 1, hip[1], mx - 1, my, LG[2], 3);
          p.line(mx, my, ft[0], ft[1] - 1, LG[2], 4);
          p.line(mx - 1, my, ft[0] - 1, ft[1] - 1, LG[3], 1);
          p.disc(mx, my, 3, 3, LG[3]);
          for (const t of [-0.6, 0, 0.6]) {
            const a = s.dir + t,
              tx = ft[0] + Math.cos(a) * 9,
              ty = ft[1] + Math.sin(a) * 7;
            p.line(ft[0], ft[1], tx, ty, LG[2], 3);
            p.line(tx, ty, tx + Math.cos(a) * 2, ty + Math.sin(a) * 2, BN[3], 2);
          }
          p.line(ft[0], ft[1], ft[0] - c * 5, ft[1] - sn * 4, LG[1], 2);
        },
      ]);
    });
  };

  const drawBelly = (p, s, R, c, sn, H, br) => {
    // the swallowed flame: it burns behind the breast feathers and grows with anger
    R.add(R.pt(12, 0, H + 2)[2] + 9, () => {
      const vis = clamp((sn + 0.8) / 0.5, 0, 1);
      if (vis < 0.05) return;
      const q = R.pt(14.5, 0, H - 1 + br),
        b = Math.min(1.35, s.belly),
        fl = 1 + Math.sin(s.time * 13) * 0.05 + Math.sin(s.time * 7.3) * 0.05,
        r = (6.2 + 4.2 * b) * vis * fl,
        x = q[0] - c * 1.5,
        y = q[1] + 1;
      p.disc(x, y, r, r * 0.95, half(RAMPS.Am[0]));
      p.disc(x, y + 0.5, r * 0.8, r * 0.76, glow(RAMPS.Am[1]));
      p.disc(x, y + 1, r * 0.56, r * 0.54, glow(RAMPS.Am[2]));
      if (b > 0.6) p.disc(x, y + 1.4, r * 0.3, r * 0.28, glow(RAMPS.Am[3]));
      for (let i = -2; i <= 2; i++) {
        const w = Math.sin(s.time * 5 + i * 1.7) * 0.9;
        p.line(x + i * r * 0.44, y - r * 0.95, x + i * r * 0.36 + w - c * 2, y + r * 0.55 + (i & 1) * 2, F[1], 1);
        p.set(x + i * r * 0.36 + w - c * 2, y + r * 0.55 + (i & 1) * 2, F[3]);
      }
    });
  };

  const drawFeathers = (p, s, R, H, L, w, fk) => {
    // hair-like feathers
    for (let i = 0; i < 46; i++) {
      const h1 = hash(i, 1),
        h2 = hash(i, 2),
        f = (-26 + h1 * 38) * fk,
        r = (h2 - 0.5) * 30,
        u = H + 4 + (1 - Math.abs(h2 - 0.5) * 2) * 10;
      const len = 9 + hash(i, 3) * 11 + s.wing * 8;
      const A = R.pt(f, r, u),
        out = Math.sign(r || 1) * (3 + s.wing * 12),
        B = R.pt(f - 5 - w * 10 + Math.sin(s.time * 6 + i) * 1.2, r + out, u - len + s.wing * 14);
      L.push([
        (A[2] + B[2]) / 2 + 3,
        () => {
          const k = h2 < 0.3 ? 2 : h2 < 0.6 ? 1 : 3;
          p.line(A[0], A[1], B[0], B[1], F[k], 2);
          p.set(B[0], B[1], F[4]);
        },
      ]);
    }
  };

  const drawHarness = (p, s, R, H, fk) => {
    // bronze harness and broken chain
    R.add(R.pt(8, 0, H + 12)[2] + 14, () => {
      for (let t = -1; t <= 1; t += 0.06) {
        const q = R.pt((9 + (1 - t * t) * 2) * fk, t * 12, H + 3 + Math.sqrt(1 - t * t) * 13);
        p.rect(q[0] - 1, q[1] - 1, 3, 3, BZ[2]);
        p.set(q[0] - 1, q[1] - 1, BZ[3]);
        p.set(q[0] + 1, q[1] + 1, BZ[1]);
      }
      const q = R.pt(12, 5, H - 1);
      for (let i = 0; i < 6; i++) p.set(q[0] + Math.sin(s.time * 4 + i * 0.5) * i * 0.5, q[1] + i * 2, BZ[3]);
    });
  };

  const drawNeck = (p, s, c, sn, L) => {
    // neck
    s.neck.forEach((q, i) => {
      const t = i / (NK - 1),
        r = lerp(7.4, 4.2, t),
        o = s.neck[i - 1];
      if (o) {
        const n = Math.floor(Math.hypot(q[0] - o[0], q[1] - o[1]) / (r * 0.7));
        for (let j = 1; j <= n; j++) {
          const v = j / (n + 1);
          L.push([
            lerp(o[2], q[2], v) * 16 * 0.1 + 9 + i,
            () => ball(p, lerp(o[0], q[0], v), lerp(o[1], q[1], v), r - 0.4, i < 2 ? F : NKC),
          ]);
        }
      }
      L.push([
        q[2] * 16 * 0.1 + 10 + i,
        () => {
          ball(p, q[0], q[1], r, i < 2 ? F : NKC);
          if (i > 2 && i < 7 && sn > -0.3) p.rect(q[0] + c * r * 0.5 - 1, q[1] + 2, 2, 5, col(0xc02454));
          if (i % 2 && i > 1) p.hl(q[0] - 2, q[1] - r * 0.4, 3, NKC[4]);
        },
      ]);
    });
  };

  const drawHead = (p, s, c, sn, L, hs) => {
    // head: casque, beak, eyes
    const e = s.neck[NK - 1],
      pr = s.neck[NK - 2];

    const hx = e[0] + c * 4,
      hy = e[1] + sn * 3;
    const down = clamp((e[1] - pr[1]) / 8, -1, 1.4);
    L.push([
      e[2] * 16 * 0.1 + 40,
      () => {
        ball(p, e[0], e[1], 5.6 * hs, NKC);
        const bl = 13,
          op = s.beak * 4;
        const tx = hx + c * bl,
          ty = hy + sn * bl * 0.8 + down * 5 + 1;
        p.line(hx, hy - 1, tx, ty - op * 0.3, col(0x2a2038), 4);
        p.line(hx, hy - 2, tx, ty - 1 - op * 0.3, col(0x5a4a68), 2);
        p.line(hx, hy + 2, tx - c * 3, ty + op, col(0x2a2038), 3);
        if (s.beak > 0.2) {
          p.line(hx, hy + 1, tx - c * 3, ty + op * 0.4, glow(RAMPS.Am[2]), 2);
          p.set(tx - c * 4, ty + op * 0.4, glow(RAMPS.Am[3]));
        }
        const kh = 14 * hs,
          kw = 5 * hs;
        p.poly(
          [e[0] - kw, e[1] - 3, e[0] + kw, e[1] - 3, e[0] + 3 - c * 3, e[1] - kh - 1, e[0] - 2 - c * 5, e[1] - kh],
          BN[2],
        );
        p.poly([e[0] - kw, e[1] - 3, e[0], e[1] - 3, e[0] - c * 4, e[1] - kh, e[0] - 2 - c * 5, e[1] - kh], BN[3]);
        p.line(e[0] - 2 - c * 5, e[1] - kh, e[0] + 3 - c * 3, e[1] - kh - 1, BN[4]);
        if (sn > 0.3) p.vl(e[0], e[1] - kh + 2, kh - 6, BN[4]);
        const eye = s.stag ? col(0xffffff) : glow(RAMPS.Mg[2]);
        if (sn > -0.7) {
          if (Math.abs(c) > 0.75) {
            p.rect(e[0] + c * 2 - 1, e[1] - 1, 3, 2, eye);
          } else {
            const eo = Math.round(3.4 * hs);
            p.rect(e[0] - eo - 1, e[1] - 1, 3, 2, eye);
            p.rect(e[0] + eo - 1, e[1] - 1, 3, 2, eye);
          }
        }
      },
    ]);
  };

  PUP.boss = (p, s) => {
    const R = new Rig(p, s.dir),
      c = R.c,
      sn = R.s,
      H = s.bh,
      L = R.L;
    const w = Math.min(1, Math.hypot(s.vx, s.vy) / 8),
      fk = lerp(0.6, 1, Math.min(1, Math.abs(c) * 1.3)),
      hs = 1 + 0.32 * clamp((sn - 0.35) * 1.8, 0, 1); // seen from the front the body is shortened and the head comes closer
    drawLegs(p, s, R, c, sn, H, L);
    // body: overlapping balls from tail to breast
    const st = s.stag ? 2 : 0,
      br = Math.sin(s.time * 3) * 0.6;
    const body = [
      [-23, 6, 8],
      [-16, 4, 12],
      [-7, 2, 15.5],
      [3, 1, 16],
      [12, 2, 13],
    ];
    for (const [f, u, r] of body) R.ball(f * fk, 0, H + u - st + br, r, F, 0);
    drawBelly(p, s, R, c, sn, H, br);
    drawFeathers(p, s, R, H, L, w, fk);
    drawHarness(p, s, R, H, fk);
    drawNeck(p, s, c, sn, L);
    drawHead(p, s, c, sn, L, hs);
    R.draw();
  };
})();
