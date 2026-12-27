// 遊びの状態を、音に伝える
import { game } from '../../rules/game_state';
import { clamp, clamp01 } from '../../math/numbers';
import { ui } from '../ui/ui_state';
import { Audio } from './audio';

const near = new Set(['ratchet', 'fstep', 'stomp', 'roll', 'step']);
/** 効果音を、主人公から見た向きと遠さに合わせて鳴らす */
export const playSoundAt: typeof game.sfx = (n, x, y = 0, z = 0, mat) => {
  if (x === undefined) {
    Audio.sfx(n, { vol: 1, pan: 0, lp: 0 });
    return;
  }
  const p = game.player,
    dx = x - p.x,
    dy = y - p.y,
    dz = z - p.z,
    d = Math.hypot(dx, dy, dz * 1.25);
  if (d > 26) return;
  const v = 1 / (1 + (d / (near.has(n) ? 4 : 7)) ** 2);
  if (v < 0.05) return;
  const other = Math.abs(dz) > 3.2 ? clamp01((Math.abs(dz) - 3) / 7) : 0;
  Audio.sfx(n, { vol: v, pan: clamp(dx / 11, -0.8, 0.8), lp: Math.max(other * 0.8, d > 9 ? 0.35 : 0), mat });
};
/** 遊びの様子に合わせて、音楽を進める */
export const updateMusic = (dt: number) => {
  const p = game.player,
    L = game.level.lamp,
    dl = Math.hypot(p.x - L.x, p.y - L.y) + Math.abs(p.z) * 1.4;
  let dg = 0;
  for (const f of game.foes)
    if (f.alert && !f.dead && f.state !== 'return' && f.type !== 'boss') {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < 12) dg += f.type === 'golem' || f.type === 'watch' ? 1 : 0.4;
    }
  const f = game.flags,
    b = game.boss;
  let fall = 0;
  for (const w of game.level.falls) {
    if (
      w.void ||
      w.width < 0.3 ||
      (w.gone && !game.fallFlow) ||
      (w.flag && !game.water.filled[3]) ||
      (game.region && game.region.name !== (w.region || 'fallcave'))
    )
      continue;
    const d = Math.hypot(w.x - p.x, w.y - p.y, p.z - clamp(p.z, w.bottomZ, w.topZ));
    fall = Math.max(fall, clamp01(1 - d / 13) * Math.min(1, 0.45 + w.width * 0.4));
  }
  Audio.update(dt, {
    fall: game.flags.fallLook ? 0.75 * game.fallFlow : fall * fall,
    zone: game.zone || 'plaza',
    lamp: game.lampLit ? clamp01(1 - dl / 22) : 0,
    lit: !!game.lampLit,
    cuts: { s1: !!f.s1, s2: !!f.s2, s3: !!f.s3, s4: !!f.s4, s5: !!f.s5 },
    danger: clamp01(dg),
    boss: game.bossOn && b && !b.dead ? (b.secondPhase ? 2 : 1) : 0,
    hp: p.health / p.maxHealth,
    dead: !!game.dead,
    dawn: !!game.dawn,
    title: ui.mode === 'title',
    paused: ui.mode === 'pause' || ui.mode === 'settings' || ui.mode === 'controls' || ui.mode === 'bag',
  });
};
