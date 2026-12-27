// 残灯 ZANTO — sound. Nothing is loaded: noise, the room, the pads and every struck body are computed once, the rest is oscillators.
//
// Harmony: the whole stage is D flat major and every place stands on another degree of it — waterworks ii, tower and roof iii (one long
// dominant pedal), plaza and aqueduct IV, cistern V, town, canyon, caves and the bird vi. The hub theme climbs an octave in the bass and still
// arrives on IV over I: the tonic chord in root position is never heard until the great lamp burns again (dawn). One six-note motif,
// 5 1 2 5 3 2, runs through everything; it always stops one note short of home, and dawn supplies that note.
//
// zanto.Audio.init()                 from a user gesture (again is harmless: it resumes). Without WebAudio every call is a silent no-op.
// zanto.Audio.update(dt, s)          every frame. s = {zone, lamp 0..1, cuts {s1..s5}, danger 0..1, boss 0|1|2, hp 0..1, dead, dawn, title, paused};
//                                optional s.lit says outright whether the lamp burns, otherwise the first lamp > 0 is remembered until s.title.
// zanto.Audio.sfx(name, o)           o = {vol, pan, lp, mat}, all optional. setVolume(master, music, sfx), suspend(), resume(). A hidden page suspends itself.
import { build } from './engine';
import { makers, FIRST } from './samples';
import type { Engine, SfxOpt, Mood } from './types';

// ================================================================== the public face: every call is safe before init and without WebAudio
let E: Engine<AudioContext> | null = null;
let failed = false;
const safe =
  <A extends unknown[], R>(f: (e: Engine<AudioContext>, ...a: A) => R) =>
  (...a: A): R | undefined => {
    if (!E) return undefined;
    try {
      return f(E, ...a);
    } catch (e) {
      if (!failed) {
        failed = true;
        console.warn('audio', e);
      }
      return undefined;
    }
  };
export const Audio = {
  init() {
    if (E) {
      Audio.resume();
      return;
    }
    if (typeof AudioContext === 'undefined') return;
    try {
      /* phones: a little more room against crackling */
      const C = new AudioContext({ latencyHint: matchMedia('(pointer: coarse)').matches ? 0.028 : 'interactive' });
      E = build(C);
      Audio.resume();
      let on = false;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          on = C.state === 'running';
          Audio.suspend();
        } else if (on) Audio.resume();
      });
    } catch {
      E = null;
    }
  },
  sfx: safe((e, n: string, o?: SfxOpt) => e.sfx(n, o)),
  update: safe((e, dt: number, s: Partial<Mood>) => e.update(dt, s)),
  setVolume: safe((e, m: number, u: number, s: number) => e.setVolume(m, u, s)),
  suspend: safe((e) => {
    clearTimeout(e.off);
    e.out(0, 0.012);
    e.off = setTimeout(() => {
      e.ctx.suspend().catch(() => {});
    }, 70);
  }),
  resume: safe((e) => {
    clearTimeout(e.off);
    if (e.mute) e.out(1, 0.02);
    if (e.ctx.state !== 'running') e.ctx.resume().catch(() => {});
  }),
  stats: safe((e) => e.stats()),
  _build: build,
  _makers: makers,
  _first: FIRST,
  _names: () => build(new OfflineAudioContext(2, 128, 48000)).names,
};
