// 1 コマを描く。どの順に描くかと、最後に画面全体へかける色
// Turns the world into a frame. Reads G, never changes the rules
import { damp } from '../../math/numbers';
import { G } from '../../rules/game_state';
import { PLACES as PL } from '../../stage/places';
import { drawMemories, darkenForMemory } from './memories';
import { V, between } from './view_state';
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
  V.t += dt;
  V.dt = dt;
  const p = G.player,
    g = V.g;
  const [lx, ly, lz] = between(p, al);
  camera(dt, p, lx, ly, lz);
  const { vw, vh } = placeWindow();
  mixEnv(V.first ? 1 - Math.exp(-1.7 * dt) : 1);
  V.first = 1;
  regionClip(dt);
  g.begin();
  V.stage.reset();
  V.dyn = [];
  V.bars = [];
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
  for (const f of G.foes) drawFoe(f, al);
  drawPlayer(p, lx, ly, lz);
  ambient(dt);
  sunbeams();
  fallingWater();
  drawFx(al);
  const nA = g.spr.n;
  for (const d of V.dyn) g.sprite(d);
  g.uploadDyn(V.stage.p, V.stage.rows);
  sortLights(vw, vh);
  // see-through hole when something stands between the lens and the lamplighter
  const b = G.boss;
  V.overBird =
    !!(G.bossOn && b && !b.dead && !p.dead && b.jump < 1) &&
    Math.abs(lx - b.x) < 2.5 &&
    ly < b.y + 0.2 &&
    ly > b.y - 4.4;
  /* the bird is taller than a man: where he stands behind it, it turns to a grating */
  const wall = !p.dead && (pocc || occluded(p)) && !G.slice,
    occ = wall || V.overBird;
  V.hole = damp(V.hole, wall ? 52 : occ ? 27 : 0, occ ? 9 : 6, dt);
  const hx = lx * 16 - V.x0,
    hy = vh - ((ly - lz) * 16 - 11 - V.y0);
  splitHouse(lx, ly, lz, dt);
  const E = envNow(dt);
  /* piers cut off in the open are stone, not holes */ g.render({
    cam: [V.x0, V.y0],
    vw,
    vh,
    time: G.time,
    env: V.memK > 0.01 ? darkenForMemory(E, V.memK) : E,
    lights: L,
    wave: V.wave,
    storey: [...V.st0, ...V.st1],
    bgW: [V.bg0 ? 1 : 0, V.bg1 ? 1 : 0],
    split: [G.L.split.x0, G.L.split.y0, G.L.split.x1, G.L.split.y1],
    splitK: [V.splitO, V.splitP],
    hole: [hx, hy, V.hole > 2 ? V.hole : 0, ly * 16],
    holeZ: lz * 16,
    pz: lz,
    py: ly,
    deep: (V.deep = damp(
      V.deep,
      lz < PL.graveMouth.z &&
        !p.dead &&
        (G.region
          ? G.region.name === 'grave'
          : ly > PL.graveMouth.brink && Math.abs(lx - PL.graveMouth.x) < PL.graveMouth.half)
        ? Math.max(-9, lz + 12.2)
        : 0,
      5,
      V.jumped ? 9 : dt,
    )),
    /* where one can climb down over the brink the haze gives way */ clipped: V.clipped,
    bgMix: (V.bgm = damp(V.bgm, G.region ? 1 : 0, 5, V.jumped ? 9 : dt)),
    lampSh: G.region && (V.lampDark ?? 0) > 0.35 && V.quality > 0 ? 1 : 0,
    ground: ground(dt),
    sprAtlas: nA,
    low: G.region && /^f\d$/.test(G.region.name) ? -0.7 : -99,
    water: G.water,
    wind: G.wind,
    ...tint(p),
  });
};
