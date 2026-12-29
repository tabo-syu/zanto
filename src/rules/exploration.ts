// 歩いている場所。地域の名前、初めて来た場所で見せる景色、安全な場所と道のりの記録
import { game } from './game_state';
import { groundAt } from './physics';
import { fightingBoss } from './foes/foes';
import { PLACES, inBox } from '../stage/places';
import { playSequence } from './sequence';
import { saveGame } from './save';
import type { Player } from './player/player';
import type { Region } from '../stage/types';
import type { Point3 } from '../math/vector';

// 今いる部屋を、すぐに決め直す（遠くへ移った時）
export const updateRegion = () => {
  const player = game.player;
  game.region = game.geometry.regionAt(player.x, player.y, player.z + 0.4);
};
// 一度だけ見せる説明のために使う。初めてなら 1 を返して、覚える
export const isFirstTime = (key: string) => {
  if (game.seen[key]) return 0;
  game.seen[key] = 1;
  return 1;
};
const zoneAt = (point: Point3, region: Region | null = game.region) => {
  const named = region && PLACES.regionZone[region.name];
  if (named) return named;
  const found = PLACES.zones.find((zone) => inBox(point, zone[1]));
  return found ? found[0] : 'plaza';
};
export const zoneOf = (point: Point3) => zoneAt(point, game.geometry.regionAt(point.x, point.y, point.z + 0.4));
export const ZONE_NAMES: Record<string, string> = {
  plaza: '塔の下の広場',
  town: '石段の町',
  aqua: '水道橋',
  works: '水車の断崖',
  canyon: '骨の谷',
  cave: '町の底',
  grave: '灯籠の墓場',
  cist: '貯水の間',
  tower: '大灯の塔',
  roof: '塔の頂',
};

// 跳ね橋の壊れた端に立つと、下の霧が分かれる
const watchBridgeEnd = (player: Player) => {
  const split = game.level.split,
    isAtEnd =
      !player.dead &&
      !game.region &&
      !game.flags.plank &&
      player.z > PLACES.bridge.end[2] &&
      player.y > PLACES.bridge.end[0] &&
      player.y < PLACES.bridge.end[1] &&
      player.x > split.minX - 4.5 &&
      player.x < split.maxX + 3.5;
  /* he stands where the bridge breaks off: the mist below him parts */ if (
    isAtEnd &&
    !game.atBridgeEnd &&
    game.time > game.bridgeEndTime
  ) {
    game.sfx('part', split.minX + 2.5, ...PLACES.bridge.sound);
    game.bridgeEndTime = game.time + 20;
  }
  if (isAtEnd) game.bridgeEndTime = Math.max(game.bridgeEndTime, game.time + 6);
  game.atBridgeEnd = isAtEnd;
  if (isAtEnd && game.frame % 7 === 0) {
    const mushrooms = game.level.mushrooms.filter((mushroom) => mushroom.x > split.minX && mushroom.z > -5),
      chosen = mushrooms[((game.frame / 7) | 0) % mushrooms.length];
    game.addParticle(
      chosen.x + Math.sin(game.frame) * 1.1,
      chosen.y + Math.cos(game.frame * 1.7) * 0.8,
      chosen.z + 2.1,
      0,
      0,
      1.6 + Math.sin(game.frame * 0.3) * 0.5,
      3.6,
      1,
      [0x9fb0fa, 0xd8e0ff, 0x7486e0][game.frame % 3],
      { gravity: 0, drag: 0.1, glow: 1, sway: 1.4, floor: 0 },
    );
  }
};

// いまいる場所を調べ、初めて来た場所の名前を出す
const watchZone = (player: Player, dt: number) => {
  const region = game.shownRoom
    ? game.geometry.regionByName[game.shownRoom]
    : player.dead && player.deathCause === 'fall'
      ? game.region
      : game.geometry.regionAt(player.x, player.y, player.z + 0.4);
  if (region && !game.seen['r_' + region.name]) game.seen['r_' + region.name] = 1;
  if (region !== game.region) {
    game.region = region;
  }
  const zone = zoneAt(player);
  if (zone !== game.zone) {
    game.zone = zone;
    game.zoneTime = 0;
  }
  game.zoneTime += dt;
  // whoever falls to his death down the well has not arrived there yet
  const hasArrived = game.zoneTime > 0.5 && !player.dead && !player.air;
  if (!game.seen[zone] && hasArrived && (zone !== 'plaza' || player.x > PLACES.plazaFrom)) {
    game.seen[zone] = 1;
    game.show('zone', { name: ZONE_NAMES[zone], zone });
    game.sfx('zone', player.x, player.y, player.z);
    if (zone === 'plaza' && !game.lampLit) game.hubShot = 2.7;
  }
};

const lookOverHub = (player: Player, dt: number) => {
  // the first step into the hub: one wide look at everything that will open later
  if (game.hubShot > 0 && !game.sequence) {
    game.hubShot -= dt;
    const view = game.view || [0, 0, 20, 12],
      centerY = Math.max(PLACES.hub.y, player.y - player.z + 1.8 - view[3]);
    const isReady =
      game.hubShot > 0 &&
      !player.dead &&
      Math.abs(player.x - PLACES.hub.x) < Math.max(view[2], PLACES.hub.near) &&
      !game.foes.some((foe) => foe.alert && !foe.dead && Math.hypot(foe.x - player.x, foe.y - player.y) < 8);
    game.cameraTarget = isReady ? { ...PLACES.hub, y: centerY } : null;
    if (!isReady) game.hubShot = 0;
  }
};

/** 初めて来た時に、少しの間だけ見せる景色。まわりに敵がいない時を待つ */
const FIRST_VIEWS = [
  // out of the well for the first time: one look down at the boat the journey began with
  { seen: 'boat', ready: () => game.flags.s5, place: PLACES.boat, length: 2.6, from: 0.5, to: 2.1 },
  // the first quiet moment on the terrace: somebody up on the tower is looking at you
  { seen: 'bird', ready: () => !game.flags.bossDead, place: PLACES.bird, length: 2.9, from: 0.3, to: 2.3 },
];
const showFirstViews = (player: Player) => {
  for (const { seen, ready, place, length, from, to } of FIRST_VIEWS) {
    if (game.seen[seen] || !ready() || game.region || game.sequence || player.air || !inBox(player, place.from))
      continue;
    if (game.foes.some((foe) => foe.alert && !foe.dead && Math.hypot(foe.x - player.x, foe.y - player.y) < 9)) continue;
    game.seen[seen] = 1;
    playSequence(
      length,
      (time) => {
        game.cameraTarget = time > from && time < to ? place.look : null;
      },
      () => {
        game.cameraTarget = null;
      },
      { free: 1 },
    );
  }
};

const rememberSafeSpot = (player: Player, dt: number) => {
  // a quiet spot to come back to when the page is closed; written out every few seconds
  const inBossFight = game.bossOn || fightingBoss();
  game.safeTime += dt;
  if (game.safeTime > 0.5) {
    game.safeTime = 0;
    if (
      !player.dead &&
      !player.air &&
      (player.action === 'idle' || player.action === 'run') &&
      !inBossFight &&
      !game.sequence &&
      !game.lock &&
      !(player.drown! > 0)
    ) {
      game.geometry.ground(player.x, player.y, player.z);
      const span = game.geometry.lastSpan;
      if (
        span &&
        !span.dynamic &&
        groundAt(player.x, player.y, player.z, 0.3) > player.z - 0.3 &&
        !game.fires.some((fire) => Math.hypot(fire.x - player.x, fire.y - player.y) < fire.radius + 1)
      )
        game.safe = { x: player.x, y: player.y, z: player.z, dir: +player.dir.toFixed(2) };
    }
    if (player.dead) game.safe = null;
    game.saveTime += 0.5;
    if (game.saveTime > 5 && !player.dead && !inBossFight && !game.sequence) {
      game.saveTime = 0;
      saveGame();
    }
  }
};

const recordPath = (player: Player, dt: number) => {
  // path record for the last picture
  game.pathTime += dt;
  if (game.pathTime > 0.6 && !player.dead) {
    game.pathTime = 0;
    const last = game.path[game.path.length - 1];
    if (!last || Math.hypot(last[0] - player.x, last[1] - player.y) + Math.abs(last[2] - player.z) > 0.8) {
      game.path.push([+player.x.toFixed(1), +player.y.toFixed(1), +player.z.toFixed(1)]);
      if (game.path.length > 2600) game.path = game.path.filter((_, i) => i % 2 || i > 1300);
    }
  }
};

export const stepExploration = (player: Player, dt: number) => {
  watchBridgeEnd(player);
  watchZone(player, dt);
  lookOverHub(player, dt);
  showFirstViews(player);
  rememberSafeSpot(player, dt);
  recordPath(player, dt);
};
