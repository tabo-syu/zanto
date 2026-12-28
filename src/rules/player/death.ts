// 倒れた時と、立ち上がる時
import { game } from '../game_state';
import { freezeTime, burstParticles } from '../effects';
import { saveGame } from '../save';
import { spawnFoes } from '../foes/foes';
import type { DeathCause } from '../types';
import type { Foe } from '../foes/foe';

export const recordDeath = (why: DeathCause, attacker?: Foe | null) => {
  game.stats.deaths++;
  game.deaths.push([+game.player.x.toFixed(1), +game.player.y.toFixed(1), +game.player.z.toFixed(1)]);
  game.dead = { time: 0, cause: why };
  freezeTime(0.14);
  game.slow = 0.5;
  game.sfx('die', game.player.x, game.player.y, game.player.z);
  game.vib(220);
  burstParticles(game.player.x, game.player.y, game.player.z + 0.7, 30, [0xffc35e, 0xec8a32, 0xfff2bf], {
    speed: 2,
    upSpeed: 4.2,
    life: 1.9,
    gravity: -0.05,
    glow: 1,
    floor: 0,
    sway: 6,
  });
  const player = game.player,
    here = why === 'hit' || why === 'mask',
    spot = here ? [player.x, player.y, player.z] : player.safe;
  if (here && player.air) {
    spot[0] = player.safe[0];
    spot[1] = player.safe[1];
    spot[2] = player.safe[2];
  }
  if (player.sparks > 0) game.lost = { x: spot[0], y: spot[1], z: spot[2], amount: player.sparks, age: 0 };
  player.sparks = 0;
  player.mask = 0;
  game.memory = null;
  if (attacker) game.stats.killer = attacker.type;
  saveGame();
};
export const respawn = () => {
  const player = game.player,
    level = game.level,
    fell = game.dead && !['hit', 'mask'].includes(game.dead.cause);
  player.dead = 0;
  player.drown = 0;
  player.health = player.maxHealth;
  player.stamina = player.maxStamina;
  player.drops = player.dropMax;
  player.ammo = player.ammoMax;
  player.set('idle');
  player.ladder = null;
  player.bufferedButton = null;
  game.slice = null;
  game.sliceUp = 0;
  player.invincible = 0.5;
  if (game.lampLit) player.place(level.lamp.x, level.lamp.y + 1.3, 0, Math.PI / 2);
  else player.place(level.spawn.x, level.spawn.y, level.spawn.z, level.spawn.dir);
  game.dead = null;
  spawnFoes();
  game.bossOn = 0;
  game.boss = null;
  if (!game.flags.bossDead) {
    game.objectById.fog.span.ghost = 0;
  }
  for (const lift of [game.objectById.well, game.objectById.s4]) {
    if (lift.id === 's4' && game.flags.s3 && !game.flags.s4) lift.z = lift.stops[1];
    else if (lift.active)
      lift.z = lift.stops.reduce((nearest, stop) => (Math.abs(nearest) < Math.abs(stop) ? nearest : stop));
    lift.moving = 0;
    lift.rising = 0;
    lift.span.bottom = lift.z - 0.3;
    lift.span.top = lift.z;
  }
  game.lock = 0;
  game.sequence = null;
  game.cameraTarget = null;
  game.shownRoom = null;
  // what dying means is told when it has happened for the first time. Before the lantern is lit nothing is explained
  const lines: string[] = [];
  if (game.lampLit && !game.seen.returned) {
    game.seen.returned = 1;
    lines.push('灯籠に火がある間は 倒れても ここへ帰れる');
  }
  if (game.lampLit && game.lost && !fell && !game.seen.lost) {
    game.seen.lost = 1;
    lines.push('火の粉は 倒れた場所に残っている');
  }
  if (lines.length) game.say(lines.join('\n'), lines.length > 1 ? 6 : 4.5);
  saveGame();
};
