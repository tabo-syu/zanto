// レバーと水門で開く物、中から開ける扉、近道
import { smoothstep, lerp } from '../../math/numbers';
import { game, random } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES as PL } from '../../stage/places';
import { makeFoe } from '../foes/foes';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import { setPathBlocked, markTerrainChanged } from './walls';
import type { Player } from '../player/player';
import type { Shortcut, Gate, Lever, Valve } from '../../stage/types';

export const openShortcut = (k: Shortcut) => {
  game.flags[k] = 1;
  if (game.grooves[k] === undefined) {
    game.grooves[k] = 0;
    game.sfx('groove', game.level.lamp.x, game.level.lamp.y, 0);
  }
  game.sfx('shortcut', game.player.x, game.player.y, game.player.z);
  game.stats.cuts = ['s1', 's2', 's3', 's4', 's5'].filter((q) => game.flags[q]).length;
  saveGame();
};

export const useDoor = (o: Gate, p: Player) => {
  if (p.y > o.y + 0.5) {
    game.sfx('locked', p.x, p.y, p.z);
    game.say('向こう側から かんぬきが掛かっている', 3, [p.x, p.y]);
    return;
  }
  game.flags[o.flag] = 1;
  o.activated = 1;
  game.sfx('bolt', o.minX + 1, o.y, o.bottomZ);
  const out = PL.doors[o.id];
  /* where have I come out? one look says it */ playSequence(
    out ? 3.2 : 1.1,
    (t) => {
      o.progress = smoothstep(0.25, 1, t);
      if (o.progress > 0.5 && !o.span.ghost) {
        o.span.ghost = 1;
        setPathBlocked(o, 0);
        if (out) {
          markTerrainChanged([o.minX + 1, o.y + 1]);
        }
      }
      if (out) game.cameraTarget = t > 0.5 && t < 2.5 ? out : null;
    },
    () => {
      o.progress = 1;
      game.cameraTarget = null;
      saveGame();
    },
  );
  return;
};

// 塔の大扉が上がる。その重みで昇降台も上がる
const openGreatGate = () => {
  game.flags.s3 = 1;
  const gt = game.objectById.great,
    sl = game.objectById.s4;
  gt.activated = 1;
  let rum = 0;
  game.cameraTarget = PL.greatGate.look;
  playSequence(
    6.2,
    (t, dt) => {
      if (t > 4) game.cameraTarget = { ...PL.greatGate.slab, z: sl.z };
      /* and there goes the slab, up along the tower */ gt.progress = smoothstep(0.7, 3.6, t);
      rum -= dt;
      if (t > 0.6 && t < 3.7 && rum < 0) {
        rum = 0.1;
        shakeScreen(2.2, 0.16);
        burstParticles(
          PL.greatGate.dust[0] + random() * PL.greatGate.dust[2],
          PL.greatGate.dust[1],
          random() * 5,
          2,
          [0x8c87a4, 0x6b6686],
          { speed: 1, upSpeed: 0.5, life: 0.8 },
        );
      }
      if (t > 0.6 && !gt.soundPlayed) {
        gt.soundPlayed = 1;
        game.sfx('gate', ...PL.greatGate.sound);
      }
      if (gt.progress > 0.55) gt.span.ghost = 1;
      if (!sl.active) {
        sl.z = lerp(sl.stops[0], sl.stops[1], smoothstep(0.8, 9, t));
        sl.span.bottom = sl.z - 0.3;
        sl.span.top = sl.z;
      }
      if (gt.progress > 0.5 && !game.flags.gateOpen) {
        game.flags.gateOpen = 1;
        markTerrainChanged(PL.greatGate.open);
      }
    },
    () => {
      gt.progress = 1;
      gt.span.ghost = 1;
      setPathBlocked(gt, 0);
      game.cameraTarget = null;
      if (!sl.active) sl.rising = 1;
      openShortcut('s3');
    },
  );
};

// 水盤の水が階段を流れ落ち、底が開く
const drainPool = () => {
  const lid = game.objectById.pool,
    w = game.water,
    z0 = w.z[3];
  game.cameraTarget = PL.pool.look;
  // the basin overhead runs dry down its own stairs; only then its floor slides away, and there is the town
  playSequence(
    5,
    (t) => {
      w.z[3] = lerp(z0, 1.5, smoothstep(0.5, 2, t));
      if (t > 2) w.filled[3] = w.filled[1] = 0;
      game.gush = smoothstep(0.42, 0.62, t) * (1 - smoothstep(1.7, 2.7, t));
      if (t > 0.4 && !lid.wet) {
        lid.wet = 1;
        game.sfx('gush', ...PL.pool.gushSound);
        shakeScreen(1.8, 0.6);
      }
      if (game.gush > 0.06) {
        for (let i = 0; i < 3; i++)
          if (random() < game.gush)
            game.addParticle(
              PL.pool.spray[0] + random() * 2.8,
              PL.pool.spray[1] + random() * 1.1,
              PL.pool.spray[2] + random() * 0.7,
              (random() - 0.5) * 2.6,
              2 + random() * 4,
              1 + random() * 2.2,
              0.5,
              random() < 0.5 ? 2 : 1,
              random() < 0.4 ? 0xf2ffff : 0x8fd0d6,
              { gravity: 0.9, floor: 0 },
            );
        if (game.frame % 3 === 0)
          burstParticles(
            PL.pool.splash[0] + random() * 3.2,
            PL.pool.splash[1] + random() * 2.4,
            PL.pool.splash[2],
            1,
            0xb9dcc8,
            {
              speed: 1.8,
              upSpeed: 1.2,
              life: 0.45,
            },
          );
      }
      lid.progress = smoothstep(2.1, 4, t);
      if (t > 2.1 && !lid.soundPlayed) {
        lid.soundPlayed = 1;
        game.sfx('lid', ...PL.pool.sound);
      }
      if (lid.progress > 0.25) {
        lid.span.ghost = 1;
        if (!game.flags.s5open) {
          game.flags.s5open = 1;
          markTerrainChanged(PL.pool.open);
        }
      }
    },
    () => {
      game.cameraTarget = null;
      game.gush = 0;
      lid.progress = 1;
      lid.activated = 1;
      openShortcut('s5');
    },
  );
};

const openBars = (o: Lever) => {
  const t = game.objects.find((q): q is Gate => q.type === 'gate' && q.flag === o.flag);
  game.flags[o.flag] = 1;
  if (t) {
    t.activated = 1;
    game.sfx('bars', t.minX, t.y, t.bottomZ);
    playSequence(
      1.3,
      (tt) => {
        t.progress = smoothstep(0.2, 1.2, tt);
        if (t.progress > 0.7) t.span.ghost = 1;
      },
      () => {
        t.progress = 1;
        t.span.ghost = 1;
        setPathBlocked(t, 0);
        saveGame();
      },
    );
  }
};

// 井戸のふたが開く
const openWell = (o: Lever) => {
  game.sfx('chain', o.x, o.y, o.z);
  game.cameraTarget = PL.well.look;
  const lid = game.objectById.welllid;
  playSequence(
    3.4,
    (t) => {
      lid.progress = smoothstep(0.7, 2.2, t);
      if (t > 0.7 && !lid.soundPlayed) {
        lid.soundPlayed = 1;
        game.sfx('lid', ...PL.well.sound);
      }
      if (lid.progress > 0.3) lid.span.ghost = 1;
    },
    () => {
      game.cameraTarget = null;
      lid.progress = 1;
      lid.activated = 1;
      const w = game.objectById.well;
      w.active = 1;
      game.flags.s2lid = 1;
      saveGame();
    },
  );
};

export const useLever = (o: Lever) => {
  if (o.activated) return;
  o.activated = 1;
  o.swing = 0;
  game.sfx('lever', o.x, o.y, o.z);
  shakeScreen(1.5, 0.15);
  if (o.flag === 's3') {
    openGreatGate();
  } else if (o.flag === 's2') {
    openWell(o);
  } else if (o.flag === 's5') {
    drainPool();
  } else if (o.flag === 's4') {
    game.flags.s4 = 1;
    game.objectById.s4.active = 1;
    game.sfx('chain', o.x, o.y, o.z);
    game.say('昇降機が動くようになった');
    saveGame();
  } else {
    openBars(o);
  }
  return;
};

export const useValve = (o: Valve, p: Player) => {
  const [rx, ry, rw, rd] = PL.cistern.ripples;
  if (o.activated) return;
  if (!p.has.handle) {
    game.sfx('locked', p.x, p.y, p.z);
    game.say('取っ手がなくて 回せない\n橋番が 持っていったはずだ', 4.5);
    return;
  }
  o.activated = 1;
  game.sfx('valve', o.x, o.y, o.z);
  game.cameraTarget = PL.cistern.look;
  const z0 = game.water.z[2];
  playSequence(
    6.2,
    (t, dt) => {
      o.turn = (o.turn || 0) + dt * (t < 1.6 ? 5 : 0);
      const q = smoothstep(1.2, 5.8, t);
      game.water.z[2] = lerp(z0, -15.4, q);
      if (t > 1.2 && !o.soundPlayed) {
        o.soundPlayed = 1;
        game.sfx('drain', ...PL.cistern.sound);
      }
      if (t > 1.2 && game.frame % 7 === 0) shakeScreen(1.4, 0.14);
      if (game.frame % 3 === 0)
        burstParticles(rx + random() * rw, ry + random() * rd, game.water.z[2], 1, 0xb9dcc8, {
          speed: 1.5,
          upSpeed: 2.5,
          life: 0.5,
        });
    },
    () => {
      game.water.filled[2] = 0;
      game.cameraTarget = null;
      game.flags.drain = 1;
      for (const d of game.level.enemies) if (d.after === 'drain') game.foes.push(makeFoe(d));
      saveGame();
      dryFall();
    },
  );
  return;
};
// the great fall outside lived on the same water: it thins out and stops, and there is a hole in the rock where it came down
const dryFall = () => {
  game.flags.fallLook = 1;
  markTerrainChanged(PL.greatFall.open);
  playSequence(
    4.2,
    (t) => {
      game.cameraTarget = t < 3.3 ? PL.greatFall.look : null;
      game.fallFlow = 1 - smoothstep(1, 2.3, t);
    },
    () => {
      game.fallFlow = 0;
      delete game.flags.fallLook;
      markTerrainChanged();
      game.cameraTarget = null;
    },
  );
};
