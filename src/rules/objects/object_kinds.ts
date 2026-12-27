import { lerp, smoothstep, clamp, clamp01 } from '../../math/numbers';
import { game } from '../game_state';
import { addSolid } from '../physics';
import { PLACES as PL } from '../../stage/places';
import { startEnding } from '../ending';
import { startBossFight } from '../foes/boss';
import { playSequence } from '../sequence';
import { useLamp, useMimic, usePost, stepPost } from './lights';
import { useLadder } from './ladders';
import { addSpan, openWall, setPathBlocked } from './walls';
import { useDoor, useLever, useValve } from './gates';
import { moveLift, stepLift } from './lifts';
import { stepPlank } from './breaking';
import { stepRoller } from './barrels';
import type { Player } from '../player/player';
import type { Cat, Fog, StageObject, ObjectKind, ObjectOfKind } from '../../stage/types';
import type { Vec3 } from '../../math/vector';

const useCat = (o: Cat, p: Player) => {
  p.set('light');
  p.dir = Math.atan2(o.y - p.y, o.x - p.x);
  o.pet = game.time;
  playSequence(
    1.1,
    (t) => {
      if (t > 0.3 && !o.purr) {
        o.purr = 1;
        game.sfx('cat', o.x, o.y, o.z);
        game.vib(12);
      }
    },
    () => {
      p.set('idle');
      o.purr = 0;
    },
  );
  return;
};

const useFog = (o: Fog, p: Player) => {
  game.sfx('fog', p.x, p.y, p.z);
  p.action = 'run';
  const y0 = p.y;
  playSequence(
    1,
    (t) => {
      p.y = lerp(y0, o.y - 1.6, smoothstep(0, 1, t));
      p.x = lerp(p.x, o.minX + 1.5, 0.1);
      p.stridePhase += 0.16;
      p.action = 'run';
      p.dir = -Math.PI / 2;
    },
    () => {
      p.set('idle');
      o.span.ghost = 0;
      game.bossOn = 1;
      startBossFight();
    },
  );
  return;
};
// 種類ごとの決まりを 1 か所にまとめた表。新しい仕掛けはここに足す（絵は view/scene の DRAW）。敵の通り道をふさぐ種類なら、walls.ts の PATH_BLOCKERS にも足す。
//   setUp(o)          場に置く時。足場、壁、当たり判定を足す
//   restore(o)        もう動かした後の姿にする（続きから始めた時）
//   at(o, p) / reach  使う時に立つ所と、届く距離
//   label(o, p)       使える時に出す言葉。使えなければ null
//   anytime / busy    敵に追われていても使えるか／使えない時の言葉
//   use(o, p)         使った時
//   step(o, p, dt)    毎回の更新
interface Kind<O> {
  setUp?: (o: O) => void;
  restore?: (o: O) => void;
  at?: (o: O, p: Player) => Vec3;
  reach?: number;
  label?: (o: O, p: Player) => string | null;
  anytime?: number;
  busy?: string;
  use?: (o: O, p: Player) => void;
  step?: (o: O, p: Player, dt: number) => void;
}
export const kindOf = (o: StageObject) => KINDS[o.type] as Kind<StageObject>;
const KINDS: { [K in ObjectKind]: Kind<ObjectOfKind<K>> } = {
  lamp: {
    setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.62, height: 3 }),
    reach: 2.6,
    label: () => (game.lampLit ? '休む' : '火を灯す'),
    anytime: 1,
    use: useLamp,
  },
  // 灯籠のふりをした敵。本物と同じように休める
  mimic: {
    reach: 2.6,
    label: () => (game.foes.some((f) => f.id === 'golem' && f.state === 'sit') ? '休む' : null),
    anytime: 1,
    use: useMimic,
  },
  post: {
    setUp(o) {
      if (!o.skull) addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.18, height: 2 });
    },
    label: (o) => (o.activated || o.auto ? null : '火を灯す'),
    busy: '敵がいる間は 灯せない',
    use: usePost,
    step: stepPost,
  },
  ladder: {
    at: (o) => [o.x + 0.5, o.y - 0.4, o.topZ],
    label: (o, p) => (o.rolled === 1 && Math.abs(p.z - o.topZ) < 0.5 ? '梯子を蹴り下ろす' : null),
    use(o, p) {
      if (o.rolled) useLadder(o, p);
    },
  },
  gate: {
    setUp: (o) => addSpan(o, o.minX, o.y, o.maxX, o.y, o.bottomZ, o.topZ, { topTile: 'plankx' }),
    restore: openWall,
    at: (o, p) => [clamp(p.x, o.minX + 0.3, o.maxX + 0.7), o.y + 0.5, o.bottomZ],
    label(o, p) {
      if (o.activated) return null;
      return o.kind === 'door' && p.y < o.y + 0.5 ? 'かんぬきを外す' : '調べる';
    },
    use(o, p) {
      if (o.kind === 'door') {
        useDoor(o, p);
        return;
      }
      game.sfx('locked', p.x, p.y, p.z);
      game.say(o.kind === 'great' ? '押しても びくともしない' : '格子の向こうに 何かある');
    },
  },
  lid: {
    setUp: (o) =>
      addSpan(o, o.minX, o.minY, o.maxX, o.maxY, o.z - o.thickness, o.z, {
        navigable: 1,
        topTile: o.kind === 'wood' ? 'planky' : 'slab',
        sideTile: o.kind === 'wood' ? 'woodf' : 'brick',
      }),
    restore: openWall,
  },
  lift: {
    setUp: (o) => addSpan(o, o.minX, o.minY, o.maxX, o.maxY, o.z - 0.3, o.z, { topTile: 'slab', lift: 1 }),
    restore(o) {
      o.active = 1;
    },
    at: (o) => [(o.minX + o.maxX + 1) / 2, (o.minY + o.maxY + 1) / 2, o.z],
    reach: 1.9,
    label(o, p) {
      const on =
        Math.abs(p.z - o.z) < 0.4 &&
        p.x > o.minX + 0.2 &&
        p.x < o.maxX + 0.8 &&
        p.y > o.minY + 0.2 &&
        p.y < o.maxY + 0.8;
      if (!o.active || o.moving || !on) return null;
      return Math.abs(o.z - o.stops[0]) < 1 ? '上がる' : '下りる';
    },
    use: (o) => moveLift(o),
    step: stepLift,
  },
  plank: {
    setUp(o) {
      addSpan(o, o.minX, o.minY, o.maxX, o.maxY, o.z - 0.3, o.z, {
        navigable: 1,
        topTile: 'planky',
        sideTile: 'woodf',
      });
      o.span.ghost = 1;
      o.rail = [o.minY - 1, o.maxY + 1].map((y) => {
        const r = addSpan({}, o.minX, y, o.maxX, y, o.z - 0.3, o.z + 0.9, { topTile: 'planky', sideTile: 'woodf' });
        r.ghost = 1;
        return r;
      }); /* once it lies its ropes hold: no way down here any more */
    },
    restore(o) {
      o.progress = 1;
      o.span.ghost = 0;
      for (const r of o.rail) r.ghost = 0;
      setPathBlocked(o, 0);
    },
    step: stepPlank,
  },
  crackwall: {
    setUp: (o) =>
      addSpan(o, o.minX, o.y, o.maxX, o.y, o.bottomZ, o.topZ, { topTile: 'slab', sideTile: 'brick', lift: 0 }),
    restore: openWall,
  },
  // creepers are no wall to the cut-away: the opening behind them stays an opening
  vine: {
    setUp: (o) =>
      addSpan(o, o.minX, o.y, o.maxX, o.y, o.bottomZ, o.topZ, { topTile: 'slab', sideTile: 'brick', lift: 1 }),
    restore: openWall,
  },
  lever: {
    setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.3, height: 1 }),
    label: (o) => (o.activated ? null : o.actionLabel),
    use: useLever,
    step(o, p, dt) {
      if (o.activated) o.swing = clamp01((o.swing || 0) + dt * 6);
    },
  },
  valve: {
    setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.3, height: 1 }),
    restore() {
      game.water.z[2] = -15.4;
      game.water.filled[2] = 0;
    },
    label: (o) => (o.activated ? null : '回す'),
    use: useValve,
  },
  gear: {
    setUp(o) {
      o.angle = 0;
      game.gears.push(o);
    },
    step(o, p, dt) {
      o.angle += o.spinSpeed * dt;
    },
  },
  wheel: {
    step(o, p, dt) {
      o.angle = (o.angle || 0) + o.spinSpeed * dt;
    },
  },
  barrel: {
    setUp: (o) =>
      game.barrels.push({
        x: o.x,
        y: o.y,
        z: o.z,
        velocityX: 0,
        velocityY: 0,
        velocityZ: 0,
        radius: 0.4,
        height: 0.9,
        home: o,
        still: 1,
        angle: 0,
      }),
  },
  roller: {
    setUp(o) {
      o.cooldown = 1;
    },
    step: stepRoller,
  },
  bell: {
    setUp(o) {
      o.cooldown = 0;
      o.swing = 0;
      if (o.fallen)
        for (const q of [-1.1, -0.2, 0.7]) addSolid({ x: o.x + q, y: o.y - 0.25, z: o.z, radius: 0.78, height: 2 });
    },
    step(o, p, dt) {
      o.cooldown = Math.max(0, o.cooldown - dt);
      o.swing *= Math.exp(-1.6 * dt);
    },
  },
  cat: { label: () => 'なでる', use: useCat },
  fog: {
    setUp: (o) => addSpan(o, o.minX, o.y, o.maxX, o.y, o.z, o.z + 4),
    at: (o, p) => [clamp(p.x, o.minX + 0.3, o.maxX + 0.7), o.y + 0.7, o.z],
    label: (o, p) => (!game.flags.bossDead && !game.bossOn && p.y > o.y ? '霧に入る' : null),
    anytime: 1,
    use: useFog,
  },
  greatlamp: {
    setUp(o) {
      o.lit = 0;
    },
    // the great lamp is lit from every side
    at(o, p) {
      const a = Math.atan2(p.y - PL.greatLamp.y, p.x - o.x);
      return [o.x + Math.cos(a) * 1.8, PL.greatLamp.y + Math.sin(a) * 1.8, o.z];
    },
    label: () => (game.flags.bossDead && !game.ended ? '大灯に火を灯す' : null),
    anytime: 1,
    use: startEnding,
  },
};
