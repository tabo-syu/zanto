// ゲームの状態を短い値にまとめて、基準と比べられるようにする。Node.js とページの中の両方で動く。
// 項目の名前を変えても、この値は変わらない（項目の名前ではなく、値だけを並べる）
import type { Foe } from '../src/rules/foes/foe';
import type { Boss, Button, Game, PlayerAction } from '../src/rules/types';
import type { StageObject } from '../src/stage/types';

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

/** 基準には、剣の一振りを古い名前で記録してある */
export const recordedName = (name: PlayerAction | Button | null) => (name === 'attack' ? 'atk' : name);

const foeValues = (foe: Foe | Boss) => [
  foe.type,
  foe.x,
  foe.y,
  foe.z,
  foe.velocityX,
  foe.velocityY,
  foe.dir,
  foe.health,
  foe.state,
  foe.stateTime,
  foe.alert,
  foe.notice,
  foe.cooldown,
  foe.guard,
  foe.dead,
  foe.hidden,
  foe.lit,
  foe.side,
  'strikeCount' in foe && foe.strikeCount,
  foe.armor,
  'jumpHeight' in foe && foe.jumpHeight,
  'secondPhase' in foe && foe.secondPhase,
];

const objectValues = (object: StageObject) => [
  object.id,
  object.progress,
  'z' in object && object.z,
  object.activated,
  'moving' in object && object.moving,
  'active' in object && object.active,
  'cooldown' in object && object.cooldown,
  'lit' in object && object.lit,
];

/** ルールの状態を 1 つの文字列にする */
export const stateText = (game: Game) => {
  const { player } = game;
  if (!player) return '';
  return JSON.stringify(
    [
      [game.time, game.frame, game.random.state, game.lock, game.stop, game.slow, game.bossOn, game.lampLit],
      [game.zone, game.region?.name, game.ember, game.loop, game.ended, game.dead?.time],
      [
        player.x,
        player.y,
        player.z,
        player.velocityX,
        player.velocityY,
        player.velocityZ,
        player.dir,
        recordedName(player.action),
        player.actionTime,
        player.air,
      ],
      [
        player.combo,
        player.health,
        player.stamina,
        player.ammo,
        player.drops,
        player.dropMax,
        player.invincible,
        player.staminaDelay,
      ],
      [
        player.charge,
        recordedName(player.bufferedButton),
        player.dead,
        player.sparks,
        player.mudTime,
        player.doll,
        player.mask,
      ],
      [player.upgrades.health, player.upgrades.stamina, player.upgrades.attack],
      [namesOfTrue(player.has), namesOfTrue(game.flags), namesOfTrue(game.seen)],
      game.lost && [game.lost.x, game.lost.y, game.lost.z, game.lost.amount],
      game.prompt?.label,
      game.cameraTarget && [game.cameraTarget.x, game.cameraTarget.y, game.cameraTarget.z, game.cameraTarget.zoom],
      game.foes.map(foeValues),
      game.shots.map((shot) => [
        shot.kind,
        shot.x,
        shot.y,
        shot.z,
        shot.velocityX,
        shot.velocityY,
        shot.velocityZ,
        shot.age,
        shot.mine,
        shot.fire,
      ]),
      game.fires.map((fire) => [fire.x, fire.y, fire.z, fire.radius, fire.age, fire.life, fire.mine]),
      game.flames.map((flame) => [flame.x, flame.y, flame.z, flame.dir, flame.age]),
      game.barrels.map(({ x, y, z, velocityX, velocityY, burn, dead, still }) => [
        x,
        y,
        z,
        velocityX,
        velocityY,
        burn,
        dead,
        still,
      ]),
      game.objects.map(objectValues),
      game.waves.map((wave) => [wave.x, wave.y, wave.z, wave.radius]),
      game.props.map((prop) => prop.dead),
      game.items.map((item) => (item.got ? 1 : 0)).join(''),
      [...game.water.z, ...game.water.filled],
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
    `${recordedName(player.action)} 体力${round(player.health)} 持久力${round(player.stamina)} 火の粉${player.sparks}`,
    `${game.zone ?? '-'} 倒した${stats.kills} 倒れた${stats.deaths} 乱数${toHex(game.random.state >>> 0)}`,
    ...nearFoes.map((foe) => `${foe.type}:${foe.state}@${round(foe.x)},${round(foe.y)}:${round(foe.health)}`),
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
