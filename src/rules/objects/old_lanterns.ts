// 墓に立つ、消えた灯籠。光弾や炎が当たると火が入り、墓の者が土をかけると消える。倒れるか休むと、どれも消えた姿に戻る
import { game } from '../game_state';
import { clamp01 } from '../../math/numbers';
import { burstParticles } from '../effects';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import { PLACES } from '../../stage/places';
import type { Prop } from '../../stage/types';
import type { DarkLantern } from '../types';
import type { Point3 } from '../../math/vector';

/** 火袋の高さ。光弾は、この高さの上下 1 マスまで届く */
const windowHeight = (lantern: Prop) => (lantern.height ?? 1.5) * 0.7;
/** 光弾が、火袋の中心からどれだけ外れても火が入るか */
const BOLT_MARGIN = 0.3;

export const isBurning = (lantern: Prop) => lantern.litAt !== undefined;

export const burningLanternNear = ({ x, y, z }: Point3, reach: number) => {
  let nearest: Prop | null = null;
  for (const lantern of game.oldLanterns) {
    const distance = Math.hypot(lantern.x - x, lantern.y - y);
    if (!isBurning(lantern) || distance > reach || Math.abs(lantern.z - z) > 3) continue;
    nearest = lantern;
    reach = distance;
  }
  return nearest;
};

const light = (lantern: Prop) => {
  lantern.litAt = game.time;
  game.sfx('kindleS', lantern.x, lantern.y, lantern.z, game.oldLanterns.filter(isBurning).length);
  burstParticles(lantern.x, lantern.y + 0.1, lantern.z + windowHeight(lantern), 12, [0xffc35e, 0xfff2bf, 0xec8a32], {
    speed: 1.8,
    upSpeed: 2.4,
    life: 0.8,
    gravity: -0.05,
    glow: 1,
    floor: 0,
  });
};
export const darkLanterns = (): DarkLantern[] =>
  game.oldLanterns
    .filter((lantern) => !isBurning(lantern) && !lantern.buried)
    .map(({ x, y, z }) => ({ x, y, z, isLantern: true }));
/** 火が通った所の灯籠に、火を入れる */
export const lightOldLanternsAt = (x: number, y: number, z: number, reach = BOLT_MARGIN) => {
  for (const lantern of game.oldLanterns)
    if (
      !isBurning(lantern) &&
      !lantern.buried &&
      Math.hypot(lantern.x - x, lantern.y - y) < (lantern.radius ?? 0.3) + reach &&
      Math.abs(lantern.z + windowHeight(lantern) - z) < Math.max(1.1, windowHeight(lantern))
    )
      light(lantern);
};
export const putOutLantern = (lantern: Prop) => {
  lantern.litAt = undefined;
  game.sfx('bury', lantern.x, lantern.y, lantern.z);
  burstParticles(lantern.x, lantern.y + 0.1, lantern.z + windowHeight(lantern), 10, [0x4a3a5c, 0x6b6686], {
    speed: 1,
    upSpeed: 1.8,
    life: 1.2,
    gravity: -0.04,
    size: 3,
    floor: 0,
  });
};
/** 倒れた時と休んだ時に、墓の火を、はじめの姿に戻す。墓守が灯を取り戻した後は、もう消えない */
export const resetOldLanterns = () => {
  for (const lantern of game.oldLanterns) {
    lantern.litAt = game.flags.dead_sexton || lantern.kept ? 0 : undefined;
    lantern.buried = 0;
  }
};

/** 墓守の間から順に、墓の灯籠がともる。灯籠が 1 つともるたびに、広場の曲が 1 音ずつ進む */
const TUNE_LENGTH = 16;
export const lightAllGraves = (end: () => void) => {
  const { sexton } = game.objectById,
    { finale } = PLACES.sexton,
    waves = finale.map(({ room }) =>
      game.oldLanterns
        .filter((lantern) => game.geometry.regionAt(lantern.x, lantern.y, lantern.z + 0.4)?.name === room)
        .sort(
          (first, second) =>
            Math.hypot(first.x - sexton.x, first.y - sexton.y) - Math.hypot(second.x - sexton.x, second.y - sexton.y),
        ),
    );
  let note = 0;
  playSequence(
    finale[finale.length - 1].end + 1.6,
    (time) => {
      const index = finale.findIndex((wave) => time < wave.end),
        wave = finale[index];
      game.shownRoom = index > 0 ? wave.room : null;
      game.cameraTarget = index < 0 ? null : { ...wave.look, ...(index ? {} : { x: sexton.x, y: sexton.y - 1 }) };
      if (index < 0) return;
      const lanterns = waves[index],
        lit = Math.ceil(clamp01((time - wave.start) / (wave.end - 0.9 - wave.start)) * lanterns.length);
      for (const lantern of lanterns.slice(0, lit)) {
        if (isBurning(lantern)) continue;
        lantern.buried = 0;
        lantern.litAt = game.time;
        if (note < TUNE_LENGTH && lanterns.indexOf(lantern) % wave.every === 0)
          game.sfx('memo', undefined, 0, 0, note++);
      }
    },
    () => {
      for (const lantern of game.oldLanterns) lantern.litAt ??= game.time;
      game.shownRoom = null;
      game.cameraTarget = null;
      saveGame();
      end();
    },
  );
};
