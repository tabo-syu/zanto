// 墓の者が、火の入った灯籠へ行って、土をかけて消す。その間は背中を見せる
import { lerp } from '../../math/numbers';
import { game } from '../game_state';
import { groundAt } from '../physics';
import { shakeScreen, burstParticles } from '../effects';
import { isBurning, putOutLantern } from '../objects/old_lanterns';
import { FOE_ATTACKS } from './foe_config';
import type { Foe } from './foe';
import type { Prop } from '../../stage/types';

/** 火に気づく距離 */
const SEEK_RADIUS = 14;
/** 主人公がこれより遠い間は、消しに行かない。来る前に終わってしまうと、誰も見ない */
const WATCHED_RADIUS = 13;
/** 殴られると、この秒数だけ火を忘れて、相手に向かう */
export const GRUDGE_SECONDS = 6;
/** 鋤を 1 回動かす秒数 */
export const SCOOP_SECONDS = 0.75;
/** 墓守は、土をかける間にこれだけ傷を受けると、残りの土を一度にかけて振り向く */
const PATIENCE = 100;
export const SOIL = [0x35274a, 0x4a3859, 0x5f4a68];

// 灯籠の手前に立つ。列の中の灯籠へは、手前からしか近づけない。手前がすぐ壁なら、奥に立つ
export const standingPlace = (foe: Foe, lantern: Prop) => {
  const gap = (lantern.radius ?? 0.3) + foe.radius + 0.3,
    hasRoom = (y: number) => !game.geometry.isSolid(lantern.x, y, lantern.z + 0.2, lantern.z + 1);
  return { x: lantern.x, y: hasRoom(lantern.y + gap + foe.radius) ? lantern.y + gap : lantern.y - gap };
};

/** まっすぐ歩いて行けるか。抜けた床の向こうの火は、見えても消しに行けない */
const canWalkTo = (foe: Foe, lantern: Prop) => {
  const steps = Math.ceil(Math.hypot(lantern.x - foe.x, lantern.y - foe.y) / 0.6);
  for (let step = 1; step < steps; step++) {
    const x = lerp(foe.x, lantern.x, step / steps),
      y = lerp(foe.y, lantern.y, step / steps);
    if (groundAt(x, y, foe.z + 0.6) < foe.z - 0.8) return false;
  }
  return true;
};
const lanternToBury = (foe: Foe) => {
  let nearest: Prop | null = null,
    nearestDistance = SEEK_RADIUS;
  for (const lantern of game.oldLanterns) {
    if (!isBurning(lantern) || lantern.buried || Math.abs(lantern.z - foe.z) > 1.1) continue;
    const distance = Math.hypot(lantern.x - foe.x, lantern.y - foe.y);
    if (
      distance < nearestDistance &&
      !game.foes.some((other) => other !== foe && other.grave === lantern && isBurying(other) && !other.dead) &&
      game.geometry.hasLineOfSight(foe.x, foe.y, foe.z + 1, lantern.x, lantern.y, lantern.z + 1) &&
      canWalkTo(foe, lantern)
    ) {
      nearest = lantern;
      nearestDistance = distance;
    }
  }
  return nearest;
};

/** 火の入った灯籠が見えたら、そちらへ向かい始める。向かい始めたら true を返す */
export const seekLantern = (foe: Foe) => {
  if (!foe.kind.buries || foe.grudge > 0 || !game.oldLanterns.some(isBurning)) return false;
  const player = game.player;
  if (Math.hypot(player.x - foe.x, player.y - foe.y) > WATCHED_RADIUS || Math.abs(player.z - foe.z) > 3) return false;
  const lantern = lanternToBury(foe);
  if (!lantern) return false;
  foe.free();
  foe.grave = lantern;
  foe.buryWounds = 0;
  foe.set('toGrave');
  return true;
};
export const isBurying = (foe: Foe) => foe.state === 'toGrave' || foe.state === 'bury';

export const leaveLantern = (foe: Foe) => {
  foe.grave = null;
  foe.set(foe.alert ? 'chase' : 'return');
};

export const walkToLantern = (foe: Foe, speed: number, dt: number) => {
  const lantern = foe.grave;
  if (!lantern || !isBurning(lantern)) return leaveLantern(foe);
  const place = standingPlace(foe, lantern),
    deltaX = place.x - foe.x,
    deltaY = place.y - foe.y,
    distance = Math.hypot(deltaX, deltaY);
  if (distance < 0.3) return foe.set('bury');
  if (foe.stateTime > 9) {
    // 何かにさえぎられて、たどり着けない
    foe.grudge = GRUDGE_SECONDS;
    return leaveLantern(foe);
  }
  foe.walk(deltaX / distance, deltaY / distance, speed, dt);
  foe.turn(Math.atan2(deltaY, deltaX), 7, dt);
};

export const buryLantern = (foe: Foe, dt: number) => {
  if (dt === 0) return; // 場面を見せている間は、敵の時間が止まる
  const lantern = foe.grave;
  foe.walk(0, 0, 0, dt);
  if (!lantern || !isBurning(lantern)) return leaveLantern(foe);
  const angle = Math.atan2(lantern.y - foe.y, lantern.x - foe.x),
    isLarge = foe.type === 'sexton';
  foe.turn(angle, 9, dt);
  // 鋤を返すたびに、土がかかる
  if (Math.floor(foe.stateTime / SCOOP_SECONDS) > Math.floor((foe.stateTime - dt) / SCOOP_SECONDS)) {
    game.sfx('dig', foe.x, foe.y, foe.z);
    burstParticles(foe.x + Math.cos(angle) * 0.6, foe.y + Math.sin(angle) * 0.6, foe.z + 0.6, isLarge ? 26 : 12, SOIL, {
      speed: isLarge ? 4.5 : 3,
      upSpeed: isLarge ? 5 : 3.6,
      life: 0.6,
      size: isLarge ? 3 : 2,
      dir: angle,
      spread: 0.9,
    });
  }
  const isAngered = isLarge && foe.buryWounds > PATIENCE;
  if (foe.stateTime < foe.kind.buries && !isAngered) return;
  putOutLantern(lantern);
  if (isLarge) {
    lantern.buried = 1;
    shakeScreen(3, 0.3);
  }
  leaveLantern(foe);
  if (isAngered) {
    // すぐ後ろにいる相手へ、鋤に残った土を浴びせる
    foe.dir = Math.atan2(game.player.y - foe.y, game.player.x - foe.x);
    foe.chain = 0;
    foe.begin(FOE_ATTACKS.sexton[3]);
  }
};
