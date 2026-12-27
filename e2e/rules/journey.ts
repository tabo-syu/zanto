// 敵と戦いながら、広場の灯籠から塔の昇降機が動くまでを遊ぶ。倒れたら、灯籠からやり直す
import { G, makeLevel, RNG, setUpGame, levelUpCost, levelUp, restAtLamp, respawn } from '../../src/rules';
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
  go: () => void;
}

export const startJourney = ({ skill, seed }: { skill: number; seed: number }) => {
  G.rng = new RNG(seed);
  setUpGame(makeLevel());
  G.god = 0;
  fightWith(new Fighter(skill, seed + 1000));
};

/** 灯籠で休み、火の粉のある分だけ、体力と攻撃を交互に強くする */
const rest = () => {
  goTo(74.5, 67.9, 0);
  const { player } = G;
  while (player.sparks >= levelUpCost()) levelUp(player.lv.hp <= player.lv.at ? 'hp' : 'at');
  restAtLamp();
  wait(10);
};

/** 町の奥の庭。かんぬきのかかった扉からしか、歩いて出られない */
const isInYard = () => {
  const { x, y, z } = G.player;
  return !G.flags.court && x > 34 && x < 50 && y > 46 && y < 62 && z > 1.5 && z < 4;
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
    isDone: () => !!G.lampLit,
    go: () => {
      goTo(74.5, 67.9, 0);
      interact('広場の灯籠');
      wait(30);
      G.panTower = 0;
      G.lock = 0;
    },
  },
  {
    name: '町を通って、門番小屋のはしごを下ろす',
    isDone: () => !!G.flags.s1,
    go: () => {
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
    isDone: () => !!G.player.has.handle && !!G.flags.plank,
    go: () => {
      const { player, flags } = G;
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
      for (let ticks = 0; !flags.plank && ticks < 200; ticks++) tick({ ang: WEST, mag: 0.1, atk: ticks % 20 === 0 });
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
    name: '谷底の洞窟を通って、噴水の庭へ出る',
    isDone: () => !!G.flags.s5,
    go: () => {
      // 谷の縁から、きのこの上へ落ちる
      goTo(38, 75.2, 0);
      walkUntil(() => G.player.z < -3, SOUTH);
      land();
      walk(Math.atan2(80.6 - G.player.y, 34.5 - G.player.x), 60);
      walkUntil(() => G.player.z < -11, SOUTH);
      land();
      goTo(46.5, 71.5, -12);
      goTo(26.3, 67.7, -1.5);
      interact('池の栓');
      goTo(27.5, 58.6, 2);
      rest();
    },
  },
  {
    name: '洞窟を抜けて、井戸を開ける',
    isDone: () => !!G.flags.s2,
    go: () => {
      goTo(27.5, 58.8, 2);
      goTo(26.3, 67.7, -1.5);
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
    isDone: () => !!G.flags.drain,
    go: () => {
      goTo(82.5, 66.5, 0);
      for (let ticks = 0; (G.ob.well.mov || G.ob.well.z < -1) && ticks < 900; ticks++) tick();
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
    isDone: () => !!G.flags.s3,
    go: () => {
      if (G.player.z > -5) {
        goTo(82.5, 66.5, 0);
        interact('井戸の台');
        ride(-12);
        goTo(82.9, 56, -9.2);
      } else if (G.player.x > 79) {
        goTo(80.6, 45.5, -9);
        dodge(WEST);
      }
      goTo(66.5, 50.5, -9.2);
      goTo(90.8, 37, -15);
      goTo(91, 31.5, -15);
      goTo(102.2, 28.5, -7.5);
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
    isDone: () => !!G.flags.s4,
    go: () => {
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
        leg.go();
      } catch (error) {
        if (!(error instanceof Halted)) throw error;
        failures.push(error.message);
        if (!G.player.dead) G.player.hurt(9999, 0, { pierce: 1 });
        play(240);
        respawn();
      }
    }
  }
};
