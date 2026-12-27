// 遊んでいる間に出ている表示。命、持久力、持ち物、敵とボスの体力
import { clamp, clamp01, damp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLAYER_CONFIG } from '../../rules/player/player_config';
import { view } from '../scene/view_state';
import { toScreen } from '../scene/camera';
import { rect, context, pic, text } from './canvas';
import { UI } from './ui_state';
import type { Player } from '../../rules/player/player';

const hudLife = (p: Player, x: number, y: number, hm: number, W: number, k: number) => {
  // hp: a wick that burns down
  rect(x + 11, y - 1, W + 2, 9, '#120d20');
  rect(x + 12, y, W, 7, '#33264a');
  rect(x + 12, y, W * clamp(UI.hpGhost / hm, 0, 1), 7, '#ff3a74');
  const w = Math.max(p.health > 0 ? 1 : 0, Math.round(W * k));
  const low = k < 0.28;
  const mk = p.mask;
  rect(x + 12, y, w, 7, mk ? '#c8326e' : low && (UI.t * 5) & 1 ? '#ff7a5a' : '#f39a45');
  rect(x + 12, y, w, 2, mk ? '#ff8ab0' : '#ffd58a');
  rect(x + 12, y + 6, w, 1, mk ? '#7a1846' : '#b8602e');
  if (w > 1) {
    rect(x + 11 + w, y, 1, 7, '#fff6da');
  }
  const le = p.edge;
  if (le && le.loss > 0) {
    const l = Math.min(w, Math.max(2, Math.round((W * le.loss) / hm)));
    if ((UI.t * 7) & 1) rect(x + 12 + w - l, y, l, 7, '#ff3a74');
    else {
      rect(x + 12 + w - l, y, l, 7, '#6a1f48');
      rect(x + 12 + w - l, y + 3, l, 1, '#f39a45');
    }
  } // while you lean over an edge: what the drop would cost. Only then, or it looks as if you were losing life
  // little lantern
  rect(x + 1, y - 2, 8, 1, '#8c87a4');
  rect(x + 2, y - 3, 6, 1, '#6b6686');
  rect(x + 1, y - 1, 8, 9, '#120d20');
  rect(x + 2, y - 1, 6, 9, low ? '#8a4030' : '#ec8a32');
  rect(x + 3, y + 1, 4, 5, low ? '#c0603a' : '#ffe2a0');
  rect(x + 1, y + 8, 8, 1, '#8c87a4');
};

const hudBreath = (p: Player, a0: number, x: number, y: number, dt: number) => {
  const S = Math.round(66 + (p.maxStamina - 100) * 0.66);
  rect(x + 11, y + 9, S + 2, 5, '#120d20');
  rect(x + 12, y + 10, S, 3, '#24304a');
  const sk = clamp(p.stamina / p.maxStamina, 0, 1);
  rect(x + 12, y + 10, S * sk, 3, p.stamina <= 0 ? '#b04a5a' : '#58c0a8');
  rect(x + 12, y + 10, S * sk, 1, '#b6e6b9');
  for (let q = PLAYER_CONFIG.dashCost; q < p.maxStamina - 4; q += PLAYER_CONFIG.dashCost)
    rect(x + 12 + Math.round((S * q) / p.maxStamina), y + 10, 1, 3, '#120d20');
  if (UI.noSt > 0) {
    UI.noSt -= dt;
    context.globalAlpha = a0 * clamp01(UI.noSt * 5);
    rect(x + 11, y + 9, S + 2, 5, '#fff6da');
    context.globalAlpha = a0;
  }
};

const hudBag = (p: Player, a0: number, x: number, y: number) => {
  for (let i = 0; i < p.dropMax; i++) {
    const q = x + 12 + i * 9;
    if (i < p.drops) pic('drop', q, y + 17, '#f39a45', '#fff2bf');
    else {
      context.globalAlpha = a0 * 0.55;
      pic('drop', q, y + 17, '#4a3e62', '#5c5078');
      context.globalAlpha = a0;
    }
  }
  const ax = x + 14 + p.dropMax * 9 + 3;
  for (let i = 0; i < p.ammoMax; i++) {
    const f = clamp(p.ammo - i, 0, 1);
    rect(ax + i * 5 - 1, y + 17, 4, 9, '#120d20');
    rect(ax + i * 5, y + 18, 2, 7, '#33264a');
    if (f > 0) rect(ax + i * 5, y + 18 + 7 * (1 - f), 2, 7 * f, f >= 1 ? '#ffe6a8' : '#8a7a8a');
  }
  const bx = ax + p.ammoMax * 5 + 5;
  if (p.has.handle && !game.flags.drain) pic('handle', bx, y + 17, '#e08a76', '#6ff0ec');
  // sparks
  UI.sp =
    UI.sp === undefined
      ? p.sparks
      : UI.sp +
        clamp(
          p.sparks - UI.sp,
          -Math.max(1, Math.abs(p.sparks - UI.sp) * 0.12),
          Math.max(1, Math.abs(p.sparks - UI.sp) * 0.12),
        );
  const st = String(Math.round(UI.sp)),
    sw = text(st, UI.w - 10, 6, game.gainTime > 0 ? '#fff2bf' : '#f6cf9a', { al: 'r' });
  pic('spark', UI.w - 20 - sw, 11, '#ffb84e');
};

const foeBars = () => {
  // enemies' health, floating near them
  for (const b of view.bars) {
    const [u, v] = toScreen(b.x, b.y, b.z);
    const X = Math.round(u * UI.w),
      Y = Math.round(v * UI.h),
      q = b.w;
    rect(X - q / 2 - 1, Y - 1, q + 2, 4, '#120d20');
    rect(X - q / 2, Y, q, 2, '#4a2040');
    rect(X - q / 2, Y, Math.ceil(q * b.k), 2, '#ff4a7e');
  }
};

const breathAtFeet = (p: Player, a0: number, dt: number) => {
  const q = p.stamina < PLAYER_CONFIG.dashCost && !p.dead && !game.lock ? 1 : 0;
  UI.br = damp(UI.br, q, q ? 20 : 8, dt);
  if (UI.br > 0.05) {
    const [u, v] = toScreen(p.x, p.y, p.z),
      X = Math.round(u * UI.w),
      Y = Math.round(v * UI.h) + 4;
    context.globalAlpha = a0 * UI.br;
    rect(X - 8, Y, 17, 4, '#120d20');
    rect(X - 7, Y + 1, 15, 2, p.stamina <= 0 ? '#7a3048' : '#24304a');
    rect(X - 7, Y + 1, 15 * clamp(p.stamina / PLAYER_CONFIG.dashCost, 0, 1), 2, '#58c0a8');
    context.globalAlpha = 1;
  }
};

const wayToLost = () => {
  // the sparks you dropped: when they are out of the picture, an ember on its edge shows the direction
  if (game.lost && !game.dead) {
    const l = game.lost,
      [u, v] = toScreen(l.x, l.y, l.z + 0.6),
      m = 0.035;
    if (u < 0 || u > 1 || v < 0 || v > 1) {
      const dx = u - 0.5,
        dy = v - 0.5,
        k = (0.5 - m) / Math.max(Math.abs(dx), Math.abs(dy));
      const X = Math.round((0.5 + dx * k) * UI.w),
        Y = Math.round((0.5 + dy * k) * UI.h),
        b = Math.sin(UI.t * 5) > 0.2 ? 1 : 0;
      context.globalAlpha = 0.62 + 0.3 * Math.sin(UI.t * 3.1);
      for (let i = -3; i < 4; i++) rect(X + i, Y - (3 - Math.abs(i)), 1, 7 - 2 * Math.abs(i), '#e8862e');
      rect(X - 1, Y - 1, 3, 3, '#ffd58a');
      rect(X, Y - 4 - b, 1, 2, '#ffc35e');
      context.globalAlpha = 1;
    }
  }
};

const edgeArrow = () => {
  const e = view.edgeUI;
  if (e && (e.k > 0.04 || e.look)) {
    context.globalAlpha = e.look ? 0.72 : 1;
    const [u, v] = toScreen(e.x, e.y, e.z);
    const X = Math.round(u * UI.w),
      Y = Math.round(v * UI.h),
      col = `rgb(${e.c.join()})`;
    if (!e.look) {
      rect(X - 6, Y + 7, 13, 3, '#120d20');
      rect(X - 5, Y + 8, 11 * e.k, 1, col);
      if (e.loss > 0 && !e.dead) text('-' + e.loss, X + 9, Y - 9, col);
    }
    if (e.dead)
      for (let i = -3; i < 4; i++) {
        rect(X + i, Y + 1 + i, 2, 1, col);
        rect(X + i, Y + 1 - i, 2, 1, col);
      }
    else {
      rect(X - 1, Y - 1, 3, 4, col);
      rect(X - 3, Y + 2, 7, 1, col);
      rect(X - 2, Y + 3, 5, 1, col);
      rect(X, Y + 4, 1, 1, col);
    }
    context.globalAlpha = 1;
  }
};

const bossBar = (dt: number) => {
  // boss
  const b = game.boss;
  if (b && game.bossOn && !b.dead) {
    UI.bh = UI.bh === undefined ? 1 : UI.bh;
    const q = b.health / b.maxHealth;
    UI.bh = Math.max(q, UI.bh - dt * 0.14);
    const Wb = UI.padTop ? clamp(UI.w - 260, 120, 260) : Math.min(260, UI.w - 70),
      X = Math.round((UI.w - Wb) / 2),
      Y = UI.h - (UI.padTop ? 13 : 20);
    /* below, between the thumbs: at the top it lay over your own life */ text('火喰鳥', X, Y - 19, '#ffd9b0');
    rect(X - 1, Y - 1, Wb + 2, 7, '#120d20');
    rect(X, Y, Wb, 5, '#33203c');
    rect(X, Y, Wb * UI.bh, 5, '#ffd9b0');
    rect(X, Y, Wb * q, 5, '#e0326e');
    rect(X, Y, Wb * q, 1, '#ff8ab0');
  } else UI.bh = undefined;
};

export const hud = (dt: number) => {
  const p = game.player,
    sig = p.drops * 97 + Math.floor(p.ammo) * 13 + p.sparks,
    busy =
      p.health < p.maxHealth - 0.5 ||
      p.stamina < p.maxStamina * 0.97 ||
      p.edge ||
      p.look ||
      game.gainTime > 0 ||
      game.bossOn ||
      sig !== UI.hudS ||
      game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 14);
  UI.hudS = sig;
  UI.calm = busy ? 0 : UI.calm + dt; // with everything full and nobody near, the display steps back
  const a0 = (UI.hudA = damp(
    UI.hudA,
    game.lock || game.ended || p.action === 'rest' ? 0 : UI.calm > 5 ? 0.26 : 1,
    UI.calm > 5 ? 1.6 : 7,
    dt,
  ));
  if (a0 < 0.02) return;
  context.globalAlpha = a0;
  const x = 10,
    y = 9;
  const hm = p.maxHealth,
    W = Math.round(66 + (hm - 100) * 0.55),
    k = clamp(p.health / hm, 0, 1);
  UI.hpGhost =
    UI.hpGhost > p.health ? Math.max(p.health, UI.hpGhost - dt * (game.time - p.lastHit > 0.5 ? 60 : 0)) : p.health;
  hudLife(p, x, y, hm, W, k);
  hudBreath(p, a0, x, y, dt);
  hudBag(p, a0, x, y);
  context.globalAlpha = 1;
  foeBars();
  breathAtFeet(p, a0, dt); // breath, where the eyes are
  wayToLost();
  edgeArrow();
  bossBar(dt);
};
