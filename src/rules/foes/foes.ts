// 敵の全体。敵を作る、場に出す、毎回動かす
import { game } from '../game_state';
import { setUpBoss } from './boss';
import { Foe } from './foe';
import { resetOldLanterns } from '../objects/old_lanterns';
import { inBox, PLACES } from '../../stage/places';
import type { Player } from '../player/player';
import type { Point3 } from '../../math/vector';
import type { FoeDefinition } from '../../stage/types';

export const makeFoe = (definition: FoeDefinition) => {
  const foe = new Foe(definition);
  if (definition.type === 'boss') setUpBoss(foe);
  return foe;
};
/** 今戦っているボス。鳥か、墓守。いなければ null */
export const fightingBoss = () => {
  if (game.bossOn && game.boss && !game.boss.dead) return game.boss;
  return game.foes.find((foe) => foe.type === 'sexton' && foe.alert && foe.state !== 'return') ?? null;
};
// 灯籠をかぶって、自分が誰かを忘れた町の人
export const isTownsman = (foe: Foe) => !!foe.kind.husk || foe.type === 'watch';
/** 墓場と、その上の谷や町は、厚い岩で隔てられている。主人公と反対の側にある物は、見えず、動かさなくてよい */
export const isBeyondRock = (point: Point3) =>
  point.z < PLACES.graveRoof
    ? game.player.z > PLACES.river - 0.5 && !inBox(point, PLACES.underGraveMouth)
    : game.player.z < PLACES.graveFloor + 0.5 && !inBox(game.player, PLACES.underGraveMouth);
// 体が重ならないように離す
const keepApart = (player: Player, foes: Foe[], dt: number) => {
  // keep bodies apart
  for (let i = 0; i < foes.length; i++) {
    const foe = foes[i];
    if (foe.dead || foe.hidden || foe.fly || Math.abs(foe.x - player.x) > 24 || Math.abs(foe.y - player.y) > 24)
      continue;
    if (isBeyondRock(foe)) continue;
    const distance = Math.hypot(player.x - foe.x, player.y - foe.y),
      reach = foe.radius + player.radius;
    if (
      distance < reach &&
      distance > 0.001 &&
      Math.abs(player.z - foe.z) < 1.2 &&
      player.action !== 'dash' &&
      !player.dead
    ) {
      const strength = (reach - distance) * 0.5,
        directionX = (player.x - foe.x) / distance,
        directionY = (player.y - foe.y) / distance;
      const big = foe.mass > 5;
      if (!game.lock) {
        player.velocityX += directionX * strength * 20;
        player.velocityY += directionY * strength * 20;
      }
      if (!big && !foe.air) {
        foe.velocityX -= directionX * strength * 14;
        foe.velocityY -= directionY * strength * 14;
      }
    }
    for (let j = i + 1; j < foes.length; j++) {
      const other = foes[j];
      if (other.dead || other.hidden || other.fly) continue;
      const deltaX = other.x - foe.x,
        deltaY = other.y - foe.y;
      if (deltaX > 3 || deltaX < -3 || deltaY > 3 || deltaY < -3) continue;
      const distance = Math.hypot(deltaX, deltaY),
        reach = foe.radius + other.radius + 0.1;
      if (distance < reach && distance > 0.001 && Math.abs(foe.z - other.z) < 1) {
        const strength = (reach - distance) * 9 * dt;
        if (foe.mass < 5) {
          foe.velocityX -= (deltaX / distance) * strength * 8;
          foe.velocityY -= (deltaY / distance) * strength * 8;
        }
        if (other.mass < 5) {
          other.velocityX += (deltaX / distance) * strength * 8;
          other.velocityY += (deltaY / distance) * strength * 8;
        }
      }
    }
  }
};

export const stepFoes = (dt: number) => {
  if (game.lock && game.sequence && !game.bossOn) dt = 0; // while a lever shows what it has moved nobody creeps up on the one who pulled it
  const player = game.player,
    foes = game.foes;
  game.crowd = foes.filter(
    (foe) => foe.alert && !foe.dead && !foe.fly && Math.hypot(foe.x - player.x, foe.y - player.y) < 8,
  ).length;
  for (const foe of foes) {
    const far = Math.max(Math.abs(foe.x - player.x), Math.abs(foe.y - player.y));
    if ((far > 30 || isBeyondRock(foe)) && !foe.alert && foe.type !== 'boss') continue;
    foe.step(dt);
  }
  keepApart(player, foes, dt);
  if (foes.some((foe) => foe.dead && foe.deadTime > 1.2))
    game.foes = foes.filter((foe) => !(foe.dead && foe.deadTime > 1.2 && foe.type !== 'boss'));
};

export const spawnFoes = (first?: number) => {
  game.foes = game.foes.filter((foe) => (first ? false : foe.keep && !foe.dead));
  game.slain = {};
  for (const definition of game.level.enemies) {
    if (definition.once && game.flags['dead_' + definition.id]) continue;
    if (definition.after && !game.flags[definition.after]) continue;
    if (definition.until && game.flags[definition.until]) continue;
    game.foes.push(makeFoe(definition));
  }
  game.shots = [];
  game.fires = [];
  resetOldLanterns();
  for (const prop of game.props)
    if (prop.dead && prop.breakable) {
      prop.dead = 0;
      prop.solid!.dead = 0;
      if (prop.node) prop.node.blocked = 1;
    }
  for (const barrel of game.barrels)
    if (barrel.home) {
      Object.assign(barrel, {
        x: barrel.home.x,
        y: barrel.home.y,
        z: barrel.home.z,
        velocityX: 0,
        velocityY: 0,
        velocityZ: 0,
        still: 1,
        burn: 0,
        dead: 0,
        fuse: 0,
        mine: 0,
        air: 0,
      });
    }
  game.barrels = game.barrels.filter((barrel) => barrel.home);
  game.tokens = 0;
};
