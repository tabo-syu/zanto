// カメラ。どこを、どの大きさで写すか
import { clamp, smoothstep, lerp, damp, clamp01 } from '../../math/numbers';
import { hash } from '../../math/random';
import { game } from '../../rules/game_state';
import { PLACES } from '../../stage/places';
import { view } from './view_state';
import type { Player } from '../../rules/player/player';
import type { Region } from '../../stage/types';
import type { Vec2 } from '../../math/vector';

// ------------------------------------------------------------------ camera
const ZOOM: Record<string, number> = {
  plaza: 1.08,
  town: 1,
  aqua: 1.22,
  works: 1.22,
  canyon: 1.1,
  cave: 1,
  grave: 1.04,
  cist: 1.18,
  tower: 1.1,
  roof: 1.2,
};
// 進む向き、敵、鳥、縁の下が見えるように、画面をどちらへずらすか
const lookAhead = (dt: number, player: Player) => {
  let offsetX = 0,
    offsetY = -0.7;
  const speed = Math.hypot(player.velocityX, player.velocityY),
    calm = game.foes.some(
      (foe) => foe.alert && !foe.dead && !foe.fly && Math.hypot(foe.x - player.x, foe.y - player.y) < 7,
    )
      ? 0.35
      : 1;
  if (speed > 1 && player.action !== 'attack') {
    offsetX += (player.velocityX / speed) * 1.5 * Math.min(1, speed / 5.6) * calm;
    offsetY += (player.velocityY / speed) * 1.1 * Math.min(1, speed / 5.6) * calm;
  } else {
    offsetX += Math.cos(player.dir) * 0.5 * calm;
    offsetY += Math.sin(player.dir) * 0.4 * calm;
  }
  let count = 0,
    sumX = 0,
    sumY = 0;
  for (const foe of game.foes)
    if (foe.alert && !foe.dead && !foe.fly && foe.type !== 'boss') {
      const distance = Math.hypot(foe.x - player.x, foe.y - player.y);
      if (distance < 7) {
        count++;
        sumX += foe.x - player.x;
        sumY += foe.y - foe.z - (player.y - player.z);
      }
    }
  if (count) {
    offsetX += clamp((sumX / count) * 0.22, -1.6, 1.6);
    offsetY += clamp((sumY / count) * 0.22, -1.4, 1.4);
  }
  if (game.bossOn && game.boss && !game.boss.dead) {
    const boss = game.boss;
    offsetX += clamp((boss.x - player.x) * 0.42, -5, 5);
    offsetY += clamp((boss.y - player.y) * 0.42 - 0.9, -4.5, 4);
  }
  // look over an edge when standing at one
  const edge = player.edge || (player.calm ? player.look : null);
  if (edge && !player.dead) {
    view.peekAmount = Math.min(1, view.peekAmount + dt * (player.edge ? 2.2 : 1.3));
    view.peek = [
      edge.normalX * 1.8,
      edge.normalY * 1.6 + clamp(edge.drop, 0, 14) * 0.36 + (game.atBridgeEnd && edge.drop > 8 ? 2.2 : 0),
    ];
  } else if (view.peekAmount > 0) view.peekAmount = Math.max(0, view.peekAmount - dt * 2.4);
  const blend = smoothstep(0, 1, view.peekAmount);
  offsetX += view.peek[0] * blend;
  offsetY += view.peek[1] * blend;
  return [offsetX, offsetY];
};
// 部屋の中では、部屋の広い方へ寄せる
const leanToRoom = (region: Region, playerX: number, playerY: number, playerZ: number, baseZoom: number) => {
  const levelWidth = game.level.width,
    halfWidth = (view.baseWidth * baseZoom) / 32,
    halfHeight = (view.baseHeight * baseZoom) / 32;
  if (--view.roomLeanFrames < 0 || view.snap || view.roomLeanRegion !== region) {
    view.roomLeanFrames = 12;
    view.roomLeanRegion = region;
    const tileX = Math.floor(playerX),
      tileY = Math.floor(playerY);
    let count = 0,
      sumX = 0,
      sumY = 0;
    for (let j = -Math.ceil(halfHeight); j <= halfHeight; j++)
      for (let i = -Math.ceil(halfWidth); i <= halfWidth; i++) {
        const cell = region.cells.get((tileY + j) * levelWidth + tileX + i);
        if (cell) {
          count++;
          sumX += i;
          sumY += j - cell.floor + playerZ;
        }
      }
    view.roomLean = count ? [sumX / count, sumY / count] : [0, 0];
  }
  return [
    clamp(view.roomLean[0] * 0.7, -halfWidth * 0.36, halfWidth * 0.36),
    clamp(view.roomLean[1] * 0.45, -halfHeight * 0.26, halfHeight * 0.26),
  ];
};
export const moveCamera = (dt: number, player: Player, playerX: number, playerY: number, playerZ: number) => {
  const camera = view.camera;
  const baseZoom =
    (ZOOM[game.zone ?? ''] || 1) *
    (game.bossOn && game.boss && !game.boss.dead
      ? (Math.max(1, (24 * 16) / view.baseWidth, (20 * 16) / view.baseHeight) / ZOOM.roof) *
        lerp(1, 1.26, smoothstep(9, 15, Math.hypot(game.boss.x - player.x, game.boss.y - player.y)))
      : 1);
  let zoom = baseZoom;
  if (view.minTiles) zoom = Math.max(zoom, (view.minTiles * 16) / view.baseWidth);
  let [offsetX, offsetY] = lookAhead(dt, player);
  if (game.region && !game.slice) {
    const [x, y] = leanToRoom(game.region, playerX, playerY, playerZ, baseZoom);
    offsetX += x;
    offsetY += y;
  }
  if (game.zone === 'aqua' && view.baseWidth > view.baseHeight) offsetY += 1.2; // in a wide window the gorge below would be out of the picture
  if (player.action === 'climb') offsetY += -0.4;
  const rate = view.snap ? 1 : 1 - Math.exp(-(game.bossOn ? 5 : 4.2) * dt);
  camera.offsetX = lerp(camera.offsetX, offsetX * 16, rate);
  camera.offsetY = lerp(camera.offsetY, offsetY * 16, rate);
  const target = game.cameraTarget;
  camera.targetBlend = damp(camera.targetBlend, target ? 1 : 0, 3.2, dt);
  if (target) view.lastTarget = target;
  if (target && target.zoom) zoom = target.zoom < 1 ? baseZoom * target.zoom : Math.max(zoom, baseZoom * target.zoom);
  camera.zoom = view.snap ? zoom : damp(camera.zoom, zoom, 2.2, dt);
  let focusX = Math.round(playerX * 16) + camera.offsetX,
    focusY = Math.round((playerY - playerZ) * 16) + camera.offsetY;
  if (camera.targetBlend > 0.001 && view.lastTarget) {
    const blend = smoothstep(0, 1, camera.targetBlend),
      lastTarget = view.lastTarget;
    focusX = lerp(focusX, lastTarget.x * 16, blend);
    focusY = lerp(focusY, (lastTarget.y - lastTarget.z) * 16, blend);
  }
  if (view.override) {
    focusX = view.override.x * 16;
    focusY = view.override.screenY * 16;
    camera.zoom = view.override.zoom || camera.zoom;
  }
  view.focusX = focusX;
  view.focusY = focusY;
  view.snap = 0;
};

/** 4 つの点を通る、なめらかな曲線（Catmull-Rom） */
const curveThrough = (before: number, from: number, to: number, after: number, ratio: number) =>
  0.5 *
  (2 * from +
    (to - before) * ratio +
    (2 * before - 5 * from + 4 * to - after) * ratio * ratio +
    (3 * from - before - 3 * to + after) * ratio * ratio * ratio);
// 題名の画面で、町の中をゆっくり回る
export const moveTitleCamera = (time: number) => {
  const path = PLACES.titlePath,
    count = path.length,
    progress = time / 9 + 1.6,
    i = Math.floor(progress),
    ratio = progress - i,
    pointAt = (offset: number) => path[(((i + offset) % count) + count) % count];
  view.override = {
    x: curveThrough(pointAt(-1)[0], pointAt(0)[0], pointAt(1)[0], pointAt(2)[0], ratio),
    screenY: curveThrough(pointAt(-1)[1], pointAt(0)[1], pointAt(1)[1], pointAt(2)[1], ratio),
    zoom: Math.min(1.25, view.gfx.maxWidth / view.baseWidth),
  };
};
export const isInView = (x: number, screenY: number, margin: number) =>
  x * 16 > view.left - margin &&
  x * 16 < view.left + view.viewWidth + margin &&
  screenY * 16 > view.top - margin &&
  screenY * 16 < view.top + view.viewHeight + margin;
// カメラの位置から、写す範囲を決める
export const placeWindow = () => {
  const camera = view.camera;
  const viewWidth = Math.min(view.gfx.maxWidth, Math.round((view.baseWidth * camera.zoom) / 2) * 2),
    viewHeight = Math.min(view.gfx.maxHeight, Math.round((view.baseHeight * camera.zoom) / 2) * 2);
  view.viewWidth = viewWidth;
  view.viewHeight = viewHeight;
  const shake =
    (view.still ? 0 : game.shake) *
    view.shakeScale *
    (game.shakeDuration ? clamp01(game.shakeTime / game.shakeDuration) : 0);
  view.left = Math.round(view.focusX - viewWidth / 2 + (shake ? (hash(game.frame, 1) - 0.5) * shake * 2 : 0));
  view.top = Math.round(view.focusY - viewHeight * 0.5 + (shake ? (hash(game.frame, 2) - 0.5) * shake * 2 : 0));
  view.left += Math.round(game.kickX);
  view.top += Math.round(game.kickY);
  /* ルールは、これを入力として受け取る（src/app/main.ts） */ view.visibleArea = [
    view.left / 16 + viewWidth / 32,
    view.top / 16 + viewHeight / 32,
    viewWidth / 32,
    viewHeight / 32,
  ];
  return { viewWidth, viewHeight };
};
export const toScreen = (x: number, y: number, z: number): Vec2 => [
  (x * 16 - view.left) / view.viewWidth,
  ((y - z) * 16 - view.top) / view.viewHeight,
];
