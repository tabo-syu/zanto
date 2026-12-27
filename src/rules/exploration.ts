// 歩いている場所。地域の名前、初めて来た場所で見せる景色、安全な場所と道のりの記録
import { G } from './game_state';
import { groundAt } from './physics';
import { PLACES as PL, inBox } from '../stage/places';
import { playSequence } from './sequence';
import { saveGame } from './save';
import type { Player } from './player/player';
import type { Region } from '../stage/types';
import type { XYZ } from '../math/vector';

// 今いる部屋を、すぐに決め直す（遠くへ移った時）
export const updateRegion = () => {
  const p = G.player;
  G.region = G.geo.regionAt(p.x, p.y, p.z + 0.4);
};
// 一度だけ見せる説明のために使う。初めてなら 1 を返して、覚える
export const isFirstTime = (k: string) => {
  if (G.seen[k]) return 0;
  G.seen[k] = 1;
  return 1;
};
const zoneAt = (p: XYZ, reg: Region | null = G.region) => {
  const z = reg && PL.regionZone[reg.name];
  if (z) return z;
  const found = PL.zones.find((q) => inBox(p, q[1]));
  return found ? found[0] : 'plaza';
};
export const zoneOf = (i: XYZ) => zoneAt(i, G.geo.regionAt(i.x, i.y, i.z + 0.4));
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
  const q = G.L.split,
    lip =
      !p.dead &&
      !G.region &&
      !G.flags.plank &&
      p.z > PL.bridge.end[2] &&
      p.y > PL.bridge.end[0] &&
      p.y < PL.bridge.end[1] &&
      p.x > q.x0 - 4.5 &&
      p.x < q.x1 + 3.5;
  /* he stands where the bridge breaks off: the mist below him parts */ if (lip && !G.lip && G.time > G.lipT) {
    G.sfx('part', q.x0 + 2.5, ...PL.bridge.sound);
    G.lipT = G.time + 20;
  }
  if (lip) G.lipT = Math.max(G.lipT, G.time + 6);
  G.lip = lip;
  if (lip && G.frame % 7 === 0) {
    const m = G.L.mushes.filter((m) => m.x > q.x0 && m.z > -5),
      k = m[((G.frame / 7) | 0) % m.length];
    G.part(
      k.x + Math.sin(G.frame) * 1.1,
      k.y + Math.cos(G.frame * 1.7) * 0.8,
      k.z + 2.1,
      0,
      0,
      1.6 + Math.sin(G.frame * 0.3) * 0.5,
      3.6,
      1,
      [0x9fb0fa, 0xd8e0ff, 0x7486e0][G.frame % 3],
      { g: 0, drag: 0.1, em: 1, sway: 1.4, floor: 0 },
    );
  }
};

// いまいる場所を調べ、初めて来た場所の名前を出す
const watchZone = (p: Player, dt: number) => {
  const r = p.dead && p.why === 'fall' ? G.region : G.geo.regionAt(p.x, p.y, p.z + 0.4);
  if (r && !G.seen['r_' + r.name]) G.seen['r_' + r.name] = 1;
  if (r !== G.region) {
    G.region = r;
  }
  const z = zoneAt(p);
  if (z !== G.zone) {
    G.zone = z;
    G.zoneT = 0;
  }
  G.zoneT += dt;
  if (!G.seen[z] && G.zoneT > 0.5 && !p.dead && (z !== 'plaza' || p.x > PL.plazaFrom)) {
    G.seen[z] = 1;
    G.show('zone', { s: ZONE_NAMES[z], k: z });
    G.sfx('zone', p.x, p.y, p.z);
    if (z === 'plaza' && !G.lampLit) G.hubShot = 2.7;
  }
};

const lookOverHub = (p: Player, dt: number) => {
  // the first step into the hub: one wide look at everything that will open later
  if (G.hubShot > 0 && !G.seq) {
    G.hubShot -= dt;
    const v = G.view || [0, 0, 20, 12],
      cy = Math.max(PL.hub.y, p.y - p.z + 1.8 - v[3]);
    const ok =
      G.hubShot > 0 &&
      !p.dead &&
      Math.abs(p.x - PL.hub.x) < Math.max(v[2], PL.hub.near) &&
      !G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 8);
    G.camTo = ok ? { ...PL.hub, y: cy } : null;
    if (!ok) G.hubShot = 0;
  }
};

/** 初めて来た時に、少しの間だけ見せる景色。まわりに敵がいない時を待つ */
const FIRST_VIEWS = [
  // out of the basin for the first time: one look down at the boat the journey began with
  { seen: 'boat', ready: () => G.flags.s5, place: PL.boat, len: 2.6, from: 0.5, to: 2.1 },
  // the first quiet moment on the terrace: somebody up on the tower is looking at you
  { seen: 'bird', ready: () => !G.flags.bossDead, place: PL.bird, len: 2.9, from: 0.3, to: 2.3 },
];
const showFirstViews = (p: Player) => {
  for (const { seen, ready, place, len, from, to } of FIRST_VIEWS) {
    if (G.seen[seen] || !ready() || G.region || G.seq || p.air || !inBox(p, place.from)) continue;
    if (G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 9)) continue;
    G.seen[seen] = 1;
    playSequence(
      len,
      (t) => {
        G.camTo = t > from && t < to ? place.look : null;
      },
      () => {
        G.camTo = null;
      },
      { free: 1 },
    );
  }
};

const rememberSafeSpot = (p: Player, dt: number) => {
  // a quiet spot to come back to when the page is closed; written out every few seconds
  G.safeT += dt;
  if (G.safeT > 0.5) {
    G.safeT = 0;
    if (
      !p.dead &&
      !p.air &&
      (p.act === 'idle' || p.act === 'run') &&
      !G.bossOn &&
      !G.seq &&
      !G.lock &&
      !(p.drown! > 0)
    ) {
      G.geo.ground(p.x, p.y, p.z);
      const g = G.geo.lastSpan;
      if (
        g &&
        !g.dyn &&
        groundAt(p.x, p.y, p.z, 0.3) > p.z - 0.3 &&
        !G.fires.some((f) => Math.hypot(f.x - p.x, f.y - p.y) < f.r + 1)
      )
        G.safe = { x: p.x, y: p.y, z: p.z, dir: +p.dir.toFixed(2) };
    }
    if (p.dead) G.safe = null;
    G.saveT += 0.5;
    if (G.saveT > 5 && !p.dead && !G.bossOn && !G.seq) {
      G.saveT = 0;
      saveGame();
    }
  }
};

const recordPath = (p: Player, dt: number) => {
  // path record for the last picture
  G.pathT += dt;
  if (G.pathT > 0.6 && !p.dead) {
    G.pathT = 0;
    const q = G.path[G.path.length - 1];
    if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) + Math.abs(q[2] - p.z) > 0.8) {
      G.path.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]);
      if (G.path.length > 2600) G.path = G.path.filter((_, i) => i % 2 || i > 1300);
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
