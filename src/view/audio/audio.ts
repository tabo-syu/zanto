// 残灯 ZANTO — sound. Nothing is loaded: noise, the room, the pads and every struck body are computed once, the rest is oscillators.
//
// Harmony: the whole stage is D flat major and every place stands on another degree of it — waterworks ii, tower and roof iii (one long
// dominant pedal), plaza and aqueduct IV, cistern V, town, canyon, caves and the bird vi. The hub theme climbs an octave in the bass and still
// arrives on IV over I: the tonic chord in root position is never heard until the great lamp burns again (dawn). One six-note motif,
// 5 1 2 5 3 2, runs through everything; it always stops one note short of home, and dawn supplies that note.
//
// zanto.Audio.init()                 from a user gesture (again is harmless: it resumes). Without WebAudio every call is a silent no-op.
// zanto.Audio.update(dt, mood)       every frame. mood = {zone, lamp 0..1, cuts {s1..s5}, danger 0..1, boss 0|1|2, health 0..1, dead, dawn, title, paused};
//                                optional mood.lit says outright whether the lamp burns, otherwise the first lamp > 0 is remembered until mood.title.
// zanto.Audio.sfx(name, options)     options = {volume, pan, muffle, variant}, all optional. setVolume(master, music, effects), suspend(), resume().
//                                A hidden page suspends itself.
import { build } from './engine';
import type { Engine, EffectOptions, Mood } from './types';

// ================================================================== the public face: every call is safe before init and without WebAudio
let current: Engine<AudioContext> | null = null;
let failed = false;
const safe =
  <Arguments extends unknown[], Result>(action: (engine: Engine<AudioContext>, ...values: Arguments) => Result) =>
  (...values: Arguments): Result | undefined => {
    if (!current) return undefined;
    try {
      return action(current, ...values);
    } catch (error) {
      if (!failed) {
        failed = true;
        console.warn('audio', error);
      }
      return undefined;
    }
  };
export const Audio = {
  init() {
    if (current) {
      Audio.resume();
      return;
    }
    if (typeof AudioContext === 'undefined') return;
    try {
      /* phones: a little more room against crackling */
      const context = new AudioContext({
        latencyHint: matchMedia('(pointer: coarse)').matches ? 0.028 : 'interactive',
      });
      current = build(context);
      Audio.resume();
      let wasRunning = false;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          wasRunning = context.state === 'running';
          Audio.suspend();
        } else if (wasRunning) Audio.resume();
      });
    } catch {
      current = null;
    }
  },
  sfx: safe((engine, name: string, options?: EffectOptions) => engine.sfx(name, options)),
  update: safe((engine, dt: number, mood: Partial<Mood>) => engine.update(dt, mood)),
  setVolume: safe((engine, master: number, music: number, effects: number) => engine.setVolume(master, music, effects)),
  suspend: safe((engine) => {
    clearTimeout(engine.suspendTimer);
    engine.fadeMaster(0, 0.012);
    engine.suspendTimer = setTimeout(() => {
      engine.context.suspend().catch(() => {});
    }, 70);
  }),
  resume: safe((engine) => {
    clearTimeout(engine.suspendTimer);
    if (engine.mute) engine.fadeMaster(1, 0.02);
    if (engine.context.state !== 'running') engine.context.resume().catch(() => {});
  }),
  stats: safe((engine) => engine.stats()),
  _build: build,
  _names: () => build(new OfflineAudioContext(2, 128, 48000)).names,
};
