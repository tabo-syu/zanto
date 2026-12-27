// One input state from keyboard + mouse, gamepad and touch.
import { clamp } from '../math/numbers';
import type { Button, Input } from '../rules/types';
import type { Point2 } from '../math/vector';

/** キー・ボタン・パッドの入力を、まとめて呼ぶ名前 */
export type Key = 'up' | 'down' | 'left' | 'right' | Button | 'use' | 'pause' | 'back';
/** 最後に使った操作の道具。画面の説明を、これに合わせる */
export type Device = 'key' | 'pad' | 'touch';
interface Stick {
  tilt: number;
  angle: number;
}
export type Presses = Partial<Record<Key, number>>;
interface InputState {
  device: Device;
  /** 画面のボタンを出している */
  touch: boolean;
  /** 前の tick から後に押されたキー */
  pressed: Presses;
  /** 同じものを、画面の操作に渡す分 */
  pressedInMenu: Presses;
  held: Presses;
  /** 画面のスティックと、パッドのスティック。倒していなければ null */
  stick: Stick | null;
  padStick: Stick | null;
  /** パッドのスティックが、最後に向いた方向 */
  padDirection: Key | null;
  gamepad: Gamepad | null;
  mouse: Point2;
  /** 照準を出しておく残りの時間 */
  aimTime: number;
  /** マウスの位置から、狙う向きを出す */
  aimAt: ((x: number, y: number) => number) | null;
  /** 画面のスティックの半径（ドット） */
  stickRadius: number;
  /** 0: 震わせない */
  haptic: number;
  /** 一度でも何か押された（音を出してよい） */
  hasInteracted: boolean;
  /** 何か押された時に呼ぶ（音を始める） */
  onAnyPress: (() => void) | null;
  /** 画面の項目を押したなら真を返す */
  pressMenu: ((x: number, y: number) => boolean) | null;
  press: (key: Key, device: Device) => void;
  release: (key: Key) => void;
  listenToKeys: (root: HTMLElement) => void;
  listenToTouch: (pad: HTMLElement, buttons: HTMLElement[]) => void;
  /** 画面の大きさが変わった時に、スティックを置き直す */
  resetStick: () => void;
  readGamepads: () => void;
  rumble: (milliseconds: number, strength?: number) => void;
  takeInput: () => Input;
  takeMenuPresses: () => Presses;
}
export const input = {
  device: 'key',
  touch: false,
  pressed: {},
  pressedInMenu: {},
  held: {},
  stick: null,
  padStick: null,
  padDirection: null,
  gamepad: null,
  aimTime: 0,
  mouse: { x: 0, y: 0 },
  aimAt: null,
  stickRadius: 52,
  haptic: 1,
  hasInteracted: false,
  onAnyPress: null,
  pressMenu: null,
} as Partial<InputState> as InputState;
const KEYS: Record<string, Key> = {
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
const press = (key: Key, device: Device) => {
  if (!input.held[key]) {
    input.pressed[key] = 1;
    input.pressedInMenu[key] = 1;
  }
  input.held[key] = 1;
  input.device = device;
};
const release = (key: Key) => {
  input.held[key] = 0;
};
const heldCodes = new Set<string>();
input.press = press;
input.release = release;
input.listenToKeys = (root) => {
  addEventListener('keydown', (event) => {
    const key = KEYS[event.code];
    if (!key || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    heldCodes.add(event.code);
    if (!event.repeat) press(key, 'key');
    if (event.code === 'Space' && !event.repeat) input.pressedInMenu.use = 1;
    if (!event.repeat) input.onAnyPress?.();
  });
  for (const type of ['pointerup', 'click', 'keydown']) addEventListener(type, () => input.onAnyPress?.(), true);
  addEventListener('keyup', (event) => {
    const key = KEYS[event.code];
    heldCodes.delete(event.code);
    if (key && ![...heldCodes].some((code) => KEYS[code] === key)) release(key);
  });
  addEventListener('blur', () => {
    heldCodes.clear();
    input.held = {};
    input.stick = null;
  });
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') {
      input.mouse.x = event.clientX;
      input.mouse.y = event.clientY;
      input.aimTime = 2.5;
    }
  });
  root.addEventListener('mousedown', (event) => {
    input.mouse.x = event.clientX;
    input.mouse.y = event.clientY;
    input.aimTime = 6;
    if (input.pressMenu?.(event.clientX, event.clientY)) return;
    press(event.button === 2 ? 'shoot' : 'attack', 'key');
    input.onAnyPress?.();
  });
  addEventListener('mouseup', (event) => release(event.button === 2 ? 'shoot' : 'attack'));
  root.addEventListener('contextmenu', (event) => event.preventDefault());
};
// ---- touch pad: a floating stick and round buttons, laid out by src/app/screen.ts
input.listenToTouch = (pad, buttons) => {
  const base = document.createElement('div'),
    knob = document.createElement('div');
  base.className = 'stick';
  knob.className = 'knob';
  base.appendChild(knob);
  pad.appendChild(base);
  let pointerId: number | null = null,
    centerX = 0,
    centerY = 0,
    lastX = 0,
    lastY = 0,
    knobX = 0,
    knobY = 0;
  const resetStick = () => {
    const area = pad.getBoundingClientRect();
    if (pointerId !== null) {
      centerX = lastX - area.left - knobX;
      centerY = lastY - area.top - knobY;
      base.style.left = centerX + 'px';
      base.style.top = centerY + 'px';
      return;
    }
    centerX = area.width * (document.body.classList.contains('port') ? 0.5 : 0.33);
    centerY = area.height * 0.56;
    base.style.left = centerX + 'px';
    base.style.top = centerY + 'px';
    knob.style.transform = 'translate(-50%,-50%)';
    base.classList.remove('on');
  };
  input.resetStick = resetStick;
  const moveStick = (event: PointerEvent) => {
    const area = pad.getBoundingClientRect();
    let deltaX = event.clientX - area.left - centerX,
      deltaY = event.clientY - area.top - centerY;
    const distance = Math.hypot(deltaX, deltaY),
      radius = input.stickRadius;
    if (distance > radius * 1.35) {
      const excess = (distance - radius * 1.35) / distance;
      centerX += deltaX * excess;
      centerY += deltaY * excess;
      base.style.left = centerX + 'px';
      base.style.top = centerY + 'px';
      deltaX = event.clientX - area.left - centerX;
      deltaY = event.clientY - area.top - centerY;
    }
    lastX = event.clientX;
    lastY = event.clientY;
    knobX = deltaX;
    knobY = deltaY;
    const length = Math.hypot(deltaX, deltaY),
      ratio = Math.min(1, length / radius);
    input.stick = { tilt: ratio < 0.16 ? 0 : clamp((ratio - 0.16) / 0.62, 0, 1), angle: Math.atan2(deltaY, deltaX) };
    const scale = Math.min(length, radius) / (length || 1);
    knob.style.transform = `translate(calc(-50% + ${deltaX * scale}px),calc(-50% + ${deltaY * scale}px))`;
  };
  pad.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    input.onAnyPress?.();
    input.device = 'touch';
    if (pointerId !== null && pad.hasPointerCapture(pointerId)) return;
    pointerId = event.pointerId;
    pad.setPointerCapture(pointerId);
    const area = pad.getBoundingClientRect();
    centerX = event.clientX - area.left;
    centerY = event.clientY - area.top;
    base.style.left = centerX + 'px';
    base.style.top = centerY + 'px';
    base.classList.add('on');
    moveStick(event);
  });
  pad.addEventListener('pointermove', (event) => {
    if (event.pointerId === pointerId) moveStick(event);
  });
  const end = (event: PointerEvent) => {
    if (event.pointerId === pointerId) {
      pointerId = null;
      input.stick = null;
      resetStick();
    }
  };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  resetStick();
  // a thumb may slide from one button onto the next without being lifted
  const pressedButtons = new Map<number, HTMLElement>(),
    keyOf = (button: HTMLElement) => button.dataset.key as Key,
    buttonUnder = (event: PointerEvent, except: HTMLElement) =>
      buttons.find((button) => {
        if (button === except || getComputedStyle(button).pointerEvents === 'none') return false;
        const area = button.getBoundingClientRect();
        return (
          area.width > 4 &&
          Math.hypot(event.clientX - area.left - area.width / 2, event.clientY - area.top - area.height / 2) <
            area.width * 0.42
        );
      });
  addEventListener('blur', () => {
    for (const button of pressedButtons.values()) button.classList.remove('on');
    pressedButtons.clear();
  });
  for (const button of buttons) {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      input.onAnyPress?.();
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        /* old browser */
      }
      pressedButtons.set(event.pointerId, button);
      button.classList.add('on');
      press(keyOf(button), 'touch');
    });
    button.addEventListener('pointermove', (event) => {
      const current = pressedButtons.get(event.pointerId);
      if (!current) return;
      const next = buttonUnder(event, current);
      if (next && keyOf(next) !== 'pause') {
        pressedButtons.set(event.pointerId, next);
        if (![...pressedButtons.values()].includes(current)) {
          current.classList.remove('on');
          release(keyOf(current));
        }
        next.classList.add('on');
        press(keyOf(next), 'touch');
      }
    });
    const releaseButton = (event: PointerEvent) => {
      const current = pressedButtons.get(event.pointerId) || button;
      pressedButtons.delete(event.pointerId);
      if ([...pressedButtons.values()].includes(current)) return;
      current.classList.remove('on');
      release(keyOf(current));
    };
    button.addEventListener('pointerup', releaseButton);
    button.addEventListener('pointercancel', releaseButton);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  }
};
// ---- gamepad
const PAD_BUTTONS: Record<string, Key> = {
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
const wasPadPressed: Record<string, boolean> = {};
input.readGamepads = () => {
  let gamepads: (Gamepad | null)[];
  try {
    gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  } catch {
    return;
  }
  input.padStick = null;
  const alive = new Set<string>();
  for (const gamepad of gamepads) {
    if (!gamepad || !gamepad.connected) continue;
    alive.add(String(gamepad.index));
    const x = gamepad.axes[0] || 0,
      y = gamepad.axes[1] || 0,
      tilt = Math.hypot(x, y);
    if (tilt > 0.22) {
      input.padStick = { tilt: clamp((tilt - 0.22) / 0.68, 0, 1), angle: Math.atan2(y, x) };
      if (tilt > 0.4) input.device = 'pad';
    }
    const direction =
      tilt < 0.6 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
    if (direction && direction !== input.padDirection) input.pressedInMenu[direction] = 1;
    input.padDirection = direction;
    gamepad.buttons.forEach((button, i) => {
      const key = PAD_BUTTONS[i];
      if (!key) return;
      const isPressed = button.pressed || button.value > 0.5,
        name = gamepad.index + ':' + i;
      if (isPressed && !wasPadPressed[name]) {
        press(key, 'pad');
        if (i === 0) {
          input.pressedInMenu.use = 1;
        }
        if (i === 1) input.pressedInMenu.back = 1;
        input.onAnyPress?.();
      }
      if (!isPressed && wasPadPressed[name]) release(key);
      wasPadPressed[name] = isPressed;
    });
    input.gamepad = gamepad;
  }
  for (const id in wasPadPressed) {
    const [pad, button] = id.split(':');
    if (wasPadPressed[id] && !alive.has(pad)) {
      wasPadPressed[id] = false;
      release(PAD_BUTTONS[button]);
    }
  }
};
input.rumble = (milliseconds, strength = 0.6) => {
  const gamepad = input.device === 'pad' && input.gamepad;
  try {
    if (gamepad && gamepad.vibrationActuator)
      void gamepad.vibrationActuator.playEffect('dual-rumble', {
        duration: milliseconds * 3,
        strongMagnitude: strength,
        weakMagnitude: strength * 0.7,
      });
    else if (input.device === 'touch' && navigator.vibrate && input.haptic !== 0) navigator.vibrate(milliseconds);
  } catch {
    /* not available */
  }
};
// ---- one sample per simulation tick; presses are delivered exactly once
input.takeInput = () => {
  const held = input.held,
    result: Input = { tilt: 0, angle: 0, aim: null };
  const x = (held.right ? 1 : 0) - (held.left ? 1 : 0),
    y = (held.down ? 1 : 0) - (held.up ? 1 : 0);
  if (x || y) {
    result.tilt = 1;
    result.angle = Math.atan2(y, x);
  }
  if (input.padStick && input.padStick.tilt > result.tilt) {
    result.tilt = input.padStick.tilt;
    result.angle = input.padStick.angle;
  }
  if (input.stick) {
    result.tilt = input.stick.tilt;
    result.angle = input.stick.angle;
  }
  if (input.device === 'key' && input.aimTime > 0 && input.aimAt)
    result.aim = input.aimAt(input.mouse.x, input.mouse.y);
  for (const key of ['attack', 'dash', 'shoot', 'heal', 'use'] as const) result[key] = input.pressed[key] || 0;
  result.attackHeld = held.attack ? 1 : 0;
  if (input.device === 'touch') result.touch = true;
  input.pressed = {};
  return result;
};
input.takeMenuPresses = () => {
  const presses = input.pressedInMenu;
  input.pressedInMenu = {};
  return presses;
};
