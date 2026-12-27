// 起動と、毎フレームの進行。ルール、描画、画面の表示、音、入力をつなぐ
import { game } from '../rules/game_state';
import { TICK_SECONDS, stepGame, setUpGame } from '../rules/game';
import { drawEnding, discardPicture, isCapturingPicture } from '../view/scene/ending_picture';
import { view, rememberPositions } from '../view/scene/view_state';
import { showLevel, setUpViewInSteps, setUpView } from '../view/scene/setup';
import { drawFrame } from '../view/scene/frame';
import { moveTitleCamera, toScreen } from '../view/scene/camera';
import { addParticle, stepParticles } from '../view/scene/particles';
import { UI } from '../view/ui/ui_state';
import { clearNotices, showMessage, showGain, showNotice } from '../view/ui/notices';
import { openScreen, tapUi } from '../view/ui/menu';
import { navigateMenu } from '../view/ui/navigation';
import { drawUi } from '../view/ui/ui';
import { setUpUi } from '../view/ui/canvas';
import { openFoundItem } from '../view/ui/belongings';
import { openRest } from '../view/ui/menus';
import { In } from '../view/input';
import { clamp01 } from '../math/numbers';
import { memoryOf } from '../stage/memories';
import { makeLevel } from '../stage/level';
import { Audio } from '../view/audio/audio';
import { playSoundAt, updateMusic } from '../view/audio/game_sound';
import { element } from '../view/page';
import { fitScreen, layout, touchLike, turned } from './screen';
import { OPTIONS_KEY, SAVE_KEY, store } from './storage';
import { stepEnding, stepTowerPan, stepTitleScene } from '../rules/ending';
import { saveGame, nextLoopSave } from '../rules/save';
import { updateRegion } from '../rules/exploration';
import { respawn } from '../rules/player/death';
import type { Presses } from '../view/input';
import type { Options } from '../view/ui/ui_state';
import type { Input, Save } from '../rules/types';

/** このページを載せている側が、新しい版に入れ替える時に渡すもの */
interface Carried {
  save: Save | null;
  /** 遊んでいる途中だった */
  on: boolean;
}
declare global {
  interface Window {
    claude?: {
      hot?: {
        data?: Carried;
        snapshot?: (take: () => Carried) => void;
        ready?: (back: (d?: Carried | null) => void) => void;
      };
    };
  }
}
let last = 0,
  acc = 0,
  was = 0,
  skipT = 0,
  booted = false;
const slow: number[] = [];
const I0: Input = { tilt: 0, angle: 0, aim: null, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };

let warped = 0;
const applyOpt = () => {
  view.shakeK = UI.opt.shake;
  view.lum = 1 + 0.12 * UI.opt.lum;
  In.haptic = UI.opt.hap;
  Audio.setVolume(UI.opt.vol, UI.opt.mus, 1);
};
UI.saveOpt = () => {
  store.set(OPTIONS_KEY, UI.opt);
  applyOpt();
};
In.any = () => {
  if (!In.woke) {
    In.woke = true;
    try {
      Audio.init();
      applyOpt();
    } catch (e) {
      console.warn('audio', e);
    }
  }
  if (document.visibilityState !== 'hidden') Audio.resume();
};

// ------------------------------------------------------------------ states
let shown: number | null = null; // いま見えている世界の、記録の時刻
export const world = (save: Save | null) => {
  clearNotices();
  warped = 0;
  discardPicture();
  view.fade = 0;
  view.white = 0;
  element('pic').style.display = 'none';
  setUpGame(makeLevel(), save);
  showLevel();
  shown = save?.t ?? null;
  view.first = 0;
  view.jump = 1;
  view.snap = 1;
};
let stale = false; // ほかの画面で記録が新しくなった
const fresh = () => {
  if (stale && booted) {
    stale = false;
    UI.mode = 'title';
    UI.toTitle();
  }
};
const keep = () => {
  if (booted && !stale && UI.mode !== 'title' && game.player && !game.dead && !game.ended) saveGame();
};
UI.toTitle = () => {
  if (UI.mode === 'pause') keep();
  const s = store.get<Save>(SAVE_KEY);
  UI.noSave = !store.ok;
  UI.hasSave = !!s;
  UI.won = s && s.flags && s.flags.won ? (s.loop || 0) + 1 : 0;
  try {
    world(s);
  } catch (e) {
    console.warn(e);
    UI.hasSave = false;
    world(null);
  }
  openScreen('title');
  UI.confirm = 0;
  view.fade = 1;
  UI.fade = 0;
};
UI.newGame = () => {
  store.del(SAVE_KEY);
  UI.hint = {};
  world(null);
  start();
};
UI.loop = () => {
  const old = store.get<Save>(SAVE_KEY);
  if (!old) return;
  const s = nextLoopSave(old);
  s.t = Date.now();
  store.set(SAVE_KEY, s);
  world(s);
  start();
};
UI.cont = () => {
  const s = store.get<Save>(SAVE_KEY);
  if (!s || !s.t || s.t !== shown) world(s);
  start();
};
const land = () => {
  updateRegion();
  view.jump = 1;
  view.snap = 1;
};
export const start = () => {
  openScreen('play');
  view.fade = 1;
  UI.fade = 0;
  view.first = 0;
  land();
  In.press = {};
};
// ------------------------------------------------------------------ loop
const play = (skip: boolean, dt: number) => {
  if (game.ended) {
    stepEnding(dt);
    skip = drawEnding();
  } else {
    acc = Math.min(acc + dt, 0.09);
    while (acc >= TICK_SECONDS) {
      rememberPositions();
      stepGame({ ...(UI.mode === 'play' ? In.sample() : I0), view: view.view }, TICK_SECONDS);
      acc -= TICK_SECONDS;
    }
  }
  if (warped) {
    warped = 0;
    land();
    UI.fade = 0.3;
  } // the doll fetched you back from the depths
  stepTowerPan(dt);
  if (game.dead && game.dead.time > 3.1) {
    view.fade = clamp01((game.dead.time - 3.1) * 2.4);
    if (game.dead.time > 3.7) {
      respawn();
      land();
      UI.fade = 0;
    }
  }
  return skip;
};

const menuInput = (ui: Presses) => {
  const m = UI.mode;
  if (m !== 'play' || game.ended) {
    if (ui.pause && !game.ended && m !== 'title') UI.back();
    else navigateMenu(ui);
    In.press = {};
  } else if (ui.pause && !game.dead && !game.ended && !game.sequence) {
    openScreen('pause');
    game.sfx('pause');
  }
};

// 画面のボタンの見た目
// 今の見た目。変わった時だけ書き換える
const seen: { teach: string | null; drops: number; ammo: number } = { teach: null, drops: -1, ammo: -1 };
const setCount = (id: string, n: number) => {
  const e = element(id);
  e.textContent = String(n);
  e.parentElement!.classList.toggle('none', !n);
};
const updateButtons = () => {
  element('use').classList.toggle('show', !!game.prompt && UI.mode === 'play');
  if (UI.teach !== seen.teach) {
    seen.teach = UI.teach;
    for (const b of document.querySelectorAll<HTMLElement>('#keys [data-k]'))
      b.classList.toggle('teach', b.dataset.k === UI.teach);
  }
  document.body.classList.toggle('menu', (UI.mode !== 'play' && UI.mode !== 'found') || !!game.ended);
  /* the card of a find leaves the stick in your hand */ if (game.player) {
    const a = game.player.drops,
      b = Math.floor(game.player.ammo + 0.001);
    if (a !== seen.drops) setCount('nHeal', (seen.drops = a));
    if (b !== seen.ammo) setCount('nShot', (seen.ammo = b));
  }
};

// 遅い機械では画質を下げる
const watchSpeed = (now: number, dt: number) => {
  // step down on slow devices
  if (UI.mode === 'play' && !game.ended && !view.noAuto && !(UI.opt.q >= 0) && now > 6000 && slow.push(dt) >= 60) {
    const m = slow.sort((a, b) => a - b)[30],
      set = (q: number) => {
        view.quality = q;
        layout();
      };
    slow.length = 0;
    if (skipT) skipT = 0;
    else if (was) {
      if (m > was * 0.9) {
        set(view.quality + 1);
        view.noAuto = 1;
      } else {
        UI.opt.qa = view.quality;
        UI.saveOpt();
      }
      was = 0;
    } else if (m > 0.0245 && view.quality > 0) {
      was = m;
      skipT = 1;
      set(view.quality - 1);
    }
  }
};

let failed = false;
const frame = (now: number) => {
  requestAnimationFrame(frame);
  if (!booted) return;
  const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
  last = now;
  In.poll();
  In.aimT -= dt;
  const ui = In.takeUI();
  menuInput(ui);
  if (UI.fade !== undefined) {
    UI.fade += dt;
    view.fade = 1 - clamp01(UI.fade / 0.9);
    if (UI.fade > 0.9) UI.fade = undefined;
  }
  let skip = false;
  if (UI.mode === 'play' || UI.mode === 'rest') {
    skip = play(skip, dt);
  } else if (UI.mode === 'title') {
    stepTitleScene(dt);
    moveTitleCamera(UI.t);
  }
  if (UI.mode !== 'title' && !isCapturingPicture()) view.override = null;
  if (!skip)
    try {
      drawFrame(dt, UI.mode === 'play' ? acc / TICK_SECONDS : 1);
    } catch (err) {
      if (!failed) {
        failed = true;
        console.error(err);
      }
    }
  drawUi(dt);
  updateMusic(dt);
  updateButtons();
  watchSpeed(now, dt);
};
const load = async () => {
  try {
    const f = document.fonts;
    if (f && f.load)
      await Promise.race([
        Promise.all([f.load("16px 'ZantoDot'", '残灯'), f.load("40px 'ZantoMin'", '残灯')]).catch(() => 0),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
    const breathe = () => new Promise<void>((r) => setTimeout(r, 0));
    await setUpViewInSteps(element('c'), breathe);
    await breathe();
    setUpUi(element('u'));
    UI.opt.lum = touchLike() ? 1 : 0;
    UI.opt.full = Math.min(screen.width, screen.height) < 600 ? 1 : 0; // タブレットではバーが邪魔にならない
    Object.assign(UI.opt, store.get<Options & { t?: number }>(OPTIONS_KEY));
    view.quality = UI.opt.q >= 0 ? UI.opt.q : (UI.opt.qa ?? 2);
    UI.setQ = () => {
      view.quality = UI.opt.q >= 0 ? UI.opt.q : (UI.opt.qa ?? 2);
      layout();
    };
    applyOpt();
    In.init(element('stage'));
    In.initTouch(element('pad'), [...document.querySelectorAll<HTMLElement>('[data-k]')]);
    addEventListener(
      'touchstart',
      () => {
        if (!In.touch) {
          In.touch = true;
          In.dev = 'touch';
          layout();
        }
      },
      { passive: true },
    );
    addEventListener('touchend', fitScreen);
    turned?.addEventListener('change', fitScreen);
    if (touchLike()) In.dev = 'touch';
    In.aimFn = (cx, cy) => {
      const r = element('c').getBoundingClientRect(),
        [u, v] = toScreen(game.player.x, game.player.y, game.player.z + 0.6);
      return Math.atan2(cy - r.top - v * r.height, cx - r.left - u * r.width);
    };
    addEventListener('focus', () => {
      UI.deaf = performance.now() + 220;
    });
    In.uiDown = (cx, cy) => {
      if (UI.mode === 'pause' && performance.now() < UI.deaf) return true;
      /* the click that brings the page back is not a choice */ const r = element('u').getBoundingClientRect();
      return UI.mode !== 'play' || game.ended
        ? tapUi((cx - r.left) / UI.k, (cy - r.top) / UI.k) || UI.mode !== 'play'
        : false;
    };
    element('stage').addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      In.any?.();
      In.dev = 'touch';
      const r = element('u').getBoundingClientRect();
      tapUi((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
    });
    element('pad').addEventListener('pointerdown', (e) => {
      if (UI.mode !== 'play' || game.ended) {
        const r = element('u').getBoundingClientRect();
        tapUi((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
      }
    });
    layout();
    let rt: ReturnType<typeof setTimeout> | undefined;
    const halt = () => {
      if (UI.mode === 'play' && !game.dead && !game.ended && !game.sequence) openScreen('pause');
    };
    let tall = innerHeight > innerWidth;
    addEventListener('resize', () => {
      const q = innerHeight > innerWidth;
      if (q !== tall) {
        tall = q;
        halt();
      }
      clearTimeout(rt);
      rt = setTimeout(layout, 120);
    });
    addEventListener('blur', () => {
      if (In.dev !== 'touch') halt();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        keep();
        Audio.suspend();
        if (UI.mode === 'play' && !game.dead && !game.ended && !game.sequence) openScreen('pause');
      } else {
        fresh();
        if (In.woke) Audio.resume();
      }
    });
    element('c').addEventListener('webglcontextrestored', () => {
      try {
        setUpView(element('c'));
        view.built = 0;
        showLevel();
        layout();
        element('err').style.display = 'none';
        booted = true;
        last = performance.now();
        if (UI.mode === 'play' && !game.dead && !game.ended && !game.sequence) openScreen('pause');
      } catch {
        location.reload();
      }
    });
    element('c').addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      booted = false;
      element('err').textContent = '画面の描画が止まりました。ページを読み込み直してください。';
      element('err').style.display = 'flex';
    });
    UI.toTitle();
    booted = true;
    element('load').remove();
    last = performance.now();
    // a new version of the hosted page reloads it: take the running game along
    try {
      const h = window.claude?.hot;
      if (h) {
        h.snapshot?.(() => {
          keep();
          return { save: store.get<Save>(SAVE_KEY), on: UI.mode !== 'title' && !game.ended && !game.dead };
        });
        const back = (d?: Carried | null) => {
          if (!d?.save || UI.mode !== 'title') return;
          store.set(SAVE_KEY, d.save);
          if (d.on) {
            UI.cont();
            openScreen('pause');
          } else UI.toTitle();
        };
        if (h.ready) h.ready(back);
        else back(h.data);
      }
    } catch {
      /* not hosted */
    }
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    console.error(e);
    element('load').style.display = 'none';
    element('err').textContent =
      why === 'webgl2'
        ? 'この端末のブラウザは WebGL2 に対応していないため、遊べません。'
        : '起動に失敗しました: ' + why;
    element('err').style.display = 'flex';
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
  game.show = (what, o) => {
    if (what === 'warp') warped = 1;
    else showNotice(what, o);
  };
  game.vib = (ms) => {
    if (UI.opt.hap) In.rumble(Math.min(80, ms), ms > 40 ? 0.9 : 0.5);
  };
  game.onSave = (s) => {
    s.t = Date.now();
    store.set(SAVE_KEY, s);
    UI.hasSave = true;
  };
  addEventListener('storage', (e) => {
    if (e.key === SAVE_KEY && UI.mode !== 'title') stale = true;
  });
  addEventListener('focus', fresh);
  addEventListener('pagehide', keep);
};
export const boot = () => {
  connect();
  requestAnimationFrame(frame);
  setTimeout(load, 30);
};
