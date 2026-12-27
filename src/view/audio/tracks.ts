// 場所ごとの曲
import type { Tune, Track, Chord } from './types';
import {
  TIT,
  TIT_EP,
  PLZ,
  M_AT,
  M_VAR,
  PLZ_EP,
  PLZ_EP2,
  PLZ_EP3,
  PLZ_BAS,
  PLZ_BEL,
  PLZ_AIR,
  PLZ_AIR_LO,
  DWN_IN,
  DWN,
  CODA,
  DWN_EP,
  CODA_EP,
  DWN_BEL,
  CODA_BEL,
  DWN_BAS,
  CODA_BAS,
  DWN_AIR,
  CODA_AIR,
  TWN,
  TWN_STR,
  TWN_KAL,
  AQU,
  AQU_EP,
  AQU_KAL,
  WRK,
  WRK_MAR,
  WRK_EP,
  CAN,
  CALLS,
  CAV,
  M,
  CIS,
  CIS_DROPS,
  TOW_CELL,
  TOW,
  ROF,
  BOS_ROOT,
  BOS,
  BOS_LD,
} from './scores';
import { r1, rr } from './random';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';

export const createTracks = (mixer: Mixer, instruments: Instruments) => {
  const { playing, S, gA, aB, SRC, BQ, G } = mixer;
  const {
    breeze,
    glass,
    prog,
    line,
    ep,
    h,
    chordAt,
    bass,
    smp,
    hum,
    rise,
    ember,
    pad,
    pump,
    vox,
    drum,
    call,
    drip,
    far,
    lead,
    keep,
  } = instruments;

  // ---- the places. g: [pads, plucks, percussion], lp: pad filter, rev/dly: sends, amb: [wind, its Hz, whistle, water, its Hz], room: size of the reverb
  const TRK: Record<string, Tune> = {
    dusk: {
      v: 0.278,
      g: [0.5, 0.5, 0],
      lp: 1800,
      rev: 0.6,
      dly: 0.3,
      amb: [0.3, 360, 0.1, 0, 900],
      room: 0.8,
      f(T: Track, n: number, t: number) {
        const q = n % 128;
        if (q === 0) {
          breeze(T, t, 60 * playing.TD, 75, 0.5);
          breeze(T, t + 1.2, 52 * playing.TD, 68, 0.6);
        }
        if (q === 40) breeze(T, t, 60 * playing.TD, 70, 0.4);
        if (q === 70) {
          breeze(T, t, 56 * playing.TD, 68, 0.6);
          breeze(T, t + 1.5, 50 * playing.TD, 63, 0.45);
        }
        if (q % 64 === 0) glass(T, t, 60 * playing.TD, q ? 56 : 63, 0.1, { a: 5, r: 6 });
      },
    },
    title: {
      v: 0.125,
      g: [0.55, 0.75, 0],
      lp: 1700,
      rev: 0.7,
      dly: 0.5,
      amb: [0.24, 420, 0.09, 0, 900],
      room: 0.9,
      f(T: Track, n: number, t: number) {
        const q = n % 192;
        prog(T, TIT, n, t, { g: 0.13, b: 0, a: 3.5, r: 5, tab: 'glass' });
        line(TIT_EP, q, (m, v) => ep(T, t + h(), m, v * 1.25, { len: 3.4 }));
        if (q === 0) breeze(T, t, 70 * playing.TD, 73, 0.4);
        if (q === 90) breeze(T, t, 80 * playing.TD, 68, 0.45);
      },
    },
    plaza: {
      v: 0.285,
      g: [0.62, 0.6, 0.6],
      lp: 1500,
      rev: 0.5,
      dly: 0.42,
      amb: [0.13, 400, 0.05, 0, 900],
      room: 0.8,
      mix: (T: Track) => {
        T.knob(0.74 + 0.24 * S.lamp + 0.03 * S.n, 1150 + 900 * S.lamp + 190 * S.n);
      },
      f(T: Track, n: number, t: number) {
        const q = n & 255,
          k = q & 15,
          bar = q >> 4,
          c = S.cuts;
        prog(T, PLZ, n, t, { g: 0.23, b: 0.2, v: [0.9, 0.85, 0.8, 1], a: 1.7, r: 2.6 });
        if (q === 0 || q === 50 || q === 96 || q === 128 || q === 160 || q === 192) T.ok = t + 1.2 > playing.quiet; // whole phrases or none
        if (T.ok) {
          const w = M_AT.indexOf(q),
            mv = M_VAR[(n >> 8) & 3];
          line(PLZ_EP, n, (m, v) => ep(T, t + h(), w < 0 ? m : mv[w], v));
          if (S.n > 0) line(PLZ_EP2, n, (m, v) => ep(T, t + h(), m, v));
          if (S.n > 1) line(PLZ_EP3, n, (m, v) => ep(T, t + h(), m, v));
        }
        if (c.s1) arp(T, chordAt(PLZ, q), k, bar, t, 0.4);
        if (c.s2) line(PLZ_BAS, n, (m, v) => bass(T, t + h(0.006), m, (v > 0.7 ? 5.5 : 2.2) * playing.TD, v * 0.82));
        if (c.s3) line(PLZ_BEL, n, (m, v) => smp('bel', T, t + h(), m, v * 0.8, { pan: 0.25 }));
        if (c.s4) {
          const f = T.fresh;
          if (!T.s4) T.fresh = T.s4 = true;
          prog(T, PLZ_AIR, n, t, { g: 0.056, b: 0, a: 3, r: 4, tab: 'glass', to: T.air });
          T.fresh = f;
          if (k === 0 && bar & 1)
            glass(T, t + 1, 14 * playing.TD, PLZ_AIR_LO[bar >> 1], 0.03, { a: 1.6, r: 2.5, to: T.air });
        }
        if (S.n > 4 && q >= 196 && q < 230) hum(T, t, PLZ_EP, q, 0.5);
        if (S.n && T.ok && q === 9) rise(T, t, 5 * playing.TD, M_VAR[(n >> 8) & 3][3], 0.3);
        if (S.n > 1 && q === 194) rise(T, t, 6 * playing.TD, 80, 0.24);
        if (c.s5) pulse(T, k, bar, t, 1.1);
        if (r1() < 0.22 * S.lamp) ember(T, t + r1() * 0.2, 0.5 * S.lamp * S.lamp * rr(0.4, 1));
      },
    },
    dawn: {
      v: 0.289,
      g: [0.8, 0.72, 0.8],
      lp: 2600,
      rev: 0.5,
      dly: 0.42,
      amb: [0.12, 520, 0.04, 0, 900],
      room: 0.95,
      mix: (T: Track) => {
        T.knob(1, T.n < 96 ? 1400 + T.n * 15 : 3400);
      },
      f(T: Track, n0: number, t: number) {
        const n = n0 - 16;
        if (n < 0) {
          if (!n0) prog(T, DWN_IN, 0, t, { g: 0.25, b: 0.24, a: 1.6, r: 1.6 });
          return;
        }
        if (n === 0 || n === 208) T.fresh = true; // one bar of breath, the theme (home at 80: eighteen seconds in, when the drawn route is complete), at 208 the coda
        const main = n < 208,
          q = main ? n : (n - 208) % 128,
          k = n & 15,
          bar = n >> 4,
          P = main ? DWN : CODA,
          big = n >= 80 && main,
          late = Math.max(0, n - 336);
        prog(T, P, q, t, { g: big ? 0.3 : 0.25, b: 0.24, a: big ? 0.5 : 1.4, r: 2.4 });
        if (big) {
          const c = chordAt(P, q);
          if (q % 16 === 0 || q === 200)
            for (const m of c.slice(3))
              pad(T, t, (q >= 192 ? 7.5 : 15.5) * playing.TD, m + 12, 0.085, { a: 0.25, r: 1.2, to: T.air });
        }
        const v0 = main ? 1 : Math.max(0.55, 1 - late / 700);
        line(main ? DWN_EP : CODA_EP, q, (m, v) => ep(T, t + h(), m, v * v0, { len: 2.8 }));
        line(main ? DWN_BEL : CODA_BEL, q, (m, v) => smp('bel', T, t + h(), m, v * 0.56 * v0, { pan: 0.25 }));
        line(main ? DWN_BAS : CODA_BAS, q, (m, v) => bass(T, t, m, (v > 0.7 ? 6 : 2.4) * playing.TD, v * 0.66));
        if (n >= 32) arp(T, chordAt(P, q), k, bar, t, (big ? 0.34 : 0.26) * v0);
        prog(T, main ? DWN_AIR : CODA_AIR, q, t, { g: 0.05, b: 0, a: 2.4, r: 4, tab: 'glass', to: T.air });
        if (big) {
          pulse(T, k, bar, t, 1.1);
          if (k === 0 || k === 10) pump(T, t, 0.55);
        } else if (n >= 48 && n < 464) pulse(T, k, bar, t, main ? 0.6 : 0.5);
        if (main && n >= 86) hum(T, t, DWN_EP, q, 0.62, 208);
        if (n === 208) pad(T, t, 26 * playing.TD, 73, 0.5, { a: 0.1, r: 3, to: vox(T) });
        if (main && (n === 9 || n === 89)) rise(T, t, 5 * playing.TD, 80, 0.34);
        if (n === 159) rise(T, t, 5 * playing.TD, 89, 0.3);
        if (n === 72) swell(T, t, 8 * playing.TD, 0.5);
        if (n === 200) swell(T, t, 8 * playing.TD, 0.6);
      },
    },
    town: {
      v: 0.323,
      bar: 20,
      g: [0.42, 0.7, 0.5],
      lp: 900,
      rev: 0.55,
      dly: 0.36,
      amb: [0.1, 330, 0.05, 0, 900],
      room: 0.7,
      f(T: Track, n: number, t: number) {
        prog(T, TWN, n, t, { g: 0.2, b: 0.16, v: [0.8, 1, 0.55], a: 3, r: 3.5 });
        line(TWN_STR, n, (m, v) => {
          if (v > 0.7 || r1() > 0.12) smp('str', T, t + h(0.018), m, v * 0.46);
        });
        line(TWN_KAL, n, (m, v) => ep(T, t + h(0.02), m, v * 0.8, { len: 1.5, br: 0.7 }));
      },
    },
    aqua: {
      v: 0.236,
      bar: 12,
      g: [0.5, 0.6, 0.5],
      lp: 2600,
      rev: 0.75,
      dly: 0.5,
      amb: [0.34, 620, 0.12, 0.03, 1500],
      room: 1,
      f(T: Track, n: number, t: number) {
        prog(T, AQU, n, t, { g: 0.15, b: 0.13, v: [1, 0.9, 0.7, 0.55], a: 2.6, r: 3.6 });
        if (n % 24 === 0 || T.fresh) {
          const c = chordAt(AQU, n);
          glass(T, t + 0.4, 20 * playing.TD, c[4] + 12, 0.055, { a: 2.4, r: 3, to: T.air });
        }
        const q = n % 192,
          see = q > 53 && q < 71 ? 1 + 0.5 * S.lamp : 1;
        line(AQU_EP, n, (m, v) => ep(T, t + h(), m, v * 0.8 * see, { len: 3, br: 0.8 }));
        /* the lamp seen from above */ line(AQU_KAL, n, (m, v) => smp('kal', T, t + h(), m, v * 0.3, { pan: -0.3 }));
      },
    },
    works: {
      v: 0.466,
      bar: 14,
      g: [0.42, 0.6, 0.75],
      lp: 1000,
      rev: 0.4,
      dly: 0.3,
      amb: [0.06, 300, 0.03, -1, 950],
      room: 0.75,
      f(T: Track, n: number, t: number) {
        const k = n % 14,
          bar = ((n / 14) | 0) % 16;
        prog(T, WRK, n, t, { g: 0.19, b: 0.2, v: [0.9, 0.9, 0.8, 0.8], a: 2, r: 2.5 });
        line(WRK_MAR, n, (m, v) => smp('mar', T, t + h(0.01), m, v * 0.4));
        line(WRK_EP, n, (m, v) => ep(T, t + h(), m, v * 0.75, { len: 1.8 }));
        if (k === 0) {
          drum('wood2', T, t, 0.5, 0.42);
          drum('taiko', T, t, 0.2, 0.9, { f: 500 });
          const p = gA.gain;
          p.setTargetAtTime(0.36, t, 0.22);
          p.setTargetAtTime(0.15, t + 0.8, 0.5);
          aB.frequency.setTargetAtTime(1100, t, 0.3);
          aB.frequency.setTargetAtTime(700, t + 0.9, 0.6);
        }
        if (k === 4) drum('wood', T, t, 0.24, 0.62, { pan: -0.3 });
        if (k === 8) drum('wood', T, t, 0.3, 0.55, { pan: 0.3 });
        if (k === 11 && bar & 1) drum('wood2', T, t + 0.03, 0.16, 0.8, { pan: -0.2 });
      },
    },
    canyon: {
      v: 0.206,
      g: [0.75, 0.5, 0.4],
      lp: 620,
      rev: 0.8,
      dly: 0.4,
      amb: [0.2, 210, 0.07, 0.05, 700],
      room: 1.25,
      f(T: Track, n: number, t: number) {
        prog(T, CAN, n, t, { g: 0.24, b: 0.34, v: [1, 0.8, 0.6], a: 4, r: 5 });
        for (const [at, e] of CALLS) if (n % 224 === at) call(T, t, e, 0.22);
        if (n % 224 === 128) drum('taiko', T, t, 0.22, 0.5, { f: 220, to: T.plk });
      },
    },
    cave: {
      v: 0.189,
      g: [0.6, 0.5, 0.3],
      lp: 380,
      rev: 0.9,
      dly: 0.5,
      amb: [0.05, 150, 0.015, 0.012, 600],
      room: 1.7,
      f(T: Track, n: number, t: number) {
        prog(T, CAV, n, t, { g: 0.16, b: 0.36, v: [1, 0.7], a: 5, r: 6 });
        const q = n % 256;
        if (r1() < 0.045) drip(T, t + r1() * 0.2, [77, 80, 84, 85, 89, 92, 96][(r1() * 7) | 0], rr(0.12, 0.32));
        const i = [120, 124, 128, 136, 146, 152].indexOf(q);
        if (i >= 0 && (i + (n >> 8)) % 4 !== 1) ep(T, t, M[i] - 12, 0.24, { to: far(T), len: 4, br: 0.3 });
      },
    },
    // the graves of the lanterns: hardly anything, so that the notes of the lanterns stand alone
    grave: {
      v: 0.15,
      g: [0.5, 0.4, 0.3],
      lp: 320,
      rev: 0.95,
      dly: 0.5,
      amb: [0.04, 130, 0.012, 0.008, 520],
      room: 1.9,
      f(T: Track, n: number, t: number) {
        prog(T, CAV, n, t, { g: 0.09, b: 0.32, v: [0.8, 0.5], a: 7, r: 8 });
        if (r1() < 0.01) drip(T, t + r1() * 0.2, [77, 80, 84, 85][(r1() * 4) | 0], rr(0.06, 0.16));
      },
    },
    cist: {
      v: 0.214,
      g: [0.55, 0.62, 0.4],
      lp: 800,
      rev: 0.85,
      dly: 0.5,
      amb: [0.03, 200, 0.02, 0.09, 520],
      room: 1.6,
      f(T: Track, n: number, t: number) {
        prog(T, CIS, n, t, { g: 0.18, b: 0.26, v: [1, 0.9, 0.8], a: 3.5, r: 4.5 });
        const q = n % 192;
        for (const [at, e] of CIS_DROPS) {
          let a = at;
          for (let i = 0; i < e.length; i++) {
            if (q === a)
              smp('bel', T, t + h(0.03), e[i], 0.24 - i * 0.025, {
                bend: i & 1 ? 1.07 : 0.93,
                bt: 0.045,
                pan: ((i % 3) - 1) * 0.5,
              });
            a += 3 + i * 2;
          }
        }
        if (r1() < 0.03) drip(T, t + r1() * 0.2, [80, 82, 87, 92, 94][(r1() * 5) | 0], 0.12);
      },
    },
    tower: {
      v: 0.31,
      g: [0.5, 0.55, 0.7],
      lp: 1300,
      rev: 0.45,
      dly: 0.26,
      amb: [0.05, 260, 0.03, 0, 900],
      room: 1.1,
      mix: (T: Track) => {
        T.knob(1, 900 + Math.min(1, T.n / 320) * 1500);
      },
      f(T: Track, n: number, t: number) {
        const u = Math.min(1, n / 256),
          q = n % 128,
          k = n & 3,
          cell = TOW_CELL[q >> 5];
        prog(T, TOW, n, t, { g: 0.12 + 0.1 * u, b: 0.3, v: [0.8, 0.9, 1], a: 1.6, r: 2.2 });
        if ((q & 31) === 0) bass(T, t, 29, 12 * playing.TD, 0.45, { c: 360 });
        drum('tile', T, t, k === 0 ? 0.2 : k === 2 ? 0.14 : 0.05, k === 0 ? 1.02 : k === 2 ? 0.82 : 1.3, {
          pan: k === 2 ? 0.3 : -0.3,
          log: 0,
        });
        if (n % 16 === 8) drum('metal', T, t, 0.05, 0.74, { f: 2600 });
        if (n >= 64) {
          const i = n % 5,
            a = n % 15;
          ep(T, t + h(0.006), cell[i], (i === 0 ? 0.42 : 0.26) + (a === 0 ? 0.1 : 0), {
            len: 0.55,
            br: 0.6 + u * 0.6,
            ln: 'c',
          });
        }
        if (n >= 128 && n % 3 === 0) smp('kal', T, t, cell[((n / 3) | 0) % 5] + 24, 0.09 + 0.05 * u, { pan: 0.45 });
        if (n >= 192) {
          if (n % 8 === 0) drum('taiko', T, t, 0.3, 0.8, { f: 380 });
          if (n % 8 === 3) drum('taiko', T, t, 0.16, 0.8, { f: 300 });
        }
      },
    },
    roof: {
      v: 0.192,
      g: [0.6, 0.5, 0.4],
      lp: 1100,
      rev: 0.8,
      dly: 0.4,
      amb: [0.62, 480, 0.2, 0, 900],
      room: 0.9,
      f(T: Track, n: number, t: number) {
        prog(T, ROF, n, t, { g: 0.17, b: 0.3, v: [1, 0.9, 1], a: 5, r: 5 });
        const q = n % 144;
        if (q === 20) glass(T, t, 60 * playing.TD, 84, 0.06, { a: 5, r: 5, to: T.air });
        if (q === 88) glass(T, t, 44 * playing.TD, 89, 0.05, { a: 4, r: 5, to: T.air });
        if (q === 64) drum('taiko', T, t, 0.3, 0.5, { f: 200, to: T.plk });
      },
    },
    boss: {
      v: 0.187,
      g: [0.62, 0.62, 0.9],
      lp: 2400,
      rev: 0.3,
      dly: 0.2,
      amb: [0.16, 420, 0.05, 0, 900],
      room: 0.8,
      mix: (T: Track) => {
        T.knob(1, S.boss === 2 ? 3200 : 2300);
      },
      f(T: Track, n: number, t: number) {
        const p2 = S.boss === 2;
        if (n < 32) {
          // two bars of drums walking in
          const e = (
            { 0: 1, 12: 0.5, 16: 0.9, 22: 0.6, 26: 0.7, 28: 0.5, 29: 0.4, 30: 0.8, 31: 0.6 } as Record<number, number>
          )[n];
          if (e) drum('taiko', T, t, e, n > 26 ? 1.12 : 0.86);
          if (n === 0) {
            pad(T, t, 30 * playing.TD, 34, 0.5, { a: 1.6, r: 0.4 });
            pad(T, t, 30 * playing.TD, 41, 0.34, { a: 2.4, r: 0.4 });
            pad(T, t + 0.8, 22 * playing.TD, 57, 0.2, { a: 2, r: 0.3, to: vox(T) });
          }
          if (n >= 16 && n % 2 === 0) drum('shime', T, t, 0.1 + (n - 16) * 0.018);
          if (n === 20) swell(T, t, 12 * playing.TD, 0.7);
          return;
        }
        const q = (n - 32) & 255,
          bar = q >> 4,
          k = q & 15,
          e = k >> 1,
          cyc = (n - 32) >> 8,
          fill = (bar & 3) === 3,
          [r, x] = BOS_ROOT[bar],
          acc = k === 0 || k === 6 || k === 12;
        // drums: taiko in 3+3+2, half-time snare; in the second phase the snare doubles
        if (acc) {
          drum('taiko', T, t, k ? 0.62 : 0.78, k === 12 ? 1.08 : 0.96);
          pump(T, t, 0.5);
        }
        if (k === 0 && (bar & 7) === 0) {
          drum('taiko', T, t, 0.8, 0.55);
          drum('snr', T, t, 0.5, 0.5);
        }
        if ((bar & 1 || p2) && (k === 3 || k === 9)) drum('tom', T, t, 0.3, k === 3 ? 0.8 : 0.95, { pan: -0.35 });
        if (k === 14 && bar & 1) drum('tom', T, t, 0.42, 1.12, { pan: 0.35 });
        if (p2 ? k === 4 || k === 12 : k === 8) {
          drum('snr', T, t, 0.95, 0.92);
          drum('tom', T, t, 0.4, 1.3);
        }
        if (fill && k > 11) {
          drum('snr', T, t, 0.3 + (k - 12) * 0.13, 1.05);
          drum('tom', T, t, 0.3 + (k - 12) * 0.08, 0.7 + (k - 12) * 0.13, { pan: (k - 13.5) * 0.3 });
        }
        const s = [0.5, 0, 0.26, 0.4, 0, 0.24, 0.5, 0, 0.26, 0.4, 0, 0.24, 0.5, 0, 0.34, 0.22][k];
        if (s) drum('shime', T, t, s * 0.8, 1 + (k % 3) * 0.05, { pan: 0.4 });
        drum('hat', T, t, (k & 1 ? 0.16 : k & 2 ? 0.42 : 0.24) * (p2 ? 1.4 : 1), k & 1 ? 1.15 : 1, {
          pan: -0.2,
          log: 0,
        });
        // bass: driving eighths leaning on 1, 4 and 7, last pair turns to the next chord
        if (!(k & 1))
          bass(
            T,
            t,
            e >= 6 ? x : e === 2 ? r + 12 : e === 5 ? r + 7 : r,
            (acc ? 1.6 : 1.05) * playing.TD,
            acc ? 1.7 : 1.05,
            {
              saw: 1,
              c: p2 ? 600 : 460,
            },
          );
        else if (p2 && k !== 13) bass(T, t, r + 12, 0.7 * playing.TD, 0.7, { saw: 1, c: 540 });
        const c = chordAt(BOS, q),
          sing = q < 128 || p2 || cyc & 1;
        prog(T, BOS, q, t, { g: p2 ? 0.36 : 0.3, b: 0, v: [1, 0.9, 0.9, 0.7], a: 0.3, r: 0.6, to: vox(T) });
        if (sing)
          line(BOS_LD, q, (m, d) => {
            lead(T, t, m, d * playing.TD * 0.92, q < 128 ? 0.9 : 0.82);
            if (p2) lead(T, t, m + 12, d * playing.TD * 0.9, 0.3);
          });
        else if (acc && bar & 1) for (const m of c.slice(2, 5)) lead(T, t, m, (k === 12 ? 3 : 1.8) * playing.TD, 0.5); // low brass answers on the threes
        if (p2 || (q >= 128 && sing)) {
          const i = [0, 2, 1, 3, 2, 1][n % 6];
          if (p2 || !(n & 1))
            smp('kal', T, t, c[2 + i] + 12, (n % 3 ? 0.2 : 0.34) * (p2 ? 1.1 : 0.9), { pan: n & 1 ? -0.3 : 0.3 });
        }
        if (q === 244) swell(T, t, 12 * playing.TD, p2 ? 0.8 : 0.5);
      },
    },
  };
  const arp = (T: Track, c: Chord, k: number, bar: number, t: number, v: number) => {
    // broken chord, leaning 3+3+2 one bar and 5+3+5+3 the next
    const i = (
      bar & 1
        ? [0, -1, -1, 2, -1, 4, -1, -1, 3, -1, 5, -1, -1, 4, -1, -1]
        : [1, -1, -1, 3, -1, -1, 4, -1, 2, -1, -1, 5, -1, -1, 6, -1]
    )[k];
    if (i < 0) return;
    const p = [c[3], c[4], c[5], c[2] + 12, c[3] + 12, c[4] + 12, c[5] + 12, c[2] + 24]
      .filter((m) => !c.some((q, j) => j && Math.abs(q - m) === 1))
      .sort((a, b) => a - b);
    smp('kal', T, t + h(0.014), p[Math.min(i, p.length - 1)], v * (k === 0 ? 1 : k & 1 ? 0.72 : 0.86), {
      pan: -0.28,
    });
    if (k > 7 && r1() < 0.06)
      for (let j = 1; j < 4; j++)
        smp('kal', T, t + (j * playing.TD) / 3, p[Math.min(i, p.length - 1)] + (j > 1 ? 12 : 0), (v * 0.5) / j, {
          pan: j * 0.25,
          damp: 0.05,
        });
  };
  const pulse = (T: Track, k: number, bar: number, t: number, v: number) => {
    // a brushed two-step at half speed
    const sw = k & 1 ? 0.032 : 0;
    if (k === 0 || k === 10 || (k === 7 && bar % 4 === 3)) drum('taiko', T, t, (k ? 0.2 : 0.27) * v, 0.92, { f: 620 });
    if (k === 4 || k === 12) drum('brush', T, t + 0.008, 0.3 * v, k === 4 ? 1 : 0.94, { pan: 0.15 });
    if (k === 15 || (k === 9 && bar & 1)) drum('brush', T, t + sw, 0.1 * v, 1.25, { pan: 0.15 });
    const s = [0, 0, 0.5, 0.2, 0, 0, 0.5, 0.24, 0, 0.2, 0.5, 0, 0, 0.22, 0.5, 0.3][k];
    if (s) drum('hat', T, t + sw, s * 0.16 * v, 0.9, { pan: -0.3, log: 0 });
  };
  const swell = (T: Track, t: number, d: number, v: number) => {
    const s = SRC('white', 1),
      f = BQ('bandpass', 900, 0.8),
      g = G(0, T.plk),
      p = g.gain;
    s.loop = true;
    f.frequency.setValueAtTime(700, t);
    f.frequency.exponentialRampToValueAtTime(5200, t + d);
    p.setValueAtTime(0.0005, t);
    p.exponentialRampToValueAtTime(v * 0.22, t + d - 0.01);
    p.linearRampToValueAtTime(0, t + d + 0.04);
    s.connect(f);
    f.connect(g);
    keep(T, s, t, t + d + 0.1);
  };
  return { TRK };
};
export type Tracks = ReturnType<typeof createTracks>;
