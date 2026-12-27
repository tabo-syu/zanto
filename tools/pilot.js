// Someone who has never seen the stage plays the real page, one short action at a time. The world stands still between actions.
// server: node tools/pilot.js PORT OUTDIR W H touch(0|1) [skill] [base]      client: node tools/pl.js PORT "go 3 -2; use"
const { chromium } = require('playwright-core');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const [, , port, dir, W = 412, H = 780, touch = 1, skill = '.6', base = 'http://localhost:8123'] = process.argv;
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
      '--mute-audio',
    ],
  });
  const c = await b.newContext({
    viewport: { width: +W, height: +H },
    deviceScaleFactor: 1,
    hasTouch: !!+touch,
    isMobile: !!+touch,
  });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 500)));
  if (process.env.SAVE)
    await p.addInitScript(
      (t) => {
        try {
          if (!sessionStorage.getItem('put')) {
            sessionStorage.setItem('put', 1);
            localStorage.setItem('zanto.save.v1', t);
          }
        } catch (_) {}
      },
      fs.readFileSync(process.env.SAVE, 'utf8'),
    );
  await p.addInitScript(() => {
    let now = 1000;
    const q = [];
    window.requestAnimationFrame = (f) => {
      q.push(f);
      return q.length;
    };
    performance.now = () => now;
    window.__adv = (n) => {
      for (let i = 0; i < n; i++) {
        now += 1000 / 60;
        for (const f of q.splice(0)) f(now);
      }
    };
    window.AudioContext = window.webkitAudioContext = undefined;
  });
  await p.goto(base + '/index.html');
  await p.waitForFunction(() => document.getElementById('load') === null, null, { timeout: 30000, polling: 100 });
  const src = {};
  for (const k of ['bot', 'play']) src[k] = fs.readFileSync(path.join(__dirname, k + '.js'), 'utf8');
  await p.evaluate(
    ([src, skill, touch]) => {
      const G = Z.G,
        V = Z.V,
        UI = Z.UI,
        In = Z.In;
      V.noAuto = 1;
      const say = G.say;
      __adv(30);
      window.process = { argv: ['', '', String(skill), '7', ''], env: {}, on() {} };
      const mods = {};
      const require = (n) => {
        n = n.replace('./', '').replace('.js', '');
        if (n === 'load') return () => Z;
        if (n === 'fs') return {};
        if (mods[n]) return mods[n].exports;
        const m = (mods[n] = { exports: {} });
        new Function('module', 'exports', 'require', 'process', src[n])(m, m.exports, require, window.process);
        return m.exports;
      };
      const P = require('play');
      G.say = say;
      G.spawnFoes = G._spawn;
      delete window.process;
      G.god = false;
      UI.toTitle();
      __adv(60);
      const ev = [];
      let msg = null,
        zn = null,
        it = 0,
        seenAlert = new Set();
      const pl = () => G.player;
      const sample = In.sample;
      const watch = () => {
        let hit = null;
        if (UI.msg && UI.msg !== msg) {
          msg = UI.msg;
          ev.push('message: ' + UI.msg.l.join(' / '));
          hit = 'message';
        }
        if (UI.zoneName && UI.zoneName !== zn) {
          zn = UI.zoneName;
          ev.push('place name shown: ' + zn.s);
        }
        const n = G.items ? G.items.filter((i) => i.got).length : 0;
        if (n > it) {
          ev.push('picked something up');
          hit = 'item';
        }
        it = n;
        for (const f of G.foes)
          if (f.alert && !f.dead && !f.hidden && !seenAlert.has(f)) {
            seenAlert.add(f);
            const dx = f.x - pl().x,
              dy = f.y - f.z - (pl().y - pl().z);
            if (Math.hypot(dx, dy) < 16) {
              ev.push(
                'an enemy noticed you (' +
                  (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'below' : 'above') +
                  ')',
              );
              hit = 'enemy';
            }
          }
        for (const f of seenAlert) if (!f.alert || f.dead) seenAlert.delete(f);
        return hit;
      };
      const adv = (n, stop) => {
        for (let i = 0; i < n; i++) {
          __adv(1);
          const h = watch();
          if (stop) {
            const s = stop(h);
            if (s) return s;
          }
        }
        return null;
      };
      const DIR = { n: -90, s: 90, e: 0, w: 180, ne: -45, nw: -135, se: 45, sw: 135 };
      const ang = (d) => ((DIR[d] ?? +d) * Math.PI) / 180;
      const stick = (m, a) => {
        In.stick = m ? { mag: m, ang: a } : null;
      };
      const press = (k) => {
        In.down(k, touch ? 'touch' : 'key');
        __adv(1);
        In.up(k);
        watch();
      };
      const settle = () => {
        let n = 0;
        while ((G.lock || G.seq || G.panTower || G.dead || ['kick', 'light'].includes(pl().act)) && n++ < 900) {
          __adv(1);
          watch();
        }
      };
      const C = {
        go(dx, dy) {
          dx = +dx;
          dy = +dy;
          const X = pl().x + dx,
            S = pl().y - pl().z + dy;
          const T = (Math.hypot(dx, dy) / 5) * 60 + 50,
            L = Math.hypot(dx, dy) || 1,
            ux = dx / L,
            uy = dy / L,
            x0 = pl().x,
            s0 = pl().y - pl().z,
            w0 = [pl().x, pl().y];
          let lx = pl().x,
            ly = pl().y,
            lz = pl().z,
            still = 0,
            last = 1e9;
          const hp0 = pl().hp;
          const r = adv(T, (h) => {
            const p = pl(),
              gone = (p.x - x0) * ux + (p.y - p.z - s0) * uy,
              d = L - gone;
            if (p.dead) return 'you died';
            if (UI.mode !== 'play') return 'a menu is open';
            if (h) return h;
            if (d < 0.12 || Math.hypot(p.x - w0[0], p.y - w0[1]) > L * 1.6 + 0.5) return 'arrived';
            stick(1, Math.atan2(uy, ux));
            if (Math.hypot(p.x - lx, p.y - ly) + Math.abs(p.z - lz) < 0.012) {
              if (++still > 28) return 'blocked';
            } else still = 0;
            lx = p.x;
            ly = p.y;
            lz = p.z;
            return null;
          });
          stick(0);
          adv(8);
          return r || 'time up';
        },
        hop(d) {
          const a = ang(d),
            z0 = pl().z;
          stick(1, a);
          const r = adv(130, () => (pl().air || pl().act === 'climb' ? 'left the edge' : null));
          stick(r ? 1 : 0, a);
          if (r) adv(10);
          stick(0);
          adv(200, () => (!pl().air ? 'landed' : null));
          adv(12);
          const dz = z0 - pl().z;
          return r ? (dz > 0.5 ? 'dropped down' : dz < -0.5 ? 'went up' : 'moved') : 'nothing to hop from';
        },
        climb(d) {
          const a = ang(d === 'up' ? 'n' : 's');
          stick(1, a);
          const r = adv(420, (h) =>
            pl().dead
              ? 'died'
              : ((adv.c = adv.c || pl().act === 'climb'), adv.c && pl().act !== 'climb')
                ? 'done'
                : null,
          );
          adv.c = 0;
          stick(0);
          adv(8);
          return r || 'no ladder here';
        },
        dash(d) {
          const a = ang(d);
          stick(1, a);
          adv(2);
          press('dash');
          adv(20);
          stick(0);
          adv(8);
          return 'dashed';
        },
        use() {
          if (!G.prompt) return 'nothing to use here';
          const l = G.prompt.label;
          press('use');
          adv(3);
          settle();
          adv(6);
          return 'used: ' + l;
        },
        fight(s = 25) {
          let q = 0,
            n = 0;
          In.sample = () => {
            const I = P.decide();
            if (I === null) q++;
            else q = 0;
            const o = sample();
            return I ? { ...o, mag: 0, ...I, aim: null } : { ...o, mag: 0 };
          };
          const k0 = G.stats.kills;
          while (n++ < s * 60 && q < 30 && !pl().dead && UI.mode === 'play') {
            __adv(1);
            watch();
          }
          In.sample = sample;
          stick(0);
          adv(6);
          return pl().dead
            ? 'you died'
            : (q >= 30 ? 'no enemy left near you' : 'still fighting') + ', killed ' + (G.stats.kills - k0);
        },
        atk(d) {
          stick(0.3, ang(d || 0));
          adv(2);
          press('atk');
          stick(0);
          adv(24);
          return 'swung';
        },
        heavy(d) {
          if (d) {
            stick(0.3, ang(d));
            adv(2);
          }
          In.down('atk', touch ? 'touch' : 'key');
          adv(60);
          In.up('atk');
          adv(30);
          stick(0);
          return 'heavy blow';
        },
        shoot(d) {
          stick(0.3, ang(d || 0));
          adv(3);
          press('shoot');
          stick(0);
          adv(20);
          return 'shot';
        },
        heal() {
          press('heal');
          adv(70);
          return 'healed';
        },
        wait(s = 1) {
          adv(s * 60);
          return 'waited';
        },
        look() {
          return 'look';
        },
        key(k) {
          press(k);
          adv(40);
          return 'pressed ' + k;
        },
        menu(k) {
          In.pressUI = { [k]: 1 };
          adv(30);
          return 'menu ' + k;
        },
      };
      window.__cmd = async (line) => {
        ev.length = 0;
        const out = [];
        for (const part of line
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)) {
          const [k, ...a] = part.split(/\s+/);
          if (!C[k]) {
            out.push(part + ': unknown command');
            break;
          }
          const r = C[k](...a);
          out.push(part + ' → ' + r);
          if (pl() && pl().dead) {
            settle();
            adv(60);
            out.push('YOU DIED and came back');
            break;
          }
          if (['enemy'].includes(r)) break;
        }
        const p = pl();
        return {
          log: out,
          events: [...ev],
          state:
            UI.mode === 'play'
              ? `life ${Math.round(p.hp)}/${p.hpMax}, stamina ${Math.round(p.st)}, heals ${p.drops}, shots ${Math.floor(p.ammo)}, sparks ${p.sparks}${G.prompt ? ', button prompt: ' + G.prompt.label : ''}${G.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 9) ? ', ENEMY NEAR' : ''}`
              : 'screen: ' +
                UI.mode +
                ' (' +
                (UI.items || [])
                  .map((i) => i.s)
                  .filter(Boolean)
                  .join(' | ') +
                ')',
          time: Math.round(G.stats.time) + 's played, deaths ' + G.stats.deaths,
        };
      };
    },
    [src, skill, +touch],
  );
  let n = 0;
  const log = fs.createWriteStream(path.join(dir, 'log.txt'));
  let busy = Promise.resolve();
  http
    .createServer((q, r) => {
      let s = '';
      q.on('data', (d) => (s += d));
      q.on('end', () => {
        busy = busy.then(async () => {
          try {
            if (s === 'quit') {
              r.end('bye');
              await b.close();
              process.exit(0);
            }
            const o = await p.evaluate((l) => window.__cmd(l), s);
            const f = path.join(dir, String(n++).padStart(3, '0') + '.png');
            await p.screenshot({ path: f });
            const pos = await p.evaluate(() =>
              [
                Z.G.player.x.toFixed(1),
                Z.G.player.y.toFixed(1),
                Z.G.player.z.toFixed(1),
                Object.keys(Z.G.flags).join('+'),
              ].join(','),
            );
            log.write(JSON.stringify({ s, o, f, pos }) + '\n');
            r.end(
              [
                ...o.log,
                ...o.events.map((e) => '  * ' + e),
                o.state,
                o.time,
                errs.length ? 'PAGE ERRORS: ' + errs.splice(0).join(' || ') : '',
                'picture: ' + f,
              ]
                .filter(Boolean)
                .join('\n'),
            );
          } catch (e) {
            r.end('ERROR ' + String(e).slice(0, 600));
          }
        });
      });
    })
    .listen(+port, () => console.log('pilot ready on ' + port));
})().catch((e) => {
  console.error(String(e.stack || e).slice(0, 1500));
  process.exit(1);
});
