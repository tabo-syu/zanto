import { lerp, smoothstep, clamp, clamp01 } from '../../math/numbers';
import { game } from '../game_state';
import { addSolid } from '../physics';
import { PLACES } from '../../stage/places';
import { startEnding } from '../ending';
import { startBossFight } from '../foes/boss';
import { playSequence } from '../sequence';
import { useLamp, useMimic, usePost, stepPost } from './lights';
import { useLadder } from './ladders';
import { addSpan, openWall, setPathBlocked } from './walls';
import { isBehindDoor, useDoor, useLever, useValve } from './gates';
import { moveLift, nextStop, stepLift } from './lifts';
import { stepPlank } from './breaking';
import { stepRoller } from './barrels';
import type { Player } from '../player/player';
import type { Cat, Fog, StageObject, ObjectKind, ObjectOfKind } from '../../stage/types';
import type { Vec3 } from '../../math/vector';

const useCat = (cat: Cat, player: Player) => {
  player.set('light');
  player.dir = Math.atan2(cat.y - player.y, cat.x - player.x);
  cat.pet = game.time;
  playSequence(
    1.1,
    (time) => {
      if (time > 0.3 && !cat.purr) {
        cat.purr = 1;
        game.sfx('cat', cat.x, cat.y, cat.z);
        game.vib(12);
      }
    },
    () => {
      player.set('idle');
      cat.purr = 0;
    },
  );
  return;
};

const useFog = (fog: Fog, player: Player) => {
  game.sfx('fog', player.x, player.y, player.z);
  player.action = 'run';
  const startY = player.y;
  playSequence(
    1,
    (time) => {
      player.y = lerp(startY, fog.y - 1.6, smoothstep(0, 1, time));
      player.x = lerp(player.x, fog.minX + 1.5, 0.1);
      player.stridePhase += 0.16;
      player.action = 'run';
      player.dir = -Math.PI / 2;
    },
    () => {
      player.set('idle');
      fog.span.ghost = 0;
      game.bossOn = 1;
      startBossFight();
    },
  );
  return;
};
// 種類ごとの決まりを 1 か所にまとめた表。新しい仕掛けはここに足す（絵は view/scene の DRAW）。敵の通り道をふさぐ種類なら、walls.ts の PATH_BLOCKERS にも足す。
//   setUp(object)                場に置く時。足場、壁、当たり判定を足す
//   restore(object)              もう動かした後の姿にする（続きから始めた時）
//   place(object, player) / reach 使う時に立つ所と、届く距離
//   label(object, player)        使える時に出す言葉。使えなければ null
//   anytime / busy               敵に追われていても使えるか／使えない時の言葉
//   use(object, player)          使った時
//   step(object, player, dt)     毎回の更新
interface Kind<Thing> {
  setUp?: (object: Thing) => void;
  restore?: (object: Thing) => void;
  place?: (object: Thing, player: Player) => Vec3;
  reach?: number;
  label?: (object: Thing, player: Player) => string | null;
  anytime?: number;
  busy?: string;
  use?: (object: Thing, player: Player) => void;
  step?: (object: Thing, player: Player, dt: number) => void;
}
export const kindOf = (object: StageObject) => KINDS[object.type] as Kind<StageObject>;
const KINDS: { [Type in ObjectKind]: Kind<ObjectOfKind<Type>> } = {
  lamp: {
    setUp: (object) => addSolid({ x: object.x, y: object.y, z: object.z, radius: 0.62, height: 3 }),
    reach: 2.6,
    label: () => (game.lampLit ? '休む' : '火を灯す'),
    anytime: 1,
    use: useLamp,
  },
  // 灯籠のふりをした敵。本物と同じように休める
  mimic: {
    reach: 2.6,
    label: () => (game.foes.some((foe) => foe.id === 'golem' && foe.state === 'sit') ? '休む' : null),
    anytime: 1,
    use: useMimic,
  },
  // 灯を取り戻した墓守。動かないので、体がぶつかるだけ
  sexton: {
    restore: (object) => addSolid({ x: object.x, y: object.y, z: object.z, radius: 0.7, height: 2.5 }),
  },
  post: {
    setUp(object) {
      if (!object.skull) addSolid({ x: object.x, y: object.y, z: object.z, radius: 0.18, height: 2 });
    },
    label: (object) => (object.activated || object.auto ? null : '火を灯す'),
    busy: '敵がいる間は 灯せない',
    use: usePost,
    step: stepPost,
  },
  ladder: {
    place: (object) => [object.x + 0.5, object.y - 0.4, object.topZ],
    label: (object, player) =>
      object.rolled === 1 && !object.rope && Math.abs(player.z - object.topZ) < 0.5 ? '梯子を蹴り下ろす' : null,
    use(object, player) {
      if (object.rolled) useLadder(object, player);
    },
  },
  gate: {
    setUp: (object) =>
      addSpan(object, object.minX, object.y, object.maxX, object.y, object.bottomZ, object.topZ, { topTile: 'plankx' }),
    restore: openWall,
    place: (object, player) => [clamp(player.x, object.minX + 0.3, object.maxX + 0.7), object.y + 0.5, object.bottomZ],
    label(object, player) {
      if (object.activated || object.kind === 'bars') return null; // through the bars one sees what is behind them
      if (object.kind === 'door' && player.y < object.y + 0.5)
        return isBehindDoor(object, player) ? 'かんぬきを外す' : null; // null: 岩をはさんだ、横の通路にいる
      return '調べる';
    },
    use(object, player) {
      if (object.kind === 'door') {
        useDoor(object, player);
        return;
      }
      game.sfx('locked', player.x, player.y, player.z);
      game.say('押しても びくともしない');
    },
  },
  lid: {
    setUp: (object) =>
      addSpan(object, object.minX, object.minY, object.maxX, object.maxY, object.z - object.thickness, object.z, {
        navigable: 1,
        topTile: object.kind === 'wood' ? 'planky' : 'slab',
        sideTile: object.kind === 'wood' ? 'woodf' : 'brick',
      }),
    restore: openWall,
  },
  lift: {
    setUp: (object) =>
      addSpan(object, object.minX, object.minY, object.maxX, object.maxY, object.z - 0.3, object.z, {
        topTile: 'slab',
        lift: 1,
      }),
    restore(object) {
      object.active = 1;
    },
    place: (object) => [(object.minX + object.maxX + 1) / 2, (object.minY + object.maxY + 1) / 2, object.z],
    reach: 1.9,
    label(object, player) {
      const isOn =
        Math.abs(player.z - object.z) < 0.4 &&
        player.x > object.minX + 0.2 &&
        player.x < object.maxX + 0.8 &&
        player.y > object.minY + 0.2 &&
        player.y < object.maxY + 0.8;
      if (!object.active || object.moving || !isOn) return null;
      return nextStop(object) > object.z ? '上がる' : '下りる';
    },
    use: (object) => moveLift(object),
    step: stepLift,
  },
  plank: {
    setUp(object) {
      addSpan(object, object.minX, object.minY, object.maxX, object.maxY, object.z - 0.3, object.z, {
        navigable: 1,
        topTile: 'planky',
        sideTile: 'woodf',
      });
      object.span.ghost = 1;
      object.rail = [object.minY - 1, object.maxY + 1].map((y) => {
        const rail = addSpan({}, object.minX, y, object.maxX, y, object.z - 0.3, object.z + 0.9, {
          topTile: 'planky',
          sideTile: 'woodf',
        });
        rail.ghost = 1;
        return rail;
      }); /* once it lies its ropes hold: no way down here any more */
    },
    restore(object) {
      object.progress = 1;
      object.span.ghost = 0;
      for (const rail of object.rail) rail.ghost = 0;
      setPathBlocked(object, 0);
    },
    step: stepPlank,
  },
  crackwall: {
    setUp: (object) =>
      addSpan(object, object.minX, object.y, object.maxX, object.y, object.bottomZ, object.topZ, {
        topTile: 'slab',
        sideTile: 'brick',
        lift: 0,
      }),
    restore: openWall,
  },
  // creepers are no wall to the cut-away: the opening behind them stays an opening
  vine: {
    setUp: (object) =>
      addSpan(object, object.minX, object.y, object.maxX, object.y, object.bottomZ, object.topZ, {
        topTile: 'slab',
        sideTile: 'brick',
        lift: 1,
      }),
    restore: openWall,
  },
  lever: {
    setUp: (object) =>
      addSolid({ x: object.x, y: object.y, z: object.z, radius: object.look === 'cleat' ? 0.15 : 0.3, height: 1 }),
    label: (object) => (object.activated ? null : object.actionLabel),
    use: useLever,
    step(object, player, dt) {
      if (object.activated) object.swing = clamp01((object.swing || 0) + dt * 6);
    },
  },
  valve: {
    setUp: (object) => addSolid({ x: object.x, y: object.y, z: object.z, radius: 0.3, height: 1 }),
    restore() {
      game.water.z[2] = -15.4;
      game.water.filled[2] = 0;
    },
    label: (object) => (object.activated ? null : '回す'),
    use: useValve,
  },
  gear: {
    setUp(object) {
      object.angle = 0;
      game.gears.push(object);
    },
    step(object, player, dt) {
      object.angle += object.spinSpeed * dt;
    },
  },
  wheel: {
    setUp(object) {
      object.angle = 0;
    },
    // it has stood still since the sluice was shut (memory 7)
    step(object, player, dt) {
      const flow = game.flags.drain ? 1 : 0;
      object.flow = lerp(object.flow ?? flow, flow, 1 - Math.exp(-0.5 * dt));
      object.angle += object.spinSpeed * object.flow * dt;
    },
  },
  barrel: {
    setUp: (object) =>
      game.barrels.push({
        x: object.x,
        y: object.y,
        z: object.z,
        velocityX: 0,
        velocityY: 0,
        velocityZ: 0,
        radius: 0.4,
        height: 0.9,
        home: object,
        still: 1,
        angle: 0,
      }),
  },
  roller: {
    setUp(object) {
      object.cooldown = 1;
    },
    step: stepRoller,
  },
  bell: {
    setUp(object) {
      object.cooldown = 0;
      object.swing = 0;
      if (object.fallen)
        for (const offsetX of [-1.1, -0.2, 0.7])
          addSolid({ x: object.x + offsetX, y: object.y - 0.25, z: object.z, radius: 0.78, height: 2 });
    },
    step(object, player, dt) {
      object.cooldown = Math.max(0, object.cooldown - dt);
      object.swing *= Math.exp(-1.6 * dt);
    },
  },
  cat: { label: () => 'なでる', use: useCat },
  fog: {
    setUp: (object) => addSpan(object, object.minX, object.y, object.maxX, object.y, object.z, object.z + 4),
    place: (object, player) => [clamp(player.x, object.minX + 0.3, object.maxX + 0.7), object.y + 0.7, object.z],
    label: (object, player) => (!game.flags.bossDead && !game.bossOn && player.y > object.y ? '霧に入る' : null),
    anytime: 1,
    use: useFog,
  },
  greatlamp: {
    setUp(object) {
      object.lit = 0;
    },
    // the great lamp is lit from every side
    place(object, player) {
      const angle = Math.atan2(player.y - PLACES.greatLamp.y, player.x - object.x);
      return [object.x + Math.cos(angle) * 1.8, PLACES.greatLamp.y + Math.sin(angle) * 1.8, object.z];
    },
    label: () => (game.flags.bossDead && !game.ended ? '大灯に火を灯す' : null),
    anytime: 1,
    use: startEnding,
  },
};
