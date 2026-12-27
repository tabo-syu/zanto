// 記録
import { game } from './game_state';
import type { Save } from './types';

/* oxlint-disable id-length -- 記録の項目は、端末に残っている名前なので、変えられない */

export const saveGame = (): Save => {
  const player = game.player,
    { lost } = game;
  const save = {
    v: 3,
    ember: game.ember,
    at:
      game.safe && !player.dead
        ? {
            ...game.safe,
            hp: Math.max(1, Math.round(player.health)),
            drops: player.drops,
            ammo: Math.floor(player.ammo),
            slain: Object.keys(game.slain),
          }
        : null,
    flags: game.flags,
    got: game.items.filter((item) => item.got).map((item) => item.id),
    lv: { hp: player.upgrades.health, st: player.upgrades.stamina, at: player.upgrades.attack },
    loop: game.loop || 0,
    sparks: player.sparks,
    lost: lost && { x: lost.x, y: lost.y, z: lost.z, n: lost.amount, t: lost.age },
    lit: game.lampLit,
    stats: game.stats,
    path: game.path.slice(-2600),
    deaths: game.deaths.slice(-60),
    seen: game.seen,
  };
  game.onSave?.(save);
  return save;
};
// once more from the start, with everything you have become: finds and growth stay, the stage closes again and its people hit harder
export const nextLoopSave = (save: Save): Save => {
  const keep = new Set(
    game.level.items.filter((item) => item.kind !== 'spark' && item.kind !== 'handle').map((item) => item.id),
  );
  return {
    v: 3,
    loop: (save.loop || 0) + 1,
    lv: save.lv,
    got: (save.got || []).filter((id) => keep.has(id)),
    sparks: save.sparks || 0,
    lost: null,
    lit: 0,
    flags: {},
    stats: {},
    seen: { ...save.seen, boat: 0, plaza: 0 },
  };
};
/* oxlint-enable id-length */
