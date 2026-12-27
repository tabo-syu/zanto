// 主人公の絵と、足もとの印
import { clamp, TAU, lerp, damp, sat, easeOut, smooth } from '../../math/numbers';
import { PUP, OUTC } from '../art/characters';
import { G } from '../../rules/game_state';
import { groundAt, fallDamage, isInMud } from '../../rules/physics';
import { PC } from '../../rules/player/player_config';
import { V, own } from './view_state';
import { addParticle } from './particles';
import { L, AMB, MAG } from './lights';
import { glowAt, skyAt } from './brushes';
import type { Sprite } from '../webgl/renderer';
import type { Player } from '../../rules/player/player';
import type { Vec3, Vec2 } from '../../math/vector';

// 足もとの影。落ちている間は、着く所と痛みの色も
const playerShadow = (p: Player, x: number, y: number, z: number) => {
  if (p.act !== 'climb') {
    const g = p.air || p.float ? groundAt(x, y, z, 0.3) : z;
    if (g > -30) {
      const h = z - g;
      V.g.fx(
        1,
        x,
        y + 0.05,
        g + 0.03,
        10 - Math.min(4, h * 0.5),
        5.6 - Math.min(2, h * 0.3),
        8,
        3,
        20,
        170 - Math.min(70, h * 9),
        0,
        0,
        0,
        0,
        1,
        1.3,
        0,
      );
      if (p.air && p.aimed > 0 && p.cap)
        V.g.fx(3, p.cap.x, p.cap.y, p.cap.z + 2, 17, 17, 140, 245, 240, 170, 12, 1.4, 0, 0, 1, 40, 0.5);
      else if (p.air && h > 1) {
        const loss = fallDamage((p.fz ?? z) - g, x, y, g),
          k: Vec3 = loss >= p.hp ? [255, 50, 100] : loss > 0 ? [255, 190, 90] : [140, 245, 240];
        V.g.fx(3, x, y, g + 0.04, 15, 15, ...k, 170, 11, 1.3, 0, 0, 1, 1.5, 0.5);
      }
    }
  }
};

// 足もとの輪に出る持久力
const playerBreath = (p: Player, x: number, y: number, z: number) => {
  if (p.act === 'charge') {
    const q = p.chg,
      k = clamp(p.st / p.stMax, 0.02, 1),
      low = k < 0.34 && (G.frame >> 3) & 1;
    V.g.fx(
      2,
      x,
      y + 0.04,
      z + 0.05,
      16,
      16,
      low ? 255 : k < 0.34 ? 255 : 130,
      low ? 230 : k < 0.34 ? 90 : 230,
      low ? 230 : k < 0.34 ? 130 : 200,
      235,
      -Math.PI / 2 + TAU * k,
      TAU * k - 0.01,
      0,
      0.78,
      1,
      1.5,
      0.15,
    );
    /* the breath that is left runs out round his feet */ V.g.fx(
      3,
      x,
      y + 0.04,
      z + 0.05,
      30,
      30,
      q >= 1 ? 255 : 120,
      q >= 1 ? 196 : 240,
      q >= 1 ? 96 : 240,
      210,
      lerp(26, 9, q),
      1.6 + q,
      0,
      0,
      1,
      1.5,
      0.4,
    );
  }
  const D1 = PC.dashC;
  if (!p.dead && p.st >= D1 && p.st < D1 * 2 && !p.calm) {
    const q = clamp((p.st - D1) / D1, 0.05, 1);
    V.g.fx(
      2,
      x,
      y + 0.04,
      z + 0.05,
      13,
      13,
      130,
      230,
      200,
      230,
      Math.PI / 2 + Math.PI * q,
      TAU * q - 0.01,
      0,
      0.72,
      1,
      1.5,
      0.1,
    );
  }
  if (!p.dead && p.st <= 0 && G.frame % 22 === 0)
    for (let i = 0; i < 3; i++)
      addParticle(
        x + Math.cos(p.dir) * 0.3 + (i - 1) * 0.08,
        y + 0.1,
        z + 0.95,
        Math.cos(p.dir) * 1.1 + (i - 1) * 0.2,
        0.1,
        0.35,
        0.7,
        2,
        0xd9e6ee,
        { g: -0.1, drag: 2.4, floor: 0 },
      ); // the second dodge runs out as a ring that closes in front of the feet; with less than one left the bar of src/view/ui/play_display.ts takes over; out of breath: puffs
};

// 縁に立った時、下のどこへ落ちるか
const edgeMark = (p: Player) => {
  const over = p.edge || p.look;
  if (over && !p.dead && (over.h > 0.7 || over.wet)) {
    const e = over,
      dim = p.edge ? 1 : 0.62;
    const hurt = e.loss > 0,
      dead = e.dead && !e.veil;
    const k: Vec3 = e.veil ? [152, 144, 190] : dead ? [255, 50, 100] : hurt ? [255, 190, 90] : [140, 245, 240];
    if (e.cap && !e.veil) {
      const u = G.time * (p.edge ? 7 : 3.2);
      V.g.fx(
        3,
        e.x,
        e.y,
        e.z + 0.05,
        20,
        20,
        236,
        255,
        252,
        255 * (p.edge ? 1 : 0.86),
        12.5 + Math.sin(u) * 1.6,
        2.6,
        6,
        G.time * 0.45,
        1,
        40,
        0.9,
      );
      V.g.fx(3, e.x, e.y, e.z + 0.05, 8, 8, 236, 255, 252, 235, 4.4 - Math.sin(u) * 0.8, 1.8, 0, 0, 1, 40, 0.9);
    } /* on a shining cap a thin ring drowns */ else if (e.z > -25 && !e.veil) {
      V.g.fx(
        3,
        e.x,
        e.y,
        e.z + 0.05,
        16,
        16,
        ...k,
        210 * dim,
        9 + Math.sin(G.time * (p.edge ? 8 : 3)),
        1.6,
        8,
        G.time * 0.5,
        1,
        e.cap ? 40 : 1.6,
        0.5,
      );
      V.g.fx(1, e.x, e.y, e.z + 0.05, 12, 12, ...k, 110 * dim, 0, 0, 0, 0, 1, e.cap ? 39 : 1.5, 1);
    }
    V.edgeUI = {
      x: p.x + e.nx * 0.75,
      y: p.y + e.ny * 0.75,
      z: p.z + 0.25,
      k: e.k,
      c: k,
      dead,
      look: !p.edge,
      loss: e.veil ? 0 : e.loss,
    };
  } else V.edgeUI = null;
};

// 手に持った灯
const playerLantern = (p: Player, x: number, y: number, z: number, sk: number) => {
  const dark = 1 - sk / 255,
    fl = 1 + Math.sin(G.time * 11) * 0.03 + Math.sin(G.time * 17.3) * 0.02;
  const cd = Math.cos(p.dir),
    sd = Math.sin(p.dir),
    lx = x + (Math.abs(cd) < 0.3 ? (sd > 0 ? -1 : 1) : Math.sign(cd)) * 0.6,
    ly = y + sd * 0.3 + 0.12;
  V.lampDark = damp(V.lampDark ?? dark, dark, 4, V.dt);
  if (!p.dead || p.at < 0.5) {
    const W = G.geo.solid3(lx, ly, z + 0.5, z + 1);
    /* close to a wall the lantern would hang inside it and light nothing */ L.unshift({
      x: W ? x : lx,
      y: W ? y + 0.02 : ly,
      z: z + 0.75,
      r:
        lerp(4.2, 9.2, V.lampDark) *
        (p.act === 'heal' ? lerp(1, 1.6, sat(p.at / 0.6)) : p.act === 'charge' ? lerp(1, 0.62, p.chg) : 1),
      c: p.mask ? MAG : AMB,
      k: lerp(0.42, 1.5, V.lampDark) * fl * (p.mask ? 0.8 : 1) * (p.act === 'heal' ? lerp(1, 1.7, sat(p.at / 0.6)) : 1),
    });
    glowAt(
      p.mask ? x : lx,
      p.mask ? y : ly,
      z + (p.mask ? 1.4 : 0.5),
      p.mask ? 13 : 8,
      p.mask ? 0xff2a6e : 0xffa94a,
      p.mask ? 70 : lerp(26, 80, V.lampDark),
    );
  } else L.unshift({ x, y, z, r: 0.1, c: AMB, k: 0 });
};

// 今の動作の絵を描く
const playerPuppet = (p: Player, S: Vec2[]) => {
  const act = p.act === 'plunge' && !p.air ? 'heavy' : p.act;
  const m = p.mv,
    at =
      p.act === 'atk' || p.act === 'thrust' || p.act === 'heavy'
        ? sat(p.at / (m.s + m.a + m.r * 0.6))
        : p.act === 'heal'
          ? p.at / PC.healT
          : p.act === 'shoot'
            ? p.at / 0.2
            : p.act === 'die'
              ? Math.min(1, p.at / 1.1)
              : p.act === 'kick'
                ? p.at / 0.5
                : p.act === 'light'
                  ? p.at / 0.8
                  : p.at;
  // the blade rides just behind the head of its own smear
  let sw = 0,
    blade = 0;
  if (m && (act === 'atk' || act === 'heavy' || act === 'thrust')) {
    sw = p.act === 'plunge' ? 0.1 : p.at - m.s;
    const hv = act === 'heavy',
      w = hv ? 2.05 : p.combo === 2 ? 1.75 : 1.32,
      sg = !hv && p.combo === 1 ? -1 : 1,
      e = easeOut(sat((sw / (hv ? 0.26 : 0.17)) * 1.9));
    blade = sw < 0 ? -sg * (w + 0.35) : sg * (lerp(-w, w, e) - 0.14);
  }
  PUP.player(V.stage.p, {
    dir: p.dir,
    act,
    at,
    sw,
    blade,
    amber: p.act === 'heavy' ? p.full : p.sharp > 0,
    back: p.back && p.act === 'dash',
    ph: p.ph,
    combo: p.combo,
    chg: p.chg,
    scarf: S,
    hem: p.hem,
    time: G.time,
    blink: (G.time * 0.31 + 3) % 1 < 0.04,
    lampOut: p.dead && p.at > 0.5,
    has: p.has,
    mask: p.mask,
    down: p.act === 'hurt' && p.dn ? p.at / PC.down.t : -1,
  });
  V.stage.outline(OUTC);
};

export const drawPlayer = (p: Player, x: number, y: number, z: number) => {
  const c = V.stage.cell(80, 72, 40, 52)!;
  const S = p.scarf.map((s): Vec2 => [(s.x - p.x) * 16, (s.y - p.y - (s.z - p.z)) * 16]);
  playerPuppet(p, S);
  let a = 255;
  if (p.dead) a = 255 * (1 - smooth(1.0, 1.7, p.at));
  else if (p.inv > 0 && p.act !== 'dash' && (G.frame >> 2) & 1 && !G.lock) a = 150;
  const sk = skyAt(x, y, z),
    qk = p.sqT > 0 ? p.sqT / p.sqD : 0,
    sx = lerp(1, p.sx0 || 1, qk),
    sy = lerp(1, p.sy0 || 1, qk);
  const sink = (own(p).sink = damp(own(p).sink || 0, !p.air && isInMud(x, y, z) ? 4 : 0, 14, V.dt)),
    si = Math.round(sink);
  const o: Sprite = {
    x,
    y,
    z,
    u: c.u,
    v: c.v,
    w: c.w,
    h: si ? c.oy - si + 1 : c.h,
    ox: c.ox * sx,
    oy: (c.oy - si) * sy,
    sx,
    sy,
    a,
    flash: p.flash > 0.03 ? 225 : 0,
    sky: sk,
    flags: 8 | 32,
  };
  V.pcell = o;
  V.dyn.push(o);
  if (p.act === 'plunge' && p.air && !(p.hang > 0)) {
    V.g.fx(7, x, y, z + 3.1, 7, 40, 190, 250, 255, 230, 0, 0, 0, 0, -1, 2, 0.8);
    V.g.fx(7, x, y, z + 2.2, 3, 26, 255, 255, 255, 255, 0, 0, 0, 0, -1, 3, 0.8);
  }
  playerShadow(p, x, y, z);
  playerBreath(p, x, y, z);
  edgeMark(p);
  playerLantern(p, x, y, z, sk);
};
