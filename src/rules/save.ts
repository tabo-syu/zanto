// 記録
import { G } from './game_state';
import type { Save } from './types';

export const saveGame = (): Save => {
  const p = G.player;
  const s = {
    v: 3,
    ember: G.ember,
    at:
      G.safe && !p.dead
        ? {
            ...G.safe,
            hp: Math.max(1, Math.round(p.hp)),
            drops: p.drops,
            ammo: Math.floor(p.ammo),
            slain: Object.keys(G.slain),
          }
        : null,
    flags: G.flags,
    got: G.items.filter((i) => i.got).map((i) => i.id),
    lv: p.lv,
    loop: G.loop || 0,
    sparks: p.sparks,
    lost: G.lost,
    lit: G.lampLit,
    stats: G.stats,
    path: G.path.slice(-2600),
    deaths: G.deaths.slice(-60),
    seen: G.seen,
  };
  G.onSave?.(s);
  return s;
};
// once more from the start, with everything you have become: finds and growth stay, the stage closes again and its people hit harder
export const nextLoopSave = (s: Save): Save => {
  const keep = new Set(G.L.items.filter((i) => i.kind !== 'spark' && i.kind !== 'handle').map((i) => i.id));
  return {
    v: 3,
    loop: (s.loop || 0) + 1,
    lv: s.lv,
    got: (s.got || []).filter((i) => keep.has(i)),
    sparks: s.sparks || 0,
    lost: null,
    lit: 0,
    flags: {},
    stats: {},
    seen: { ...s.seen, boat: 0, plaza: 0 },
  };
};
