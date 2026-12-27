// 曲の進行。場所や戦いに合わせて曲を切り替え、少し先の音まで予約する
import type { Track, PadBus, Bus, Engine } from './types';
import { TDB, TDD, TD0, TDC } from './scores';
import { clamp } from '../../math/numbers';
import { rr } from './random';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';
import type { Tracks } from './tracks';

export const createMusic = (mixer: Mixer, instruments: Instruments, tracks: Tracks) => {
  const {
    C,
    playing,
    G,
    mus,
    dry,
    BQ,
    mRev,
    dIn,
    knob,
    dL,
    dR,
    dng,
    S,
    queue,
    buf,
    offline,
    tape,
    mSt,
    kSt,
    kD,
    kLP,
    kWf,
    kHf,
    kW,
    kH,
    kA,
    kAf,
    kRoom,
    E,
  } = mixer;
  const { live, pad, drum } = instruments;
  const { TRK } = tracks;

  let cur = '',
    lit = false,
    tk = 0,
    tkT = 0;
  // ---- transport: one grid for everything, scheduled .3 s ahead from update(); after a gap it joins the grid again instead of catching up
  const open = (name: string, t: number, tau: number) => {
    const d = TRK[name],
      f: Track['f'] = [G(0, mus), G(0, mus), G(0, dry)],
      pmp = G(1, f[0]),
      pad = BQ('lowpass', d.lp, -1, pmp),
      air = G(1, pmp),
      low = G(1, f[0]),
      plk = BQ('highpass', 115, -3, f[1]),
      prc = G(1, f[2]),
      r = G(d.rev, mRev),
      q = G(d.rev * 0.4, mRev),
      e = G(d.dly, dIn);
    f[0].connect(r);
    f[1].connect(r);
    f[2].connect(q);
    f[1].connect(e);
    const T: Track = {
      name,
      d,
      n: 0,
      fresh: true,
      skip: 0,
      src: [],
      ln: {},
      bf: 0,
      die: 0,
      end: 0,
      lev: 1,
      m: 1,
      fq: d.lp,
      tau,
      ft: t + 4,
      f,
      pmp,
      pad,
      air,
      low,
      plk,
      prc,
      x: [r, q, e],
      k: f.map((g) => knob(g.gain, 0)),
      kf: knob(pad.frequency, d.lp),
      knob: (g, f) => {
        T.m = g;
        T.fq = f;
      },
    };
    live.push(T);
    return T;
  };
  const retire = (T: Track, t: number, tau: number, hold: number) => {
    if (T.lev || t + hold < T.die) {
      T.lev = 0;
      T.tau = tau;
      T.ft = t + 60;
      T.die = t + hold;
      T.end = t + hold + tau * 6;
    }
  };
  const close = (T: Track, t: number) => {
    for (const { n, end } of T.src)
      if (end > t)
        try {
          n.stop(t);
        } catch {
          /* もう止まっている */
        }
    for (const g of [...T.f, ...T.x]) g.disconnect();
    T.src.length = 0;
  };
  const go = (name: string, t: number) => {
    const was = cur;
    cur = name;
    const bos = name === 'boss',
      wb = was === 'boss';
    for (const T of live)
      if (T.name !== name)
        retire(
          T,
          t,
          bos ? 0.3 : wb ? 0.35 : name === 'dawn' ? 0.7 : 1.1,
          bos || wb || name === 'dawn' || was === 'dawn' ? 0 : 2.2,
        );
    const T = live.find((q) => q.name === name && !bos);
    if (T) {
      T.lev = 1;
      T.die = 0;
      T.end = 0;
      T.tau = 0.8;
      T.ft = t + 3;
    } else {
      const N = open(name, t, bos ? 0.02 : wb ? 2 : name === 'dawn' ? 0.5 : was ? 1 : 0.8);
      if (was === 'dusk' && name === 'plaza') N.n = 232;
    } // just lit: let the chord bloom before the theme begins
    const td = bos ? TDB : name === 'dawn' ? TDD : TD0;
    if (bos || wb) {
      tk = 0;
      tkT = t + (bos ? 0.05 : 0.4);
    }
    if (td !== playing.TD) {
      playing.TD = td;
      for (const d of [dL, dR]) d.delayTime.setTargetAtTime(playing.TD * 3, t, 0.06);
    }
  };
  const DGR: PadBus = { name: 'danger', src: [], pad: dng, prc: dng },
    HRT: Bus = { name: 'heart', src: [], prc: dry };
  let dg = 0,
    dead = false,
    gT = 0,
    gu = 1;
  const threat = (t: number, k: number, B: number) => {
    // combat: a low pulse in 3+3+2 on the bar of the place it happens in, and a semitone that will not resolve
    const v = clamp(dg * 1.15, 0, 1);
    if (k === 0) {
      pad(DGR, t, (B - 1) * playing.TD, 41, 0.5, { a: 0.5, r: 0.8 });
      pad(DGR, t, (B - 1) * playing.TD, 54, 0.13, { a: 0.9, r: 0.8 });
    }
    const e = (
      { 0: 0.95, 3: 0.42, 6: 0.7, 8: 0.3, 11: 0.5, 12: 0.6, 14: v > 0.6 ? 0.4 : 0, 16: 0.75, 19: 0.4 } as Record<
        number,
        number
      >
    )[k];
    if (e) drum('taiko', DGR, t, e * 0.62, k === 0 ? 0.92 : 1.04);
    if (v > 0.45) {
      if (k % 2 === 0) drum('hat', DGR, t, k % 4 === 2 ? 0.16 : 0.08, 0.8, { pan: 0.3, log: 0 });
      if (k === 4 || k === 12 || k === 10) drum('tom', DGR, t, 0.26, 0.8, { pan: -0.3 });
      if (k === 7 || k === 15) drum('shime', DGR, t, 0.12, 0.82, { pan: 0.3 });
    }
  };
  const run = (t: number) => {
    if (!tkT) tkT = t + 0.06;
    else if (tkT < t + 0.01) {
      const k = Math.ceil((t + 0.05 - tkT) / playing.TD);
      tkT += k * playing.TD;
      tk += k;
      if (k > 10) {
        for (const T of live) retire(T, t, 0.15, 0);
        open(cur, t, 0.5);
      } else
        for (const T of live) {
          T.n += k;
          T.skip = k;
        }
    }
    for (let i = 0; tkT < t + 0.3 && i < 16; i++) {
      if (cur === 'boss' && (tk & 15) === 0) playing.TD = S.boss === 2 ? TDC : TDB;
      const here = live.find((T) => T.name === cur),
        B = (here && here.d.bar) || 16;
      if (cur !== 'boss' && dg > 0.06) threat(tkT, here ? here.n % B : tk & 15, B);
      for (const T of live)
        if (!T.die || tkT < T.die) {
          T.d.f(T, T.n, tkT);
          T.n++;
          T.fresh = false;
          T.skip = 0;
        }
      if (S.hp < 0.28 && !dead && cur !== 'title' && (tk & 7) === 0) {
        drum('tom', HRT, tkT, 0.15, 0.6, { f: 700 });
        drum('tom', HRT, tkT + 0.17, 0.09, 0.55, { f: 600 });
      }
      tk++;
      tkT += playing.TD;
    }
  };
  const update: Engine<unknown>['update'] = (dt, s) => {
    dt = dt > 0 && dt < 1 ? dt : 0.016;
    const next = queue.shift();
    if (next) buf(next);
    if (C.state !== 'running' && !offline) return;
    const t = C.currentTime;
    S.cuts = s.cuts || {};
    S.n = 0;
    for (const on of Object.values(S.cuts)) if (on) S.n++;
    S.lamp = clamp(s.lamp || 0, 0, 1);
    S.danger = clamp(s.danger || 0, 0, 1);
    S.boss = s.boss || 0;
    S.hp = s.hp ?? 1;
    if (s.title) lit = false;
    else if (s.lit !== undefined) lit = !!s.lit;
    else if (S.lamp > 0.001) lit = true;
    const want = s.title
      ? 'title'
      : s.dawn
        ? 'dawn'
        : S.boss
          ? 'boss'
          : !s.zone || !TRK[s.zone] || s.zone === 'plaza'
            ? lit
              ? 'plaza'
              : 'dusk'
            : s.zone;
    if (want !== cur) go(want, t);
    if (!!s.dead !== dead) {
      dead = !!s.dead;
      const d = tape.delayTime,
        g = mSt.gain;
      g.cancelScheduledValues(t);
      if (dead) {
        d.setValueAtTime(0.024, t);
        d.linearRampToValueAtTime(0.6, t + 3.2);
        g.setTargetAtTime(0, t + 0.35, 0.85);
      } else {
        d.cancelScheduledValues(t);
        g.setTargetAtTime(0, t, 0.025);
        d.setValueAtTime(0.024, t + 0.16);
        g.setTargetAtTime(1, t + 0.2, 0.6);
        kSt.v = 1;
      }
    }
    dg +=
      ((dead || cur === 'boss' || cur === 'title' || cur === 'dawn' ? 0 : S.danger) - dg) *
      (1 - Math.exp(-dt * (S.danger > dg ? 2.6 : 0.55)));
    if (dg < 0.004) dg = 0;
    kD.to(dg * 0.2, 0.25);
    if (!dead) kSt.to(s.paused ? 0.5 : 1, 0.25);
    kLP.to(
      dead ? 170 : s.paused ? 750 : Math.min(S.hp < 0.28 ? 5200 : 15000, 15000 * Math.pow(0.2, dg)),
      dead ? 0.6 : 0.35,
    );
    for (let i = live.length - 1; i >= 0; i--) {
      const T = live[i];
      if (T.end && t > T.end) {
        live.splice(i, 1);
        close(T, t);
        continue;
      }
      if (T.d.mix) T.d.mix(T);
      const a = t < T.ft ? T.tau : 0.35;
      for (let j = 0; j < 3; j++) T.k[j].to(T.lev * T.m * T.d.v * T.d.g[j], a);
      T.kf.to(T.fq, 0.5);
    }
    const a = TRK[cur].amb;
    if ((gT -= dt) <= 0) {
      gT = rr(0.8, 2.4);
      gu = rr(0.55, 1.05);
      kWf.to(a[1] * rr(0.78, 1.3), 0.9);
      kHf.to(a[1] * rr(2.1, 3.2), 1.1);
    }
    kW.to(a[0] * gu, 1.1);
    kH.to(a[2] * (gu * 1.6 - 0.7), 1);
    if (a[3] >= 0) {
      const w = (s.fall || 0) * 0.1;
      kA.to(Math.max(a[3], w), 0.7);
      kAf.to(w > a[3] ? 1150 : a[4], 0.7);
    } else kA.v = -1;
    kRoom.to(TRK[cur].room, 0.8);
    if (playing.warm || E.fail) run(t);
    if ((tk & 31) === 0)
      for (const T of [...live, DGR, HRT]) {
        const q = T.src;
        let j = 0;
        for (const s of q) if (s.end > t) q[j++] = s;
        q.length = j;
      }
  };
  return { update, live };
};
