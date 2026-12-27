// レバーと水門で開く物、中から開ける扉、近道
import { smooth, lerp } from '../../math/numbers';
import { G, rnd } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { makeFoe } from '../foes/foes';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import { setPathBlocked, markTerrainChanged } from './walls';
import type { Player } from '../player/player';
import type { Shortcut, Gate, Lever, Valve } from '../../stage/types';

export const openShortcut = (k: Shortcut) => {
  G.flags[k] = 1;
  if (G.grooves[k] === undefined) {
    G.grooves[k] = 0;
    G.sfx('groove', G.L.lamp.x, G.L.lamp.y, 0);
  }
  G.sfx('shortcut', G.player.x, G.player.y, G.player.z);
  G.stats.cuts = ['s1', 's2', 's3', 's4', 's5'].filter((q) => G.flags[q]).length;
  saveGame();
};

export const useDoor = (o: Gate, p: Player) => {
  if (p.y > o.y + 0.5) {
    G.sfx('locked', p.x, p.y, p.z);
    G.say('向こう側から かんぬきが掛かっている', 3, [p.x, p.y]);
    return;
  }
  G.flags[o.flag] = 1;
  o.on = 1;
  G.sfx('bolt', o.x0 + 1, o.y, o.z0);
  const out = PL.doors[o.id];
  /* where have I come out? one look says it */ playSequence(
    out ? 3.2 : 1.1,
    (t) => {
      o.k = smooth(0.25, 1, t);
      if (o.k > 0.5 && !o.sp.ghost) {
        o.sp.ghost = 1;
        setPathBlocked(o, 0);
        if (out) {
          markTerrainChanged([o.x0 + 1, o.y + 1]);
        }
      }
      if (out) G.camTo = t > 0.5 && t < 2.5 ? out : null;
    },
    () => {
      o.k = 1;
      G.camTo = null;
      saveGame();
    },
  );
  return;
};

// 塔の大扉が上がる。その重みで昇降台も上がる
const openGreatGate = () => {
  G.flags.s3 = 1;
  const gt = G.ob.great,
    sl = G.ob.s4;
  gt.on = 1;
  let rum = 0;
  G.camTo = PL.greatGate.look;
  playSequence(
    6.2,
    (t, dt) => {
      if (t > 4) G.camTo = { ...PL.greatGate.slab, z: sl.z };
      /* and there goes the slab, up along the tower */ gt.k = smooth(0.7, 3.6, t);
      rum -= dt;
      if (t > 0.6 && t < 3.7 && rum < 0) {
        rum = 0.1;
        shakeScreen(2.2, 0.16);
        burstParticles(
          PL.greatGate.dust[0] + rnd() * PL.greatGate.dust[2],
          PL.greatGate.dust[1],
          rnd() * 5,
          2,
          [0x8c87a4, 0x6b6686],
          { sp: 1, up: 0.5, life: 0.8 },
        );
      }
      if (t > 0.6 && !gt.snd) {
        gt.snd = 1;
        G.sfx('gate', ...PL.greatGate.sound);
      }
      if (gt.k > 0.55) gt.sp.ghost = 1;
      if (!sl.active) {
        sl.z = lerp(sl.stops[0], sl.stops[1], smooth(0.8, 9, t));
        sl.sp.a = sl.z - 0.3;
        sl.sp.b = sl.z;
      }
      if (gt.k > 0.5 && !G.flags.gateOpen) {
        G.flags.gateOpen = 1;
        markTerrainChanged(PL.greatGate.open);
      }
    },
    () => {
      gt.k = 1;
      gt.sp.ghost = 1;
      setPathBlocked(gt, 0);
      G.camTo = null;
      if (!sl.active) sl.rise = 1;
      openShortcut('s3');
    },
  );
};

// 水盤の水が階段を流れ落ち、底が開く
const drainPool = () => {
  const lid = G.ob.pool,
    w = G.water,
    z0 = w.z[3];
  G.camTo = PL.pool.look;
  // the basin overhead runs dry down its own stairs; only then its floor slides away, and there is the town
  playSequence(
    5,
    (t) => {
      w.z[3] = lerp(z0, 1.5, smooth(0.5, 2, t));
      if (t > 2) w.on[3] = w.on[1] = 0;
      G.gush = smooth(0.42, 0.62, t) * (1 - smooth(1.7, 2.7, t));
      if (t > 0.4 && !lid.wet) {
        lid.wet = 1;
        G.sfx('gush', ...PL.pool.gushSound);
        shakeScreen(1.8, 0.6);
      }
      if (G.gush > 0.06) {
        for (let i = 0; i < 3; i++)
          if (rnd() < G.gush)
            G.part(
              PL.pool.spray[0] + rnd() * 2.8,
              PL.pool.spray[1] + rnd() * 1.1,
              PL.pool.spray[2] + rnd() * 0.7,
              (rnd() - 0.5) * 2.6,
              2 + rnd() * 4,
              1 + rnd() * 2.2,
              0.5,
              rnd() < 0.5 ? 2 : 1,
              rnd() < 0.4 ? 0xf2ffff : 0x8fd0d6,
              { g: 0.9, floor: 0 },
            );
        if (G.frame % 3 === 0)
          burstParticles(
            PL.pool.splash[0] + rnd() * 3.2,
            PL.pool.splash[1] + rnd() * 2.4,
            PL.pool.splash[2],
            1,
            0xb9dcc8,
            {
              sp: 1.8,
              up: 1.2,
              life: 0.45,
            },
          );
      }
      lid.k = smooth(2.1, 4, t);
      if (t > 2.1 && !lid.snd) {
        lid.snd = 1;
        G.sfx('lid', ...PL.pool.sound);
      }
      if (lid.k > 0.25) {
        lid.sp.ghost = 1;
        if (!G.flags.s5open) {
          G.flags.s5open = 1;
          markTerrainChanged(PL.pool.open);
        }
      }
    },
    () => {
      G.camTo = null;
      G.gush = 0;
      lid.k = 1;
      lid.on = 1;
      openShortcut('s5');
    },
  );
};

const openBars = (o: Lever) => {
  const t = G.objs.find((q): q is Gate => q.t === 'gate' && q.flag === o.flag);
  G.flags[o.flag] = 1;
  if (t) {
    t.on = 1;
    G.sfx('bars', t.x0, t.y, t.z0);
    playSequence(
      1.3,
      (tt) => {
        t.k = smooth(0.2, 1.2, tt);
        if (t.k > 0.7) t.sp.ghost = 1;
      },
      () => {
        t.k = 1;
        t.sp.ghost = 1;
        setPathBlocked(t, 0);
        saveGame();
      },
    );
  }
};

// 井戸のふたが開く
const openWell = (o: Lever) => {
  G.sfx('chain', o.x, o.y, o.z);
  G.camTo = PL.well.look;
  const lid = G.ob.welllid;
  playSequence(
    3.4,
    (t) => {
      lid.k = smooth(0.7, 2.2, t);
      if (t > 0.7 && !lid.snd) {
        lid.snd = 1;
        G.sfx('lid', ...PL.well.sound);
      }
      if (lid.k > 0.3) lid.sp.ghost = 1;
    },
    () => {
      G.camTo = null;
      lid.k = 1;
      lid.on = 1;
      const w = G.ob.well;
      w.active = 1;
      G.flags.s2lid = 1;
      saveGame();
    },
  );
};

export const useLever = (o: Lever) => {
  if (o.on) return;
  o.on = 1;
  o.sw = 0;
  G.sfx('lever', o.x, o.y, o.z);
  shakeScreen(1.5, 0.15);
  if (o.flag === 's3') {
    openGreatGate();
  } else if (o.flag === 's2') {
    openWell(o);
  } else if (o.flag === 's5') {
    drainPool();
  } else if (o.flag === 's4') {
    G.flags.s4 = 1;
    G.ob.s4.active = 1;
    G.sfx('chain', o.x, o.y, o.z);
    G.say('昇降機が動くようになった');
    saveGame();
  } else {
    openBars(o);
  }
  return;
};

export const useValve = (o: Valve, p: Player) => {
  const [rx, ry, rw, rd] = PL.cistern.ripples;
  if (o.on) return;
  if (!p.has.handle) {
    G.sfx('locked', p.x, p.y, p.z);
    G.say('取っ手がなくて 回せない\n橋番が 持っていったはずだ', 4.5);
    return;
  }
  o.on = 1;
  G.sfx('valve', o.x, o.y, o.z);
  G.camTo = PL.cistern.look;
  const z0 = G.water.z[2];
  playSequence(
    6.2,
    (t, dt) => {
      o.turn = (o.turn || 0) + dt * (t < 1.6 ? 5 : 0);
      const q = smooth(1.2, 5.8, t);
      G.water.z[2] = lerp(z0, -15.4, q);
      if (t > 1.2 && !o.snd) {
        o.snd = 1;
        G.sfx('drain', ...PL.cistern.sound);
      }
      if (t > 1.2 && G.frame % 7 === 0) shakeScreen(1.4, 0.14);
      if (G.frame % 3 === 0)
        burstParticles(rx + rnd() * rw, ry + rnd() * rd, G.water.z[2], 1, 0xb9dcc8, { sp: 1.5, up: 2.5, life: 0.5 });
    },
    () => {
      G.water.on[2] = 0;
      G.camTo = null;
      G.flags.drain = 1;
      for (const d of G.L.enemies) if (d.after === 'drain') G.foes.push(makeFoe(d));
      saveGame();
      dryFall();
    },
  );
  return;
};
// the great fall outside lived on the same water: it thins out and stops, and there is a hole in the rock where it came down
const dryFall = () => {
  G.flags.fallLook = 1;
  markTerrainChanged(PL.greatFall.open);
  playSequence(
    4.2,
    (t) => {
      G.camTo = t < 3.3 ? PL.greatFall.look : null;
      G.fallK = 1 - smooth(1, 2.3, t);
    },
    () => {
      G.fallK = 0;
      delete G.flags.fallLook;
      markTerrainChanged();
      G.camTo = null;
    },
  );
};
