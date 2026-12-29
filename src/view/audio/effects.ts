// 効果音
import type { Effect, Engine, Voice } from './types';
import { randomBetween, randomUnit, midiToHz, randomSigned } from './random';
import { MOTIF } from './scores';
import { clamp } from '../../math/numbers';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';
import type { EffectVoices } from './effect_voices';

export const createEffects = (mixer: Mixer, instruments: Instruments, effectVoices: EffectVoices) => {
  const {
    context,
    playing,
    createFilter,
    createSource,
    createGain,
    gameMood,
    offline,
    effectReverb,
    blowBus,
    cleanBus,
    createPanner,
    duck,
  } = mixer;
  const { waves } = instruments;
  const {
    current,
    addTremolo,
    addBandpass,
    noise,
    tone,
    strike,
    bubble,
    flip,
    click,
    quake,
    note,
    blow,
    fire,
    rubble,
    footstep,
    links,
    groan,
    chime,
    chord,
    stopAt,
    key,
    scream,
    lastPlayed,
    voices,
  } = effectVoices;

  // the intake before a blow: a third of a second, rising, cut short. One register and one matter for every kind of husk, so the ear knows who it
  // is before the eye does. [level, recipe]
  const WINDUPS: Record<string, [level: number, play: (time: number) => void]> = {
    soldier: [
      0.865,
      (time) => {
        const tremolo = addTremolo(time, 37, 0.75, 0.36, 'sawtooth'),
          bandpass = addBandpass(time, 850, 1700, 0.26, 2, tremolo);
        noise('pink', time, 0.21, 0.08, 0.9, 'bandpass', 900, 1900, 1.4, { peakHz: 2100, to: tremolo });
        tone('sawtooth', time, 0.2, 0.08, 0.8, 233, 349, { slide: 0.26, to: bandpass });
        noise('crk', time, 0.2, 0.08, 1, 'bandpass', 2600, 3400, 0.8);
      },
    ], // paper rasp
    shield: [
      1.28,
      (time) => {
        const tremolo = addTremolo(time, 16, 0.7, 0.4, 'sawtooth'),
          bandpass = addBandpass(time, 310, 500, 0.3, 2.6, tremolo);
        tone('sawtooth', time, 0.2, 0.1, 2.2, 78, 117, { slide: 0.3, to: bandpass });
        noise('pink', time, 0.2, 0.1, 0.35, 'bandpass', 380, 600, 2, { to: tremolo });
        for (const [delay, rate, level] of [
          [0.02, 0.66, 0.5],
          [0.14, 0.74, 0.75],
          [0.22, 0.82, 1],
        ])
          strike('wood2', time + delay, level, rate);
      },
    ], // wood under strain
    watch: [
      0.579,
      (time) => {
        strike('metal', time, 0.3, 1.5, { damping: 0.03 });
        noise('white', time, 0.24, 0.07, 0.8, 'bandpass', 2400, 5400, 5);
        noise('pink', time, 0.22, 0.07, 0.5, 'bandpass', 1500, 3000, 4);
        for (const [frequency, level] of [
          [1175, 0.3],
          [2380, 0.2],
          [3560, 0.1],
        ])
          tone('sine', time, 0.22, 0.12, level, frequency, frequency * 1.19, { slide: 0.28 });
      },
    ], // cold steel drawn
    golem: [
      0.757,
      (time) => {
        const tremolo = addTremolo(time, 11, 0.65, 0.5, 'triangle');
        noise('pink', time, 0.26, 0.12, 0.9, 'lowpass', 150, 260, 3, { to: tremolo });
        noise('pink', time, 0.26, 0.12, 1.1, 'bandpass', 420, 760, 1.2, { to: tremolo });
        tone('sine', time, 0.26, 0.12, 0.42, 46, 70, { slide: 0.34 });
        tone('triangle', time, 0.26, 0.12, 0.5, 92, 140, { slide: 0.34, to: tremolo });
        strike('stone2', time + 0.03, 0.6, 0.5);
        strike('stone', time + 0.17, 0.7, 0.56);
        strike('stone2', time + 0.27, 0.9, 0.62);
      },
    ], // stone turning on stone
    digger: [
      0.55,
      (time) => {
        strike('wood2', time, 0.5, 1.1);
        noise('pink', time, 0.22, 0.08, 1.1, 'bandpass', 520, 1300, 1.8, { peakHz: 1500 });
        noise('crk', time, 0.2, 0.08, 1.1, 'bandpass', 1900, 2600, 0.8);
        tone('triangle', time, 0.22, 0.08, 0.5, 131, 208, { slide: 0.27 });
      },
    ], // a spade pulled out of the earth
    sexton: [
      0.61,
      (time) => {
        const tremolo = addTremolo(time, 9, 0.6, 0.6, 'triangle');
        strike('wood2', time, 0.8, 0.5);
        strike('stone2', time + 0.06, 0.5, 0.7);
        noise('pink', time, 0.36, 0.12, 1.2, 'bandpass', 260, 620, 1.4, { to: tremolo });
        tone('sawtooth', time, 0.34, 0.12, 0.5, 52, 78, { slide: 0.44, to: tremolo });
        tone('sine', time, 0.34, 0.12, 0.5, 52, 78, { slide: 0.44 });
      },
    ], // the long handle creaks and the load shifts
    angler: [
      1.09,
      (time) => {
        const tremolo = addTremolo(time, 24, 0.8, 0.42, 'sawtooth'),
          bandpass = addBandpass(time, 460, 1250, 0.28, 1.8, tremolo);
        for (const frequency of [82, 87])
          tone('sawtooth', time, 0.2, 0.09, 1.6, frequency, frequency * 1.5, { slide: 0.28, to: bandpass });
        noise('pink', time, 0.2, 0.09, 0.5, 'bandpass', 500, 1100, 1.6, { to: tremolo });
        bubble(time + 0.08, 300, 0.5);
        bubble(time + 0.16, 390, 0.6);
        bubble(time + 0.23, 500, 0.7);
      },
    ], // wet throat
    moth: [
      0.699,
      (time) => {
        const tremolo = addTremolo(time, 52, 0.95, 0.4, 'triangle');
        noise('pink', time, 0.2, 0.08, 1.4, 'bandpass', 2500, 4200, 2, { to: tremolo });
        tone('triangle', time, 0.2, 0.08, 0.16, 1397, 1865, { slide: 0.27, to: tremolo });
      },
    ], // wings speeding up
    archer: [
      0.951,
      (time) => {
        const tremolo = addTremolo(time, 29, 0.6, 0.42, 'sawtooth'),
          bandpass = addBandpass(time, 1200, 2200, 0.3, 3.4, tremolo);
        tone('sawtooth', time, 0.24, 0.06, 2.4, 262, 440, { slide: 0.3, to: bandpass });
        tone('triangle', time, 0.24, 0.06, 0.1, 262, 440, { slide: 0.3 });
        noise('crk', time, 0.22, 0.07, 0.7, 'bandpass', 1700, 2500, 2);
        strike('wood', time, 0.3, 1.5);
      },
    ], // a string drawn tight
    thrower: [
      1.34,
      (time) => {
        for (const [delay, rate, level] of [
          [0, 0.5, 0.45],
          [0.085, 0.56, 0.55],
          [0.155, 0.62, 0.7],
          [0.21, 0.7, 0.85],
          [0.255, 0.78, 1],
        ]) {
          strike('tile', time + delay, level, rate);
          tone('triangle', time + delay, 0.001, 0.05, 0.3 * level, 990 * rate, 900 * rate);
        }
        noise('crk', time, 0.2, 0.08, 0.8, 'bandpass', 1500, 2200, 1);
      },
    ], // clay rattling in a hand
  };

  // name: [level, room, pitch spread, recipe(start, options), duck [music level, hold, release]]
  const EFFECTS: Record<string, Effect> = {
    dash: [
      0.246,
      0.1,
      0.07,
      (time) => {
        noise('pink', time, 0.03, 0.19, 1.5, 'bandpass', 480, 620, 0.9, { peakHz: 2500 });
        noise('white', time + 0.01, 0.02, 0.1, 0.1, 'highpass', 5000);
        tone('sine', time, 0.004, 0.1, 0.5, 165, 58, { fall: 0.03 });
      },
    ],
    swing: [
      0.275,
      0.06,
      0.08,
      (time) => {
        const isOdd = flip('sw');
        noise('pink', time, 0.042, 0.1, 1.7, 'bandpass', isOdd ? 950 : 1250, isOdd ? 1500 : 850, 2.2, { peakHz: 3500 });
        noise('pink', time, 0.035, 0.11, 0.8, 'bandpass', 330, 240, 0.9, { peakHz: 720 });
        noise('white', time + 0.025, 0.012, 0.05, 0.13, 'highpass', 6200);
      },
    ],
    swing3: [
      0.242,
      0.1,
      0.06,
      (time) => {
        noise('pink', time, 0.06, 0.17, 1.9, 'bandpass', 500, 620, 1.9, { peakHz: 2900 });
        noise('pink', time, 0.05, 0.16, 1, 'bandpass', 210, 150, 0.9, { peakHz: 520 });
        noise('white', time + 0.035, 0.018, 0.08, 0.15, 'highpass', 5600);
        tone('sine', time + 0.01, 0.02, 0.16, 0.6, 120, 52, { slide: 0.16 });
      },
    ],
    swingH: [
      0.28,
      0.18,
      0.05,
      (time) => {
        noise('pink', time, 0.075, 0.3, 2.2, 'bandpass', 260, 300, 1.5, { peakHz: 2100 });
        noise('pink', time, 0.07, 0.3, 1.3, 'lowpass', 160, 120, 2, { peakHz: 620 });
        noise('white', time + 0.05, 0.025, 0.13, 0.2, 'highpass', 5000, 4200);
        tone('sine', time, 0.04, 0.32, 0.9, 96, 40, { slide: 0.3 });
        tone('triangle', time + 0.02, 0.04, 0.2, 0.24, 240, 84, { slide: 0.22 });
      },
    ],
    thrust: [
      0.464,
      0.08,
      0.07,
      (time) => {
        noise('pink', time, 0.014, 0.1, 1.9, 'bandpass', 1300, 5200, 2.4, { glideShare: 0.7 });
        noise('pink', time, 0.012, 0.09, 1, 'bandpass', 420, 900, 1);
        noise('white', time + 0.012, 0.008, 0.06, 0.16, 'highpass', 6800);
        tone('triangle', time, 0.003, 0.05, 0.24, 300, 640, { slide: 0.05 });
      },
    ],
    plunge: [
      0.172,
      0.15,
      0.04,
      (time) => {
        tone('sine', time, 0.05, 0.4, 0.3, 1560, 380, { slide: 0.5, hold: 0.08 });
        tone('triangle', time, 0.05, 0.36, 0.1, 1572, 384, { slide: 0.5, hold: 0.08 });
        noise('pink', time, 0.3, 0.16, 1.4, 'bandpass', 500, 1400, 1.1, { peakHz: 2400 });
      },
    ],
    plungeHit: [
      1.31,
      0.3,
      0.04,
      (time) => {
        click(time, 0.9);
        quake(time, 1, 0.8);
        strike('stone', time, 0.9, 0.55);
        strike('stone2', time + 0.014, 0.7, 0.8);
        strike('debris', time + 0.03, 0.5, 0.9);
        noise('pink', time + 0.02, 0.03, 0.42, 1, 'bandpass', 1500, 240, 1.2);
      },
      [0.5, 0.16, 0.28],
    ],
    chargeOk: [
      0.644,
      0.22,
      0,
      (time) => {
        note('sine', time, 0.002, 0.45, 0.42, 80);
        note('sine', time + 0.05, 0.002, 0.7, 0.42, 87);
        note('sine', time + 0.05, 0.002, 0.3, 0.1, 99);
        note('triangle', time, 0.002, 0.16, 0.16, 68);
        click(time, 0.14, 5000);
      },
    ],
    hit: [
      0.937,
      0.1,
      0.07,
      (time) => {
        blow(time, 1, 1);
        noise('pink', time, 0.001, 0.1, 2, 'bandpass', 2400, 780, 0.8);
        noise('white', time, 0.0008, 0.045, 0.5, 'bandpass', 4300, 3000, 0.7);
        strike('wood', time, 0.6, 1.25);
        noise('crk', time + 0.008, 0.002, 0.12, 1.4, 'bandpass', 2700, 2000, 0.7);
      },
    ],
    hitH: [
      0.909,
      0.2,
      0.05,
      (time) => {
        blow(time, 1.1, 1.9);
        noise('pink', time, 0.001, 0.19, 2.5, 'bandpass', 2100, 460, 0.75);
        noise('white', time, 0.0008, 0.07, 0.6, 'bandpass', 3800, 2400, 0.7);
        strike('wood', time, 0.85, 0.84);
        strike('stone2', time + 0.01, 0.7, 0.78);
        noise('crk', time + 0.012, 0.002, 0.24, 1.6, 'bandpass', 2300, 1500, 0.7);
      },
      [0.8, 0.05, 0.12],
    ],
    hitS: [
      1.35,
      0.1,
      0.08,
      (time) => {
        click(time, 0.3, 3600);
        tone('triangle', time, 0.001, 0.075, 0.5, 1500, 400, { fall: 0.014 });
        tone('sine', time, 0.001, 0.1, 0.6, 260, 100, { fall: 0.015 });
        noise('crk', time, 0.001, 0.09, 0.9, 'bandpass', 3400, 2600, 0.8);
      },
    ],
    kill: [
      0.721,
      0.22,
      0.07,
      (time) => {
        blow(time, 0.7, 1.2);
        strike('paper', time + 0.01, 0.95, randomBetween(0.9, 1.15));
        noise('pink', time + 0.06, 0.03, 0.42, 1.8, 'lowpass', 1900, 130, 1.5);
        tone('sine', time + 0.05, 0.02, 0.34, 0.2, 520, 124, { slide: 0.32 });
        strike('wood', time + 0.11, 0.3, 1.5);
        strike('tile', time + 0.15, 0.14, 1.4);
      },
    ],
    killBig: [
      0.728,
      0.35,
      0.05,
      (time) => {
        blow(time, 1.1, 2.4);
        strike('paper', time + 0.01, 0.9, 0.72);
        strike('paper', time + 0.13, 0.6, 0.9);
        quake(time + 0.02, 0.6, 0.9);
        fire(time + 0.08, 0.06, 0.15, 0.8, 1.7, 2200);
        strike('debris', time + 0.1, 0.5, 0.8);
        for (const [delay, rate] of [
          [0.34, 0.5],
          [0.47, 0.72],
          [0.58, 0.62],
        ])
          strike('metal', time + delay, 0.4, rate, { damping: 0.09 });
        tone('sine', time + 0.08, 0.03, 0.8, 0.24, 390, 70, { slide: 0.75 });
      },
      [0.7, 0.3, 0.5],
    ],
    sneak: [
      1.05,
      0.3,
      0.001,
      (time) => {
        blow(time, 1.05, 1.6);
        note('sine', time + 0.004, 0.001, 0.55, 0.3, 92);
        note('sine', time + 0.004, 0.001, 0.45, 0.22, 99);
        note('sine', time + 0.03, 0.001, 0.3, 0.1, 104);
        noise('white', time, 0.002, 0.16, 0.5, 'bandpass', 6200, 5200, 3);
        noise('pink', time, 0.001, 0.12, 1.6, 'bandpass', 2600, 700, 0.9);
        strike('paper', time + 0.02, 0.4, 1.3);
      },
      [0.7, 0.08, 0.2],
    ],
    clang: [
      0.936,
      0.22,
      0.05,
      (time) => {
        strike('metal', time, 0.95, randomBetween(0.9, 1.05), { damping: 0.13 });
        strike('metal', time + 0.003, 0.4, 1.52, { damping: 0.07 });
        strike('wood2', time, 0.8, 0.7);
        tone('sine', time, 0.001, 0.13, 0.8, 200, 92, { fall: 0.02 });
        click(time, 0.5, 3400);
      },
    ],
    guardbreak: [
      0.854,
      0.28,
      0.05,
      (time) => {
        blow(time, 1.1, 2);
        strike('wood2', time, 1, 0.66);
        strike('wood', time + 0.02, 0.8, 1.05);
        strike('metal', time, 0.7, 0.62, { damping: 0.16 });
        noise('pink', time, 0.001, 0.24, 2, 'bandpass', 2500, 380, 0.8);
        rubble(time + 0.06, 6, 0.34, 0.7, 'wood');
        strike('debris', time + 0.03, 0.3, 1.3);
        tone('triangle', time + 0.01, 0.01, 0.3, 0.2, 900, 210, { slide: 0.28 });
      },
      [0.65, 0.1, 0.25],
    ],
    parry: [
      0.582,
      0.42,
      0,
      (time) => {
        click(time, 0.35, 4200);
        for (const [frequency, level, decay] of [
          [1661.2, 0.34, 1.5],
          [1664.3, 0.22, 1.6],
          [2489, 0.26, 1.1],
          [3734, 0.1, 0.6],
          [5590, 0.05, 0.3],
        ])
          tone('sine', time, 0.001, decay, level, frequency * 0.985, frequency, { slide: 0.012 });
        strike('wood', time, 0.3, 1.7);
        noise('white', time, 0.001, 0.09, 0.22, 'bandpass', 7000, 6000, 2.5);
      },
      [0.75, 0.1, 0.25],
    ],
    perfect: [
      0.366,
      0.5,
      0,
      (time) => {
        noise('pink', time, 0.1, 0.035, 1.5, 'bandpass', 700, 2600, 1.3, { peakHz: 3000 });
        noise('white', time + 0.02, 0.08, 0.03, 0.3, 'highpass', 5200);
        const flashTime = time + 0.095;
        for (const [frequency, level, decay] of [
          [1864.7, 0.3, 0.62],
          [1867.6, 0.3, 0.66],
          [3730, 0.05, 0.3],
          [932.3, 0.1, 0.4],
        ])
          tone('sine', flashTime, 0.008, decay, level, frequency);
        for (const [delay, level] of [
          [0, 1],
          [0.17, 0.62],
        ]) {
          tone('sine', time + delay, 0.003, 0.16, 0.95 * level, 104, 50, { fall: 0.03 });
          tone('triangle', time + delay, 0.003, 0.08, 0.34 * level, 208, 116, { fall: 0.02 });
        }
      },
      [0.5, 0.2, 0.25],
    ],
    hurt: [
      1.3,
      0.16,
      0.05,
      (time) => {
        click(time, 0.55);
        tone('sine', time, 0.0008, 0.24, 0.95, 175, 50, { fall: 0.028 });
        tone('triangle', time, 0.0008, 0.1, 0.4, 330, 130, { fall: 0.018 });
        noise('pink', time, 0.001, 0.13, 2.1, 'bandpass', 1250, 420, 0.8);
        const filter = createFilter('lowpass', 1900, 3, current.voice.output);
        filter.frequency.setValueAtTime(1900, time);
        filter.frequency.exponentialRampToValueAtTime(500, time + 0.22);
        tone('sawtooth', time, 0.003, 0.24, 0.62, 233, 140, { slide: 0.2, to: filter });
        tone('sawtooth', time, 0.003, 0.22, 0.56, 247, 149, { slide: 0.2, to: filter });
        noise('crk', time, 0.001, 0.1, 1.6, 'bandpass', 2300, 1500, 0.8);
      },
      [0.55, 0.12, 0.3],
    ],
    die: [
      0.887,
      0.45,
      0.001,
      (time) => {
        blow(time, 1, 2.2);
        noise('pink', time, 0.002, 0.3, 1.8, 'lowpass', 1500, 120);
        const filter = createFilter('lowpass', 900, 2, current.voice.output);
        filter.frequency.setValueAtTime(900, time);
        filter.frequency.exponentialRampToValueAtTime(90, time + 1.9);
        tone('triangle', time, 0.03, 1.7, 0.5, 220, 43, { slide: 1.7, hold: 0.2, to: filter });
        tone('triangle', time, 0.03, 1.7, 0.4, 233, 45, { slide: 1.7, hold: 0.2, to: filter });
        strike('wood2', time + 0.33, 0.6, 0.5);
        tone('sine', time + 0.33, 0.002, 0.3, 0.9, 110, 42, { fall: 0.03 });
        strike('wood', time + 0.5, 0.3, 0.7);
        const tremolo = addTremolo(time + 0.7, 11, 0.8, 1.4);
        noise('pink', time + 0.7, 0.1, 0.8, 1.4, 'lowpass', 1300, 160, 2, { to: tremolo, hold: 0.12 });
        noise('crk', time + 0.7, 0.1, 0.7, 0.7, 'bandpass', 2400, 1500, 0.8);
        note('sine', time + 0.6, 0.01, 1.5, 0.1, 68);
        tone('sine', time + 1.62, 0.004, 0.12, 0.22, 340, 120, { slide: 0.1 });
      },
      [0.3, 1.6, 0.9],
    ],
    step: [0.54, 0.05, 0.12, (time, options) => footstep(time, options.variant, 0.34)],
    fstep: [
      0.194,
      0.06,
      0.14,
      (time) => {
        noise('pink', time, 0.012, 0.07, 1, 'bandpass', 620, 420, 0.8);
        tone('sine', time, 0.004, 0.07, 0.4, 105, 66, { fall: 0.02 });
        noise('crk', time + 0.02, 0.01, 0.06, 0.5, 'bandpass', 3200, 2600, 1);
        if (randomUnit() < 0.5) strike('wood', time + 0.03, 0.07, 1.9);
      },
    ],
    land: [
      0.32,
      0.1,
      0.08,
      (time, options) => {
        footstep(time, options.variant, 1.2);
        tone('sine', time, 0.001, 0.11, 0.5, 160, 62, { fall: 0.018 });
        noise('pink', time, 0.001, 0.075, 0.9, 'bandpass', 760, 330, 0.7);
      },
    ],
    landH: [
      0.434,
      0.2,
      0.06,
      (time, options) => {
        footstep(time, options.variant, 1.6);
        tone('sine', time, 0.001, 0.28, 0.9, 160, 44, { fall: 0.028 });
        tone('triangle', time, 0.001, 0.1, 0.45, 300, 110, { fall: 0.018 });
        noise('pink', time, 0.001, 0.18, 1.7, 'bandpass', 1000, 300, 0.7);
        strike('stone2', time, 0.8, 0.64);
        strike('debris', time + 0.02, 0.4, 1.2);
        click(time, 0.4);
      },
    ],
    hop: [
      0.234,
      0.04,
      0.08,
      (time) => {
        noise('pink', time, 0.02, 0.09, 1, 'bandpass', 500, 900, 1, { peakHz: 1500 });
        footstep(time, 'stone', 0.3);
      },
    ],
    splash: [
      0.628,
      0.2,
      0.07,
      (time) => {
        tone('sine', time, 0.002, 0.16, 0.7, 170, 68, { fall: 0.03 });
        noise('white', time, 0.008, 0.42, 0.9, 'bandpass', 1500, 650, 0.6);
        noise('white', time + 0.02, 0.03, 0.3, 0.22, 'highpass', 3600);
        for (let i = 0; i < 6; i++)
          bubble(time + 0.06 + randomUnit() * 0.4, randomBetween(380, 1200), randomBetween(0.1, 0.3));
      },
    ],
    mud: [
      0.57,
      0.08,
      0.08,
      (time) => {
        noise('pink', time, 0.05, 0.15, 1.2, 'bandpass', 230, 900, 2.4);
        noise('white', time + 0.07, 0.02, 0.09, 0.8, 'bandpass', 1300, 2600, 1.4);
        noise('crk', time + 0.03, 0.03, 0.1, 0.8, 'bandpass', 1500, 2100, 1);
        bubble(time + 0.1, 260, 0.5);
        bubble(time + 0.16, 340, 0.4);
      },
    ],
    grab: [
      0.472,
      0.06,
      0.1,
      (time) => {
        strike('wood2', time, 0.4, 0.9);
        noise('pink', time, 0.006, 0.06, 0.9, 'bandpass', 800, 1300, 1);
      },
    ],
    rung: [
      0.618,
      0.06,
      0.09,
      (time) => {
        const isOdd = flip('ru');
        strike('wood', time, 0.42, isOdd ? 1.08 : 0.92);
        tone('sine', time, 0.002, 0.05, 0.3, isOdd ? 210 : 186, 130, { fall: 0.012 });
      },
    ],
    ladder: [
      0.815,
      0.24,
      0.04,
      (time) => {
        for (let i = 0; i < 9; i++)
          strike(i & 1 ? 'wood' : 'wood2', time + 0.46 * Math.pow(i / 9, 0.8), 0.3 + 0.05 * i, randomBetween(0.9, 1.5));
        noise('pink', time, 0.34, 0.12, 0.9, 'bandpass', 420, 900, 1, { peakHz: 1500 });
        const hitTime = time + 0.5;
        click(hitTime, 0.6);
        strike('wood2', hitTime, 1.1, 0.46);
        strike('wood', hitTime + 0.006, 0.9, 0.7);
        strike('stone', hitTime, 0.9, 0.7);
        tone('sine', hitTime, 0.001, 0.4, 1.3, 130, 42, { fall: 0.03 });
        noise('pink', hitTime, 0.002, 0.22, 1.8, 'lowpass', 2600, 200);
        strike('wood2', hitTime + 0.14, 0.55, 0.58);
        strike('wood', hitTime + 0.23, 0.34, 0.64);
        strike('debris', hitTime + 0.01, 0.3, 1.1);
      },
      [0.75, 0.6, 0.3],
    ],
    plank: [
      0.904,
      0.24,
      0.05,
      (time) => {
        click(time, 0.6);
        strike('wood2', time, 1.1, 0.5);
        strike('wood', time + 0.006, 1, 0.74);
        tone('sine', time, 0.001, 0.34, 1, 135, 44, { fall: 0.03 });
        noise('pink', time, 0.001, 0.16, 1.2, 'bandpass', 1300, 420, 0.7);
        links(time + 0.05, 5, 0.4, 0.4, 0.8, 1.3);
        groan(time + 0.1, 0.4, 90, 122, 0.7, 620);
        strike('wood2', time + 0.16, 0.5, 0.62);
        strike('wood', time + 0.25, 0.3, 0.7);
      },
      [0.75, 0.1, 0.3],
    ],
    kick: [
      0.635,
      0.12,
      0.05,
      (time) => {
        noise('pink', time, 0.02, 0.05, 0.5, 'bandpass', 700, 1500, 1.2);
        blow(time + 0.03, 0.7, 1.3);
        strike('wood2', time + 0.03, 1, 0.9);
        strike('wood', time + 0.036, 0.9, 0.72);
        noise('pink', time + 0.03, 0.001, 0.08, 1.3, 'bandpass', 1300, 560, 0.8);
        groan(time + 0.06, 0.18, 130, 190, 0.9, 900);
      },
    ],
    shot: [
      0.848,
      0.16,
      0.05,
      (time) => {
        click(time, 0.3, 4000);
        tone('triangle', time, 0.001, 0.13, 0.6, 1480, 420, { fall: 0.028 });
        tone('sine', time, 0.001, 0.11, 0.3, 2960, 840, { fall: 0.028 });
        tone('sine', time, 0.001, 0.12, 0.8, 190, 62, { fall: 0.018 });
        noise('white', time, 0.001, 0.1, 0.5, 'bandpass', 3600, 1500, 1);
        chime(time + 0.01, 80, 0.07, { damping: 0.12 });
      },
    ],
    empty: [
      1.35,
      0.04,
      0.05,
      (time) => {
        strike('wood', time, 0.34, 2.1);
        strike('tile', time + 0.055, 0.2, 1.4);
      },
    ],
    drink: [
      0.515,
      0.08,
      0.05,
      (time) => {
        strike('wood', time, 0.3, 1.7);
        tone('sine', time, 0.002, 0.06, 0.3, 420, 760, { slide: 0.05 });
        for (const [delay, frequency] of [
          [0.14, 250],
          [0.31, 285],
          [0.47, 325],
        ]) {
          tone('sine', time + delay, 0.02, 0.1, 0.55, frequency, frequency * 1.75, { slide: 0.1 });
          noise('pink', time + delay, 0.02, 0.08, 0.6, 'bandpass', frequency * 2, frequency * 3.4, 3);
        }
      },
    ],
    heal: [
      0.407,
      0.4,
      0,
      (time) => {
        chord('warm', time, 0.14, 0.25, 1.1, 0.5, 58, 61, 65, 68);
        noise('pink', time, 0.18, 0.7, 0.7, 'bandpass', 700, 900, 1.2, { peakHz: 2200 });
        chime(time + 0.06, 80, 0.2);
        chime(time + 0.15, 85, 0.2);
        chime(time + 0.25, 89, 0.18);
        tone('sine', time, 0.06, 0.5, 0.5, 92.5, 116.5, { slide: 0.4 });
      },
    ],
    notice: [
      0.94,
      0.18,
      0.05,
      (time) => {
        const tremolo = addTremolo(time, 52, 0.75, 0.5),
          bandpass = addBandpass(time, 700, 2100, 0.2, 2.2, tremolo);
        tone('sawtooth', time, 0.05, 0.22, 0.5, 174.6, 330, { slide: 0.2, hold: 0.04, to: bandpass });
        tone('sawtooth', time, 0.05, 0.22, 0.42, 185, 349, { slide: 0.2, hold: 0.04, to: bandpass });
        noise('pink', time + 0.12, 0.02, 0.16, 0.75, 'bandpass', 520, 900, 1);
        noise('crk', time + 0.1, 0.01, 0.2, 0.7, 'bandpass', 3300, 2600, 0.9);
        note('sine', time + 0.17, 0.004, 0.2, 0.16, 78);
      },
    ],
    headfall: [
      0.48,
      0.14,
      0.08,
      (time) => {
        for (const [delay, level] of [
          [0, 1],
          [0.105, 0.34],
          [0.165, 0.15],
        ]) {
          const hitTime = time + delay;
          strike('wood', hitTime, 0.5 * level, 1.3 + delay);
          tone('triangle', hitTime, 0.001, 0.075, 0.5 * level, 430 + 300 * delay, 385 + 300 * delay);
          noise('crk', hitTime, 0.001, 0.05, 0.9 * level, 'bandpass', 3200, 2600, 0.8);
          strike('stone', hitTime, 0.14 * level, 1.7);
        }
        noise('crk', time + 0.05, 0.04, 0.16, 0.3, 'bandpass', 2600, 2000, 1);
      },
    ], // paper and thin wood on stone, one bounce a call
    ambush: [
      0.483,
      0.2,
      0.05,
      (time) => {
        noise('pink', time, 0.06, 0.12, 2, 'bandpass', 600, 1800, 1.4, { peakHz: 3600 });
        const tremolo = addTremolo(time, 34, 0.8, 0.5),
          bandpass = addBandpass(time, 700, 420, 0.4, 1.8, tremolo);
        tone('sawtooth', time + 0.02, 0.03, 0.32, 1, 118, 74, { slide: 0.35, hold: 0.05, to: bandpass });
        tone('sine', time + 0.05, 0.002, 0.16, 0.8, 170, 70, { fall: 0.02 });
        strike('wood', time + 0.05, 0.4, 1.1);
        note('sine', time + 0.07, 0.004, 0.18, 0.18, 78);
        note('sine', time + 0.07, 0.004, 0.18, 0.16, 77);
      },
      [0.75, 0.1, 0.25],
    ],
    ewind: [
      1,
      0.12,
      0.03,
      (time, options) => {
        const windup = WINDUPS[options.variant ?? ''] || WINDUPS.soldier;
        current.voice.levelScale = windup[0] * randomBetween(0.95, 1.05);
        windup[1](time);
      },
      [0.82, 0.16, 0.2],
    ],
    glint: [
      0.783,
      0.3,
      0.02,
      (time) => {
        tone('sine', time, 0.0015, 0.24, 0.4, 3400, 3560, { slide: 0.03 });
        tone('sine', time, 0.0015, 0.18, 0.26, 5070, 5310, { slide: 0.03 });
        tone('sine', time, 0.001, 0.09, 0.12, 7300, 7600, { slide: 0.02 });
        noise('white', time, 0.001, 0.05, 0.2, 'bandpass', 6400, 7400, 3);
      },
      [0.86, 0.04, 0.1],
    ],
    lock: [
      1,
      0.12,
      0,
      (time) => {
        for (const [delay, frequency] of [
          [0, 2350],
          [0.075, 2794],
        ]) {
          tone('triangle', time + delay, 0.001, 0.05, 0.5, frequency);
          tone('sine', time + delay, 0.001, 0.03, 0.2, frequency * 2.01);
          click(time + delay, 0.16, 5000);
        }
      },
    ],
    arrow: [
      0.543,
      0.1,
      0.07,
      (time) => {
        strike('str', time, 0.5, randomBetween(1.5, 1.7), { damping: 0.05 });
        tone('triangle', time, 0.001, 0.06, 0.4, 320, 180, { fall: 0.01 });
        noise('pink', time, 0.012, 0.2, 1.4, 'bandpass', 3400, 1100, 3.2);
        click(time, 0.2, 3000);
      },
    ],
    throw: [
      0.24,
      0.08,
      0.07,
      (time) => {
        noise('pink', time, 0.06, 0.14, 1.6, 'bandpass', 380, 420, 1.3, { peakHz: 1300 });
        tone('sine', time, 0.02, 0.1, 0.3, 170, 240, { slide: 0.08 });
      },
    ],
    eswing: [
      0.256,
      0.1,
      0.08,
      (time) => {
        noise('pink', time, 0.055, 0.14, 2, 'bandpass', 380, 460, 1.6, { peakHz: 1650 });
        noise('pink', time, 0.05, 0.12, 0.9, 'bandpass', 180, 160, 1, { peakHz: 400 });
        noise('crk', time + 0.02, 0.03, 0.1, 0.4, 'bandpass', 2600, 2000, 1);
      },
    ],
    golemSwing: [
      0.298,
      0.22,
      0.05,
      (time) => {
        noise('pink', time, 0.11, 0.28, 2.6, 'bandpass', 170, 190, 1.2, { peakHz: 1050 });
        noise('pink', time, 0.1, 0.26, 1.6, 'lowpass', 120, 90, 2, { peakHz: 420 });
        tone('sine', time, 0.07, 0.3, 0.8, 84, 38, { slide: 0.34 });
        noise('crk', time, 0.1, 0.2, 0.6, 'bandpass', 1200, 800, 1);
      },
    ],
    slam: [
      0.909,
      0.4,
      0.04,
      (time) => {
        click(time, 0.9, 2000);
        quake(time, 1.25, 1.1);
        strike('stone', time, 1, 0.42);
        strike('stone2', time + 0.012, 0.9, 0.6);
        strike('stone', time + 0.05, 0.5, 0.8);
        strike('debris', time + 0.03, 0.7, 0.75);
        strike('debris', time + 0.09, 0.35, 1.15);
      },
      [0.4, 0.2, 0.35],
    ],
    stomp: [
      0.898,
      0.18,
      0.08,
      (time) => {
        tone('sine', time, 0.001, 0.22, 0.9, 125, 40, { fall: 0.022 });
        tone('triangle', time, 0.001, 0.09, 0.5, 290, 110, { fall: 0.016 });
        noise('pink', time, 0.001, 0.12, 1, 'bandpass', 900, 320, 0.7);
        strike('stone2', time, 0.8, 0.62);
        strike('stone', time + 0.014, 0.5, 1.3);
        noise('crk', time + 0.01, 0.002, 0.1, 0.9, 'bandpass', 2100, 1500, 0.8);
      },
    ],
    golemUp: [
      0.554,
      0.4,
      0.03,
      (time) => {
        const slowTremolo = addTremolo(time, 12, 0.8, 1.7, 'triangle'),
          fastTremolo = addTremolo(time, 7.3, 0.7, 1.7, 'sawtooth');
        noise('pink', time, 0.4, 0.5, 1.3, 'bandpass', 210, 380, 1.2, { hold: 0.6, to: slowTremolo });
        noise('pink', time + 0.1, 0.4, 0.5, 1.1, 'bandpass', 900, 1500, 1.4, { hold: 0.5, to: fastTremolo });
        tone('sine', time, 0.5, 0.6, 0.4, 36, 58, { slide: 1.4, hold: 0.4 });
        groan(time + 0.2, 1, 58, 84, 1.8, 380);
        rubble(time + 0.1, 14, 1.3, 0.9, 'stone2');
        strike('debris', time + 0.5, 0.7, 0.8);
        quake(time + 1.18, 0.55, 0.6);
        strike('stone', time + 1.18, 1, 0.55);
        fire(time + 1.2, 0.06, 0.1, 0.5, 0.8, 1800);
      },
      [0.5, 1.3, 0.5],
    ],
    crack: [
      0.849,
      0.4,
      0.04,
      (time) => {
        click(time, 1, 2000);
        quake(time, 0.9, 0.7);
        for (const [delay, rate, level] of [
          [0, 0.8, 1],
          [0.022, 1.1, 0.8],
          [0.05, 0.62, 0.9],
          [0.085, 1.3, 0.5],
        ])
          strike('stone', time + delay, level, rate);
        strike('tile', time + 0.01, 0.5, 0.7);
        strike('debris', time + 0.02, 0.9, 1.1);
        strike('debris', time + 0.1, 0.6, 0.75);
        noise('pink', time, 0.001, 0.26, 2.2, 'bandpass', 3000, 600, 0.7);
        for (const frequency of [622, 933]) tone('sine', time, 0.001, 0.5, 0.16, frequency);
      },
      [0.4, 0.2, 0.4],
    ],
    angler: [
      0.649,
      0.25,
      0.06,
      (time) => {
        const tremolo = addTremolo(time, 25, 0.85, 0.8, 'sawtooth'),
          bandpass = addBandpass(time, 480, 1050, 0.2, 2, tremolo),
          upperBandpass = addBandpass(time, 1500, 2300, 0.3, 2.6, tremolo),
          lowpass = createFilter('lowpass', 380, 2, tremolo);
        for (const [frequency, level, to] of [
          [92, 3.2, bandpass],
          [97, 3, upperBandpass],
          [92.5, 1, lowpass],
        ] as const) {
          const oscillator = tone('sawtooth', time, 0.05, 0.4, level, frequency, frequency * 0.7, {
              slide: 0.5,
              hold: 0.14,
              to,
            }),
            noiseSource = createSource('pink', 0.8),
            noiseDepth = createGain(9, oscillator.frequency);
          noiseSource.loop = true;
          noiseSource.connect(noiseDepth);
          noiseSource.start(time, randomUnit());
          stopAt(noiseSource, time + 0.65);
        }
        noise('pink', time, 0.04, 0.36, 0.6, 'bandpass', 620, 480, 1.6, { peakHz: 1500, hold: 0.08, to: tremolo });
        noise('white', time, 0.03, 0.3, 0.12, 'highpass', 3000, 3000, 0, { to: tremolo });
        for (let i = 0; i < 6; i++)
          bubble(time + 0.05 + randomUnit() * 0.4, randomBetween(240, 700), randomBetween(0.3, 0.6));
      },
      [0.8, 0.15, 0.3],
    ],
    moth: [
      0.12,
      0.12,
      0.12,
      (time) => {
        const tremolo = addTremolo(time, randomBetween(36, 46), 0.95, 0.5, 'triangle');
        noise('pink', time, 0.04, 0.18, 2, 'bandpass', 1500, 1300, 1.2, { peakHz: 2300, hold: 0.08, to: tremolo });
        noise('crk', time, 0.03, 0.2, 0.8, 'bandpass', 4200, 3400, 1, { to: tremolo });
      },
    ],
    boom: [
      0.713,
      0.4,
      0.05,
      (time) => {
        click(time, 0.8, 1600);
        quake(time, 1.2, 1);
        noise('pink', time, 0.003, 0.7, 2.6, 'lowpass', 5200, 160);
        fire(time + 0.02, 0.02, 0.06, 0.6, 1.4, 2600);
        strike('debris', time + 0.04, 0.5, 0.9);
        strike('wood', time, 0.7, 0.5);
      },
      [0.45, 0.2, 0.4],
    ],
    barrel: [
      0.947,
      0.16,
      0.07,
      (time) => {
        strike('wood2', time, 1, 0.78);
        strike('wood', time + 0.006, 0.9, 0.7);
        tone('sine', time, 0.001, 0.16, 0.55, 150, 96, { fall: 0.03 });
        tone('triangle', time, 0.001, 0.1, 0.4, 330, 236, { fall: 0.02 });
        noise('pink', time, 0.001, 0.07, 0.9, 'bandpass', 1100, 500, 0.8);
        strike('metal', time + 0.01, 0.2, 0.9, { damping: 0.04 });
        click(time, 0.4, 2000);
      },
    ],
    roll: [
      0.29,
      0.08,
      0.1,
      (time) => {
        noise('pink', time, 0.07, 0.17, 1.1, 'lowpass', 330, 240, 2, { hold: 0.06 });
        noise('pink', time, 0.07, 0.17, 0.9, 'bandpass', 560, 420, 1.1, {
          hold: 0.06,
          to: addTremolo(time, randomBetween(15, 21), 0.7, 0.35),
        });
        strike('wood2', time + randomBetween(0.02, 0.1), 0.6, randomBetween(0.6, 0.74));
        noise('crk', time, 0.05, 0.15, 0.8, 'bandpass', 1500, 1200, 1, { hold: 0.06 });
      },
    ],
    jar: [
      1.12,
      0.18,
      0.07,
      (time) => {
        strike('tile', time, 0.9, 0.7);
        strike('tile', time + 0.008, 0.7, 1.05);
        tone('sine', time, 0.001, 0.07, 0.5, 390, 280, { fall: 0.02 });
        for (let i = 0; i < 8; i++) {
          const position = randomUnit();
          strike('tile', time + 0.03 + position * 0.3, 0.55 * (1.1 - position), randomBetween(0.8, 1.7));
        }
        noise('crk', time, 0.001, 0.14, 1.4, 'bandpass', 3000, 2200, 0.7);
        noise('white', time, 0.001, 0.05, 0.4, 'bandpass', 4200, 3000, 1);
      },
    ],
    crate: [
      0.835,
      0.16,
      0.07,
      (time) => {
        blow(time, 0.6, 1.2);
        strike('wood', time, 1, 0.8);
        strike('wood2', time + 0.015, 0.8, 1.02);
        rubble(time + 0.04, 6, 0.32, 0.75, 'wood');
        noise('crk', time, 0.001, 0.2, 1.8, 'bandpass', 1500, 1000, 0.7);
        noise('pink', time, 0.001, 0.1, 1.1, 'bandpass', 1300, 500, 0.8);
      },
    ],
    wallbreak: [
      0.692,
      0.4,
      0.05,
      (time) => {
        click(time, 0.7);
        quake(time, 1, 0.9);
        rubble(time, 10, 0.7, 0.9);
        rubble(time + 0.1, 6, 0.8, 0.7, 'stone2');
        strike('debris', time + 0.02, 0.9, 0.8);
        strike('debris', time + 0.2, 0.6, 1.1);
        noise('pink', time + 0.05, 0.1, 0.8, 1.5, 'lowpass', 1300, 200);
      },
      [0.5, 0.3, 0.4],
    ],
    crackhit: [
      1.19,
      0.2,
      0.06,
      (time) => {
        blow(time, 0.7, 1.1);
        strike('stone', time, 0.9, 0.9);
        strike('stone2', time + 0.01, 0.6, 1.2);
        strike('debris', time + 0.02, 0.4, 1.4);
      },
    ],
    tick: [
      1.03,
      0.1,
      0.1,
      (time) => {
        strike('wood', time, 0.5, 1.8);
        click(time, 0.24, 3400);
        tone('triangle', time, 0.001, 0.04, 0.2, 980, 760, { slide: 0.03 });
      },
    ],
    chain: [
      0.658,
      0.22,
      0.04,
      (time) => {
        links(time, 10, 0.5, 0.5);
        strike('metal', time + 0.5, 0.6, 0.6, { damping: 0.12 });
        tone('sine', time + 0.5, 0.002, 0.14, 0.5, 140, 78, { fall: 0.02 });
      },
    ],
    bell: [
      0.934,
      0.55,
      0.006,
      (time) => {
        strike('bell', time, 1.5, 1);
        strike('bell', time, 0.5, 1.0005, { filterType: 'highpass', cutoff: 420 });
        strike('metal', time, 0.8, 0.42, { damping: 0.12 });
        strike('wood2', time, 0.9, 0.62);
        tone('sine', time, 0.001, 0.22, 0.6, 125, 58, { fall: 0.03 });
        noise('pink', time, 0.001, 0.1, 1, 'bandpass', 1500, 700, 0.8);
      },
      [0.35, 1.2, 1.6],
    ],
    bellC: [
      1.01,
      0.5,
      0.006,
      (time) => {
        strike('bell', time, 1.2, 0.8, { filterType: 'lowpass', cutoff: 1500, damping: 1.4 });
        strike('bell', time + 0.004, 0.6, 0.846, { filterType: 'lowpass', cutoff: 900, damping: 1 });
        strike('metal', time, 0.9, 0.34, { damping: 0.2 });
        noise('crk', time + 0.01, 0.002, 0.34, 1, 'bandpass', 760, 430, 2.4);
        strike('wood2', time, 0.9, 0.56);
        tone('sine', time, 0.001, 0.22, 0.7, 108, 50, { fall: 0.03 });
      },
      [0.35, 1.2, 1.6],
    ], // the fallen one: cracked, so it buzzes and dies early
    bellS: [
      0.95,
      0.5,
      0.01,
      (time) => {
        strike('bell', time, 0.5, 1.002, { filterType: 'highpass', cutoff: 200, damping: 0.7 });
        strike('metal', time, 0.2, 1.1, { damping: 0.06 });
      },
    ],
    lever: [
      0.664,
      0.2,
      0.04,
      (time) => {
        groan(time, 0.2, 150, 210, 1.3, 800);
        strike('metal', time, 0.4, 0.72, { damping: 0.04 });
        const hitTime = time + 0.17;
        strike('wood2', hitTime, 1, 0.8);
        strike('wood', hitTime + 0.004, 0.8, 0.66);
        strike('metal', hitTime, 0.9, 0.56, { damping: 0.1 });
        tone('sine', hitTime, 0.001, 0.16, 0.6, 160, 58, { fall: 0.02 });
        noise('pink', hitTime, 0.001, 0.06, 1, 'bandpass', 1500, 700, 0.8);
        click(hitTime, 0.5);
      },
    ],
    gate: [
      0.579,
      0.5,
      0.02,
      (time) => {
        links(time, 8, 0.5, 0.7, 0.5, 0.95);
        quake(time + 0.06, 0.35, 0.5);
        const slowTremolo = addTremolo(time, 10.5, 0.55, 3.1, 'triangle'),
          fastTremolo = addTremolo(time, 6.7, 0.75, 3.1, 'sawtooth');
        noise('pink', time + 0.1, 0.5, 0.5, 1.6, 'lowpass', 105, 95, 3, { hold: 2, to: slowTremolo });
        noise('pink', time + 0.15, 0.5, 0.5, 1.5, 'bandpass', 330, 460, 1.1, { hold: 1.9, to: fastTremolo });
        noise('pink', time + 0.2, 0.5, 0.5, 0.8, 'bandpass', 1050, 1500, 1.6, { hold: 1.8, to: fastTremolo });
        noise('crk', time + 0.3, 0.5, 0.6, 0.7, 'bandpass', 2400, 1900, 0.9, { hold: 1.6 });
        groan(time + 0.3, 1.1, 66, 92, 1.8, 420);
        groan(time + 1.4, 1.3, 58, 80, 2, 380);
        groan(time + 0.9, 0.8, 170, 215, 1, 900);
        links(time + 0.6, 11, 2.2, 0.4, 0.6, 1.2);
        const closeTime = time + 3;
        quake(closeTime, 0.9, 1.1);
        click(closeTime, 0.8, 1600);
        strike('stone', closeTime, 1, 0.4);
        strike('wood2', closeTime + 0.008, 1.1, 0.4);
        strike('stone2', closeTime + 0.02, 0.8, 0.62);
        strike('debris', closeTime + 0.04, 0.7, 0.8);
        links(closeTime + 0.08, 5, 0.5, 0.34, 0.6, 1);
        tone('sine', time + 0.2, 0.8, 0.8, 0.3, 41, 47, { slide: 2.6, hold: 1.4 });
      },
      [0.35, 3.3, 0.9],
    ],
    bars: [
      0.461,
      0.35,
      0.03,
      (time) => {
        strike('metal', time, 0.6, 0.5, { damping: 0.1 });
        const tremolo = addTremolo(time, 23, 0.8, 1.2, 'sawtooth');
        noise('pink', time + 0.05, 0.2, 0.2, 2, 'bandpass', 1500, 2300, 3, { hold: 0.65, to: tremolo });
        noise('pink', time + 0.05, 0.2, 0.2, 1.8, 'bandpass', 320, 420, 2, { hold: 0.65, to: tremolo });
        links(time + 0.1, 9, 0.95, 0.3, 0.9, 1.3);
        const hitTime = time + 1.1;
        strike('metal', hitTime, 1, 0.4, { damping: 0.2 });
        strike('metal', hitTime + 0.01, 0.5, 0.61, { damping: 0.15 });
        tone('sine', hitTime, 0.001, 0.3, 1, 130, 48, { fall: 0.03 });
        strike('stone', hitTime, 0.5, 0.7);
      },
      [0.6, 1, 0.4],
    ],
    bolt: [
      0.373,
      0.22,
      0.04,
      (time) => {
        noise('pink', time, 0.04, 0.08, 1.8, 'bandpass', 1500, 2700, 4, { hold: 0.12 });
        noise('pink', time, 0.04, 0.08, 1, 'bandpass', 480, 640, 2, { hold: 0.12 });
        const hitTime = time + 0.24;
        strike('metal', hitTime, 0.8, 0.55, { damping: 0.08 });
        strike('wood2', hitTime, 0.8, 0.7);
        tone('sine', hitTime, 0.001, 0.14, 0.8, 170, 74, { fall: 0.02 });
        groan(time + 0.36, 0.62, 96, 150, 1.3, 620);
        strike('wood2', time + 1.02, 0.7, 0.42);
        tone('sine', time + 1.02, 0.001, 0.2, 0.7, 110, 52, { fall: 0.02 });
      },
    ],
    locked: [
      0.882,
      0.16,
      0.04,
      (time) => {
        for (const [delay, level] of [
          [0, 1],
          [0.12, 0.8],
          [0.2, 0.4],
        ]) {
          strike('wood2', time + delay, 0.8 * level, 0.74);
          strike('wood', time + delay + 0.004, 0.7 * level, 0.62);
          strike('metal', time + delay + 0.006, 0.5 * level, 0.84, { damping: 0.035 });
          tone('sine', time + delay, 0.001, 0.09, 0.45 * level, 150, 84, { fall: 0.02 });
          noise('pink', time + delay, 0.001, 0.05, 0.6 * level, 'bandpass', 900, 500, 0.9);
        }
      },
    ],
    lid: [
      0.327,
      0.4,
      0.03,
      (time) => {
        strike('stone', time, 0.5, 0.5);
        const slowTremolo = addTremolo(time, 9, 0.6, 1.7, 'triangle'),
          fastTremolo = addTremolo(time, 17, 0.7, 1.7, 'sawtooth');
        noise('pink', time, 0.2, 0.2, 3, 'bandpass', 210, 300, 1.4, { hold: 1.15, to: slowTremolo });
        noise('pink', time, 0.2, 0.2, 1.6, 'bandpass', 760, 1050, 1.3, { hold: 1.15, to: fastTremolo });
        noise('crk', time, 0.2, 0.3, 0.8, 'bandpass', 2100, 1700, 0.9, { hold: 1.1 });
        tone('sine', time, 0.3, 0.4, 0.6, 44, 50, { hold: 0.9 });
        const closeTime = time + 1.55;
        quake(closeTime, 0.85, 0.7);
        strike('stone', closeTime, 0.9, 0.46);
        strike('stone2', closeTime + 0.012, 0.6, 0.7);
        strike('debris', closeTime + 0.03, 0.3, 1);
      },
      [0.55, 1.5, 0.5],
    ],
    winch: [
      0.377,
      0.3,
      0.04,
      (time) => {
        strike('wood2', time, 1, 0.7);
        strike('metal', time, 0.5, 0.5, { damping: 0.08 });
        tone('sine', time, 0.001, 0.16, 0.6, 130, 58, { fall: 0.025 });
        for (let i = 0; i < 9; i++) {
          const hitTime = time + 0.12 + 1.05 * Math.pow(i / 9, 0.8);
          strike('metal', hitTime, 0.55, randomBetween(0.8, 0.95), { damping: 0.035 });
          strike('wood', hitTime + 0.006, 0.5, 0.9);
        }
        groan(time + 0.08, 0.95, 74, 118, 1.8, 560);
        noise('pink', time, 0.4, 0.5, 0.7, 'lowpass', 260, 320, 2, { hold: 0.3 });
        noise('pink', time, 0.3, 0.5, 0.5, 'bandpass', 620, 820, 1.4, { hold: 0.4 });
      },
    ],
    liftGo: [
      0.545,
      0.3,
      0.03,
      (time) => {
        strike('metal', time, 0.9, 0.52, { damping: 0.1 });
        strike('wood2', time + 0.008, 0.9, 0.66);
        strike('wood', time, 0.7, 0.9);
        tone('sine', time, 0.001, 0.2, 0.7, 140, 50, { fall: 0.025 });
        click(time, 0.4);
        noise('pink', time + 0.05, 0.4, 0.5, 0.9, 'bandpass', 210, 360, 1.6, { hold: 0.2 });
        noise('pink', time + 0.05, 0.4, 0.5, 0.5, 'bandpass', 700, 1000, 2, {
          hold: 0.2,
          to: addTremolo(time, 14, 0.7, 1.2, 'sawtooth'),
        });
        tone('triangle', time + 0.06, 0.3, 0.55, 0.22, 104, 156, { slide: 0.8, hold: 0.1 });
        links(time + 0.12, 6, 0.6, 0.4, 0.8, 1.2);
      },
    ],
    ratchet: [
      0.697,
      0.12,
      0.08,
      (time) => {
        strike('wood', time, 0.3, 1.15, { cutoff: 2600 });
        strike('metal', time + 0.004, 0.07, 1.2, { damping: 0.02 });
        tone('sine', time, 0.002, 0.05, 0.24, 160, 104, { fall: 0.012 });
      },
    ],
    liftStop: [
      0.619,
      0.32,
      0.04,
      (time) => {
        quake(time, 0.6, 0.5);
        strike('metal', time, 0.8, 0.4, { damping: 0.14 });
        strike('wood2', time + 0.008, 0.9, 0.42);
        links(time + 0.08, 6, 0.4, 0.26, 0.8, 1.3);
        strike('debris', time + 0.03, 0.2, 1.2);
      },
    ],
    valve: [
      0.486,
      0.35,
      0.03,
      (time) => {
        for (const [delay, pitchScale] of [
          [0, 1],
          [0.52, 1.09],
          [1.04, 1.17],
        ]) {
          const tremolo = addTremolo(time + delay, 38, 0.45, 0.45, 'triangle'),
            bandpass = addBandpass(time + delay, 1100 * pitchScale, 1500 * pitchScale, 0.35, 2, tremolo),
            oscillator = tone('sawtooth', time + delay, 0.1, 0.14, 1.5, 296 * pitchScale, 372 * pitchScale, {
              slide: 0.32,
              hold: 0.12,
              to: bandpass,
            });
          const noiseSource = createSource('pink', 1),
            noiseDepth = createGain(14, oscillator.frequency);
          noiseSource.loop = true;
          noiseSource.connect(noiseDepth);
          noiseSource.start(time + delay, randomUnit());
          stopAt(noiseSource, time + delay + 0.4);
          tone('triangle', time + delay, 0.1, 0.14, 0.2, 592 * pitchScale, 744 * pitchScale, {
            slide: 0.32,
            hold: 0.12,
            to: tremolo,
          });
          noise('pink', time + delay, 0.08, 0.14, 0.5, 'bandpass', 420, 560, 1.6, { hold: 0.14 });
          strike('metal', time + delay + 0.36, 0.7, 0.6, { damping: 0.05 });
        }
        strike('metal', time + 1.5, 1, 0.42, { damping: 0.16 });
        strike('wood2', time + 1.5, 0.8, 0.6);
        tone('sine', time + 1.5, 0.001, 0.24, 0.8, 130, 50, { fall: 0.025 });
        noise('pink', time + 1, 0.5, 0.4, 0.55, 'bandpass', 500, 900, 0.8, { hold: 0.1 });
      },
      [0.6, 1.4, 0.5],
    ],
    gush: [
      0.495,
      0.4,
      0.001,
      (time) => {
        quake(time, 0.5, 0.5);
        noise('pink', time, 0.06, 0.9, 1.4, 'lowpass', 240, 260, 1, { peakHz: 1300, hold: 0.8 });
        noise('white', time + 0.04, 0.08, 1.1, 1, 'bandpass', 1500, 620, 0.5, { hold: 0.7 });
        noise('white', time + 0.1, 0.12, 0.9, 0.22, 'highpass', 3800, 3000, 0, { hold: 0.6 });
        noise('pink', time + 0.3, 0.4, 1, 0.7, 'bandpass', 420, 210, 3, { hold: 0.5 });
        for (let i = 0; i < 11; i++) {
          const progress = i / 11;
          bubble(time + 0.5 + 1.7 * progress, 760 - 380 * progress + randomBetween(-60, 60), 0.3);
        }
      },
      [0.5, 1.8, 0.5],
    ],
    drain: [
      0.577,
      0.45,
      0.001,
      (time) => {
        const slowTremolo = addTremolo(time, 1.7, 0.4, 5.2),
          fastTremolo = addTremolo(time, 2.9, 0.5, 5.2);
        noise('pink', time, 0.5, 1.3, 1, 'lowpass', 520, 210, 1, { hold: 3, to: slowTremolo });
        noise('white', time, 0.6, 1.4, 1, 'bandpass', 1150, 560, 0.5, { hold: 2.6, to: fastTremolo });
        noise('pink', time, 0.5, 1.3, 0.7, 'bandpass', 640, 420, 0.8, { hold: 2.8, to: slowTremolo });
        noise('white', time, 0.5, 1.2, 0.2, 'highpass', 4200, 3000, 0, { hold: 2.2, to: fastTremolo });
        noise('pink', time, 0.4, 1, 0.6, 'lowpass', 70, 58, 5, { hold: 3 });
        noise('pink', time + 1.4, 1.2, 1, 0.8, 'bandpass', 300, 150, 6, { peakHz: 620, hold: 0.8 });
        for (let i = 0; i < 13; i++) {
          const progress = i / 13;
          bubble(
            time + 3.2 + 1.7 * Math.pow(progress, 0.85),
            520 - 300 * progress + randomBetween(-30, 30),
            0.3 + 0.3 * progress,
          );
        }
        noise('pink', time + 4.5, 0.16, 0.34, 1.2, 'bandpass', 300, 130, 4, { peakHz: 560 });
      },
      [0.45, 4, 0.9],
    ],
    groove: [
      0.469,
      0.6,
      0,
      (time) => {
        [73, 75, 80, 82, 85, 87, 92, 94, 97, 99].forEach((pitch, i) => {
          const noteTime = time + 0.06 + i * 0.17;
          tone('sine', noteTime, 0.05, 0.8, 0.16 - i * 0.008, midiToHz(pitch));
          tone('sine', noteTime, 0.04, 0.4, 0.05 - i * 0.003, midiToHz(pitch) * 2.003);
        });
        const bandpass = addBandpass(time, 750, 5200, 1.8, 5);
        noise('pink', time, 0.3, 0.5, 1.6, 'highpass', 300, 300, 0, { hold: 1.1, to: bandpass });
        tone('sine', time, 0.4, 0.9, 0.3, 46.25, 92.5, { slide: 1.8, hold: 0.7 });
      },
      [0.7, 1.4, 0.8],
    ],
    // the reward: the hub's motif in full, over the hub's chord. It gains a voice with every shortcut, like the hub itself
    shortcut: [
      0.574,
      0.55,
      0,
      (time) => {
        const NOTE_TIMES = [0, 0.15, 0.3, 0.52, 0.8, 0.98];
        MOTIF.forEach((pitch, i) => {
          const noteTime = time + 0.05 + NOTE_TIMES[i],
            level = [0.6, 0.66, 0.74, 1, 0.8, 0.86][i];
          key(noteTime, pitch, level * 0.55, i > 4 ? 2.6 : 1.5);
          chime(noteTime, pitch + 12, level * (0.1 + 0.02 * gameMood.shortcutCount));
          if (gameMood.shortcutCount > 2) note('sine', noteTime, 0.003, 0.9, 0.07, pitch + 24);
        });
        chord('warm', time, 0.3, 1.3, 2.2, 0.3, 49, 56, 58, 65);
        chord('warm', time + 0.9, 0.5, 0.5, 2, 0.2, 70, 75);
        chord('glass', time + 0.5, 0.8, 0.6, 2, 0.13, 80, 87);
        tone(waves.bass, time, 0.03, 2.2, 0.34, midiToHz(42), undefined, { hold: 0.7 });
        if (gameMood.shortcutCount > 1)
          for (const [i, pitch] of [
            [0, 61],
            [1, 65],
            [2, 68],
            [3, 73],
            [4, 77],
            [5, 80],
          ])
            strike('kal', time + 1.25 + i * 0.11, 0.2 - i * 0.015, midiToHz(pitch) / 415.305);
        chime(time + 1.5, 99, 0.09);
        chime(time + 1.66, 104, 0.06);
      },
      [0.25, 2.1, 1.2],
    ],
    kindle: [
      0.441,
      0.5,
      0,
      (time) => {
        strike('tile', time, 0.5, 1.3);
        click(time, 0.4, 4000);
        strike('tile', time + 0.09, 0.3, 1.5);
        const lightTime = time + 0.16;
        noise('pink', lightTime, 0.1, 0.8, 2.6, 'lowpass', 200, 240, 1, { peakHz: 1900 });
        tone('sine', lightTime, 0.06, 0.6, 0.9, 58, 96, { slide: 0.3 });
        fire(lightTime + 0.1, 0.2, 0.7, 1.4, 0.9, 1300);
        chord('warm', lightTime + 0.1, 0.6, 1.4, 2.4, 0.34, 49, 56, 58, 65);
        chord('warm', lightTime + 0.5, 0.8, 0.8, 2.4, 0.2, 68, 73);
        chord('glass', lightTime + 0.8, 0.9, 0.4, 2.2, 0.12, 80, 87);
        tone(waves.bass, lightTime + 0.05, 0.12, 2.6, 0.36, midiToHz(42), undefined, { hold: 1.1 });
        [68, 73, 75, 80].forEach((pitch, i) => key(lightTime + 0.55 + i * 0.24, pitch, 0.3 + i * 0.05, 2.4));
        chime(lightTime + 1.55, 92, 0.12);
        chime(lightTime + 1.8, 87, 0.1);
      },
      [0.2, 2.2, 1.6],
    ],
    kindleS: [
      0.443,
      0.42,
      0.01,
      (time, options) => {
        click(time, 0.3, 4200);
        strike('tile', time, 0.22, 1.5);
        const lightTime = time + 0.06,
          pitch = MOTIF[((((Number(options.variant) | 0) - 1) % 6) + 6) % 6];
        noise('pink', lightTime, 0.05, 0.5, 1.7, 'lowpass', 220, 240, 1, { peakHz: 1700 });
        fire(lightTime, 0.1, 0.3, 0.8, 0.7, 1200);
        chord('warm', lightTime, 0.2, 0.5, 1.6, 0.34, 49, 56, pitch - 12);
        key(lightTime + 0.1, pitch, 0.5, 2.2);
        chime(lightTime + 0.1, pitch + 12, 0.12);
      },
      [0.6, 0.5, 0.6],
    ], // every lantern sings the next note of the motif
    rest: [
      0.443,
      0.45,
      0,
      (time) => {
        chord('warm', time, 0.25, 0.5, 1.6, 0.34, 49, 56, 63, 68);
        fire(time, 0.12, 0.3, 0.8, 0.5, 900);
        key(time + 0.1, 75, 0.34, 2.2);
        key(time + 0.34, 80, 0.3, 2.4);
        tone('sine', time, 0.05, 0.7, 0.3, 92, 104, { slide: 0.4 });
        noise('pink', time, 0.06, 0.2, 0.6, 'bandpass', 700, 1100, 1);
      },
    ],
    level: [
      0.328,
      0.5,
      0,
      (time) => {
        [65, 70, 73, 77, 80, 84].forEach((pitch, i) => {
          key(time + i * 0.075, pitch, 0.4 + i * 0.03, 1.5);
          chime(time + i * 0.075, pitch + 12, 0.08);
        });
        chord('warm', time + 0.1, 0.3, 0.5, 1.5, 0.3, 54, 61, 65, 68);
        chord('glass', time + 0.4, 0.3, 0.3, 1.4, 0.14, 84, 89);
        noise('pink', time, 0.4, 0.6, 1.1, 'bandpass', 600, 1800, 1.2, { peakHz: 4200 });
        tone('sine', time, 0.02, 0.5, 0.7, 92.5, 185, { slide: 0.45 });
      },
    ],
    item: [
      0.569,
      0.3,
      0,
      (time) => {
        chime(time, 87, 0.4, { damping: 0.12 });
        chime(time + 0.07, 92, 0.44, { damping: 0.2 });
        note('sine', time, 0.003, 0.14, 0.22, 75);
        note('sine', time + 0.07, 0.003, 0.3, 0.22, 80);
      },
    ],
    itemBig: [
      0.352,
      0.5,
      0,
      (time) => {
        [73, 80, 87, 89].forEach((pitch, i) => {
          key(time + i * 0.095, pitch, 0.46, 1.9);
          chime(time + i * 0.095, pitch + 12, 0.11);
        });
        chord('warm', time + 0.1, 0.3, 0.6, 1.4, 0.3, 54, 61, 68);
        chord('glass', time + 0.3, 0.3, 0.5, 1.4, 0.13, 80, 87);
        tone(waves.soft, time, 0.01, 1.1, 0.4, midiToHz(42));
      },
      [0.6, 0.9, 0.7],
    ],
    // the finds: each rule has a sound of its own
    // a dead lantern remembers: every one that glows up beside you adds the next note of the song the lamp in the plaza sings
    memo: [
      0.297,
      0.75,
      0,
      (time, options) => {
        const pitch = [68, 73, 75, 80, 77, 75, 78, 77, 73, 75, 73, 75, 80, 77, 75, 73][
          (Number(options.variant) | 0) % 16
        ];
        key(time, pitch, 0.4, 2.2);
        chime(time + 0.01, pitch + 12, 0.09);
        tone('sine', time, 0.012, 0.9, 0.1, midiToHz(pitch) * 2);
      },
    ],
    mush: [
      0.478,
      0.25,
      0.05,
      (time) => {
        tone('sine', time, 0.004, 0.3, 0.9, 140, 420, { slide: 0.09 });
        tone('triangle', time + 0.06, 0.01, 0.26, 0.34, 420, 240, { slide: 0.24 });
        noise('pink', time, 0.004, 0.12, 1.4, 'lowpass', 420, 160, 1.2);
        noise('pink', time + 0.02, 0.03, 0.3, 0.4, 'bandpass', 900, 1700, 1.2);
      },
    ],
    cat: [
      0.181,
      0.15,
      0.04,
      (time) => {
        tone('triangle', time, 0.05, 0.14, 0.5, 560, 850, { slide: 0.13, hold: 0.05 });
        tone('sine', time + 0.2, 0.02, 0.2, 0.34, 850, 590, { slide: 0.2 });
        noise('pink', time, 0.05, 0.2, 0.2, 'bandpass', 1500, 2100, 4);
        const tremolo = addTremolo(time + 0.45, 25, 0.95, 1.7, 'sawtooth');
        noise('pink', time + 0.5, 0.14, 0.3, 1.8, 'bandpass', 210, 190, 1.2, { hold: 1, to: tremolo });
        noise('pink', time + 0.5, 0.14, 0.3, 1.2, 'lowpass', 125, 115, 1, { hold: 1, to: tremolo });
      },
    ],
    wave: [
      0.196,
      0.3,
      0.04,
      (time) => {
        noise('pink', time, 0.05, 0.42, 2.4, 'bandpass', 380, 300, 1, { peakHz: 1900 });
        fire(time + 0.02, 0.06, 0.16, 0.3, 1.5, 2400);
        tone('sine', time, 0.02, 0.34, 0.7, 130, 52, { slide: 0.3 });
        noise('white', time + 0.04, 0.05, 0.26, 0.2, 'highpass', 4600, 3200);
      },
    ],
    breathe: [
      0.5,
      0.5,
      0.1,
      (time) => {
        noise('pink', time, 0.24, 0.34, 1.1, 'bandpass', 520, 900, 2.2, { peakHz: 1500 });
        noise('pink', time + 0.5, 0.1, 0.42, 0.9, 'bandpass', 700, 380, 2, { peakHz: 1300 });
        strike('wood', time + 0.46, 0.08, 0.7);
      },
    ], // somebody waits here
    maskOn: [
      0.45,
      0.4,
      0,
      (time) => {
        strike('paper', time, 0.8, 0.8);
        strike('wood', time + 0.03, 0.4, 0.8);
        noise('pink', time, 0.12, 0.4, 1, 'lowpass', 420, 180, 1);
        chord('warm', time + 0.06, 0.1, 0.5, 1, 0.4, 46, 52, 58);
        tone('sawtooth', time + 0.05, 0.1, 0.5, 0.16, 92, 87, { slide: 0.5 });
      },
    ],
    maskOff: [
      0.45,
      0.3,
      0,
      (time) => {
        strike('paper', time, 0.8, 1.15);
        noise('pink', time, 0.03, 0.24, 0.8, 'bandpass', 700, 1700, 1.2);
        note('sine', time + 0.04, 0.01, 0.3, 0.2, 80);
      },
    ],
    regain: [
      0.229,
      0.5,
      0,
      (time) => {
        noise('pink', time, 0.32, 0.16, 2, 'bandpass', 500, 1500, 1.4, { peakHz: 3400 });
        chord('warm', time, 0.34, 0.2, 1.3, 0.5, 56, 63, 68);
        tone('sine', time, 0.3, 0.5, 0.7, 70, 104, { slide: 0.34 });
        [68, 75, 80].forEach((pitch, i) => key(time + 0.3 + i * 0.08, pitch, 0.5, 1.7));
        chime(time + 0.47, 92, 0.14);
        fire(time + 0.28, 0.05, 0.1, 0.5, 0.8, 1700);
      },
      [0.6, 0.6, 0.6],
    ],
    part: [
      0.34,
      0.6,
      0,
      (time) => {
        noise('pink', time, 0.55, 0.9, 1.7, 'bandpass', 340, 980, 1.1);
        noise('white', time + 0.35, 0.6, 0.3, 1.5, 'highpass', 2600, 4300, 0);
        chime(time + 0.55, 80, 0.07);
        chime(time + 0.85, 87, 0.06);
        chime(time + 1.2, 92, 0.04);
      },
    ],
    zone: [
      0.314,
      0.7,
      0,
      (time) => {
        chord('warm', time, 0.9, 0.5, 2, 0.42, 46, 53, 58, 65);
        chord('glass', time + 0.5, 0.9, 0.1, 1.8, 0.12, 77);
      },
    ],
    read: [
      0.246,
      0.12,
      0.06,
      (time) => {
        noise('pink', time, 0.03, 0.1, 0.8, 'bandpass', 1900, 2600, 1);
        strike('stone', time, 0.16, 1.5);
        noise('crk', time + 0.02, 0.02, 0.1, 0.5, 'bandpass', 3600, 3000, 1);
        note('sine', time + 0.02, 0.01, 0.3, 0.1, 80);
      },
    ],
    fog: [
      0.154,
      0.7,
      0,
      (time) => {
        noise('pink', time, 0.45, 0.8, 2.2, 'bandpass', 380, 420, 1.5, { peakHz: 1250 });
        noise('white', time + 0.1, 0.4, 0.7, 0.26, 'bandpass', 3000, 2000, 1.2, { peakHz: 5200 });
        chord('vox', time + 0.1, 0.4, 0.1, 1, 0.34, 53, 60, 66);
        tone('sine', time, 0.3, 0.9, 0.6, 62, 44);
      },
      [0.6, 0.8, 0.6],
    ],
    bird: [
      0.202,
      0.14,
      0.08,
      (time) => {
        for (let i = 0; i < 8; i++)
          noise('pink', time + i * (0.062 + i * 0.004), 0.014, 0.055, 2 * (1 - i * 0.1), 'bandpass', 900, 700, 1.1, {
            peakHz: 1700 + 60 * i,
          });
        tone('sine', time, 0.01, 0.06, 0.12, 1900, 2500, { slide: 0.05 });
      },
    ],
    feather: [
      0.344,
      0.22,
      0.04,
      (time) => {
        for (let i = 0; i < 7; i++) {
          noise(
            'white',
            time + i * 0.014,
            0.004,
            0.09,
            0.6,
            'bandpass',
            randomBetween(3400, 5200),
            randomBetween(1800, 2400),
            3,
          );
        }
        noise('pink', time, 0.03, 0.22, 2, 'bandpass', 700, 420, 1.2, { peakHz: 2000 });
        tone('sine', time, 0.002, 0.16, 0.14, 4186);
        tone('sine', time, 0.002, 0.16, 0.7, 170, 66, { fall: 0.025 });
      },
    ],
    flame: [
      0.276,
      0.14,
      0.1,
      (time) => {
        fire(time, 0.05, 0.05, 0.2, 1.5, 1900);
        noise('pink', time, 0.05, 0.2, 1.6, 'lowpass', 240, 200, 2, { hold: 0.05 });
      },
    ],
    peck: [
      1.44,
      0.26,
      0.05,
      (time) => {
        noise('pink', time, 0.012, 0.06, 1, 'bandpass', 1800, 700, 1.2);
        const hitTime = time + 0.008;
        blow(hitTime, 1.1, 1.5);
        strike('stone', hitTime, 1, 0.72);
        strike('wood', hitTime, 0.8, 1.45);
        strike('stone2', hitTime + 0.012, 0.6, 1);
        strike('debris', hitTime + 0.02, 0.36, 1.3);
      },
      [0.8, 0.05, 0.15],
    ],
    leap: [
      0.445,
      0.3,
      0.04,
      (time) => {
        quake(time, 0.5, 0.4);
        for (const [delay, level] of [
          [0.02, 1],
          [0.2, 0.7],
        ]) {
          noise('pink', time + delay, 0.07, 0.2, 2.6 * level, 'bandpass', 260, 260, 1.1, { peakHz: 1000 });
          noise('pink', time + delay, 0.06, 0.18, 2 * level, 'lowpass', 130, 90, 3, { peakHz: 300 });
        }
        strike('debris', time, 0.24, 1.1);
      },
    ],
    scrape: [
      0.218,
      0.16,
      0.1,
      (time) => {
        const tremolo = addTremolo(time, randomBetween(58, 74), 0.85, 0.3, 'sawtooth');
        noise('pink', time, 0.025, 0.07, 2.6, 'bandpass', 1250, 1750, 1.5, { hold: 0.06, to: tremolo });
        noise('pink', time, 0.02, 0.07, 1.6, 'bandpass', 360, 420, 1.4, { hold: 0.06 });
        strike('stone', time + 0.02, 0.24, 1.3);
      },
    ],
    bossIntro: [
      0.523,
      0.5,
      0.001,
      (time) => {
        noise('pink', time, 1, 0.25, 1.4, 'lowpass', 60, 90, 3, { peakHz: 260 });
        noise('pink', time, 1, 0.2, 0.9, 'bandpass', 240, 420, 0.9, { peakHz: 900 });
        noise('white', time + 0.2, 0.88, 0.12, 0.9, 'bandpass', 700, 1500, 0.8, { peakHz: 5200 });
        tone('sine', time, 0.9, 0.4, 0.5, 34, 58, { slide: 1.1 });
        chord('vox', time, 0.95, 0.06, 0.4, 0.8, 41, 47, 53, 59);
        quake(time, 0.7, 1);
        strike('stone', time, 0.8, 0.5);
        quake(time + 0.56, 0.6, 0.8);
        strike('stone2', time + 0.56, 0.8, 0.55);
        links(time + 0.3, 5, 0.7, 0.3, 0.5, 0.8);
      },
      [0.6, 1.6, 0.5],
    ],
    bossScream: [
      0.295,
      0.7,
      0.03,
      (time) => {
        scream(time, 1.45, 1, 1);
      },
      [0.35, 1.1, 0.7],
    ],
    bossDie: [
      0.374,
      0.75,
      0.001,
      (time) => {
        scream(time, 1.9, 1, 0.8);
        quake(time, 0.8, 1.2);
        for (let i = 0; i < 5; i++) {
          const hitTime = time + 0.55 + i * 0.34;
          quake(hitTime, 0.42 - i * 0.04, 0.6);
          strike('debris', hitTime, 0.6, 0.8 + i * 0.1);
          strike('paper', hitTime + 0.03, 0.6, 0.6 + i * 0.08);
        }
        fire(time + 1.3, 0.5, 0.4, 1.3, 0.8, 2200);
        tone('sine', time + 1.2, 0.3, 1.8, 0.6, 87, 34, { slide: 2 });
        chord('warm', time + 2, 0.8, 0.8, 2.2, 0.62, 42, 49, 56, 58, 65);
        chord('glass', time + 2.2, 0.8, 0.6, 2, 0.2, 80, 87);
        [68, 73, 75].forEach((pitch, i) => {
          key(time + 2.6 + i * 0.3, pitch, 0.55, 2.4);
          chime(time + 2.6 + i * 0.3, pitch + 12, 0.16);
        });
      },
      [0.15, 3, 1.4],
    ],
    uiMove: [
      0.514,
      0.06,
      0,
      (time) => {
        strike('kal', time, 0.3, midiToHz(80) / 415.305, { damping: 0.03 });
        strike('wood', time, 0.1, 2.2);
      },
    ],
    uiOk: [
      0.402,
      0.16,
      0,
      (time) => {
        strike('kal', time, 0.5, midiToHz(73) / 415.305, { damping: 0.1 });
        strike('kal', time + 0.06, 0.55, midiToHz(80) / 415.305, { damping: 0.16 });
        tone('sine', time, 0.002, 0.08, 0.2, 139);
      },
    ],
    uiBack: [
      0.299,
      0.12,
      0,
      (time) => {
        strike('kal', time, 0.5, midiToHz(75) / 415.305, { damping: 0.08 });
        strike('kal', time + 0.06, 0.5, midiToHz(68) / 415.305, { damping: 0.12 });
      },
    ],
    pause: [
      0.284,
      0.2,
      0,
      (time) => {
        strike('kal', time, 0.5, midiToHz(68) / 415.305, { damping: 0.12 });
        strike('kal', time + 0.05, 0.4, midiToHz(61) / 415.305, { damping: 0.16 });
        noise('pink', time, 0.02, 0.16, 1, 'lowpass', 900, 200, 2);
      },
    ],
    ending: [
      0.553,
      0.75,
      0,
      (time) => {
        quake(time, 0.8, 1.4);
        noise('pink', time, 0.9, 1.1, 1.1, 'lowpass', 140, 300, 1, { peakHz: 3800 });
        noise('white', time + 0.2, 0.8, 0.7, 0.22, 'bandpass', 1200, 2400, 0.8, { peakHz: 6000 });
        tone('sine', time, 0.8, 1.6, 0.8, 46, 92, { slide: 1.1, hold: 0.3 });
        fire(time + 0.7, 0.2, 1, 1.8, 0.5, 1800);
        chord('warm', time + 0.7, 0.6, 1.8, 2.8, 0.7, 42, 49, 56, 61, 68);
        chord('warm', time + 0.9, 0.7, 1.5, 2.8, 0.42, 73, 80);
        chord('glass', time + 1, 0.8, 1.2, 2.8, 0.2, 85, 92);
        tone(waves.bass, time + 0.7, 0.5, 3, 0.5, midiToHz(42), undefined, { hold: 1.2 });
        [68, 73, 75, 80, 85, 87, 92, 97].forEach((pitch, i) => chime(time + 0.95 + i * 0.12, pitch, 0.5 - i * 0.035));
      },
      [0.4, 1.6, 1.6],
    ],
    // a spade goes into dry earth, and the earth is thrown
    dig: [
      0.6,
      0.12,
      0.06,
      (time) => {
        noise('pink', time, 0.004, 0.1, 1.6, 'bandpass', 1500, 620, 1.4);
        noise('crk', time + 0.01, 0.01, 0.12, 1.2, 'bandpass', 2300, 1500, 0.9);
        strike('metal', time, 0.16, 0.7, { damping: 0.03 });
        noise('pink', time + 0.2, 0.05, 0.2, 1.1, 'lowpass', 900, 260, 1.1);
        strike('debris', time + 0.27, 0.36, 1.5);
      },
    ],
    // the last of the earth falls, and the fire under it is gone
    bury: [
      0.75,
      0.35,
      0.04,
      (time) => {
        noise('pink', time, 0.01, 0.24, 1.6, 'lowpass', 620, 120, 1.4);
        strike('debris', time + 0.02, 0.5, 1.1);
        noise('white', time + 0.1, 0.04, 0.5, 0.35, 'bandpass', 4200, 1500, 1.2);
        tone('sine', time + 0.05, 0.02, 0.7, 0.4, 233, 78, { slide: 0.6 });
      },
      [0.6, 0.5, 0.4],
    ],
    // the sexton turns: the stones on his back knock together, and something breathes inside the lantern
    sextonWake: [
      0.71,
      0.6,
      0.02,
      (time) => {
        strike('stone2', time, 0.8, 0.62);
        strike('stone', time + 0.09, 0.6, 0.8);
        strike('stone2', time + 0.21, 0.7, 0.52);
        groan(time + 0.16, 1.1, 62, 48, 1.7, 340);
        noise('pink', time + 0.2, 0.5, 0.6, 0.7, 'bandpass', 420, 260, 1.4);
        tone('sine', time + 0.16, 0.2, 1, 0.6, 58, 41, { slide: 1 });
      },
      [0.6, 1.2, 0.5],
    ],
  };
  // how loud each effect is meant to be: dB below full scale, K-weighted, loudest tenth of a second. The levels above were calibrated to this,
  // and it decides who gives way when too much happens at once
  const TARGET_LEVELS: Record<string, number> = {};
  for (const [decibels, names] of Object.entries({
    9: 'boom',
    10: 'plungeHit slam crack',
    11: 'bossDie ending',
    12: 'hitH killBig guardbreak wallbreak bell bellC gate bossScream',
    13: 'sneak hurt die bossIntro',
    14: 'sextonWake ladder plank golemUp lid drain gush kindle peck',
    15: 'kill shortcut leap',
    16: 'hit clang parry golemSwing angler bars liftStop',
    17: 'ambush crate level regain kindleS',
    18: 'maskOn swingH perfect ewind kick stomp barrel bolt liftGo valve itemBig',
    19: 'bury wave landH jar crackhit lever winch feather',
    20: 'chargeOk hitS shot heal glint mush',
    21: 'splash arrow locked groove rest fog flame scrape',
    22: 'dig swing3 notice bellS item',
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
    for (const name of names.split(' ')) TARGET_LEVELS[name] = Math.pow(10, -Number(decibels) / 20);
  for (const name of ['ewind', 'glint', 'lock', 'hurt', 'shortcut']) TARGET_LEVELS[name] *= 6; // warnings are never the ones that give way
  const sfx: Engine<unknown>['sfx'] = (name, options = {}) => {
    const effect = EFFECTS[name];
    if (!effect || (context.state !== 'running' && !offline)) return;
    const time = context.currentTime,
      volume = clamp(options.volume ?? 1, 0, 1.5),
      id = name === 'ewind' ? name + options.variant : name;
    if (volume < 0.012 || time - (lastPlayed[id] ?? -9) < 0.035) return;
    let load = 0;
    for (let i = voices.length - 1; i >= 0; i--)
      if (voices[i].end < time) voices.splice(i, 1);
      else load += voices[i].sources.length;
    while (voices.length >= 24 || load > 190) {
      let quietest = -1,
        quietestLoudness = volume * TARGET_LEVELS[name];
      voices.forEach((voice, i) => {
        const loudness = voice.loudness * Math.exp((-3 * (time - voice.start)) / (voice.end - voice.start));
        if (loudness < quietestLoudness) {
          quietestLoudness = loudness;
          quietest = i;
        }
      });
      if (quietest < 0) return;
      const voice = voices.splice(quietest, 1)[0];
      load -= voice.sources.length;
      voice.output.gain.setTargetAtTime(0, time, 0.008);
      for (const node of voice.sources)
        try {
          node.stop(time + 0.05);
        } catch {
          /* もう止まっている */
        }
    } // too much at once: the quietest gives way
    lastPlayed[id] = time;
    if (name === 'shortcut' || name === 'kindle') playing.quiet = time + 3.6;
    const muffle = clamp(options.muffle ?? 0, 0, 1),
      pan = clamp(options.pan ?? 0, -1, 1) * 0.8,
      output = createGain(volume * effect[0] * (1 - 0.3 * muffle));
    let node: AudioNode = output;
    if (muffle > 0.03) {
      node = createFilter('lowpass', 15000 * Math.pow(0.022, muffle), -2);
      output.connect(node);
    }
    const roomSend = createGain(effect[1] * 0.42 * (1 + muffle * 0.5), effectReverb);
    node.connect(roomSend);
    const bus = effect[2] ? blowBus : cleanBus;
    if (Math.abs(pan) > 0.02) {
      const panner = createPanner(pan, bus);
      node.connect(panner);
      node = panner;
    } else node.connect(bus);
    const voice: Voice = {
      output,
      sources: [],
      end: 0,
      last: null,
      start: time,
      loudness: volume * TARGET_LEVELS[name],
      pitchScale: 1 + randomSigned() * effect[2],
      levelScale: randomBetween(0.9, 1.06),
    };
    current.voice = voice;
    effect[3](time + 0.004, options);
    if (voice.last)
      voice.last.onended = () => {
        voice.output.disconnect();
        roomSend.disconnect();
        node.disconnect();
      };
    voices.push(voice);
    if (effect[4] && volume > 0.25) duck(1 - (1 - effect[4][0]) * Math.min(1, volume), effect[4][1], effect[4][2]);
  };
  return { sfx, EFFECTS };
};
