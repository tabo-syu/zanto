// 効果音を組み立てる部品
import type { Voice, Glide, EffectOptions } from './types';
import type { SoundName } from './samples';
import { randomBetween, randomUnit, midiToHz } from './random';
import { LEAD, LOOP } from './samples';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';

export const createEffectVoices = (mixer: Mixer, instruments: Instruments) => {
  const { playing, createGain, createSource, createFilter, createOscillator, createPanner, sampleRate } = mixer;
  const { createVowel, createHeldSource } = instruments;
  /** 今組み立てている効果音 */
  const current = {} as { voice: Voice };

  // ================================================================ effects. A voice = everything one call starts; current.voice is the one being built
  const voices: Voice[] = [],
    lastPlayed: Record<string, number> = {},
    flips: Record<string, boolean> = {};
  const flip = (name: string) => (flips[name] = !flips[name]);
  const stopAt = (node: AudioScheduledSourceNode, end: number) => {
    node.stop(end);
    current.voice.sources.push(node);
    if (end > current.voice.end) {
      current.voice.end = end;
      current.voice.last = node;
    }
    return node;
  };
  const createEnvelope = (time: number, attack: number, decay: number, level: number, hold = 0, to?: AudioNode) => {
    const output = createGain(0, to || current.voice.output),
      gain = output.gain;
    level *= current.voice.levelScale;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + attack);
    if (hold) gain.setValueAtTime(level, time + attack + hold);
    gain.exponentialRampToValueAtTime(level * 0.001 + 1e-7, time + attack + hold + decay);
    return output;
  }; // decay = seconds to -60 dB
  // shaped noise: fromHz → (options.peakHz at the peak) → toHz. glideShare: the part of the decay the last glide takes
  const noise = (
    sound: SoundName,
    time: number,
    attack: number,
    decay: number,
    level: number,
    type: BiquadFilterType,
    fromHz: number,
    toHz: number = fromHz,
    resonance = 0.8,
    options: { peakHz?: number; hold?: number; rate?: number; to?: AudioNode; glideShare?: number } = {},
  ) => {
    if (type === 'bandpass' && sound !== 'white') level *= 2.2;
    const source = createSource(sound, (options.rate || 1) * randomBetween(0.93, 1.07)),
      filter = createFilter(
        type,
        fromHz * current.voice.pitchScale,
        resonance,
        createEnvelope(time, attack, decay, level, options.hold, options.to),
      ),
      frequency = filter.frequency,
      hold = options.hold || 0;
    source.loop = true;
    if (options.peakHz || toHz !== fromHz) {
      frequency.setValueAtTime(fromHz * current.voice.pitchScale, time);
      if (options.peakHz)
        frequency.exponentialRampToValueAtTime(options.peakHz * current.voice.pitchScale, time + attack);
      if (hold) frequency.setValueAtTime((options.peakHz || fromHz) * current.voice.pitchScale, time + attack + hold);
      frequency.exponentialRampToValueAtTime(
        toHz * current.voice.pitchScale,
        time + attack + hold + decay * (options.glideShare || 0.75),
      );
    }
    source.connect(filter);
    source.start(time, randomUnit() * source.buffer!.duration * 0.95);
    stopAt(source, time + attack + hold + decay + 0.01);
  };
  // a tone: falls like a skin (fall = time constant) or glides (slide = seconds)
  const tone = (
    wave: OscillatorType | PeriodicWave,
    time: number,
    attack: number,
    decay: number,
    level: number,
    fromHz: number,
    toHz: number = fromHz,
    options: Glide = {},
  ) => {
    const oscillator = createOscillator(wave, fromHz * current.voice.pitchScale),
      frequency = oscillator.frequency,
      hold = options.hold || 0;
    if (toHz !== fromHz) {
      frequency.setValueAtTime(fromHz * current.voice.pitchScale, time);
      if (options.fall) frequency.setTargetAtTime(toHz * current.voice.pitchScale, time, options.fall);
      else
        frequency.exponentialRampToValueAtTime(
          toHz * current.voice.pitchScale,
          time + (options.slide || attack + hold + decay),
        );
    }
    oscillator.connect(createEnvelope(time, attack, decay, level, hold, options.to));
    oscillator.start(time);
    stopAt(oscillator, time + attack + hold + decay + 0.01);
    return oscillator;
  };
  const note = (
    wave: OscillatorType,
    time: number,
    attack: number,
    decay: number,
    level: number,
    pitch: number,
    options?: Glide,
  ) => tone(wave, time, attack, decay, level, midiToHz(pitch), undefined, options);
  const strike = (
    sound: SoundName,
    time: number,
    level: number,
    rate = 1,
    options: { damping?: number; filterType?: BiquadFilterType; cutoff?: number } = {},
  ) => {
    const source = createSource(sound, rate * current.voice.pitchScale),
      output = createGain(level * current.voice.levelScale, current.voice.output);
    source.connect(options.cutoff ? createFilter(options.filterType || 'lowpass', options.cutoff, 0, output) : output);
    source.start(time);
    stopAt(source, time + source.buffer!.duration / (rate * current.voice.pitchScale));
    if (options.damping) {
      output.gain.setValueAtTime(level * current.voice.levelScale, time);
      output.gain.setTargetAtTime(0, time + 0.01, options.damping);
    }
  };
  const click = (time: number, level: number, cutoff = 2600) =>
    noise('white', time, 0.0004, 0.013, level, 'highpass', cutoff);
  const chime = (time: number, pitch: number, level: number, options?: { damping: number }) =>
    strike('bel', time, level, midiToHz(pitch) / 1108.73, options);
  const bubble = (time: number, frequency: number, level: number) =>
    tone('sine', time, 0.004, 0.075, level, frequency, frequency * 1.9, { slide: 0.06 });
  const addTremolo = (time: number, rate: number, depth: number, duration: number, type: OscillatorType = 'sine') => {
    const output = createGain(1 - depth / 2, current.voice.output),
      oscillator = createOscillator(type, rate),
      depthGain = createGain(depth / 2, output.gain);
    oscillator.connect(depthGain);
    oscillator.start(time);
    stopAt(oscillator, time + duration);
    return output;
  };
  const addBandpass = (time: number, fromHz: number, toHz: number, slide: number, resonance: number, to?: GainNode) => {
    const filter = createFilter('bandpass', fromHz * current.voice.pitchScale, resonance, to || current.voice.output);
    if (toHz !== fromHz) {
      filter.frequency.setValueAtTime(fromHz * current.voice.pitchScale, time);
      filter.frequency.exponentialRampToValueAtTime(toHz * current.voice.pitchScale, time + slide);
    }
    return filter;
  };
  const chord = (
    timbre: 'warm' | 'vox' | 'glass',
    time: number,
    attack: number,
    hold: number,
    decay: number,
    level: number,
    ...pitches: number[]
  ) => {
    if (timbre === 'glass') {
      for (const pitch of pitches) {
        const frequency = midiToHz(pitch),
          envelope = createEnvelope(time, attack, decay, level, hold);
        for (const [ratio, pan, share] of [
          [1, -0.35, 1],
          [1.0009, 0.8, 0.42],
          [2.001, 0, 0.16],
        ]) {
          const oscillator = createOscillator('sine', frequency * ratio);
          oscillator.connect(createPanner(pan, createGain(share, envelope)));
          oscillator.start(time);
          stopAt(oscillator, time + attack + hold + decay + 0.01);
        }
      }
      return;
    }
    if (!playing.warm) return;
    const to = timbre === 'vox' ? createVowel(current.voice.output, current.voice.output) : current.voice.output;
    for (const pitch of pitches) {
      const source = createHeldSource(playing.warm, pitch);
      source.connect(createEnvelope(time, attack, decay, level * playing.warm.levelScale, hold, to));
      source.start(time, (LEAD + randomUnit() * LOOP) / sampleRate);
      stopAt(source, time + attack + hold + decay + 0.01);
    }
  };
  const groan = (time: number, duration: number, fromHz: number, toHz: number, level: number, formantHz = 420) => {
    const tremolo = addTremolo(time, randomBetween(13, 19), 0.5, duration + 0.1),
      bandpass = addBandpass(time, formantHz, formantHz * 1.3, duration, 3.2, tremolo),
      oscillator = tone('sawtooth', time, duration * 0.3, duration * 0.5, level * 3, fromHz, toHz, {
        slide: duration,
        hold: duration * 0.2,
        to: bandpass,
      }),
      noiseSource = createSource('pink', 0.5),
      noiseDepth = createGain(fromHz * 0.16, oscillator.frequency);
    noiseSource.loop = true;
    noiseSource.connect(noiseDepth);
    noiseSource.start(time, randomUnit());
    stopAt(noiseSource, time + duration + 0.05);
  }; // timber or iron under load
  const GROUND_LOUDNESS: Record<string, number> = {
    grass: 1.9,
    tile: 1.5,
    metal: 1.4,
    water: 1.2,
    dirt: 0.95,
    mud: 0.85,
    wood: 0.9,
  }; // evens out how loud the grounds are
  const footstep = (time: number, ground: EffectOptions['variant'], weight: number) => {
    // a sole on something
    weight *= GROUND_LOUDNESS[ground ?? ''] || 1;
    switch (ground) {
      case 'wood':
        strike('wood2', time, 0.55 * weight, randomBetween(0.72, 0.88));
        strike('wood', time + 0.002, 0.4 * weight, randomBetween(0.95, 1.2));
        tone('sine', time, 0.002, 0.07, 0.3 * weight, 155, 90, { fall: 0.015 });
        noise('pink', time, 0.001, 0.03, 0.6 * weight, 'bandpass', 1300, 800, 0.8);
        break;
      case 'metal':
        strike('metal', time, 0.16 * weight, randomBetween(0.66, 0.8), { damping: 0.05 });
        tone('sine', time, 0.002, 0.06, 0.4 * weight, 190, 110, { fall: 0.012 });
        noise('pink', time, 0.001, 0.025, 0.5 * weight, 'bandpass', 2400, 1800, 1);
        break;
      case 'grass':
        noise('white', time, 0.014, 0.08, 0.34 * weight, 'bandpass', 3600, 2500, 0.7);
        noise('crk', time + 0.008, 0.01, 0.06, 0.5 * weight, 'bandpass', 4600, 3600, 0.7);
        tone('sine', time, 0.004, 0.05, 0.25 * weight, 130, 80, { fall: 0.015 });
        break;
      case 'dirt':
        noise('pink', time, 0.003, 0.065, 1.4 * weight, 'lowpass', 1000, 380);
        noise('crk', time, 0.002, 0.07, 1.3 * weight, 'bandpass', 2300, 1700);
        noise('pink', time, 0.003, 0.05, 0.4 * weight, 'bandpass', 1200, 700, 0.8);
        tone('sine', time, 0.003, 0.06, 0.4 * weight, 130, 74, { fall: 0.015 });
        break;
      case 'water':
        noise('white', time, 0.01, 0.15, 0.5 * weight, 'bandpass', 1700, 850, 0.8);
        bubble(time + randomBetween(0.02, 0.05), randomBetween(420, 760), 0.3 * weight);
        bubble(time + randomBetween(0.06, 0.1), randomBetween(600, 1050), 0.2 * weight);
        tone('sine', time, 0.003, 0.06, 0.3 * weight, 140, 84, { fall: 0.015 });
        break;
      case 'tile':
        strike('tile', time, 0.3 * weight, randomBetween(0.72, 0.92));
        noise('pink', time, 0.001, 0.03, 0.7 * weight, 'bandpass', 1900, 1300, 0.9);
        tone('sine', time, 0.002, 0.05, 0.35 * weight, 210, 120, { fall: 0.01 });
        break;
      case 'mud':
        noise('pink', time, 0.02, 0.1, 1.5 * weight, 'bandpass', 240, 640, 2.6);
        noise('white', time + 0.03, 0.01, 0.05, 0.16 * weight, 'bandpass', 1500, 2300, 1.4);
        bubble(time + 0.06, 230, 0.4 * weight);
        break;
      default:
        noise('pink', time, 0.0012, 0.035, 1.2 * weight, 'bandpass', 1500, 950, 0.8);
        tone('sine', time, 0.002, 0.055, 0.5 * weight, 165, 88, { fall: 0.011 });
        strike('stone', time, 0.16 * weight, randomBetween(0.85, 1.15));
    }
  };
  const blow = (time: number, level: number, size: number) => {
    click(time, 0.75 * level);
    tone('sine', time, 0.0008, 0.17 * size, 0.8 * level, 240 / Math.sqrt(size), 66 / Math.sqrt(size), {
      fall: 0.017 * size,
    });
    tone('triangle', time, 0.0008, 0.09 * size, 0.5 * level, 470 / Math.sqrt(size), 170 / Math.sqrt(size), {
      fall: 0.013 * size,
    });
  }; // click and thump every good hit starts with
  const quake = (time: number, level: number, decay: number) => {
    tone('sine', time, 0.001, decay, 1.4 * level, 145, 34, { fall: 0.05 });
    tone('triangle', time, 0.001, decay * 0.3, 0.6 * level, 250, 68, { fall: 0.03 });
    noise('pink', time, 0.002, decay * 0.6, 2.3 * level, 'lowpass', 3400, 130);
  }; // something very heavy meets the ground
  const links = (time: number, count: number, duration: number, level: number, lowRate = 0.8, highRate = 1.5) => {
    for (let i = 0; i < count; i++)
      strike(
        'metal',
        time + (duration * i) / count + ((randomUnit() * duration) / count) * 0.7,
        level * randomBetween(0.5, 1),
        randomBetween(lowRate, highRate),
        { damping: 0.05 },
      );
  };
  const rubble = (time: number, count: number, duration: number, level: number, sound: SoundName = 'stone') => {
    for (let i = 0; i < count; i++) {
      const position = randomUnit();
      strike(
        sound,
        time + duration * Math.pow(position, 1.4),
        level * (1.1 - position) * randomBetween(0.5, 1),
        randomBetween(0.6, 1.7),
      );
    }
  };
  const fire = (time: number, attack: number, hold: number, decay: number, level: number, peakHz = 1500) => {
    noise('pink', time, attack, decay, level, 'lowpass', peakHz * 0.3, peakHz * 0.16, 1, { peakHz, hold });
    noise('crk', time + attack * 0.5, attack, decay * 0.8, level * 0.5, 'bandpass', 2300, 1700, 0.7, { hold });
  };
  // the electric piano again, for effects that speak the language of the music
  const key = (time: number, pitch: number, level: number, decay: number) => {
    const frequency = midiToHz(pitch),
      carrier = createOscillator('sine', frequency),
      modulator = createOscillator('sine', frequency + 0.5),
      modulation = createGain(0, carrier.frequency),
      envelope = createEnvelope(
        time,
        0.004,
        decay,
        level,
        0,
        current.voice.highpass || (current.voice.highpass = createFilter('highpass', 130, -3, current.voice.output)),
      );
    for (const oscillator of [carrier, modulator]) {
      oscillator.frequency.setValueAtTime(frequency * 0.975, time);
      oscillator.frequency.setTargetAtTime(frequency, time + 0.002, 0.015);
    }
    modulation.gain.setValueAtTime(frequency * (0.5 + level), time);
    modulation.gain.setTargetAtTime(frequency * 0.15, time, 0.12);
    modulator.connect(modulation);
    carrier.connect(envelope);
    carrier.start(time);
    modulator.start(time);
    stopAt(modulator, time + decay);
    stopAt(carrier, time + decay);
  };
  // the bird: a syrinx sings two notes at once, here a whole tone apart, both torn; under them the boom a cassowary feels more than hears
  const scream = (time: number, duration: number, level: number, pitchScale: number) => {
    const tremolo = addTremolo(time, 29, 0.4, duration + 0.3, 'triangle'),
      throats = [addBandpass(time, 800, 1350, 0.13, 1.6, tremolo), addBandpass(time, 1700, 2500, 0.15, 2.2, tremolo)],
      lowpass = createFilter('lowpass', 900, 0, tremolo),
      noiseSource = createSource('pink', 1.3),
      noiseDepth = createGain(30 * pitchScale),
      vibrato = createOscillator('sine', 6.4),
      vibratoDepth = createGain(0);
    throats[0].frequency.exponentialRampToValueAtTime(760, time + duration);
    throats[1].frequency.exponentialRampToValueAtTime(1500, time + duration);
    noiseSource.loop = true;
    noiseSource.connect(noiseDepth);
    noiseSource.start(time, randomUnit());
    stopAt(noiseSource, time + duration + 0.1);
    vibratoDepth.gain.setValueAtTime(0, time + 0.12);
    vibratoDepth.gain.linearRampToValueAtTime(34 * pitchScale, time + duration * 0.6);
    vibrato.connect(vibratoDepth);
    vibrato.start(time);
    stopAt(vibrato, time + duration + 0.1);
    for (const [ratio, share, to] of [
      [1, 2.4, throats[0]],
      [1.004, 2, throats[1]],
      [1.122, 1.7, throats[0]],
      [1.128, 1.5, throats[1]],
      [0.5, 1, lowpass],
    ] as const) {
      const oscillator = createOscillator('sawtooth', 300),
        frequency = oscillator.frequency,
        scale = pitchScale * ratio;
      frequency.setValueAtTime(330 * scale, time);
      frequency.exponentialRampToValueAtTime(930 * scale, time + 0.12);
      frequency.setTargetAtTime(800 * scale, time + 0.12, 0.18);
      frequency.setValueAtTime(805 * scale, time + duration * 0.5);
      frequency.exponentialRampToValueAtTime(700 * scale, time + duration * 0.64);
      frequency.exponentialRampToValueAtTime(230 * scale, time + duration);
      noiseDepth.connect(frequency);
      vibratoDepth.connect(frequency);
      oscillator.connect(createEnvelope(time, 0.04, duration * 0.5, share * level, duration * 0.66, to));
      oscillator.start(time);
      stopAt(oscillator, time + duration * 1.2 + 0.02);
    }
    noise('pink', time, 0.05, duration * 0.5, 0.5 * level, 'bandpass', 1100, 800, 0.8, {
      peakHz: 2400,
      hold: duration * 0.35,
      to: tremolo,
    });
    tone('sine', time, 0.04, duration * 0.7, 0.9 * level, 78 * pitchScale, 40 * pitchScale, { hold: duration * 0.3 });
    tone('triangle', time, 0.04, duration * 0.6, 0.5 * level, 118 * pitchScale, 62 * pitchScale, {
      hold: duration * 0.3,
      to: tremolo,
    });
    quake(time + 0.02, 0.4 * level, 0.6);
  };
  return {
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
    current,
  };
};
export type EffectVoices = ReturnType<typeof createEffectVoices>;
