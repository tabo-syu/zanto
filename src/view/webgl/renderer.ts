// WebGL2 renderer. Draws one frame from a plain "scene" object; knows nothing about game rules.
import { SHADERS } from './shaders';
import { clamp } from '../../math/numbers';
import { Quads, addTopQuad, addFaceQuad } from './mesh';
import { MATERIALS } from '../art/tiles';
import type { PuppetImage } from '../art/characters';
import type { PixelImage } from '../art/pixels';
import type { MeshData } from './mesh';
import type { Light } from '../../stage/types';
import type { Vec2, Vec3, Vec4, Point3 } from '../../math/vector';
import type { Water } from '../../rules/types';
import type { Atlas } from '../art/tiles';

const MAX_SPRITES = 2400,
  MAX_EFFECTS = 2600;

/** 1 枚の絵。(x, y, z) に、アトラス（または毎回描く紙）の (atlasX, atlasY) から width × height を置く */
export interface Sprite extends Point3 {
  atlasX: number;
  atlasY: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  /** 色を掛ける。128 でそのまま */
  red?: number;
  green?: number;
  blue?: number;
  alpha?: number;
  /** 白く光る */
  flash?: number;
  /** 1: 左右を入れ替える、2: 床に寝かせる、4: 手前、8: 穴を開けない、16: 影を落とさない、32: 毎回描く人形 */
  flags?: number;
  sway?: number;
  sky?: number;
  scaleX?: number;
  scaleY?: number;
  /** この高さで切られた壁の上に重ねて描く。前後の順だけが変わり、光は元の場所のまま */
  wallTop?: number;
}
/** 場所ごとの光と霧 */
export interface Env {
  sunStrength: number;
  sunColor: Vec3;
  ambient: Vec3;
  ambientLow: Vec3;
  fogColor: Vec3;
  fogRange: Vec2;
  backdropTop: Vec3;
  backdropBottom: Vec3;
  voidColor: Vec3;
  cutFill: Vec3;
  cutLine: Vec3;
  bloom: number;
  gradeTop: Vec3;
  gradeBottom: Vec3;
  gradeStrength: number;
  cloud: number;
  mist: number;
  shadowTint: Vec3;
  highlightTint: Vec3;
  vignette: number;
  belowDim: number;
}
/** 1 コマを描くのに要る値 */
export interface Frame {
  camera: Vec2;
  viewWidth: number;
  viewHeight: number;
  time: number;
  env: Env;
  lights: Light[];
  /** 切り口が切り替わる波 [x, y, 半径, …] */
  wave: Vec4;
  storey: Vec4;
  indoors: Vec2;
  split: Vec4;
  splitStrength: Vec2;
  /** 滝つぼの深い所: 中心の x と y、横と縦の半径 */
  deepPool: Vec4;
  hole: Vec4;
  /** 地形に開ける穴の半径 */
  groundHole: number;
  holeZ: number;
  playerZ: number;
  playerY: number;
  deep: number;
  clipped: boolean;
  indoorMix: number;
  lampShadow: number;
  groundTone: Vec2;
  /** アトラスの絵の数。残りは毎回描く人形 */
  atlasSprites: number;
  lowestZ: number;
  water: Water;
  wind: number;
  deathFade: number;
  desaturation: number;
  aberration: number;
  flashColor: Vec3;
  flashStrength: number;
  fade: number;
  fadeColor: Vec3;
  white: number;
  brightness: number;
}
/** シェーダーと、その変数の場所 */
interface Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  shaders: WebGLShader[];
  name: string;
}
type ProgramName =
  | 'level'
  | 'sprite'
  | 'shadow'
  | 'shadowSprite'
  | 'light'
  | 'water'
  | 'effect'
  | 'bright'
  | 'blur'
  | 'shrink'
  | 'final';
type Uniforms = Record<string, number | number[] | Float32Array>;
/** 頂点の値の並び [場所, 個数, 種類, 位置] */
type Attribute = Vec4;
/** 同じ四角を、値を変えて並べる */
interface Batch {
  vertexArray: WebGLVertexArrayObject;
  vertexBuffer: WebGLBuffer;
  stride: number;
  capacity: number;
  count: number;
  buffer: ArrayBuffer;
  float32: Float32Array;
  uint16: Uint16Array;
  uint8: Uint8Array;
  attributes: Attribute[];
}
/** にじみのための、縮めた絵の組 */
interface Blur {
  width: number;
  height: number;
  first: WebGLTexture;
  second: WebGLTexture;
  firstTarget: WebGLFramebuffer;
  secondTarget: WebGLFramebuffer;
}
export class Gfx {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  /** 明るさを 1 より上まで持てるか */
  hasFloatColor: boolean;
  programs: Record<ProgramName, Program>;
  emptyVertexArray: WebGLVertexArrayObject;
  sprites: Batch;
  effects: Batch;
  sun: Vec2 = [-1.0, 1.25];
  maxWidth = 0;
  maxHeight = 0;
  stats: { chunks?: number; sprites?: number; effects?: number } = {};
  puppetTexture: WebGLTexture;
  // resize が作る
  declare colorTexture: WebGLTexture;
  declare surfaceTexture: WebGLTexture;
  declare depthTexture: WebGLTexture;
  declare litTexture: WebGLTexture;
  declare sunMapTexture: WebGLTexture;
  declare surfaceTarget: WebGLFramebuffer;
  declare lightTarget: WebGLFramebuffer;
  declare effectTarget: WebGLFramebuffer;
  declare sunMapTarget: WebGLFramebuffer;
  declare blurs: Blur[];
  declare sunMapWidth: number;
  declare sunMapHeight: number;
  declare textures?: WebGLTexture[];
  declare framebuffers?: WebGLFramebuffer[];
  /** 絵の場所。src/view/scene/setup.ts が入れる */
  declare atlas: Atlas;
  // setAtlas と setLevel が作る
  declare atlasTexture: WebGLTexture;
  declare levelWidth: number;
  declare levelHeight: number;
  declare mesh: MeshData;
  declare levelVertexArray: WebGLVertexArrayObject;
  declare shadowVertexArray: WebGLVertexArrayObject;
  declare shadowVertexCount: number;
  /** 動く足場や壁 */
  declare movingQuads: Quads;
  declare movingVertexBuffer: WebGLBuffer;
  declare movingVertexArray: WebGLVertexArrayObject;
  declare movingShadowVertexArray: WebGLVertexArrayObject;
  declare waterVertexArray: WebGLVertexArrayObject;
  declare waterVertexCount: number;
  declare currentClipTexture: WebGLTexture;
  declare previousClipTexture: WebGLTexture;
  declare sunMapArea: Vec4;
  declare naturalTiles?: Float32Array;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error('webgl2');
    this.gl = gl;
    this.hasFloatColor = !!(
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    );
    gl.getExtension('OES_texture_float_linear');
    gl.disable(gl.DITHER);
    this.programs = {} as Record<ProgramName, Program>;
    const compile = (name: ProgramName, vertexSource: string, fragmentSource: string) => {
      this.programs[name] = this.compileProgram(vertexSource, fragmentSource, name);
    };
    compile('level', SHADERS.levelVertex, SHADERS.levelFragment);
    compile('sprite', SHADERS.spriteVertex, SHADERS.spriteFragment);
    compile('shadow', SHADERS.shadowVertex, SHADERS.shadowFragment);
    compile('shadowSprite', SHADERS.shadowSpriteVertex, SHADERS.shadowSpriteFragment);
    compile('light', SHADERS.fullScreenVertex, SHADERS.lightFragment);
    compile('water', SHADERS.waterVertex, SHADERS.waterFragment);
    compile('effect', SHADERS.effectVertex, SHADERS.effectFragment);
    compile('bright', SHADERS.fullScreenVertex, SHADERS.brightFragment);
    compile('blur', SHADERS.fullScreenVertex, SHADERS.blurFragment);
    compile('shrink', SHADERS.fullScreenVertex, SHADERS.shrinkFragment);
    compile('final', SHADERS.fullScreenVertex, SHADERS.finalFragment);
    this.emptyVertexArray = gl.createVertexArray();
    this.sprites = this.createBatch(
      48,
      [
        [1, 3, gl.FLOAT, 0],
        [2, 4, gl.UNSIGNED_SHORT, 12],
        [3, 2, gl.FLOAT, 20],
        [4, 4, gl.UNSIGNED_BYTE, 28],
        [5, 4, gl.UNSIGNED_BYTE, 32],
        [6, 3, gl.FLOAT, 36],
      ],
      MAX_SPRITES,
    );
    this.effects = this.createBatch(
      56,
      [
        [1, 3, gl.FLOAT, 0],
        [2, 2, gl.FLOAT, 12],
        [3, 4, gl.UNSIGNED_BYTE, 20],
        [4, 4, gl.FLOAT, 24],
        [5, 4, gl.FLOAT, 40],
      ],
      MAX_EFFECTS,
    );
    this.puppetTexture = this.createTexture(1024, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
  }
  compileProgram(vertexSource: string, fragmentSource: string, name: string): Program {
    const gl = this.gl,
      compile = (type: number, source: string) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return shader;
      };
    const program = gl.createProgram(),
      shaders = [compile(gl.VERTEX_SHADER, vertexSource), compile(gl.FRAGMENT_SHADER, fragmentSource)];
    for (const shader of shaders) gl.attachShader(program, shader);
    gl.linkProgram(program);
    return { program, uniforms: {}, shaders, name };
  }
  ready() {
    // asking for the state of a shader waits for the compiler, so this comes last
    const gl = this.gl;
    for (const { program, uniforms, shaders, name } of Object.values(this.programs)) {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(
          name +
            ': ' +
            [gl.getProgramInfoLog(program), ...shaders.map((shader) => gl.getShaderInfoLog(shader))].join(' '),
        );
      const count = Number(gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)) || 0;
      for (let i = 0; i < count; i++) {
        const uniform = gl.getActiveUniform(program, i)!;
        uniforms[uniform.name.replace('[0]', '')] = gl.getUniformLocation(program, uniform.name);
      }
    }
  }
  createTexture(
    width: number,
    height: number,
    internalFormat: number,
    format: number,
    type: number,
    data: Uint8Array | null,
    filter: number,
  ) {
    const gl = this.gl,
      texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }
  createFramebuffer(colors: WebGLTexture[], depth?: WebGLTexture) {
    const gl = this.gl,
      framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    colors.forEach((texture, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0),
    );
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.drawBuffers(colors.length ? colors.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
    return framebuffer;
  }
  createBatch(stride: number, attributes: Attribute[], capacity: number): Batch {
    const gl = this.gl,
      vertexArray = gl.createVertexArray();
    gl.bindVertexArray(vertexArray);
    const cornerBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, stride * capacity, gl.DYNAMIC_DRAW);
    for (const [location, size, type, offset] of attributes) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, type, false, stride, offset);
      gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);
    const buffer = new ArrayBuffer(stride * capacity);
    return {
      vertexArray,
      vertexBuffer,
      stride,
      capacity,
      count: 0,
      buffer,
      float32: new Float32Array(buffer),
      uint16: new Uint16Array(buffer),
      uint8: new Uint8Array(buffer),
      attributes,
    };
  }
  resize(baseWidth: number, baseHeight: number, maxZoom = 2) {
    // game pixels
    const width = Math.ceil((baseWidth * maxZoom) / 2) * 2,
      height = Math.ceil((baseHeight * maxZoom) / 2) * 2;
    if (width === this.maxWidth && height === this.maxHeight) return;
    const gl = this.gl;
    this.maxWidth = width;
    this.maxHeight = height;
    for (const texture of this.textures || []) gl.deleteTexture(texture);
    for (const framebuffer of this.framebuffers || []) gl.deleteFramebuffer(framebuffer);
    const nearest = gl.NEAREST,
      linear = gl.LINEAR;
    this.colorTexture = this.createTexture(width, height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, nearest);
    this.surfaceTexture = this.createTexture(width, height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, nearest);
    this.depthTexture = this.createTexture(
      width,
      height,
      gl.DEPTH_COMPONENT24,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
      nearest,
    );
    const litFormat: Vec3 = this.hasFloatColor
      ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT]
      : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
    this.litTexture = this.createTexture(width, height, ...litFormat, null, nearest);
    this.surfaceTarget = this.createFramebuffer([this.colorTexture, this.surfaceTexture], this.depthTexture);
    this.lightTarget = this.createFramebuffer([this.litTexture]);
    this.effectTarget = this.createFramebuffer([this.litTexture], this.depthTexture);
    this.blurs = [];
    let blurWidth = width >> 1,
      blurHeight = height >> 1;
    for (let i = 0; i < 3; i++) {
      const first = this.createTexture(blurWidth, blurHeight, ...litFormat, null, linear),
        second = this.createTexture(blurWidth, blurHeight, ...litFormat, null, linear);
      this.blurs.push({
        width: blurWidth,
        height: blurHeight,
        first,
        second,
        firstTarget: this.createFramebuffer([first]),
        secondTarget: this.createFramebuffer([second]),
      });
      blurWidth = Math.max(1, blurWidth >> 1);
      blurHeight = Math.max(1, blurHeight >> 1);
    }
    this.sunMapWidth = Math.min(4096, width + 640);
    this.sunMapHeight = Math.min(4096, height + 200);
    this.sunMapTexture = this.createTexture(
      this.sunMapWidth,
      this.sunMapHeight,
      gl.DEPTH_COMPONENT24,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
      nearest,
    );
    this.sunMapTarget = this.createFramebuffer([], this.sunMapTexture);
    this.textures = [
      this.colorTexture,
      this.surfaceTexture,
      this.depthTexture,
      this.litTexture,
      this.sunMapTexture,
      ...this.blurs.flatMap((blur) => [blur.first, blur.second]),
    ];
    this.framebuffers = [
      this.surfaceTarget,
      this.lightTarget,
      this.effectTarget,
      this.sunMapTarget,
      ...this.blurs.flatMap((blur) => [blur.firstTarget, blur.secondTarget]),
    ];
  }
  setAtlas(picture: PixelImage) {
    const gl = this.gl;
    this.atlasTexture = this.createTexture(
      picture.width,
      picture.height,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(picture.pixels.buffer),
      gl.NEAREST,
    );
  }
  createLevelVertexArray(vertexBuffer: WebGLBuffer, indexBuffer: WebGLBuffer) {
    const gl = this.gl,
      vertexArray = gl.createVertexArray();
    gl.bindVertexArray(vertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    if (indexBuffer) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    const enable = (location: number, size: number, type: number, offset: number) => {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, type, false, 28, offset);
    };
    enable(0, 3, gl.FLOAT, 0);
    enable(1, 2, gl.UNSIGNED_SHORT, 12);
    enable(2, 4, gl.UNSIGNED_BYTE, 16);
    enable(3, 4, gl.UNSIGNED_BYTE, 20);
    enable(4, 2, gl.SHORT, 24);
    gl.bindVertexArray(null);
    return vertexArray;
  }
  setLevel(mesh: MeshData, width: number, height: number, water: number[][]) {
    const gl = this.gl;
    this.levelWidth = width;
    this.levelHeight = height;
    this.mesh = mesh;
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    const indexBuffer = gl.createBuffer();
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    this.levelVertexArray = this.createLevelVertexArray(vertexBuffer, indexBuffer);
    const shadowBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.shadowVertices, gl.STATIC_DRAW);
    this.shadowVertexArray = gl.createVertexArray();
    gl.bindVertexArray(this.shadowVertexArray);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.shadowVertexCount = mesh.shadowVertices.length / 3;
    // dynamic solids share the level vertex format
    this.movingQuads = new Quads(2048);
    this.movingVertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.movingVertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, 2048 * 28, gl.DYNAMIC_DRAW);
    const movingIndices = new Uint16Array((2048 / 4) * 6);
    for (let corner = 0, i = 0; corner < 2048; corner += 4) {
      movingIndices[i++] = corner;
      movingIndices[i++] = corner + 1;
      movingIndices[i++] = corner + 2;
      movingIndices[i++] = corner;
      movingIndices[i++] = corner + 2;
      movingIndices[i++] = corner + 3;
    }
    const movingIndexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, movingIndexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, movingIndices, gl.STATIC_DRAW);
    this.movingVertexArray = this.createLevelVertexArray(this.movingVertexBuffer, movingIndexBuffer);
    this.movingShadowVertexArray = gl.createVertexArray();
    gl.bindVertexArray(this.movingShadowVertexArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.movingVertexBuffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, movingIndexBuffer);
    gl.bindVertexArray(null);
    // water: list of tiles [x, y, body, edgeMask, four corner values of the shore field]
    const waterVertices = new Float32Array(water.length * 6 * 10);
    let offset = 0;
    for (const [x, y, id, edges, northWest, northEast, southEast, southWest] of water)
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ]) {
        waterVertices.set([x + i, y + j, id, x, y, edges, northWest, northEast, southEast, southWest], offset);
        offset += 10;
      }
    const waterBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, waterBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, waterVertices, gl.STATIC_DRAW);
    this.waterVertexArray = gl.createVertexArray();
    gl.bindVertexArray(this.waterVertexArray);
    for (const [location, size, offset] of [
      [0, 2, 0],
      [1, 4, 8],
      [2, 4, 24],
    ]) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 40, offset);
    }
    gl.bindVertexArray(null);
    this.waterVertexCount = water.length * 6;
    const allShown = new Uint8Array(width * height * 4).fill(255);
    this.currentClipTexture = this.createTexture(
      width,
      height,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      allShown,
      gl.NEAREST,
    );
    this.previousClipTexture = this.createTexture(
      width,
      height,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      allShown,
      gl.NEAREST,
    );
  }
  setClip(current: Uint8Array, previous: Uint8Array | null) {
    const gl = this.gl;
    for (const [texture, clip] of [
      [this.currentClipTexture, current],
      [this.previousClipTexture, previous],
    ] as const)
      if (clip) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.levelWidth, this.levelHeight, gl.RGBA, gl.UNSIGNED_BYTE, clip);
      }
  }
  uploadPuppets(picture: PuppetImage, rows: number) {
    const gl = this.gl;
    if (rows <= 0) return;
    gl.bindTexture(gl.TEXTURE_2D, this.puppetTexture);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      picture.width,
      Math.min(picture.height, rows),
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(picture.pixels.buffer, 0, picture.width * Math.min(picture.height, rows) * 4),
    );
  }
  // ---- per frame instance writers
  addSprite(sprite: Sprite) {
    const batch = this.sprites;
    if (batch.count >= batch.capacity) return;
    const index = batch.count++,
      floatIndex = index * 12,
      shortIndex = index * 24,
      byteIndex = index * 48;
    batch.float32[floatIndex] = sprite.x;
    batch.float32[floatIndex + 1] = sprite.y;
    batch.float32[floatIndex + 2] = sprite.z;
    batch.uint16[shortIndex + 6] = sprite.atlasX;
    batch.uint16[shortIndex + 7] = sprite.atlasY;
    batch.uint16[shortIndex + 8] = sprite.width;
    batch.uint16[shortIndex + 9] = sprite.height;
    batch.float32[floatIndex + 5] = sprite.offsetX;
    batch.float32[floatIndex + 6] = sprite.offsetY;
    batch.uint8[byteIndex + 28] = sprite.red ?? 128;
    batch.uint8[byteIndex + 29] = sprite.green ?? 128;
    batch.uint8[byteIndex + 30] = sprite.blue ?? 128;
    batch.uint8[byteIndex + 31] = sprite.alpha ?? 255;
    batch.uint8[byteIndex + 32] = sprite.flash || 0;
    batch.uint8[byteIndex + 33] = sprite.flags || 0;
    batch.uint8[byteIndex + 34] = sprite.sway || 0;
    batch.uint8[byteIndex + 35] = sprite.sky ?? 255;
    batch.float32[floatIndex + 9] = sprite.scaleX ?? 1;
    batch.float32[floatIndex + 10] = sprite.scaleY ?? 1;
    batch.float32[floatIndex + 11] = sprite.wallTop ?? -99;
  }
  // shape: EFFECT_SHAPES の 1 つ、plane: 0 vertical, 1 floor, -1 camera
  addEffect(
    shape: number,
    x: number,
    y: number,
    z: number,
    halfWidth: number,
    halfHeight: number,
    red: number,
    green: number,
    blue: number,
    alpha: number,
    param1 = 0,
    param2 = 0,
    param3 = 0,
    param4 = 0,
    plane = -1,
    bias = 4,
    additive = 0,
  ) {
    const batch = this.effects;
    if (batch.count >= batch.capacity) return;
    const index = batch.count++,
      floatIndex = index * 14,
      byteIndex = index * 56;
    batch.float32[floatIndex] = x;
    batch.float32[floatIndex + 1] = y;
    batch.float32[floatIndex + 2] = z;
    batch.float32[floatIndex + 3] = halfWidth;
    batch.float32[floatIndex + 4] = halfHeight;
    batch.uint8[byteIndex + 20] = clamp(red, 0, 255);
    batch.uint8[byteIndex + 21] = clamp(green, 0, 255);
    batch.uint8[byteIndex + 22] = clamp(blue, 0, 255);
    batch.uint8[byteIndex + 23] = clamp(alpha, 0, 255);
    batch.float32[floatIndex + 6] = param1;
    batch.float32[floatIndex + 7] = param2;
    batch.float32[floatIndex + 8] = param3;
    batch.float32[floatIndex + 9] = param4;
    batch.float32[floatIndex + 10] = shape;
    batch.float32[floatIndex + 11] = plane;
    batch.float32[floatIndex + 12] = bias;
    batch.float32[floatIndex + 13] = additive;
  }
  begin() {
    this.sprites.count = 0;
    this.effects.count = 0;
    this.movingQuads.count = 0;
  }
  setUniforms(program: Program, values: Uniforms) {
    const gl = this.gl,
      uniforms = program.uniforms;
    for (const name in values) {
      const location = uniforms[name];
      if (!location) continue;
      const value = values[name];
      if (typeof value === 'number') gl.uniform1f(location, value);
      else if (value.length === 2) gl.uniform2fv(location, value);
      else if (value.length === 3) gl.uniform3fv(location, value);
      else gl.uniform4fv(location, value);
    }
  }
  bindTextures(program: Program, list: [string, WebGLTexture][]) {
    const gl = this.gl;
    list.forEach(([name, texture], i) => {
      if (!program.uniforms[name]) return;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(program.uniforms[name], i);
    });
    gl.activeTexture(gl.TEXTURE0);
  }
  // 日の光の当たる所を調べるための深さの絵
  drawSunMap(
    gl: WebGL2RenderingContext,
    programs: Gfx['programs'],
    movingVertices: number,
    atlasSprites: number,
    puppetSprites: number,
    area: Vec4,
  ) {
    let program = programs.shadow;
    gl.useProgram(program.program);
    this.setUniforms(program, { uSunMapArea: area, uSunSlope: this.sun });
    gl.bindVertexArray(this.shadowVertexArray);
    const tileArea = area.map((value) => value / 16);
    let start = 0,
      count = 0;
    for (const chunk of this.mesh.shadowChunks) {
      if (
        chunk.maxX < tileArea[0] ||
        chunk.minX > tileArea[0] + tileArea[2] ||
        chunk.maxY < tileArea[1] ||
        chunk.minY > tileArea[1] + tileArea[3]
      )
        continue;
      if (chunk.start === start + count) count += chunk.count;
      else {
        if (count) gl.drawArrays(gl.TRIANGLES, start, count);
        start = chunk.start;
        count = chunk.count;
      }
    }
    if (count) gl.drawArrays(gl.TRIANGLES, start, count);
    if (movingVertices) {
      gl.bindVertexArray(this.movingShadowVertexArray);
      gl.drawElements(gl.TRIANGLES, (movingVertices / 4) * 6, gl.UNSIGNED_SHORT, 0);
    }
    program = programs.shadowSprite;
    gl.useProgram(program.program);
    this.setUniforms(program, { uSunMapArea: area, uSunSlope: this.sun });
    this.drawSprites(program, atlasSprites, puppetSprites);
  }

  // 明るい所のにじみ
  drawBloom(
    gl: WebGL2RenderingContext,
    programs: Gfx['programs'],
    discardOld: () => void,
    viewWidth: number,
    viewHeight: number,
  ) {
    // --- bloom
    gl.bindVertexArray(this.emptyVertexArray);
    const blurs = this.blurs;
    const setViewport = (shrink: number) => {
      const width = Math.ceil(viewWidth / shrink),
        height = Math.ceil(viewHeight / shrink);
      gl.viewport(0, 0, width, height);
      gl.scissor(0, 0, width, height);
      return [width, height];
    };
    let program = programs.bright;
    gl.useProgram(program.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, blurs[0].firstTarget);
    discardOld();
    setViewport(2);
    this.bindTextures(program, [
      ['uPicture', this.litTexture],
      ['uSurfaceColor', this.colorTexture],
    ]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (let i = 0; i < 3; i++) {
      const blur = blurs[i],
        shrink = 2 << i;
      if (i) {
        program = programs.shrink;
        gl.useProgram(program.program);
        gl.bindFramebuffer(gl.FRAMEBUFFER, blur.firstTarget);
        discardOld();
        const [width, height] = setViewport(shrink);
        this.setUniforms(program, {
          uTexelSize: [(1 / blur.width) * 0.5 * 2, (1 / blur.height) * 0.5 * 2],
          uMaxPoint: [(width - 0.5) / blur.width, (height - 0.5) / blur.height],
        });
        this.bindTextures(program, [['uPicture', blurs[i - 1].first]]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      program = programs.blur;
      gl.useProgram(program.program);
      for (let direction = 0; direction < 2; direction++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, direction ? blur.firstTarget : blur.secondTarget);
        discardOld();
        const [width, height] = setViewport(shrink);
        this.setUniforms(program, {
          uTexelSize: [1 / blur.width, 1 / blur.height],
          uBlurStep: direction ? [0, 1 / blur.height] : [1 / blur.width, 0],
          uMaxPoint: [(width - 0.5) / blur.width, (height - 0.5) / blur.height],
        });
        this.bindTextures(program, [['uPicture', direction ? blur.second : blur.first]]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
  }
  render(frame: Frame) {
    const gl = this.gl,
      { camera, viewWidth, viewHeight, env } = frame,
      viewSize = [viewWidth, viewHeight];
    const programs = this.programs;
    const upload = (batch: Batch) => {
      if (!batch.count) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, batch.vertexBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(batch.buffer, 0, batch.count * batch.stride));
    };
    upload(this.sprites);
    upload(this.effects);
    const movingVertices = Math.min(this.movingQuads.count, 2048);
    if (movingVertices) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.movingVertexBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(this.movingQuads.buffer, 0, movingVertices * 28));
    }
    const atlasSprites = frame.atlasSprites,
      puppetSprites = this.sprites.count - atlasSprites;
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    // --- sun map
    const sunMapWidth = Math.min(this.sunMapWidth, viewWidth + 620),
      sunMapHeight = Math.min(this.sunMapHeight, viewHeight + 180),
      sunMapArea: Vec4 = [Math.floor(camera[0] - 300), Math.floor(camera[1] - 90), sunMapWidth, sunMapHeight];
    this.sunMapArea = sunMapArea;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sunMapTarget);
    gl.viewport(0, 0, sunMapWidth, sunMapHeight);
    gl.clearDepth(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (env.sunStrength > 0.01) {
      this.drawSunMap(gl, programs, movingVertices, atlasSprites, puppetSprites, sunMapArea);
    }
    // --- G buffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.surfaceTarget);
    gl.viewport(0, 0, viewWidth, viewHeight);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, viewWidth, viewHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const sceneUniforms = {
      uCamera: camera,
      uViewSize: viewSize,
      uTime: frame.time,
      uWave: frame.wave,
      uStorey: frame.storey,
      uHole: frame.hole,
      uHoleZ: frame.holeZ,
      uWind: frame.wind,
      uLowestZ: frame.lowestZ,
      uPlayerZ: frame.playerZ,
      uCloud: env.cloud,
      uCutFill: env.cutFill,
      uCutLine: env.cutLine,
    };
    let program = programs.level;
    gl.useProgram(program.program);
    this.setUniforms(program, {
      ...sceneUniforms,
      uHole: [frame.hole[0], frame.hole[1], frame.groundHole, frame.hole[3]],
    });
    {
      const grass = MATERIALS.grass;
      gl.uniform4f(program.uniforms.uGrassArea, grass.atlasX, grass.atlasY, grass.atlasX + 128, grass.atlasY + 128);
    }
    this.bindTextures(program, [
      ['uAtlas', this.atlasTexture],
      ['uCurrentClip', this.currentClipTexture],
      ['uPreviousClip', this.previousClipTexture],
    ]);
    gl.uniform4fv(
      program.uniforms.uNaturalAreas,
      (this.naturalTiles ??= new Float32Array(
        ['grass', 'rock', 'sand', 'cliff'].flatMap((name) => {
          const tile = MATERIALS[name];
          return [tile.atlasX, tile.atlasY, tile.atlasX + 128, tile.atlasY + 128];
        }),
      )),
    );
    gl.bindVertexArray(this.levelVertexArray);
    let drawnChunks = 0;
    const minX = camera[0] / 16,
      maxX = (camera[0] + viewWidth) / 16,
      minScreenY = camera[1] / 16,
      maxScreenY = (camera[1] + viewHeight) / 16;
    for (const chunk of this.mesh.chunks) {
      if (chunk.maxX < minX || chunk.minX > maxX || chunk.maxScreenY + 46 < minScreenY || chunk.minScreenY > maxScreenY)
        continue;
      if (chunk.maxScreenY < minScreenY && !frame.clipped) continue;
      gl.drawElements(gl.TRIANGLES, chunk.count, gl.UNSIGNED_INT, chunk.start * 4);
      drawnChunks++;
    }
    if (movingVertices) {
      gl.bindVertexArray(this.movingVertexArray);
      gl.drawElements(gl.TRIANGLES, (movingVertices / 4) * 6, gl.UNSIGNED_SHORT, 0);
    }
    program = programs.sprite;
    gl.useProgram(program.program);
    this.setUniforms(program, sceneUniforms);
    this.bindTextures(program, [
      ['uAtlas', this.atlasTexture],
      ['uCurrentClip', this.currentClipTexture],
      ['uPreviousClip', this.previousClipTexture],
    ]);
    this.drawSprites(program, atlasSprites, puppetSprites);
    // --- light
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.lightTarget);
    const discardOld = () => gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
    discardOld();
    gl.viewport(0, 0, viewWidth, viewHeight);
    gl.bindVertexArray(this.emptyVertexArray);
    const lightPlaces = new Float32Array(112),
      lightColors = new Float32Array(112),
      lightCount = Math.min(28, frame.lights.length);
    frame.lights.slice(0, 28).forEach((light, i) => {
      lightPlaces.set([light.x, light.y, light.z, light.radius], i * 4);
      lightColors.set(
        [light.color[0] * light.brightness, light.color[1] * light.brightness, light.color[2] * light.brightness, 0],
        i * 4,
      );
    });
    const lightUniforms = {
      uCamera: camera,
      uViewSize: viewSize,
      uTime: frame.time,
      uSunMapArea: sunMapArea,
      uSunSlope: this.sun,
      uPlayerZ: frame.playerZ,
      uPlayerY: frame.playerY,
      uSunStrength: env.sunStrength,
      uSunColor: env.sunColor,
      uAmbient: env.ambient,
      uAmbientLow: env.ambientLow,
      uFogColor: env.fogColor,
      uFogRange: env.fogRange,
      uBackdropTop: env.backdropTop,
      uBackdropBottom: env.backdropBottom,
      uVoidColor: env.voidColor,
      uIndoorMix: frame.indoorMix,
      uBelowDim: env.belowDim,
      uDeep: frame.deep,
      uLightPlaces: lightPlaces,
      uLightColors: lightColors,
      uLampShadow: frame.lampShadow,
      uGroundTone: frame.groundTone,
      uSplit: frame.split,
      uSplitStrength: frame.splitStrength,
      uCloud: env.cloud,
      uMist: env.mist,
      uWave: frame.wave,
      uIndoors: frame.indoors,
    };
    program = programs.light;
    gl.useProgram(program.program);
    this.setUniforms(program, lightUniforms);
    if (program.uniforms.uLightCount) gl.uniform1i(program.uniforms.uLightCount, lightCount);
    this.bindTextures(program, [
      ['uSurfaceColor', this.colorTexture],
      ['uSurface', this.surfaceTexture],
      ['uDepth', this.depthTexture],
      ['uSunMap', this.sunMapTexture],
      ['uCurrentClip', this.currentClipTexture],
    ]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // --- transparent
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.effectTarget);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (this.waterVertexCount) {
      program = programs.water;
      gl.useProgram(program.program);
      this.setUniforms(program, {
        ...lightUniforms,
        uStorey: frame.storey,
        uLowestZ: frame.lowestZ,
        uDeepPool: frame.deepPool,
      });
      if (program.uniforms.uLightCount) gl.uniform1i(program.uniforms.uLightCount, lightCount);
      gl.uniform1fv(program.uniforms.uWaterZ, frame.water.z);
      gl.uniform1fv(program.uniforms.uWaterFilled, frame.water.filled);
      gl.uniform3fv(program.uniforms.uWaterColor, frame.water.color);
      this.bindTextures(program, [
        ['uCurrentClip', this.currentClipTexture],
        ['uPreviousClip', this.previousClipTexture],
        ['uSunMap', this.sunMapTexture],
      ]);
      gl.bindVertexArray(this.waterVertexArray);
      gl.drawArrays(gl.TRIANGLES, 0, this.waterVertexCount);
    }
    if (this.effects.count) {
      program = programs.effect;
      gl.useProgram(program.program);
      this.setUniforms(program, sceneUniforms);
      this.bindTextures(program, [
        ['uCurrentClip', this.currentClipTexture],
        ['uPreviousClip', this.previousClipTexture],
      ]);
      gl.bindVertexArray(this.effects.vertexArray);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.effects.count);
    }
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
    this.drawBloom(gl, programs, discardOld, viewWidth, viewHeight);
    gl.disable(gl.SCISSOR_TEST);
    // --- to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    program = programs.final;
    gl.useProgram(program.program);
    this.setUniforms(program, {
      uOutputSize: [this.canvas.width, this.canvas.height],
      uViewSize: viewSize,
      uFullSize: [this.maxWidth, this.maxHeight],
      uBloomStrength: env.bloom,
      uGradeTop: env.gradeTop,
      uGradeBottom: env.gradeBottom,
      uGradeStrength: env.gradeStrength,
      uShadowTint: env.shadowTint,
      uHighlightTint: env.highlightTint,
      uVignette: env.vignette + frame.deathFade * 0.62,
      uDesaturation: frame.desaturation,
      uAberration: frame.aberration,
      uFlashColor: frame.flashColor,
      uFlashStrength: frame.flashStrength,
      uDeathFade: frame.deathFade,
      uWhite: frame.white,
      uBrightness: frame.brightness || 1,
      uFade: frame.fade,
      uFadeColor: frame.fadeColor,
    });
    this.bindTextures(program, [
      ['uPicture', this.litTexture],
      ['uBloomHalf', this.blurs[0].first],
      ['uBloomQuarter', this.blurs[1].first],
      ['uBloomEighth', this.blurs[2].first],
    ]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.stats = { chunks: drawnChunks, sprites: this.sprites.count, effects: this.effects.count };
  }
  drawSprites(program: Program, atlasSprites: number, puppetSprites: number) {
    // atlas sprites first in the buffer, live-drawn puppets after
    const gl = this.gl,
      batch = this.sprites;
    gl.bindVertexArray(batch.vertexArray);
    gl.activeTexture(gl.TEXTURE0);
    if (program.uniforms.uAtlas) gl.uniform1i(program.uniforms.uAtlas, 0);
    const startAt = (first: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, batch.vertexBuffer);
      for (const [location, size, type, offset] of batch.attributes)
        gl.vertexAttribPointer(location, size, type, false, batch.stride, offset + first * batch.stride);
    };
    if (atlasSprites) {
      startAt(0);
      gl.bindTexture(gl.TEXTURE_2D, this.atlasTexture);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, atlasSprites);
    }
    if (puppetSprites) {
      startAt(atlasSprites);
      gl.bindTexture(gl.TEXTURE_2D, this.puppetTexture);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, puppetSprites);
    }
  }
  // helper for lifts, doors: textured box in level vertex format
  addBox(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    bottomZ: number,
    topZ: number,
    topTile: string | null,
    faceTile: string,
    sky = 1,
    baseZ: number | null = null,
  ) {
    const topCell = topTile && MATERIALS[topTile],
      faceCell = MATERIALS[faceTile],
      quads = this.movingQuads;
    if (topCell)
      for (let y = Math.floor(minY); y < maxY; y++)
        for (let x = Math.floor(minX); x < maxX; x++) {
          const left = Math.max(x, minX),
            back = Math.max(y, minY),
            right = Math.min(x + 1, maxX),
            front = Math.min(y + 1, maxY);
          let edges = 0;
          if (y === Math.floor(minY)) edges |= 1;
          if (x + 1 >= maxX) edges |= 2;
          if (y + 1 >= maxY) edges |= 4;
          if (x === Math.floor(minX)) edges |= 8;
          addTopQuad(
            quads,
            left,
            back,
            right,
            front,
            [topZ, topZ, topZ, topZ],
            topCell.atlasX + (x & 7) * 16,
            topCell.atlasY + (y & 7) * 16,
            (right - left) * 16,
            (front - back) * 16,
            x,
            y,
            0,
            [sky, sky, sky, sky],
            baseZ ?? bottomZ,
            edges,
            0,
          );
        }
    if (faceCell)
      for (let x = Math.floor(minX); x < maxX; x++) {
        const left = Math.max(x, minX),
          right = Math.min(x + 1, maxX);
        let pieceTop = topZ;
        while (pieceTop > bottomZ + 0.001) {
          const pieceBottom = Math.max(bottomZ, pieceTop - 7.9),
            heightPixels = Math.min(128, (pieceTop - pieceBottom) * 16);
          addFaceQuad(
            quads,
            left,
            right,
            maxY,
            pieceTop,
            pieceTop,
            pieceBottom,
            faceCell.atlasX + (x & 7) * 16,
            faceCell.atlasY + ((((topZ - pieceTop) * 16) | 0) % 2),
            (right - left) * 16,
            heightPixels,
            heightPixels,
            x,
            Math.max(0, Math.ceil(maxY) - 1),
            1,
            sky,
            baseZ ?? bottomZ,
            0,
            topZ,
            bottomZ,
          );
          pieceTop = pieceBottom;
        }
      }
  }
  // a floor that has been tilted up: its foot at the right end, its tip at the left one
  addLeaningFloor(
    topTile: string,
    footX: number,
    footZ: number,
    tipX: number,
    tipZ: number,
    length: number,
    minY: number,
    maxY: number,
  ) {
    const cell = MATERIALS[topTile];
    for (let part = 0; part < length; part++) {
      const end = Math.min(length, part + 1),
        rightX = footX + ((tipX - footX) * part) / length,
        rightZ = footZ + ((tipZ - footZ) * part) / length,
        leftX = footX + ((tipX - footX) * end) / length,
        leftZ = footZ + ((tipZ - footZ) * end) / length;
      for (let y = minY; y < maxY; y++)
        addTopQuad(
          this.movingQuads,
          leftX,
          y,
          rightX,
          y + 1,
          [leftZ, rightZ, rightZ, leftZ],
          cell.atlasX + ((Math.floor(footX) - part - 1) & 7) * 16 + (part + 1 - end) * 16,
          cell.atlasY + (y & 7) * 16,
          (end - part) * 16,
          16,
          Math.floor((leftX + rightX) / 2),
          y,
          2,
          [1, 1, 1, 1],
          -60,
          0,
          0,
        );
    }
  }
  addQuad(
    name: string,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    options: { face?: number; sky?: number } = {},
  ) {
    const cell = this.atlas.cells[name],
      quads = this.movingQuads;
    if (options.face)
      addFaceQuad(
        quads,
        x,
        x + width,
        y,
        z,
        z,
        z - height,
        cell.atlasX,
        cell.atlasY,
        cell.width,
        cell.height,
        cell.height,
        Math.floor(x + width / 2),
        Math.max(0, Math.ceil(y) - 1),
        3,
        options.sky ?? 1,
        -60,
        0,
        z,
        z - height,
      );
    else
      addTopQuad(
        quads,
        x,
        y,
        x + width,
        y + height,
        [z, z, z, z],
        cell.atlasX,
        cell.atlasY,
        cell.width,
        cell.height,
        Math.floor(x + width / 2),
        Math.floor(y + height / 2),
        2,
        [1, 1, 1, 1].map(() => options.sky ?? 1),
        -60,
        0,
        0,
      );
  }
}
