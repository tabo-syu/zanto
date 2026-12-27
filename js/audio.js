'use strict';
// 残灯 ZANTO — sound. Nothing is loaded: noise, the room, the pads and every struck body are computed once, the rest is oscillators.
//
// Harmony: the whole stage is D flat major and every place stands on another degree of it — waterworks ii, tower and roof iii (one long
// dominant pedal), plaza and aqueduct IV, cistern V, town, canyon, caves and the bird vi. The hub theme climbs an octave in the bass and still
// arrives on IV over I: the tonic chord in root position is never heard until the great lamp burns again (dawn). One six-note motif,
// 5 1 2 5 3 2, runs through everything; it always stops one note short of home, and dawn supplies that note.
//
// Z.Audio.init()                 from a user gesture (again is harmless: it resumes). Without WebAudio every call is a silent no-op.
// Z.Audio.update(dt, s)          every frame. s = {zone, lamp 0..1, cuts {s1..s5}, danger 0..1, boss 0|1|2, hp 0..1, dead, dawn, title, paused};
//                                optional s.lit says outright whether the lamp burns, otherwise the first lamp > 0 is remembered until s.title.
// Z.Audio.sfx(name, o)           o = {vol, pan, lp, mat}, all optional. setVolume(master, music, sfx), suspend(), resume(). A hidden page suspends itself.
(() => {
  const TAU = Math.PI * 2,
    { clamp, lerp } = Z;
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let rs = 0x1f2e3d4c;
  const rn = () => {
    rs ^= rs << 13;
    rs ^= rs >>> 17;
    rs ^= rs << 5;
    return rs * 4.656612873077393e-10;
  }; // -1..1
  const r1 = () => rn() * 0.5 + 0.5,
    rr = (a, b) => a + (b - a) * (rn() * 0.5 + 0.5);

  // ------------------------------------------------------------------ raw material: each buffer is made once, on demand. Tight loops, no calls inside them:
  // this runs cold on a phone, right after the first tap
  const makers = (C) => {
    const SR = C.sampleRate,
      W = new Float32Array(32768);
    {
      let r = 0x2545f491;
      for (let i = 0; i < 32768; i++) {
        r ^= r << 13;
        r ^= r >>> 17;
        r ^= r << 5;
        W[i] = r * 4.656612873077393e-10;
      }
    }
    const mono = (n, sr, f0 = 0) => {
      const b = C.createBuffer(1, n | 0, sr);
      b.f0 = f0;
      return b;
    };
    const norm = (d, fade = 200) => {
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
    const ring = (d, s, w, a, t) => {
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
    const dust = (d, s, a, t, sm = 1) => {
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
    const body = (dur, modes, blow = 0.5, bt = 0.002, f0 = 0, sr = 24000) => {
      const b = mono(dur * sr, sr, f0),
        d = b.getChannelData(0);
      for (const [f, a, t] of modes) ring(d, 0, (TAU * f) / sr, a, t * sr);
      if (blow) dust(d, 0, blow, bt * sr);
      norm(d);
      return b;
    };
    // a drum skin: the pitch sags from f0+up to f0, one overtone, a slap, soft clipping
    const skin = (dur, f0, up, tau, dec, ov, slap, st, dr, sr = 12000, hr = 0, hl = 0, hd = 0.05) => {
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
  const FIRST = ['pink', 'white'];
  // the two big ones are rendered by the browser itself, off the main thread, a few milliseconds after init
  const render = (SR, n, f) =>
    new Promise((ok, no) => {
      try {
        const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext,
          O = new OC(2, n, SR);
        f(O, O.createChannelMerger(2));
        O.oncomplete = (e) => ok(e.renderedBuffer);
        const p = O.startRendering();
        if (p && p.catch) p.catch(no);
      } catch (e) {
        no(e);
      }
    });
  const level = (b) => {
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
  const makeRoom = (SR, white) =>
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
  const LOOP = 98304,
    LEAD = 6144,
    makeChoir = (SR) =>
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

  // ------------------------------------------------------------------ scores. 1 tick = a sixteenth at 72 bpm. Pitches are midi numbers.
  const prg = (...p) => {
    p.len = p.reduce((a, c) => a + c[0], 0);
    return p;
  }; // chords: [ticks, bass, voice, voice, …]
  const ln = (len, ...e) => {
    const r = Array.from({ length: len }, () => null);
    r.len = len;
    for (let i = 0; i < e.length; i += 3) (r[e[i]] = r[e[i]] || []).push([e[i + 1], e[i + 2]]);
    return r;
  }; // line: tick, pitch, level, …
  const M = [68, 73, 75, 80, 77, 75]; // the motif: 5 1 2 5 3 2

  // plaza — A: IV · Vsus · iii · vi · ii · Vsus→V. B: the bass climbs ii iii IV V vi V/7 and reaches the tonic pitch, but under IV.
  const PLZ = prg(
    [32, 42, 49, 56, 58, 65],
    [16, 44, 49, 56, 58, 66],
    [16, 41, 48, 56, 63, 68],
    [32, 34, 49, 56, 60, 65],
    [16, 39, 49, 54, 58, 65],
    [8, 44, 49, 54, 58, 65],
    [8, 44, 48, 54, 58, 65],
    [16, 39, 54, 58, 61, 65],
    [16, 41, 51, 56, 60, 65],
    [16, 42, 49, 56, 58, 65],
    [16, 44, 49, 56, 58, 63],
    [16, 46, 53, 56, 61, 63],
    [16, 48, 53, 56, 58, 63],
    [32, 49, 54, 58, 61, 65],
  );
  const PLZ_EP = ln(
    256,
    6,
    68,
    0.5,
    8,
    73,
    0.55,
    10,
    75,
    0.6,
    14,
    80,
    0.74,
    19,
    77,
    0.6,
    22,
    75,
    0.56,
    100,
    78,
    0.55,
    102,
    77,
    0.5,
    106,
    73,
    0.46,
    112,
    75,
    0.5,
    196,
    73,
    0.5,
    198,
    75,
    0.55,
    200,
    80,
    0.7,
    208,
    77,
    0.58,
    211,
    75,
    0.54,
    226,
    73,
    0.6,
  );
  const M_VAR = [M, M, [68, 73, 75, 82, 80, 77], [73, 75, 80, 84, 82, 80]],
    M_AT = [6, 8, 10, 14, 19, 22]; // after two plain statements it reaches a little higher
  const PLZ_EP2 = ln(256, 54, 68, 0.45, 56, 75, 0.5, 58, 80, 0.6, 62, 84, 0.74, 67, 82, 0.56, 70, 80, 0.5);
  const PLZ_EP3 = ln(
    256,
    130,
    77,
    0.48,
    132,
    78,
    0.5,
    134,
    82,
    0.66,
    144,
    80,
    0.5,
    150,
    75,
    0.48,
    162,
    73,
    0.45,
    164,
    75,
    0.5,
    166,
    80,
    0.6,
    176,
    77,
    0.5,
    180,
    75,
    0.48,
  );
  const PLZ_BEL = ln(
    256,
    34,
    82,
    0.4,
    37,
    85,
    0.45,
    42,
    87,
    0.55,
    50,
    84,
    0.42,
    78,
    89,
    0.5,
    81,
    87,
    0.42,
    86,
    84,
    0.5,
    92,
    85,
    0.4,
    118,
    90,
    0.45,
    122,
    89,
    0.4,
    126,
    87,
    0.45,
    138,
    85,
    0.4,
    147,
    84,
    0.42,
    156,
    87,
    0.4,
    172,
    84,
    0.45,
    186,
    82,
    0.4,
    190,
    85,
    0.4,
    204,
    87,
    0.42,
    217,
    84,
    0.4,
    232,
    85,
    0.4,
    235,
    89,
    0.45,
    238,
    92,
    0.5,
  );
  const PLZ_AIR = prg(
    [64, 0, 92],
    [32, 0, 96],
    [16, 0, 97],
    [16, 0, 94],
    [16, 0, 94],
    [16, 0, 92],
    [16, 0, 96],
    [16, 0, 94],
    [16, 0, 92],
    [16, 0, 94],
    [32, 0, 97],
  );
  const PLZ_BAS = ln(
    256,
    0,
    42,
    0.9,
    8,
    49,
    0.5,
    11,
    54,
    0.6,
    16,
    42,
    0.8,
    26,
    49,
    0.5,
    32,
    44,
    0.9,
    40,
    51,
    0.5,
    43,
    56,
    0.6,
    48,
    41,
    0.9,
    59,
    48,
    0.6,
    64,
    46,
    0.9,
    72,
    53,
    0.5,
    75,
    56,
    0.6,
    80,
    46,
    0.8,
    90,
    44,
    0.6,
    96,
    39,
    0.9,
    104,
    46,
    0.5,
    107,
    49,
    0.6,
    112,
    44,
    0.9,
    120,
    48,
    0.7,
    128,
    39,
    0.9,
    140,
    46,
    0.5,
    144,
    41,
    0.9,
    156,
    48,
    0.5,
    160,
    42,
    0.9,
    172,
    49,
    0.5,
    176,
    44,
    0.9,
    188,
    51,
    0.5,
    192,
    46,
    0.9,
    204,
    53,
    0.5,
    208,
    48,
    0.9,
    220,
    44,
    0.5,
    224,
    49,
    0.9,
    240,
    49,
    0.6,
    250,
    44,
    0.6,
  );

  // dawn — the same theme; a borrowed iv (one new colour: A natural), the first and only V7→I, then a coda that rocks between I and IV/I.
  const DWN = prg(
    [32, 42, 49, 56, 58, 65],
    [16, 41, 49, 56, 61, 68],
    [8, 42, 49, 58, 61, 65],
    [8, 42, 49, 57, 61, 63],
    [8, 44, 49, 54, 58, 63],
    [8, 44, 48, 54, 58, 63],
    [16, 37, 49, 53, 56, 63],
    [16, 36, 51, 56, 58, 63],
    [16, 34, 49, 53, 60, 65],
    [16, 32, 51, 56, 60, 63],
    [16, 42, 49, 56, 58, 65],
    [16, 41, 49, 56, 61, 65],
    [16, 39, 49, 54, 58, 65],
    [8, 44, 49, 54, 58, 63],
    [8, 44, 48, 54, 58, 63],
  );
  DWN.once = 1;
  const DWN_IN = prg([16, 42, 49, 56, 58, 65]);
  DWN_IN.once = 1;
  const CODA = prg(
    [32, 37, 49, 53, 56, 63],
    [32, 37, 49, 54, 58, 65],
    [32, 37, 48, 53, 56, 63],
    [32, 37, 49, 54, 58, 63],
  );
  const DWN_EP = ln(
    208,
    6,
    68,
    0.5,
    8,
    73,
    0.55,
    10,
    75,
    0.6,
    14,
    80,
    0.75,
    19,
    77,
    0.62,
    22,
    75,
    0.58,
    34,
    68,
    0.5,
    36,
    73,
    0.55,
    38,
    77,
    0.62,
    42,
    80,
    0.7,
    48,
    82,
    0.72,
    56,
    81,
    0.62,
    64,
    80,
    0.66,
    68,
    78,
    0.55,
    70,
    77,
    0.6,
    74,
    75,
    0.62,
    80,
    73,
    0.8,
    86,
    68,
    0.55,
    88,
    73,
    0.6,
    90,
    75,
    0.66,
    94,
    80,
    0.8,
    99,
    77,
    0.66,
    102,
    75,
    0.6,
    118,
    72,
    0.55,
    120,
    75,
    0.6,
    122,
    80,
    0.68,
    126,
    84,
    0.82,
    131,
    82,
    0.66,
    134,
    80,
    0.6,
    146,
    77,
    0.6,
    148,
    80,
    0.66,
    150,
    84,
    0.72,
    154,
    85,
    0.78,
    161,
    87,
    0.74,
    164,
    89,
    0.9,
    180,
    87,
    0.72,
    184,
    85,
    0.66,
    188,
    82,
    0.62,
    192,
    80,
    0.66,
    196,
    82,
    0.7,
    200,
    84,
    0.8,
  );
  const CODA_EP = ln(
    128,
    0,
    85,
    0.8,
    6,
    80,
    0.5,
    20,
    80,
    0.5,
    23,
    77,
    0.48,
    26,
    75,
    0.46,
    32,
    73,
    0.55,
    70,
    68,
    0.42,
    72,
    73,
    0.46,
    74,
    75,
    0.5,
    78,
    80,
    0.6,
    84,
    77,
    0.5,
    88,
    75,
    0.46,
    96,
    73,
    0.55,
  );
  const DWN_BEL = ln(
    208,
    26,
    82,
    0.4,
    29,
    85,
    0.45,
    35,
    89,
    0.4,
    44,
    92,
    0.45,
    52,
    85,
    0.4,
    60,
    85,
    0.4,
    72,
    87,
    0.45,
    81,
    85,
    0.5,
    83,
    89,
    0.5,
    85,
    92,
    0.55,
    96,
    92,
    0.5,
    105,
    89,
    0.45,
    108,
    87,
    0.45,
    113,
    89,
    0.5,
    128,
    87,
    0.45,
    138,
    92,
    0.5,
    144,
    89,
    0.45,
    158,
    92,
    0.5,
    166,
    97,
    0.5,
    176,
    94,
    0.5,
    185,
    89,
    0.45,
    194,
    87,
    0.5,
    202,
    90,
    0.5,
  );
  const CODA_BEL = ln(
    128,
    1,
    89,
    0.5,
    3,
    92,
    0.5,
    36,
    89,
    0.35,
    40,
    85,
    0.3,
    60,
    92,
    0.35,
    98,
    85,
    0.35,
    102,
    89,
    0.35,
    106,
    92,
    0.4,
  );
  const DWN_BAS = ln(
    208,
    32,
    41,
    0.8,
    42,
    44,
    0.5,
    48,
    42,
    0.8,
    64,
    44,
    0.85,
    76,
    44,
    0.6,
    80,
    37,
    1,
    88,
    44,
    0.5,
    91,
    49,
    0.6,
    96,
    36,
    0.95,
    104,
    44,
    0.5,
    107,
    48,
    0.6,
    112,
    34,
    0.95,
    120,
    41,
    0.5,
    123,
    46,
    0.6,
    128,
    32,
    0.95,
    136,
    44,
    0.5,
    139,
    39,
    0.6,
    144,
    42,
    1,
    152,
    49,
    0.5,
    155,
    54,
    0.6,
    160,
    41,
    0.95,
    168,
    49,
    0.5,
    171,
    53,
    0.6,
    176,
    39,
    0.95,
    184,
    46,
    0.5,
    187,
    51,
    0.6,
    192,
    44,
    1,
    200,
    44,
    0.8,
    204,
    48,
    0.7,
  );
  const CODA_BAS = ln(
    128,
    0,
    37,
    1,
    10,
    44,
    0.5,
    32,
    37,
    0.8,
    42,
    49,
    0.45,
    64,
    37,
    0.85,
    74,
    44,
    0.5,
    96,
    37,
    0.8,
    108,
    49,
    0.45,
  );

  // town — vi, hollow: the held fifths have no third, only the plucked line touches it and sighs (3→2, 6→5). Five beats to the bar, long gaps
  const TWN = prg([40, 46, 53, 60, 65], [40, 42, 53, 60, 65], [40, 39, 54, 58, 65], [40, 41, 54, 58, 63]);
  const TWN_STR = ln(
    320,
    0,
    46,
    0.8,
    3,
    53,
    0.5,
    8,
    60,
    0.6,
    25,
    46,
    0.4,
    40,
    42,
    0.8,
    43,
    53,
    0.5,
    48,
    60,
    0.6,
    80,
    39,
    0.8,
    83,
    54,
    0.5,
    88,
    61,
    0.6,
    106,
    46,
    0.4,
    120,
    41,
    0.8,
    123,
    54,
    0.55,
    128,
    58,
    0.6,
    160,
    46,
    0.8,
    164,
    53,
    0.5,
    171,
    60,
    0.55,
    186,
    41,
    0.4,
    200,
    42,
    0.8,
    204,
    53,
    0.5,
    209,
    60,
    0.6,
    214,
    65,
    0.35,
    240,
    39,
    0.8,
    245,
    54,
    0.5,
    251,
    61,
    0.6,
    269,
    46,
    0.35,
    280,
    41,
    0.8,
    283,
    54,
    0.5,
    288,
    58,
    0.5,
    293,
    60,
    0.45,
  );
  const TWN_KAL = ln(
    320,
    13,
    73,
    0.6,
    15,
    72,
    0.65,
    33,
    65,
    0.4,
    53,
    78,
    0.6,
    55,
    77,
    0.65,
    66,
    72,
    0.4,
    71,
    70,
    0.45,
    92,
    77,
    0.55,
    94,
    75,
    0.55,
    97,
    70,
    0.6,
    132,
    72,
    0.5,
    134,
    73,
    0.55,
    137,
    72,
    0.5,
    172,
    73,
    0.6,
    175,
    72,
    0.6,
    178,
    65,
    0.5,
    206,
    72,
    0.4,
    212,
    78,
    0.55,
    215,
    77,
    0.6,
    218,
    70,
    0.5,
    228,
    65,
    0.4,
    252,
    65,
    0.4,
    254,
    70,
    0.45,
    256,
    72,
    0.5,
    260,
    77,
    0.6,
    265,
    73,
    0.5,
    268,
    72,
    0.5,
    292,
    70,
    0.45,
    294,
    72,
    0.5,
    298,
    66,
    0.5,
    301,
    65,
    0.55,
  );

  // aqueduct — everything in open fifths over IV, three beats, the plaza's motif seen from above in the middle of it
  const AQU = prg(
    [24, 42, 61, 68, 75, 82],
    [24, 42, 60, 68, 75, 82],
    [24, 42, 61, 68, 77, 82],
    [24, 41, 60, 68, 75, 80],
    [24, 39, 61, 66, 77, 82],
    [24, 44, 61, 66, 75, 82],
    [24, 46, 61, 68, 77, 84],
    [24, 44, 63, 70, 77, 84],
  );
  const AQU_EP = ln(
    192,
    4,
    87,
    0.4,
    7,
    84,
    0.5,
    14,
    82,
    0.4,
    36,
    84,
    0.45,
    40,
    80,
    0.45,
    54,
    68,
    0.4,
    56,
    73,
    0.45,
    58,
    75,
    0.5,
    62,
    80,
    0.62,
    67,
    77,
    0.5,
    70,
    75,
    0.46,
    101,
    89,
    0.5,
    104,
    87,
    0.45,
    110,
    82,
    0.45,
    129,
    87,
    0.5,
    132,
    85,
    0.45,
    137,
    82,
    0.45,
    149,
    92,
    0.5,
    152,
    89,
    0.45,
    159,
    84,
    0.5,
    178,
    87,
    0.45,
    184,
    82,
    0.4,
  );
  const AQU_KAL = ln(
    96,
    0,
    73,
    0.5,
    2,
    80,
    0.4,
    24,
    72,
    0.5,
    27,
    80,
    0.4,
    29,
    87,
    0.4,
    48,
    73,
    0.45,
    51,
    77,
    0.4,
    72,
    72,
    0.5,
    74,
    80,
    0.4,
    78,
    84,
    0.4,
  );

  // waterworks — ii, seven eighths (2+2+3) to one turn of the wheel
  const WRK = prg(
    [28, 39, 54, 58, 61, 65],
    [28, 39, 54, 56, 60, 63],
    [28, 42, 53, 56, 58, 61],
    [28, 44, 54, 56, 58, 63],
  );
  const WRK_MAR = ln(
    112,
    0,
    51,
    0.8,
    4,
    58,
    0.55,
    8,
    61,
    0.6,
    11,
    68,
    0.5,
    14,
    51,
    0.75,
    18,
    58,
    0.5,
    22,
    65,
    0.6,
    25,
    63,
    0.5,
    28,
    51,
    0.8,
    32,
    56,
    0.55,
    36,
    60,
    0.6,
    39,
    66,
    0.5,
    42,
    51,
    0.75,
    46,
    56,
    0.5,
    50,
    63,
    0.6,
    53,
    60,
    0.5,
    56,
    49,
    0.8,
    60,
    58,
    0.55,
    64,
    61,
    0.6,
    67,
    65,
    0.5,
    70,
    49,
    0.75,
    74,
    58,
    0.5,
    78,
    65,
    0.6,
    81,
    63,
    0.5,
    84,
    56,
    0.8,
    88,
    60,
    0.55,
    92,
    63,
    0.6,
    95,
    66,
    0.5,
    98,
    56,
    0.75,
    102,
    58,
    0.5,
    106,
    63,
    0.6,
    109,
    61,
    0.5,
  );
  const WRK_EP = ln(
    224,
    17,
    82,
    0.45,
    20,
    80,
    0.5,
    23,
    75,
    0.5,
    45,
    78,
    0.45,
    48,
    75,
    0.5,
    51,
    72,
    0.5,
    73,
    80,
    0.45,
    76,
    77,
    0.5,
    79,
    73,
    0.5,
    90,
    70,
    0.45,
    129,
    70,
    0.4,
    131,
    75,
    0.45,
    133,
    77,
    0.5,
    137,
    82,
    0.6,
    143,
    80,
    0.5,
    146,
    78,
    0.5,
    171,
    84,
    0.5,
    176,
    82,
    0.45,
    181,
    77,
    0.5,
    199,
    75,
    0.45,
    205,
    73,
    0.5,
  );

  // canyon, caves, cistern, tower, roof
  const CAN = prg([64, 34, 41, 53, 60], [48, 34, 42, 54, 61], [64, 34, 41, 56, 63], [48, 34, 42, 58, 60]);
  const CALLS = [
    [12, [65, 5, 68, 4, 63, 9]],
    [58, [60, 4, 65, 10]],
    [92, [70, 3, 68, 3, 65, 3, 63, 9]],
    [146, [58, 4, 63, 3, 60, 10]],
    [188, [72, 4, 70, 9]],
  ];
  const CAV = prg([112, 34, 41, 53], [80, 29, 41, 48], [64, 34, 42, 53]);
  const CIS = prg([48, 44, 51, 58, 61], [48, 44, 54, 58, 63], [48, 44, 53, 61, 65], [48, 44, 54, 58, 65]);
  const CIS_DROPS = [
    [4, [80, 87, 82, 85, 75]],
    [52, [78, 82, 75, 73]],
    [97, [89, 85, 80, 77, 73, 68]],
    [146, [82, 77, 75, 70]],
  ];
  const TOW = prg([32, 41, 51, 56, 60], [32, 41, 54, 58, 61], [32, 41, 56, 61, 65], [32, 41, 58, 63, 66]);
  const TOW_CELL = [
    [53, 60, 63, 68, 60],
    [54, 61, 65, 70, 61],
    [53, 61, 68, 73, 61],
    [54, 63, 70, 75, 66],
  ];
  const ROF = prg([80, 41, 54, 58, 60], [64, 41, 54, 58, 61], [80, 41, 53, 58, 60], [64, 41, 51, 58, 61]);

  // the bird — vi with its real dominant (A natural), sixteenths at 144 (then faster). Its call is the motif turned to minor.
  const BOS = prg(
    [32, 0, 58, 61, 65, 72],
    [32, 0, 58, 61, 65, 70],
    [32, 0, 58, 61, 66, 73],
    [16, 0, 58, 63, 66, 72],
    [16, 0, 57, 63, 66, 72],
    [32, 0, 58, 61, 65, 72],
    [32, 0, 56, 60, 63, 70],
    [32, 0, 58, 61, 65, 68],
    [16, 0, 58, 61, 66, 70],
    [16, 0, 57, 60, 63, 66],
  );
  const BOS_ROOT = [
    [34, 32],
    [34, 37],
    [30, 37],
    [30, 41],
    [39, 37],
    [39, 34],
    [29, 36],
    [29, 33],
    [34, 32],
    [34, 29],
    [32, 39],
    [32, 36],
    [30, 37],
    [30, 34],
    [39, 37],
    [29, 33],
  ]; // root and the turning note of each bar
  const BOS_L1 = [
    0, 65, 3, 3, 70, 3, 6, 72, 6, 12, 77, 6, 18, 73, 4, 22, 72, 12, 38, 70, 5, 44, 68, 4, 48, 65, 6, 54, 61, 9, 64, 66,
    3, 67, 70, 3, 70, 73, 6, 76, 78, 6, 82, 77, 4, 86, 75, 12, 102, 72, 5, 108, 75, 4, 112, 78, 6, 118, 75, 5, 124, 69,
    4,
  ];
  const BOS_L2 = [
    128, 77, 10, 140, 80, 4, 144, 82, 12, 160, 80, 6, 166, 75, 6, 172, 72, 10, 192, 77, 6, 198, 80, 5, 204, 82, 4, 208,
    85, 14, 224, 82, 6, 230, 78, 6, 236, 77, 4, 240, 75, 6, 246, 72, 5, 252, 69, 4,
  ];

  // ================================================================== the engine, on any BaseAudioContext
  const build = (C, opt = {}) => {
    if (opt.seed) rs = opt.seed | 0;
    const SR = C.sampleRate,
      mkr = makers(C),
      B = {},
      buf = (k) => B[k] || (mkr[k] ? (B[k] = mkr[k]()) : null);
    for (const k of FIRST) buf(k);
    const queue = Object.keys(mkr).filter((k) => !B[k]);
    let made = 0;
    const E = { log: null };
    const G = (v, to) => {
      made++;
      const g = C.createGain();
      g.gain.value = v;
      if (to) g.connect(to);
      return g;
    };
    const BQ = (type, f, q, to) => {
      made++;
      const b = C.createBiquadFilter();
      b.type = type;
      try {
        b.frequency.automationRate = 'k-rate';
      } catch (e) {}
      b.frequency.value = f;
      b.Q.value = q;
      if (to) b.connect(to);
      return b;
    };
    const PAN = (v, to) => {
      made++;
      if (!C.createStereoPanner) return G(1, to);
      const p = C.createStereoPanner();
      p.pan.value = v;
      p.connect(to);
      return p;
    };
    const OSC = (type, f) => {
      made++;
      const o = C.createOscillator();
      if (typeof type === 'string') o.type = type;
      else o.setPeriodicWave(type);
      o.frequency.value = f;
      return o;
    };
    const SRC = (k, r) => {
      made++;
      const s = C.createBufferSource();
      s.buffer = typeof k === 'string' ? buf(k) : k;
      s.playbackRate.value = r;
      return s;
    };
    const shape = (f) => {
      const c = new Float32Array(2049);
      for (let i = 0; i < 2049; i++) c[i] = f(i / 1024 - 1);
      const w = C.createWaveShaper();
      w.curve = c;
      return w;
    };
    const knob = (p, v) => {
      p.value = v;
      return {
        v,
        to(x, tau) {
          if (Math.abs(x - this.v) < 0.015 * Math.abs(this.v) + 2e-4) return;
          this.v = x;
          p.setTargetAtTime(x, C.currentTime, tau);
        },
      };
    }; // one event per real change
    const pw = (h) => {
      const re = new Float32Array(h.length),
        im = new Float32Array(h);
      return C.createPeriodicWave(re, im);
    };

    // ---- mixer: (sfx, music, one shared room) → compressor → soft ceiling below 1
    const lid = shape((x) => {
      const a = Math.abs(x);
      return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.26 * Math.tanh((a - 0.7) / 0.26));
    });
    lid.connect(C.destination);
    const comp = C.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 8;
    comp.ratio.value = 12;
    comp.attack.value = 0.003;
    comp.release.value = 0.16;
    comp.connect(lid);
    const master = G(1, opt.raw ? C.destination : comp),
      sVol = G(1, master),
      mVol = G(1, master);
    const drive = shape((x) => 0.92 * Math.tanh(2.4 * x)),
      cBus = G(0.42, sVol);
    drive.connect(cBus);
    const sBus = G(0.5, drive); // blows go through a soft clipper, tuned effects (pitch spread 0) stay clean
    const room = G(0.8, master),
      conv = C.createConvolver();
    conv.normalize = false;
    const rG = G(0, room);
    conv.connect(rG);
    const rIn = BQ('highpass', 170, -3, conv),
      sRev = G(1, rIn),
      mRev = G(1, rIn),
      kRoom = knob(room.gain, 0.8);
    E.ready = Promise.all([
      makeRoom(SR, buf('white')).then((b) => {
        conv.buffer = E.room = b;
        rG.gain.value = E.roomGain = 1 / Math.sqrt(level(b) * b.length);
      }),
      makeChoir(SR).then((b) => {
        B.warm = b;
      }),
    ]).catch((e) => {
      E.fail = String(e);
    });
    // music → tape (a wobbling delay that can also sink) → filter → duck
    const mSt = G(1, mVol),
      mDuck = G(1, mSt),
      mLP = BQ('lowpass', 15000, -2, mDuck),
      tape = C.createDelay(1.2),
      mus = G(1, tape);
    tape.delayTime.value = 0.024;
    tape.connect(mLP);
    const kLP = knob(mLP.frequency, 15000),
      kSt = knob(mSt.gain, 1);
    for (const [f, d] of [
      [0.31, 0.00115],
      [0.83, 0.00032],
      [5.3, 0.000018],
    ]) {
      const o = OSC('sine', f);
      o.connect(G(d, tape.delayTime));
      o.start();
    }
    // ping-pong, three sixteenths a side
    const dIn = G(1),
      dL = C.createDelay(1.6),
      dR = C.createDelay(1.6),
      dLP = BQ('lowpass', 2500, -3),
      dHP = BQ('highpass', 230, -3, dLP),
      dFb = G(0.5, dL),
      dO = G(1, mus),
      dX = G(0.7, dR);
    dIn.connect(dL);
    dL.connect(PAN(-0.72, dO));
    dL.connect(dX);
    dR.connect(PAN(0.72, dO));
    dR.connect(dHP);
    dLP.connect(dFb);
    dO.connect(G(0.3, mRev));
    dL.delayTime.value = dR.delayTime.value = 0.625;
    // wind and water beds, wide
    const dry = G(1, mDuck),
      amb = G(0.11, mDuck),
      loop = (k, r, to) => {
        const s = SRC(k, r);
        s.loop = true;
        s.connect(to);
        s.start(0, r1() * s.buffer.duration * 0.9);
        return s;
      };
    const wB = BQ('bandpass', 420, 0.8),
      wH = BQ('bandpass', 1100, 11),
      aB = BQ('bandpass', 1300, 0.5),
      gW = G(0, amb),
      gH = G(0, amb),
      gA = G(0, amb);
    wB.connect(gW);
    wH.connect(gH);
    aB.connect(gA);
    {
      const l = PAN(-0.75, wB),
        r = PAN(0.75, wB);
      loop('pink', 0.71, l);
      loop('pink', 0.86, r);
      l.connect(wH);
      r.connect(wH);
      l.connect(aB);
      const x = PAN(0.8, aB);
      loop('pink', 1.21, x);
    }
    const kW = knob(gW.gain, 0),
      kWf = knob(wB.frequency, 420),
      kH = knob(gH.gain, 0),
      kHf = knob(wH.frequency, 1100),
      kA = knob(gA.gain, 0),
      kAf = knob(aB.frequency, 1300);
    const dng = G(0, mDuck),
      kD = knob(dng.gain, 0);
    let duckT = -1,
      duckV = 1;
    const duck = (v, hold, rel) => {
      const t = C.currentTime;
      if (t < duckT && v > duckV) return;
      duckT = t + hold;
      duckV = v;
      const p = mDuck.gain;
      p.cancelScheduledValues(t);
      p.setTargetAtTime(v, t, 0.02);
      p.setTargetAtTime(1, t + hold, rel);
    };
    let vols = [1, 1, 1];
    E.out = (v, tau) => {
      E.mute = !v;
      const t = C.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(v ? vols[0] : 0, t, tau);
    };
    E.setVolume = (m, u, s) => {
      vols = [m, u, s].map((v, i) => clamp(v ?? vols[i], 0, 1));
      const t = C.currentTime;
      master.gain.setTargetAtTime(vols[0], t, 0.03);
      mVol.gain.setTargetAtTime(vols[1], t, 0.03);
      mRev.gain.setTargetAtTime(vols[1], t, 0.03);
      sVol.gain.setTargetAtTime(vols[2], t, 0.03);
      sRev.gain.setTargetAtTime(vols[2], t, 0.03);
    };

    // ================================================================ music
    const TD0 = 60 / 72 / 4,
      TDB = 60 / 144 / 4,
      TDC = 60 / 156 / 4,
      TDD = 60 / 84 / 4;
    let TD = TD0,
      tk = 0,
      tkT = 0;
    const W = {
      bass: pw([0, 1, 0.62, 0.4, 0.26, 0.15, 0.1, 0.07, 0.05, 0.035]),
      soft: pw([0, 1, 0.22, 0.12, 0.05, 0.03]),
    };
    const S = { cuts: {}, n: 0, lamp: 0, danger: 0, boss: 0, hp: 1 }; // last known state of the game
    const live = [];
    let cur = null,
      lit = false,
      quiet = 0; // quiet: until then the hub leaves the melody to an effect
    const L = (k, T, t, m, d, v) => {
      if (E.log) E.log.push({ k, tr: T.name, t: +t.toFixed(3), m, d: +d.toFixed(3), v: +v.toFixed(3) });
    };
    const keep = (T, n, t0, t1) => {
      n.start(t0);
      n.stop(t1);
      T.src.push(n, t1);
      return n;
    };

    // ---- instruments. Each takes the track, a start time, a midi pitch, a level
    const held = (m) => {
      const s = SRC(B.warm, mf(m) / B.warm.f0);
      s.loop = true;
      s.loopStart = LEAD / SR;
      s.loopEnd = (LEAD + LOOP) / SR;
      return s;
    };
    const pad = (T, t, d, m, v, o = {}) => {
      // sustained choir
      if (!B.warm) return;
      const s = held(m),
        g = G(0, o.to || T.pad),
        a = Math.min(o.a ?? 1.5, d * 0.7),
        r = o.r ?? 2.2;
      v *= B.warm.k;
      const p = g.gain;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v, t + a);
      p.setValueAtTime(v, t + d);
      p.setTargetAtTime(0, t + d, r / 4.5);
      s.connect(g);
      s.start(t, (LEAD + r1() * LOOP) / SR);
      s.stop(t + d + r * 1.4);
      T.src.push(s, t + d + r * 1.4);
      L('pad', T, t, m, d, v / B.warm.k);
    };
    const rise = (T, t, d, m, v) => {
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
    const vowel = (to, thru) => {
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
      vox = (T) => T.vx || (T.vx = vowel(T.air, T.pad)),
      far = (T) => T.fr || (T.fr = BQ('lowpass', 620, -2, T.plk)); // a mouth, and a long way off
    const hum = (T, t, a, q, v, end = 1e9) => {
      const e = a[q];
      if (!e) return;
      let g = 1;
      while (g < 14 && q + g < end && !a[(q + g) % a.len]) g++;
      for (const [m, w] of e) pad(T, t, (g - 0.4) * TD, m >= 80 ? m - 12 : m, v * w, { a: 0.1, r: 0.55, to: vox(T) });
    }; // the townsfolk hum along with a written line
    const glass = (T, t, d, m, v, o = {}) => {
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
    const ep = (T, t, m, v, o = {}) => {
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
      ]) {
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
      L(o.k || 'ep', T, t, m, q, v);
    };
    const side = (T, to, p) => {
      const q = T.pn || (T.pn = {}),
        k = (to === T.prc) + ':' + p;
      return q[k] || (q[k] = PAN(p, to));
    }; // panners are shared: one per place and position
    const smp = (k, T, t, m, v, o = {}) => {
      // struck instruments: kal, mar, bel, str
      const s = SRC(k, 1),
        g = G(v, o.pan ? side(T, T.plk, o.pan) : o.to || T.plk),
        r = mf(m) / s.buffer.f0,
        e = t + s.buffer.duration / r;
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
    const drum = (k, T, t, v, r = 1, o = {}) => {
      const s = SRC(k, r),
        g = G(v, o.pan ? side(T, T.prc, o.pan) : o.to || T.prc);
      let d = s;
      if (o.f) {
        d = BQ(o.ft || 'lowpass', o.f, o.q || 0, g);
        s.connect(d);
      } else s.connect(g);
      keep(T, s, t, t + s.buffer.duration / r);
      if (E.log && o.log !== 0) L(k, T, t, 0, 0.1, v);
    };
    const bass = (T, t, m, d, v, o = {}) => {
      // round bass with enough overtones for a phone; o.saw: the growling one, its filter snaps open on every note
      const f = mf(m),
        l = BQ('lowpass', 900, o.saw ? 6 : 1),
        g = G(0, o.to || T.low),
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
    const ember = (T, t, v) => {
      const s = SRC('crk', rr(0.6, 1.3)),
        f = BQ('bandpass', rr(1100, 3200), 0.9),
        g = G(v, PAN(rr(-0.4, 0.4), T.prc));
      s.connect(f);
      f.connect(g);
      s.start(t, r1() * 0.85, rr(0.03, 0.16));
      T.src.push(s, t + 0.3);
    }; // the lamp itself, close by
    const breeze = (T, t, d, m, v) => {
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
      T.src.push(s, t + d);
      L('air', T, t, m, d, v);
    }; // wind that has found a note
    const lead = (T, t, m, d, v, o = {}) => {
      // brass with a throat: two saws, a vowel, a scoop from below and a late vibrato
      const f = mf(m),
        l = BQ('lowpass', 500, 4),
        k = BQ('peaking', 1000, 1.3, l),
        g = G(0, o.to || T.plk),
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
    const call = (T, t, e, v) => {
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
        ]) {
          if (i) o.frequency.setTargetAtTime(x * k, u, 0.07);
          else {
            o.frequency.setValueAtTime(x * k * 0.94, t);
            o.frequency.setTargetAtTime(x * k, t, 0.12);
          }
        }
        nf.frequency.setTargetAtTime(x * 2, u, 0.1);
        L('call', T, u, e[i], e[i + 1] * TD, v);
        u += e[i + 1] * TD;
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
    const drip = (T, t, m, v) => {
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
    const prog = (T, P, n, t, o) => {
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
        ins(T, t + (j > 1 ? j * 0.03 : 0), d * TD, m, j === 1 ? o.b : o.g * (o.v ? o.v[j - 2] : 1), o);
      }
      return c;
    };
    const chordAt = (P, n) => {
      let at = n % P.len,
        i = 0;
      while (at >= P[i][0]) {
        at -= P[i][0];
        i++;
      }
      return P[i];
    };
    const line = (a, n, f) => {
      const e = a[n % a.len];
      if (e) for (const x of e) f(x[0], x[1]);
    };
    const pump = (T, t, d) => {
      const p = T.pmp.gain;
      p.setTargetAtTime(d, t, 0.006);
      p.setTargetAtTime(1, t + 0.07, 0.11);
    };
    const h = (a = 0.012) => r1() * a; // a human hand

    // ---- the places. g: [pads, plucks, percussion], lp: pad filter, rev/dly: sends, amb: [wind, its Hz, whistle, water, its Hz], room: size of the reverb
    const TRK = {
      dusk: {
        v: 0.278,
        g: [0.5, 0.5, 0],
        lp: 1800,
        rev: 0.6,
        dly: 0.3,
        amb: [0.3, 360, 0.1, 0, 900],
        room: 0.8,
        f(T, n, t) {
          const q = n % 128;
          if (q === 0) {
            breeze(T, t, 60 * TD, 75, 0.5);
            breeze(T, t + 1.2, 52 * TD, 68, 0.6);
          }
          if (q === 40) breeze(T, t, 60 * TD, 70, 0.4);
          if (q === 70) {
            breeze(T, t, 56 * TD, 68, 0.6);
            breeze(T, t + 1.5, 50 * TD, 63, 0.45);
          }
          if (q % 64 === 0) glass(T, t, 60 * TD, q ? 56 : 63, 0.1, { a: 5, r: 6 });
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
        f(T, n, t) {
          const q = n % 192;
          prog(T, TIT, n, t, { g: 0.13, b: 0, a: 3.5, r: 5, tab: 'glass' });
          line(TIT_EP, q, (m, v) => ep(T, t + h(), m, v * 1.25, { len: 3.4 }));
          if (q === 0) breeze(T, t, 70 * TD, 73, 0.4);
          if (q === 90) breeze(T, t, 80 * TD, 68, 0.45);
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
        mix: (T) => {
          T.knob(0.74 + 0.24 * S.lamp + 0.03 * S.n, 1150 + 900 * S.lamp + 190 * S.n);
        },
        f(T, n, t) {
          const q = n & 255,
            k = q & 15,
            bar = q >> 4,
            c = S.cuts;
          prog(T, PLZ, n, t, { g: 0.23, b: 0.2, v: [0.9, 0.85, 0.8, 1], a: 1.7, r: 2.6 });
          if (q === 0 || q === 50 || q === 96 || q === 128 || q === 160 || q === 192) T.ok = t + 1.2 > quiet; // whole phrases or none
          if (T.ok) {
            const w = M_AT.indexOf(q),
              mv = M_VAR[(n >> 8) & 3];
            line(PLZ_EP, n, (m, v) => ep(T, t + h(), w < 0 ? m : mv[w], v));
            if (S.n > 0) line(PLZ_EP2, n, (m, v) => ep(T, t + h(), m, v));
            if (S.n > 1) line(PLZ_EP3, n, (m, v) => ep(T, t + h(), m, v));
          }
          if (c.s1) arp(T, chordAt(PLZ, q), k, bar, t, 0.4);
          if (c.s2) line(PLZ_BAS, n, (m, v) => bass(T, t + h(0.006), m, (v > 0.7 ? 5.5 : 2.2) * TD, v * 0.82));
          if (c.s3) line(PLZ_BEL, n, (m, v) => smp('bel', T, t + h(), m, v * 0.8, { pan: 0.25 }));
          if (c.s4) {
            const f = T.fresh;
            if (!T.s4) T.fresh = T.s4 = true;
            prog(T, PLZ_AIR, n, t, { g: 0.056, b: 0, a: 3, r: 4, tab: 'glass', to: T.air });
            T.fresh = f;
            if (k === 0 && bar & 1) glass(T, t + 1, 14 * TD, PLZ_AIR_LO[bar >> 1], 0.03, { a: 1.6, r: 2.5, to: T.air });
          }
          if (S.n > 4 && q >= 196 && q < 230) hum(T, t, PLZ_EP, q, 0.5);
          if (S.n && T.ok && q === 9) rise(T, t, 5 * TD, M_VAR[(n >> 8) & 3][3], 0.3);
          if (S.n > 1 && q === 194) rise(T, t, 6 * TD, 80, 0.24);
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
        mix: (T) => {
          T.knob(1, T.n < 96 ? 1400 + T.n * 15 : 3400);
        },
        f(T, n0, t) {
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
                pad(T, t, (q >= 192 ? 7.5 : 15.5) * TD, m + 12, 0.085, { a: 0.25, r: 1.2, to: T.air });
          }
          const v0 = main ? 1 : Math.max(0.55, 1 - late / 700);
          line(main ? DWN_EP : CODA_EP, q, (m, v) => ep(T, t + h(), m, v * v0, { len: 2.8 }));
          line(main ? DWN_BEL : CODA_BEL, q, (m, v) => smp('bel', T, t + h(), m, v * 0.56 * v0, { pan: 0.25 }));
          line(main ? DWN_BAS : CODA_BAS, q, (m, v) => bass(T, t, m, (v > 0.7 ? 6 : 2.4) * TD, v * 0.66));
          if (n >= 32) arp(T, chordAt(P, q), k, bar, t, (big ? 0.34 : 0.26) * v0);
          prog(T, main ? DWN_AIR : CODA_AIR, q, t, { g: 0.05, b: 0, a: 2.4, r: 4, tab: 'glass', to: T.air });
          if (big) {
            pulse(T, k, bar, t, 1.1);
            if (k === 0 || k === 10) pump(T, t, 0.55);
          } else if (n >= 48 && n < 464) pulse(T, k, bar, t, main ? 0.6 : 0.5);
          if (main && n >= 86) hum(T, t, DWN_EP, q, 0.62, 208);
          if (n === 208) pad(T, t, 26 * TD, 73, 0.5, { a: 0.1, r: 3, to: vox(T) });
          if (main && (n === 9 || n === 89)) rise(T, t, 5 * TD, 80, 0.34);
          if (n === 159) rise(T, t, 5 * TD, 89, 0.3);
          if (n === 72) swell(T, t, 8 * TD, 0.5);
          if (n === 200) swell(T, t, 8 * TD, 0.6);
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
        f(T, n, t) {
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
        f(T, n, t) {
          prog(T, AQU, n, t, { g: 0.15, b: 0.13, v: [1, 0.9, 0.7, 0.55], a: 2.6, r: 3.6 });
          if (n % 24 === 0 || T.fresh) {
            const c = chordAt(AQU, n);
            glass(T, t + 0.4, 20 * TD, c[4] + 12, 0.055, { a: 2.4, r: 3, to: T.air });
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
        f(T, n, t) {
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
        f(T, n, t) {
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
        f(T, n, t) {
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
        f(T, n, t) {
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
        f(T, n, t) {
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
        mix: (T) => {
          T.knob(1, 900 + Math.min(1, T.n / 320) * 1500);
        },
        f(T, n, t) {
          const u = Math.min(1, n / 256),
            q = n % 128,
            k = n & 3,
            cell = TOW_CELL[q >> 5];
          prog(T, TOW, n, t, { g: 0.12 + 0.1 * u, b: 0.3, v: [0.8, 0.9, 1], a: 1.6, r: 2.2 });
          if ((q & 31) === 0) bass(T, t, 29, 12 * TD, 0.45, { c: 360 });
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
        f(T, n, t) {
          prog(T, ROF, n, t, { g: 0.17, b: 0.3, v: [1, 0.9, 1], a: 5, r: 5 });
          const q = n % 144;
          if (q === 20) glass(T, t, 60 * TD, 84, 0.06, { a: 5, r: 5, to: T.air });
          if (q === 88) glass(T, t, 44 * TD, 89, 0.05, { a: 4, r: 5, to: T.air });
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
        mix: (T) => {
          T.knob(1, S.boss === 2 ? 3200 : 2300);
        },
        f(T, n, t) {
          const p2 = S.boss === 2;
          if (n < 32) {
            // two bars of drums walking in
            const e = { 0: 1, 12: 0.5, 16: 0.9, 22: 0.6, 26: 0.7, 28: 0.5, 29: 0.4, 30: 0.8, 31: 0.6 }[n];
            if (e) drum('taiko', T, t, e, n > 26 ? 1.12 : 0.86);
            if (n === 0) {
              pad(T, t, 30 * TD, 34, 0.5, { a: 1.6, r: 0.4 });
              pad(T, t, 30 * TD, 41, 0.34, { a: 2.4, r: 0.4 });
              pad(T, t + 0.8, 22 * TD, 57, 0.2, { a: 2, r: 0.3, to: vox(T) });
            }
            if (n >= 16 && n % 2 === 0) drum('shime', T, t, 0.1 + (n - 16) * 0.018);
            if (n === 20) swell(T, t, 12 * TD, 0.7);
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
            bass(T, t, e >= 6 ? x : e === 2 ? r + 12 : e === 5 ? r + 7 : r, (acc ? 1.6 : 1.05) * TD, acc ? 1.7 : 1.05, {
              saw: 1,
              c: p2 ? 600 : 460,
            });
          else if (p2 && k !== 13) bass(T, t, r + 12, 0.7 * TD, 0.7, { saw: 1, c: 540 });
          const c = chordAt(BOS, q),
            sing = q < 128 || p2 || cyc & 1;
          prog(T, BOS, q, t, { g: p2 ? 0.36 : 0.3, b: 0, v: [1, 0.9, 0.9, 0.7], a: 0.3, r: 0.6, to: vox(T) });
          if (sing)
            line(BOS_LD, q, (m, d) => {
              lead(T, t, m, d * TD * 0.92, q < 128 ? 0.9 : 0.82);
              if (p2) lead(T, t, m + 12, d * TD * 0.9, 0.3);
            });
          else if (acc && bar & 1) for (const m of c.slice(2, 5)) lead(T, t, m, (k === 12 ? 3 : 1.8) * TD, 0.5); // low brass answers on the threes
          if (p2 || (q >= 128 && sing)) {
            const i = [0, 2, 1, 3, 2, 1][n % 6];
            if (p2 || !(n & 1))
              smp('kal', T, t, c[2 + i] + 12, (n % 3 ? 0.2 : 0.34) * (p2 ? 1.1 : 0.9), { pan: n & 1 ? -0.3 : 0.3 });
          }
          if (q === 244) swell(T, t, 12 * TD, p2 ? 0.8 : 0.5);
        },
      },
    };
    // shared figures of the hub theme
    const PLZ_AIR_LO = [87, 87, 89, 87, 87, 85, 87, 89];
    const TIT = prg([96, 0, 54, 61, 68], [48, 0, 53, 60, 68], [48, 0, 51, 58, 66]),
      TIT_EP = ln(
        192,
        10,
        68,
        0.5,
        13,
        73,
        0.55,
        16,
        75,
        0.6,
        24,
        80,
        0.75,
        31,
        77,
        0.6,
        35,
        75,
        0.56,
        106,
        68,
        0.45,
        109,
        72,
        0.5,
        112,
        75,
        0.55,
        120,
        82,
        0.66,
        127,
        80,
        0.56,
        132,
        75,
        0.5,
      );
    const DWN_AIR = prg(
        [48, 0, 92],
        [16, 0, 97],
        [16, 0, 94],
        [32, 0, 99],
        [32, 0, 96],
        [16, 0, 94],
        [16, 0, 97],
        [16, 0, 101],
        [16, 0, 99],
      ),
      CODA_AIR = prg([64, 0, 97], [32, 0, 96], [32, 0, 94]);
    DWN_AIR.once = 1;
    const BOS_LD = ln(256, ...BOS_L1, ...BOS_L2);
    const arp = (T, c, k, bar, t, v) => {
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
          smp('kal', T, t + (j * TD) / 3, p[Math.min(i, p.length - 1)] + (j > 1 ? 12 : 0), (v * 0.5) / j, {
            pan: j * 0.25,
            damp: 0.05,
          });
    };
    const pulse = (T, k, bar, t, v) => {
      // a brushed two-step at half speed
      const sw = k & 1 ? 0.032 : 0;
      if (k === 0 || k === 10 || (k === 7 && bar % 4 === 3))
        drum('taiko', T, t, (k ? 0.2 : 0.27) * v, 0.92, { f: 620 });
      if (k === 4 || k === 12) drum('brush', T, t + 0.008, 0.3 * v, k === 4 ? 1 : 0.94, { pan: 0.15 });
      if (k === 15 || (k === 9 && bar & 1)) drum('brush', T, t + sw, 0.1 * v, 1.25, { pan: 0.15 });
      const s = [0, 0, 0.5, 0.2, 0, 0, 0.5, 0.24, 0, 0.2, 0.5, 0, 0, 0.22, 0.5, 0.3][k];
      if (s) drum('hat', T, t + sw, s * 0.16 * v, 0.9, { pan: -0.3, log: 0 });
    };
    const swell = (T, t, d, v) => {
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

    // ---- transport: one grid for everything, scheduled .3 s ahead from update(); after a gap it joins the grid again instead of catching up
    const open = (name, t, tau) => {
      const d = TRK[name],
        T = {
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
        };
      T.f = [G(0, mus), G(0, mus), G(0, dry)];
      T.pmp = G(1, T.f[0]);
      T.pad = BQ('lowpass', d.lp, -1, T.pmp);
      T.air = G(1, T.pmp);
      T.low = G(1, T.f[0]);
      T.plk = BQ('highpass', 115, -3, T.f[1]);
      T.prc = G(1, T.f[2]);
      const r = G(d.rev, mRev),
        q = G(d.rev * 0.4, mRev),
        e = G(d.dly, dIn);
      T.f[0].connect(r);
      T.f[1].connect(r);
      T.f[2].connect(q);
      T.f[1].connect(e);
      T.x = [r, q, e];
      T.k = T.f.map((g) => knob(g.gain, 0));
      T.kf = knob(T.pad.frequency, d.lp);
      T.knob = (g, f) => {
        T.m = g;
        T.fq = f;
      };
      live.push(T);
      return T;
    };
    const retire = (T, t, tau, hold) => {
      if (T.lev || t + hold < T.die) {
        T.lev = 0;
        T.tau = tau;
        T.ft = t + 60;
        T.die = t + hold;
        T.end = t + hold + tau * 6;
      }
    };
    const close = (T, t) => {
      for (let i = 0; i < T.src.length; i += 2)
        if (T.src[i + 1] > t)
          try {
            T.src[i].stop(t);
          } catch (e) {}
      for (const g of [...T.f, ...T.x]) g.disconnect();
      T.src.length = 0;
    };
    const go = (name, t) => {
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
      if (td !== TD) {
        TD = td;
        for (const d of [dL, dR]) d.delayTime.setTargetAtTime(TD * 3, t, 0.06);
      }
    };
    const DGR = { name: 'danger', src: [], ln: {}, pad: dng, plk: dng, prc: dng },
      HRT = { name: 'heart', src: [], ln: {}, prc: dry };
    let dg = 0,
      dead = false,
      gT = 0,
      gu = 1;
    const threat = (t, k, B) => {
      // combat: a low pulse in 3+3+2 on the bar of the place it happens in, and a semitone that will not resolve
      const v = clamp(dg * 1.15, 0, 1);
      if (k === 0) {
        pad(DGR, t, (B - 1) * TD, 41, 0.5, { a: 0.5, r: 0.8 });
        pad(DGR, t, (B - 1) * TD, 54, 0.13, { a: 0.9, r: 0.8 });
      }
      const e = { 0: 0.95, 3: 0.42, 6: 0.7, 8: 0.3, 11: 0.5, 12: 0.6, 14: v > 0.6 ? 0.4 : 0, 16: 0.75, 19: 0.4 }[k];
      if (e) drum('taiko', DGR, t, e * 0.62, k === 0 ? 0.92 : 1.04);
      if (v > 0.45) {
        if (k % 2 === 0) drum('hat', DGR, t, k % 4 === 2 ? 0.16 : 0.08, 0.8, { pan: 0.3, log: 0 });
        if (k === 4 || k === 12 || k === 10) drum('tom', DGR, t, 0.26, 0.8, { pan: -0.3 });
        if (k === 7 || k === 15) drum('shime', DGR, t, 0.12, 0.82, { pan: 0.3 });
      }
    };
    const run = (t) => {
      if (!tkT) tkT = t + 0.06;
      else if (tkT < t + 0.01) {
        const k = Math.ceil((t + 0.05 - tkT) / TD);
        tkT += k * TD;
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
        if (cur === 'boss' && (tk & 15) === 0) TD = S.boss === 2 ? TDC : TDB;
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
        tkT += TD;
      }
    };
    E.update = (dt, s) => {
      s = s || {};
      dt = dt > 0 && dt < 1 ? dt : 0.016;
      if (queue.length) buf(queue.shift());
      if (C.state !== 'running' && !C.startRendering) return;
      const t = C.currentTime;
      S.cuts = s.cuts || {};
      S.n = 0;
      for (const k in S.cuts) if (S.cuts[k]) S.n++;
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
            : !TRK[s.zone] || s.zone === 'plaza'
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
        dead ? 170 : s.hush ? 420 : s.paused ? 750 : Math.min(S.hp < 0.28 ? 5200 : 15000, 15000 * Math.pow(0.2, dg)),
        dead ? 0.6 : s.hush ? 0.06 : 0.35,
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
      if (B.warm || E.fail) run(t);
      if ((tk & 31) === 0)
        for (const T of [...live, DGR, HRT]) {
          const q = T.src;
          let j = 0;
          for (let i = 0; i < q.length; i += 2)
            if (q[i + 1] > t) {
              q[j++] = q[i];
              q[j++] = q[i + 1];
            }
          q.length = j;
        }
    };

    // ================================================================ effects. A voice = everything one call starts; V is the voice being built
    const vs = [],
      lastT = {},
      flips = {};
    let V = null;
    const flip = (k) => (flips[k] = !flips[k]);
    const fin = (n, t1) => {
      n.stop(t1);
      V.src.push(n);
      if (t1 > V.end) {
        V.end = t1;
        V.last = n;
      }
      return n;
    };
    const env = (t, a, d, g, hold = 0, to) => {
      const n = G(0, to || V.out),
        p = n.gain;
      g *= V.l;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(g, t + a);
      if (hold) p.setValueAtTime(g, t + a + hold);
      p.exponentialRampToValueAtTime(g * 0.001 + 1e-7, t + a + hold + d);
      return n;
    }; // d = seconds to -60 dB
    // shaped noise: f0 → (o.m at the peak) → f1. o: h hold, r rate, to
    const nz = (k, t, a, d, g, type, f0, f1 = f0, q = 0.8, o = {}) => {
      if (type === 'bandpass' && k !== 'white') g *= 2.2;
      const s = SRC(k, (o.r || 1) * rr(0.93, 1.07)),
        f = BQ(type, f0 * V.p, q, env(t, a, d, g, o.h, o.to)),
        p = f.frequency,
        h = o.h || 0;
      s.loop = true;
      if (o.m || f1 !== f0) {
        p.setValueAtTime(f0 * V.p, t);
        if (o.m) p.exponentialRampToValueAtTime(o.m * V.p, t + a);
        if (h) p.setValueAtTime((o.m || f0) * V.p, t + a + h);
        p.exponentialRampToValueAtTime(f1 * V.p, t + a + h + d * (o.k || 0.75));
      }
      s.connect(f);
      s.start(t, r1() * s.buffer.duration * 0.95);
      fin(s, t + a + h + d + 0.01);
    };
    // a tone: falls like a skin (u = time constant) or glides (s = seconds)
    const tn = (w, t, a, d, g, f0, f1 = f0, o = {}) => {
      const n = OSC(w, f0 * V.p),
        p = n.frequency,
        h = o.h || 0;
      if (f1 !== f0) {
        p.setValueAtTime(f0 * V.p, t);
        if (o.u) p.setTargetAtTime(f1 * V.p, t, o.u);
        else p.exponentialRampToValueAtTime(f1 * V.p, t + (o.s || a + h + d));
      }
      n.connect(env(t, a, d, g, h, o.to));
      n.start(t);
      fin(n, t + a + h + d + 0.01);
      return n;
    };
    const nt = (w, t, a, d, g, m, o) => tn(w, t, a, d, g, mf(m), undefined, o);
    const sh = (k, t, g, r = 1, o = {}) => {
      const s = SRC(k, r * V.p),
        e = G(g * V.l, o.to || V.out);
      let d = e;
      if (o.f) {
        d = BQ(o.ft || 'lowpass', o.f, o.q || 0, e);
      }
      s.connect(d);
      s.start(t);
      fin(s, t + s.buffer.duration / (r * V.p));
      if (o.d) {
        e.gain.setValueAtTime(g * V.l, t);
        e.gain.setTargetAtTime(0, t + 0.01, o.d);
      }
    };
    const click = (t, g, f = 2600) => nz('white', t, 0.0004, 0.013, g, 'highpass', f);
    const chime = (t, m, g, o) => sh('bel', t, g, mf(m) / 1108.73, o);
    const bub = (t, f, g) => tn('sine', t, 0.004, 0.075, g, f, f * 1.9, { s: 0.06 });
    const trem = (t, f, depth, dur, type = 'sine', to) => {
      const g = G(1 - depth / 2, to || V.out),
        o = OSC(type, f),
        k = G(depth / 2, g.gain);
      o.connect(k);
      o.start(t);
      fin(o, t + dur);
      return g;
    };
    const bpf = (t, f0, f1, s, q, to) => {
      const f = BQ('bandpass', f0 * V.p, q, to || V.out);
      if (f1 !== f0) {
        f.frequency.setValueAtTime(f0 * V.p, t);
        f.frequency.exponentialRampToValueAtTime(f1 * V.p, t + s);
      }
      return f;
    };
    const chord = (tab, t, a, h, d, g, ...ms) => {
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
      if (!B.warm) return;
      const to = tab === 'vox' ? vowel(V.out, V.out) : V.out;
      for (const m of ms) {
        const s = held(m);
        s.connect(env(t, a, d, g * B.warm.k, h, to));
        s.start(t, (LEAD + r1() * LOOP) / SR);
        fin(s, t + a + h + d + 0.01);
      }
    };
    const groan = (t, d, f0, f1, g, c = 420) => {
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
    const HEFT = { grass: 1.9, tile: 1.5, metal: 1.4, water: 1.2, dirt: 0.95, mud: 0.85, wood: 0.9 }; // evens out how loud the grounds are
    const foot = (t, m, k) => {
      // a sole on something; k = weight
      k *= HEFT[m] || 1;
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
    const blow = (t, k, f) => {
      click(t, 0.75 * k);
      tn('sine', t, 0.0008, 0.17 * f, 0.8 * k, 240 / Math.sqrt(f), 66 / Math.sqrt(f), { u: 0.017 * f });
      tn('triangle', t, 0.0008, 0.09 * f, 0.5 * k, 470 / Math.sqrt(f), 170 / Math.sqrt(f), { u: 0.013 * f });
    }; // click and thump every good hit starts with
    const quake = (t, k, d) => {
      tn('sine', t, 0.001, d, 1.4 * k, 145, 34, { u: 0.05 });
      tn('triangle', t, 0.001, d * 0.3, 0.6 * k, 250, 68, { u: 0.03 });
      nz('pink', t, 0.002, d * 0.6, 2.3 * k, 'lowpass', 3400, 130);
    }; // something very heavy meets the ground
    const links = (t, n, d, g, lo = 0.8, hi = 1.5) => {
      for (let i = 0; i < n; i++)
        sh('metal', t + (d * i) / n + ((r1() * d) / n) * 0.7, g * rr(0.5, 1), rr(lo, hi), { d: 0.05 });
    };
    const rubble = (t, n, d, g, k = 'stone') => {
      for (let i = 0; i < n; i++) {
        const u = r1();
        sh(k, t + d * Math.pow(u, 1.4), g * (1.1 - u) * rr(0.5, 1), rr(0.6, 1.7));
      }
    };
    const fire = (t, a, h, d, g, f = 1500) => {
      nz('pink', t, a, d, g, 'lowpass', f * 0.3, f * 0.16, 1, { m: f, h });
      nz('crk', t + a * 0.5, a, d * 0.8, g * 0.5, 'bandpass', 2300, 1700, 0.7, { h });
    };

    // the intake before a blow: a third of a second, rising, cut short. One register and one matter for every kind of husk, so the ear knows who it
    // is before the eye does. [level, recipe]
    const WIND = {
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
    const SFX = {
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
          const b = BQ('lowpass', 1900, 3, V.out);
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
          const b = BQ('lowpass', 900, 2, V.out);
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
          const w = WIND[o.mat] || WIND.soldier;
          V.l = w[0] * rr(0.95, 1.05);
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
          ]) {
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
            n = M[((((o.mat | 0) - 1) % 6) + 6) % 6];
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
          const m = [68, 73, 75, 80, 77, 75, 78, 77, 73, 75, 73, 75, 80, 77, 75, 73][(o.mat | 0) % 16];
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
    // how loud each effect is meant to be: dB below full scale, K-weighted, loudest tenth of a second. The levels above were calibrated to this
    // (tools/audio_*), and it decides who gives way when too much happens at once
    const DB = {};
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
      for (const k of l.split(' ')) DB[k] = Math.pow(10, -d / 20);
    for (const k of ['ewind', 'glint', 'lock', 'hurt', 'shortcut']) DB[k] *= 6; // warnings are never the ones that give way
    // the electric piano again, for effects that speak the language of the music
    const key = (t, m, v, d) => {
      const f = mf(m),
        c = OSC('sine', f),
        b = OSC('sine', f + 0.5),
        i = G(0, c.frequency),
        e = env(t, 0.004, d, v, 0, V.hp || (V.hp = BQ('highpass', 130, -3, V.out)));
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
    const scream = (t, d, g, p) => {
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
      ]) {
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
    E.sfx = (name, o = {}) => {
      const R = SFX[name];
      if (!R || (C.state !== 'running' && !C.startRendering)) return;
      o = o || {};
      const t = C.currentTime,
        vol = clamp(Number.isFinite(o.vol) ? o.vol : 1, 0, 1.5),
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
          } catch (e) {}
      } // too much at once: the quietest gives way
      lastT[id] = t;
      if (name === 'shortcut' || name === 'kindle') quiet = t + 3.6;
      const lp = clamp(+o.lp || 0, 0, 1),
        pan = clamp(+o.pan || 0, -1, 1) * 0.8,
        out = G(vol * R[0] * (1 - 0.3 * lp));
      let n = out;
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
      V = { out, src: [], end: 0, last: null, t0: t, lv: vol * DB[name], p: 1 + rn() * R[2], l: rr(0.9, 1.06) };
      const v = V;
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
    E.stats = () => ({
      voices: vs.filter((v) => v.end > C.currentTime).length,
      tracks: live.map((T) => T.name),
      src: live.reduce((a, T) => a + T.src.length / 2, 0),
      made,
      warm: queue.length,
    });
    E.names = Object.keys(SFX);
    E.ctx = C;
    E.buf = B;
    return E;
  };

  // ================================================================== the public face: every call is safe before init and without WebAudio
  let E = null;
  const safe =
    (f) =>
    (...a) => {
      if (E)
        try {
          return f(...a);
        } catch (e) {
          if (!safe.e) {
            safe.e = e;
            console.warn('audio', e);
          }
        }
    };
  Z.Audio = {
    init() {
      if (E) {
        Z.Audio.resume();
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        E = build(new AC({ latencyHint: matchMedia('(pointer: coarse)').matches ? 0.028 : 'interactive' }));
        /* phones: a little more room against crackling */ Z.Audio.resume();
        let on = false;
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            on = E.ctx.state === 'running';
            Z.Audio.suspend();
          } else if (on) Z.Audio.resume();
        });
      } catch (e) {
        E = null;
      }
    },
    sfx: safe((n, o) => E.sfx(n, o)),
    update: safe((dt, s) => E.update(dt, s)),
    setVolume: safe((m, u, s) => E.setVolume(m, u, s)),
    suspend: safe(() => {
      clearTimeout(E.off);
      E.out(0, 0.012);
      E.off = setTimeout(() => {
        const p = E.ctx.suspend();
        if (p && p.catch) p.catch(() => {});
      }, 70);
    }),
    resume: safe(() => {
      clearTimeout(E.off);
      if (E.mute) E.out(1, 0.02);
      if (E.ctx.state !== 'running') {
        const p = E.ctx.resume();
        if (p && p.catch) p.catch(() => {});
      }
    }),
    stats: safe(() => E.stats()),
    _build: build,
    _makers: makers,
    _first: FIRST,
    _names: () => build(new OfflineAudioContext(2, 128, 48000)).names,
  };
})();
