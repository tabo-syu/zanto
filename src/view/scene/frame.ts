// 1 コマを描く。どの順に描くかと、最後に画面全体へかける色
// Turns the world into a frame. Reads `game`, never changes the rules
import { damp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { drawMemories, darkenForMemory } from './memories';
import { view, between } from './view_state';
import { camera, placeWindow } from './camera';
import { mixEnv, envNow, ground, tint } from './mood';
import { regionClip, occluded, splitHouse } from './cut_away';
import { L, fixedLights, sunbeams, sortLights } from './lights';
import { drawProps, nearBank, drawHeads, drawFlags, memories, ambient, fallingWater } from './background';
import { drawObjs, drawGrooves } from './objects';
import { drawFoe } from './foes';
import { drawPlayer } from './player';
import { drawFx } from './effects';

export const drawFrame = (dt: number, al: number) => {
  view.t += dt;
  view.dt = dt;
  const p = game.player,
    g = view.g;
  const [lx, ly, lz] = between(p, al);
  camera(dt, p, lx, ly, lz);
  const { vw, vh } = placeWindow();
  mixEnv(view.first ? 1 - Math.exp(-1.7 * dt) : 1);
  view.first = 1;
  regionClip(dt);
  g.begin();
  view.stage.reset();
  view.dyn = [];
  view.bars = [];
  L.length = 0;
  const pocc = drawProps(g, lx, ly, lz);
  nearBank(p, g, vw, vh, dt);
  fixedLights();
  drawHeads();
  drawFlags(lx, ly, lz, dt);
  memories(dt);
  drawMemories(dt);
  drawObjs(p);
  drawGrooves();
  for (const f of game.foes) drawFoe(f, al);
  drawPlayer(p, lx, ly, lz);
  ambient(dt);
  sunbeams();
  fallingWater();
  drawFx(al);
  const nA = g.spr.n;
  for (const d of view.dyn) g.sprite(d);
  g.uploadDyn(view.stage.p, view.stage.rows);
  sortLights(vw, vh);
  // see-through hole when something stands between the lens and the lamplighter
  const b = game.boss;
  view.overBird =
    !!(game.bossOn && b && !b.dead && !p.dead && b.jumpHeight < 1) &&
    Math.abs(lx - b.x) < 2.5 &&
    ly < b.y + 0.2 &&
    ly > b.y - 4.4;
  /* the bird is taller than a man: where he stands behind it, it turns to a grating */
  const wall = !p.dead && (pocc || occluded(p)) && !game.slice,
    occ = wall || view.overBird;
  view.hole = damp(view.hole, wall ? 52 : occ ? 27 : 0, occ ? 9 : 6, dt);
  const hx = lx * 16 - view.x0,
    hy = vh - ((ly - lz) * 16 - 11 - view.y0);
  splitHouse(lx, ly, lz, dt);
  const E = envNow(dt);
  /* piers cut off in the open are stone, not holes */ g.render({
    cam: [view.x0, view.y0],
    vw,
    vh,
    time: game.time,
    env: view.memK > 0.01 ? darkenForMemory(E, view.memK) : E,
    lights: L,
    wave: view.wave,
    storey: [...view.st0, ...view.st1],
    bgW: [view.bg0 ? 1 : 0, view.bg1 ? 1 : 0],
    split: [game.level.split.minX, game.level.split.minY, game.level.split.maxX, game.level.split.maxY],
    splitK: [view.splitO, view.splitP],
    hole: [hx, hy, view.hole > 2 ? view.hole : 0, ly * 16],
    holeZ: lz * 16,
    pz: lz,
    py: ly,
    deep: (view.deep = damp(
      view.deep,
      lz < PL.graveMouth.z &&
        !p.dead &&
        (game.region
          ? game.region.name === 'grave'
          : ly > PL.graveMouth.brink && Math.abs(lx - PL.graveMouth.x) < PL.graveMouth.half)
        ? Math.max(-9, lz + 12.2)
        : 0,
      5,
      view.jumped ? 9 : dt,
    )),
    /* where one can climb down over the brink the haze gives way */ clipped: view.clipped,
    bgMix: (view.bgm = damp(view.bgm, game.region ? 1 : 0, 5, view.jumped ? 9 : dt)),
    lampSh: game.region && (view.lampDark ?? 0) > 0.35 && view.quality > 0 ? 1 : 0,
    ground: ground(dt),
    sprAtlas: nA,
    low: game.region && /^f\d$/.test(game.region.name) ? -0.7 : -99,
    water: game.water,
    wind: game.wind,
    ...tint(p),
  });
};
