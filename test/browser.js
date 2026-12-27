// 実際のページ（index.html）を、時計を止めた状態で動かす。画面は step() を呼んだぶんだけ進むので、何度動かしても同じ結果になる。
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');
const { fresh } = require('../tools/bundle');

const ROOT = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
};

const serve = () =>
  new Promise((done) => {
    const s = http.createServer((q, r) => {
      const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(ROOT + path.sep)) {
        r.writeHead(403);
        r.end();
        return;
      }
      fs.readFile(f, (e, d) => {
        if (e) {
          r.writeHead(404);
          r.end();
          return;
        }
        r.writeHead(200, {
          'content-type': TYPES[path.extname(f)] || 'application/octet-stream',
          'cache-control': 'no-store',
        });
        r.end(d);
      });
    });
    s.listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });

const launch = () => {
  // ページが読むのは dist/zanto.js なので、古いままだと、src/ の間違いを見つけられない
  if (!fresh()) throw new Error('dist/zanto.js が src/ と合っていない。npm run build で作り直す');
  let own = '';
  try {
    own = chromium.executablePath();
  } catch {
    /* 入っていない */
  }
  const executablePath = [process.env.CHROME, own, '/opt/pw-browsers/chromium', '/usr/bin/google-chrome'].find(
    (f) => f && fs.existsSync(f),
  );
  return chromium.launch({
    ...(executablePath === own ? {} : { executablePath }),
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
      '--autoplay-policy=no-user-gesture-required',
      '--font-render-hinting=none',
    ],
  });
};

// ページのスクリプトより先に動く。時計と描画の予約を手で進められるようにする
const clock = () => {
  let now = 1000;
  let queue = [];
  window.requestAnimationFrame = (f) => {
    queue.push(f);
    return queue.length;
  };
  performance.now = () => now;
  Date.now = () => 1.8e12 + now;
  window.advance = (n, ms = 1000 / 60) => {
    for (let i = 0; i < n; i++) {
      now += ms;
      const q = queue;
      queue = [];
      for (const f of q) f(now);
    }
  };
  // 文字とメニューの描き方を、描画の命令の列として記録する
  window.uiCalls = null;
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, o) {
    const c = get.call(this, type, o);
    if (this.id !== 'u' || type !== '2d') return c;
    const wrapped = {};
    const show = (v) =>
      v instanceof HTMLCanvasElement
        ? `[${v.width}x${v.height}]`
        : typeof v === 'object' && v
          ? '{}'
          : typeof v === 'number'
            ? Math.round(v * 1e4) / 1e4
            : v;
    return new Proxy(c, {
      get: (t, k) => {
        const v = t[k];
        if (typeof v !== 'function') return v;
        return (wrapped[k] ||= (...a) => {
          if (window.uiCalls) window.uiCalls(k + a.map(show).join(','));
          return t[k](...a);
        });
      },
      set: (t, k, v) => {
        if (window.uiCalls) window.uiCalls(`${String(k)}=${show(v)}`);
        t[k] = v;
        return true;
      },
    });
  };
};

// 起動が終わったあとに呼ぶ。1 コマごとに、状態・描画への入力・文字の描画・出来事を記録する
const record = () => {
  const D = window.Digest;
  const zero = () => ({ state: 0x811c9dc5, draw: 0x811c9dc5, ui: 0x811c9dc5, event: 0x811c9dc5 });
  let h = zero();
  let paint = false;
  const bytes = (buf, n, s) => {
    const a = new Uint32Array(buf, 0, n >> 2);
    for (let i = 0; i < a.length; i++) s = Math.imul(s ^ a[i], 0x01000193);
    return s >>> 0;
  };
  const plain = (k, v) => (ArrayBuffer.isView(v) ? [...v].map(D.num) : typeof v === 'number' ? D.num(v) : v);
  D.events(Z.G, ['sfx', 'vib', 'say', 'pop', 'onSave'], (s) => {
    h.event = D.hash(s, h.event);
  });
  window.uiCalls = (s) => {
    h.ui = D.hash(s, h.ui);
  };
  const g = Z.V.g;
  const render = g.render;
  g.render = (s) => {
    h.draw = D.hash(JSON.stringify(s, plain), h.draw);
    h.draw = bytes(g.spr.buf, g.spr.n * g.spr.stride, h.draw);
    h.draw = bytes(g.fxb.buf, g.fxb.n * g.fxb.stride, h.draw);
    h.draw = bytes(g.dq.buf, Math.min(g.dq.n, 2048) * 28, h.draw);
    // 実際に塗るのは、画像を残すコマと、画面を写し取る結末だけ（塗る処理が全体の時間の大半を占めるため）
    if (paint || Z.G.ended) render.call(g, s);
  };
  const upload = g.uploadDyn;
  g.uploadDyn = (pix, rows) => {
    if (rows > 0) h.draw = bytes(pix.d.buffer, pix.w * Math.min(pix.h, rows) * 4, h.draw);
    return upload.call(g, pix, rows);
  };
  // 描画と画面の表示は、ルールの状態 G を読むだけのはず。画像を残すコマで、描く前と後の G を項目ごとに比べる
  // （G.geo は除く。地面の高さを調べる計算が、直前の答えを覚えておく場所だから）
  const contents = () => {
    const out = {};
    for (const k in Z.G) {
      if (k === 'geo') continue;
      const seen = new Map();
      const walk = (v) => {
        if (typeof v === 'function') return '';
        if (typeof v !== 'object' || !v) return String(v);
        if (v === Z.G.geo || ArrayBuffer.isView(v)) return v.length < 5000 ? v.join() : '';
        if (seen.has(v)) return '#' + seen.get(v);
        seen.set(v, seen.size);
        let s = '{';
        for (const n in v) s += n + ':' + walk(v[n]) + ',';
        return s + '}';
      };
      out[k] = D.hash(walk(Z.G[k]), 0x811c9dc5);
    }
    return out;
  };
  for (const [name, o, f] of [
    ['V.frame', Z.V, 'frame'],
    ['UI.draw', Z.UI, 'draw'],
  ]) {
    const inner = o[f];
    o[f] = (...a) => {
      if (!paint) return inner(...a);
      const was = contents();
      const r = inner(...a);
      const now = contents();
      const bad = Object.keys({ ...was, ...now }).filter((k) => was[k] !== now[k]);
      if (bad.length) console.error(`${name} が G を書き換えた: ${bad.join('、')}`);
      return r;
    };
  }
  window.hashOf = (a) => D.hex(bytes(a.buffer, a.byteLength & ~3, 0x811c9dc5));
  const step = Z.G.step;
  Z.G.step = (I, dt) => {
    const r = step(I, dt);
    h.state = D.hash(D.state(Z.G), h.state);
    return r;
  };
  // これまでの記録を取り出して、最初からやり直す
  window.takeRecord = () => {
    const o = {};
    for (const k in h) o[k] = D.hex(h[k]);
    h = zero();
    return o;
  };
  // 塗った結果は同じ処理の中でしか読めないので、1 コマ進めてすぐに写す
  window.takePicture = () => {
    paint = true;
    advance(1);
    paint = false;
    const c = document.getElementById('c');
    const o = document.createElement('canvas');
    o.width = c.width;
    o.height = c.height;
    const x = o.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(c, 0, 0);
    const pic = document.getElementById('pic');
    if (pic.style.display === 'block') x.drawImage(pic, 0, 0, o.width, o.height);
    x.drawImage(document.getElementById('u'), 0, 0, o.width, o.height);
    return o.toDataURL('image/png').split(',')[1];
  };
};

const FAKE_PAD = () => {
  window.pad = {
    connected: true,
    index: 0,
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })),
    vibrationActuator: null,
  };
  navigator.getGamepads = () => [window.pad];
};

// 1 つの画面の大きさで開いたゲーム
class Game {
  constructor(ctx, page, url) {
    this.ctx = ctx;
    this.page = page;
    this.url = url;
    this.errors = [];
  }

  static async open(browser, url, { w = 480, h = 270, touch = false, pad = false, init = null, state } = {}) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      hasTouch: touch,
      isMobile: touch,
      storageState: state,
      locale: 'ja-JP',
    });
    const page = await ctx.newPage();
    const g = new Game(ctx, page, url);
    page.on('pageerror', (e) => g.errors.push(String(e.stack || e).slice(0, 600)));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/404|GL Driver/.test(m.text())) g.errors.push(m.text().slice(0, 600));
    });
    await page.addInitScript(clock);
    if (pad) await page.addInitScript(FAKE_PAD);
    if (init) await page.addInitScript(init);
    await g.boot();
    return g;
  }

  async boot() {
    await this.page.goto(this.url + '/index.html');
    await this.page.waitForFunction(() => document.getElementById('load') === null, null, {
      timeout: 60e3,
      polling: 50,
    });
    await this.page.addScriptTag({ url: this.url + '/test/digest.js' });
    await this.page.evaluate(() => {
      Z.V.noAuto = 1;
    });
    await this.page.evaluate(record);
  }

  step(n = 1, ms) {
    return this.page.evaluate(([k, t]) => advance(k, t), [n, ms]);
  }
  eval(f, a) {
    return this.page.evaluate(f, a);
  }
  async hold(key, n) {
    await this.page.keyboard.down(key);
    await this.step(n);
    await this.page.keyboard.up(key);
  }
  async tap(key, n = 12) {
    await this.hold(key, 2);
    await this.step(n);
  }
  async button(i, n = 12) {
    await this.eval((k) => {
      pad.buttons[k] = { pressed: true, value: 1 };
    }, i);
    await this.step(2);
    await this.eval((k) => {
      pad.buttons[k] = { pressed: false, value: 0 };
    }, i);
    await this.step(n);
  }
  mode() {
    return this.eval(() => Z.UI.mode);
  }
  // 立つ場所を変えて、カメラをすぐそこへ移す
  place(x, y, z, dir = Math.PI / 2) {
    return this.eval(
      (a) => {
        const G = Z.G;
        G.player.place(...a);
        G.region = G.geo.regionAt(a[0], a[1], a[2] + 0.4);
        Z.V.snap = 1;
        Z.V.jump = 1;
        Z.V.first = 0;
      },
      [x, y, z, dir],
    );
  }
  async close() {
    await this.ctx.close();
  }
}

module.exports = { serve, launch, Game, ROOT };
