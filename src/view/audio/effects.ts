// 効果音
import type { Effect, Engine, Voice } from './types';
import { rr, r1, mf, rn } from './random';
import { M } from './scores';
import { clamp } from '../../math/numbers';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';
import type { EffectVoices } from './effect_voices';

export const createEffects = (mixer: Mixer, instruments: Instruments, voices: EffectVoices) => {
  const { C, playing, BQ, SRC, G, S, offline, sRev, sBus, cBus, PAN, duck } = mixer;
  const { W } = instruments;
  const {
    voice,
    trem,
    bpf,
    nz,
    tn,
    sh,
    bub,
    flip,
    click,
    quake,
    nt,
    blow,
    fire,
    rubble,
    foot,
    links,
    groan,
    chime,
    chord,
    fin,
    key,
    scream,
    lastT,
    vs,
  } = voices;

  // the intake before a blow: a third of a second, rising, cut short. One register and one matter for every kind of husk, so the ear knows who it
  // is before the eye does. [level, recipe]
  const WIND: Record<string, [level: number, play: (t: number) => void]> = {
    soldier: [
      0.865,
      (t) => {
        const a = trem(t, 37, 0.75, 0.36, 'sawtooth'),
          b = bpf(t, 850, 1700, 0.26, 2, a);
        nz('pink', t, 0.21, 0.08, 0.9, 'bandpass', 900, 1900, 1.4, { m: 2100, to: a });
        tn('sawtooth', t, 0.2, 0.08, 0.8, 233, 349, { s: 0.26, to: b });
        nz('crk', t, 0.2, 0.08, 1, 'bandpass', 2600, 3400, 0.8);
      },
    ], // paper rasp
    shield: [
      1.28,
      (t) => {
        const a = trem(t, 16, 0.7, 0.4, 'sawtooth'),
          b = bpf(t, 310, 500, 0.3, 2.6, a);
        tn('sawtooth', t, 0.2, 0.1, 2.2, 78, 117, { s: 0.3, to: b });
        nz('pink', t, 0.2, 0.1, 0.35, 'bandpass', 380, 600, 2, { to: a });
        for (const [d, r, g] of [
          [0.02, 0.66, 0.5],
          [0.14, 0.74, 0.75],
          [0.22, 0.82, 1],
        ])
          sh('wood2', t + d, g, r);
      },
    ], // wood under strain
    watch: [
      0.579,
      (t) => {
        sh('metal', t, 0.3, 1.5, { d: 0.03 });
        nz('white', t, 0.24, 0.07, 0.8, 'bandpass', 2400, 5400, 5);
        nz('pink', t, 0.22, 0.07, 0.5, 'bandpass', 1500, 3000, 4);
        for (const [f, g] of [
          [1175, 0.3],
          [2380, 0.2],
          [3560, 0.1],
        ])
          tn('sine', t, 0.22, 0.12, g, f, f * 1.19, { s: 0.28 });
      },
    ], // cold steel drawn
    golem: [
      0.757,
      (t) => {
        const a = trem(t, 11, 0.65, 0.5, 'triangle');
        nz('pink', t, 0.26, 0.12, 0.9, 'lowpass', 150, 260, 3, { to: a });
        nz('pink', t, 0.26, 0.12, 1.1, 'bandpass', 420, 760, 1.2, { to: a });
        tn('sine', t, 0.26, 0.12, 0.42, 46, 70, { s: 0.34 });
        tn('triangle', t, 0.26, 0.12, 0.5, 92, 140, { s: 0.34, to: a });
        sh('stone2', t + 0.03, 0.6, 0.5);
        sh('stone', t + 0.17, 0.7, 0.56);
        sh('stone2', t + 0.27, 0.9, 0.62);
      },
    ], // stone turning on stone
    angler: [
      1.09,
      (t) => {
        const a = trem(t, 24, 0.8, 0.42, 'sawtooth'),
          b = bpf(t, 460, 1250, 0.28, 1.8, a);
        for (const f of [82, 87]) tn('sawtooth', t, 0.2, 0.09, 1.6, f, f * 1.5, { s: 0.28, to: b });
        nz('pink', t, 0.2, 0.09, 0.5, 'bandpass', 500, 1100, 1.6, { to: a });
        bub(t + 0.08, 300, 0.5);
        bub(t + 0.16, 390, 0.6);
        bub(t + 0.23, 500, 0.7);
      },
    ], // wet throat
    moth: [
      0.699,
      (t) => {
        const a = trem(t, 52, 0.95, 0.4, 'triangle');
        nz('pink', t, 0.2, 0.08, 1.4, 'bandpass', 2500, 4200, 2, { to: a });
        tn('triangle', t, 0.2, 0.08, 0.16, 1397, 1865, { s: 0.27, to: a });
      },
    ], // wings speeding up
    archer: [
      0.951,
      (t) => {
        const a = trem(t, 29, 0.6, 0.42, 'sawtooth'),
          b = bpf(t, 1200, 2200, 0.3, 3.4, a);
        tn('sawtooth', t, 0.24, 0.06, 2.4, 262, 440, { s: 0.3, to: b });
        tn('triangle', t, 0.24, 0.06, 0.1, 262, 440, { s: 0.3 });
        nz('crk', t, 0.22, 0.07, 0.7, 'bandpass', 1700, 2500, 2);
        sh('wood', t, 0.3, 1.5);
      },
    ], // a string drawn tight
    thrower: [
      1.34,
      (t) => {
        for (const [d, r, g] of [
          [0, 0.5, 0.45],
          [0.085, 0.56, 0.55],
          [0.155, 0.62, 0.7],
          [0.21, 0.7, 0.85],
          [0.255, 0.78, 1],
        ]) {
          sh('tile', t + d, g, r);
          tn('triangle', t + d, 0.001, 0.05, 0.3 * g, 990 * r, 900 * r);
        }
        nz('crk', t, 0.2, 0.08, 0.8, 'bandpass', 1500, 2200, 1);
      },
    ], // clay rattling in a hand
  };

  // name: [level, room, pitch spread, recipe(start, options), duck [music level, hold, release]]
  const SFX: Record<string, Effect> = {
    dash: [
      0.246,
      0.1,
      0.07,
      (t) => {
        nz('pink', t, 0.03, 0.19, 1.5, 'bandpass', 480, 620, 0.9, { m: 2500 });
        nz('white', t + 0.01, 0.02, 0.1, 0.1, 'highpass', 5000);
        tn('sine', t, 0.004, 0.1, 0.5, 165, 58, { u: 0.03 });
      },
    ],
    swing: [
      0.275,
      0.06,
      0.08,
      (t) => {
        const u = flip('sw');
        nz('pink', t, 0.042, 0.1, 1.7, 'bandpass', u ? 950 : 1250, u ? 1500 : 850, 2.2, { m: 3500 });
        nz('pink', t, 0.035, 0.11, 0.8, 'bandpass', 330, 240, 0.9, { m: 720 });
        nz('white', t + 0.025, 0.012, 0.05, 0.13, 'highpass', 6200);
      },
    ],
    swing3: [
      0.242,
      0.1,
      0.06,
      (t) => {
        nz('pink', t, 0.06, 0.17, 1.9, 'bandpass', 500, 620, 1.9, { m: 2900 });
        nz('pink', t, 0.05, 0.16, 1, 'bandpass', 210, 150, 0.9, { m: 520 });
        nz('white', t + 0.035, 0.018, 0.08, 0.15, 'highpass', 5600);
        tn('sine', t + 0.01, 0.02, 0.16, 0.6, 120, 52, { s: 0.16 });
      },
    ],
    swingH: [
      0.28,
      0.18,
      0.05,
      (t) => {
        nz('pink', t, 0.075, 0.3, 2.2, 'bandpass', 260, 300, 1.5, { m: 2100 });
        nz('pink', t, 0.07, 0.3, 1.3, 'lowpass', 160, 120, 2, { m: 620 });
        nz('white', t + 0.05, 0.025, 0.13, 0.2, 'highpass', 5000, 4200);
        tn('sine', t, 0.04, 0.32, 0.9, 96, 40, { s: 0.3 });
        tn('triangle', t + 0.02, 0.04, 0.2, 0.24, 240, 84, { s: 0.22 });
      },
    ],
    thrust: [
      0.464,
      0.08,
      0.07,
      (t) => {
        nz('pink', t, 0.014, 0.1, 1.9, 'bandpass', 1300, 5200, 2.4, { k: 0.7 });
        nz('pink', t, 0.012, 0.09, 1, 'bandpass', 420, 900, 1);
        nz('white', t + 0.012, 0.008, 0.06, 0.16, 'highpass', 6800);
        tn('triangle', t, 0.003, 0.05, 0.24, 300, 640, { s: 0.05 });
      },
    ],
    plunge: [
      0.172,
      0.15,
      0.04,
      (t) => {
        tn('sine', t, 0.05, 0.4, 0.3, 1560, 380, { s: 0.5, h: 0.08 });
        tn('triangle', t, 0.05, 0.36, 0.1, 1572, 384, { s: 0.5, h: 0.08 });
        nz('pink', t, 0.3, 0.16, 1.4, 'bandpass', 500, 1400, 1.1, { m: 2400 });
      },
    ],
    plungeHit: [
      1.31,
      0.3,
      0.04,
      (t) => {
        click(t, 0.9);
        quake(t, 1, 0.8);
        sh('stone', t, 0.9, 0.55);
        sh('stone2', t + 0.014, 0.7, 0.8);
        sh('debris', t + 0.03, 0.5, 0.9);
        nz('pink', t + 0.02, 0.03, 0.42, 1, 'bandpass', 1500, 240, 1.2);
      },
      [0.5, 0.16, 0.28],
    ],
    chargeOk: [
      0.644,
      0.22,
      0,
      (t) => {
        nt('sine', t, 0.002, 0.45, 0.42, 80);
        nt('sine', t + 0.05, 0.002, 0.7, 0.42, 87);
        nt('sine', t + 0.05, 0.002, 0.3, 0.1, 99);
        nt('triangle', t, 0.002, 0.16, 0.16, 68);
        click(t, 0.14, 5000);
      },
    ],
    hit: [
      0.937,
      0.1,
      0.07,
      (t) => {
        blow(t, 1, 1);
        nz('pink', t, 0.001, 0.1, 2, 'bandpass', 2400, 780, 0.8);
        nz('white', t, 0.0008, 0.045, 0.5, 'bandpass', 4300, 3000, 0.7);
        sh('wood', t, 0.6, 1.25);
        nz('crk', t + 0.008, 0.002, 0.12, 1.4, 'bandpass', 2700, 2000, 0.7);
      },
    ],
    hitH: [
      0.909,
      0.2,
      0.05,
      (t) => {
        blow(t, 1.1, 1.9);
        nz('pink', t, 0.001, 0.19, 2.5, 'bandpass', 2100, 460, 0.75);
        nz('white', t, 0.0008, 0.07, 0.6, 'bandpass', 3800, 2400, 0.7);
        sh('wood', t, 0.85, 0.84);
        sh('stone2', t + 0.01, 0.7, 0.78);
        nz('crk', t + 0.012, 0.002, 0.24, 1.6, 'bandpass', 2300, 1500, 0.7);
      },
      [0.8, 0.05, 0.12],
    ],
    hitS: [
      1.35,
      0.1,
      0.08,
      (t) => {
        click(t, 0.3, 3600);
        tn('triangle', t, 0.001, 0.075, 0.5, 1500, 400, { u: 0.014 });
        tn('sine', t, 0.001, 0.1, 0.6, 260, 100, { u: 0.015 });
        nz('crk', t, 0.001, 0.09, 0.9, 'bandpass', 3400, 2600, 0.8);
      },
    ],
    kill: [
      0.721,
      0.22,
      0.07,
      (t) => {
        blow(t, 0.7, 1.2);
        sh('paper', t + 0.01, 0.95, rr(0.9, 1.15));
        nz('pink', t + 0.06, 0.03, 0.42, 1.8, 'lowpass', 1900, 130, 1.5);
        tn('sine', t + 0.05, 0.02, 0.34, 0.2, 520, 124, { s: 0.32 });
        sh('wood', t + 0.11, 0.3, 1.5);
        sh('tile', t + 0.15, 0.14, 1.4);
      },
    ],
    killBig: [
      0.728,
      0.35,
      0.05,
      (t) => {
        blow(t, 1.1, 2.4);
        sh('paper', t + 0.01, 0.9, 0.72);
        sh('paper', t + 0.13, 0.6, 0.9);
        quake(t + 0.02, 0.6, 0.9);
        fire(t + 0.08, 0.06, 0.15, 0.8, 1.7, 2200);
        sh('debris', t + 0.1, 0.5, 0.8);
        for (const [d, r] of [
          [0.34, 0.5],
          [0.47, 0.72],
          [0.58, 0.62],
        ])
          sh('metal', t + d, 0.4, r, { d: 0.09 });
        tn('sine', t + 0.08, 0.03, 0.8, 0.24, 390, 70, { s: 0.75 });
      },
      [0.7, 0.3, 0.5],
    ],
    sneak: [
      1.05,
      0.3,
      0.001,
      (t) => {
        blow(t, 1.05, 1.6);
        nt('sine', t + 0.004, 0.001, 0.55, 0.3, 92);
        nt('sine', t + 0.004, 0.001, 0.45, 0.22, 99);
        nt('sine', t + 0.03, 0.001, 0.3, 0.1, 104);
        nz('white', t, 0.002, 0.16, 0.5, 'bandpass', 6200, 5200, 3);
        nz('pink', t, 0.001, 0.12, 1.6, 'bandpass', 2600, 700, 0.9);
        sh('paper', t + 0.02, 0.4, 1.3);
      },
      [0.7, 0.08, 0.2],
    ],
    clang: [
      0.936,
      0.22,
      0.05,
      (t) => {
        sh('metal', t, 0.95, rr(0.9, 1.05), { d: 0.13 });
        sh('metal', t + 0.003, 0.4, 1.52, { d: 0.07 });
        sh('wood2', t, 0.8, 0.7);
        tn('sine', t, 0.001, 0.13, 0.8, 200, 92, { u: 0.02 });
        click(t, 0.5, 3400);
      },
    ],
    guardbreak: [
      0.854,
      0.28,
      0.05,
      (t) => {
        blow(t, 1.1, 2);
        sh('wood2', t, 1, 0.66);
        sh('wood', t + 0.02, 0.8, 1.05);
        sh('metal', t, 0.7, 0.62, { d: 0.16 });
        nz('pink', t, 0.001, 0.24, 2, 'bandpass', 2500, 380, 0.8);
        rubble(t + 0.06, 6, 0.34, 0.7, 'wood');
        sh('debris', t + 0.03, 0.3, 1.3);
        tn('triangle', t + 0.01, 0.01, 0.3, 0.2, 900, 210, { s: 0.28 });
      },
      [0.65, 0.1, 0.25],
    ],
    parry: [
      0.582,
      0.42,
      0,
      (t) => {
        click(t, 0.35, 4200);
        for (const [f, g, d] of [
          [1661.2, 0.34, 1.5],
          [1664.3, 0.22, 1.6],
          [2489, 0.26, 1.1],
          [3734, 0.1, 0.6],
          [5590, 0.05, 0.3],
        ])
          tn('sine', t, 0.001, d, g, f * 0.985, f, { s: 0.012 });
        sh('wood', t, 0.3, 1.7);
        nz('white', t, 0.001, 0.09, 0.22, 'bandpass', 7000, 6000, 2.5);
      },
      [0.75, 0.1, 0.25],
    ],
    perfect: [
      0.366,
      0.5,
      0,
      (t) => {
        nz('pink', t, 0.1, 0.035, 1.5, 'bandpass', 700, 2600, 1.3, { m: 3000 });
        nz('white', t + 0.02, 0.08, 0.03, 0.3, 'highpass', 5200);
        const q = t + 0.095;
        for (const [f, g, d] of [
          [1864.7, 0.3, 0.62],
          [1867.6, 0.3, 0.66],
          [3730, 0.05, 0.3],
          [932.3, 0.1, 0.4],
        ])
          tn('sine', q, 0.008, d, g, f);
        for (const [d, g] of [
          [0, 1],
          [0.17, 0.62],
        ]) {
          tn('sine', t + d, 0.003, 0.16, 0.95 * g, 104, 50, { u: 0.03 });
          tn('triangle', t + d, 0.003, 0.08, 0.34 * g, 208, 116, { u: 0.02 });
        }
      },
      [0.5, 0.2, 0.25],
    ],
    hurt: [
      1.3,
      0.16,
      0.05,
      (t) => {
        click(t, 0.55);
        tn('sine', t, 0.0008, 0.24, 0.95, 175, 50, { u: 0.028 });
        tn('triangle', t, 0.0008, 0.1, 0.4, 330, 130, { u: 0.018 });
        nz('pink', t, 0.001, 0.13, 2.1, 'bandpass', 1250, 420, 0.8);
        const b = BQ('lowpass', 1900, 3, voice.V.out);
        b.frequency.setValueAtTime(1900, t);
        b.frequency.exponentialRampToValueAtTime(500, t + 0.22);
        tn('sawtooth', t, 0.003, 0.24, 0.62, 233, 140, { s: 0.2, to: b });
        tn('sawtooth', t, 0.003, 0.22, 0.56, 247, 149, { s: 0.2, to: b });
        nz('crk', t, 0.001, 0.1, 1.6, 'bandpass', 2300, 1500, 0.8);
      },
      [0.55, 0.12, 0.3],
    ],
    die: [
      0.887,
      0.45,
      0.001,
      (t) => {
        blow(t, 1, 2.2);
        nz('pink', t, 0.002, 0.3, 1.8, 'lowpass', 1500, 120);
        const b = BQ('lowpass', 900, 2, voice.V.out);
        b.frequency.setValueAtTime(900, t);
        b.frequency.exponentialRampToValueAtTime(90, t + 1.9);
        tn('triangle', t, 0.03, 1.7, 0.5, 220, 43, { s: 1.7, h: 0.2, to: b });
        tn('triangle', t, 0.03, 1.7, 0.4, 233, 45, { s: 1.7, h: 0.2, to: b });
        sh('wood2', t + 0.33, 0.6, 0.5);
        tn('sine', t + 0.33, 0.002, 0.3, 0.9, 110, 42, { u: 0.03 });
        sh('wood', t + 0.5, 0.3, 0.7);
        const f = trem(t + 0.7, 11, 0.8, 1.4);
        nz('pink', t + 0.7, 0.1, 0.8, 1.4, 'lowpass', 1300, 160, 2, { to: f, h: 0.12 });
        nz('crk', t + 0.7, 0.1, 0.7, 0.7, 'bandpass', 2400, 1500, 0.8);
        nt('sine', t + 0.6, 0.01, 1.5, 0.1, 68);
        tn('sine', t + 1.62, 0.004, 0.12, 0.22, 340, 120, { s: 0.1 });
      },
      [0.3, 1.6, 0.9],
    ],
    step: [0.54, 0.05, 0.12, (t, o) => foot(t, o.mat, 0.34)],
    fstep: [
      0.194,
      0.06,
      0.14,
      (t) => {
        nz('pink', t, 0.012, 0.07, 1, 'bandpass', 620, 420, 0.8);
        tn('sine', t, 0.004, 0.07, 0.4, 105, 66, { u: 0.02 });
        nz('crk', t + 0.02, 0.01, 0.06, 0.5, 'bandpass', 3200, 2600, 1);
        if (r1() < 0.5) sh('wood', t + 0.03, 0.07, 1.9);
      },
    ],
    land: [
      0.32,
      0.1,
      0.08,
      (t, o) => {
        foot(t, o.mat, 1.2);
        tn('sine', t, 0.001, 0.11, 0.5, 160, 62, { u: 0.018 });
        nz('pink', t, 0.001, 0.075, 0.9, 'bandpass', 760, 330, 0.7);
      },
    ],
    landH: [
      0.434,
      0.2,
      0.06,
      (t, o) => {
        foot(t, o.mat, 1.6);
        tn('sine', t, 0.001, 0.28, 0.9, 160, 44, { u: 0.028 });
        tn('triangle', t, 0.001, 0.1, 0.45, 300, 110, { u: 0.018 });
        nz('pink', t, 0.001, 0.18, 1.7, 'bandpass', 1000, 300, 0.7);
        sh('stone2', t, 0.8, 0.64);
        sh('debris', t + 0.02, 0.4, 1.2);
        click(t, 0.4);
      },
    ],
    hop: [
      0.234,
      0.04,
      0.08,
      (t) => {
        nz('pink', t, 0.02, 0.09, 1, 'bandpass', 500, 900, 1, { m: 1500 });
        foot(t, 'stone', 0.3);
      },
    ],
    splash: [
      0.628,
      0.2,
      0.07,
      (t) => {
        tn('sine', t, 0.002, 0.16, 0.7, 170, 68, { u: 0.03 });
        nz('white', t, 0.008, 0.42, 0.9, 'bandpass', 1500, 650, 0.6);
        nz('white', t + 0.02, 0.03, 0.3, 0.22, 'highpass', 3600);
        for (let i = 0; i < 6; i++) bub(t + 0.06 + r1() * 0.4, rr(380, 1200), rr(0.1, 0.3));
      },
    ],
    mud: [
      0.57,
      0.08,
      0.08,
      (t) => {
        nz('pink', t, 0.05, 0.15, 1.2, 'bandpass', 230, 900, 2.4);
        nz('white', t + 0.07, 0.02, 0.09, 0.8, 'bandpass', 1300, 2600, 1.4);
        nz('crk', t + 0.03, 0.03, 0.1, 0.8, 'bandpass', 1500, 2100, 1);
        bub(t + 0.1, 260, 0.5);
        bub(t + 0.16, 340, 0.4);
      },
    ],
    grab: [
      0.472,
      0.06,
      0.1,
      (t) => {
        sh('wood2', t, 0.4, 0.9);
        nz('pink', t, 0.006, 0.06, 0.9, 'bandpass', 800, 1300, 1);
      },
    ],
    rung: [
      0.618,
      0.06,
      0.09,
      (t) => {
        const u = flip('ru');
        sh('wood', t, 0.42, u ? 1.08 : 0.92);
        tn('sine', t, 0.002, 0.05, 0.3, u ? 210 : 186, 130, { u: 0.012 });
      },
    ],
    ladder: [
      0.815,
      0.24,
      0.04,
      (t) => {
        for (let i = 0; i < 9; i++)
          sh(i & 1 ? 'wood' : 'wood2', t + 0.46 * Math.pow(i / 9, 0.8), 0.3 + 0.05 * i, rr(0.9, 1.5));
        nz('pink', t, 0.34, 0.12, 0.9, 'bandpass', 420, 900, 1, { m: 1500 });
        const q = t + 0.5;
        click(q, 0.6);
        sh('wood2', q, 1.1, 0.46);
        sh('wood', q + 0.006, 0.9, 0.7);
        sh('stone', q, 0.9, 0.7);
        tn('sine', q, 0.001, 0.4, 1.3, 130, 42, { u: 0.03 });
        nz('pink', q, 0.002, 0.22, 1.8, 'lowpass', 2600, 200);
        sh('wood2', q + 0.14, 0.55, 0.58);
        sh('wood', q + 0.23, 0.34, 0.64);
        sh('debris', q + 0.01, 0.3, 1.1);
      },
      [0.75, 0.6, 0.3],
    ],
    plank: [
      0.904,
      0.24,
      0.05,
      (t) => {
        click(t, 0.6);
        sh('wood2', t, 1.1, 0.5);
        sh('wood', t + 0.006, 1, 0.74);
        tn('sine', t, 0.001, 0.34, 1, 135, 44, { u: 0.03 });
        nz('pink', t, 0.001, 0.16, 1.2, 'bandpass', 1300, 420, 0.7);
        links(t + 0.05, 5, 0.4, 0.4, 0.8, 1.3);
        groan(t + 0.1, 0.4, 90, 122, 0.7, 620);
        sh('wood2', t + 0.16, 0.5, 0.62);
        sh('wood', t + 0.25, 0.3, 0.7);
      },
      [0.75, 0.1, 0.3],
    ],
    kick: [
      0.635,
      0.12,
      0.05,
      (t) => {
        nz('pink', t, 0.02, 0.05, 0.5, 'bandpass', 700, 1500, 1.2);
        blow(t + 0.03, 0.7, 1.3);
        sh('wood2', t + 0.03, 1, 0.9);
        sh('wood', t + 0.036, 0.9, 0.72);
        nz('pink', t + 0.03, 0.001, 0.08, 1.3, 'bandpass', 1300, 560, 0.8);
        groan(t + 0.06, 0.18, 130, 190, 0.9, 900);
      },
    ],
    shot: [
      0.848,
      0.16,
      0.05,
      (t) => {
        click(t, 0.3, 4000);
        tn('triangle', t, 0.001, 0.13, 0.6, 1480, 420, { u: 0.028 });
        tn('sine', t, 0.001, 0.11, 0.3, 2960, 840, { u: 0.028 });
        tn('sine', t, 0.001, 0.12, 0.8, 190, 62, { u: 0.018 });
        nz('white', t, 0.001, 0.1, 0.5, 'bandpass', 3600, 1500, 1);
        chime(t + 0.01, 80, 0.07, { d: 0.12 });
      },
    ],
    empty: [
      1.35,
      0.04,
      0.05,
      (t) => {
        sh('wood', t, 0.34, 2.1);
        sh('tile', t + 0.055, 0.2, 1.4);
      },
    ],
    drink: [
      0.515,
      0.08,
      0.05,
      (t) => {
        sh('wood', t, 0.3, 1.7);
        tn('sine', t, 0.002, 0.06, 0.3, 420, 760, { s: 0.05 });
        for (const [d, f] of [
          [0.14, 250],
          [0.31, 285],
          [0.47, 325],
        ]) {
          tn('sine', t + d, 0.02, 0.1, 0.55, f, f * 1.75, { s: 0.1 });
          nz('pink', t + d, 0.02, 0.08, 0.6, 'bandpass', f * 2, f * 3.4, 3);
        }
      },
    ],
    heal: [
      0.407,
      0.4,
      0,
      (t) => {
        chord('warm', t, 0.14, 0.25, 1.1, 0.5, 58, 61, 65, 68);
        nz('pink', t, 0.18, 0.7, 0.7, 'bandpass', 700, 900, 1.2, { m: 2200 });
        chime(t + 0.06, 80, 0.2);
        chime(t + 0.15, 85, 0.2);
        chime(t + 0.25, 89, 0.18);
        tn('sine', t, 0.06, 0.5, 0.5, 92.5, 116.5, { s: 0.4 });
      },
    ],
    notice: [
      0.94,
      0.18,
      0.05,
      (t) => {
        const a = trem(t, 52, 0.75, 0.5),
          b = bpf(t, 700, 2100, 0.2, 2.2, a);
        tn('sawtooth', t, 0.05, 0.22, 0.5, 174.6, 330, { s: 0.2, h: 0.04, to: b });
        tn('sawtooth', t, 0.05, 0.22, 0.42, 185, 349, { s: 0.2, h: 0.04, to: b });
        nz('pink', t + 0.12, 0.02, 0.16, 0.75, 'bandpass', 520, 900, 1);
        nz('crk', t + 0.1, 0.01, 0.2, 0.7, 'bandpass', 3300, 2600, 0.9);
        nt('sine', t + 0.17, 0.004, 0.2, 0.16, 78);
      },
    ],
    headfall: [
      0.48,
      0.14,
      0.08,
      (t) => {
        for (const [d, g] of [
          [0, 1],
          [0.105, 0.34],
          [0.165, 0.15],
        ]) {
          const q = t + d;
          sh('wood', q, 0.5 * g, 1.3 + d);
          tn('triangle', q, 0.001, 0.075, 0.5 * g, 430 + 300 * d, 385 + 300 * d);
          nz('crk', q, 0.001, 0.05, 0.9 * g, 'bandpass', 3200, 2600, 0.8);
          sh('stone', q, 0.14 * g, 1.7);
        }
        nz('crk', t + 0.05, 0.04, 0.16, 0.3, 'bandpass', 2600, 2000, 1);
      },
    ], // paper and thin wood on stone, one bounce a call
    ambush: [
      0.483,
      0.2,
      0.05,
      (t) => {
        nz('pink', t, 0.06, 0.12, 2, 'bandpass', 600, 1800, 1.4, { m: 3600 });
        const a = trem(t, 34, 0.8, 0.5),
          b = bpf(t, 700, 420, 0.4, 1.8, a);
        tn('sawtooth', t + 0.02, 0.03, 0.32, 1, 118, 74, { s: 0.35, h: 0.05, to: b });
        tn('sine', t + 0.05, 0.002, 0.16, 0.8, 170, 70, { u: 0.02 });
        sh('wood', t + 0.05, 0.4, 1.1);
        nt('sine', t + 0.07, 0.004, 0.18, 0.18, 78);
        nt('sine', t + 0.07, 0.004, 0.18, 0.16, 77);
      },
      [0.75, 0.1, 0.25],
    ],
    ewind: [
      1,
      0.12,
      0.03,
      (t, o) => {
        const w = WIND[o.mat ?? ''] || WIND.soldier;
        voice.V.l = w[0] * rr(0.95, 1.05);
        w[1](t);
      },
      [0.82, 0.16, 0.2],
    ],
    glint: [
      0.783,
      0.3,
      0.02,
      (t) => {
        tn('sine', t, 0.0015, 0.24, 0.4, 3400, 3560, { s: 0.03 });
        tn('sine', t, 0.0015, 0.18, 0.26, 5070, 5310, { s: 0.03 });
        tn('sine', t, 0.001, 0.09, 0.12, 7300, 7600, { s: 0.02 });
        nz('white', t, 0.001, 0.05, 0.2, 'bandpass', 6400, 7400, 3);
      },
      [0.86, 0.04, 0.1],
    ],
    lock: [
      1,
      0.12,
      0,
      (t) => {
        for (const [d, f] of [
          [0, 2350],
          [0.075, 2794],
        ]) {
          tn('triangle', t + d, 0.001, 0.05, 0.5, f);
          tn('sine', t + d, 0.001, 0.03, 0.2, f * 2.01);
          click(t + d, 0.16, 5000);
        }
      },
    ],
    arrow: [
      0.543,
      0.1,
      0.07,
      (t) => {
        sh('str', t, 0.5, rr(1.5, 1.7), { d: 0.05 });
        tn('triangle', t, 0.001, 0.06, 0.4, 320, 180, { u: 0.01 });
        nz('pink', t, 0.012, 0.2, 1.4, 'bandpass', 3400, 1100, 3.2);
        click(t, 0.2, 3000);
      },
    ],
    throw: [
      0.24,
      0.08,
      0.07,
      (t) => {
        nz('pink', t, 0.06, 0.14, 1.6, 'bandpass', 380, 420, 1.3, { m: 1300 });
        tn('sine', t, 0.02, 0.1, 0.3, 170, 240, { s: 0.08 });
      },
    ],
    eswing: [
      0.256,
      0.1,
      0.08,
      (t) => {
        nz('pink', t, 0.055, 0.14, 2, 'bandpass', 380, 460, 1.6, { m: 1650 });
        nz('pink', t, 0.05, 0.12, 0.9, 'bandpass', 180, 160, 1, { m: 400 });
        nz('crk', t + 0.02, 0.03, 0.1, 0.4, 'bandpass', 2600, 2000, 1);
      },
    ],
    golemSwing: [
      0.298,
      0.22,
      0.05,
      (t) => {
        nz('pink', t, 0.11, 0.28, 2.6, 'bandpass', 170, 190, 1.2, { m: 1050 });
        nz('pink', t, 0.1, 0.26, 1.6, 'lowpass', 120, 90, 2, { m: 420 });
        tn('sine', t, 0.07, 0.3, 0.8, 84, 38, { s: 0.34 });
        nz('crk', t, 0.1, 0.2, 0.6, 'bandpass', 1200, 800, 1);
      },
    ],
    slam: [
      0.909,
      0.4,
      0.04,
      (t) => {
        click(t, 0.9, 2000);
        quake(t, 1.25, 1.1);
        sh('stone', t, 1, 0.42);
        sh('stone2', t + 0.012, 0.9, 0.6);
        sh('stone', t + 0.05, 0.5, 0.8);
        sh('debris', t + 0.03, 0.7, 0.75);
        sh('debris', t + 0.09, 0.35, 1.15);
      },
      [0.4, 0.2, 0.35],
    ],
    stomp: [
      0.898,
      0.18,
      0.08,
      (t) => {
        tn('sine', t, 0.001, 0.22, 0.9, 125, 40, { u: 0.022 });
        tn('triangle', t, 0.001, 0.09, 0.5, 290, 110, { u: 0.016 });
        nz('pink', t, 0.001, 0.12, 1, 'bandpass', 900, 320, 0.7);
        sh('stone2', t, 0.8, 0.62);
        sh('stone', t + 0.014, 0.5, 1.3);
        nz('crk', t + 0.01, 0.002, 0.1, 0.9, 'bandpass', 2100, 1500, 0.8);
      },
    ],
    golemUp: [
      0.554,
      0.4,
      0.03,
      (t) => {
        const a = trem(t, 12, 0.8, 1.7, 'triangle'),
          b = trem(t, 7.3, 0.7, 1.7, 'sawtooth');
        nz('pink', t, 0.4, 0.5, 1.3, 'bandpass', 210, 380, 1.2, { h: 0.6, to: a });
        nz('pink', t + 0.1, 0.4, 0.5, 1.1, 'bandpass', 900, 1500, 1.4, { h: 0.5, to: b });
        tn('sine', t, 0.5, 0.6, 0.4, 36, 58, { s: 1.4, h: 0.4 });
        groan(t + 0.2, 1, 58, 84, 1.8, 380);
        rubble(t + 0.1, 14, 1.3, 0.9, 'stone2');
        sh('debris', t + 0.5, 0.7, 0.8);
        quake(t + 1.18, 0.55, 0.6);
        sh('stone', t + 1.18, 1, 0.55);
        fire(t + 1.2, 0.06, 0.1, 0.5, 0.8, 1800);
      },
      [0.5, 1.3, 0.5],
    ],
    crack: [
      0.849,
      0.4,
      0.04,
      (t) => {
        click(t, 1, 2000);
        quake(t, 0.9, 0.7);
        for (const [d, r, g] of [
          [0, 0.8, 1],
          [0.022, 1.1, 0.8],
          [0.05, 0.62, 0.9],
          [0.085, 1.3, 0.5],
        ])
          sh('stone', t + d, g, r);
        sh('tile', t + 0.01, 0.5, 0.7);
        sh('debris', t + 0.02, 0.9, 1.1);
        sh('debris', t + 0.1, 0.6, 0.75);
        nz('pink', t, 0.001, 0.26, 2.2, 'bandpass', 3000, 600, 0.7);
        for (const f of [622, 933]) tn('sine', t, 0.001, 0.5, 0.16, f);
      },
      [0.4, 0.2, 0.4],
    ],
    angler: [
      0.649,
      0.25,
      0.06,
      (t) => {
        const a = trem(t, 25, 0.85, 0.8, 'sawtooth'),
          b = bpf(t, 480, 1050, 0.2, 2, a),
          c = bpf(t, 1500, 2300, 0.3, 2.6, a),
          lo = BQ('lowpass', 380, 2, a);
        for (const [f, v, to] of [
          [92, 3.2, b],
          [97, 3, c],
          [92.5, 1, lo],
        ] as const) {
          const o = tn('sawtooth', t, 0.05, 0.4, v, f, f * 0.7, { s: 0.5, h: 0.14, to }),
            n = SRC('pink', 0.8),
            k = G(9, o.frequency);
          n.loop = true;
          n.connect(k);
          n.start(t, r1());
          fin(n, t + 0.65);
        }
        nz('pink', t, 0.04, 0.36, 0.6, 'bandpass', 620, 480, 1.6, { m: 1500, h: 0.08, to: a });
        nz('white', t, 0.03, 0.3, 0.12, 'highpass', 3000, 3000, 0, { to: a });
        for (let i = 0; i < 6; i++) bub(t + 0.05 + r1() * 0.4, rr(240, 700), rr(0.3, 0.6));
      },
      [0.8, 0.15, 0.3],
    ],
    moth: [
      0.12,
      0.12,
      0.12,
      (t) => {
        const a = trem(t, rr(36, 46), 0.95, 0.5, 'triangle');
        nz('pink', t, 0.04, 0.18, 2, 'bandpass', 1500, 1300, 1.2, { m: 2300, h: 0.08, to: a });
        nz('crk', t, 0.03, 0.2, 0.8, 'bandpass', 4200, 3400, 1, { to: a });
      },
    ],
    boom: [
      0.713,
      0.4,
      0.05,
      (t) => {
        click(t, 0.8, 1600);
        quake(t, 1.2, 1);
        nz('pink', t, 0.003, 0.7, 2.6, 'lowpass', 5200, 160);
        fire(t + 0.02, 0.02, 0.06, 0.6, 1.4, 2600);
        sh('debris', t + 0.04, 0.5, 0.9);
        sh('wood', t, 0.7, 0.5);
      },
      [0.45, 0.2, 0.4],
    ],
    barrel: [
      0.947,
      0.16,
      0.07,
      (t) => {
        sh('wood2', t, 1, 0.78);
        sh('wood', t + 0.006, 0.9, 0.7);
        tn('sine', t, 0.001, 0.16, 0.55, 150, 96, { u: 0.03 });
        tn('triangle', t, 0.001, 0.1, 0.4, 330, 236, { u: 0.02 });
        nz('pink', t, 0.001, 0.07, 0.9, 'bandpass', 1100, 500, 0.8);
        sh('metal', t + 0.01, 0.2, 0.9, { d: 0.04 });
        click(t, 0.4, 2000);
      },
    ],
    roll: [
      0.29,
      0.08,
      0.1,
      (t) => {
        nz('pink', t, 0.07, 0.17, 1.1, 'lowpass', 330, 240, 2, { h: 0.06 });
        nz('pink', t, 0.07, 0.17, 0.9, 'bandpass', 560, 420, 1.1, { h: 0.06, to: trem(t, rr(15, 21), 0.7, 0.35) });
        sh('wood2', t + rr(0.02, 0.1), 0.6, rr(0.6, 0.74));
        nz('crk', t, 0.05, 0.15, 0.8, 'bandpass', 1500, 1200, 1, { h: 0.06 });
      },
    ],
    jar: [
      1.12,
      0.18,
      0.07,
      (t) => {
        sh('tile', t, 0.9, 0.7);
        sh('tile', t + 0.008, 0.7, 1.05);
        tn('sine', t, 0.001, 0.07, 0.5, 390, 280, { u: 0.02 });
        for (let i = 0; i < 8; i++) {
          const u = r1();
          sh('tile', t + 0.03 + u * 0.3, 0.55 * (1.1 - u), rr(0.8, 1.7));
        }
        nz('crk', t, 0.001, 0.14, 1.4, 'bandpass', 3000, 2200, 0.7);
        nz('white', t, 0.001, 0.05, 0.4, 'bandpass', 4200, 3000, 1);
      },
    ],
    crate: [
      0.835,
      0.16,
      0.07,
      (t) => {
        blow(t, 0.6, 1.2);
        sh('wood', t, 1, 0.8);
        sh('wood2', t + 0.015, 0.8, 1.02);
        rubble(t + 0.04, 6, 0.32, 0.75, 'wood');
        nz('crk', t, 0.001, 0.2, 1.8, 'bandpass', 1500, 1000, 0.7);
        nz('pink', t, 0.001, 0.1, 1.1, 'bandpass', 1300, 500, 0.8);
      },
    ],
    wallbreak: [
      0.692,
      0.4,
      0.05,
      (t) => {
        click(t, 0.7);
        quake(t, 1, 0.9);
        rubble(t, 10, 0.7, 0.9);
        rubble(t + 0.1, 6, 0.8, 0.7, 'stone2');
        sh('debris', t + 0.02, 0.9, 0.8);
        sh('debris', t + 0.2, 0.6, 1.1);
        nz('pink', t + 0.05, 0.1, 0.8, 1.5, 'lowpass', 1300, 200);
      },
      [0.5, 0.3, 0.4],
    ],
    crackhit: [
      1.19,
      0.2,
      0.06,
      (t) => {
        blow(t, 0.7, 1.1);
        sh('stone', t, 0.9, 0.9);
        sh('stone2', t + 0.01, 0.6, 1.2);
        sh('debris', t + 0.02, 0.4, 1.4);
      },
    ],
    tick: [
      1.03,
      0.1,
      0.1,
      (t) => {
        sh('wood', t, 0.5, 1.8);
        click(t, 0.24, 3400);
        tn('triangle', t, 0.001, 0.04, 0.2, 980, 760, { s: 0.03 });
      },
    ],
    chain: [
      0.658,
      0.22,
      0.04,
      (t) => {
        links(t, 10, 0.5, 0.5);
        sh('metal', t + 0.5, 0.6, 0.6, { d: 0.12 });
        tn('sine', t + 0.5, 0.002, 0.14, 0.5, 140, 78, { u: 0.02 });
      },
    ],
    bell: [
      0.934,
      0.55,
      0.006,
      (t) => {
        sh('bell', t, 1.5, 1);
        sh('bell', t, 0.5, 1.0005, { ft: 'highpass', f: 420 });
        sh('metal', t, 0.8, 0.42, { d: 0.12 });
        sh('wood2', t, 0.9, 0.62);
        tn('sine', t, 0.001, 0.22, 0.6, 125, 58, { u: 0.03 });
        nz('pink', t, 0.001, 0.1, 1, 'bandpass', 1500, 700, 0.8);
      },
      [0.35, 1.2, 1.6],
    ],
    bellC: [
      1.01,
      0.5,
      0.006,
      (t) => {
        sh('bell', t, 1.2, 0.8, { ft: 'lowpass', f: 1500, d: 1.4 });
        sh('bell', t + 0.004, 0.6, 0.846, { ft: 'lowpass', f: 900, d: 1 });
        sh('metal', t, 0.9, 0.34, { d: 0.2 });
        nz('crk', t + 0.01, 0.002, 0.34, 1, 'bandpass', 760, 430, 2.4);
        sh('wood2', t, 0.9, 0.56);
        tn('sine', t, 0.001, 0.22, 0.7, 108, 50, { u: 0.03 });
      },
      [0.35, 1.2, 1.6],
    ], // the fallen one: cracked, so it buzzes and dies early
    bellS: [
      0.95,
      0.5,
      0.01,
      (t) => {
        sh('bell', t, 0.5, 1.002, { ft: 'highpass', f: 200, d: 0.7 });
        sh('metal', t, 0.2, 1.1, { d: 0.06 });
      },
    ],
    lever: [
      0.664,
      0.2,
      0.04,
      (t) => {
        groan(t, 0.2, 150, 210, 1.3, 800);
        sh('metal', t, 0.4, 0.72, { d: 0.04 });
        const q = t + 0.17;
        sh('wood2', q, 1, 0.8);
        sh('wood', q + 0.004, 0.8, 0.66);
        sh('metal', q, 0.9, 0.56, { d: 0.1 });
        tn('sine', q, 0.001, 0.16, 0.6, 160, 58, { u: 0.02 });
        nz('pink', q, 0.001, 0.06, 1, 'bandpass', 1500, 700, 0.8);
        click(q, 0.5);
      },
    ],
    gate: [
      0.579,
      0.5,
      0.02,
      (t) => {
        links(t, 8, 0.5, 0.7, 0.5, 0.95);
        quake(t + 0.06, 0.35, 0.5);
        const a = trem(t, 10.5, 0.55, 3.1, 'triangle'),
          b = trem(t, 6.7, 0.75, 3.1, 'sawtooth');
        nz('pink', t + 0.1, 0.5, 0.5, 1.6, 'lowpass', 105, 95, 3, { h: 2, to: a });
        nz('pink', t + 0.15, 0.5, 0.5, 1.5, 'bandpass', 330, 460, 1.1, { h: 1.9, to: b });
        nz('pink', t + 0.2, 0.5, 0.5, 0.8, 'bandpass', 1050, 1500, 1.6, { h: 1.8, to: b });
        nz('crk', t + 0.3, 0.5, 0.6, 0.7, 'bandpass', 2400, 1900, 0.9, { h: 1.6 });
        groan(t + 0.3, 1.1, 66, 92, 1.8, 420);
        groan(t + 1.4, 1.3, 58, 80, 2, 380);
        groan(t + 0.9, 0.8, 170, 215, 1, 900);
        links(t + 0.6, 11, 2.2, 0.4, 0.6, 1.2);
        const q = t + 3;
        quake(q, 0.9, 1.1);
        click(q, 0.8, 1600);
        sh('stone', q, 1, 0.4);
        sh('wood2', q + 0.008, 1.1, 0.4);
        sh('stone2', q + 0.02, 0.8, 0.62);
        sh('debris', q + 0.04, 0.7, 0.8);
        links(q + 0.08, 5, 0.5, 0.34, 0.6, 1);
        tn('sine', t + 0.2, 0.8, 0.8, 0.3, 41, 47, { s: 2.6, h: 1.4 });
      },
      [0.35, 3.3, 0.9],
    ],
    bars: [
      0.461,
      0.35,
      0.03,
      (t) => {
        sh('metal', t, 0.6, 0.5, { d: 0.1 });
        const a = trem(t, 23, 0.8, 1.2, 'sawtooth');
        nz('pink', t + 0.05, 0.2, 0.2, 2, 'bandpass', 1500, 2300, 3, { h: 0.65, to: a });
        nz('pink', t + 0.05, 0.2, 0.2, 1.8, 'bandpass', 320, 420, 2, { h: 0.65, to: a });
        links(t + 0.1, 9, 0.95, 0.3, 0.9, 1.3);
        const q = t + 1.1;
        sh('metal', q, 1, 0.4, { d: 0.2 });
        sh('metal', q + 0.01, 0.5, 0.61, { d: 0.15 });
        tn('sine', q, 0.001, 0.3, 1, 130, 48, { u: 0.03 });
        sh('stone', q, 0.5, 0.7);
      },
      [0.6, 1, 0.4],
    ],
    bolt: [
      0.373,
      0.22,
      0.04,
      (t) => {
        nz('pink', t, 0.04, 0.08, 1.8, 'bandpass', 1500, 2700, 4, { h: 0.12 });
        nz('pink', t, 0.04, 0.08, 1, 'bandpass', 480, 640, 2, { h: 0.12 });
        const q = t + 0.24;
        sh('metal', q, 0.8, 0.55, { d: 0.08 });
        sh('wood2', q, 0.8, 0.7);
        tn('sine', q, 0.001, 0.14, 0.8, 170, 74, { u: 0.02 });
        groan(t + 0.36, 0.62, 96, 150, 1.3, 620);
        sh('wood2', t + 1.02, 0.7, 0.42);
        tn('sine', t + 1.02, 0.001, 0.2, 0.7, 110, 52, { u: 0.02 });
      },
    ],
    locked: [
      0.882,
      0.16,
      0.04,
      (t) => {
        for (const [d, g] of [
          [0, 1],
          [0.12, 0.8],
          [0.2, 0.4],
        ]) {
          sh('wood2', t + d, 0.8 * g, 0.74);
          sh('wood', t + d + 0.004, 0.7 * g, 0.62);
          sh('metal', t + d + 0.006, 0.5 * g, 0.84, { d: 0.035 });
          tn('sine', t + d, 0.001, 0.09, 0.45 * g, 150, 84, { u: 0.02 });
          nz('pink', t + d, 0.001, 0.05, 0.6 * g, 'bandpass', 900, 500, 0.9);
        }
      },
    ],
    lid: [
      0.327,
      0.4,
      0.03,
      (t) => {
        sh('stone', t, 0.5, 0.5);
        const a = trem(t, 9, 0.6, 1.7, 'triangle'),
          b = trem(t, 17, 0.7, 1.7, 'sawtooth');
        nz('pink', t, 0.2, 0.2, 3, 'bandpass', 210, 300, 1.4, { h: 1.15, to: a });
        nz('pink', t, 0.2, 0.2, 1.6, 'bandpass', 760, 1050, 1.3, { h: 1.15, to: b });
        nz('crk', t, 0.2, 0.3, 0.8, 'bandpass', 2100, 1700, 0.9, { h: 1.1 });
        tn('sine', t, 0.3, 0.4, 0.6, 44, 50, { h: 0.9 });
        const q = t + 1.55;
        quake(q, 0.85, 0.7);
        sh('stone', q, 0.9, 0.46);
        sh('stone2', q + 0.012, 0.6, 0.7);
        sh('debris', q + 0.03, 0.3, 1);
      },
      [0.55, 1.5, 0.5],
    ],
    winch: [
      0.377,
      0.3,
      0.04,
      (t) => {
        sh('wood2', t, 1, 0.7);
        sh('metal', t, 0.5, 0.5, { d: 0.08 });
        tn('sine', t, 0.001, 0.16, 0.6, 130, 58, { u: 0.025 });
        for (let i = 0; i < 9; i++) {
          const q = t + 0.12 + 1.05 * Math.pow(i / 9, 0.8);
          sh('metal', q, 0.55, rr(0.8, 0.95), { d: 0.035 });
          sh('wood', q + 0.006, 0.5, 0.9);
        }
        groan(t + 0.08, 0.95, 74, 118, 1.8, 560);
        nz('pink', t, 0.4, 0.5, 0.7, 'lowpass', 260, 320, 2, { h: 0.3 });
        nz('pink', t, 0.3, 0.5, 0.5, 'bandpass', 620, 820, 1.4, { h: 0.4 });
      },
    ],
    liftGo: [
      0.545,
      0.3,
      0.03,
      (t) => {
        sh('metal', t, 0.9, 0.52, { d: 0.1 });
        sh('wood2', t + 0.008, 0.9, 0.66);
        sh('wood', t, 0.7, 0.9);
        tn('sine', t, 0.001, 0.2, 0.7, 140, 50, { u: 0.025 });
        click(t, 0.4);
        nz('pink', t + 0.05, 0.4, 0.5, 0.9, 'bandpass', 210, 360, 1.6, { h: 0.2 });
        nz('pink', t + 0.05, 0.4, 0.5, 0.5, 'bandpass', 700, 1000, 2, {
          h: 0.2,
          to: trem(t, 14, 0.7, 1.2, 'sawtooth'),
        });
        tn('triangle', t + 0.06, 0.3, 0.55, 0.22, 104, 156, { s: 0.8, h: 0.1 });
        links(t + 0.12, 6, 0.6, 0.4, 0.8, 1.2);
      },
    ],
    ratchet: [
      0.697,
      0.12,
      0.08,
      (t) => {
        sh('wood', t, 0.3, 1.15, { f: 2600 });
        sh('metal', t + 0.004, 0.07, 1.2, { d: 0.02 });
        tn('sine', t, 0.002, 0.05, 0.24, 160, 104, { u: 0.012 });
      },
    ],
    liftStop: [
      0.619,
      0.32,
      0.04,
      (t) => {
        quake(t, 0.6, 0.5);
        sh('metal', t, 0.8, 0.4, { d: 0.14 });
        sh('wood2', t + 0.008, 0.9, 0.42);
        links(t + 0.08, 6, 0.4, 0.26, 0.8, 1.3);
        sh('debris', t + 0.03, 0.2, 1.2);
      },
    ],
    valve: [
      0.486,
      0.35,
      0.03,
      (t) => {
        for (const [d, f] of [
          [0, 1],
          [0.52, 1.09],
          [1.04, 1.17],
        ]) {
          const a = trem(t + d, 38, 0.45, 0.45, 'triangle'),
            b = bpf(t + d, 1100 * f, 1500 * f, 0.35, 2, a),
            o = tn('sawtooth', t + d, 0.1, 0.14, 1.5, 296 * f, 372 * f, { s: 0.32, h: 0.12, to: b });
          const n = SRC('pink', 1),
            k = G(14, o.frequency);
          n.loop = true;
          n.connect(k);
          n.start(t + d, r1());
          fin(n, t + d + 0.4);
          tn('triangle', t + d, 0.1, 0.14, 0.2, 592 * f, 744 * f, { s: 0.32, h: 0.12, to: a });
          nz('pink', t + d, 0.08, 0.14, 0.5, 'bandpass', 420, 560, 1.6, { h: 0.14 });
          sh('metal', t + d + 0.36, 0.7, 0.6, { d: 0.05 });
        }
        sh('metal', t + 1.5, 1, 0.42, { d: 0.16 });
        sh('wood2', t + 1.5, 0.8, 0.6);
        tn('sine', t + 1.5, 0.001, 0.24, 0.8, 130, 50, { u: 0.025 });
        nz('pink', t + 1, 0.5, 0.4, 0.55, 'bandpass', 500, 900, 0.8, { h: 0.1 });
      },
      [0.6, 1.4, 0.5],
    ],
    gush: [
      0.495,
      0.4,
      0.001,
      (t) => {
        quake(t, 0.5, 0.5);
        nz('pink', t, 0.06, 0.9, 1.4, 'lowpass', 240, 260, 1, { m: 1300, h: 0.8 });
        nz('white', t + 0.04, 0.08, 1.1, 1, 'bandpass', 1500, 620, 0.5, { h: 0.7 });
        nz('white', t + 0.1, 0.12, 0.9, 0.22, 'highpass', 3800, 3000, 0, { h: 0.6 });
        nz('pink', t + 0.3, 0.4, 1, 0.7, 'bandpass', 420, 210, 3, { h: 0.5 });
        for (let i = 0; i < 11; i++) {
          const u = i / 11;
          bub(t + 0.5 + 1.7 * u, 760 - 380 * u + rr(-60, 60), 0.3);
        }
      },
      [0.5, 1.8, 0.5],
    ],
    drain: [
      0.577,
      0.45,
      0.001,
      (t) => {
        const a = trem(t, 1.7, 0.4, 5.2),
          b = trem(t, 2.9, 0.5, 5.2);
        nz('pink', t, 0.5, 1.3, 1, 'lowpass', 520, 210, 1, { h: 3, to: a });
        nz('white', t, 0.6, 1.4, 1, 'bandpass', 1150, 560, 0.5, { h: 2.6, to: b });
        nz('pink', t, 0.5, 1.3, 0.7, 'bandpass', 640, 420, 0.8, { h: 2.8, to: a });
        nz('white', t, 0.5, 1.2, 0.2, 'highpass', 4200, 3000, 0, { h: 2.2, to: b });
        nz('pink', t, 0.4, 1, 0.6, 'lowpass', 70, 58, 5, { h: 3 });
        nz('pink', t + 1.4, 1.2, 1, 0.8, 'bandpass', 300, 150, 6, { m: 620, h: 0.8 });
        for (let i = 0; i < 13; i++) {
          const u = i / 13;
          bub(t + 3.2 + 1.7 * Math.pow(u, 0.85), 520 - 300 * u + rr(-30, 30), 0.3 + 0.3 * u);
        }
        nz('pink', t + 4.5, 0.16, 0.34, 1.2, 'bandpass', 300, 130, 4, { m: 560 });
      },
      [0.45, 4, 0.9],
    ],
    groove: [
      0.469,
      0.6,
      0,
      (t) => {
        [73, 75, 80, 82, 85, 87, 92, 94, 97, 99].forEach((m, i) => {
          const q = t + 0.06 + i * 0.17;
          tn('sine', q, 0.05, 0.8, 0.16 - i * 0.008, mf(m));
          tn('sine', q, 0.04, 0.4, 0.05 - i * 0.003, mf(m) * 2.003);
        });
        const b = bpf(t, 750, 5200, 1.8, 5);
        nz('pink', t, 0.3, 0.5, 1.6, 'highpass', 300, 300, 0, { h: 1.1, to: b });
        tn('sine', t, 0.4, 0.9, 0.3, 46.25, 92.5, { s: 1.8, h: 0.7 });
      },
      [0.7, 1.4, 0.8],
    ],
    // the reward: the hub's motif in full, over the hub's chord. It gains a voice with every shortcut, like the hub itself
    shortcut: [
      0.574,
      0.55,
      0,
      (t) => {
        const T0 = [0, 0.15, 0.3, 0.52, 0.8, 0.98];
        M.forEach((m, i) => {
          const q = t + 0.05 + T0[i],
            v = [0.6, 0.66, 0.74, 1, 0.8, 0.86][i];
          key(q, m, v * 0.55, i > 4 ? 2.6 : 1.5);
          chime(q, m + 12, v * (0.1 + 0.02 * S.n));
          if (S.n > 2) nt('sine', q, 0.003, 0.9, 0.07, m + 24);
        });
        chord('warm', t, 0.3, 1.3, 2.2, 0.3, 49, 56, 58, 65);
        chord('warm', t + 0.9, 0.5, 0.5, 2, 0.2, 70, 75);
        chord('glass', t + 0.5, 0.8, 0.6, 2, 0.13, 80, 87);
        tn(W.bass, t, 0.03, 2.2, 0.34, mf(42), undefined, { h: 0.7 });
        if (S.n > 1)
          for (const [i, m] of [
            [0, 61],
            [1, 65],
            [2, 68],
            [3, 73],
            [4, 77],
            [5, 80],
          ])
            sh('kal', t + 1.25 + i * 0.11, 0.2 - i * 0.015, mf(m) / 415.305);
        chime(t + 1.5, 99, 0.09);
        chime(t + 1.66, 104, 0.06);
      },
      [0.25, 2.1, 1.2],
    ],
    kindle: [
      0.441,
      0.5,
      0,
      (t) => {
        sh('tile', t, 0.5, 1.3);
        click(t, 0.4, 4000);
        sh('tile', t + 0.09, 0.3, 1.5);
        const q = t + 0.16;
        nz('pink', q, 0.1, 0.8, 2.6, 'lowpass', 200, 240, 1, { m: 1900 });
        tn('sine', q, 0.06, 0.6, 0.9, 58, 96, { s: 0.3 });
        fire(q + 0.1, 0.2, 0.7, 1.4, 0.9, 1300);
        chord('warm', q + 0.1, 0.6, 1.4, 2.4, 0.34, 49, 56, 58, 65);
        chord('warm', q + 0.5, 0.8, 0.8, 2.4, 0.2, 68, 73);
        chord('glass', q + 0.8, 0.9, 0.4, 2.2, 0.12, 80, 87);
        tn(W.bass, q + 0.05, 0.12, 2.6, 0.36, mf(42), undefined, { h: 1.1 });
        [68, 73, 75, 80].forEach((m, i) => key(q + 0.55 + i * 0.24, m, 0.3 + i * 0.05, 2.4));
        chime(q + 1.55, 92, 0.12);
        chime(q + 1.8, 87, 0.1);
      },
      [0.2, 2.2, 1.6],
    ],
    kindleS: [
      0.443,
      0.42,
      0.01,
      (t, o) => {
        click(t, 0.3, 4200);
        sh('tile', t, 0.22, 1.5);
        const q = t + 0.06,
          n = M[((((Number(o.mat) | 0) - 1) % 6) + 6) % 6];
        nz('pink', q, 0.05, 0.5, 1.7, 'lowpass', 220, 240, 1, { m: 1700 });
        fire(q, 0.1, 0.3, 0.8, 0.7, 1200);
        chord('warm', q, 0.2, 0.5, 1.6, 0.34, 49, 56, n - 12);
        key(q + 0.1, n, 0.5, 2.2);
        chime(q + 0.1, n + 12, 0.12);
      },
      [0.6, 0.5, 0.6],
    ], // every lantern sings the next note of the motif
    rest: [
      0.443,
      0.45,
      0,
      (t) => {
        chord('warm', t, 0.25, 0.5, 1.6, 0.34, 49, 56, 63, 68);
        fire(t, 0.12, 0.3, 0.8, 0.5, 900);
        key(t + 0.1, 75, 0.34, 2.2);
        key(t + 0.34, 80, 0.3, 2.4);
        tn('sine', t, 0.05, 0.7, 0.3, 92, 104, { s: 0.4 });
        nz('pink', t, 0.06, 0.2, 0.6, 'bandpass', 700, 1100, 1);
      },
    ],
    level: [
      0.328,
      0.5,
      0,
      (t) => {
        [65, 70, 73, 77, 80, 84].forEach((m, i) => {
          key(t + i * 0.075, m, 0.4 + i * 0.03, 1.5);
          chime(t + i * 0.075, m + 12, 0.08);
        });
        chord('warm', t + 0.1, 0.3, 0.5, 1.5, 0.3, 54, 61, 65, 68);
        chord('glass', t + 0.4, 0.3, 0.3, 1.4, 0.14, 84, 89);
        nz('pink', t, 0.4, 0.6, 1.1, 'bandpass', 600, 1800, 1.2, { m: 4200 });
        tn('sine', t, 0.02, 0.5, 0.7, 92.5, 185, { s: 0.45 });
      },
    ],
    item: [
      0.569,
      0.3,
      0,
      (t) => {
        chime(t, 87, 0.4, { d: 0.12 });
        chime(t + 0.07, 92, 0.44, { d: 0.2 });
        nt('sine', t, 0.003, 0.14, 0.22, 75);
        nt('sine', t + 0.07, 0.003, 0.3, 0.22, 80);
      },
    ],
    itemBig: [
      0.352,
      0.5,
      0,
      (t) => {
        [73, 80, 87, 89].forEach((m, i) => {
          key(t + i * 0.095, m, 0.46, 1.9);
          chime(t + i * 0.095, m + 12, 0.11);
        });
        chord('warm', t + 0.1, 0.3, 0.6, 1.4, 0.3, 54, 61, 68);
        chord('glass', t + 0.3, 0.3, 0.5, 1.4, 0.13, 80, 87);
        tn(W.soft, t, 0.01, 1.1, 0.4, mf(42));
      },
      [0.6, 0.9, 0.7],
    ],
    // the finds: each rule has a sound of its own
    // a dead lantern remembers: every one that glows up beside you adds the next note of the song the lamp in the plaza sings
    memo: [
      0.297,
      0.75,
      0,
      (t, o) => {
        const m = [68, 73, 75, 80, 77, 75, 78, 77, 73, 75, 73, 75, 80, 77, 75, 73][(Number(o.mat) | 0) % 16];
        key(t, m, 0.4, 2.2);
        chime(t + 0.01, m + 12, 0.09);
        tn('sine', t, 0.012, 0.9, 0.1, mf(m) * 2);
      },
    ],
    mush: [
      0.478,
      0.25,
      0.05,
      (t) => {
        tn('sine', t, 0.004, 0.3, 0.9, 140, 420, { s: 0.09 });
        tn('triangle', t + 0.06, 0.01, 0.26, 0.34, 420, 240, { s: 0.24 });
        nz('pink', t, 0.004, 0.12, 1.4, 'lowpass', 420, 160, 1.2);
        nz('pink', t + 0.02, 0.03, 0.3, 0.4, 'bandpass', 900, 1700, 1.2);
      },
    ],
    cat: [
      0.181,
      0.15,
      0.04,
      (t) => {
        tn('triangle', t, 0.05, 0.14, 0.5, 560, 850, { s: 0.13, h: 0.05 });
        tn('sine', t + 0.2, 0.02, 0.2, 0.34, 850, 590, { s: 0.2 });
        nz('pink', t, 0.05, 0.2, 0.2, 'bandpass', 1500, 2100, 4);
        const a = trem(t + 0.45, 25, 0.95, 1.7, 'sawtooth');
        nz('pink', t + 0.5, 0.14, 0.3, 1.8, 'bandpass', 210, 190, 1.2, { h: 1, to: a });
        nz('pink', t + 0.5, 0.14, 0.3, 1.2, 'lowpass', 125, 115, 1, { h: 1, to: a });
      },
    ],
    wave: [
      0.196,
      0.3,
      0.04,
      (t) => {
        nz('pink', t, 0.05, 0.42, 2.4, 'bandpass', 380, 300, 1, { m: 1900 });
        fire(t + 0.02, 0.06, 0.16, 0.3, 1.5, 2400);
        tn('sine', t, 0.02, 0.34, 0.7, 130, 52, { s: 0.3 });
        nz('white', t + 0.04, 0.05, 0.26, 0.2, 'highpass', 4600, 3200);
      },
    ],
    breathe: [
      0.5,
      0.5,
      0.1,
      (t) => {
        nz('pink', t, 0.24, 0.34, 1.1, 'bandpass', 520, 900, 2.2, { m: 1500 });
        nz('pink', t + 0.5, 0.1, 0.42, 0.9, 'bandpass', 700, 380, 2, { m: 1300 });
        sh('wood', t + 0.46, 0.08, 0.7);
      },
    ], // somebody waits here
    maskOn: [
      0.45,
      0.4,
      0,
      (t) => {
        sh('paper', t, 0.8, 0.8);
        sh('wood', t + 0.03, 0.4, 0.8);
        nz('pink', t, 0.12, 0.4, 1, 'lowpass', 420, 180, 1);
        chord('warm', t + 0.06, 0.1, 0.5, 1, 0.4, 46, 52, 58);
        tn('sawtooth', t + 0.05, 0.1, 0.5, 0.16, 92, 87, { s: 0.5 });
      },
    ],
    maskOff: [
      0.45,
      0.3,
      0,
      (t) => {
        sh('paper', t, 0.8, 1.15);
        nz('pink', t, 0.03, 0.24, 0.8, 'bandpass', 700, 1700, 1.2);
        nt('sine', t + 0.04, 0.01, 0.3, 0.2, 80);
      },
    ],
    regain: [
      0.229,
      0.5,
      0,
      (t) => {
        nz('pink', t, 0.32, 0.16, 2, 'bandpass', 500, 1500, 1.4, { m: 3400 });
        chord('warm', t, 0.34, 0.2, 1.3, 0.5, 56, 63, 68);
        tn('sine', t, 0.3, 0.5, 0.7, 70, 104, { s: 0.34 });
        [68, 75, 80].forEach((m, i) => key(t + 0.3 + i * 0.08, m, 0.5, 1.7));
        chime(t + 0.47, 92, 0.14);
        fire(t + 0.28, 0.05, 0.1, 0.5, 0.8, 1700);
      },
      [0.6, 0.6, 0.6],
    ],
    part: [
      0.34,
      0.6,
      0,
      (t) => {
        nz('pink', t, 0.55, 0.9, 1.7, 'bandpass', 340, 980, 1.1);
        nz('white', t + 0.35, 0.6, 0.3, 1.5, 'highpass', 2600, 4300, 0);
        chime(t + 0.55, 80, 0.07);
        chime(t + 0.85, 87, 0.06);
        chime(t + 1.2, 92, 0.04);
      },
    ],
    zone: [
      0.314,
      0.7,
      0,
      (t) => {
        chord('warm', t, 0.9, 0.5, 2, 0.42, 46, 53, 58, 65);
        chord('glass', t + 0.5, 0.9, 0.1, 1.8, 0.12, 77);
      },
    ],
    read: [
      0.246,
      0.12,
      0.06,
      (t) => {
        nz('pink', t, 0.03, 0.1, 0.8, 'bandpass', 1900, 2600, 1);
        sh('stone', t, 0.16, 1.5);
        nz('crk', t + 0.02, 0.02, 0.1, 0.5, 'bandpass', 3600, 3000, 1);
        nt('sine', t + 0.02, 0.01, 0.3, 0.1, 80);
      },
    ],
    fog: [
      0.154,
      0.7,
      0,
      (t) => {
        nz('pink', t, 0.45, 0.8, 2.2, 'bandpass', 380, 420, 1.5, { m: 1250 });
        nz('white', t + 0.1, 0.4, 0.7, 0.26, 'bandpass', 3000, 2000, 1.2, { m: 5200 });
        chord('vox', t + 0.1, 0.4, 0.1, 1, 0.34, 53, 60, 66);
        tn('sine', t, 0.3, 0.9, 0.6, 62, 44);
      },
      [0.6, 0.8, 0.6],
    ],
    bird: [
      0.202,
      0.14,
      0.08,
      (t) => {
        for (let i = 0; i < 8; i++)
          nz('pink', t + i * (0.062 + i * 0.004), 0.014, 0.055, 2 * (1 - i * 0.1), 'bandpass', 900, 700, 1.1, {
            m: 1700 + 60 * i,
          });
        tn('sine', t, 0.01, 0.06, 0.12, 1900, 2500, { s: 0.05 });
      },
    ],
    feather: [
      0.344,
      0.22,
      0.04,
      (t) => {
        for (let i = 0; i < 7; i++) {
          nz('white', t + i * 0.014, 0.004, 0.09, 0.6, 'bandpass', rr(3400, 5200), rr(1800, 2400), 3);
        }
        nz('pink', t, 0.03, 0.22, 2, 'bandpass', 700, 420, 1.2, { m: 2000 });
        tn('sine', t, 0.002, 0.16, 0.14, 4186);
        tn('sine', t, 0.002, 0.16, 0.7, 170, 66, { u: 0.025 });
      },
    ],
    flame: [
      0.276,
      0.14,
      0.1,
      (t) => {
        fire(t, 0.05, 0.05, 0.2, 1.5, 1900);
        nz('pink', t, 0.05, 0.2, 1.6, 'lowpass', 240, 200, 2, { h: 0.05 });
      },
    ],
    peck: [
      1.44,
      0.26,
      0.05,
      (t) => {
        nz('pink', t, 0.012, 0.06, 1, 'bandpass', 1800, 700, 1.2);
        const q = t + 0.008;
        blow(q, 1.1, 1.5);
        sh('stone', q, 1, 0.72);
        sh('wood', q, 0.8, 1.45);
        sh('stone2', q + 0.012, 0.6, 1);
        sh('debris', q + 0.02, 0.36, 1.3);
      },
      [0.8, 0.05, 0.15],
    ],
    leap: [
      0.445,
      0.3,
      0.04,
      (t) => {
        quake(t, 0.5, 0.4);
        for (const [d, g] of [
          [0.02, 1],
          [0.2, 0.7],
        ]) {
          nz('pink', t + d, 0.07, 0.2, 2.6 * g, 'bandpass', 260, 260, 1.1, { m: 1000 });
          nz('pink', t + d, 0.06, 0.18, 2 * g, 'lowpass', 130, 90, 3, { m: 300 });
        }
        sh('debris', t, 0.24, 1.1);
      },
    ],
    scrape: [
      0.218,
      0.16,
      0.1,
      (t) => {
        const a = trem(t, rr(58, 74), 0.85, 0.3, 'sawtooth');
        nz('pink', t, 0.025, 0.07, 2.6, 'bandpass', 1250, 1750, 1.5, { h: 0.06, to: a });
        nz('pink', t, 0.02, 0.07, 1.6, 'bandpass', 360, 420, 1.4, { h: 0.06 });
        sh('stone', t + 0.02, 0.24, 1.3);
      },
    ],
    bossIntro: [
      0.523,
      0.5,
      0.001,
      (t) => {
        nz('pink', t, 1, 0.25, 1.4, 'lowpass', 60, 90, 3, { m: 260 });
        nz('pink', t, 1, 0.2, 0.9, 'bandpass', 240, 420, 0.9, { m: 900 });
        nz('white', t + 0.2, 0.88, 0.12, 0.9, 'bandpass', 700, 1500, 0.8, { m: 5200 });
        tn('sine', t, 0.9, 0.4, 0.5, 34, 58, { s: 1.1 });
        chord('vox', t, 0.95, 0.06, 0.4, 0.8, 41, 47, 53, 59);
        quake(t, 0.7, 1);
        sh('stone', t, 0.8, 0.5);
        quake(t + 0.56, 0.6, 0.8);
        sh('stone2', t + 0.56, 0.8, 0.55);
        links(t + 0.3, 5, 0.7, 0.3, 0.5, 0.8);
      },
      [0.6, 1.6, 0.5],
    ],
    bossScream: [
      0.295,
      0.7,
      0.03,
      (t) => {
        scream(t, 1.45, 1, 1);
      },
      [0.35, 1.1, 0.7],
    ],
    bossDie: [
      0.374,
      0.75,
      0.001,
      (t) => {
        scream(t, 1.9, 1, 0.8);
        quake(t, 0.8, 1.2);
        for (let i = 0; i < 5; i++) {
          const q = t + 0.55 + i * 0.34;
          quake(q, 0.42 - i * 0.04, 0.6);
          sh('debris', q, 0.6, 0.8 + i * 0.1);
          sh('paper', q + 0.03, 0.6, 0.6 + i * 0.08);
        }
        fire(t + 1.3, 0.5, 0.4, 1.3, 0.8, 2200);
        tn('sine', t + 1.2, 0.3, 1.8, 0.6, 87, 34, { s: 2 });
        chord('warm', t + 2, 0.8, 0.8, 2.2, 0.62, 42, 49, 56, 58, 65);
        chord('glass', t + 2.2, 0.8, 0.6, 2, 0.2, 80, 87);
        [68, 73, 75].forEach((m, i) => {
          key(t + 2.6 + i * 0.3, m, 0.55, 2.4);
          chime(t + 2.6 + i * 0.3, m + 12, 0.16);
        });
      },
      [0.15, 3, 1.4],
    ],
    uiMove: [
      0.514,
      0.06,
      0,
      (t) => {
        sh('kal', t, 0.3, mf(80) / 415.305, { d: 0.03 });
        sh('wood', t, 0.1, 2.2);
      },
    ],
    uiOk: [
      0.402,
      0.16,
      0,
      (t) => {
        sh('kal', t, 0.5, mf(73) / 415.305, { d: 0.1 });
        sh('kal', t + 0.06, 0.55, mf(80) / 415.305, { d: 0.16 });
        tn('sine', t, 0.002, 0.08, 0.2, 139);
      },
    ],
    uiBack: [
      0.299,
      0.12,
      0,
      (t) => {
        sh('kal', t, 0.5, mf(75) / 415.305, { d: 0.08 });
        sh('kal', t + 0.06, 0.5, mf(68) / 415.305, { d: 0.12 });
      },
    ],
    pause: [
      0.284,
      0.2,
      0,
      (t) => {
        sh('kal', t, 0.5, mf(68) / 415.305, { d: 0.12 });
        sh('kal', t + 0.05, 0.4, mf(61) / 415.305, { d: 0.16 });
        nz('pink', t, 0.02, 0.16, 1, 'lowpass', 900, 200, 2);
      },
    ],
    ending: [
      0.553,
      0.75,
      0,
      (t) => {
        quake(t, 0.8, 1.4);
        nz('pink', t, 0.9, 1.1, 1.1, 'lowpass', 140, 300, 1, { m: 3800 });
        nz('white', t + 0.2, 0.8, 0.7, 0.22, 'bandpass', 1200, 2400, 0.8, { m: 6000 });
        tn('sine', t, 0.8, 1.6, 0.8, 46, 92, { s: 1.1, h: 0.3 });
        fire(t + 0.7, 0.2, 1, 1.8, 0.5, 1800);
        chord('warm', t + 0.7, 0.6, 1.8, 2.8, 0.7, 42, 49, 56, 61, 68);
        chord('warm', t + 0.9, 0.7, 1.5, 2.8, 0.42, 73, 80);
        chord('glass', t + 1, 0.8, 1.2, 2.8, 0.2, 85, 92);
        tn(W.bass, t + 0.7, 0.5, 3, 0.5, mf(42), undefined, { h: 1.2 });
        [68, 73, 75, 80, 85, 87, 92, 97].forEach((m, i) => chime(t + 0.95 + i * 0.12, m, 0.5 - i * 0.035));
      },
      [0.4, 1.6, 1.6],
    ],
  };
  // how loud each effect is meant to be: dB below full scale, K-weighted, loudest tenth of a second. The levels above were calibrated to this,
  // and it decides who gives way when too much happens at once
  const DB: Record<string, number> = {};
  for (const [d, l] of Object.entries({
    9: 'boom',
    10: 'plungeHit slam crack',
    11: 'bossDie ending',
    12: 'hitH killBig guardbreak wallbreak bell bellC gate bossScream',
    13: 'sneak hurt die bossIntro',
    14: 'ladder plank golemUp lid drain gush kindle peck',
    15: 'kill shortcut leap',
    16: 'hit clang parry golemSwing angler bars liftStop',
    17: 'ambush crate level regain kindleS',
    18: 'maskOn swingH perfect ewind kick stomp barrel bolt liftGo valve itemBig',
    19: 'wave landH jar crackhit lever winch feather',
    20: 'chargeOk hitS shot heal glint mush',
    21: 'splash arrow locked groove rest fog flame scrape',
    22: 'swing3 notice bellS item',
    23: 'maskOff thrust lock eswing chain',
    24: 'dash plunge mud roll',
    25: 'swing throw',
    26: 'breathe land drink bird cat',
    27: 'moth zone uiOk',
    28: 'pause memo',
    29: 'tick uiBack',
    30: 'grab empty',
    31: 'headfall hop read',
    32: 'rung',
    33: 'ratchet',
    34: 'fstep uiMove',
    36: 'step',
  }))
    for (const k of l.split(' ')) DB[k] = Math.pow(10, -Number(d) / 20);
  for (const k of ['ewind', 'glint', 'lock', 'hurt', 'shortcut']) DB[k] *= 6; // warnings are never the ones that give way
  const sfx: Engine<unknown>['sfx'] = (name, o = {}) => {
    const R = SFX[name];
    if (!R || (C.state !== 'running' && !offline)) return;
    const t = C.currentTime,
      vol = clamp(o.vol ?? 1, 0, 1.5),
      id = name === 'ewind' ? name + o.mat : name;
    if (vol < 0.012 || t - (lastT[id] ?? -9) < 0.035) return;
    let load = 0;
    for (let i = vs.length - 1; i >= 0; i--)
      if (vs[i].end < t) vs.splice(i, 1);
      else load += vs[i].src.length;
    while (vs.length >= 24 || load > 190) {
      let q = -1,
        m = vol * DB[name];
      vs.forEach((v, i) => {
        const l = v.lv * Math.exp((-3 * (t - v.t0)) / (v.end - v.t0));
        if (l < m) {
          m = l;
          q = i;
        }
      });
      if (q < 0) return;
      const v = vs.splice(q, 1)[0];
      load -= v.src.length;
      v.out.gain.setTargetAtTime(0, t, 0.008);
      for (const n of v.src)
        try {
          n.stop(t + 0.05);
        } catch {
          /* もう止まっている */
        }
    } // too much at once: the quietest gives way
    lastT[id] = t;
    if (name === 'shortcut' || name === 'kindle') playing.quiet = t + 3.6;
    const lp = clamp(o.lp ?? 0, 0, 1),
      pan = clamp(o.pan ?? 0, -1, 1) * 0.8,
      out = G(vol * R[0] * (1 - 0.3 * lp));
    let n: AudioNode = out;
    if (lp > 0.03) {
      n = BQ('lowpass', 15000 * Math.pow(0.022, lp), -2);
      out.connect(n);
    }
    const snd = G(R[1] * 0.42 * (1 + lp * 0.5), sRev);
    n.connect(snd);
    const bus = R[2] ? sBus : cBus;
    if (Math.abs(pan) > 0.02) {
      const p = PAN(pan, bus);
      n.connect(p);
      n = p;
    } else n.connect(bus);
    const v: Voice = {
      out,
      src: [],
      end: 0,
      last: null,
      t0: t,
      lv: vol * DB[name],
      p: 1 + rn() * R[2],
      l: rr(0.9, 1.06),
    };
    voice.V = v;
    R[3](t + 0.004, o);
    if (v.last)
      v.last.onended = () => {
        v.out.disconnect();
        snd.disconnect();
        n.disconnect();
      };
    vs.push(v);
    if (R[4] && vol > 0.25) duck(1 - (1 - R[4][0]) * Math.min(1, vol), R[4][1], R[4][2]);
  };
  return { sfx, SFX };
};
