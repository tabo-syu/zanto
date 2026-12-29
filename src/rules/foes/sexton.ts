// 墓守。町の灯籠を葬ってきた大男。自分の灯も消え、火を見ると土をかける仕事だけが残った
import { game, random } from '../game_state';
import { addEffect, addRing, burstParticles, freezeTime, shakeScreen } from '../effects';
import { gainSparks } from '../objects/items';
import { burningLanternNear, lightAllGraves } from '../objects/old_lanterns';
import { canSee } from '../paths';
import { addSolid, groundAt } from '../physics';
import { PLACES } from '../../stage/places';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import { BOSS_NAMES, FOE_ATTACKS, FOE_STATS } from './foe_config';
import { SOIL } from './burying';
import type { Attack, Pot } from '../types';
import type { Point3, Vec2 } from '../../math/vector';
import type { Foe } from './foe';

/** 背負子を捨てる体力の割合 */
const UNLOAD_HEALTH = 0.5;
const UNLOAD_SECONDS = 1.5;
const STONE_CHIPS = [0x8c87a4, 0x6b6686, 0xb6b0c6];

/** 背負った石灯籠は 3 つ */
export const takeUpPack = (sexton: Foe) => {
  sexton.packed = 3;
  sexton.unloaded = false;
};
/** 墓守は、自分の部屋から出ない。灯を取り戻した後も残るので、通路に立つと、道をふさいでしまう */
export const stayInRoom = (sexton: Foe) => {
  sexton.y = Math.min(sexton.y, PLACES.sexton.door);
};

const startChasing = (sexton: Foe) => {
  sexton.alert = 1;
  sexton.lostTime = 0;
  sexton.cooldown = 0.5;
  sexton.set('chase');
};
// 部屋に入るか、撃つか、灯籠に火を入れると、土をかけていた手を止めて、こちらを向く。この場面を見るのは 1 回目だけ
export const meetSexton = (sexton: Foe, distance: number) => {
  const player = game.player;
  if (player.dead || game.sequence) return;
  const isNear = distance < PLACES.sexton.sees && game.region?.name === 'keep',
    // 岩の向こうや、追えない通路の奥の主人公には、火がともっていても気づかない
    seesFire =
      distance < FOE_STATS.sexton.sight &&
      !isOutOfReach() &&
      canSee(sexton, player, 1.1) &&
      burningLanternNear(sexton, PLACES.sexton.sees);
  if (!isNear && !seesFire && !sexton.alert) return;
  const face = () => Math.atan2(player.y - sexton.y, player.x - sexton.x);
  if (game.seen.sexton) {
    sexton.dir = face();
    game.show('boss', { name: BOSS_NAMES.sexton, zone: 'grave' });
    game.sfx('sextonWake', sexton.x, sexton.y, sexton.z);
    startChasing(sexton);
    return;
  }
  game.seen.sexton = 1;
  const homeDir = sexton.dir;
  let scoops = 0,
    hasTurned = false;
  sexton.set('bury');
  game.cameraTarget = PLACES.sexton.intro;
  game.shownRoom = 'keep'; // 通路の外から撃った時も、部屋の中を見せる
  playSequence(
    4.2,
    (time) => {
      sexton.stateTime = time;
      if (time < 1.8 && time > scoops * 0.75 + 0.3) {
        scoops++;
        game.sfx('dig', sexton.x, sexton.y, sexton.z);
        burstParticles(sexton.x, sexton.y - 1, sexton.z + 0.5, 18, SOIL, {
          speed: 3,
          upSpeed: 4,
          life: 0.6,
          size: 3,
          dir: homeDir,
          spread: 1,
        });
      }
      if (time > 2.1) {
        sexton.state = 'chase';
        sexton.turn(face(), 2.6, 1 / 60);
      }
      if (time > 2.7) sexton.lit = Math.min(1, sexton.lit + 0.05);
      if (time > 2.7 && !hasTurned) {
        hasTurned = true;
        game.sfx('sextonWake', sexton.x, sexton.y, sexton.z);
        shakeScreen(3, 0.6);
        game.show('boss', { name: BOSS_NAMES.sexton, zone: 'grave' });
      }
    },
    () => {
      game.cameraTarget = null;
      game.shownRoom = null;
      startChasing(sexton);
    },
  );
};

/** 主人公が部屋の外の通路にいて、出口に立つ墓守の鋤が届かない（0.3 は、通路の端に寄った分）。墓守は、灯籠を低く投げるしかない */
export const isOutOfReach = () => game.player.y > PLACES.sexton.door + FOE_ATTACKS.sexton[0].range! - 0.3;

/** 懐。これより近い相手には、ふつうの振り下ろしと横払いが当たらない */
const CLOSE = 1.75;
const pickSextonBlow = (sexton: Foe, distance: number) => {
  const [chop, sweep, , scoop, hurl, retreatChop, thrust] = FOE_ATTACKS.sexton,
    isFar = distance > 5.4 || isOutOfReach(),
    // 雫を飲む相手を、見逃さない
    eagerness = game.player.action === 'heal' ? 1 : 0.03;
  if (sexton.packed && (isFar || (eagerness === 1 && distance > 3.4))) return random() < eagerness ? hurl : null;
  // 背負子を捨てた後か、投げる灯籠がもうない時
  if (!sexton.packed && distance > 3.6 && distance < thrust.range! && !isOutOfReach())
    return random() < eagerness * 1.5 ? thrust : null;
  if (isFar) return null;
  if (distance < CLOSE) return random() < 0.5 ? scoop : retreatChop;
  if (distance < 3.4) return random() < 0.5 ? sweep : chop;
  return distance < 4 ? chop : null;
};
export const chaseSexton = (sexton: Foe, distance: number, sameLevel: boolean, canSeePlayer: boolean, dt: number) => {
  if (dt === 0) return; // 登場の場面では、振り向くだけ
  if (!sexton.unloaded && sexton.health < sexton.maxHealth * UNLOAD_HEALTH) {
    sexton.set('unload');
    game.sfx('sextonWake', sexton.x, sexton.y, sexton.z);
    return;
  }
  const blow = sexton.cooldown <= 0 && sameLevel && canSeePlayer ? pickSextonBlow(sexton, distance) : null;
  if (blow) {
    // 振り上げたまま待つことがある
    if (blow.index === 0 && random() < (sexton.unloaded ? 0.35 : 0.2)) sexton.windupScale = 1.4;
    sexton.chain = 0;
    sexton.begin(blow);
    return;
  }
  const speed = FOE_STATS.sexton.speed * (sexton.unloaded ? 1.4 : 1) * (distance > 6 ? 1.35 : 1);
  if (distance > 1.5 || !sameLevel) sexton.toPlayer(speed, dt, distance);
  else {
    sexton.walk(0, 0, 0, dt);
    sexton.turn(Math.atan2(game.player.y - sexton.y, game.player.x - sexton.x), 7, dt);
  }
};

/** 1 つ目の技の番号 → 続ける技の番号、続けるかを決める秒数、続ける割合（背負子を捨てる前と後）、相手までの距離 */
const FOLLOW_UPS: Record<number, { next: number; after: number; chance: Vec2; far: number }> = {
  0: { next: 3, after: 0.3, chance: [0.55, 0.75], far: 3.2 },
  1: { next: 2, after: 0.14, chance: [0.6, 1], far: 6 },
  2: { next: 0, after: 0.2, chance: [0.3, 0.7], far: 4.6 },
  3: { next: 0, after: 0.25, chance: [0.6, 0.75], far: 4.6 },
  5: { next: 3, after: 0.3, chance: [0.55, 0.75], far: 3.2 },
  6: { next: 2, after: 0.25, chance: [0, 0.6], far: 4.2 },
};
/** 技の後の隙に、次の技を続ける。続けたら true を返す */
export const followUp = (sexton: Foe, distance: number) => {
  const follow = FOLLOW_UPS[sexton.blow.index];
  if (!follow || sexton.stateTime < follow.after || sexton.followUpDecided) return false;
  sexton.followUpDecided = 1;
  if (sexton.chain >= (sexton.unloaded ? 3 : 2) || distance > follow.far) return false;
  if (random() >= follow.chance[sexton.unloaded ? 1 : 0]) return false;
  sexton.chain++;
  // 懐の相手には、退きながら振り下ろす
  sexton.begin(FOE_ATTACKS.sexton[follow.next === 0 && distance < CLOSE ? 5 : follow.next]);
  return true;
};

// 背負子を放り出して、身軽になる
export const unload = (sexton: Foe, dt: number) => {
  const player = game.player;
  sexton.walk(0, 0, 0, dt);
  sexton.turn(Math.atan2(player.y - sexton.y, player.x - sexton.x), 3, dt);
  if (!sexton.unloaded && sexton.stateTime > UNLOAD_SECONDS * 0.55) {
    sexton.unloaded = true;
    const x = sexton.x - Math.cos(sexton.dir) * 1.2,
      y = sexton.y - Math.sin(sexton.dir) * 1.2;
    breakStone(x, y, sexton.z);
    burstParticles(x, y, sexton.z + 0.6, 14, [0x7a5a48, 0x5a4038], { speed: 4, upSpeed: 4, life: 0.8, size: 3 });
    sexton.packed = 0;
  }
  if (sexton.stateTime > UNLOAD_SECONDS) {
    sexton.cooldown = 0;
    sexton.set('chase');
  }
};

const STONE_RADIUS = 1.35;
const breakStone = (x: number, y: number, z: number) => {
  addEffect({ kind: 'impact', x, y, z, radius: STONE_RADIUS, weapon: 'lantern', life: 0.7 });
  burstParticles(x, y, z + 0.2, 20, STONE_CHIPS, { speed: 6, upSpeed: 5, life: 0.7, size: 3 });
  shakeScreen(5, 0.3);
  game.sfx('slam', x, y, z);
};
/** 投げた石灯籠が落ちた。鏡ではね返した物は、墓守に当たる */
export const crashStone = (shot: Pot) => {
  const { x, y, z, attacker } = shot,
    player = game.player,
    reaches = (body: Point3 & { radius: number }) =>
      Math.hypot(body.x - x, body.y - y) < STONE_RADIUS + body.radius &&
      Math.abs(body.z - z) < 1.6 &&
      game.geometry.hasLineOfSight(x, y, z + 0.7, body.x, body.y, body.z + 0.7);
  breakStone(x, y, z);
  if (!shot.mine) {
    if (reaches(player)) player.hurt(shot.damage, Math.atan2(player.y - y, player.x - x), { push: 8, attacker });
    return;
  }
  for (const foe of game.foes)
    if (!foe.dead && !foe.hidden && reaches(foe))
      foe.hurt(shot.damage * 2, Math.atan2(foe.y - y, foe.x - x), { push: 8, heavy: 1, big: 1, kind: 'reflect' });
};
export const hurlLantern = (sexton: Foe, blow: Attack) => {
  const player = game.player,
    flightTime = isOutOfReach() ? 0.55 : 0.95, // 通路の天井は低いので、高く投げると当たって割れる
    startZ = sexton.z + 3,
    targetX = player.x + player.velocityX * 0.35,
    targetY = player.y + player.velocityY * 0.35,
    ground = groundAt(targetX, targetY, player.z + 0.6, 0.3),
    targetZ = ground > PLACES.bottom ? ground : player.z;
  sexton.packed--;
  game.shots.push({
    kind: 'pot',
    stone: 1,
    x: sexton.x,
    y: sexton.y,
    z: startZ,
    velocityX: (targetX - sexton.x) / flightTime,
    velocityY: (targetY - sexton.y) / flightTime,
    velocityZ: (targetZ - startZ + 15 * flightTime * flightTime) / flightTime,
    radius: 0.4,
    life: 3,
    damage: blow.damage,
    attacker: sexton,
    age: 0,
    targetX,
    targetY,
    targetZ,
    flightTime,
  });
  game.sfx('throw', sexton.x, sexton.y, sexton.z);
};

// 火守りの火が、墓守の提灯に移る。墓守は倒れず、自分の灯を取り戻して、その場に残る
export const layToRest = (sexton: Foe) => {
  const resting = game.objectById.sexton;
  sexton.dead = 1;
  sexton.free();
  game.foes = game.foes.filter((foe) => foe !== sexton);
  game.shots = [];
  resting.x = sexton.x;
  resting.y = sexton.y;
  resting.dir = sexton.dir;
  resting.activated = 1;
  addSolid({ x: sexton.x, y: sexton.y, z: sexton.z, radius: 0.7, height: 2.5 });
  resting.freedAt = game.time;
  game.flags.dead_sexton = 1;
  game.stats.kills++;
  game.foes = game.foes.filter((foe) => foe.definition.until !== 'dead_sexton');
  freezeTime(0.2);
  game.slow = 1.2;
  shakeScreen(6, 0.6);
  game.sfx('killBig', sexton.x, sexton.y, sexton.z);
  gainSparks(sexton.gain, sexton.x, sexton.y, sexton.z + 1);
  addRing(sexton.x, sexton.y, sexton.z + 1.6, 3, 0xffc35e, 0.6, 3);
  saveGame();
  lightAllGraves(() => game.pop(sexton.kind.beaten!, '+' + sexton.gain, 'spark'));
};
