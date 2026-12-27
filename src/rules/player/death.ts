// 倒れた時と、立ち上がる時
import { G } from '../game_state';
import { freezeTime, burstParticles } from '../effects';
import { saveGame } from '../save';
import { spawnFoes } from '../foes/foes';
import type { DeathCause } from '../types';
import type { Foe } from '../foes/foe';

export const recordDeath = (why: DeathCause, by?: Foe | null) => {
  G.stats.deaths++;
  G.deaths.push([+G.player.x.toFixed(1), +G.player.y.toFixed(1), +G.player.z.toFixed(1)]);
  G.dead = { t: 0, why };
  freezeTime(0.14);
  G.slow = 0.5;
  G.sfx('die', G.player.x, G.player.y, G.player.z);
  G.vib(220);
  burstParticles(G.player.x, G.player.y, G.player.z + 0.7, 30, [0xffc35e, 0xec8a32, 0xfff2bf], {
    sp: 2,
    up: 4.2,
    life: 1.9,
    g: -0.05,
    em: 1,
    floor: 0,
    sway: 6,
  });
  const p = G.player,
    here = why === 'hit' || why === 'mask',
    w = here ? [p.x, p.y, p.z] : p.safe;
  if (here && p.air) {
    w[0] = p.safe[0];
    w[1] = p.safe[1];
    w[2] = p.safe[2];
  }
  if (p.sparks > 0) G.lost = { x: w[0], y: w[1], z: w[2], n: p.sparks, t: 0 };
  p.sparks = 0;
  p.mask = 0;
  G.memo = null;
  if (by) {
    G.stats.killer = by.type;
    if (by.type === 'golem') G.seen.golem = (G.seen.golem || 0) + 1;
  }
  saveGame();
};
export const respawn = () => {
  const p = G.player,
    l = G.L,
    fell = G.dead && !['hit', 'mask'].includes(G.dead.why),
    sk = fell ? 'lostFell' : 'lost';
  p.dead = 0;
  p.drown = 0;
  p.hp = p.hpMax;
  p.st = p.stMax;
  p.drops = p.dropMax;
  p.ammo = p.ammoMax;
  p.set('idle');
  p.lad = null;
  p.buf = null;
  G.slice = null;
  G.sliceUp = 0;
  p.inv = 0.5;
  if (G.lampLit) p.place(l.lamp.x, l.lamp.y + 1.3, 0, Math.PI / 2);
  else p.place(l.spawn.x, l.spawn.y, l.spawn.z, l.spawn.dir);
  G.dead = null;
  spawnFoes();
  G.bossOn = 0;
  G.boss = null;
  if (!G.flags.bossDead) {
    G.ob.fog.sp.ghost = 0;
  }
  for (const o of [G.ob.well, G.ob.s4]) {
    if (o.id === 's4' && G.flags.s3 && !G.flags.s4) o.z = o.stops[1];
    else if (o.active) o.z = o.stops.reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b));
    o.mov = 0;
    o.rise = 0;
    o.sp.a = o.z - 0.3;
    o.sp.b = o.z;
  }
  G.lock = 0;
  G.seq = null;
  if (G.lost && !G.seen[sk]) {
    G.seen[sk] = 1;
    G.say(fell ? '火の粉は 落ちる前に立っていた所に残っている' : '火の粉は 倒れた場所に残っている', 4.5);
  } else if (G.seen.golem >= 3 && !G.seen.golemTip) {
    G.seen.golemTip = 1;
    G.say('長押しの溜め攻撃なら\n石の体を 崩せる', 5);
  }
  saveGame();
};
