// 題名の画面
import { lerp, clamp01, easeOut } from '../../math/numbers';
import { In } from '../input';
import { glyphs, context, text, rect, box } from './canvas';
import { UI } from './ui_state';
import { openScreen, rowH, menu } from './menu';
import type { Glyph } from './canvas';
import type { MenuItem } from './ui_state';

// 題名の字。a: 残、b: 灯、sh: 影
let LG: { sz: number; a: Glyph; b: HTMLCanvasElement; sh: Glyph[] } | null = null;
const logo = (cx: number, y: number, sz: number) => {
  // 残 in paper white, 火 burning, 丁 in paper white
  if (!LG || LG.sz !== sz) {
    const a = glyphs('残', '#fff0d8', sz, 'min'),
      b = glyphs('灯', '#fff0d8', sz, 'min'),
      sh = ['残', '灯'].map((ch) => glyphs(ch, '#3a1430', sz, 'min'));
    const k = document.createElement('canvas');
    k.width = b.w;
    k.height = b.h;
    const q = k.getContext('2d')!;
    q.drawImage(b.k, 0, 0);
    const im = q.getImageData(0, 0, b.w, b.h),
      d = im.data,
      seen = new Uint8Array(b.w * b.h);
    for (let i = 0; i < seen.length; i++) {
      if (seen[i] || !d[i * 4 + 3]) continue;
      const st = [i],
        cells: number[] = [];
      seen[i] = 1;
      let mx = 0;
      while (st.length) {
        const c0 = st.pop()!;
        cells.push(c0);
        const X = c0 % b.w,
          Y = (c0 / b.w) | 0;
        mx = Math.max(mx, X);
        for (let v = -1; v < 2; v++)
          for (let u = -1; u < 2; u++) {
            const XX = X + u,
              YY = Y + v,
              n = YY * b.w + XX;
            if (XX >= 0 && YY >= 0 && XX < b.w && YY < b.h && !seen[n] && d[n * 4 + 3]) {
              seen[n] = 1;
              st.push(n);
            }
          }
      }
      if (mx < b.w * 0.72)
        for (const c0 of cells) {
          const t = ((c0 / b.w) | 0) / b.h;
          d[c0 * 4] = 255;
          d[c0 * 4 + 1] = Math.round(lerp(214, 122, t));
          d[c0 * 4 + 2] = Math.round(lerp(120, 44, t));
        }
    }
    q.putImageData(im, 0, 0);
    LG = { sz, a, b: k, sh };
  }
  const gap = 12,
    X = Math.round(cx - (LG.a.w + gap + LG.b.width) / 2),
    x2 = X + LG.a.w + gap;
  const g = context.createRadialGradient(
      x2 + LG.b.width * 0.34,
      y + sz * 0.62,
      2,
      x2 + LG.b.width * 0.34,
      y + sz * 0.62,
      sz * 0.9,
    ),
    al = context.globalAlpha;
  g.addColorStop(0, 'rgba(255,150,60,.34)');
  g.addColorStop(1, 'rgba(255,120,40,0)');
  context.globalAlpha = al * (0.86 + 0.14 * Math.sin(UI.t * 7) * Math.sin(UI.t * 2.3));
  context.fillStyle = g;
  context.fillRect(x2 - sz, y - sz * 0.4, sz * 2.6, sz * 2);
  context.globalAlpha = al;
  for (const [k, xx] of [
    [LG.sh[0].k, X],
    [LG.sh[1].k, x2],
  ] as const) {
    context.drawImage(k, xx + 1, y + 2);
    context.drawImage(k, xx + 2, y + 2);
  }
  context.drawImage(LG.a.k, X, y);
  context.drawImage(LG.b, x2, y);
};
export const title = () => {
  const t = UI.t - UI.t0,
    W = UI.w,
    H = UI.h;
  const g = context.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(12,8,26,.45)');
  g.addColorStop(0.45, 'rgba(12,8,26,.12)');
  g.addColorStop(1, 'rgba(12,8,26,.72)');
  context.fillStyle = g;
  context.fillRect(0, 0, W, H);
  const port = H > W;
  const sz = Math.min(port ? 84 : 78, (H * 0.3) | 0),
    y = Math.round(H * (port ? 0.16 : 0.13));
  context.globalAlpha = clamp01(t * 0.8);
  const lx = W / 2;
  logo(lx, y, sz);
  context.globalAlpha = clamp01(t * 0.8 - 0.4);
  text(
    UI.confirm === 2 ? '持ち物と成長は そのまま　敵は 強くなる' : UI.confirm ? '今の記録は消えます' : 'Z A N T O',
    lx,
    y + sz * 1.22,
    '#f0a878',
    { al: 'c' },
  );
  const l = 62 * easeOut(clamp01(t * 0.7 - 0.3));
  rect(lx - l, y + sz * 1.22 + 22, l * 2, 1, '#f0a878');
  context.globalAlpha = clamp01((t - (UI.seen0 ? 0 : 0.5)) * 2);
  if (t > 1.2) UI.seen0 = 1;
  if (context.globalAlpha > 0) {
    const nth = '二三四五六七八九'[(UI.won || 1) - 1] || '次の',
      items: MenuItem[] =
        UI.confirm === 2
          ? [
              {
                s: nth + '周目を 始める',
                f: () => {
                  UI.confirm = 0;
                  UI.loop();
                },
              },
              {
                s: 'やめる',
                f: () => {
                  UI.confirm = 0;
                  UI.sel = 0;
                },
              },
            ]
          : UI.confirm
            ? [
                {
                  s: 'はじめからやり直す',
                  f: () => {
                    UI.confirm = 0;
                    UI.newGame();
                  },
                },
                {
                  s: 'やめる',
                  f: () => {
                    UI.confirm = 0;
                    UI.sel = 0;
                  },
                },
              ]
            : [
                ...(UI.hasSave ? [{ s: 'つづきから', f: () => UI.cont() }] : []),
                ...(UI.hasSave && UI.won
                  ? [
                      {
                        s: nth + '周目へ',
                        f: () => {
                          UI.confirm = 2;
                          UI.sel = 0;
                        },
                      },
                    ]
                  : []),
                {
                  s: 'はじめから',
                  f: () => {
                    if (UI.hasSave) {
                      UI.confirm = 1;
                      UI.sel = 1;
                    } else UI.newGame();
                  },
                },
                { s: '設定', f: () => openScreen('settings') },
              ];
    const w = UI.confirm ? 230 : 150,
      lh = rowH(items.length + (port ? 3 : 4), 22),
      my = Math.round(Math.min(Math.max(H * (port ? 0.56 : 0.6), y + sz * 1.22 + 30), H - lh * items.length - 6)),
      mx = Math.round((W - w) / 2);
    box(mx - 6, my - 4, w + 12, lh * items.length + 6, 0.62);
    menu(items, mx, my, w, { lh });
    if (UI.noSave) text('閉じると 記録は消えます', W / 2, 4, '#c8bcdc', { al: 'c' });
  }
  context.globalAlpha = 1;
  if (In.dev === 'key' && !document.hasFocus())
    text('クリックすると 操作できます', W / 2, H - 22, '#fff0d8', { al: 'c' });
  UI.back = () => {
    UI.confirm = 0;
  };
};
