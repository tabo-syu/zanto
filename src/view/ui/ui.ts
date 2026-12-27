// HUD, menus and lettering on a second low-resolution canvas. All text is thresholded to hard pixels.
import { game } from '../../rules/game_state';
import { UI } from './ui_state';
import { context } from './canvas';
import { hud } from './play_display';
import { memo, prompt, messages, dead } from './notices';
import { hints } from './lessons';
import { ending } from './ending';
import { title } from './title';
import { rest, pause, settings, controls } from './menus';
import { bag, found } from './belongings';
import { memPage } from './memory_page';

export const drawUi = (dt: number) => {
  UI.t += dt;
  UI.hits.length = 0;
  context.clearRect(0, 0, UI.w, UI.h);
  const m = UI.mode;
  UI.items = null;
  if (
    m === 'play' ||
    m === 'rest' ||
    m === 'pause' ||
    m === 'controls' ||
    m === 'found' ||
    m === 'bag' ||
    m === 'mem' ||
    (m === 'settings' && UI.from !== 'title')
  ) {
    if (!game.ended) {
      hud(dt);
      if (m === 'play') {
        if (game.memory) memo(dt);
        else {
          prompt(dt);
          hints(dt);
        }
        messages(dt);
      }
      dead();
    } else {
      if (game.memory) memo(dt);
      ending();
    }
  }
  if (m === 'title') title();
  else if (m === 'rest') rest();
  else if (m === 'pause') pause();
  else if (m === 'bag') bag();
  else if (m === 'mem') memPage(dt);
  else if (m === 'found') found();
  else if (m === 'settings') settings();
  else if (m === 'controls') controls();
};
