// 倒れた時と、立ち上がる時
import { game } from '../game_state';
import { freezeTime, burstParticles } from '../effects';
import { saveGame } from '../save';
import { spawnFoes } from '../foes/foes';
import type { DeathCause } from '../types';
import type { Foe } from '../foes/foe';

export const recordDeath = (why: DeathCause, by?: Foe | null) => {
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
  const p = game.player,
    here = why === 'hit' || why === 'mask',
    w = here ? [p.x, p.y, p.z] : p.safe;
  if (here && p.air) {
    w[0] = p.safe[0];
    w[1] = p.safe[1];
    w[2] = p.safe[2];
  }
  if (p.sparks > 0) game.lost = { x: w[0], y: w[1], z: w[2], amount: p.sparks, age: 0 };
  p.sparks = 0;
  p.mask = 0;
  game.memory = null;
  if (by) {
    game.stats.killer = by.type;
    if (by.type === 'golem') game.seen.golem = (game.seen.golem || 0) + 1;
  }
  saveGame();
};
export const respawn = () => {
  const p = game.player,
    l = game.level,
    fell = game.dead && !['hit', 'mask'].includes(game.dead.cause),
    sk = fell ? 'lostFell' : 'lost';
  p.dead = 0;
  p.drown = 0;
  p.health = p.maxHealth;
  p.stamina = p.maxStamina;
  p.drops = p.dropMax;
  p.ammo = p.ammoMax;
  p.set('idle');
  p.ladder = null;
  p.bufferedButton = null;
  game.slice = null;
  game.sliceUp = 0;
  p.invincible = 0.5;
  if (game.lampLit) p.place(l.lamp.x, l.lamp.y + 1.3, 0, Math.PI / 2);
  else p.place(l.spawn.x, l.spawn.y, l.spawn.z, l.spawn.dir);
  game.dead = null;
  spawnFoes();
  game.bossOn = 0;
  game.boss = null;
  if (!game.flags.bossDead) {
    game.objectById.fog.span.ghost = 0;
  }
  for (const o of [game.objectById.well, game.objectById.s4]) {
    if (o.id === 's4' && game.flags.s3 && !game.flags.s4) o.z = o.stops[1];
    else if (o.active) o.z = o.stops.reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b));
    o.moving = 0;
    o.rising = 0;
    o.span.bottom = o.z - 0.3;
    o.span.top = o.z;
  }
  game.lock = 0;
  game.sequence = null;
  if (game.lost && !game.seen[sk]) {
    game.seen[sk] = 1;
    game.say(fell ? '火の粉は 落ちる前に立っていた所に残っている' : '火の粉は 倒れた場所に残っている', 4.5);
  } else if (game.seen.golem >= 3 && !game.seen.golemTip) {
    game.seen.golemTip = 1;
    game.say('長押しの溜め攻撃なら\n石の体を 崩せる', 5);
  }
  saveGame();
};
