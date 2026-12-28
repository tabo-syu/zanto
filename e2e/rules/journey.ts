// 敵と戦いながら、広場の灯籠から塔の昇降機が動くまでを遊ぶ。倒れたら、灯籠からやり直す
import { game, makeLevel, Random, setUpGame, levelUpCost, levelUp, restAtLamp, respawn } from '../../src/rules';
import { EAST, NORTH, SOUTH, WEST } from '../../src/rules/testing';
import { Fighter } from './fighter';
import { play, tick } from './session';
import {
  climb,
  dodge,
  fight,
  fightWith,
  findPath,
  Halted,
  interact,
  land,
  ride,
  wait,
  walk,
  walkTo,
  walkUntil,
} from './walker';

export interface Leg {
  name: string;
  isDone: () => boolean;
  play: () => void;
}

export const startJourney = ({ skill, seed }: { skill: number; seed: number }) => {
  game.random = new Random(seed);
  setUpGame(makeLevel());
  game.god = 0;
  fightWith(new Fighter(skill, seed + 1000));
};

/** 灯籠で休み、火の粉のある分だけ、体力と攻撃を交互に強くする */
const rest = () => {
  goTo(74.5, 67.9, 0);
  const { player } = game;
  while (player.sparks >= levelUpCost())
    levelUp(player.upgrades.health <= player.upgrades.attack ? 'health' : 'attack');
  restAtLamp();
  wait(10);
};

/** 町の奥の庭。かんぬきのかかった扉からしか、歩いて出られない */
const isInYard = () => {
  const { x, y, z } = game.player;
  return !game.flags.court && x > 34 && x < 50 && y > 46 && y < 62 && z > 1.5 && z < 4;
};
const goTo = (x: number, y: number, z: number) => {
  if (isInYard() && !findPath(x, y, z)) {
    walkTo(34.8, 57.3, 2);
    walk(SOUTH, 6);
    interact('庭の扉のかんぬき');
    wait(20);
  }
  walkTo(x, y, z);
};

export const journey: Leg[] = [
  {
    name: '広場の灯籠を灯す',
    isDone: () => !!game.lampLit,
    play: () => {
      goTo(74.5, 67.9, 0);
      interact('広場の灯籠');
      wait(30);
      game.panTower = 0;
      game.lock = 0;
    },
  },
  {
    name: '町を通って、門番小屋のはしごを下ろす',
    isDone: () => !!game.flags.s1,
    play: () => {
      goTo(30, 67.4, 2);
      goTo(16.5, 61, 2);
      goTo(16.5, 41.5, 7);
      goTo(40, 41, 7);
      goTo(52, 44, 7);
      goTo(57, 57, 5);
      goTo(60.5, 61.2, 5);
      interact('巻き上げてあるはしご');
      walk(SOUTH, 20);
      climb(SOUTH, 0);
      rest();
    },
  },
  {
    name: '谷を越えて、水門の取っ手を取り、跳ね橋を下ろす',
    isDone: () => !!game.player.has.handle && !!game.flags.plank,
    play: () => {
      const { player, flags } = game;
      goTo(60.5, 62.8, 0);
      walk(NORTH, 20);
      climb(NORTH, 5);
      goTo(56.5, 64.5, 5);
      goTo(56.5, 75.8, 8);
      if (!flags.plank) {
        // 跳ね橋の壊れた端から落ちて、谷底から登り直す
        goTo(86.2, 77.5, 8);
        walkUntil(() => player.z < 7, EAST);
        land();
        goTo(88.4, 81.4, -4);
        goTo(87.7, 83.3, -4);
        walkUntil(() => player.z < -5, SOUTH);
        land();
        goTo(98.5, 91.2, -12);
        walk(NORTH, 20);
        climb(NORTH, -4);
        goTo(113.5, 88.8, -4);
        walk(NORTH, 20);
        climb(NORTH, 2);
        goTo(125, 83, 5);
        goTo(112.5, 82, 8);
        goTo(107.5, 77.5, 8);
      }
      goTo(95.5, 77.7, 8);
      wait(20);
      goTo(93.7, 77.5, 8);
      for (let ticks = 0; !flags.plank && ticks < 200; ticks++)
        tick({ angle: WEST, tilt: 0.1, attack: ticks % 20 === 0 });
      wait(60);
      if (!player.has.handle) return;
      goTo(82, 77.5, 8);
      goTo(56.5, 75.8, 8);
      goTo(60.5, 61.2, 5);
      walk(SOUTH, 20);
      climb(SOUTH, 0);
      rest();
    },
  },
  {
    name: '谷底の洞窟を通って、井戸の庭へ出る',
    isDone: () => !!game.flags.s5,
    play: () => {
      // 谷の縁から、きのこの上へ落ちる
      goTo(38, 75.2, 0);
      walkUntil(() => game.player.z < -3, SOUTH);
      land();
      walkUntil(() => game.player.z < -11, SOUTH);
      land();
      goTo(46.5, 71.5, -12);
      goTo(26.6, 62.2, -12);
      interact('縄の留め具');
      goTo(27, 62.6, -12);
      walk(NORTH, 20);
      climb(NORTH, 2.4);
      goTo(27, 59.2, 2);
      rest();
    },
  },
  {
    name: '洞窟を抜けて、井戸を開ける',
    isDone: () => !!game.flags.s2,
    play: () => {
      goTo(27, 59.2, 2);
      walk(SOUTH, 20);
      climb(SOUTH, -12);
      // 灯籠に化けた石の敵は、起こさずに通り過ぎる
      goTo(66, 66.5, -12);
      goTo(84.3, 64.3, -12);
      interact('井戸のレバー');
      goTo(82.5, 66.5, -12);
      wait(3);
      interact('井戸の台');
      ride(0);
      wait(80);
      rest();
    },
  },
  {
    name: '貯水槽の水を抜く',
    isDone: () => !!game.flags.drain,
    play: () => {
      goTo(82.5, 66.5, 0);
      for (let ticks = 0; (game.objectById.well.moving || game.objectById.well.z < -1) && ticks < 900; ticks++) tick();
      interact('井戸の台');
      ride(-12);
      goTo(82.9, 56, -9.2);
      goTo(77.3, 45.5, -9);
      dodge(EAST);
      goTo(95.2, 38.5, -9);
      interact('水門');
    },
  },
  {
    name: '大階段を上がって、塔の門を開ける',
    isDone: () => !!game.flags.s3,
    play: () => {
      if (game.player.z > -5) {
        goTo(82.5, 66.5, 0);
        interact('井戸の台');
        ride(-12);
        goTo(82.9, 56, -9.2);
      } else if (game.player.x > 79) {
        goTo(80.6, 45.5, -9);
        dodge(WEST);
      }
      goTo(66.5, 50.5, -9.2);
      goTo(90.8, 37, -15);
      goTo(91, 31.5, -15);
      goTo(102.2, 28.5, -8.2);
      goTo(87.5, 29, 0);
      goTo(74, 55, 0);
      fight();
      goTo(70.5, 57.2, 0);
      interact('大きな門');
      goTo(74.5, 64.2, 0);
      rest();
    },
  },
  {
    name: '塔を登って、昇降機を動かす',
    isDone: () => !!game.flags.s4,
    play: () => {
      goTo(74.5, 62.5, 0);
      goTo(65, 57, 0);
      goTo(65.5, 43, 6);
      goTo(68, 57, 6);
      goTo(83, 55.5, 6);
      goTo(83, 42.4, 12);
      goTo(74, 47, 12);
      goTo(77.5, 55, 12);
      goTo(77.5, 58.5, 12);
      goTo(69, 60.5, 12);
      goTo(69.5, 63.2, 12);
      goTo(84, 63, 18);
      goTo(69.6, 59.4, 18);
      interact('昇降機のレバー');
      goTo(66.5, 61.3, 18);
      walk(SOUTH, 22);
      interact('昇降機');
      ride(0.06);
      rest();
    },
  },
];

const MAX_ATTEMPTS = 25;
/** legs を順に進む。倒れるか、道を外れて進めなくなったら、その区間を灯籠からやり直す */
export const travel = (legs: Leg[]) => {
  for (const leg of legs) {
    const failures: string[] = [];
    for (let attempts = 0; !leg.isDone(); attempts++) {
      if (attempts === MAX_ATTEMPTS)
        throw new Error([`${leg.name}: ${attempts} 回やり直しても終わらない`, ...failures].join('\n'));
      try {
        leg.play();
      } catch (error) {
        if (!(error instanceof Halted)) throw error;
        failures.push(error.message);
        if (!game.player.dead) game.player.hurt(9999, 0, { pierce: 1 });
        play(240);
        respawn();
      }
    }
  }
};
