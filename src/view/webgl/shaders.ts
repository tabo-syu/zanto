// GLSL for the low resolution deferred renderer. 1 tile = 16 px, screen = (x, y - z), depth key = y + z.
//
// 名前の頭の文字
//   u: 1 コマごとに渡す値、a: 頂点ごとの値、i: 絵 1 枚（効果 1 つ）ごとの値
//   v: 頂点から画素へ渡す値、o: 書き出す値
// 場所の単位は、place がタイル、pixelPlace が画素。
// 描かない物は、頂点を画面の外の vec4(2, 2, 2, 1) に置く。

/** addEffect で描く形 */
export const EFFECT_SHAPES = {
  dot: 0,
  glow: 1,
  slash: 2,
  ring: 3,
  sweep: 4,
  shock: 5,
  line: 6,
  beam: 7,
  puff: 8,
  waterfall: 9,
  star: 10,
  fog: 11,
  thrust: 12,
} as const;
/** 床に描く形（sweep、shock、thrust）を、タイル 1 枚ずつに分けて置く時に、形の番号に足す */
export const AREA_TILE = 10;

const COMMON = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
#define MIN_DEPTH -700.
#define DEPTH_RANGE 3600.

// 4 x 4 pattern that softens the edges between two steps. returns 0..1
float bayer(ivec2 pixel) {
  pixel &= 3;
  int rank = ((pixel.x ^ pixel.y) & 1) * 8
    + (pixel.y & 1) * 4
    + (((pixel.x ^ pixel.y) >> 1) & 1) * 2
    + ((pixel.y >> 1) & 1);
  return (float(rank) + .5) / 16.;
}

float hash(vec2 point) {
  vec3 mixed = fract(vec3(point.xyx) * .1031);
  mixed += dot(mixed, mixed.yzx + 33.33);
  return fract((mixed.x + mixed.y) * mixed.z);
}

float valueNoise(vec2 point) {
  vec2 cell = floor(point);
  vec2 part = fract(point);
  part = part * part * (3. - 2. * part);
  return mix(
    mix(hash(cell), hash(cell + vec2(1, 0)), part.x),
    mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), part.x),
    part.y
  );
}

// one wind for grass, trees and cloth. returns 0..1
float gust(vec2 tile, float seconds) {
  return smoothstep(
    .50,
    .78,
    valueNoise(vec2(tile.x * .10 - seconds * .62, tile.y * .05 - seconds * .12)) * .72
      + valueNoise(tile * .27 - vec2(seconds * 1.1, seconds * .3)) * .28
  );
}
`;

// 切り口。タイル 1 枚が 1 画素の絵で、src/stage/geometry.ts の clipMap が作る。
//   r: これより上を描かない高さ、g: 見える度合いと下 3 ビットの印、b: 切り口の縁、a: 床の高さ
//   印は 1: 南の面を描く、2: 部屋の壁なので切り口だけを描く、4: 床より低い物を描かない
// 波（uWave: x, y, 半径）の内側では新しい切り口、外側では前の切り口を使う。
const CLIP = `
uniform sampler2D uCurrentClip, uPreviousClip;
uniform vec4 uWave;

// returns the height above which nothing is drawn (tiles), how much is revealed 0..1, the edge bits of the cut
vec3 clipAt(ivec2 tile) {
  vec4 current = texelFetch(uCurrentClip, tile, 0);
  vec4 previous = texelFetch(uPreviousClip, tile, 0);
  float fromWave = distance(vec2(tile) + .5, uWave.xy);
  float previousShare = smoothstep(uWave.z - 5., uWave.z, fromWave);
  return vec3(
    (mix(current.r, previous.r, previousShare) * 255. - 128.) / 4.,
    mix(current.g, previous.g, previousShare),
    previousShare < .5 ? current.b : previous.b
  );
}

int clipBitsAt(ivec2 tile) {
  float fromWave = distance(vec2(tile) + .5, uWave.xy);
  float bits = smoothstep(uWave.z - 5., uWave.z, fromWave) < .5
    ? texelFetch(uCurrentClip, tile, 0).g
    : texelFetch(uPreviousClip, tile, 0).g;
  return int(bits * 255. + .5) & 7;
}

float clipFloorAt(ivec2 tile) {
  float fromWave = distance(vec2(tile) + .5, uWave.xy);
  float encodedFloor = smoothstep(uWave.z - 5., uWave.z, fromWave) < .5
    ? texelFetch(uCurrentClip, tile, 0).a
    : texelFetch(uPreviousClip, tile, 0).a;
  return (encodedFloor * 255. - 128.) / 4.;
}
`;

// uStorey: last screen row (tiles) and floor of a room that lies above other rooms, xy inside the wave, zw outside it.
// what is lower than that floor may only show through its holes
const STOREY = `
uniform vec4 uStorey;

float lastRow(vec3 place, vec4 wave) {
  vec2 storey = distance(place.xy, wave.xy) < wave.z - 2.5 ? uStorey.xy : uStorey.zw;
  return storey.y > .5 && place.z < storey.y - .6 ? storey.x : 1e6;
}
`;

const PROJECTION = `
uniform vec2 uCamera, uViewSize;

vec4 project(float x, float screenY, float depth) {
  return vec4(
    (x - uCamera.x) / uViewSize.x * 2. - 1.,
    1. - (screenY - uCamera.y) / uViewSize.y * 2.,
    1. - 2. * (depth - MIN_DEPTH) / DEPTH_RANGE,
    1.
  );
}
`;

// the see-through circle: only what stands nearer to the viewer (larger y) can hide someone.
// uHole: 円の中心と半径（画面の画素）、隠れている人の y。uHoleZ: その人の z
const HOLE = `
uniform vec4 uHole;
uniform float uHoleZ;

bool isInHole(float depth, float z) {
  if (uHole.z < 1. || depth - z < uHole.w + 7. || z < uHoleZ + 12.) return false;
  vec2 offset = gl_FragCoord.xy - uHole.xy;
  float radius = length(offset * vec2(1., 1.12));
  float dither = bayer(ivec2(gl_FragCoord.xy));
  // a wall that reaches only to his chest opens no wider than he is, and round like the rest
  if (z < uHoleZ + 34. && length(offset * vec2(1., .72)) > 17. - 5. * dither) return false;
  if (radius >= uHole.z - 9. * dither) return false;
  return radius < uHole.z * .6 - 7. * dither || dither < .86;
}
`;

// sun shadow map (u = x + z * slope x, v = y - z * slope y, depth = z)
const SUN_PROJECTION = `
uniform vec4 uSunMapArea;
uniform vec2 uSunSlope;

vec4 projectToSunMap(vec3 place) {
  vec2 shifted = vec2(place.x - uSunSlope.x * place.z, place.y - uSunSlope.y * place.z) * 16.;
  return vec4((shifted - uSunMapArea.xy) / uSunMapArea.zw * 2. - 1., 1. - 2. * (place.z + 44.) / 88., 1.);
}
`;

const SHAPE_CONSTANTS = Object.entries(EFFECT_SHAPES)
  .map(([name, number]) => `const int SHAPE_${name.toUpperCase()} = ${number};`)
  .join('\n');

export const SHADERS = {
  // ------------------------------------------------------------------ level geometry → G-buffer
  levelVertex: `${COMMON}${CLIP}${PROJECTION}
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec2 aAtlasPoint;
// tile x and y, kind (0: top, 1: face, 2: decal on a floor, 3: decal on a wall), how open the sky is
layout(location = 2) in vec4 aTile;
// lowest z, sides where the surface ends (wall decals: how far the wind moves it), sides that touch a wall, unused
layout(location = 3) in vec4 aEdges;
// z of the upper and the lower end
layout(location = 4) in vec2 aSpan;
out vec2 vAtlasPoint;
out vec3 vPlace;
// kind, sides where the surface ends, sides that touch a wall, cut (1: section, 2: not drawn)
flat out ivec4 vTile;
flat out vec2 vSpan;
out vec2 vSkyAndShown;
flat out int vCutEdges;
uniform float uLowestZ;

float shownAt(vec2 place) {
  return clipAt(ivec2(floor(place))).y;
}

void main() {
  vec3 place = aPosition;
  vec3 clip = clipAt(ivec2(aTile.xy));
  float kind = aTile.z;
  float baseZ = (aEdges.x - 160.) * .25;
  int cut = 0;
  vAtlasPoint = aAtlasPoint;

  vSpan = aSpan / 64.;
  if (vSpan.x < uLowestZ) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }
  if (place.z < uLowestZ) {
    if (mod(kind, 2.) > .5) vAtlasPoint.y -= (uLowestZ - place.z) * 16.;
    place.z = uLowestZ;
  }
  vCutEdges = int(clip.z * 255. + .5);
  int bits = clipBitsAt(ivec2(aTile.xy));
  if (
    mod(kind, 2.) > .5
      && ((bits & 1) == 0 || ((bits & 4) != 0 && vSpan.x < clipFloorAt(ivec2(aTile.xy)) - .6))
  ) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }

  if (baseZ >= clip.x - .02 || (kind > 1.5 && kind < 3.5 && vSpan.x > clip.x + .02 && mod(kind, 2.) < .5)) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }

  if (place.z > clip.x) {
    if (mod(kind, 2.) < .5) cut = 1;
    else vAtlasPoint.y += (place.z - clip.x) * 16.;
    place.z = clip.x;
  }

  if (
    cut == 0
      && mod(kind, 2.) < .5
      && ((bits & 2) != 0 || ((bits & 4) != 0 && place.z < clipFloorAt(ivec2(aTile.xy)) - .6))
  ) {
    cut = 2;
  }

  if (mod(kind, 2.) > .5 && vSpan.x > clip.x) vSpan.x = clip.x;
  vPlace = place;
  vTile = ivec4(int(kind), int(aEdges.y), int(aEdges.z), cut);
  vec2 ground = place.xy;
  float shownAround = (
    shownAt(ground + vec2(-.1, -.1))
      + shownAt(ground + vec2(.1, -.1))
      + shownAt(ground + vec2(-.1, .1))
      + shownAt(ground + vec2(.1, .1))
  )
    * .25;
  vSkyAndShown = vec2(aTile.w / 255., min(clip.y + .02, mod(kind, 2.) > .5 ? clip.y : shownAround));

  gl_Position = project(
    place.x * 16.,
    (place.y - place.z) * 16.,
    (place.y + place.z) * 16. + (kind > 1.5 ? .6 : 0.)
  );
}
`,
  levelFragment: `${COMMON}${HOLE}${STOREY}
in vec2 vAtlasPoint;
in vec3 vPlace;
flat in ivec4 vTile;
flat in vec2 vSpan;
in vec2 vSkyAndShown;
flat in int vCutEdges;
uniform sampler2D uAtlas;
uniform float uTime, uWind;
uniform vec3 uCutFill, uCutLine;
uniform vec4 uGrassArea, uWave;
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oSurface;
uniform vec4 uNaturalAreas[4];

void main() {
  int kind = vTile.x;
  bool isFace = (kind & 1) == 1;
  vec3 pixelPlace = vPlace * 16.;
  float depth = pixelPlace.y + pixelPlace.z;

  if (vTile.w == 2 || isInHole(depth, pixelPlace.z) || vPlace.y - vPlace.z > lastRow(vPlace, uWave)) discard;
  float bite = 0.;
  if (kind < 2 && vTile.w == 0 && (vTile.y & (kind == 0 ? 11 : 10)) != 0) {
    bool isNatural = false;
    for (int i = 0; i < 4; i++) {
      if (
        vAtlasPoint.x >= uNaturalAreas[i].x
          && vAtlasPoint.y >= uNaturalAreas[i].y
          && vAtlasPoint.x < uNaturalAreas[i].z
          && vAtlasPoint.y < uNaturalAreas[i].w
      ) {
        isNatural = true;
      }
    }

    if (isNatural) {
      // earth and grass have no ruler edges: the free sides are bitten off a little and the corners rounded
      vec2 pixel = floor(pixelPlace.xy);
      float inTileX = mod(pixel.x, 16.);
      float along = kind == 0 ? pixel.y : pixel.y + floor(vSpan.x * 16. - pixelPlace.z);
      float tileColumn = floor(pixel.x / 16.);
      float toSideEdge = min((vTile.y & 8) != 0 ? inTileX : 99., (vTile.y & 2) != 0 ? 15. - inTileX : 99.);
      float toBackEdge = kind == 0 && (vTile.y & 1) != 0 ? mod(pixel.y, 16.) : 99.;
      float biteDepth = valueNoise(
        vec2((toSideEdge <= toBackEdge ? along : pixel.x) * .19, tileColumn * 3.7 + 2.)
      )
        * 4.4
        + valueNoise(vec2((toSideEdge <= toBackEdge ? along : pixel.x) * .6, tileColumn)) * 1.2
        - .8;
      float toEdge = min(toSideEdge, toBackEdge);
      if (toSideEdge < 8. && toBackEdge < 8.) toEdge = 8. - length(vec2(8. - toSideEdge, 8. - toBackEdge));
      bite = toEdge < biteDepth ? 1. : toEdge < biteDepth + 1. ? 2. : 0.;
    }
  }

  ivec2 atlasPoint = ivec2(vAtlasPoint);
  if (kind == 3 && vTile.y > 0 && vTile.w == 0) {
    float belowTop = (vSpan.x - vPlace.z) * 16.;
    atlasPoint.x += int(
      floor(
        (sin(uTime * 1.9 + vPlace.x * 1.3 + vPlace.y - belowTop * .09) * .8 + gust(vPlace.xy, uTime) * 1.7)
          * min(belowTop * .045, 1.)
          * float(vTile.y)
          * uWind
          + .5
      )
    );
  }

  vec4 texel = texelFetch(uAtlas, atlasPoint, 0);
  if (texel.a < .4) discard;
  vec3 color = texel.rgb;
  if (
    kind == 0
      && vAtlasPoint.x >= uGrassArea.x
      && vAtlasPoint.y >= uGrassArea.y
      && vAtlasPoint.x < uGrassArea.z
      && vAtlasPoint.y < uGrassArea.w
  ) {
    float tint = valueNoise(pixelPlace.xy * .0065 + 3.) * .7 + valueNoise(pixelPlace.xy * .021 + 8.) * .3;
    tint = floor(smoothstep(.25, .75, tint) * 4.) / 4.;
    color *= mix(vec3(.82, .90, .97), vec3(1.08, 1.06, .90), tint);
    float gustHere = floor(gust(pixelPlace.xy / 16., uTime) * 3. + .35) / 3.;
    float gustAhead = floor(gust(pixelPlace.xy / 16. + vec2(1.6, .3), uTime) * 3. + .35) / 3.;
    color = color * (1. + .36 * gustHere - .18 * gustAhead * (1. - gustHere))
      + vec3(.020, .048, .028) * gustHere;
  }
  float emission = texel.a > .99 ? 0. : (texel.a > .97 ? 1. : .5);
  int inTileX = int(floor(pixelPlace.x)) & 15;
  int inTileY = int(floor(pixelPlace.y)) & 15;
  float occlusion = 1.;

  if (vTile.w == 1) {
    // section cut
    int hatch = int(floor(pixelPlace.x)) + int(floor(pixelPlace.y));
    color = (hatch & 7) < 1 ? uCutLine : uCutFill;
    emission = 0.;
    bool isOutdoors = uCutFill.x > .2;
    if (isOutdoors) {
      // cut off in the open: courses of stone, not a hatched hole
      int pixelY = int(floor(pixelPlace.y));
      int pixelX = int(floor(pixelPlace.x)) + ((pixelY >> 3) & 1) * 8;
      color = uCutFill
        * (
          (pixelY & 7) == 7 || (pixelX & 15) == 15
            ? .66
            : (pixelY & 7) == 0
            ? 1.14
            : .92 + .12 * valueNoise(floor(pixelPlace.xy / vec2(16., 8.)) * 3.1)
        );
    }

    int edges = vCutEdges;
    bool isEdge = ((edges & 1) != 0 && inTileY < 1)
      || ((edges & 2) != 0 && inTileX > 14)
      || ((edges & 4) != 0 && inTileY > 14)
      || ((edges & 8) != 0 && inTileX < 1);
    bool isNearEdge = ((edges & 1) != 0 && inTileY < 2)
      || ((edges & 2) != 0 && inTileX > 13)
      || ((edges & 4) != 0 && inTileY > 13)
      || ((edges & 8) != 0 && inTileX < 2)
      || ((edges & 16) != 0 && inTileY < 1 && inTileX < 1)
      || ((edges & 32) != 0 && inTileY < 1 && inTileX > 14)
      || ((edges & 64) != 0 && inTileY > 14 && inTileX > 14)
      || ((edges & 128) != 0 && inTileY > 14 && inTileX < 1);

    if (isEdge) color = uCutLine * (isOutdoors ? 1.22 : 3.4);
    else if (isNearEdge) color = uCutLine * (isOutdoors ? 1. : 1.7);
    oColor = vec4(color, 0.);
    oSurface = vec4(0., .55, vSkyAndShown.y, 1.);
    return;
  }

  if (kind == 0) {
    int drops = vTile.y;
    int walls = vTile.z;
    if ((drops & 4) != 0) {
      if (inTileY == 15) color = color * 1.34 + .085;
      else if (inTileY == 14) color = color * 1.1 + .02;
    }

    // walls that face east, west or north have no width in this projection:
    // a raised floor gets a coping on that side, the lower floor a broad shadow
    bool isGrass = color.g > color.r * 1.25;
    if ((drops & 1) != 0) {
      if (inTileY == 0) color = color * 1.36 + .09;
      else if (inTileY < 3) color = isGrass ? color * 1.1 + .02 : color * 1.17 + .035;
      else if (inTileY == 3 && !isGrass) color *= .62;
    }
    for (int side = 0; side < 2; side++) {
      if ((drops & (side == 0 ? 8 : 2)) != 0) {
        int toSide = side == 0 ? inTileX : 15 - inTileX;
        if (toSide < 1) color = color * 1.36 + .09;
        else if (toSide < 3) color = isGrass ? color * 1.1 + .02 : color * 1.17 + .035;
        else if (toSide == 3 && !isGrass) color *= .62;
      }
    }

    if ((walls & 1) != 0) {
      occlusion *= inTileY < 1 ? .42 : inTileY < 3 ? .56 : inTileY < 5 ? .72 : inTileY < 8 ? .86 : 1.;
    }

    for (int side = 0; side < 2; side++) {
      if ((walls & (side == 0 ? 8 : 2)) != 0) {
        int toSide = side == 0 ? inTileX : 15 - inTileX;
        if (toSide < 4) {
          // the wall itself shows as a narrow strip of masonry
          int pixelY = int(floor(pixelPlace.y));
          color = vec3(.215, .165, .27)
            * (toSide < 1 ? .6 : toSide < 3 ? 1. : 1.22)
            * ((pixelY & 7) == 7 ? .66 : (pixelY & 7) == 6 ? 1.14 : 1.);
          emission = 0.;
        } else {
          occlusion *= toSide < 6 ? .46 : toSide < 8 ? .58 : toSide < 10 ? .71 : toSide < 13 ? .85 : 1.;
        }
      }
    }

    if ((walls & 16) != 0 && (walls & 9) == 0) {
      occlusion *= inTileX + inTileY < 3 ? .7 : inTileX + inTileY < 6 ? .86 : 1.;
    }
    if ((walls & 32) != 0 && (walls & 3) == 0) {
      occlusion *= (15 - inTileX) + inTileY < 3 ? .7 : (15 - inTileX) + inTileY < 6 ? .86 : 1.;
    }
  } else if (kind == 1) {
    float belowTop = (vSpan.x - vPlace.z) * 16.;
    float aboveBase = (vPlace.z - vSpan.y) * 16.;
    int edges = vTile.y;

    if (belowTop < 1.) color = color * 1.3 + .05;
    else if (belowTop < 3.) color *= .62;
    else if (belowTop < 5.) color *= .8;

    if (aboveBase < 2.) occlusion *= .55;
    else if (aboveBase < 5.) occlusion *= .72;
    else if (aboveBase < 9.) occlusion *= .86;

    if ((edges & 8) != 0 && inTileX == 0) color = color * 1.25 + .03;
    if ((edges & 2) != 0) {
      if (inTileX == 15) color *= .6;
      else if (inTileX > 12) color *= .84;
    }

    color *= 1. - .22 * smoothstep(2., 12., belowTop / 16.);
  }

  if (bite == 1.) {
    color = vec3(.042, .036, .10);
    occlusion = 1.;
  } else if (bite > 1.) color = color * 1.22 + .03;

  oColor = vec4(color * occlusion, emission);
  oSurface = vec4(isFace ? 1. : 0., vSkyAndShown.x, vSkyAndShown.y, 0.);
}
`,
  // ------------------------------------------------------------------ sprites → G-buffer
  spriteVertex: `${COMMON}${CLIP}${STOREY}${PROJECTION}
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 iPosition;
layout(location = 2) in vec4 iAtlasRect;
layout(location = 3) in vec2 iOffset;
layout(location = 4) in vec4 iColor;
// white flash, flags (see Sprite in renderer.ts), how far the wind moves it, how open the sky is
layout(location = 5) in vec4 iTraits;
// how much the picture is stretched across and down, the height of the wall whose cut it lies over (see wallTop in renderer.ts)
layout(location = 6) in vec3 iScale;
uniform float uTime, uWind, uLowestZ;
out vec2 vAtlasPoint;
flat out vec4 vColor;
flat out vec4 vTraits;
flat out float vShown;
out vec2 vDepthAndZ;
out float vNearer;
flat out float vSky;
flat out float vLastRow;

void main() {
  ivec2 tile = ivec2(floor(iPosition.xy));
  vec3 clip = clipAt(tile);
  int bits = clipBitsAt(tile);
  if (
    iPosition.z < uLowestZ
      || iPosition.z > clip.x + .1
      || clip.y < .5
      || (bits & 2) != 0
      || ((bits & 4) != 0 && iPosition.z < clipFloorAt(tile) - .8)
  ) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }

  vLastRow = lastRow(iPosition, uWave) * 16.;
  float flip = mod(floor(iTraits.y), 2.);
  float onFloor = mod(floor(iTraits.y / 2.), 2.);
  vec2 size = iAtlasRect.zw;
  vec2 local = iOffset + aCorner * size * iScale.xy;

  float sway = iTraits.z / 255.;
  if (sway > 0.) {
    float gustHere = gust(iPosition.xy, uTime);
    local.x += floor(
      (sin(uTime * 1.7 + iPosition.x * 1.3 + iPosition.y * .7) * (.75 + .5 * gustHere) + gustHere * 1.5)
        * sway
        * 3.2
        * (1. - aCorner.y)
        * uWind
        + .5
    );
  }

  float x = floor(iPosition.x * 16. + .5) + local.x;
  float screenY = floor((iPosition.y - iPosition.z) * 16. + .5) + local.y;
  float depth = (iPosition.y + iPosition.z) * 16. + (onFloor > .5 ? local.y + .9 : -local.y + 5.);
  if (mod(floor(iTraits.y / 4.), 2.) > .5) depth += 26.;

  vAtlasPoint = iAtlasRect.xy + vec2(flip > .5 ? 1. - aCorner.x : aCorner.x, aCorner.y) * size;
  vColor = iColor / 255.;
  vTraits = iTraits;
  vShown = clip.y;
  vDepthAndZ = vec2(depth, iPosition.z * 16. - local.y);
  vSky = iTraits.w / 255.;

  // just before the cut of the wall, and still in order among all that lies over it
  float wallDepth = screenY + iScale.z * 32.;
  vNearer = max(0., (wallDepth - depth) * .99 + 5.);

  gl_Position = project(x, screenY, depth + vNearer);
}
`,
  spriteFragment: `${COMMON}${HOLE}
in vec2 vAtlasPoint;
flat in vec4 vColor;
flat in vec4 vTraits;
flat in float vShown;
in vec2 vDepthAndZ;
in float vNearer;
flat in float vSky;
flat in float vLastRow;
uniform vec2 uCamera, uViewSize;
uniform sampler2D uAtlas;
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oSurface;

void main() {
  vec4 texel = texelFetch(uAtlas, ivec2(vAtlasPoint), 0);
  if (texel.a < .4 || uViewSize.y - gl_FragCoord.y + uCamera.y > vLastRow) discard;
  if (vColor.a < .995) {
    ivec2 pixel = ivec2(gl_FragCoord.xy);
    if (
      (mod(floor(vTraits.y / 64.), 2.) > .5 ? (float((pixel.y * 3) & 7) + .5) / 8. : bayer(pixel))
        > vColor.a
    ) {
      discard;
    }
  }

  if (mod(floor(vTraits.y / 8.), 2.) < .5 && isInHole(vDepthAndZ.x, vDepthAndZ.y)) discard;
  float emission = texel.a > .99 ? 0. : (texel.a > .97 ? 1. : .5);
  float flash = vTraits.x / 255.;
  if (mod(floor(vTraits.y / 64.), 2.) < .5) {
    flash *= smoothstep(.10, .20, max(texel.r, max(texel.g, texel.b)));
  }
  vec3 color = texel.rgb * (emission > .2 ? vec3(1.) : vColor.rgb * 2.);
  if (emission > .2) color *= clamp(vColor.rgb * 2., 0., 1.);
  color = mix(color, mod(floor(vTraits.y / 64.), 2.) > .5 ? vColor.rgb * 2. : vec3(1., .92, .94), flash);
  emission = max(emission, flash * (mod(floor(vTraits.y / 64.), 2.) > .5 ? 1. : .75));

  float onFloor = mod(floor(vTraits.y / 2.), 2.);
  float nearerSteps = floor(vNearer / 8. + .5);
  oColor = vec4(color, emission);
  oSurface = vec4(
    onFloor > .5 ? 0. : .5,
    vSky,
    vShown,
    // a puppet: from 128 on. Added to it: how much nearer it was drawn, for the light, which must not take it for its place
    (mod(floor(vTraits.y / 32.), 2.) > .5 ? 128. + min(96., nearerSteps) : min(76., nearerSteps)) / 255.
  );
}
`,
  // ------------------------------------------------------------------ sun shadow map
  shadowVertex: `${COMMON}${SUN_PROJECTION}
layout(location = 0) in vec3 aPosition;

void main() {
  gl_Position = projectToSunMap(aPosition);
}
`,
  shadowFragment: `${COMMON}
void main() {}
`,
  shadowSpriteVertex: `${COMMON}${SUN_PROJECTION}
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 iPosition;
layout(location = 2) in vec4 iAtlasRect;
layout(location = 3) in vec2 iOffset;
layout(location = 4) in vec4 iColor;
layout(location = 5) in vec4 iTraits;
layout(location = 6) in vec2 iScale;
out vec2 vAtlasPoint;
flat out float vAlpha;

void main() {
  float flags = floor(iTraits.y);
  if (mod(floor(flags / 2.), 2.) > .5 || mod(floor(flags / 16.), 2.) > .5) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }

  vec2 local = iOffset + aCorner * iAtlasRect.zw * iScale;
  vec2 across = normalize(vec2(uSunSlope.y, -uSunSlope.x));
  vAtlasPoint = iAtlasRect.xy
    + vec2(mod(flags, 2.) > .5 ? 1. - aCorner.x : aCorner.x, aCorner.y) * iAtlasRect.zw;
  vAlpha = iColor.a / 255.;

  gl_Position = projectToSunMap(vec3(iPosition.xy + across * local.x / 16., iPosition.z - local.y / 16.));
}
`,
  shadowSpriteFragment: `${COMMON}
in vec2 vAtlasPoint;
flat in float vAlpha;
uniform sampler2D uAtlas;

void main() {
  if (texelFetch(uAtlas, ivec2(vAtlasPoint), 0).a < .4 || vAlpha < .5) discard;
}
`,
  // ------------------------------------------------------------------ 画面全体を覆う三角形
  fullScreenVertex: `#version 300 es
precision highp float;

void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}
`,
  // ------------------------------------------------------------------ lighting
  lightFragment: `${COMMON}
uniform sampler2D uSurfaceColor, uSurface, uDepth, uSunMap, uCurrentClip;
uniform vec2 uCamera, uViewSize;
uniform vec4 uSunMapArea;
uniform vec2 uSunSlope;
uniform float uTime, uPlayerZ, uPlayerY, uSunStrength, uIndoorMix, uBelowDim, uDeep;
uniform vec3 uSunColor, uAmbient, uAmbientLow, uFogColor, uBackdropTop, uBackdropBottom, uVoidColor;
uniform vec2 uFogRange;
uniform int uLightCount;
uniform vec4 uLightPlaces[28];
uniform vec4 uLightColors[28];
uniform float uLampShadow, uCloud, uMist;
uniform vec4 uWave;
uniform vec2 uIndoors;
uniform vec2 uGroundTone;
// the split under the bridge: where it is, how far the mist in it has parted, how full of mist it stands
uniform vec4 uSplit;
uniform vec2 uSplitStrength;

// one row of the cloud sea. rise: height above the feet of the row.
// returns the height of the crest, and where in the puff this is (-1..1)
vec2 cloudCrest(float row, float x, float rise) {
  float width = 104.;
  float drifted = x + hash(vec2(row, 1.7)) * width * 5. + uTime * (1.4 + 2.6 * hash(vec2(row, 2.9)));
  float top = 5. + 3.4 * sin(drifted * .043 + row * 5.) + 1.7 * sin(drifted * .117 + row * 3.);
  float side = 0.;
  for (int neighbor = -1; neighbor <= 1; neighbor++) {
    float puff = floor(drifted / width) + float(neighbor);
    float seed = hash(vec2(puff, row * 7.31 + .5));
    float radius = width * (.30 + .44 * seed);
    float offset = (drifted - (puff + .5 + (hash(vec2(puff, row + .37)) - .5) * .7) * width) / radius;
    offset = clamp(offset, -1., 1.);
    float height = sqrt(1. - offset * offset) * radius * (.16 + .50 * seed * seed);
    // where two puffs meet, the light goes over from one to the other. A sudden change would be a straight line down the whole row
    side = mix(side, offset, smoothstep(-7., 7., height - top));
    top = max(top, height);
  }

  float smallWidth = 27.;
  float detailTop = top;
  float gap = top - rise;
  if (gap > -14. && gap < 17.) {
    for (int neighbor = -1; neighbor <= 1; neighbor++) {
      float puff = floor(drifted / smallWidth) + float(neighbor);
      float seed = hash(vec2(puff, row * 3.77 + .2));
      float radius = smallWidth * (.40 + .36 * seed);
      float offset = (drifted - (puff + .5 + (seed - .5) * .5) * smallWidth) / radius;
      if (abs(offset) < 1.) {
        float height = top * .80 + sqrt(1. - offset * offset) * radius * min(.62, top * .05);
        if (height > detailTop) {
          detailTop = height;
          side = mix(side, offset, .5 * (1. - smoothstep(5., 17., gap)));
        }
      }
    }
  }
  return vec2(detailTop, side);
}

// a sea of clouds: rows of puffs, every row covers the feet of the one behind it.
// returns colour, a = how far the nearest crest stands out
vec4 cloudSea(vec2 point) {
  float rowHeight = 33.;
  float firstRow = floor(point.y / rowHeight);
  float broadShade = valueNoise(point * vec2(.0055, .0085) + uTime * .012);
  for (int j = 2; j >= -1; j--) {
    float row = firstRow + float(j);
    float rise = row * rowHeight - point.y;
    if (rise > 54.) continue;
    vec2 crest = cloudCrest(row, point.x, rise);
    float belowCrest = crest.x - rise;
    if (belowCrest < 0.) continue;
    float shade = .98
      - belowCrest / (rowHeight * 1.55)
      - crest.y * .22
      + (valueNoise(point * vec2(.035, .075) + row * 3.) - .5) * .30
      + (broadShade - .5) * .75;
    shade = floor(clamp(shade, 0., 1.) * 6.) / 6.;
    vec3 color = shade > .8
      ? vec3(1.12, .80, .62)
      : shade > .62
      ? vec3(1.02, .66, .53)
      : shade > .45
      ? vec3(.88, .52, .50)
      : shade > .28
      ? vec3(.70, .42, .51)
      : shade > .12
      ? vec3(.56, .35, .52)
      : vec3(.46, .30, .50);
    if (belowCrest < 1.5 && crest.x > 10. && shade > .4) color = color * 1.12 + vec3(.10, .10, .06);
    return vec4(color, crest.x / 40.);
  }
  return vec4(.46, .30, .50, 0.);
}

// the same puffs in evening blue: mist that fills the gorge under the aqueduct
vec3 mistColor(vec3 cloud) {
  return mix(
    vec3(.135, .140, .345),
    vec3(.43, .36, .60),
    smoothstep(.40, .88, (cloud.r + cloud.g + cloud.b) * .333)
  );
}
out vec4 oColor;

// 1 in the sun, 0 in the shadow
float sunlightAt(vec3 pixelPlace) {
  vec2 shifted = vec2(pixelPlace.x - uSunSlope.x * pixelPlace.z, pixelPlace.y - uSunSlope.y * pixelPlace.z)
    - uSunMapArea.xy;
  ivec2 texel = ivec2(floor(shifted));
  // only the rooms deepest under the rock reach past the side of the map, and no sun comes down there
  if (texel.x < 0 || texel.y < 0 || texel.x >= int(uSunMapArea.z) || texel.y >= int(uSunMapArea.w))
    return pixelPlace.z < 0. ? 0. : 1.;
  float shadowZ = (1. - texelFetch(uSunMap, texel, 0).r) * 88. - 44.;
  return shadowZ > pixelPlace.z / 16. + .14 ? 0. : 1.;
}

// lamp visibility: walk the tile grid from the lit point to the lamp
float lampVisibility(vec3 from, vec3 target) {
  vec2 offset = target.xy - from.xy;
  float range = length(offset);
  if (range < .3) return 1.;
  vec2 direction = offset / range;
  vec2 tile = floor(from.xy);
  vec2 stepSign = sign(direction);
  vec2 tileLength = 1. / max(abs(direction), vec2(1e-4));
  vec2 nextBorder = (stepSign * (tile - from.xy) + stepSign * .5 + .5) * tileLength;
  float travelled = 0.;

  for (int i = 0; i < 16; i++) {
    if (nextBorder.x < nextBorder.y) {
      travelled = nextBorder.x;
      nextBorder.x += tileLength.x;
      tile.x += stepSign.x;
    } else {
      travelled = nextBorder.y;
      nextBorder.y += tileLength.y;
      tile.y += stepSign.y;
    }
    if (travelled >= range - .02) break;
    float top = (texelFetch(uCurrentClip, ivec2(tile), 0).a * 255. - 128.) / 4.;
    float rayZ = mix(from.z, target.z, travelled / range);
    if (top > max(rayZ, target.z - .4) + .35) return 0.;
  }
  return 1.;
}

// the abyss below the city
vec3 abyssColor(float x, float screenY, float dither) {
  vec2 point = vec2(x * .6, screenY * .6 - uCamera.y * .25);
  float height = clamp(gl_FragCoord.y / uViewSize.y, 0., 1.);
  vec3 color = mix(uBackdropBottom, uBackdropTop, height);

  float haze = valueNoise(vec2(point.x * .012 + uTime * .018, point.y * .05)) * .6
    + valueNoise(vec2(point.x * .03 - uTime * .03, point.y * .11)) * .4;
  float band = floor((haze + dither * .07) * 7.) / 7.;
  color = mix(color, uFogColor, smoothstep(.4, .8, band) * .75);
  if (uCloud > .01) {
    color = mix(color, cloudSea(vec2(x - uCamera.x * .35, screenY - uCamera.y * .35)).rgb, uCloud);
  }
  if (uMist > .01) {
    color = mix(color, mistColor(cloudSea(vec2(x - uCamera.x * .25, screenY - uCamera.y * .25)).rgb), uMist);
  }
  return color;
}

// what lies around a cut-open room:
// beds of earth with stones in them (uGroundTone.x) or the night air around the tower (uGroundTone.y)
vec3 voidColor(vec2 point) {
  if (uIndoorMix < .01) return uVoidColor;
  float near = 1.
    - smoothstep(
      30.,
      330.,
      length((point - vec2(uLightPlaces[0].x, uLightPlaces[0].y - uLightPlaces[0].z) * 16.) * vec2(1., .8))
    );
  vec3 color = uVoidColor;

  if (uGroundTone.x > .01) {
    float warp = valueNoise(point * vec2(.008, .013)) * 44. + valueNoise(point * vec2(.05, .05) + 7.) * 4.;
    float bedPosition = (point.y + warp) / 21.;
    float bed = floor(bedPosition);
    float inBed = fract(bedPosition);
    float bedSeed = hash(vec2(bed, 3.7));
    float tone = bedSeed < .36 ? .5 : bedSeed < .7 ? 1. : 1.6;
    if (inBed < .05) tone *= bedSeed > .5 ? 1.7 : .4;

    vec2 stoneGrid = vec2((point.x + bedSeed * 97.) / 38., bedPosition);
    float stoneSeed = hash(vec2(floor(stoneGrid.x), bed) + .5);
    float stoneRadius = .10 + .19 * fract(stoneSeed * 7.3);
    vec2 fromStone = vec2(fract(stoneGrid.x) - .5 - (stoneSeed - .5) * .45, (inBed - .52) * .56);
    float stoneDistance = length(fromStone);
    if (stoneSeed > .58 && stoneDistance < stoneRadius) {
      tone = fromStone.y < -stoneRadius * .45 ? 3.1 : fromStone.x > stoneRadius * .4 ? 1.5 : 2.2;
    } else if (stoneSeed > .58 && stoneDistance < stoneRadius + .025) tone = .25;

    color += vec3(.017, .012, .028) * tone * (.35 + 1.1 * near) * uGroundTone.x;
  }

  if (uGroundTone.y > .01) {
    vec2 drifted = vec2(point.x - uCamera.x * .7 + uTime * 6., point.y - uCamera.y * .7);
    float haze = valueNoise(drifted * vec2(.011, .030)) * .6
      + valueNoise(drifted * vec2(.030, .085) + 5.) * .4;
    float band = floor(smoothstep(.36, .74, haze) * 4. + bayer(ivec2(gl_FragCoord.xy)) * .25) / 4.;
    color += (vec3(.022, .014, .040) + vec3(.060, .026, .050) * band) * uGroundTone.y * (.55 + .45 * near);
  }

  return color;
}

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy);
  float bufferDepth = texelFetch(uDepth, pixel, 0).r;
  float screenY = uViewSize.y - gl_FragCoord.y + uCamera.y;
  float x = gl_FragCoord.x + uCamera.x;
  float dither = bayer(pixel);

  if (bufferDepth >= .99999) {
    float indoors = distance(vec2(x, screenY) / 16. + vec2(0., uPlayerZ), uWave.xy)
      < uWave.z + (uIndoors.x > uIndoors.y ? 11. : -2.5)
      ? uIndoors.x
      : uIndoors.y;
    // what stood high above here is already gone when the wave is still some tiles off: no blue sky in its place
    oColor = vec4(indoors > .5 ? voidColor(vec2(x, screenY)) : abyssColor(x, screenY, dither), 1.);
    return;
  }

  vec4 surfaceColor = texelFetch(uSurfaceColor, pixel, 0);
  vec4 surface = texelFetch(uSurface, pixel, 0);
  bool isPuppet = surface.a > .3 && surface.a < .9;
  float depth = (1. - bufferDepth) * DEPTH_RANGE + MIN_DEPTH;
  if (surface.a < .9) depth -= (floor(surface.a * 255. + .5) - (isPuppet ? 128. : 0.)) * 8.;
  vec3 pixelPlace = vec3(x, (screenY + depth) * .5, (depth - screenY) * .5);

  float face = surface.r;
  float sky = surface.g;
  float shown = surface.b;
  vec3 place = pixelPlace / 16.;

  float aboveCanyon = smoothstep(-13., -3., place.z);
  float sunlight = uSunStrength > .01 ? sunlightAt(pixelPlace) : 0.;
  if (sunlight > 0. && uIndoorMix < .5) {
    float cloudShadow = valueNoise(pixelPlace.xy * vec2(.0045, .006) + uTime * vec2(.016, .007)) * .7
      + valueNoise(pixelPlace.xy * vec2(.012, .016) + uTime * vec2(.03, .012) + 5.) * .3;
    sunlight *= mix(1., .58, floor(smoothstep(.50, .66, cloudShadow + dither * .02) * 4. + .5) / 4.);
  }
  float facingSun = face > .75 ? .62 : face > .25 ? .9 : 1.;
  float sunAmount = sunlight * facingSun * uSunStrength * mix(.38, 1., aboveCanyon);

  vec3 light = mix(uAmbientLow, uAmbient, sky) * (face > .75 ? .86 : 1.) + uSunColor * sunAmount;
  for (int i = 0; i < uLightCount; i++) {
    vec3 toLight = uLightPlaces[i].xyz - place;
    if (face > .25 && face < .75) toLight.y *= .55;
    float radius = uLightPlaces[i].w;
    float lightDistance = length(toLight);
    if (lightDistance >= radius) continue;
    float amount = 1. - lightDistance / radius;
    amount = amount * amount * (1. + .6 * amount);
    if (face > .25 && face < .75) amount = min(amount, .62);
    float facingLight = face > .75
      ? clamp(toLight.y / lightDistance * .75 + .45, 0., 1.)
      : face > .25
      ? .95
      : clamp(toLight.z / lightDistance * .6 + .62, 0., 1.);
    amount *= facingLight;

    if (i == 0 && uLampShadow > .5 && amount > .004) {
      amount *= mix(
        1.,
        lampVisibility(
          vec3(place.xy + (face > .75 ? vec2(0., .06) : face > .25 ? vec2(0., .3) : vec2(0.)), place.z + .05),
          uLightPlaces[0].xyz
        ),
        uLampShadow - .5 + .5
      );
    }

    amount = floor(amount * 22. + dither) / 22.;
    light += uLightColors[i].rgb * amount;
  }

  if (isPuppet) {
    // puppets drawn live: the light around them colours them less
    float luminance = dot(light, vec3(.32, .42, .26));
    light = mix(light, vec3(luminance * 1.04), .5);
    float brightest = max(light.r, max(light.g, light.b));
    light *= 1. / (1. + .5 * max(0., brightest - 1.08));
  }
  vec3 color = surfaceColor.rgb * light;
  color = mix(color, surfaceColor.rgb * (1.25 + .35 * light), surfaceColor.a);

  if (surface.a > .9 && face < .25) {
    // the cut itself is earth too: on the well lift the beds slide past
    color = surfaceColor.rgb * mix(.75, 1.1, shown);
    if (surfaceColor.b < .2 && uGroundTone.x + uGroundTone.y > .01) {
      color = mix(color, voidColor(vec2(x, screenY)) * 1.35, .85 * uIndoorMix);
    }
  }

  float mist = valueNoise(vec2(pixelPlace.x * .018 + uTime * .05, pixelPlace.y * .03 - uTime * .02)) * .5
    + valueNoise(vec2(pixelPlace.x * .05 - uTime * .08, pixelPlace.y * .07)) * .25;
  float fog = smoothstep(uFogRange.x, uFogRange.y, uPlayerZ - place.z + mist * 3. - 1.);
  float mistAmount = uMist;
  float opening = 0.;
  float pool = 0.;
  float mistCover = 0.;
  if (uSplitStrength.x + uSplitStrength.y > .01) {
    vec2 edgeFade = smoothstep(uSplit.xy - vec2(.5, .9), uSplit.xy + vec2(.3, -.1), place.xy)
      * (1. - smoothstep(uSplit.zw - vec2(.2, .4), uSplit.zw + vec2(.6, 2.), place.xy));
    float inside = edgeFade.x * edgeFade.y;
    float fromMiddle = length((place.xy - (uSplit.xy + uSplit.zw) * .5) / (uSplit.zw - uSplit.xy)) * 1.5
      + mist * .6
      - .22;
    opening = inside * smoothstep(-.14, .14, uSplitStrength.x * 1.9 - fromMiddle);
    pool = inside * smoothstep(-.05, .6, -place.z) * uSplitStrength.y;
    fog = max(fog * (1. - opening), pool);
    mistAmount = max(mistAmount * (1. - opening), pool);
  }
  fog = floor(fog * 24. + dither) / 24.;

  vec3 fogColor = uFogColor * (.82 + .3 * mist);
  if (uCloud > .01 && fog > .01) {
    vec4 cloud = cloudSea(vec2(x - uCamera.x * .35, screenY - uCamera.y * .35));
    fogColor = mix(fogColor, cloud.rgb, uCloud);
    fog = mix(fog, smoothstep(.30, .42, fog + cloud.a * .35), uCloud);
  }
  if (mistAmount > .01 && fog > .55) {
    vec4 cloud = cloudSea(vec2(x - uCamera.x * .25, screenY - uCamera.y * .25));
    float cover = smoothstep(.80, .92, fog + cloud.a * .18) * mistAmount;
    mistCover = cover;
    fogColor = mix(fogColor, mistColor(cloud.rgb), cover);
    fog = mix(fog, 1., cover);
  }
  color = mix(
    color,
    fogColor,
    clamp(fog, 0., 1.)
      * mix(.86, 1., max(uCloud, pool * .9))
      * (1. - surfaceColor.a * .5 * (1. - max(pool, mistCover)))
  );

  color *= 1.
    - uBelowDim * (1. - opening) * smoothstep(.8, 6.5, uPlayerZ - place.z) * (1. - surfaceColor.a * .6);

  // below the canyon floor every cliff dissolves into the void
  if (uIndoorMix < .5 && place.z < -12.6 + uDeep) {
    float abyssShare = smoothstep(-12.7, -18.5, place.z - uDeep - mist * 1.6);
    abyssShare = floor(abyssShare * 10. + dither * .95) / 10.;
    color = mix(color, abyssColor(x, screenY, dither), clamp(abyssShare, 0., 1.));
  }

  // what is higher than you is dimmed, and what is higher AND nearer to the viewer is foreground:
  // it goes dark and loses colour, so it cannot be mistaken for ground at your own level
  float above = smoothstep(2.4, 8., place.z - uPlayerZ);
  float foreground = smoothstep(1.7, 3.4, place.z - uPlayerZ)
    * smoothstep(.9, 3.2, place.y - uPlayerY)
    * (1. - smoothstep(12., 18., place.y - uPlayerY) * .4);
  float outdoorShare = (1. - uIndoorMix) * (1. - surfaceColor.a * .85);
  color = mix(
    color,
    vec3(dot(color, vec3(.3, .45, .25))) * vec3(.86, .84, 1.2),
    foreground * .45 * outdoorShare
  );
  color *= mix(vec3(1.), vec3(.62, .58, .76), above * (1. - foreground) * outdoorShare)
    * mix(vec3(1.), vec3(.46, .44, .58), foreground * outdoorShare);

  float shownLevel = floor(shown * 8. + dither * .8) / 8.;
  if (shownLevel < .99) color = mix(voidColor(vec2(x, screenY)), color, clamp(shownLevel, 0., 1.));

  oColor = vec4(color, 1.);
}
`,
  // ------------------------------------------------------------------ water
  waterVertex: `${COMMON}${CLIP}${STOREY}${PROJECTION}
layout(location = 0) in vec2 aPosition;
// body of water, tile x and y, sides that touch the bank
layout(location = 1) in vec4 aTile;
// shape of the shore: a value for each corner of the tile, low is land
layout(location = 2) in vec4 aShore;
uniform float uWaterZ[8];
uniform float uWaterFilled[8];
uniform float uLowestZ;
flat out vec4 vShore;
out vec2 vPlace;
// body of water, sides that touch the bank, z of the surface, unused
flat out vec4 vTile;
flat out float vShown;

void main() {
  int body = int(aTile.x);
  float z = uWaterZ[body];
  vec3 clip = clipAt(ivec2(int(aTile.y), int(aTile.z)));
  if (
    z < uLowestZ
      || z > clip.x - .05
      || uWaterFilled[body] < .5
      || clip.y < .05
      || aTile.z - z > lastRow(vec3(aTile.yz, z), uWave)
      || (clipBitsAt(ivec2(int(aTile.y), int(aTile.z))) & 6) != 0
  ) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }
  vPlace = aPosition;
  vShore = aShore;
  vTile = vec4(aTile.x, aTile.w, z, 0.);
  vShown = clip.y * clip.y * clip.y;
  gl_Position = project(aPosition.x * 16., (aPosition.y - z) * 16., (aPosition.y + z) * 16. + .2);
}
`,
  waterFragment: `${COMMON}
in vec2 vPlace;
flat in vec4 vShore;
flat in vec4 vTile;
flat in float vShown;
uniform float uTime, uPlayerZ, uSunStrength;
uniform vec3 uWaterColor[8];
uniform vec3 uAmbient, uSunColor, uVoidColor;
uniform int uLightCount;
uniform vec4 uLightPlaces[28];
uniform vec4 uLightColors[28];
uniform sampler2D uSunMap;
uniform vec4 uSunMapArea;
uniform vec2 uSunSlope;
uniform vec2 uFogRange, uSplitStrength;
uniform float uMist;
uniform vec4 uSplit, uDeepPool;
out vec4 oColor;

void main() {
  int body = int(vTile.x);
  // a sample right on the lower side of a tile still belongs to that tile, or the foam of its upper side shows there
  vec2 pixel = floor(vPlace * 16. - vec2(0., .001));
  int edges = int(vTile.y);
  ivec2 inTile = ivec2(pixel) & 15;
  float z = vTile.z;
  float tick = floor(uTime * 8.) / 8.;

  vec3 baseColor = uWaterColor[body];
  float ripple = valueNoise(vec2(pixel.x * .045 + tick * .12, pixel.y * .09));
  float crossRipple = valueNoise(vec2(pixel.x * .06 - tick * .16 + 7., pixel.y * .14 + tick * .05));
  float rippleGap = abs(ripple - crossRipple);
  vec3 color = baseColor;
  float alpha = .74;
  if (rippleGap < .035) {
    color = baseColor * 1.9 + .08;
    alpha = .85;
  } else if (rippleGap < .075) color = baseColor * 1.35 + .02;
  if (ripple * crossRipple > .42) color = baseColor * .8;

  float twinkle = hash(vec2(floor(pixel.x / 2.), floor(pixel.y)) + floor(tick * .5) * 17.);
  if (twinkle > .9965) {
    color = vec3(.9, 1., 1.);
    alpha = 1.;
  }

  bool isWetSand = false;
  if (body < 2) {
    vec2 tilePart = fract((pixel + .5) / 16.);
    float shore = mix(mix(vShore.x, vShore.y, tilePart.x), mix(vShore.w, vShore.z, tilePart.x), tilePart.y);
    shore += (valueNoise(pixel * .075) - .5) * .2 + (valueNoise(pixel * .21 + 9.) - .5) * .09;
    float shoreline = .5 + .012 * sin(tick * 1.8 + pixel.x * .05);
    if (shore < shoreline - .085 + .02 * bayer(ivec2(pixel))) discard;
    if (shore < shoreline) {
      isWetSand = true;
      color = vec3(.035, .06, .10);
      alpha = .42;
    } else if (shore < shoreline + .022) {
      color = vec3(.80, 1., .96);
      alpha = .92;
    } else if (shore < shoreline + .05) color = baseColor * 1.6 + .05;
    else if (shore < shoreline + .12) color *= 1.12;
    else if (body == 0) {
      // where the fall has dug itself a basin the bottom sinks out of sight, in three steps
      float deep = 1.5 - 1.5 * length((vPlace - uDeepPool.xy) / uDeepPool.zw)
        + (valueNoise(pixel * .06 + 3.) - .5) * .5 + (bayer(ivec2(pixel)) - .5) * .12;
      deep = floor(clamp(deep, 0., 1.) * 3. + .5) / 3.;
      color = mix(color, color * vec3(.3, .42, .62), deep);
      alpha = mix(alpha, 1., deep * .8);
    }
  }

  float toBank = min(
    min((edges & 8) != 0 ? float(inTile.x) : 99., (edges & 2) != 0 ? float(15 - inTile.x) : 99.),
    min((edges & 1) != 0 ? float(inTile.y) : 99., (edges & 4) != 0 ? float(15 - inTile.y) : 99.)
  );
  float foamWidth = 1.6 + 1.4 * sin(tick * 1.8 + pixel.x * .21 + pixel.y * .17);
  if (toBank < foamWidth) {
    color = mix(color, vec3(.75, .95, .95), .75);
    alpha = .95;
  } else if (toBank < foamWidth + 2.) color = baseColor * 1.5 + .04;

  vec3 pixelPlace = vec3(pixel, z * 16.);
  vec2 shifted = vec2(pixelPlace.x - uSunSlope.x * pixelPlace.z, pixelPlace.y - uSunSlope.y * pixelPlace.z)
    - uSunMapArea.xy;
  ivec2 sunTexel = ivec2(floor(shifted));
  float sunlight = 1.;
  if (
    sunTexel.x >= 0 && sunTexel.y >= 0 && sunTexel.x < int(uSunMapArea.z) && sunTexel.y < int(uSunMapArea.w)
  ) {
    sunlight = (1. - texelFetch(uSunMap, sunTexel, 0).r) * 88. - 44. > z + .14 ? 0. : 1.;
  }

  vec3 light = uAmbient * 1.05
    + uSunColor * sunlight * uSunStrength * mix(.4, 1., smoothstep(-13., -3., z)) * .8;
  vec3 reflection = vec3(0.);
  float breakup = valueNoise(vec2(pixel.x * .09 + tick * .3, pixel.y * .55 - tick * .5));
  float swing = (ripple - crossRipple) * 1.1;

  // every light stands on its head in the water, broken by the waves
  for (int i = 0; i < uLightCount; i++) {
    vec3 toLight = uLightPlaces[i].xyz - vec3(vPlace, z);
    float radius = uLightPlaces[i].w;
    float lightDistance = length(toLight);
    if (lightDistance < radius) {
      float closeness = 1. - lightDistance / radius;
      light += uLightColors[i].rgb * floor(closeness * closeness * 8. + bayer(ivec2(gl_FragCoord.xy))) / 8.;
    }

    float lightHeight = toLight.z;
    if (lightHeight > .15 && lightHeight < 8.) {
      float offsetY = (vPlace.y - uLightPlaces[i].y - lightHeight) / (.9 + lightHeight * .62);
      float offsetX = abs(toLight.x + swing) / (.20 + .10 * lightHeight + .10 * max(offsetY, 0.));
      if (offsetX < 1. && abs(offsetY) < 1.) {
        float strength = (1. - offsetY * offsetY) * (1. - offsetX * offsetX);
        strength = floor(clamp(strength * 1.25 - (breakup - .42) * 1.7, 0., 1.) * 4. + .4) / 4.;
        reflection += uLightColors[i].rgb * strength;
      }
    }
  }

  if (isWetSand) {
    light = vec3(1.);
    reflection = vec3(0.);
  }
  oColor = vec4(
    mix(uVoidColor, color * light, vShown) * alpha + reflection * vShown * vec3(.78, .66, .62),
    alpha
  );
  if (uMist > .01) {
    // the mist lies over the river too
    float mist = valueNoise(vec2(pixelPlace.x * .018 + uTime * .05, pixelPlace.y * .03 - uTime * .02)) * .5
      + valueNoise(vec2(pixelPlace.x * .05 - uTime * .08, pixelPlace.y * .07)) * .25;
    float fog = smoothstep(uFogRange.x, uFogRange.y, uPlayerZ - z + mist * 3. - 1.);
    if (uSplitStrength.x > .01) {
      vec2 opening = smoothstep(uSplit.xy - 1., uSplit.xy, vPlace)
        * (1. - smoothstep(uSplit.zw + vec2(1.5, 2.), uSplit.zw + vec2(4., 6.), vPlace));
      fog *= 1. - uSplitStrength.x * opening.x * opening.y;
    }
    oColor *= 1. - uMist * smoothstep(.5, .86, fog);
  }
}
`,
  // ------------------------------------------------------------------ procedural effects
  effectVertex: `${COMMON}${CLIP}${STOREY}${PROJECTION}
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 iPosition;
layout(location = 2) in vec2 iHalfSize;
layout(location = 3) in vec4 iColor;
layout(location = 4) in vec4 iParams;
// shape, plane (0: upright, 1: on the floor, -1: facing the camera), depth bias, how much it adds to what is behind it
layout(location = 5) in vec4 iShape;
out vec2 vPoint;
flat out vec4 vColor;
flat out vec4 vParams;
flat out vec4 vShape;
flat out vec2 vHalfSize;
uniform float uPlayerZ, uCloud;
uniform float uLowestZ;

void main() {
  vec3 clip = clipAt(ivec2(floor(iPosition.xy)));
  if (
    iPosition.z < uLowestZ
      || (uCloud > .5 && iPosition.z < uPlayerZ - 5.5)
      || iPosition.z > clip.x + .3
      || clip.y < .05
      || iPosition.y - iPosition.z > lastRow(iPosition, uWave)
  ) {
    gl_Position = vec4(2, 2, 2, 1);
    return;
  }
  vec2 local = (aCorner * 2. - 1.) * iHalfSize;
  vec2 center = vec2(floor(iPosition.x * 16. + .5), floor((iPosition.y - iPosition.z) * 16. + .5));
  if (iShape.x < .5) {
    local = aCorner * iHalfSize * 2. - floor(iHalfSize);
  }

  vShape = iShape;
  vPoint = local;
  if (iShape.x > 13.5) {
    // one tile of a marked area: zw is the middle of the whole
    vPoint = local + (iPosition.xy - iShape.zw) * 16.;
    vShape = vec4(iShape.x - ${AREA_TILE}., 1., 1.4, .12);
  }
  vHalfSize = iHalfSize;
  vColor = iColor / 255.;
  vColor.a *= smoothstep(.05, .7, clip.y);
  vParams = iParams;
  float depth = (iPosition.y + iPosition.z) * 16.
    + (iShape.y > .5 ? local.y : (iShape.y < -.5 ? 0. : -local.y))
    + vShape.z;
  gl_Position = project(center.x + local.x, center.y + local.y, depth);
}
`,
  effectFragment: `${COMMON}
${SHAPE_CONSTANTS}
in vec2 vPoint;
flat in vec4 vColor;
flat in vec4 vParams;
flat in vec4 vShape;
flat in vec2 vHalfSize;
uniform float uTime;
out vec4 oColor;

float angleDifference(float angle, float base) {
  return mod(angle - base + 3.14159265, 6.2831853) - 3.14159265;
}

void main() {
  int shape = int(vShape.x);
  vec2 point = floor(vPoint) + .5;
  float additive = vShape.w;
  vec4 color = vColor;
  float dither = bayer(ivec2(gl_FragCoord.xy));

  if (shape == SHAPE_DOT) {
    // filled square, the colour as it is
  } else if (shape == SHAPE_GLOW) {
    float fromCenter = length(point / vHalfSize);
    if (fromCenter >= 1.) discard;
    float strength = (1. - fromCenter);
    strength = strength * strength;
    strength = floor(strength * 7. + dither) / 7.;
    color.a *= strength;
  } else if (shape == SHAPE_SLASH) {
    // vParams: head angle, sweep (signed), life 0..1, inner ratio
    float radius = length(point);
    float slashRadius = vHalfSize.x;
    float angle = atan(point.y, point.x);
    float sweep = vParams.y;
    float behindHead = angleDifference(vParams.x, angle) * sign(sweep);
    float tail = behindHead / abs(sweep);
    if (tail < 0. || tail > 1. || radius > slashRadius) discard;
    float width = (1. - vParams.w) * (1. - tail * tail) * (1. - vParams.z * .55);
    float outer = slashRadius * (1. - .05 * tail);
    float inner = slashRadius * (1. - width);
    if (radius < inner || radius > outer) discard;
    float across = (radius - inner) / max(outer - inner, .01);
    // the tail frays into strokes along the cut, not into a screen of dots
    float fade = 1. - tail * .9 - vParams.z * 1.1;
    float stroke = hash(vec2(floor(radius * .6), floor(slashRadius) + 3.));
    if (fade < stroke * .8 - .06 + (dither - .5) * .1) discard;
    float core = step(.40 + tail * .35, across);
    color.rgb = mix(color.rgb * (1.05 - .55 * tail), vec3(1.95, 2.05, 2.05), core * step(tail, .86));
    if (across < .17) color.rgb = vec3(.07, .06, .20);
  } else if (shape == SHAPE_RING) {
    // vParams: radius, thickness (minus: with a rough edge), dashes (minus: half width of the gap), angle
    float radius = length(point);
    float ringRadius = vParams.x;
    float thickness = abs(vParams.y);
    if (vParams.y < 0.) {
      vec2 along = point / radius * ringRadius;
      ringRadius -= valueNoise(along * .22 + 50.) * 3.;
      thickness *= .4 + 1.1 * valueNoise(along * .13 + 90.);
    }
    if (radius > ringRadius || radius < ringRadius - thickness) discard;
    if (vParams.z > 0.) {
      float angle = atan(point.y, point.x);
      if (fract((angle / 6.2831853 + vParams.w) * vParams.z) > .5) discard;
    } else if (vParams.z < 0. && abs(angleDifference(atan(point.y, point.x), vParams.w)) < -vParams.z) discard;
  } else if (shape == SHAPE_SWEEP) {
    // the wind of a swing. vParams: head angle, sweep (signed, 2 pi: all round),
    // whole part: how many strokes 0..9 (10 more: the end of the reach is a sharp line), fraction: how far it has faded, radius
    float radius = length(point);
    float sweepRadius = vParams.w;
    float behindHead = mod((vParams.x - atan(point.y, point.x)) * sign(vParams.y), 6.2831853);
    if (radius > sweepRadius || behindHead > abs(vParams.y)) discard;
    float outward = radius / sweepRadius;
    float faded = fract(vParams.z);
    float tail = behindHead / abs(vParams.y);
    float row = floor(radius * .5);
    float edge = vParams.z < 10. ? 0. : step(sweepRadius - 1.6, radius);
    float strokes = mod(floor(vParams.z), 10.) * .1 * smoothstep(.2, .9, outward);
    // a stroke breaks off here and there along its way
    float piece = floor(behindHead * (2.2 + hash(vec2(row, 5.))) + hash(vec2(row, 7.)) * 4.);
    if (edge < .5 && hash(vec2(row, piece + 3.)) > strokes) discard;
    float strokeLength = edge > .5 ? .25 : .5 + .9 * hash(vec2(row, 8.));
    float strength = 1. - tail * strokeLength - faded * 1.15;
    if (strength < .12 + (dither - .5) * .16) discard;
    color.rgb = mix(color.rgb, vec3(1.25, 1.22, 1.26), edge * strength);
    color.a *= edge > .5 ? .5 + .5 * strength : (.25 + .5 * outward) * min(1., strength * 1.4);
  } else if (shape == SHAPE_SHOCK) {
    // a heavy blow runs through the ground. vParams: how far the front has run, cracks (0: none, else a seed),
    // whole part: how thick the front is, fraction: life, radius of the whole
    float radius = length(point);
    float reach = vParams.w;
    float life = fract(vParams.z);
    vec2 direction = point / max(radius, .01);
    float chunk = valueNoise(direction * 6. + 20. + vParams.y);
    float behind = vParams.x - valueNoise(direction * 13. + 5. + vParams.y) * 3.5 - radius;
    if (behind < 0.) discard;
    float faded = min(1., life * 2.6);
    float thickness = floor(vParams.z) * (.25 + 1.1 * chunk) * (1. - faded * .5);
    float sector = atan(point.y, point.x) / 6.2831853 * 9.;
    sector += (valueNoise(vec2(radius * .2, vParams.y * 9.)) - .5) * .55 + vParams.y;
    float crackLine = floor(sector);
    float aside = abs(fract(sector) - .5 - (hash(vec2(crackLine, vParams.y)) - .5) * .5) * .698 * radius;
    float crackEnd = reach * (.55 + .45 * hash(vec2(crackLine, 4. + vParams.y)));
    if (behind < thickness && faded < .25 + chunk * .75 + (dither - .5) * .1) {
      color.rgb = mix(color.rgb, vec3(1.2, 1.15, 1.12), step(behind, thickness * .4) * (1. - faded));
    } else if (vParams.y > 0. && radius < crackEnd && aside < 1.7 * (1. - radius / crackEnd) + .55) {
      color.rgb = vec3(.07, .05, .16);
      color.a *= .9 * (1. - life * life);
    } else {
      // the pressed air behind the front, and its shade
      if (behind > thickness + 3. + 12. * chunk || dither > .8 * (1. - faded)) discard;
      if (behind < thickness + 2.) color.rgb = vec3(.09, .07, .19);
      color.a *= .5;
    }
  } else if (shape == SHAPE_THRUST) {
    // the wind of a stab. vParams: angle, length, half width, whole part: how many strokes 0..9, fraction: how far it has faded
    float cosine = cos(vParams.x);
    float sine = sin(vParams.x);
    float along = (point.x * cosine + point.y * sine) / vParams.y;
    float side = -point.x * sine + point.y * cosine;
    float middle = 1. - abs(side) / vParams.z;
    float strokes = floor(vParams.w);
    if (along < fract(vParams.w) * 1.1 - .1 + (dither - .5) * .2 || along > .9 + .1 * middle || middle < 0.) discard;
    float row = floor(side);
    if (abs(side) < .8 + strokes * .22) {
      if (along < .25 * hash(vec2(row, 6.))) discard;
      color.rgb = mix(color.rgb, vec3(1.35, 1.32, 1.34), smoothstep(.2, .6, along));
    } else {
      // loose strokes at both sides
      float start = .15 + .6 * hash(vec2(row, 6.));
      if (hash(vec2(row, 2.)) > .3 + strokes * .08 || along < start || along > start + .4) discard;
      color.a *= .75;
    }
    color.a *= .4 + .6 * along;
  } else if (shape == SHAPE_LINE) {
    // vParams: angle, length, half width, fill
    float cosine = cos(vParams.x);
    float sine = sin(vParams.x);
    vec2 rotated = vec2(point.x * cosine + point.y * sine, -point.x * sine + point.y * cosine);
    if (rotated.x < 0. || rotated.x > vParams.y || abs(rotated.y) > vParams.z) discard;
    float edge = step(vParams.z - 1.2, abs(rotated.y));
    float fill = step(rotated.x, vParams.y * vParams.w);
    int hatch = int(rotated.x - uTime * 30. + 4000.) & 7;
    if (edge < .5 && fill < .5 && hatch > 1) color.rgb = vec3(.16, .02, .14);
    color.a *= edge > .5 ? 1. : fill > .5 ? .62 : (hatch < 2 ? .55 : .42);
  } else if (shape == SHAPE_BEAM) {
    // light shaft. vParams: slant
    vec2 unit = point / vHalfSize;
    unit.x = (unit.x - vParams.x * unit.y) / (1. - abs(vParams.x));
    if (abs(unit.x) > 1.) discard;
    float strength = min(1., (1. - abs(unit.x)) * 2.4) * (.55 - .45 * unit.y);
    strength *= .8 + .2 * sin((point.x - vParams.x * point.y * vHalfSize.x / vHalfSize.y) * .55 + uTime * .5);
    strength = floor(strength * 6. + dither) / 6.;
    color.a *= max(strength, 0.);
  } else if (shape == SHAPE_PUFF) {
    // vParams: seed x, seed y, size, opacity
    vec2 unit = point / vHalfSize;
    float fromCenter = length(unit);
    float roughness = valueNoise(point * .16 + vParams.xy);
    if (fromCenter + roughness * .55 > vParams.z) discard;
    color.a *= vParams.w;
    if (fromCenter + roughness * .55 > vParams.z - .16) color.rgb *= .86;
  } else if (shape == SHAPE_WATERFALL) {
    // vParams: scroll seed, how many pixels at the top still lie in the dark of the hole it comes from
    float streaks = valueNoise(vec2(floor(point.x) * .31 + vParams.x, point.y * .035 - uTime * 2.2));
    float foam = valueNoise(vec2(floor(point.x) * .7 + vParams.x + 9., point.y * .08 - uTime * 3.6));
    float strength = .42 + .3 * step(.55, streaks);
    if (foam > .68) {
      color.rgb = vec3(.86, 1., 1.);
      strength = .9;
    }
    if (abs(point.x) > vHalfSize.x - 1.5 - 2. * streaks) strength *= .4;
    float fromTop = point.y + vHalfSize.y;
    if (fromTop < vParams.y) color.rgb *= .25 + .75 * floor(fromTop / vParams.y * 4. + dither) / 4.;
    color.a *= strength;
  } else if (shape == SHAPE_STAR) {
    // spark. vParams: sharpness
    float fromCenter = min(abs(point.x) * vParams.x + abs(point.y), abs(point.x) + abs(point.y) * vParams.x);
    if (fromCenter > vHalfSize.x) discard;
    color.rgb = mix(vec3(1.), color.rgb, smoothstep(.0, vHalfSize.x, fromCenter * 1.2));
  } else if (shape == SHAPE_FOG) {
    // fog wall
    vec2 unit = point / vHalfSize;
    float swing = sin(uTime * .7 + point.y * .09) * 1.6;
    float haze = valueNoise(vec2((point.x + swing) * .13, point.y * .045 + uTime * .55)) * .55
      + valueNoise(vec2((point.x - swing) * .3 + 7., point.y * .09 + uTime * 1.1)) * .45;

    float side = 1. - smoothstep(.45, 1., abs(unit.x) + (haze - .5) * .35);
    float top = smoothstep(-1., -.15, unit.y + (haze - .5) * .7);
    float core = 1. - smoothstep(.0, .9, abs(unit.x));
    float strength = side * top * (.45 + .75 * smoothstep(.3, .8, haze) + .25 * core);
    strength = floor(clamp(strength, 0., 1.) * 7. + dither) / 7.;

    color.rgb = mix(vec3(.86, .50, .62), color.rgb, clamp(core * .7 + haze * .6, 0., 1.));
    color.a *= strength;
  }

  if (color.a < .01) discard;
  oColor = vec4(color.rgb * color.a, color.a * (1. - additive));
}
`,
  // ------------------------------------------------------------------ bloom
  brightFragment: `${COMMON}
uniform sampler2D uPicture, uSurfaceColor;
out vec4 oColor;

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.xy) * 2;
  vec3 sum = vec3(0.);
  for (int j = 0; j < 2; j++) {
    for (int i = 0; i < 2; i++) {
      ivec2 texel = pixel + ivec2(i, j);
      vec3 color = texelFetch(uPicture, texel, 0).rgb;
      float emission = texelFetch(uSurfaceColor, texel, 0).a;
      float brightest = max(color.r, max(color.g, color.b));
      sum += color * max(smoothstep(1.3, 2.2, brightest), emission * .55);
    }
  }
  oColor = vec4(sum * .25, 1.);
}
`,
  blurFragment: `${COMMON}
uniform sampler2D uPicture;
uniform vec2 uBlurStep, uTexelSize;
uniform vec2 uMaxPoint;
out vec4 oColor;

void main() {
  vec2 point = gl_FragCoord.xy * uTexelSize;
  vec3 sum = vec3(0.);
  float weights[5] = float[5](.227, .194, .121, .054, .016);
  for (int i = -4; i <= 4; i++) {
    sum += texture(uPicture, min(point + uBlurStep * float(i), uMaxPoint)).rgb * weights[abs(i)];
  }
  oColor = vec4(sum, 1.);
}
`,
  shrinkFragment: `${COMMON}
uniform sampler2D uPicture;
uniform vec2 uTexelSize, uMaxPoint;
out vec4 oColor;

void main() {
  oColor = texture(uPicture, min(gl_FragCoord.xy * uTexelSize, uMaxPoint));
}
`,
  // ------------------------------------------------------------------ final
  finalFragment: `${COMMON}
uniform sampler2D uPicture, uBloomHalf, uBloomQuarter, uBloomEighth;
uniform vec2 uOutputSize, uViewSize, uFullSize;
uniform float uBloomStrength, uDesaturation, uVignette, uFade, uAberration, uGradeStrength, uWhite, uBrightness;
uniform vec3 uGradeTop, uGradeBottom, uShadowTint, uHighlightTint, uFlashColor, uFadeColor;
uniform float uFlashStrength, uDeathFade;
out vec4 oColor;

vec3 texelAt(ivec2 texel) {
  return texelFetch(uPicture, clamp(texel, ivec2(0), ivec2(uViewSize) - 1), 0).rgb;
}

vec3 sampleAt(vec2 point) {
  float scale = uOutputSize.x / uViewSize.x;
  vec2 base = floor(point);
  vec2 part = point - base;
  ivec2 texel = ivec2(base);
  vec2 blend = clamp((part - 1.) * scale + 1., 0., 1.) * .5 + clamp(part * scale, 0., 1.) * .5 - .5;
  vec3 color = texelAt(texel);
  if (blend.x > .001) color = mix(color, texelAt(texel + ivec2(1, 0)), blend.x);
  else if (blend.x < -.001) color = mix(color, texelAt(texel - ivec2(1, 0)), -blend.x);
  vec3 nextRow = color;
  if (abs(blend.y) > .001) {
    int rowStep = blend.y > 0. ? 1 : -1;
    nextRow = texelAt(texel + ivec2(0, rowStep));
    if (blend.x > .001) nextRow = mix(nextRow, texelAt(texel + ivec2(1, rowStep)), blend.x);
    else if (blend.x < -.001) nextRow = mix(nextRow, texelAt(texel + ivec2(-1, rowStep)), -blend.x);
    color = mix(color, nextRow, abs(blend.y));
  }
  // the picture may fill only a part of its texture. What lies beyond is from another time, and must not shine in at the edge
  vec2 bloomPoint = vec2(texel) + .5;
  color += (
    texture(uBloomHalf, min(bloomPoint, uViewSize - 1.) / uFullSize).rgb * .55
      + texture(uBloomQuarter, min(bloomPoint, uViewSize - 2.) / uFullSize).rgb * .5
      + texture(uBloomEighth, min(bloomPoint, uViewSize - 4.) / uFullSize).rgb * .45
  )
    * uBloomStrength;
  return color;
}

void main() {
  vec2 screenPoint = gl_FragCoord.xy / uOutputSize;
  vec2 point = screenPoint * uViewSize;
  vec3 color = sampleAt(point);
  if (uAberration > .01) {
    vec2 shift = (screenPoint - .5) * uAberration * 6.;
    color.r = sampleAt(point + shift).r;
    color.b = sampleAt(point - shift).b;
  }

  float brightest = max(color.r, max(color.g, color.b));
  color = mix(
    color,
    color / brightest * (1. - exp(-brightest * 1.18)),
    smoothstep(.55, 1.05, brightest) * step(.001, brightest)
  );
  float luminance = dot(color, vec3(.3, .55, .15));

  color += uShadowTint * (1. - smoothstep(0., .5, luminance)) * .5;
  color *= mix(vec3(1.), uHighlightTint, smoothstep(.3, .9, luminance));
  vec3 grade = mix(uGradeBottom, uGradeTop, screenPoint.y);
  vec3 overlay = mix(2. * color * grade, 1. - 2. * (1. - color) * (1. - grade), step(.5, color));
  color = mix(color, overlay, uGradeStrength);

  float fromMiddle = length((screenPoint - .5) * vec2(1.05, 1.)) * 1.35;
  color *= max(0., 1. - uVignette * smoothstep(.45 - .35 * uDeathFade, 1.05 - .25 * uDeathFade, fromMiddle));
  luminance = dot(color, vec3(.3, .55, .15));
  // when the lamplighter falls only fire keeps its colour
  float saturation = 1. - color.b / max(color.r, .01);
  float amber = uDeathFade
    * max(
      smoothstep(.5, .6, color.g / max(color.r, .01))
        * smoothstep(.36, .5, saturation)
        * smoothstep(.2, .35, color.r),
      smoothstep(.74, .86, color.r) * smoothstep(.06, .16, saturation)
    );
  color = mix(
    color,
    vec3(luminance) * vec3(.9, .88, 1.05) * (1. - .30 * uDeathFade),
    uDesaturation * (1. - amber)
  );
  color = pow(max(color, 0.), vec3(1. / uBrightness));
  color = mix(color, uFlashColor, uFlashStrength);
  color = mix(color, vec3(1.), uWhite);
  color = mix(color, uFadeColor, uFade);
  oColor = vec4(color, 1.);
}
`,
};
