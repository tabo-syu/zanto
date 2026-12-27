// 落ちている物と、町の記憶、落とした火の粉
import { G, rnd } from '../game_state';
import { moveBody } from '../physics';
import { addEffect, addRing, burstParticles, freezeTime } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { saveGame } from '../save';
import { countMemories, ITEM, updateBelongings } from '../player/belongings';
import type { Player } from '../player/player';
import type { Input } from '../types';
import type { Item } from '../../stage/types';

export const gainSparks = (n: number, x: number, y: number, z: number) => {
  G.player.sparks += n;
  G.stats.sparks = (G.stats.sparks || 0) + n;
  const k = Math.min(14, (2 + n / 12) | 0);
  for (let i = 0; i < k; i++)
    addEffect({
      k: 'orb',
      x,
      y,
      z,
      vx: (rnd() - 0.5) * 5,
      vy: (rnd() - 0.5) * 5,
      vz: 2 + rnd() * 3,
      life: 0.55 + rnd() * 0.35,
    });
  G.gainT = 0.5;
};

// touching what is left of a moment: it goes on where it stopped, and leaves a little warmth
const recall = (i: Item, p: Player) => {
  const m = G.memOf(i.id);
  if (!m) return;
  G.memo = { m, o: i, t: 0, end: m.len + 0.6, note: 0, cam: 0 };
  G.flags['rem_' + i.id] = 1;
  gainSparks(120, i.x, i.y, i.z + 0.6);
  G.sfx('kindleS', i.x, i.y, i.z, m.n % 8);
  addRing(i.x, i.y, i.z + 0.05, 5, 0xffc35e, 0.7, 3);
  burstParticles(i.x, i.y, i.z + 0.5, 26, [0xffc35e, 0xfff2bf, 0xec8a32], {
    sp: 2.6,
    up: 3,
    life: 1.1,
    g: -0.04,
    em: 1,
    floor: 0,
  });
  p.set('light');
  p.vx = p.vy = 0;
  G.vib(16);
  G.stats.mem = countMemories()[0];
};

export const stepItem = (p: Player, i: Item) => {
  if (i.got || (i.after && !G.flags[i.after]) || (i.kind === 'mask' && G.memo)) return;
  if (Math.abs(i.z - p.z) < 0.9 && Math.hypot(i.x - p.x, i.y - p.y) < (i.kind === 'mem' ? 1.95 : 1)) {
    if (i.kind === 'mem') {
      if (
        G.seq ||
        G.memo ||
        G.lock ||
        p.air ||
        !['idle', 'run'].includes(p.act) ||
        G.foes.some(
          (f) => f.alert && !f.dead && !f.hidden && Math.hypot(f.x - p.x, f.y - p.y) < 7 && Math.abs(f.z - p.z) < 2,
        )
      )
        return;
      i.got = 1;
      recall(i, p);
      return;
    }
    i.got = 1;
    const d = ITEM[i.kind];
    if (i.kind === 'spark') {
      gainSparks(i.n!, i.x, i.y, i.z + 0.4);
      G.pop(d[0], '+' + i.n, i.kind);
    } else {
      updateBelongings();
      if (i.kind === 'drop') p.drops++;
      p.vx = p.vy = 0;
      if (G.found) G.found(i.kind);
      else G.pop(d[0], d[1].split('\n')[0], i.kind);
    }
    G.sfx(i.kind === 'spark' ? 'item' : 'itemBig', i.x, i.y, i.z);
    burstParticles(
      i.x,
      i.y,
      i.z + 0.4,
      18,
      i.kind === 'spark' ? [0xffc35e, 0xfff2bf] : [0xdcfffb, 0x6ff0ec, 0xffffff],
      {
        sp: 2.4,
        up: 5,
        life: 0.7,
        em: 1,
        g: 0.3,
      },
    );
    freezeTime(0.05);
    saveGame();
  }
};

export const stepMemo = (I: Input, p: Player, dt: number) => {
  // what is being remembered goes on by itself. You may walk about in it, or walk away
  if (G.memo) {
    const M = G.memo;
    M.t += dt;
    if (M.t * 2 > M.note && M.note < 9) G.sfx('memo', M.o.x, M.o.y, M.o.z, M.note++ + M.m.n);
    if (M.t < 0.6 && p.act === 'light') {
      const dx = p.x - M.o.x,
        dy = p.y - M.o.y + 0.01,
        d = Math.hypot(dx, dy);
      if (d < 2.6) {
        p.vx = (dx / d) * 2.4;
        p.vy = (dy / d) * 2.4;
        p.guard = 1;
        moveBody(p, dt);
        p.vx = p.vy = 0;
      }
    }
    /* a step back, to see it */ if (M.t > 0.7 && !M.cam) {
      M.cam = 1;
      G.camTo = { x: M.o.x, y: M.o.y - 0.3, z: M.o.z, k: 0.84 };
    }
    if (M.cam === 1 && (I.mag > 0.3 || M.t > M.end - 0.5)) {
      M.cam = 2;
      G.camTo = null;
    }
    if (p.dead || p.act === 'hurt' || Math.hypot(p.x - M.o.x, p.y - M.o.y) > 12) M.end = Math.min(M.end, M.t + 0.7);
    if (M.t > M.end) {
      if (M.cam === 1) G.camTo = null;
      G.memo = null;
      if (M.o.id === PL.lastMemory.id) {
        burstParticles(...PL.lastMemory.at, 14, [0xff6a9c, 0xffc35e], { sp: 2, up: 3, life: 0.8, em: 1 });
      }
      saveGame();
    }
  }
};

// 落とした火の粉に触れると取り戻す
export const stepLost = (p: Player, dt: number) => {
  if (G.lost) {
    G.lost.t += dt;
    if (!p.dead && Math.abs(G.lost.z - p.z) < 1.2 && Math.hypot(G.lost.x - p.x, G.lost.y - p.y) < 0.9) {
      gainSparks(G.lost.n, G.lost.x, G.lost.y, G.lost.z + 0.4);
      G.pop('火の粉', '取り戻した +' + G.lost.n, 'spark');
      G.sfx('regain', p.x, p.y, p.z);
      G.lost = null;
      saveGame();
    }
  }
};
