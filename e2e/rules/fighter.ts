// 人の代わりに戦う。敵の構えを少し遅れて見て、当たる直前に回避し、隙に斬り、減ったら回復する
import { angleDifference, game, isBoss, PLAYER_CONFIG, Random, groundAt, stepsToPlayer } from '../../src/rules';
import type { Foe } from '../../src/rules/foes/foe';
import type { Input } from '../../src/rules/types';
import type { Point2 } from '../../src/math/vector';
import { findPath } from './walker';

type Action = Partial<Input>;

interface Strike {
  /** 当たるまでの秒数 */
  seconds: number;
  /** 同じ構えに 1 回だけ反応するための名前 */
  key: string;
  /** このままでは当たる */
  willHit: boolean;
  /** 避けられる向き（敵から遠ざかる向きが 0） */
  dodges: number[];
}
const SIDEWAYS = [1.35, -1.35, 1.8, -1.8];
const BACKWARDS = [0, 0.6, -0.6, 1.2, -1.2];
const ANY_WAY = [1.2, -1.2, 2.6, -2.6, 0, Math.PI];
/** 回避のボタンを押すのは、当たる何秒前か */
const DODGE_LEAD = 0.055;
/** 回避で進む長さ */
const DODGE_LENGTH = 3.2;

const distanceTo = (target: Point2) => Math.hypot(target.x - game.player.x, target.y - game.player.y);
const directionTo = (target: Point2) => Math.atan2(target.y - game.player.y, target.x - game.player.x);
const directionFrom = (target: Point2) => Math.atan2(game.player.y - target.y, game.player.x - target.x);

/** direction へ length だけ進む間、床が続いていて、壁もないか */
const isClear = (direction: number, length: number) => {
  const { player } = game;
  return [0.35, 0.7, 1].every((part) => {
    const x = player.x + Math.cos(direction) * length * part;
    const y = player.y + Math.sin(direction) * length * part;
    return groundAt(x, y, player.z) >= player.z - 0.7 && !game.geometry.isSolid(x, y, player.z + 0.5, player.z + 1.2);
  });
};
/** direction へ動く。床がなければ turn だけ曲がる */
const move = (direction: number, turn = 1.6, mag = 1): Action => ({
  tilt: mag,
  angle: isClear(direction, 1.2) ? direction : direction + turn,
});
const isFree = () => game.player.action === 'idle' || game.player.action === 'run';

const bossStrike = (boss: Foe): Strike | null => {
  if (!isBoss(boss)) return null;
  const distance = distanceTo(boss);
  const speed = boss.secondPhase ? 1.22 : 1;
  const strike = (seconds: number, willHit: boolean, dodges: number[]) => ({
    seconds,
    key: boss.state + boss.strikeCount,
    willHit,
    dodges,
  });
  switch (boss.state) {
    case 'peck': {
      const windup = boss.strikeCount === 0 ? 0.56 : boss.secondPhase ? 0.34 : 0.42;
      return boss.stateTime < windup + 0.1 && !boss.hitDone
        ? strike(windup + 0.03 - boss.stateTime, distance < 5.2, SIDEWAYS)
        : null;
    }
    case 'kick': {
      const windup = 0.56 / speed;
      return boss.stateTime < windup + 0.16 && !boss.hitDone
        ? strike(windup - boss.stateTime, distance < 4.2, BACKWARDS)
        : null;
    }
    case 'spin': {
      const windup = 0.58 / speed;
      return boss.stateTime < windup + 0.24 && !boss.hitDone
        ? strike(windup - boss.stateTime, distance < 3.8, BACKWARDS)
        : null;
    }
    case 'charge': {
      if (boss.hitDone) return null;
      const runSpeed = 13.5 * speed;
      if (!boss.run)
        return strike(0.92 / speed - boss.stateTime + Math.max(0, (distance - 1.7) / runSpeed), true, SIDEWAYS);
      const angle = angleDifference(boss.dir, directionFrom(boss));
      const ahead = distance * Math.cos(angle);
      const aside = Math.abs(distance * Math.sin(angle));
      return ahead > -0.5 ? strike((ahead - 1.7) / runSpeed, aside < 2.1, SIDEWAYS) : null;
    }
    case 'leap': {
      const landing = (boss.secondPhase ? 0.45 : 0.6) + 1.2;
      return boss.stateTime < landing + 0.05
        ? strike(landing - boss.stateTime, distance < 2.7 || boss.stateTime < 1.3, BACKWARDS)
        : null;
    }
    default:
      return null;
  }
};

/** この敵が今している攻撃。まだ何もしていなければ null */
const strikeOf = (foe: Foe): Strike | null => {
  if (isBoss(foe)) return bossStrike(foe);
  const distance = distanceTo(foe);
  if (foe.fly)
    return foe.state === 'wind'
      ? { seconds: 0.47 - foe.stateTime + Math.max(0, (distance - 0.6) / 8.6), key: '', willHit: true, dodges: ANY_WAY }
      : null;
  if ((foe.state !== 'wind' && foe.state !== 'hit') || foe.hitDone) return null;
  if (foe.blow.shoot || foe.blow.lob || foe.blow.hurl) return null;
  const { slam, offset: off = 0, leap, reach = 1, inner = 0, lunge = 0, active: hit } = foe.blow;
  const range = slam ? slam + off + 0.4 : leap ? 4.4 : reach + lunge + 0.45;
  const travel = slam ? hit * 0.5 : leap ? Math.max(0, ((distance - 0.9) * hit) / 4) : 0;
  return {
    seconds: (foe.state === 'wind' ? foe.windupTime - foe.stateTime : -foe.stateTime) + travel,
    key: '',
    willHit: distance < range && distance > inner - 0.3,
    dodges: ANY_WAY,
  };
};

export class Fighter {
  private readonly skill: number;
  private readonly random: Random;
  /** 構えを見てから反応するまでの秒数 */
  private readonly reaction: number;
  /** 回避する時の、秒数のずれ */
  private readonly timingError: number;
  /** 隙がなくても斬りたくなる割合 */
  private readonly greed: number;
  /** 見つけた攻撃に、いつ、どれだけずれて反応するか */
  private readonly plans = new Map<
    string | object,
    { from: number; error: number; missed: boolean; through: boolean }
  >();
  /** 続けて斬った回数と、最後に斬った時刻、離れて休む時刻 */
  private cuts = 0;
  private lastCut = 0;
  private restUntil = 0;
  /** ボスのまわりを回る向き */
  private circling = 1;

  /** skill は 0〜1。高いほど、早く正確に避け、欲張らない */
  constructor(skill: number, seed: number) {
    this.skill = skill;
    this.random = new Random(seed);
    this.reaction = 0.34 - 0.14 * skill;
    this.timingError = 0.09 - 0.065 * skill;
    this.greed = 0.5 - 0.45 * skill;
  }

  /** この tick の入力。避ける物も戦う相手もなければ null */
  decide(): Action | null {
    const { player } = game;
    if (player.dead || game.lock) return {};
    const foes = game.foes.filter(
      (foe) =>
        !foe.dead &&
        !foe.hidden &&
        !['bait', 'sit', 'perch'].includes(foe.state) &&
        (isBoss(foe) || (distanceTo(foe) < (foe.type === 'archer' ? 13 : 9) && Math.abs(foe.z - player.z) < 5)),
    );
    const danger = this.avoidStrikes(foes) ?? this.avoidWaves() ?? this.avoidShots() ?? this.avoidFire();
    if (danger) return danger;

    const near = foes
      .filter((foe) => isBoss(foe) || (foe.alert && foe.state !== 'return'))
      .sort((one, other) => distanceTo(one) - distanceTo(other));
    const target = near.find(
      (foe) =>
        isBoss(foe) ||
        ((Math.abs(foe.z - player.z) < 1.3 || foe.type === 'moth') &&
          (distanceTo(foe) < 2.2 || stepsToPlayer(foe) < 40)),
    );
    return this.heal(near) ?? (target ? this.fight(target, near) : null);
  }

  /** 正規分布に近い乱数。平均 0、標準偏差 1 */
  private bell() {
    let sum = 0;
    for (let i = 0; i < 6; i++) sum += this.random.next();
    return (sum - 3) / 0.7071;
  }

  private planFor(what: string | object) {
    let plan = this.plans.get(what);
    if (!plan) {
      plan = {
        from: game.time + Math.max(0.12, this.reaction + this.bell() * 0.04),
        error: this.bell() * this.timingError,
        missed: this.random.next() < 0.1 * (1 - this.skill),
        through: this.random.next() < this.skill * 0.6,
      };
      this.plans.set(what, plan);
    }
    return plan;
  }

  private avoidStrikes(foes: Foe[]): Action | null {
    const { player } = game;
    for (const foe of foes) {
      if (isBoss(foe) && foe.state === 'breath' && foe.stateTime < 2.55) {
        if (distanceTo(foe) > 7.5) continue;
        // 炎がもう通った側へ回り込む。追いつかれそうなら回避する
        const angle = angleDifference(foe.dir, directionFrom(foe)) * foe.side;
        const isCaught = angle > 0 && angle < 0.55 && player.stamina > 0 && foe.stateTime > 0.8;
        return { tilt: 1, angle: directionFrom(foe) - foe.side * (isCaught ? 1.6 : 1.54), dash: isCaught };
      }
      const strike = strikeOf(foe);
      if (!strike?.willHit) continue;
      const plan = this.planFor(`${foe.uid} ${strike.key} ${Math.round((game.time - foe.stateTime) * 15)}`);
      if (game.time < plan.from || plan.missed) continue;
      const seconds = strike.seconds + plan.error;
      const away = directionFrom(foe);
      // ボスが跳んでいる間は、落ちてくる所から歩いて離れる
      if (foe.state === 'leap' && seconds > 0.12) return move(away);
      const canDodge =
        player.action === 'hurt' ? player.actionTime > 0.12 : player.action !== 'dash' && player.stamina > 0;
      if (canDodge && seconds < (player.action === 'hurt' ? 0.4 : DODGE_LEAD)) {
        const direction = this.bestDodge(away, strike.dodges, plan.through, foes);
        if (direction !== null) return { tilt: 1, angle: direction, dash: 1 };
      }
      if (seconds < 0.35 && player.stamina <= 0 && foe.state !== 'charge') return { tilt: 1, angle: away };
    }
    return null;
  }

  /** 床が続いている向きの中から、ほかの敵から離れる向きを選ぶ。どこへ避けても落ちるなら null */
  private bestDodge(away: number, turns: number[], through: boolean, foes: Foe[]) {
    const { player } = game;
    let best: number | null = null;
    let bestScore = -Infinity;
    for (const turn of turns) {
      const direction = away + turn;
      if (!isClear(direction, DODGE_LENGTH)) continue;
      const x = player.x + Math.cos(direction) * DODGE_LENGTH;
      const y = player.y + Math.sin(direction) * DODGE_LENGTH;
      let score = this.random.next() * 0.6;
      for (const foe of foes) score += Math.min(3.5, Math.hypot(foe.x - x, foe.y - y)) * 0.35;
      // 上手な人は、敵の横をすり抜けて、後ろに回る
      if (through && Math.abs(turn) > 1.4) score += 2.2;
      if (score > bestScore) {
        bestScore = score;
        best = direction;
      }
    }
    return best;
  }

  private avoidWaves(): Action | null {
    const { player } = game;
    for (const wave of game.waves) {
      const gap = distanceTo(wave) - wave.radius - 0.3;
      if (wave.done || gap < -0.6) continue;
      const seconds = gap / wave.speed;
      if (seconds > 0.35) continue;
      if (player.stamina <= 0) return { tilt: 1, angle: directionFrom(wave) };
      if (seconds + this.planFor(wave).error < DODGE_LEAD && player.action !== 'dash')
        return { ...move(directionTo(wave), 1.4), dash: 1 };
      return {};
    }
    return null;
  }

  private avoidShots(): Action | null {
    const { player } = game;
    const canDodge = player.action !== 'dash' && player.stamina > 0;
    for (const shot of game.shots) {
      if (shot.mine) continue;
      if (shot.kind === 'arrow') {
        const speed = Math.hypot(shot.velocityX, shot.velocityY) || 1;
        const flight = Math.atan2(shot.velocityY, shot.velocityX);
        const angle = angleDifference(flight, directionFrom(shot));
        const ahead = distanceTo(shot) * Math.cos(angle);
        const aside = Math.abs(distanceTo(shot) * Math.sin(angle));
        if (ahead <= 0 || aside > 0.65 || shot.age < 0.05 || !canDodge) continue;
        const direction = [flight + 1.4, flight - 1.4].find((side) => isClear(side, DODGE_LENGTH));
        if (direction !== undefined && ahead / speed + this.planFor(shot).error < DODGE_LEAD + 0.04)
          return { tilt: 1, angle: direction, dash: 1 };
      } else if (shot.kind === 'pot' && shot.age > this.reaction) {
        const landing = { x: shot.targetX, y: shot.targetY };
        if (distanceTo(landing) < 1.95)
          return { ...move(directionFrom(landing)), dash: canDodge && shot.flightTime - shot.age < 0.12 };
      }
    }
    return null;
  }

  /** 燃えて転がる樽と、地面に残る火 */
  private avoidFire(): Action | null {
    const { player } = game;
    const barrel = game.barrels.find(
      ({ x, y, z, burn, still, dead }) =>
        burn && !still && !dead && Math.abs(z - player.z) < 2.2 && distanceTo({ x, y }) < 2.1,
    );
    if (barrel && player.action !== 'dash' && player.stamina > 4) {
      const rolling = Math.atan2(barrel.velocityY, barrel.velocityX);
      const side = [rolling + Math.PI / 2, rolling - Math.PI / 2].find((direction) => isClear(direction, DODGE_LENGTH));
      return { tilt: 1, angle: side ?? rolling + Math.PI, dash: 1 };
    }
    const fire = game.fires.find((burning) => !burning.mine && distanceTo(burning) < burning.radius + 0.45);
    return fire ? { tilt: 1, angle: directionFrom(fire) } : null;
  }

  private heal(near: Foe[]): Action | null {
    const { player } = game;
    const [nearest] = near;
    if (player.action === 'heal') return nearest ? move(directionFrom(nearest)) : {};
    if (player.health > player.maxHealth * 0.42 || player.drops <= 0) return null;
    const isBusy = near.some(
      (foe) => distanceTo(foe) < 4.5 && (isBoss(foe) ? !['stalk', 'stag'].includes(foe.state) : foe.state === 'wind'),
    );
    const isSafe = !nearest || distanceTo(nearest) > 2.8 || ['stun', 'broken', 'stag', 'rec'].includes(nearest.state);
    return !isBusy && isSafe ? { heal: 1 } : null;
  }

  private fight(target: Foe, near: Foe[]): Action {
    const { player } = game;
    const distance = distanceTo(target);
    const toward = directionTo(target);
    const side = isBoss(target) ? this.circling : target.side;
    const isOpen = this.isOpen(target);
    const isWinding = !isBoss(target) && target.state === 'wind' && target.stateTime > this.reaction * 0.8;
    const isInReach =
      distance < PLAYER_CONFIG.light[0].reach + target.radius + 0.25 && Math.abs(target.z - player.z) < 1.9;

    // 溜め攻撃。盾と石の鎧を崩す時と、火打ち石の炎を飛ばす時に使う
    const hold: Action = { tilt: 0.3, angle: toward, attackHeld: 1 };
    if (player.action === 'charge') {
      const isChargeInReach = distance < (player.has.flint ? 7.2 : PLAYER_CONFIG.heavy.reach + target.radius + 0.4);
      return { ...hold, attackHeld: player.charge < 1 || !isChargeInReach };
    }
    const needsCharge =
      (target.type === 'shield' && !isOpen && !isWinding && distance > 1.2 && distance < 4.4) ||
      (target.type === 'golem' && !!target.armor && !['wind', 'hit'].includes(target.state) && distance < 3.6) ||
      (!!player.has.flint && !isWinding && distance > 3.2 && distance < 7);
    const isAlone = !near.some((foe) => foe !== target && distanceTo(foe) < 3.2);
    if (needsCharge && isAlone) {
      if (player.action === 'attack') return hold;
      if (isFree() && player.stamina > PLAYER_CONFIG.heavy.cost) return { ...hold, attack: 1 };
    }

    // 2、3 回斬ったら、少し離れて休む
    if (player.action === 'attack') {
      if (player.actionTime < 0.025) this.cuts++;
      this.lastCut = game.time;
    } else if (game.time - this.lastCut > 0.9) this.cuts = 0;
    if (!isOpen && this.cuts >= (this.skill > 0.6 || isBoss(target) ? 3 : 2)) {
      this.restUntil = game.time + 0.25 + this.random.next() * 0.35;
      this.cuts = 0;
    }
    if (!isOpen && game.time < this.restUntil) return move(toward + Math.PI + 0.6 * side, -1.6 * side, 0.9);

    const nextCut = PLAYER_CONFIG.light[player.action === 'attack' ? (player.combo + 1) % 3 : 0];
    const spare = this.skill > 0.45 && !isOpen ? PLAYER_CONFIG.dashCost - 8 : 0;
    const canCut =
      player.stamina > nextCut.cost * 0.2 + spare || (player.stamina > 0 && this.random.next() < this.greed * 0.2);
    const cut: Action = { tilt: 0.3, angle: toward, attack: game.frame % 4 === 0 };

    // 構えている間は、届かない所で待つ。構えはじめなら、斬って止める
    if (isWinding && distance < 3.6)
      return target.stateTime < target.windupTime * 0.36 &&
        isInReach &&
        canCut &&
        !['golem', 'sexton'].includes(target.type)
        ? cut
        : move(toward + 1.7 * side, 1.4 * side, 0.7);

    if (isBoss(target) && !isOpen) {
      if (target.state === 'stalk' && isInReach && target.cooldown > 0.28 && canCut) return cut;
      if (!isClear(toward + (this.circling * Math.PI) / 2, 1.2)) this.circling *= -1;
      const turn = distance < 3.4 ? Math.PI * 0.62 : distance > 5 ? 0 : Math.PI / 2;
      return { tilt: 1, angle: toward + turn * this.circling };
    }

    if (isInReach && canCut) return cut;
    const isTired = player.stamina < PLAYER_CONFIG.dashCost && !isOpen;
    if (isTired && distance < 4) return move(toward + Math.PI + 0.7 * side, -1.5 * side);
    if (isInReach) return {};
    // 遠くの弓と、飛んでいる虫は、たまに撃つ
    const isShootable =
      target.type === 'archer' ? distance > 3 && distance < 9 : target.type === 'moth' && distance < 5;
    if (isShootable && isFree() && player.ammo >= 1 && this.random.next() < 0.03)
      return { tilt: 0.2, angle: toward, shoot: 1 };
    return { tilt: 1, angle: this.wayTo(target) };
  }

  /** 攻撃しても反撃されない */
  private isOpen(foe: Foe) {
    if (['stun', 'broken', 'stag', 'rec', 'rising', 'bury', 'unload'].includes(foe.state)) return true;
    if (!isBoss(foe)) return false;
    return (
      (foe.state === 'peck' &&
        foe.strikeCount >= (foe.secondPhase ? 3 : 2) &&
        foe.stateTime > (foe.secondPhase ? 0.44 : 0.52)) ||
      (foe.state === 'kick' && foe.strikeCount >= 1 && foe.stateTime > 0.75) ||
      (foe.state === 'leap' && foe.stateTime > 1.75) ||
      (foe.state === 'breath' && foe.stateTime > 0.9) ||
      (foe.state === 'spin' && foe.stateTime > 0.85) ||
      (foe.state === 'feather' && foe.stateTime > 0.6)
    );
  }

  /** 敵へ向かう向き。離れていれば、道をたどる */
  private wayTo(foe: Foe) {
    if (distanceTo(foe) < 2.6) return directionTo(foe);
    const next = findPath(foe.x, foe.y, foe.z)?.[1];
    return next ? directionTo({ x: next.x + 0.5, y: next.y + 0.5 }) : directionTo(foe);
  }
}
