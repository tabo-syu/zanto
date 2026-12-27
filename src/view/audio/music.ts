// 曲の進行。場所や戦いに合わせて曲を切り替え、少し先の音まで予約する
import type { Track, PadBus, Bus, Engine } from './types';
import { BOSS_TICK, DAWN_TICK, PLACE_TICK, BOSS_FAST_TICK } from './scores';
import { clamp } from '../../math/numbers';
import { randomBetween } from './random';
import type { Mixer } from './mixer';
import type { Instruments } from './instruments';
import type { Tracks } from './tracks';

export const createMusic = (mixer: Mixer, instruments: Instruments, tracks: Tracks) => {
  const {
    context,
    playing,
    createGain,
    musicInput,
    dryInput,
    createFilter,
    musicReverb,
    delayInput,
    createKnob,
    delayLeft,
    delayRight,
    dangerGain,
    gameMood,
    queue,
    soundOf,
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
    engine,
  } = mixer;
  const { live, playPad, playDrum } = instruments;
  const { TUNES } = tracks;

  let currentName = '',
    lit = false,
    tick = 0,
    tickTime = 0;
  // ---- transport: one grid for everything, scheduled .3 s ahead from update(); after a gap it joins the grid again instead of catching up
  const openTrack = (name: string, time: number, tau: number) => {
    const tune = TUNES[name],
      outputs: Track['outputs'] = [createGain(0, musicInput), createGain(0, musicInput), createGain(0, dryInput)],
      pump = createGain(1, outputs[0]),
      padInput = createFilter('lowpass', tune.padCutoff, -1, pump),
      airInput = createGain(1, pump),
      bassInput = createGain(1, outputs[0]),
      pluckInput = createFilter('highpass', 115, -3, outputs[1]),
      drumInput = createGain(1, outputs[2]),
      reverbSend = createGain(tune.reverbSend, musicReverb),
      drumReverbSend = createGain(tune.reverbSend * 0.4, musicReverb),
      delaySend = createGain(tune.delaySend, delayInput);
    outputs[0].connect(reverbSend);
    outputs[1].connect(reverbSend);
    outputs[2].connect(drumReverbSend);
    outputs[1].connect(delaySend);
    const track: Track = {
      name,
      tune,
      tick: 0,
      fresh: true,
      skip: 0,
      sources: [],
      lastNotes: {},
      bassFrequency: 0,
      stopTime: 0,
      end: 0,
      level: 1,
      dynamics: 1,
      cutoff: tune.padCutoff,
      tau,
      fadeUntil: time + 4,
      outputs,
      pump,
      padInput,
      airInput,
      bassInput,
      pluckInput,
      drumInput,
      sends: [reverbSend, drumReverbSend, delaySend],
      outputKnobs: outputs.map((output) => createKnob(output.gain, 0)),
      cutoffKnob: createKnob(padInput.frequency, tune.padCutoff),
      setDynamics: (dynamics, cutoff) => {
        track.dynamics = dynamics;
        track.cutoff = cutoff;
      },
    };
    live.push(track);
    return track;
  };
  const retire = (track: Track, time: number, tau: number, hold: number) => {
    if (track.level || time + hold < track.stopTime) {
      track.level = 0;
      track.tau = tau;
      track.fadeUntil = time + 60;
      track.stopTime = time + hold;
      track.end = time + hold + tau * 6;
    }
  };
  const closeTrack = (track: Track, time: number) => {
    for (const { node, end } of track.sources)
      if (end > time)
        try {
          node.stop(time);
        } catch {
          /* もう止まっている */
        }
    for (const node of [...track.outputs, ...track.sends]) node.disconnect();
    track.sources.length = 0;
  };
  const changeTune = (name: string, time: number) => {
    const previousName = currentName;
    currentName = name;
    const toBoss = name === 'boss',
      fromBoss = previousName === 'boss';
    for (const track of live)
      if (track.name !== name)
        retire(
          track,
          time,
          toBoss ? 0.3 : fromBoss ? 0.35 : name === 'dawn' ? 0.7 : 1.1,
          toBoss || fromBoss || name === 'dawn' || previousName === 'dawn' ? 0 : 2.2,
        );
    const track = live.find((other) => other.name === name && !toBoss);
    if (track) {
      track.level = 1;
      track.stopTime = 0;
      track.end = 0;
      track.tau = 0.8;
      track.fadeUntil = time + 3;
    } else {
      const opened = openTrack(
        name,
        time,
        toBoss ? 0.02 : fromBoss ? 2 : name === 'dawn' ? 0.5 : previousName ? 1 : 0.8,
      );
      if (previousName === 'dusk' && name === 'plaza') opened.tick = 232;
    } // just lit: let the chord bloom before the theme begins
    const tickSeconds = toBoss ? BOSS_TICK : name === 'dawn' ? DAWN_TICK : PLACE_TICK;
    if (toBoss || fromBoss) {
      tick = 0;
      tickTime = time + (toBoss ? 0.05 : 0.4);
    }
    if (tickSeconds !== playing.tickSeconds) {
      playing.tickSeconds = tickSeconds;
      for (const delay of [delayLeft, delayRight]) delay.delayTime.setTargetAtTime(playing.tickSeconds * 3, time, 0.06);
    }
  };
  const dangerBus: PadBus = { name: 'danger', sources: [], padInput: dangerGain, drumInput: dangerGain },
    heartBus: Bus = { name: 'heart', sources: [], drumInput: dryInput };
  let danger = 0,
    dead = false,
    gustTime = 0,
    gust = 1;
  const playDanger = (time: number, step: number, barTicks: number) => {
    // combat: a low pulse in 3+3+2 on the bar of the place it happens in, and a semitone that will not resolve
    const intensity = clamp(danger * 1.15, 0, 1);
    if (step === 0) {
      playPad(dangerBus, time, (barTicks - 1) * playing.tickSeconds, 41, 0.5, { attack: 0.5, release: 0.8 });
      playPad(dangerBus, time, (barTicks - 1) * playing.tickSeconds, 54, 0.13, { attack: 0.9, release: 0.8 });
    }
    const level = (
      {
        0: 0.95,
        3: 0.42,
        6: 0.7,
        8: 0.3,
        11: 0.5,
        12: 0.6,
        14: intensity > 0.6 ? 0.4 : 0,
        16: 0.75,
        19: 0.4,
      } as Record<number, number>
    )[step];
    if (level) playDrum('taiko', dangerBus, time, level * 0.62, step === 0 ? 0.92 : 1.04);
    if (intensity > 0.45) {
      if (step % 2 === 0) playDrum('hat', dangerBus, time, step % 4 === 2 ? 0.16 : 0.08, 0.8, { pan: 0.3, log: 0 });
      if (step === 4 || step === 12 || step === 10) playDrum('tom', dangerBus, time, 0.26, 0.8, { pan: -0.3 });
      if (step === 7 || step === 15) playDrum('shime', dangerBus, time, 0.12, 0.82, { pan: 0.3 });
    }
  };
  const scheduleTicks = (time: number) => {
    if (!tickTime) tickTime = time + 0.06;
    else if (tickTime < time + 0.01) {
      const missed = Math.ceil((time + 0.05 - tickTime) / playing.tickSeconds);
      tickTime += missed * playing.tickSeconds;
      tick += missed;
      if (missed > 10) {
        for (const track of live) retire(track, time, 0.15, 0);
        openTrack(currentName, time, 0.5);
      } else
        for (const track of live) {
          track.tick += missed;
          track.skip = missed;
        }
    }
    for (let i = 0; tickTime < time + 0.3 && i < 16; i++) {
      if (currentName === 'boss' && (tick & 15) === 0)
        playing.tickSeconds = gameMood.boss === 2 ? BOSS_FAST_TICK : BOSS_TICK;
      const here = live.find((track) => track.name === currentName),
        barTicks = (here && here.tune.barTicks) || 16;
      if (currentName !== 'boss' && danger > 0.06)
        playDanger(tickTime, here ? here.tick % barTicks : tick & 15, barTicks);
      for (const track of live)
        if (!track.stopTime || tickTime < track.stopTime) {
          track.tune.playTick(track, track.tick, tickTime);
          track.tick++;
          track.fresh = false;
          track.skip = 0;
        }
      if (gameMood.health < 0.28 && !dead && currentName !== 'title' && (tick & 7) === 0) {
        playDrum('tom', heartBus, tickTime, 0.15, 0.6, { cutoff: 700 });
        playDrum('tom', heartBus, tickTime + 0.17, 0.09, 0.55, { cutoff: 600 });
      }
      tick++;
      tickTime += playing.tickSeconds;
    }
  };
  const update: Engine<unknown>['update'] = (dt, mood) => {
    dt = dt > 0 && dt < 1 ? dt : 0.016;
    const next = queue.shift();
    if (next) soundOf(next);
    if (context.state !== 'running' && !offline) return;
    const time = context.currentTime;
    gameMood.cuts = mood.cuts || {};
    gameMood.shortcutCount = 0;
    for (const isOpen of Object.values(gameMood.cuts)) if (isOpen) gameMood.shortcutCount++;
    gameMood.lamp = clamp(mood.lamp || 0, 0, 1);
    gameMood.danger = clamp(mood.danger || 0, 0, 1);
    gameMood.boss = mood.boss || 0;
    gameMood.health = mood.health ?? 1;
    if (mood.title) lit = false;
    else if (mood.lit !== undefined) lit = !!mood.lit;
    else if (gameMood.lamp > 0.001) lit = true;
    const wanted = mood.title
      ? 'title'
      : mood.dawn
        ? 'dawn'
        : gameMood.boss
          ? 'boss'
          : !mood.zone || !TUNES[mood.zone] || mood.zone === 'plaza'
            ? lit
              ? 'plaza'
              : 'dusk'
            : mood.zone;
    if (wanted !== currentName) changeTune(wanted, time);
    if (!!mood.dead !== dead) {
      dead = !!mood.dead;
      const delayTime = tape.delayTime,
        gain = musicGain.gain;
      gain.cancelScheduledValues(time);
      if (dead) {
        delayTime.setValueAtTime(0.024, time);
        delayTime.linearRampToValueAtTime(0.6, time + 3.2);
        gain.setTargetAtTime(0, time + 0.35, 0.85);
      } else {
        delayTime.cancelScheduledValues(time);
        gain.setTargetAtTime(0, time, 0.025);
        delayTime.setValueAtTime(0.024, time + 0.16);
        gain.setTargetAtTime(1, time + 0.2, 0.6);
        musicGainKnob.value = 1;
      }
    }
    danger +=
      ((dead || currentName === 'boss' || currentName === 'title' || currentName === 'dawn' ? 0 : gameMood.danger) -
        danger) *
      (1 - Math.exp(-dt * (gameMood.danger > danger ? 2.6 : 0.55)));
    if (danger < 0.004) danger = 0;
    dangerKnob.moveTo(danger * 0.2, 0.25);
    if (!dead) musicGainKnob.moveTo(mood.paused ? 0.5 : 1, 0.25);
    musicFilterKnob.moveTo(
      dead ? 170 : mood.paused ? 750 : Math.min(gameMood.health < 0.28 ? 5200 : 15000, 15000 * Math.pow(0.2, danger)),
      dead ? 0.6 : 0.35,
    );
    for (let i = live.length - 1; i >= 0; i--) {
      const track = live[i];
      if (track.end && time > track.end) {
        live.splice(i, 1);
        closeTrack(track, time);
        continue;
      }
      if (track.tune.mix) track.tune.mix(track);
      const tau = time < track.fadeUntil ? track.tau : 0.35;
      for (let j = 0; j < 3; j++)
        track.outputKnobs[j].moveTo(track.level * track.dynamics * track.tune.volume * track.tune.balance[j], tau);
      track.cutoffKnob.moveTo(track.cutoff, 0.5);
    }
    const ambience = TUNES[currentName].ambience;
    if ((gustTime -= dt) <= 0) {
      gustTime = randomBetween(0.8, 2.4);
      gust = randomBetween(0.55, 1.05);
      windFrequencyKnob.moveTo(ambience[1] * randomBetween(0.78, 1.3), 0.9);
      whistleFrequencyKnob.moveTo(ambience[1] * randomBetween(2.1, 3.2), 1.1);
    }
    windKnob.moveTo(ambience[0] * gust, 1.1);
    whistleKnob.moveTo(ambience[2] * (gust * 1.6 - 0.7), 1);
    if (ambience[3] >= 0) {
      const waterfall = (mood.fall || 0) * 0.1;
      waterKnob.moveTo(Math.max(ambience[3], waterfall), 0.7);
      waterFrequencyKnob.moveTo(waterfall > ambience[3] ? 1150 : ambience[4], 0.7);
    } else waterKnob.value = -1;
    roomKnob.moveTo(TUNES[currentName].room, 0.8);
    if (playing.warm || engine.fail) scheduleTicks(time);
    if ((tick & 31) === 0)
      for (const bus of [...live, dangerBus, heartBus]) {
        const sources = bus.sources;
        let j = 0;
        for (const source of sources) if (source.end > time) sources[j++] = source;
        sources.length = j;
      }
  };
  return { update, live };
};
