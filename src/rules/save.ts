// 記録
import { game } from './game_state';
import type { Save } from './types';

export const saveGame = (): Save => {
  const p = game.player,
    { lost } = game;
  const s = {
    v: 3,
    ember: game.ember,
    at:
      game.safe && !p.dead
        ? {
            ...game.safe,
            hp: Math.max(1, Math.round(p.health)),
            drops: p.drops,
            ammo: Math.floor(p.ammo),
            slain: Object.keys(game.slain),
          }
        : null,
    flags: game.flags,
    got: game.items.filter((i) => i.got).map((i) => i.id),
    lv: { hp: p.upgrades.health, st: p.upgrades.stamina, at: p.upgrades.attack },
    loop: game.loop || 0,
    sparks: p.sparks,
    lost: lost && { x: lost.x, y: lost.y, z: lost.z, n: lost.amount, t: lost.age },
    lit: game.lampLit,
    stats: game.stats,
    path: game.path.slice(-2600),
    deaths: game.deaths.slice(-60),
    seen: game.seen,
  };
  game.onSave?.(s);
  return s;
};
// once more from the start, with everything you have become: finds and growth stay, the stage closes again and its people hit harder
export const nextLoopSave = (s: Save): Save => {
  const keep = new Set(game.level.items.filter((i) => i.kind !== 'spark' && i.kind !== 'handle').map((i) => i.id));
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
