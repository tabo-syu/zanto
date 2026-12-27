// 音の一式を組み立てる。AudioContext でも、計算で描き出す OfflineAudioContext でも動く
import { createMixer } from './mixer';
import { createInstruments } from './instruments';
import { createTracks } from './tracks';
import { createMusic } from './music';
import { createEffectVoices } from './effect_voices';
import { createEffects } from './effects';
import type { Engine } from './types';

export const build = <Ctx extends AudioContext | OfflineAudioContext>(
  C: Ctx,
  opt: { raw?: number; seed?: number } = {},
): Engine<Ctx> => {
  const mixer = createMixer(C, opt);
  const instruments = createInstruments(mixer);
  const tracks = createTracks(mixer, instruments);
  const music = createMusic(mixer, instruments, tracks);
  const voices = createEffectVoices(mixer, instruments);
  const effects = createEffects(mixer, instruments, voices);
  return Object.assign(mixer.E, {
    ctx: C,
    names: Object.keys(effects.SFX),
    out: mixer.out,
    setVolume: mixer.setVolume,
    update: music.update,
    sfx: effects.sfx,
    stats: () => ({
      voices: voices.vs.filter((v) => v.end > C.currentTime).length,
      tracks: music.live.map((T) => T.name),
      src: music.live.reduce((a, T) => a + T.src.length, 0),
      made: mixer.playing.made,
      warm: mixer.queue.length,
    }),
  });
};
