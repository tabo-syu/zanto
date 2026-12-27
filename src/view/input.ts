// One input state from keyboard + mouse, gamepad and touch.
import { clamp } from '../math/numbers';
import type { Button, Input } from '../rules/types';
import type { Point2 } from '../math/vector';

/** キー・ボタン・パッドの入力を、まとめて呼ぶ名前 */
export type Key = 'up' | 'down' | 'left' | 'right' | Button | 'use' | 'pause' | 'back';
/** 最後に使った操作の道具。画面の説明を、これに合わせる */
export type Device = 'key' | 'pad' | 'touch';
interface Stick {
  mag: number;
  ang: number;
}
export type Presses = Partial<Record<Key, number>>;
interface InputState {
  dev: Device;
  /** 画面のボタンを出している */
  touch: boolean;
  /** 前の tick から後に押されたキー */
  press: Presses;
  /** 同じものを、画面の操作に渡す分 */
  pressUI: Presses;
  held: Presses;
  /** 画面のスティックと、パッドのスティック。倒していなければ null */
  stick: Stick | null;
  gp: Stick | null;
  /** パッドのスティックが、最後に向いた方向 */
  gq: Key | null;
  pad: Gamepad | null;
  mouse: Point2;
  /** 照準を出しておく残りの時間 */
  aimT: number;
  /** マウスの位置から、狙う向きを出す */
  aimFn: ((x: number, y: number) => number) | null;
  /** 画面のスティックの半径（ドット） */
  stickR: number;
  /** 0: 震わせない */
  haptic: number;
  /** 一度でも何か押された（音を出してよい） */
  woke: boolean;
  /** 何か押された時に呼ぶ（音を始める） */
  any: (() => void) | null;
  /** 画面の項目を押したなら真を返す */
  uiDown: ((x: number, y: number) => boolean) | null;
  down: (k: Key, dev: Device) => void;
  up: (k: Key) => void;
  init: (root: HTMLElement) => void;
  initTouch: (pad: HTMLElement, btns: HTMLElement[]) => void;
  /** 画面の大きさが変わった時に、スティックを置き直す */
  stickRest: () => void;
  poll: () => void;
  rumble: (ms: number, k?: number) => void;
  sample: () => Input;
  takeUI: () => Presses;
}
export const In = {
  dev: 'key',
  touch: false,
  press: {},
  pressUI: {},
  held: {},
  stick: null,
  gp: null,
  gq: null,
  pad: null,
  aimT: 0,
  mouse: { x: 0, y: 0 },
  aimFn: null,
  stickR: 52,
  haptic: 1,
  woke: false,
  any: null,
  uiDown: null,
} as Partial<InputState> as InputState;
const KEY: Record<string, Key> = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  KeyJ: 'attack',
  KeyZ: 'attack',
  KeyK: 'dash',
  Space: 'dash',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyL: 'shoot',
  KeyC: 'shoot',
  KeyX: 'shoot',
  KeyR: 'heal',
  KeyH: 'heal',
  KeyQ: 'heal',
  KeyE: 'use',
  KeyF: 'use',
  Enter: 'use',
  Escape: 'pause',
  KeyP: 'pause',
  Backspace: 'back',
};
const down = (k: Key, dev: Device) => {
  if (!In.held[k]) {
    In.press[k] = 1;
    In.pressUI[k] = 1;
  }
  In.held[k] = 1;
  In.dev = dev;
};
const up = (k: Key) => {
  In.held[k] = 0;
};
const codes = new Set<string>();
In.down = down;
In.up = up;
In.init = (root) => {
  addEventListener('keydown', (e) => {
    const k = KEY[e.code];
    if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    codes.add(e.code);
    if (!e.repeat) down(k, 'key');
    if (e.code === 'Space' && !e.repeat) In.pressUI.use = 1;
    if (!e.repeat) In.any?.();
  });
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, () => In.any?.(), true);
  addEventListener('keyup', (e) => {
    const k = KEY[e.code];
    codes.delete(e.code);
    if (k && ![...codes].some((c) => KEY[c] === k)) up(k);
  });
  addEventListener('blur', () => {
    codes.clear();
    In.held = {};
    In.stick = null;
  });
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      In.mouse.x = e.clientX;
      In.mouse.y = e.clientY;
      In.aimT = 2.5;
    }
  });
  root.addEventListener('mousedown', (e) => {
    In.mouse.x = e.clientX;
    In.mouse.y = e.clientY;
    In.aimT = 6;
    if (In.uiDown?.(e.clientX, e.clientY)) return;
    down(e.button === 2 ? 'shoot' : 'attack', 'key');
    In.any?.();
  });
  addEventListener('mouseup', (e) => up(e.button === 2 ? 'shoot' : 'attack'));
  root.addEventListener('contextmenu', (e) => e.preventDefault());
};
// ---- touch pad: a floating stick and round buttons, laid out by src/app/screen.ts
In.initTouch = (pad, btns) => {
  const base = document.createElement('div'),
    knob = document.createElement('div');
  base.className = 'stick';
  knob.className = 'knob';
  base.appendChild(knob);
  pad.appendChild(base);
  let id: number | null = null,
    ox = 0,
    oy = 0,
    lx = 0,
    ly = 0,
    vx = 0,
    vy = 0;
  const rest = () => {
    const r = pad.getBoundingClientRect();
    if (id !== null) {
      ox = lx - r.left - vx;
      oy = ly - r.top - vy;
      base.style.left = ox + 'px';
      base.style.top = oy + 'px';
      return;
    }
    ox = r.width * (document.body.classList.contains('port') ? 0.5 : 0.33);
    oy = r.height * 0.56;
    base.style.left = ox + 'px';
    base.style.top = oy + 'px';
    knob.style.transform = 'translate(-50%,-50%)';
    base.classList.remove('on');
  };
  In.stickRest = rest;
  const mv = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect();
    let dx = e.clientX - r.left - ox,
      dy = e.clientY - r.top - oy;
    const d = Math.hypot(dx, dy),
      m = In.stickR;
    if (d > m * 1.35) {
      const k = (d - m * 1.35) / d;
      ox += dx * k;
      oy += dy * k;
      base.style.left = ox + 'px';
      base.style.top = oy + 'px';
      dx = e.clientX - r.left - ox;
      dy = e.clientY - r.top - oy;
    }
    lx = e.clientX;
    ly = e.clientY;
    vx = dx;
    vy = dy;
    const q = Math.hypot(dx, dy),
      c = Math.min(1, q / m);
    In.stick = { mag: c < 0.16 ? 0 : clamp((c - 0.16) / 0.62, 0, 1), ang: Math.atan2(dy, dx) };
    const k = Math.min(q, m) / (q || 1);
    knob.style.transform = `translate(calc(-50% + ${dx * k}px),calc(-50% + ${dy * k}px))`;
  };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    In.any?.();
    In.dev = 'touch';
    if (id !== null && pad.hasPointerCapture(id)) return;
    id = e.pointerId;
    pad.setPointerCapture(id);
    const r = pad.getBoundingClientRect();
    ox = e.clientX - r.left;
    oy = e.clientY - r.top;
    base.style.left = ox + 'px';
    base.style.top = oy + 'px';
    base.classList.add('on');
    mv(e);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId === id) mv(e);
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId === id) {
      id = null;
      In.stick = null;
      rest();
    }
  };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  rest();
  // a thumb may slide from one button onto the next without being lifted
  const on = new Map<number, HTMLElement>(),
    keyOf = (b: HTMLElement) => b.dataset.k as Key,
    over = (e: PointerEvent, not: HTMLElement) =>
      btns.find((b) => {
        if (b === not || getComputedStyle(b).pointerEvents === 'none') return false;
        const r = b.getBoundingClientRect();
        return (
          r.width > 4 && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.42
        );
      });
  addEventListener('blur', () => {
    for (const c of on.values()) c.classList.remove('on');
    on.clear();
  });
  for (const b of btns) {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      In.any?.();
      try {
        b.setPointerCapture(e.pointerId);
      } catch {
        /* old browser */
      }
      on.set(e.pointerId, b);
      b.classList.add('on');
      down(keyOf(b), 'touch');
    });
    b.addEventListener('pointermove', (e) => {
      const c = on.get(e.pointerId);
      if (!c) return;
      const n = over(e, c);
      if (n && keyOf(n) !== 'pause') {
        on.set(e.pointerId, n);
        if (![...on.values()].includes(c)) {
          c.classList.remove('on');
          up(keyOf(c));
        }
        n.classList.add('on');
        down(keyOf(n), 'touch');
      }
    });
    const off = (e: PointerEvent) => {
      const c = on.get(e.pointerId) || b;
      on.delete(e.pointerId);
      if ([...on.values()].includes(c)) return;
      c.classList.remove('on');
      up(keyOf(c));
    };
    b.addEventListener('pointerup', off);
    b.addEventListener('pointercancel', off);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
};
// ---- gamepad
const GP: Record<string, Key> = {
  0: 'dash',
  1: 'heal',
  2: 'attack',
  3: 'use',
  4: 'shoot',
  5: 'attack',
  6: 'shoot',
  7: 'shoot',
  9: 'pause',
  8: 'pause',
  12: 'up',
  13: 'down',
  14: 'left',
  15: 'right',
};
const gpPrev: Record<string, boolean> = {};
In.poll = () => {
  let ps: (Gamepad | null)[];
  try {
    ps = navigator.getGamepads ? navigator.getGamepads() : [];
  } catch {
    return;
  }
  In.gp = null;
  const alive = new Set<string>();
  for (const g of ps) {
    if (!g || !g.connected) continue;
    alive.add(String(g.index));
    const x = g.axes[0] || 0,
      y = g.axes[1] || 0,
      m = Math.hypot(x, y);
    if (m > 0.22) {
      In.gp = { mag: clamp((m - 0.22) / 0.68, 0, 1), ang: Math.atan2(y, x) };
      if (m > 0.4) In.dev = 'pad';
    }
    const q = m < 0.6 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
    if (q && q !== In.gq) In.pressUI[q] = 1;
    In.gq = q;
    g.buttons.forEach((b, i) => {
      const k = GP[i];
      if (!k) return;
      const p = b.pressed || b.value > 0.5,
        id = g.index + ':' + i;
      if (p && !gpPrev[id]) {
        down(k, 'pad');
        if (i === 0) {
          In.pressUI.use = 1;
        }
        if (i === 1) In.pressUI.back = 1;
        In.any?.();
      }
      if (!p && gpPrev[id]) up(k);
      gpPrev[id] = p;
    });
    In.pad = g;
  }
  for (const id in gpPrev) {
    const [pad, button] = id.split(':');
    if (gpPrev[id] && !alive.has(pad)) {
      gpPrev[id] = false;
      up(GP[button]);
    }
  }
};
In.rumble = (ms, k = 0.6) => {
  const g = In.dev === 'pad' && In.pad;
  try {
    if (g && g.vibrationActuator)
      void g.vibrationActuator.playEffect('dual-rumble', {
        duration: ms * 3,
        strongMagnitude: k,
        weakMagnitude: k * 0.7,
      });
    else if (In.dev === 'touch' && navigator.vibrate && In.haptic !== 0) navigator.vibrate(ms);
  } catch {
    /* not available */
  }
};
// ---- one sample per simulation tick; presses are delivered exactly once
In.sample = () => {
  const h = In.held,
    I: Input = { tilt: 0, angle: 0, aim: null };
  const x = (h.right ? 1 : 0) - (h.left ? 1 : 0),
    y = (h.down ? 1 : 0) - (h.up ? 1 : 0);
  if (x || y) {
    I.tilt = 1;
    I.angle = Math.atan2(y, x);
  }
  if (In.gp && In.gp.mag > I.tilt) {
    I.tilt = In.gp.mag;
    I.angle = In.gp.ang;
  }
  if (In.stick) {
    I.tilt = In.stick.mag;
    I.angle = In.stick.ang;
  }
  if (In.dev === 'key' && In.aimT > 0 && In.aimFn) I.aim = In.aimFn(In.mouse.x, In.mouse.y);
  for (const k of ['attack', 'dash', 'shoot', 'heal', 'use'] as const) I[k] = In.press[k] || 0;
  I.attackHeld = h.attack ? 1 : 0;
  if (In.dev === 'touch') I.touch = true;
  In.press = {};
  return I;
};
In.takeUI = () => {
  const p = In.pressUI;
  In.pressUI = {};
  return p;
};
