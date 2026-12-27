// HUD, menus and lettering on a second low-resolution canvas. All text is thresholded to hard pixels.
import { game } from '../../rules/game_state';
import { ui } from './ui_state';
import { context } from './canvas';
import { drawPlayDisplay } from './play_display';
import { drawMemoryText, drawPrompt, drawMessages, drawDeathNotice } from './notices';
import { drawLesson } from './lessons';
import { drawResults } from './ending';
import { drawTitle } from './title';
import { drawRest, drawPause, drawSettings, drawControls } from './menus';
import { drawBag, drawFoundItem } from './belongings';
import { drawMemoryPage } from './memory_page';

export const drawUi = (dt: number) => {
  ui.time += dt;
  ui.hitAreas.length = 0;
  context.clearRect(0, 0, ui.width, ui.height);
  const mode = ui.mode;
  ui.items = null;
  if (
    mode === 'play' ||
    mode === 'rest' ||
    mode === 'pause' ||
    mode === 'controls' ||
    mode === 'found' ||
    mode === 'bag' ||
    mode === 'mem' ||
    (mode === 'settings' && ui.openedFrom !== 'title')
  ) {
    if (!game.ended) {
      drawPlayDisplay(dt);
      if (mode === 'play') {
        if (game.memory) drawMemoryText(dt);
        else {
          drawPrompt(dt);
          drawLesson(dt);
        }
        drawMessages(dt);
      }
      drawDeathNotice();
    } else {
      if (game.memory) drawMemoryText(dt);
      drawResults();
    }
  }
  if (mode === 'title') drawTitle();
  else if (mode === 'rest') drawRest();
  else if (mode === 'pause') drawPause();
  else if (mode === 'bag') drawBag();
  else if (mode === 'mem') drawMemoryPage(dt);
  else if (mode === 'found') drawFoundItem();
  else if (mode === 'settings') drawSettings();
  else if (mode === 'controls') drawControls();
};
