// 音の一式を組み立てる。AudioContext でも、計算で描き出す OfflineAudioContext でも動く
import { createMixer } from './mixer';
import { createInstruments } from './instruments';
import { createTracks } from './tracks';
import { createMusic } from './music';
import { createEffectVoices } from './effect_voices';
import { createEffects } from './effects';
import type { Engine } from './types';

export const build = <Context extends AudioContext | OfflineAudioContext>(
  context: Context,
  options: { raw?: number; seed?: number } = {},
): Engine<Context> => {
  const mixer = createMixer(context, options);
  const instruments = createInstruments(mixer);
  const tracks = createTracks(mixer, instruments);
  const music = createMusic(mixer, instruments, tracks);
  const effectVoices = createEffectVoices(mixer, instruments);
  const effects = createEffects(mixer, instruments, effectVoices);
  return Object.assign(mixer.engine, {
    context,
    names: Object.keys(effects.EFFECTS),
    fadeMaster: mixer.fadeMaster,
    setVolume: mixer.setVolume,
    update: music.update,
    sfx: effects.sfx,
    stats: () => ({
      voices: effectVoices.voices.filter((voice) => voice.end > context.currentTime).length,
      tracks: music.live.map((track) => track.name),
      sources: music.live.reduce((total, track) => total + track.sources.length, 0),
      made: mixer.playing.made,
      warm: mixer.queue.length,
    }),
  });
};
