// 1 コマを描く。どの順に描くかと、最後に画面全体へかける色
// Turns the world into a frame. Reads `game`, never changes the rules
import { damp } from '../../math/numbers';
import { game } from '../../rules/game_state';
import { PLACES } from '../../stage/places';
import { drawMemories, darkenForMemory } from './memories';
import { view, between } from './view_state';
import { moveCamera, placeWindow } from './camera';
import { blendEnv, currentEnv, blendGroundTone, screenTint } from './mood';
import { updateClip, addFigure, isOccluded, updateSplit } from './cut_away';
import { lights, drawFixedLights, drawSunbeams, sortLights } from './lights';
import {
  drawProps,
  drawNearBank,
  drawHeads,
  drawFlags,
  lightMemoryLanterns,
  drawAmbient,
  drawFallingWater,
} from './background';
import { drawObjects, drawGrooves } from './objects';
import { drawFoe, drawRestingSexton } from './foes';
import { drawPlayer } from './player';
import { drawAttacksAndEffects } from './effects';

export const drawFrame = (dt: number, blend: number) => {
  view.time += dt;
  view.dt = dt;
  const player = game.player,
    gfx = view.gfx;
  const [playerX, playerY, playerZ] = between(player, blend);
  moveCamera(dt, player, playerX, playerY, playerZ);
  const { viewWidth, viewHeight } = placeWindow();
  blendEnv(view.first ? 1 - Math.exp(-1.7 * dt) : 1);
  view.first = 1;
  updateClip(dt);
  gfx.begin();
  view.puppetSheet.reset();
  view.puppetSprites = [];
  view.healthBars = [];
  lights.length = 0;
  const isBehindProp = drawProps(gfx, playerX, playerY, playerZ);
  drawNearBank(player, gfx, viewWidth, viewHeight, dt);
  drawFixedLights();
  drawHeads();
  drawFlags(playerX, playerY, playerZ, dt);
  lightMemoryLanterns(dt);
  drawMemories(dt);
  drawObjects(player);
  drawGrooves();
  for (const foe of game.foes) drawFoe(foe, blend);
  drawRestingSexton();
  drawPlayer(player, playerX, playerY, playerZ);
  drawAmbient(dt);
  drawSunbeams();
  drawFallingWater();
  drawAttacksAndEffects(blend);
  const atlasSprites = gfx.sprites.count;
  for (const sprite of view.puppetSprites) addFigure(sprite);
  gfx.uploadPuppets(view.puppetSheet.image, view.puppetSheet.rows);
  sortLights(viewWidth, viewHeight);
  // see-through hole when something stands between the lens and the lamplighter
  const boss = game.boss;
  view.isBehindBird =
    !!(game.bossOn && boss && !boss.dead && !player.dead && boss.jumpHeight < 1) &&
    Math.abs(playerX - boss.x) < 2.5 &&
    playerY < boss.y + 0.2 &&
    playerY > boss.y - 4.4;
  /* the bird is taller than a man: where he stands behind it, it turns to a grating */
  const canHide = !player.dead && !game.slice,
    isWalled = canHide && isOccluded(player),
    // a wall that reaches to his chest needs no wide hole, and one would only cut through the flags beside him
    wallRadius = !isWalled ? 0 : isOccluded(player, [1.6]) ? 52 : 27,
    thingRadius = canHide && (isBehindProp || view.isBehindWheel) ? 52 : view.isBehindBird ? 27 : 0,
    radius = Math.max(wallRadius, thingRadius);
  view.hole = damp(view.hole, radius, radius ? 9 : 6, dt);
  // the ground itself opens only where the ground hides him: behind a mere tree there would be nothing but sky in the hole
  view.groundHole = damp(view.groundHole, wallRadius, isWalled ? 9 : 6, dt);
  const holeX = playerX * 16 - view.left,
    holeY = viewHeight - ((playerY - playerZ) * 16 - 11 - view.top);
  updateSplit(playerX, playerY, playerZ, dt);
  const env = currentEnv(dt);
  /* piers cut off in the open are stone, not holes */ gfx.render({
    camera: [view.left, view.top],
    viewWidth,
    viewHeight,
    time: game.time,
    env: view.memoryStrength > 0.01 ? darkenForMemory(env, view.memoryStrength) : env,
    lights,
    wave: view.wave,
    storey: [...view.storey, ...view.previousStorey],
    indoors: [view.isIndoors ? 1 : 0, view.wasIndoors ? 1 : 0],
    split: [game.level.split.minX, game.level.split.minY, game.level.split.maxX, game.level.split.maxY],
    splitStrength: [view.splitOpening, view.splitMist],
    deepPool: PLACES.deepPool,
    hole: [holeX, holeY, view.hole > 2 ? view.hole : 0, playerY * 16],
    groundHole: view.groundHole > 2 ? view.groundHole : 0,
    holeZ: playerZ * 16,
    playerZ,
    playerY,
    deep: (view.deep = damp(
      view.deep,
      playerZ < PLACES.graveMouth.z &&
        !player.dead &&
        (game.region
          ? game.region.name === 'grave'
          : playerY > PLACES.graveMouth.brink && Math.abs(playerX - PLACES.graveMouth.x) < PLACES.graveMouth.half)
        ? Math.max(-9, playerZ + 12.2)
        : 0,
      5,
      view.jumped ? 9 : dt,
    )),
    /* where one can climb down over the brink the haze gives way */ clipped: view.clipped,
    indoorMix: (view.indoorMix = damp(view.indoorMix, game.region ? 1 : 0, 5, view.jumped ? 9 : dt)),
    lampShadow: game.region && (view.lampDark ?? 0) > 0.35 && view.quality > 0 ? 1 : 0,
    groundTone: blendGroundTone(dt),
    atlasSprites,
    lowestZ: game.region && /^f\d$/.test(game.region.name) ? -0.7 : -99,
    water: game.water,
    wind: game.wind,
    ...screenTint(player),
  });
};
