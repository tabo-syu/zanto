// 画面の大きさに合わせた配置と、全画面
import { cancelUnfinishedPicture } from '../view/scene/ending_picture';
import { view } from '../view/scene/view_state';
import { resizeView } from '../view/scene/setup';
import { ui } from '../view/ui/ui_state';
import { resizeUi } from '../view/ui/canvas';
import { input } from '../view/input';
import { element } from '../view/page';

export const isTouchDevice = () => input.touch || (matchMedia && matchMedia('(pointer: coarse)').matches);
export const layout = () => {
  const app = element('app'),
    windowWidth = innerWidth,
    windowHeight = innerHeight,
    pixelRatio = Math.min(3.5, devicePixelRatio || 1),
    isTouch = isTouchDevice(),
    isPortrait = isTouch && windowHeight > windowWidth * 1.12;
  document.body.classList.toggle('touch', isTouch);
  document.body.classList.toggle('port', isPortrait);
  const stageWidth = windowWidth;
  let stageHeight = windowHeight;
  if (isPortrait) {
    stageHeight = Math.round(Math.min(windowHeight - Math.max(230, windowHeight * 0.33), windowWidth * 1.5));
  }
  app.style.setProperty('--stage-height', stageHeight + 'px');
  const stage = element('stage');
  stage.style.width = stageWidth + 'px';
  stage.style.height = stageHeight + 'px';
  const deviceWidth = Math.max(200, Math.round(stageWidth * pixelRatio)),
    deviceHeight = Math.max(160, Math.round(stageHeight * pixelRatio));
  const wantedScale = isPortrait ? deviceWidth / 336 : Math.min(deviceHeight / 270, deviceWidth / 330);
  let scale = Math.max(1, Math.round(wantedScale));
  if (deviceWidth / scale > 860) scale = Math.ceil(deviceWidth / 860);
  const renderScale = view.quality < 2 && scale > 1 ? scale / 2 : scale;
  const baseWidth = Math.ceil(deviceWidth / scale),
    baseHeight = Math.ceil(deviceHeight / scale);
  view.minTiles = baseWidth < 420 ? 23 : 0;
  view.maxZoomOut = Math.min(2.02, 1500 / Math.max(baseWidth, baseHeight));
  resizeView(Math.round(baseWidth * renderScale), Math.round(baseHeight * renderScale), baseWidth, baseHeight);
  for (const canvas of [element('world'), element('overlay')]) {
    canvas.style.width = (baseWidth * scale) / pixelRatio + 'px';
    canvas.style.height = (baseHeight * scale) / pixelRatio + 'px';
  }
  const uiScale = Math.max(scale, Math.round(scale * (baseWidth > 640 ? 1.35 : 1)));
  resizeUi(Math.ceil((baseWidth * scale) / uiScale), Math.ceil((baseHeight * scale) / uiScale), uiScale);
  ui.cssScale = uiScale / pixelRatio;
  ui.padTop = isTouch && !isPortrait ? 26 : 0;
  input.stickRadius = isPortrait ? 56 : 50;
  input.resetStick?.();
  view.snap = 1;
  const picture = element('picture');
  picture.width = deviceWidth;
  picture.height = deviceHeight;
  picture.style.width = stageWidth + 'px';
  picture.style.height = stageHeight + 'px';
  view.pixelRatio = pixelRatio;
  // 大きさが変わると、写し取っている途中の絵は使えない
  cancelUnfinishedPicture();
};

// スマホを横に持つと、ブラウザのバーが画面の高さの多くを占めるので、横持ちの間は全画面にする。
// ブラウザが全画面を許すのは、指を離した時と、端末の向きが変わった時だけ。iPhone の Safari にはこの機能がない
export const orientation = screen.orientation as ScreenOrientation | undefined; // 古い Safari にはない
export const fitScreen = () => {
  if (!document.fullscreenEnabled) return;
  const isWide = orientation ? orientation.type.startsWith('landscape') : innerWidth > innerHeight,
    wantsFullscreen = !!ui.options.fullscreen && isTouchDevice() && isWide;
  if (wantsFullscreen === !!document.fullscreenElement) return;
  // 切り替わる間に設定や向きが変わることがあるので、済んだらもう一度比べる。断られたら、次に指を離した時に試す
  (wantsFullscreen
    ? document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    : document.exitFullscreen()
  )?.then(fitScreen, () => {});
};
