import { lerp, smooth, clamp, sat } from '../../math/numbers';
import { G } from '../game_state';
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
import type { Cat, Fog, Obj, ObjKind, ObjOf } from '../../stage/types';
import type { Vec3 } from '../../math/vector';

const useCat = (o: Cat, p: Player) => {
  p.set('light');
  p.dir = Math.atan2(o.y - p.y, o.x - p.x);
  o.pet = G.time;
  playSequence(
    1.1,
    (t) => {
      if (t > 0.3 && !o.purr) {
        o.purr = 1;
        G.sfx('cat', o.x, o.y, o.z);
        G.vib(12);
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
  G.sfx('fog', p.x, p.y, p.z);
  p.act = 'run';
  const y0 = p.y;
  playSequence(
    1,
    (t) => {
      p.y = lerp(y0, o.y - 1.6, smooth(0, 1, t));
      p.x = lerp(p.x, o.x0 + 1.5, 0.1);
      p.ph += 0.16;
      p.act = 'run';
      p.dir = -Math.PI / 2;
    },
    () => {
      p.set('idle');
      o.sp.ghost = 0;
      G.bossOn = 1;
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
export const kindOf = (o: Obj) => KINDS[o.t] as Kind<Obj>;
const KINDS: { [K in ObjKind]: Kind<ObjOf<K>> } = {
  lamp: {
    setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, r: 0.62, h: 3 }),
    reach: 2.6,
    label: () => (G.lampLit ? '休む' : '火を灯す'),
    anytime: 1,
    use: useLamp,
  },
  // 灯籠のふりをした敵。本物と同じように休める
  mimic: {
    reach: 2.6,
    label: () => (G.foes.some((f) => f.id === 'golem' && f.st === 'sit') ? '休む' : null),
    anytime: 1,
    use: useMimic,
  },
  post: {
    setUp(o) {
      if (!o.skull) addSolid({ x: o.x, y: o.y, z: o.z, r: 0.18, h: 2 });
    },
    label: (o) => (o.on || o.auto ? null : '火を灯す'),
    busy: '敵がいる間は 灯せない',
    use: usePost,
    step: stepPost,
  },
  ladder: {
    at: (o) => [o.x + 0.5, o.y - 0.4, o.z1],
    label: (o, p) => (o.rolled === 1 && Math.abs(p.z - o.z1) < 0.5 ? '梯子を蹴り下ろす' : null),
    use(o, p) {
      if (o.rolled) useLadder(o, p);
    },
  },
  gate: {
    setUp: (o) => addSpan(o, o.x0, o.y, o.x1, o.y, o.z0, o.z1, { m: 'plankx' }),
    restore: openWall,
    at: (o, p) => [clamp(p.x, o.x0 + 0.3, o.x1 + 0.7), o.y + 0.5, o.z0],
    label(o, p) {
      if (o.on) return null;
      return o.kind === 'door' && p.y < o.y + 0.5 ? 'かんぬきを外す' : '調べる';
    },
    use(o, p) {
      if (o.kind === 'door') {
        useDoor(o, p);
        return;
      }
      G.sfx('locked', p.x, p.y, p.z);
      G.say(o.kind === 'great' ? '押しても びくともしない' : '格子の向こうに 何かある');
    },
  },
  lid: {
    setUp: (o) =>
      addSpan(o, o.x0, o.y0, o.x1, o.y1, o.z - o.th, o.z, {
        nav: 1,
        m: o.kind === 'wood' ? 'planky' : 'slab',
        f: o.kind === 'wood' ? 'woodf' : 'brick',
      }),
    restore: openWall,
  },
  lift: {
    setUp: (o) => addSpan(o, o.x0, o.y0, o.x1, o.y1, o.z - 0.3, o.z, { m: 'slab', lift: 1 }),
    restore(o) {
      o.active = 1;
    },
    at: (o) => [(o.x0 + o.x1 + 1) / 2, (o.y0 + o.y1 + 1) / 2, o.z],
    reach: 1.9,
    label(o, p) {
      const on =
        Math.abs(p.z - o.z) < 0.4 && p.x > o.x0 + 0.2 && p.x < o.x1 + 0.8 && p.y > o.y0 + 0.2 && p.y < o.y1 + 0.8;
      if (!o.active || o.mov || !on) return null;
      return Math.abs(o.z - o.stops[0]) < 1 ? '上がる' : '下りる';
    },
    use: (o) => moveLift(o),
    step: stepLift,
  },
  plank: {
    setUp(o) {
      addSpan(o, o.x0, o.y0, o.x1, o.y1, o.z - 0.3, o.z, { nav: 1, m: 'planky', f: 'woodf' });
      o.sp.ghost = 1;
      o.rail = [o.y0 - 1, o.y1 + 1].map((y) => {
        const r = addSpan({}, o.x0, y, o.x1, y, o.z - 0.3, o.z + 0.9, { m: 'planky', f: 'woodf' });
        r.ghost = 1;
        return r;
      }); /* once it lies its ropes hold: no way down here any more */
    },
    restore(o) {
      o.k = 1;
      o.sp.ghost = 0;
      for (const r of o.rail) r.ghost = 0;
      setPathBlocked(o, 0);
    },
    step: stepPlank,
  },
  crackwall: {
    setUp: (o) => addSpan(o, o.x0, o.y, o.x1, o.y, o.z0, o.z1, { m: 'slab', f: 'brick', lift: 0 }),
    restore: openWall,
  },
  // creepers are no wall to the cut-away: the opening behind them stays an opening
  vine: {
    setUp: (o) => addSpan(o, o.x0, o.y, o.x1, o.y, o.z0, o.z1, { m: 'slab', f: 'brick', lift: 1 }),
    restore: openWall,
  },
  lever: {
    setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, r: 0.3, h: 1 }),
    label: (o) => (o.on ? null : o.act),
    use: useLever,
    step(o, p, dt) {
      if (o.on) o.sw = sat((o.sw || 0) + dt * 6);
    },
  },
  valve: {
    setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, r: 0.3, h: 1 }),
    restore() {
      G.water.z[2] = -15.4;
      G.water.on[2] = 0;
    },
    label: (o) => (o.on ? null : '回す'),
    use: useValve,
  },
  gear: {
    setUp(o) {
      o.a = 0;
      G.gears.push(o);
    },
    step(o, p, dt) {
      o.a += o.w * dt;
    },
  },
  wheel: {
    step(o, p, dt) {
      o.a = (o.a || 0) + o.w * dt;
    },
  },
  barrel: {
    setUp: (o) =>
      G.barrels.push({ x: o.x, y: o.y, z: o.z, vx: 0, vy: 0, vz: 0, r: 0.4, h: 0.9, home: o, still: 1, a: 0 }),
  },
  roller: {
    setUp(o) {
      o.cd = 1;
    },
    step: stepRoller,
  },
  bell: {
    setUp(o) {
      o.cd = 0;
      o.sw = 0;
      if (o.fallen) for (const q of [-1.1, -0.2, 0.7]) addSolid({ x: o.x + q, y: o.y - 0.25, z: o.z, r: 0.78, h: 2 });
    },
    step(o, p, dt) {
      o.cd = Math.max(0, o.cd - dt);
      o.sw *= Math.exp(-1.6 * dt);
    },
  },
  cat: { label: () => 'なでる', use: useCat },
  fog: {
    setUp: (o) => addSpan(o, o.x0, o.y, o.x1, o.y, o.z, o.z + 4),
    at: (o, p) => [clamp(p.x, o.x0 + 0.3, o.x1 + 0.7), o.y + 0.7, o.z],
    label: (o, p) => (!G.flags.bossDead && !G.bossOn && p.y > o.y ? '霧に入る' : null),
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
    label: () => (G.flags.bossDead && !G.ended ? '大灯に火を灯す' : null),
    anytime: 1,
    use: startEnding,
  },
};
