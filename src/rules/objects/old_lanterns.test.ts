import { describe, expect, test } from 'vitest';
import { game } from '..';
import { NORTH, placeFoe, play, playWhile, saveAndLoad, startGame, tick, WEST } from '../testing';
import { isBurning } from './old_lanterns';
import { standingPlace } from '../foes/burying';
import { respawn } from '../player/death';
import type { Prop } from '../../stage/types';

const lanternAt = (x: number, y: number) => {
  const lantern = game.oldLanterns.find((prop) => prop.x === x && prop.y === y);
  if (!lantern) throw new Error(`(${x}, ${y}) に墓の灯籠がない`);
  return lantern;
};
/** 主人公を灯籠の手前に立たせて、光弾を撃つ */
const shoot = (lantern: Prop, distance = 4) => {
  game.player.place(lantern.x, lantern.y + distance, lantern.z, NORTH);
  play(2);
  play(30, { tilt: 1, angle: NORTH, shoot: 1 });
};

describe('墓の灯籠', () => {
  test('光弾を当てると火が入り、倒れると、はじめの姿に戻る', () => {
    startGame();
    const lantern = lanternAt(44.7, 75.4);
    expect(isBurning(lantern)).toBe(false);
    shoot(lantern);
    expect(isBurning(lantern)).toBe(true);
    // 娘がともした 1 本だけは、はじめから火が入っている
    const kept = game.oldLanterns.filter((prop) => prop.kept);
    expect(kept).toHaveLength(1);
    expect(isBurning(kept[0])).toBe(true);

    respawn();
    expect(game.oldLanterns.filter(isBurning)).toEqual(kept);
  });

  test('狙いは、同じ向きに敵がいれば敵に向き、いなければ灯籠に向く', () => {
    const shotDirection = (withFoe: boolean) => {
      const lantern = lanternAt(44.7, 75.4);
      game.player.place(lantern.x + 1, lantern.y + 4, lantern.z, NORTH);
      game.foes = [];
      game.shots = [];
      if (withFoe) placeFoe({ type: 'soldier', x: lantern.x + 2, y: lantern.y - 1, z: lantern.z, dir: WEST, still: 1 });
      playWhile(() => game.shots.length === 0, { tilt: 1, angle: NORTH, shoot: 1 });
      return Math.sign(game.shots[0].velocityX);
    };
    startGame();
    expect([shotDirection(false), shotDirection(true)]).toEqual([-1, 1]);
  });

  test('墓守が灯を取り戻した後は、どの灯籠にも火が入っていて、倒れても、読み込み直しても消えない', () => {
    startGame({ flags: ['dead_sexton'] });
    respawn();
    expect(game.oldLanterns.every(isBurning)).toBe(true);
    saveAndLoad();
    expect(game.oldLanterns.every(isBurning)).toBe(true);
    expect(game.foes.some((foe) => foe.type === 'digger' || foe.type === 'sexton')).toBe(false);
    expect(game.objectById.sexton.activated).toBeTruthy();
  });
});

describe('墓掘り', () => {
  const placeDigger = (lantern: Prop) =>
    placeFoe({ type: 'digger', x: lantern.x + 3, y: lantern.y + 1, z: lantern.z, dir: WEST });

  test('火の入った灯籠へ行って土をかけ、火を消す。その間は、近くの主人公を襲わない', () => {
    startGame();
    const lantern = lanternAt(44.7, 75.4);
    shoot(lantern);
    const digger = placeDigger(lantern);
    playWhile(() => digger.state !== 'bury');
    const { health } = game.player;
    const seconds = playWhile(() => isBurning(lantern));
    expect(seconds).toBeGreaterThan(2);
    expect(seconds).toBeLessThan(3);
    expect(game.player.health).toBe(health);
  });

  test('土をかけた後で主人公を見つけると、攻撃の前に、提灯が明るく光る', () => {
    startGame();
    const lantern = lanternAt(44.7, 75.4);
    game.player.place(lantern.x + 3, lantern.y + 6, lantern.z, NORTH);
    lantern.litAt = 0;
    const digger = placeDigger(lantern);
    playWhile(() => digger.state !== 'bury');
    playWhile(() => digger.state !== 'return');
    expect(digger.alert).toBeFalsy();
    let brightest = 0;
    playWhile(() => {
      brightest = Math.max(brightest, digger.lit);
      return digger.state !== 'hit';
    });
    expect(digger.alert).toBe(1);
    expect(brightest).toBe(2);
  });

  test('殴られると、しばらく火を忘れて、相手に向かう', () => {
    startGame();
    const lantern = lanternAt(44.7, 75.4);
    shoot(lantern);
    const digger = placeDigger(lantern);
    playWhile(() => digger.state !== 'bury');
    digger.alert = 1;
    digger.hurt(45, NORTH, { heavy: 1 });
    playWhile(() => digger.state !== 'chase');
    play(60);
    expect(['chase', 'wind', 'hit', 'rec']).toContain(digger.state);
    expect(isBurning(lantern)).toBe(true);
  });

  test('軽く斬られただけでも火を忘れ、その火は、別の墓掘りが消しに来る', () => {
    startGame();
    const lantern = lanternAt(44.7, 75.4);
    shoot(lantern);
    const digger = placeDigger(lantern);
    playWhile(() => digger.state !== 'bury');
    digger.alert = 1;
    digger.hurt(5, NORTH, {});
    expect(digger.state).toBe('chase');
    expect(isBurning(lantern)).toBe(true);
    const other = placeDigger(lantern);
    playWhile(() => other.state !== 'bury');
    expect(other.grave).toBe(lantern);
  });

  test('どの灯籠のそばにも、土をかける場所がある', () => {
    startGame({ keepFoes: true });
    const [digger] = game.foes.filter((foe) => foe.type === 'digger');
    const [sexton] = game.foes.filter((foe) => foe.type === 'sexton');
    const blocked = game.oldLanterns.filter((lantern) => {
      const foe = lantern.name === 'lantern' ? sexton : digger,
        { x, y } = standingPlace(foe, lantern);
      return [-1, 1].some((side) =>
        game.geometry.isSolid(x, y + side * foe.radius, lantern.z + 0.2, lantern.z + foe.height),
      );
    });
    expect(blocked.map(({ x, y }) => [x, y])).toEqual([]);
  });

  test('抜けた床の向こうの火は、消しに行かない', () => {
    startGame({ position: [66.9, 78.4, -23.5] });
    const lantern = lanternAt(66.9, 75.8);
    lantern.litAt = 0;
    const digger = placeFoe({ type: 'digger', x: 73.4, y: 77.6, z: -23.5, dir: WEST, still: 1 });
    play(30);
    expect(digger.grave).toBeNull();
  });
});

test('火の入った灯籠のまわりに、蛾が集まる', () => {
  startGame({ position: [44.7, 88, -20] });
  const lantern = lanternAt(44.7, 75.4);
  const moth = placeFoe({ type: 'moth', x: 48.7, y: 76, z: -18.6, dir: WEST });
  play(200);
  expect(Math.hypot(moth.x - lantern.x, moth.y - lantern.y)).toBeGreaterThan(2.5);
  lantern.litAt = 0;
  for (let ticks = 0; ticks < 300; ticks++) tick();
  expect(Math.hypot(moth.x - lantern.x, moth.y - lantern.y)).toBeLessThan(2.2);
});
