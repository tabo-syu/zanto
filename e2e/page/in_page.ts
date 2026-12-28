// ページの中で、ゲームより先に動くスクリプト。時計を止めて、テストが進めたぶんだけ画面が動くようにする。
// 何度動かしても同じ結果になるので、1 コマごとの状態と描き方を記録して、基準と比べられる
import { HASH_START, hashBytes, hashText, listenOutlets, rounded, stateText, toHex } from '../digest';

export { hashText, rounded, toHex };

// ---- 時計
let now = 1000;
let frameCallbacks: FrameRequestCallback[] = [];
window.requestAnimationFrame = (callback) => frameCallbacks.push(callback);
performance.now = () => now;
Date.now = () => 1.8e12 + now;

// ---- 記録
const newHashes = () => ({
  /** ゲームの状態 */
  state: HASH_START,
  /** 描画への入力 */
  draw: HASH_START,
  /** 文字とメニューの描画 */
  ui: HASH_START,
  /** 音・せりふなどの出来事 */
  event: HASH_START,
});
let hashes = newHashes();
let recording = false;
/** 1 の間だけ、実際に塗る（塗る処理が全体の時間の大半を占めるため） */
let painting = false;

/** 画面を frames コマ進める */
export const advance = (frames: number, milliseconds = 1000 / 60) => {
  for (let i = 0; i < frames; i++) {
    now += milliseconds;
    const callbacks = frameCallbacks;
    frameCallbacks = [];
    for (const callback of callbacks) callback(now);
    checkReadOnly();
    if (recording) hashes.state = hashText(stateText(zanto.game), hashes.state);
  }
};

const describeArgument = (value: unknown) => {
  if (value instanceof HTMLCanvasElement) return `[${value.width}x${value.height}]`;
  if (typeof value === 'object' && value) return '{}';
  return String(typeof value === 'number' ? Math.round(value * 1e4) / 1e4 : value);
};
// 文字とメニューの描き方を、描画の命令の列として記録する
// oxlint-disable-next-line typescript/unbound-method -- getContext.call で呼ぶ
const getContext = HTMLCanvasElement.prototype.getContext as (type: string, options?: unknown) => RenderingContext;
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
  const context = getContext.call(this, type, options);
  if (this.id !== 'overlay' || type !== '2d') return context;
  const record = (text: string) => {
    if (recording) hashes.ui = hashText(text, hashes.ui);
  };
  const recordingMethods = new Map<string | symbol, unknown>();
  return new Proxy(context, {
    get: (target, name) => {
      const value: unknown = Reflect.get(target, name, target);
      if (typeof value !== 'function') return value;
      if (!recordingMethods.has(name))
        recordingMethods.set(name, (...args: unknown[]) => {
          record(String(name) + args.map(describeArgument).join(','));
          return Reflect.apply(value, target, args) as unknown;
        });
      return recordingMethods.get(name);
    },
    set: (target, name, value) => {
      record(`${String(name)}=${describeArgument(value)}`);
      return Reflect.set(target, name, value, target);
    },
  });
} as typeof HTMLCanvasElement.prototype.getContext;

/** ルールの状態を、項目ごとに 1 つの値にする。game.geometry は除く（地面の高さを調べる計算が、直前の答えを覚えておく場所だから） */
const stateByName = () => {
  const values: Record<string, number> = {};
  for (const [name, item] of Object.entries(zanto.game)) {
    if (name === 'geometry') continue;
    const seen = new Map<object, number>();
    const describe = (value: unknown): string => {
      if (typeof value === 'function') return '';
      if (typeof value !== 'object' || !value) return String(value);
      if (value === zanto.game.geometry) return '';
      if (ArrayBuffer.isView(value)) return value.byteLength < 20_000 ? (value as Uint8Array).join() : '';
      const index = seen.get(value);
      if (index !== undefined) return `#${index}`;
      seen.set(value, seen.size);
      return `{${Object.entries(value)
        .map(([key, child]) => `${key}:${describe(child)}`)
        .join()}}`;
    };
    values[name] = hashText(describe(item));
  }
  return values;
};
/** 描画と画面の表示は、ルールの状態を読むだけのはず。画像を残すコマで、描き始める時と、コマの終わりの状態を比べる */
let stateBeforeDrawing: Record<string, number> | null = null;
const watchDrawingStart = () => {
  // 描画は、最初に経った時間を view.dt へ入れる。その時を描き始めとみなす
  let deltaTime = zanto.view.dt;
  Object.defineProperty(zanto.view, 'dt', {
    get: () => deltaTime,
    set: (value: number) => {
      deltaTime = value;
      if (painting) stateBeforeDrawing ??= stateByName();
    },
  });
};
const checkReadOnly = () => {
  if (!stateBeforeDrawing) return;
  const before = stateBeforeDrawing,
    after = stateByName();
  stateBeforeDrawing = null;
  const changed = Object.keys({ ...before, ...after }).filter((name) => before[name] !== after[name]);
  if (changed.length) console.error(`描画か画面の表示が game を書き換えた: ${changed.join('、')}`);
};

/** 起動が終わったあとに呼ぶ。ここから、1 コマごとに記録する */
export const startRecording = () => {
  zanto.view.noAuto = 1;
  listenOutlets(zanto.game, ['sfx', 'vib', 'say', 'pop', 'onSave'], (text) => {
    hashes.event = hashText(text, hashes.event);
  });
  const { gfx: painter } = zanto.view;
  const render = painter.render.bind(painter);
  painter.render = (frame) => {
    // 項目の名前は記録しない。名前を変えただけの時に、基準と違うことにならないように
    const text = JSON.stringify(frame, (_, value: unknown) => {
      if (ArrayBuffer.isView(value)) return Array.from(value as Float32Array, rounded);
      return typeof value === 'object' && value ? Object.values(value) : rounded(value);
    });
    hashes.draw = hashText(text, hashes.draw);
    for (const { buffer, count, stride } of [painter.sprites, painter.effects])
      hashes.draw = hashBytes(buffer, count * stride, hashes.draw);
    hashes.draw = hashBytes(painter.movingQuads.buffer, Math.min(painter.movingQuads.count, 2048) * 28, hashes.draw);
    // 結末の絵は画面を写し取って作るので、写し取っている間も塗る
    const { ending } = zanto.game,
      isCapturing = !!ending && ending.time > 4.4 && !ending.pictureDone;
    if (painting || isCapturing) render(frame);
  };
  const uploadPuppets = painter.uploadPuppets.bind(painter);
  painter.uploadPuppets = (pixels, rows) => {
    if (rows > 0)
      hashes.draw = hashBytes(pixels.pixels.buffer, pixels.width * Math.min(pixels.height, rows) * 4, hashes.draw);
    uploadPuppets(pixels, rows);
  };
  watchDrawingStart();
  recording = true;
};

/** これまでの記録を取り出して、最初からやり直す */
export const takeRecord = () => {
  const record = {
    mode: zanto.ui.mode,
    state: toHex(hashes.state),
    draw: toHex(hashes.draw),
    ui: toHex(hashes.ui),
    event: toHex(hashes.event),
  };
  hashes = newHashes();
  return record;
};

/** 1 コマ進めて、その画面を PNG（base64）で返す。塗った結果は同じ処理の中でしか読めないので、すぐに写す */
export const takePicture = () => {
  painting = true;
  advance(1);
  painting = false;
  const [stage, ending, letters] = ['world', 'picture', 'overlay'].map(
    (id) => document.getElementById(id) as HTMLCanvasElement,
  );
  const picture = document.createElement('canvas');
  picture.width = stage.width;
  picture.height = stage.height;
  const context = picture.getContext('2d')!;
  context.imageSmoothingEnabled = false;
  context.drawImage(stage, 0, 0);
  if (ending.style.display === 'block') context.drawImage(ending, 0, 0, picture.width, picture.height);
  context.drawImage(letters, 0, 0, picture.width, picture.height);
  return picture.toDataURL('image/png').split(',')[1];
};

export const hashOfArray = (array: ArrayBufferView) => toHex(hashBytes(array.buffer, array.byteLength));

// ---- ゲームパッド
/** connectGamepad を呼ぶと、ゲームからつながって見える */
export const gamepad = {
  connected: true,
  index: 0,
  axes: [0, 0, 0, 0],
  buttons: Array.from({ length: 16 }, () => ({ pressed: false, touched: false, value: 0 })),
  vibrationActuator: null,
};
export const connectGamepad = () => {
  navigator.getGamepads = () => [gamepad as unknown as Gamepad];
};
