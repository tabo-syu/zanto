// 歩いている場所。地域の名前、初めて来た場所で見せる景色、安全な場所と道のりの記録
import { game } from './game_state';
import { groundAt } from './physics';
import { PLACES as PL, inBox } from '../stage/places';
import { playSequence } from './sequence';
import { saveGame } from './save';
import type { Player } from './player/player';
import type { Region } from '../stage/types';
import type { Point3 } from '../math/vector';

// 今いる部屋を、すぐに決め直す（遠くへ移った時）
export const updateRegion = () => {
  const p = game.player;
  game.region = game.geometry.regionAt(p.x, p.y, p.z + 0.4);
};
// 一度だけ見せる説明のために使う。初めてなら 1 を返して、覚える
export const isFirstTime = (k: string) => {
  if (game.seen[k]) return 0;
  game.seen[k] = 1;
  return 1;
};
const zoneAt = (p: Point3, reg: Region | null = game.region) => {
  const z = reg && PL.regionZone[reg.name];
  if (z) return z;
  const found = PL.zones.find((q) => inBox(p, q[1]));
  return found ? found[0] : 'plaza';
};
export const zoneOf = (i: Point3) => zoneAt(i, game.geometry.regionAt(i.x, i.y, i.z + 0.4));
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
const watchBridgeEnd = (p: Player) => {
  const q = game.level.split,
    lip =
      !p.dead &&
      !game.region &&
      !game.flags.plank &&
      p.z > PL.bridge.end[2] &&
      p.y > PL.bridge.end[0] &&
      p.y < PL.bridge.end[1] &&
      p.x > q.minX - 4.5 &&
      p.x < q.maxX + 3.5;
  /* he stands where the bridge breaks off: the mist below him parts */ if (
    lip &&
    !game.atBridgeEnd &&
    game.time > game.bridgeEndTime
  ) {
    game.sfx('part', q.minX + 2.5, ...PL.bridge.sound);
    game.bridgeEndTime = game.time + 20;
  }
  if (lip) game.bridgeEndTime = Math.max(game.bridgeEndTime, game.time + 6);
  game.atBridgeEnd = lip;
  if (lip && game.frame % 7 === 0) {
    const m = game.level.mushrooms.filter((m) => m.x > q.minX && m.z > -5),
      k = m[((game.frame / 7) | 0) % m.length];
    game.addParticle(
      k.x + Math.sin(game.frame) * 1.1,
      k.y + Math.cos(game.frame * 1.7) * 0.8,
      k.z + 2.1,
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
const watchZone = (p: Player, dt: number) => {
  const r = p.dead && p.deathCause === 'fall' ? game.region : game.geometry.regionAt(p.x, p.y, p.z + 0.4);
  if (r && !game.seen['r_' + r.name]) game.seen['r_' + r.name] = 1;
  if (r !== game.region) {
    game.region = r;
  }
  const z = zoneAt(p);
  if (z !== game.zone) {
    game.zone = z;
    game.zoneTime = 0;
  }
  game.zoneTime += dt;
  if (!game.seen[z] && game.zoneTime > 0.5 && !p.dead && (z !== 'plaza' || p.x > PL.plazaFrom)) {
    game.seen[z] = 1;
    game.show('zone', { name: ZONE_NAMES[z], zone: z });
    game.sfx('zone', p.x, p.y, p.z);
    if (z === 'plaza' && !game.lampLit) game.hubShot = 2.7;
  }
};

const lookOverHub = (p: Player, dt: number) => {
  // the first step into the hub: one wide look at everything that will open later
  if (game.hubShot > 0 && !game.sequence) {
    game.hubShot -= dt;
    const v = game.view || [0, 0, 20, 12],
      cy = Math.max(PL.hub.y, p.y - p.z + 1.8 - v[3]);
    const ok =
      game.hubShot > 0 &&
      !p.dead &&
      Math.abs(p.x - PL.hub.x) < Math.max(v[2], PL.hub.near) &&
      !game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 8);
    game.cameraTarget = ok ? { ...PL.hub, y: cy } : null;
    if (!ok) game.hubShot = 0;
  }
};

/** 初めて来た時に、少しの間だけ見せる景色。まわりに敵がいない時を待つ */
const FIRST_VIEWS = [
  // out of the basin for the first time: one look down at the boat the journey began with
  { seen: 'boat', ready: () => game.flags.s5, place: PL.boat, len: 2.6, from: 0.5, to: 2.1 },
  // the first quiet moment on the terrace: somebody up on the tower is looking at you
  { seen: 'bird', ready: () => !game.flags.bossDead, place: PL.bird, len: 2.9, from: 0.3, to: 2.3 },
];
const showFirstViews = (p: Player) => {
  for (const { seen, ready, place, len, from, to } of FIRST_VIEWS) {
    if (game.seen[seen] || !ready() || game.region || game.sequence || p.air || !inBox(p, place.from)) continue;
    if (game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 9)) continue;
    game.seen[seen] = 1;
    playSequence(
      len,
      (t) => {
        game.cameraTarget = t > from && t < to ? place.look : null;
      },
      () => {
        game.cameraTarget = null;
      },
      { free: 1 },
    );
  }
};

const rememberSafeSpot = (p: Player, dt: number) => {
  // a quiet spot to come back to when the page is closed; written out every few seconds
  game.safeTime += dt;
  if (game.safeTime > 0.5) {
    game.safeTime = 0;
    if (
      !p.dead &&
      !p.air &&
      (p.action === 'idle' || p.action === 'run') &&
      !game.bossOn &&
      !game.sequence &&
      !game.lock &&
      !(p.drown! > 0)
    ) {
      game.geometry.ground(p.x, p.y, p.z);
      const g = game.geometry.lastSpan;
      if (
        g &&
        !g.dynamic &&
        groundAt(p.x, p.y, p.z, 0.3) > p.z - 0.3 &&
        !game.fires.some((f) => Math.hypot(f.x - p.x, f.y - p.y) < f.radius + 1)
      )
        game.safe = { x: p.x, y: p.y, z: p.z, dir: +p.dir.toFixed(2) };
    }
    if (p.dead) game.safe = null;
    game.saveTime += 0.5;
    if (game.saveTime > 5 && !p.dead && !game.bossOn && !game.sequence) {
      game.saveTime = 0;
      saveGame();
    }
  }
};

const recordPath = (p: Player, dt: number) => {
  // path record for the last picture
  game.pathTime += dt;
  if (game.pathTime > 0.6 && !p.dead) {
    game.pathTime = 0;
    const q = game.path[game.path.length - 1];
    if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) + Math.abs(q[2] - p.z) > 0.8) {
      game.path.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]);
      if (game.path.length > 2600) game.path = game.path.filter((_, i) => i % 2 || i > 1300);
    }
  }
};

export const stepExploration = (p: Player, dt: number) => {
  watchBridgeEnd(p);
  watchZone(p, dt);
  lookOverHub(p, dt);
  showFirstViews(p);
  rememberSafeSpot(p, dt);
  recordPath(p, dt);
};
