// 場所ごとの曲
import type { Tune, Track, Chord } from './types';
import {
  TITLE_CHORDS,
  TITLE_PIANO,
  PLAZA_CHORDS,
  MOTIF_TICKS,
  MOTIF_VARIATIONS,
  PLAZA_PIANO,
  PLAZA_PIANO_SECOND,
  PLAZA_PIANO_THIRD,
  PLAZA_BASS,
  PLAZA_BELLS,
  PLAZA_AIR,
  PLAZA_AIR_LOW,
  DAWN_INTRO,
  DAWN_CHORDS,
  CODA_CHORDS,
  DAWN_PIANO,
  CODA_PIANO,
  DAWN_BELLS,
  CODA_BELLS,
  DAWN_BASS,
  CODA_BASS,
  DAWN_AIR,
  CODA_AIR,
  TOWN_CHORDS,
  TOWN_STRINGS,
  TOWN_PIANO,
  AQUEDUCT_CHORDS,
  AQUEDUCT_PIANO,
  AQUEDUCT_KALIMBA,
  WATERWORKS_CHORDS,
  WATERWORKS_MARIMBA,
  WATERWORKS_PIANO,
  CANYON_CHORDS,
  CANYON_CALLS,
  CAVE_CHORDS,
  MOTIF,
  CISTERN_CHORDS,
  CISTERN_DROPS,
  TOWER_CELLS,
  TOWER_CHORDS,
  ROOF_CHORDS,
  BOSS_ROOTS,
  BOSS_CHORDS,
  BOSS_LEAD,
} from './scores';
import { randomUnit, randomBetween } from './random';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';

export const createTracks = (mixer: Mixer, instruments: Instruments) => {
  const { playing, gameMood, waterGain, waterFilter, createSource, createFilter, createGain } = mixer;
  const {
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
  } = instruments;

  // ---- the places. balance: [pads, plucks, percussion], ambience: [wind, its Hz, whistle, water, its Hz], room: size of the reverb
  const TUNES: Record<string, Tune> = {
    dusk: {
      volume: 0.278,
      balance: [0.5, 0.5, 0],
      padCutoff: 1800,
      reverbSend: 0.6,
      delaySend: 0.3,
      ambience: [0.3, 360, 0.1, 0, 900],
      room: 0.8,
      playTick(track: Track, tick: number, time: number) {
        const position = tick % 128;
        if (position === 0) {
          playBreeze(track, time, 60 * playing.tickSeconds, 75, 0.5);
          playBreeze(track, time + 1.2, 52 * playing.tickSeconds, 68, 0.6);
        }
        if (position === 40) playBreeze(track, time, 60 * playing.tickSeconds, 70, 0.4);
        if (position === 70) {
          playBreeze(track, time, 56 * playing.tickSeconds, 68, 0.6);
          playBreeze(track, time + 1.5, 50 * playing.tickSeconds, 63, 0.45);
        }
        if (position % 64 === 0)
          playGlass(track, time, 60 * playing.tickSeconds, position ? 56 : 63, 0.1, { attack: 5, release: 6 });
      },
    },
    title: {
      volume: 0.125,
      balance: [0.55, 0.75, 0],
      padCutoff: 1700,
      reverbSend: 0.7,
      delaySend: 0.5,
      ambience: [0.24, 420, 0.09, 0, 900],
      room: 0.9,
      playTick(track: Track, tick: number, time: number) {
        const position = tick % 192;
        playProgression(track, TITLE_CHORDS, tick, time, {
          upperLevel: 0.13,
          bassLevel: 0,
          attack: 3.5,
          release: 5,
          timbre: 'glass',
        });
        playLine(TITLE_PIANO, position, (pitch, level) =>
          playPiano(track, time + humanDelay(), pitch, level * 1.25, { length: 3.4 }),
        );
        if (position === 0) playBreeze(track, time, 70 * playing.tickSeconds, 73, 0.4);
        if (position === 90) playBreeze(track, time, 80 * playing.tickSeconds, 68, 0.45);
      },
    },
    plaza: {
      volume: 0.285,
      balance: [0.62, 0.6, 0.6],
      padCutoff: 1500,
      reverbSend: 0.5,
      delaySend: 0.42,
      ambience: [0.13, 400, 0.05, 0, 900],
      room: 0.8,
      mix: (track: Track) => {
        track.setDynamics(
          0.74 + 0.24 * gameMood.lamp + 0.03 * gameMood.shortcutCount,
          1150 + 900 * gameMood.lamp + 190 * gameMood.shortcutCount,
        );
      },
      playTick(track: Track, tick: number, time: number) {
        const position = tick & 255,
          step = position & 15,
          bar = position >> 4,
          cuts = gameMood.cuts;
        playProgression(track, PLAZA_CHORDS, tick, time, {
          upperLevel: 0.23,
          bassLevel: 0.2,
          voiceShares: [0.9, 0.85, 0.8, 1],
          attack: 1.7,
          release: 2.6,
        });
        if (
          position === 0 ||
          position === 50 ||
          position === 96 ||
          position === 128 ||
          position === 160 ||
          position === 192
        )
          track.isSinging = time + 1.2 > playing.quiet; // whole phrases or none
        if (track.isSinging) {
          const motifIndex = MOTIF_TICKS.indexOf(position),
            variation = MOTIF_VARIATIONS[(tick >> 8) & 3];
          playLine(PLAZA_PIANO, tick, (pitch, level) =>
            playPiano(track, time + humanDelay(), motifIndex < 0 ? pitch : variation[motifIndex], level),
          );
          if (gameMood.shortcutCount > 0)
            playLine(PLAZA_PIANO_SECOND, tick, (pitch, level) => playPiano(track, time + humanDelay(), pitch, level));
          if (gameMood.shortcutCount > 1)
            playLine(PLAZA_PIANO_THIRD, tick, (pitch, level) => playPiano(track, time + humanDelay(), pitch, level));
        }
        if (cuts.s1) playArpeggio(track, chordAt(PLAZA_CHORDS, position), step, bar, time, 0.4);
        if (cuts.s2)
          playLine(PLAZA_BASS, tick, (pitch, level) =>
            playBass(
              track,
              time + humanDelay(0.006),
              pitch,
              (level > 0.7 ? 5.5 : 2.2) * playing.tickSeconds,
              level * 0.82,
            ),
          );
        if (cuts.s3)
          playLine(PLAZA_BELLS, tick, (pitch, level) =>
            playSample('bel', track, time + humanDelay(), pitch, level * 0.8, { pan: 0.25 }),
          );
        if (cuts.s4) {
          const wasFresh = track.fresh;
          if (!track.hasAir) track.fresh = track.hasAir = true;
          playProgression(track, PLAZA_AIR, tick, time, {
            upperLevel: 0.056,
            bassLevel: 0,
            attack: 3,
            release: 4,
            timbre: 'glass',
            to: track.airInput,
          });
          track.fresh = wasFresh;
          if (step === 0 && bar & 1)
            playGlass(track, time + 1, 14 * playing.tickSeconds, PLAZA_AIR_LOW[bar >> 1], 0.03, {
              attack: 1.6,
              release: 2.5,
              to: track.airInput,
            });
        }
        if (gameMood.shortcutCount > 4 && position >= 196 && position < 230)
          playHum(track, time, PLAZA_PIANO, position, 0.5);
        if (gameMood.shortcutCount && track.isSinging && position === 9)
          playRise(track, time, 5 * playing.tickSeconds, MOTIF_VARIATIONS[(tick >> 8) & 3][3], 0.3);
        if (gameMood.shortcutCount > 1 && position === 194) playRise(track, time, 6 * playing.tickSeconds, 80, 0.24);
        if (cuts.s5) playPulse(track, step, bar, time, 1.1);
        if (randomUnit() < 0.22 * gameMood.lamp)
          playEmber(track, time + randomUnit() * 0.2, 0.5 * gameMood.lamp * gameMood.lamp * randomBetween(0.4, 1));
      },
    },
    dawn: {
      volume: 0.289,
      balance: [0.8, 0.72, 0.8],
      padCutoff: 2600,
      reverbSend: 0.5,
      delaySend: 0.42,
      ambience: [0.12, 520, 0.04, 0, 900],
      room: 0.95,
      mix: (track: Track) => {
        track.setDynamics(1, track.tick < 96 ? 1400 + track.tick * 15 : 3400);
      },
      playTick(track: Track, totalTick: number, time: number) {
        const tick = totalTick - 16;
        if (tick < 0) {
          if (!totalTick)
            playProgression(track, DAWN_INTRO, 0, time, {
              upperLevel: 0.25,
              bassLevel: 0.24,
              attack: 1.6,
              release: 1.6,
            });
          return;
        }
        if (tick === 0 || tick === 208) track.fresh = true; // one bar of breath, the theme (home at 80: eighteen seconds in, when the drawn route is complete), at 208 the coda
        const main = tick < 208,
          position = main ? tick : (tick - 208) % 128,
          step = tick & 15,
          bar = tick >> 4,
          progression = main ? DAWN_CHORDS : CODA_CHORDS,
          isGrand = tick >= 80 && main,
          late = Math.max(0, tick - 336);
        playProgression(track, progression, position, time, {
          upperLevel: isGrand ? 0.3 : 0.25,
          bassLevel: 0.24,
          attack: isGrand ? 0.5 : 1.4,
          release: 2.4,
        });
        if (isGrand) {
          const chord = chordAt(progression, position);
          if (position % 16 === 0 || position === 200)
            for (const pitch of chord.slice(3))
              playPad(track, time, (position >= 192 ? 7.5 : 15.5) * playing.tickSeconds, pitch + 12, 0.085, {
                attack: 0.25,
                release: 1.2,
                to: track.airInput,
              });
        }
        const fade = main ? 1 : Math.max(0.55, 1 - late / 700);
        playLine(main ? DAWN_PIANO : CODA_PIANO, position, (pitch, level) =>
          playPiano(track, time + humanDelay(), pitch, level * fade, { length: 2.8 }),
        );
        playLine(main ? DAWN_BELLS : CODA_BELLS, position, (pitch, level) =>
          playSample('bel', track, time + humanDelay(), pitch, level * 0.56 * fade, { pan: 0.25 }),
        );
        playLine(main ? DAWN_BASS : CODA_BASS, position, (pitch, level) =>
          playBass(track, time, pitch, (level > 0.7 ? 6 : 2.4) * playing.tickSeconds, level * 0.66),
        );
        if (tick >= 32)
          playArpeggio(track, chordAt(progression, position), step, bar, time, (isGrand ? 0.34 : 0.26) * fade);
        playProgression(track, main ? DAWN_AIR : CODA_AIR, position, time, {
          upperLevel: 0.05,
          bassLevel: 0,
          attack: 2.4,
          release: 4,
          timbre: 'glass',
          to: track.airInput,
        });
        if (isGrand) {
          playPulse(track, step, bar, time, 1.1);
          if (step === 0 || step === 10) pump(track, time, 0.55);
        } else if (tick >= 48 && tick < 464) playPulse(track, step, bar, time, main ? 0.6 : 0.5);
        if (main && tick >= 86) playHum(track, time, DAWN_PIANO, position, 0.62, 208);
        if (tick === 208)
          playPad(track, time, 26 * playing.tickSeconds, 73, 0.5, { attack: 0.1, release: 3, to: vowelOf(track) });
        if (main && (tick === 9 || tick === 89)) playRise(track, time, 5 * playing.tickSeconds, 80, 0.34);
        if (tick === 159) playRise(track, time, 5 * playing.tickSeconds, 89, 0.3);
        if (tick === 72) playSwell(track, time, 8 * playing.tickSeconds, 0.5);
        if (tick === 200) playSwell(track, time, 8 * playing.tickSeconds, 0.6);
      },
    },
    town: {
      volume: 0.323,
      barTicks: 20,
      balance: [0.42, 0.7, 0.5],
      padCutoff: 900,
      reverbSend: 0.55,
      delaySend: 0.36,
      ambience: [0.1, 330, 0.05, 0, 900],
      room: 0.7,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, TOWN_CHORDS, tick, time, {
          upperLevel: 0.2,
          bassLevel: 0.16,
          voiceShares: [0.8, 1, 0.55],
          attack: 3,
          release: 3.5,
        });
        playLine(TOWN_STRINGS, tick, (pitch, level) => {
          if (level > 0.7 || randomUnit() > 0.12)
            playSample('str', track, time + humanDelay(0.018), pitch, level * 0.46);
        });
        playLine(TOWN_PIANO, tick, (pitch, level) =>
          playPiano(track, time + humanDelay(0.02), pitch, level * 0.8, { length: 1.5, brightness: 0.7 }),
        );
      },
    },
    aqua: {
      volume: 0.236,
      barTicks: 12,
      balance: [0.5, 0.6, 0.5],
      padCutoff: 2600,
      reverbSend: 0.75,
      delaySend: 0.5,
      ambience: [0.34, 620, 0.12, 0.03, 1500],
      room: 1,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, AQUEDUCT_CHORDS, tick, time, {
          upperLevel: 0.15,
          bassLevel: 0.13,
          voiceShares: [1, 0.9, 0.7, 0.55],
          attack: 2.6,
          release: 3.6,
        });
        if (tick % 24 === 0 || track.fresh) {
          const chord = chordAt(AQUEDUCT_CHORDS, tick);
          playGlass(track, time + 0.4, 20 * playing.tickSeconds, chord[4] + 12, 0.055, {
            attack: 2.4,
            release: 3,
            to: track.airInput,
          });
        }
        const position = tick % 192,
          emphasis = position > 53 && position < 71 ? 1 + 0.5 * gameMood.lamp : 1;
        playLine(AQUEDUCT_PIANO, tick, (pitch, level) =>
          playPiano(track, time + humanDelay(), pitch, level * 0.8 * emphasis, { length: 3, brightness: 0.8 }),
        );
        /* the lamp seen from above */ playLine(AQUEDUCT_KALIMBA, tick, (pitch, level) =>
          playSample('kal', track, time + humanDelay(), pitch, level * 0.3, { pan: -0.3 }),
        );
      },
    },
    works: {
      volume: 0.466,
      barTicks: 14,
      balance: [0.42, 0.6, 0.75],
      padCutoff: 1000,
      reverbSend: 0.4,
      delaySend: 0.3,
      ambience: [0.06, 300, 0.03, -1, 950],
      room: 0.75,
      playTick(track: Track, tick: number, time: number) {
        const step = tick % 14,
          bar = ((tick / 14) | 0) % 16;
        playProgression(track, WATERWORKS_CHORDS, tick, time, {
          upperLevel: 0.19,
          bassLevel: 0.2,
          voiceShares: [0.9, 0.9, 0.8, 0.8],
          attack: 2,
          release: 2.5,
        });
        playLine(WATERWORKS_MARIMBA, tick, (pitch, level) =>
          playSample('mar', track, time + humanDelay(0.01), pitch, level * 0.4),
        );
        playLine(WATERWORKS_PIANO, tick, (pitch, level) =>
          playPiano(track, time + humanDelay(), pitch, level * 0.75, { length: 1.8 }),
        );
        if (step === 0) {
          playDrum('wood2', track, time, 0.5, 0.42);
          playDrum('taiko', track, time, 0.2, 0.9, { cutoff: 500 });
          const gain = waterGain.gain;
          gain.setTargetAtTime(0.36, time, 0.22);
          gain.setTargetAtTime(0.15, time + 0.8, 0.5);
          waterFilter.frequency.setTargetAtTime(1100, time, 0.3);
          waterFilter.frequency.setTargetAtTime(700, time + 0.9, 0.6);
        }
        if (step === 4) playDrum('wood', track, time, 0.24, 0.62, { pan: -0.3 });
        if (step === 8) playDrum('wood', track, time, 0.3, 0.55, { pan: 0.3 });
        if (step === 11 && bar & 1) playDrum('wood2', track, time + 0.03, 0.16, 0.8, { pan: -0.2 });
      },
    },
    canyon: {
      volume: 0.206,
      balance: [0.75, 0.5, 0.4],
      padCutoff: 620,
      reverbSend: 0.8,
      delaySend: 0.4,
      ambience: [0.2, 210, 0.07, 0.05, 700],
      room: 1.25,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, CANYON_CHORDS, tick, time, {
          upperLevel: 0.24,
          bassLevel: 0.34,
          voiceShares: [1, 0.8, 0.6],
          attack: 4,
          release: 5,
        });
        for (const [start, notes] of CANYON_CALLS) if (tick % 224 === start) playCall(track, time, notes, 0.22);
        if (tick % 224 === 128) playDrum('taiko', track, time, 0.22, 0.5, { cutoff: 220, to: track.pluckInput });
      },
    },
    cave: {
      volume: 0.189,
      balance: [0.6, 0.5, 0.3],
      padCutoff: 380,
      reverbSend: 0.9,
      delaySend: 0.5,
      ambience: [0.05, 150, 0.015, 0.012, 600],
      room: 1.7,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, CAVE_CHORDS, tick, time, {
          upperLevel: 0.16,
          bassLevel: 0.36,
          voiceShares: [1, 0.7],
          attack: 5,
          release: 6,
        });
        const position = tick % 256;
        if (randomUnit() < 0.045)
          playDrip(
            track,
            time + randomUnit() * 0.2,
            [77, 80, 84, 85, 89, 92, 96][(randomUnit() * 7) | 0],
            randomBetween(0.12, 0.32),
          );
        const i = [120, 124, 128, 136, 146, 152].indexOf(position);
        if (i >= 0 && (i + (tick >> 8)) % 4 !== 1)
          playPiano(track, time, MOTIF[i] - 12, 0.24, { to: distantOf(track), length: 4, brightness: 0.3 });
      },
    },
    // the graves of the lanterns: hardly anything, so that the notes of the lanterns stand alone
    grave: {
      volume: 0.15,
      balance: [0.5, 0.4, 0.3],
      padCutoff: 320,
      reverbSend: 0.95,
      delaySend: 0.5,
      ambience: [0.04, 130, 0.012, 0.008, 520],
      room: 1.9,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, CAVE_CHORDS, tick, time, {
          upperLevel: 0.09,
          bassLevel: 0.32,
          voiceShares: [0.8, 0.5],
          attack: 7,
          release: 8,
        });
        if (randomUnit() < 0.01)
          playDrip(
            track,
            time + randomUnit() * 0.2,
            [77, 80, 84, 85][(randomUnit() * 4) | 0],
            randomBetween(0.06, 0.16),
          );
      },
    },
    cist: {
      volume: 0.214,
      balance: [0.55, 0.62, 0.4],
      padCutoff: 800,
      reverbSend: 0.85,
      delaySend: 0.5,
      ambience: [0.03, 200, 0.02, 0.09, 520],
      room: 1.6,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, CISTERN_CHORDS, tick, time, {
          upperLevel: 0.18,
          bassLevel: 0.26,
          voiceShares: [1, 0.9, 0.8],
          attack: 3.5,
          release: 4.5,
        });
        const position = tick % 192;
        for (const [start, notes] of CISTERN_DROPS) {
          let noteTick = start;
          for (let i = 0; i < notes.length; i++) {
            if (position === noteTick)
              playSample('bel', track, time + humanDelay(0.03), notes[i], 0.24 - i * 0.025, {
                bend: i & 1 ? 1.07 : 0.93,
                bendTime: 0.045,
                pan: ((i % 3) - 1) * 0.5,
              });
            noteTick += 3 + i * 2;
          }
        }
        if (randomUnit() < 0.03)
          playDrip(track, time + randomUnit() * 0.2, [80, 82, 87, 92, 94][(randomUnit() * 5) | 0], 0.12);
      },
    },
    tower: {
      volume: 0.31,
      balance: [0.5, 0.55, 0.7],
      padCutoff: 1300,
      reverbSend: 0.45,
      delaySend: 0.26,
      ambience: [0.05, 260, 0.03, 0, 900],
      room: 1.1,
      mix: (track: Track) => {
        track.setDynamics(1, 900 + Math.min(1, track.tick / 320) * 1500);
      },
      playTick(track: Track, tick: number, time: number) {
        const tension = Math.min(1, tick / 256),
          position = tick % 128,
          step = tick & 3,
          cell = TOWER_CELLS[position >> 5];
        playProgression(track, TOWER_CHORDS, tick, time, {
          upperLevel: 0.12 + 0.1 * tension,
          bassLevel: 0.3,
          voiceShares: [0.8, 0.9, 1],
          attack: 1.6,
          release: 2.2,
        });
        if ((position & 31) === 0) playBass(track, time, 29, 12 * playing.tickSeconds, 0.45, { cutoff: 360 });
        playDrum(
          'tile',
          track,
          time,
          step === 0 ? 0.2 : step === 2 ? 0.14 : 0.05,
          step === 0 ? 1.02 : step === 2 ? 0.82 : 1.3,
          {
            pan: step === 2 ? 0.3 : -0.3,
            log: 0,
          },
        );
        if (tick % 16 === 8) playDrum('metal', track, time, 0.05, 0.74, { cutoff: 2600 });
        if (tick >= 64) {
          const i = tick % 5,
            phase = tick % 15;
          playPiano(track, time + humanDelay(0.006), cell[i], (i === 0 ? 0.42 : 0.26) + (phase === 0 ? 0.1 : 0), {
            length: 0.55,
            brightness: 0.6 + tension * 0.6,
            part: 'c',
          });
        }
        if (tick >= 128 && tick % 3 === 0)
          playSample('kal', track, time, cell[((tick / 3) | 0) % 5] + 24, 0.09 + 0.05 * tension, { pan: 0.45 });
        if (tick >= 192) {
          if (tick % 8 === 0) playDrum('taiko', track, time, 0.3, 0.8, { cutoff: 380 });
          if (tick % 8 === 3) playDrum('taiko', track, time, 0.16, 0.8, { cutoff: 300 });
        }
      },
    },
    roof: {
      volume: 0.192,
      balance: [0.6, 0.5, 0.4],
      padCutoff: 1100,
      reverbSend: 0.8,
      delaySend: 0.4,
      ambience: [0.62, 480, 0.2, 0, 900],
      room: 0.9,
      playTick(track: Track, tick: number, time: number) {
        playProgression(track, ROOF_CHORDS, tick, time, {
          upperLevel: 0.17,
          bassLevel: 0.3,
          voiceShares: [1, 0.9, 1],
          attack: 5,
          release: 5,
        });
        const position = tick % 144;
        if (position === 20)
          playGlass(track, time, 60 * playing.tickSeconds, 84, 0.06, { attack: 5, release: 5, to: track.airInput });
        if (position === 88)
          playGlass(track, time, 44 * playing.tickSeconds, 89, 0.05, { attack: 4, release: 5, to: track.airInput });
        if (position === 64) playDrum('taiko', track, time, 0.3, 0.5, { cutoff: 200, to: track.pluckInput });
      },
    },
    boss: {
      volume: 0.187,
      balance: [0.62, 0.62, 0.9],
      padCutoff: 2400,
      reverbSend: 0.3,
      delaySend: 0.2,
      ambience: [0.16, 420, 0.05, 0, 900],
      room: 0.8,
      mix: (track: Track) => {
        track.setDynamics(1, gameMood.boss === 2 ? 3200 : 2300);
      },
      playTick(track: Track, tick: number, time: number) {
        const isSecondPhase = gameMood.boss === 2;
        if (tick < 32) {
          // two bars of drums walking in
          const level = (
            { 0: 1, 12: 0.5, 16: 0.9, 22: 0.6, 26: 0.7, 28: 0.5, 29: 0.4, 30: 0.8, 31: 0.6 } as Record<number, number>
          )[tick];
          if (level) playDrum('taiko', track, time, level, tick > 26 ? 1.12 : 0.86);
          if (tick === 0) {
            playPad(track, time, 30 * playing.tickSeconds, 34, 0.5, { attack: 1.6, release: 0.4 });
            playPad(track, time, 30 * playing.tickSeconds, 41, 0.34, { attack: 2.4, release: 0.4 });
            playPad(track, time + 0.8, 22 * playing.tickSeconds, 57, 0.2, {
              attack: 2,
              release: 0.3,
              to: vowelOf(track),
            });
          }
          if (tick >= 16 && tick % 2 === 0) playDrum('shime', track, time, 0.1 + (tick - 16) * 0.018);
          if (tick === 20) playSwell(track, time, 12 * playing.tickSeconds, 0.7);
          return;
        }
        const position = (tick - 32) & 255,
          bar = position >> 4,
          step = position & 15,
          eighth = step >> 1,
          cycle = (tick - 32) >> 8,
          fill = (bar & 3) === 3,
          [root, turn] = BOSS_ROOTS[bar],
          isAccent = step === 0 || step === 6 || step === 12;
        // drums: taiko in 3+3+2, half-time snare; in the second phase the snare doubles
        if (isAccent) {
          playDrum('taiko', track, time, step ? 0.62 : 0.78, step === 12 ? 1.08 : 0.96);
          pump(track, time, 0.5);
        }
        if (step === 0 && (bar & 7) === 0) {
          playDrum('taiko', track, time, 0.8, 0.55);
          playDrum('snr', track, time, 0.5, 0.5);
        }
        if ((bar & 1 || isSecondPhase) && (step === 3 || step === 9))
          playDrum('tom', track, time, 0.3, step === 3 ? 0.8 : 0.95, { pan: -0.35 });
        if (step === 14 && bar & 1) playDrum('tom', track, time, 0.42, 1.12, { pan: 0.35 });
        if (isSecondPhase ? step === 4 || step === 12 : step === 8) {
          playDrum('snr', track, time, 0.95, 0.92);
          playDrum('tom', track, time, 0.4, 1.3);
        }
        if (fill && step > 11) {
          playDrum('snr', track, time, 0.3 + (step - 12) * 0.13, 1.05);
          playDrum('tom', track, time, 0.3 + (step - 12) * 0.08, 0.7 + (step - 12) * 0.13, {
            pan: (step - 13.5) * 0.3,
          });
        }
        const shimeLevel = [0.5, 0, 0.26, 0.4, 0, 0.24, 0.5, 0, 0.26, 0.4, 0, 0.24, 0.5, 0, 0.34, 0.22][step];
        if (shimeLevel) playDrum('shime', track, time, shimeLevel * 0.8, 1 + (step % 3) * 0.05, { pan: 0.4 });
        playDrum(
          'hat',
          track,
          time,
          (step & 1 ? 0.16 : step & 2 ? 0.42 : 0.24) * (isSecondPhase ? 1.4 : 1),
          step & 1 ? 1.15 : 1,
          {
            pan: -0.2,
            log: 0,
          },
        );
        // bass: driving eighths leaning on 1, 4 and 7, last pair turns to the next chord
        if (!(step & 1))
          playBass(
            track,
            time,
            eighth >= 6 ? turn : eighth === 2 ? root + 12 : eighth === 5 ? root + 7 : root,
            (isAccent ? 1.6 : 1.05) * playing.tickSeconds,
            isAccent ? 1.7 : 1.05,
            {
              saw: 1,
              cutoff: isSecondPhase ? 600 : 460,
            },
          );
        else if (isSecondPhase && step !== 13)
          playBass(track, time, root + 12, 0.7 * playing.tickSeconds, 0.7, { saw: 1, cutoff: 540 });
        const chord = chordAt(BOSS_CHORDS, position),
          isSinging = position < 128 || isSecondPhase || cycle & 1;
        playProgression(track, BOSS_CHORDS, position, time, {
          upperLevel: isSecondPhase ? 0.36 : 0.3,
          bassLevel: 0,
          voiceShares: [1, 0.9, 0.9, 0.7],
          attack: 0.3,
          release: 0.6,
          to: vowelOf(track),
        });
        if (isSinging)
          playLine(BOSS_LEAD, position, (pitch, length) => {
            playLead(track, time, pitch, length * playing.tickSeconds * 0.92, position < 128 ? 0.9 : 0.82);
            if (isSecondPhase) playLead(track, time, pitch + 12, length * playing.tickSeconds * 0.9, 0.3);
          });
        else if (isAccent && bar & 1)
          for (const pitch of chord.slice(2, 5))
            playLead(track, time, pitch, (step === 12 ? 3 : 1.8) * playing.tickSeconds, 0.5); // low brass answers on the threes
        if (isSecondPhase || (position >= 128 && isSinging)) {
          const i = [0, 2, 1, 3, 2, 1][tick % 6];
          if (isSecondPhase || !(tick & 1))
            playSample('kal', track, time, chord[2 + i] + 12, (tick % 3 ? 0.2 : 0.34) * (isSecondPhase ? 1.1 : 0.9), {
              pan: tick & 1 ? -0.3 : 0.3,
            });
        }
        if (position === 244) playSwell(track, time, 12 * playing.tickSeconds, isSecondPhase ? 0.8 : 0.5);
      },
    },
  };
  const playArpeggio = (track: Track, chord: Chord, step: number, bar: number, time: number, level: number) => {
    // broken chord, leaning 3+3+2 one bar and 5+3+5+3 the next
    const i = (
      bar & 1
        ? [0, -1, -1, 2, -1, 4, -1, -1, 3, -1, 5, -1, -1, 4, -1, -1]
        : [1, -1, -1, 3, -1, -1, 4, -1, 2, -1, -1, 5, -1, -1, 6, -1]
    )[step];
    if (i < 0) return;
    const pitches = [
      chord[3],
      chord[4],
      chord[5],
      chord[2] + 12,
      chord[3] + 12,
      chord[4] + 12,
      chord[5] + 12,
      chord[2] + 24,
    ]
      .filter((pitch) => !chord.some((other, j) => j && Math.abs(other - pitch) === 1))
      .sort((first, second) => first - second);
    playSample(
      'kal',
      track,
      time + humanDelay(0.014),
      pitches[Math.min(i, pitches.length - 1)],
      level * (step === 0 ? 1 : step & 1 ? 0.72 : 0.86),
      {
        pan: -0.28,
      },
    );
    if (step > 7 && randomUnit() < 0.06)
      for (let j = 1; j < 4; j++)
        playSample(
          'kal',
          track,
          time + (j * playing.tickSeconds) / 3,
          pitches[Math.min(i, pitches.length - 1)] + (j > 1 ? 12 : 0),
          (level * 0.5) / j,
          {
            pan: j * 0.25,
            damp: 0.05,
          },
        );
  };
  const playPulse = (track: Track, step: number, bar: number, time: number, level: number) => {
    // a brushed two-step at half speed
    const swingDelay = step & 1 ? 0.032 : 0;
    if (step === 0 || step === 10 || (step === 7 && bar % 4 === 3))
      playDrum('taiko', track, time, (step ? 0.2 : 0.27) * level, 0.92, { cutoff: 620 });
    if (step === 4 || step === 12)
      playDrum('brush', track, time + 0.008, 0.3 * level, step === 4 ? 1 : 0.94, { pan: 0.15 });
    if (step === 15 || (step === 9 && bar & 1))
      playDrum('brush', track, time + swingDelay, 0.1 * level, 1.25, { pan: 0.15 });
    const hatLevel = [0, 0, 0.5, 0.2, 0, 0, 0.5, 0.24, 0, 0.2, 0.5, 0, 0, 0.22, 0.5, 0.3][step];
    if (hatLevel) playDrum('hat', track, time + swingDelay, hatLevel * 0.16 * level, 0.9, { pan: -0.3, log: 0 });
  };
  const playSwell = (track: Track, time: number, duration: number, level: number) => {
    const source = createSource('white', 1),
      filter = createFilter('bandpass', 900, 0.8),
      output = createGain(0, track.pluckInput),
      gain = output.gain;
    source.loop = true;
    filter.frequency.setValueAtTime(700, time);
    filter.frequency.exponentialRampToValueAtTime(5200, time + duration);
    gain.setValueAtTime(0.0005, time);
    gain.exponentialRampToValueAtTime(level * 0.22, time + duration - 0.01);
    gain.linearRampToValueAtTime(0, time + duration + 0.04);
    source.connect(filter);
    filter.connect(output);
    schedule(track, source, time, time + duration + 0.1);
  };
  return { TUNES };
};
export type Tracks = ReturnType<typeof createTracks>;
