// 音の通り道。効果音と音楽を混ぜ、残響を付けて、音割れを防ぐ。音を出す部品を作る道具も、ここにある
import { seedRandom, r1 } from './random';
import { makers, FIRST, makeRoom, level, makeChoir } from './samples';
import type { SoundName } from './samples';
import type { Sound, Panner, Knob, Mood, Engine } from './types';
import { clamp } from '../../math/numbers';
import { TD0 } from './scores';

type AnyEngine = Engine<AudioContext | OfflineAudioContext>;
export const createMixer = (C: AudioContext | OfflineAudioContext, opt: { raw?: number; seed?: number }) => {
  /** 鳴らしている間に変わる値。TD: 16 分音符の長さ、quiet: この時刻まで広場の旋律は休む、warm: 合唱の音（後から入る）、made: 作った部品の数 */
  const playing: { TD: number; quiet: number; warm: Sound | null; made: number } = {
    TD: TD0,
    quiet: 0,
    warm: null,
    made: 0,
  };

  if (opt.seed) seedRandom(opt.seed);
  const SR = C.sampleRate,
    mkr = makers(C),
    offline = 'startRendering' in C,
    B: Partial<Record<SoundName, Sound>> = {},
    buf = (k: SoundName) => (B[k] ??= mkr[k]());
  for (const k of FIRST) buf(k);
  const queue = (Object.keys(mkr) as SoundName[]).filter((k) => !B[k]);
  const E = { log: null, ctx: C } as Partial<AnyEngine> as AnyEngine;
  const G = (v: number, to?: AudioNode | AudioParam) => {
    playing.made++;
    const g = C.createGain();
    g.gain.value = v;
    if (to instanceof AudioParam) g.connect(to);
    else if (to) g.connect(to);
    return g;
  };
  const BQ = (type: BiquadFilterType, f: number, q: number, to?: AudioNode) => {
    playing.made++;
    const b = C.createBiquadFilter();
    b.type = type;
    try {
      b.frequency.automationRate = 'k-rate';
    } catch {
      /* old browser */
    }
    b.frequency.value = f;
    b.Q.value = q;
    if (to) b.connect(to);
    return b;
  };
  const PAN = (v: number, to: AudioNode): Panner => {
    playing.made++;
    const p = C.createStereoPanner();
    p.pan.value = v;
    p.connect(to);
    return p;
  };
  const OSC = (type: OscillatorType | PeriodicWave, f: number) => {
    playing.made++;
    const o = C.createOscillator();
    if (typeof type === 'string') o.type = type as OscillatorType; // PeriodicWave は中身のない型なので、絞り込めない
    else o.setPeriodicWave(type);
    o.frequency.value = f;
    return o;
  };
  const SRC = (k: SoundName | AudioBuffer, r: number) => {
    playing.made++;
    const s = C.createBufferSource();
    s.buffer = typeof k === 'string' ? buf(k) : k;
    s.playbackRate.value = r;
    return s;
  };
  const shape = (f: (x: number) => number) => {
    const c = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) c[i] = f(i / 1024 - 1);
    const w = C.createWaveShaper();
    w.curve = c;
    return w;
  };
  const knob = (p: AudioParam, v: number): Knob => {
    p.value = v;
    return {
      v,
      to(x: number, tau: number) {
        if (Math.abs(x - this.v) < 0.015 * Math.abs(this.v) + 2e-4) return;
        this.v = x;
        p.setTargetAtTime(x, C.currentTime, tau);
      },
    };
  }; // one event per real change
  const pw = (h: number[]) => {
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
      conv.buffer = b;
      rG.gain.value = 1 / Math.sqrt(level(b) * b.length);
    }),
    makeChoir(SR).then((b) => {
      playing.warm = b;
    }),
  ]).then(
    () => {},
    (e) => {
      E.fail = String(e);
    },
  );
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
    loop = (k: SoundName, r: number, to: AudioNode) => {
      const s = SRC(k, r);
      s.loop = true;
      s.connect(to);
      s.start(0, r1() * buf(k).duration * 0.9);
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
  const duck = (v: number, hold: number, rel: number) => {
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
  const out = (v: number, tau: number) => {
    E.mute = !v;
    const t = C.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(v ? vols[0] : 0, t, tau);
  };
  const setVolume = (m: number, u: number, s: number) => {
    vols = [m, u, s].map((v, i) => clamp(v ?? vols[i], 0, 1));
    const t = C.currentTime;
    master.gain.setTargetAtTime(vols[0], t, 0.03);
    mVol.gain.setTargetAtTime(vols[1], t, 0.03);
    mRev.gain.setTargetAtTime(vols[1], t, 0.03);
    sVol.gain.setTargetAtTime(vols[2], t, 0.03);
    sRev.gain.setTargetAtTime(vols[2], t, 0.03);
  };
  const S: Pick<Mood, 'cuts' | 'lamp' | 'danger' | 'boss' | 'hp'> & { n: number } = {
    cuts: {},
    n: 0,
    lamp: 0,
    danger: 0,
    boss: 0,
    hp: 1,
  }; // last known state of the game
  return {
    C,
    pw,
    E,
    SRC,
    SR,
    G,
    OSC,
    BQ,
    PAN,
    buf,
    S,
    gA,
    aB,
    mus,
    dry,
    mRev,
    dIn,
    knob,
    dL,
    dR,
    dng,
    queue,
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
    sRev,
    sBus,
    cBus,
    duck,
    playing,
    out,
    setVolume,
  };
};
export type Mixer = ReturnType<typeof createMixer>;
