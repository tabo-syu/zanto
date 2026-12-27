// 描く準備。絵を作り、ステージを画面に合わせる
import { Stage } from '../art/characters';
import { game } from '../../rules/game_state';
import { Gfx } from '../webgl/renderer';
import { Atlas, buildMaterials } from '../art/tiles';
import { buildProps } from '../art/props';
import { buildMesh } from '../webgl/mesh';
import { view } from './view_state';
import { skyAt } from './brushes';

// ------------------------------------------------------------------ set-up
const boot = (canvas: HTMLCanvasElement) => {
  view.canvas = canvas;
  view.g = new Gfx(canvas);
  const at = (view.at = view.g.parts = new Atlas(2048, 2048));
  return [
    () => buildMaterials(at),
    () => buildProps(at),
    () => {
      view.g.ready();
      view.g.setAtlas(at.pix);
      view.stage = new Stage(1024, 512);
      at.pix.d = new Uint32Array(0);
    },
  ];
};
export const setUpView = (canvas: HTMLCanvasElement) => {
  for (const f of boot(canvas)) f();
};
export const setUpViewInSteps = async (canvas: HTMLCanvasElement, breathe: () => Promise<void>): Promise<void> => {
  for (const f of boot(canvas)) {
    await breathe();
    f();
  }
};
export const showLevel = () => {
  const L = game.level;
  view.clipK = null;
  view.warm = [];
  if (!view.built) {
    view.g.setLevel(buildMesh(L.geometry, L.decals, view.at), L.width, L.height, L.waters);
    view.built = 1;
  }
  view.amb = [];
  view.parts = [];
  view.view = null;
  view.clipN = 0;
  view.revealed = null;
  view.clip0 = L.geometry.clipMap(null, {});
  view.curClip = view.oldClip = view.clip0;
  view.st0 = view.st1 = [0, 0];
  view.bg0 = view.bg1 = false;
  view.wave = [0, 0, 9999, 0];
  view.g.setClip(view.clip0, view.clip0);
  view.region = null;
  view.snap = 1;
  view.ambient = L.moths.map((m, i) => ({ ...m, i }));
  view.birds = L.birds.map((b, i) => ({ ...b, hx: b.x, hy: b.y, hz: b.z, i, fly: 0, dir: i }));
  const items = game.props
    .filter((p) => view.at.map[p.name])
    .map((p) => ({ p, a: view.at.map[p.name], sk: skyAt(p.x, p.y, p.z), mk: 0, on: 0 }));
  view.mems = items.filter((e) => e.p.oldLantern);
  view.memN = 0;
  view.blocks = [];
  for (const e of items) {
    const i = (e.p.x >> 3) + 32 * ((e.p.y - e.p.z + 32) >> 3);
    (view.blocks[i] ||= []).push(e);
  }
};
export const resizeView = (dw: number, dh: number, bw: number, bh: number) => {
  view.canvas.width = dw;
  view.canvas.height = dh;
  view.baseW = bw;
  view.baseH = bh;
  view.g.resize(bw, bh, view.big);
};
