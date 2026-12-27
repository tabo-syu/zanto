// 遊びの状態を、音に伝える
import { G } from '../../rules/game_state';
import { clamp, sat } from '../../math/numbers';
import { UI } from '../ui/ui_state';
import { Audio } from './audio';

const near = new Set(['ratchet', 'fstep', 'stomp', 'roll', 'step']);
/** 効果音を、主人公から見た向きと遠さに合わせて鳴らす */
export const playSoundAt: typeof G.sfx = (n, x, y = 0, z = 0, mat) => {
  if (x === undefined) {
    Audio.sfx(n, { vol: 1, pan: 0, lp: 0 });
    return;
  }
  const p = G.player,
    dx = x - p.x,
    dy = y - p.y,
    dz = z - p.z,
    d = Math.hypot(dx, dy, dz * 1.25);
  if (d > 26) return;
  const v = 1 / (1 + (d / (near.has(n) ? 4 : 7)) ** 2);
  if (v < 0.05) return;
  const other = Math.abs(dz) > 3.2 ? sat((Math.abs(dz) - 3) / 7) : 0;
  Audio.sfx(n, { vol: v, pan: clamp(dx / 11, -0.8, 0.8), lp: Math.max(other * 0.8, d > 9 ? 0.35 : 0), mat });
};
/** 遊びの様子に合わせて、音楽を進める */
export const updateMusic = (dt: number) => {
  const p = G.player,
    L = G.L.lamp,
    dl = Math.hypot(p.x - L.x, p.y - L.y) + Math.abs(p.z) * 1.4;
  let dg = 0;
  for (const f of G.foes)
    if (f.alert && !f.dead && f.st !== 'return' && f.type !== 'boss') {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < 12) dg += f.type === 'golem' || f.type === 'watch' ? 1 : 0.4;
    }
  const f = G.flags,
    b = G.boss;
  let fall = 0;
  for (const w of G.L.falls) {
    if (
      w.void ||
      w.w < 0.3 ||
      (w.gone && !G.fallK) ||
      (w.flag && !G.water.on[3]) ||
      (G.region && G.region.name !== (w.reg || 'fallcave'))
    )
      continue;
    const d = Math.hypot(w.x - p.x, w.y - p.y, p.z - clamp(p.z, w.z1, w.z0));
    fall = Math.max(fall, sat(1 - d / 13) * Math.min(1, 0.45 + w.w * 0.4));
  }
  Audio.update(dt, {
    fall: G.flags.fallLook ? 0.75 * G.fallK : fall * fall,
    zone: G.zone || 'plaza',
    lamp: G.lampLit ? sat(1 - dl / 22) : 0,
    lit: !!G.lampLit,
    cuts: { s1: !!f.s1, s2: !!f.s2, s3: !!f.s3, s4: !!f.s4, s5: !!f.s5 },
    danger: sat(dg),
    boss: G.bossOn && b && !b.dead ? (b.ph2 ? 2 : 1) : 0,
    hp: p.hp / p.hpMax,
    dead: !!G.dead,
    dawn: !!G.dawn,
    title: UI.mode === 'title',
    paused: UI.mode === 'pause' || UI.mode === 'settings' || UI.mode === 'controls' || UI.mode === 'bag',
  });
};
