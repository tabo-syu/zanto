// 描く準備。絵を作り、ステージを画面に合わせる
import { Stage } from '../art/characters';
import { G } from '../../rules/game_state';
import { Gfx } from '../webgl/renderer';
import { Atlas, buildMaterials } from '../art/tiles';
import { buildProps } from '../art/props';
import { buildMesh } from '../webgl/mesh';
import { V } from './view_state';
import { skyAt } from './brushes';

// ------------------------------------------------------------------ set-up
const boot = (canvas: HTMLCanvasElement) => {
  V.canvas = canvas;
  V.g = new Gfx(canvas);
  const at = (V.at = V.g.parts = new Atlas(2048, 2048));
  return [
    () => buildMaterials(at),
    () => buildProps(at),
    () => {
      V.g.ready();
      V.g.setAtlas(at.pix);
      V.stage = new Stage(1024, 512);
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
  const L = G.L;
  V.clipK = null;
  V.warm = [];
  if (!V.built) {
    V.g.setLevel(buildMesh(L.geo, L.decals, V.at), L.W, L.H, L.waters);
    V.built = 1;
  }
  V.amb = [];
  V.parts = [];
  V.view = null;
  V.clipN = 0;
  V.revealed = null;
  V.clip0 = L.geo.clipMap(null, {});
  V.curClip = V.oldClip = V.clip0;
  V.st0 = V.st1 = [0, 0];
  V.bg0 = V.bg1 = false;
  V.wave = [0, 0, 9999, 0];
  V.g.setClip(V.clip0, V.clip0);
  V.region = null;
  V.snap = 1;
  V.ambient = L.moths.map((m, i) => ({ ...m, i }));
  V.birds = L.birds.map((b, i) => ({ ...b, hx: b.x, hy: b.y, hz: b.z, i, fly: 0, dir: i }));
  const items = G.props
    .filter((p) => V.at.map[p.name])
    .map((p) => ({ p, a: V.at.map[p.name], sk: skyAt(p.x, p.y, p.z), mk: 0, on: 0 }));
  V.mems = items.filter((e) => e.p.mem);
  V.memN = 0;
  V.blocks = [];
  for (const e of items) {
    const i = (e.p.x >> 3) + 32 * ((e.p.y - e.p.z + 32) >> 3);
    (V.blocks[i] ||= []).push(e);
  }
};
export const resizeView = (dw: number, dh: number, bw: number, bh: number) => {
  V.canvas.width = dw;
  V.canvas.height = dh;
  V.baseW = bw;
  V.baseH = bh;
  V.g.resize(bw, bh, V.big);
};
