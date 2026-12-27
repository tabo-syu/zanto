// ルールから届いた知らせと、下に出る言葉
import { damp, clamp01, easeOut, smoothstep } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { In } from '../input';
import { UI } from './ui_state';
import { width, context, box, rect, text, pic } from './canvas';
import { hit } from './menu';
import type { ItemKind } from '../../stage/types';
import type { Notice, ZoneNotice } from '../../rules/types';
import type { Saying } from './ui_state';

const KIND: Record<string, string> = { drop: '#ffb84e', handle: '#e08a76', spark: '#ffb84e' };
// ルールから届いた知らせ。どれも、出してからの時間 t を自分で数えて、終われば消える
export const clearNotices = () => {
  UI.msg = null;
  UI.pops = [];
  UI.zoneName = UI.bossName = UI.bossWin = null;
  UI.noSt = 0;
};
export const showNotice = (what: Notice, o?: ZoneNotice) => {
  if (what === 'zone' && o) UI.zoneName = { ...o, t: 0 };
  else if (what === 'boss') UI.bossName = { t: 0 };
  else if (what === 'bossWin') UI.bossWin = { t: 0 };
  else if (what === 'breath') UI.noSt = 0.4;
};
export const showGain = (a: string, b: string, kind: ItemKind) => {
  UI.pops.push({ a, b, kind, t: 0 });
};
export const showMessage = (s: string, t = 3, at: number[] | null = null) => {
  UI.msg = { l: s.split('\n'), t: 0, d: t, at };
};
export const keyName = () =>
  In.dev === 'pad'
    ? { use: 'Y', attack: 'X', dash: 'A', shoot: 'RT', heal: 'B' }
    : { use: 'E', attack: 'J', dash: 'Space', shoot: 'L', heal: 'R' };
export const prompt = (dt: number) => {
  const P = game.prompt;
  UI.pr = damp(UI.pr, P && !UI.msg ? 1 : 0, 14, dt);
  if (P) UI.prL = P;
  if (UI.pr < 0.03 || !UI.prL) return;
  const s = UI.prL.label,
    touch = In.dev === 'touch';
  const k = touch ? '' : keyName().use,
    kw = k ? Math.max(15, width(k) + 5) : 0,
    w = width(s) + kw + 16,
    x = Math.round((UI.w - w) / 2),
    y = Math.round(low() - 22 + (1 - UI.pr) * 5);
  context.globalAlpha = UI.pr;
  box(x, y, w, 22);
  if (k) {
    rect(x + 6, y + 4, kw, 14, UI.prL.blocked ? '#5c5478' : '#6ff0ec');
    text(k, x + 6 + kw / 2, y + 1, '#120d20', { al: 'c', sh: null });
  }
  text(s, x + kw + 10, y + 1, UI.prL.blocked ? '#8a7fa8' : '#fff4e0');
  context.globalAlpha = 1;
  if (touch)
    hit(x, y, w, 22, () => {
      In.press.use = 1;
    });
};
export const low = () => (UI.w > UI.h ? UI.h - (game.bossOn ? 38 : 8) : UI.h * 0.9); // the lower edge of everything that is said
// 下に出る 1 つの言葉
const saying = (m: Saying | null, dt: number) => {
  if (m && In.dev === 'touch' && UI.w > UI.h && !m.cut) {
    m.cut = 1;
    m.l = m.l.flatMap((q) => {
      if (width(q) <= UI.w * 0.55) return [q];
      const S = [...q.matchAll(/[ \u3000]/g)].map((k) => k.index);
      if (!S.length) return [q];
      const i = S.reduce((a, b) => (Math.abs(b - q.length / 2) < Math.abs(a - q.length / 2) ? b : a));
      return [q.slice(0, i), q.slice(i + 1)];
    });
  }
  if (m && m.at && Math.hypot(game.player.x - m.at[0], game.player.y - m.at[1]) > 2.6) m.d = Math.min(m.d, m.t + 0.4);
  if (m && game.memory) m.d = Math.min(m.d, m.t + 0.3); // whoever walks on has read the stone
  if (m) {
    m.t += dt;
    const a = clamp01(m.t * 6) * clamp01((m.d - m.t) * 3);
    if (m.t > m.d) UI.msg = null;
    else {
      const w = Math.max(...m.l.map((q) => width(q))) + 24,
        h = m.l.length * 19 + 10,
        x = (UI.w - w) / 2,
        y = Math.round(low() - h);
      context.globalAlpha = a;
      box(x, y, w, h);
      m.l.forEach((q, i) => text(q, UI.w / 2, y + 4 + i * 19, '#e8dcf4', { al: 'c' }));
      context.globalAlpha = 1;
    }
  }
};

export const messages = (dt: number) => {
  const m = UI.msg;
  saying(m, dt);
  let i = 0,
    j = 0;
  for (const p of UI.pops) {
    p.t += dt;
    if (p.a === '火の粉') {
      const q = p.t < 2 ? clamp01(p.t * 7) * clamp01((2 - p.t) * 3) : 0;
      context.globalAlpha = q;
      if (q > 0)
        text(p.b, UI.w - (In.dev === 'touch' ? 28 : 10), 23 + j * 17 + (1 - easeOut(clamp01(p.t * 4))) * 8, '#ffc35e', {
          al: 'r',
        });
      context.globalAlpha = 1;
      if (p.t < 2) j++;
      else p.t = 9;
      continue;
    }
    const a = clamp01(p.t * 6) * clamp01((3.4 - p.t) * 2.5);
    const w1 = width(p.a),
      w = Math.max(w1 + 16, p.b ? width(p.b) : 0) + 22,
      h = p.b ? 42 : 24,
      x = Math.round((UI.w - w) / 2 + (1 - easeOut(clamp01(p.t * 4))) * 14),
      y = Math.round(UI.h * 0.2 + i * 46);
    context.globalAlpha = a;
    box(x, y, w, h);
    pic(p.kind, x + 9, y + 8, KIND[p.kind]);
    text(p.a, x + 22, y + 2, KIND[p.kind]);
    if (p.b) text(p.b, x + 11, y + 21, '#e8dcf4');
    context.globalAlpha = 1;
    i++;
  }
  UI.pops = UI.pops.filter((p) => p.t < 3.4);
  const z = UI.zoneName;
  if (z && !z.t && z.zone !== game.zone) UI.zoneName = null;
  else if (
    z &&
    !UI.pops.length &&
    !game.dead &&
    !game.bossOn &&
    !game.memory &&
    (z.t || !game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - game.player.x, f.y - game.player.y) < 6))
  ) {
    /* a name waits until the verse has been read, and is dropped when one has left the place by then */ z.t += dt;
    const a = clamp01((z.t - 0.1) * 1.6) * clamp01((3.6 - z.t) * 1.4);
    if (z.t > 3.7) UI.zoneName = null;
    else {
      const y = Math.round(UI.h * 0.24),
        bg = context.createLinearGradient(0, y - 8, 0, y + 50);
      bg.addColorStop(0, 'rgba(12,6,20,0)');
      bg.addColorStop(0.4, 'rgba(12,6,20,.62)');
      bg.addColorStop(0.66, 'rgba(12,6,20,.62)');
      bg.addColorStop(1, 'rgba(12,6,20,0)');
      context.globalAlpha = a;
      context.fillStyle = bg;
      context.fillRect(0, y - 8, UI.w, 58);
      const w = text(z.name, UI.w / 2, y, '#fff0dc', { al: 'c', font: 'min', size: 27, sp: 3 });
      const l = (w / 2 + 16) * easeOut(clamp01(z.t * 1.2));
      rect(UI.w / 2 - l, y + 38, l * 2, 1, '#f0b48a');
      rect(UI.w / 2 - 2, y + 37, 4, 3, '#f0b48a');
      context.globalAlpha = 1;
    }
  } else if (z) {
    if (z.t > 0.35) UI.zoneName = null;
    else z.t = 0;
  } /* once is enough */
  const bn = UI.bossName;
  if (bn) {
    bn.t += dt;
    const a = clamp01(bn.t * 3) * clamp01((2.6 - bn.t) * 2);
    if (bn.t > 2.6) UI.bossName = null;
    else {
      context.globalAlpha = a;
      text('火喰鳥', UI.w / 2, UI.h * 0.3, '#ffdcb0', { al: 'c', font: 'min', size: 46, sp: 8 });
      context.globalAlpha = 1;
    }
  }
  const bw = UI.bossWin;
  if (bw) {
    bw.t += dt;
    const q = bw.t - 2.2,
      a = clamp01(q * 1.2) * clamp01((4.4 - q) * 1.4);
    if (q > 4.6) UI.bossWin = null;
    else if (a > 0) {
      context.globalAlpha = a;
      const y = UI.h * 0.36;
      rect(0, y - 6, UI.w, 60, 'rgba(18,13,32,.5)');
      text('火を取り戻した', UI.w / 2, y + 4, '#ffdca0', { al: 'c', font: 'min', size: 30, sp: 4 });
      context.globalAlpha = 1;
    }
  }
};
export const dead = () => {
  const d = game.dead;
  if (!d) return;
  const a = smoothstep(0.9, 1.9, d.time);
  if (a <= 0) return;
  const y = UI.h * 0.4;
  context.globalAlpha = a * 0.62;
  const g = context.createLinearGradient(0, y - 34, 0, y + 62);
  g.addColorStop(0, 'rgba(12,6,20,0)');
  g.addColorStop(0.35, 'rgba(12,6,20,1)');
  g.addColorStop(0.65, 'rgba(12,6,20,1)');
  g.addColorStop(1, 'rgba(12,6,20,0)');
  context.fillStyle = g;
  context.fillRect(0, y - 34, UI.w, 96);
  context.globalAlpha = a;
  text('灯が消えた', UI.w / 2, y - 8, '#e2486a', {
    al: 'c',
    font: 'min',
    size: Math.min(44, (UI.w / 7.4) | 0),
    sp: 6 + d.time * 1.1,
  });
  context.globalAlpha = 1;
};
export const memo = (dt: number) => {
  const M = game.memory;
  if (!M) return;
  const L = M.scene.text.split('\n'),
    out = clamp01((M.end - M.time) * 1.6),
    size = UI.w < 300 ? 15 : 17,
    lh = size + 8,
    y = Math.round(UI.w > UI.h ? UI.h - 26 - L.length * lh : UI.h * 0.74),
    g = context.createLinearGradient(0, y - 22, 0, y + L.length * lh + 18);
  g.addColorStop(0, 'rgba(12,6,20,0)');
  g.addColorStop(0.35, 'rgba(12,6,20,.72)');
  g.addColorStop(0.7, 'rgba(12,6,20,.72)');
  g.addColorStop(1, 'rgba(12,6,20,0)');
  const d0 = M.scene.textDelay || 0;
  context.globalAlpha = clamp01((M.time - d0) * 1.6) * out;
  context.fillStyle = g;
  context.fillRect(0, y - 22, UI.w, L.length * lh + 40);
  L.forEach((q, i) => {
    context.globalAlpha = clamp01((M.time - d0 - 0.5 - i * 1.1) * 1.5) * out;
    text(q, UI.w / 2, y + i * lh, '#ffe6bc', { al: 'c', font: 'min', size, sp: 1 });
  });
  context.globalAlpha = 1;
};
