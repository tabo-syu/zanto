// ルールから届いた知らせと、下に出る言葉
import { damp, clamp01, easeOut, smoothstep } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { input } from '../input';
import { ui } from './ui_state';
import { textWidth, context, drawBox, fillRect, drawText, drawPicture } from './canvas';
import { addHitArea } from './menu';
import type { ItemKind } from '../../stage/types';
import type { Notice, ZoneNotice } from '../../rules/types';
import type { Saying } from './ui_state';

const GAIN_COLORS: Record<string, string> = { drop: '#ffb84e', handle: '#e08a76', spark: '#ffb84e' };
// ルールから届いた知らせ。どれも、出してからの時間 time を自分で数えて、終われば消える
export const clearNotices = () => {
  ui.message = null;
  ui.gains = [];
  ui.zoneName = ui.bossName = ui.bossWin = null;
  ui.breathlessTime = 0;
};
export const showNotice = (notice: Notice, zone?: ZoneNotice) => {
  if (notice === 'zone' && zone) ui.zoneName = { ...zone, time: 0 };
  else if (notice === 'boss') ui.bossName = { time: 0 };
  else if (notice === 'bossWin') ui.bossWin = { time: 0 };
  else if (notice === 'breath') ui.breathlessTime = 0.4;
};
export const showGain = (title: string, text: string, kind: ItemKind) => {
  ui.gains.push({ title, text, kind, time: 0 });
};
export const showMessage = (text: string, duration = 3, place: number[] | null = null) => {
  ui.message = { lines: text.split('\n'), time: 0, duration, place };
};
export const keyName = () =>
  input.device === 'pad'
    ? { use: 'Y', attack: 'X', dash: 'A', shoot: 'RT', heal: 'B' }
    : { use: 'E', attack: 'J', dash: 'Space', shoot: 'L', heal: 'R' };
export const drawPrompt = (dt: number) => {
  const prompt = game.prompt;
  ui.promptOpacity = damp(ui.promptOpacity, prompt && !ui.message ? 1 : 0, 14, dt);
  if (prompt) ui.lastPrompt = prompt;
  if (ui.promptOpacity < 0.03 || !ui.lastPrompt) return;
  const label = ui.lastPrompt.label,
    isTouch = input.device === 'touch';
  const key = isTouch ? '' : keyName().use,
    keyWidth = key ? Math.max(15, textWidth(key) + 5) : 0,
    width = textWidth(label) + keyWidth + 16,
    x = Math.round((ui.width - width) / 2),
    y = Math.round(lowerEdge() - 22 + (1 - ui.promptOpacity) * 5);
  context.globalAlpha = ui.promptOpacity;
  drawBox(x, y, width, 22);
  if (key) {
    fillRect(x + 6, y + 4, keyWidth, 14, ui.lastPrompt.blocked ? '#5c5478' : '#6ff0ec');
    drawText(key, x + 6 + keyWidth / 2, y + 1, '#120d20', { align: 'center', shadow: null });
  }
  drawText(label, x + keyWidth + 10, y + 1, ui.lastPrompt.blocked ? '#8a7fa8' : '#fff4e0');
  context.globalAlpha = 1;
  if (isTouch)
    addHitArea(x, y, width, 22, () => {
      input.pressed.use = 1;
    });
};
export const lowerEdge = () => (ui.width > ui.height ? ui.height - (game.bossOn ? 38 : 8) : ui.height * 0.9); // the lower edge of everything that is said
// 下に出る 1 つの言葉
const drawSaying = (saying: Saying | null, dt: number) => {
  if (saying && input.device === 'touch' && ui.width > ui.height && !saying.isSplit) {
    saying.isSplit = 1;
    saying.lines = saying.lines.flatMap((line) => {
      if (textWidth(line) <= ui.width * 0.55) return [line];
      const spaces = [...line.matchAll(/[ \u3000]/g)].map((match) => match.index);
      if (!spaces.length) return [line];
      const splitAt = spaces.reduce((best, index) =>
        Math.abs(index - line.length / 2) < Math.abs(best - line.length / 2) ? index : best,
      );
      return [line.slice(0, splitAt), line.slice(splitAt + 1)];
    });
  }
  if (saying && saying.place && Math.hypot(game.player.x - saying.place[0], game.player.y - saying.place[1]) > 2.6)
    saying.duration = Math.min(saying.duration, saying.time + 0.4);
  if (saying && game.memory) saying.duration = Math.min(saying.duration, saying.time + 0.3); // whoever walks on has read the stone
  if (saying) {
    saying.time += dt;
    const opacity = clamp01(saying.time * 6) * clamp01((saying.duration - saying.time) * 3);
    if (saying.time > saying.duration) ui.message = null;
    else {
      const width = Math.max(...saying.lines.map((line) => textWidth(line))) + 24,
        height = saying.lines.length * 19 + 10,
        x = (ui.width - width) / 2,
        y = Math.round(lowerEdge() - height);
      context.globalAlpha = opacity;
      drawBox(x, y, width, height);
      saying.lines.forEach((line, i) => drawText(line, ui.width / 2, y + 4 + i * 19, '#e8dcf4', { align: 'center' }));
      context.globalAlpha = 1;
    }
  }
};

export const drawMessages = (dt: number) => {
  const message = ui.message;
  drawSaying(message, dt);
  let boxCount = 0,
    sparkLineCount = 0;
  for (const gain of ui.gains) {
    gain.time += dt;
    if (gain.title === '火の粉') {
      const opacity = gain.time < 2 ? clamp01(gain.time * 7) * clamp01((2 - gain.time) * 3) : 0;
      context.globalAlpha = opacity;
      if (opacity > 0)
        drawText(
          gain.text,
          ui.width - (input.device === 'touch' ? 28 : 10),
          23 + sparkLineCount * 17 + (1 - easeOut(clamp01(gain.time * 4))) * 8,
          '#ffc35e',
          {
            align: 'right',
          },
        );
      context.globalAlpha = 1;
      if (gain.time < 2) sparkLineCount++;
      else gain.time = 9;
      continue;
    }
    const opacity = clamp01(gain.time * 6) * clamp01((3.4 - gain.time) * 2.5);
    const titleWidth = textWidth(gain.title),
      width = Math.max(titleWidth + 16, gain.text ? textWidth(gain.text) : 0) + 22,
      height = gain.text ? 42 : 24,
      x = Math.round((ui.width - width) / 2 + (1 - easeOut(clamp01(gain.time * 4))) * 14),
      y = Math.round(ui.height * 0.2 + boxCount * 46);
    context.globalAlpha = opacity;
    drawBox(x, y, width, height);
    drawPicture(gain.kind, x + 9, y + 8, GAIN_COLORS[gain.kind]);
    drawText(gain.title, x + 22, y + 2, GAIN_COLORS[gain.kind]);
    if (gain.text) drawText(gain.text, x + 11, y + 21, '#e8dcf4');
    context.globalAlpha = 1;
    boxCount++;
  }
  ui.gains = ui.gains.filter((gain) => gain.time < 3.4);
  const zoneName = ui.zoneName;
  if (zoneName && !zoneName.time && zoneName.zone !== game.zone) ui.zoneName = null;
  else if (
    zoneName &&
    !ui.gains.length &&
    !game.dead &&
    !game.bossOn &&
    !game.memory &&
    (zoneName.time ||
      !game.foes.some((foe) => foe.alert && !foe.dead && Math.hypot(foe.x - game.player.x, foe.y - game.player.y) < 6))
  ) {
    /* a name waits until the verse has been read, and is dropped when one has left the place by then */ zoneName.time +=
      dt;
    const opacity = clamp01((zoneName.time - 0.1) * 1.6) * clamp01((3.6 - zoneName.time) * 1.4);
    if (zoneName.time > 3.7) ui.zoneName = null;
    else {
      const y = Math.round(ui.height * 0.24),
        gradient = context.createLinearGradient(0, y - 8, 0, y + 50);
      gradient.addColorStop(0, 'rgba(12,6,20,0)');
      gradient.addColorStop(0.4, 'rgba(12,6,20,.62)');
      gradient.addColorStop(0.66, 'rgba(12,6,20,.62)');
      gradient.addColorStop(1, 'rgba(12,6,20,0)');
      context.globalAlpha = opacity;
      context.fillStyle = gradient;
      context.fillRect(0, y - 8, ui.width, 58);
      const width = drawText(zoneName.name, ui.width / 2, y, '#fff0dc', {
        align: 'center',
        font: 'mincho',
        size: 27,
        spacing: 3,
      });
      const lineLength = (width / 2 + 16) * easeOut(clamp01(zoneName.time * 1.2));
      fillRect(ui.width / 2 - lineLength, y + 38, lineLength * 2, 1, '#f0b48a');
      fillRect(ui.width / 2 - 2, y + 37, 4, 3, '#f0b48a');
      context.globalAlpha = 1;
    }
  } else if (zoneName) {
    if (zoneName.time > 0.35) ui.zoneName = null;
    else zoneName.time = 0;
  } /* once is enough */
  const bossName = ui.bossName;
  if (bossName) {
    bossName.time += dt;
    const opacity = clamp01(bossName.time * 3) * clamp01((2.6 - bossName.time) * 2);
    if (bossName.time > 2.6) ui.bossName = null;
    else {
      context.globalAlpha = opacity;
      drawText('火喰鳥', ui.width / 2, ui.height * 0.3, '#ffdcb0', {
        align: 'center',
        font: 'mincho',
        size: 46,
        spacing: 8,
      });
      context.globalAlpha = 1;
    }
  }
  const bossWin = ui.bossWin;
  if (bossWin) {
    bossWin.time += dt;
    const time = bossWin.time - 2.2,
      opacity = clamp01(time * 1.2) * clamp01((4.4 - time) * 1.4);
    if (time > 4.6) ui.bossWin = null;
    else if (opacity > 0) {
      context.globalAlpha = opacity;
      const y = ui.height * 0.36;
      fillRect(0, y - 6, ui.width, 60, 'rgba(18,13,32,.5)');
      drawText('鳥は 火を 返した', ui.width / 2, y + 4, '#ffdca0', {
        align: 'center',
        font: 'mincho',
        size: 30,
        spacing: 4,
      });
      context.globalAlpha = 1;
    }
  }
};
export const drawDeathNotice = () => {
  const death = game.dead;
  if (!death) return;
  const opacity = smoothstep(0.9, 1.9, death.time);
  if (opacity <= 0) return;
  const y = ui.height * 0.4;
  context.globalAlpha = opacity * 0.62;
  const gradient = context.createLinearGradient(0, y - 34, 0, y + 62);
  gradient.addColorStop(0, 'rgba(12,6,20,0)');
  gradient.addColorStop(0.35, 'rgba(12,6,20,1)');
  gradient.addColorStop(0.65, 'rgba(12,6,20,1)');
  gradient.addColorStop(1, 'rgba(12,6,20,0)');
  context.fillStyle = gradient;
  context.fillRect(0, y - 34, ui.width, 96);
  context.globalAlpha = opacity;
  drawText('灯が消えた', ui.width / 2, y - 8, '#e2486a', {
    align: 'center',
    font: 'mincho',
    size: Math.min(44, (ui.width / 7.4) | 0),
    spacing: 6 + death.time * 1.1,
  });
  context.globalAlpha = 1;
};
export const drawMemoryText = (dt: number) => {
  const memory = game.memory;
  if (!memory || !memory.scene.text) return;
  const lines = memory.scene.text.split('\n'),
    fadeOut = clamp01((memory.end - memory.time) * 1.6),
    size = ui.width < 300 ? 15 : 17,
    lineHeight = size + 8,
    y = Math.round(ui.width > ui.height ? ui.height - 26 - lines.length * lineHeight : ui.height * 0.74),
    gradient = context.createLinearGradient(0, y - 22, 0, y + lines.length * lineHeight + 18);
  gradient.addColorStop(0, 'rgba(12,6,20,0)');
  gradient.addColorStop(0.35, 'rgba(12,6,20,.72)');
  gradient.addColorStop(0.7, 'rgba(12,6,20,.72)');
  gradient.addColorStop(1, 'rgba(12,6,20,0)');
  const delay = memory.scene.textDelay || 0;
  context.globalAlpha = clamp01((memory.time - delay) * 1.6) * fadeOut;
  context.fillStyle = gradient;
  context.fillRect(0, y - 22, ui.width, lines.length * lineHeight + 40);
  lines.forEach((line, i) => {
    context.globalAlpha = clamp01((memory.time - delay - 0.5 - i * 1.1) * 1.5) * fadeOut;
    drawText(line, ui.width / 2, y + i * lineHeight, '#ffe6bc', { align: 'center', font: 'mincho', size, spacing: 1 });
  });
  context.globalAlpha = 1;
};
