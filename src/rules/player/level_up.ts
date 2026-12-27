// 灯籠での成長
import { game } from '../game_state';
import { PLAYER_CONFIG } from './player_config';
import { burstParticles } from '../effects';
import { saveGame } from '../save';
import type { Growth } from '../types';
import type { Vec2 } from '../../math/vector';

// how many cuts in a row, and how many dodges, a full bar is worth
export const countStaminaActions = (max: number): Vec2 => {
  const config = PLAYER_CONFIG,
    countActions = (costOf: (index: number) => number) => {
      let stamina = max,
        count = 0;
      while (stamina > 0 && count < 40) stamina -= costOf(count++);
      return count;
    };
  return [countActions((index) => config.light[index % 3].cost), countActions(() => config.dashCost)];
};
export const levelUpCost = () => {
  const upgrades = game.player.upgrades,
    total = upgrades.health + upgrades.stamina + upgrades.attack;
  return Math.round((160 + total * 85 + total * total * 13) / 10) * 10;
};
export const levelUp = (growth: Growth) => {
  const cost = levelUpCost(),
    player = game.player;
  if (player.sparks < cost || player.upgrades[growth] >= 12) return false;
  player.sparks -= cost;
  player.upgrades[growth]++;
  player.health = player.maxHealth;
  player.stamina = player.maxStamina;
  game.sfx('level', player.x, player.y, player.z);
  burstParticles(player.x, player.y, player.z + 0.6, 26, [0xffc35e, 0xfff2bf], {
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
