// 灯籠での成長
import { G } from '../game_state';
import { PC } from './player_config';
import { burstParticles } from '../effects';
import { saveGame } from '../save';
import type { Growth } from '../types';
import type { Vec2 } from '../../math/vector';

// how many cuts in a row, and how many dodges, a full bar is worth
export const countStaminaActions = (max: number): Vec2 => {
  const C = PC,
    n = (f: (k: number) => number) => {
      let s = max,
        k = 0;
      while (s > 0 && k < 40) s -= f(k++);
      return k;
    };
  return [n((k) => C.light[k % 3].c), n(() => C.dashC)];
};
export const levelUpCost = () => {
  const l = G.player.lv,
    n = l.hp + l.st + l.at;
  return Math.round((160 + n * 85 + n * n * 13) / 10) * 10;
};
export const levelUp = (k: Growth) => {
  const c = levelUpCost(),
    p = G.player;
  if (p.sparks < c || p.lv[k] >= 12) return false;
  p.sparks -= c;
  p.lv[k]++;
  p.hp = p.hpMax;
  p.st = p.stMax;
  G.sfx('level', p.x, p.y, p.z);
  burstParticles(p.x, p.y, p.z + 0.6, 26, [0xffc35e, 0xfff2bf], { sp: 3, up: 6, life: 0.9, g: -0.05, em: 1, floor: 0 });
  saveGame();
  return true;
};
