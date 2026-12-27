// 遊び始めの数分に、操作を 1 つずつ教える
import { clamp01 } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { In } from '../input';
import { UI } from './ui_state';
import { width, context, box, text } from './canvas';
import { low } from './notices';
import type { Flag } from '../../stage/types';
import type { Foe } from '../../rules/foes/foe';
import type { Lesson } from './ui_state';

// first-minutes teaching: one line at a time, gone for good once done
const HINT: Record<Lesson, string[]> = {
  // key: [touch, keyboard, pad]
  move: ['左のスティックで移動', 'WASDで移動', '左スティックで移動'],
  attack: ['剣のボタンで攻撃 長押しで溜め攻撃', 'Jか左クリックで攻撃 長押しで溜め攻撃', 'Xで攻撃 長押しで溜め攻撃'],
  dash: ['足のボタンで回避', 'Spaceで回避', 'Aで回避'],
  heal: ['雫のボタンで回復', 'Rで回復', 'Bで回復'],
  shoot: ['弾のボタンで光弾を撃つ', 'Lか右クリックで光弾を撃つ', 'RTで光弾を撃つ'],
  leap: ['回避で 狭い隙間を飛び越せる'],
  hop: ['崖に向かって歩き続けると 飛び降りる'],
  plunge: ['飛び降りながら斬ると 威力が増す'],
};
// 教えることを 1 つ出す。出している時間を数え、長く出したものは引っこめる
const showHint = (n: Lesson, dt: number) => {
  if (n !== 'move') {
    const h = UI.hint,
      e = n === 'hop' || n === 'plunge' || n === 'leap';
    h[n + 'S'] = (h[n + 'S'] || 0) + dt;
    if (h[n + 'S'] > (e ? 3 : 8)) {
      if (e || h[n + 'R']) h[n] = 2;
      else {
        h[n + 'R'] = 1;
        h[n + 'S'] = 2;
        h[n + 'M'] = UI.t + 80;
      }
    }
  }
  const q = HINT[n],
    s = q[In.dev === 'touch' ? 0 : In.dev === 'pad' ? 2 : 1] || q[0],
    i = s.indexOf(' '),
    ls = In.dev === 'touch' && UI.w > UI.h && i > 0 && width(s) > UI.w * 0.5 ? [s.slice(0, i), s.slice(i + 1)] : [s];
  context.globalAlpha = clamp01((UI.hT - 0.4) * 4) * 0.95;
  const w = Math.max(...ls.map((q) => width(q))) + 20,
    H = 3 + ls.length * 19,
    y = Math.round(low() - H);
  box((UI.w - w) / 2, y, w, H, 0.8);
  ls.forEach((q, i) => text(q, UI.w / 2, y + 1 + i * 19, '#e6f6f8', { al: 'c' }));
  context.globalAlpha = 1;
};

export const hints = (dt: number) => {
  const p = game.player,
    h = UI.hint,
    S = game.stats,
    near = (r: number, f?: (q: Foe) => boolean) =>
      game.foes.some((q) => !q.dead && !q.hidden && q.alert && Math.hypot(q.x - p.x, q.y - p.y) < r && (!f || f(q)));
  // 自分でやったことは、もう教えない
  if (p.action === 'run' && S.time > 0.8) h.move = 2;
  if (S.swings) h.attack = 2;
  if (S.dash) h.dash = 2;
  if (S.heals) h.heal = 2;
  if (S.shots) h.shoot = 2;
  if (S.plunge) h.plunge = 2;
  if (S.leap) h.leap = 2;
  if (p.action === 'fall' && p.fallStartZ - p.z > 0.6) h.hop = 2;
  const hold = (k: Lesson, on: Flag | null | undefined) => {
    if (h[k] === 2) return false;
    if (on) h[k + 'E'] = UI.t + 4;
    return (h[k + 'E'] || 0) > UI.t;
  }; // a moment that passes keeps its line for 4 s
  const leap = hold('leap', p.edge && p.edge.leap),
    hop =
      !leap &&
      hold(
        'hop',
        [p.edge, p.look].some((e) => e && e.drop > 0.7 && !e.dead && !e.wet),
      ),
    plunge = hold(
      'plunge',
      !hop &&
        h.hop === 2 &&
        [p.edge, p.look].some(
          (e) =>
            e &&
            e.drop > 1.3 &&
            !e.dead &&
            !e.wet &&
            game.foes.some(
              (f) =>
                !f.dead &&
                !f.hidden &&
                f.z < p.z - 1.2 &&
                Math.abs(f.z - e.z) < 1 &&
                Math.hypot(f.x - e.x, f.y - e.y) < 2.4,
            ),
        ),
    );
  const due = (k: Lesson) => h[k] !== 2 && !((h[k + 'M'] || 0) > UI.t); // a line that is ignored goes away, and comes back once much later
  let n: Lesson | null = null;
  if (h.move !== 2) n = 'move';
  else if (game.bossOn) n = due('heal') && p.health < 55 && !p.dead && p.drops > 0 ? 'heal' : null;
  else if (leap) n = 'leap';
  else if (hop) n = 'hop';
  else if (plunge) n = 'plunge';
  else if (due('heal') && p.health < 55 && !p.dead && p.drops > 0) n = 'heal';
  else if (due('attack') && p.x > 36) n = 'attack';
  else if (due('dash') && (p.x > 48 || near(6))) n = 'dash';
  else if (due('shoot') && p.ammo >= 1 && near(11, (q) => q.type === 'thrower' || q.type === 'archer')) n = 'shoot';
  if (n !== UI.hn) {
    UI.hn = n;
    UI.hT = 0;
  }
  UI.hT += dt;
  UI.teach = !game.prompt && !UI.msg && !game.lock && UI.hT > 0.4 ? n : null;
  if (!n || !UI.teach) return;
  showHint(n, dt);
};
