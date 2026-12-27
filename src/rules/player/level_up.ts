// 灯籠での成長
import { game } from '../game_state';
import { PLAYER_CONFIG } from './player_config';
import { burstParticles } from '../effects';
import { saveGame } from '../save';
import type { Growth } from '../types';
import type { Vec2 } from '../../math/vector';

// how many cuts in a row, and how many dodges, a full bar is worth
export const countStaminaActions = (max: number): Vec2 => {
  const C = PLAYER_CONFIG,
    n = (f: (k: number) => number) => {
      let s = max,
        k = 0;
      while (s > 0 && k < 40) s -= f(k++);
      return k;
    };
  return [n((k) => C.light[k % 3].cost), n(() => C.dashCost)];
};
export const levelUpCost = () => {
  const l = game.player.upgrades,
    n = l.health + l.stamina + l.attack;
  return Math.round((160 + n * 85 + n * n * 13) / 10) * 10;
};
export const levelUp = (k: Growth) => {
  const c = levelUpCost(),
    p = game.player;
  if (p.sparks < c || p.upgrades[k] >= 12) return false;
  p.sparks -= c;
  p.upgrades[k]++;
  p.health = p.maxHealth;
  p.stamina = p.maxStamina;
  game.sfx('level', p.x, p.y, p.z);
  burstParticles(p.x, p.y, p.z + 0.6, 26, [0xffc35e, 0xfff2bf], {
    speed: 3,
    upSpeed: 6,
    life: 0.9,
    gravity: -0.05,
    glow: 1,
    floor: 0,
  });
  saveGame();
  return true;
};
