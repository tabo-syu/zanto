// 描く準備。絵を作り、ステージを画面に合わせる
import { PuppetSheet } from '../art/characters';
import { game } from '../../rules/game_state';
import { Gfx } from '../webgl/renderer';
import { Atlas, buildMaterials } from '../art/tiles';
import { buildProps } from '../art/props';
import { buildMesh } from '../webgl/mesh';
import { view } from './view_state';
import { skyAt } from './brushes';

// ------------------------------------------------------------------ set-up
const setUpSteps = (canvas: HTMLCanvasElement) => {
  view.canvas = canvas;
  view.gfx = new Gfx(canvas);
  const atlas = (view.atlas = view.gfx.atlas = new Atlas(2048, 2048));
  return [
    () => buildMaterials(atlas),
    () => buildProps(atlas),
    () => {
      view.gfx.ready();
      view.gfx.setAtlas(atlas.image);
      view.puppetSheet = new PuppetSheet(1024, 512);
      atlas.image.pixels = new Uint32Array(0);
    },
  ];
};
export const setUpView = (canvas: HTMLCanvasElement) => {
  for (const run of setUpSteps(canvas)) run();
};
export const setUpViewInSteps = async (canvas: HTMLCanvasElement, breathe: () => Promise<void>): Promise<void> => {
  for (const run of setUpSteps(canvas)) {
    await breathe();
    run();
  }
};
export const showLevel = () => {
  const level = game.level;
  view.clipKey = null;
  view.waitingRegions = [];
  if (!view.built) {
    view.gfx.setLevel(buildMesh(level.geometry, level.decals, view.atlas), level.width, level.height, level.waters);
    view.built = 1;
  }
  view.motes = [];
  view.particles = [];
  view.visibleArea = null;
  view.clipVersion = 0;
  view.revealed = null;
  view.outdoorClip = level.geometry.clipMap(null, {});
  view.currentClip = view.previousClip = view.outdoorClip;
  view.storey = view.previousStorey = [0, 0];
  view.isIndoors = view.wasIndoors = false;
  view.wave = [0, 0, 9999, 0];
  view.gfx.setClip(view.outdoorClip, view.outdoorClip);
  view.region = null;
  view.snap = 1;
  view.moths = level.moths.map((moth, index) => ({ ...moth, index }));
  view.birds = level.birds.map((bird, index) => ({
    ...bird,
    homeX: bird.x,
    homeY: bird.y,
    homeZ: bird.z,
    index,
    fly: 0,
    dir: index,
  }));
  const items = game.props
    .filter((prop) => view.atlas.cells[prop.name])
    .map((prop) => ({
      prop,
      cell: view.atlas.cells[prop.name],
      sky: skyAt(prop.x, prop.y, prop.z),
      glow: 0,
      lit: 0,
      fire: 0,
    }));
  view.memoryLanterns = items.filter((placed) => placed.prop.oldLantern);
  view.memoryCount = 0;
  view.blocks = [];
  for (const placed of items) {
    const index = (placed.prop.x >> 3) + 32 * ((placed.prop.y - placed.prop.z + 32) >> 3);
    (view.blocks[index] ||= []).push(placed);
  }
};
export const resizeView = (canvasWidth: number, canvasHeight: number, baseWidth: number, baseHeight: number) => {
  view.canvas.width = canvasWidth;
  view.canvas.height = canvasHeight;
  view.baseWidth = baseWidth;
  view.baseHeight = baseHeight;
  view.gfx.resize(baseWidth, baseHeight, view.maxZoomOut);
};
