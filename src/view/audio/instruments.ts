// 楽器。どれも、曲、始まる時刻、高さ、大きさを受け取って、1 つの音を予約する
import type { Track, Bus, Sound, PadBus, Sustain, Line, Progression, Voicing } from './types';
import { midiToHz, randomUnit, randomBetween } from './random';
import { LEAD, LOOP } from './samples';
import { clamp } from '../../math/numbers';
import type { SoundName } from './samples';
import type { Mixer } from './mixer';

export const createInstruments = (mixer: Mixer) => {
  const {
    playing,
    createWave,
    engine,
    createSource,
    sampleRate,
    createGain,
    createOscillator,
    createFilter,
    createPanner,
    soundOf,
  } = mixer;

  const waves = {
    bass: createWave([0, 1, 0.62, 0.4, 0.26, 0.15, 0.1, 0.07, 0.05, 0.035]),
    soft: createWave([0, 1, 0.22, 0.12, 0.05, 0.03]),
  };
  const live: Track[] = [];
  const logNote = (instrument: string, bus: Bus, time: number, pitch: number, duration: number, level: number) => {
    if (engine.log)
      engine.log.push({
        instrument,
        track: bus.name,
        time: +time.toFixed(3),
        pitch,
        duration: +duration.toFixed(3),
        level: +level.toFixed(3),
      });
  };
  const schedule = <NodeType extends AudioScheduledSourceNode>(
    bus: Bus,
    node: NodeType,
    start: number,
    end: number,
  ) => {
    node.start(start);
    node.stop(end);
    bus.sources.push({ node, end });
    return node;
  };

  // ---- instruments. Each takes the track, a start time, a midi pitch, a level
  const createHeldSource = (sound: Sound, pitch: number) => {
    const source = createSource(sound, midiToHz(pitch) / sound.baseHz);
    source.loop = true;
    source.loopStart = LEAD / sampleRate;
    source.loopEnd = (LEAD + LOOP) / sampleRate;
    return source;
  };
  const playPad = (
    bus: PadBus,
    time: number,
    duration: number,
    pitch: number,
    level: number,
    options: Sustain = {},
  ) => {
    // sustained choir
    if (!playing.warm) return;
    const source = createHeldSource(playing.warm, pitch),
      output = createGain(0, options.to || bus.padInput),
      attack = Math.min(options.attack ?? 1.5, duration * 0.7),
      release = options.release ?? 2.2;
    level *= playing.warm.levelScale;
    const gain = output.gain;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + attack);
    gain.setValueAtTime(level, time + duration);
    gain.setTargetAtTime(0, time + duration, release / 4.5);
    source.connect(output);
    source.start(time, (LEAD + randomUnit() * LOOP) / sampleRate);
    source.stop(time + duration + release * 1.4);
    bus.sources.push({ node: source, end: time + duration + release * 1.4 });
    logNote('pad', bus, time, pitch, duration, level / playing.warm.levelScale);
  };
  const playRise = (track: Track, time: number, duration: number, pitch: number, level: number) => {
    // a note played backwards, arriving at time + duration
    const frequency = midiToHz(pitch),
      carrier = createOscillator('sine', frequency),
      modulator = createOscillator('sine', frequency + 0.3),
      modulation = createGain(0, carrier.frequency),
      output = createGain(0, track.pluckInput),
      gain = output.gain,
      end = time + duration + 0.05;
    gain.setValueAtTime(level * 0.003, time);
    gain.exponentialRampToValueAtTime(level * 0.4, time + duration);
    gain.linearRampToValueAtTime(0, time + duration + 0.035);
    modulation.gain.setValueAtTime(frequency * 0.08, time);
    modulation.gain.exponentialRampToValueAtTime(frequency * (0.5 + level), time + duration);
    modulator.connect(modulation);
    carrier.connect(output);
    schedule(track, carrier, time, end);
    schedule(track, modulator, time, end);
    logNote('rise', track, time, pitch, duration, level);
  };
  const createVowel = (to: GainNode, direct: AudioNode) => {
      const input = createGain(1);
      for (const [frequency, resonance, level] of [
        [560, 3.2, 1.5],
        [1020, 4.5, 1.6],
        [2500, 6, 0.9],
      ])
        input.connect(createFilter('bandpass', frequency, resonance, createGain(level, to)));
      input.connect(createGain(0.35, direct));
      return input;
    },
    vowelOf = (track: Track) => track.vowel || (track.vowel = createVowel(track.airInput, track.padInput)),
    distantOf = (track: Track) => track.distant || (track.distant = createFilter('lowpass', 620, -2, track.pluckInput)); // a mouth, and a long way off
  const playHum = (track: Track, time: number, line: Line, tick: number, level: number, end = 1e9) => {
    const notes = line[tick];
    if (!notes) return;
    let gap = 1;
    while (gap < 14 && tick + gap < end && !line[(tick + gap) % line.ticks]) gap++;
    for (const [pitch, share] of notes)
      playPad(track, time, (gap - 0.4) * playing.tickSeconds, pitch >= 80 ? pitch - 12 : pitch, level * share, {
        attack: 0.1,
        release: 0.55,
        to: vowelOf(track),
      });
  }; // the townsfolk hum along with a written line
  const playGlass = (
    bus: PadBus,
    time: number,
    duration: number,
    pitch: number,
    level: number,
    options: Sustain = {},
  ) => {
    // glass: two sines drifting around each other, left and right, and a faint octave
    const frequency = midiToHz(pitch),
      output = createGain(0, options.to || bus.padInput),
      gain = output.gain,
      attack = Math.min(options.attack ?? 1.5, duration * 0.7),
      release = options.release ?? 2.2,
      end = time + duration + release * 1.4;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + attack);
    gain.setValueAtTime(level, time + duration);
    gain.setTargetAtTime(0, time + duration, release / 4.5);
    schedule(bus, createOscillator('sine', frequency), time, end).connect(createPanner(-0.35, output));
    schedule(bus, createOscillator('sine', frequency * 1.0006 + 0.25), time, end).connect(
      createGain(0.42, createPanner(0.8, output)),
    );
    schedule(bus, createOscillator('sine', frequency * 2.001), time, end).connect(createGain(0.16, output));
    logNote('pad', bus, time, pitch, duration, level);
  };
  const playPiano = (
    track: Track,
    time: number,
    pitch: number,
    level: number,
    options: { length?: number; brightness?: number; part?: string; to?: AudioNode } = {},
  ) => {
    // soft rubbery electric piano: starts a little flat and springs up; one part damps its own last note
    const frequency = midiToHz(pitch),
      carrier = createOscillator('sine', frequency),
      modulator = createOscillator('sine', frequency + 0.4),
      tine = createOscillator('sine', frequency * 7),
      modulation = createGain(0, carrier.frequency),
      tineDepth = createGain(0, carrier.frequency),
      output = createGain(0, options.to || track.pluckInput),
      length = options.length || 2.4,
      part = options.part || 'a',
      previous = track.lastNotes[part],
      end = time + 0.3 + length * 1.5;
    const startScale =
      previous && time - previous.time < 1.6
        ? clamp(Math.pow(previous.frequency / frequency, 0.14), 0.955, 1.047)
        : 0.974;
    for (const [oscillator, ratio] of [
      [carrier, 1],
      [modulator, 1],
      [tine, 7],
    ] as const) {
      oscillator.frequency.setValueAtTime(frequency * ratio * startScale, time);
      oscillator.frequency.setTargetAtTime(
        frequency * ratio + (oscillator === modulator ? 0.4 : 0),
        time + 0.003,
        0.017,
      );
    }
    modulation.gain.setValueAtTime(frequency * (0.35 + 1.5 * level) * (options.brightness || 1), time);
    modulation.gain.setTargetAtTime(frequency * 0.3, time, 0.13);
    tineDepth.gain.setValueAtTime(frequency * 0.7 * level * (options.brightness || 1), time);
    tineDepth.gain.setTargetAtTime(0, time, 0.014);
    const gain = output.gain,
      peak = level * 0.5;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(peak, time + 0.006);
    gain.setTargetAtTime(peak * 0.5, time + 0.006, 0.14);
    gain.setTargetAtTime(0, time + 0.3, length / 4.2);
    if (previous && previous.end > time) previous.gain.setTargetAtTime(0, time, 0.1);
    track.lastNotes[part] = { gain, frequency, time, end };
    modulator.connect(modulation);
    tine.connect(tineDepth);
    carrier.connect(output);
    schedule(track, carrier, time, end);
    schedule(track, modulator, time, end);
    schedule(track, tine, time, time + 0.12);
    logNote('ep', track, time, pitch, length, level);
  };
  const pannerOf = (bus: Bus, to: AudioNode, pan: number) => {
    const panners = (bus.panners ??= {}),
      key = (to === bus.drumInput) + ':' + pan;
    return panners[key] || (panners[key] = createPanner(pan, to));
  }; // panners are shared: one per place and position
  const playSample = (
    sound: SoundName,
    track: Track,
    time: number,
    pitch: number,
    level: number,
    options: { pan?: number; damp?: number; bend?: number; bendTime?: number; to?: AudioNode } = {},
  ) => {
    // struck instruments: kal, mar, bel, str
    const buffer = soundOf(sound),
      source = createSource(buffer, 1),
      output = createGain(
        level,
        options.pan ? pannerOf(track, track.pluckInput, options.pan) : options.to || track.pluckInput,
      ),
      rate = midiToHz(pitch) / buffer.baseHz,
      end = time + buffer.duration / rate;
    if (options.bend) {
      source.playbackRate.setValueAtTime(rate * options.bend, time);
      source.playbackRate.setTargetAtTime(rate, time, options.bendTime || 0.03);
    } else source.playbackRate.value = rate;
    if (options.damp) {
      output.gain.setValueAtTime(level, time);
      output.gain.setTargetAtTime(0, time + options.damp, 0.06);
    }
    source.connect(output);
    schedule(track, source, time, options.damp ? Math.min(end, time + options.damp + 0.4) : end);
    logNote(sound, track, time, pitch, 0.4, level);
  };
  const playDrum = (
    sound: SoundName,
    bus: Bus,
    time: number,
    level: number,
    rate = 1,
    options: { pan?: number; log?: number; cutoff?: number; to?: AudioNode } = {},
  ) => {
    const source = createSource(sound, rate),
      output = createGain(level, options.pan ? pannerOf(bus, bus.drumInput, options.pan) : options.to || bus.drumInput);
    source.connect(options.cutoff ? createFilter('lowpass', options.cutoff, 0, output) : output);
    schedule(bus, source, time, time + source.buffer!.duration / rate);
    if (engine.log && options.log !== 0) logNote(sound, bus, time, 0, 0.1, level);
  };
  const playBass = (
    track: Track,
    time: number,
    pitch: number,
    duration: number,
    level: number,
    options: { cutoff?: number; saw?: number } = {},
  ) => {
    // round bass with enough overtones for a phone; options.saw: the growling one, its filter snaps open on every note
    const frequency = midiToHz(pitch),
      filter = createFilter('lowpass', 900, options.saw ? 6 : 1),
      output = createGain(0, track.bassInput),
      cutoff = options.cutoff || 520,
      oscillators = options.saw
        ? [createOscillator('sawtooth', frequency), createOscillator('square', frequency * 2.004)]
        : [createOscillator(waves.bass, frequency)];
    oscillators.forEach((oscillator, i) => {
      if (track.bassFrequency) {
        const ratio = i ? 2.004 : 1;
        oscillator.frequency.setValueAtTime(
          clamp(track.bassFrequency, frequency * 0.75, frequency * 1.33) * ratio,
          time,
        );
        oscillator.frequency.setTargetAtTime(frequency * ratio, time, 0.018);
      }
      oscillator.connect(i ? createGain(0.4, filter) : filter);
      schedule(track, oscillator, time, time + duration + (options.saw ? 0.2 : 0.4));
    });
    track.bassFrequency = frequency;
    filter.frequency.setValueAtTime(cutoff * (1.3 + Math.min(level, 1.2) * (options.saw ? 2.4 : 1)), time);
    filter.frequency.setTargetAtTime(cutoff, time, options.saw ? 0.07 : 0.12);
    const gain = output.gain;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level * 0.5, time + (options.saw ? 0.004 : 0.012));
    gain.setTargetAtTime(level * 0.34, time + 0.012, 0.2);
    gain.setTargetAtTime(0, time + duration, options.saw ? 0.032 : 0.06);
    filter.connect(output);
    logNote('bass', track, time, pitch, duration, level);
  };
  const playEmber = (track: Track, time: number, level: number) => {
    const source = createSource('crk', randomBetween(0.6, 1.3)),
      filter = createFilter('bandpass', randomBetween(1100, 3200), 0.9),
      output = createGain(level, createPanner(randomBetween(-0.4, 0.4), track.drumInput));
    source.connect(filter);
    filter.connect(output);
    source.start(time, randomUnit() * 0.85, randomBetween(0.03, 0.16));
    track.sources.push({ node: source, end: time + 0.3 });
  }; // the lamp itself, close by
  const playBreeze = (track: Track, time: number, duration: number, pitch: number, level: number) => {
    const source = createSource('pink', randomBetween(0.8, 1.1)),
      filter = createFilter('bandpass', midiToHz(pitch), 55),
      output = createGain(0, track.padInput),
      gain = output.gain;
    source.loop = true;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + duration * 0.45);
    gain.linearRampToValueAtTime(0, time + duration);
    source.connect(filter);
    filter.connect(output);
    source.start(time, randomUnit() * 1.1);
    source.stop(time + duration);
    track.sources.push({ node: source, end: time + duration });
    logNote('air', track, time, pitch, duration, level);
  }; // wind that has found a note
  const playLead = (track: Track, time: number, pitch: number, duration: number, level: number) => {
    // brass with a throat: two saws, a vowel, a scoop from below and a late vibrato
    const frequency = midiToHz(pitch),
      lowpass = createFilter('lowpass', 500, 4),
      formant = createFilter('peaking', 1000, 1.3, lowpass),
      output = createGain(0, track.pluckInput),
      vibrato = createOscillator('sine', 5.3),
      vibratoDepth = createGain(0);
    formant.gain.value = 7;
    lowpass.connect(output);
    vibrato.connect(vibratoDepth);
    vibratoDepth.gain.setValueAtTime(0, time + 0.16);
    vibratoDepth.gain.linearRampToValueAtTime(frequency * 0.0085, time + 0.5);
    for (const detune of [0.9962, 1.0041]) {
      const oscillator = createOscillator('sawtooth', frequency);
      oscillator.frequency.setValueAtTime(frequency * detune * 0.93, time);
      oscillator.frequency.setTargetAtTime(frequency * detune, time, 0.02);
      vibratoDepth.connect(oscillator.frequency);
      oscillator.connect(formant);
      schedule(track, oscillator, time, time + duration + 0.4);
    }
    schedule(track, vibrato, time, time + duration + 0.4);
    lowpass.frequency.setValueAtTime(420, time);
    lowpass.frequency.linearRampToValueAtTime(1500 + 1500 * level, time + 0.06);
    lowpass.frequency.setTargetAtTime(1250 + 500 * level, time + 0.06, 0.16);
    const gain = output.gain;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level * 0.26, time + 0.026);
    gain.setTargetAtTime(level * 0.19, time + 0.03, 0.12);
    gain.setTargetAtTime(0, time + duration, 0.055);
    logNote('lead', track, time, pitch, duration, level);
  };
  const playCall = (track: Track, time: number, notes: number[], level: number) => {
    // something far away in the canyon
    const tone = createOscillator('triangle', 1),
      overtone = createOscillator('sine', 1),
      bandpass = createFilter('bandpass', 620, 1.1),
      output = createGain(0, track.pluckInput),
      overtoneLevel = createGain(0.35, bandpass),
      gain = output.gain;
    let noteTime = time;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + 0.5);
    const breath = createSource('pink', 1),
      breathFilter = createFilter('bandpass', 900, 14, output);
    breath.loop = true;
    for (let i = 0; i < notes.length; i += 2) {
      const frequency = midiToHz(notes[i]);
      for (const [oscillator, ratio] of [
        [tone, 1],
        [overtone, 2.003],
      ] as const) {
        if (i) oscillator.frequency.setTargetAtTime(frequency * ratio, noteTime, 0.07);
        else {
          oscillator.frequency.setValueAtTime(frequency * ratio * 0.94, time);
          oscillator.frequency.setTargetAtTime(frequency * ratio, time, 0.12);
        }
      }
      breathFilter.frequency.setTargetAtTime(frequency * 2, noteTime, 0.1);
      logNote('call', track, noteTime, notes[i], notes[i + 1] * playing.tickSeconds, level);
      noteTime += notes[i + 1] * playing.tickSeconds;
    }
    gain.setTargetAtTime(0, noteTime - 0.7, 0.35);
    tone.connect(bandpass);
    overtone.connect(overtoneLevel);
    bandpass.connect(output);
    breath.connect(breathFilter);
    schedule(track, tone, time, noteTime + 1);
    schedule(track, overtone, time, noteTime + 1);
    schedule(track, breath, time, noteTime + 1);
  };
  const playDrip = (track: Track, time: number, pitch: number, level: number) => {
    const frequency = midiToHz(pitch),
      oscillator = createOscillator('sine', frequency),
      output = createGain(0, track.pluckInput),
      gain = output.gain;
    oscillator.frequency.setValueAtTime(frequency * 0.72, time);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, time + 0.035);
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(level, time + 0.004);
    gain.exponentialRampToValueAtTime(level * 0.001, time + 0.22);
    oscillator.connect(output);
    schedule(track, oscillator, time, time + 0.24);
    logNote('drip', track, time, pitch, 0.1, level);
  };
  // sustained voices with real part-writing: a voice that keeps its note is tied over, only the voices that move speak again
  const playProgression = (track: Track, progression: Progression, tick: number, time: number, voicing: Voicing) => {
    let offset = tick % progression.ticks,
      i = 0;
    while (offset >= progression[i][0]) {
      offset -= progression[i][0];
      i++;
    }
    if (offset && !track.fresh && offset > track.skip) return;
    const chord = progression[i],
      previous = progression[(i + progression.length - 1) % progression.length];
    for (let j = 1; j < chord.length; j++) {
      const pitch = chord[j],
        still = progression.every((other) => other[j] === pitch);
      if (!pitch || (!track.fresh && previous[j] === pitch && !((still || progression.once) && !i))) continue;
      let length = chord[0] - offset;
      const play = voicing.timbre === 'glass' ? playGlass : playPad;
      for (
        let ahead = 1;
        ahead < progression.length && !((still || progression.once) && i + ahead >= progression.length);
        ahead++
      ) {
        const other = progression[(i + ahead) % progression.length];
        if (other[j] !== pitch) break;
        length += other[0];
      }
      play(
        track,
        time + (j > 1 ? j * 0.03 : 0),
        length * playing.tickSeconds,
        pitch,
        j === 1 ? voicing.bassLevel : voicing.upperLevel * (voicing.voiceShares ? voicing.voiceShares[j - 2] : 1),
        voicing,
      );
    }
  };
  const chordAt = (progression: Progression, tick: number) => {
    let offset = tick % progression.ticks,
      i = 0;
    while (offset >= progression[i][0]) {
      offset -= progression[i][0];
      i++;
    }
    return progression[i];
  };
  const playLine = (line: Line, tick: number, play: (pitch: number, level: number) => void) => {
    const notes = line[tick % line.ticks];
    if (notes) for (const [pitch, level] of notes) play(pitch, level);
  };
  const pump = (track: Track, time: number, depth: number) => {
    const gain = track.pump.gain;
    gain.setTargetAtTime(depth, time, 0.006);
    gain.setTargetAtTime(1, time + 0.07, 0.11);
  };
  const humanDelay = (spread = 0.012) => randomUnit() * spread; // a human hand
  return {
    playBreeze,
    playGlass,
    playProgression,
    playLine,
    playPiano,
    humanDelay,
    chordAt,
    playBass,
    playSample,
    playHum,
    playRise,
    playEmber,
    playPad,
    pump,
    vowelOf,
    playDrum,
    playCall,
    playDrip,
    distantOf,
    playLead,
    schedule,
    live,
    createVowel,
    createHeldSource,
    waves,
  };
};
export type Instruments = ReturnType<typeof createInstruments>;
