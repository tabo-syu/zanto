// 効果音を組み立てる部品
import type { Voice, Glide, SfxOpt } from './types';
import type { SoundName } from './samples';
import { rr, r1, mf } from './random';
import { LEAD, LOOP } from './samples';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';

export const createEffectVoices = (mixer: Mixer, instruments: Instruments) => {
  const { playing, G, SRC, BQ, OSC, PAN, SR } = mixer;
  const { vowel, held } = instruments;
  /** 今組み立てている効果音 */
  const voice = {} as { V: Voice };

  // ================================================================ effects. A voice = everything one call starts; V is the voice being built
  const vs: Voice[] = [],
    lastT: Record<string, number> = {},
    flips: Record<string, boolean> = {};
  const flip = (k: string) => (flips[k] = !flips[k]);
  const fin = (n: AudioScheduledSourceNode, t1: number) => {
    n.stop(t1);
    voice.V.src.push(n);
    if (t1 > voice.V.end) {
      voice.V.end = t1;
      voice.V.last = n;
    }
    return n;
  };
  const env = (t: number, a: number, d: number, g: number, hold = 0, to?: AudioNode) => {
    const n = G(0, to || voice.V.out),
      p = n.gain;
    g *= voice.V.l;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(g, t + a);
    if (hold) p.setValueAtTime(g, t + a + hold);
    p.exponentialRampToValueAtTime(g * 0.001 + 1e-7, t + a + hold + d);
    return n;
  }; // d = seconds to -60 dB
  // shaped noise: f0 → (o.m at the peak) → f1. o: h hold, r rate, to
  const nz = (
    k: SoundName,
    t: number,
    a: number,
    d: number,
    g: number,
    type: BiquadFilterType,
    f0: number,
    f1: number = f0,
    q = 0.8,
    o: { m?: number; h?: number; r?: number; to?: AudioNode; k?: number } = {},
  ) => {
    if (type === 'bandpass' && k !== 'white') g *= 2.2;
    const s = SRC(k, (o.r || 1) * rr(0.93, 1.07)),
      f = BQ(type, f0 * voice.V.p, q, env(t, a, d, g, o.h, o.to)),
      p = f.frequency,
      h = o.h || 0;
    s.loop = true;
    if (o.m || f1 !== f0) {
      p.setValueAtTime(f0 * voice.V.p, t);
      if (o.m) p.exponentialRampToValueAtTime(o.m * voice.V.p, t + a);
      if (h) p.setValueAtTime((o.m || f0) * voice.V.p, t + a + h);
      p.exponentialRampToValueAtTime(f1 * voice.V.p, t + a + h + d * (o.k || 0.75));
    }
    s.connect(f);
    s.start(t, r1() * s.buffer!.duration * 0.95);
    fin(s, t + a + h + d + 0.01);
  };
  // a tone: falls like a skin (u = time constant) or glides (s = seconds)
  const tn = (
    w: OscillatorType | PeriodicWave,
    t: number,
    a: number,
    d: number,
    g: number,
    f0: number,
    f1: number = f0,
    o: Glide = {},
  ) => {
    const n = OSC(w, f0 * voice.V.p),
      p = n.frequency,
      h = o.h || 0;
    if (f1 !== f0) {
      p.setValueAtTime(f0 * voice.V.p, t);
      if (o.u) p.setTargetAtTime(f1 * voice.V.p, t, o.u);
      else p.exponentialRampToValueAtTime(f1 * voice.V.p, t + (o.s || a + h + d));
    }
    n.connect(env(t, a, d, g, h, o.to));
    n.start(t);
    fin(n, t + a + h + d + 0.01);
    return n;
  };
  const nt = (w: OscillatorType, t: number, a: number, d: number, g: number, m: number, o?: Glide) =>
    tn(w, t, a, d, g, mf(m), undefined, o);
  const sh = (k: SoundName, t: number, g: number, r = 1, o: { d?: number; ft?: BiquadFilterType; f?: number } = {}) => {
    const s = SRC(k, r * voice.V.p),
      e = G(g * voice.V.l, voice.V.out);
    s.connect(o.f ? BQ(o.ft || 'lowpass', o.f, 0, e) : e);
    s.start(t);
    fin(s, t + s.buffer!.duration / (r * voice.V.p));
    if (o.d) {
      e.gain.setValueAtTime(g * voice.V.l, t);
      e.gain.setTargetAtTime(0, t + 0.01, o.d);
    }
  };
  const click = (t: number, g: number, f = 2600) => nz('white', t, 0.0004, 0.013, g, 'highpass', f);
  const chime = (t: number, m: number, g: number, o?: { d: number }) => sh('bel', t, g, mf(m) / 1108.73, o);
  const bub = (t: number, f: number, g: number) => tn('sine', t, 0.004, 0.075, g, f, f * 1.9, { s: 0.06 });
  const trem = (t: number, f: number, depth: number, dur: number, type: OscillatorType = 'sine') => {
    const g = G(1 - depth / 2, voice.V.out),
      o = OSC(type, f),
      k = G(depth / 2, g.gain);
    o.connect(k);
    o.start(t);
    fin(o, t + dur);
    return g;
  };
  const bpf = (t: number, f0: number, f1: number, s: number, q: number, to?: GainNode) => {
    const f = BQ('bandpass', f0 * voice.V.p, q, to || voice.V.out);
    if (f1 !== f0) {
      f.frequency.setValueAtTime(f0 * voice.V.p, t);
      f.frequency.exponentialRampToValueAtTime(f1 * voice.V.p, t + s);
    }
    return f;
  };
  const chord = (
    tab: 'warm' | 'vox' | 'glass',
    t: number,
    a: number,
    h: number,
    d: number,
    g: number,
    ...ms: number[]
  ) => {
    if (tab === 'glass') {
      for (const m of ms) {
        const f = mf(m),
          e = env(t, a, d, g, h);
        for (const [k, x, v] of [
          [1, -0.35, 1],
          [1.0009, 0.8, 0.42],
          [2.001, 0, 0.16],
        ]) {
          const o = OSC('sine', f * k);
          o.connect(PAN(x, G(v, e)));
          o.start(t);
          fin(o, t + a + h + d + 0.01);
        }
      }
      return;
    }
    if (!playing.warm) return;
    const to = tab === 'vox' ? vowel(voice.V.out, voice.V.out) : voice.V.out;
    for (const m of ms) {
      const s = held(playing.warm, m);
      s.connect(env(t, a, d, g * playing.warm.k, h, to));
      s.start(t, (LEAD + r1() * LOOP) / SR);
      fin(s, t + a + h + d + 0.01);
    }
  };
  const groan = (t: number, d: number, f0: number, f1: number, g: number, c = 420) => {
    const am = trem(t, rr(13, 19), 0.5, d + 0.1),
      b = bpf(t, c, c * 1.3, d, 3.2, am),
      o = tn('sawtooth', t, d * 0.3, d * 0.5, g * 3, f0, f1, { s: d, h: d * 0.2, to: b }),
      n = SRC('pink', 0.5),
      k = G(f0 * 0.16, o.frequency);
    n.loop = true;
    n.connect(k);
    n.start(t, r1());
    fin(n, t + d + 0.05);
  }; // timber or iron under load
  const HEFT: Record<string, number> = {
    grass: 1.9,
    tile: 1.5,
    metal: 1.4,
    water: 1.2,
    dirt: 0.95,
    mud: 0.85,
    wood: 0.9,
  }; // evens out how loud the grounds are
  const foot = (t: number, m: SfxOpt['mat'], k: number) => {
    // a sole on something; k = weight
    k *= HEFT[m ?? ''] || 1;
    switch (m) {
      case 'wood':
        sh('wood2', t, 0.55 * k, rr(0.72, 0.88));
        sh('wood', t + 0.002, 0.4 * k, rr(0.95, 1.2));
        tn('sine', t, 0.002, 0.07, 0.3 * k, 155, 90, { u: 0.015 });
        nz('pink', t, 0.001, 0.03, 0.6 * k, 'bandpass', 1300, 800, 0.8);
        break;
      case 'metal':
        sh('metal', t, 0.16 * k, rr(0.66, 0.8), { d: 0.05 });
        tn('sine', t, 0.002, 0.06, 0.4 * k, 190, 110, { u: 0.012 });
        nz('pink', t, 0.001, 0.025, 0.5 * k, 'bandpass', 2400, 1800, 1);
        break;
      case 'grass':
        nz('white', t, 0.014, 0.08, 0.34 * k, 'bandpass', 3600, 2500, 0.7);
        nz('crk', t + 0.008, 0.01, 0.06, 0.5 * k, 'bandpass', 4600, 3600, 0.7);
        tn('sine', t, 0.004, 0.05, 0.25 * k, 130, 80, { u: 0.015 });
        break;
      case 'dirt':
        nz('pink', t, 0.003, 0.065, 1.4 * k, 'lowpass', 1000, 380);
        nz('crk', t, 0.002, 0.07, 1.3 * k, 'bandpass', 2300, 1700);
        nz('pink', t, 0.003, 0.05, 0.4 * k, 'bandpass', 1200, 700, 0.8);
        tn('sine', t, 0.003, 0.06, 0.4 * k, 130, 74, { u: 0.015 });
        break;
      case 'water':
        nz('white', t, 0.01, 0.15, 0.5 * k, 'bandpass', 1700, 850, 0.8);
        bub(t + rr(0.02, 0.05), rr(420, 760), 0.3 * k);
        bub(t + rr(0.06, 0.1), rr(600, 1050), 0.2 * k);
        tn('sine', t, 0.003, 0.06, 0.3 * k, 140, 84, { u: 0.015 });
        break;
      case 'tile':
        sh('tile', t, 0.3 * k, rr(0.72, 0.92));
        nz('pink', t, 0.001, 0.03, 0.7 * k, 'bandpass', 1900, 1300, 0.9);
        tn('sine', t, 0.002, 0.05, 0.35 * k, 210, 120, { u: 0.01 });
        break;
      case 'mud':
        nz('pink', t, 0.02, 0.1, 1.5 * k, 'bandpass', 240, 640, 2.6);
        nz('white', t + 0.03, 0.01, 0.05, 0.16 * k, 'bandpass', 1500, 2300, 1.4);
        bub(t + 0.06, 230, 0.4 * k);
        break;
      default:
        nz('pink', t, 0.0012, 0.035, 1.2 * k, 'bandpass', 1500, 950, 0.8);
        tn('sine', t, 0.002, 0.055, 0.5 * k, 165, 88, { u: 0.011 });
        sh('stone', t, 0.16 * k, rr(0.85, 1.15));
    }
  };
  const blow = (t: number, k: number, f: number) => {
    click(t, 0.75 * k);
    tn('sine', t, 0.0008, 0.17 * f, 0.8 * k, 240 / Math.sqrt(f), 66 / Math.sqrt(f), { u: 0.017 * f });
    tn('triangle', t, 0.0008, 0.09 * f, 0.5 * k, 470 / Math.sqrt(f), 170 / Math.sqrt(f), { u: 0.013 * f });
  }; // click and thump every good hit starts with
  const quake = (t: number, k: number, d: number) => {
    tn('sine', t, 0.001, d, 1.4 * k, 145, 34, { u: 0.05 });
    tn('triangle', t, 0.001, d * 0.3, 0.6 * k, 250, 68, { u: 0.03 });
    nz('pink', t, 0.002, d * 0.6, 2.3 * k, 'lowpass', 3400, 130);
  }; // something very heavy meets the ground
  const links = (t: number, n: number, d: number, g: number, lo = 0.8, hi = 1.5) => {
    for (let i = 0; i < n; i++)
      sh('metal', t + (d * i) / n + ((r1() * d) / n) * 0.7, g * rr(0.5, 1), rr(lo, hi), { d: 0.05 });
  };
  const rubble = (t: number, n: number, d: number, g: number, k: SoundName = 'stone') => {
    for (let i = 0; i < n; i++) {
      const u = r1();
      sh(k, t + d * Math.pow(u, 1.4), g * (1.1 - u) * rr(0.5, 1), rr(0.6, 1.7));
    }
  };
  const fire = (t: number, a: number, h: number, d: number, g: number, f = 1500) => {
    nz('pink', t, a, d, g, 'lowpass', f * 0.3, f * 0.16, 1, { m: f, h });
    nz('crk', t + a * 0.5, a, d * 0.8, g * 0.5, 'bandpass', 2300, 1700, 0.7, { h });
  };
  // the electric piano again, for effects that speak the language of the music
  const key = (t: number, m: number, v: number, d: number) => {
    const f = mf(m),
      c = OSC('sine', f),
      b = OSC('sine', f + 0.5),
      i = G(0, c.frequency),
      e = env(t, 0.004, d, v, 0, voice.V.hp || (voice.V.hp = BQ('highpass', 130, -3, voice.V.out)));
    for (const n of [c, b]) {
      n.frequency.setValueAtTime(f * 0.975, t);
      n.frequency.setTargetAtTime(f, t + 0.002, 0.015);
    }
    i.gain.setValueAtTime(f * (0.5 + v), t);
    i.gain.setTargetAtTime(f * 0.15, t, 0.12);
    b.connect(i);
    c.connect(e);
    c.start(t);
    b.start(t);
    fin(b, t + d);
    fin(c, t + d);
  };
  // the bird: a syrinx sings two notes at once, here a whole tone apart, both torn; under them the boom a cassowary feels more than hears
  const scream = (t: number, d: number, g: number, p: number) => {
    const a = trem(t, 29, 0.4, d + 0.3, 'triangle'),
      w = [bpf(t, 800, 1350, 0.13, 1.6, a), bpf(t, 1700, 2500, 0.15, 2.2, a)],
      lo = BQ('lowpass', 900, 0, a),
      n = SRC('pink', 1.3),
      k = G(30 * p),
      y = OSC('sine', 6.4),
      x = G(0);
    w[0].frequency.exponentialRampToValueAtTime(760, t + d);
    w[1].frequency.exponentialRampToValueAtTime(1500, t + d);
    n.loop = true;
    n.connect(k);
    n.start(t, r1());
    fin(n, t + d + 0.1);
    x.gain.setValueAtTime(0, t + 0.12);
    x.gain.linearRampToValueAtTime(34 * p, t + d * 0.6);
    y.connect(x);
    y.start(t);
    fin(y, t + d + 0.1);
    for (const [q, v, to] of [
      [1, 2.4, w[0]],
      [1.004, 2, w[1]],
      [1.122, 1.7, w[0]],
      [1.128, 1.5, w[1]],
      [0.5, 1, lo],
    ] as const) {
      const o = OSC('sawtooth', 300),
        f = o.frequency,
        m = p * q;
      f.setValueAtTime(330 * m, t);
      f.exponentialRampToValueAtTime(930 * m, t + 0.12);
      f.setTargetAtTime(800 * m, t + 0.12, 0.18);
      f.setValueAtTime(805 * m, t + d * 0.5);
      f.exponentialRampToValueAtTime(700 * m, t + d * 0.64);
      f.exponentialRampToValueAtTime(230 * m, t + d);
      k.connect(f);
      x.connect(f);
      o.connect(env(t, 0.04, d * 0.5, v * g, d * 0.66, to));
      o.start(t);
      fin(o, t + d * 1.2 + 0.02);
    }
    nz('pink', t, 0.05, d * 0.5, 0.5 * g, 'bandpass', 1100, 800, 0.8, { m: 2400, h: d * 0.35, to: a });
    tn('sine', t, 0.04, d * 0.7, 0.9 * g, 78 * p, 40 * p, { h: d * 0.3 });
    tn('triangle', t, 0.04, d * 0.6, 0.5 * g, 118 * p, 62 * p, { h: d * 0.3, to: a });
    quake(t + 0.02, 0.4 * g, 0.6);
  };
  return {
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
    voice,
  };
};
export type EffectVoices = ReturnType<typeof createEffectVoices>;
