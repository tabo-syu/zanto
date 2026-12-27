// 音のテスト。すべての効果音と、場所ごとの音楽を計算で描き出し、楽譜（鳴らした音の列）と大きさの移り変わりを、基準と比べる
import { expect, inject, test } from 'vitest';
import type { Mood, EffectOptions } from '../../src/view/audio/types';
import { readTextBaseline } from '../baseline';
import { addInPageScript, launchBrowser } from './game_page';

/** 大きさの差をどこまで同じとみなすか（全体の最大に対する割合）。同じ楽譜でも、波形は Chromium の計算の順で少し変わる */
const LEVEL_TOLERANCE = 0.2;
const EFFECT_SECONDS = 1.2;

interface Recital {
  seconds: number;
  /** 遊びの様子の移り変わり。音楽が変わる */
  moods?: { time: number; mood: Partial<Mood> }[];
  effects?: { time: number; name: string; options: EffectOptions }[];
}
interface Sound {
  /** 楽譜を短くまとめた値 */
  notes: string;
  /** 0.1 秒ごとの、左右の大きさ */
  level: number[];
}

const music: Record<string, Recital['moods']> = {
  '音楽 広場': [{ time: 0, mood: { zone: 'plaza', lamp: 1, lit: true } }],
  '音楽 町と危険': [
    { time: 0, mood: { zone: 'town', lamp: 0.3 } },
    { time: 4, mood: { danger: 1, health: 0.2 } },
  ],
  '音楽 洞窟': [{ time: 0, mood: { zone: 'cave', cuts: { s1: true, s5: true } } }],
  '音楽 貯水槽': [{ time: 0, mood: { zone: 'cist' } }],
  '音楽 塔': [{ time: 0, mood: { zone: 'tower', cuts: { s1: true, s2: true, s3: true } } }],
  '音楽 ボス': [
    { time: 0, mood: { zone: 'roof', boss: 1 } },
    { time: 5, mood: { boss: 2 } },
  ],
  '音楽 夜明け': [{ time: 0, mood: { zone: 'roof', dawn: true } }],
  '音楽 倒れた': [
    { time: 0, mood: { zone: 'canyon', fall: 0.8 } },
    { time: 3, mood: { dead: true, health: 0 } },
  ],
  '音楽 題名と一時停止': [
    { time: 0, mood: { title: true } },
    { time: 4, mood: { title: false, zone: 'works', paused: true } },
  ],
};

/** ページの中で動く。ゲームと同じように 1 秒に 30 回ずつ進めながら、音を計算で描き出す */
const renderSound = async ({ seconds, moods, effects = [] }: Recital): Promise<Sound> => {
  const RATE = 48_000;
  const BLOCK = 128;
  const context = new OfflineAudioContext(2, Math.ceil(RATE * seconds), RATE);
  // 効果音だけの時は、音量をそろえる処理を通さない
  const engine = zanto.Audio._build(context, { raw: moods ? undefined : 1, seed: 7 });
  engine.log = [];
  await engine.ready;
  if (engine.fail) throw new Error(engine.fail);
  const mood: Partial<Mood> = {
    zone: 'plaza',
    lamp: 0,
    cuts: {},
    danger: 0,
    boss: 0,
    health: 1,
    dead: false,
    dawn: false,
    title: false,
    paused: false,
  };
  const waitingMoods = [...(moods ?? [])];
  const waitingEffects = [...effects];
  let last = 0;
  const update = (time: number) => {
    while (waitingMoods.length && waitingMoods[0].time <= time + 1e-6) Object.assign(mood, waitingMoods.shift()!.mood);
    if (moods) engine.update(time - last, mood);
    while (waitingEffects.length && waitingEffects[0].time <= time + 1e-6) {
      const { name, options } = waitingEffects.shift()!;
      engine.sfx(name, options);
    }
    last = time;
  };
  update(0);
  // 決まった時刻で計算を止めて、進めてから続ける
  const rendered = await new Promise<AudioBuffer>((resolve, reject) => {
    const scheduleUpdate = (count: number) => {
      const time = (Math.round(((count / 30) * RATE) / BLOCK) * BLOCK) / RATE;
      if (time >= seconds - BLOCK / RATE) return;
      context
        .suspend(time)
        .then(() => {
          update(context.currentTime);
          scheduleUpdate(count + 1);
          return context.resume();
        })
        .catch(reject);
    };
    scheduleUpdate(1);
    context.startRendering().then(resolve, reject);
  });
  const windowSize = RATE / 10;
  const channels = [rendered.getChannelData(0), rendered.getChannelData(1)];
  const level: number[] = [];
  for (let start = 0; start + windowSize <= rendered.length; start += windowSize)
    for (const channel of channels) {
      const power = channel.subarray(start, start + windowSize).reduce((sum, value) => sum + value ** 2, 0);
      level.push(Number(Math.sqrt(power / windowSize).toFixed(4)));
    }
  // 項目の名前は比べない
  const notes = JSON.stringify(
    engine.log.map((note) => Object.values(note)),
    (_, value: unknown) => (typeof value === 'object' ? value : testing.rounded(value)),
  );
  return { notes: testing.toHex(testing.hashText(notes)), level };
};

test('すべての効果音と音楽が、基準と同じ', async () => {
  const browser = await launchBrowser();
  const page = await browser.newPage();
  await addInPageScript(page);
  await page.route('**/sound.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<script src="/dist/zanto.js"></script>' }),
  );
  await page.goto(inject('serverUrl') + '/sound.html');
  const recitals = new Map<string, Recital>(
    Object.entries(music).map(([name, moods]) => [name, { seconds: 9, moods }]),
  );
  const effectNames = await page.evaluate(() => zanto.Audio._names());
  for (let i = 0; i < effectNames.length; i += 8) {
    const names = effectNames.slice(i, i + 8);
    recitals.set(`効果音 ${names.join(' ')}`, {
      seconds: names.length * EFFECT_SECONDS,
      effects: names.map((name, order) => ({
        time: order * EFFECT_SECONDS,
        name,
        options: { volume: 1, pan: (order % 3) / 4 - 0.25, muffle: (order % 2) * 0.3 },
      })),
    });
  }
  const current: Record<string, Sound> = {};
  for (const [name, recital] of recitals) current[name] = await page.evaluate(renderSound, recital);
  await browser.close();

  const lines = Object.entries(current).map(([name, sound]) => ` ${JSON.stringify(name)}: ${JSON.stringify(sound)}`);
  const baseline = JSON.parse(readTextBaseline('sound.json', `{\n${lines.join(',\n')}\n}\n`) ?? '{}') as typeof current;
  const notesOf = (sounds: typeof current) => Object.entries(sounds).map(([name, { notes }]) => `${name}: ${notes}`);
  expect(notesOf(current)).toEqual(notesOf(baseline));
  for (const [name, { level }] of Object.entries(current)) {
    const expected = baseline[name].level;
    const loudest = Math.max(...expected);
    expect(loudest, `${name}: 音が出ている`).toBeGreaterThan(0.001);
    expect(level.length, `${name}: 長さ`).toBe(expected.length);
    for (const [index, value] of level.entries())
      expect(
        Math.abs(value - expected[index]),
        `${name}: ${Math.floor(index / 2) / 10} 秒の大きさ`,
      ).toBeLessThanOrEqual(loudest * LEVEL_TOLERANCE);
  }
});
