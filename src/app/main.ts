// 起動と、毎フレームの進行。ルール、描画、画面の表示、音、入力をつなぐ
import { game, TICK_SECONDS } from '../rules/game_state';
import { stepGame, setUpGame } from '../rules/game';
import { drawEnding, discardPicture, isCapturingPicture } from '../view/scene/ending_picture';
import { view, rememberPositions } from '../view/scene/view_state';
import { showLevel, setUpViewInSteps, setUpView } from '../view/scene/setup';
import { drawFrame } from '../view/scene/frame';
import { moveTitleCamera, toScreen } from '../view/scene/camera';
import { addParticle, stepParticles } from '../view/scene/particles';
import { ui } from '../view/ui/ui_state';
import { clearNotices, showMessage, showGain, showNotice } from '../view/ui/notices';
import { openScreen, tapUi } from '../view/ui/menu';
import { navigateMenu } from '../view/ui/navigation';
import { drawUi } from '../view/ui/ui';
import { setUpUi } from '../view/ui/canvas';
import { openFoundItem } from '../view/ui/belongings';
import { openRest } from '../view/ui/menus';
import { input } from '../view/input';
import { clamp01 } from '../math/numbers';
import { memoryOf } from '../stage/memories';
import { makeLevel } from '../stage/level';
import { Audio } from '../view/audio/audio';
import { playSoundAt, updateMusic } from '../view/audio/game_sound';
import { element } from '../view/page';
import { fitScreen, layout, isTouchDevice, orientation } from './screen';
import { SAVE_KEY, store, storeOptions, storedOptions } from './storage';
import { stepEnding, stepTowerPan, stepTitleScene } from '../rules/ending';
import { saveGame, nextLoopSave } from '../rules/save';
import { updateRegion } from '../rules/exploration';
import { respawn } from '../rules/player/death';
import type { Presses } from '../view/input';
import type { Input, Save } from '../rules/types';

/** このページを載せている側が、新しい版に入れ替える時に渡すもの */
interface Carried {
  save: Save | null;
  /** 遊んでいる途中だった */
  // oxlint-disable-next-line id-length -- 前の版のページから受け取る名前なので、変えられない
  on: boolean;
}
declare global {
  interface Window {
    claude?: {
      hot?: {
        data?: Carried;
        snapshot?: (take: () => Carried) => void;
        ready?: (resume: (carried?: Carried | null) => void) => void;
      };
    };
  }
}
let lastTime = 0,
  accumulated = 0,
  previousFrameTime = 0,
  skipsNextCheck = 0,
  isBooted = false;
const frameTimes: number[] = [];
const NO_INPUT: Input = { tilt: 0, angle: 0, aim: null, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };

let warped = 0;
const applyOptions = () => {
  view.shakeScale = ui.options.shake;
  view.brightness = 1 + 0.12 * ui.options.brightness;
  input.haptic = ui.options.vibration;
  Audio.setVolume(ui.options.volume, ui.options.music, 1);
};
ui.saveOptions = () => {
  storeOptions(ui.options);
  applyOptions();
};
input.onAnyPress = () => {
  if (!input.hasInteracted) {
    input.hasInteracted = true;
    try {
      Audio.init();
      applyOptions();
    } catch (error) {
      console.warn('audio', error);
    }
  }
  if (document.visibilityState !== 'hidden') Audio.resume();
};

// ------------------------------------------------------------------ states
let shownSaveTime: number | null = null; // いま見えている世界の、記録の時刻
export const startWorld = (save: Save | null) => {
  clearNotices();
  warped = 0;
  discardPicture();
  view.fade = 0;
  view.white = 0;
  element('picture').style.display = 'none';
  setUpGame(makeLevel(), save);
  showLevel();
  shownSaveTime = save?.t ?? null;
  view.first = 0;
  view.jump = 1;
  view.snap = 1;
};
let isSaveStale = false; // ほかの画面で記録が新しくなった
const reloadIfStale = () => {
  if (isSaveStale && isBooted) {
    isSaveStale = false;
    ui.mode = 'title';
    ui.toTitle();
  }
};
const saveProgress = () => {
  if (isBooted && !isSaveStale && ui.mode !== 'title' && game.player && !game.dead && !game.ended) saveGame();
};
ui.toTitle = () => {
  if (ui.mode === 'pause') saveProgress();
  const save = store.get<Save>(SAVE_KEY);
  ui.cannotSave = !store.isAvailable;
  ui.hasSave = !!save;
  ui.wins = save && save.flags && save.flags.won ? (save.loop || 0) + 1 : 0;
  try {
    startWorld(save);
  } catch (error) {
    console.warn(error);
    ui.hasSave = false;
    startWorld(null);
  }
  openScreen('title');
  ui.confirm = 0;
  view.fade = 1;
  ui.fadeInTime = 0;
};
ui.newGame = () => {
  store.remove(SAVE_KEY);
  ui.lessons = {};
  startWorld(null);
  startPlaying();
};
ui.startNextLoop = () => {
  const old = store.get<Save>(SAVE_KEY);
  if (!old) return;
  const next = nextLoopSave(old);
  // oxlint-disable-next-line id-length -- 端末に残っている名前なので、変えられない
  next.t = Date.now();
  store.set(SAVE_KEY, next);
  startWorld(next);
  startPlaying();
};
ui.continueGame = () => {
  const save = store.get<Save>(SAVE_KEY);
  if (!save || !save.t || save.t !== shownSaveTime) startWorld(save);
  startPlaying();
};
const moveViewToPlayer = () => {
  updateRegion();
  view.jump = 1;
  view.snap = 1;
};
export const startPlaying = () => {
  openScreen('play');
  view.fade = 1;
  ui.fadeInTime = 0;
  view.first = 0;
  moveViewToPlayer();
  input.pressed = {};
};
// ------------------------------------------------------------------ loop
const advanceGame = (skip: boolean, dt: number) => {
  if (game.ended) {
    stepEnding(dt);
    skip = drawEnding();
  } else {
    accumulated = Math.min(accumulated + dt, 0.09);
    while (accumulated >= TICK_SECONDS) {
      rememberPositions();
      stepGame({ ...(ui.mode === 'play' ? input.takeInput() : NO_INPUT), view: view.visibleArea }, TICK_SECONDS);
      accumulated -= TICK_SECONDS;
    }
  }
  if (warped) {
    warped = 0;
    moveViewToPlayer();
    ui.fadeInTime = 0.3;
  } // the doll fetched you back from the depths
  stepTowerPan(dt);
  if (game.dead && game.dead.time > 3.1) {
    view.fade = clamp01((game.dead.time - 3.1) * 2.4);
    if (game.dead.time > 3.7) {
      respawn();
      moveViewToPlayer();
      ui.fadeInTime = 0;
    }
  }
  return skip;
};

const handleMenuInput = (presses: Presses) => {
  const mode = ui.mode;
  if (mode !== 'play' || game.ended) {
    if (presses.pause && !game.ended && mode !== 'title') ui.back();
    else navigateMenu(presses);
    input.pressed = {};
  } else if (presses.pause && !game.dead && !game.ended && !game.sequence) {
    openScreen('pause');
    game.sfx('pause');
  }
};

// 画面のボタンの見た目
// 今の見た目。変わった時だけ書き換える
const shownButtons: { teach: string | null; drops: number; ammo: number } = { teach: null, drops: -1, ammo: -1 };
const setCount = (id: string, count: number) => {
  const badge = element(id);
  badge.textContent = String(count);
  badge.parentElement!.classList.toggle('none', !count);
};
const updateButtons = () => {
  element('use').classList.toggle('show', !!game.prompt && ui.mode === 'play');
  if (ui.teach !== shownButtons.teach) {
    shownButtons.teach = ui.teach;
    for (const button of document.querySelectorAll<HTMLElement>('#keys [data-key]'))
      button.classList.toggle('teach', button.dataset.key === ui.teach);
  }
  document.body.classList.toggle('menu', (ui.mode !== 'play' && ui.mode !== 'found') || !!game.ended);
  /* the card of a find leaves the stick in your hand */ if (game.player) {
    const drops = game.player.drops,
      ammo = Math.floor(game.player.ammo + 0.001);
    if (drops !== shownButtons.drops) setCount('dropCount', (shownButtons.drops = drops));
    if (ammo !== shownButtons.ammo) setCount('ammoCount', (shownButtons.ammo = ammo));
  }
};

// 遅い機械では画質を下げる
const watchSpeed = (now: number, dt: number) => {
  // step down on slow devices
  if (
    ui.mode === 'play' &&
    !game.ended &&
    !view.noAuto &&
    !(ui.options.quality >= 0) &&
    now > 6000 &&
    frameTimes.push(dt) >= 60
  ) {
    const median = frameTimes.sort((first, second) => first - second)[30],
      setQuality = (quality: number) => {
        view.quality = quality;
        layout();
      };
    frameTimes.length = 0;
    if (skipsNextCheck) skipsNextCheck = 0;
    else if (previousFrameTime) {
      if (median > previousFrameTime * 0.9) {
        setQuality(view.quality + 1);
        view.noAuto = 1;
      } else {
        ui.options.autoQuality = view.quality;
        ui.saveOptions();
      }
      previousFrameTime = 0;
    } else if (median > 0.0245 && view.quality > 0) {
      previousFrameTime = median;
      skipsNextCheck = 1;
      setQuality(view.quality - 1);
    }
  }
};

let hasDrawingFailed = false;
const runFrame = (now: number) => {
  requestAnimationFrame(runFrame);
  if (!isBooted) return;
  const dt = Math.min(0.1, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  input.readGamepads();
  input.aimTime -= dt;
  const presses = input.takeMenuPresses();
  handleMenuInput(presses);
  if (ui.fadeInTime !== undefined) {
    ui.fadeInTime += dt;
    view.fade = 1 - clamp01(ui.fadeInTime / 0.9);
    if (ui.fadeInTime > 0.9) ui.fadeInTime = undefined;
  }
  let skip = false;
  if (ui.mode === 'play' || ui.mode === 'rest') {
    skip = advanceGame(skip, dt);
  } else if (ui.mode === 'title') {
    stepTitleScene(dt);
    moveTitleCamera(ui.time);
  }
  if (ui.mode !== 'title' && !isCapturingPicture()) view.override = null;
  if (!skip)
    try {
      drawFrame(dt, ui.mode === 'play' ? accumulated / TICK_SECONDS : 1);
    } catch (error) {
      if (!hasDrawingFailed) {
        hasDrawingFailed = true;
        console.error(error);
      }
    }
  drawUi(dt);
  updateMusic(dt);
  updateButtons();
  watchSpeed(now, dt);
};
const setUp = async () => {
  try {
    const fonts = document.fonts;
    if (fonts && fonts.load)
      await Promise.race([
        Promise.all([fonts.load("16px 'ZantoDot'", '残灯'), fonts.load("40px 'ZantoMin'", '残灯')]).catch(() => 0),
        new Promise((resolve) => setTimeout(resolve, 4000)),
      ]);
    const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
    await setUpViewInSteps(element('world'), breathe);
    await breathe();
    setUpUi(element('overlay'));
    ui.options.brightness = isTouchDevice() ? 1 : 0;
    ui.options.fullscreen = Math.min(screen.width, screen.height) < 600 ? 1 : 0; // タブレットではバーが邪魔にならない
    Object.assign(ui.options, storedOptions());
    view.quality = ui.options.quality >= 0 ? ui.options.quality : (ui.options.autoQuality ?? 2);
    ui.applyQuality = () => {
      view.quality = ui.options.quality >= 0 ? ui.options.quality : (ui.options.autoQuality ?? 2);
      layout();
    };
    applyOptions();
    input.listenToKeys(element('stage'));
    input.listenToTouch(element('pad'), [...document.querySelectorAll<HTMLElement>('[data-key]')]);
    addEventListener(
      'touchstart',
      () => {
        if (!input.touch) {
          input.touch = true;
          input.device = 'touch';
          layout();
        }
      },
      { passive: true },
    );
    addEventListener('touchend', fitScreen);
    orientation?.addEventListener('change', fitScreen);
    if (isTouchDevice()) input.device = 'touch';
    input.aimAt = (clientX, clientY) => {
      const area = element('world').getBoundingClientRect(),
        [screenX, screenY] = toScreen(game.player.x, game.player.y, game.player.z + 0.6);
      return Math.atan2(clientY - area.top - screenY * area.height, clientX - area.left - screenX * area.width);
    };
    addEventListener('focus', () => {
      ui.ignoreClicksUntil = performance.now() + 220;
    });
    input.pressMenu = (clientX, clientY) => {
      if (ui.mode === 'pause' && performance.now() < ui.ignoreClicksUntil) return true;
      /* the click that brings the page back is not a choice */ const area = element('overlay').getBoundingClientRect();
      return ui.mode !== 'play' || game.ended
        ? tapUi((clientX - area.left) / ui.cssScale, (clientY - area.top) / ui.cssScale) || ui.mode !== 'play'
        : false;
    };
    element('stage').addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      event.preventDefault();
      input.onAnyPress?.();
      input.device = 'touch';
      const area = element('overlay').getBoundingClientRect();
      tapUi((event.clientX - area.left) / ui.cssScale, (event.clientY - area.top) / ui.cssScale);
    });
    element('pad').addEventListener('pointerdown', (event) => {
      if (ui.mode !== 'play' || game.ended) {
        const area = element('overlay').getBoundingClientRect();
        tapUi((event.clientX - area.left) / ui.cssScale, (event.clientY - area.top) / ui.cssScale);
      }
    });
    layout();
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const pauseGame = () => {
      if (ui.mode === 'play' && !game.dead && !game.ended && !game.sequence) openScreen('pause');
    };
    let isPortrait = innerHeight > innerWidth;
    addEventListener('resize', () => {
      const isNowPortrait = innerHeight > innerWidth;
      if (isNowPortrait !== isPortrait) {
        isPortrait = isNowPortrait;
        pauseGame();
      }
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 120);
    });
    addEventListener('blur', () => {
      if (input.device !== 'touch') pauseGame();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        saveProgress();
        Audio.suspend();
        if (ui.mode === 'play' && !game.dead && !game.ended && !game.sequence) openScreen('pause');
      } else {
        reloadIfStale();
        if (input.hasInteracted) Audio.resume();
      }
    });
    element('world').addEventListener('webglcontextrestored', () => {
      try {
        setUpView(element('world'));
        view.built = 0;
        showLevel();
        layout();
        element('error').style.display = 'none';
        isBooted = true;
        lastTime = performance.now();
        if (ui.mode === 'play' && !game.dead && !game.ended && !game.sequence) openScreen('pause');
      } catch {
        location.reload();
      }
    });
    element('world').addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      isBooted = false;
      element('error').textContent = '画面の描画が止まりました。ページを読み込み直してください。';
      element('error').style.display = 'flex';
    });
    ui.toTitle();
    isBooted = true;
    element('load').remove();
    lastTime = performance.now();
    // a new version of the hosted page reloads it: take the running game along
    try {
      const hot = window.claude?.hot;
      if (hot) {
        hot.snapshot?.(() => {
          saveProgress();
          // oxlint-disable-next-line id-length -- 前の版のページから受け取る名前なので、変えられない
          return { save: store.get<Save>(SAVE_KEY), on: ui.mode !== 'title' && !game.ended && !game.dead };
        });
        const resume = (carried?: Carried | null) => {
          if (!carried?.save || ui.mode !== 'title') return;
          store.set(SAVE_KEY, carried.save);
          if (carried.on) {
            ui.continueGame();
            openScreen('pause');
          } else ui.toTitle();
        };
        if (hot.ready) hot.ready(resume);
        else resume(hot.data);
      }
    } catch {
      /* not hosted */
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(error);
    element('load').style.display = 'none';
    element('error').textContent =
      reason === 'webgl2'
        ? 'この端末のブラウザは WebGL2 に対応していないため、遊べません。'
        : '起動に失敗しました: ' + reason;
    element('error').style.display = 'flex';
  }
};
// ルールから外への知らせを、描画と画面の表示につなぐ（口の一覧は src/rules/game_state.ts）。
// 音のテストは起動せずに中身だけを使うので、読み込んだだけではつながない（つなぐと、遊んだ記録を書き換えてしまう）
const connect = () => {
  game.sfx = playSoundAt;
  game.say = showMessage;
  game.pop = showGain;
  game.found = openFoundItem;
  game.openRest = openRest;
  game.addParticle = addParticle;
  game.stepParticles = stepParticles;
  game.memoryOf = memoryOf;
  game.show = (notice, named) => {
    if (notice === 'warp') warped = 1;
    else showNotice(notice, named);
  };
  game.vib = (milliseconds) => {
    if (ui.options.vibration) input.rumble(Math.min(80, milliseconds), milliseconds > 40 ? 0.9 : 0.5);
  };
  game.onSave = (save) => {
    // oxlint-disable-next-line id-length -- 端末に残っている名前なので、変えられない
    save.t = Date.now();
    store.set(SAVE_KEY, save);
    ui.hasSave = true;
  };
  addEventListener('storage', (event) => {
    if (event.key === SAVE_KEY && ui.mode !== 'title') isSaveStale = true;
  });
  addEventListener('focus', reloadIfStale);
  addEventListener('pagehide', saveProgress);
};
export const boot = () => {
  connect();
  requestAnimationFrame(runFrame);
  setTimeout(setUp, 30);
};
