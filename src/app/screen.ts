// 画面の大きさに合わせた配置と、全画面
import { cancelUnfinishedPicture } from '../view/scene/ending_picture';
import { view } from '../view/scene/view_state';
import { resizeView } from '../view/scene/setup';
import { UI } from '../view/ui/ui_state';
import { resizeUi } from '../view/ui/canvas';
import { In } from '../view/input';
import { element } from '../view/page';

export const touchLike = () => In.touch || (matchMedia && matchMedia('(pointer: coarse)').matches);
export const layout = () => {
  const app = element('app'),
    W = innerWidth,
    H = innerHeight,
    d = Math.min(3.5, devicePixelRatio || 1),
    t = touchLike(),
    port = t && H > W * 1.12;
  document.body.classList.toggle('touch', t);
  document.body.classList.toggle('port', port);
  const gw = W;
  let gh = H;
  if (port) {
    gh = Math.round(Math.min(H - Math.max(230, H * 0.33), W * 1.5));
  }
  app.style.setProperty('--gh', gh + 'px');
  const st = element('stage');
  st.style.width = gw + 'px';
  st.style.height = gh + 'px';
  const dw = Math.max(200, Math.round(gw * d)),
    dh = Math.max(160, Math.round(gh * d));
  const target = port ? dw / 336 : Math.min(dh / 270, dw / 330);
  let S = Math.max(1, Math.round(target));
  if (dw / S > 860) S = Math.ceil(dw / 860);
  const out = view.quality < 2 && S > 1 ? S / 2 : S;
  const bw = Math.ceil(dw / S),
    bh = Math.ceil(dh / S);
  view.minTiles = bw < 420 ? 23 : 0;
  view.big = Math.min(2.02, 1500 / Math.max(bw, bh));
  resizeView(Math.round(bw * out), Math.round(bh * out), bw, bh);
  for (const c of [element('c'), element('u')]) {
    c.style.width = (bw * S) / d + 'px';
    c.style.height = (bh * S) / d + 'px';
  }
  const us = Math.max(S, Math.round(S * (bw > 640 ? 1.35 : 1)));
  resizeUi(Math.ceil((bw * S) / us), Math.ceil((bh * S) / us), us);
  UI.k = us / d;
  UI.padTop = t && !port ? 26 : 0;
  In.stickR = port ? 56 : 50;
  In.stickRest?.();
  view.snap = 1;
  const p = element('pic');
  p.width = dw;
  p.height = dh;
  p.style.width = gw + 'px';
  p.style.height = gh + 'px';
  view.dpr = d;
  // 大きさが変わると、写し取っている途中の絵は使えない
  cancelUnfinishedPicture();
};

// スマホを横に持つと、ブラウザのバーが画面の高さの多くを占めるので、横持ちの間は全画面にする。
// ブラウザが全画面を許すのは、指を離した時と、端末の向きが変わった時だけ。iPhone の Safari にはこの機能がない
export const turned = screen.orientation as ScreenOrientation | undefined; // 古い Safari にはない
export const fitScreen = () => {
  if (!document.fullscreenEnabled) return;
  const wide = turned ? turned.type.startsWith('landscape') : innerWidth > innerHeight,
    want = !!UI.opt.full && touchLike() && wide;
  if (want === !!document.fullscreenElement) return;
  // 切り替わる間に設定や向きが変わることがあるので、済んだらもう一度比べる。断られたら、次に指を離した時に試す
  (want ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.exitFullscreen())?.then(
    fitScreen,
    () => {},
  );
};
