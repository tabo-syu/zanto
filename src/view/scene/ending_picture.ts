// 結末の絵。ステージの全体を 1 枚に写し取り、歩いた道を重ねて見せる
import { game } from '../../rules/game_state';
import { PLACES } from '../../stage/places';
import { easeInOut, lerp, clamp01, smoothstep } from '../../math/numbers';
import { element } from '../page';
import { ui } from '../ui/ui_state';
import { view } from './view_state';
import { drawFrame } from './frame';
import { finishEndingPicture } from '../../rules/ending';
import type { Vec3, Vec4 } from '../../math/vector';

/** 写し取っている途中の絵 */
interface Panorama {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  /** 写し終えた枚数と、横・縦の枚数、1 枚の大きさ */
  captured: number;
  columns: number;
  rows: number;
  tileWidth: number;
  tileHeight: number;
  done: boolean;
}
let panorama: Panorama | null = null;
export const discardPicture = () => {
  panorama = null;
  view.override = null;
};
export const cancelUnfinishedPicture = () => {
  if (panorama && !panorama.done) discardPicture();
};
/** ステージの全体を少しずつ写し取っている。その間、カメラはこの処理が動かす */
export const isCapturingPicture = () => !!game.ending && game.ending.time > 4.4 && !panorama?.done;

/** 今の画面を写し取る時に使う、ステージの範囲。scale: 絵の大きさの倍率 */
const PICTURE = { ...PLACES.picture, scale: 0.5 };
const captureTile = (picture: Panorama) => {
  // a few tiles per frame
  const index = picture.captured++,
    column = index % picture.columns,
    row = (index / picture.columns) | 0;
  if (row >= picture.rows) {
    view.override = null;
    picture.done = true;
    return;
  }
  const centerX = PICTURE.left * 16 + column * picture.tileWidth + picture.tileWidth / 2,
    centerY = PICTURE.top * 16 + row * picture.tileHeight + picture.tileHeight / 2;

  view.override = { x: centerX / 16, screenY: centerY / 16, zoom: 1 };
  view.still = view.flat = 1;
  drawFrame(0, 1);
  view.still = view.flat = 0;
  const canvasScale = view.canvas.width / view.viewWidth;
  picture.context.drawImage(
    view.canvas,
    20 * canvasScale,
    20 * canvasScale,
    (view.viewWidth - 40) * canvasScale,
    (view.viewHeight - 40) * canvasScale,
    column * picture.tileWidth * PICTURE.scale,
    row * picture.tileHeight * PICTURE.scale,
    (view.viewWidth - 40) * PICTURE.scale,
    (view.viewHeight - 40) * PICTURE.scale,
  );
};
// できた絵のふちをぼかす
const fadeEdges = (picture: Panorama) => {
  finishEndingPicture();
  const context = picture.context,
    width = picture.canvas.width,
    height = picture.canvas.height,
    fadeWidth = 84;
  context.globalCompositeOperation = 'destination-out';
  for (const [fromX, fromY, toX, toY] of [
    [0, 0, fadeWidth, 0],
    [width, 0, width - fadeWidth, 0],
    [0, 0, 0, fadeWidth],
    [0, height, 0, height - fadeWidth],
  ]) {
    const gradient = context.createLinearGradient(fromX, fromY, toX, toY);
    gradient.addColorStop(0, 'rgba(0,0,0,1)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }
  context.globalCompositeOperation = 'source-over';
};

// 歩いてきた道
const drawWay = (
  context: CanvasRenderingContext2D,
  path: Vec3[],
  count: number,
  screenXOf: (point: Vec3) => number,
  screenYOf: (point: Vec3) => number,
) => {
  if (count > 1) {
    context.lineJoin = context.lineCap = 'round';
    const drawPart = (start: number, end: number) => {
      context.beginPath();
      let previous: Vec4 | null = null;
      for (let i = start; i < end; i++) {
        const point = path[i],
          pointX = screenXOf(point),
          pointY = screenYOf(point);
        if (!previous || Math.hypot(point[0] - previous[2], point[1] - previous[3]) > 9) context.moveTo(pointX, pointY);
        else context.quadraticCurveTo(previous[0], previous[1], (previous[0] + pointX) / 2, (previous[1] + pointY) / 2);
        previous = [pointX, pointY, point[0], point[1]];
      }
      if (previous) context.lineTo(previous[0], previous[1]);
      context.stroke();
    }; // the way you came, darker the longer ago it was
    context.lineWidth = 4.2 * view.pixelRatio;
    context.strokeStyle = 'rgba(255,150,60,.15)';
    drawPart(0, count);
    context.lineWidth = 1.2 * view.pixelRatio;
    const colors = ['200,92,58', '222,120,64', '240,150,76', '252,182,98', '255,210,132', '255,234,184'],
      parts = colors.length;
    for (let i = 0; i < parts; i++) {
      const start = Math.floor((path.length * i) / parts),
        end = Math.min(count, Math.floor((path.length * (i + 1)) / parts) + 2);
      if (end - start > 1) {
        context.strokeStyle = 'rgba(' + colors[i] + ',.9)';
        drawPart(start, end);
      }
    }
    const point = path[count - 1];
    context.fillStyle = '#fff2cc';
    context.beginPath();
    context.arc(screenXOf(point), screenYOf(point), 3.4 * view.pixelRatio * 0.7, 0, 7);
    context.fill();
  }
};

const drawDeaths = (
  time: number,
  context: CanvasRenderingContext2D,
  screenXOf: (point: Vec3) => number,
  screenYOf: (point: Vec3) => number,
) => {
  if (time > 10)
    for (const place of game.deaths) {
      context.strokeStyle = 'rgba(255,60,110,.9)';
      context.lineWidth = 1.6 * view.pixelRatio * 0.7;
      const size = 3.2 * view.pixelRatio * 0.7,
        centerX = screenXOf(place),
        centerY = screenYOf(place);
      context.beginPath();
      context.moveTo(centerX - size, centerY - size);
      context.lineTo(centerX + size, centerY + size);
      context.moveTo(centerX + size, centerY - size);
      context.lineTo(centerX - size, centerY + size);
      context.stroke();
    }
};

const showPicture = (picture: Panorama, time: number) => {
  const canvas = element('picture'),
    context = canvas.getContext('2d')!,
    progress = easeInOut(clamp01((time - 5.6) / 3.8));
  const width = canvas.width,
    height = canvas.height;
  const fitScale = Math.min(width / picture.canvas.width, height / picture.canvas.height) * 0.97,
    startScale = width / (view.baseWidth * PICTURE.scale) / Math.max(1, view.camera.zoom),
    scale = Math.exp(lerp(Math.log(startScale), Math.log(fitScale), progress));
  const lampX = (PLACES.greatLamp.look.x - PICTURE.left) * 16 * PICTURE.scale,
    lampY = (PLACES.greatLamp.look.y - PLACES.greatLamp.look.z - PICTURE.top) * 16 * PICTURE.scale;
  const shift = width > height * 1.2 ? Math.min(width * 0.15, (width - picture.canvas.width * fitScale) / 2 - 8) : 0,
    focusX = lerp(lampX, picture.canvas.width / 2, progress) + (shift * progress) / scale,
    focusY = lerp(
      lampY,
      picture.canvas.height / 2 +
        (width < height
          ? Math.max(0, Math.min((height - picture.canvas.height * fitScale) / 2 - 6, (53 * width) / ui.width)) / scale
          : 0),
      progress,
    );
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#c98f86');
  background.addColorStop(0.45, '#6d4f74');
  background.addColorStop(1, '#241a3e');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.imageSmoothingEnabled = scale < 3;
  context.drawImage(
    picture.canvas,
    width / 2 - focusX * scale,
    height / 2 - focusY * scale,
    picture.canvas.width * scale,
    picture.canvas.height * scale,
  );
  const path = game.path,
    count = Math.floor(path.length * smoothstep(9.2, 18, time));
  const screenXOf = (point: Vec3) => width / 2 + ((point[0] - PICTURE.left) * 16 * PICTURE.scale - focusX) * scale,
    screenYOf = (point: Vec3) =>
      height / 2 + ((point[1] - point[2] - PICTURE.top) * 16 * PICTURE.scale - focusY) * scale;
  drawWay(context, path, count, screenXOf, screenYOf);
  drawDeaths(time, context, screenXOf, screenYOf);
  const glow = context.createRadialGradient(
    width / 2 + (lampX - focusX) * scale,
    height / 2 + (lampY - 10 - focusY) * scale,
    0,
    width / 2 + (lampX - focusX) * scale,
    height / 2 + (lampY - 10 - focusY) * scale,
    170 * scale * 0.6,
  );
  glow.addColorStop(0, 'rgba(255,214,140,.5)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  context.globalCompositeOperation = 'lighter';
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = 'source-over';
};

/** 終わりの場面を描く。世界を描かなくてよければ真を返す */
export const drawEnding = () => {
  const ending = game.ending;
  if (!ending) return false;
  const time = ending.time;
  view.white = time > 3.4 ? 0 : 0.85 * smoothstep(0.7, 1.1, time) * (1 - smoothstep(1.1, 2.6, time));
  if (isCapturingPicture()) {
    if (!panorama) {
      const canvas = element('picture'),
        canvasContext = canvas.getContext('2d')!;
      drawFrame(0, 1);
      canvasContext.imageSmoothingEnabled = false;
      canvasContext.drawImage(view.canvas, 0, 0, canvas.width, canvas.height);
      canvas.style.opacity = '1';
      canvas.style.display = 'block';
      // assembled at half size
      const pictureCanvas = document.createElement('canvas');
      pictureCanvas.width = PICTURE.width * 16 * PICTURE.scale;
      pictureCanvas.height = PICTURE.height * 16 * PICTURE.scale;
      const pictureContext = pictureCanvas.getContext('2d')!,
        tileWidth = Math.min(view.baseWidth, view.gfx.maxWidth) - 40,
        tileHeight = Math.min(view.baseHeight, view.gfx.maxHeight) - 40;
      pictureContext.imageSmoothingEnabled = true;
      panorama = {
        canvas: pictureCanvas,
        context: pictureContext,
        captured: 0,
        columns: Math.ceil((PICTURE.width * 16) / tileWidth),
        rows: Math.ceil((PICTURE.height * 16) / tileHeight),
        tileWidth,
        tileHeight,
        done: false,
      };
    }
    for (let i = 0; i < 2 && !panorama.done; i++) captureTile(panorama);
    return true;
  }
  if (!panorama) return false;
  if (!ending.pictureDone) fadeEdges(panorama);
  showPicture(panorama, ending.time);
  return true;
};
