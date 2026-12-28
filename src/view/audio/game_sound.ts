// 遊びの状態を、音に伝える
import { game } from '../../rules/game_state';
import { clamp, clamp01 } from '../../math/numbers';
import { ui } from '../ui/ui_state';
import { Audio } from './audio';

const NEAR_SOUNDS = new Set(['ratchet', 'fstep', 'stomp', 'roll', 'step']);
/** 効果音を、主人公から見た向きと遠さに合わせて鳴らす */
export const playSoundAt: typeof game.sfx = (name, x, y = 0, z = 0, variant) => {
  if (x === undefined) {
    Audio.sfx(name, { volume: 1, pan: 0, muffle: 0 });
    return;
  }
  const player = game.player,
    offsetX = x - player.x,
    offsetY = y - player.y,
    offsetZ = z - player.z,
    distance = Math.hypot(offsetX, offsetY, offsetZ * 1.25);
  if (distance > 26) return;
  const volume = 1 / (1 + (distance / (NEAR_SOUNDS.has(name) ? 4 : 7)) ** 2);
  if (volume < 0.05) return;
  const other = Math.abs(offsetZ) > 3.2 ? clamp01((Math.abs(offsetZ) - 3) / 7) : 0;
  Audio.sfx(name, {
    volume,
    pan: clamp(offsetX / 11, -0.8, 0.8),
    muffle: Math.max(other * 0.8, distance > 9 ? 0.35 : 0),
    variant,
  });
};
/** 遊びの様子に合わせて、音楽を進める */
export const updateMusic = (dt: number) => {
  const player = game.player,
    lamp = game.level.lamp,
    lampDistance = Math.hypot(player.x - lamp.x, player.y - lamp.y) + Math.abs(player.z) * 1.4;
  let danger = 0;
  for (const foe of game.foes)
    if (foe.alert && !foe.dead && foe.state !== 'return' && foe.type !== 'boss') {
      const distance = Math.hypot(foe.x - player.x, foe.y - player.y);
      if (distance < 12) danger += foe.type === 'golem' || foe.type === 'watch' ? 1 : 0.4;
    }
  const flags = game.flags,
    boss = game.boss;
  let fall = 0;
  for (const waterfall of game.level.falls) {
    if (
      waterfall.void ||
      waterfall.width < 0.3 ||
      (waterfall.gone && !game.fallFlow) ||
      (waterfall.flag && !game.water.filled[3]) ||
      (waterfall.after && !flags[waterfall.after]) ||
      (waterfall.frozen && !game.thaw) ||
      (game.region && game.region.name !== (waterfall.region || 'fallcave'))
    )
      continue;
    const distance = Math.hypot(
      waterfall.x - player.x,
      waterfall.y - player.y,
      player.z - clamp(player.z, waterfall.bottomZ, waterfall.topZ),
    );
    fall = Math.max(fall, clamp01(1 - distance / 13) * Math.min(1, 0.45 + waterfall.width * 0.4));
  }
  Audio.update(dt, {
    fall: game.flags.fallLook ? 0.75 * game.fallFlow : fall * fall,
    zone: game.zone || 'plaza',
    lamp: game.lampLit ? clamp01(1 - lampDistance / 22) : 0,
    lit: !!game.lampLit,
    cuts: { s1: !!flags.s1, s2: !!flags.s2, s3: !!flags.s3, s4: !!flags.s4, s5: !!flags.s5 },
    danger: clamp01(danger),
    boss: game.bossOn && boss && !boss.dead ? (boss.secondPhase ? 2 : 1) : 0,
    health: player.health / player.maxHealth,
    dead: !!game.dead,
    dawn: !!game.dawn,
    title: ui.mode === 'title',
    paused: ui.mode === 'pause' || ui.mode === 'settings' || ui.mode === 'controls' || ui.mode === 'bag',
  });
};
