// 素の音。起動の後に、計算で作っておく
import { TAU } from '../../math/numbers';
import type { Vec3 } from '../../math/vector';
import type { Sound } from './types';

// ------------------------------------------------------------------ raw material: each buffer is made once, on demand. Tight loops, no calls inside them:
// this runs cold on a phone, right after the first tap
export const createSoundMakers = (context: AudioContext | OfflineAudioContext) => {
  const noise = new Float32Array(32768);
  {
    let random = 0x2545f491;
    for (let i = 0; i < 32768; i++) {
      random ^= random << 13;
      random ^= random >>> 17;
      random ^= random << 5;
      noise[i] = random * 4.656612873077393e-10;
    }
  }
  const createSound = (length: number, sampleRate: number, baseHz = 0) => {
    const sound = context.createBuffer(1, length | 0, sampleRate) as Sound;
    sound.baseHz = baseHz;
    return sound;
  };
  const normalize = (samples: Float32Array, fade = 200) => {
    const length = samples.length;
    let peak = 1e-9;
    for (let i = 0; i < length; i++) {
      const value = samples[i];
      if (value > peak) peak = value;
      else if (-value > peak) peak = -value;
    }
    peak = 1 / peak;
    for (let i = 0; i < length; i++) samples[i] *= peak;
    for (let i = 0; i < fade; i++) samples[length - 1 - i] *= i / fade;
  };
  // add one damped sine: from sample start, step radians a sample, -60 dB after decay samples
  const addRing = (samples: Float32Array, start: number, step: number, level: number, decay: number) => {
    const end = Math.min(samples.length, start + ((decay * 1.15) | 0)),
      damping = Math.exp(-6.91 / decay),
      nearFactor = 2 * damping * Math.cos(step),
      farFactor = -damping * damping;
    let beforeLast = 0,
      last = level * damping * Math.sin(step);
    for (let i = start + 1; i < end; i++) {
      samples[i] += last;
      const next = nearFactor * last + farFactor * beforeLast;
      beforeLast = last;
      last = next;
    }
  };
  // add a burst of (lightly smoothed) noise: decay = time constant in samples
  const addDust = (samples: Float32Array, start: number, level: number, decay: number, smoothing = 1) => {
    const end = Math.min(samples.length, start + ((decay * 7) | 0)),
      fading = Math.exp(-1 / decay),
      offset = (start * 7 + 101) & 32767;
    let smoothed = 0;
    for (let i = start; i < end; i++) {
      smoothed += (noise[(i * 5 + offset) & 32767] - smoothed) * smoothing;
      samples[i] += smoothed * level;
      level *= fading;
    }
  };
  // a struck body: modes [Hz, level, seconds to -60 dB] and the noise of the blow itself
  const makeBody = (duration: number, modes: Vec3[], blow = 0.5, blowTime = 0.002, baseHz = 0, sampleRate = 24000) => {
    const sound = createSound(duration * sampleRate, sampleRate, baseHz),
      samples = sound.getChannelData(0);
    for (const [frequency, level, decay] of modes)
      addRing(samples, 0, (TAU * frequency) / sampleRate, level, decay * sampleRate);
    if (blow) addDust(samples, 0, blow, blowTime * sampleRate);
    normalize(samples);
    return sound;
  };
  // a drum skin: the pitch sags from baseHz + bendHz to baseHz, one overtone, a slap, soft clipping
  const makeSkin = (
    duration: number,
    baseHz: number,
    bendHz: number,
    bendTime: number,
    baseDecay: number,
    overtone: number,
    slap: number,
    slapTime: number,
    drive: number,
    sampleRate = 12000,
    hideRatio = 0,
    hideStart = 0,
    hideDecay = 0.05,
  ) => {
    // hideRatio, hideStart, hideDecay: ratio, level and decay of the hide's own ring
    const length = (duration * sampleRate) | 0,
      sound = createSound(length, sampleRate, baseHz),
      samples = sound.getChannelData(0),
      bendFade = Math.exp(-1 / (bendTime * sampleRate)),
      baseFade = Math.exp(-1 / (baseDecay * sampleRate)),
      overtoneFade = Math.exp(-1 / (baseDecay * 0.36 * sampleRate)),
      slapFade = Math.exp(-1 / (slapTime * sampleRate)),
      step = TAU / sampleRate;
    let phase = 0,
      bend = bendHz,
      baseLevel = 1,
      overtoneLevel = overtone,
      hideLevel = hideStart,
      slapLevel = slap,
      slapNoise = 0;
    const hideFade = Math.exp(-1 / (hideDecay * sampleRate));
    for (let i = 0; i < length; i++) {
      phase += step * (baseHz + bend);
      bend *= bendFade;
      slapNoise += (noise[(i * 3) & 32767] * slapLevel - slapNoise) * 0.5;
      let value =
        drive *
        (Math.sin(phase) * baseLevel +
          Math.sin(phase * 1.593 + 0.4) * overtoneLevel +
          (hideLevel > 0.002 ? Math.sin(phase * hideRatio) * hideLevel : 0) +
          slapNoise);
      baseLevel *= baseFade;
      overtoneLevel *= overtoneFade;
      hideLevel *= hideFade;
      slapLevel *= slapFade;
      value = value > 2.6 ? 2.6 : value < -2.6 ? -2.6 : value;
      const square = value * value;
      samples[i] = (value * (27 + square)) / (27 + 9 * square);
    }
    normalize(samples);
    return sound;
  };
  return {
    pink: () => {
      const length = 28800,
        sound = createSound(length, 24000),
        samples = sound.getChannelData(0);
      let lowPart = 0,
        middlePart = 0,
        highPart = 0,
        noiseIndex = 5;
      for (let i = -600; i < length; i++) {
        noiseIndex = (noiseIndex + 7) & 32767;
        const white = noise[noiseIndex];
        lowPart = 0.99765 * lowPart + white * 0.099046;
        middlePart = 0.963 * middlePart + white * 0.2965164;
        highPart = 0.57 * highPart + white * 1.0526913;
        if (i >= 0) samples[i] = (lowPart + middlePart + highPart + white * 0.1848) * 0.3;
      }
      for (let i = 0; i < 500; i++) {
        const blend = i / 500;
        samples[length - 500 + i] = samples[length - 500 + i] * (1 - blend) + samples[i] * blend;
      }
      return sound;
    },
    white: () => {
      const sound = createSound(32768, 32000);
      sound.getChannelData(0).set(noise);
      return sound;
    },
    // sparse grains: embers, grit, paper
    crk: () => {
      const length = 24000,
        sound = createSound(length, 24000),
        samples = sound.getChannelData(0);
      let noiseIndex = 3,
        nextGrain = 0,
        level = 0,
        fading = 0,
        smoothed = 0,
        smoothing = 0;
      for (let i = 0; i < length; i++) {
        if (i >= nextGrain) {
          const size = noise[noiseIndex++],
            brightness = noise[noiseIndex++] * 0.5 + 0.5;
          level = size * size * size;
          fading = 1 - 1 / (3 + brightness * 9);
          smoothing = 0.35 + brightness * 0.6;
          nextGrain = i + 2 - Math.log(noise[noiseIndex++] * 0.5 + 0.500001) * 118;
        }
        smoothed += (noise[(i * 5) & 32767] - smoothed) * smoothing;
        samples[i] = smoothed * level;
        level *= fading;
      }
      normalize(samples, 0);
      return sound;
    },
    wood: () =>
      makeBody(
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
      makeBody(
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
      makeBody(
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
      makeBody(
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
      makeBody(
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
      makeBody(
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
      const length = 22000,
        sound = createSound(length, 24000),
        samples = sound.getChannelData(0);
      for (let grain = 0; grain < 46; grain++) {
        const position = noise[grain * 3 + 500] * 0.5 + 0.5,
          strength = noise[grain * 3 + 501] * 0.5 + 0.5,
          frequency = 420 + 2500 * (noise[grain * 3 + 502] * 0.5 + 0.5),
          start = (position * Math.sqrt(position) * length * 0.92) | 0,
          level = strength * strength * (1.15 - position);
        addRing(samples, start, (TAU * frequency) / 24000, level, 260 + 5e5 / frequency);
        addDust(samples, start, level * 0.9, 40, 0.6);
      }
      normalize(samples);
      return sound;
    },
    // a paper lantern tearing: noise in jerks, each a little higher than the last
    paper: () => {
      const length = 7200,
        sound = createSound(length, 24000),
        samples = sound.getChannelData(0);
      let gate = 0,
        target = 0.7,
        smoothed = 0,
        lowPart = 0,
        nextJerk = 60;
      for (let i = 0; i < length; i++) {
        const progress = i / length;
        if (i > nextJerk) {
          const strength = noise[i] * 0.5 + 0.5;
          target = strength * Math.sqrt(strength);
          nextJerk = i + 40 + 200 * (noise[i + 1] * 0.5 + 0.5);
        }
        gate += (target - gate) * 0.025;
        target *= 0.9985;
        smoothed += (noise[(i * 5) & 32767] - smoothed) * (0.35 + progress * 0.5);
        lowPart += (smoothed - lowPart) * 0.06;
        samples[i] = (smoothed - lowPart) * (gate + 0.06) * (1 - progress * 0.6);
      }
      normalize(samples);
      return sound;
    },
    // instruments
    kal: () =>
      makeBody(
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
      makeBody(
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
      makeBody(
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
      makeBody(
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
        ].map(([ratio, level, decay]) => [116.54 * ratio, level, decay]),
        0,
        0.001,
        116.54,
        8000,
      ),
    str: () => {
      const length = 26000,
        period = 172,
        sound = createSound(length, 24000, 24000 / (period + 0.5)),
        samples = sound.getChannelData(0);
      let smoothed = 0,
        average = 0;
      for (let i = 0; i < period; i++) {
        smoothed += (noise[i + 700] - smoothed) * 0.3;
        samples[i] = smoothed;
      }
      for (let i = period - 1; i >= 31; i--) samples[i] -= samples[i - 31] * 0.85;
      for (let i = 0; i < period; i++) average += samples[i] / period;
      for (let i = 0; i < period; i++) samples[i] -= average;
      samples[period] = samples[0];
      for (let i = period + 1; i < length; i++) samples[i] = (samples[i - period] + samples[i - period - 1]) * 0.49825;
      normalize(samples, 1200);
      return sound;
    },
    taiko: () => makeSkin(0.8, 64, 74, 0.028, 0.18, 0.6, 2.6, 0.014, 1.7, 12000, 5.4, 0.75, 0.05),
    tom: () => makeSkin(0.42, 122, 90, 0.02, 0.09, 0.6, 2, 0.01, 1.6, 12000, 3.6, 0.7, 0.04),
    shime: () => makeSkin(0.17, 472, 190, 0.012, 0.036, 0.6, 1.8, 0.009, 1.4, 24000),
    snr: () => {
      const sound = makeSkin(0.26, 182, 160, 0.008, 0.034, 0.3, 0.8, 0.02, 1.3, 24000),
        samples = sound.getChannelData(0),
        length = samples.length;
      let lowPart = 0,
        highPart = 0,
        snapLevel = 1.1,
        rattleLevel = 0.3;
      for (let i = 0; i < length; i++) {
        const white = noise[(i * 5 + 9) & 32767];
        lowPart += (white - lowPart) * 0.22;
        highPart += (white - highPart) * 0.85;
        samples[i] = samples[i] * 0.6 + (highPart - lowPart) * (snapLevel + rattleLevel);
        snapLevel *= 0.99907;
        rattleLevel *= 0.99962;
      }
      normalize(samples, 300);
      return sound;
    },
    brush: () => {
      const length = 6000,
        sound = createSound(length, 24000),
        samples = sound.getChannelData(0);
      let lowPart = 0,
        highPart = 0,
        level = 1;
      for (let i = 0; i < length; i++) {
        const white = noise[(i * 3 + 77) & 32767],
          swish = (i - 3100) / 960;
        lowPart += (white - lowPart) * 0.3;
        highPart += (white - highPart) * 0.75;
        samples[i] =
          (highPart - lowPart) *
          (Math.min(1, i / 336) * level + 0.16 * Math.exp(-swish * swish)) *
          (0.75 + 0.25 * noise[i]);
        level *= 0.99924;
      }
      normalize(samples, 300);
      return sound;
    },
    hat: () => {
      const length = 1500,
        sound = createSound(length, 24000),
        samples = sound.getChannelData(0);
      let lowPart = 0,
        level = 1;
      for (let i = 0; i < length; i++) {
        const white = noise[(i * 3 + 7) & 32767];
        lowPart += (white - lowPart) * 0.5;
        samples[i] = (white - lowPart) * level * Math.min(1, i / 14);
        level *= 0.99697;
      }
      normalize(samples);
      return sound;
    },
  };
};
export type SoundName = keyof ReturnType<typeof createSoundMakers>;
export const FIRST_SOUNDS: SoundName[] = ['pink', 'white'];
// the two big ones are rendered by the browser itself, off the main thread, a few milliseconds after init
const renderOffline = (
  sampleRate: number,
  length: number,
  build: (context: OfflineAudioContext, merger: ChannelMergerNode) => void,
) =>
  new Promise<Sound>((resolve, reject) => {
    try {
      const context = new OfflineAudioContext(2, length, sampleRate);
      build(context, context.createChannelMerger(2));
      context.oncomplete = (event) => resolve(event.renderedBuffer as Sound);
      context.startRendering().catch(reject);
    } catch (error) {
      reject(error);
    }
  });
export const measurePower = (buffer: AudioBuffer) => {
  let total = 0,
    count = 0;
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < samples.length; i += 29) {
      total += samples[i] * samples[i];
      count++;
    }
  }
  return total / count;
};
// the room: a few hard early walls, then a tail that darkens as it dies (1.75 s, two independent sides)
export const makeRoom = (sampleRate: number, white: AudioBuffer) =>
  renderOffline(sampleRate, (1.75 * sampleRate) | 0, (context, merger) => {
    const lowpass = context.createBiquadFilter(),
      walls = context.createBuffer(2, (0.1 * sampleRate) | 0, sampleRate),
      wallSource = context.createBufferSource(),
      wallGain = context.createGain(),
      reflections = [0.0113, 0.5, 0.0191, -0.42, 0.0277, 0.36, 0.0369, -0.3, 0.0533, 0.26, 0.0713, -0.2];
    lowpass.type = 'lowpass';
    lowpass.Q.value = -3;
    lowpass.frequency.setValueAtTime(7800, 0);
    lowpass.frequency.exponentialRampToValueAtTime(1500, 0.5);
    lowpass.frequency.exponentialRampToValueAtTime(620, 1.7);
    merger.connect(lowpass);
    for (let channel = 0; channel < 2; channel++) {
      const source = context.createBufferSource();
      source.buffer = white;
      source.loop = true;
      source.playbackRate.value = channel ? 1.031 : 0.977;
      source.connect(merger, 0, channel);
      source.start(0, channel ? 0.41 : 0.02);
      for (let i = 0; i < 12; i += 2)
        walls.getChannelData(channel)[(reflections[i] * (channel ? 1.13 : 1) * sampleRate) | 0] = reflections[i + 1];
    }
    for (const [level, duration] of [
      [0.55, 0.55],
      [0.45, 1.75],
    ]) {
      const output = context.createGain(),
        gain = output.gain;
      gain.setValueAtTime(0, 0);
      gain.setValueAtTime(0, 0.011);
      gain.linearRampToValueAtTime(level, 0.024);
      gain.exponentialRampToValueAtTime(level * 0.001, 0.024 + duration - 0.03);
      lowpass.connect(output);
      output.connect(context.destination);
    }
    wallSource.buffer = walls;
    wallGain.gain.value = 13;
    wallSource.connect(wallGain);
    wallGain.connect(context.destination);
    wallSource.start(0);
  });
// the choir: five detuned saws a side whose periods all fit the loop exactly, so it can be held for ever without a seam
export const LOOP = 98304,
  LEAD = 6144,
  makeChoir = (sampleRate: number) =>
    renderOffline(sampleRate, LEAD + LOOP, (context, merger) => {
      const baseCycles = Math.round((207.652 * LOOP) / sampleRate),
        lowpass = context.createBiquadFilter(),
        secondLowpass = context.createBiquadFilter();
      lowpass.type = secondLowpass.type = 'lowpass';
      lowpass.frequency.value = 1500;
      secondLowpass.frequency.value = 4200;
      lowpass.Q.value = -5;
      secondLowpass.Q.value = -3;
      merger.connect(lowpass);
      lowpass.connect(secondLowpass);
      secondLowpass.connect(context.destination);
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
      ].forEach(([cycles, level], i) => {
        const oscillator = context.createOscillator(),
          output = context.createGain();
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = ((baseCycles + cycles) * sampleRate) / LOOP;
        output.gain.value = level;
        oscillator.connect(output);
        output.connect(merger, 0, i > 4 ? 1 : 0);
        oscillator.start((((i * 7919) % 1009) / 1009) * 0.05);
      });
    }).then((sound) => {
      sound.baseHz = (Math.round((207.652 * LOOP) / sampleRate) * sampleRate) / LOOP;
      sound.levelScale = 0.2 / Math.sqrt(measurePower(sound));
      return sound;
    });
