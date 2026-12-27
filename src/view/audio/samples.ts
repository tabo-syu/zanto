// 素の音。起動の後に、計算で作っておく
import { TAU } from './random';
import type { Vec3 } from '../../math/vector';
import type { Sound } from './types';

// ------------------------------------------------------------------ raw material: each buffer is made once, on demand. Tight loops, no calls inside them:
// this runs cold on a phone, right after the first tap
export const makers = (C: AudioContext | OfflineAudioContext) => {
  const W = new Float32Array(32768);
  {
    let r = 0x2545f491;
    for (let i = 0; i < 32768; i++) {
      r ^= r << 13;
      r ^= r >>> 17;
      r ^= r << 5;
      W[i] = r * 4.656612873077393e-10;
    }
  }
  const mono = (n: number, sr: number, f0 = 0) => {
    const b = C.createBuffer(1, n | 0, sr) as Sound;
    b.f0 = f0;
    return b;
  };
  const norm = (d: Float32Array, fade = 200) => {
    const n = d.length;
    let m = 1e-9;
    for (let i = 0; i < n; i++) {
      const a = d[i];
      if (a > m) m = a;
      else if (-a > m) m = -a;
    }
    m = 1 / m;
    for (let i = 0; i < n; i++) d[i] *= m;
    for (let i = 0; i < fade; i++) d[n - 1 - i] *= i / fade;
  };
  // add one damped sine to d: from sample s, w radians a sample, level a, -60 dB after t samples
  const ring = (d: Float32Array, s: number, w: number, a: number, t: number) => {
    const n = Math.min(d.length, s + ((t * 1.15) | 0)),
      r = Math.exp(-6.91 / t),
      c = 2 * r * Math.cos(w),
      q = -r * r;
    let y2 = 0,
      y1 = a * r * Math.sin(w);
    for (let i = s + 1; i < n; i++) {
      d[i] += y1;
      const y = c * y1 + q * y2;
      y2 = y1;
      y1 = y;
    }
  };
  // add a burst of (lightly smoothed) noise: level a, time constant t samples
  const dust = (d: Float32Array, s: number, a: number, t: number, sm = 1) => {
    const w = W,
      n = Math.min(d.length, s + ((t * 7) | 0)),
      k = Math.exp(-1 / t),
      o = (s * 7 + 101) & 32767;
    let l = 0;
    for (let i = s; i < n; i++) {
      l += (w[(i * 5 + o) & 32767] - l) * sm;
      d[i] += l * a;
      a *= k;
    }
  };
  // a struck body: modes [Hz, level, seconds to -60 dB] and the noise of the blow itself
  const body = (dur: number, modes: Vec3[], blow = 0.5, bt = 0.002, f0 = 0, sr = 24000) => {
    const b = mono(dur * sr, sr, f0),
      d = b.getChannelData(0);
    for (const [f, a, t] of modes) ring(d, 0, (TAU * f) / sr, a, t * sr);
    if (blow) dust(d, 0, blow, bt * sr);
    norm(d);
    return b;
  };
  // a drum skin: the pitch sags from f0+up to f0, one overtone, a slap, soft clipping
  const skin = (
    dur: number,
    f0: number,
    up: number,
    tau: number,
    dec: number,
    ov: number,
    slap: number,
    st: number,
    dr: number,
    sr = 12000,
    hr = 0,
    hl = 0,
    hd = 0.05,
  ) => {
    // hr hl hd: ratio, level and decay of the hide's own ring
    const n = (dur * sr) | 0,
      b = mono(n, sr, f0),
      d = b.getChannelData(0),
      w = W,
      kt = Math.exp(-1 / (tau * sr)),
      k1 = Math.exp(-1 / (dec * sr)),
      k2 = Math.exp(-1 / (dec * 0.36 * sr)),
      ks = Math.exp(-1 / (st * sr)),
      c = TAU / sr;
    let p = 0,
      u = up,
      e1 = 1,
      e2 = ov,
      e3 = hl,
      s = slap,
      l = 0;
    const k3 = Math.exp(-1 / (hd * sr));
    for (let i = 0; i < n; i++) {
      p += c * (f0 + u);
      u *= kt;
      l += (w[(i * 3) & 32767] * s - l) * 0.5;
      let x = dr * (Math.sin(p) * e1 + Math.sin(p * 1.593 + 0.4) * e2 + (e3 > 0.002 ? Math.sin(p * hr) * e3 : 0) + l);
      e1 *= k1;
      e2 *= k2;
      e3 *= k3;
      s *= ks;
      x = x > 2.6 ? 2.6 : x < -2.6 ? -2.6 : x;
      const q = x * x;
      d[i] = (x * (27 + q)) / (27 + 9 * q);
    }
    norm(d);
    return b;
  };
  return {
    pink: () => {
      const n = 28800,
        b = mono(n, 24000),
        d = b.getChannelData(0),
        W_ = W;
      let x = 0,
        y = 0,
        z = 0,
        j = 5;
      for (let i = -600; i < n; i++) {
        j = (j + 7) & 32767;
        const w = W_[j];
        x = 0.99765 * x + w * 0.099046;
        y = 0.963 * y + w * 0.2965164;
        z = 0.57 * z + w * 1.0526913;
        if (i >= 0) d[i] = (x + y + z + w * 0.1848) * 0.3;
      }
      for (let i = 0; i < 500; i++) {
        const k = i / 500;
        d[n - 500 + i] = d[n - 500 + i] * (1 - k) + d[i] * k;
      }
      return b;
    },
    white: () => {
      const b = mono(32768, 32000);
      b.getChannelData(0).set(W);
      return b;
    },
    // sparse grains: embers, grit, paper
    crk: () => {
      const n = 24000,
        b = mono(n, 24000),
        d = b.getChannelData(0),
        w = W;
      let j = 3,
        k = 0,
        a = 0,
        r = 0,
        l = 0,
        q = 0;
      for (let i = 0; i < n; i++) {
        if (i >= k) {
          const u = w[j++],
            v = w[j++] * 0.5 + 0.5;
          a = u * u * u;
          r = 1 - 1 / (3 + v * 9);
          q = 0.35 + v * 0.6;
          k = i + 2 - Math.log(w[j++] * 0.5 + 0.500001) * 118;
        }
        l += (w[(i * 5) & 32767] - l) * q;
        d[i] = l * a;
        a *= r;
      }
      norm(d, 0);
      return b;
    },
    wood: () =>
      body(
        0.24,
        [
          [262, 1, 0.15],
          [418, 0.72, 0.11],
          [655, 0.5, 0.085],
          [1010, 0.34, 0.06],
          [1530, 0.26, 0.045],
          [2240, 0.16, 0.03],
        ],
        0.7,
        0.0018,
      ),
    wood2: () =>
      body(
        0.26,
        [
          [214, 1, 0.17],
          [371, 0.8, 0.12],
          [548, 0.4, 0.1],
          [893, 0.42, 0.06],
          [1310, 0.2, 0.05],
          [2710, 0.16, 0.025],
        ],
        0.9,
        0.0014,
      ),
    stone: () =>
      body(
        0.16,
        [
          [388, 0.9, 0.06],
          [702, 0.8, 0.05],
          [1165, 0.7, 0.042],
          [1720, 0.55, 0.036],
          [2560, 0.4, 0.028],
          [3480, 0.3, 0.02],
        ],
        1.6,
        0.0032,
      ),
    stone2: () =>
      body(
        0.17,
        [
          [305, 0.9, 0.07],
          [610, 0.7, 0.055],
          [980, 0.75, 0.045],
          [1490, 0.5, 0.036],
          [2210, 0.45, 0.03],
          [4020, 0.3, 0.018],
        ],
        1.8,
        0.0026,
      ),
    metal: () =>
      body(
        0.75,
        [
          [571, 0.8, 0.62],
          [1213, 0.7, 0.5],
          [1337, 0.5, 0.44],
          [1893, 0.6, 0.4],
          [2684, 0.5, 0.32],
          [3541, 0.36, 0.24],
          [4460, 0.28, 0.17],
          [6120, 0.16, 0.1],
        ],
        0.8,
        0.0012,
      ),
    tile: () =>
      body(
        0.13,
        [
          [1240, 0.9, 0.085],
          [1985, 0.8, 0.07],
          [2930, 0.6, 0.055],
          [4310, 0.45, 0.04],
          [5720, 0.3, 0.025],
        ],
        1.1,
        0.0012,
      ),
    // a shower of small stones, dense at first
    debris: () => {
      const n = 22000,
        b = mono(n, 24000),
        d = b.getChannelData(0),
        w = W;
      for (let g = 0; g < 46; g++) {
        const u = w[g * 3 + 500] * 0.5 + 0.5,
          v = w[g * 3 + 501] * 0.5 + 0.5,
          f = 420 + 2500 * (w[g * 3 + 502] * 0.5 + 0.5),
          s = (u * Math.sqrt(u) * n * 0.92) | 0,
          a = v * v * (1.15 - u);
        ring(d, s, (TAU * f) / 24000, a, 260 + 5e5 / f);
        dust(d, s, a * 0.9, 40, 0.6);
      }
      norm(d);
      return b;
    },
    // a paper lantern tearing: noise in jerks, each a little higher than the last
    paper: () => {
      const n = 7200,
        b = mono(n, 24000),
        d = b.getChannelData(0),
        w = W;
      let g = 0,
        t = 0.7,
        l = 0,
        h = 0,
        nx = 60;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        if (i > nx) {
          const r = w[i] * 0.5 + 0.5;
          t = r * Math.sqrt(r);
          nx = i + 40 + 200 * (w[i + 1] * 0.5 + 0.5);
        }
        g += (t - g) * 0.025;
        t *= 0.9985;
        l += (w[(i * 5) & 32767] - l) * (0.35 + u * 0.5);
        h += (l - h) * 0.06;
        d[i] = (l - h) * (g + 0.06) * (1 - u * 0.6);
      }
      norm(d);
      return b;
    },
    // instruments
    kal: () =>
      body(
        1.15,
        [
          [415.305, 1, 1.25],
          [832.5, 0.16, 0.5],
          [1246, 0.1, 0.26],
          [2255, 0.3, 0.12],
          [3702, 0.12, 0.05],
        ],
        0.26,
        0.0012,
        415.305,
      ),
    mar: () =>
      body(
        0.7,
        [
          [207.652, 1, 0.62],
          [830.6, 0.5, 0.22],
          [2010, 0.3, 0.08],
          [3300, 0.14, 0.035],
        ],
        0.6,
        0.0016,
        207.652,
      ),
    bel: () =>
      body(
        2.7,
        [
          [1108.73, 1, 2.8],
          [2219, 0.34, 1.6],
          [3318, 0.22, 0.9],
          [4668, 0.17, 0.5],
          [6021, 0.1, 0.3],
          [7540, 0.06, 0.16],
        ],
        0.12,
        0.0008,
        1108.73,
      ),
    // a large bronze bell on B flat: hum, prime, minor third, fifth and a cloud above; the split pairs make it breathe
    bell: () =>
      body(
        6,
        [
          [0.5, 0.5, 7.5],
          [0.5036, 0.3, 7.5],
          [1, 0.8, 5.2],
          [1.189, 0.8, 4.6],
          [1.1935, 0.5, 4.4],
          [1.5, 0.34, 2.6],
          [2, 1, 3],
          [2.007, 0.5, 2.8],
          [2.51, 0.34, 1.8],
          [2.66, 0.3, 1.5],
          [3.01, 0.6, 1.7],
          [4.17, 0.5, 1.1],
          [5.43, 0.36, 0.75],
          [6.79, 0.26, 0.55],
          [8.21, 0.18, 0.4],
        ].map(([r, a, t]) => [116.54 * r, a, t]),
        0,
        0.001,
        116.54,
        8000,
      ),
    str: () => {
      const n = 26000,
        P = 172,
        b = mono(n, 24000, 24000 / (P + 0.5)),
        d = b.getChannelData(0),
        w = W;
      let l = 0,
        a = 0;
      for (let i = 0; i < P; i++) {
        l += (w[i + 700] - l) * 0.3;
        d[i] = l;
      }
      for (let i = P - 1; i >= 31; i--) d[i] -= d[i - 31] * 0.85;
      for (let i = 0; i < P; i++) a += d[i] / P;
      for (let i = 0; i < P; i++) d[i] -= a;
      d[P] = d[0];
      for (let i = P + 1; i < n; i++) d[i] = (d[i - P] + d[i - P - 1]) * 0.49825;
      norm(d, 1200);
      return b;
    },
    taiko: () => skin(0.8, 64, 74, 0.028, 0.18, 0.6, 2.6, 0.014, 1.7, 12000, 5.4, 0.75, 0.05),
    tom: () => skin(0.42, 122, 90, 0.02, 0.09, 0.6, 2, 0.01, 1.6, 12000, 3.6, 0.7, 0.04),
    shime: () => skin(0.17, 472, 190, 0.012, 0.036, 0.6, 1.8, 0.009, 1.4, 24000),
    snr: () => {
      const b = skin(0.26, 182, 160, 0.008, 0.034, 0.3, 0.8, 0.02, 1.3, 24000),
        d = b.getChannelData(0),
        w = W,
        n = d.length;
      let l = 0,
        m = 0,
        e = 1.1,
        f = 0.3;
      for (let i = 0; i < n; i++) {
        const x = w[(i * 5 + 9) & 32767];
        l += (x - l) * 0.22;
        m += (x - m) * 0.85;
        d[i] = d[i] * 0.6 + (m - l) * (e + f);
        e *= 0.99907;
        f *= 0.99962;
      }
      norm(d, 300);
      return b;
    },
    brush: () => {
      const n = 6000,
        b = mono(n, 24000),
        d = b.getChannelData(0),
        w = W;
      let l = 0,
        m = 0,
        e = 1;
      for (let i = 0; i < n; i++) {
        const x = w[(i * 3 + 77) & 32767],
          u = (i - 3100) / 960;
        l += (x - l) * 0.3;
        m += (x - m) * 0.75;
        d[i] = (m - l) * (Math.min(1, i / 336) * e + 0.16 * Math.exp(-u * u)) * (0.75 + 0.25 * w[i]);
        e *= 0.99924;
      }
      norm(d, 300);
      return b;
    },
    hat: () => {
      const n = 1500,
        b = mono(n, 24000),
        d = b.getChannelData(0),
        w = W;
      let l = 0,
        e = 1;
      for (let i = 0; i < n; i++) {
        const x = w[(i * 3 + 7) & 32767];
        l += (x - l) * 0.5;
        d[i] = (x - l) * e * Math.min(1, i / 14);
        e *= 0.99697;
      }
      norm(d);
      return b;
    },
  };
};
export type SoundName = keyof ReturnType<typeof makers>;
export const FIRST: SoundName[] = ['pink', 'white'];
// the two big ones are rendered by the browser itself, off the main thread, a few milliseconds after init
const render = (SR: number, n: number, f: (O: OfflineAudioContext, m: ChannelMergerNode) => void) =>
  new Promise<Sound>((ok, no) => {
    try {
      const O = new OfflineAudioContext(2, n, SR);
      f(O, O.createChannelMerger(2));
      O.oncomplete = (e) => ok(e.renderedBuffer as Sound);
      O.startRendering().catch(no);
    } catch (e) {
      no(e);
    }
  });
export const level = (b: AudioBuffer) => {
  let e = 0,
    n = 0;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < d.length; i += 29) {
      e += d[i] * d[i];
      n++;
    }
  }
  return e / n;
};
// the room: a few hard early walls, then a tail that darkens as it dies (1.75 s, two independent sides)
export const makeRoom = (SR: number, white: AudioBuffer) =>
  render(SR, (1.75 * SR) | 0, (O, m) => {
    const lp = O.createBiquadFilter(),
      w = O.createBuffer(2, (0.1 * SR) | 0, SR),
      ws = O.createBufferSource(),
      wg = O.createGain(),
      tap = [0.0113, 0.5, 0.0191, -0.42, 0.0277, 0.36, 0.0369, -0.3, 0.0533, 0.26, 0.0713, -0.2];
    lp.type = 'lowpass';
    lp.Q.value = -3;
    lp.frequency.setValueAtTime(7800, 0);
    lp.frequency.exponentialRampToValueAtTime(1500, 0.5);
    lp.frequency.exponentialRampToValueAtTime(620, 1.7);
    m.connect(lp);
    for (let c = 0; c < 2; c++) {
      const s = O.createBufferSource();
      s.buffer = white;
      s.loop = true;
      s.playbackRate.value = c ? 1.031 : 0.977;
      s.connect(m, 0, c);
      s.start(0, c ? 0.41 : 0.02);
      for (let i = 0; i < 12; i += 2) w.getChannelData(c)[(tap[i] * (c ? 1.13 : 1) * SR) | 0] = tap[i + 1];
    }
    for (const [v, t] of [
      [0.55, 0.55],
      [0.45, 1.75],
    ]) {
      const g = O.createGain(),
        p = g.gain;
      p.setValueAtTime(0, 0);
      p.setValueAtTime(0, 0.011);
      p.linearRampToValueAtTime(v, 0.024);
      p.exponentialRampToValueAtTime(v * 0.001, 0.024 + t - 0.03);
      lp.connect(g);
      g.connect(O.destination);
    }
    ws.buffer = w;
    wg.gain.value = 13;
    ws.connect(wg);
    wg.connect(O.destination);
    ws.start(0);
  });
// the choir: five detuned saws a side whose periods all fit the loop exactly, so it can be held for ever without a seam
export const LOOP = 98304,
  LEAD = 6144,
  makeChoir = (SR: number) =>
    render(SR, LEAD + LOOP, (O, m) => {
      const k0 = Math.round((207.652 * LOOP) / SR),
        lp = O.createBiquadFilter(),
        l2 = O.createBiquadFilter();
      lp.type = l2.type = 'lowpass';
      lp.frequency.value = 1500;
      l2.frequency.value = 4200;
      lp.Q.value = -5;
      l2.Q.value = -3;
      m.connect(lp);
      lp.connect(l2);
      l2.connect(O.destination);
      [
        [-7, 0.42],
        [-3, 0.6],
        [0, 1.15],
        [2, 0.62],
        [6, 0.42],
        [-6, 0.42],
        [-2, 0.62],
        [1, 1.15],
        [4, 0.6],
        [8, 0.38],
      ].forEach(([d, v], i) => {
        const o = O.createOscillator(),
          g = O.createGain();
        o.type = 'sawtooth';
        o.frequency.value = ((k0 + d) * SR) / LOOP;
        g.gain.value = v;
        o.connect(g);
        g.connect(m, 0, i > 4 ? 1 : 0);
        o.start((((i * 7919) % 1009) / 1009) * 0.05);
      });
    }).then((b) => {
      b.f0 = (Math.round((207.652 * LOOP) / SR) * SR) / LOOP;
      b.k = 0.2 / Math.sqrt(level(b));
      return b;
    });
