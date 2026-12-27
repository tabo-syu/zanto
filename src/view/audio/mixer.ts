// 音の通り道。効果音と音楽を混ぜ、残響を付けて、音割れを防ぐ。音を出す部品を作る道具も、ここにある
import { seedRandom, randomUnit } from './random';
import { createSoundMakers, FIRST_SOUNDS, makeRoom, measurePower, makeChoir } from './samples';
import type { SoundName } from './samples';
import type { Sound, Panner, Knob, Mood, Engine } from './types';
import { clamp } from '../../math/numbers';
import { PLACE_TICK } from './scores';

type AnyEngine = Engine<AudioContext | OfflineAudioContext>;
export const createMixer = (context: AudioContext | OfflineAudioContext, options: { raw?: number; seed?: number }) => {
  /** 鳴らしている間に変わる値。tickSeconds: 16 分音符の長さ、quiet: この時刻まで広場の旋律は休む、warm: 合唱の音（後から入る）、made: 作った部品の数 */
  const playing: { tickSeconds: number; quiet: number; warm: Sound | null; made: number } = {
    tickSeconds: PLACE_TICK,
    quiet: 0,
    warm: null,
    made: 0,
  };

  if (options.seed) seedRandom(options.seed);
  const sampleRate = context.sampleRate,
    soundMakers = createSoundMakers(context),
    offline = 'startRendering' in context,
    sounds: Partial<Record<SoundName, Sound>> = {},
    soundOf = (name: SoundName) => (sounds[name] ??= soundMakers[name]());
  for (const name of FIRST_SOUNDS) soundOf(name);
  const queue = (Object.keys(soundMakers) as SoundName[]).filter((name) => !sounds[name]);
  const engine = { log: null, context } as Partial<AnyEngine> as AnyEngine;
  const createGain = (value: number, to?: AudioNode | AudioParam) => {
    playing.made++;
    const node = context.createGain();
    node.gain.value = value;
    if (to instanceof AudioParam) node.connect(to);
    else if (to) node.connect(to);
    return node;
  };
  const createFilter = (type: BiquadFilterType, frequency: number, resonance: number, to?: AudioNode) => {
    playing.made++;
    const filter = context.createBiquadFilter();
    filter.type = type;
    try {
      filter.frequency.automationRate = 'k-rate';
    } catch {
      /* old browser */
    }
    filter.frequency.value = frequency;
    filter.Q.value = resonance;
    if (to) filter.connect(to);
    return filter;
  };
  const createPanner = (pan: number, to: AudioNode): Panner => {
    playing.made++;
    const panner = context.createStereoPanner();
    panner.pan.value = pan;
    panner.connect(to);
    return panner;
  };
  const createOscillator = (type: OscillatorType | PeriodicWave, frequency: number) => {
    playing.made++;
    const oscillator = context.createOscillator();
    if (typeof type === 'string') oscillator.type = type as OscillatorType; // PeriodicWave は中身のない型なので、絞り込めない
    else oscillator.setPeriodicWave(type);
    oscillator.frequency.value = frequency;
    return oscillator;
  };
  const createSource = (sound: SoundName | AudioBuffer, rate: number) => {
    playing.made++;
    const source = context.createBufferSource();
    source.buffer = typeof sound === 'string' ? soundOf(sound) : sound;
    source.playbackRate.value = rate;
    return source;
  };
  const createShaper = (curve: (input: number) => number) => {
    const samples = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) samples[i] = curve(i / 1024 - 1);
    const shaper = context.createWaveShaper();
    shaper.curve = samples;
    return shaper;
  };
  const createKnob = (param: AudioParam, value: number): Knob => {
    param.value = value;
    return {
      value,
      moveTo(target: number, tau: number) {
        if (Math.abs(target - this.value) < 0.015 * Math.abs(this.value) + 2e-4) return;
        this.value = target;
        param.setTargetAtTime(target, context.currentTime, tau);
      },
    };
  }; // one event per real change
  const createWave = (harmonics: number[]) => {
    const cosines = new Float32Array(harmonics.length),
      sines = new Float32Array(harmonics);
    return context.createPeriodicWave(cosines, sines);
  };

  // ---- mixer: (sfx, music, one shared room) → compressor → soft ceiling below 1
  const ceiling = createShaper((input) => {
    const amount = Math.abs(input);
    return Math.sign(input) * (amount < 0.7 ? amount : 0.7 + 0.26 * Math.tanh((amount - 0.7) / 0.26));
  });
  ceiling.connect(context.destination);
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -10;
  compressor.knee.value = 8;
  compressor.ratio.value = 12;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.16;
  compressor.connect(ceiling);
  const master = createGain(1, options.raw ? context.destination : compressor),
    effectOutput = createGain(1, master),
    musicOutput = createGain(1, master);
  const drive = createShaper((input) => 0.92 * Math.tanh(2.4 * input)),
    cleanBus = createGain(0.42, effectOutput);
  drive.connect(cleanBus);
  const blowBus = createGain(0.5, drive); // blows go through a soft clipper, tuned effects (pitch spread 0) stay clean
  const room = createGain(0.8, master),
    convolver = context.createConvolver();
  convolver.normalize = false;
  const roomGain = createGain(0, room);
  convolver.connect(roomGain);
  const roomInput = createFilter('highpass', 170, -3, convolver),
    effectReverb = createGain(1, roomInput),
    musicReverb = createGain(1, roomInput),
    roomKnob = createKnob(room.gain, 0.8);
  engine.ready = Promise.all([
    makeRoom(sampleRate, soundOf('white')).then((echo) => {
      convolver.buffer = echo;
      roomGain.gain.value = 1 / Math.sqrt(measurePower(echo) * echo.length);
    }),
    makeChoir(sampleRate).then((choir) => {
      playing.warm = choir;
    }),
  ]).then(
    () => {},
    (error) => {
      engine.fail = String(error);
    },
  );
  // music → tape (a wobbling delay that can also sink) → filter → duck
  const musicGain = createGain(1, musicOutput),
    duckGain = createGain(1, musicGain),
    musicFilter = createFilter('lowpass', 15000, -2, duckGain),
    tape = context.createDelay(1.2),
    musicInput = createGain(1, tape);
  tape.delayTime.value = 0.024;
  tape.connect(musicFilter);
  const musicFilterKnob = createKnob(musicFilter.frequency, 15000),
    musicGainKnob = createKnob(musicGain.gain, 1);
  for (const [frequency, depth] of [
    [0.31, 0.00115],
    [0.83, 0.00032],
    [5.3, 0.000018],
  ]) {
    const oscillator = createOscillator('sine', frequency);
    oscillator.connect(createGain(depth, tape.delayTime));
    oscillator.start();
  }
  // ping-pong, three sixteenths a side
  const delayInput = createGain(1),
    delayLeft = context.createDelay(1.6),
    delayRight = context.createDelay(1.6),
    delayLowpass = createFilter('lowpass', 2500, -3),
    delayHighpass = createFilter('highpass', 230, -3, delayLowpass),
    delayFeedback = createGain(0.5, delayLeft),
    delayOutput = createGain(1, musicInput),
    delayCross = createGain(0.7, delayRight);
  delayInput.connect(delayLeft);
  delayLeft.connect(createPanner(-0.72, delayOutput));
  delayLeft.connect(delayCross);
  delayRight.connect(createPanner(0.72, delayOutput));
  delayRight.connect(delayHighpass);
  delayLowpass.connect(delayFeedback);
  delayOutput.connect(createGain(0.3, musicReverb));
  delayLeft.delayTime.value = delayRight.delayTime.value = 0.625;
  // wind and water beds, wide
  const dryInput = createGain(1, duckGain),
    ambience = createGain(0.11, duckGain),
    loop = (sound: SoundName, rate: number, to: AudioNode) => {
      const source = createSource(sound, rate);
      source.loop = true;
      source.connect(to);
      source.start(0, randomUnit() * soundOf(sound).duration * 0.9);
      return source;
    };
  const windFilter = createFilter('bandpass', 420, 0.8),
    whistleFilter = createFilter('bandpass', 1100, 11),
    waterFilter = createFilter('bandpass', 1300, 0.5),
    windGain = createGain(0, ambience),
    whistleGain = createGain(0, ambience),
    waterGain = createGain(0, ambience);
  windFilter.connect(windGain);
  whistleFilter.connect(whistleGain);
  waterFilter.connect(waterGain);
  {
    const left = createPanner(-0.75, windFilter),
      right = createPanner(0.75, windFilter);
    loop('pink', 0.71, left);
    loop('pink', 0.86, right);
    left.connect(whistleFilter);
    right.connect(whistleFilter);
    left.connect(waterFilter);
    const water = createPanner(0.8, waterFilter);
    loop('pink', 1.21, water);
  }
  const windKnob = createKnob(windGain.gain, 0),
    windFrequencyKnob = createKnob(windFilter.frequency, 420),
    whistleKnob = createKnob(whistleGain.gain, 0),
    whistleFrequencyKnob = createKnob(whistleFilter.frequency, 1100),
    waterKnob = createKnob(waterGain.gain, 0),
    waterFrequencyKnob = createKnob(waterFilter.frequency, 1300);
  const dangerGain = createGain(0, duckGain),
    dangerKnob = createKnob(dangerGain.gain, 0);
  let duckUntil = -1,
    duckLevel = 1;
  const duck = (level: number, hold: number, release: number) => {
    const time = context.currentTime;
    if (time < duckUntil && level > duckLevel) return;
    duckUntil = time + hold;
    duckLevel = level;
    const gain = duckGain.gain;
    gain.cancelScheduledValues(time);
    gain.setTargetAtTime(level, time, 0.02);
    gain.setTargetAtTime(1, time + hold, release);
  };
  let volumes = [1, 1, 1];
  const fadeMaster = (volume: number, tau: number) => {
    engine.mute = !volume;
    const time = context.currentTime;
    master.gain.cancelScheduledValues(time);
    master.gain.setTargetAtTime(volume ? volumes[0] : 0, time, tau);
  };
  const setVolume = (all: number, music: number, effects: number) => {
    volumes = [all, music, effects].map((volume, i) => clamp(volume ?? volumes[i], 0, 1));
    const time = context.currentTime;
    master.gain.setTargetAtTime(volumes[0], time, 0.03);
    musicOutput.gain.setTargetAtTime(volumes[1], time, 0.03);
    musicReverb.gain.setTargetAtTime(volumes[1], time, 0.03);
    effectOutput.gain.setTargetAtTime(volumes[2], time, 0.03);
    effectReverb.gain.setTargetAtTime(volumes[2], time, 0.03);
  };
  const gameMood: Pick<Mood, 'cuts' | 'lamp' | 'danger' | 'boss' | 'health'> & { shortcutCount: number } = {
    cuts: {},
    shortcutCount: 0,
    lamp: 0,
    danger: 0,
    boss: 0,
    health: 1,
  }; // last known state of the game
  return {
    context,
    createWave,
    engine,
    createSource,
    sampleRate,
    createGain,
    createOscillator,
    createFilter,
    createPanner,
    soundOf,
    gameMood,
    waterGain,
    waterFilter,
    musicInput,
    dryInput,
    musicReverb,
    delayInput,
    createKnob,
    delayLeft,
    delayRight,
    dangerGain,
    queue,
    offline,
    tape,
    musicGain,
    musicGainKnob,
    dangerKnob,
    musicFilterKnob,
    windFrequencyKnob,
    whistleFrequencyKnob,
    windKnob,
    whistleKnob,
    waterKnob,
    waterFrequencyKnob,
    roomKnob,
    effectReverb,
    blowBus,
    cleanBus,
    duck,
    playing,
    fadeMaster,
    setVolume,
  };
};
export type Mixer = ReturnType<typeof createMixer>;
