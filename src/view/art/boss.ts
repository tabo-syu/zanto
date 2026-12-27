// 火喰鳥の絵
import { clamp, lerp } from '../../math/numbers';
import { solid, halfGlow, glow, solidColors } from './pixels';
import { hash } from '../../math/random';
import { Rig, drawBall, PUPPETS } from './characters';
import { PALETTE } from './props';
import { NECK_JOINTS } from '../../rules/foes/boss';
import type { PuppetImage, Layer } from './characters';
import type { BirdPose } from '../../rules/foes/boss';

// ------------------------------------------------------------------ drawing
const FEATHER = solidColors([0x0e0a1e, 0x1a1336, 0x2a2054, 0x41357c, 0x7264bc]),
  NECK = solidColors([0x1a1a58, 0x2b36a4, 0x4866ea, 0x7fa4ff, 0xcfe0ff]),
  LEG = solidColors([0x221c38, 0x3d3458, 0x5d527c, 0x857aa4, 0xb4abc8]),
  BONE = solidColors(PALETTE.bone),
  BRONZE = solidColors([0x3a2430, 0x7a5344, 0xb58658, 0xe8c488]);
const drawLegs = (
  image: PuppetImage,
  pose: BirdPose,
  rig: Rig,
  facingX: number,
  facingY: number,
  bodyHeight: number,
  layers: Layer[],
) => {
  // legs: hip, backwards ankle, foot with toes
  pose.feet.forEach((foot, i) => {
    const side = i ? 8 : -8,
      hip = rig.point(-1, side, bodyHeight - 3);
    const distanceX = foot[0] - hip[0],
      distanceY = foot[1] - hip[1],
      distance = Math.hypot(distanceX, distanceY),
      legLength = 25,
      bend = Math.sqrt(Math.max(0, legLength * legLength - (distance * distance) / 4));
    const ankleX = (hip[0] + foot[0]) / 2 - facingX * bend * 0.75,
      ankleY = (hip[1] + foot[1]) / 2 - facingY * bend * 0.35 - Math.abs(facingX) * 2;
    const depth = foot[2] * 16 * 0.06 + (i ? facingX : -facingX) * 3 + facingY * 2;
    layers.push([
      depth - 6,
      () => {
        image.line(hip[0], hip[1], ankleX, ankleY, LEG[1], 6);
        image.line(hip[0] - 1, hip[1], ankleX - 1, ankleY, LEG[2], 3);
        image.line(ankleX, ankleY, foot[0], foot[1] - 1, LEG[2], 4);
        image.line(ankleX - 1, ankleY, foot[0] - 1, foot[1] - 1, LEG[3], 1);
        image.disc(ankleX, ankleY, 3, 3, LEG[3]);
        for (const spread of [-0.6, 0, 0.6]) {
          const angle = pose.dir + spread,
            toeX = foot[0] + Math.cos(angle) * 9,
            toeY = foot[1] + Math.sin(angle) * 7;
          image.line(foot[0], foot[1], toeX, toeY, LEG[2], 3);
          image.line(toeX, toeY, toeX + Math.cos(angle) * 2, toeY + Math.sin(angle) * 2, BONE[3], 2);
        }
        image.line(foot[0], foot[1], foot[0] - facingX * 5, foot[1] - facingY * 4, LEG[1], 2);
      },
    ]);
  });
};

const drawBelly = (
  image: PuppetImage,
  pose: BirdPose,
  rig: Rig,
  facingX: number,
  facingY: number,
  bodyHeight: number,
  breath: number,
) => {
  // the swallowed flame: it burns behind the breast feathers and grows with anger
  rig.add(rig.point(12, 0, bodyHeight + 2)[2] + 9, () => {
    const visibility = clamp((facingY + 0.8) / 0.5, 0, 1);
    if (visibility < 0.05) return;
    const center = rig.point(14.5, 0, bodyHeight - 1 + breath),
      fullness = Math.min(1.35, pose.belly),
      flicker = 1 + Math.sin(pose.time * 13) * 0.05 + Math.sin(pose.time * 7.3) * 0.05,
      radius = (6.2 + 4.2 * fullness) * visibility * flicker,
      x = center[0] - facingX * 1.5,
      y = center[1] + 1;
    image.disc(x, y, radius, radius * 0.95, halfGlow(PALETTE.amber[0]));
    image.disc(x, y + 0.5, radius * 0.8, radius * 0.76, glow(PALETTE.amber[1]));
    image.disc(x, y + 1, radius * 0.56, radius * 0.54, glow(PALETTE.amber[2]));
    if (fullness > 0.6) image.disc(x, y + 1.4, radius * 0.3, radius * 0.28, glow(PALETTE.amber[3]));
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(pose.time * 5 + i * 1.7) * 0.9;
      image.line(
        x + i * radius * 0.44,
        y - radius * 0.95,
        x + i * radius * 0.36 + sway - facingX * 2,
        y + radius * 0.55 + (i & 1) * 2,
        FEATHER[1],
        1,
      );
      image.set(x + i * radius * 0.36 + sway - facingX * 2, y + radius * 0.55 + (i & 1) * 2, FEATHER[3]);
    }
  });
};

const drawFeathers = (
  image: PuppetImage,
  pose: BirdPose,
  rig: Rig,
  bodyHeight: number,
  layers: Layer[],
  speed: number,
  foreshortening: number,
) => {
  // hair-like feathers
  for (let i = 0; i < 46; i++) {
    const along = hash(i, 1),
      across = hash(i, 2),
      forward = (-26 + along * 38) * foreshortening,
      right = (across - 0.5) * 30,
      up = bodyHeight + 4 + (1 - Math.abs(across - 0.5) * 2) * 10;
    const length = 9 + hash(i, 3) * 11 + pose.wing * 8;
    const root = rig.point(forward, right, up),
      outward = Math.sign(right || 1) * (3 + pose.wing * 12),
      tip = rig.point(
        forward - 5 - speed * 10 + Math.sin(pose.time * 6 + i) * 1.2,
        right + outward,
        up - length + pose.wing * 14,
      );
    layers.push([
      (root[2] + tip[2]) / 2 + 3,
      () => {
        const shade = across < 0.3 ? 2 : across < 0.6 ? 1 : 3;
        image.line(root[0], root[1], tip[0], tip[1], FEATHER[shade], 2);
        image.set(tip[0], tip[1], FEATHER[4]);
      },
    ]);
  }
};

const drawHarness = (image: PuppetImage, pose: BirdPose, rig: Rig, bodyHeight: number, foreshortening: number) => {
  // bronze harness and broken chain
  rig.add(rig.point(8, 0, bodyHeight + 12)[2] + 14, () => {
    for (let across = -1; across <= 1; across += 0.06) {
      const point = rig.point(
        (9 + (1 - across * across) * 2) * foreshortening,
        across * 12,
        bodyHeight + 3 + Math.sqrt(1 - across * across) * 13,
      );
      image.rect(point[0] - 1, point[1] - 1, 3, 3, BRONZE[2]);
      image.set(point[0] - 1, point[1] - 1, BRONZE[3]);
      image.set(point[0] + 1, point[1] + 1, BRONZE[1]);
    }
    const chainTop = rig.point(12, 5, bodyHeight - 1);
    for (let i = 0; i < 6; i++)
      image.set(chainTop[0] + Math.sin(pose.time * 4 + i * 0.5) * i * 0.5, chainTop[1] + i * 2, BRONZE[3]);
  });
};

const drawNeck = (image: PuppetImage, pose: BirdPose, facingX: number, facingY: number, layers: Layer[]) => {
  // neck
  pose.neck.forEach((joint, i) => {
    const ratio = i / (NECK_JOINTS - 1),
      radius = lerp(7.4, 4.2, ratio),
      previous = pose.neck[i - 1];
    if (previous) {
      const count = Math.floor(Math.hypot(joint[0] - previous[0], joint[1] - previous[1]) / (radius * 0.7));
      for (let j = 1; j <= count; j++) {
        const blend = j / (count + 1);
        layers.push([
          lerp(previous[2], joint[2], blend) * 16 * 0.1 + 9 + i,
          () =>
            drawBall(
              image,
              lerp(previous[0], joint[0], blend),
              lerp(previous[1], joint[1], blend),
              radius - 0.4,
              i < 2 ? FEATHER : NECK,
            ),
        ]);
      }
    }
    layers.push([
      joint[2] * 16 * 0.1 + 10 + i,
      () => {
        drawBall(image, joint[0], joint[1], radius, i < 2 ? FEATHER : NECK);
        if (i > 2 && i < 7 && facingY > -0.3)
          image.rect(joint[0] + facingX * radius * 0.5 - 1, joint[1] + 2, 2, 5, solid(0xc02454));
        if (i % 2 && i > 1) image.row(joint[0] - 2, joint[1] - radius * 0.4, 3, NECK[4]);
      },
    ]);
  });
};

const drawHead = (
  image: PuppetImage,
  pose: BirdPose,
  facingX: number,
  facingY: number,
  layers: Layer[],
  headScale: number,
) => {
  // head: casque, beak, eyes
  const head = pose.neck[NECK_JOINTS - 1],
    previous = pose.neck[NECK_JOINTS - 2];

  const beakX = head[0] + facingX * 4,
    beakY = head[1] + facingY * 3;
  const down = clamp((head[1] - previous[1]) / 8, -1, 1.4);
  layers.push([
    head[2] * 16 * 0.1 + 40,
    () => {
      drawBall(image, head[0], head[1], 5.6 * headScale, NECK);
      const beakLength = 13,
        opening = pose.beak * 4;
      const tipX = beakX + facingX * beakLength,
        tipY = beakY + facingY * beakLength * 0.8 + down * 5 + 1;
      image.line(beakX, beakY - 1, tipX, tipY - opening * 0.3, solid(0x2a2038), 4);
      image.line(beakX, beakY - 2, tipX, tipY - 1 - opening * 0.3, solid(0x5a4a68), 2);
      image.line(beakX, beakY + 2, tipX - facingX * 3, tipY + opening, solid(0x2a2038), 3);
      if (pose.beak > 0.2) {
        image.line(beakX, beakY + 1, tipX - facingX * 3, tipY + opening * 0.4, glow(PALETTE.amber[2]), 2);
        image.set(tipX - facingX * 4, tipY + opening * 0.4, glow(PALETTE.amber[3]));
      }
      const casqueHeight = 14 * headScale,
        casqueWidth = 5 * headScale;
      image.polygon(
        [
          head[0] - casqueWidth,
          head[1] - 3,
          head[0] + casqueWidth,
          head[1] - 3,
          head[0] + 3 - facingX * 3,
          head[1] - casqueHeight - 1,
          head[0] - 2 - facingX * 5,
          head[1] - casqueHeight,
        ],
        BONE[2],
      );
      image.polygon(
        [
          head[0] - casqueWidth,
          head[1] - 3,
          head[0],
          head[1] - 3,
          head[0] - facingX * 4,
          head[1] - casqueHeight,
          head[0] - 2 - facingX * 5,
          head[1] - casqueHeight,
        ],
        BONE[3],
      );
      image.line(
        head[0] - 2 - facingX * 5,
        head[1] - casqueHeight,
        head[0] + 3 - facingX * 3,
        head[1] - casqueHeight - 1,
        BONE[4],
      );
      if (facingY > 0.3) image.column(head[0], head[1] - casqueHeight + 2, casqueHeight - 6, BONE[4]);
      const eyeColor = pose.staggered ? solid(0xffffff) : glow(PALETTE.magenta[2]);
      if (facingY > -0.7) {
        if (Math.abs(facingX) > 0.75) {
          image.rect(head[0] + facingX * 2 - 1, head[1] - 1, 3, 2, eyeColor);
        } else {
          const eyeOffset = Math.round(3.4 * headScale);
          image.rect(head[0] - eyeOffset - 1, head[1] - 1, 3, 2, eyeColor);
          image.rect(head[0] + eyeOffset - 1, head[1] - 1, 3, 2, eyeColor);
        }
      }
    },
  ]);
};

PUPPETS.boss = (image, pose) => {
  const rig = new Rig(image, pose.dir),
    facingX = rig.cos,
    facingY = rig.sin,
    bodyHeight = pose.bodyHeight,
    layers = rig.layers;
  const speed = Math.min(1, Math.hypot(pose.velocityX, pose.velocityY) / 8),
    foreshortening = lerp(0.6, 1, Math.min(1, Math.abs(facingX) * 1.3)),
    headScale = 1 + 0.32 * clamp((facingY - 0.35) * 1.8, 0, 1); // seen from the front the body is shortened and the head comes closer
  drawLegs(image, pose, rig, facingX, facingY, bodyHeight, layers);
  // body: overlapping balls from tail to breast
  const stagger = pose.staggered ? 2 : 0,
    breath = Math.sin(pose.time * 3) * 0.6;
  const body = [
    [-23, 6, 8],
    [-16, 4, 12],
    [-7, 2, 15.5],
    [3, 1, 16],
    [12, 2, 13],
  ];
  for (const [forward, up, radius] of body)
    rig.ball(forward * foreshortening, 0, bodyHeight + up - stagger + breath, radius, FEATHER, 0);
  drawBelly(image, pose, rig, facingX, facingY, bodyHeight, breath);
  drawFeathers(image, pose, rig, bodyHeight, layers, speed, foreshortening);
  drawHarness(image, pose, rig, bodyHeight, foreshortening);
  drawNeck(image, pose, facingX, facingY, layers);
  drawHead(image, pose, facingX, facingY, layers, headScale);
  rig.draw();
};
