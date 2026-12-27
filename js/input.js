'use strict';
// One input state from keyboard + mouse, gamepad and touch.
(() => {
  const { clamp } = Z;
  const In = (Z.In = {
    dev: 'key',
    mag: 0,
    ang: 0,
    touch: false,
    press: {},
    held: {},
    nav: [0, 0],
    stick: null,
    aimT: 0,
    mouse: { x: 0, y: 0 },
    aimFn: null,
  });
  const KEY = {
    KeyW: 'up',
    ArrowUp: 'up',
    KeyS: 'down',
    ArrowDown: 'down',
    KeyA: 'left',
    ArrowLeft: 'left',
    KeyD: 'right',
    ArrowRight: 'right',
    KeyJ: 'atk',
    KeyZ: 'atk',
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
  const down = (k, dev) => {
    if (!In.held[k]) {
      In.press[k] = 1;
      In.pressUI = In.pressUI || {};
      In.pressUI[k] = 1;
    }
    In.held[k] = 1;
    In.dev = dev;
  };
  const up = (k) => {
    In.held[k] = 0;
  };
  const codes = {};
  In.down = down;
  In.up = up;
  In.init = (root) => {
    addEventListener('keydown', (e) => {
      const k = KEY[e.code];
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      codes[e.code] = 1;
      if (!e.repeat) down(k, 'key');
      if (e.code === 'Space' && !e.repeat) In.pressUI.use = 1;
      if (!e.repeat) In.any && In.any();
    });
    for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, () => In.any && In.any(), true);
    addEventListener('keyup', (e) => {
      const k = KEY[e.code];
      delete codes[e.code];
      if (k && !Object.keys(codes).some((c) => KEY[c] === k)) up(k);
    });
    addEventListener('blur', () => {
      for (const c in codes) delete codes[c];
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
      if (In.uiDown && In.uiDown(e.clientX, e.clientY)) return;
      down(e.button === 2 ? 'shoot' : 'atk', 'key');
      In.any && In.any();
    });
    addEventListener('mouseup', (e) => up(e.button === 2 ? 'shoot' : 'atk'));
    root.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  // ---- touch pad: a floating stick and round buttons, laid out by main.js
  In.initTouch = (pad, btns) => {
    const base = document.createElement('div'),
      knob = document.createElement('div');
    base.className = 'stick';
    knob.className = 'knob';
    base.appendChild(knob);
    pad.appendChild(base);
    let id = null,
      ox = 0,
      oy = 0,
      lx = 0,
      ly = 0,
      vx = 0,
      vy = 0;
    const R = () => In.stickR || 52;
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
    const mv = (e) => {
      const r = pad.getBoundingClientRect();
      let dx = e.clientX - r.left - ox,
        dy = e.clientY - r.top - oy;
      const d = Math.hypot(dx, dy),
        m = R();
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
      In.any && In.any();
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
    const end = (e) => {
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
    const on = new Map(),
      over = (e, not) =>
        btns.find((b) => {
          if (b === not || getComputedStyle(b).pointerEvents === 'none') return false;
          const r = b.getBoundingClientRect();
          return (
            r.width > 4 &&
            Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.42
          );
        });
    addEventListener('blur', () => {
      for (const c of on.values()) c.classList.remove('on');
      on.clear();
    });
    for (const b of btns) {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        In.any && In.any();
        try {
          b.setPointerCapture(e.pointerId);
        } catch (_) {
          /* old browser */
        }
        on.set(e.pointerId, b);
        b.classList.add('on');
        down(b.dataset.k, 'touch');
      });
      b.addEventListener('pointermove', (e) => {
        const c = on.get(e.pointerId);
        if (!c) return;
        const n = over(e, c);
        if (n && n.dataset.k !== 'pause') {
          on.set(e.pointerId, n);
          if (![...on.values()].includes(c)) {
            c.classList.remove('on');
            up(c.dataset.k);
          }
          n.classList.add('on');
          down(n.dataset.k, 'touch');
        }
      });
      const off = (e) => {
        const c = on.get(e.pointerId) || b;
        on.delete(e.pointerId);
        if ([...on.values()].includes(c)) return;
        c.classList.remove('on');
        up(c.dataset.k);
      };
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  };
  // ---- gamepad
  const GP = {
    0: 'dash',
    1: 'heal',
    2: 'atk',
    3: 'use',
    4: 'shoot',
    5: 'atk',
    6: 'shoot',
    7: 'shoot',
    9: 'pause',
    8: 'pause',
    12: 'up',
    13: 'down',
    14: 'left',
    15: 'right',
  };
  const gpPrev = {};
  In.poll = () => {
    let ps = [];
    try {
      ps = navigator.getGamepads ? navigator.getGamepads() : [];
    } catch (_) {
      return;
    }
    In.gp = null;
    const alive = {};
    for (const g of ps) {
      if (!g || !g.connected) continue;
      alive[g.index] = 1;
      const x = g.axes[0] || 0,
        y = g.axes[1] || 0,
        m = Math.hypot(x, y);
      if (m > 0.22) {
        In.gp = { mag: clamp((m - 0.22) / 0.68, 0, 1), ang: Math.atan2(y, x) };
        if (m > 0.4) In.dev = 'pad';
      }
      const q = m < 0.6 ? 0 : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
      if (q && q !== In.gq) (In.pressUI = In.pressUI || {})[q] = 1;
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
          In.any && In.any();
        }
        if (!p && gpPrev[id]) up(k);
        gpPrev[id] = p;
      });
      In.pad = g;
    }
    for (const id in gpPrev)
      if (gpPrev[id] && !alive[id.split(':')[0]]) {
        gpPrev[id] = false;
        up(GP[id.split(':')[1]]);
      }
  };
  In.rumble = (ms, k = 0.6) => {
    const g = In.dev === 'pad' && In.pad;
    try {
      if (g && g.vibrationActuator)
        g.vibrationActuator.playEffect('dual-rumble', { duration: ms * 3, strongMagnitude: k, weakMagnitude: k * 0.7 });
      else if (In.dev === 'touch' && navigator.vibrate && In.haptic !== 0) navigator.vibrate(ms);
    } catch (_) {
      /* not available */
    }
  };
  // ---- one sample per simulation tick; presses are delivered exactly once
  In.sample = () => {
    const h = In.held,
      I = { mag: 0, ang: 0, aim: null };
    const x = (h.right ? 1 : 0) - (h.left ? 1 : 0),
      y = (h.down ? 1 : 0) - (h.up ? 1 : 0);
    if (x || y) {
      I.mag = 1;
      I.ang = Math.atan2(y, x);
    }
    if (In.gp && In.gp.mag > I.mag) {
      I.mag = In.gp.mag;
      I.ang = In.gp.ang;
    }
    if (In.stick) {
      I.mag = In.stick.mag;
      I.ang = In.stick.ang;
    }
    if (In.dev === 'key' && In.aimT > 0 && In.aimFn) I.aim = In.aimFn(In.mouse.x, In.mouse.y);
    for (const k of ['atk', 'dash', 'shoot', 'heal', 'use']) I[k] = In.press[k] || 0;
    I.atkHeld = h.atk ? 1 : 0;
    if (In.dev === 'touch') I.touch = 1;
    In.press = {};
    return I;
  };
  In.takeUI = () => {
    const p = In.pressUI || {};
    In.pressUI = {};
    return p;
  };
})();
