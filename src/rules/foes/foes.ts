// 敵の全体。敵を作る、場に出す、毎回動かす
import { G } from '../game_state';
import { setUpBoss } from './boss';
import { Foe } from './foe';
import type { Player } from '../player/player';
import type { FoeDef } from '../../stage/types';

export const makeFoe = (d: FoeDef) => {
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
      m = a.r + p.r;
    if (q < m && q > 0.001 && Math.abs(p.z - a.z) < 1.2 && p.act !== 'dash' && !p.dead) {
      const k = (m - q) * 0.5,
        ux = (p.x - a.x) / q,
        uy = (p.y - a.y) / q;
      const big = a.mass > 5;
      if (!G.lock) {
        p.vx += ux * k * 20;
        p.vy += uy * k * 20;
      }
      if (!big && !a.air) {
        a.vx -= ux * k * 14;
        a.vy -= uy * k * 14;
      }
    }
    for (let j = i + 1; j < F.length; j++) {
      const b = F[j];
      if (b.dead || b.hidden || b.fly) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      if (dx > 3 || dx < -3 || dy > 3 || dy < -3) continue;
      const d = Math.hypot(dx, dy),
        r = a.r + b.r + 0.1;
      if (d < r && d > 0.001 && Math.abs(a.z - b.z) < 1) {
        const k = (r - d) * 9 * dt;
        if (a.mass < 5) {
          a.vx -= (dx / d) * k * 8;
          a.vy -= (dy / d) * k * 8;
        }
        if (b.mass < 5) {
          b.vx += (dx / d) * k * 8;
          b.vy += (dy / d) * k * 8;
        }
      }
    }
  }
};

export const stepFoes = (dt: number) => {
  if (G.lock && G.seq && !G.bossOn) dt = 0; // while a lever shows what it has moved nobody creeps up on the one who pulled it
  const p = G.player,
    F = G.foes;
  G.crowd = F.filter((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 8).length;
  for (const f of F) {
    const far = Math.max(Math.abs(f.x - p.x), Math.abs(f.y - p.y));
    if (far > 30 && !f.alert && f.type !== 'boss') continue;
    f.step(dt);
  }
  keepApart(p, F, dt);
  if (F.some((f) => f.dead && f.deadT > 1.2)) G.foes = F.filter((f) => !(f.dead && f.deadT > 1.2 && f.type !== 'boss'));
};

export const spawnFoes = (first?: number) => {
  G.foes = G.foes.filter((f) => (first ? false : f.keep && !f.dead));
  G.slain = {};
  for (const d of G.L.enemies) {
    if (d.once && G.flags['dead_' + d.id]) continue;
    if (d.after && !G.flags[d.after]) continue;
    G.foes.push(makeFoe(d));
  }
  G.shots = [];
  G.fires = [];
  for (const p of G.props)
    if (p.dead && p.brk) {
      p.dead = 0;
      p.solid!.dead = 0;
      if (p.node) p.node.block = 1;
    }
  for (const b of G.barrels)
    if (b.home) {
      Object.assign(b, {
        x: b.home.x,
        y: b.home.y,
        z: b.home.z,
        vx: 0,
        vy: 0,
        vz: 0,
        still: 1,
        burn: 0,
        dead: 0,
        boom: 0,
        mine: 0,
        air: 0,
      });
    }
  G.barrels = G.barrels.filter((b) => b.home);
  G.tokens = 0;
};
