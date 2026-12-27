// ゲームの状態を短い値にまとめて、基準と比べられるようにする。Node.js とページの中の両方で動く。
// 名前を変えるリファクタリングでは、この値は変わらない（項目の名前ではなく、値だけを並べる）
import type { Foe } from '../src/rules/foes/foe';
import type { Boss, Game } from '../src/rules/types';
import type { Obj } from '../src/stage/types';

/** 計算の順で最後の桁が変わることがあるので、小数点以下 6 桁にそろえる */
export const rounded = (value: unknown) =>
  typeof value === 'number' ? Math.round(value * 1e6) / 1e6 || 0 : (value ?? null);

export const HASH_START = 0x811c9dc5;
/** FNV-1a（32 ビット） */
export const hashText = (text: string, hash = HASH_START) => {
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return hash >>> 0;
};
/** バイト列を、4 バイトずつ混ぜる */
export const hashBytes = (buffer: ArrayBufferLike, byteLength: number, hash = HASH_START) => {
  for (const word of new Uint32Array(buffer, 0, byteLength >> 2)) hash = Math.imul(hash ^ word, 0x01000193);
  return hash >>> 0;
};
export const toHex = (hash: number) => hash.toString(16).padStart(8, '0');

const namesOfTrue = (marks: object) =>
  Object.entries(marks)
    .filter(([, value]) => value)
    .map(([name]) => name)
    .sort()
    .join(' ');

const foeValues = (foe: Foe | Boss) => [
  foe.type,
  foe.x,
  foe.y,
  foe.z,
  foe.vx,
  foe.vy,
  foe.dir,
  foe.hp,
  foe.st,
  foe.t,
  foe.alert,
  foe.notice,
  foe.cd,
  foe.guard,
  foe.dead,
  foe.hidden,
  foe.lit,
  foe.side,
  'sub' in foe && foe.sub,
  foe.armor,
  'jump' in foe && foe.jump,
  'ph2' in foe && foe.ph2,
];

const objectValues = (object: Obj) => [
  object.id,
  object.k,
  'z' in object && object.z,
  object.on,
  'mov' in object && object.mov,
  'active' in object && object.active,
  'cd' in object && object.cd,
  'lit' in object && object.lit,
];

/** ルールの状態を 1 つの文字列にする */
export const stateText = (game: Game) => {
  const { player } = game;
  if (!player) return '';
  return JSON.stringify(
    [
      [game.time, game.frame, game.rng.s, game.lock, game.stop, game.slow, game.bossOn, game.lampLit],
      [game.zone, game.region?.name, game.ember, game.loop, game.ended, game.dead?.t],
      [player.x, player.y, player.z, player.vx, player.vy, player.vz, player.dir, player.act, player.at, player.air],
      [player.combo, player.hp, player.st, player.ammo, player.drops, player.dropMax, player.inv, player.stDelay],
      [player.chg, player.buf, player.dead, player.sparks, player.mudT, player.doll, player.mask],
      [player.lv.hp, player.lv.st, player.lv.at],
      [namesOfTrue(player.has), namesOfTrue(game.flags), namesOfTrue(game.seen)],
      game.lost && [game.lost.x, game.lost.y, game.lost.z, game.lost.n],
      game.prompt?.label,
      game.camTo && [game.camTo.x, game.camTo.y, game.camTo.z, game.camTo.k],
      game.foes.map(foeValues),
      game.shots.map((shot) => [
        shot.k,
        shot.x,
        shot.y,
        shot.z,
        shot.vx,
        shot.vy,
        shot.vz,
        shot.t,
        shot.mine,
        shot.fire,
      ]),
      game.fires.map((fire) => [fire.x, fire.y, fire.z, fire.r, fire.t, fire.life, fire.mine]),
      game.flames.map((flame) => [flame.x, flame.y, flame.z, flame.dir, flame.t]),
      game.barrels.map(({ x, y, z, vx, vy, burn, dead, still }) => [x, y, z, vx, vy, burn, dead, still]),
      game.objs.map(objectValues),
      game.waves.map((wave) => [wave.x, wave.y, wave.z, wave.r]),
      game.props.map((prop) => prop.dead),
      game.items.map((item) => (item.got ? 1 : 0)).join(''),
      [...game.water.z, ...game.water.on],
      Object.values(game.stats),
    ],
    (_, value) => rounded(value),
  );
};

/** 基準と違った時に、人が読むための要約 */
export const stateSummary = (game: Game) => {
  const { player, stats } = game;
  const round = (value: number) => Math.round(value * 100) / 100;
  const nearFoes = game.foes.filter((foe) => !foe.dead && Math.hypot(foe.x - player.x, foe.y - player.y) < 8);
  return [
    `${round(player.x)},${round(player.y)},${round(player.z)}`,
    `${player.act} 体力${round(player.hp)} 持久力${round(player.st)} 火の粉${player.sparks}`,
    `${game.zone ?? '-'} 倒した${stats.kills} 倒れた${stats.deaths} 乱数${toHex(game.rng.s >>> 0)}`,
    ...nearFoes.map((foe) => `${foe.type}:${foe.st}@${round(foe.x)},${round(foe.y)}:${round(foe.hp)}`),
  ].join(' ');
};

type OutletName = 'sfx' | 'vib' | 'say' | 'pop' | 'onSave';
/** ルールが外へ知らせたこと（音、振動、せりふなど）を listen へ渡す。あとから口が差し替えられても続く */
export const listenOutlets = (game: Game, names: OutletName[], listen: (text: string) => void) => {
  for (const name of names) {
    let send = game[name] as ((...args: unknown[]) => void) | null;
    const outlet = (...args: unknown[]) => {
      listen(
        name +
          JSON.stringify(args.map((arg) => (typeof arg === 'object' && arg ? Object.keys(arg).length : rounded(arg)))),
      );
      send?.(...args);
    };
    Object.defineProperty(game, name, {
      configurable: true,
      enumerable: true,
      get: () => outlet,
      set: (next: typeof send) => {
        if (next !== outlet) send = next;
      },
    });
  }
};
