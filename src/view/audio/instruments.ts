// 楽器。どれも、曲、始まる時刻、高さ、大きさを受け取って、1 つの音を予約する
import type { Track, Bus, Sound, PadBus, Sustain, Line, Prog, Voicing } from './types';
import { mf, r1, rr } from './random';
import { LEAD, LOOP } from './samples';
import { clamp } from '../../math/numbers';
import type { SoundName } from './samples';
import type { Mixer } from './mixer';

export const createInstruments = (mixer: Mixer) => {
  const { playing, pw, E, SRC, SR, G, OSC, BQ, PAN, buf } = mixer;

  const W = {
    bass: pw([0, 1, 0.62, 0.4, 0.26, 0.15, 0.1, 0.07, 0.05, 0.035]),
    soft: pw([0, 1, 0.22, 0.12, 0.05, 0.03]),
  };
  const live: Track[] = [];
  const L = (k: string, T: Bus, t: number, m: number, d: number, v: number) => {
    if (E.log) E.log.push({ k, tr: T.name, t: +t.toFixed(3), m, d: +d.toFixed(3), v: +v.toFixed(3) });
  };
  const keep = <N extends AudioScheduledSourceNode>(T: Bus, n: N, t0: number, t1: number) => {
    n.start(t0);
    n.stop(t1);
    T.src.push({ n, end: t1 });
    return n;
  };

  // ---- instruments. Each takes the track, a start time, a midi pitch, a level
  const held = (w: Sound, m: number) => {
    const s = SRC(w, mf(m) / w.f0);
    s.loop = true;
    s.loopStart = LEAD / SR;
    s.loopEnd = (LEAD + LOOP) / SR;
    return s;
  };
  const pad = (T: PadBus, t: number, d: number, m: number, v: number, o: Sustain = {}) => {
    // sustained choir
    if (!playing.warm) return;
    const s = held(playing.warm, m),
      g = G(0, o.to || T.pad),
      a = Math.min(o.a ?? 1.5, d * 0.7),
      r = o.r ?? 2.2;
    v *= playing.warm.k;
    const p = g.gain;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + a);
    p.setValueAtTime(v, t + d);
    p.setTargetAtTime(0, t + d, r / 4.5);
    s.connect(g);
    s.start(t, (LEAD + r1() * LOOP) / SR);
    s.stop(t + d + r * 1.4);
    T.src.push({ n: s, end: t + d + r * 1.4 });
    L('pad', T, t, m, d, v / playing.warm.k);
  };
  const rise = (T: Track, t: number, d: number, m: number, v: number) => {
    // a note played backwards, arriving at t + d
    const f = mf(m),
      c = OSC('sine', f),
      b = OSC('sine', f + 0.3),
      i = G(0, c.frequency),
      g = G(0, T.plk),
      p = g.gain,
      e = t + d + 0.05;
    p.setValueAtTime(v * 0.003, t);
    p.exponentialRampToValueAtTime(v * 0.4, t + d);
    p.linearRampToValueAtTime(0, t + d + 0.035);
    i.gain.setValueAtTime(f * 0.08, t);
    i.gain.exponentialRampToValueAtTime(f * (0.5 + v), t + d);
    b.connect(i);
    c.connect(g);
    keep(T, c, t, e);
    keep(T, b, t, e);
    L('rise', T, t, m, d, v);
  };
  const vowel = (to: GainNode, thru: AudioNode) => {
      const m = G(1);
      for (const [f, q, v] of [
        [560, 3.2, 1.5],
        [1020, 4.5, 1.6],
        [2500, 6, 0.9],
      ])
        m.connect(BQ('bandpass', f, q, G(v, to)));
      m.connect(G(0.35, thru));
      return m;
    },
    vox = (T: Track) => T.vx || (T.vx = vowel(T.air, T.pad)),
    far = (T: Track) => T.fr || (T.fr = BQ('lowpass', 620, -2, T.plk)); // a mouth, and a long way off
  const hum = (T: Track, t: number, a: Line, q: number, v: number, end = 1e9) => {
    const e = a[q];
    if (!e) return;
    let g = 1;
    while (g < 14 && q + g < end && !a[(q + g) % a.len]) g++;
    for (const [m, w] of e)
      pad(T, t, (g - 0.4) * playing.TD, m >= 80 ? m - 12 : m, v * w, { a: 0.1, r: 0.55, to: vox(T) });
  }; // the townsfolk hum along with a written line
  const glass = (T: PadBus, t: number, d: number, m: number, v: number, o: Sustain = {}) => {
    // glass: two sines drifting around each other, left and right, and a faint octave
    const f = mf(m),
      g = G(0, o.to || T.pad),
      p = g.gain,
      a = Math.min(o.a ?? 1.5, d * 0.7),
      r = o.r ?? 2.2,
      e = t + d + r * 1.4;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + a);
    p.setValueAtTime(v, t + d);
    p.setTargetAtTime(0, t + d, r / 4.5);
    keep(T, OSC('sine', f), t, e).connect(PAN(-0.35, g));
    keep(T, OSC('sine', f * 1.0006 + 0.25), t, e).connect(G(0.42, PAN(0.8, g)));
    keep(T, OSC('sine', f * 2.001), t, e).connect(G(0.16, g));
    L('pad', T, t, m, d, v);
  };
  const ep = (
    T: Track,
    t: number,
    m: number,
    v: number,
    o: { len?: number; br?: number; ln?: string; to?: AudioNode } = {},
  ) => {
    // soft rubbery electric piano: starts a little flat and springs up; one line damps its own last note
    const f = mf(m),
      c = OSC('sine', f),
      b = OSC('sine', f + 0.4),
      x = OSC('sine', f * 7),
      i = G(0, c.frequency),
      y = G(0, c.frequency),
      g = G(0, o.to || T.plk),
      q = o.len || 2.4,
      id = o.ln || 'a',
      pr = T.ln[id],
      e = t + 0.3 + q * 1.5;
    const s0 = pr && t - pr.t < 1.6 ? clamp(Math.pow(pr.f / f, 0.14), 0.955, 1.047) : 0.974;
    for (const [n, k] of [
      [c, 1],
      [b, 1],
      [x, 7],
    ] as const) {
      n.frequency.setValueAtTime(f * k * s0, t);
      n.frequency.setTargetAtTime(f * k + (n === b ? 0.4 : 0), t + 0.003, 0.017);
    }
    i.gain.setValueAtTime(f * (0.35 + 1.5 * v) * (o.br || 1), t);
    i.gain.setTargetAtTime(f * 0.3, t, 0.13);
    y.gain.setValueAtTime(f * 0.7 * v * (o.br || 1), t);
    y.gain.setTargetAtTime(0, t, 0.014);
    const p = g.gain,
      A = v * 0.5;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(A, t + 0.006);
    p.setTargetAtTime(A * 0.5, t + 0.006, 0.14);
    p.setTargetAtTime(0, t + 0.3, q / 4.2);
    if (pr && pr.e > t) pr.p.setTargetAtTime(0, t, 0.1);
    T.ln[id] = { p, f, t, e };
    b.connect(i);
    x.connect(y);
    c.connect(g);
    keep(T, c, t, e);
    keep(T, b, t, e);
    keep(T, x, t, t + 0.12);
    L('ep', T, t, m, q, v);
  };
  const side = (T: Bus, to: AudioNode, p: number) => {
    const q = (T.pn ??= {}),
      k = (to === T.prc) + ':' + p;
    return q[k] || (q[k] = PAN(p, to));
  }; // panners are shared: one per place and position
  const smp = (
    k: SoundName,
    T: Track,
    t: number,
    m: number,
    v: number,
    o: { pan?: number; damp?: number; bend?: number; bt?: number; to?: AudioNode } = {},
  ) => {
    // struck instruments: kal, mar, bel, str
    const b = buf(k),
      s = SRC(b, 1),
      g = G(v, o.pan ? side(T, T.plk, o.pan) : o.to || T.plk),
      r = mf(m) / b.f0,
      e = t + b.duration / r;
    if (o.bend) {
      s.playbackRate.setValueAtTime(r * o.bend, t);
      s.playbackRate.setTargetAtTime(r, t, o.bt || 0.03);
    } else s.playbackRate.value = r;
    if (o.damp) {
      g.gain.setValueAtTime(v, t);
      g.gain.setTargetAtTime(0, t + o.damp, 0.06);
    }
    s.connect(g);
    keep(T, s, t, o.damp ? Math.min(e, t + o.damp + 0.4) : e);
    L(k, T, t, m, 0.4, v);
  };
  const drum = (
    k: SoundName,
    T: Bus,
    t: number,
    v: number,
    r = 1,
    o: { pan?: number; log?: number; f?: number; to?: AudioNode } = {},
  ) => {
    const s = SRC(k, r),
      g = G(v, o.pan ? side(T, T.prc, o.pan) : o.to || T.prc);
    s.connect(o.f ? BQ('lowpass', o.f, 0, g) : g);
    keep(T, s, t, t + s.buffer!.duration / r);
    if (E.log && o.log !== 0) L(k, T, t, 0, 0.1, v);
  };
  const bass = (T: Track, t: number, m: number, d: number, v: number, o: { c?: number; saw?: number } = {}) => {
    // round bass with enough overtones for a phone; o.saw: the growling one, its filter snaps open on every note
    const f = mf(m),
      l = BQ('lowpass', 900, o.saw ? 6 : 1),
      g = G(0, T.low),
      k = o.c || 520,
      os = o.saw ? [OSC('sawtooth', f), OSC('square', f * 2.004)] : [OSC(W.bass, f)];
    os.forEach((c, i) => {
      if (T.bf) {
        const x = i ? 2.004 : 1;
        c.frequency.setValueAtTime(clamp(T.bf, f * 0.75, f * 1.33) * x, t);
        c.frequency.setTargetAtTime(f * x, t, 0.018);
      }
      c.connect(i ? G(0.4, l) : l);
      keep(T, c, t, t + d + (o.saw ? 0.2 : 0.4));
    });
    T.bf = f;
    l.frequency.setValueAtTime(k * (1.3 + Math.min(v, 1.2) * (o.saw ? 2.4 : 1)), t);
    l.frequency.setTargetAtTime(k, t, o.saw ? 0.07 : 0.12);
    const p = g.gain;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v * 0.5, t + (o.saw ? 0.004 : 0.012));
    p.setTargetAtTime(v * 0.34, t + 0.012, 0.2);
    p.setTargetAtTime(0, t + d, o.saw ? 0.032 : 0.06);
    l.connect(g);
    L('bass', T, t, m, d, v);
  };
  const ember = (T: Track, t: number, v: number) => {
    const s = SRC('crk', rr(0.6, 1.3)),
      f = BQ('bandpass', rr(1100, 3200), 0.9),
      g = G(v, PAN(rr(-0.4, 0.4), T.prc));
    s.connect(f);
    f.connect(g);
    s.start(t, r1() * 0.85, rr(0.03, 0.16));
    T.src.push({ n: s, end: t + 0.3 });
  }; // the lamp itself, close by
  const breeze = (T: Track, t: number, d: number, m: number, v: number) => {
    const s = SRC('pink', rr(0.8, 1.1)),
      f = BQ('bandpass', mf(m), 55),
      g = G(0, T.pad),
      p = g.gain;
    s.loop = true;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + d * 0.45);
    p.linearRampToValueAtTime(0, t + d);
    s.connect(f);
    f.connect(g);
    s.start(t, r1() * 1.1);
    s.stop(t + d);
    T.src.push({ n: s, end: t + d });
    L('air', T, t, m, d, v);
  }; // wind that has found a note
  const lead = (T: Track, t: number, m: number, d: number, v: number) => {
    // brass with a throat: two saws, a vowel, a scoop from below and a late vibrato
    const f = mf(m),
      l = BQ('lowpass', 500, 4),
      k = BQ('peaking', 1000, 1.3, l),
      g = G(0, T.plk),
      vb = OSC('sine', 5.3),
      vg = G(0);
    k.gain.value = 7;
    l.connect(g);
    vb.connect(vg);
    vg.gain.setValueAtTime(0, t + 0.16);
    vg.gain.linearRampToValueAtTime(f * 0.0085, t + 0.5);
    for (const q of [0.9962, 1.0041]) {
      const a = OSC('sawtooth', f);
      a.frequency.setValueAtTime(f * q * 0.93, t);
      a.frequency.setTargetAtTime(f * q, t, 0.02);
      vg.connect(a.frequency);
      a.connect(k);
      keep(T, a, t, t + d + 0.4);
    }
    keep(T, vb, t, t + d + 0.4);
    l.frequency.setValueAtTime(420, t);
    l.frequency.linearRampToValueAtTime(1500 + 1500 * v, t + 0.06);
    l.frequency.setTargetAtTime(1250 + 500 * v, t + 0.06, 0.16);
    const p = g.gain;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v * 0.26, t + 0.026);
    p.setTargetAtTime(v * 0.19, t + 0.03, 0.12);
    p.setTargetAtTime(0, t + d, 0.055);
    L('lead', T, t, m, d, v);
  };
  const call = (T: Track, t: number, e: number[], v: number) => {
    // something far away in the canyon
    const c = OSC('triangle', 1),
      h = OSC('sine', 1),
      f = BQ('bandpass', 620, 1.1),
      g = G(0, T.plk),
      q = G(0.35, f),
      p = g.gain;
    let u = t;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + 0.5);
    const n = SRC('pink', 1),
      nf = BQ('bandpass', 900, 14, g);
    n.loop = true;
    for (let i = 0; i < e.length; i += 2) {
      const x = mf(e[i]);
      for (const [o, k] of [
        [c, 1],
        [h, 2.003],
      ] as const) {
        if (i) o.frequency.setTargetAtTime(x * k, u, 0.07);
        else {
          o.frequency.setValueAtTime(x * k * 0.94, t);
          o.frequency.setTargetAtTime(x * k, t, 0.12);
        }
      }
      nf.frequency.setTargetAtTime(x * 2, u, 0.1);
      L('call', T, u, e[i], e[i + 1] * playing.TD, v);
      u += e[i + 1] * playing.TD;
    }
    p.setTargetAtTime(0, u - 0.7, 0.35);
    c.connect(f);
    h.connect(q);
    f.connect(g);
    n.connect(nf);
    keep(T, c, t, u + 1);
    keep(T, h, t, u + 1);
    keep(T, n, t, u + 1);
  };
  const drip = (T: Track, t: number, m: number, v: number) => {
    const f = mf(m),
      c = OSC('sine', f),
      g = G(0, T.plk),
      p = g.gain;
    c.frequency.setValueAtTime(f * 0.72, t);
    c.frequency.exponentialRampToValueAtTime(f, t + 0.035);
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + 0.004);
    p.exponentialRampToValueAtTime(v * 0.001, t + 0.22);
    c.connect(g);
    keep(T, c, t, t + 0.24);
    L('drip', T, t, m, 0.1, v);
  };
  // sustained voices with real part-writing: a voice that keeps its note is tied over, only the voices that move speak again
  const prog = (T: Track, P: Prog, n: number, t: number, o: Voicing) => {
    let at = n % P.len,
      i = 0;
    while (at >= P[i][0]) {
      at -= P[i][0];
      i++;
    }
    if (at && !T.fresh && at > T.skip) return;
    const c = P[i],
      pv = P[(i + P.length - 1) % P.length];
    for (let j = 1; j < c.length; j++) {
      const m = c[j],
        still = P.every((q) => q[j] === m);
      if (!m || (!T.fresh && pv[j] === m && !((still || P.once) && !i))) continue;
      let d = c[0] - at;
      const ins = o.tab === 'glass' ? glass : pad;
      for (let k = 1; k < P.length && !((still || P.once) && i + k >= P.length); k++) {
        const q = P[(i + k) % P.length];
        if (q[j] !== m) break;
        d += q[0];
      }
      ins(T, t + (j > 1 ? j * 0.03 : 0), d * playing.TD, m, j === 1 ? o.b : o.g * (o.v ? o.v[j - 2] : 1), o);
    }
  };
  const chordAt = (P: Prog, n: number) => {
    let at = n % P.len,
      i = 0;
    while (at >= P[i][0]) {
      at -= P[i][0];
      i++;
    }
    return P[i];
  };
  const line = (a: Line, n: number, f: (m: number, v: number) => void) => {
    const e = a[n % a.len];
    if (e) for (const [m, v] of e) f(m, v);
  };
  const pump = (T: Track, t: number, d: number) => {
    const p = T.pmp.gain;
    p.setTargetAtTime(d, t, 0.006);
    p.setTargetAtTime(1, t + 0.07, 0.11);
  };
  const h = (a = 0.012) => r1() * a; // a human hand
  return {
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
    live,
    vowel,
    held,
    W,
  };
};
export type Instruments = ReturnType<typeof createInstruments>;
