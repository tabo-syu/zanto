// 遊び始めの数分に、操作を 1 つずつ教える
import { clamp01 } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { input } from '../input';
import { ui } from './ui_state';
import { textWidth, context, drawBox, drawText } from './canvas';
import { lowerEdge } from './notices';
import type { Flag } from '../../stage/types';
import type { Foe } from '../../rules/foes/foe';
import type { Lesson } from './ui_state';

// first-minutes teaching: one line at a time, gone for good once done
const HINTS: Record<Lesson, string[]> = {
  // [touch, keyboard, pad]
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
const drawHint = (lesson: Lesson, dt: number) => {
  if (lesson !== 'move') {
    const lessons = ui.lessons,
      isShort = lesson === 'hop' || lesson === 'plunge' || lesson === 'leap';
    lessons[lesson + 'Seconds'] = (lessons[lesson + 'Seconds'] || 0) + dt;
    if (lessons[lesson + 'Seconds'] > (isShort ? 3 : 8)) {
      if (isShort || lessons[lesson + 'Repeated']) lessons[lesson] = 2;
      else {
        lessons[lesson + 'Repeated'] = 1;
        lessons[lesson + 'Seconds'] = 2;
        lessons[lesson + 'MutedUntil'] = ui.time + 80;
      }
    }
  }
  const texts = HINTS[lesson],
    text = texts[input.device === 'touch' ? 0 : input.device === 'pad' ? 2 : 1] || texts[0],
    i = text.indexOf(' '),
    lines =
      input.device === 'touch' && ui.width > ui.height && i > 0 && textWidth(text) > ui.width * 0.5
        ? [text.slice(0, i), text.slice(i + 1)]
        : [text];
  context.globalAlpha = clamp01((ui.lessonTime - 0.4) * 4) * 0.95;
  const width = Math.max(...lines.map((line) => textWidth(line))) + 20,
    height = 3 + lines.length * 19,
    y = Math.round(lowerEdge() - height);
  drawBox((ui.width - width) / 2, y, width, height, 0.8);
  lines.forEach((line, i) => drawText(line, ui.width / 2, y + 1 + i * 19, '#e6f6f8', { align: 'center' }));
  context.globalAlpha = 1;
};

export const drawLesson = (dt: number) => {
  const player = game.player,
    lessons = ui.lessons,
    stats = game.stats,
    isNear = (radius: number, matches?: (foe: Foe) => boolean) =>
      game.foes.some(
        (foe) =>
          !foe.dead &&
          !foe.hidden &&
          foe.alert &&
          Math.hypot(foe.x - player.x, foe.y - player.y) < radius &&
          (!matches || matches(foe)),
      );
  // 自分でやったことは、もう教えない
  if (player.action === 'run' && stats.time > 0.8) lessons.move = 2;
  if (stats.swings) lessons.attack = 2;
  if (stats.dash) lessons.dash = 2;
  if (stats.heals) lessons.heal = 2;
  if (stats.shots) lessons.shoot = 2;
  if (stats.plunge) lessons.plunge = 2;
  if (stats.leap) lessons.leap = 2;
  if (player.action === 'fall' && player.fallStartZ - player.z > 0.6) lessons.hop = 2;
  const keepsFor = (lesson: Lesson, isOn: Flag | null | undefined) => {
    if (lessons[lesson] === 2) return false;
    if (isOn) lessons[lesson + 'KeptUntil'] = ui.time + 4;
    return (lessons[lesson + 'KeptUntil'] || 0) > ui.time;
  }; // a moment that passes keeps its line for 4 s
  const leap = keepsFor('leap', player.edge && player.edge.leap),
    hop =
      !leap &&
      keepsFor(
        'hop',
        [player.edge, player.look].some((edge) => edge && edge.drop > 0.7 && !edge.dead && !edge.wet),
      ),
    plunge = keepsFor(
      'plunge',
      !hop &&
        lessons.hop === 2 &&
        [player.edge, player.look].some(
          (edge) =>
            edge &&
            edge.drop > 1.3 &&
            !edge.dead &&
            !edge.wet &&
            game.foes.some(
              (foe) =>
                !foe.dead &&
                !foe.hidden &&
                foe.z < player.z - 1.2 &&
                Math.abs(foe.z - edge.z) < 1 &&
                Math.hypot(foe.x - edge.x, foe.y - edge.y) < 2.4,
            ),
        ),
    );
  const isDue = (lesson: Lesson) => lessons[lesson] !== 2 && !((lessons[lesson + 'MutedUntil'] || 0) > ui.time); // a line that is ignored goes away, and comes back once much later
  let lesson: Lesson | null = null;
  if (lessons.move !== 2) lesson = 'move';
  else if (game.bossOn)
    lesson = isDue('heal') && player.health < 55 && !player.dead && player.drops > 0 ? 'heal' : null;
  else if (leap) lesson = 'leap';
  else if (hop) lesson = 'hop';
  else if (plunge) lesson = 'plunge';
  else if (isDue('heal') && player.health < 55 && !player.dead && player.drops > 0) lesson = 'heal';
  else if (isDue('attack') && player.x > 36) lesson = 'attack';
  else if (isDue('dash') && (player.x > 48 || isNear(6))) lesson = 'dash';
  else if (isDue('shoot') && player.ammo >= 1 && isNear(11, (foe) => foe.type === 'thrower' || foe.type === 'archer'))
    lesson = 'shoot';
  if (lesson !== ui.lesson) {
    ui.lesson = lesson;
    ui.lessonTime = 0;
  }
  ui.lessonTime += dt;
  ui.teach = !game.prompt && !ui.message && !game.lock && ui.lessonTime > 0.4 ? lesson : null;
  if (!lesson || !ui.teach) return;
  drawHint(lesson, dt);
};
