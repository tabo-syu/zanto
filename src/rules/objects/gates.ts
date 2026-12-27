// レバーと水門で開く物、中から開ける扉、近道
import { smoothstep, lerp } from '../../math/numbers';
import { game, random } from '../game_state';
import { shakeScreen, burstParticles } from '../effects';
import { PLACES } from '../../stage/places';
import { makeFoe } from '../foes/foes';
import { saveGame } from '../save';
import { playSequence } from '../sequence';
import { setPathBlocked, markTerrainChanged } from './walls';
import type { Player } from '../player/player';
import type { Shortcut, Gate, Lever, Valve } from '../../stage/types';

export const openShortcut = (shortcut: Shortcut) => {
  game.flags[shortcut] = 1;
  if (game.grooves[shortcut] === undefined) {
    game.grooves[shortcut] = 0;
    game.sfx('groove', game.level.lamp.x, game.level.lamp.y, 0);
  }
  game.sfx('shortcut', game.player.x, game.player.y, game.player.z);
  game.stats.cuts = ['s1', 's2', 's3', 's4', 's5'].filter((id) => game.flags[id]).length;
  saveGame();
};

export const useDoor = (gate: Gate, player: Player) => {
  if (player.y > gate.y + 0.5) {
    game.sfx('locked', player.x, player.y, player.z);
    game.say('向こう側から かんぬきが掛かっている', 3, [player.x, player.y]);
    return;
  }
  game.flags[gate.flag] = 1;
  gate.activated = 1;
  game.sfx('bolt', gate.minX + 1, gate.y, gate.bottomZ);
  const lookOut = PLACES.doors[gate.id];
  /* where have I come out? one look says it */ playSequence(
    lookOut ? 3.2 : 1.1,
    (time) => {
      gate.progress = smoothstep(0.25, 1, time);
      if (gate.progress > 0.5 && !gate.span.ghost) {
        gate.span.ghost = 1;
        setPathBlocked(gate, 0);
        if (lookOut) {
          markTerrainChanged([gate.minX + 1, gate.y + 1]);
        }
      }
      if (lookOut) game.cameraTarget = time > 0.5 && time < 2.5 ? lookOut : null;
    },
    () => {
      gate.progress = 1;
      game.cameraTarget = null;
      saveGame();
    },
  );
  return;
};

// 塔の大扉が上がる。その重みで昇降台も上がる
const openGreatGate = () => {
  game.flags.s3 = 1;
  const gate = game.objectById.great,
    slab = game.objectById.s4;
  gate.activated = 1;
  let rumbleTime = 0;
  game.cameraTarget = PLACES.greatGate.look;
  playSequence(
    6.2,
    (time, dt) => {
      if (time > 4) game.cameraTarget = { ...PLACES.greatGate.slab, z: slab.z };
      /* and there goes the slab, up along the tower */ gate.progress = smoothstep(0.7, 3.6, time);
      rumbleTime -= dt;
      if (time > 0.6 && time < 3.7 && rumbleTime < 0) {
        rumbleTime = 0.1;
        shakeScreen(2.2, 0.16);
        burstParticles(
          PLACES.greatGate.dust[0] + random() * PLACES.greatGate.dust[2],
          PLACES.greatGate.dust[1],
          random() * 5,
          2,
          [0x8c87a4, 0x6b6686],
          { speed: 1, upSpeed: 0.5, life: 0.8 },
        );
      }
      if (time > 0.6 && !gate.soundPlayed) {
        gate.soundPlayed = 1;
        game.sfx('gate', ...PLACES.greatGate.sound);
      }
      if (gate.progress > 0.55) gate.span.ghost = 1;
      if (!slab.active) {
        slab.z = lerp(slab.stops[0], slab.stops[1], smoothstep(0.8, 9, time));
        slab.span.bottom = slab.z - 0.3;
        slab.span.top = slab.z;
      }
      if (gate.progress > 0.5 && !game.flags.gateOpen) {
        game.flags.gateOpen = 1;
        markTerrainChanged(PLACES.greatGate.open);
      }
    },
    () => {
      gate.progress = 1;
      gate.span.ghost = 1;
      setPathBlocked(gate, 0);
      game.cameraTarget = null;
      if (!slab.active) slab.rising = 1;
      openShortcut('s3');
    },
  );
};

// 水盤の水が階段を流れ落ち、底が開く
const drainPool = () => {
  const lid = game.objectById.pool,
    water = game.water,
    startZ = water.z[3];
  game.cameraTarget = PLACES.pool.look;
  // the basin overhead runs dry down its own stairs; only then its floor slides away, and there is the town
  playSequence(
    5,
    (time) => {
      water.z[3] = lerp(startZ, 1.5, smoothstep(0.5, 2, time));
      if (time > 2) water.filled[3] = water.filled[1] = 0;
      game.gush = smoothstep(0.42, 0.62, time) * (1 - smoothstep(1.7, 2.7, time));
      if (time > 0.4 && !lid.wet) {
        lid.wet = 1;
        game.sfx('gush', ...PLACES.pool.gushSound);
        shakeScreen(1.8, 0.6);
      }
      if (game.gush > 0.06) {
        for (let i = 0; i < 3; i++)
          if (random() < game.gush)
            game.addParticle(
              PLACES.pool.spray[0] + random() * 2.8,
              PLACES.pool.spray[1] + random() * 1.1,
              PLACES.pool.spray[2] + random() * 0.7,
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
            PLACES.pool.splash[0] + random() * 3.2,
            PLACES.pool.splash[1] + random() * 2.4,
            PLACES.pool.splash[2],
            1,
            0xb9dcc8,
            {
              speed: 1.8,
              upSpeed: 1.2,
              life: 0.45,
            },
          );
      }
      lid.progress = smoothstep(2.1, 4, time);
      if (time > 2.1 && !lid.soundPlayed) {
        lid.soundPlayed = 1;
        game.sfx('lid', ...PLACES.pool.sound);
      }
      if (lid.progress > 0.25) {
        lid.span.ghost = 1;
        if (!game.flags.s5open) {
          game.flags.s5open = 1;
          markTerrainChanged(PLACES.pool.open);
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

const openBars = (lever: Lever) => {
  const gate = game.objects.find((object): object is Gate => object.type === 'gate' && object.flag === lever.flag);
  game.flags[lever.flag] = 1;
  if (gate) {
    gate.activated = 1;
    game.sfx('bars', gate.minX, gate.y, gate.bottomZ);
    playSequence(
      1.3,
      (time) => {
        gate.progress = smoothstep(0.2, 1.2, time);
        if (gate.progress > 0.7) gate.span.ghost = 1;
      },
      () => {
        gate.progress = 1;
        gate.span.ghost = 1;
        setPathBlocked(gate, 0);
        saveGame();
      },
    );
  }
};

// 井戸のふたが開く
const openWell = (lever: Lever) => {
  game.sfx('chain', lever.x, lever.y, lever.z);
  game.cameraTarget = PLACES.well.look;
  const lid = game.objectById.welllid;
  playSequence(
    3.4,
    (time) => {
      lid.progress = smoothstep(0.7, 2.2, time);
      if (time > 0.7 && !lid.soundPlayed) {
        lid.soundPlayed = 1;
        game.sfx('lid', ...PLACES.well.sound);
      }
      if (lid.progress > 0.3) lid.span.ghost = 1;
    },
    () => {
      game.cameraTarget = null;
      lid.progress = 1;
      lid.activated = 1;
      const well = game.objectById.well;
      well.active = 1;
      game.flags.s2lid = 1;
      saveGame();
    },
  );
};

export const useLever = (lever: Lever) => {
  if (lever.activated) return;
  lever.activated = 1;
  lever.swing = 0;
  game.sfx('lever', lever.x, lever.y, lever.z);
  shakeScreen(1.5, 0.15);
  if (lever.flag === 's3') {
    openGreatGate();
  } else if (lever.flag === 's2') {
    openWell(lever);
  } else if (lever.flag === 's5') {
    drainPool();
  } else if (lever.flag === 's4') {
    game.flags.s4 = 1;
    game.objectById.s4.active = 1;
    game.sfx('chain', lever.x, lever.y, lever.z);
    game.say('昇降機が動くようになった');
    saveGame();
  } else {
    openBars(lever);
  }
  return;
};

export const useValve = (valve: Valve, player: Player) => {
  const [rippleX, rippleY, rippleWidth, rippleDepth] = PLACES.cistern.ripples;
  if (valve.activated) return;
  if (!player.has.handle) {
    game.sfx('locked', player.x, player.y, player.z);
    game.say('取っ手がなくて 回せない\n橋番が 持っていったはずだ', 4.5);
    return;
  }
  valve.activated = 1;
  game.sfx('valve', valve.x, valve.y, valve.z);
  game.cameraTarget = PLACES.cistern.look;
  const startZ = game.water.z[2];
  playSequence(
    6.2,
    (time, dt) => {
      valve.turn = (valve.turn || 0) + dt * (time < 1.6 ? 5 : 0);
      const progress = smoothstep(1.2, 5.8, time);
      game.water.z[2] = lerp(startZ, -15.4, progress);
      if (time > 1.2 && !valve.soundPlayed) {
        valve.soundPlayed = 1;
        game.sfx('drain', ...PLACES.cistern.sound);
      }
      if (time > 1.2 && game.frame % 7 === 0) shakeScreen(1.4, 0.14);
      if (game.frame % 3 === 0)
        burstParticles(
          rippleX + random() * rippleWidth,
          rippleY + random() * rippleDepth,
          game.water.z[2],
          1,
          0xb9dcc8,
          {
            speed: 1.5,
            upSpeed: 2.5,
            life: 0.5,
          },
        );
    },
    () => {
      game.water.filled[2] = 0;
      game.cameraTarget = null;
      game.flags.drain = 1;
      for (const definition of game.level.enemies)
        if (definition.after === 'drain') game.foes.push(makeFoe(definition));
      saveGame();
      dryFall();
    },
  );
  return;
};
// the great fall outside lived on the same water: it thins out and stops, and there is a hole in the rock where it came down
const dryFall = () => {
  game.flags.fallLook = 1;
  markTerrainChanged(PLACES.greatFall.open);
  playSequence(
    4.2,
    (time) => {
      game.cameraTarget = time < 3.3 ? PLACES.greatFall.look : null;
      game.fallFlow = 1 - smoothstep(1, 2.3, time);
    },
    () => {
      game.fallFlow = 0;
      delete game.flags.fallLook;
      markTerrainChanged();
      game.cameraTarget = null;
    },
  );
};
