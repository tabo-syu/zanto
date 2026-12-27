// 敵の全体。敵を作る、場に出す、毎回動かす
import { game } from '../game_state';
import { setUpBoss } from './boss';
import { Foe } from './foe';
import type { Player } from '../player/player';
import type { FoeDefinition } from '../../stage/types';

export const makeFoe = (d: FoeDefinition) => {
  const f = new Foe(d);
  if (d.type === 'boss') setUpBoss(f);
  return f;
};
// 体が重ならないように離す
const keepApart = (p: Player, F: Foe[], dt: number) => {
  // keep bodies apart
  for (let i = 0; i < F.length; i++) {
    const a = F[i];
    if (a.dead || a.hidden || a.fly || Math.abs(a.x - p.x) > 24 || Math.abs(a.y - p.y) > 24) continue;
    const q = Math.hypot(p.x - a.x, p.y - a.y),
      m = a.radius + p.radius;
    if (q < m && q > 0.001 && Math.abs(p.z - a.z) < 1.2 && p.action !== 'dash' && !p.dead) {
      const k = (m - q) * 0.5,
        ux = (p.x - a.x) / q,
        uy = (p.y - a.y) / q;
      const big = a.mass > 5;
      if (!game.lock) {
        p.velocityX += ux * k * 20;
        p.velocityY += uy * k * 20;
      }
      if (!big && !a.air) {
        a.velocityX -= ux * k * 14;
        a.velocityY -= uy * k * 14;
      }
    }
    for (let j = i + 1; j < F.length; j++) {
      const b = F[j];
      if (b.dead || b.hidden || b.fly) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      if (dx > 3 || dx < -3 || dy > 3 || dy < -3) continue;
      const d = Math.hypot(dx, dy),
        r = a.radius + b.radius + 0.1;
      if (d < r && d > 0.001 && Math.abs(a.z - b.z) < 1) {
        const k = (r - d) * 9 * dt;
        if (a.mass < 5) {
          a.velocityX -= (dx / d) * k * 8;
          a.velocityY -= (dy / d) * k * 8;
        }
        if (b.mass < 5) {
          b.velocityX += (dx / d) * k * 8;
          b.velocityY += (dy / d) * k * 8;
        }
      }
    }
  }
};

export const stepFoes = (dt: number) => {
  if (game.lock && game.sequence && !game.bossOn) dt = 0; // while a lever shows what it has moved nobody creeps up on the one who pulled it
  const p = game.player,
    F = game.foes;
  game.crowd = F.filter((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 8).length;
  for (const f of F) {
    const far = Math.max(Math.abs(f.x - p.x), Math.abs(f.y - p.y));
    if (far > 30 && !f.alert && f.type !== 'boss') continue;
    f.step(dt);
  }
  keepApart(p, F, dt);
  if (F.some((f) => f.dead && f.deadTime > 1.2))
    game.foes = F.filter((f) => !(f.dead && f.deadTime > 1.2 && f.type !== 'boss'));
};

export const spawnFoes = (first?: number) => {
  game.foes = game.foes.filter((f) => (first ? false : f.keep && !f.dead));
  game.slain = {};
  for (const d of game.level.enemies) {
    if (d.once && game.flags['dead_' + d.id]) continue;
    if (d.after && !game.flags[d.after]) continue;
    game.foes.push(makeFoe(d));
  }
  game.shots = [];
  game.fires = [];
  for (const p of game.props)
    if (p.dead && p.breakable) {
      p.dead = 0;
      p.solid!.dead = 0;
      if (p.node) p.node.blocked = 1;
    }
  for (const b of game.barrels)
    if (b.home) {
      Object.assign(b, {
        x: b.home.x,
        y: b.home.y,
        z: b.home.z,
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
  game.barrels = game.barrels.filter((b) => b.home);
  game.tokens = 0;
};
