// 遊んでいる間に出ている表示。命、持久力、持ち物、敵とボスの体力
import { clamp, clamp01, damp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLAYER_CONFIG } from '../../rules/player/player_config';
import { view } from '../scene/view_state';
import { toScreen } from '../scene/camera';
import { fillRect, context, drawPicture, drawText } from './canvas';
import { ui } from './ui_state';
import type { Player } from '../../rules/player/player';

const drawHealth = (player: Player, x: number, y: number, maxHealth: number, barWidth: number, ratio: number) => {
  // health: a wick that burns down
  fillRect(x + 11, y - 1, barWidth + 2, 9, '#120d20');
  fillRect(x + 12, y, barWidth, 7, '#33264a');
  fillRect(x + 12, y, barWidth * clamp(ui.healthGhost / maxHealth, 0, 1), 7, '#ff3a74');
  const filledWidth = Math.max(player.health > 0 ? 1 : 0, Math.round(barWidth * ratio));
  const isLow = ratio < 0.28;
  const isMasked = player.mask;
  fillRect(x + 12, y, filledWidth, 7, isMasked ? '#c8326e' : isLow && (ui.time * 5) & 1 ? '#ff7a5a' : '#f39a45');
  fillRect(x + 12, y, filledWidth, 2, isMasked ? '#ff8ab0' : '#ffd58a');
  fillRect(x + 12, y + 6, filledWidth, 1, isMasked ? '#7a1846' : '#b8602e');
  if (filledWidth > 1) {
    fillRect(x + 11 + filledWidth, y, 1, 7, '#fff6da');
  }
  const edge = player.edge;
  if (edge && edge.loss > 0) {
    const lossWidth = Math.min(filledWidth, Math.max(2, Math.round((barWidth * edge.loss) / maxHealth)));
    if ((ui.time * 7) & 1) fillRect(x + 12 + filledWidth - lossWidth, y, lossWidth, 7, '#ff3a74');
    else {
      fillRect(x + 12 + filledWidth - lossWidth, y, lossWidth, 7, '#6a1f48');
      fillRect(x + 12 + filledWidth - lossWidth, y + 3, lossWidth, 1, '#f39a45');
    }
  } // while you lean over an edge: what the drop would cost. Only then, or it looks as if you were losing life
  // little lantern
  fillRect(x + 1, y - 2, 8, 1, '#8c87a4');
  fillRect(x + 2, y - 3, 6, 1, '#6b6686');
  fillRect(x + 1, y - 1, 8, 9, '#120d20');
  fillRect(x + 2, y - 1, 6, 9, isLow ? '#8a4030' : '#ec8a32');
  fillRect(x + 3, y + 1, 4, 5, isLow ? '#c0603a' : '#ffe2a0');
  fillRect(x + 1, y + 8, 8, 1, '#8c87a4');
};

const drawStamina = (player: Player, opacity: number, x: number, y: number, dt: number) => {
  const barWidth = Math.round(66 + (player.maxStamina - 100) * 0.66);
  fillRect(x + 11, y + 9, barWidth + 2, 5, '#120d20');
  fillRect(x + 12, y + 10, barWidth, 3, '#24304a');
  const ratio = clamp(player.stamina / player.maxStamina, 0, 1);
  fillRect(x + 12, y + 10, barWidth * ratio, 3, player.stamina <= 0 ? '#b04a5a' : '#58c0a8');
  fillRect(x + 12, y + 10, barWidth * ratio, 1, '#b6e6b9');
  for (let mark = PLAYER_CONFIG.dashCost; mark < player.maxStamina - 4; mark += PLAYER_CONFIG.dashCost)
    fillRect(x + 12 + Math.round((barWidth * mark) / player.maxStamina), y + 10, 1, 3, '#120d20');
  if (ui.breathlessTime > 0) {
    ui.breathlessTime -= dt;
    context.globalAlpha = opacity * clamp01(ui.breathlessTime * 5);
    fillRect(x + 11, y + 9, barWidth + 2, 5, '#fff6da');
    context.globalAlpha = opacity;
  }
};

const drawBelongings = (player: Player, opacity: number, x: number, y: number) => {
  for (let i = 0; i < player.dropMax; i++) {
    const dropX = x + 12 + i * 9;
    if (i < player.drops) drawPicture('drop', dropX, y + 17, '#f39a45', '#fff2bf');
    else {
      context.globalAlpha = opacity * 0.55;
      drawPicture('drop', dropX, y + 17, '#4a3e62', '#5c5078');
      context.globalAlpha = opacity;
    }
  }
  const ammoX = x + 14 + player.dropMax * 9 + 3;
  for (let i = 0; i < player.ammoMax; i++) {
    const filled = clamp(player.ammo - i, 0, 1);
    fillRect(ammoX + i * 5 - 1, y + 17, 4, 9, '#120d20');
    fillRect(ammoX + i * 5, y + 18, 2, 7, '#33264a');
    if (filled > 0)
      fillRect(ammoX + i * 5, y + 18 + 7 * (1 - filled), 2, 7 * filled, filled >= 1 ? '#ffe6a8' : '#8a7a8a');
  }
  const handleX = ammoX + player.ammoMax * 5 + 5;
  if (player.has.handle && !game.flags.drain) drawPicture('handle', handleX, y + 17, '#e08a76', '#6ff0ec');
  // sparks
  ui.shownSparks =
    ui.shownSparks === undefined
      ? player.sparks
      : ui.shownSparks +
        clamp(
          player.sparks - ui.shownSparks,
          -Math.max(1, Math.abs(player.sparks - ui.shownSparks) * 0.12),
          Math.max(1, Math.abs(player.sparks - ui.shownSparks) * 0.12),
        );
  const label = String(Math.round(ui.shownSparks)),
    labelWidth = drawText(label, ui.width - 10, 6, game.gainTime > 0 ? '#fff2bf' : '#f6cf9a', { align: 'right' });
  drawPicture('spark', ui.width - 20 - labelWidth, 11, '#ffb84e');
};

const drawFoeHealth = () => {
  // enemies' health, floating near them
  for (const bar of view.healthBars) {
    const [screenX, screenY] = toScreen(bar.x, bar.y, bar.z);
    const centerX = Math.round(screenX * ui.width),
      centerY = Math.round(screenY * ui.height),
      barWidth = bar.width;
    fillRect(centerX - barWidth / 2 - 1, centerY - 1, barWidth + 2, 4, '#120d20');
    fillRect(centerX - barWidth / 2, centerY, barWidth, 2, '#4a2040');
    fillRect(centerX - barWidth / 2, centerY, Math.ceil(barWidth * bar.ratio), 2, '#ff4a7e');
  }
};

const drawStaminaAtFeet = (player: Player, opacity: number, dt: number) => {
  const isShort = player.stamina < PLAYER_CONFIG.dashCost && !player.dead && !game.lock ? 1 : 0;
  ui.breathOpacity = damp(ui.breathOpacity, isShort, isShort ? 20 : 8, dt);
  if (ui.breathOpacity > 0.05) {
    const [screenX, screenY] = toScreen(player.x, player.y, player.z),
      centerX = Math.round(screenX * ui.width),
      centerY = Math.round(screenY * ui.height) + 4;
    context.globalAlpha = opacity * ui.breathOpacity;
    fillRect(centerX - 8, centerY, 17, 4, '#120d20');
    fillRect(centerX - 7, centerY + 1, 15, 2, player.stamina <= 0 ? '#7a3048' : '#24304a');
    fillRect(centerX - 7, centerY + 1, 15 * clamp(player.stamina / PLAYER_CONFIG.dashCost, 0, 1), 2, '#58c0a8');
    context.globalAlpha = 1;
  }
};

const drawWayToLostSparks = () => {
  // the sparks you dropped: when they are out of the picture, an ember on its edge shows the direction
  if (game.lost && !game.dead) {
    const lost = game.lost,
      [screenX, screenY] = toScreen(lost.x, lost.y, lost.z + 0.6),
      margin = 0.035;
    if (screenX < 0 || screenX > 1 || screenY < 0 || screenY > 1) {
      const deltaX = screenX - 0.5,
        deltaY = screenY - 0.5,
        ratio = (0.5 - margin) / Math.max(Math.abs(deltaX), Math.abs(deltaY));
      const centerX = Math.round((0.5 + deltaX * ratio) * ui.width),
        centerY = Math.round((0.5 + deltaY * ratio) * ui.height),
        isFlickering = Math.sin(ui.time * 5) > 0.2 ? 1 : 0;
      context.globalAlpha = 0.62 + 0.3 * Math.sin(ui.time * 3.1);
      for (let i = -3; i < 4; i++)
        fillRect(centerX + i, centerY - (3 - Math.abs(i)), 1, 7 - 2 * Math.abs(i), '#e8862e');
      fillRect(centerX - 1, centerY - 1, 3, 3, '#ffd58a');
      fillRect(centerX, centerY - 4 - isFlickering, 1, 2, '#ffc35e');
      context.globalAlpha = 1;
    }
  }
};

const drawEdgeArrow = () => {
  const edge = view.edgeMark;
  if (edge && (edge.progress > 0.04 || edge.look)) {
    context.globalAlpha = edge.look ? 0.72 : 1;
    const [screenX, screenY] = toScreen(edge.x, edge.y, edge.z);
    const centerX = Math.round(screenX * ui.width),
      centerY = Math.round(screenY * ui.height),
      color = `rgb(${edge.color.join()})`;
    if (!edge.look) {
      fillRect(centerX - 6, centerY + 7, 13, 3, '#120d20');
      fillRect(centerX - 5, centerY + 8, 11 * edge.progress, 1, color);
      if (edge.loss > 0 && !edge.dead) drawText('-' + edge.loss, centerX + 9, centerY - 9, color);
    }
    if (edge.dead)
      for (let i = -3; i < 4; i++) {
        fillRect(centerX + i, centerY + 1 + i, 2, 1, color);
        fillRect(centerX + i, centerY + 1 - i, 2, 1, color);
      }
    else {
      fillRect(centerX - 1, centerY - 1, 3, 4, color);
      fillRect(centerX - 3, centerY + 2, 7, 1, color);
      fillRect(centerX - 2, centerY + 3, 5, 1, color);
      fillRect(centerX, centerY + 4, 1, 1, color);
    }
    context.globalAlpha = 1;
  }
};

const drawBossHealth = (dt: number) => {
  // boss
  const boss = game.boss;
  if (boss && game.bossOn && !boss.dead) {
    ui.bossHealthGhost = ui.bossHealthGhost === undefined ? 1 : ui.bossHealthGhost;
    const ratio = boss.health / boss.maxHealth;
    ui.bossHealthGhost = Math.max(ratio, ui.bossHealthGhost - dt * 0.14);
    const barWidth = ui.padTop ? clamp(ui.width - 260, 120, 260) : Math.min(260, ui.width - 70),
      left = Math.round((ui.width - barWidth) / 2),
      top = ui.height - (ui.padTop ? 13 : 20);
    /* below, between the thumbs: at the top it lay over your own life */ drawText('火喰鳥', left, top - 19, '#ffd9b0');
    fillRect(left - 1, top - 1, barWidth + 2, 7, '#120d20');
    fillRect(left, top, barWidth, 5, '#33203c');
    fillRect(left, top, barWidth * ui.bossHealthGhost, 5, '#ffd9b0');
    fillRect(left, top, barWidth * ratio, 5, '#e0326e');
    fillRect(left, top, barWidth * ratio, 1, '#ff8ab0');
  } else ui.bossHealthGhost = undefined;
};

export const drawPlayDisplay = (dt: number) => {
  const player = game.player,
    statusKey = player.drops * 97 + Math.floor(player.ammo) * 13 + player.sparks,
    isBusy =
      player.health < player.maxHealth - 0.5 ||
      player.stamina < player.maxStamina * 0.97 ||
      player.edge ||
      player.look ||
      game.gainTime > 0 ||
      game.bossOn ||
      statusKey !== ui.statusKey ||
      game.foes.some((foe) => foe.alert && !foe.dead && Math.hypot(foe.x - player.x, foe.y - player.y) < 14);
  ui.statusKey = statusKey;
  ui.calmTime = isBusy ? 0 : ui.calmTime + dt; // with everything full and nobody near, the display steps back
  const opacity = (ui.hudOpacity = damp(
    ui.hudOpacity,
    game.lock || game.ended || player.action === 'rest' ? 0 : ui.calmTime > 5 ? 0.26 : 1,
    ui.calmTime > 5 ? 1.6 : 7,
    dt,
  ));
  if (opacity < 0.02) return;
  context.globalAlpha = opacity;
  const x = 10,
    y = 9;
  const maxHealth = player.maxHealth,
    barWidth = Math.round(66 + (maxHealth - 100) * 0.55),
    ratio = clamp(player.health / maxHealth, 0, 1);
  ui.healthGhost =
    ui.healthGhost > player.health
      ? Math.max(player.health, ui.healthGhost - dt * (game.time - player.lastHit > 0.5 ? 60 : 0))
      : player.health;
  drawHealth(player, x, y, maxHealth, barWidth, ratio);
  drawStamina(player, opacity, x, y, dt);
  drawBelongings(player, opacity, x, y);
  context.globalAlpha = 1;
  drawFoeHealth();
  drawStaminaAtFeet(player, opacity, dt); // breath, where the eyes are
  drawWayToLostSparks();
  drawEdgeArrow();
  drawBossHealth(dt);
};
