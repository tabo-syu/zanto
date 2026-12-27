// 自動で作ったファイル。直接書き換えず、src/ を直して npm run build で作り直す
"use strict";
var Z = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    AMB: () => AMB,
    Atlas: () => Atlas,
    Audio: () => Audio,
    CPix: () => CPix,
    CYA: () => CYA,
    DT: () => DT,
    EPILOGUE: () => EPILOGUE,
    FAR_AWAY: () => FAR_AWAY,
    FOE_ATTACKS: () => FOE_ATTACKS,
    FOE_KINDS: () => FOE_KINDS,
    FOE_STATS: () => FOE_STATS,
    FOLK: () => FOLK,
    Foe: () => Foe,
    GRAVITY: () => GRAVITY,
    GRID: () => GRID,
    Geometry: () => Geometry,
    Gfx: () => Gfx,
    ICON: () => ICON,
    IPAL: () => PAL,
    ITEM: () => ITEM,
    In: () => In,
    L: () => L,
    MAG: () => MAG,
    MATS: () => MATS,
    MEMS: () => MEMS,
    NECK_JOINTS: () => NECK_JOINTS,
    OPTIONS_KEY: () => OPTIONS_KEY,
    OUTC: () => OUT,
    OVER: () => OVER,
    PLACES: () => PLACES,
    PLAYER_CONFIG: () => PLAYER_CONFIG,
    PROPDEF: () => DEF,
    PUP: () => PUP,
    Pix: () => Pix,
    Player: () => Player,
    Quads: () => Quads,
    RAMPS: () => RAMPS,
    Random: () => Random,
    Rig: () => Rig,
    SAVE_KEY: () => SAVE_KEY,
    SH: () => SH,
    Stage: () => Stage,
    TAU: () => TAU,
    TPix: () => TPix,
    UI: () => UI,
    ZONE_NAMES: () => ZONE_NAMES,
    act: () => act,
    addEffect: () => addEffect,
    addParticle: () => addParticle,
    addRing: () => addRing,
    addSolid: () => addSolid,
    addSpan: () => addSpan,
    angleDifference: () => angleDifference,
    applyFlags: () => applyFlags,
    approach: () => approach,
    area: () => area,
    arriveHome: () => arriveHome,
    bag: () => bag,
    ball: () => ball,
    between: () => between,
    boot: () => boot2,
    box: () => box,
    breakPropsAround: () => breakPropsAround,
    breakWallsAround: () => breakWallsAround,
    buildMaterials: () => buildMaterials,
    buildMesh: () => buildMesh,
    buildProps: () => buildProps,
    burstParticles: () => burstParticles,
    camera: () => camera,
    canSee: () => canSee,
    clamp: () => clamp,
    clamp01: () => clamp01,
    clearNotices: () => clearNotices,
    col: () => col,
    context: () => context,
    controls: () => controls,
    countMemories: () => countMemories,
    countStaminaActions: () => countStaminaActions,
    crack: () => crack,
    damp: () => damp,
    darkenForMemory: () => darkenForMemory,
    dead: () => dead,
    deepWaterAt: () => deepWaterAt,
    deflectShot: () => deflectShot,
    directionToPlayer: () => directionToPlayer,
    drawFoe: () => drawFoe,
    drawFrame: () => drawFrame,
    drawMemories: () => drawMemories,
    drawParts: () => drawParts,
    drawUi: () => drawUi,
    drawn: () => drawn,
    easeIn: () => easeIn,
    easeInOut: () => easeInOut,
    easeOut: () => easeOut,
    envNow: () => envNow,
    explode: () => explode,
    faceQuad: () => faceQuad,
    fallDamage: () => fallDamage,
    findLadderFoot: () => findLadderFoot,
    findLadderTop: () => findLadderTop,
    finishEndingPicture: () => finishEndingPicture,
    fixedLights: () => fixedLights,
    found: () => found,
    freezeTime: () => freezeTime,
    gainSparks: () => gainSparks,
    game: () => game,
    gearAt: () => gearAt,
    glow: () => glow,
    glowAt: () => glowAt,
    glyphs: () => glyphs,
    ground: () => ground,
    groundAt: () => groundAt,
    half: () => half,
    hash: () => hash,
    hit: () => hit,
    iconOf: () => iconOf,
    igniteAt: () => igniteAt,
    inBox: () => inBox,
    inView: () => inView,
    isBoss: () => isBoss,
    isFirstTime: () => isFirstTime,
    isFolk: () => isFolk,
    isHiddenByMist: () => isHiddenByMist,
    isInMist: () => isInMist,
    isInMud: () => isInMud,
    keyName: () => keyName,
    launchFlame: () => launchFlame,
    leaveRest: () => leaveRest,
    legs: () => legs2,
    lerp: () => lerp,
    lerpAngle: () => lerpAngle,
    levelUp: () => levelUp,
    levelUpCost: () => levelUpCost,
    light: () => light,
    line3: () => line3,
    low: () => low,
    makeFoe: () => makeFoe,
    makeLevel: () => makeLevel,
    markTerrainChanged: () => markTerrainChanged,
    memCell: () => memCell,
    memKind: () => memKind,
    memOf: () => memOf,
    memPose: () => memPose,
    memo: () => memo,
    menu: () => menu,
    messages: () => messages,
    mixEnv: () => mixEnv,
    mixHex: () => mixHex,
    moveBody: () => moveBody,
    moveTitleCamera: () => moveTitleCamera,
    mushroomAhead: () => mushroomAhead,
    mushroomAt: () => mushroomAt,
    navigateMenu: () => navigateMenu,
    nextLoopSave: () => nextLoopSave,
    occluded: () => occluded,
    openFoundItem: () => openFoundItem,
    openRest: () => openRest,
    openScreen: () => openScreen,
    openShortcut: () => openShortcut,
    openWall: () => openWall,
    own: () => own,
    panel: () => panel,
    partOf: () => partOf,
    pause: () => pause2,
    pic: () => pic,
    placeOf: () => placeOf,
    placeWindow: () => placeWindow,
    playSequence: () => playSequence,
    prompt: () => prompt,
    puLantern: () => lantern2,
    pullToLadder: () => pullToLadder,
    pushCamera: () => pushCamera,
    px: () => px,
    random: () => random,
    recordDeath: () => recordDeath,
    rect: () => rect,
    regionClip: () => regionClip,
    rememberPositions: () => rememberPositions,
    resetState: () => resetState,
    resizeUi: () => resizeUi,
    resizeView: () => resizeView,
    respawn: () => respawn,
    rest: () => rest,
    restAtLamp: () => restAtLamp,
    rgb: () => rgb,
    robe: () => robe,
    rowH: () => rowH,
    runAfter: () => runAfter,
    saveGame: () => saveGame,
    setPathBlocked: () => setPathBlocked,
    setUpBoss: () => setUpBoss,
    setUpGame: () => setUpGame,
    setUpUi: () => setUpUi,
    setUpView: () => setUpView,
    setUpViewInSteps: () => setUpViewInSteps,
    settings: () => settings,
    shakeScreen: () => shakeScreen,
    shootableObjects: () => shootableObjects,
    shotHitsObject: () => shotHitsObject,
    showGain: () => showGain,
    showLevel: () => showLevel,
    showMessage: () => showMessage,
    showNotice: () => showNotice,
    skyAt: () => skyAt,
    smoothstep: () => smoothstep,
    sortLights: () => sortLights,
    spawnFoes: () => spawnFoes,
    splitHouse: () => splitHouse,
    spr: () => spr,
    start: () => start,
    startBossFight: () => startBossFight,
    startEnding: () => startEnding,
    startGoingHome: () => startGoingHome,
    steel: () => steel,
    stepBossFight: () => stepBossFight,
    stepEnding: () => stepEnding,
    stepExploration: () => stepExploration,
    stepFires: () => stepFires,
    stepFlames: () => stepFlames,
    stepFoes: () => stepFoes,
    stepFx: () => stepFx,
    stepGame: () => stepGame,
    stepHeads: () => stepHeads,
    stepItem: () => stepItem,
    stepLost: () => stepLost,
    stepMemo: () => stepMemo,
    stepObjects: () => stepObjects,
    stepParticles: () => stepParticles,
    stepPlank: () => stepPlank,
    stepPost: () => stepPost,
    stepSequence: () => stepSequence,
    stepShots: () => stepShots,
    stepTitleScene: () => stepTitleScene,
    stepTowerPan: () => stepTowerPan,
    stepsToPlayer: () => stepsToPlayer,
    store: () => store,
    strikeObjects: () => strikeObjects,
    sunbeams: () => sunbeams,
    surfaceUnder: () => surfaceUnder,
    tapUi: () => tapUi,
    text: () => text,
    tint: () => tint,
    toScreen: () => toScreen,
    topQuad: () => topQuad,
    unstop: () => unstop,
    updateBelongings: () => updateBelongings,
    updatePathsToPlayer: () => updatePathsToPlayer,
    updateRegion: () => updateRegion,
    useDoor: () => useDoor,
    useLadder: () => useLadder,
    useLamp: () => useLamp,
    useLever: () => useLever,
    useMimic: () => useMimic,
    usePost: () => usePost,
    useValve: () => useValve,
    view: () => view,
    vnoise: () => vnoise,
    voro: () => voro,
    wadingDepth: () => wadingDepth,
    wearMask: () => wearMask,
    whyCannotGoHome: () => whyCannotGoHome,
    width: () => width,
    world: () => world,
    zoneOf: () => zoneOf
  });

  // src/math/numbers.ts
  var TAU = Math.PI * 2;
  var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  var lerp = (a, b, t) => a + (b - a) * t;
  var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  var smoothstep = (a, b, v) => {
    const t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  var damp = (cur, target, rate, dt) => lerp(cur, target, 1 - Math.exp(-rate * dt));
  var angleDifference = (a, b) => {
    let d = (b - a) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  };
  var lerpAngle = (a, b, t) => a + angleDifference(a, b) * t;
  var approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
  var easeOut = (t) => 1 - (1 - t) * (1 - t);
  var easeIn = (t) => t * t;
  var easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);

  // src/math/random.ts
  var hash = (x, y = 0, s = 0) => {
    let h = (x | 0) * 374761393 + (y | 0) * 668265263 + (s | 0) * 1274126177;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  var Random = class {
    state;
    constructor(seed = 1) {
      this.state = seed >>> 0;
    }
    next() {
      let t = this.state += 1831565813;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      this.state = this.state >>> 0;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    between(a, b) {
      return a + (b - a) * this.next();
    }
    integer(a, b) {
      return Math.floor(this.between(a, b + 1));
    }
    pick(a) {
      return a[Math.floor(this.next() * a.length)];
    }
    chance(p) {
      return this.next() < p;
    }
  };

  // src/stage/geometry.ts
  var FAR_AWAY = 1e6;
  var Geometry = class {
    width;
    height;
    columns;
    regions;
    regionByName;
    emptyColumn;
    roomWalls;
    constructor(W, H) {
      this.width = W;
      this.height = H;
      this.columns = Array.from({ length: W * H }, () => []);
      this.regions = [];
      this.regionByName = {};
      this.emptyColumn = [];
      this.roomWalls = /* @__PURE__ */ new Map();
    }
    columnAt(x, y) {
      return x < 0 || y < 0 || x >= this.width || y >= this.height ? this.emptyColumn : this.columns[y * this.width + x];
    }
    each(x0, y0, x1, y1, f) {
      for (let y = Math.max(0, y0); y <= Math.min(this.height - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(this.width - 1, x1); x++)
          f(x, y, this.columns[y * this.width + x], y * this.width + x);
    }
    // ---- constructive ops
    subtract(c, a, b, fm, ff) {
      for (let i = c.length - 1; i >= 0; i--) {
        const s = c[i], hi = s.top + Math.max(0, s.slopeX) + Math.max(0, s.slopeY);
        if (s.bottom >= b - 1e-6 || hi <= a + 1e-6) continue;
        c.splice(i, 1);
        if (s.bottom < a - 1e-6)
          c.push({
            bottom: s.bottom,
            top: a,
            slopeX: 0,
            slopeY: 0,
            topTile: fm ?? s.topTile,
            sideTile: ff ?? s.sideTile
          });
        if (hi > b + 1e-6) c.push({ ...s, bottom: b });
      }
    }
    sort(c) {
      c.sort((p, q) => p.bottom - q.bottom);
    }
    box(x0, y0, x1, y1, a, b, m, f) {
      this.each(x0, y0, x1, y1, (x, y, c) => {
        this.subtract(c, a, b);
        c.push({ bottom: a, top: b, slopeX: 0, slopeY: 0, topTile: m, sideTile: f });
        this.sort(c);
      });
      return this;
    }
    solid(x0, y0, x1, y1, top, m, f, base = -34) {
      return this.box(x0, y0, x1, y1, base, top, m, f);
    }
    clear(x0, y0, x1, y1) {
      this.each(x0, y0, x1, y1, (x, y, c) => {
        c.length = 0;
      });
      return this;
    }
    carve(x0, y0, x1, y1, a, b, fm, ff) {
      this.each(x0, y0, x1, y1, (x, y, c) => {
        this.subtract(c, a, b, fm, ff);
        this.sort(c);
      });
      return this;
    }
    paint(x0, y0, x1, y1, z, m, f) {
      this.each(x0, y0, x1, y1, (x, y, c) => {
        for (const s of c)
          if (Math.abs(s.top - z) < 0.51) {
            if (m) s.topTile = m;
            if (f) s.sideTile = f;
          }
      });
      return this;
    }
    // slope rising towards dir from z0 (near edge) to z1 (far edge)
    ramp(x0, y0, x1, y1, z0, z1, dir, m, f, base = -34, thick = 0) {
      if (m === "slab" || m === "street") m = dir === "n" || dir === "s" ? "steps" : "stepsx";
      const L2 = dir === "e" || dir === "w" ? x1 - x0 + 1 : y1 - y0 + 1, g = (z1 - z0) / L2;
      this.each(x0, y0, x1, y1, (x, y, c) => {
        let b = 0, gx = 0, gy = 0;
        if (dir === "e") {
          b = z0 + (x - x0) * g;
          gx = g;
        }
        if (dir === "w") {
          b = z1 - (x - x0) * g;
          gx = -g;
        }
        if (dir === "s") {
          b = z0 + (y - y0) * g;
          gy = g;
        }
        if (dir === "n") {
          b = z1 - (y - y0) * g;
          gy = -g;
        }
        const lo = Math.min(b, b + gx, b + gy), hi = Math.max(b, b + gx, b + gy);
        const a = thick ? lo - thick : base;
        this.subtract(c, a, hi);
        c.push({ bottom: a, top: b, slopeX: gx, slopeY: gy, topTile: m, sideTile: f });
        this.sort(c);
      });
      return this;
    }
    // ---- interiors (cut-away regions)
    region(name, o = {}) {
      const r = { id: this.regions.length + 1, name, cells: /* @__PURE__ */ new Map(), extra: [], dark: 1, ...o };
      this.regions.push(r);
      this.regionByName[name] = r;
      return r;
    }
    room(name, x0, y0, x1, y1, zf, zc, fm, ff) {
      this.carve(x0, y0, x1, y1, zf, zc, fm);
      if (ff)
        this.each(x0, y0, x1, y1, (x, y, c, i) => {
          if (!this.roomWalls.has(i)) this.roomWalls.set(i, []);
          this.roomWalls.get(i).push({ bottom: zf, top: zc, sideTile: ff });
        });
      this.addCells(name, x0, y0, x1, y1, zc, zf);
      return this;
    }
    addCells(name, x0, y0, x1, y1, zc, zlo = -FAR_AWAY) {
      const r = this.regionByName[name];
      this.each(x0, y0, x1, y1, (x, y, c, i) => r.cells.set(i, { ceiling: zc, bottom: zlo, floor: 0 }));
      return this;
    }
    // ---- queries (all in tile units, continuous)
    surfaceAt(s, fx, fy) {
      return s.top + s.slopeX * fx + s.slopeY * fy;
    }
    ground(x, y, z, step4 = 0.42) {
      const tx = Math.floor(x), ty = Math.floor(y), c = this.columnAt(tx, ty), fx = x - tx, fy = y - ty;
      let best = -FAR_AWAY, sp = null;
      for (const s of c) {
        if (s.ghost) continue;
        const t = s.top + s.slopeX * fx + s.slopeY * fy;
        if (t <= z + step4 && t > best) {
          best = t;
          sp = s;
        }
      }
      this.lastSpan = sp;
      return best;
    }
    ceiling(x, y, z) {
      const c = this.columnAt(Math.floor(x), Math.floor(y));
      let best = FAR_AWAY;
      for (const s of c) if (!s.ghost && s.bottom >= z - 0.05 && s.bottom < best) best = s.bottom;
      return best;
    }
    isSolid(x, y, lo, hi) {
      const tx = Math.floor(x), ty = Math.floor(y), c = this.columnAt(tx, ty), fx = x - tx, fy = y - ty;
      for (const s of c) if (!s.ghost && s.bottom < hi && s.top + s.slopeX * fx + s.slopeY * fy > lo) return true;
      return false;
    }
    hasLineOfSight(ax, ay, az, bx, by, bz, stepLen = 0.3) {
      const d = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(d / stepLen);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const z = az + (bz - az) * t;
        if (this.isSolid(ax + (bx - ax) * t, ay + (by - ay) * t, z - 0.02, z + 0.02)) return false;
      }
      return true;
    }
    // push a vertical cylinder out of walls. returns true if touched
    collide(e, step4 = 0.42) {
      let hit2 = false;
      const r = e.radius;
      for (let pass = 0; pass < 3; pass++) {
        let moved = false;
        const x0 = Math.floor(e.x - r), x1 = Math.floor(e.x + r), y0 = Math.floor(e.y - r), y1 = Math.floor(e.y + r);
        let bd = 0, bx = 0, by = 0;
        for (let ty = y0; ty <= y1; ty++)
          for (let tx = x0; tx <= x1; tx++) {
            const nx = clamp(e.x, tx, tx + 1), ny = clamp(e.y, ty, ty + 1);
            const dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy;
            if (d2 >= r * r) continue;
            const c = this.columnAt(tx, ty);
            let block = false;
            for (const s of c) {
              if (s.ghost) continue;
              const t = s.top + s.slopeX * (nx - tx) + s.slopeY * (ny - ty);
              if (s.bottom < e.z + e.height && t > e.z + step4) {
                block = true;
                break;
              }
            }
            if (!block) continue;
            if (d2 > 1e-9) {
              const d = Math.sqrt(d2), p = r - d;
              if (p > bd) {
                bd = p;
                bx = dx / d * p;
                by = dy / d * p;
              }
            } else {
              const o = [
                [tx - r - e.x, 0],
                [tx + 1 + r - e.x, 0],
                [0, ty - r - e.y],
                [0, ty + 1 + r - e.y]
              ];
              let m = null, ml = 9;
              for (const v of o) {
                const l = Math.abs(v[0] + v[1]);
                const px2 = e.x + v[0], py = e.y + v[1];
                if (l < ml && !this.isSolid(px2, py, e.z + step4, e.z + e.height)) {
                  ml = l;
                  m = v;
                }
              }
              if (m) {
                bd = 9;
                bx = m[0];
                by = m[1];
              }
            }
          }
        if (bd > 0) {
          e.x += bx;
          e.y += by;
          moved = hit2 = true;
          e.pushX = bx;
          e.pushY = by;
        }
        if (!moved) break;
      }
      return hit2;
    }
    // ---- finishing: sky exposure, region floors
    finish() {
      const { width: W, height: H } = this;
      for (const r of this.regions)
        for (const [i, c] of r.cells) {
          let g = -FAR_AWAY, b = -FAR_AWAY;
          for (const s of this.columns[i]) {
            const t = this.surfaceAt(s, 0.5, 0.5);
            if (t < c.ceiling - 0.3 && t > g) g = t;
            if (t < c.ceiling - 0.3 && t > b && (s.bottom < -30 || s.bottom < b + 1.2)) b = t;
          }
          c.floor = g;
          c.groundFloor = b > -FAR_AWAY ? b : g;
        }
      this.highest = new Float32Array(W * H).fill(-FAR_AWAY);
      for (let i = 0; i < W * H; i++)
        for (const s of this.columns[i])
          if (!s.dynamic)
            this.highest[i] = Math.max(this.highest[i], s.top + Math.max(0, s.slopeX) + Math.max(0, s.slopeY));
    }
    sky(x, y, z) {
      let v = 0, w = 0;
      for (let j = -3; j <= 3; j++)
        for (let i = -3; i <= 3; i++) {
          const X = x + i, Y = y + j;
          if (X < 0 || Y < 0 || X >= this.width || Y >= this.height) continue;
          const k = 1 / (1 + i * i + j * j), d = this.highest[Y * this.width + X] - z;
          w += k;
          v += d < 0.6 ? k : k * clamp(1 - (d - 0.6) / (3 + Math.hypot(i, j) * 4), 0, 1) * (i || j ? 0.8 : 0);
        }
      return w ? clamp(v / w * 1.12, 0, 1) : 1;
    }
    regionAt(x, y, z) {
      const i = Math.floor(y) * this.width + Math.floor(x);
      let best = null, bz = FAR_AWAY;
      for (const r of this.regions) {
        const c = r.cells.get(i);
        if (c && z < c.ceiling + 0.3 && z > (r.deep ? c.bottom : Math.max(c.bottom, c.floor - 6)) - 1.2 && c.ceiling < bz) {
          bz = c.ceiling;
          best = r;
        }
      }
      return best;
    }
    // 切り口と部屋の床の境目に、ふちの線を引く向き
    cutEdges(W, H, out2, vis, cells) {
      const pil = new Uint8Array(W * H);
      for (const [i, c] of cells)
        if (this.columns[i].some((s) => !s.dynamic && !s.ghost && s.bottom < c.ceiling - 0.3 && s.top > c.ceiling - 0.05))
          pil[i] = 1;
      const on = (k) => vis[k] && !pil[k];
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          if (on(i)) continue;
          out2[i * 4 + 2] = (on(i - W) ? 1 : 0) | (on(i + 1) ? 2 : 0) | (on(i + W) ? 4 : 0) | (on(i - 1) ? 8 : 0) | (on(i - W - 1) ? 16 : 0) | (on(i - W + 1) ? 32 : 0) | (on(i + W + 1) ? 64 : 0) | (on(i + W - 1) ? 128 : 0);
        }
    }
    // 部屋の外の空き。部屋から空きをたどって 4 マスまで
    openAir(W, H, vis, seen2, cells, airAt, topAt) {
      let q = [];
      for (const [i, c] of cells) if (airAt(i, c.floor + 1)) q.push([i, c.floor + 1]);
      for (let n = 0; n < 4 && q.length; n++) {
        const nx = [];
        for (const [i, z] of q)
          for (const k of [i - 1, i + 1, i - W, i + W])
            if (k >= 0 && k < W * H && !vis[k] && !seen2[k] && airAt(k, z)) {
              seen2[k] = topAt(k, z) > z - 4.2 ? 2 : 1;
              nx.push([k, z]);
            }
        q = nx;
      }
    }
    // clip height + reveal per tile, RGBA8: R = clip z*4+128, G = reveal, B = edge mask of cut surface, A = light blocker height
    clipMap(r, flags) {
      const { width: W, height: H } = this, out2 = new Uint8Array(W * H * 4);
      const enc = (z) => clamp(Math.floor(z * 4 + 128 + 1e-3), 0, 255);
      if (!r) {
        for (let i = 0; i < W * H; i++) {
          out2[i * 4] = 255;
          out2[i * 4 + 1] = 249;
          out2[i * 4 + 3] = 255;
        }
        return out2;
      }
      const lim = new Float32Array(W * H).fill(FAR_AWAY), rev = new Float32Array(W * H), base = new Float32Array(W * H).fill(FAR_AWAY);
      const vis = new Uint8Array(W * H), zr = new Float32Array(W * H), seen2 = new Uint8Array(W * H), wall = new Uint8Array(W * H);
      let zmin = FAR_AWAY;
      const cells = r.pillars ? new Map(
        [...r.cells].filter(
          ([i, c]) => !this.columns[i].some(
            (s) => !s.dynamic && !s.ghost && s.bottom < c.floor + 0.5 && s.top > c.ceiling - 0.3
          )
        )
      ) : r.cells;
      for (const [i, c] of cells) {
        vis[i] = 1;
        zmin = Math.min(zmin, c.floor);
      }
      for (const [i, c] of cells) {
        const x = i % W, y = i / W | 0;
        for (let n = 1, N2 = Math.max(12, Math.ceil(c.ceiling - c.floor) + 1); n <= N2 && y + n < H; n++) {
          const k = i + n * W;
          if (!vis[k]) lim[k] = Math.min(lim[k], Math.max(c.floor, r.floor ?? -99) + n - 1 + 0.3);
        }
        for (let j = -4; j <= 4; j++)
          for (let q = -4; q <= 4; q++) {
            const X = x + q, Y = y + j;
            if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
            const k = Y * W + X;
            if (vis[k]) continue;
            const d = Math.max(Math.abs(q), Math.abs(j));
            const v = d <= 1 ? 1 : d === 2 ? 0.55 : d === 3 ? 0.22 : 0.06;
            if (v > rev[k]) {
              rev[k] = v;
              zr[k] = c.floor + 1;
            }
            if (d <= 2 || base[k] === FAR_AWAY) base[k] = Math.min(base[k], c.ceiling);
          }
      }
      const airAt = (k, z) => {
        for (const s of this.columns[k]) if (!s.ghost && !s.lift && s.bottom < z && s.top > z) return false;
        return true;
      }, topAt = (k, z) => {
        let t = -99;
        for (const s of this.columns[k]) if (!s.ghost && !s.lift && s.top <= z + 0.01 && s.top > t) t = s.top;
        return t;
      };
      {
        this.openAir(W, H, vis, seen2, cells, airAt, topAt);
      }
      for (let k = 0; k < W * H; k++)
        if (!vis[k] && rev[k] > 0 && seen2[k] !== 2) {
          if (airAt(k, zr[k])) rev[k] = 0;
          else {
            const t = Math.max(
              ...this.columns[k].filter((s) => !s.ghost && s.bottom < zr[k] && s.top > zr[k]).map((s) => s.top)
            );
            if (t < Math.min(lim[k], base[k]) - 0.3) rev[k] = 0;
            else wall[k] = 2;
          }
        }
      for (let i = 0; i < W * H; i++) {
        let clip, rv;
        if (vis[i]) {
          clip = r.cells.get(i).ceiling;
          rv = 1;
        } else {
          rv = rev[i];
          clip = Math.min(lim[i], rv > 0 ? base[i] : zmin);
        }
        out2[i * 4] = enc(clip);
        out2[i * 4 + 1] = Math.round(rv * 255);
        out2[i * 4 + 3] = vis[i] ? enc(r.solid || r.cells.get(i).solid ? r.cells.get(i).floor : r.cells.get(i).groundFloor) : seen2[i] === 2 ? enc(topAt(i, zr[i] || 0)) : 255;
      }
      for (const e of r.extra)
        if (!e.flag || flags[e.flag])
          this.each(e.minX, e.minY, e.maxX, e.maxY, (x, y, c, i) => {
            if (!vis[i]) {
              seen2[i] = 3;
              wall[i] = 0;
              out2[i * 4] = enc(e.clip ?? 31);
              out2[i * 4 + 1] = Math.round((e.reveal ?? 1) * 255);
              out2[i * 4 + 3] = enc(e.z ?? 0);
            }
          });
      this.cutEdges(W, H, out2, vis, cells);
      for (let i = 0; i < W * H; i++) {
        const f = i + W < W * H && (vis[i + W] || seen2[i + W] > 1) ? 1 : 0;
        out2[i * 4 + 1] = out2[i * 4 + 1] & 248 | f | wall[i] | (vis[i] && (r.solid || r.cells.get(i).solid) || seen2[i] === 2 ? 4 : 0);
      }
      return out2;
    }
    // ---- navigation: one node per standable surface
    buildNav(clear = 1.7) {
      const { width: W, height: H } = this;
      const N2 = [];
      const at = Array.from({ length: W * H }, () => null);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const c = this.columns[y * W + x];
          for (const s of c) {
            if (s.dynamic && !s.navigable) continue;
            if (s.ghost && !(s.dynamic && s.navigable) || s.noWalk)
              continue;
            const z = this.surfaceAt(s, 0.5, 0.5);
            let ok = true;
            for (const o of c)
              if (o !== s && !o.dynamic && !o.ghost && o.bottom < z + clear && this.surfaceAt(o, 0.5, 0.5) > z + 0.05) {
                ok = false;
                break;
              }
            if (!ok) continue;
            const n = { id: N2.length, x, y, z, span: s, neighbours: [-1, -1, -1, -1], blocked: 0 };
            N2.push(n);
            (at[y * W + x] ??= []).push(n);
          }
        }
      const D = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1]
      ];
      for (const n of N2)
        for (let d = 0; d < 4; d++) {
          const x = n.x + D[d][0], y = n.y + D[d][1];
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const l = at[y * W + x];
          if (!l) continue;
          const za = this.surfaceAt(n.span, 0.5 + D[d][0] * 0.5, 0.5 + D[d][1] * 0.5);
          for (const m of l) {
            const zb = this.surfaceAt(m.span, 0.5 - D[d][0] * 0.5, 0.5 - D[d][1] * 0.5);
            if (Math.abs(za - zb) <= 0.42) {
              n.neighbours[d] = m.id;
              break;
            }
          }
        }
      this.navNodes = N2;
      this.navNodesAt = at;
      this.directions = D;
      return N2;
    }
    nodeAt(x, y, z, tol = 1.2) {
      const tx = Math.floor(x), ty = Math.floor(y);
      if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return null;
      const l = this.navNodesAt[ty * this.width + tx];
      if (!l) return null;
      let b = null, bd = tol;
      for (const n of l) {
        const d = Math.abs(this.surfaceAt(n.span, x - tx, y - ty) - z);
        if (d < bd) {
          bd = d;
          b = n;
        }
      }
      return b;
    }
  };

  // src/stage/level_content.ts
  var PI = Math.PI;
  var S = PI / 2;
  var N = -PI / 2;
  var E = 0;
  var Wd = PI;
  var levelContent = (L2, k) => {
    const { g, floorD, wallD, prop: prop2, obj, foe, item, light: light2, AMB: AMB2, CYA: CYA2, BLU } = k;
    L2.spawn = { x: 21.5, y: 74.5, z: 0, dir: E };
    L2.lamp = { x: 74.5, y: 66.5, z: 0 };
    obj({ type: "lamp", id: "lamp", x: 74.5, y: 66.2, z: 0 });
    obj({ type: "ladder", id: "s1", x: 60, y: 62, bottomZ: 0, topZ: 5, rolled: 1, groove: "s1" });
    light2(60.5, 62.9, 3.5, 2.8, CYA2, 0.8);
    obj({ type: "gate", id: "great", minX: 72, maxX: 76, y: 61, bottomZ: 0, topZ: 5, kind: "great", flag: "s3" });
    obj({ type: "lever", id: "lv_great", x: 70.5, y: 58.4, z: 0, flag: "s3", actionLabel: "門を開ける" });
    obj({
      type: "lift",
      id: "s4",
      minX: 65,
      minY: 62,
      maxX: 67,
      maxY: 64,
      stops: [0.06, 18],
      z: 0.06,
      kind: "slab",
      flag: "s4"
    });
    obj({ type: "lever", id: "lv_lift", x: 69.6, y: 60.4, z: 18, flag: "s4", actionLabel: "昇降機を動かす" });
    obj({
      type: "lift",
      id: "well",
      minX: 81,
      minY: 65,
      maxX: 83,
      maxY: 67,
      stops: [-12, 0],
      z: -12,
      kind: "well",
      flag: "s2"
    });
    obj({
      type: "lid",
      id: "welllid",
      minX: 81,
      minY: 65,
      maxX: 83,
      maxY: 67,
      z: 0,
      thickness: 0.35,
      kind: "wood",
      flag: "s2"
    });
    obj({ type: "lever", id: "lv_well", x: 84.6, y: 63.4, z: -12, flag: "s2", actionLabel: "レバーを引く" });
    obj({
      type: "lid",
      id: "pool",
      minX: 26,
      minY: 60,
      maxX: 28,
      maxY: 65,
      z: 1.6,
      thickness: 0.3,
      kind: "stone",
      flag: "s5"
    });
    obj({ type: "lever", id: "lv_pool", x: 25.6, y: 67.6, z: -1.5, flag: "s5", actionLabel: "栓を抜く" });
    obj({
      type: "gate",
      id: "court",
      minX: 34,
      maxX: 35,
      y: 58,
      bottomZ: 2,
      topZ: 4.7,
      kind: "door",
      flag: "court",
      from: "n"
    });
    obj({
      type: "gate",
      id: "shrine",
      minX: 84,
      maxX: 85,
      y: 78,
      bottomZ: 0,
      topZ: 2.6,
      kind: "door",
      flag: "shrine",
      from: "n"
    });
    obj({ type: "ladder", id: "lG", x: 84, y: 76, bottomZ: -6, topZ: 0, hole: 2 });
    for (const [x0, y0, x1, y1] of [
      [62, 62, 88, 69],
      [62, 70, 86, 73],
      [62, 74, 81, 78],
      [62, 79, 86, 80]
    ])
      g.regionByName.shrine.extra.push({
        minX: x0,
        minY: y0,
        maxX: x1,
        maxY: y1,
        flag: "shrine",
        clip: 5.4,
        reveal: 1,
        z: 0
      });
    g.regionByName.fallcave.extra.push({ minX: 86, minY: 81, maxX: 102, maxY: 92, clip: -3.4, reveal: 1, z: -12 });
    obj({ type: "gate", id: "cell", minX: 80, maxX: 84, y: 50, bottomZ: 0, topZ: 5, kind: "bars", flag: "cell" });
    obj({ type: "lever", id: "lv_cell", x: 83.6, y: 55.2, z: 0, flag: "cell", actionLabel: "格子を開ける" });
    obj({ type: "valve", id: "valve", x: 95.5, y: 37.4, z: -9, flag: "drain", needs: "handle" });
    obj({ type: "ladder", id: "lA", x: 113, y: 88, bottomZ: -4, topZ: 2 });
    obj({ type: "ladder", id: "lB", x: 98, y: 90, bottomZ: -12, topZ: -4 });
    obj({ type: "ladder", id: "lF", x: 93, y: 81, bottomZ: -12, topZ: -6 });
    obj({ type: "ladder", id: "lC", x: 38, y: 76, bottomZ: -4, topZ: 0 });
    obj({ type: "ladder", id: "lE", x: 18, y: 78, bottomZ: -6, topZ: 0 });
    obj({ type: "gear", id: "g1", x: 73, y: 48.8, z: 6, radius: 2.7, spinSpeed: 0.85 });
    obj({ type: "gear", id: "g2", x: 76.9, y: 52.7, z: 6, radius: 2.7, spinSpeed: -0.85 });
    obj({
      type: "plank",
      id: "plank",
      minX: 87,
      maxX: 91,
      minY: 76,
      maxY: 78,
      z: 8,
      catchX: 92.4,
      catchY: 77.5,
      flag: "plank"
    });
    obj({ type: "vine", id: "v_yard", minX: 40, maxX: 41, y: 45, bottomZ: 2, topZ: 5.2, flag: "v_yard" });
    obj({ type: "vine", id: "v_face", minX: 79, maxX: 80, y: 35, bottomZ: -15, topZ: -12.4, flag: "v_face" });
    obj({ type: "crackwall", id: "cw1", minX: 93, maxX: 93, y: 73, bottomZ: -6, topZ: -3.4, flag: "cw1" });
    obj({ type: "bell", id: "bell", x: 74.5, y: 50, z: 12 });
    obj({ type: "bell", id: "bell0", x: 43.4, y: 41.9, z: 7, fallen: 1 });
    obj({ type: "fog", id: "fog", minX: 73, maxX: 75, y: 57, z: 18 });
    obj({ type: "greatlamp", id: "greatlamp", x: 74.5, y: 47.3, z: 18 });
    obj({ type: "wheel", x: 127.6, y: 86.5, z: -3.2, spinSpeed: 0.22 });
    for (const [x, y] of [
      [15.8, 42],
      [17.6, 42.2],
      [16.7, 40.8]
    ])
      obj({ type: "barrel", x, y, z: 7 });
    obj({ type: "roller", id: "roller", x: 16.9, y: 42.4, z: 7, throwerId: "kicker" });
    g.regionByName.cave.extra.push({ minX: 80, minY: 50, maxX: 86, maxY: 55, clip: -4.7, reveal: 0.9, z: -9 });
    g.regionByName.f1.extra.push({
      minX: 54,
      minY: 62,
      maxX: 92,
      maxY: 82,
      flag: "gateOpen",
      clip: 5.4,
      reveal: 1,
      z: 0
    });
    g.regionByName.shaft.extra.push({ minX: 82, minY: 40, maxX: 84, maxY: 43, clip: 3.2, reveal: 0.8, z: 0 });
    light2(84.4, 42, 1.5, 5, [1, 0.62, 0.42], 1);
    g.regionByName.cist.extra.push({
      minX: 87,
      minY: 80,
      maxX: 99,
      maxY: 93,
      flag: "fallLook",
      clip: 4.2,
      reveal: 1,
      z: -12
    });
    g.regionByName.cave.extra.push({ minX: 20, minY: 54, maxX: 35, maxY: 66, flag: "s5open", clip: 31, reveal: 1, z: 2 });
    foe("soldier", 45, 74.4, 0, E, { still: 1, id: "first" });
    foe("soldier", 49.5, 66.8, 2, Wd, {
      patrol: [
        [49.5, 66.8],
        [42, 66.8]
      ]
    });
    foe("soldier", 38, 67.2, 2, E, { still: 1 });
    foe("thrower", 39.5, 64.74, 5, S, {});
    foe("shield", 31, 64.5, 2, E, {});
    foe("soldier", 23.5, 60.2, 2, S, { still: 1 });
    foe("soldier", 19.4, 51.9, 4.3, Wd, { lurk: 1 });
    foe("thrower", 16.6, 40.6, 7, S, { id: "kicker", roll: 1, range: 22 });
    foe("soldier", 28.6, 52.8, 5, Wd, { still: 1 });
    foe("archer", 36, 40.3, 7, Wd, { range: 12 });
    foe("soldier", 44, 45.9, 4.2, N, { climb: [44, 44.4, 7], trigger: [42, 37, 47, 45] });
    foe("shield", 51.5, 43, 7, Wd, {});
    foe("shield", 40, 52, 2, E, {});
    foe("soldier", 46, 47.2, 2, S, { lurk: 1 });
    foe("soldier", 40.8, 44.1, 2, S, { camp: 1, trigger: [39.6, 45.4, 42.4, 47.4], after: "v_yard" });
    foe("soldier", 44.6, 64.5, 5, S, { roof: 1, trigger: [42.4, 65.3, 47, 68.9, 2] });
    foe("soldier", 54.5, 51.6, 9, Wd, { roof: 1, trigger: [51.1, 48.4, 53.9, 52.8, 6] });
    foe("soldier", 60.4, 60.6, 5, S, { still: 1 });
    foe("soldier", 64.5, 77.5, 8, Wd, {
      patrol: [
        [64.5, 77.5],
        [69.5, 77]
      ]
    });
    foe("shield", 75.5, 77.5, 8, Wd, {});
    foe("soldier", 84.2, 77.5, 8, Wd, { still: 1 });
    foe("soldier", 97.6, 77, 8, Wd, { still: 1 });
    foe("archer", 106.5, 73.4, 10.5, Wd, { range: 30, big: 1, id: "sniper" });
    foe("thrower", 103.4, 84.2, -4, Wd, {});
    foe("soldier", 104.5, 74.6, -4, Wd, {});
    foe("thrower", 101.8, 73.2, -4, S, {});
    foe("shield", 111, 77, -4, Wd, {});
    foe("soldier", 118.9, 81.7, -4, E, { camp: 1, trigger: [119.7, 79.6, 122.4, 82.4] });
    foe("soldier", 115.6, 85.6, -4, N, { still: 1 });
    foe("shield", 112, 84.5, 2, S, {});
    foe("thrower", 104.5, 84.5, 2, E, {});
    foe("soldier", 125, 82.6, 5, Wd, { still: 1 });
    foe("soldier", 115, 82, 8, E, { still: 1 });
    foe("angler", 118.4, 71.5, 6, S, { bait: 1 });
    foe("angler", 86.6, 90.3, -12, S, { bait: 1 });
    foe("soldier", 82, 85.5, -12, E, {});
    foe("angler", 72.4, 89.8, -12, S, { bait: 1 });
    foe("angler", 60, 87, -12, E, {});
    foe("archer", 57.4, 82.8, -12, E, { range: 9 });
    foe("angler", 28, 88.5, -12, S, { bait: 1 });
    foe("angler", 25, 83, -12, E, {});
    foe("soldier", 49, 69.3, -12, Wd, { camp: 1, trigger: [45, 67.9, 48, 70.3] });
    for (const [x, y, z] of [
      [36, 67, -5],
      [35, 67.4, -4.6],
      [32, 66.8, -2.6]
    ])
      foe("moth", x, y, z, E, {});
    foe("soldier", 48, 64, -12, S, { still: 1 });
    foe("soldier", 55, 64.5, -12, Wd, {});
    for (const [x, y] of [
      [58.5, 61.5],
      [60, 62],
      [61.5, 66],
      [62, 67.5]
    ])
      foe("moth", x, y, -10, S, {});
    foe("angler", 61.4, 67.2, -12, N, { lurk: 1 });
    foe("golem", 70.5, 63.8, -12, S, { id: "golem", once: 1 });
    obj({ type: "mimic", id: "mimic", x: 70.5, y: 63.8, z: -12 });
    foe("shield", 73.5, 46, -9, Wd, {});
    foe("soldier", 76, 53, -9, E, {});
    foe("soldier", 84.7, 54.4, -9, Wd, { camp: 1, trigger: [82, 52.8, 84, 55.2] });
    for (const [x, y] of [
      [69, 47],
      [71, 43],
      [74, 47],
      [83, 47],
      [90, 43]
    ])
      foe("moth", x, y, -7.6, S, {});
    foe("archer", 89.6, 50, -9, Wd, { range: 14 });
    foe("soldier", 65, 41, -9, S, { still: 1 });
    foe("soldier", 90, 45, -9, Wd, {});
    foe("archer", 95, 40.5, -9, Wd, { range: 11 });
    foe("angler", 84, 49, -15, Wd, { after: "drain" });
    foe("angler", 74, 41, -15, E, { after: "drain" });
    foe("soldier", 91.7, 37.3, -15, S, { after: "drain", still: 1 });
    foe("soldier", 96, 32.4, -15, Wd, {});
    foe("shield", 102.2, 28, -7.5, Wd, {});
    foe("thrower", 87.4, 25.4, 0, E, { id: "kicker2", roll: 1, range: 17 });
    obj({ type: "roller", id: "roller2", x: 88.6, y: 25.5, z: 0, throwerId: "kicker2", dir: 0 });
    foe("soldier", 87, 38.5, 0, N, { still: 1 });
    foe("watch", 74.5, 52, 0, S, {
      id: "watch1",
      once: 1,
      elite: 1,
      patrol: [
        [74.5, 57],
        [74.5, 46.6]
      ]
    });
    foe(
      "soldier",
      69,
      44,
      0,
      E,
      {}
    );
    foe("soldier", 84.3, 43.7, 0, N, { camp: 1, trigger: [82.4, 41, 85.2, 43] });
    foe("archer", 80.5, 43.5, 0, N, { range: 13 });
    foe("shield", 68, 50, 6, N, {});
    foe("soldier", 67.5, 44, 6, Wd, { camp: 1, trigger: [64, 43.4, 67, 45.4] });
    foe("thrower", 77, 58, 6, N, { range: 12 });
    foe("soldier", 72, 57.6, 6, Wd, {});
    foe("archer", 78.4, 42.6, 6, Wd, { range: 13 });
    for (const [x, y] of [
      [73, 50],
      [76, 48]
    ])
      foe("moth", x, y, 7.6, S, {});
    foe("soldier", 83, 41, 12, S, {});
    foe("watch", 73, 53, 12, N, { id: "watch2", once: 1, elite: 1 });
    foe("archer", 82.6, 58, 12, Wd, { range: 16 });
    foe("soldier", 65, 58, 12, N, { still: 1 });
    foe("boss", 74.5, 41, 18, S, { id: "boss", once: 1 });
    item("ember", 37.4, 78, -4, { id: "i_ember", body: 1 });
    item("flint", 38.5, 47.5, 2, { id: "i_yard" });
    item("mask", 96, 69.7, 4, { id: "i_mask", after: "rem_m11" });
    item("handle", 95.7, 77.9, 8, { id: "i_handle", body: 1 });
    item("drop", 16.3, 88.4, -6, { id: "i_body" });
    item("drop", 82, 58, 0, { id: "i_cell" });
    item("drop", 69.2, 62.5, 6, { id: "i_sill" });
    for (const [id, x, y, z, o] of [
      ["m1", 24.4, 55.2, 5],
      ["m2", 30.4, 50.6, 5],
      ["m3", 51.3, 77.3, 8],
      ["m4", 56.7, 50.2, 9],
      ["m5", 133.6, 80.4, -6],
      ["m6", 16.5, 85.2, -6],
      ["m7", 125.6, 69.8, 6],
      ["m8", 89.7, 79.3, -4],
      ["m9", 76.5, 80.2, -12],
      ["m10", 74.4, 55.2, 0, "dead_watch1"],
      ["m11", 96, 69.3, 4],
      ["m12", 79.9, 33, -15],
      ["m13", 67.6, 66.6, -12, "dead_golem"],
      ["m14", 74.5, 52.9, 12, "dead_watch2"]
    ])
      item("mem", x, y, z, { id, after: o });
    light2(76.5, 83.4, -14.4, 3.6, [0.28, 0.5, 0.95], 0.9);
    for (const [id, x, y, z, n] of [
      ["i_fall", 94.6, 76, -6, 380],
      ["i_pump", 118.6, 73.6, -4, 300],
      ["i_creep", 41, 43.8, 2, 260],
      ["i_ribs", 78.6, 94, -12, 320],
      ["i_boat", 117.2, 96.5, -12, 300],
      ["i_ledge", 88.2, 66.5, -6, 280],
      ["i_cave", 58.7, 68.7, -12, 300],
      ["i_fall2", 93.5, 68.2, -6, 340],
      ["i_well", 24, 91.5, -12, 360],
      ["i_cist", 65, 37, -9, 340],
      ["i_cist2", 95.4, 53, -15, 400],
      ["i_shaft", 102.6, 30.8, -7.5, 320],
      ["i_f2", 65, 41, 6, 400],
      ["i_high", 70.3, 63.2, 12, 460],
      ["i_grave", 56.3, 71.8, -20, 520]
    ])
      item("spark", x, y, z, { id, amount: n });
    const post2 = (x, y, z, on = 1) => {
      prop2(on ? "post_on" : "post", x, y, z, { radius: 0.18, height: 2 });
      if (on) light2(x + 0.4, y + 0.15, z + 1.9, 5.2, AMB2, 0.75, { flicker: 1 });
    };
    const andon = (x, y, z) => {
      prop2("andon", x, y, z, { radius: 0.25, height: 1 });
      light2(x, y + 0.1, z + 0.7, 4, AMB2, 0.7, { flicker: 1 });
    };
    post2(28.4, 73.3, 0);
    post2(60.6, 76.2, 0);
    post2(53.4, 65.4, 2);
    post2(23.4, 67.8, 2);
    post2(14.6, 42.6, 7);
    post2(48.6, 37.6, 7);
    post2(50.6, 61.3, 5);
    [
      [43.2, 73.3, 0],
      [36.4, 65.3, 2],
      [14.6, 58.4, 2],
      [34.4, 38, 7],
      [55.4, 75.6, 8],
      [91.4, 64.6, 4],
      [126.8, 67.2, 6],
      [61.4, 91.7, -12],
      [75.7, 58.8, -8],
      [70.4, 36.7, -9],
      [103.2, 31.4, -7.5],
      [65.3, 45.6, 12],
      [30.4, 75.4, -20]
    ].forEach(([x, y, z], i) => obj({ type: "post", id: "t" + (i + 1), x, y, z, flag: "t" + (i + 1), skull: i === 7 }));
    L2.postCount = 13;
    for (const [k2, x, y] of [
      ["s1", 62, 62.8],
      ["s4", 64.2, 62.8],
      ["s3", 77.4, 62.8],
      ["s2", 84.6, 64.6],
      ["s5", 60.7, 70.4]
    ])
      obj({ type: "post", id: "a_" + k2, x, y, z: 0, auto: k2 });
    andon(108.5, 78.4, 8);
    andon(122.6, 81.4, 5);
    andon(105, 82.7, 2);
    andon(122.6, 82, -4);
    andon(97.7, 82, -4);
    andon(110, 74.6, -4);
    andon(105.6, 79, -4);
    light2(121, 80.5, -2.8, 3.5, AMB2, 0.9);
    andon(50.6, 62.4 + 0.7, -12);
    andon(44.7, 65.2, -12);
    andon(28.4, 69.3, -1.5);
    andon(65.4, 61.3, -8);
    andon(84.5, 61.3, -12);
    andon(83.7, 55.7, -9.2);
    andon(64.6, 52.4, -9);
    andon(94.4, 46.6, -9);
    andon(91.8, 36.5, -15);
    andon(89.35, 30.5, -15);
    andon(86.4, 40.35, 0);
    light2(90.8, 36.3, -13.6, 5, AMB2, 0.7, { flicker: 1 });
    andon(103.4, 24.6, -7.5);
    andon(86.5, 33.4, 0);
    andon(67.6, 40.7, 0);
    andon(83.6, 44.6, 0);
    andon(71.6, 59.3, 0);
    andon(67.6, 40.7, 6);
    andon(79.6, 57.5 + 1.2, 6);
    andon(84.4, 40.6, 12);
    andon(64.6, 59.2, 12);
    andon(84.4, 62.4, 18);
    andon(63, 60.8, 18);
    for (const [x, y, z, n] of [
      [87.7, 87, -12, "bigmush"],
      [38.3, 83, -12, "bigmush"],
      [73.2, 84.2, -12, "bigmush"],
      [76.5, 82.5, -12, "bigmush"],
      [41.6, 86.4, -12, "bigmush"],
      [16.7, 93.3, -12, "bigmush"],
      [88.2, 75.7, -4, "bigmush"],
      [90.5, 76.9, -4, "bigmush"],
      [88.4, 77.9, -4, "bigmush"],
      [90.6, 72.3, -2.6, "bigmush"],
      [87.7, 71.5, -2.6, "mush2"],
      [92.3, 74.9, -4, "mush3"],
      [92.2, 78.7, -4, "mush1"],
      [51.4, 64.6, -12, "mush2"],
      [62.8, 60.6, -12, "mush3"],
      [78.6, 63.8, -12, "mush2"],
      [55.6, 63.5, -12, "mush1"],
      [66, 69.6, -12, "mush1"],
      [97.6, 95, -12, "mush2"],
      [62, 96, -12, "mush2"],
      [94.6, 80.5, -6, "mush3"],
      [92.4, 80.7, -6, "mush1"],
      [85.6, 66.4, -6, "mush2"],
      [89.2, 66.6, -6, "mush1"],
      [38, 92, -12, "mush2"]
    ]) {
      prop2(n, x, y, z, n === "bigmush" ? { radius: 0.4, height: 1.4, catchHeight: x === 76.5 || z > -5 ? 13 : 11 } : {});
      if (n === "bigmush") (L2.mushrooms ||= []).push(L2.props[L2.props.length - 1]);
      light2(x, y, z + 1.2, n === "bigmush" ? 5.5 : 3.2, BLU, n === "bigmush" ? 0.85 : 0.5);
    }
    const R = new Random(9001);
    floorD("mural", 74.5 - 7, 66.5 - 4.4, 0);
    prop2("tree1", 63.3, 70.2, 0, { radius: 0.45, height: 3 });
    floorD("petals1", 61.6, 69.4, 0);
    floorD("petals2", 84.6, 70, 0);
    floorD("petals1", 86, 68.6, 0);
    prop2("statue", 70.3, 63.4, 0, { radius: 0.7, height: 3 });
    prop2("statue2", 78.6, 63.4, 0, { radius: 0.7, height: 2.2 });
    prop2("bush", 88, 64.6, 0, { radius: 0.5 });
    prop2("jar", 79.8, 63.2, 0, { breakable: 1 });
    prop2("jar2", 80.6, 63.7, 0, { breakable: 1 });
    prop2("crate", 85.2, 72.6, 0, { breakable: 1 });
    prop2("crate", 84.3, 73, 0, { breakable: 1 });
    for (let x = 61; x < 86; x++)
      if (x !== 76) {
        prop2(x % 5 === 2 ? "railpost" : "rail", x, 80.8, 0, { rail: 1 });
        L2.solids.push({ x: x + 0.5, y: 80.72, z: 0, radius: 0.36, height: 1 });
      }
    for (const x of [87, 88]) {
      prop2("rail", x, 69.9, 0, { rail: 1 });
      L2.solids.push({ x: x + 0.5, y: 69.7, z: 0, radius: 0.36, height: 1 });
    }
    prop2("rubble2", 68, 80, 0);
    prop2("rubble1", 82.8, 80.2, 0);
    wallD("gateframe", 70.5, 62, 6.5);
    wallD("relief", 69, 62, 17.6);
    for (const [z, h] of [
      [18, 128],
      [10, 128],
      [2, 31]
    ])
      wallD("liftrail", 65, 62, z, { heightPixels: h });
    for (const [x, z] of [
      [62.4, 9.5],
      [84, 9.5],
      [84, 15.2]
    ])
      wallD("winbig", x, 62, z);
    wallD("banner", 78.3, 62, 9.6);
    wallD("banner", 68.9, 62, 10.8);
    wallD("vine2", 62.6, 62, 17.8);
    wallD("vine3", 81, 62, 6.5);
    wallD("vine1", 84.6, 62, 5);
    wallD("pipe", 86, 62, 8);
    wallD("ladder_roll", 60, 62, 5);
    wallD("niche", 79, 62, 4);
    for (const [x, on] of [
      [22.4, 0],
      [30.4, 1]
    ])
      wallD(on ? "win_on" : "win", x, 58, 4.4);
    wallD("door", 24.6, 58, 4.5);
    wallD("vine1", 21.6, 58, 4.9);
    for (const [x, on] of [
      [37.4, 0],
      [40, 1],
      [45.6, 0]
    ])
      wallD(on ? "win_on" : "win", x, 65, 4.4);
    light2(40.5, 65.6, 3.6, 3.6, AMB2, 0.5);
    light2(31, 58.6, 3.6, 3.6, AMB2, 0.5);
    wallD("vine2", 36.2, 65, 4.9);
    prop2("statue2", 27.5, 59.4, 2, { radius: 0.55, height: 2.2 });
    for (const [x, y, z, n] of [
      [33, 61, 2, "crate"],
      [33.2, 62, 2, "barrel"],
      [22.8, 65.8, 2, "jar"],
      [22.7, 66.9, 2, "jar2"],
      [47.5, 65.6, 2, "crate"],
      [46.6, 65.5, 2, "jar"],
      [52.8, 67.8, 2, "crate"],
      [45.4, 46.8, 2, "crate"],
      [46.8, 46.6, 2, "crate"],
      [47.2, 48.2, 2, "crate"],
      [36, 53.4, 2, "jar"],
      [36.8, 53.8, 2, "jar2"],
      [51.5, 57.3, 5, "crate"],
      [59.6, 55, 5, "jar"],
      [60.6, 55.4, 5, "jar2"],
      [23.4, 38, 7, "crate"],
      [22.6, 38.2, 7, "jar"],
      [47, 37.6, 7, "jar"],
      [39.6, 38, 7, "crate"],
      [40.6, 38.3, 7, "jar2"],
      [17.6, 60, 2, "jar"]
    ])
      prop2(n, x, y, z, { breakable: 1 });
    prop2("tree1", 44, 56.6, 2.7, { radius: 0.4, height: 3 });
    prop2("tree2", 38.6, 56.8, 2.7, { radius: 0.4, height: 3 });
    prop2("bush", 41.6, 56.8, 2.7, { radius: 0.4 });
    prop2("sign", 53.6, 68.6, 2, { radius: 0.2 });
    prop2("sign", 60.8, 65.9, 0, { flip: 1 });
    andon(60.5, 65.5, 0);
    wallD("vine3", 24, 71, 2);
    wallD("vine2", 49, 71, 2);
    wallD("pipe", 41, 71, 1);
    wallD("drip", 33, 71, 1.4);
    wallD("niche", 28, 71, -0.6);
    wallD("niche", 37.4, 71, 0);
    wallD("drip", 45, 71, -4);
    wallD("vine1", 53, 71, 1);
    wallD("vine2", 43.4, 71, -5);
    wallD("vine1", 48.2, 71, -6);
    wallD("banner", 37, 46, 6.9);
    wallD("banner", 47, 46, 6.9);
    wallD("vine2", 41.6, 46, 6.9);
    wallD("winbig", 43.4, 46, 5.6);
    wallD("vine1", 21, 43, 6.9);
    wallD("vine3", 55, 54, 8.9);
    wallD("niche", 57.6, 54, 8.2);
    for (const [x, y, z] of [
      [120, 81, -1.15],
      [101, 81, -1.15]
    ]) {
      wallD("noren", x, y + 0.01, z);
      light2(x + 1, y + 0.3, z - 1.6, 3.4, AMB2, 1.1, { flicker: 1 });
    }
    wallD("rope", 71, 62.02, 6.2);
    for (const [x, y, z] of [
      [34.6, 73.1, 0],
      [35.4, 73, 0],
      [36.3, 73.15, 0],
      [21.6, 63.4, 4],
      [58.4, 70.5, 2.4],
      [49.4, 45.4, 7]
    ])
      prop2("jizo", x, y, z, { radius: 0.25, height: 1.1 });
    prop2("string_on", 50.6, 65.1, 4.6, { noShadow: 1 });
    light2(48.6, 65.5, 4, 3.4, AMB2, 0.45, { flicker: 1 });
    light2(52, 65.5, 4, 3.4, AMB2, 0.45, { flicker: 1 });
    for (let x = 24; x < 54; x++) prop2(x % 5 === 2 || x === 24 ? "railpost" : "rail", x, 69.4, 2.6, { rail: 1 });
    for (const y of [47.8, 48.95, 50.1, 51.25, 52.4, 53.6]) prop2("railpost", 54.3, y, 9, { rail: 1 });
    prop2("railpost", 61.6, 61.9, 5, { rail: 1, radius: 0.42, height: 0.9 });
    for (const x of [55.6, 57, 58.4]) prop2("railpost", x, 53.8, 9, { rail: 1 });
    prop2("torii2", 17, 58.7, 2, { ghost: 1 });
    L2.solids.push(
      { x: 14.95, y: 58.7, z: 2, radius: 0.26, height: 4 },
      { x: 19.05, y: 58.7, z: 2, radius: 0.26, height: 4 }
    );
    prop2("torii3", 17, 42.95, 7, { ghost: 1 });
    L2.solids.push(
      { x: 14.95, y: 42.95, z: 7, radius: 0.26, height: 4 },
      { x: 19.05, y: 42.95, z: 7, radius: 0.26, height: 4 }
    );
    for (const [y, z] of [
      [54.2, 7],
      [48.4, 8.9]
    ]) {
      prop2("string_on", 17.2, y, z, { noShadow: 1 });
      light2(15.4, y + 0.2, z - 1.7, 4.4, AMB2, 0.85, { flicker: 1 });
      light2(18.8, y + 0.2, z - 1.7, 4.4, AMB2, 0.85, { flicker: 1 });
    }
    const block = (x, y, z) => L2.solids.push({ x, y, z, radius: 0.36, height: 1 });
    for (let x = 27; x < 55; x++) {
      prop2(x % 5 === 2 ? "railpost" : "rail", x, 73.02, 0, { rail: 1 });
      block(x + 0.5, 72.72, 0);
    }
    for (let x = 25; x < 34; x++) {
      prop2("wrail", x, 39.12, 7, { rail: 1 });
      block(x + 0.5, 38.8, 7);
    }
    for (let x = 117; x < 122; x++) {
      prop2("wrail", x, 83.06, 2.35 + (x - 117) * 0.5, { rail: 1 });
      block(x + 0.5, 82.72, 2.25 + (x - 117) * 0.5);
    }
    prop2("maw", 46.5, 71.06, -12, { ghost: 1 });
    prop2("bellframe", 43.6, 40, 7, { ghost: 1 });
    L2.solids.push({ x: 41.4, y: 40, z: 7, radius: 0.32, height: 4 }, { x: 45.7, y: 40, z: 7, radius: 0.32, height: 3 });
    prop2("rubble2", 47.2, 40.6, 7);
    prop2("rubble1", 40.3, 42.8, 7);
    prop2("torii", 32, 73.2, 0, { ghost: 1 });
    L2.solids.push({ x: 30.2, y: 73.2, z: 0, radius: 0.3, height: 4 }, { x: 34, y: 73.2, z: 0, radius: 0.3, height: 4 });
    prop2("boat", 20.4, 72.4, 0, { radius: 0.8 });
    prop2("tablet", 24.6, 73, 0, { radius: 0.3 });
    L2.texts.push({ x: 24.6, y: 73, z: 0, text: "広場の灯籠に火があれば\n倒れても そこへ帰れる" });
    for (let x = 27; x < 60; x++)
      if (!(x >= 36 && x <= 38) && !(x >= 55 && x <= 57)) {
        prop2(x % 5 === 2 ? "railpost" : "rail", x, 75.8, 0, { rail: 1 });
        block(x + 0.5, 75.72, 0);
      }
    prop2("rubble2", 35.6, 75.4, 0);
    prop2("rubble1", 39.3, 75.6, 0);
    for (const [x, y] of [
      [14.9, 83.4],
      [18.3, 83.5],
      [15.2, 88.7]
    ])
      prop2("moor", x, y, -6, { radius: 0.22 });
    prop2("coil", 18.9, 82.2, -6);
    prop2("crate", 19.3, 80.6, -6, { breakable: 1 });
    prop2("barrel", 14.7, 80.7, -6, { breakable: 1 });
    prop2("jar", 15.5, 80.6, -6, { breakable: 1 });
    prop2("boat", 18.6, 90.6, -12, { radius: 0.8 });
    for (let x = 20; x < 27; x++) {
      wallD("tide", x, 78, -5.7);
    }
    for (let x = 14; x < 20; x++) wallD("tide", x, 84, -6.6);
    for (let x = 27; x < 35; x++) wallD("tide", x, 71, -5.7);
    for (const x of [64, 72]) wallD("arch", x, 79, 7);
    wallD("vine2", 60, 80, 7.8);
    wallD("vine1", 75, 80, 7.8);
    wallD("vine3", 83, 80, 7.8);
    wallD("vine1", 54, 80, 7.8);
    for (const [x, y] of [
      [60.5, 78.3],
      [68.3, 76.4],
      [85.4, 78.6],
      [93.6, 78.6]
    ])
      prop2("rubble2", x, y, 8);
    prop2("grass2", 74.6, 78.5, 8);
    prop2("grass1", 71, 78.6, 8);
    prop2("jar", 97.6, 76.5, 8, { breakable: 1 });
    prop2("jar", 98.4, 78.3, 8, { breakable: 1 });
    prop2("tablet", 94.4, 76.4, 8, { radius: 0.25 });
    L2.texts.push({ x: 94.4, y: 76.4, z: 8, text: "向こう岸に 取り残された者は\n留め具を 光弾で撃て", know: "catch" });
    wallD("win_on", 82.6, 79, 3.4);
    andon(83.4, 75.5, 0);
    prop2("jizo", 83.4, 76.7, 0, { radius: 0.25, height: 1.1 });
    light2(84.5, 77, -2.6, 5, AMB2, 0.7);
    light2(83, 79.5, 2.6, 3.4, AMB2, 0.5);
    for (const [x, z] of [
      [101, 7.6],
      [112.4, 7.2]
    ])
      wallD("pipe", x, 81, z);
    wallD("vine2", 114, 81, 5.8);
    wallD("vine3", 128, 81, 5.8);
    wallD("drip", 105, 81, 6);
    wallD("winbig", 104.4, 81, 6.2);
    L2.falls.push(
      { x: 93.5, y: 81.12, topZ: 4, bottomZ: -11.7, width: 3.2, gone: 1 },
      { x: 119, y: 81.1, topZ: 6, bottomZ: -12, width: 1.1 },
      { x: 129.5, y: 81.12, topZ: 6, bottomZ: 2, width: 0.9 },
      { x: 129.3, y: 88.04, topZ: 1.8, bottomZ: -12, width: 0.8 }
    );
    floorD("trough", 129, 81, 2);
    for (const [x, y, z, n] of [
      [111, 82, 8, "crate"],
      [126.6, 83.4, 5, "crate"],
      [125.8, 83.6, 5, "barrel"],
      [104, 86.3, 2, "crate"],
      [104.6, 87, 2, "jar"],
      [121.4, 88.3, -4, "crate"],
      [120.6, 88.5, -4, "jar"],
      [111, 88.4, -4, "barrel"],
      [98, 88.6, -4, "crate"],
      [118.6, 72.7, -4, "crate"],
      [117.8, 72.6, -4, "barrel"],
      [112, 73, -4, "crate"],
      [101, 78.6, -4, "barrel"],
      [106, 73, -4, "crate"]
    ])
      prop2(n, x, y, z, { breakable: 1 });
    prop2("gear", 112.6, 72.05, -2.7, { noShadow: 1 });
    prop2("gear", 116.4, 72.05, -3.3, { noShadow: 1 });
    prop2("gear", 103.6, 72.05, -2.9, { noShadow: 1 });
    for (const [x, y, n] of [
      [137.2, 79, "tree3"],
      [138, 88, "tree1"],
      [137, 97, "tree3"]
    ])
      prop2(n, x, y, 4);
    prop2("tree1", 133.6, 71.6, 8);
    prop2("tree3", 137.4, 71.2, 8);
    prop2("tree3", 134.8, 68.6, 10);
    for (const [x, y, n] of [
      [132, 78, "tree2"],
      [131.4, 91.6, "rubble3"],
      [132.6, 85, "rubble2"],
      [130.8, 80.4, "fern"]
    ])
      prop2(n, x, y, -6);
    for (let i = 0; i < 7; i++) {
      const x = 66 + i * 3.1;
      prop2("spine", x, 87.4 + Math.sin(i) * 0.3, -12, { radius: 0.5, height: 0.8 });
      prop2("rib", x, 87.7, -12);
      if (i % 2) prop2("rib_r", x + 1.4, 92.6, -12, {});
    }
    prop2("skull", 61.4, 90.2, -12, { radius: 1.7, height: 2.6 });
    prop2("bones", 64.6, 91.6, -12);
    prop2("bones", 88, 93, -12);
    prop2("bones", 93, 70, -6);
    for (const [x, y, n] of [
      [104, 95, "pillar_m"],
      [110, 92, "pillar_s"],
      [94.4, 90, "pillar_s"],
      [58, 91.6, "pillar_m"],
      [52, 85.4, "pillar_s"],
      [43, 94, "pillar_m"],
      [30, 94, "pillar_s"],
      [79.6, 96.2, "pillar_s"]
    ])
      prop2(n, x, y, -12, { radius: 0.5, height: 2 });
    for (const [x, y] of [
      [106, 90.5],
      [96, 86],
      [84.6, 83.4],
      [66.6, 84.6],
      [54.4, 95],
      [47.8, 83],
      [40, 86.4],
      [33, 85],
      [85.4, 96]
    ])
      prop2("rubble3", x, y, -12);
    prop2("boat", 116, 95.5, -12, { radius: 0.8 });
    prop2("torii", 46.5, 75.6, -12, { ghost: 1 });
    L2.solids.push(
      { x: 44.7, y: 75.6, z: -12, radius: 0.3, height: 4 },
      { x: 48.3, y: 75.6, z: -12, radius: 0.3, height: 4 }
    );
    andon(43.8, 71.7, -12);
    andon(49.2, 71.7, -12);
    for (const y of [80.6, 86.2]) for (const x of [44.4, 48.6]) andon(x, y, -12);
    light2(46.5, 69.6, -10.6, 5.5, [1, 0.5, 0.28], 1, { flicker: 0 });
    andon(96.9, 90.8, -12);
    wallD("vine3", 63, 81, -0.2);
    wallD("vine2", 71, 81, -0.4);
    wallD("vine3", 80, 81, -0.2);
    wallD("drip", 67, 81, -3);
    wallD("pipe", 77, 81, -0.4);
    wallD("niche", 65, 81, -0.4);
    wallD("niche", 84, 81, -0.4);
    for (const [x, y] of [
      [49.6, 63.4],
      [53.4, 63.4],
      [60.6, 69.4],
      [57, 60.6]
    ])
      prop2("rubble2", x, y, -12);
    prop2("bones", 62.4, 63.4, -12);
    prop2("bones", 67.4, 70.6, -12);
    prop2("statue", 75.4, 61.6, -12, { radius: 0.6, height: 3 });
    prop2("statue2", 66, 61.8, -12, { radius: 0.6, height: 2.2 });
    prop2("pillar_m", 72.8, 70.6, -12, { radius: 0.5, height: 2.6 });
    prop2("pillar_s", 68.2, 63.6, -12, { radius: 0.5, height: 1.8 });
    for (const [x, y] of [
      [80.8, 64],
      [85.4, 70.2]
    ])
      prop2("barrel", x, y, -12, { breakable: 1 });
    wallD("chainv", 0, 81, 0, { skip: 1 });
    prop2("jar", 57.2, 60.3, -12, { breakable: 1 });
    wallD("face_giant", 76, 36, -8);
    light2(76.6, 38, -11.5, 6, [0.45, 0.85, 0.8], 0.85);
    light2(83.4, 38, -11.5, 6, [0.45, 0.85, 0.8], 0.85);
    light2(80, 34.4, -13.6, 4, AMB2, 0.7, { flicker: 1 });
    wallD("pipe", 70, 36, -5);
    wallD("pipe", 87, 36, -5);
    wallD("drip", 72, 36, -5);
    wallD("winbig", 93.2, 36, -5.4);
    prop2("valve", 0, 0, -99);
    wallD("winbig", 92, 24, 2.6);
    wallD("winbig", 97, 24, 2.6);
    floorD("rug", 73, 42, 0);
    floorD("rug", 73, 50, 0);
    wallD("winbig", 68, 40, 4.6);
    wallD("winbig", 79, 40, 4.6);
    wallD("relief", 0, 0, -99, { skip: 1 });
    for (const x of [70.4, 78.6]) for (const y of [44.6, 50.4]) prop2("pillar_t", x, y, 0, { radius: 0.55, height: 4 });
    prop2("statue", 71.4, 41, 0, { radius: 0.6, height: 3 });
    prop2("statue", 77.6, 41, 0, { radius: 0.6, height: 3 });
    for (const [x, y, z, n] of [
      [83.4, 48.6, 0, "jar"],
      [82.6, 49.2, 0, "jar2"],
      [68.6, 58.6, 0, "crate"],
      [81, 58.6, 0, "crate"],
      [68.4, 42, 6, "crate"],
      [78.6, 41, 6, "barrel"],
      [79.6, 41.4, 6, "crate"],
      [66.4, 58.4, 6, "jar"],
      [70, 58.6, 6, "jar2"],
      [79, 48, 12, "crate"],
      [70, 47, 12, "jar"]
    ])
      prop2(n, x, y, z, { breakable: 1 });
    prop2("gear", 76, 40.05, 9.2, { noShadow: 1 });
    prop2("gear", 71.6, 40.05, 8.4, { noShadow: 1 });
    wallD("winbig", 74, 40, 16);
    L2.flagPoles = [
      [37.7, 73.2, 0, 0],
      [27, 58.7, 2, 0],
      [61.55, 61.65, 5, 0],
      [63.6, 75.6, 8.55, 0],
      [79.7, 75.6, 8.55, 0],
      [96.5, 75.6, 8.55, 0],
      [34.7, 45.6, 7, 0],
      [62.5, 37.6, 18.7, 1],
      [62.5, 44.6, 18.7, 1],
      [62.5, 51.6, 18.7, 1],
      [86.5, 37.6, 18.7, 1],
      [86.5, 44.6, 18.7, 1],
      [86.5, 51.6, 18.7, 1],
      [71.7, 57.7, 19.4, 1],
      [77.2, 57.7, 19.4, 1]
    ].map(([x, y, z, kind], i) => ({ x, y, z, kind, seed: hash(i, 77) }));
    floorD("arena", 74.5 - 10.5, 45.5 - 9.5, 18);
    for (const [x, y] of [
      [63.6, 36],
      [85.2, 36],
      [63.6, 55.4],
      [85.2, 55.4]
    ])
      prop2("pillar_m", x, y, 18, { radius: 0.5, height: 2.4 });
    for (let i = 0; i < 70; i++) {
      const x = R.between(6, 133), y = R.between(10, 48);
      const c = g.columnAt(x | 0, y | 0), s = c[c.length - 1];
      if (!s || s.topTile !== "grass" || s.top < 5.5) continue;
      prop2(R.pick(["tree1", "tree3", "tree3", "tree2", "bush"]), x, y, s.top, { flip: hash(i, 5) < 0.5 });
    }
    for (const [x, y] of [
      [92, 66],
      [98.7, 67.4],
      [98, 64],
      [118, 70],
      [124, 74],
      [128, 69],
      [121, 78],
      [7, 50],
      [9.6, 58],
      [6, 66],
      [16.4, 66],
      [58, 40],
      [56, 44],
      [90, 48],
      [97, 55],
      [101, 40],
      [92, 58],
      [110, 56],
      [122, 60],
      [130, 54]
    ]) {
      const c = g.columnAt(x | 0, y | 0), s = c[c.length - 1];
      if (s && s.topTile === "grass")
        prop2(R.pick(["tree1", "tree3", "tree3"]), x, y, s.top, { radius: 0.4, height: 3, flip: (x * 7 | 0) & 1 });
    }
    for (let y = 8; y < 99; y++)
      for (let x = 5; x < 134; x++)
        for (const s of g.columnAt(x, y)) {
          if (s.slopeX || s.slopeY || s.top < -13) continue;
          const h = hash(x, y, Math.round(s.top) + 50);
          const z = s.top;
          let clear = 1;
          for (const o of g.columnAt(x, y)) if (o !== s && o.bottom < z + 2 && o.top > z + 0.1) clear = 0;
          if (!clear) continue;
          if (s.topTile === "grass" && h < 0.5)
            prop2(
              h < 0.16 ? "grass2" : h < 0.3 ? "grass1" : h < 0.42 ? "grass3" : "fern",
              x + 0.2 + h,
              y + 0.3 + hash(x, y, 3) * 0.6,
              z
            );
          else if ((s.topTile === "slab" || s.topTile === "street") && z > -1 && h < 0.045)
            prop2(h < 0.02 ? "grass3" : "grass1", x + 0.5, y + 0.6, z);
          else if (s.topTile === "sand" && h < 0.05) prop2(h < 0.02 ? "rubble1" : "reed", x + 0.5, y + 0.5, z);
          const wall = [
            [1, 0],
            [-1, 0],
            [0, -1],
            [1, -1],
            [-1, -1]
          ].some(([i, j]) => g.columnAt(x + i, y + j).some((o) => o.bottom < z + 0.5 && o.top > z + 0.45));
          if ((s.topTile === "slab" || s.topTile === "street") && hash(x, y, 71) < (wall ? 0.11 : 6e-3))
            floorD("moss" + (1 + (hash(x, y, 5) * 4 | 0)), x, y, z);
          if ((s.topTile === "slab" || s.topTile === "intile" || s.topTile === "street") && hash(x, y, 72) < 0.02)
            floorD("crack" + (1 + (hash(x, y, 6) * 3 | 0)), x, y, z);
        }
    for (let y = 8; y < 103; y++)
      for (let x = 4; x < 136; x++)
        for (const s of g.columnAt(x, y)) {
          if (s.topTile !== "grass" || s.slopeX || s.slopeY) continue;
          const open = (X, Y) => !g.columnAt(X, Y).some((o) => o.bottom < s.top - 0.3 && o.top > s.top - 0.3), h = hash(x, y, 91);
          if (open(x, y + 1)) wallD("lip" + (1 + (h * 3 | 0)), x, y + 1, s.top);
          if (open(x - 1, y) && h < 0.75) prop2(h < 0.4 ? "grass1" : "grass3", x + 0.12, y + 0.35 + h * 0.5, s.top);
          if (open(x + 1, y) && h > 0.25) prop2(h > 0.6 ? "grass1" : "grass3", x + 0.9, y + 0.3 + h * 0.6, s.top);
        }
    L2.decals = L2.decals.filter((d) => !d.skip);
    const wset = /* @__PURE__ */ new Map();
    const wet = (x, y, id) => wset.set(y * L2.width + x, id);
    for (let x = 14; x < 134; x++) {
      const c = L2.river(x);
      for (let y = 88; y < 101; y++)
        if (Math.abs(y + 0.5 - c) < 2.2 && g.columnAt(x, y).some((s) => Math.abs(s.top + 12) < 0.1)) wet(x, y, 0);
    }
    for (let y = 81; y < 93; y++)
      for (let x = 86; x < 101; x++)
        if (Math.hypot((x - 93) / 5, (y - 83.5) / 4.4) < 1 || Math.abs(x - 92.5 - (y - 86) * 0.2) < 1.6 && y > 85) {
          if (g.columnAt(x, y).some((s) => Math.abs(s.top + 12) < 0.1)) wet(x, y, wset.get(y * L2.width + x) ?? 0);
        }
    for (let y = 71; y < 75; y++)
      for (let x = 25; x < 31; x++)
        if (Math.hypot((x + 0.5 - 27.6) / 1.9, (y + 0.5 - 72.1) / 1.6) < 1 && g.columnAt(x, y).some((s) => Math.abs(s.top + 12) < 0.1))
          wet(x, y, 1);
    for (const [x0, x1] of [
      [56, 58],
      [101, 103]
    ]) {
      for (let x = x0; x <= x1; x++)
        for (let y = Math.floor(L2.river(x)); y < L2.brink(x); y++)
          if (g.columnAt(x, y).some((s) => Math.abs(s.top + 12) < 0.1)) wet(x, y, 0);
      L2.falls.push({
        x: (x0 + x1 + 1) / 2,
        y: L2.brink(x0) + 0.1,
        topZ: -11.9,
        bottomZ: -34,
        width: x1 - x0 + 0.7,
        void: 1
      });
    }
    for (let y = 88; y < 94; y++)
      for (let x = 127; x < 130; x++) if (g.columnAt(x, y).some((s) => Math.abs(s.top + 12) < 0.1)) wet(x, y, 0);
    for (let y = 36; y < 55; y++) for (let x = 64; x < 97; x++) wet(x, y, 2);
    for (const x of [90, 91]) wet(x, 35, 2);
    for (const x of [79, 80]) wet(x, 35, 2);
    for (let y = 31; y < 35; y++) for (let x = 77; x < 83; x++) wet(x, y, 2);
    for (const [i, id] of wset) {
      const x = i % L2.width, y = i / L2.width | 0;
      const f = (a, b) => wset.get(b * L2.width + a) !== id ? 1 : 0;
      if (id === 2)
        L2.waters.push([x, y, id, f(x, y - 1) | f(x + 1, y) << 1 | f(x, y + 1) << 2 | f(x - 1, y) << 3, 1, 1, 1, 1]);
    }
    L2.wet = wset;
    const low2 = (x, y) => g.columnAt(x, y).some((s) => Math.abs(s.top + 12) < 0.1), isW = (x, y) => {
      const v = wset.get(y * L2.width + x);
      return v === 0 || v === 1;
    }, w01 = (x, y) => isW(x, y) ? 1 : low2(x, y) ? 0 : isW(x + 1, y) || isW(x - 1, y) || isW(x, y + 1) || isW(x, y - 1) ? 0.85 : 0;
    const fc = /* @__PURE__ */ new Map();
    const corner = (x, y) => {
      const k2 = y * L2.width + x;
      const had = fc.get(k2);
      if (had !== void 0) return had;
      let t = 0, n = 0;
      for (let j = -2; j < 2; j++)
        for (let i = -2; i < 2; i++) {
          const w = (i === -1 || i === 0) && (j === -1 || j === 0) ? 2.4 : 1;
          t += w01(x + i, y + j) * w;
          n += w;
        }
      fc.set(k2, t / n);
      return t / n;
    };
    for (let y = 70; y < 103; y++)
      for (let x = 14; x < 134; x++) {
        if (!low2(x, y) || y < 78 && x > 33) continue;
        const c = [corner(x, y), corner(x + 1, y), corner(x + 1, y + 1), corner(x, y + 1)];
        if (Math.max(...c) < 0.3) continue;
        L2.waters.push([x, y, y < 78 ? 1 : wset.get(y * L2.width + x) ?? 0, 0, ...c]);
      }
    L2.shore = (x, y) => {
      const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
      return low2(i, j) ? (corner(i, j) * (1 - u) + corner(i + 1, j) * u) * (1 - v) + (corner(i, j + 1) * (1 - u) + corner(i + 1, j + 1) * u) * v : 0;
    };
    const bw = /* @__PURE__ */ new Set();
    for (let y = 60; y < 66; y++) for (let x = 26; x < 29; x++) bw.add(y * L2.width + x);
    for (let y = 66; y < 71; y++) bw.add(y * L2.width + 27);
    for (const i of bw) {
      const x = i % L2.width, y = i / L2.width | 0, f = (a, b) => bw.has(b * L2.width + a) ? 0 : 1;
      L2.waters.push([
        x,
        y,
        3,
        f(x, y - 1) | f(x + 1, y) << 1 | (y < 70 ? f(x, y + 1) << 2 : 0) | f(x - 1, y) << 3,
        1,
        1,
        1,
        1
      ]);
      wset.set(i, 3);
    }
    L2.falls.push(
      { x: 27.5, y: 60.05, topZ: 3.1, bottomZ: 1.96, width: 0.34, flag: "s5" },
      { x: 27.5, y: 71.04, topZ: 1.95, bottomZ: -12, width: 0.86, flag: "s5" },
      { x: 27.2, y: 63.2, topZ: 1.25, bottomZ: 0.1, width: 0.16, flag: "s5", region: "cave" }
    );
    L2.mud = [
      [68.5, 90, 3.6, 1.7],
      [56, 87.8, 2.8, 1.5],
      [44, 91.2, 3.2, 1.6],
      [104.5, 94, 3, 1.5],
      [76.5, 82.625, 6.75, 4, 82]
    ];
    L2.mud.forEach((m, i) => floorD("mud" + (i + 1), m[0] - m[2], m[1] - m[3], -12));
    for (const [x, y] of [
      [26.4, 62],
      [28.6, 63.4],
      [27.4, 61.2]
    ])
      L2.moths.push({ x, y, z: 2.8 });
    for (const [x, y, z] of [
      [92.6, 82.2, -4.2],
      [94.2, 82.6, -3.6],
      [93.4, 82.9, -5]
    ])
      L2.moths.push({ x, y, z });
    for (const [x, y, z] of [
      [66.6, 70.6, 0],
      [67.6, 71.4, 0],
      [69, 69.8, 0],
      [80, 71, 0],
      [38, 60.4, 5],
      [44, 61, 5],
      [30.4, 74.2, 0],
      [31.6, 74.8, 0],
      [57.6, 57, 5],
      [46, 41, 7]
    ])
      L2.birds.push({ x, y, z });
    const rim = (x0, y0, x1, y1, z, n = 1, e = 1, s = 1, w = 1) => {
      for (let x = x0; x <= x1; x++) {
        if (n) floorD("beamx", x, y0 - 0.3125, z);
        if (s) floorD("beamx", x, y1 + 1, z);
      }
      for (let y = y0; y <= y1; y++) {
        if (w) floorD("beamy", x0 - 0.3125, y, z);
        if (e) floorD("beamy", x1 + 1, y, z);
      }
    };
    rim(67, 44, 68, 48, 12, 0);
    rim(69, 43, 75, 43, 12, 0, 0, 1, 0);
    rim(67, 50, 68, 55, 12);
    rim(64, 54, 65, 55, 12, 1, 0, 1, 0);
    rim(69, 56, 76, 56, 12, 0, 1, 1, 0);
    rim(78, 56, 80, 56, 12, 1, 0, 1, 1);
    rim(81, 46, 81, 55, 12, 0, 0, 0, 1);
    rim(70, 46, 79, 55, 6);
    rim(81, 56, 83, 58, 6);
    obj({ type: "ladder", id: "lH", x: 46, y: 99, bottomZ: -17, topZ: -12 });
    obj({ type: "ladder", id: "lI", x: 39, y: 60, bottomZ: -20, topZ: 2, slice: 1 });
    prop2("tablet", 50.2, 97.5, -12, { radius: 0.25 });
    L2.texts.push({ x: 50.2, y: 97.5, z: -12, text: "消えた灯籠は この下に捨てた\n下りて 戻った者は いない" });
    const mem2 = (x, y, z) => prop2("toro", x, y, z, { radius: 0.32, height: 1.5, oldLantern: 1 });
    mem2(44.5, 98.2, -12);
    mem2(48.5, 98.2, -12);
    mem2(43.8, 100.8, -20);
    mem2(51.4, 100.3, -20);
    andon(48.9, 99.8, -20);
    for (const [x, y] of [
      [44.6, 86.5],
      [49.7, 86.3],
      [43.2, 88.8],
      [50.7, 89.9],
      [45, 92.6],
      [39.5, 79.6],
      [42, 79.9],
      [44.8, 80.4],
      [49.1, 79.8],
      [51.7, 79.4],
      [36.4, 77.2],
      [40.6, 77.3],
      [44.6, 77.6],
      [49.1, 77],
      [52.6, 77.2],
      [55.4, 76.9],
      [38.5, 75.7],
      [42.4, 75.6],
      [44.7, 75.4],
      [50.9, 74.9],
      [54, 74.7],
      [49.4, 72.6],
      [52.5, 72.5],
      [37.7, 70.9],
      [40.4, 71.1],
      [43.3, 70.8],
      [46.2, 71],
      [55.7, 70.1],
      [49.3, 70.1],
      [38.8, 68.5],
      [42, 68.4],
      [45.1, 68.7],
      [48.1, 68.2],
      [51.3, 68.3],
      [53.8, 69.3],
      [24.3, 69.5],
      [30.6, 69.5],
      [24.3, 74.4],
      [27.4, 75.9],
      [38.5, 62.5]
    ])
      mem2(x, y, -20);
    for (const [x, y, z, k2] of [
      [43.4, 90.6, -20, "jizo"],
      [36.6, 70, -20, "jizo"],
      [56.4, 75.6, -20, "jizo"],
      [47.6, 69.3, -20, "tablet"],
      [40.9, 81.3, -20, "corpse"],
      [52.8, 80.3, -20, "bones"],
      [35.4, 76, -20, "bones"],
      [55.6, 78.2, -20, "mush1"],
      [57.3, 73.2, -20, "mush1"],
      [34.6, 71.3, -20, "mush1"],
      [48.9, 92.6, -20, "mush1"]
    ])
      prop2(k2, x, y, z, k2 === "jizo" || k2 === "tablet" ? { radius: 0.25, height: 1 } : {});
    L2.texts.push({ x: 47.6, y: 69.3, z: -20, text: "灯籠を守った人たちが\nここに眠っている" });
    foe("soldier", 46.9, 87.5, -20, N, { still: 1 });
    foe("soldier", 49.6, 91.6, -20, Wd, { lurk: 1 });
    for (const [x, y] of [
      [43.1, 78.8],
      [51, 71.2],
      [54.2, 78.6],
      [37.1, 72.4]
    ])
      foe("angler", x, y, -20, S, { bait: 1 });
    for (const [x, y] of [
      [41, 74],
      [50.4, 73.6],
      [52.4, 78]
    ])
      foe("moth", x, y, -18.2, S, {});
    item("mirror", 27.5, 69, -19.2, { id: "i_mirror" });
    foe("shield", 27.5, 72.7, -20, N, { still: 1 });
    light2(27.5, 69.4, -17.6, 4.6, CYA2, 0.7);
    foe("archer", 36.6, 60.6, -20, Wd, { range: 13 });
    foe("archer", 36.6, 62.4, -20, Wd, { range: 13 });
    obj({
      type: "gate",
      id: "house",
      minX: 42,
      maxX: 43,
      y: 64,
      bottomZ: 2,
      topZ: 4.6,
      kind: "door",
      flag: "house",
      from: "n"
    });
    g.regionByName.house.extra.push({
      minX: 25,
      minY: 65,
      maxX: 53,
      maxY: 70,
      flag: "house",
      clip: 5.6,
      reveal: 1,
      z: 2
    });
    prop2("irori", 44.4, 61, 2, { radius: 0.55, height: 0.4 });
    light2(44.4, 61.2, 2.7, 6.5, AMB2, 1.25, { flicker: 1 });
    light2(39.5, 60.5, 0.6, 4, AMB2, 0.5);
    prop2("futon", 45.9, 59.7, 2);
    prop2("jar", 41.3, 59.5, 2, { radius: 0.25, height: 0.8 });
    prop2("jar2", 42.1, 59.4, 2, { radius: 0.25, height: 0.8 });
    prop2("crate", 37.6, 63.4, 2, { radius: 0.4, height: 1 });
    prop2("desk", 37.8, 61.6, 2, { radius: 0.35, height: 0.5 });
    L2.texts.push({ x: 37.8, y: 61.6, z: 2, text: "あの人が 帰るまで\n火を 絶やさないこと" });
    obj({ type: "cat", x: 43.1, y: 61.7, z: 2 });
    L2.smoke = [44.6, 60.6, 5.3];
  };

  // src/stage/level.ts
  var makeLevel = () => {
    const W = 140, H = 112, g = new Geometry(W, H);
    const L2 = {
      geometry: g,
      width: W,
      height: H,
      decals: [],
      props: [],
      solids: [],
      enemies: [],
      items: [],
      objects: [],
      lights: [],
      waters: [],
      falls: [],
      texts: [],
      moths: [],
      birds: []
    };
    const R = new Random(77);
    const floorD = (name, x, y, z, o = {}) => L2.decals.push({ name, x, y, z, ...o });
    const wallD = (name, x, y, z, o = {}) => L2.decals.push({ name, x, y, z, face: 1, ...o });
    const prop2 = (name, x, y, z, o = {}) => {
      L2.props.push({ name, x, y, z, ...o });
      if (o.radius) L2.solids.push({ x, y, z, radius: o.radius, height: o.height || 1.6 });
    };
    const obj = (o) => {
      L2.objects.push(o);
      return o;
    };
    const foe = (type, x, y, z, dir, o = {}) => L2.enemies.push({ type, x, y, z, dir, ...o });
    const item = (kind, x, y, z, o) => L2.items.push({ kind, x, y, z, ...o });
    const light2 = (x, y, z, r, c, k = 1, o = {}) => L2.lights.push({ x, y, z, radius: r, color: c, brightness: k, ...o });
    const AMB2 = [1, 0.62, 0.28], CYA2 = [0.3, 0.9, 1], BLU = [0.5, 0.6, 1];
    g.solid(14, 71, 133, 103, -12, "sand", "cliff");
    L2.river = (x) => 94.5 + Math.sin(x * 0.13) * 1.6 + Math.sin(x * 0.37) * 0.6;
    L2.brink = (x) => {
      x = 14 + Math.floor((x - 14) / 3) * 3 + 1;
      return Math.max(
        Math.ceil(L2.river(x) + 3.9),
        Math.round(99.6 + 1.6 * Math.sin(x * 0.17 + 2) + 0.8 * Math.sin(x * 0.41 + 0.5))
      );
    };
    for (let x = 14; x <= 133; x++) g.clear(x, L2.brink(x), x, 103);
    g.solid(12, 71, 19, 83, -6, "rock", "cliff");
    g.solid(7, 80, 13, 101, 2.5, "grass", "cliff");
    g.box(15, 84, 17, 88, -6.4, -6, "planky", "woodf");
    g.box(15, 89, 16, 89, -6.4, -6, "planky", "woodf");
    g.box(16, 90, 16, 90, -6.4, -6, "planky", "woodf");
    g.solid(130, 71, 135, 97, -6, "rock", "cliff");
    g.solid(130, 84, 131, 86, -1, "rock", "cliff");
    g.solid(130, 87, 132, 88, -3.5, "rock", "cliff");
    g.solid(128, 95, 129, 97, -9, "rock", "cliff");
    g.box(129, 81, 129, 87, 1.4, 2, "planky", "woodf");
    g.solid(136, 73, 139, 103, 4, "grass", "cliff");
    g.solid(135, 30, 139, 65, 9, "grass", "cliff");
    g.solid(131, 66, 139, 69, 10, "grass", "cliff");
    g.solid(131, 70, 139, 72, 8, "grass", "cliff");
    g.solid(4, 8, 61, 21, 17, "grass", "cliff");
    g.solid(6, 22, 61, 35, 11, "grass", "cliff");
    g.solid(62, 14, 104, 33, 12, "grass", "cliff");
    g.solid(105, 30, 134, 49, 13, "grass", "cliff");
    g.solid(62, 34, 86, 61, 18, "intile", "brick");
    g.solid(87, 34, 104, 61, 6, "grass", "brick");
    g.solid(105, 50, 134, 65, 9, "grass", "cliff");
    g.solid(4, 36, 59, 70, 2, "street", "brick");
    g.solid(4, 36, 13, 70, 9, "grass", "cliff");
    g.solid(14, 63, 21, 70, 4, "grass", "brick");
    g.solid(22, 69, 53, 70, 2.6, "cope", "brick");
    g.solid(14, 43, 14, 57, 9, "grass", "brick");
    g.solid(19, 43, 20, 50, 8.5, "cope", "brick");
    g.solid(19, 51, 20, 57, 5.45, "cope", "brick");
    g.ramp(15, 43, 18, 57, 2, 7, "n", "street", "brick");
    g.clear(19, 51, 19, 52);
    g.clear(14, 46, 14, 47);
    g.clear(14, 54, 14, 55);
    g.solid(19, 51, 19, 52, 4.3, "street", "brick");
    g.clear(20, 51, 20, 52);
    g.solid(20, 51, 20, 52, 4.66, "street", "brick");
    g.solid(14, 46, 14, 47, 5.83, "street", "brick");
    g.solid(14, 54, 14, 55, 3.17, "street", "brick");
    g.solid(12, 37, 24, 42, 7, "slab", "brick");
    g.solid(12, 36, 24, 36, 11, "grass", "cliff");
    g.clear(21, 43, 24, 47);
    g.clear(25, 36, 33, 47);
    g.box(25, 39, 33, 41, 6.6, 7, "planky", "woodf");
    g.solid(34, 36, 53, 45, 7, "slab", "brick");
    g.solid(34, 36, 53, 36, 11, "grass", "cliff");
    g.carve(40, 43, 41, 45, 2, 5.4, "street", "brick");
    g.solid(21, 48, 33, 57, 5, "roof", "plaster");
    g.solid(36, 58, 47, 64, 5, "roof", "plaster");
    g.solid(37, 55, 46, 57, 2.7, "grass", "brick");
    g.box(34, 58, 35, 58, 4.7, 5.3, "roof", "plaster");
    g.solid(54, 36, 61, 46, 10, "grass", "brick");
    g.solid(50, 54, 61, 61, 5, "slab", "brick");
    g.solid(54, 47, 59, 53, 9, "slab", "brick");
    g.solid(60, 47, 61, 53, 12, "slab", "brick");
    g.ramp(51, 46, 53, 53, 5, 7, "n", "slab", "brick");
    g.solid(50, 46, 50, 53, 7.5, "cope", "brick");
    g.ramp(48, 56, 49, 59, 2, 4, "s", "street", "brick");
    g.solid(48, 60, 49, 61, 4, "street", "brick");
    g.solid(25, 59, 25, 66, 2.5, "cope", "brick");
    g.solid(29, 59, 29, 66, 2.5, "cope", "brick");
    g.solid(25, 66, 29, 66, 2.5, "cope", "brick");
    g.solid(60, 62, 88, 80, -3, "rock", "cliff");
    g.box(60, 62, 88, 80, -3, 0, "slab", "brick");
    g.carve(65, 62, 67, 64, -0.4, 0.01, "metal");
    g.solid(89, 62, 99, 80, 4, "grass", "cliff");
    g.solid(54, 62, 59, 65, 5, "slab", "brick");
    g.carve(54, 66, 59, 69, -2, 2.05, "slab", "brick");
    g.ramp(54, 66, 59, 69, 0, 2, "w", "slab", "brick");
    g.solid(58, 70, 59, 72, 2.4, "cope", "brick");
    g.ramp(55, 66, 57, 69, 5, 6.333, "s", "slab", "brick", 4.3);
    g.solid(54, 70, 54, 70, 2.6, "cope", "brick");
    g.solid(54, 71, 54, 72, -12, "sand", "cliff");
    g.ramp(55, 70, 57, 72, 6.333, 7.333, "s", "slab", "brick");
    g.ramp(55, 73, 57, 74, 7.333, 8, "s", "slab", "brick", 6.4);
    g.box(27, 73, 59, 75, -1, 0, "slab", "brick");
    for (const x of [30, 41, 51]) g.box(x, 74, x + 1, 74, -12, -1, "slab", "brick");
    g.solid(17, 71, 26, 77, 0, "slab", "cliff");
    g.solid(12, 71, 16, 79, 5, "grass", "cliff");
    g.solid(35, 76, 39, 79, -4, "rock", "cliff");
    g.box(37, 75, 39, 75, -12, -1, "slab", "brick");
    g.solid(32, 80, 36, 82, -8, "rock", "cliff");
    g.carve(96, 80, 96, 80, 2, 4.3, "rock", "cliff");
    g.carve(97, 80, 97, 80, 0, 4.3, "rock", "cliff");
    g.carve(98, 80, 98, 80, -2, 4.3, "rock", "cliff");
    g.solid(82, 74, 86, 78, 4, "roof", "plaster");
    g.solid(86, 81, 89, 83, -4, "grass", "cliff");
    g.carve(87, 74, 92, 80, -4, 4.3, "grass", "cliff");
    g.carve(87, 70, 92, 73, -2.6, 4.3, "grass", "cliff");
    g.box(86, 70, 86, 73, 0, 0.9, "cope", "brick");
    g.box(86, 79, 86, 80, 0, 0.9, "cope", "brick");
    L2.split = { minX: 87, minY: 70, maxX: 93, maxY: 81 };
    L2.soft = [
      { minX: 87, minY: 74, maxX: 93, maxY: 81, z: -4 },
      { minX: 87, minY: 70, maxX: 93, maxY: 74, z: -2.6 },
      { minX: 86, minY: 81, maxX: 90, maxY: 84, z: -4 },
      { minX: 90, minY: 81, maxX: 97, maxY: 88, z: -12 }
    ];
    g.solid(
      93,
      69,
      93,
      75,
      6.2,
      "grass",
      "cliff"
    );
    g.solid(93, 79, 93, 80, 6.2, "grass", "cliff");
    g.carve(93, 80, 94, 80, -6, -2.8, "rock");
    g.solid(
      89,
      69,
      92,
      69,
      6.2,
      "grass",
      "cliff"
    );
    g.carve(75, 78, 77, 80, -12, -8.2, "rock", "cliff");
    g.paint(75, 81, 77, 81, -12, "rock", "cliff");
    g.clear(73, 81, 74, 83);
    g.clear(78, 81, 79, 83);
    g.clear(75, 82, 75, 83);
    g.clear(77, 82, 77, 83);
    g.clear(76, 83, 76, 83);
    g.paint(
      76,
      82,
      76,
      82,
      -12,
      "rock",
      "cliff"
    );
    g.box(50, 75, 99, 79, 7, 8, "slab", "brick");
    g.box(50, 75, 99, 75, 7, 8.55, "cope", "brick");
    g.box(50, 79, 99, 79, 7, 8.55, "cope", "brick");
    g.carve(55, 75, 57, 75, 8, 9);
    g.carve(87, 75, 91, 79, 7, 9);
    for (const [x, y] of [
      [50, 75],
      [50, 79],
      [51, 79]
    ])
      g.carve(x, y, x, y, 7, 9);
    for (const [a, b, y] of [
      [69, 72, 75],
      [76, 77, 79],
      [80, 81, 75],
      [95, 97, 75],
      [61, 62, 79]
    ])
      g.carve(a, y, b, y, 8, 9);
    for (const x of [50, 62, 70, 78, 93, 98]) g.box(x, 76, x + 1, 78, x < 60 ? -12 : x > 88 ? 4 : 0, 7, "slab", "brick");
    for (const [x, y] of [
      [66, 78],
      [73, 76],
      [80, 78],
      [98, 78]
    ])
      g.box(x, y, x, y, 8, 9.6, "cope", "brick");
    g.solid(100, 62, 113, 80, 8, "metal", "metalf");
    g.solid(100, 62, 113, 67, 12, "metal", "metalf");
    g.solid(106, 68, 111, 73, 10.5, "metal", "metalf");
    g.ramp(102, 71, 105, 72, 8, 10.5, "e", "metal", "metalf");
    g.solid(114, 66, 130, 80, 6, "grass", "cliff");
    g.solid(100, 74, 100, 74, 9, "metal", "metalf");
    g.solid(100, 80, 108, 80, 8.55, "metal", "metalf");
    g.box(109, 81, 116, 83, 7.6, 8, "planky", "woodf");
    g.ramp(117, 81, 122, 82, 5, 8, "w", "planky", "woodf", 0, 0.5);
    g.box(123, 81, 127, 84, 4.6, 5, "planky", "woodf");
    g.ramp(117, 83, 122, 84, 2, 5, "e", "planky", "woodf", 0, 0.5);
    g.box(103, 81, 116, 87, 1.5, 2, "planky", "woodf");
    g.carve(107, 85, 109, 87, 1.5, 2);
    g.box(110, 81, 123, 89, -4.5, -4, "planky", "woodf");
    g.box(97, 81, 104, 89, -4.5, -4, "planky", "woodf");
    g.box(96, 82, 96, 82, -4.5, -4, "planky", "woodf");
    g.solid(101, 90, 106, 92, -8, "rock", "cliff");
    for (const [x, y, z] of [
      [103, 87, 1.5],
      [116, 87, 1.5],
      [103, 83, 1.5],
      [110, 89, -4.5],
      [123, 89, -4.5],
      [97, 89, -4.5],
      [104, 89, -4.5],
      [127, 84, 4.6],
      [14.6, 84.4, -6.4],
      [17.3, 84.4, -6.4],
      [14.6, 87.9, -6.4],
      [17.3, 87.9, -6.4]
    ])
      L2.props.push({ name: "mast", x: x + 0.5, y: y + 0.9, z, down: 1 });
    g.region("pump", { solid: 1 });
    g.room("pump", 100, 72, 121, 79, -4, -0.6, "metal", "metalf");
    g.box(107, 76, 108, 79, -4, -2.5, "metal", "metalf");
    g.box(
      109,
      72,
      109,
      73,
      -4,
      -2.5,
      "metal",
      "metalf"
    );
    for (const [a, b] of [
      [120, 121],
      [101, 102]
    ]) {
      g.carve(a, 80, b, 80, -4, -1.2, "metal");
      g.addCells("pump", a, 80, b, 80, -1.2, -4);
    }
    g.region("fallcave", { solid: 1 });
    g.room("fallcave", 93, 74, 97, 79, -6, -2.6, "rock", "cave");
    g.carve(93, 80, 94, 80, -6, -2.8, "rock");
    g.addCells("fallcave", 93, 80, 94, 80, -2.8, -6);
    g.room("fallcave", 93, 72, 93, 73, -6, -3.4, "rock", "cave");
    g.room("fallcave", 90, 66, 96, 71, -6, -3.1, "intile", "inwall");
    g.room("fallcave", 84, 66, 89, 66, -6, -3.4, "rock", "cave");
    g.room("fallcave", 85, 76, 92, 76, -6, -4.1, "rock", "cave");
    g.region("shrine", { solid: 1 });
    g.room("shrine", 83, 75, 85, 77, 0, 3.2, "planky", "inwall");
    g.carve(84, 78, 85, 78, 0, 2.6, "slab");
    g.addCells("shrine", 84, 78, 85, 78, 2.6, 0);
    g.carve(84, 76, 84, 77, -6, 0.1, "rock");
    g.addCells("fallcave", 84, 76, 84, 77, 0.6, -6);
    g.region("cave", { pillars: 1 });
    const cv = (x0, y0, x1, y1, a, b, m = "dirt") => g.room("cave", x0, y0, x1, y1, a, b, m, "cave");
    cv(43, 62, 51, 69, -12, -8);
    g.carve(45, 70, 47, 70, -12, -8.6, "dirt");
    g.addCells("cave", 45, 70, 47, 70, -8.6, -12);
    g.box(43, 62, 44, 63, -12, -8, "dirt", "cave");
    g.box(50, 68, 51, 69, -12, -8, "dirt", "cave");
    for (let i = 0; i < 16; i++) {
      const x = 44 - i, z = -12 + i * 0.65625;
      if (x < 43) cv(x, 66, x, 68, Math.floor(z * 2) / 2 - 0.5, Math.min(1.1, z + 4));
    }
    g.ramp(29, 66, 42, 68, -12 + 2 * 0.65625, -1.5, "w", "slab", "cave");
    g.ramp(43, 66, 44, 68, -12, -12 + 2 * 0.65625, "w", "slab", "cave");
    cv(25, 67, 28, 69, -1.5, 1.1, "slab");
    g.carve(26, 60, 28, 65, -1.5, 2.6);
    g.addCells("cave", 26, 64, 28, 66, 1.4, -1.5);
    g.ramp(26, 60, 28, 65, -1.5, 2, "n", "slab", "brick");
    cv(26, 66, 28, 66, -1.5, 1.1, "slab");
    g.box(25, 66, 29, 66, 1.1, 2.5, "cope", "brick");
    g.carve(27, 66, 27, 66, 1.75, 2.6, "slab", "brick");
    g.carve(27, 67, 27, 68, 1.75, 2.1, "slab", "brick");
    g.carve(27, 69, 27, 70, 1.75, 2.2, "slab", "brick");
    g.carve(22, 69, 23, 70, 2, 2.7, "street", "brick");
    for (const [x, z] of [
      [31, -1.4],
      [35, -4.2],
      [39, -6.8]
    ])
      g.carve(x, 69, x, 70, z, z + 1.5);
    cv(52, 63, 57, 66, -12, -8.6);
    cv(56, 59, 63, 69, -12, -6.4);
    g.box(59, 64, 60, 65, -12, -6.4, "dirt", "cave");
    g.box(56, 67, 57, 69, -12, -6.4, "dirt", "cave");
    cv(64, 58, 76, 71, -12, -4.2, "slab");
    g.box(64, 58, 76, 60, -12, -8, "slab", "brick");
    g.ramp(58, 59, 63, 60, -12, -8, "e", "slab", "brick");
    g.box(64, 61, 64, 64, -12, -6.4, "slab", "cave");
    g.box(64, 68, 64, 71, -12, -4.2, "slab", "cave");
    cv(77, 62, 78, 64, -12, -8.6, "slab");
    cv(79, 61, 87, 71, -12, -7.6, "slab");
    g.box(79, 61, 80, 61, -12, -7.6, "slab", "cave");
    g.box(86, 69, 87, 71, -12, -7.6, "slab", "cave");
    g.carve(81, 65, 83, 67, -7.6, 0.1);
    g.addCells("cave", 81, 65, 83, 67, -0.4, -12);
    g.addCells("cave", 81, 65, 83, 67, -0.3, -12);
    cv(82, 56, 83, 60, -12, -6.4, "slab");
    g.ramp(82, 55, 83, 60, -12, -9, "n", "slab", "brick");
    g.region("cist");
    const cs = (x0, y0, x1, y1, a, b, m = "intile", f = "brick") => g.room("cist", x0, y0, x1, y1, a, b, m, f);
    cs(64, 36, 96, 54, -15, -4.6, "slab");
    cs(82, 55, 83, 55, -9.4, -6, "slab");
    g.ramp(82, 55, 83, 60, -12, -9, "n", "slab", "brick");
    const wk = (x0, y0, x1, y1) => g.box(x0, y0, x1, y1, -9.6, -9, "grate", "metalf");
    wk(64, 52, 85, 54);
    wk(64, 38, 66, 51);
    wk(64, 36, 70, 38);
    wk(67, 44, 77, 46);
    wk(80, 44, 96, 46);
    wk(94, 36, 96, 47);
    wk(87, 49, 91, 51);
    wk(89, 47, 89, 48);
    for (const [x, y] of [
      [70, 48],
      [80, 48],
      [86, 40],
      [72, 40],
      [92, 52]
    ])
      g.box(x, y, x + 1, y + 1, -15, -4.6, "slab", "brick");
    g.ramp(67, 49, 69, 50, -10.5, -9, "w", "slab", "brick");
    g.ramp(70, 50, 79, 51, -15, -10.5, "w", "slab", "brick");
    g.box(67, 51, 69, 51, -15, -10.5, "slab", "brick");
    g.ramp(67, 50, 69, 51, -10.5, -9, "w", "slab", "brick");
    g.region("throat");
    g.room("throat", 79, 35, 80, 35, -15, -13.2, "slab", "brick");
    g.room("throat", 77, 31, 82, 34, -15, -12, "intile", "inwall");
    g.region("shaft", { deep: 1 });
    const sf = (x0, y0, x1, y1, a, b, m = "slab", f = "brick") => g.room("shaft", x0, y0, x1, y1, a, b, m, f);
    sf(90, 35, 91, 35, -15, -12.2);
    sf(86, 24, 103, 34, -15, 4);
    g.box(86, 24, 88, 34, -15, 0, "slab", "brick");
    g.box(101, 24, 103, 31, -15, -7.5, "slab", "brick");
    g.ramp(89, 27, 100, 29, -15, -7.5, "e", "slab", "brick", 0, 1.2);
    g.ramp(89, 24, 100, 26, 0, -7.5, "e", "slab", "brick", 0, 1.2);
    sf(94, 23, 95, 23, -3.44, -0.4);
    g.addCells("shaft", 94, 23, 95, 23, 4, -3.44);
    sf(86, 33, 88, 43, 0, 3.6, "slab", "inwall");
    for (const [i, c] of g.regionByName.shaft.cells) if (i % W < 89 && i / W > 35) c.solid = 1;
    g.region("f1", { solid: 1 });
    g.region("f2", { floor: 6, last: 59 });
    g.region("f3", { floor: 12, last: 59 });
    const F3 = (n, x0, y0, x1, y1, a, b, m = "intile") => g.room(n, x0, y0, x1, y1, a, b, m, "inwall");
    F3("f1", 64, 40, 84, 59, 0, 5.4);
    F3("f1", 85, 41, 85, 42, 0, 3.2);
    g.addCells("shaft", 85, 41, 85, 42, 3.2, 0);
    for (const y of [41, 42]) g.regionByName.shaft.cells.get(y * W + 85).solid = 1;
    g.carve(72, 60, 76, 61, 0, 5, "slab", "brick");
    g.addCells("f1", 72, 60, 76, 61, 5, 0);
    F3("f2", 64, 40, 84, 59, 6, 11.4);
    F3("f3", 64, 40, 84, 59, 12, 17.2);
    g.carve(64, 45, 66, 56, 0, 6.05);
    g.ramp(64, 45, 66, 56, 0, 6, "n", "slab", "brick", 0);
    g.carve(70, 46, 79, 55, 5.4, 6);
    g.carve(81, 56, 83, 58, 5.4, 6);
    g.box(79, 51, 79, 59, 0, 5.4, "intile", "inwall");
    g.box(80, 40, 81, 45, 6, 8.4, "slab", "brick");
    g.carve(82, 43, 84, 54, 11.4, 12.05);
    g.ramp(82, 43, 84, 54, 6, 12, "n", "slab", "brick", 5.4);
    g.box(82, 40, 84, 42, 6, 11.4, "slab", "brick");
    for (const [x0, y0, x1, y1] of [
      [67, 40, 79, 43],
      [67, 44, 68, 48],
      [67, 50, 68, 55],
      [81, 46, 81, 55],
      [64, 54, 65, 55],
      [69, 56, 76, 56],
      [78, 56, 84, 56]
    ])
      g.carve(x0, y0, x1, y1, 11.4, 12);
    g.box(76, 42, 77, 43, 11.4, 12, "plankx", "woodf");
    g.box(78, 42, 81, 42, 11.4, 12, "planky", "woodf");
    g.carve(80, 43, 81, 45, 11.4, 12);
    g.carve(62, 49, 63, 50, 12, 15, "slab", "brick");
    g.addCells("f3", 62, 49, 63, 50, 15, 12);
    g.carve(68, 60, 69, 61, 12, 15, "slab", "brick");
    g.addCells("f3", 68, 60, 69, 61, 15, 12);
    g.box(68, 62, 69, 62, 5.4, 6, "slab", "brick");
    g.box(68, 62, 70, 64, 11.2, 12, "slab", "brick");
    g.ramp(71, 62, 82, 63, 12, 18, "e", "slab", "brick", 0, 0.9);
    g.box(83, 62, 85, 63, 17.1, 18, "slab", "brick");
    g.box(62, 57, 86, 57, 18, 19.4, "cope", "brick");
    g.carve(73, 57, 75, 57, 18, 20);
    g.box(62, 34, 86, 34, 18, 19, "cope", "brick");
    g.box(62, 35, 62, 56, 18, 18.7, "cope", "brick");
    g.box(86, 35, 86, 56, 18, 18.7, "cope", "brick");
    g.box(73, 44, 75, 46, 18, 20.6, "slab", "brick");
    g.solid(43, 99, 50, 103, -20, "rock", "cliff");
    g.solid(41, 99, 52, 101, -20, "rock", "cliff");
    g.region("grave", { solid: 1 });
    const gv = (x0, y0, x1, y1, b, m = "dirt", f = "cave") => g.room("grave", x0, y0, x1, y1, -20, b, m, f), gx = (x0, y0, x1, y1, b, f = "cave") => g.box(x0, y0, x1, y1, -20, b, "dirt", f);
    gv(46, 94, 47, 98, -17);
    gv(42, 85, 51, 93, -15.6);
    gv(46, 82, 47, 84, -17);
    gx(42, 85, 43, 85, -15.6);
    gx(51, 85, 51, 87, -15.6);
    gx(42, 92, 43, 93, -15.6);
    gx(50, 93, 51, 93, -15.6);
    gv(34, 67, 57, 81, -14.6);
    gx(34, 67, 36, 68, -14.6);
    gx(34, 69, 34, 70, -14.6);
    gx(55, 67, 57, 68, -14.6);
    gx(57, 69, 57, 70, -14.6);
    gx(34, 80, 37, 81, -14.6);
    gx(34, 78, 34, 79, -14.6);
    gx(56, 79, 57, 81, -14.6);
    gx(53, 81, 55, 81, -14.6);
    gv(32, 72, 33, 74, -17);
    gv(23, 68, 31, 76, -15.4, "intile", "inwall");
    g.box(26, 68, 28, 69, -20, -19.2, "slab", "brick");
    g.ramp(26, 70, 28, 71, -20, -19.2, "n", "slab", "brick");
    gv(24, 63, 25, 67, -17, "slab", "inwall");
    gv(24, 60, 37, 62, -17, "slab", "inwall");
    gv(38, 60, 40, 62, 1.5, "slab", "cave");
    g.region("house", { solid: 1, floor: 2, last: 63 });
    g.room("house", 37, 59, 46, 63, 2, 4.6, "planky", "inwall");
    g.carve(39, 60, 39, 60, 1.4, 2.05);
    g.carve(42, 64, 43, 64, 2, 4.6, "planky");
    g.addCells("house", 42, 64, 43, 64, 4.6, 2);
    for (const [x0, x1, y0, yr, y1, z] of [
      [21, 33, 48, 51, 57, 5],
      [36, 47, 58, 60, 64, 5],
      [82, 86, 74, 75, 78, 4]
    ]) {
      g.paint(x0, y0, x1, yr - 1, z, "roofn");
      for (let x = x0; x <= x1; x++) {
        floorD("ridge", x, yr - 0.34, z);
        wallD("eave", x, y1 + 1, z);
      }
      floorD("ridgecap", x0, yr - 0.5, z);
      floorD("ridgecap", x1 + 0.3, yr - 0.5, z);
    }
    g.paint(63, 35, 85, 56, 18, "arenaf");
    for (let y = 76; y < 91; y++)
      for (let x = 45; x < 48; x++) if (hash(x, y, 4) > (y > 86 ? 0.45 : 0.1)) g.paint(x, y, x, y, -12, "slab");
    for (let y = 97; y < 99; y++) for (let x = 45; x < 48; x++) if (hash(x, y, 4) > 0.2) g.paint(x, y, x, y, -12, "slab");
    const pave = (x0, y0, x1, y1, q = 0.22) => g.each(x0, y0, x1, y1, (x, y) => {
      if (hash(x, y, 6) > q) g.paint(x, y, x, y, -20, "slab");
    });
    pave(46, 82, 47, 100, 0.12);
    pave(46, 73, 47, 81);
    pave(32, 72, 45, 74, 0.3);
    levelContent(L2, { g, R, floorD, wallD, prop: prop2, obj, foe, item, light: light2, AMB: AMB2, CYA: CYA2, BLU });
    g.finish();
    for (const c of g.regionByName.house.cells.values()) c.floor = c.groundFloor = 2;
    return L2;
  };

  // src/stage/places.ts
  var ALL = Infinity;
  var inBox = (p, [x0, x1, y0, y1, z0 = -ALL, z1 = ALL], grow = 0) => p.x > x0 - grow && p.x < x1 + grow && p.y > y0 - grow && p.y < y1 + grow && p.z > z0 && p.z < z1;
  var PLACES = {
    // ---------------------------------------------------------------- 高さ
    river: -12,
    // 谷の川べり
    bottom: -22,
    // これより下へ落ちたら戻れない
    graveRoof: -15.6,
    // 墓場の天井。この下に川の水はない
    aboveAll: 24,
    // 塔より高い。地面の断面を見せ終わる高さ
    // ---------------------------------------------------------------- どこにいるか
    // 部屋の名前 → 場所の名前
    regionZone: {
      cave: "cave",
      grave: "grave",
      cist: "cist",
      shaft: "cist",
      throat: "cist",
      f1: "tower",
      f2: "tower",
      f3: "tower",
      pump: "works",
      fallcave: "works"
    },
    // 部屋の外。上から順に調べ、どれにも入らなければ広場
    zones: [
      ["roof", [61, 88, -ALL, 66, 11.5, ALL]],
      ["works", [99.5, ALL, -ALL, ALL, -7, ALL]],
      ["works", [96, ALL, 80.5, ALL, -7, 3]],
      ["canyon", [-ALL, ALL, -ALL, ALL, -ALL, -7]],
      ["aqua", [49, ALL, 70, ALL, 6.4, ALL]],
      ["town", [-ALL, 40, -ALL, 71, -1, ALL]],
      ["town", [-ALL, 59.5, -ALL, 71, 0.9, ALL]]
    ],
    plazaFrom: 60,
    // 広場の名前は、ここより東で出す
    pastBridge: 80,
    // 壊れた橋より東
    // ---------------------------------------------------------------- 大灯と、鳥と戦う塔の頂
    greatLamp: {
      x: 74.5,
      y: 45.5,
      z: 18,
      brazier: [74.5, 46.3, 20.6],
      fire: [74.5, 46, 22],
      front: { x: 74.5, y: 48.2, z: 18 },
      // 最後の思い出が現れる所
      look: { x: 74.5, y: 47, z: 20.5, zoom: 1.35 },
      epilogue: { x: 75.4, y: 50.4, z: 18.4, zoom: 0.44, from: 53 },
      orb: [74.5, 46.4, 24.4]
      // 鳥から出た火が帰る所
    },
    arena: {
      walk: [64.2, 84.8, 36.2, 55.8],
      leap: [64.4, 84.6, 36.4, 55.4],
      leapAim: [64.6, 84.4, 36.6, 55],
      spitAim: [64.6, 84.4, 36.6, 55.4],
      rim: { x: 64.1, y0: 44, y1: 55, start: [63.9, 50.5] },
      // 戦う前の鳥がとまる縁
      rimSeenFrom: [40, 62],
      // この間にいる相手をのぞき込む
      bird: { x: 73.9, y: 39.5 },
      // 戦いの始まりに鳥が立つ所
      intro: { x: 74.5, y: 39.8, z: 19.6, zoom: 0.44 }
    },
    towerPan: { x: 74.5, y: 58, startZ: 2, endZ: 20, zoom: 1.15 },
    // 灯をともした後、塔を見上げる
    // ---------------------------------------------------------------- 仕掛けの場面
    firstLadder: { look: { x: 67.4, y: 62.6, z: 0, zoom: 1.12 } },
    // 内側からかんぬきを外す戸。出た所を一度見せる
    doors: { shrine: { x: 79.4, y: 71.4, z: 0, zoom: 1.1 }, house: { x: 37.6, y: 66.4, z: 2, zoom: 1.12 } },
    greatGate: {
      look: { x: 74.5, y: 61.5, z: 1.5, zoom: 1.6 },
      slab: { x: 69, y: 62.5, zoom: 1.45 },
      // 続いて、塔の外を上がる昇降台
      sound: [74.5, 61, 1],
      dust: [72, 61.8, 5],
      // x, y, 幅
      open: [74.5, 61],
      // 開いた門から 1 階へ差す夕日
      beams: [
        [76.4, 56.4, 0.07],
        [76.6, 55.6, 0.09]
      ],
      lights: [
        [74.8, 59.6, 1.6],
        [77, 54.6, 1.2]
      ],
      motes: [73, 60.5, 0.3]
    },
    towerLift: { chainY: 62.16, chainTop: 18 },
    well: {
      look: { x: 82.5, y: 66.5, z: -9, zoom: 1 },
      sound: [82.5, 66, -2],
      beam: [82.5, 67.2, -6],
      core: [82.4, 67.2, -6],
      spot: [82.5, 66.5, -11.96],
      light: [82.5, 66.6, -10.8],
      motes: [82.5, 66.4, -11.5],
      behind: [80.1, 84.9, 54, 66.9]
      // ここに立つ人が光に隠れないよう、光を弱める
    },
    pool: {
      look: { x: 27.5, y: 64.5, z: 0, zoom: 1 },
      gushSound: [27.5, 65, 0],
      sound: [27.5, 63, 1],
      open: [27.5, 61],
      spray: [26.1, 65, -0.9],
      splash: [25.6, 67, -1.45],
      sheet: [27.5, 66.05, -0.45],
      foam: [27.5, 66.5, -1.2],
      beams: [
        [27.5, 65.4, -0.2],
        [27.2, 65.4, -0.2]
      ],
      spot: [27.5, 66.6, -1.46],
      lights: [
        [27.5, 65.6, 0.2],
        [27.5, 61.5, 2.6]
      ],
      motes: [27.5, 65, -1.2]
    },
    cistern: {
      look: { x: 80, y: 42, z: -11, zoom: 1.7 },
      sound: [80, 45, -12],
      ripples: [66, 38, 28, 15]
      // x, y, 幅, 奥行き
    },
    greatFall: { look: { x: 93.5, y: 82, z: -4.6, zoom: 1 }, open: [93.5, 82] },
    bridge: { end: [74.8, 80, 6.5], sound: [77, 2], dropped: [77.5, 8] },
    // 跳ね橋の壊れた端: y0, y1, z0
    drawbridge: { y0: 76, y1: 79 },
    longLadder: { startZ: -16.2, endZ: 1.42 },
    // この間は、地面の断面を見せる
    // 樽を転がす相手が、狙ってくる範囲
    rollers: { roller: [13, 22, 43.5, 63, 1.4, 7], roller2: [88, ALL, -ALL, 32, -14, -0.2] },
    lastMemory: { id: "m11", at: [96, 69.7, 4.4] },
    mirrorRoom: [-ALL, 32, -ALL, ALL, -ALL, -19],
    // ---------------------------------------------------------------- 一度だけ見せる眺め
    hub: { x: 73.4, y: 63.4, z: 0, zoom: 1.22, near: 14.5 },
    boat: { from: [19, 35, 56.5, 68.8, 1.3, 2.7], look: { x: 24.4, y: 68.6, z: 0, zoom: 1.1 } },
    bird: { from: [46.5, 54, 37, 48.5, 6, 7.4], look: { x: 58.4, y: 43.4, z: 7, zoom: 1.12 } },
    // ---------------------------------------------------------------- 描画だけが使う場所
    // 開いた近道から広場の灯へ、床の溝を走る光
    grooves: {
      s1: [
        [60.5, 62.7],
        [60.5, 65.1],
        [73.4, 65.1]
      ],
      s4: [
        [66.5, 65.1],
        [66.5, 65.6],
        [73.4, 65.6]
      ],
      s3: [
        [74.5, 62.2],
        [74.5, 65.4]
      ],
      s2: [
        [80.9, 65.7],
        [75.6, 65.7]
      ],
      s5: [
        [60, 66.2],
        [73.6, 66.2]
      ]
    },
    groovesMid: [67, 65.4],
    // 部屋の窓: x, y, 窓の高さ, 床の高さ
    windows: {
      f1: [
        [69, 40, 3.4, 0],
        [80, 40, 3.4, 0]
      ],
      f2: [[69, 40, 9.2, 6]],
      f3: [[75, 40, 15.4, 12]],
      shaft: [
        [93, 24, 1.4, -4.5],
        [98, 24, 1.4, -4.5]
      ],
      cist: [[94.2, 36, -7, -9]]
    },
    // 頭上の水道橋と階段。下や陰を歩く間は消して見せる
    overhead: {
      pit: [88.9, 99.6, 73.6, 80.2, 3.4, 5.6],
      // 流れのあるくぼ地
      plaza: [59.4, 89.2, 66.9, 80.4],
      stairs: [53.4, 60.4, 65.7, 70.6],
      below: 2.7,
      bridgeTiles: [50, 75, 99, 79],
      stairTiles: [55, 66, 57, 74],
      stairWall: [69, 75]
    },
    // 地下へ降りる間も中を見せない建物: x0, y0, x1, y1, 高さ
    closedHouses: [
      [61, 34, 87, 61],
      [36, 58, 47, 64],
      [82, 74, 86, 78, 4.6]
    ],
    // 谷の縁から墓場へ降りる口
    graveMouth: { x: 46.5, brink: 98.8, half: 7.4, z: -12.4, clear: { y: 96, half: 11 } },
    nearBank: 114,
    // 谷の手前の岸が始まる行
    // 題名の画面でカメラが回る道
    titlePath: [
      [74.5, 26],
      [74.5, 47],
      [74.5, 63],
      [57, 60],
      [33, 57],
      [37, 80],
      [70, 92],
      [108, 88],
      [112, 70],
      [92, 58]
    ],
    picture: { x0: 5, s0: -7, w: 130, h: 118 }
    // 最後の絵に写す範囲
  };

  // src/rules/player/player_config.ts
  var PLAYER_CONFIG = {
    run: 5.6,
    acceleration: 62,
    deceleration: 74,
    dashTime: 0.17,
    dashSpeed: 23.4,
    dashInvincible: 0.183,
    dashCost: 28,
    // stamina is counted in actions; one is allowed while anything is left. A full bar without upgrades: 5 cuts, or 4 dodges, or one exchange (combo 64 + dodge 28) and one last action.
    // A charged blow: the first cut 18, holding the stance `hold` a second, the blow 40. Let go at once it does as much harm for its breath as three cuts; who stands waiting in the stance pays for it, and when nothing is left the arm comes down. Every upgrade adds one to at least one count: 6 cuts and 5 dodges, 7 cuts, 8 cuts and 6 dodges …
    // Out of breath: 1.3 s until the next action. Away from enemies breath comes back twice as fast. A dodge at the last moment gives back what it cost, and so does most of a charged blow that breaks a guard: that is what it is for.
    stamina: {
      base: 100,
      perUpgrade: 17,
      rate: 44,
      calm: 84,
      hold: 22,
      wait: 0.45,
      calmWait: 0.25,
      out: 0.9,
      floor: -20,
      perfect: 28,
      guard: 28
    },
    light: [
      {
        windup: 0.055,
        active: 0.085,
        recovery: 0.16,
        damage: 20,
        cost: 18,
        lunge: 0.55,
        reach: 1.85,
        half: 1.15,
        push: 6.2
      },
      {
        windup: 0.055,
        active: 0.085,
        recovery: 0.16,
        damage: 20,
        cost: 18,
        lunge: 0.6,
        reach: 1.85,
        half: 1.15,
        push: 6.2
      },
      {
        windup: 0.085,
        active: 0.1,
        recovery: 0.27,
        damage: 32,
        cost: 28,
        lunge: 1,
        reach: 2.05,
        half: 1.4,
        push: 10.5
      }
    ],
    thrust: {
      windup: 0.04,
      active: 0.12,
      recovery: 0.2,
      damage: 27,
      cost: 18,
      lunge: 1.55,
      reach: 2.15,
      half: 0.5,
      push: 6
    },
    heavy: {
      windup: 0.08,
      active: 0.12,
      recovery: 0.32,
      damage: 38,
      fullDamage: 60,
      cost: 40,
      lunge: 0.9,
      reach: 2.25,
      half: 1.62,
      push: 12
    },
    // A blow that lands ends whatever you were doing. A light one: you stagger. A heavy one (it throws you `push` or further): you are on the ground and have to get up. You may roll away before you may cut.
    flinch: { time: 0.46, dash: 0.3 },
    down: { push: 8, time: 0.9, dash: 0.5 },
    blow: 1.18,
    soft: 1.25,
    deep: 2.2,
    chargeAt: 0.2,
    chargeFull: 0.55,
    shotCooldown: 0.26,
    shotDamage: 13,
    healTime: 1,
    healAt: 0.6,
    healAmount: 50,
    // the four things: a flame that lights but hardly hurts; the first instant of a dodge that turns arrows; a stolen lantern that eats life; three embers home
    wave: { damage: 5, speed: 15.5, life: 0.56 },
    turn: 0.075,
    mask: { drain: 3, speed: 3.1 },
    ember: { count: 3, time: 1.5 }
  };

  // src/rules/game_state.ts
  var freshState = () => ({
    // 時間と、画面を止める・遅くする・揺らす効果
    time: 0,
    realTime: 0,
    // 止めたり遅くしたりしない時間
    stop: 0,
    slow: 0,
    shake: 0,
    shakeTime: 0,
    shakeStart: 0,
    shakeDuration: 0,
    kickX: 0,
    kickY: 0,
    hurtFlash: 0,
    timers: [],
    // runAfter の予約
    // 進み具合
    flags: {},
    stats: { time: 0, deaths: 0, kills: 0 },
    seen: {},
    loop: 0,
    lampLit: 0,
    ember: PLAYER_CONFIG.ember.count,
    lost: null,
    // 落とした火の粉
    path: [],
    // 歩いた道（結末の絵に使う）
    pathTime: 0,
    deaths: [],
    safe: null,
    // 続きを始める場所
    safeTime: 0,
    saveTime: 0,
    slain: {},
    loadSlain: null,
    // 主人公のまわり
    dead: null,
    grace: 0,
    prompt: null,
    // いま調べられる物
    useTime: 0,
    lampTime: 0,
    gainTime: 0,
    zone: null,
    zoneTime: 0,
    region: null,
    hubShot: 0,
    atBridgeEnd: false,
    // 跳ね橋の端に立っている
    bridgeEndTime: 0,
    grooves: {},
    wind: 0.6,
    // 敵
    boss: null,
    bossOn: 0,
    tokens: 0,
    crowd: 0,
    lastStrike: 0,
    // 飛んでいる物、広がる物、見えるだけの物
    shots: [],
    fires: [],
    flames: [],
    waves: [],
    heads: [],
    effects: [],
    telegraphs: [],
    // 演出
    sequence: null,
    lock: 0,
    memory: null,
    slice: null,
    sliceUp: 0,
    gush: 0,
    cameraTarget: null,
    panTower: 0,
    panTime: 0,
    terrainVersion: 0,
    // 壁や床の形が変わった回数。描画はこの数が変わったら切り口を作り直す
    reveal: null,
    // 新しく開いた所。切り口はここから広がる
    view: null,
    // 画面に写っている範囲 [中心 x, 中心 y - z, 幅の半分, 高さの半分]。入力の input.view で受け取る
    orb: null,
    dawn: 0,
    ended: 0,
    ending: null
  });
  var game = {
    frame: 0,
    random: new Random(20261227),
    // ルールから外への知らせ。src/app/main.ts が、音・描画・画面の表示につなぐ。つながなければ、何も起きない
    sfx: () => {
    },
    // 音
    vib: () => {
    },
    // 振動
    say: () => {
    },
    // せりふと説明
    pop: () => {
    },
    // 手に入れた物
    show: () => {
    },
    // 画面の知らせ: 'zone' 'boss' 'bossWin' 'breath'（息切れ）'warp'（遠くへ移った）
    addParticle: () => {
    },
    // 見えるだけの粒を 1 つ出す
    stepParticles: () => {
    },
    // その粒を進める
    openRest: () => {
    },
    // 休む画面を開く
    found: null,
    // 大事な物を見つけた画面を開く
    onSave: null,
    // 記録を残す
    memoryOf: (id) => ({ id, order: 0, text: "", length: 5, actors: [] }),
    // 町の記憶の場面を引く。描画がなければ、長さだけの場面
    foes: [],
    solidsAt: [],
    flow: { distance: null, node: -1, time: 0 }
  };
  var resetState = () => {
    Object.assign(game, freshState());
    Object.assign(game.flow, { distance: null, node: -1, time: 0 });
  };
  var random = (a = 1, b) => b === void 0 ? game.random.next() * a : a + (b - a) * game.random.next();

  // src/rules/effects.ts
  var burstParticles = (x, y, z, n, c, o = {}) => {
    const sp = o.speed ?? 5, up2 = o.upSpeed ?? 3;
    for (let i = 0; i < n; i++) {
      const a = o.dir === void 0 ? random(TAU) : o.dir + (random() - 0.5) * (o.spread ?? 1.6), s = sp * (0.35 + random() * 0.9);
      const cc = Array.isArray(c) ? c[random() * c.length | 0] : c;
      game.addParticle(
        x + (random() - 0.5) * 0.3,
        y + (random() - 0.5) * 0.3,
        z + random() * 0.4,
        Math.cos(a) * s,
        Math.sin(a) * s,
        up2 * (0.3 + random() * 0.9),
        (o.life ?? 0.5) * (0.6 + random() * 0.8),
        o.size ?? (random() < 0.4 ? 2 : 1),
        cc,
        o
      );
    }
  };
  var addEffect = (f) => {
    game.effects.push({ age: 0, ...f });
  };
  var addRing = (x, y, z, r, c, life = 0.3, w = 3) => addEffect({ kind: "ring", x, y, z, radius: r, color: c, life, width: w });
  var shakeScreen = (m, t = 0.25) => {
    game.shake = Math.max(game.shake, m);
    game.shakeTime = Math.max(game.shakeTime, t);
    game.shakeStart = game.shake;
    game.shakeDuration = game.shakeTime;
  };
  var freezeTime = (t) => {
    game.stop = Math.max(game.stop, t);
  };
  var pushCamera = (a, px2) => {
    game.kickX = game.kickX + Math.cos(a) * px2;
    game.kickY = game.kickY + Math.sin(a) * px2;
  };
  var stepFx = (dt) => {
    game.stepParticles(dt);
    let j = 0;
    for (const f of game.effects) {
      f.age += dt;
      if (f.age < f.life) game.effects[j++] = f;
    }
    game.effects.length = j;
  };

  // src/rules/sequence.ts
  var playSequence = (len, f, end, o = {}) => {
    game.sequence = { time: 0, length: len, update: f, end, ...o };
    game.lock = o.free ? 0 : 1;
  };
  var runAfter = (t, f) => game.timers.push({ time: t, action: f });
  var stepSequence = (dt) => {
    for (let i = game.timers.length - 1; i >= 0; i--)
      if ((game.timers[i].time -= dt) <= 0) {
        const f = game.timers[i].action;
        game.timers.splice(i, 1);
        f();
      }
    const s = game.sequence;
    if (!s) return;
    s.time += dt;
    s.update(s.time, dt);
    if (s.time >= s.length) {
      game.sequence = null;
      if (!s.keepLock) game.lock = 0;
      if (!s.free) game.grace = game.time + 0.6;
      s.end?.();
    }
  };

  // src/rules/save.ts
  var saveGame = () => {
    const p = game.player, { lost } = game;
    const s = {
      v: 3,
      ember: game.ember,
      at: game.safe && !p.dead ? {
        ...game.safe,
        hp: Math.max(1, Math.round(p.health)),
        drops: p.drops,
        ammo: Math.floor(p.ammo),
        slain: Object.keys(game.slain)
      } : null,
      flags: game.flags,
      got: game.items.filter((i) => i.got).map((i) => i.id),
      lv: { hp: p.upgrades.health, st: p.upgrades.stamina, at: p.upgrades.attack },
      loop: game.loop || 0,
      sparks: p.sparks,
      lost: lost && { x: lost.x, y: lost.y, z: lost.z, n: lost.amount, t: lost.age },
      lit: game.lampLit,
      stats: game.stats,
      path: game.path.slice(-2600),
      deaths: game.deaths.slice(-60),
      seen: game.seen
    };
    game.onSave?.(s);
    return s;
  };
  var nextLoopSave = (s) => {
    const keep2 = new Set(game.level.items.filter((i) => i.kind !== "spark" && i.kind !== "handle").map((i) => i.id));
    return {
      v: 3,
      loop: (s.loop || 0) + 1,
      lv: s.lv,
      got: (s.got || []).filter((i) => keep2.has(i)),
      sparks: s.sparks || 0,
      lost: null,
      lit: 0,
      flags: {},
      stats: {},
      seen: { ...s.seen, boat: 0, plaza: 0 }
    };
  };

  // src/rules/objects/walls.ts
  var addSpan = (o, x0, y0, x1, y1, a, b, x = {}) => {
    const geo = game.geometry, sp = {
      bottom: a,
      top: b,
      slopeX: 0,
      slopeY: 0,
      topTile: x.topTile || "slab",
      sideTile: x.sideTile || "brick",
      dynamic: 1,
      ...x
    };
    o.span = sp;
    geo.each(x0, y0, x1, y1, (X, Y, c) => {
      c.push(sp);
      geo.sort(c);
    });
    o.cells = [x0, y0, x1, y1];
    return sp;
  };
  var PATH_BLOCKERS = {
    gate: "wall",
    crackwall: "wall",
    vine: "wall",
    fog: "wall",
    plank: "floor"
  };
  var setPathBlocked = (o, v) => {
    const blocker = PATH_BLOCKERS[o.type];
    if (!blocker) return;
    const { cells, span: sp } = o, geo = game.geometry;
    geo.each(...cells, (x, y, c, i) => {
      for (const n of geo.navNodesAt[i] || [])
        if (blocker === "floor" ? n.span === sp : n.z < sp.top - 0.2 && n.z > sp.bottom - 1) n.blocked = v;
    });
  };
  var markTerrainChanged = (at) => {
    game.terrainVersion++;
    if (at) game.reveal = [...at];
  };
  var openWall = (o) => {
    o.progress = 1;
    o.span.ghost = 1;
    setPathBlocked(o, 0);
  };

  // src/rules/foes/boss.ts
  var AR = PLACES.arena;
  var CX = PLACES.greatLamp.x;
  var CY = PLACES.greatLamp.y;
  var FL = PLACES.greatLamp.z;
  var NECK_JOINTS = 9;
  var setUpBoss = (foe) => {
    const f = foe;
    f.state = "perch";
    const foot = (i) => ({
      x: f.x,
      y: f.y + (i ? 0.6 : -0.6),
      z: FL,
      progress: 1,
      fromX: f.x,
      fromY: f.y,
      toX: f.x,
      toY: f.y
    });
    f.feet = [foot(0), foot(1)];
    f.neck = Array.from({ length: NECK_JOINTS }, (_, i) => ({ x: f.x, y: f.y, z: f.z + 2.4 + i * 0.3 }));
    f.bodyHeight = 2.25;
    f.head = null;
    f.belly = 0.5;
    f.secondPhase = 0;
    f.lastMoves = [];
    f.roundDirection = 0;
    f.beak = 0;
    f.lean = 0;
    f.wing = 0;
    f.guard = 0;
    f.dir = Math.PI;
    [f.x, f.y] = AR.rim.start;
    f.jumpHeight = 0;
    f.trail = 0;
    f.once = 1;
    f.bump = 0;
    f.bossStep = (dt) => step(f, dt);
    f.onHurt = (o) => {
      f.belly = Math.min(1.6, f.belly + 0.25);
      f.lean = Math.min(1, f.lean + 0.15);
      if (o.plunge && f.state !== "stag") {
        f.set("stag");
        f.stunLength = 1.3;
      }
    };
    f.soft = (q) => {
      const h = f.neck[NECK_JOINTS - 1];
      return h.z - FL < 1.7 && f.jumpHeight < 0.5 && Math.hypot(h.x - q.x, h.y - q.y) - 0.5 < Math.hypot(f.x - q.x, f.y - q.y) - f.radius ? { x: h.x, y: h.y, z: FL + 0.4, radius: 0.5 } : null;
    };
    f.pose = () => pose(f);
    game.boss = f;
  };
  var startBossFight = () => {
    const f = game.foes.find((q) => q.type === "boss");
    if (!f) return;
    game.player.mask = 0;
    game.boss = f;
    f.state = "intro";
    f.stateTime = 0;
    f.x = AR.bird.x;
    f.y = AR.bird.y;
    f.z = FL;
    f.dir = 0.8;
    for (const q of f.feet) {
      q.x = f.x;
      q.y = f.y;
      q.progress = 1;
    }
    game.cameraTarget = AR.intro;
    game.sfx("bossIntro", f.x, f.y, f.z);
    playSequence(
      3.1,
      (t) => {
        if (t > 1.1 && !f.screamed) {
          f.screamed = 1;
          game.sfx("bossScream", f.x, f.y, f.z);
          shakeScreen(6, 0.9);
          addRing(f.x, f.y, f.z + 2.8, 7, 16761694, 0.6, 3);
          game.show("boss");
        }
      },
      () => {
        game.cameraTarget = null;
        f.set("stalk");
        f.alert = 1;
        f.cooldown = 0.5;
        f.wing = 0;
      }
    );
  };
  var lineHit = (f, len, w, dmg, push, edge) => {
    const p = game.player, c = Math.cos(f.dir), s = Math.sin(f.dir), dx = p.x - f.x, dy = p.y - f.y, u = dx * c + dy * s, v = -dx * s + dy * c;
    if (u > -0.3 && u < len + p.radius && Math.abs(v) < w + p.radius && Math.abs(p.z - f.z) < 1.4 && game.geometry.hasLineOfSight(f.x, f.y, FL + 0.8, p.x, p.y, p.z + 0.7))
      return p.hurt(dmg, f.dir, { push, edge, attacker: f });
    return false;
  };
  var arcHit = (f, r, h, dmg, push, edge) => {
    const p = game.player, d = Math.hypot(p.x - f.x, p.y - f.y), a = Math.atan2(p.y - f.y, p.x - f.x);
    if (d < r + p.radius && Math.abs(p.z - f.z) < 1.4 && Math.abs(angleDifference(f.dir, a)) < h && game.geometry.hasLineOfSight(f.x, f.y, FL + 0.8, p.x, p.y, p.z + 0.7))
      return p.hurt(dmg, a, { push, edge, attacker: f });
    return false;
  };
  var free = (x, y, a) => {
    let l = 0;
    while (l < 7 && !game.geometry.isSolid(x + Math.cos(a) * l, y + Math.sin(a) * l, FL + 0.6, FL + 1)) l += 0.4;
    return l;
  };
  var behind = (f) => {
    const p = game.player;
    return !p.dead && (f.bump > 1 || Math.hypot(p.x - CX, p.y - CY) < 5.5) && !game.geometry.hasLineOfSight(f.x, f.y, FL + 0.8, p.x, p.y, FL + 0.7);
  };
  var pickOver = (f) => {
    const all = [
      ["leap", 3],
      ["spit", 4],
      ["round", 3]
    ];
    const o = all.filter((q) => q[0] !== f.lastMoves[0]);
    let r = random() * o.reduce((t, q) => t + q[1], 0);
    for (const q of o) {
      r -= q[1];
      if (r <= 0) {
        f.lastMoves = [q[0], f.lastMoves[0]];
        return q[0];
      }
    }
    return "leap";
  };
  var pick = (f, d, back) => {
    const o = [];
    const add = (n, w) => {
      if (w > 0 && !(f.lastMoves[0] === n && f.lastMoves[1] === n)) o.push([n, f.lastMoves[0] === n ? w * 0.35 : w]);
    };
    if (back && d < 3.4) {
      add("spin", 5);
      add("leap", 2);
    } else {
      add("kick", d < 3 ? 5 : 0);
      add("peck", d < 5.2 ? 4 : 0);
      add("charge", d > 4.6 ? 4 : 1);
      add("leap", d > 3.6 ? 3 : 1);
      add("feather", d > 4 ? 3 : 0.6);
      if (f.secondPhase) add("breath", d < 7 ? 4.5 : 1.5);
    }
    let t = 0;
    for (const q of o) t += q[1];
    let r = random() * t;
    for (const q of o) {
      r -= q[1];
      if (r <= 0) {
        f.lastMoves = [q[0], f.lastMoves[0]];
        return q[0];
      }
    }
    return "peck";
  };
  var go = (f, n) => {
    f.set(n);
    f.strikeCount = 0;
    f.hitDone = 0;
    f.glintDone = 0;
    f.windupTime = 0;
    f.struck = 0;
    f.risen = 0;
    f.jumpHeight = 0;
    f.leg = 0;
    f.wing = 0;
    f.run = 0;
    f.rageWaveDone = 0;
    f.lampStun = 0;
  };
  var pause = (f, a, b) => f.secondPhase ? 0.15 + random(0.25) : a + random(b);
  var glint = (f) => {
    if (!f.glintDone) {
      f.glintDone = 1;
      game.sfx("glint", f.x, f.y, f.z);
      addEffect({ kind: "glint", source: f, life: 0.18, offsetZ: 3.3 });
    }
  };
  var STATES = {
    // 縁の上から見ている。戦う前
    perch(f, s, dt) {
      const p = game.player;
      f.x = AR.rim.x;
      f.y = clamp(p.y - p.z + 17, AR.rim.y0, AR.rim.y1);
      f.dir = Math.PI;
      const near2 = p.x > AR.rimSeenFrom[0] && p.x < AR.rimSeenFrom[1];
      f.head = near2 ? [f.x - 2.2, f.y + Math.sin(game.time * 0.8) * 0.3, FL + 2 + Math.sin(game.time * 1.3) * 0.2] : [f.x - 0.6, f.y + Math.sin(game.time * 0.5), FL + 4.2];
    },
    // 戦いの始まりの場面
    intro(f, s, dt) {
      f.head = f.stateTime < 1 ? [f.x + 1.6, f.y + 1.5, FL + 0.9 + Math.sin(f.stateTime * 5) * 0.15] : [f.x + 0.75 + Math.sin(f.stateTime * 40) * 0.1, f.y + 0.5, FL + 4.7];
      if (f.stateTime > 1) {
        f.beak = 1;
        f.belly = 1.6;
        f.wing = Math.min(1, (f.stateTime - 1) * 6) * (f.stateTime < 2.6 ? 1 : Math.max(0, 1 - (f.stateTime - 2.6) * 3));
        if (f.stateTime < 2.4 && game.frame % 3 === 0)
          game.addParticle(
            f.x + 1.2,
            f.y + 0.9,
            FL + 5,
            random(4) - 1,
            random(4) - 1,
            2 + random(4),
            0.9,
            2,
            [16761694, 15501874, 16773823][game.frame % 9 / 3 | 0],
            { gravity: -0.04, glow: 1, floor: 0, sway: 5 }
          );
      }
      f.dir = 0.8;
    },
    // 間合いを取って歩き、次の技を選ぶ
    stalk(f, { d, a, sp }, dt) {
      const p = game.player;
      f.cooldown -= dt;
      const back = Math.abs(angleDifference(f.dir, a)) > 1.9;
      f.turn(a, 3.1 * sp, dt);
      const want = 4.2, r = clamp((d - want) * 0.8, -1, 1);
      const sx = -Math.sin(a) * f.side, sy = Math.cos(a) * f.side;
      f.velocityX = Math.cos(a) * r + sx * 0.7;
      f.velocityY = Math.sin(a) * r + sy * 0.7;
      const q = Math.hypot(f.velocityX, f.velocityY) || 1;
      f.velocityX = f.velocityX / q * 3.1 * sp;
      f.velocityY = f.velocityY / q * 3.1 * sp;
      f.sideTime -= dt;
      if (f.sideTime <= 0) {
        f.sideTime = 1.4 + random(1.6);
        f.side *= -1;
      }
      f.head = [
        f.x + Math.cos(f.dir) * 1.7 + Math.cos(a) * 0.4,
        f.y + Math.sin(f.dir) * 1.7 + Math.sin(a) * 0.4,
        f.z + 3.7 + Math.sin(game.time * 5) * 0.12
      ];
      if (p.dead) return;
      if (f.cooldown <= 0) {
        const n = f.next || (behind(f) ? pickOver(f) : pick(f, d, back));
        f.next = null;
        go(f, n);
      }
    },
    // くちばしで続けて突く
    peck(f, { a }, dt) {
      const p = game.player;
      const N2 = f.secondPhase ? 4 : 3, W = f.strikeCount === 0 ? 0.56 : f.secondPhase ? 0.34 : 0.42, H = 0.1, R = f.strikeCount === N2 - 1 ? 1 : 0.16;
      const L2 = 4.6;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        if (u < 0.72) f.turn(a, 7, dt);
        if (W - f.stateTime < 0.24) glint(f);
        f.head = [
          f.x + Math.cos(f.dir) * lerp(1.6, 0.2, easeOut(u)),
          f.y + Math.sin(f.dir) * lerp(1.6, 0.2, easeOut(u)),
          f.z + 3.9
        ];
        f.beak = u;
        game.telegraphs.push({
          kind: "line",
          x: f.x + Math.cos(f.dir) * 0.9,
          y: f.y + Math.sin(f.dir) * 0.9,
          z: f.z,
          dir: f.dir,
          length: L2 - 0.9,
          width: 0.5,
          progress: u
        });
      } else if (f.stateTime < W + H) {
        const u = (f.stateTime - W) / H;
        f.head = [
          f.x + Math.cos(f.dir) * lerp(0.6, L2, u),
          f.y + Math.sin(f.dir) * lerp(0.6, L2, u),
          f.z + lerp(3.2, 0.5, u)
        ];
        f.snap = 1;
        if (!f.hitDone && u > 0.3 && lineHit(f, L2, 0.42, 25, 7)) f.hitDone = 1;
        if (!f.struck) {
          f.struck = 1;
          game.sfx("peck", f.x, f.y, f.z);
          shakeScreen(3, 0.2);
          burstParticles(
            f.x + Math.cos(f.dir) * L2,
            f.y + Math.sin(f.dir) * L2,
            f.z + 0.1,
            12,
            [9209764, 16761694, 16777215],
            {
              speed: 5,
              upSpeed: 4,
              life: 0.4
            }
          );
        }
      } else if (f.stateTime < W + H + R) {
        f.head = [f.x + Math.cos(f.dir) * L2 * 0.96, f.y + Math.sin(f.dir) * L2 * 0.96, f.z + 0.45];
        f.targetBodyHeight = 1.9;
      } else {
        f.struck = 0;
        f.strikeCount++;
        f.hitDone = 0;
        f.glintDone = 0;
        if (f.strikeCount >= N2 || p.dead) {
          f.set("stalk");
          f.cooldown = pause(f, 0.5, 0.4);
        } else f.stateTime = 0;
      }
    },
    // 前へ蹴る
    kick(f, { d, a, sp }, dt) {
      const p = game.player;
      const W = 0.56 / sp, H = 0.16, R = 0.5;
      const n = f.secondPhase ? 2 : 1;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        if (u < 0.7) f.turn(a, 5, dt);
        if (W - f.stateTime < 0.24) glint(f);
        f.leg = u * 0.6;
        f.targetBodyHeight = 2.5;
        f.velocityX = -Math.cos(f.dir) * 0.7;
        f.velocityY = -Math.sin(f.dir) * 0.7;
        game.telegraphs.push({ kind: "cone", x: f.x, y: f.y, z: f.z, dir: f.dir, half: 0.85, radius: 3.7, progress: u });
      } else if (f.stateTime < W + H) {
        f.leg = 1.6;
        f.velocityX = Math.cos(f.dir) * 4;
        f.velocityY = Math.sin(f.dir) * 4;
        if (!f.struck) {
          f.struck = 1;
          game.sfx("golemSwing", f.x, f.y, f.z);
          shakeScreen(4, 0.2);
          addEffect({ kind: "eslash", source: f, dir: f.dir, radius: 3.6, half: 0.9, life: 0.2, side: 1 });
        }
        if (!f.hitDone && arcHit(f, 3, 0.9, 32, 13, 1)) f.hitDone = 1;
      } else if (f.stateTime < W + H + R) {
        f.leg = Math.max(0, 1.6 - (f.stateTime - W - H) * 5);
      } else {
        f.struck = 0;
        f.leg = 0;
        f.strikeCount++;
        f.hitDone = 0;
        f.glintDone = 0;
        if (f.strikeCount > n || f.strikeCount >= n && d > 3.4 || p.dead) {
          f.set("stalk");
          f.cooldown = pause(f, 0.45, 0.4);
        } else f.stateTime = W * 0.35;
      }
    },
    // その場で回って周りを払う
    spin(f, { d, a, sp }, dt) {
      const p = game.player;
      const W = 0.58 / sp, H = 0.24, R = 0.55;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        if (W - f.stateTime < 0.24) glint(f);
        f.targetBodyHeight = 1.7;
        game.telegraphs.push({ kind: "disc", x: f.x, y: f.y, z: f.z, radius: 3.1, progress: u });
      } else if (f.stateTime < W + H) {
        f.dir += dt * TAU / H * 0.9;
        f.wing = 1;
        if (!f.struck) {
          f.struck = 1;
          game.sfx("golemSwing", f.x, f.y, f.z);
          shakeScreen(4, 0.3);
          addEffect({ kind: "eslash", source: f, dir: f.dir, radius: 3.2, half: 3.1, life: 0.28, side: 1 });
        }
        if (!f.hitDone && d < 3.1 + p.radius && p.hurt(26, a, { push: 13, edge: 1, attacker: f })) f.hitDone = 1;
      } else if (f.stateTime > W + H + R) {
        f.struck = 0;
        f.wing = 0;
        f.set("stalk");
        f.cooldown = pause(f, 0.4, 0.4);
      }
    },
    // 跳び上がり、上から落ちる
    leap(f, { d, a }, dt) {
      const p = game.player;
      const W = 0.5, U = 0.5, HANG = f.secondPhase ? 0.45 : 0.6, D = 0.2, R = 0.85;
      if (f.stateTime < W) {
        f.targetBodyHeight = 1.3;
        f.turn(a, 5, dt);
        if (f.stateTime > W * 0.5) glint(f);
      } else if (f.stateTime < W + U) {
        const u = (f.stateTime - W) / U;
        if (!f.risen) {
          f.risen = 1;
          game.sfx("leap", f.x, f.y, f.z);
          shakeScreen(4, 0.25);
          burstParticles(f.x, f.y, FL, 20, [9209764, 7038598], { speed: 6, upSpeed: 2, life: 0.6 });
          f.leapStartX = f.x;
          f.leapStartY = f.y;
        }
        f.jumpHeight = easeOut(u) * 10;
        f.x = lerp(f.leapStartX, p.x, u * 0.55);
        f.y = lerp(f.leapStartY, p.y, u * 0.55);
      } else if (f.stateTime < W + U + HANG) {
        f.jumpHeight = 10;
        const u = (f.stateTime - W - U) / HANG;
        if (u < 0.72) {
          const k = 1 - Math.exp(-9 * dt);
          f.x = lerp(f.x, clamp(p.x + p.velocityX * 0.1, AR.leapAim[0], AR.leapAim[1]), k);
          f.y = lerp(f.y, clamp(p.y + p.velocityY * 0.1, AR.leapAim[2], AR.leapAim[3]), k);
        }
        game.telegraphs.push({ kind: "disc", x: f.x, y: f.y, z: FL, radius: 2.3, progress: u });
      } else if (f.stateTime < W + U + HANG + D) {
        const u = (f.stateTime - W - U - HANG) / D;
        f.jumpHeight = 10 * (1 - easeIn(u));
        game.telegraphs.push({ kind: "disc", x: f.x, y: f.y, z: FL, radius: 2.3, progress: 1 });
      } else {
        if (!f.struck) {
          f.struck = 1;
          f.jumpHeight = 0;
          game.sfx("slam", f.x, f.y, FL);
          shakeScreen(9, 0.5);
          game.vib(60);
          for (const q of f.feet) {
            q.x = f.x;
            q.y = f.y;
            q.progress = 1;
          }
          if (d < 2.3 + p.radius && Math.abs(p.z - FL) < 1.5) p.hurt(40, a, { push: 13, edge: 1, attacker: f });
          game.waves.push({ x: f.x, y: f.y, z: FL, radius: 1.2, speed: 7.2, maxRadius: 9.5, damage: 20 });
          burstParticles(f.x, f.y, FL, 34, [9209764, 7038598, 16761694], { speed: 9, upSpeed: 5, life: 0.7, size: 2 });
          if (f.secondPhase)
            for (let i = 0; i < 5; i++) {
              const q = i / 5 * TAU + random();
              game.fires.push({
                x: f.x + Math.cos(q) * 2.4,
                y: f.y + Math.sin(q) * 2.4,
                z: FL,
                radius: 0.7,
                age: 0,
                life: 2.6
              });
            }
        }
        f.targetBodyHeight = 1.5;
        f.head = [f.x + Math.cos(f.dir) * 2.2, f.y + Math.sin(f.dir) * 2.2, FL + 1.2];
        if (f.stateTime > W + U + HANG + D + R) {
          f.struck = 0;
          f.risen = 0;
          f.set("stalk");
          f.cooldown = pause(f, 0.4, 0.4);
        }
      }
    },
    // まっすぐ走る。大灯にぶつかると長くひるむ
    charge(f, { d, a, sp }, dt) {
      const p = game.player;
      const W = 0.92 / sp;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        if (u < 0.75) f.turn(a, 6, dt);
        else {
          if (!f.glintDone && behind(f)) {
            f.lastMoves = ["leap", "charge"];
            go(f, "leap");
            return;
          }
          glint(f);
        }
        f.targetBodyHeight = 1.7;
        f.head = [f.x + Math.cos(f.dir) * 2.1, f.y + Math.sin(f.dir) * 2.1, f.z + 1.7];
        f.velocityX = -Math.cos(f.dir) * 1.1;
        f.velocityY = -Math.sin(f.dir) * 1.1;
        if (game.frame % 9 === 0) {
          game.sfx("scrape", f.x, f.y, f.z);
          burstParticles(f.x - Math.cos(f.dir), f.y - Math.sin(f.dir), f.z, 5, 9209764, {
            speed: 4,
            upSpeed: 2,
            dir: f.dir + Math.PI,
            life: 0.4
          });
        }
        game.telegraphs.push({ kind: "line", x: f.x, y: f.y, z: f.z, dir: f.dir, length: 17, width: 1.4, progress: u });
      } else {
        const v = 13.5 * sp;
        f.velocityX = Math.cos(f.dir) * v;
        f.velocityY = Math.sin(f.dir) * v;
        f.run = 1;
        f.head = [f.x + Math.cos(f.dir) * 2.4, f.y + Math.sin(f.dir) * 2.4, f.z + 1.4];
        if (game.frame % 3 === 0) burstParticles(f.x, f.y, f.z, 3, 9209764, { speed: 3, upSpeed: 2, life: 0.4 });
        if (f.secondPhase && game.frame % 6 === 0)
          game.fires.push({ x: f.x, y: f.y, z: FL, radius: 0.75, age: 0, life: 2.8 });
        if (!f.hitDone && d < 1.7 && p.hurt(34, a, { push: 14, edge: 1, attacker: f })) f.hitDone = 1;
      }
    },
    // 羽根を扇の形に飛ばす
    feather(f, { a, sp }, dt) {
      const W = 0.7 / sp;
      const n = f.secondPhase ? 9 : 6;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        f.wing = u;
        if (u < 0.75) f.turn(a, 6, dt);
        if (W - f.stateTime < 0.24) glint(f);
        for (let i = 0; i < n; i++) {
          const q = f.dir + (i - (n - 1) / 2) * 0.2;
          if (u > 0.3)
            game.telegraphs.push({
              kind: "laser",
              x: f.x,
              y: f.y,
              z: f.z + 1.1,
              dir: q,
              slope: -0.03,
              opacity: u * 0.5,
              hot: u > 0.75,
              length: 9
            });
        }
      } else if (!f.struck) {
        f.struck = 1;
        game.sfx("feather", f.x, f.y, f.z);
        for (let i = 0; i < n; i++) {
          const q = f.dir + (i - (n - 1) / 2) * 0.2;
          game.shots.push({
            kind: "arrow",
            feather: 1,
            x: f.x + Math.cos(q) * 1.4,
            y: f.y + Math.sin(q) * 1.4,
            z: f.z + 1,
            velocityX: Math.cos(q) * 14,
            velocityY: Math.sin(q) * 14,
            velocityZ: -0.4,
            radius: 0.14,
            life: 1.5,
            damage: 17,
            attacker: f,
            age: 0
          });
        }
        f.wing = 0;
      } else if (f.stateTime > W + 0.55) {
        f.struck = 0;
        f.set("stalk");
        f.cooldown = pause(f, 0.35, 0.5);
      }
    },
    // 火を吐きながら向きを変える
    breath(f, { a }, dt) {
      const W = 0.85, H = 1.7;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        f.turn(a - 0.9 * f.side, 6, dt);
        if (u > 0.75) glint(f);
        f.beak = u;
        f.belly = 1 + u;
        f.head = [f.x + Math.cos(f.dir) * 1.2, f.y + Math.sin(f.dir) * 1.2, f.z + 3.6];
        game.telegraphs.push({ kind: "cone", x: f.x, y: f.y, z: f.z, dir: f.dir, half: 0.3, radius: 6.6, progress: u });
        game.telegraphs.push({
          kind: "cone",
          x: f.x,
          y: f.y,
          z: f.z,
          dir: f.dir + 0.9 * f.side,
          half: 1.2,
          radius: 6.6,
          progress: 0
        });
      } else if (f.stateTime < W + H) {
        f.beak = 1;
        f.belly = 1.6;
        f.dir += f.side * dt * 1.15;
        const hx = f.x + Math.cos(f.dir) * 2.1, hy = f.y + Math.sin(f.dir) * 2.1;
        f.head = [hx, hy, f.z + 2];
        if (game.frame % 5 === 0) game.sfx("flame", hx, hy, f.z);
        for (let i = 0; i < 4; i++) {
          const q = f.dir + (random() - 0.5) * 0.5, v = 10 + random() * 5;
          game.addParticle(
            hx,
            hy,
            f.z + 1.7,
            Math.cos(q) * v,
            Math.sin(q) * v,
            -2.6 + random() * 1.5,
            Math.min(0.5 + random() * 0.2, free(hx, hy, q) / v * 1.2 + 0.03),
            2 + (random() * 3 | 0),
            16767120,
            { gravity: 0, glow: 1, drag: 1.1, kind: "fire" }
          );
        }
        f.breathTime = (f.breathTime || 0) - dt;
        if (f.breathTime <= 0 && arcHit(f, 6.5, 0.34, 15, 5)) f.breathTime = 0.5;
        if (game.frame % 13 === 0) {
          const r = 2.6 + random() * 3.6;
          if (r < 1.7 + free(hx, hy, f.dir))
            game.fires.push({
              x: f.x + Math.cos(f.dir) * r,
              y: f.y + Math.sin(f.dir) * r,
              z: FL,
              radius: 0.7,
              age: 0,
              life: 2.4
            });
        }
      } else if (f.stateTime > W + H + 0.7) {
        f.set("stalk");
        f.cooldown = pause(f, 0.4, 0.4);
      }
    },
    // 火の玉を投げる
    spit(f, { a, sp }, dt) {
      const p = game.player;
      const W = 0.62 / sp, N2 = f.secondPhase ? 5 : 3, g = 0.19, T = 0.92, hx = f.x + Math.cos(f.dir) * 1.1, hy = f.y + Math.sin(f.dir) * 1.1;
      f.targetBodyHeight = 2.5;
      if (f.stateTime < W) {
        const u = f.stateTime / W;
        f.turn(a, 6, dt);
        if (W - f.stateTime < 0.24) glint(f);
        f.beak = u;
        f.belly = 1 + u;
        f.head = [hx, hy, f.z + lerp(3.7, 5.3, easeOut(u))];
      } else if (f.strikeCount < N2) {
        f.beak = 1;
        f.belly = 1.6;
        f.head = [hx, hy, f.z + 5.3];
        if (f.stateTime > W + f.strikeCount * g) {
          const q = random() * TAU, r = f.strikeCount ? 1.1 + random(1.1) : 0;
          let tx = clamp(p.x + p.velocityX * 0.4 + Math.cos(q) * r, AR.spitAim[0], AR.spitAim[1]), ty = clamp(p.y + p.velocityY * 0.4 + Math.sin(q) * r, AR.spitAim[2], AR.spitAim[3]);
          const l = Math.hypot(tx - CX, ty - CY);
          if (l < 2.5) {
            tx = CX + (tx - CX) / (l || 1) * 2.5;
            ty = CY + (ty - CY) / (l || 1) * 2.5;
          }
          const z0 = f.z + 5;
          game.shots.push({
            kind: "pot",
            fire: 1,
            x: hx,
            y: hy,
            z: z0,
            velocityX: (tx - hx) / T,
            velocityY: (ty - hy) / T,
            velocityZ: (FL - z0 + 15 * T * T) / T,
            radius: 0.22,
            life: 3,
            damage: 20,
            attacker: f,
            age: 0,
            targetX: tx,
            targetY: ty,
            targetZ: FL,
            flightTime: T
          });
          game.sfx("flame", hx, hy, f.z);
          game.sfx("throw", hx, hy, f.z);
          burstParticles(hx, hy, f.z + 5, 8, [16761694, 15501874, 16773823], {
            speed: 4,
            upSpeed: 4,
            life: 0.5,
            glow: 1
          });
          f.strikeCount++;
        }
      } else if (f.stateTime > W + N2 * g + 0.7) {
        f.set("stalk");
        f.cooldown = pause(f, 0.35, 0.4);
      }
    },
    // 大灯の陰に隠れた相手へ回り込む
    round(f, { d, sp }, dt) {
      const p = game.player;
      const q = Math.atan2(f.y - CY, f.x - CX), l = Math.hypot(f.x - CX, f.y - CY), v = 7.8 * sp;
      f.roundDirection ||= angleDifference(q, Math.atan2(p.y - CY, p.x - CX)) >= 0 ? 1 : -1;
      const k = clamp((4.3 - l) * 0.8, -1, 1), hid = behind(f);
      f.velocityX = (-Math.sin(q) * f.roundDirection + Math.cos(q) * k) * v;
      f.velocityY = (Math.cos(q) * f.roundDirection + Math.sin(q) * k) * v;
      f.turn(Math.atan2(f.velocityY, f.velocityX), 9, dt);
      f.targetBodyHeight = 1.9;
      f.head = [f.x + Math.cos(f.dir) * 2.3, f.y + Math.sin(f.dir) * 2.3, f.z + 2];
      if (f.stateTime > 0.25 && !hid) {
        f.roundDirection = 0;
        go(f, d < 3 ? "kick" : "peck");
      } else if (f.stateTime > 1.5) {
        f.roundDirection = 0;
        go(f, "leap");
      }
    },
    // 体力が減って怒る
    rage(f, s, dt) {
      f.head = [f.x + Math.sin(f.stateTime * 40) * 0.12, f.y + 0.4, f.z + 5];
      f.beak = 1;
      f.belly = 1.6;
      f.wing = 1;
      if (game.frame % 2 === 0)
        burstParticles(f.x, f.y, f.z + 2, 3, [16761694, 15501874, 16773823], {
          speed: 6,
          upSpeed: 6,
          life: 0.8,
          glow: 1,
          gravity: -0.05
        });
      if (f.stateTime > 1.3 && !f.rageWaveDone) {
        f.rageWaveDone = 1;
        game.waves.push({ x: f.x, y: f.y, z: FL, radius: 1, speed: 7, maxRadius: 8, damage: 16 });
        shakeScreen(6, 0.4);
        game.sfx("slam", f.x, f.y, FL);
      }
      if (f.stateTime > 1.9) {
        f.wing = 0;
        f.set("stalk");
        f.cooldown = 0.2;
      }
    },
    // ひるんでいる
    stag(f, s, dt) {
      f.targetBodyHeight = f.lampStun ? 0.85 : 1.15;
      if (f.lampStun) f.belly = 1.5 + Math.sin(f.stateTime * 9) * 0.15;
      f.head = [f.x + Math.cos(f.dir) * 2.3 + Math.sin(f.stateTime * 6) * 0.2, f.y + Math.sin(f.dir) * 2.3, f.z + 0.7];
      if (game.frame % 10 === 0)
        addEffect({
          kind: "star",
          x: f.x + Math.cos(f.dir) * 1.8 + random(1) - 0.5,
          y: f.y + Math.sin(f.dir) * 1.8,
          z: f.z + 2 + random(0.6),
          color: 16761694,
          radius: 5,
          life: 0.25
        });
      if (f.stateTime > (f.stunLength || 2)) {
        f.lampStun = 0;
        f.set("stalk");
        f.cooldown = 0.1;
      }
    }
  };
  var crash = (f) => {
    f.run = 0;
    const lamp = Math.hypot(f.x - CX, f.y - CY) < 3.6;
    game.sfx(lamp ? "bell" : "slam", f.x, f.y, f.z);
    shakeScreen(lamp ? 11 : 6, 0.6);
    burstParticles(
      f.x + Math.cos(f.dir) * 1.2,
      f.y + Math.sin(f.dir) * 1.2,
      f.z + 1,
      30,
      [9209764, 16777215, 16761694],
      {
        speed: 8,
        upSpeed: 5,
        life: 0.7,
        size: 2
      }
    );
    f.set("stag");
    if (lamp) f.bump++;
    f.stunLength = lamp ? [3.4, 2.7, 1.8][Math.min(2, f.bump - 1)] : 0.9;
    f.hitDone = 0;
    f.lampStun = lamp ? 1 : 0;
    if (lamp) {
      f.x -= Math.cos(f.dir) * 0.8;
      f.y -= Math.sin(f.dir) * 0.8;
      freezeTime(0.12);
      game.stats.bait = (game.stats.bait || 0) + 1;
    }
  };
  var walk = (f, dt) => {
    if (f.state !== "perch" && f.state !== "intro" && !(f.state === "leap" && f.jumpHeight > 0.5)) {
      const e = {
        x: f.x,
        y: f.y,
        z: FL,
        radius: f.radius,
        height: 3,
        velocityX: f.velocityX,
        velocityY: f.velocityY,
        velocityZ: 0,
        air: 0,
        guard: 0,
        float: 1
      };
      const n = Math.ceil(Math.hypot(f.velocityX, f.velocityY) * dt / 0.3) || 1;
      let wall = 0;
      for (let i = 0; i < n; i++) {
        e.x += f.velocityX * dt / n;
        e.y += f.velocityY * dt / n;
        if (game.geometry.collide(e)) wall = 1;
      }
      const cx = clamp(e.x, AR.walk[0], AR.walk[1]), cy = clamp(e.y, AR.walk[2], AR.walk[3]);
      if (cx !== e.x || cy !== e.y) wall = 1;
      f.x = cx;
      f.y = cy;
      if (f.state === "charge" && f.run && wall) {
        crash(f);
      }
    }
  };
  var keepInRing = (f) => {
    if (f.state === "leap" && f.risen) {
      f.x = clamp(f.x, AR.leap[0], AR.leap[1]);
      f.y = clamp(f.y, AR.leap[2], AR.leap[3]);
      const q = Math.hypot(f.x - CX, f.y - CY);
      if (q < 2.7) {
        f.x = CX + (f.x - CX) / (q || 1) * 2.7;
        f.y = CY + (f.y - CY) / (q || 1) * 2.7;
      }
    } else if (f.state !== "leap") f.jumpHeight = 0;
  };
  var step = (f, dt) => {
    const p = game.player, dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 0.01, a = Math.atan2(dy, dx), sp = f.secondPhase ? 1.22 : 1;
    f.lean *= Math.exp(-4 * dt);
    f.belly = lerp(f.belly, f.secondPhase ? 1 : 0.62, 1 - Math.exp(-3 * dt));
    f.head = null;
    f.velocityX = f.velocityY = 0;
    f.beak = Math.max(0, f.beak - dt * 3);
    f.targetBodyHeight = 2.25;
    f.lit = 1;
    if (!f.secondPhase && f.health < f.maxHealth * 0.55 && !["perch", "intro", "leap", "stag"].includes(f.state) && !(f.state === "charge" && f.run)) {
      f.secondPhase = 1;
      f.bump = Math.min(f.bump, 1);
      f.next = "breath";
      go(f, "rage");
      game.sfx("bossScream", f.x, f.y, f.z);
      shakeScreen(8, 1);
      f.free();
    }
    STATES[f.state]?.(f, { d, a, sp }, dt);
    if (f.reeling) f.knockback -= dt;
    f.bodyHeight = lerp(f.bodyHeight, f.targetBodyHeight, 1 - Math.exp(-10 * dt));
    walk(f, dt);
    keepInRing(f);
    f.z = FL + f.jumpHeight;
    legs(f, dt);
    neck(f, dt);
  };
  var legs = (f, dt) => {
    const c = Math.cos(f.dir), s = Math.sin(f.dir), v = Math.hypot(f.velocityX, f.velocityY);
    f.feet.forEach((q, i) => {
      const sd = i ? 0.62 : -0.62;
      const hx = f.x - s * sd + f.velocityX * 0.16, hy = f.y + c * sd + f.velocityY * 0.16;
      if (f.jumpHeight > 0.3) {
        q.x = f.x - s * sd * 0.7 - c * 0.4;
        q.y = f.y + c * sd * 0.7 - s * 0.4;
        q.z = f.z + 0.55;
        q.progress = 1;
        return;
      }
      if (f.leg && i === 1) {
        q.x = f.x + c * (f.leg * 1.9) - s * sd * 0.5;
        q.y = f.y + s * (f.leg * 1.9) + c * sd * 0.5;
        q.z = FL + Math.min(1.5, f.leg * 1.3);
        q.progress = 1;
        return;
      }
      const o = f.feet[1 - i];
      const dd = Math.hypot(hx - q.x, hy - q.y);
      if (q.progress >= 1 && dd > (v > 8 ? 0.9 : 0.55) && o.progress > 0.5) {
        q.progress = 0;
        q.fromX = q.x;
        q.fromY = q.y;
      }
      if (q.progress < 1) {
        q.progress = Math.min(1, q.progress + dt * (v > 8 ? 9 : 5.2));
        const u = smoothstep(0, 1, q.progress);
        q.x = lerp(q.fromX, hx, u);
        q.y = lerp(q.fromY, hy, u);
        q.z = FL + Math.sin(u * Math.PI) * 0.7;
        if (q.progress >= 1) {
          game.sfx("stomp", q.x, q.y, FL);
          shakeScreen(v > 8 ? 2.4 : 1.1, 0.1);
          burstParticles(q.x, q.y, FL, 4, 9209764, { speed: 2, upSpeed: 1, life: 0.3 });
        }
      } else q.z = FL;
    });
  };
  var neck = (f, dt) => {
    const c = Math.cos(f.dir), s = Math.sin(f.dir), N2 = f.neck, bx = f.x + c * 0.95, by = f.y + s * 0.95, bz = f.z + f.bodyHeight + 0.45;
    const h = f.head || [f.x + c * 1.8, f.y + s * 1.8, f.z + 3.9];
    const e = N2[NECK_JOINTS - 1], k = f.snap ? 1 : 1 - Math.exp(-(f.state === "charge" ? 16 : 11) * dt);
    f.snap = 0;
    e.x = lerp(e.x, h[0], k);
    e.y = lerp(e.y, h[1], k);
    e.z = lerp(e.z, h[2], k);
    const mx = (bx + e.x) / 2 - c * 0.5, my = (by + e.y) / 2 - s * 0.5, mz = Math.max(bz, e.z) + 0.55;
    for (let i = 0; i < NECK_JOINTS - 1; i++) {
      const t = i / (NECK_JOINTS - 1), a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
      N2[i].x = bx * a + mx * b + e.x * d;
      N2[i].y = by * a + my * b + e.y * d;
      N2[i].z = bz * a + mz * b + e.z * d;
    }
  };
  var pose = (f) => {
    const r = (x, y, z) => [
      (x - f.x) * 16,
      (y - f.y - (z - f.z)) * 16,
      y - f.y + (z - f.z) * 0.6
    ];
    return {
      dir: f.dir,
      bodyHeight: f.bodyHeight * 16,
      feet: f.feet.map((q) => r(q.x, q.y, q.z)),
      neck: f.neck.map(
        (q, i) => r(
          q.x,
          q.y,
          q.z + (i / 8) ** 1.5 * 1.25 * clamp((Math.sin(f.dir) - 0.35) * 1.8, 0, 1) * smoothstep(1.6, 3, f.neck[NECK_JOINTS - 1].z - f.z)
        )
      ),
      belly: f.belly,
      beak: f.beak,
      wing: f.wing,
      time: game.time,
      velocityX: f.velocityX,
      velocityY: f.velocityY,
      secondPhase: f.secondPhase,
      staggered: f.state === "stag",
      leg: f.leg
    };
  };
  var stepBossFight = (dt) => {
    const p = game.player;
    for (const w of game.waves) {
      w.radius += w.speed * dt;
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      if (!w.done && Math.abs(d - w.radius) < 0.34 && Math.abs(p.z - w.z) < 0.7 && game.geometry.hasLineOfSight(w.x, w.y, w.z + 0.5, p.x, p.y, p.z + 0.5)) {
        if (p.hurt(w.damage, Math.atan2(p.y - w.y, p.x - w.x), { push: 7 })) w.done = 1;
      }
    }
    game.waves = game.waves.filter((w) => w.radius < w.maxRadius);
    const b = game.boss;
    if (b && b.dead && !game.flags.bossDead && b.deadTime > 0.02) bossDown(b);
  };
  var bossDown = (b) => {
    game.flags.bossDead = 1;
    game.bossOn = 0;
    game.waves = [];
    game.fires = [];
    game.shots = [];
    freezeTime(0.35);
    game.slow = 2.2;
    shakeScreen(12, 1.2);
    game.sfx("bossDie", b.x, b.y, b.z);
    game.show("bossWin");
    game.orb = { x: b.x, y: b.y, z: b.z + 2 };
    game.objectById.fog.span.ghost = 1;
    setPathBlocked(game.objectById.fog, 0);
    for (let i = 0; i < 5; i++)
      runAfter(0.25 + i * 0.28, () => {
        burstParticles(
          b.x + random(2) - 1,
          b.y + random(2) - 1,
          FL + 1 + random(1.5),
          26,
          [2761040, 4142196, 16761694, 16773823],
          {
            speed: 7,
            upSpeed: 7,
            life: 1.4,
            size: 2,
            sway: 6,
            gravity: 0.3
          }
        );
        shakeScreen(5, 0.3);
      });
    saveGame();
  };

  // src/rules/physics.ts
  var GRAVITY = 30;
  var STEP = 0.42;
  var addSolid = (s) => {
    const x0 = Math.floor(s.x - s.radius), x1 = Math.floor(s.x + s.radius), y0 = Math.floor(s.y - s.radius), y1 = Math.floor(s.y + s.radius);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) (game.solidsAt[y * game.geometry.width + x] ??= []).push(s);
    return s;
  };
  var hitSolids = (e) => {
    const W = game.geometry.width;
    let hit2 = null;
    const seen2 = [];
    for (let ty = Math.floor(e.y - e.radius - 0.1); ty <= Math.floor(e.y + e.radius + 0.1); ty++)
      for (let tx = Math.floor(e.x - e.radius - 0.1); tx <= Math.floor(e.x + e.radius + 0.1); tx++) {
        const l = game.solidsAt[ty * W + tx];
        if (!l) continue;
        for (const s of l) {
          if (s.dead || seen2.includes(s)) continue;
          seen2.push(s);
          if (e.z > s.z + s.height - 0.3 || e.z + e.height < s.z) continue;
          const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy), m = e.radius + s.radius;
          if (d < m) {
            if (d < 1e-4) {
              e.y += 0.01;
              continue;
            }
            e.x += dx / d * (m - d);
            e.y += dy / d * (m - d);
            hit2 = s;
          }
        }
      }
    return hit2;
  };
  var gearAt = (x, y, z) => {
    for (const g of game.gears || []) if (Math.abs(z - g.z) < 0.5 && Math.hypot(x - g.x, y - g.y) < g.radius) return g;
    return null;
  };
  var groundAt = (x, y, z, step4 = STEP) => {
    let g = game.geometry.ground(x, y, z, step4);
    const sp = game.geometry.lastSpan;
    for (const q of game.gears || [])
      if (q.z <= z + step4 && q.z > g && Math.hypot(x - q.x, y - q.y) < q.radius) {
        g = q.z;
        game.geometry.lastSpan = null;
        return g;
      }
    game.geometry.lastSpan = sp;
    return g;
  };
  var moveBody = (e, dt) => {
    const out2 = { edge: null, wall: 0, land: 0 };
    const L2 = Math.hypot(e.velocityX, e.velocityY) * dt, n = Math.max(1, Math.ceil(L2 / 0.2));
    const sd = dt / n;
    for (let i = 0; i < n; i++) {
      const ox = e.x, oy = e.y;
      e.x += e.velocityX * sd;
      e.y += e.velocityY * sd;
      if (game.geometry.collide(e)) out2.wall = 1;
      const so = hitSolids(e);
      if (so) {
        out2.wall = 1;
        out2.solid = so;
        if (game.geometry.collide(e)) out2.wall = 1;
      }
      if (e.guard && !e.air) {
        const pl = e === game.player, ok = (x, y) => {
          const g2 = groundAt(x, y, e.z);
          return g2 > e.z - 0.62 && !(pl && deepWaterAt(x, y, g2 + 0.01) !== null);
        };
        if (!ok(e.x, e.y)) {
          const mx = e.x - ox, my = e.y - oy;
          let nx = 0, ny = 0;
          if (ok(e.x, oy) && Math.abs(mx) > 1e-5) {
            e.y = oy;
            ny = Math.sign(my);
          } else if (ok(ox, e.y) && Math.abs(my) > 1e-5) {
            e.x = ox;
            nx = Math.sign(mx);
          } else {
            e.x = ox;
            e.y = oy;
            nx = Math.sign(mx);
            ny = Math.sign(my);
          }
          out2.edge = [nx, ny];
        }
      }
      const g = groundAt(e.x, e.y, e.z);
      if (!e.air) {
        if (g > e.z - 0.5) {
          e.z = g;
          e.velocityZ = 0;
        } else if (e.float) {
        } else {
          e.air = 1;
          e.fallStartZ = e.z;
          e.velocityZ = Math.min(e.velocityZ || 0, 0);
        }
      }
      if (e.air) {
        e.velocityZ -= GRAVITY * sd;
        if (e.velocityZ < -26) e.velocityZ = -26;
        const nz = e.z + e.velocityZ * sd;
        const g2 = groundAt(e.x, e.y, e.z, 0.12);
        if (e.velocityZ <= 0 && nz <= g2) {
          e.z = g2;
          e.air = 0;
          out2.land = Math.max(1e-3, e.fallStartZ - g2);
          out2.velocityZ = e.velocityZ;
          e.velocityZ = 0;
        } else {
          e.z = nz;
          if (e.velocityZ > 0) {
            const c = game.geometry.ceiling(e.x, e.y, e.z + e.height * 0.8);
            if (c < e.z + e.height) e.velocityZ = 0;
          }
        }
      }
    }
    if (!e.air) {
      const gr = gearAt(e.x, e.y, e.z);
      if (gr) {
        const a = gr.spinSpeed * dt, dx = e.x - gr.x, dy = e.y - gr.y, c = Math.cos(a), s = Math.sin(a);
        e.x = gr.x + dx * c - dy * s;
        e.y = gr.y + dx * s + dy * c;
        if (e.dir !== void 0) e.dir += a;
      }
    }
    return out2;
  };
  var deepWaterAt = (x, y, z) => {
    if (z < PLACES.graveRoof) return null;
    const id = game.level.wet.get(
      Math.floor(y) * game.geometry.width + Math.floor(x)
    );
    if (id === void 0) return null;
    const w = game.water;
    if (!w.filled[id] || id === 3) return null;
    const f = game.geometry.ground(x, y, z, 0.5);
    return z < w.z[id] - 0.2 && w.z[id] - f > 1.1 ? w.z[id] : null;
  };
  var wadingDepth = (x, y, z) => {
    let id = game.level.wet.get(Math.floor(y) * game.geometry.width + Math.floor(x));
    if (id !== 2 && z < PLACES.river + 1 && z > PLACES.river - 0.2) id = game.level.shore(x, y) > 0.5 ? 0 : void 0;
    if (id === void 0 || !game.water.filled[id] || id === 3 && z < 1.4) return 0;
    const d = game.water.z[id] - z;
    return d > 0.02 && d < 1.3 ? d : 0;
  };
  var mushroomAt = (x, y, z) => {
    for (const q of game.level.mushrooms || [])
      if (Math.hypot(x - q.x, y - q.y) < 1.25 && z > q.z - 0.3 && z < q.z + 2.7) return q;
    return null;
  };
  var mushroomAhead = (p, nx, ny) => {
    for (const q of game.level.mushrooms || []) {
      const dx = q.x - p.x, dy = q.y - p.y, f = dx * nx + dy * ny;
      if (q.z + 2.4 < p.z && p.z - q.z < (q.catchHeight || 11) && f > 0.7 && f < 4.1 && Math.abs(dx * ny - dy * nx) < 0.95)
        return q;
    }
    return null;
  };
  var isHiddenByMist = (p, g) => !game.region && !game.seen.canyon && p.x < PLACES.pastBridge && p.z > -7.5 && g < -10;
  var fallDamage = (h, x, y, z) => {
    const isSoft = (game.level.soft || []).some(
      (q) => x >= q.minX && x < q.maxX && y >= q.minY && y < q.maxY && Math.abs(z - q.z) < 0.6
    );
    if (isSoft || mushroomAt(x, y, z)) return 0;
    const free2 = 3.2 + (wadingDepth(x, y, z) > 0.1 ? 1.2 : 0);
    return h > free2 ? Math.round(14 * (h - free2)) : 0;
  };
  var SURF = {
    slab: "stone",
    street: "stone",
    roof: "tile",
    planky: "wood",
    plankx: "wood",
    metal: "metal",
    grass: "grass",
    rock: "stone",
    sand: "dirt",
    dirt: "dirt",
    mud: "mud",
    intile: "stone"
  };
  var surfaceUnder = (e) => {
    if (wadingDepth(e.x, e.y, e.z) > 0.02) return "water";
    if (isInMud(e.x, e.y, e.z)) return "mud";
    game.geometry.ground(e.x, e.y, e.z);
    const s = game.geometry.lastSpan;
    return s ? SURF[s.topTile] || "stone" : "metal";
  };
  var isInMud = (x, y, z) => Math.abs(z - PLACES.river) < 0.3 && game.level.mud.some(
    (m) => !(y < m[4] && Math.abs(x - m[0]) < 2) && Math.hypot((x - m[0]) / m[2], (y - m[1]) / m[3]) < 0.92
  );

  // src/rules/paths.ts
  var F = game.flow;
  var updatePathsToPlayer = (dt) => {
    F.time -= dt;
    const p = game.player, n = game.geometry.nodeAt(p.x, p.y, p.z, 1.3);
    if (!n || n.id === F.node && F.time > 0) return;
    F.time = 0.5;
    F.node = n.id;
    const N2 = game.geometry.navNodes;
    if (!F.distance) {
      F.distance = new Int16Array(N2.length);
      F.stamp = new Int32Array(N2.length);
      F.currentStamp = 0;
      F.queue = new Int32Array(N2.length);
    }
    F.currentStamp++;
    let h = 0, t = 0;
    F.queue[t++] = n.id;
    F.distance[n.id] = 0;
    F.stamp[n.id] = F.currentStamp;
    while (h < t && t < 2600) {
      const a = N2[F.queue[h++]], da = F.distance[a.id];
      if (da > 34) break;
      for (let i = 0; i < 4; i++) {
        const b = a.neighbours[i];
        if (b < 0 || F.stamp[b] === F.currentStamp || N2[b].blocked) continue;
        F.stamp[b] = F.currentStamp;
        F.distance[b] = da + 1;
        F.queue[t++] = b;
      }
    }
  };
  var stepsToPlayer = (e) => {
    const n = game.geometry.nodeAt(e.x, e.y, e.z, 1.3);
    return n && F.distance && F.stamp[n.id] === F.currentStamp ? F.distance[n.id] : 999;
  };
  var directionToPlayer = (e) => {
    const n = game.geometry.nodeAt(e.x, e.y, e.z, 1.3);
    if (!n || !F.distance || F.stamp[n.id] !== F.currentStamp) return null;
    let b = null, bd = F.distance[n.id];
    const N2 = game.geometry.navNodes;
    for (let i = 0; i < 4; i++) {
      const m = n.neighbours[i];
      if (m >= 0 && !N2[m].blocked && F.stamp[m] === F.currentStamp && F.distance[m] < bd) {
        bd = F.distance[m];
        b = N2[m];
      }
    }
    if (!b) return null;
    const dx = b.x + 0.5 - e.x, dy = b.y + 0.5 - e.y, d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d];
  };
  var canSee = (a, b, h = 1) => game.geometry.hasLineOfSight(a.x, a.y, a.z + h, b.x, b.y, b.z + 0.8);

  // src/rules/player/belongings.ts
  var ITEM = {
    // the lantern raises numbers (body, breath, blade). What lies in the stage lets you do one new thing, and each has its price
    ember: ["帰りの火種", "広場の灯籠へ 帰る\n火の粉は 減らない　三度まで"],
    mask: ["敵の灯籠", "かぶると 敵に気づかれない\n体力が 減りつづける"],
    flint: ["火打ち石", "溜めきって 斬ると 炎が走る\n灯や 枯れたつたに 火がつく"],
    mirror: ["銅の鏡", "回避の 出だしの一瞬だけ\n矢や壺を はね返す"],
    drop: ["雫の器", "持てる雫が 1つ増える"],
    handle: ["水門の取っ手", "井戸の底の 先にある\n水門を 開けられる"],
    spark: ["火の粉", ""],
    mem: ["町の記憶", ""]
  };
  var updateBelongings = () => {
    const p = game.player, h = p.has = {};
    let n = 0;
    for (const i of game.items)
      if (i.got) {
        if (i.kind === "drop") n++;
        else if (i.kind !== "spark" && i.kind !== "mem") h[i.kind] = 1;
      }
    p.dropMax = 3 + n;
    if (!h.mask) p.mask = 0;
  };
  var countMemories = () => [
    game.items.filter((i) => i.kind === "mem" && i.got).length,
    game.level.items.filter((i) => i.kind === "mem").length
  ];
  var wearMask = (on) => {
    const p = game.player;
    if (on && (!p.has.mask || p.dead || game.bossOn || p.air)) return;
    p.mask = on ? 1 : 0;
    game.sfx(on ? "maskOn" : "maskOff", p.x, p.y, p.z);
    burstParticles(p.x, p.y, p.z + 1.3, 12, on ? [16738972, 14689646] : [16761694, 16773823], {
      speed: 2.4,
      upSpeed: 2,
      life: 0.5,
      glow: 1,
      gravity: 0.2
    });
    if (on && !game.seen.mask) {
      game.seen.mask = 1;
      game.say("どのボタンでも 外れる", 3);
    }
    if (!on) {
      for (const f of game.foes)
        if (!f.dead && !f.alert && f.state === "idle" && Math.hypot(f.x - p.x, f.y - p.y) < 3.2 && Math.abs(f.z - p.z) < 1.5) {
          f.alert = 1;
          f.set("notice");
        }
    }
  };
  var whyCannotGoHome = () => !game.lampLit ? "広場の灯籠に 火がない" : game.bossOn ? "霧の中では 使えない" : game.ember <= 0 ? "火種は もう 残っていない" : null;
  var startGoingHome = () => {
    const p = game.player;
    if (whyCannotGoHome() || p.dead || p.air || !["idle", "run", "home"].includes(p.action)) return;
    p.mask = 0;
    p.set("home");
    p.velocityX = p.velocityY = 0;
    game.sfx("kindle", p.x, p.y, p.z);
  };
  var arriveHome = () => {
    const p = game.player, l = game.level.lamp;
    game.ember--;
    burstParticles(p.x, p.y, p.z + 0.6, 40, [16761694, 16773823, 15501874], {
      speed: 4,
      upSpeed: 7,
      life: 1,
      gravity: -0.05,
      glow: 1,
      floor: 0
    });
    p.set("idle");
    p.ladder = null;
    p.place(l.x, l.y + 1.5, 0, Math.PI / 2);
    p.invincible = 1;
    game.slice = null;
    game.sliceUp = 0;
    game.show("warp");
    game.sfx("regain", p.x, p.y, p.z);
    for (const f of game.foes)
      if (f.alert && !f.dead && f.type !== "boss") {
        f.free();
        f.set("return");
      }
    addRing(p.x, p.y, 0.06, 5, 16761694, 0.6, 4);
    burstParticles(p.x, p.y, 0.4, 30, [16761694, 16773823], {
      speed: 3,
      upSpeed: 5,
      life: 1,
      gravity: -0.05,
      glow: 1,
      floor: 0
    });
    game.stats.home = (game.stats.home || 0) + 1;
    saveGame();
  };

  // src/rules/objects/items.ts
  var gainSparks = (n, x, y, z) => {
    game.player.sparks += n;
    game.stats.sparks = (game.stats.sparks || 0) + n;
    const k = Math.min(14, 2 + n / 12 | 0);
    for (let i = 0; i < k; i++)
      addEffect({
        kind: "orb",
        x,
        y,
        z,
        velocityX: (random() - 0.5) * 5,
        velocityY: (random() - 0.5) * 5,
        velocityZ: 2 + random() * 3,
        life: 0.55 + random() * 0.35
      });
    game.gainTime = 0.5;
  };
  var recall = (i, p) => {
    const m = game.memoryOf(i.id);
    if (!m) return;
    game.memory = { scene: m, place: i, time: 0, end: m.length + 0.6, nextNote: 0, cameraStep: 0 };
    game.flags["rem_" + i.id] = 1;
    gainSparks(120, i.x, i.y, i.z + 0.6);
    game.sfx("kindleS", i.x, i.y, i.z, m.order % 8);
    addRing(i.x, i.y, i.z + 0.05, 5, 16761694, 0.7, 3);
    burstParticles(i.x, i.y, i.z + 0.5, 26, [16761694, 16773823, 15501874], {
      speed: 2.6,
      upSpeed: 3,
      life: 1.1,
      gravity: -0.04,
      glow: 1,
      floor: 0
    });
    p.set("light");
    p.velocityX = p.velocityY = 0;
    game.vib(16);
    game.stats.mem = countMemories()[0];
  };
  var stepItem = (p, i) => {
    if (i.got || i.after && !game.flags[i.after] || i.kind === "mask" && game.memory) return;
    if (Math.abs(i.z - p.z) < 0.9 && Math.hypot(i.x - p.x, i.y - p.y) < (i.kind === "mem" ? 1.95 : 1)) {
      if (i.kind === "mem") {
        if (game.sequence || game.memory || game.lock || p.air || !["idle", "run"].includes(p.action) || game.foes.some(
          (f) => f.alert && !f.dead && !f.hidden && Math.hypot(f.x - p.x, f.y - p.y) < 7 && Math.abs(f.z - p.z) < 2
        ))
          return;
        i.got = 1;
        recall(i, p);
        return;
      }
      i.got = 1;
      const d = ITEM[i.kind];
      if (i.kind === "spark") {
        gainSparks(i.amount, i.x, i.y, i.z + 0.4);
        game.pop(d[0], "+" + i.amount, i.kind);
      } else {
        updateBelongings();
        if (i.kind === "drop") p.drops++;
        p.velocityX = p.velocityY = 0;
        if (game.found) game.found(i.kind);
        else game.pop(d[0], d[1].split("\n")[0], i.kind);
      }
      game.sfx(i.kind === "spark" ? "item" : "itemBig", i.x, i.y, i.z);
      burstParticles(
        i.x,
        i.y,
        i.z + 0.4,
        18,
        i.kind === "spark" ? [16761694, 16773823] : [14483451, 7336172, 16777215],
        {
          speed: 2.4,
          upSpeed: 5,
          life: 0.7,
          glow: 1,
          gravity: 0.3
        }
      );
      freezeTime(0.05);
      saveGame();
    }
  };
  var stepMemo = (I, p, dt) => {
    if (game.memory) {
      const M2 = game.memory;
      M2.time += dt;
      if (M2.time * 2 > M2.nextNote && M2.nextNote < 9)
        game.sfx("memo", M2.place.x, M2.place.y, M2.place.z, M2.nextNote++ + M2.scene.order);
      if (M2.time < 0.6 && p.action === "light") {
        const dx = p.x - M2.place.x, dy = p.y - M2.place.y + 0.01, d = Math.hypot(dx, dy);
        if (d < 2.6) {
          p.velocityX = dx / d * 2.4;
          p.velocityY = dy / d * 2.4;
          p.guard = 1;
          moveBody(p, dt);
          p.velocityX = p.velocityY = 0;
        }
      }
      if (M2.time > 0.7 && !M2.cameraStep) {
        M2.cameraStep = 1;
        game.cameraTarget = { x: M2.place.x, y: M2.place.y - 0.3, z: M2.place.z, zoom: 0.84 };
      }
      if (M2.cameraStep === 1 && (I.tilt > 0.3 || M2.time > M2.end - 0.5)) {
        M2.cameraStep = 2;
        game.cameraTarget = null;
      }
      if (p.dead || p.action === "hurt" || Math.hypot(p.x - M2.place.x, p.y - M2.place.y) > 12)
        M2.end = Math.min(M2.end, M2.time + 0.7);
      if (M2.time > M2.end) {
        if (M2.cameraStep === 1) game.cameraTarget = null;
        game.memory = null;
        if (M2.place.id === PLACES.lastMemory.id) {
          burstParticles(...PLACES.lastMemory.at, 14, [16738972, 16761694], { speed: 2, upSpeed: 3, life: 0.8, glow: 1 });
        }
        saveGame();
      }
    }
  };
  var stepLost = (p, dt) => {
    if (game.lost) {
      game.lost.age += dt;
      if (!p.dead && Math.abs(game.lost.z - p.z) < 1.2 && Math.hypot(game.lost.x - p.x, game.lost.y - p.y) < 0.9) {
        gainSparks(game.lost.amount, game.lost.x, game.lost.y, game.lost.z + 0.4);
        game.pop("火の粉", "取り戻した +" + game.lost.amount, "spark");
        game.sfx("regain", p.x, p.y, p.z);
        game.lost = null;
        saveGame();
      }
    }
  };

  // src/rules/objects/breaking.ts
  var CR = {
    crate: [9465448, 7163474, 12228740],
    barrel: [9465448, 5925248, 12228740],
    jar: [8738930, 11762310, 14922404],
    jar2: [5077129, 7776424, 12180680]
  };
  var breakProp = (p) => {
    if (p.dead) return;
    p.dead = 1;
    if (p.node) p.node.blocked = 0;
    p.solid.dead = 1;
    const jar = p.name.startsWith("jar");
    game.sfx(jar ? "jar" : "crate", p.x, p.y, p.z);
    burstParticles(p.x, p.y, p.z + 0.5, 16, CR[p.name] || CR.crate, { speed: 4.5, upSpeed: 4, life: 0.8, size: 2 });
    if (jar) gainSparks(4 + (random() * 6 | 0), p.x, p.y, p.z + 0.5);
  };
  var breakPropsAround = (x, y, z, r) => {
    for (const p of game.props)
      if (p.breakable && !p.dead && Math.abs(p.z - z) < 1.4 && Math.hypot(p.x - x, p.y - y) < r + 0.4) breakProp(p);
    for (const b of game.barrels)
      if (!b.dead && Math.abs(b.z - z) < 1.4 && Math.hypot(b.x - x, b.y - y) < r + 0.4 && !b.fuse) {
        b.fuse = 0.08 + random() * 0.1;
      }
  };
  var breakWallsAround = (x, y, z, r) => {
    for (const o of game.objects)
      if (o.type === "crackwall" && !o.activated && Math.abs(z - o.bottomZ) < 3 && Math.hypot(x - o.minX - 0.5, y - o.y - 0.5) < r + 1.2) {
        o.activated = 1;
        o.progress = 1;
        o.span.ghost = 1;
        setPathBlocked(o, 0);
        game.flags[o.flag] = 1;
        game.sfx("wallbreak", o.minX, o.y, o.bottomZ);
        shakeScreen(4, 0.3);
        for (let i = 0; i < 3; i++)
          burstParticles(o.minX + 0.5, o.y + 0.8, o.bottomZ + 0.6 + i * 0.7, 14, [7038598, 4867428, 9209764], {
            speed: 4,
            upSpeed: 3,
            life: 0.9,
            size: 3
          });
        markTerrainChanged();
      }
  };
  var strikeObjects = (p, m, big, set) => {
    const inArc = (x, y, z, pad = 0) => {
      const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
      return d < m.reach + pad && Math.abs(z - p.z) < 1.7 && (d < 0.7 || Math.abs(angleDifference(p.dir, Math.atan2(dy, dx))) < m.half + 0.3);
    };
    for (const q of game.props)
      if (q.breakable && !q.dead && inArc(q.x, q.y, q.z, 0.2) && (Math.hypot(q.x - p.x, q.y - p.y) < 0.8 || game.geometry.hasLineOfSight(p.x, p.y, p.z + 0.7, q.x, q.y, q.z + 0.7))) {
        breakProp(q);
        freezeTime(0.022);
        shakeScreen(1.2, 0.1);
      }
    for (const b of game.barrels)
      if (!b.dead && !set.has(b) && inArc(b.x, b.y, b.z, 0.3)) {
        set.add(b);
        b.still = 0;
        b.burn = 1;
        b.mine = 1;
        b.velocityX = Math.cos(p.dir) * 7.5;
        b.velocityY = Math.sin(p.dir) * 7.5;
        game.sfx("barrel", b.x, b.y, b.z);
        freezeTime(0.04);
        shakeScreen(2, 0.12);
      }
    for (const o of game.objects) {
      if (o.type === "crackwall" && !o.activated && inArc(o.minX + 0.5, o.y + 1, o.bottomZ, 0.4)) {
        if (big) breakWallsAround(o.minX + 0.5, o.y + 0.5, o.bottomZ, 1);
        else if (!set.has(o)) {
          set.add(o);
          game.sfx("crackhit", o.minX, o.y, o.bottomZ);
          burstParticles(o.minX + 0.5, o.y + 1.1, o.bottomZ + 1, 8, [7038598, 9209764], {
            speed: 3,
            upSpeed: 2,
            life: 0.5
          });
          o.health = (o.health ?? 3) - 1;
          if (o.health <= 0) breakWallsAround(o.minX + 0.5, o.y + 0.5, o.bottomZ, 1);
        }
      }
      if (o.type === "plank" && !o.activated && inArc(o.catchX, o.catchY, o.z, 0.3)) dropPlank(o);
      if (o.type === "bell" && !set.has(o) && inArc(o.x, o.y, o.z, 1.2)) {
        set.add(o);
        ringBell(o, big);
      }
    }
  };
  var dropPlank = (o) => {
    o.activated = 1;
    game.flags[o.flag] = 1;
    o.anim = 0;
    game.sfx("chain", o.catchX, o.catchY, o.z);
    burstParticles(o.catchX, o.catchY, o.z + 1.2, 10, [7336172, 16777215], { speed: 4, upSpeed: 2, life: 0.3, glow: 1 });
    game.say("跳ね橋が 下りた", 2.2);
    if (Math.hypot(game.player.x - o.catchX, game.player.y - o.catchY) > 5 && !game.sequence) {
      const c = { x: (o.minX + o.catchX) / 2, y: o.catchY, z: o.z, zoom: 1 };
      playSequence(
        1.7,
        (t) => {
          game.cameraTarget = t > 0.05 && t < 1.2 ? c : null;
        },
        () => {
          game.cameraTarget = null;
        },
        { free: 1 }
      );
    }
  };
  var ringBell = (o, big) => {
    o.swing = 1;
    if (!big || o.cooldown > 0) {
      game.sfx("bellS", o.x, o.y, o.z);
      return;
    }
    o.cooldown = 3;
    game.sfx(o.fallen ? "bellC" : "bell", o.x, o.y, o.z);
    if (o.fallen)
      burstParticles(o.x, o.y + 0.3, o.z + 0.2, 22, [10130096, 12228740, 6469271], {
        speed: 5,
        upSpeed: 3,
        life: 0.7,
        size: 2
      });
    shakeScreen(6, 0.5);
    addRing(o.x, o.y, o.z + 0.2, 9, 15257490, 0.5, 5);
    addRing(o.x, o.y, o.z + 0.2, 6, 16773823, 0.4, 3);
    for (const f of game.foes)
      if (!f.dead && Math.abs(f.z - o.z) < 2 && Math.hypot(f.x - o.x, f.y - o.y) < 9.5)
        f.hurt(12, Math.atan2(f.y - o.y, f.x - o.x), { push: 15, heavy: 1, big: 1, kind: "bell" });
    const p = game.player;
    if (Math.abs(p.z - o.z) < 2 && p.invincible <= 0) {
      const a = Math.atan2(p.y - o.y, p.x - o.x);
      p.velocityX = Math.cos(a) * 13;
      p.velocityY = Math.sin(a) * 13;
      p.set("hurt");
      p.offEdge = 1;
    }
  };
  var shootableObjects = () => {
    const r = [];
    for (const o of game.objects) {
      if (o.type === "plank" && !o.activated)
        r.push({ x: o.catchX, y: o.catchY, z: o.z + 0.5, radius: 0.4, height: 1.2, object: o });
      if (o.type === "bell") r.push({ x: o.x, y: o.y, z: o.z + 0.6, radius: 0.8, height: 2, object: o });
    }
    return r;
  };
  var shotHitsObject = (s) => {
    for (const t of shootableObjects())
      if (Math.hypot(s.x - t.x, s.y - t.y) < t.radius + 0.3 && Math.abs(s.z - t.z - 0.3) < 1.6) {
        if (t.object.type === "plank") dropPlank(t.object);
        else ringBell(t.object, 0);
        return true;
      }
    for (const b of game.barrels)
      if (!b.dead && Math.hypot(s.x - b.x, s.y - b.y) < 0.55 && Math.abs(s.z - b.z - 0.4) < 0.8) {
        b.fuse = 0.01;
        b.mine = 1;
        return true;
      }
    for (const p of game.props)
      if (p.breakable && !p.dead && Math.hypot(s.x - p.x, s.y - p.y) < 0.5 && s.z > p.z && s.z < p.z + 1.2) {
        breakProp(p);
        return true;
      }
    for (const f of game.foes)
      if (f.type === "angler" && f.lying && Math.hypot(s.x - f.x, s.y - f.y) < 1 && Math.abs(s.z - f.z) < 1.4) {
        f.wake();
        return true;
      }
    return false;
  };
  var stepPlank = (o, p, dt) => {
    if (o.activated && o.progress < 1) {
      o.anim = (o.anim || 0) + dt;
      o.progress = clamp01(o.anim / 0.55);
      if (o.progress >= 1) {
        o.span.ghost = 0;
        for (const r of o.rail) r.ghost = 0;
        setPathBlocked(o, 0);
        game.sfx("plank", o.minX, o.minY, o.z);
        shakeScreen(3.4, 0.25);
        burstParticles(o.minX + 0.5, ...PLACES.bridge.dropped, 16, [12228740, 9465448], { speed: 3, upSpeed: 2, life: 0.6 });
        saveGame();
      }
    }
  };

  // src/rules/foes/foe_config.ts
  var FOE_STATS = {
    soldier: { health: 62, radius: 0.33, height: 1.55, speed: 3.5, sight: 7.6, poise: 1, mass: 1, gain: 42 },
    shield: { health: 84, radius: 0.42, height: 1.6, speed: 2.7, sight: 7.2, poise: 2, mass: 1.5, gain: 70 },
    archer: { health: 36, radius: 0.3, height: 1.8, speed: 3, sight: 12, poise: 1, mass: 0.9, gain: 55 },
    thrower: { health: 42, radius: 0.4, height: 1.4, speed: 3.2, sight: 9.5, poise: 1, mass: 1, gain: 55 },
    watch: { health: 265, radius: 0.4, height: 2, speed: 3.8, sight: 9, poise: 4, mass: 2.2, gain: 520 },
    moth: { health: 9, radius: 0.3, height: 0.5, speed: 4.6, sight: 7, poise: 1, mass: 0.5, gain: 9, fly: 1 },
    angler: { health: 66, radius: 0.5, height: 1, speed: 5.4, sight: 8, poise: 2, mass: 1.2, gain: 90 },
    golem: { health: 430, radius: 0.85, height: 3, speed: 2.05, sight: 2.7, poise: 99, mass: 9, gain: 1e3 },
    boss: { health: 1500, radius: 1.15, height: 3.4, speed: 4, sight: 99, poise: 999, mass: 14, gain: 4e3 }
  };
  var FOE_ATTACKS = {
    soldier: [
      {
        index: 0,
        windup: 0.56,
        active: 0.12,
        recovery: 0.56,
        damage: 28,
        reach: 1.72,
        half: 0.72,
        lunge: 1.35,
        push: 6,
        range: 2.85
      },
      {
        index: 1,
        windup: 0.46,
        active: 0.12,
        recovery: 0.5,
        damage: 24,
        reach: 1.68,
        half: 1.1,
        lunge: 1,
        push: 5,
        range: 2.3
      }
    ],
    shield: [
      {
        index: 0,
        windup: 0.6,
        active: 0.15,
        recovery: 0.74,
        damage: 18,
        reach: 1.35,
        half: 0.85,
        lunge: 1.9,
        push: 10.5,
        edge: 1,
        range: 2.6
      },
      {
        index: 1,
        windup: 0.6,
        active: 0.12,
        recovery: 0.6,
        damage: 31,
        reach: 2.65,
        half: 0.3,
        lunge: 0.6,
        push: 5,
        range: 3
      }
    ],
    watch: [
      {
        index: 0,
        windup: 0.52,
        active: 0.14,
        recovery: 0.32,
        damage: 33,
        reach: 2.6,
        half: 1.35,
        lunge: 1.4,
        push: 8,
        range: 3.2
      },
      {
        index: 1,
        windup: 0.45,
        active: 0.14,
        recovery: 0.56,
        damage: 30,
        reach: 2.6,
        half: 1.35,
        lunge: 1.2,
        push: 8,
        range: 3
      },
      {
        index: 2,
        windup: 0.76,
        active: 0.2,
        recovery: 0.8,
        damage: 42,
        reach: 2.4,
        half: 0.3,
        lunge: 4.6,
        push: 12,
        edge: 1,
        range: 6
      }
    ],
    golem: [
      {
        index: 0,
        windup: 0.95,
        active: 0.16,
        recovery: 0.95,
        damage: 52,
        slam: 1.8,
        offset: 2,
        lunge: 0.6,
        push: 9,
        range: 3.2
      },
      {
        index: 1,
        windup: 0.76,
        active: 0.22,
        recovery: 0.75,
        damage: 40,
        reach: 2.8,
        half: 1.6,
        lunge: 0.8,
        push: 11,
        range: 2.8
      },
      {
        index: 2,
        windup: 0.66,
        active: 0.12,
        recovery: 0.65,
        damage: 34,
        slam: 2.55,
        offset: 0,
        lunge: 0,
        push: 11,
        range: 9
      }
    ],
    angler: [{ index: 0, windup: 0.48, active: 0.3, recovery: 0.72, damage: 32, leap: 1, push: 8, range: 4 }],
    moth: [{ index: 0, windup: 0.47, active: 0.42, recovery: 0.6, damage: 11, dive: 1, push: 3, range: 3.2 }]
  };
  var PINK = [16738972, 14689646, 4864604, 16765918];
  var STONE = [9209764, 7038598, 16777215];
  var BASE = {
    husk: 0,
    // these take one with a lantern on his neck for one of their own
    sightHeight: 4.5,
    // 高さの違いがこれより大きい相手には気づかない
    keep: 19,
    // 持ち場からこれより離れると帰る
    turn: 6.5,
    // 構えている間に向きを変える速さ
    hold: 2.3,
    // 順番を待つ間の間合い
    rush: 1.68,
    // 走る相手を追う時の速さの倍率
    second: 0,
    // 1 撃目に続けて 2 撃目を出しやすいか
    rest: () => 0.4 + random(0.8),
    // 攻撃の後の休み
    afterStun: () => 0.1 + random(0.35),
    strideRate: 2.9,
    // 歩く足の速さ
    stride: 1.1,
    // 足音の間隔
    foot: "fstep",
    swing: "eswing",
    blood: PINK,
    shards: [16738972, 16765918, 4864604, 9271444],
    die: "kill",
    beaten: null
    // 倒した時に出す言葉
  };
  var DIFFERENCES = {
    soldier: { husk: 1, second: 0.38 },
    shield: { husk: 1, hold: 2.5, rush: 1.95, afterStun: () => 0.15 },
    archer: { husk: 1, sightHeight: 9, rest: (f) => f.definition.big ? 1.1 : 1.3 + random(0.8) },
    thrower: { husk: 1, sightHeight: 9, rest: () => 1.2 + random(0.9) },
    watch: { hold: 3.3, second: 0.72, rest: () => 0.35 + random(0.6), die: "killBig", beaten: "夜番を倒した" },
    moth: {},
    angler: { rest: () => 0.5 + random(0.8) },
    golem: {
      keep: 14,
      turn: 2.6,
      rest: (f) => (f.armor ? 0.6 : 0.3) + random(0.45),
      strideRate: 1.7,
      stride: 1.5,
      foot: "stomp",
      swing: "golemSwing",
      blood: STONE,
      shards: [9209764, 7038598, 16738972],
      die: "killBig",
      beaten: "偽りの灯籠を砕いた"
    },
    boss: {}
  };
  var FOE_KINDS = Object.fromEntries(
    Object.entries(DIFFERENCES).map(([type, difference]) => [type, { ...BASE, ...difference }])
  );

  // src/rules/foes/foe.ts
  var partOf = (f, q) => f.soft && f.soft(q) || f;
  var dropHead = (f, dir, v) => {
    if (f.fly || ["golem", "boss", "angler"].includes(f.type)) return;
    if (game.heads.length > 14) game.heads.shift();
    game.heads.push({
      x: f.x,
      y: f.y,
      z: f.z + f.height * 0.8,
      velocityX: Math.cos(dir) * v * 0.55,
      velocityY: Math.sin(dir) * v * 0.55,
      velocityZ: 4 + random(1.4),
      age: 0,
      angle: random(6),
      spinSpeed: (random() - 0.5) * 16,
      foeType: f.type,
      still: 0
    });
  };
  var stepHeads = (dt) => {
    for (const h of game.heads) {
      h.age += dt;
      if (h.still) continue;
      h.velocityZ -= GRAVITY * 0.8 * dt;
      const nx = h.x + h.velocityX * dt, ny = h.y + h.velocityY * dt;
      if (game.geometry.isSolid(nx, ny, h.z + 0.1, h.z + 0.3)) {
        h.velocityX *= -0.4;
        h.velocityY *= -0.4;
      } else {
        h.x = nx;
        h.y = ny;
      }
      h.angle += h.spinSpeed * dt;
      const g = groundAt(h.x, h.y, h.z + 0.3, 0.2);
      h.z += h.velocityZ * dt;
      if (h.z < g) {
        h.z = g;
        if (h.velocityZ < -2.4) {
          h.velocityZ *= -0.35;
          h.velocityX *= 0.5;
          h.velocityY *= 0.5;
          h.spinSpeed *= 0.4;
          game.sfx("headfall", h.x, h.y, h.z);
        } else {
          h.velocityZ = 0;
          h.still = 1;
          h.angle = Math.round(h.angle / (Math.PI / 2)) * Math.PI / 2;
        }
      }
    }
    game.heads = game.heads.filter((h) => h.age < 9 && h.z > PLACES.bottom - 4);
  };
  var FOLLOW = 0.5;
  var uid = 1;
  var Foe = class {
    /** ステージに書かれた元の敵。記録では、これで見分ける */
    definition;
    type;
    id;
    uid;
    // 強さ（表 T の値。二周目からは増える）
    health;
    maxHealth;
    radius;
    height;
    speed;
    sight;
    poise;
    mass;
    gain;
    x;
    y;
    z;
    velocityX = 0;
    velocityY = 0;
    velocityZ = 0;
    dir;
    homeDir;
    home;
    state = "idle";
    stateTime = 0;
    alert = 0;
    notice = 0;
    lit = 0;
    stridePhase = random(6);
    moveAmount = 0;
    seed = random(1);
    /** 次に攻撃できるまで */
    cooldown = 0.3 + random(0.6);
    /** たまった衝撃。poise を超えるとひるむ */
    poiseDamage = 0;
    /** ひるみに耐える残り時間 */
    staggerImmunity = 0;
    chain = 0;
    guard = 1;
    air = 0;
    fallStartZ;
    flash = 0;
    dead = 0;
    side = random() < 0.5 ? -1 : 1;
    sideTime = 0;
    /** 盾で続けて受けた回数 */
    blockCount = 0;
    /** pd が消えるまで */
    poiseDamageTime = 0;
    /** 続けてひるんだ回数 */
    chainHit = 0;
    /** 1: 押された勢いで、縁から落ちる */
    offEdge = 0;
    /** 攻撃の順番を持っている（同時に攻撃できる数は game.tokens で数える） */
    hasToken = 0;
    /** 次の構えの長さの倍率。0 なら 1 倍 */
    windupScale = 0;
    /** 今の攻撃が、もう当たった */
    hitDone = 0;
    /** 構えの光を、もう出した */
    glintDone = 0;
    /** ひるんでいる長さ。0 なら決まった長さ */
    stunLength = 0;
    /** 見失ってからの時間 */
    lostTime = 0;
    hopAngle = 0;
    /** 見回りの行き先の番号と、そこで待った時間 */
    patrolIndex = 0;
    patrolWait = 0;
    /** 前の足音から進んだ距離 */
    strideDistance = 0;
    /** 死んだふりで寝ている */
    lying = 0;
    // 絵に使う
    squashTime = 0;
    healthBarTime = 0;
    kick = 0;
    cutSide = 1;
    hide = 0;
    eye = 0;
    fake = 0;
    /** 跳ぶ攻撃の向きと長さ */
    leapOffset = null;
    constructor(d) {
      const t0 = FOE_STATS[d.type], lp = game.loop || 0, t = lp ? { ...t0, health: Math.round(t0.health * (1 + 0.55 * lp)), gain: Math.round(t0.gain * (1 + 0.5 * lp)) } : t0;
      this.health = this.maxHealth = t.health;
      this.radius = t.radius;
      this.height = t.height;
      this.speed = t.speed;
      this.sight = t.sight;
      this.poise = t.poise;
      this.mass = t.mass;
      this.gain = t.gain;
      if (t.fly) this.fly = t.fly;
      this.type = d.type;
      this.definition = d;
      this.id = d.id || "e" + uid;
      this.uid = uid++;
      this.x = d.x;
      this.y = d.y;
      this.z = this.fallStartZ = d.z;
      this.dir = this.homeDir = d.dir ?? 0;
      this.home = [d.x, d.y, d.z];
      if (d.lurk) this.state = "lurk";
      if (d.camp) this.state = "camp";
      if (d.roof) this.state = "roof";
      if (d.climb) {
        this.state = "under";
        this.hidden = 1;
      }
      if (d.bait) {
        this.state = "bait";
        this.lying = 1;
        this.hide = 1;
      }
      if (this.type === "golem") {
        this.state = "sit";
        this.rise = 0;
        this.fake = 1;
        this.armor = 1;
      }
    }
    get kind() {
      return FOE_KINDS[this.type];
    }
    set(s) {
      this.state = s;
      this.stateTime = 0;
    }
    /** 殴られて、のけぞっている */
    get reeling() {
      return this.knockback !== void 0 && this.knockback > 0;
    }
    get isAttacking() {
      return this.state === "wind" || this.state === "hit" || this.state === "rec";
    }
    free() {
      if (this.hasToken) {
        this.hasToken = 0;
        game.tokens = Math.max(0, game.tokens - 1);
      }
    }
    token() {
      if (this.hasToken) return true;
      if (game.tokens >= (game.crowd > 3 ? 3 : 2)) return false;
      game.tokens++;
      this.hasToken = 1;
      return true;
    }
    wake() {
      if (this.lying) {
        this.lying = 0;
        this.hide = 0;
        this.alert = 1;
        this.lit = 1;
        this.set("roar");
        game.sfx("angler", this.x, this.y, this.z);
        shakeScreen(2, 0.2);
        burstParticles(this.x, this.y, this.z + 0.2, 14, [2633816, 6979756], { speed: 4, upSpeed: 3, life: 0.5 });
      }
    }
    spot() {
      const p = game.player;
      if (p.dead || p.mask && !this.alert && this.kind.husk) return false;
      const dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy);
      const R = this.definition.range ? Math.max(this.baseSight(), this.definition.range) : this.baseSight();
      if (d > R || Math.abs(p.z - this.z) > this.kind.sightHeight) return false;
      if (!this.alert && game.region && Math.abs(p.z - this.z) > 2 && game.geometry.regionAt(this.x, this.y, this.z + 0.4) !== game.region)
        return false;
      const near2 = d < 1.7 || d < 3.4 && Math.hypot(p.velocityX, p.velocityY) > 4;
      if (!near2 && !this.alert && Math.abs(angleDifference(this.dir, Math.atan2(dy, dx))) > 1.45) return false;
      return canSee(this, p, this.fly ? 0 : 1.1);
    }
    baseSight() {
      return FOE_STATS[this.type].sight;
    }
    // 斬られた音に、近くの者が気づく
    wakeNeighbours() {
      const R = 5;
      for (const q of game.foes)
        if (q !== this && q.state === "idle" && !q.alert && !q.dead && !q.hidden && !q.fly && Math.abs(q.z - this.z) < 2.2 && Math.hypot(q.x - this.x, q.y - this.y) < R && game.geometry.hasLineOfSight(q.x, q.y, q.z + 1, this.x, this.y, this.z + 1)) {
          q.alert = 1;
          q.set("notice");
          q.stateTime = -0.25;
          game.sfx("notice", q.x, q.y, q.z);
        }
    }
    // 斬られた所の火花と音
    showHit(dir, o, q, hx, hy, hz) {
      addEffect({
        kind: "star",
        x: hx,
        y: hy,
        z: hz,
        color: o.kind === "shot" ? 16761694 : 16777215,
        radius: o.big ? 13 : 9,
        life: 0.13,
        angle: dir
      });
      if (o.kind !== "shot" && o.kind !== "boom")
        addEffect({
          kind: "cut",
          x: q.x + Math.cos(dir) * 0.1,
          y: q.y + 0.1,
          z: hz + 0.1,
          angle: (this.cutSide = -this.cutSide) * 0.7 + (Math.cos(dir) < 0 ? Math.PI : 0),
          radius: o.big ? 1.5 : 1,
          life: 0.12
        });
      game.sfx(o.big ? "hitH" : o.kind === "shot" ? "hitS" : "hit", this.x, this.y, this.z);
      burstParticles(hx, hy, hz, o.big ? 16 : 9, this.kind.blood, {
        speed: o.big ? 8 : 6,
        upSpeed: 3,
        life: 0.45,
        dir,
        spread: 1.5,
        glow: 1,
        size: void 0
      });
    }
    // 盾で受けるか。正面から来て、盾を構えている時だけ
    shielded(dir, o) {
      return this.type === "shield" && !o.plunge && o.kind !== "boom" && !["broken", "stun", "hit", "rec"].includes(this.state) && !(this.state === "wind" && this.blow && this.blow.index === 1) && Math.abs(angleDifference(this.dir, dir + Math.PI)) < 1.15;
    }
    // 重い一撃で盾の構えが崩れる
    breakGuard(dir, o) {
      const p = game.player;
      this.free();
      this.set("broken");
      this.stunLength = 1.5;
      if (o.kind === "heavy") {
        p.stamina = Math.min(p.maxStamina, p.stamina + PLAYER_CONFIG.stamina.guard);
        addRing(p.x, p.y, p.z + 0.5, 1.4, 14483451, 0.3, 3);
      }
      game.sfx("guardbreak", this.x, this.y, this.z);
      burstParticles(
        this.x + Math.cos(this.dir) * 0.5,
        this.y + Math.sin(this.dir) * 0.5,
        this.z + 0.8,
        18,
        [9465448, 12228740, 16777215],
        { speed: 6, upSpeed: 4, life: 0.6, size: 2 }
      );
      addEffect({ kind: "star", x: this.x, y: this.y, z: this.z + 1, color: 16777215, radius: 13, life: 0.2 });
      this.push(dir, 7, 1);
    }
    // 盾で弾く。3 回続くと打ち返す
    parry(dir) {
      game.sfx("clang", this.x, this.y, this.z);
      const hx = this.x - Math.cos(dir) * 0.5, hy = this.y - Math.sin(dir) * 0.5;
      burstParticles(hx, hy, this.z + 0.8, 9, [16777215, 16761694], {
        speed: 6,
        upSpeed: 2,
        life: 0.25,
        dir: dir + Math.PI,
        spread: 1.6,
        glow: 1
      });
      this.push(dir, 2.4);
      this.blockCount++;
      this.alert = 1;
      if (this.blockCount >= 3 && this.state !== "wind" && this.token()) {
        this.blockCount = 0;
        this.windupScale = 0.8;
        this.begin(FOE_ATTACKS.shield[0]);
      }
    }
    // 石の殻。はがれるまで、傷の大半を受けない。傷に掛ける倍率を返す
    wearArmor(dir, o, armor) {
      let k = 1;
      if (o.plunge) this.crack(dir);
      else if (o.kind === "boom") {
        this.armor = armor - 0.34;
        if (this.armor <= 0.02) this.crack(dir);
      } else if (o.heavy) {
        this.armor = armor - 0.2;
        if (this.armor <= 0.02) this.crack(dir);
        else k = 0.5;
      } else k = 0.32;
      if (this.armor) {
        game.sfx("clang", this.x, this.y, this.z);
        burstParticles(this.x - Math.cos(dir) * 0.8, this.y - Math.sin(dir) * 0.8, this.z + 1, 8, [11972806, 16777215], {
          speed: 5,
          upSpeed: 3,
          life: 0.3
        });
      }
      return k;
    }
    // 続けて当たるとひるむ
    stagger(dir, o, sneak) {
      this.poiseDamage += o.big ? 2.2 : o.kind === "shot" ? 0.6 : 1;
      this.poiseDamageTime = 1.1;
      const inHyper = this.state === "hit" || this.state === "wind" && this.stateTime > (this.blow.shoot || this.blow.lob ? this.windupTime * 0.42 : 0.2);
      const canStun = this.type !== "boss" && this.type !== "golem" && (this.poiseDamage >= this.poise || sneak || o.heavy || o.start) && !(this.staggerImmunity > 0 && !o.heavy) && !(inHyper && !o.heavy && this.type !== "moth");
      if (canStun) {
        this.free();
        this.poiseDamage = 0;
        this.chainHit = this.chainHit + 1;
        if (this.chainHit >= 2 && this.type !== "moth") {
          this.staggerImmunity = 1.2;
          this.chainHit = 0;
        }
        if (this.state !== "broken") {
          this.set("stun");
          this.stunLength = o.heavy ? 0.62 : sneak ? 0.7 : 0.3;
        }
        this.push(dir, o.push ?? 4, o.heavy || o.plunge || o.kind === "reflect");
      } else this.push(dir, (o.push ?? 4) * 0.35);
    }
    hurt(dmg, dir, o = {}) {
      if (this.dead || this.hidden) return null;
      const sneak = !this.alert && !this.lying && this.type !== "golem" && this.type !== "boss" && o.kind !== "boom";
      let r = "hit";
      if (this.type === "golem" && this.state === "sit") {
        this.wakeGolem();
        this.armor = 0.55;
        game.sfx("crackhit", this.x, this.y, this.z);
      }
      if (!sneak && this.shielded(dir, o)) {
        if (!o.heavy) {
          this.parry(dir);
          return "block";
        }
        this.breakGuard(dir, o);
        dmg *= 0.5;
      }
      if (this.type === "golem" && this.armor) {
        dmg *= this.wearArmor(dir, o, this.armor);
        if (this.armor) r = "block";
      }
      if (sneak) {
        dmg *= 2.6;
        game.sfx("sneak", this.x, this.y, this.z);
        addEffect({ kind: "star", x: this.x, y: this.y, z: this.z + 1, color: 16761694, radius: 15, life: 0.22 });
        game.stats.sneak = (game.stats.sneak || 0) + 1;
      }
      if (this.state === "broken" || this.state === "stag") dmg *= 1.35;
      if (this.lying) {
        this.wake();
        dmg *= 1.6;
      }
      this.health -= dmg;
      this.flash = 0.075;
      this.squashTime = 0.12;
      if (this.type !== "moth") {
        this.wakeNeighbours();
      }
      this.alert = 1;
      this.lostTime = 0;
      this.healthBarTime = 2.6;
      const q = o.spot || this, hx = q.x - Math.cos(dir) * q.radius * 0.7, hy = q.y - Math.sin(dir) * q.radius * 0.7, hz = o.spot ? q.z + 0.2 : this.z + (this.fly ? 0 : Math.min(this.height * 0.55, 1.2));
      if (r !== "block") {
        this.showHit(dir, o, q, hx, hy, hz);
      }
      if (this.health <= 0) {
        this.kill(dir, o);
        return "kill";
      }
      this.stagger(dir, o, sneak);
      if (this.type === "boss" && this.onHurt) this.onHurt(o);
      return r;
    }
    push(dir, v, edge) {
      const k = v / this.mass;
      this.velocityX = Math.cos(dir) * k;
      this.velocityY = Math.sin(dir) * k;
      this.knockback = 0.22;
      this.offEdge = edge ? 1 : 0;
    }
    crack(dir) {
      this.armor = 0;
      this.free();
      this.set("stag");
      this.stunLength = 2.6;
      game.sfx("crack", this.x, this.y, this.z);
      shakeScreen(7, 0.5);
      freezeTime(0.12);
      for (let i = 0; i < 3; i++)
        burstParticles(this.x, this.y, this.z + 1 + i * 0.6, 16, [9209764, 7038598, 16738972], {
          speed: 6,
          upSpeed: 5,
          life: 1,
          size: 3
        });
    }
    kill(dir, o) {
      this.health = 0;
      this.dead = 1;
      this.deadTime = 0;
      this.free();
      {
        const v = (o && (o.big || o.heavy || o.plunge) ? 9 : 6) / Math.sqrt(Math.max(1, this.mass));
        this.velocityX = Math.cos(dir) * v;
        this.velocityY = Math.sin(dir) * v;
        this.knockback = 0;
        dropHead(this, dir, v);
        if (!this.fly && this.type !== "boss" && !game.foes.some(
          (f) => f !== this && f.alert && !f.dead && !f.hidden && Math.hypot(f.x - this.x, f.y - this.y) < 10
        )) {
          game.slow = Math.max(game.slow, 0.18);
        }
      }
      if (this.type !== "boss") {
        const k = game.level.enemies.indexOf(this.definition);
        if (k >= 0) game.slain[k] = 1;
      }
      game.stats.kills++;
      const g = this.type === "boss" ? FOE_STATS.boss.gain : this.gain;
      gainSparks(g, this.x, this.y, this.z + 0.8);
      game.sfx(this.kind.die, this.x, this.y, this.z);
      burstParticles(this.x, this.y, this.z + 0.9, this.fly ? 8 : 22, this.kind.shards, {
        speed: 5,
        upSpeed: 5,
        life: 0.9,
        size: 2
      });
      if (!this.fly)
        for (let i = 0; i < 7; i++)
          game.addParticle(
            this.x + random(0.4) - 0.2,
            this.y + random(0.4) - 0.2,
            this.z + 0.8 + random(0.5),
            random(1) - 0.5,
            random(1) - 0.5,
            1.2 + random(1.4),
            1.1 + random(0.7),
            1,
            [16761694, 16738972][i & 1],
            { gravity: -0.08, glow: 1, floor: 0, sway: 5 }
          );
      if (this.definition.once) {
        game.flags["dead_" + this.definition.id] = 1;
        if (this.type !== "boss") {
          game.slow = 0.5;
          freezeTime(0.14);
          shakeScreen(6, 0.45);
        }
        if (this.kind.beaten) game.pop(this.kind.beaten, "+" + g, "spark");
        saveGame();
      }
      if (o && o.plunge) game.stats.plunge = (game.stats.plunge || 0) + 1;
    }
    // somebody has sat down in front of it
    bite() {
      const p = game.player, a = Math.atan2(p.y - this.y, p.x - this.x);
      this.wakeGolem();
      this.rise = 1;
      this.dir = a;
      this.blow = FOE_ATTACKS.golem[0];
      this.set("rec");
      this.chain = 1;
      const x = p.x, y = p.y;
      shakeScreen(9, 0.5);
      freezeTime(0.12);
      game.sfx("slam", x, y, this.z);
      addRing(x, y, this.z + 0.06, 3, 16738972, 0.34, 6);
      burstParticles(x, y, this.z + 0.1, 30, [9209764, 7038598, 16738972], {
        speed: 8,
        upSpeed: 4,
        life: 0.7,
        size: 2
      });
      addEffect({ kind: "eslash", source: this, dir: a, radius: 3, half: 1.5, life: 0.2, side: 1 });
      game.seen.mimic = (game.seen.mimic || 0) + 1;
      p.hurt(56, a, { push: 13, attacker: this, pierce: 1 });
    }
    wakeGolem() {
      this.set("rising");
      this.alert = 1;
      this.fake = 0;
      game.sfx("golemUp", this.x, this.y, this.z);
      shakeScreen(3, 0.9);
    }
    begin(a) {
      this.blow = a;
      const melee = !a.shoot && !a.lob, T0 = game.time + a.windup;
      if (melee && game.lastStrike > game.time && Math.abs(T0 - game.lastStrike) < 0.34)
        this.windupScale = Math.max(this.windupScale || 1, (game.lastStrike + 0.34 - game.time) / a.windup);
      this.set("wind");
      this.windupTime = Math.max(0.45, a.windup * (this.windupScale || 1));
      this.windupScale = 0;
      if (melee) game.lastStrike = Math.max(game.lastStrike, game.time + this.windupTime);
      this.hitDone = 0;
      this.glintDone = 0;
      this.leapOffset = null;
      game.sfx("ewind", this.x, this.y, this.z, this.type);
      if (!this.fly && melee)
        burstParticles(this.x - Math.cos(this.dir) * 0.4, this.y - Math.sin(this.dir) * 0.3, this.z, 3, 10130096, {
          speed: 1.4,
          upSpeed: 0.8,
          life: 0.3,
          dir: this.dir + Math.PI,
          spread: 1
        });
    }
    walk(ax, ay, sp, dt) {
      const k = 1 - Math.exp(-12 * dt);
      this.velocityX = lerp(this.velocityX, ax * sp, k);
      this.velocityY = lerp(this.velocityY, ay * sp, k);
    }
    turn(a, r, dt) {
      const d = angleDifference(this.dir, a);
      this.dir += clamp(d, -r * dt, r * dt);
    }
    toPlayer(sp, dt, d) {
      const p = game.player;
      let v = null;
      if (d > 2.4 || Math.abs(p.z - this.z) > 0.8) v = directionToPlayer(this);
      if (!v && d < 9 && Math.abs(p.z - this.z) < 0.8) v = [(p.x - this.x) / d, (p.y - this.y) / d];
      if (v) {
        this.walk(v[0], v[1], sp, dt);
        this.turn(Math.atan2(v[1], v[0]), 9, dt);
        return true;
      }
      this.walk(0, 0, 0, dt);
      this.turn(Math.atan2(p.y - this.y, p.x - this.x), 7, dt);
      return false;
    }
    // まだ気づいていない。立っているか、決まった道を回る
    inIdle(p, d, a, dz, dt) {
      this.walk(0, 0, 0, dt);
      const stare = p.mask && d < 2.6 && Math.abs(dz) < 1 && this.kind.husk, P = this.definition.patrol;
      if (stare)
        this.turn(
          a,
          2.4,
          dt
        );
      else if (!P) {
        const w = Math.sin(game.time * 0.5 + this.seed * 9);
        this.turn(this.homeDir + (!this.definition.still && Math.abs(w) > 0.8 ? Math.sign(w) * 0.7 : 0), 1.5, dt);
      }
      if (P) {
        this.patrolIndex ??= 0;
        const t = P[this.patrolIndex], qx = t[0] - this.x, qy = t[1] - this.y, q = Math.hypot(qx, qy);
        if (q < 0.25) {
          this.patrolWait = this.patrolWait + dt;
          if (this.patrolWait > 1.6) {
            this.patrolWait = 0;
            this.patrolIndex = (this.patrolIndex + 1) % P.length;
          }
        } else {
          this.walk(qx / q, qy / q, 1.35, dt);
          this.turn(Math.atan2(qy, qx), 4, dt);
        }
      }
      if (this.spot()) {
        this.notice += dt * (d < 3 ? 3.2 : 1.6);
        if (this.notice > 0.32) {
          this.alert = 1;
          this.set("notice");
          game.sfx("notice", this.x, this.y, this.z);
        }
      } else this.notice = Math.max(0, this.notice - dt);
    }
    // 物陰で待ち伏せる
    inLurk(p, d, a, dz, dt) {
      this.walk(0, 0, 0, dt);
      if (!p.dead && !p.mask && d < 2.7 && Math.abs(dz) < 1.6 && canSee(this, p)) {
        this.alert = 1;
        this.dir = a;
        game.sfx("ambush", this.x, this.y, this.z);
        this.set("chase");
        this.cooldown = 0;
      }
    }
    // 足場の下に隠れていて、上を通ると登ってくる
    inUnder(p) {
      const [x0, y0, x1, y1] = this.definition.trigger, top = this.definition.climb[2];
      if (!p.dead && !p.mask && p.x > x0 && p.x < x1 + 1 && p.y > y0 && p.y < y1 + 1 && Math.abs(p.z - top) < 1) {
        this.hidden = 0;
        this.set("climbUp");
        game.sfx("ambush", this.x, this.y, top);
      }
    }
    inClimbUp(dt) {
      const c = this.definition.climb, u = clamp01(this.stateTime / 0.8);
      this.alert = 1;
      this.x = lerp(this.home[0], c[0], smoothstep(0.6, 1, u));
      this.y = lerp(this.home[1], c[1], smoothstep(0.6, 1, u));
      this.z = lerp(this.home[2], c[2], easeOut(u));
      this.velocityX = this.velocityY = 0;
      if (u >= 1) {
        this.home = [c[0], c[1], c[2]];
        this.set("chase");
      }
      this.moveAmount = 1;
      this.stridePhase += dt * 9;
    }
    // 死んだふり
    inBait(p, d, dz, dt) {
      this.walk(0, 0, 0, dt);
      if (!p.dead && d < 1.75 && Math.abs(dz) < 1) {
        this.wake();
      }
    }
    inRoar(a, dt) {
      this.walk(0, 0, 0, dt);
      this.turn(a, 12, dt);
      this.hide = Math.max(0, 1 - this.stateTime / 0.25);
      if (this.stateTime > 0.42) {
        this.set("chase");
        this.cooldown = 0;
      }
    }
    // 屋根の上で、灯を消して下を通る者を待つ
    inRoof(p, dt) {
      this.walk(0, 0, 0, dt);
      this.dir = this.homeDir;
      const [x0, y0, x1, y1, z] = this.definition.trigger;
      if (!p.dead && !p.mask && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && Math.abs(p.z - z) < 1.6) {
        this.alert = 1;
        game.sfx("ambush", this.x, this.y, this.z);
        const v = 4.4, g = Math.max(0.3, this.z - p.z), T = (v + Math.sqrt(v * v + 60 * g)) / 30, tx = clamp(p.x + p.velocityX * T * 0.75, x0 + 0.3, x1 - 0.3), ty = clamp(p.y + p.velocityY * T * 0.75, y0 + 0.3, y1 - 0.3);
        this.targetX = tx;
        this.targetY = ty;
        this.targetZ = p.z;
        this.flightTime = T;
        this.set("drop");
        this.air = 1;
        this.fallStartZ = this.z;
        this.velocityZ = v;
        this.velocityX = (tx - this.x) / T;
        this.velocityY = (ty - this.y) / T;
        this.dir = Math.atan2(this.velocityY, this.velocityX);
      }
    }
    // 屋根から飛び降りる
    inDrop(p) {
      if (this.air) {
        this.velocityX = (this.targetX - this.x) / Math.max(0.05, this.flightTime - this.stateTime);
        this.velocityY = (this.targetY - this.y) / Math.max(0.05, this.flightTime - this.stateTime);
        if (this.stateTime > this.flightTime + 0.5) {
          this.air = 0;
        }
        game.telegraphs.push({
          kind: "disc",
          x: this.targetX,
          y: this.targetY,
          z: this.targetZ,
          radius: 1.15,
          progress: Math.min(1, this.stateTime / this.flightTime)
        });
      } else {
        shakeScreen(4, 0.25);
        game.sfx("stomp", this.x, this.y, this.z);
        addRing(this.x, this.y, this.z + 0.06, 1.6, 16738972, 0.3, 4);
        burstParticles(this.x, this.y, this.z + 0.1, 14, [10130096, 7038598], { speed: 5, upSpeed: 2, life: 0.5 });
        if (Math.hypot(p.x - this.x, p.y - this.y) < 1.15 + p.radius && Math.abs(p.z - this.z) < 1.1)
          p.hurt(26, Math.atan2(p.y - this.y, p.x - this.x), { push: 7, attacker: this });
        this.blow = FOE_ATTACKS.soldier[0];
        this.set("rec");
        this.chain = 1;
      }
    }
    // 角のむこうで、腕を上げて灯を消して待つ。いつも同じ角、同じ一歩で動く
    inCamp(p, dx, dy, a, dz, dt) {
      this.walk(0, 0, 0, dt);
      const [x0, y0, x1, y1] = this.definition.trigger;
      if ((this.breathTime = (this.breathTime ?? this.seed * 2) - dt) < 0 && Math.max(Math.abs(dx), Math.abs(dy)) < 11) {
        this.breathTime = 1.7;
        game.sfx("breathe", this.x, this.y, this.z);
        for (let i = 0; i < 3; i++)
          game.addParticle(
            this.x + random(0.4) - 0.2,
            this.y,
            this.z + 1.5,
            random(0.5) - 0.25,
            0,
            0.8 + random(0.4),
            1.1,
            1,
            11972806,
            {
              gravity: -0.03,
              floor: 0,
              drag: 0.8
            }
          );
      }
      if (!p.dead && !p.mask && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && Math.abs(dz) < 1.2) {
        this.alert = 1;
        this.dir = a;
        game.tokens++;
        this.hasToken = 1;
        game.sfx("ambush", this.x, this.y, this.z);
        this.begin({
          ...FOE_ATTACKS.soldier[0],
          lunge: 2,
          range: 9
        });
        this.windupTime = 0.36;
        this.chain = 1;
      }
    }
    inRising(a, dt) {
      this.rise = easeOut(clamp01(this.stateTime / 1.3));
      this.turn(a, 1.6, dt);
      if (this.stateTime > 1.5) {
        this.set("chase");
        this.cooldown = 0.2;
      }
    }
    inNotice(d, a, dt) {
      this.walk(0, 0, 0, dt);
      this.turn(a, 10, dt);
      if (this.stateTime > (d < 5 ? 0.2 : 0.34)) {
        this.set("chase");
        this.cooldown = d < 6 ? 0 : Math.min(this.cooldown, 0.1 + random(0.3));
      }
    }
    inStun(dt) {
      if (this.type === "golem") this.rise = Math.min(1, this.rise + dt * 2);
      if (this.knockback !== void 0 && this.knockback <= 0) this.walk(0, 0, 0, dt);
      if (this.stateTime > (this.stunLength || 0.3)) {
        this.set("chase");
        this.cooldown = this.kind.afterStun();
      }
    }
    // 見失って、持ち場へ帰る
    inReturn(p, d, TT, dt) {
      const hx = this.home[0] - this.x, hy = this.home[1] - this.y, h = Math.hypot(hx, hy);
      if (h < 0.5 || this.stateTime > 9) {
        if (h > 3) {
          this.x = this.home[0];
          this.y = this.home[1];
          this.z = this.home[2];
        }
        this.alert = 0;
        this.notice = 0;
        this.dir = this.homeDir;
        if (this.type !== "golem" || d > 16 || p.dead) this.health = this.maxHealth;
        this.set("idle");
        return;
      }
      this.walk(hx / h, hy / h, TT.speed * 0.8, dt);
      this.turn(Math.atan2(hy, hx), 6, dt);
      if (this.spot()) this.set("chase");
    }
    inHop(a, dt) {
      const v = 11 * (1 - this.stateTime / 0.26);
      this.velocityX = Math.cos(this.hopAngle) * v;
      this.velocityY = Math.sin(this.hopAngle) * v;
      this.turn(a, 14, dt);
      if (this.stateTime > 0.22) {
        this.set("chase");
        this.cooldown = random(0.18);
      }
    }
    footsteps(d, dt) {
      const sp = Math.hypot(this.velocityX, this.velocityY);
      const mvT = this.reeling || this.isAttacking ? 0 : clamp01(sp / 2.2);
      this.moveAmount = lerp(this.moveAmount, mvT, 1 - Math.exp(-14 * dt));
      this.stridePhase += sp * dt * this.kind.strideRate;
      if (this.moveAmount > 0.5 && this.alert) {
        this.strideDistance = this.strideDistance + sp * dt;
        if (this.strideDistance > this.kind.stride) {
          this.strideDistance = 0;
          game.sfx(this.kind.foot, this.x, this.y, this.z);
          if (this.type === "golem") shakeScreen(clamp(3 - d * 0.3, 0, 2), 0.12);
        }
      }
    }
    // 長く見失うか、持ち場から離れすぎると帰る
    loseSight(p, d, dz, dt) {
      if (this.alert && !this.isAttacking && this.state !== "return") {
        this.lostTime = this.spot() || d < 4 && Math.abs(dz) < 1.5 ? 0 : this.lostTime + dt;
        const hd = Math.hypot(this.x - this.home[0], this.y - this.home[1]);
        if (p.dead || this.lostTime > 5.5 || hd > this.kind.keep) {
          if (this.type === "golem" && hd <= this.kind.keep && !p.dead) this.lostTime = 0;
          else {
            this.free();
            this.set("return");
          }
        }
      }
    }
    // 額の灯の明るさ
    stepLantern(dt) {
      const lt = this.type === "golem" ? this.rise > 0.5 ? 1 : 0 : !this.alert ? 0 : this.state === "wind" ? this.stateTime < 0.1 || this.glintDone && this.windupTime - this.stateTime > 0.09 ? 2 : 1.12 : this.state === "stun" || this.state === "broken" ? 0.35 : 0.74 + Math.sin(game.time * 9 + this.seed * 30) * 0.06;
      this.lit = lt === 2 ? 2 : lerp(Math.min(this.lit, 1.15), lt, 1 - Math.exp(-10 * dt));
    }
    // 高い所や水へ落ちる
    fallHarm(m) {
      if (m.land > 3.4 && this.state !== "drop") {
        this.health -= (m.land - 3) * 17;
        game.sfx("landH", this.x, this.y, this.z);
        this.flash = 0.1;
        if (this.health <= 0) {
          this.kill(this.dir, {});
          game.stats.pushed = (game.stats.pushed || 0) + 1;
        } else {
          this.set("stun");
          this.stunLength = 0.8;
        }
      }
      if (this.z < PLACES.bottom || deepWaterAt(this.x, this.y, this.z) !== null) {
        if (this.z > PLACES.bottom) {
          game.sfx("splash", this.x, this.y, this.z);
        }
        this.kill(this.dir, {});
        this.deadTime = 0.5;
        game.stats.pushed = (game.stats.pushed || 0) + 1;
      }
    }
    step(dt) {
      this.stateTime += dt;
      this.squashTime = Math.max(0, this.squashTime - dt);
      this.flash = Math.max(0, this.flash - dt);
      this.staggerImmunity = Math.max(0, this.staggerImmunity - dt);
      this.healthBarTime = Math.max(0, this.healthBarTime - dt);
      if (this.poiseDamageTime > 0) {
        this.poiseDamageTime -= dt;
        if (this.poiseDamageTime <= 0) {
          this.poiseDamage = 0;
          this.chainHit = 0;
        }
      }
      this.cooldown -= dt;
      if (this.kick > 0) this.kick -= dt;
      if (this.dead) {
        this.deadTime += dt;
        this.velocityX *= 0.9;
        this.velocityY *= 0.9;
        if (!this.fly) {
          this.guard = 0;
          moveBody(this, dt);
        }
        return;
      }
      if (this.type === "boss") {
        this.bossStep(dt);
        return;
      }
      if (this.fly) {
        this.moth(dt);
        return;
      }
      const p = game.player, dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy) || 0.01, a = Math.atan2(dy, dx), dz = p.z - this.z;
      const TT = FOE_STATS[this.type];
      if (this.reeling) {
        this.knockback -= dt;
        const k = Math.exp(-7 * dt);
        this.velocityX *= k;
        this.velocityY *= k;
      } else this.offEdge = 0;
      switch (this.state) {
        case "idle":
          this.inIdle(p, d, a, dz, dt);
          break;
        case "lurk":
          this.inLurk(p, d, a, dz, dt);
          break;
        case "under":
          this.inUnder(p);
          return;
        case "climbUp":
          this.inClimbUp(dt);
          return;
        case "bait":
          this.inBait(p, d, dz, dt);
          break;
        case "roar":
          this.inRoar(a, dt);
          break;
        case "sit":
          return;
        // it does not move until somebody sits down beside it, or strikes it
        // up on a roof, lantern out, waiting for somebody to pass below
        case "roof":
          this.inRoof(p, dt);
          break;
        case "drop":
          this.inDrop(p);
          break;
        // round the corner, arm raised, lantern out. Always the same corner, always the same step that sets it off
        case "camp":
          this.inCamp(p, dx, dy, a, dz, dt);
          break;
        case "rising":
          this.inRising(a, dt);
          break;
        case "notice":
          this.inNotice(d, a, dt);
          break;
        case "stun":
        case "broken":
        case "stag":
          this.inStun(dt);
          break;
        case "return":
          this.inReturn(p, d, TT, dt);
          break;
        case "hop":
          this.inHop(a, dt);
          break;
        case "chase":
          this.chase(p, d, a, dz, dt, TT);
          break;
        case "wind":
        case "hit":
        case "rec":
          this.attack(p, d, a, dz, dt);
          break;
      }
      this.footsteps(d, dt);
      this.loseSight(p, d, dz, dt);
      this.stepLantern(dt);
      this.guard = !(this.offEdge && this.reeling);
      const m = moveBody(this, dt);
      this.fallHarm(m);
    }
    chaseArcher(d, a, TT, los, seen2, calm, dt) {
      const R = this.definition.range || 11, big = this.definition.big;
      if (los && seen2 && calm && d < R && d > 1.6 && this.cooldown <= 0) {
        this.begin({
          index: 0,
          windup: big ? 1.2 : 0.92,
          active: 0.1,
          recovery: 0.5,
          damage: big ? 34 : 26,
          shoot: 1,
          shotSpeed: big ? 24 : 18.5
        });
        return;
      }
      if (los && d < 3.4 && !big) {
        const gx = this.x - Math.cos(a) * 0.9, gy = this.y - Math.sin(a) * 0.9;
        if (groundAt(gx, gy, this.z) > this.z - 0.6 && !game.geometry.isSolid(gx, gy, this.z + 0.5, this.z + 1.4))
          this.walk(-Math.cos(a), -Math.sin(a), TT.speed, dt);
        else this.walk(-Math.sin(a) * this.side, Math.cos(a) * this.side, TT.speed * 0.8, dt);
        this.turn(a, 8, dt);
      } else if (!los && !big && stepsToPlayer(this) < 26) this.toPlayer(TT.speed * 0.8, dt, d);
      else {
        this.walk(0, 0, 0, dt);
        this.turn(a, 7, dt);
      }
      return;
    }
    chaseThrower(p, d, a, dz, TT, los, seen2, calm, dt) {
      const R = this.definition.range || 8.5;
      if (los && Math.abs(dz) < 0.8 && d < 1.8 && this.cooldown <= 0.35 && this.token()) {
        this.begin({
          index: 1,
          windup: 0.46,
          active: 0.12,
          recovery: 0.8,
          damage: 13,
          reach: 1.15,
          half: 0.85,
          lunge: 0.9,
          push: 10,
          edge: 1,
          shove: 1
        });
        return;
      }
      if (los && seen2 && calm && d < R && d > 2.2 && this.cooldown <= 0 && !(this.definition.roll && p.y > PLACES.rollers.roller[2] && d > 4)) {
        this.begin({ index: 0, windup: 0.68, active: 0.14, recovery: 0.6, damage: 28, lob: 1 });
        return;
      }
      if (this.definition.roll && d > 4) {
        this.walk(0, 0, 0, dt);
        this.turn(a, 6, dt);
        return;
      }
      if (los && d < 3.6) {
        const gx = this.x - Math.cos(a) * 0.9, gy = this.y - Math.sin(a) * 0.9;
        if (groundAt(gx, gy, this.z) > this.z - 0.6 && !game.geometry.isSolid(gx, gy, this.z + 0.5, this.z + 1.3))
          this.walk(-Math.cos(a), -Math.sin(a), TT.speed, dt);
        else {
          this.walk(-Math.sin(a) * this.side, Math.cos(a) * this.side, TT.speed * 0.7, dt);
        }
        this.turn(a, 8, dt);
      } else if (!los && stepsToPlayer(this) < 22) this.toPlayer(TT.speed * 0.7, dt, d);
      else {
        this.walk(0, 0, 0, dt);
        this.turn(a, 7, dt);
      }
      return;
    }
    chaseAngler(d, a, TT, same, los, dt) {
      if (same && los && d < 3.7 && d > 1 && this.cooldown <= 0 && this.token()) {
        this.begin(FOE_ATTACKS.angler[0]);
        return;
      }
      if (same && los && d < 5) {
        const want = 3.1, r = (d - want) * 0.8, vx = Math.cos(a) * r - Math.sin(a) * this.side * 1, vy = Math.sin(a) * r + Math.cos(a) * this.side, q = Math.hypot(vx, vy) || 1;
        this.walk(vx / q, vy / q, TT.speed * 0.78, dt);
        this.turn(a, 7, dt);
      } else this.toPlayer(TT.speed, dt, d);
      return;
    }
    chaseGolem(d, a, TT, same, dt) {
      if (this.cooldown <= 0 && same) {
        const back = Math.abs(angleDifference(this.dir, a)) > 1.9;
        if (d < 2.6 && back) {
          this.begin(FOE_ATTACKS.golem[2]);
          return;
        }
        if (d < 3.1) {
          this.begin(random() < 0.55 ? FOE_ATTACKS.golem[0] : FOE_ATTACKS.golem[1]);
          return;
        }
      }
      this.toPlayer(TT.speed * (this.armor ? 1 : 1.35), dt, d);
      return;
    }
    // 今出せる攻撃を選ぶ。なければ null
    pickBlow(p, d, same, los, ty) {
      const clo = -((p.velocityX - this.velocityX) * (p.x - this.x) + (p.velocityY - this.velocityY) * (p.y - this.y)) / d;
      const list = FOE_ATTACKS[ty];
      let pick2 = null;
      if (same && los && this.cooldown <= 0 && clo > 3 && d < 3.9 && d > 2.2) pick2 = ty === "shield" ? list[1] : list[0];
      else if (same && los && this.cooldown <= 0) {
        if (ty === "watch") {
          if (d < 2.9) pick2 = list[0];
          else if (d < 5.6 && d > 3.4 && random() < 0.035) pick2 = list[2];
        } else if (ty === "shield") {
          if (d < 2.2) pick2 = random() < 0.55 ? list[0] : list[1];
          else if (d < 2.85) pick2 = list[1];
        } else if (d < 2.85) pick2 = d > 2.3 || random() < 0.6 ? list[0] : list[1];
      }
      return pick2;
    }
    // 間合いを取って回るか、詰める
    circle(p, d, a, TT, same, los, ty, dt) {
      const hold = this.kind.hold;
      const flow = stepsToPlayer(this);
      if (!same && flow > 60) {
        this.walk(0, 0, 0, dt);
        this.turn(a, 6, dt);
        return;
      }
      if (d < hold + 0.8 && same && los && (game.tokens >= 2 || this.cooldown > 0)) {
        const r = (d - hold) * 1.2, vx = Math.cos(a) * r - Math.sin(a) * this.side * 0.8, vy = Math.sin(a) * r + Math.cos(a) * this.side * 0.8, q = Math.max(1, Math.hypot(vx, vy));
        this.walk(vx / q, vy / q, TT.speed * 0.55, dt);
        this.turn(a, 7, dt);
      } else
        this.toPlayer(
          TT.speed * (d > 3.2 && Math.hypot(p.velocityX, p.velocityY) > 4.5 ? this.kind.rush : d > 4.5 ? 1.25 : 1),
          dt,
          d
        );
    }
    chaseMelee(p, d, a, TT, same, los, ty, dt) {
      const pick2 = this.pickBlow(p, d, same, los, ty);
      const pa = ["attack", "thrust", "heavy"].includes(p.action);
      if (pa && !pick2 && same && los && d < 2.7 && this.cooldown > 0 && p.actionTime > 0.2 && !(p.hitSet && p.hitSet.size) && random() < (ty === "watch" ? 0.16 : 0.07)) {
        this.cooldown = 0;
        this.windupScale = 0.82;
      }
      if (pa && p.actionTime < 0.06 && same && d < 2.6 && (ty === "soldier" || ty === "watch") && random() < (ty === "watch" ? 0.22 : 0.075)) {
        const bx = this.x - Math.cos(a) * 1.7, by = this.y - Math.sin(a) * 1.7;
        if (groundAt(bx, by, this.z) > this.z - 0.6 && !game.geometry.isSolid(bx, by, this.z + 0.5, this.z + 1.4)) {
          this.set("hop");
          this.hopAngle = a + (ty === "watch" ? Math.PI * 0.72 * this.side : Math.PI);
          game.sfx("hop", this.x, this.y, this.z);
          return;
        }
      }
      if (pick2 && this.token()) {
        const held = pick2.index === 0 && !this.windupScale && random() < (ty === "soldier" ? 0.28 : ty === "watch" ? 0.35 : 0);
        if (held) this.windupScale = 1.65;
        this.begin(held ? { ...pick2, damage: pick2.damage + 6, recovery: pick2.recovery + 0.25 } : pick2);
        this.chain = held ? 1 : 0;
        return;
      }
      return this.circle(p, d, a, TT, same, los, ty, dt);
    }
    chase(p, d, a, dz, dt, TT) {
      const same = Math.abs(dz) < 1.1, los = d < Math.max(13, this.definition.range || 0) && canSee(this, p, 1.1);
      const seen2 = !game.view || Math.abs(this.x - game.view[0]) < game.view[2] + (this.definition.big ? 13 : 1.6) && Math.abs(this.y - this.z - game.view[1]) < game.view[3] + 1.6, calm = game.tokens < 2 || d > 8;
      const ty = this.type;
      this.sideTime -= dt;
      if (this.sideTime <= 0) {
        this.sideTime = 0.8 + random(1.2);
        if (random() < 0.5) this.side *= -1;
      }
      if (ty === "archer") {
        return this.chaseArcher(d, a, TT, los, seen2, calm, dt);
      }
      if (ty === "thrower") {
        return this.chaseThrower(p, d, a, dz, TT, los, seen2, calm, dt);
      }
      if (ty === "angler") {
        return this.chaseAngler(d, a, TT, same, los, dt);
      }
      if (ty === "golem") {
        return this.chaseGolem(d, a, TT, same, dt);
      }
      return this.chaseMelee(p, d, a, TT, same, los, ty, dt);
    }
    // どこへ来るかを地面に描く
    telegraph(p, d, k, u) {
      if (k.shoot) {
        this.aimZ = this.aimZ ?? 0;
        if (u < 0.72) this.aimZ = clamp((p.z + 0.7 - this.z - 0.85) / Math.max(0.6, d), -1.6, 1.6);
        game.telegraphs.push({
          kind: "laser",
          x: this.x,
          y: this.y,
          z: this.z + 0.85,
          dir: this.dir,
          slope: this.aimZ,
          opacity: u < 0.72 ? 0.35 + u * 0.5 : 1,
          hot: u > 0.74
        });
      }
      if (k.slam) {
        const f = [this.x + Math.cos(this.dir) * k.offset, this.y + Math.sin(this.dir) * k.offset];
        game.telegraphs.push({ kind: "disc", x: f[0], y: f[1], z: this.z, radius: k.slam, progress: u });
      }
      if (k.leap) {
        this.leapOffset = this.leapOffset || [0, 0];
        if (u < 0.7) {
          const L2 = Math.min(3.9, d + 0.6);
          this.leapOffset = [Math.cos(this.dir) * L2, Math.sin(this.dir) * L2];
        }
        game.telegraphs.push({
          kind: "line",
          x: this.x,
          y: this.y,
          z: this.z,
          dir: this.dir,
          length: Math.hypot(...this.leapOffset) + 0.7,
          width: 0.72,
          progress: u
        });
      }
      if (this.type === "watch" && k.index === 2)
        game.telegraphs.push({
          kind: "line",
          x: this.x,
          y: this.y,
          z: this.z,
          dir: this.dir,
          length: k.lunge + k.reach - 0.1,
          width: 0.55,
          progress: u
        });
    }
    // 構えから攻撃へ移る瞬間
    release(p, d, k) {
      this.set("hit");
      if (k.shove) this.kick = 0.32;
      if (k.shoot) this.fire(k, p, d);
      else if (k.lob) this.lob(k, p);
      else {
        game.sfx(this.kind.swing, this.x, this.y, this.z);
        if (k.leap) {
          this.air = 1;
          this.fallStartZ = this.z;
          this.velocityZ = 4.4;
        } else if (!k.slam)
          addEffect({
            kind: "eslash",
            source: this,
            dir: this.dir,
            radius: k.reach,
            half: k.half,
            life: 0.16,
            side: k.index === 1 ? -1 : 1
          });
      }
    }
    windUp(p, d, a, k, dt) {
      const u = this.stateTime / this.windupTime;
      this.walk(0, 0, 0, dt);
      if (u < 0.7) this.turn(a, k.shoot ? 5 : this.kind.turn, dt);
      if ((k.shoot || k.lob ? u > 0.74 : this.windupTime - this.stateTime < 0.24) && !this.glintDone) {
        this.glintDone = 1;
        game.sfx(k.shoot ? "lock" : "glint", this.x, this.y, this.z);
        addEffect({ kind: "glint", source: this, life: 0.16 });
      }
      this.telegraph(p, d, k, u);
      if (u >= 1) {
        this.release(p, d, k);
      }
      return;
    }
    // 縁へ突き飛ばす攻撃が当たった時の効果
    showShove(p, a) {
      const c = Math.cos(a), s = Math.sin(a), bx = this.x + c * 0.85, by = this.y + s * 0.85;
      freezeTime(0.1);
      shakeScreen(5.5, 0.3);
      pushCamera(a, 8);
      game.sfx("stomp", bx, by, this.z);
      addEffect({ kind: "star", x: bx, y: by, z: this.z + 0.85, color: 16777215, radius: 17, life: 0.2 });
      addRing(p.x, p.y, p.z + 0.05, 2.3, 14930904, 0.3, 4);
      burstParticles(p.x - c * 0.3, p.y - s * 0.3, p.z + 0.1, 16, [10130096, 14274002, 7038598], {
        speed: 6.5,
        upSpeed: 2.2,
        life: 0.5,
        size: 2,
        dir: a,
        spread: 1.3
      });
    }
    hitting(p, d, a, dz, k) {
      const u = this.stateTime / k.active;
      if (k.leap) {
        this.velocityX = this.leapOffset[0] / k.active;
        this.velocityY = this.leapOffset[1] / k.active;
      } else {
        const v = (k.lunge || 0) / k.active;
        this.velocityX = Math.cos(this.dir) * v;
        this.velocityY = Math.sin(this.dir) * v;
      }
      if (!this.hitDone && !k.shoot && !k.lob) {
        let ok = false;
        if (k.slam) {
          if (u > 0.5) {
            this.hitDone = 1;
            const fx = this.x + Math.cos(this.dir) * k.offset, fy = this.y + Math.sin(this.dir) * k.offset;
            shakeScreen(6, 0.35);
            game.sfx("slam", fx, fy, this.z);
            addRing(fx, fy, this.z + 0.06, k.slam * 1.1, 16738972, 0.3, 5);
            burstParticles(fx, fy, this.z + 0.1, 24, [9209764, 7038598, 16738972], {
              speed: 7,
              upSpeed: 4,
              life: 0.6,
              size: 2
            });
            breakPropsAround(fx, fy, this.z, k.slam);
            const q = Math.hypot(p.x - fx, p.y - fy);
            if (q < k.slam + p.radius && Math.abs(dz) < 1.2)
              p.hurt(k.damage, Math.atan2(p.y - this.y, p.x - this.x), { push: k.push, attacker: this, edge: 1 });
          }
        } else if (k.leap) ok = d < this.radius + p.radius + 0.28 && Math.abs(dz) < 1.1;
        else if (k.half < 0.4) {
          const c = Math.cos(this.dir), s = Math.sin(this.dir), u2 = (p.x - this.x) * c + (p.y - this.y) * s, v = Math.abs(-(p.x - this.x) * s + (p.y - this.y) * c);
          ok = u2 > -0.3 && u2 < k.reach + p.radius && v < 0.45 + p.radius && Math.abs(dz) < 1.25 && game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.8, p.x, p.y, p.z + 0.7);
        } else
          ok = d < k.reach + p.radius && Math.abs(dz) < 1.25 && (Math.abs(angleDifference(this.dir, a)) < k.half + 0.2 || d < 0.6) && game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.8, p.x, p.y, p.z + 0.7);
        if (ok && p.hurt(k.damage, a, { push: k.push, edge: k.edge, attacker: this })) {
          this.hitDone = 1;
          if (k.edge) {
            this.showShove(p, a);
          }
        }
      }
      if (this.stateTime >= k.active) {
        this.set("rec");
        this.velocityX *= 0.2;
        this.velocityY *= 0.2;
      }
      return;
    }
    recover(d, k, dt) {
      this.walk(0, 0, 0, dt);
      const ch = this.kind.second * (this.hitDone ? FOLLOW : 1);
      if (k.index === 0 && this.stateTime > 0.1 && !this.chain && random() < ch * dt * 14 && d < 3.2) {
        this.chain = 1;
        this.begin(FOE_ATTACKS[this.type][1]);
        return;
      }
      if (this.stateTime >= k.recovery) {
        this.free();
        this.set("chase");
        this.cooldown = this.kind.rest(this);
      }
    }
    attack(p, d, a, dz, dt) {
      const k = this.blow;
      if (this.state === "wind") {
        return this.windUp(p, d, a, k, dt);
      }
      if (this.state === "hit") {
        return this.hitting(p, d, a, dz, k);
      }
      return this.recover(d, k, dt);
    }
    fire(k, p, d) {
      const c = Math.cos(this.dir), s = Math.sin(this.dir), V = k.shotSpeed, m = Math.hypot(1, this.aimZ || 0);
      game.shots.push({
        kind: "arrow",
        x: this.x + c * 0.7,
        y: this.y + s * 0.7,
        z: this.z + 0.85,
        velocityX: c * V / m,
        velocityY: s * V / m,
        velocityZ: (this.aimZ || 0) * V / m,
        radius: 0.12,
        life: 1.9,
        damage: k.damage,
        attacker: this,
        age: 0,
        push: this.definition.big ? 7 : 5
      });
      game.sfx("arrow", this.x, this.y, this.z);
    }
    lob(k, p) {
      const T0 = 0.8;
      let tx = p.x + p.velocityX * 0.32, ty = p.y + p.velocityY * 0.32;
      const dd = Math.hypot(tx - this.x, ty - this.y), R = 9.5;
      if (dd > R) {
        tx = this.x + (tx - this.x) / dd * R;
        ty = this.y + (ty - this.y) / dd * R;
      }
      const g = groundAt(tx, ty, p.z + 0.6, 0.3);
      const tz = g > -30 ? g : p.z;
      const z0 = this.z + 1.5;
      game.shots.push({
        kind: "pot",
        x: this.x,
        y: this.y,
        z: z0,
        velocityX: (tx - this.x) / T0,
        velocityY: (ty - this.y) / T0,
        velocityZ: (tz - z0 + 15 * T0 * T0) / T0,
        radius: 0.22,
        life: 3,
        damage: k.damage,
        attacker: this,
        age: 0,
        targetX: tx,
        targetY: ty,
        targetZ: tz,
        flightTime: T0
      });
      game.sfx("throw", this.x, this.y, this.z);
    }
    // 主人公か巣のまわりを飛ぶ
    mothFly(p, dx, dy, d, t, damp2, dt) {
      let tx, ty, tz;
      const see = !p.dead && d < 7 && Math.abs(p.z - this.z) < 5 && (this.alert || canSee(this, p, 0));
      if (see) {
        if (!this.alert) {
          this.alert = 1;
          this.cooldown = 0.8 + random(1.2);
          game.sfx("moth", this.x, this.y, this.z);
        }
        const r = 2.1 + Math.sin(t * 0.7) * 0.7;
        tx = p.x + Math.cos(t) * r;
        ty = p.y + Math.sin(t) * r;
        tz = p.z + 1.3 + Math.sin(t * 1.9) * 0.5;
        if (this.cooldown <= 0 && d < 3.2) {
          this.begin(FOE_ATTACKS.moth[0]);
          return true;
        }
      } else {
        if (d > 11) this.alert = 0;
        tx = this.home[0] + Math.cos(t * 0.6) * 1.1;
        ty = this.home[1] + Math.sin(t * 0.8) * 1.1;
        tz = this.home[2] + Math.sin(t) * 0.5;
      }
      const k = 9 * dt;
      this.velocityX = (this.velocityX + clamp(tx - this.x, -2, 2) * k) * damp2;
      this.velocityY = (this.velocityY + clamp(ty - this.y, -2, 2) * k) * damp2;
      this.velocityZ = (this.velocityZ + clamp(tz - this.z, -2, 2) * k * 1.3) * damp2;
      this.dir = Math.atan2(dy, dx);
      return false;
    }
    moth(dt) {
      const p = game.player, dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy) || 0.01, dz = p.z + 0.9 - this.z;
      const t = game.time * 1.7 + this.seed * 40;
      const damp2 = Math.exp(-3.4 * dt);
      this.lit = this.alert ? 1 : 0;
      const solid = () => {
        const g = game.geometry.ground(this.x, this.y, this.z + 0.2, 0.3);
        if (this.z < g + 0.5) {
          this.z = g + 0.5;
          this.velocityZ = Math.abs(this.velocityZ) * 0.4;
        }
        if (game.geometry.collide(this, 0)) {
          this.velocityX *= 0.5;
          this.velocityY *= 0.5;
        }
      };
      if (this.state === "wind") {
        this.velocityX *= damp2;
        this.velocityY *= damp2;
        this.velocityZ *= damp2;
        this.dir = Math.atan2(dy, dx);
        if (this.stateTime > FOE_ATTACKS.moth[0].windup) {
          const m = Math.hypot(dx, dy, dz) || 1;
          this.velocityX = dx / m * 8.6;
          this.velocityY = dy / m * 8.6;
          this.velocityZ = dz / m * 8.6;
          this.set("hit");
          this.hitDone = 0;
          game.sfx("moth", this.x, this.y, this.z);
        }
      } else if (this.state === "hit") {
        if (!this.hitDone && d < 0.62 && Math.abs(dz) < 0.9 && p.hurt(11, Math.atan2(dy, dx), { push: 3.4, attacker: this }))
          this.hitDone = 1;
        if (this.stateTime > 0.44) {
          this.set("chase");
          this.cooldown = 1 + random(1.4);
        }
      } else if (this.state === "stun") {
        this.velocityX *= damp2;
        this.velocityY *= damp2;
        if (this.stateTime > 0.3) this.set("chase");
      } else {
        if (this.mothFly(p, dx, dy, d, t, damp2, dt)) return;
      }
      this.x += this.velocityX * dt;
      this.y += this.velocityY * dt;
      this.z += this.velocityZ * dt;
      solid();
    }
  };
  var isBoss = (f) => f.type === "boss";

  // src/rules/foes/foes.ts
  var makeFoe = (d) => {
    const f = new Foe(d);
    if (d.type === "boss") setUpBoss(f);
    return f;
  };
  var keepApart = (p, F3, dt) => {
    for (let i = 0; i < F3.length; i++) {
      const a = F3[i];
      if (a.dead || a.hidden || a.fly || Math.abs(a.x - p.x) > 24 || Math.abs(a.y - p.y) > 24) continue;
      const q = Math.hypot(p.x - a.x, p.y - a.y), m = a.radius + p.radius;
      if (q < m && q > 1e-3 && Math.abs(p.z - a.z) < 1.2 && p.action !== "dash" && !p.dead) {
        const k = (m - q) * 0.5, ux = (p.x - a.x) / q, uy = (p.y - a.y) / q;
        const big = a.mass > 5;
        if (!game.lock) {
          p.velocityX += ux * k * 20;
          p.velocityY += uy * k * 20;
        }
        if (!big && !a.air) {
          a.velocityX -= ux * k * 14;
          a.velocityY -= uy * k * 14;
        }
      }
      for (let j = i + 1; j < F3.length; j++) {
        const b = F3[j];
        if (b.dead || b.hidden || b.fly) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        if (dx > 3 || dx < -3 || dy > 3 || dy < -3) continue;
        const d = Math.hypot(dx, dy), r = a.radius + b.radius + 0.1;
        if (d < r && d > 1e-3 && Math.abs(a.z - b.z) < 1) {
          const k = (r - d) * 9 * dt;
          if (a.mass < 5) {
            a.velocityX -= dx / d * k * 8;
            a.velocityY -= dy / d * k * 8;
          }
          if (b.mass < 5) {
            b.velocityX += dx / d * k * 8;
            b.velocityY += dy / d * k * 8;
          }
        }
      }
    }
  };
  var stepFoes = (dt) => {
    if (game.lock && game.sequence && !game.bossOn) dt = 0;
    const p = game.player, F3 = game.foes;
    game.crowd = F3.filter((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 8).length;
    for (const f of F3) {
      const far = Math.max(Math.abs(f.x - p.x), Math.abs(f.y - p.y));
      if (far > 30 && !f.alert && f.type !== "boss") continue;
      f.step(dt);
    }
    keepApart(p, F3, dt);
    if (F3.some((f) => f.dead && f.deadTime > 1.2))
      game.foes = F3.filter((f) => !(f.dead && f.deadTime > 1.2 && f.type !== "boss"));
  };
  var spawnFoes = (first) => {
    game.foes = game.foes.filter((f) => first ? false : f.keep && !f.dead);
    game.slain = {};
    for (const d of game.level.enemies) {
      if (d.once && game.flags["dead_" + d.id]) continue;
      if (d.after && !game.flags[d.after]) continue;
      game.foes.push(makeFoe(d));
    }
    game.shots = [];
    game.fires = [];
    for (const p of game.props)
      if (p.dead && p.breakable) {
        p.dead = 0;
        p.solid.dead = 0;
        if (p.node) p.node.blocked = 1;
      }
    for (const b of game.barrels)
      if (b.home) {
        Object.assign(b, {
          x: b.home.x,
          y: b.home.y,
          z: b.home.z,
          velocityX: 0,
          velocityY: 0,
          velocityZ: 0,
          still: 1,
          burn: 0,
          dead: 0,
          fuse: 0,
          mine: 0,
          air: 0
        });
      }
    game.barrels = game.barrels.filter((b) => b.home);
    game.tokens = 0;
  };

  // src/stage/memories.ts
  var PI2 = Math.PI;
  var TOLD = [
    {
      id: "m1",
      text: "屋根の上で 火守りの娘が\n卵を 見つけた",
      length: 6.4,
      actors: [
        {
          kind: "nest",
          path: [[0, 0.62, 0.34]],
          amount: [
            [0, 1],
            [1.5, 0]
          ]
        },
        {
          kind: "girl",
          path: [[0, 0, 0]],
          facing: [
            [0, 0.5],
            [2.4, 1.4],
            [3.6, 0.1]
          ],
          stance: [
            [0, "crouch"],
            [0.6, "low"],
            [1.7, "hold"],
            [2.5, "up"],
            [3.8, "hold"]
          ],
          held: [[1.5, "egg"]]
        },
        {
          kind: "keeper",
          appearAt: 1.1,
          path: [
            [1.2, 3.6, -0.5],
            [2.9, 1.15, 0.1]
          ],
          facing: [[2.9, 3]],
          stance: [
            [3.2, "low"],
            [5, "stand"]
          ]
        }
      ]
    },
    {
      id: "m2",
      text: "かえった ひなは\n灯籠の火を 食べた",
      length: 6.4,
      actors: [
        {
          kind: "floorlamp",
          path: [[0, 0.95, 0.1]],
          lamp: [
            [0, 1],
            [2.8, 1],
            [3.1, 0]
          ]
        },
        {
          kind: "egg",
          leaveAt: 1.75,
          path: [[0, 0.22, 0.34]],
          shake: [
            [0.3, 0],
            [0.6, 1]
          ],
          amount: [[1.1, 1]]
        },
        { kind: "shell", appearAt: 1.7, path: [[0, 0.22, 0.36]] },
        {
          kind: "bird",
          scale: 0.32,
          appearAt: 1.6,
          path: [
            [1.7, 0.24, 0.34],
            [2.1, 0.24, 0.34],
            [2.45, 0.55, 0.26]
          ],
          facing: [[0, 0]],
          stance: [
            [0, "idle"],
            [2.5, "peck"],
            [3.2, "idle"],
            [3.7, "flap"],
            [4.5, "idle"]
          ],
          fire: [
            [2.8, 0],
            [3.2, 1]
          ]
        },
        {
          kind: "girl",
          path: [[0, -0.62, 0]],
          facing: [[0, 0.15]],
          stance: [
            [0, "sit"],
            [1.3, "crouch"],
            [3.3, "stand"],
            [3.6, "up"],
            [4.7, "crouch"]
          ]
        }
      ]
    },
    {
      id: "m3",
      text: "飛べない鳥は 娘と\n風に乗ることを 覚えた",
      length: 6,
      actors: [
        {
          kind: "bird",
          scale: 0.78,
          path: [
            [0, -0.35, 0.3, 0],
            [2.3, -0.35, 0.3, 0],
            [2.7, -1.2, 0.3, 0.5],
            [5.2, -8, 1.7, -4.4]
          ],
          facing: [[0, PI2]],
          stance: [
            [0, "idle"],
            [0.9, "flap"],
            [2.4, "glide"]
          ]
        },
        {
          kind: "girl",
          path: [[0, 0.72, 0]],
          facing: [[0, 2.9]],
          stance: [
            [0, "spread"],
            [0.5, "up"],
            [0.85, "spread"],
            [1.2, "up"],
            [1.55, "spread"],
            [1.9, "up"],
            [3.6, "wave"]
          ]
        }
      ]
    },
    {
      id: "m4",
      text: "祭りの夜 鳥は 娘を乗せて\n町を 歩いた",
      length: 6.8,
      actors: [
        {
          kind: "bird",
          scale: 1,
          path: [
            [0, -1.2, 0.7],
            [1.5, 0.1, 1.3],
            [3, 1.4, 0.6],
            [4.4, 0.3, -0.3],
            [5.8, -1.1, 0.3],
            [6.8, -1.6, 0.9]
          ]
        },
        {
          kind: "girl",
          path: [
            [0, -1.2, 0.72, 0.74],
            [1.5, 0.1, 1.32, 0.74],
            [3, 1.4, 0.62, 0.74],
            [4.4, 0.3, -0.28, 0.74],
            [5.8, -1.1, 0.32, 0.74],
            [6.8, -1.6, 0.92, 0.74]
          ],
          stance: [
            [0, "sit"],
            [1, "up"],
            [2.4, "sit"],
            [3.6, "wave"]
          ],
          stepRate: 0
        },
        { kind: "woman", path: [[0, -1.9, -1.4]], facing: [[0, 1.2]], stance: [[0, "dance"]], held: [[0, "lamps"]] },
        { kind: "man", path: [[0, 1.8, -1.5]], facing: [[0, 1.9]], stance: [[0, "dance"]] },
        { kind: "old", path: [[0, 1.9, 1.7]], facing: [[0, 2.6]], stance: [[0, "dance"]], held: [[0, "lamp"]] }
      ]
    },
    {
      id: "m5",
      text: "水車が 油をしぼり\nその油で 町の灯が ともった",
      length: 6.6,
      actors: [
        {
          kind: "vat",
          path: [[0, 1.1, -1]],
          amount: [
            [0, 0],
            [0.5, 3]
          ]
        },
        {
          kind: "man",
          path: [[0, 0.25, -0.85]],
          facing: [[0, 0]],
          stance: [
            [0, "reach"],
            [3.4, "stand"]
          ]
        },
        {
          kind: "man",
          path: [
            [0, -1.6, 3.2],
            [2.6, -1.5, 0.4]
          ],
          facing: [[2.6, -0.6]],
          stance: [
            [2.8, "low"],
            [4, "stand"]
          ],
          held: [[0, "yoke"]]
        },
        {
          kind: "woman",
          path: [[0, 1.75, 0.5]],
          facing: [[0, 2.9]],
          stance: [
            [0, "stand"],
            [2.6, "reach"],
            [4.4, "stand"]
          ],
          held: [[0, "lamp"]]
        },
        {
          kind: "girl",
          path: [
            [0, -0.4, 1.5],
            [1.2, -0.4, 1.5],
            [2.7, 0.75, 0.75]
          ],
          facing: [[0, -0.6]],
          stance: [
            [0, "hold"],
            [3.4, "up"]
          ],
          held: [[0, "lamp"]],
          lamp: [
            [0, 0],
            [3, 0],
            [3.4, 1]
          ]
        }
      ]
    },
    {
      id: "m6",
      text: "川が細ると 荷の舟は 来なくなり\n人は 最後の舟で 町を出た",
      length: 8.4,
      actors: [
        {
          kind: "boat",
          path: [
            [0, 3.1, 0.9],
            [6.2, 3.1, 0.9],
            [8.4, 9.2, 3.4]
          ]
        },
        {
          kind: "woman",
          leaveAt: 2.7,
          path: [
            [0, 0.3, 0.4],
            [0.5, 0.3, 0.4],
            [2.4, 2.5, 0.8]
          ]
        },
        {
          kind: "man",
          leaveAt: 3.8,
          path: [
            [0, -0.2, 1.5],
            [1.2, -0.2, 1.5],
            [3.6, 2.5, 1.1]
          ],
          held: [[0, "bundle"]]
        },
        {
          kind: "old",
          leaveAt: 6.2,
          path: [
            [0, -0.5, -0.5],
            [1.8, -0.5, -0.5],
            [2.9, 0.4, 0.1],
            [4.4, 0.4, 0.1],
            [6.1, 2.4, 0.8]
          ],
          facing: [
            [0, 0],
            [2.9, -PI2 / 2]
          ],
          stance: [
            [0, "stand"],
            [3.1, "bow"],
            [4.2, "stand"]
          ],
          held: [[0, "bundle"]]
        },
        {
          kind: "teen",
          path: [[0, 0.4, 2.6]],
          facing: [
            [0, 0],
            [6.6, 0.5]
          ],
          stance: [
            [0, "stand"],
            [1.4, "wave"],
            [7.4, "droop"]
          ]
        }
      ]
    },
    {
      id: "m7",
      text: "残りの水を守るため 水門を閉めた\nその日から 水車は 動かない",
      length: 6.4,
      actors: [
        {
          kind: "crank",
          path: [[0, 0, -0.9]],
          angle: [
            [0, 0],
            [2.8, 5.4]
          ]
        },
        {
          kind: "man",
          path: [
            [0, -1.05, -0.7],
            [0.7, -0.85, -0.6],
            [1.4, -1.05, -0.7],
            [2.1, -0.85, -0.6],
            [2.8, -1, -0.7]
          ],
          facing: [[0, 0]],
          stance: [
            [0, "push"],
            [3.1, "droop"]
          ],
          face: 0
        },
        {
          kind: "watch",
          path: [
            [0, 0.95, -0.6],
            [0.7, 1.15, -0.7],
            [1.4, 0.95, -0.6],
            [2.1, 1.15, -0.7],
            [2.8, 1.05, -0.6]
          ],
          facing: [[0, PI2]],
          stance: [
            [0, "push"],
            [3.4, "sit"]
          ],
          face: PI2
        },
        {
          kind: "keeper",
          path: [[0, 0.1, 1.1]],
          facing: [
            [0, -1.4],
            [3.6, 1.2]
          ],
          stance: [
            [0, "stand"],
            [4, "droop"]
          ],
          held: [[0, "lamp"]]
        }
      ]
    },
    {
      id: "m8",
      text: "油が尽き 町の灯は\n一つずつ 消された",
      length: 7,
      dark: [
        [0, 0.5],
        [4, 1]
      ],
      actors: [
        ...[-1.2, -0.2, 0.8, 1.8].map((x, i) => ({
          kind: "post",
          path: [[0, x, 1.05]],
          lamp: [
            [1 + i * 0.95, 1],
            [1.2 + i * 0.95, 0]
          ]
        })),
        {
          kind: "woman",
          path: [
            [0, -1.5, 0.35],
            [0.5, -1.5, 0.35],
            [0.8, -1.2, 0.35],
            [1.3, -1.2, 0.35],
            [1.75, -0.3, 0.35],
            [2.25, -0.3, 0.35],
            [2.7, 0.7, 0.35],
            [3.2, 0.7, 0.35],
            [3.65, 1.6, 0.35],
            [4.6, 1.6, 0.35],
            [5.2, 1.3, -0.1]
          ],
          facing: [
            [0, 1.2],
            [5.2, 3.3]
          ],
          stance: [
            [0, "reach"],
            [4.6, "stand"],
            [5.3, "low"]
          ],
          held: [
            [0, "snuff"],
            [4.6, null]
          ],
          tip: 1.15
        },
        {
          kind: "girl",
          path: [[0, 0.55, -0.3]],
          facing: [
            [0, 1.6],
            [4.6, 0.1]
          ],
          stance: [[0, "hold"]],
          held: [[0, "lamp"]]
        }
      ]
    },
    {
      id: "m9",
      text: "腹をすかせた鳥に\n娘は 自分の灯を 分けた",
      length: 6.6,
      dark: 1,
      actors: [
        {
          kind: "bird",
          scale: 1.25,
          path: [[0, -0.45, -0.7]],
          facing: [[0, 0]],
          stance: [
            [0, "sit"],
            [2.2, "peck"],
            [3.5, "sit"]
          ],
          peckHeight: 7,
          fire: [
            [2.7, 0],
            [3.3, 0.9]
          ]
        },
        {
          kind: "teen",
          path: [
            [0, 1.1, 1.3],
            [0.4, 1.1, 1.3],
            [1.6, 0.95, -0.1],
            [3.6, 0.95, -0.1],
            [4.2, 0.35, -0.3]
          ],
          facing: [
            [1.6, PI2],
            [4.2, 3]
          ],
          stance: [
            [0, "stand"],
            [1.7, "crouch"],
            [3.4, "stand"],
            [4.2, "hug"]
          ],
          held: [[0, "lamp"]],
          lamp: [
            [2.6, 1],
            [3, 0]
          ]
        }
      ]
    },
    {
      id: "m10",
      text: "火を盗む鳥を 夜番が追った\n娘は その前に 立った",
      length: 6.6,
      actors: [
        {
          kind: "floorlamp",
          path: [[0, 2.2, 0]],
          lamp: [
            [0, 1],
            [0.7, 0.3]
          ]
        },
        {
          kind: "bird",
          scale: 1.3,
          path: [
            [0, 0.6, -0.2],
            [2.6, 0.6, -0.2],
            [5, 7, -0.8]
          ],
          facing: [[0, 0]],
          stance: [
            [0, "peck"],
            [0.9, "flap"],
            [2.4, "idle"]
          ],
          fire: [
            [0, 0.2],
            [1, 0.7]
          ]
        },
        {
          kind: "watch",
          path: [
            [0, -3.3, 0.5],
            [0.5, -3.3, 0.5],
            [1.5, -1.7, 0.2],
            [3.4, -1.7, 0.2],
            [4.2, -2.2, 0.3]
          ],
          facing: [[0, 0]],
          stance: [
            [0, "swing"],
            [2.8, "guard"],
            [4.3, "droop"]
          ],
          held: [[0, "blade"]],
          tip: [
            [0, 0.95],
            [2.6, 0.95],
            [3.1, -0.1]
          ],
          face: 0
        },
        {
          kind: "teen",
          appearAt: 0.9,
          path: [
            [0.9, -0.3, -2.6],
            [1.55, -0.6, 0.1]
          ],
          facing: [[1.55, PI2]],
          stance: [
            [1.45, "spread"],
            [4.4, "stand"]
          ]
        }
      ]
    },
    {
      id: "m11",
      text: "闇の中で 見失わないように\n人は 灯籠を かぶった",
      length: 7,
      dark: 1,
      actors: [
        ["man", -1.2, 0.4],
        ["woman", -0.4, 0.05],
        ["old", 0.45, 0.1],
        ["teen", 1.25, 0.45]
      ].map(([kind, x, y], i) => ({
        kind,
        path: [[0, x, y]],
        facing: [
          [0, PI2 / 2],
          [4.9, i & 1 ? PI2 : 0]
        ],
        stance: [
          [0, "hold"],
          [0.8 + i * 0.75, "head"],
          [1.9 + i * 0.75, "stand"],
          [5, i & 1 ? "bow" : "reach"]
        ],
        held: [
          [0, "big"],
          [1 + i * 0.75, null]
        ],
        cap: [
          [0.99 + i * 0.75, 0],
          [1 + i * 0.75, 0.01],
          [1.6 + i * 0.75, 1]
        ]
      }))
    },
    {
      id: "m12",
      text: "かぶった灯が 消えると\n人は 自分が誰かを 忘れた",
      length: 7.4,
      dark: 1,
      actors: [
        {
          kind: "man",
          cap: 1,
          path: [
            [0, -1.5, 0.2],
            [2.4, -1.5, 0.2]
          ],
          facing: [
            [0, 0.2],
            [1.6, 1.6]
          ],
          stance: [
            [0, "stand"],
            [1.6, "droop"]
          ],
          lit: [
            [0.8, 1],
            [1, 0.3],
            [1.2, 0.9],
            [1.6, 0],
            [5.7, 0],
            [6.1, 0.95]
          ],
          bad: 5.4
        },
        {
          kind: "woman",
          cap: 1,
          path: [
            [0, 0, 0],
            [1.7, 0, 0],
            [2.1, -0.6, 0.1],
            [3.2, -0.6, 0.1],
            [3.6, 0.5, 0.1]
          ],
          facing: [
            [0, 1.6],
            [2.1, PI2],
            [3.6, 0],
            [4.9, 1.6]
          ],
          stance: [
            [0, "stand"],
            [2.1, "reach"],
            [3.2, "stand"],
            [3.6, "reach"],
            [4.9, "droop"]
          ],
          lit: [
            [4, 1],
            [4.2, 0.3],
            [4.4, 0.8],
            [4.8, 0],
            [5.7, 0],
            [6.1, 0.95]
          ],
          bad: 5.4
        },
        {
          kind: "teen",
          cap: 1,
          path: [[0, 1.5, 0.3]],
          facing: [
            [0, 2.9],
            [3.1, 1.6]
          ],
          stance: [
            [0, "stand"],
            [3.1, "droop"]
          ],
          lit: [
            [2.3, 1],
            [2.5, 0.4],
            [2.7, 0.9],
            [3.1, 0],
            [5.7, 0],
            [6.1, 0.95]
          ],
          bad: 5.4
        }
      ]
    },
    {
      id: "m13",
      text: "火守りは 火を探して 谷へ下り\n戻って こなかった",
      length: 7.2,
      dark: 0.9,
      actors: [
        {
          kind: "keeper",
          leaveAt: 6.4,
          path: [
            [0, -0.2, 0],
            [3.4, -0.2, 0],
            [6.4, -5.8, 0.7]
          ],
          facing: [
            [0, 0],
            [2, 0.5]
          ],
          stance: [
            [0, "reach"],
            [2, "low"],
            [3.1, "stand"]
          ],
          held: [[0, "lamp"]]
        },
        {
          kind: "woman",
          path: [[0, 1.5, -0.1]],
          facing: [[0, PI2]],
          stance: [
            [0, "reach"],
            [1.8, "hold"],
            [5, "droop"]
          ],
          held: [[0, "lamp"]],
          lamp: [
            [1, 0],
            [1.4, 1]
          ]
        },
        {
          kind: "teen",
          path: [
            [0, 1, 0.75],
            [3.6, 1, 0.75],
            [4.4, -0.7, 0.7]
          ],
          facing: [
            [0, 3.3],
            [4.4, PI2]
          ],
          stance: [
            [0, "stand"],
            [4.4, "reach"],
            [6, "droop"]
          ]
        }
      ]
    },
    {
      id: "m14",
      text: "消えかけた 大灯の火を\n鳥は のみこんで 守った",
      length: 7.8,
      dark: 1,
      wind: 3.4,
      actors: [
        {
          kind: "bowl",
          path: [[0, 0, -0.2]],
          lamp: [
            [0, 0.8],
            [0.8, 0.5],
            [1.3, 0.75],
            [2, 0.38],
            [2.5, 0.5],
            [3.1, 0.2],
            [3.6, 0]
          ],
          wind: [
            [0, 1],
            [1.6, 0.5]
          ]
        },
        {
          kind: "bird",
          scale: 1.6,
          path: [
            [0, -3.3, 0.1],
            [1.3, -1.45, 0]
          ],
          facing: [[1.3, 0]],
          stance: [
            [0, "idle"],
            [1.4, "shield"],
            [2.9, "peck"],
            [3.9, "gulp"],
            [5.6, "sit"]
          ],
          peckHeight: 9,
          fire: [
            [3.5, 0],
            [4.6, 1.25]
          ],
          gulp: [
            [3.9, 0],
            [4.7, 1]
          ]
        },
        {
          kind: "teen",
          path: [
            [0, 1.5, 0.25],
            [4.9, 1.5, 0.25],
            [5.9, -0.35, 0.45]
          ],
          facing: [
            [0, PI2],
            [5.9, PI2]
          ],
          stance: [
            [0, "spread"],
            [3, "hold"],
            [4.9, "stand"],
            [5.9, "hug"]
          ]
        }
      ]
    }
  ];
  var MEMS = TOLD.map((m, i) => ({ ...m, order: i }));
  var EPILOGUE = {
    id: "epilogue",
    order: 0,
    text: "おかえりなさい",
    textDelay: 6.3,
    length: 11,
    dark: 0,
    actors: [
      {
        kind: "egg",
        real: 1,
        leaveAt: 5.05,
        path: [[0, 1.75, 0.35]],
        shake: [
          [3.2, 0],
          [3.5, 0.5],
          [3.8, 0]
        ]
      },
      {
        kind: "teen",
        real: 1,
        path: [
          [0, 0.5, 7.6],
          [3.6, 1.35, 1.25],
          [4.2, 1.35, 1]
        ],
        facing: [
          [4.2, -0.6],
          [6, -2.4]
        ],
        stance: [
          [0, "stand"],
          [4.3, "crouch"],
          [5.4, "hold"]
        ],
        held: [
          [0, "lamp"],
          [4.2, null],
          [5, "egg"]
        ]
      },
      {
        kind: "keeper",
        appearAt: 7,
        leaveAt: 10.4,
        path: [[0, -1.9, 1.9]],
        facing: [[0, -0.5]],
        stance: [
          [0, "stand"],
          [8.4, "bow"],
          [9.6, "stand"]
        ]
      },
      {
        kind: "woman",
        appearAt: 7.3,
        leaveAt: 10.4,
        path: [[0, -2.9, 1.6]],
        facing: [[0, -0.3]],
        stance: [[0, "stand"]]
      },
      {
        kind: "bird",
        scale: 1.7,
        appearAt: 7.6,
        leaveAt: 10.6,
        path: [[0, 3.6, 1.7]],
        facing: [[0, PI2]],
        stance: [
          [0, "idle"],
          [8.8, "sit"]
        ]
      }
    ]
  };
  var memOf = (id) => MEMS.find((m) => m.id === id);

  // src/rules/ending.ts
  var GL = PLACES.greatLamp;
  var startEnding = () => {
    game.flags.won = 1;
    saveGame();
    game.ended = 1;
    game.lock = 1;
    game.ending = { time: 0 };
    game.player.dir = Math.atan2(GL.y - game.player.y, GL.x - game.player.x);
    game.player.set("idle");
    game.sfx("ending");
    game.cameraTarget = GL.look;
  };
  var epilogue = (e, gl, dt) => {
    const all = countMemories();
    if (all[0] < all[1] || e.time <= 3.4 || e.epilogueDone) return;
    const at = GL.epilogue;
    game.memory ||= { scene: EPILOGUE, place: GL.front, time: 0, end: 11.4, nextNote: 0, cameraStep: 9 };
    const M2 = game.memory;
    M2.time += dt;
    gl.calm = smoothstep(0, 1.6, M2.time) * (1 - smoothstep(M2.end - 1, M2.end, M2.time));
    e.time = 3.41;
    if (M2.time * 1.7 > M2.nextNote && M2.nextNote < 16) game.sfx("memo", GL.front.x, GL.front.y, GL.front.z, M2.nextNote++);
    game.cameraTarget = { ...at, y: lerp(at.from, at.y, smoothstep(0, 4, M2.time)) };
    game.player.dir = lerp(-Math.PI / 2, 0.7, smoothstep(2.6, 3.4, M2.time));
    if (M2.time > M2.end) {
      game.memory = null;
      e.epilogueDone = 1;
      game.cameraTarget = GL.look;
    }
  };
  var stepEnding = (dt) => {
    const e = game.ending;
    e.time += dt;
    if (e.time > 0.8) game.orb = null;
    const gl = game.objectById.greatlamp;
    gl.lit = smoothstep(0.8, 3.2, e.time);
    if (e.time > 0.8 && !e.flashed) {
      e.flashed = 1;
      shakeScreen(5, 1.2);
      game.dawn = 1;
    }
    game.time += dt;
    epilogue(e, gl, dt);
  };
  var finishEndingPicture = () => {
    const e = game.ending;
    e.pictureDone = 1;
    e.time = 5.4;
  };
  var stepTowerPan = (dt) => {
    if (!game.panTower) return;
    game.panTime = game.panTime + dt;
    const t = game.panTime;
    game.lock = 1;
    game.cameraTarget = t < 4.2 ? { ...PLACES.towerPan, z: lerp(PLACES.towerPan.startZ, PLACES.towerPan.endZ, easeInOut(clamp01(t / 2.6))) } : null;
    if (t > 5) {
      game.panTower = 0;
      game.panTime = 0;
      game.lock = 0;
      game.cameraTarget = null;
    }
  };
  var stepTitleScene = (dt) => {
    game.time += dt;
    for (const o of game.objects)
      if (o.type === "wheel" || o.type === "gear") o.angle = (o.angle || 0) + o.spinSpeed * dt;
  };

  // src/rules/objects/lights.ts
  var igniteAt = (x, y, z) => {
    for (const o of game.objects) {
      if (o.activated) continue;
      if (o.type === "post" && !o.auto && o.flag && Math.abs(o.z - z) < 2.2 && Math.hypot(o.x - x, o.y - y) < 1.15 + (o.skull ? 1 : 0)) {
        kindle(o, game.player);
        saveGame();
      }
      if (o.type === "vine" && Math.abs(o.bottomZ - z) < 2 && x > o.minX - 0.5 && x < o.maxX + 1.5 && Math.abs(y - o.y - 0.5) < 1.3)
        burnVine(o);
    }
  };
  var burnVine = (o) => {
    o.activated = 1;
    o.progress = 0;
    o.burnedAt = game.time;
    game.flags[o.flag] = 1;
    game.sfx("wave", o.minX + 1, o.y, o.bottomZ);
    game.sfx("regain", o.minX + 1, o.y, o.bottomZ);
    runAfter(0.75, () => {
      o.span.ghost = 1;
      setPathBlocked(o, 0);
      markTerrainChanged();
      saveGame();
    });
    for (const d of game.level.enemies)
      if (d.after === o.flag && !game.foes.some((f) => f.definition === d)) game.foes.push(makeFoe(d));
    for (let i = 0; i < 26; i++)
      runAfter(i * 0.035, () => {
        const x = o.minX + random() * (o.maxX - o.minX + 1), z = o.bottomZ + random() * (o.topZ - o.bottomZ);
        game.addParticle(x, o.y + 1.05, z, random(1) - 0.5, 0.4, 2 + random(2), 0.5 + random(0.3), 3, 0, {
          kind: "fire",
          gravity: -0.05,
          glow: 1,
          floor: 0,
          drag: 2
        });
        game.addParticle(x, o.y + 1.1, z, random(2) - 1, 0.5, 1.6, 1.4, 1, random() < 0.5 ? 16761694 : 15501874, {
          gravity: -0.02,
          glow: 1,
          floor: 0,
          sway: 3
        });
      });
  };
  var restAtLamp = () => {
    const p = game.player;
    p.mask = 0;
    p.health = p.maxHealth;
    p.stamina = p.maxStamina;
    p.drops = p.dropMax;
    p.ammo = p.ammoMax;
    spawnFoes();
    game.bossOn = 0;
    game.boss = null;
    saveGame();
  };
  var kindle = (o, p) => {
    o.activated = 1;
    o.litAt = game.time;
    game.flags[o.flag] = 1;
    const n = game.objects.filter((q) => q.type === "post" && q.flag && q.activated).length;
    game.sfx("kindleS", o.x, o.y, o.z, n);
    p.health = p.maxHealth;
    p.stamina = p.maxStamina;
    p.drown = 0;
    game.vib(18);
    for (const x of o.skull ? [-0.84, 0.84] : [0.4])
      burstParticles(o.x + x, o.y - (o.skull ? 1.4 : 0), o.z + 1.8, 22, [16761694, 16773823, 15501874], {
        speed: 2.4,
        upSpeed: 3,
        life: 0.9,
        gravity: -0.05,
        glow: 1,
        floor: 0
      });
    addRing(o.x, o.y + 0.1, o.z + 0.05, 4.5, 16761694, 0.6, 3);
    for (let i = 0; i < 12; i++)
      game.addParticle(
        p.x + Math.cos(i * 0.52) * 0.5,
        p.y + Math.sin(i * 0.52) * 0.35,
        p.z + 0.1,
        0,
        0,
        1.4 + i % 3 * 0.5,
        0.8,
        1,
        16767120,
        { gravity: -0.02, glow: 1, floor: 0 }
      );
    if (!game.seen.post) {
      game.seen.post = 1;
      game.say("道の明かりを灯すと 体力が全部戻る\n一つにつき 一度だけ", 5);
    } else game.say("道の明かり " + n + " / " + game.level.postCount, 1.8);
  };
  var useMimic = (o, p) => {
    const f = game.foes.find((q) => q.id === "golem" && !q.dead);
    if (!f) return;
    p.mask = 0;
    p.set("rest");
    p.dir = Math.atan2(f.y - p.y, f.x - p.x);
    p.velocityX = p.velocityY = 0;
    game.sfx("rest", p.x, p.y, p.z);
    playSequence(
      0.72,
      (t) => {
        if (t > 0.4 && !o.eye) {
          o.eye = 1;
          f.eye = 1;
          game.sfx("golemUp", f.x, f.y, f.z);
          shakeScreen(2, 0.4);
        }
      },
      () => {
        o.eye = 0;
        f.eye = 0;
        if (p.dead) return;
        p.set("idle");
        f.bite();
      },
      { free: 1 }
    );
    return;
  };
  var usePost = (o, p) => {
    if (o.activated) return;
    p.set("light");
    p.dir = Math.atan2(o.y - p.y, o.x - p.x);
    playSequence(
      0.8,
      (t) => {
        if (t > 0.36 && !o.activated) kindle(o, p);
      },
      () => {
        p.set("idle");
        saveGame();
      }
    );
    return;
  };
  var useLamp = (o, p) => {
    if (!game.lampLit) {
      game.lampLit = 1;
      game.lampTime = 0;
      game.sfx("kindle", o.x, o.y, o.z);
      burstParticles(o.x, o.y + 0.1, 2, 40, [16761694, 16773823, 15501874], {
        speed: 4,
        upSpeed: 6,
        life: 1,
        gravity: -0.05,
        glow: 1,
        floor: 0
      });
      addRing(o.x, o.y, 0.1, 8, 16761694, 0.7, 4);
      shakeScreen(2, 0.3);
      restAtLamp();
      playSequence(
        1.5,
        () => {
          p.dir = Math.atan2(o.y - p.y, o.x - p.x);
        },
        () => {
          game.panTower = 1;
        }
      );
      return;
    }
    p.set("rest");
    p.dir = Math.atan2(o.y - p.y, o.x - p.x);
    restAtLamp();
    game.sfx("rest", o.x, o.y, o.z);
    game.openRest();
    return;
  };
  var stepPost = (o) => {
    if (o.auto && !o.activated && game.grooves[o.auto] > 0.55) {
      o.activated = 1;
      o.litAt = game.time;
      game.sfx("kindleS", o.x, o.y, o.z, (game.stats.cuts || 1) - 1);
      burstParticles(o.x, o.y, o.z + 1.1, 14, [16761694, 16773823], {
        speed: 2,
        upSpeed: 2,
        life: 0.8,
        gravity: -0.05,
        glow: 1,
        floor: 0
      });
    }
  };

  // src/rules/objects/gates.ts
  var openShortcut = (k) => {
    game.flags[k] = 1;
    if (game.grooves[k] === void 0) {
      game.grooves[k] = 0;
      game.sfx("groove", game.level.lamp.x, game.level.lamp.y, 0);
    }
    game.sfx("shortcut", game.player.x, game.player.y, game.player.z);
    game.stats.cuts = ["s1", "s2", "s3", "s4", "s5"].filter((q) => game.flags[q]).length;
    saveGame();
  };
  var useDoor = (o, p) => {
    if (p.y > o.y + 0.5) {
      game.sfx("locked", p.x, p.y, p.z);
      game.say("向こう側から かんぬきが掛かっている", 3, [p.x, p.y]);
      return;
    }
    game.flags[o.flag] = 1;
    o.activated = 1;
    game.sfx("bolt", o.minX + 1, o.y, o.bottomZ);
    const out2 = PLACES.doors[o.id];
    playSequence(
      out2 ? 3.2 : 1.1,
      (t) => {
        o.progress = smoothstep(0.25, 1, t);
        if (o.progress > 0.5 && !o.span.ghost) {
          o.span.ghost = 1;
          setPathBlocked(o, 0);
          if (out2) {
            markTerrainChanged([o.minX + 1, o.y + 1]);
          }
        }
        if (out2) game.cameraTarget = t > 0.5 && t < 2.5 ? out2 : null;
      },
      () => {
        o.progress = 1;
        game.cameraTarget = null;
        saveGame();
      }
    );
    return;
  };
  var openGreatGate = () => {
    game.flags.s3 = 1;
    const gt = game.objectById.great, sl = game.objectById.s4;
    gt.activated = 1;
    let rum = 0;
    game.cameraTarget = PLACES.greatGate.look;
    playSequence(
      6.2,
      (t, dt) => {
        if (t > 4) game.cameraTarget = { ...PLACES.greatGate.slab, z: sl.z };
        gt.progress = smoothstep(0.7, 3.6, t);
        rum -= dt;
        if (t > 0.6 && t < 3.7 && rum < 0) {
          rum = 0.1;
          shakeScreen(2.2, 0.16);
          burstParticles(
            PLACES.greatGate.dust[0] + random() * PLACES.greatGate.dust[2],
            PLACES.greatGate.dust[1],
            random() * 5,
            2,
            [9209764, 7038598],
            { speed: 1, upSpeed: 0.5, life: 0.8 }
          );
        }
        if (t > 0.6 && !gt.soundPlayed) {
          gt.soundPlayed = 1;
          game.sfx("gate", ...PLACES.greatGate.sound);
        }
        if (gt.progress > 0.55) gt.span.ghost = 1;
        if (!sl.active) {
          sl.z = lerp(sl.stops[0], sl.stops[1], smoothstep(0.8, 9, t));
          sl.span.bottom = sl.z - 0.3;
          sl.span.top = sl.z;
        }
        if (gt.progress > 0.5 && !game.flags.gateOpen) {
          game.flags.gateOpen = 1;
          markTerrainChanged(PLACES.greatGate.open);
        }
      },
      () => {
        gt.progress = 1;
        gt.span.ghost = 1;
        setPathBlocked(gt, 0);
        game.cameraTarget = null;
        if (!sl.active) sl.rising = 1;
        openShortcut("s3");
      }
    );
  };
  var drainPool = () => {
    const lid = game.objectById.pool, w = game.water, z0 = w.z[3];
    game.cameraTarget = PLACES.pool.look;
    playSequence(
      5,
      (t) => {
        w.z[3] = lerp(z0, 1.5, smoothstep(0.5, 2, t));
        if (t > 2) w.filled[3] = w.filled[1] = 0;
        game.gush = smoothstep(0.42, 0.62, t) * (1 - smoothstep(1.7, 2.7, t));
        if (t > 0.4 && !lid.wet) {
          lid.wet = 1;
          game.sfx("gush", ...PLACES.pool.gushSound);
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
                random() < 0.4 ? 15925247 : 9425110,
                { gravity: 0.9, floor: 0 }
              );
          if (game.frame % 3 === 0)
            burstParticles(
              PLACES.pool.splash[0] + random() * 3.2,
              PLACES.pool.splash[1] + random() * 2.4,
              PLACES.pool.splash[2],
              1,
              12180680,
              {
                speed: 1.8,
                upSpeed: 1.2,
                life: 0.45
              }
            );
        }
        lid.progress = smoothstep(2.1, 4, t);
        if (t > 2.1 && !lid.soundPlayed) {
          lid.soundPlayed = 1;
          game.sfx("lid", ...PLACES.pool.sound);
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
        openShortcut("s5");
      }
    );
  };
  var openBars = (o) => {
    const t = game.objects.find((q) => q.type === "gate" && q.flag === o.flag);
    game.flags[o.flag] = 1;
    if (t) {
      t.activated = 1;
      game.sfx("bars", t.minX, t.y, t.bottomZ);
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
        }
      );
    }
  };
  var openWell = (o) => {
    game.sfx("chain", o.x, o.y, o.z);
    game.cameraTarget = PLACES.well.look;
    const lid = game.objectById.welllid;
    playSequence(
      3.4,
      (t) => {
        lid.progress = smoothstep(0.7, 2.2, t);
        if (t > 0.7 && !lid.soundPlayed) {
          lid.soundPlayed = 1;
          game.sfx("lid", ...PLACES.well.sound);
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
      }
    );
  };
  var useLever = (o) => {
    if (o.activated) return;
    o.activated = 1;
    o.swing = 0;
    game.sfx("lever", o.x, o.y, o.z);
    shakeScreen(1.5, 0.15);
    if (o.flag === "s3") {
      openGreatGate();
    } else if (o.flag === "s2") {
      openWell(o);
    } else if (o.flag === "s5") {
      drainPool();
    } else if (o.flag === "s4") {
      game.flags.s4 = 1;
      game.objectById.s4.active = 1;
      game.sfx("chain", o.x, o.y, o.z);
      game.say("昇降機が動くようになった");
      saveGame();
    } else {
      openBars(o);
    }
    return;
  };
  var useValve = (o, p) => {
    const [rx, ry, rw, rd] = PLACES.cistern.ripples;
    if (o.activated) return;
    if (!p.has.handle) {
      game.sfx("locked", p.x, p.y, p.z);
      game.say("取っ手がなくて 回せない\n橋番が 持っていったはずだ", 4.5);
      return;
    }
    o.activated = 1;
    game.sfx("valve", o.x, o.y, o.z);
    game.cameraTarget = PLACES.cistern.look;
    const z0 = game.water.z[2];
    playSequence(
      6.2,
      (t, dt) => {
        o.turn = (o.turn || 0) + dt * (t < 1.6 ? 5 : 0);
        const q = smoothstep(1.2, 5.8, t);
        game.water.z[2] = lerp(z0, -15.4, q);
        if (t > 1.2 && !o.soundPlayed) {
          o.soundPlayed = 1;
          game.sfx("drain", ...PLACES.cistern.sound);
        }
        if (t > 1.2 && game.frame % 7 === 0) shakeScreen(1.4, 0.14);
        if (game.frame % 3 === 0)
          burstParticles(rx + random() * rw, ry + random() * rd, game.water.z[2], 1, 12180680, {
            speed: 1.5,
            upSpeed: 2.5,
            life: 0.5
          });
      },
      () => {
        game.water.filled[2] = 0;
        game.cameraTarget = null;
        game.flags.drain = 1;
        for (const d of game.level.enemies) if (d.after === "drain") game.foes.push(makeFoe(d));
        saveGame();
        dryFall();
      }
    );
    return;
  };
  var dryFall = () => {
    game.flags.fallLook = 1;
    markTerrainChanged(PLACES.greatFall.open);
    playSequence(
      4.2,
      (t) => {
        game.cameraTarget = t < 3.3 ? PLACES.greatFall.look : null;
        game.fallFlow = 1 - smoothstep(1, 2.3, t);
      },
      () => {
        game.fallFlow = 0;
        delete game.flags.fallLook;
        markTerrainChanged();
        game.cameraTarget = null;
      }
    );
  };

  // src/rules/objects/ladders.ts
  var unstop = (o) => {
    for (const q of o.stop) {
      q.dead = 1;
      for (const n of q.free) n.blocked = 0;
    }
  };
  var ladOk = (l) => l.type === "ladder" && !l.rolled;
  var findLadderTop = (p) => {
    for (const l of game.objects)
      if (ladOk(l) && l.hole && Math.abs(p.z - l.topZ) < 0.5 && p.x > l.x - 0.5 && p.x < l.x + 1.5 && p.y > l.y - 0.6 && p.y < l.y + l.hole + 0.5)
        return l;
    for (const l of game.objects)
      if (ladOk(l) && Math.abs(p.x - l.x - 0.5) < 0.75 && Math.abs(p.y - (l.y - 0.3)) < 0.8 && Math.abs(p.z - l.topZ) < 0.5)
        return l;
    return null;
  };
  var pullToLadder = (p, I) => {
    if (Math.sin(I.angle) > -0.6) return null;
    for (const l of game.objects) {
      if (!ladOk(l) || Math.abs(p.z - l.bottomZ) > 0.6) continue;
      const dx = l.x + 0.5 - p.x, dy = p.y - l.y;
      if (dy > -0.3 && dy < 2 && Math.abs(dx) < 1.15 && Math.cos(I.angle) * dx > -0.35) return [dx, dy];
    }
    return null;
  };
  var findLadderFoot = (p, I) => {
    if (Math.sin(I.angle) > -0.45) return null;
    for (const l of game.objects)
      if (ladOk(l) && Math.abs(p.x - l.x - 0.5) < 0.7 && Math.abs(p.y - (l.y + 0.3)) < 0.6 && Math.abs(p.z - l.bottomZ) < 0.6)
        return l;
    return null;
  };
  var useLadder = (o, p) => {
    p.set("kick");
    p.dir = Math.PI / 2;
    p.x = lerp(p.x, o.x + 0.5, 0.8);
    o.anim = 0;
    o.rolled = 2;
    unstop(o);
    game.sfx("kick", o.x, o.y, o.topZ);
    runAfter(0.22, () => {
      game.sfx("ladder", o.x, o.y, o.bottomZ);
      shakeScreen(3, 0.3);
    });
    game.cameraTarget = PLACES.firstLadder.look;
    playSequence(
      3.4,
      (t) => {
        o.progress = clamp01((t - 0.22) / 0.5);
        if (t > 0.74 && !o.hit) {
          o.hit = 1;
          burstParticles(o.x + 0.5, o.y + 0.4, o.bottomZ, 14, [10130096, 12228740], { speed: 3, upSpeed: 2, life: 0.5 });
          openShortcut("s1");
        }
      },
      () => {
        o.rolled = 0;
        o.progress = 1;
        game.cameraTarget = null;
      }
    );
    return;
  };

  // src/rules/objects/lifts.ts
  var moveLift = (o, to) => {
    if (o.moving) return;
    const s = o.stops;
    o.targetZ = to ?? (Math.abs(o.z - s[0]) < 0.5 ? s[1] : s[0]);
    if (Math.abs(o.targetZ - o.z) < 0.1) return;
    o.moving = 1;
    o.speed = 0;
    game.sfx(o.id === "well" ? "winch" : "liftGo", o.minX + 1.5, o.minY + 1.5, o.z);
  };
  var liftSags = (p, o) => {
    if (o.id === "s4" && !game.flags.s3 && !game.flags.s4) {
      const on = !p.air && Math.abs(p.z - o.z) < 0.3 && p.x > o.minX && p.x < o.maxX + 1 && p.y > o.minY && p.y < o.maxY + 1;
      if (on && !o.wasOccupied) {
        game.sfx("chain", o.minX + 1.5, o.minY, 1);
        shakeScreen(1.6, 0.14);
        for (const x of [o.minX + 0.3, o.maxX + 0.7])
          burstParticles(x, o.minY + 0.2, 3.5, 5, [9209764, 7038598], { speed: 0.6, upSpeed: 0.2, life: 0.7 });
      }
      o.wasOccupied = on;
    }
  };
  var liftMoves = (p, o, dt) => {
    if (o.moving && o.targetZ !== void 0) {
      const to = o.targetZ, d = Math.abs(to - o.z);
      const near2 = Math.abs(p.z - o.z) < 0.5 && p.x > o.minX && p.x < o.maxX + 1 && p.y > o.minY && p.y < o.maxY + 1, vm = near2 ? o.id === "well" ? 3.6 : 4.2 : 8.5;
      const under = to < o.z && p.x > o.minX - 0.3 && p.x < o.maxX + 1.3 && p.y > o.minY - 0.3 && p.y < o.maxY + 1.3 && p.z < o.z - 0.35 && p.z > o.z - 2.6;
      o.speed = under ? 0 : Math.min(o.speed + dt * (near2 ? 2.6 : 12), vm, 0.35 + d * 2.2);
      o.z = approach(o.z, to, o.speed * dt);
      o.span.bottom = o.z - 0.3;
      o.span.top = o.z;
      o.ratchetTime = (o.ratchetTime || 0) - dt;
      if (o.ratchetTime < 0) {
        o.ratchetTime = 0.34 / Math.max(0.4, o.speed / vm);
        game.sfx("ratchet", o.minX + 1.5, o.minY + 1.5, o.z);
      }
      const on = Math.abs(p.z - o.z) < 0.5 && p.x > o.minX && p.x < o.maxX + 1 && p.y > o.minY && p.y < o.maxY + 1;
      if (o.id === "well" && !on && game.slice && !game.sliceUp) game.slice = null;
      if (o.id === "well" && on) {
        game.slice = { z: o.z, rising: to > o.z };
        if (!game.flags.s2 && o.z > -1.2) {
          openShortcut("s2");
        }
      }
      if (o.id === "s4" && on && !game.grooves.s4 && o.z < 3) openShortcut("s4");
      if (o.z === to) {
        o.moving = 0;
        if (near2) shakeScreen(2.6, 0.22);
        game.sfx("liftStop", o.minX + 1.5, o.minY + 1.5, o.z);
        if (game.slice) {
          if (o.targetZ < -1) game.slice = null;
          else game.sliceUp = 1;
        }
      }
    }
  };
  var liftComesToYou = (p, o, dt) => {
    if (o.active && !o.moving && !p.dead) {
      const cx = (o.minX + o.maxX + 1) / 2, cy = (o.minY + o.maxY + 1) / 2;
      const st = o.stops.find((s) => Math.abs(p.z - s) < 0.8);
      if (st !== void 0 && Math.abs(st - o.z) > 1 && Math.hypot(p.x - cx, p.y - cy) < 17) {
        o.callTime = (o.callTime || 0) + dt;
        if (o.callTime > 0.3) {
          o.callTime = 0;
          moveLift(o, st);
        }
      } else o.callTime = 0;
    }
  };
  var stepLift = (o, p, dt) => {
    liftSags(p, o);
    if (o.rising) {
      o.z = approach(o.z, o.stops[1], dt * lerp(2, 5, clamp01(o.z / 6)));
      o.span.bottom = o.z - 0.3;
      o.span.top = o.z;
      if (o.z >= o.stops[1]) o.rising = 0;
    }
    liftMoves(p, o, dt);
    liftComesToYou(p, o, dt);
  };
  var stepSlice = (p, dt) => {
    if (p.action === "climb" && p.ladder && p.ladder.slice && p.z > PLACES.longLadder.startZ && p.z < PLACES.longLadder.endZ)
      game.slice = { z: p.z, onLadder: 1 };
    else if (game.slice && game.slice.onLadder) game.slice = null;
    if (game.sliceUp && game.slice) {
      game.slice.z += dt * lerp(4, 16, clamp01(game.slice.z / 14));
      if (game.slice.z > PLACES.aboveAll) {
        game.slice = null;
        game.sliceUp = 0;
      }
    } else if (game.slice && !game.slice.onLadder && !game.objectById.well.moving) {
      if (game.objectById.well.z < -1) game.slice = null;
      else game.sliceUp = 1;
    }
    for (const k of Object.keys(game.grooves)) {
      const v = game.grooves[k];
      if (v < 1) game.grooves[k] = Math.min(1, v + dt * 0.55);
    }
  };

  // src/rules/projectiles.ts
  var deflectShot = (s, p, home) => {
    if (s.kind === "arrow") {
      const f = s.attacker && !s.attacker.dead ? s.attacker : null;
      const a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir;
      const V = 21;
      s.velocityX = Math.cos(a) * V;
      s.velocityY = Math.sin(a) * V;
      const d = f ? Math.hypot(f.x - s.x, f.y - s.y) : 8;
      s.velocityZ = f ? (f.z + 0.8 - s.z) / Math.max(0.5, d) * V : 0;
      s.mine = 1;
      s.reflected = 1;
      s.damage = 34;
      s.life = 1.6;
    } else if (s.kind === "pot") {
      const f = home && s.attacker && !s.attacker.dead ? s.attacker : null, a = f ? Math.atan2(f.y - s.y, f.x - s.x) : p.dir, d = f ? clamp(Math.hypot(f.x - s.x, f.y - s.y), 2, 10) : 5;
      const T = f ? 0.35 + d * 0.05 : 0.55;
      s.velocityX = Math.cos(a) * d / T;
      s.velocityY = Math.sin(a) * d / T;
      s.velocityZ = 15 * T;
      s.mine = 1;
      s.reflected = 1;
      s.targetX = s.x + s.velocityX * T;
      s.targetY = s.y + s.velocityY * T;
      s.age = 0;
      s.flightTime = T * 2.2;
    } else return;
    freezeTime(0.05);
    shakeScreen(2.4, 0.15);
    game.sfx("parry", s.x, s.y, s.z);
    addEffect({ kind: "star", x: s.x, y: s.y, z: s.z, color: 16777215, radius: 9, life: 0.16 });
    burstParticles(s.x, s.y, s.z, 12, [16777215, 7336172], { speed: 7, upSpeed: 2, life: 0.3, glow: 1 });
    game.stats.parry = (game.stats.parry || 0) + 1;
  };
  var explode = (x, y, z, r, dmg, o = {}) => {
    addEffect({ kind: "boom", x, y, z: z + 0.3, radius: r, life: 0.34 });
    addRing(x, y, z + 0.06, r * 1.25, o.mine ? 16761694 : 16738972, 0.3, 4);
    shakeScreen(4, 0.28);
    game.sfx("boom", x, y, z);
    burstParticles(x, y, z + 0.2, 26, o.mine ? [16761694, 15501874, 16773823] : [16738972, 14689646, 16761694], {
      speed: 7,
      upSpeed: 5,
      life: 0.55,
      glow: 1
    });
    burstParticles(x, y, z + 0.3, 10, [4864604, 2760768], {
      speed: 2,
      upSpeed: 3,
      life: 1,
      gravity: -0.05,
      size: 3,
      floor: 0
    });
    const p = game.player;
    if (!o.mine || o.self) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < r + p.radius && Math.abs(p.z - z) < 1.5 && game.geometry.hasLineOfSight(x, y, z + 0.7, p.x, p.y, p.z + 0.7))
        p.hurt(dmg, Math.atan2(p.y - y, p.x - x), { push: 7, attacker: o.attacker });
    }
    for (const f of game.foes) {
      if (f.dead || f.hidden) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < r + f.radius && Math.abs(f.z - z) < 1.6 && (o.mine || o.all))
        f.hurt(dmg * (o.mine ? 1.6 : 1.2), Math.atan2(f.y - y, f.x - x), {
          push: 8,
          heavy: 1,
          big: 1,
          kind: "boom",
          source: null
        });
    }
    breakPropsAround(x, y, z, r);
    if (o.fire !== 0) game.fires.push({ x, y, z, radius: r * 0.72, age: 0, life: o.fire ?? 2.4, mine: o.mine });
    breakWallsAround(x, y, z, r);
  };
  var shotMeetsPlayer = (s) => {
    const p = game.player;
    if (Math.hypot(p.x - s.x, p.y - s.y) < p.radius + s.radius + 0.08 && s.z > p.z - 0.1 && s.z < p.z + p.height + 0.2 && s.kind !== "pot") {
      if (p.has.mirror && p.action === "dash" && p.actionTime < PLAYER_CONFIG.turn && !p.dead) {
        p.hurt(s.damage, Math.atan2(s.velocityY, s.velocityX), { attacker: s.attacker });
        deflectShot(s, p, 1);
        return true;
      }
      if (p.hurt(s.damage, Math.atan2(s.velocityY, s.velocityX), { push: s.push ?? 5, attacker: s.attacker }))
        s.done = 1;
    }
    return false;
  };
  var shotMeetsFoes = (s) => {
    for (const f of game.foes) {
      if (f.dead || f.hidden || s.kind === "pot") continue;
      const b = partOf(f, s);
      if (Math.hypot(b.x - s.x, b.y - s.y) < b.radius + s.radius + 0.12 && s.z > f.z - 0.3 && s.z < f.z + f.height + 0.35) {
        const r = f.hurt(b === f ? s.damage : s.damage * PLAYER_CONFIG.soft, Math.atan2(s.velocityY, s.velocityX), {
          push: 3,
          kind: s.reflected ? "reflect" : "shot",
          heavy: s.reflected,
          source: game.player
        });
        if (r) {
          freezeTime(0.02);
          shakeScreen(1.2, 0.1);
        }
        s.done = 1;
        break;
      }
    }
  };
  var moveShot = (s, n, dt) => {
    const d = dt / n;
    if (s.kind === "pot") s.velocityZ -= 30 * d;
    s.x += s.velocityX * d;
    s.y += s.velocityY * d;
    s.z += s.velocityZ * d;
    if (s.kind === "pot" && !s.mine && game.player.has.mirror && game.player.action === "dash" && game.player.actionTime < PLAYER_CONFIG.turn && Math.hypot(game.player.x - s.x, game.player.y - s.y) < 0.8 && s.z > game.player.z - 0.1 && s.z < game.player.z + 1.7) {
      deflectShot(s, game.player, 1);
      return;
    }
    if (s.kind === "pot") {
      const g = groundAt(s.x, s.y, s.z, 0.3);
      if (s.z <= g + 0.1 || game.geometry.isSolid(s.x, s.y, s.z, s.z + 0.1)) {
        s.done = 1;
        const gz = Math.max(g, -40);
        if (gz > -30) {
          explode(s.x, s.y, gz, 1.45, s.damage, { mine: s.mine, attacker: s.attacker });
          if (s.fire) game.fires.push({ x: s.x, y: s.y, z: gz, radius: 0.85, age: 0, life: 2.7, mine: s.mine });
        }
      }
    } else if (game.geometry.isSolid(s.x, s.y, s.z - 0.05, s.z + 0.05)) {
      s.done = 1;
      s.stuck = 1;
      game.sfx("tick", s.x, s.y, s.z);
      burstParticles(
        s.x - s.velocityX * 0.02,
        s.y - s.velocityY * 0.02,
        s.z,
        6,
        s.mine ? [16761694, 16777215] : [16738972, 9209764],
        {
          speed: 3,
          upSpeed: 1.5,
          life: 0.25,
          glow: 1
        }
      );
      if (s.mine) shotHitsObject(s);
    }
    if (s.done) return;
    if (!s.mine) {
      if (shotMeetsPlayer(s)) return;
    }
    if (s.mine) {
      if (shotHitsObject(s)) {
        s.done = 1;
        return;
      }
      shotMeetsFoes(s);
    }
  };
  var stepShots = (dt) => {
    for (const s of game.shots) {
      if (s.done) continue;
      s.age += dt;
      s.life -= dt;
      const n = 2;
      for (let i = 0; i < n && !s.done; i++) {
        moveShot(s, n, dt);
      }
      if (s.life <= 0) s.done = 1;
    }
    game.shots = game.shots.filter((s) => !s.done);
  };
  var launchFlame = (p) => {
    const c = Math.cos(p.dir), s = Math.sin(p.dir);
    game.flames.push({
      x: p.x + c * 0.7,
      y: p.y + s * 0.7,
      z: p.z,
      dir: p.dir,
      age: 0,
      life: PLAYER_CONFIG.wave.life,
      damage: PLAYER_CONFIG.wave.damage * p.attackPower,
      hit: p.hitSet
    });
    game.sfx("wave", p.x + c, p.y + s, p.z);
  };
  var stepFlames = (dt) => {
    for (const f of game.flames) {
      f.age += dt;
      const c = Math.cos(f.dir), s = Math.sin(f.dir), v = PLAYER_CONFIG.wave.speed * (1 - 0.3 * f.age / f.life) * dt / 2;
      for (let i = 0; i < 2 && f.age < f.life; i++) {
        const nx = f.x + c * v, ny = f.y + s * v, g = groundAt(nx, ny, f.z, 0.95);
        if (game.geometry.isSolid(nx, ny, Math.max(f.z, g) + 0.45, Math.max(f.z, g) + 0.9)) {
          f.age = f.life;
          burstParticles(f.x, f.y, f.z + 0.5, 12, [16761694, 15501874, 16773823], {
            speed: 4,
            upSpeed: 4,
            life: 0.4,
            glow: 1
          });
          break;
        }
        f.x = nx;
        f.y = ny;
        f.z = g > f.z ? g : Math.max(g, f.z - 5 * dt);
        for (const q of game.foes) {
          if (q.dead || q.hidden || f.hit.has(q)) continue;
          if (Math.hypot(q.x - f.x, q.y - f.y) > q.radius + 0.85 || q.z - f.z > 1.7 || f.z - q.z > q.height + 0.4 || !game.geometry.hasLineOfSight(f.x, f.y, f.z + 0.6, q.x, q.y, q.z + 0.6))
            continue;
          f.hit.add(q);
          const r = q.hurt(f.damage, f.dir, { push: 3, start: 1, kind: "wave", source: game.player });
          if (r) shakeScreen(1, 0.1);
        }
        if (igniteAt) igniteAt(f.x, f.y, f.z);
        strikeObjects({ x: f.x, y: f.y, z: f.z, dir: f.dir }, { reach: 0.75, half: 3.2 }, 1, f.hit);
      }
      for (let i = -2; i <= 2; i++) {
        const e = i * 0.3 + random(0.2) - 0.1, u = 1 - Math.abs(i) * 0.22;
        game.addParticle(
          f.x - s * e - c * Math.abs(i) * 0.12,
          f.y + c * e - s * Math.abs(i) * 0.12,
          f.z + 0.08,
          c * 4,
          s * 4,
          1.4 + random(2.4) * u,
          0.24 + 0.14 * u,
          3,
          0,
          { kind: "fire", gravity: -0.05, glow: 1, floor: 0, drag: 5 }
        );
      }
    }
    game.flames = game.flames.filter((f) => f.age < f.life);
  };
  var stepFires = (dt) => {
    for (const f of game.fires) {
      f.age += dt;
      if (game.frame % 4 === 0) {
        const a = random(TAU), r = Math.sqrt(random()) * f.radius;
        game.addParticle(
          f.x + Math.cos(a) * r,
          f.y + Math.sin(a) * r * 0.9,
          f.z + 0.1,
          0,
          0,
          1.6 + random() * 1.5,
          0.5,
          random() < 0.5 ? 2 : 1,
          random() < 0.5 ? 16761694 : f.mine ? 15501874 : 16738972,
          { gravity: -0.06, glow: 1, floor: 0 }
        );
      }
      if (!f.mine && f.age < f.life - 0.3) {
        const p = game.player;
        if (Math.hypot(p.x - f.x, p.y - f.y) < f.radius + 0.1 && Math.abs(p.z - f.z) < 0.6 && p.invincible <= 0)
          p.hurt(10, Math.atan2(p.y - f.y, p.x - f.x), { push: 4 });
      }
    }
    game.fires = game.fires.filter((f) => f.age < f.life);
  };

  // src/rules/objects/barrels.ts
  var stepRoller = (o, p, dt) => {
    const by = game.foes.find((f) => f.id === o.throwerId && !f.dead);
    if (!by || !by.alert) {
      o.cooldown = Math.max(o.cooldown, 0.8);
      return;
    }
    if (!inBox(p, PLACES.rollers[o.id])) return;
    o.cooldown -= dt;
    if (o.cooldown <= 0) {
      o.cooldown = (o.id === "roller" ? 2.2 : 1.8) + random() * 0.4;
      by.kick = 0.4;
      const a = o.dir ?? Math.PI / 2;
      game.barrels.push({
        x: o.x + (o.dir === void 0 ? (random() - 0.5) * 2.4 : 0),
        y: o.y + (o.dir === void 0 ? 0 : (random() - 0.5) * 1.4),
        z: o.z,
        velocityX: Math.cos(a) * 5,
        velocityY: Math.sin(a) * 5,
        velocityZ: 0,
        radius: 0.4,
        height: 0.9,
        burn: 1,
        angle: 0
      });
      game.sfx("barrel", o.x, o.y, o.z);
    }
  };
  var stepBarrel = (p, b, dt) => {
    if (b.dead) return;
    if (b.fuse) {
      b.fuse -= dt;
      if (b.fuse <= 0) {
        b.dead = 1;
        explode(b.x, b.y, b.z, 1.6, 26, { mine: b.mine, all: 1, fire: 1.4 });
        return;
      }
    }
    if (b.still) {
      const d = Math.hypot(p.x - b.x, p.y - b.y), m2 = b.radius + p.radius;
      if (d < m2 && Math.abs(p.z - b.z) < 0.9 && d > 0.01) {
        p.x += (p.x - b.x) / d * (m2 - d);
        p.y += (p.y - b.y) / d * (m2 - d);
      }
      return;
    }
    game.geometry.ground(b.x, b.y, b.z);
    const s = game.geometry.lastSpan;
    if (s && !b.air) {
      b.velocityX -= s.slopeX * 16 * dt;
      b.velocityY -= s.slopeY * 16 * dt;
    }
    const v0 = Math.hypot(b.velocityX, b.velocityY);
    const k = Math.exp(-0.35 * dt);
    b.velocityX *= k;
    b.velocityY *= k;
    const m = moveBody(b, dt);
    b.angle += v0 * dt * 2.4;
    b.life = (b.life || 0) + dt;
    if (b.burn && game.frame % 3 === 0)
      game.addParticle(b.x, b.y, b.z + 0.6, 0, 0, 2, 0.4, 2, random() < 0.5 ? 16761694 : b.mine ? 15501874 : 16738972, {
        gravity: -0.05,
        glow: 1,
        floor: 0
      });
    if (game.frame % 16 === 0 && v0 > 2) game.sfx("roll", b.x, b.y, b.z);
    if (m.land > 2) {
      b.fuse = 1e-3;
    }
    if (m.wall && v0 > 2.6) {
      b.fuse = 1e-3;
      return;
    }
    if (!b.mine && Math.hypot(p.x - b.x, p.y - b.y) < b.radius + p.radius + 0.05 && Math.abs(p.z - b.z) < 1 && p.invincible <= 0 && !p.dead) {
      b.fuse = 1e-3;
      return;
    }
    for (const f of game.foes)
      if (!f.dead && !f.fly && f.id !== "kicker" && f.id !== "kicker2" && (b.mine || b.life > 0.8) && Math.hypot(f.x - b.x, f.y - b.y) < b.radius + f.radius && Math.abs(f.z - b.z) < 1) {
        b.fuse = 1e-3;
        b.mine = b.mine || 0;
        break;
      }
    if (v0 < 0.8 && b.life > 1.2 && !b.fuse) b.fuse = 0.6;
    if (b.life > 9 || b.z < PLACES.bottom - 8) b.dead = 1;
  };

  // src/rules/objects/object_kinds.ts
  var useCat = (o, p) => {
    p.set("light");
    p.dir = Math.atan2(o.y - p.y, o.x - p.x);
    o.pet = game.time;
    playSequence(
      1.1,
      (t) => {
        if (t > 0.3 && !o.purr) {
          o.purr = 1;
          game.sfx("cat", o.x, o.y, o.z);
          game.vib(12);
        }
      },
      () => {
        p.set("idle");
        o.purr = 0;
      }
    );
    return;
  };
  var useFog = (o, p) => {
    game.sfx("fog", p.x, p.y, p.z);
    p.action = "run";
    const y0 = p.y;
    playSequence(
      1,
      (t) => {
        p.y = lerp(y0, o.y - 1.6, smoothstep(0, 1, t));
        p.x = lerp(p.x, o.minX + 1.5, 0.1);
        p.stridePhase += 0.16;
        p.action = "run";
        p.dir = -Math.PI / 2;
      },
      () => {
        p.set("idle");
        o.span.ghost = 0;
        game.bossOn = 1;
        startBossFight();
      }
    );
    return;
  };
  var kindOf = (o) => KINDS[o.type];
  var KINDS = {
    lamp: {
      setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.62, height: 3 }),
      reach: 2.6,
      label: () => game.lampLit ? "休む" : "火を灯す",
      anytime: 1,
      use: useLamp
    },
    // 灯籠のふりをした敵。本物と同じように休める
    mimic: {
      reach: 2.6,
      label: () => game.foes.some((f) => f.id === "golem" && f.state === "sit") ? "休む" : null,
      anytime: 1,
      use: useMimic
    },
    post: {
      setUp(o) {
        if (!o.skull) addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.18, height: 2 });
      },
      label: (o) => o.activated || o.auto ? null : "火を灯す",
      busy: "敵がいる間は 灯せない",
      use: usePost,
      step: stepPost
    },
    ladder: {
      at: (o) => [o.x + 0.5, o.y - 0.4, o.topZ],
      label: (o, p) => o.rolled === 1 && Math.abs(p.z - o.topZ) < 0.5 ? "梯子を蹴り下ろす" : null,
      use(o, p) {
        if (o.rolled) useLadder(o, p);
      }
    },
    gate: {
      setUp: (o) => addSpan(o, o.minX, o.y, o.maxX, o.y, o.bottomZ, o.topZ, { topTile: "plankx" }),
      restore: openWall,
      at: (o, p) => [clamp(p.x, o.minX + 0.3, o.maxX + 0.7), o.y + 0.5, o.bottomZ],
      label(o, p) {
        if (o.activated) return null;
        return o.kind === "door" && p.y < o.y + 0.5 ? "かんぬきを外す" : "調べる";
      },
      use(o, p) {
        if (o.kind === "door") {
          useDoor(o, p);
          return;
        }
        game.sfx("locked", p.x, p.y, p.z);
        game.say(o.kind === "great" ? "押しても びくともしない" : "格子の向こうに 何かある");
      }
    },
    lid: {
      setUp: (o) => addSpan(o, o.minX, o.minY, o.maxX, o.maxY, o.z - o.thickness, o.z, {
        navigable: 1,
        topTile: o.kind === "wood" ? "planky" : "slab",
        sideTile: o.kind === "wood" ? "woodf" : "brick"
      }),
      restore: openWall
    },
    lift: {
      setUp: (o) => addSpan(o, o.minX, o.minY, o.maxX, o.maxY, o.z - 0.3, o.z, { topTile: "slab", lift: 1 }),
      restore(o) {
        o.active = 1;
      },
      at: (o) => [(o.minX + o.maxX + 1) / 2, (o.minY + o.maxY + 1) / 2, o.z],
      reach: 1.9,
      label(o, p) {
        const on = Math.abs(p.z - o.z) < 0.4 && p.x > o.minX + 0.2 && p.x < o.maxX + 0.8 && p.y > o.minY + 0.2 && p.y < o.maxY + 0.8;
        if (!o.active || o.moving || !on) return null;
        return Math.abs(o.z - o.stops[0]) < 1 ? "上がる" : "下りる";
      },
      use: (o) => moveLift(o),
      step: stepLift
    },
    plank: {
      setUp(o) {
        addSpan(o, o.minX, o.minY, o.maxX, o.maxY, o.z - 0.3, o.z, {
          navigable: 1,
          topTile: "planky",
          sideTile: "woodf"
        });
        o.span.ghost = 1;
        o.rail = [o.minY - 1, o.maxY + 1].map((y) => {
          const r = addSpan({}, o.minX, y, o.maxX, y, o.z - 0.3, o.z + 0.9, { topTile: "planky", sideTile: "woodf" });
          r.ghost = 1;
          return r;
        });
      },
      restore(o) {
        o.progress = 1;
        o.span.ghost = 0;
        for (const r of o.rail) r.ghost = 0;
        setPathBlocked(o, 0);
      },
      step: stepPlank
    },
    crackwall: {
      setUp: (o) => addSpan(o, o.minX, o.y, o.maxX, o.y, o.bottomZ, o.topZ, { topTile: "slab", sideTile: "brick", lift: 0 }),
      restore: openWall
    },
    // creepers are no wall to the cut-away: the opening behind them stays an opening
    vine: {
      setUp: (o) => addSpan(o, o.minX, o.y, o.maxX, o.y, o.bottomZ, o.topZ, { topTile: "slab", sideTile: "brick", lift: 1 }),
      restore: openWall
    },
    lever: {
      setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.3, height: 1 }),
      label: (o) => o.activated ? null : o.actionLabel,
      use: useLever,
      step(o, p, dt) {
        if (o.activated) o.swing = clamp01((o.swing || 0) + dt * 6);
      }
    },
    valve: {
      setUp: (o) => addSolid({ x: o.x, y: o.y, z: o.z, radius: 0.3, height: 1 }),
      restore() {
        game.water.z[2] = -15.4;
        game.water.filled[2] = 0;
      },
      label: (o) => o.activated ? null : "回す",
      use: useValve
    },
    gear: {
      setUp(o) {
        o.angle = 0;
        game.gears.push(o);
      },
      step(o, p, dt) {
        o.angle += o.spinSpeed * dt;
      }
    },
    wheel: {
      step(o, p, dt) {
        o.angle = (o.angle || 0) + o.spinSpeed * dt;
      }
    },
    barrel: {
      setUp: (o) => game.barrels.push({
        x: o.x,
        y: o.y,
        z: o.z,
        velocityX: 0,
        velocityY: 0,
        velocityZ: 0,
        radius: 0.4,
        height: 0.9,
        home: o,
        still: 1,
        angle: 0
      })
    },
    roller: {
      setUp(o) {
        o.cooldown = 1;
      },
      step: stepRoller
    },
    bell: {
      setUp(o) {
        o.cooldown = 0;
        o.swing = 0;
        if (o.fallen)
          for (const q of [-1.1, -0.2, 0.7]) addSolid({ x: o.x + q, y: o.y - 0.25, z: o.z, radius: 0.78, height: 2 });
      },
      step(o, p, dt) {
        o.cooldown = Math.max(0, o.cooldown - dt);
        o.swing *= Math.exp(-1.6 * dt);
      }
    },
    cat: { label: () => "なでる", use: useCat },
    fog: {
      setUp: (o) => addSpan(o, o.minX, o.y, o.maxX, o.y, o.z, o.z + 4),
      at: (o, p) => [clamp(p.x, o.minX + 0.3, o.maxX + 0.7), o.y + 0.7, o.z],
      label: (o, p) => !game.flags.bossDead && !game.bossOn && p.y > o.y ? "霧に入る" : null,
      anytime: 1,
      use: useFog
    },
    greatlamp: {
      setUp(o) {
        o.lit = 0;
      },
      // the great lamp is lit from every side
      at(o, p) {
        const a = Math.atan2(p.y - PLACES.greatLamp.y, p.x - o.x);
        return [o.x + Math.cos(a) * 1.8, PLACES.greatLamp.y + Math.sin(a) * 1.8, o.z];
      },
      label: () => game.flags.bossDead && !game.ended ? "大灯に火を灯す" : null,
      anytime: 1,
      use: startEnding
    }
  };

  // src/rules/exploration.ts
  var updateRegion = () => {
    const p = game.player;
    game.region = game.geometry.regionAt(p.x, p.y, p.z + 0.4);
  };
  var isFirstTime = (k) => {
    if (game.seen[k]) return 0;
    game.seen[k] = 1;
    return 1;
  };
  var zoneAt = (p, reg = game.region) => {
    const z = reg && PLACES.regionZone[reg.name];
    if (z) return z;
    const found2 = PLACES.zones.find((q) => inBox(p, q[1]));
    return found2 ? found2[0] : "plaza";
  };
  var zoneOf = (i) => zoneAt(i, game.geometry.regionAt(i.x, i.y, i.z + 0.4));
  var ZONE_NAMES = {
    plaza: "塔の下の広場",
    town: "石段の町",
    aqua: "水道橋",
    works: "水車の断崖",
    canyon: "骨の谷",
    cave: "町の底",
    grave: "灯籠の墓場",
    cist: "貯水の間",
    tower: "大灯の塔",
    roof: "塔の頂"
  };
  var watchBridgeEnd = (p) => {
    const q = game.level.split, lip = !p.dead && !game.region && !game.flags.plank && p.z > PLACES.bridge.end[2] && p.y > PLACES.bridge.end[0] && p.y < PLACES.bridge.end[1] && p.x > q.minX - 4.5 && p.x < q.maxX + 3.5;
    if (lip && !game.atBridgeEnd && game.time > game.bridgeEndTime) {
      game.sfx("part", q.minX + 2.5, ...PLACES.bridge.sound);
      game.bridgeEndTime = game.time + 20;
    }
    if (lip) game.bridgeEndTime = Math.max(game.bridgeEndTime, game.time + 6);
    game.atBridgeEnd = lip;
    if (lip && game.frame % 7 === 0) {
      const m = game.level.mushrooms.filter((m2) => m2.x > q.minX && m2.z > -5), k = m[(game.frame / 7 | 0) % m.length];
      game.addParticle(
        k.x + Math.sin(game.frame) * 1.1,
        k.y + Math.cos(game.frame * 1.7) * 0.8,
        k.z + 2.1,
        0,
        0,
        1.6 + Math.sin(game.frame * 0.3) * 0.5,
        3.6,
        1,
        [10465530, 14213375, 7636704][game.frame % 3],
        { gravity: 0, drag: 0.1, glow: 1, sway: 1.4, floor: 0 }
      );
    }
  };
  var watchZone = (p, dt) => {
    const r = p.dead && p.deathCause === "fall" ? game.region : game.geometry.regionAt(p.x, p.y, p.z + 0.4);
    if (r && !game.seen["r_" + r.name]) game.seen["r_" + r.name] = 1;
    if (r !== game.region) {
      game.region = r;
    }
    const z = zoneAt(p);
    if (z !== game.zone) {
      game.zone = z;
      game.zoneTime = 0;
    }
    game.zoneTime += dt;
    if (!game.seen[z] && game.zoneTime > 0.5 && !p.dead && (z !== "plaza" || p.x > PLACES.plazaFrom)) {
      game.seen[z] = 1;
      game.show("zone", { name: ZONE_NAMES[z], zone: z });
      game.sfx("zone", p.x, p.y, p.z);
      if (z === "plaza" && !game.lampLit) game.hubShot = 2.7;
    }
  };
  var lookOverHub = (p, dt) => {
    if (game.hubShot > 0 && !game.sequence) {
      game.hubShot -= dt;
      const v = game.view || [0, 0, 20, 12], cy = Math.max(PLACES.hub.y, p.y - p.z + 1.8 - v[3]);
      const ok = game.hubShot > 0 && !p.dead && Math.abs(p.x - PLACES.hub.x) < Math.max(v[2], PLACES.hub.near) && !game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 8);
      game.cameraTarget = ok ? { ...PLACES.hub, y: cy } : null;
      if (!ok) game.hubShot = 0;
    }
  };
  var FIRST_VIEWS = [
    // out of the basin for the first time: one look down at the boat the journey began with
    { seen: "boat", ready: () => game.flags.s5, place: PLACES.boat, len: 2.6, from: 0.5, to: 2.1 },
    // the first quiet moment on the terrace: somebody up on the tower is looking at you
    { seen: "bird", ready: () => !game.flags.bossDead, place: PLACES.bird, len: 2.9, from: 0.3, to: 2.3 }
  ];
  var showFirstViews = (p) => {
    for (const { seen: seen2, ready, place, len, from, to } of FIRST_VIEWS) {
      if (game.seen[seen2] || !ready() || game.region || game.sequence || p.air || !inBox(p, place.from)) continue;
      if (game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 9)) continue;
      game.seen[seen2] = 1;
      playSequence(
        len,
        (t) => {
          game.cameraTarget = t > from && t < to ? place.look : null;
        },
        () => {
          game.cameraTarget = null;
        },
        { free: 1 }
      );
    }
  };
  var rememberSafeSpot = (p, dt) => {
    game.safeTime += dt;
    if (game.safeTime > 0.5) {
      game.safeTime = 0;
      if (!p.dead && !p.air && (p.action === "idle" || p.action === "run") && !game.bossOn && !game.sequence && !game.lock && !(p.drown > 0)) {
        game.geometry.ground(p.x, p.y, p.z);
        const g = game.geometry.lastSpan;
        if (g && !g.dynamic && groundAt(p.x, p.y, p.z, 0.3) > p.z - 0.3 && !game.fires.some((f) => Math.hypot(f.x - p.x, f.y - p.y) < f.radius + 1))
          game.safe = { x: p.x, y: p.y, z: p.z, dir: +p.dir.toFixed(2) };
      }
      if (p.dead) game.safe = null;
      game.saveTime += 0.5;
      if (game.saveTime > 5 && !p.dead && !game.bossOn && !game.sequence) {
        game.saveTime = 0;
        saveGame();
      }
    }
  };
  var recordPath = (p, dt) => {
    game.pathTime += dt;
    if (game.pathTime > 0.6 && !p.dead) {
      game.pathTime = 0;
      const q = game.path[game.path.length - 1];
      if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) + Math.abs(q[2] - p.z) > 0.8) {
        game.path.push([+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]);
        if (game.path.length > 2600) game.path = game.path.filter((_, i) => i % 2 || i > 1300);
      }
    }
  };
  var stepExploration = (p, dt) => {
    watchBridgeEnd(p);
    watchZone(p, dt);
    lookOverHub(p, dt);
    showFirstViews(p);
    rememberSafeSpot(p, dt);
    recordPath(p, dt);
  };

  // src/rules/objects/objects.ts
  var chased = (p) => game.foes.some(
    (f) => f.alert && !f.dead && !f.hidden && !f.fly && f.state !== "return" && f.type !== "boss" && Math.abs(f.z - p.z) < 1.6 && Math.hypot(f.x - p.x, f.y - p.y) < 6.5 && stepsToPlayer(f) < 11
  );
  var updatePrompt = (p, dt) => {
    let b = null, bd = 1;
    if (!p.dead && !game.lock && !game.panTower && !p.air && p.action !== "climb" && p.action !== "rest")
      for (const o of game.objects) {
        const kind = kindOf(o);
        if (!kind.label) continue;
        const { x, y, z } = o, s = kind.at ? kind.at(o, p) : [x, y, z];
        if (Math.abs(p.z - s[2]) > 0.8) continue;
        const d = Math.hypot(p.x - s[0], p.y - s[1]) / (kind.reach || 1.75);
        if (d < bd) {
          const l = kind.label(o, p);
          if (l) {
            bd = d;
            b = { object: o, label: l, x: s[0], y: s[1], z: s[2] };
          }
        }
      }
    let txt = null;
    for (const t of game.level.texts) if (Math.abs(t.z - p.z) < 0.6 && Math.hypot(t.x - p.x, t.y - p.y) < 1.6) txt = t;
    if (txt && !b) b = { label: "読む", text: txt, x: txt.x, y: txt.y, z: txt.z };
    if (b?.object && !kindOf(b.object).anytime) b.blocked = chased(p);
    game.prompt = b;
    game.useTime -= dt;
    if (b && game.useTime > -dt && !p.busy) {
      game.useTime = -9;
      if (b.text) {
        if (b.text.know) game.seen[b.text.know] = 1;
        game.say(b.text.text, 4.5, [p.x, p.y]);
        game.sfx("read", p.x, p.y, p.z);
      } else if (b.object) {
        const kind = kindOf(b.object);
        if (b.blocked) {
          game.sfx("locked", p.x, p.y, p.z);
          game.say(kind.busy || "敵がいる間は 動かせない", 1.5);
        } else kind.use?.(b.object, p);
      }
    }
  };
  var stepObjects = (I, dt) => {
    const p = game.player;
    stepSequence(dt);
    if (!game.dead && !game.ended) game.stats.time += dt;
    if (game.lampLit) game.lampTime += dt;
    if (game.gainTime > 0) game.gainTime -= dt;
    stepExploration(p, dt);
    updatePrompt(p, dt);
    for (const o of game.objects) kindOf(o).step?.(o, p, dt);
    stepSlice(p, dt);
    for (const b of game.barrels) stepBarrel(p, b, dt);
    if (game.frame % 120 === 0) game.barrels = game.barrels.filter((b) => b.home || !b.dead);
    if (!p.dead) for (const i of game.items) stepItem(p, i);
    stepMemo(I, p, dt);
    stepLost(p, dt);
    if (game.dead) game.dead.time += dt;
  };

  // src/rules/player/death.ts
  var recordDeath = (why, by) => {
    game.stats.deaths++;
    game.deaths.push([+game.player.x.toFixed(1), +game.player.y.toFixed(1), +game.player.z.toFixed(1)]);
    game.dead = { time: 0, cause: why };
    freezeTime(0.14);
    game.slow = 0.5;
    game.sfx("die", game.player.x, game.player.y, game.player.z);
    game.vib(220);
    burstParticles(game.player.x, game.player.y, game.player.z + 0.7, 30, [16761694, 15501874, 16773823], {
      speed: 2,
      upSpeed: 4.2,
      life: 1.9,
      gravity: -0.05,
      glow: 1,
      floor: 0,
      sway: 6
    });
    const p = game.player, here = why === "hit" || why === "mask", w = here ? [p.x, p.y, p.z] : p.safe;
    if (here && p.air) {
      w[0] = p.safe[0];
      w[1] = p.safe[1];
      w[2] = p.safe[2];
    }
    if (p.sparks > 0) game.lost = { x: w[0], y: w[1], z: w[2], amount: p.sparks, age: 0 };
    p.sparks = 0;
    p.mask = 0;
    game.memory = null;
    if (by) {
      game.stats.killer = by.type;
      if (by.type === "golem") game.seen.golem = (game.seen.golem || 0) + 1;
    }
    saveGame();
  };
  var respawn = () => {
    const p = game.player, l = game.level, fell = game.dead && !["hit", "mask"].includes(game.dead.cause), sk = fell ? "lostFell" : "lost";
    p.dead = 0;
    p.drown = 0;
    p.health = p.maxHealth;
    p.stamina = p.maxStamina;
    p.drops = p.dropMax;
    p.ammo = p.ammoMax;
    p.set("idle");
    p.ladder = null;
    p.bufferedButton = null;
    game.slice = null;
    game.sliceUp = 0;
    p.invincible = 0.5;
    if (game.lampLit) p.place(l.lamp.x, l.lamp.y + 1.3, 0, Math.PI / 2);
    else p.place(l.spawn.x, l.spawn.y, l.spawn.z, l.spawn.dir);
    game.dead = null;
    spawnFoes();
    game.bossOn = 0;
    game.boss = null;
    if (!game.flags.bossDead) {
      game.objectById.fog.span.ghost = 0;
    }
    for (const o of [game.objectById.well, game.objectById.s4]) {
      if (o.id === "s4" && game.flags.s3 && !game.flags.s4) o.z = o.stops[1];
      else if (o.active) o.z = o.stops.reduce((a, b) => Math.abs(a) < Math.abs(b) ? a : b);
      o.moving = 0;
      o.rising = 0;
      o.span.bottom = o.z - 0.3;
      o.span.top = o.z;
    }
    game.lock = 0;
    game.sequence = null;
    if (game.lost && !game.seen[sk]) {
      game.seen[sk] = 1;
      game.say(fell ? "火の粉は 落ちる前に立っていた所に残っている" : "火の粉は 倒れた場所に残っている", 4.5);
    } else if (game.seen.golem >= 3 && !game.seen.golemTip) {
      game.seen.golemTip = 1;
      game.say("長押しの溜め攻撃なら\n石の体を 崩せる", 5);
    }
    saveGame();
  };

  // src/rules/player/player.ts
  var Player = class {
    x = 0;
    y = 0;
    z = 0;
    velocityX = 0;
    velocityY = 0;
    velocityZ = 0;
    radius = 0.3;
    height = 1.35;
    dir = 0;
    air = 0;
    fallStartZ = 0;
    guard = 1;
    float = 0;
    action = "idle";
    actionTime = 0;
    stridePhase = 0;
    combo = 0;
    health = 100;
    stamina = 100;
    ammo = 4;
    drops = 3;
    invincible = 0;
    staminaDelay = 0;
    edgeTime = 0;
    edge = null;
    charge = 0;
    bufferedButton = null;
    bufferTime = 0;
    scarf = [];
    hem = [0, 0];
    blink = 0;
    stepDistance = 0;
    dead = 0;
    safe = [0, 0, 0];
    safeTime = 0;
    sparks = 0;
    mudTime = 0;
    lastHit = 0;
    comboTime = 0;
    flash = 0;
    upgrades = { health: 0, stamina: 0, attack: 0 };
    dropMax = 3;
    ammoMax = 4;
    /** 拾った大事な物 */
    has = {};
    doll = 0;
    constructor() {
      for (let i = 0; i < 11; i++) this.scarf.push({ x: 0, y: 0, z: 0, velocityX: 0, velocityY: 0, velocityZ: 0 });
    }
    get maxHealth() {
      return 100 + this.upgrades.health * 12;
    }
    get maxStamina() {
      return PLAYER_CONFIG.stamina.base + this.upgrades.stamina * PLAYER_CONFIG.stamina.perUpgrade;
    }
    get attackPower() {
      return 1 + this.upgrades.attack * 0.08;
    }
    get busy() {
      return !["idle", "run", "charge"].includes(this.action);
    }
    set(act2) {
      this.action = act2;
      this.actionTime = 0;
      this.hitSet = null;
      this.fired = 0;
    }
    spend(c) {
      const S3 = PLAYER_CONFIG.stamina;
      this.stamina = Math.max(S3.floor, this.stamina - c);
      this.staminaDelay = this.calm ? S3.calmWait : this.stamina <= 0 ? S3.out : S3.wait;
    }
    place(x, y, z, d) {
      this.x = x;
      this.y = y;
      this.z = z;
      if (d !== void 0) this.dir = d;
      this.velocityX = this.velocityY = this.velocityZ = 0;
      this.air = 0;
      this.safe = [x, y, z];
      for (const s of this.scarf) {
        s.x = x;
        s.y = y;
        s.z = z + 0.8;
        s.velocityX = s.velocityY = s.velocityZ = 0;
      }
    }
    // direction an attack should take: aim device > stick > facing, then bent towards a close target
    aimDir(I, reach, cone) {
      let a = I.aim !== null ? I.aim : I.tilt > 0.3 ? I.angle : this.dir;
      let best = null, bs = 1e9;
      for (const f of game.foes) {
        if (f.dead || f.hidden) continue;
        const b = partOf(f, this), dx = b.x - this.x, dy = b.y - this.y, d = Math.hypot(dx, dy) - b.radius;
        if (d > reach || Math.abs(b.z - this.z) > 1.8) continue;
        const da = Math.abs(angleDifference(a, Math.atan2(dy, dx)));
        const c = I.aim !== null ? cone * 0.45 : cone;
        if (da > c && d > 0.5 && !(I.touch && f.alert && d < 1.9)) continue;
        const s = d + da * (I.touch && f.alert ? 0.7 : 1.6);
        if (s < bs) {
          bs = s;
          best = b;
        }
      }
      if (best) a = Math.atan2(best.y - this.y, best.x - this.x);
      return a;
    }
    buffer(k) {
      this.bufferedButton = k;
      this.bufferTime = 0.25;
    }
    squash(sx, sy, t) {
      this.squashX = sx;
      this.squashY = sy;
      this.squashTime = this.squashDuration = t;
    }
    can() {
      return this.stamina > 0;
    }
    // 回避を始められるか
    freeDash(go2) {
      return this.bufferedButton === "dash" && this.can() && !this.air && !go2.mud && this.dashCooldown <= 0;
    }
    startDash(I, go2) {
      this.bufferedButton = null;
      this.set("dash");
      this.back = I.tilt <= 0.25 && game.foes.some(
        (f) => f.alert && !f.dead && !f.hidden && Math.abs(f.z - this.z) < 1.5 && Math.hypot(f.x - this.x, f.y - this.y) < 3.4 && Math.abs(angleDifference(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1.2
      );
      this.dashDir = I.tilt > 0.25 ? I.angle : this.back ? this.dir + Math.PI : this.dir;
      if (!this.back) this.dir = this.dashDir;
      const V0 = PLAYER_CONFIG.dashSpeed * (this.back ? 0.76 : 1);
      this.velocityX = Math.cos(this.dashDir) * V0;
      this.velocityY = Math.sin(this.dashDir) * V0;
      go2.steer = 0;
      this.float = this.back ? 0 : 1;
      this.guard = this.back ? 1 : 0;
      this.squash(0.82, 1.14, 0.06);
      this.invincible = Math.max(this.invincible, PLAYER_CONFIG.dashInvincible);
      this.spend(PLAYER_CONFIG.dashCost);
      this.charge = 0;
      this.wantsAttack = 0;
      game.sfx("dash", this.x, this.y, this.z);
      burstParticles(this.x, this.y, this.z + 0.1, 7, [12169416, 9275046], {
        speed: 3,
        upSpeed: 1.4,
        life: 0.35,
        dir: this.dashDir + Math.PI,
        spread: 1.4
      });
      this.ghosts = 0;
      this.perfectDone = 0;
      game.stats.dash = (game.stats.dash || 0) + 1;
    }
    // 持久力の増減
    breathe(dt) {
      if (this.action === "charge") {
        this.stamina -= PLAYER_CONFIG.stamina.hold * dt;
        if (this.stamina <= 0) {
          this.stamina = 0;
          this.staminaDelay = PLAYER_CONFIG.stamina.out;
          this.set("idle");
          this.charge = 0;
          game.sfx("empty", this.x, this.y, this.z);
        }
      } else if (this.staminaDelay > 0) this.staminaDelay -= dt;
      else
        this.stamina = Math.min(
          this.maxStamina,
          this.stamina + (this.calm ? PLAYER_CONFIG.stamina.calm : PLAYER_CONFIG.stamina.rate) * dt
        );
    }
    // 押されたボタンを少しの間おぼえておき、動けるようになったら使う
    readButtons(I, dt) {
      if ((I.attack || I.dash) && this.stamina <= 0) {
        game.show("breath");
        game.sfx("empty", this.x, this.y, this.z);
        if (!game.seen.breath && !game.lock) {
          game.seen.breath = 1;
          game.say("持久力が切れると 剣も回避も 出せない\n離れて 息を整える", 3.6);
        }
      }
      if (I.attack) this.buffer("attack");
      if (I.dash) this.buffer("dash");
      if (I.shoot) this.buffer("shoot");
      if (I.heal) this.buffer("heal");
      if (this.bufferTime > 0 && !(this.action === "hurt" && this.bufferedButton === "dash") && !(this.action === "light" && this.bufferedButton === "heal")) {
        this.bufferTime -= dt;
        if (this.bufferTime <= 0) this.bufferedButton = null;
      }
    }
    inDash(I, go2) {
      const u = this.actionTime / PLAYER_CONFIG.dashTime;
      if (this.bufferedButton === "attack" && this.can()) {
        this.wantsAttack = 1;
        this.bufferedButton = null;
      }
      if (this.z - groundAt(this.x, this.y, this.z, 0.3) > 0.8) this.gapped = 1;
      if (u >= 1) {
        if (this.gapped && this.z - groundAt(this.x, this.y, this.z, 0.3) < 0.3) game.stats.leap = 1;
        this.gapped = 0;
        this.float = 0;
        this.velocityX *= 0.25;
        this.velocityY *= 0.25;
        if (this.wantsAttack) this.attack("thrust", I);
        else this.set(I.tilt > 0.2 ? "run" : "idle");
        this.dashEnd = 1;
        this.dashCooldown = 0.066;
        this.squash(1.14, 0.88, 0.07);
        const g = groundAt(this.x, this.y, this.z);
        if (g < this.z - 0.6) this.catchLedge();
      } else {
        const v = PLAYER_CONFIG.dashSpeed * (this.back ? 0.76 : 1) * (1 - 0.55 * u * u);
        this.velocityX = Math.cos(this.dashDir) * v;
        this.velocityY = Math.sin(this.dashDir) * v;
        this.float = this.back ? 0 : 1;
        this.guard = this.back ? 1 : 0;
        go2.steer = 0;
        if ((this.ghosts || 0) * 0.035 < this.actionTime) {
          this.ghosts = (this.ghosts || 0) + 1;
          addEffect({ kind: "ghost", x: this.x, y: this.y, z: this.z, dir: this.dir, life: 0.26 });
        }
      }
    }
    // 刃が出る瞬間
    swing(A, m) {
      if (!this.swung) {
        this.swung = 1;
        addEffect({
          kind: "slash",
          source: this,
          dir: this.dir,
          action: A,
          combo: this.combo,
          radius: m.reach,
          life: A === "heavy" ? 0.26 : 0.17,
          side: A === "attack" && this.combo === 1 ? -1 : 1,
          amber: A === "heavy" ? this.full : this.sharp > 0
        });
        if (A === "heavy" && this.full && this.has.flint) launchFlame(this);
        game.sfx(
          A === "heavy" ? "swingH" : A === "thrust" ? "thrust" : this.combo === 2 ? "swing3" : "swing",
          this.x,
          this.y,
          this.z
        );
      }
    }
    // 斬り、突き、溜め攻撃
    inBlow(I, A, go2, dt) {
      const m = this.blow, tot = m.windup + m.active + m.recovery;
      go2.steer = 0.12;
      go2.speed *= 0.5;
      const active = this.actionTime >= m.windup && this.actionTime < m.windup + m.active;
      if (this.actionTime < m.windup + m.active) {
        const v = m.lunge / (m.windup + m.active) * (game.foes.some(
          (f) => !f.dead && !f.hidden && !f.fly && Math.hypot(f.x - this.x, f.y - this.y) < f.radius + 0.7 && Math.abs(f.z - this.z) < 1.5 && Math.abs(angleDifference(this.dir, Math.atan2(f.y - this.y, f.x - this.x))) < 1
        ) ? 0.1 : 1);
        this.velocityX = Math.cos(this.dir) * v;
        this.velocityY = Math.sin(this.dir) * v;
        go2.steer = 0;
      } else {
        this.velocityX = approach(this.velocityX, 0, 40 * dt);
        this.velocityY = approach(this.velocityY, 0, 40 * dt);
      }
      if (active || this.actionTime >= m.windup && !this.swung) {
        this.swing(A, m);
        this.strike(m, A, this.hitSet);
      }
      if (this.actionTime >= m.windup + m.active && this.freeDash(go2)) this.startDash(I, go2);
      else if (this.actionTime > m.windup + m.active && I.attackHeld && A !== "heavy" && this.held > PLAYER_CONFIG.chargeAt && this.can()) {
        if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
        this.set("charge");
        this.charge = 0;
      } else if (this.actionTime > m.windup + m.active + (A === "attack" && this.combo === 2 ? 0.2 : 0.02) && this.bufferedButton === "attack" && this.can() && A !== "heavy")
        this.attack("attack", I);
      else if (this.actionTime >= tot) {
        if (this.sharp > 0 && this.hitSet && this.hitSet.size) this.sharp = 0;
        this.set(I.tilt > 0.2 ? "run" : "idle");
        this.comboTime = 0.28;
      }
    }
    inCharge(I, go2) {
      go2.speed *= 0.42;
      this.charge = Math.min(1, this.actionTime / PLAYER_CONFIG.chargeFull);
      if (this.charge >= 1 && !this.fired) {
        this.fired = 1;
        game.sfx("chargeOk", this.x, this.y, this.z);
        this.flash = 0.1;
        freezeTime(0.034);
        game.vib(12);
        addRing(this.x, this.y, this.z + 0.1, 1.7, 16761694, 0.26, 3);
      }
      if ((game.frame & 3) === 0) {
        const a = random(TAU);
        game.addParticle(
          this.x + Math.cos(a) * 1.1,
          this.y + Math.sin(a) * 1.1,
          this.z + 0.2,
          -Math.cos(a) * 4,
          -Math.sin(a) * 4,
          1.5,
          0.24,
          1,
          this.charge >= 1 ? 16761694 : 7336172,
          { gravity: 0, glow: 1, floor: 0 }
        );
      }
      if (this.freeDash(go2)) this.startDash(I, go2);
      else if (this.bufferedButton === "shoot" && this.ammo >= 1 && this.shotCooldown <= 0) {
        this.bufferedButton = null;
        this.set("shoot");
        this.shotCooldown = PLAYER_CONFIG.shotCooldown;
      } else if (this.bufferedButton === "heal" && this.drops > 0 && this.health < this.maxHealth) {
        this.bufferedButton = null;
        this.set("heal");
        game.sfx("drink", this.x, this.y, this.z);
      } else if (!I.attackHeld) {
        this.full = this.charge >= 1;
        this.attack("heavy", I);
      }
    }
    inShoot(I, go2) {
      go2.speed *= 0.55;
      if (this.actionTime < 0.13) go2.steer = 0.12;
      if (!this.fired && this.actionTime > 0.05) {
        this.fired = 1;
        this.fire(I);
      }
      if (this.actionTime > 0.1 && this.freeDash(go2)) this.startDash(I, go2);
      else if (this.actionTime > 0.2) this.set("idle");
    }
    inHeal(I, go2) {
      go2.speed *= 0.38;
      if (!this.fired && this.actionTime > PLAYER_CONFIG.healAt) {
        this.fired = 1;
        this.drops--;
        this.health = Math.min(this.maxHealth, this.health + PLAYER_CONFIG.healAmount);
        game.sfx("heal", this.x, this.y, this.z);
        burstParticles(this.x, this.y, this.z + 0.6, 16, [16761694, 16773823, 15501874], {
          speed: 1.6,
          upSpeed: 4,
          life: 0.8,
          gravity: -0.12,
          glow: 1,
          floor: 0
        });
        game.stats.heals = (game.stats.heals || 0) + 1;
        this.flash = 0.055;
        this.healTime = 0.34;
        addRing(this.x, this.y, this.z + 0.08, 2, 16761694, 0.26, 4);
        game.vib(18);
      }
      if (this.actionTime > PLAYER_CONFIG.healAt + 0.08 && this.freeDash(go2)) this.startDash(I, go2);
      else if (this.actionTime > PLAYER_CONFIG.healTime) this.set("idle");
    }
    inHurt(I, go2, dt) {
      const H = this.knockedDown ? PLAYER_CONFIG.down : PLAYER_CONFIG.flinch;
      go2.steer = 0;
      this.velocityX = approach(this.velocityX, 0, 26 * dt);
      this.velocityY = approach(this.velocityY, 0, 26 * dt);
      this.guard = !this.offEdge;
      if (this.actionTime > H.dash && this.freeDash(go2)) this.startDash(I, go2);
      else if (this.actionTime > H.time) {
        this.knockedDown = 0;
        this.set("idle");
      }
    }
    inPlunge(I, go2, dt) {
      go2.steer = 0;
      if (this.hang > 0) {
        this.hang -= dt;
        this.velocityZ = Math.max(0.2, this.velocityZ);
        if (this.hang <= 0) this.velocityZ = -24;
      }
      this.velocityX *= 0.9;
      this.velocityY *= 0.9;
      this.guard = 0;
      if (!this.air && this.actionTime > 0.02 && !this.landed) {
        this.landed = 1;
      }
      if (this.landed && this.actionTime > this.landTime + 0.26) this.set("idle");
      if (this.landed && this.freeDash(go2)) this.startDash(I, go2);
    }
    inFall(go2) {
      go2.steer = this.aimed > 0 ? 0.04 : 0.22;
      if (this.bufferedButton === "attack" && this.air) {
        const g = groundAt(this.x, this.y, this.z, 0.1);
        if (this.z - g > 1.1) {
          this.bufferedButton = null;
          this.set("plunge");
          this.velocityZ = 1.5;
          this.hang = 0.084;
          this.landed = 0;
          this.squash(0.86, 1.16, 0.1);
          game.sfx("plunge", this.x, this.y, this.z);
        }
      }
    }
    // 立っている時と走っている時
    inWalk(I, go2) {
      if (this.bufferedButton === "dash" && go2.mud && this.can()) {
        this.bufferedButton = null;
        game.sfx("mud", this.x, this.y, this.z);
        this.squash(1.18, 0.82, 0.16);
        burstParticles(this.x, this.y + 0.1, this.z + 0.05, 9, [6965842, 4862792, 9267810], {
          speed: 2.2,
          upSpeed: 2.6,
          life: 0.45,
          size: 2
        });
        if (!game.seen.mud) {
          game.seen.mud = 1;
          game.say("ぬかるみでは 回避できない", 2.4);
        }
      }
      if (this.freeDash(go2)) this.startDash(I, go2);
      else if (this.bufferedButton === "attack" && this.can()) this.attack("attack", I);
      else if (this.bufferedButton === "shoot" && this.shotCooldown <= 0) {
        this.bufferedButton = null;
        if (this.ammo >= 1) {
          this.set("shoot");
          this.shotCooldown = PLAYER_CONFIG.shotCooldown;
        } else {
          game.sfx("empty", this.x, this.y, this.z);
          if (!game.seen.ammo) {
            game.seen.ammo = 1;
            game.say("光弾は 剣を当てるたびに\n少しずつ 戻る", 3.2);
          }
        }
      } else if (this.bufferedButton === "heal") {
        this.bufferedButton = null;
        if (this.drops > 0 && this.health < this.maxHealth) {
          this.set("heal");
          game.sfx("drink", this.x, this.y, this.z);
        } else game.sfx("empty", this.x, this.y, this.z);
      }
      if (this.action === "idle" && I.tilt > 0.15) this.set("run");
      if (this.action === "run" && I.tilt <= 0.15) this.set("idle");
    }
    // スティックの向きへ速度を変え、はしごの前へ寄せる
    steer(I, go2, dt) {
      if (go2.steer > 0) {
        const tx = Math.cos(I.angle || 0) * I.tilt * go2.speed, ty = Math.sin(I.angle || 0) * I.tilt * go2.speed;
        const rate = (I.tilt > 0.1 ? PLAYER_CONFIG.acceleration : PLAYER_CONFIG.deceleration) * go2.steer * dt;
        const dx = tx - this.velocityX, dy = ty - this.velocityY, d = Math.hypot(dx, dy);
        if (d <= rate) {
          this.velocityX = tx;
          this.velocityY = ty;
        } else {
          this.velocityX += dx / d * rate;
          this.velocityY += dy / d * rate;
        }
        if (I.tilt > 0.15 && go2.steer === 1) this.dir = lerpAngle(this.dir, I.angle, 1 - Math.exp(-26 * dt));
      }
      const pull = go2.steer === 1 && I.tilt > 0.4 && !this.air && this.action === "run" ? pullToLadder(this, I) : null;
      if (pull) {
        const [dx, dy] = pull;
        this.velocityX = clamp(dx * 9, -4.4, 4.4);
        if (Math.abs(dx) > 0.6 && dy < 0.7) this.velocityY = Math.max(0, 0.1 - dy) * 6;
        else if (Math.abs(dx) > 0.3) this.velocityY *= 0.8;
      }
    }
    // きのこの上に落ちると跳ねる
    bounce(I) {
      if (this.air && this.velocityZ < -1) {
        const q = mushroomAt(this.x, this.y, this.z);
        if (q && this.z > q.z + 1.1 && this.z < q.z + 2.3) {
          const v = Math.min(10.2, -this.velocityZ * 0.8), dx = this.x - q.x, dy = this.y - q.y, d = Math.hypot(dx, dy) || 1;
          q.shakenAt = game.time;
          q.shakeStrength = 1;
          this.aimed = 0;
          this.z = q.z + 2;
          if (v > 5) {
            this.velocityZ = v;
            this.set("fall");
            this.squash(1.3, 0.7, 0.12);
            shakeScreen(2, 0.15);
            game.vib(20);
          } else {
            this.velocityZ = 3;
            this.velocityX += (I.tilt > 0.2 ? Math.cos(I.angle) : dx / d) * 3;
            this.velocityY += (I.tilt > 0.2 ? Math.sin(I.angle) : dy / d) * 3;
          }
          this.fallStartZ = this.z + this.velocityZ * this.velocityZ / (2 * GRAVITY);
          game.sfx("mush", this.x, this.y, this.z);
          burstParticles(this.x, this.y, this.z, 16, [10465530, 14213375, 7636704], {
            speed: 3.4,
            upSpeed: 3,
            life: 0.9,
            gravity: 0.1,
            glow: 1,
            sway: 2
          });
        }
      }
    }
    nudgeMush(m) {
      if (m.solid && this.action === "run" && game.level.mushrooms) {
        for (const q of game.level.mushrooms)
          if (!(q.shakenAt > game.time - 0.7) && Math.abs(q.z - this.z) < 0.5 && Math.hypot(q.x - this.x, q.y - this.y) < 0.95) {
            q.shakenAt = game.time;
            q.shakeStrength = 0.4;
            game.sfx("hop", q.x, q.y, q.z);
          }
      }
    }
    leanOnEdge(I, m, dt) {
      this.edge = null;
      if (m.edge && !this.air && I.tilt > 0.5 && (this.action === "run" || this.action === "idle")) {
        const l = Math.hypot(...m.edge) || 1, nx = m.edge[0] / l, ny = m.edge[1] / l;
        const push = Math.cos(I.angle) * nx + Math.sin(I.angle) * ny;
        if (push > 0.55 && !game.geometry.isSolid(this.x + nx * 1.05, this.y + ny * 1.05, this.z + 0.35, this.z + 1)) {
          const cap = mushroomAhead(this, nx, ny), lx = cap ? cap.x : this.x + nx * 1.05, ly = cap ? cap.y : this.y + ny * 1.05, g = cap ? cap.z + 1.95 : groundAt(lx, ly, this.z - 0.5, 0.1), wet = cap ? null : g > -90 ? deepWaterAt(lx, ly, g + 0.01) : 0, h = this.z - g, loss = cap ? 0 : wet ? this.health : fallDamage(h, lx, ly, g), dead2 = loss >= this.health, veil = isHiddenByMist(this, g), need = dead2 || veil ? 0.85 : loss ? 0.42 : 0.24;
          this.edge = {
            normalX: nx,
            normalY: ny,
            x: lx,
            y: ly,
            z: wet ?? g,
            drop: h,
            loss,
            dead: dead2,
            veil,
            wet: !!wet,
            mushroom: !!cap,
            progress: clamp01(this.edgeTime / need),
            leap: h > 0.7 && [2.45, 2.75].some(
              (q) => Math.abs(groundAt(this.x + nx * q, this.y + ny * q, this.z, 0.5) - this.z) < 0.55
            ) && !game.objects.some((l2) => l2.type === "ladder" && Math.hypot(l2.x + 0.5 - this.x, l2.y - this.y) < 2.4)
          };
          if (loss && !veil && this.edgeTime < 0.1 && this.edgeTime + dt >= 0.1) {
            burstParticles(
              this.x + nx * 0.45,
              this.y + ny * 0.45,
              this.z + 0.05,
              dead2 ? 7 : 4,
              [9209764, 7038598, 11972806],
              {
                speed: 0.9,
                upSpeed: 0.5,
                life: 0.9
              }
            );
            game.sfx("tick", this.x, this.y, this.z);
            if (dead2) game.vib(10);
          }
          this.edgeTime += dt;
          const lad = findLadderTop(this);
          if (lad) {
            this.edgeTime = 0;
            this.edge = null;
            this.startClimb(lad, 1);
          } else if (this.edgeTime > need) {
            this.edgeTime = 0;
            this.velocityX = nx * 3.7;
            this.velocityY = ny * 3.7;
            if (cap) {
              const H = h + 0.17, T = (3.2 + Math.sqrt(2 * GRAVITY * H)) / GRAVITY;
              this.velocityX = (cap.x - this.x) / T;
              this.velocityY = (cap.y - this.y) / T;
              this.aimed = T + 0.15;
              this.mushroom = cap;
            }
            this.air = 1;
            this.fallStartZ = this.z;
            this.velocityZ = 3.2;
            this.set("fall");
            game.sfx("hop", this.x, this.y, this.z);
          }
        } else this.edgeTime = 0;
      } else if (!m.edge) this.edgeTime = 0;
    }
    lookOverEdge() {
      if (this.edge || this.air || game.objectById.s4.moving || game.objectById.well.moving) this.look = null;
      else if (game.frame % 5 === 0) {
        this.look = null;
        const c = Math.cos(this.dir), s = Math.sin(this.dir);
        if ((this.action === "idle" || this.action === "run") && Math.hypot(this.velocityX, this.velocityY) < 1.6 && groundAt(this.x + c * 0.66, this.y + s * 0.66, this.z) < this.z - 0.7 && !game.geometry.isSolid(this.x + c * 0.66, this.y + s * 0.66, this.z + 0.35, this.z + 1) && !game.geometry.isSolid(this.x + c * 1.05, this.y + s * 1.05, this.z + 0.35, this.z + 1) && !findLadderTop(this)) {
          const cap = mushroomAhead(this, c, s), x = cap ? cap.x : this.x + c * 1.05, y = cap ? cap.y : this.y + s * 1.05, g = cap ? cap.z + 1.95 : groundAt(x, y, this.z - 0.5, 0.1), wet = cap ? null : g > -90 ? deepWaterAt(x, y, g + 0.01) : 0, h = this.z - g, loss = cap ? 0 : wet ? this.health : fallDamage(h, x, y, g);
          if (h > 0.7)
            this.look = {
              normalX: c,
              normalY: s,
              x,
              y,
              z: wet ?? g,
              drop: h,
              loss,
              dead: loss >= this.health,
              veil: isHiddenByMist(this, g),
              wet: !!wet,
              mushroom: !!cap,
              progress: 0
            };
        }
      }
    }
    // 水に落ちる、谷底へ落ちる
    hazards() {
      const dw = deepWaterAt(this.x, this.y, this.z);
      if (dw !== null && !this.dead) {
        burstParticles(this.x, this.y, dw, 24, [12180680, 7776424, 16777215], { speed: 4, upSpeed: 6, life: 0.7 });
        game.sfx("splash", this.x, this.y, dw);
        this.drown = 1;
        this.die("water");
      }
      if (this.z < PLACES.bottom && !this.dead) {
        this.die("fall");
      }
    }
    footsteps(go2, dt) {
      const sp = Math.hypot(this.velocityX, this.velocityY);
      if (this.action === "run") {
        this.stridePhase += sp * dt * 3.1;
        this.stepDistance += sp * dt;
        if (this.stepDistance > 1.02) {
          this.stepDistance = 0;
          game.sfx("step", this.x, this.y, this.z, surfaceUnder(this));
          if (go2.wade > 0.02) {
            burstParticles(this.x, this.y, this.z + go2.wade, 5, [12180680, 16777215], {
              speed: 1.6,
              upSpeed: 2.4,
              life: 0.35
            });
          } else if (go2.mud)
            burstParticles(this.x, this.y + 0.1, this.z + 0.05, 4, [6965842, 4862792, 9267810], {
              speed: 1.3,
              upSpeed: 2.1,
              life: 0.4,
              size: 2
            });
          else if (random() < 0.6)
            burstParticles(this.x, this.y, this.z, 2, 10130096, { speed: 0.8, upSpeed: 0.8, life: 0.3, size: 1 });
        }
      }
    }
    // 落ちた時に戻す、足もとの確かな場所
    rememberFooting(dt) {
      if (!this.air && !this.float && this.action !== "hurt") {
        this.safeTime += dt;
        const b = game.geometry.lastSpan;
        if (this.safeTime > 0.3 && !(b && b.dynamic) && !gearAt(this.x, this.y, this.z)) {
          this.safeTime = 0;
          const ok = [
            [0.6, 0],
            [-0.6, 0],
            [0, 0.6],
            [0, -0.6]
          ].every(([a, c]) => groundAt(this.x + a, this.y + c, this.z) > this.z - 0.7);
          if (ok) this.safe = [this.x, this.y, this.z];
        }
      }
    }
    // 帰りの火種を使っている間
    inHome(I, dt) {
      this.velocityX = this.velocityY = 0;
      if (game.frame % 2 === 0) {
        const a = this.actionTime * 9 + game.frame, r = 1.5 * (1 - this.actionTime / PLAYER_CONFIG.ember.time) + 0.2;
        game.addParticle(
          this.x + Math.cos(a) * r,
          this.y + Math.sin(a) * r * 0.7,
          this.z + 0.1,
          -Math.cos(a),
          -Math.sin(a),
          2.6 + this.actionTime * 2,
          0.8,
          1,
          random() < 0.5 ? 16761694 : 16773823,
          { gravity: -0.04, glow: 1, floor: 0 }
        );
      }
      if (I.tilt > 0.6 && this.actionTime < PLAYER_CONFIG.ember.time * 0.6 && this.actionTime > 0.25) {
        this.set("idle");
        return;
      }
      if (this.actionTime > PLAYER_CONFIG.ember.time) arriveHome();
      this.cloth(dt);
    }
    // 面を着けている間は体力が減っていく。何かしようとすると外れる。使える入力を返す
    wearMask(I, dt) {
      if (I.attack || I.dash || I.shoot || I.heal) {
        wearMask(0);
        this.bufferedButton = null;
        I = { ...I, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0 };
      } else if (!game.lock) {
        this.health -= PLAYER_CONFIG.mask.drain * dt;
        if (this.health <= 0) {
          this.die("mask");
          return I;
        }
        if (game.frame % 9 === 0)
          game.addParticle(
            this.x + random(0.4) - 0.2,
            this.y,
            this.z + 1.9,
            random(0.6) - 0.3,
            0,
            1.6,
            0.9,
            1,
            random() < 0.5 ? 16722542 : 16761694,
            { gravity: -0.03, glow: 1, floor: 0, sway: 3 }
          );
      }
      return I;
    }
    countDown(dt) {
      this.actionTime += dt;
      this.invincible = Math.max(0, this.invincible - dt);
      this.flash = Math.max(0, this.flash - dt);
      this.comboTime = Math.max(0, this.comboTime - dt);
      this.shotCooldown = Math.max(0, (this.shotCooldown || 0) - dt);
      if (this.sharp > 0 && !(this.action === "attack" || this.action === "thrust" || this.action === "heavy"))
        this.sharp -= dt;
      if (game.frame % 6 === 0)
        this.calm = !game.bossOn && !game.foes.some(
          (f) => f.alert && !f.dead && !f.hidden && f.state !== "return" && Math.hypot(f.x - this.x, f.y - this.y) < 14
        );
    }
    step(I, dt) {
      this.countDown(dt);
      this.breathe(dt);
      if (this.dead) {
        this.velocityX *= 0.86;
        this.velocityY *= 0.86;
        this.guard = 1;
        if (!this.drown) moveBody(this, dt);
        else this.z -= dt * 1.5;
        this.cloth(dt);
        return;
      }
      this.readButtons(I, dt);
      this.squashTime = Math.max(0, (this.squashTime || 0) - dt);
      this.dashCooldown = Math.max(0, (this.dashCooldown || 0) - dt);
      if (this.mask) {
        I = this.wearMask(I, dt);
        if (this.dead) return;
      }
      if (game.lock) {
        I = { tilt: 0, angle: 0, aim: null };
        this.bufferedButton = null;
      }
      this.held = I.attackHeld ? (this.held || 0) + dt : 0;
      const A = this.action;
      const mud = isInMud(this.x, this.y, this.z), wade = wadingDepth(this.x, this.y, this.z);
      const go2 = {
        mud,
        wade,
        steer: 1,
        speed: (this.mask ? PLAYER_CONFIG.mask.speed : PLAYER_CONFIG.run) * (mud ? 0.5 : wade > 0.1 ? 0.82 : 1)
      };
      this.float = 0;
      this.guard = 1;
      switch (A) {
        // 動けない間
        case "climb":
          this.climb(this.ladder, I, dt);
          return;
        case "rest":
          this.velocityX = this.velocityY = 0;
          this.cloth(dt);
          return;
        case "home":
          this.inHome(I, dt);
          return;
        case "light":
          this.velocityX = this.velocityY = 0;
          if (this.actionTime > 1) this.set("idle");
          this.cloth(dt);
          return;
        case "kick":
          if (this.actionTime > 0.5) this.set("idle");
          this.velocityX = this.velocityY = 0;
          this.cloth(dt);
          return;
        // 動ける間。このあと歩き、落ち、周りの物に触れる
        case "dash":
          this.inDash(I, go2);
          break;
        case "attack":
        case "thrust":
        case "heavy":
          this.inBlow(I, A, go2, dt);
          break;
        case "charge":
          this.inCharge(I, go2);
          break;
        case "shoot":
          this.inShoot(I, go2);
          break;
        case "heal":
          this.inHeal(I, go2);
          break;
        case "hurt":
          this.inHurt(I, go2, dt);
          break;
        case "plunge":
          this.inPlunge(I, go2, dt);
          break;
        case "fall":
          this.inFall(go2);
          break;
        default:
          this.inWalk(I, go2);
      }
      this.steer(I, go2, dt);
      if (this.air) this.guard = 0;
      const wasAir = this.air, m = moveBody(this, dt);
      if (this.air && !wasAir && this.action !== "plunge" && this.action !== "hurt") {
        this.set("fall");
      }
      if (this.aimed > 0) this.aimed -= dt;
      this.bounce(I);
      this.nudgeMush(m);
      if (m.land) this.land(m.land);
      this.leanOnEdge(I, m, dt);
      this.lookOverEdge();
      if (I.tilt > 0.4 && !this.air && !this.busy) {
        const lad = findLadderFoot(this, I);
        if (lad && (m.wall || this.y < lad.y + 0.5)) this.startClimb(lad, 0);
      }
      this.hazards();
      this.footsteps(go2, dt);
      this.rememberFooting(dt);
      if (this.health < this.maxHealth * 0.28) this.lowHealthTime = (this.lowHealthTime || 0) + dt;
      this.cloth(dt);
    }
    attack(kind, I) {
      if (this.hitSet && this.hitSet.size) this.sharp = 0;
      this.bufferedButton = null;
      if (kind === "attack") {
        this.combo = this.action === "attack" || this.comboTime > 0 ? (this.combo + 1) % 3 : 0;
        if (this.action === "thrust") this.combo = 1;
        this.blow = PLAYER_CONFIG.light[this.combo];
      } else if (kind === "thrust") {
        this.blow = PLAYER_CONFIG.thrust;
      } else {
        this.blow = PLAYER_CONFIG.heavy;
      }
      this.dir = this.aimDir(I, this.blow.reach + this.blow.lunge + 0.7, 1.15);
      this.set(kind);
      this.swung = 0;
      this.hitSet = /* @__PURE__ */ new Set();
      this.spend(this.blow.cost);
      this.charge = 0;
      game.stats.swings = (game.stats.swings || 0) + 1;
    }
    // 剣が届くか。b: 当たる所（ボスは頭か足）
    reaches(f, b, m, kind) {
      const dx = b.x - this.x, dy = b.y - this.y, d = Math.hypot(dx, dy);
      if (d - b.radius > m.reach || f.z - this.z > 1.9 + (f.fly || 0) || this.z - f.z > f.height + 0.3) return false;
      if (kind === "thrust") {
        const u = dx * Math.cos(this.dir) + dy * Math.sin(this.dir), v = Math.abs(-dx * Math.sin(this.dir) + dy * Math.cos(this.dir));
        if (u < -0.3 || v > 0.5 + b.radius) return false;
      } else if (d > b.radius + 0.3 && Math.abs(angleDifference(this.dir, Math.atan2(dy, dx))) > m.half + Math.atan2(b.radius, d))
        return false;
      return game.geometry.hasLineOfSight(
        this.x,
        this.y,
        this.z + 0.7,
        b.x,
        b.y,
        Math.max(f.z + 0.3, Math.min(this.z + 0.7, f.z + f.height)),
        0.25
      );
    }
    strike(m, kind, done) {
      const dmg = (kind === "heavy" ? this.full ? m.fullDamage : m.damage : m.damage) * this.attackPower * (this.sharp > 0 ? PLAYER_CONFIG.deep : 1), big = kind === "heavy" || this.sharp > 0 || kind === "attack" && this.combo === 2;
      for (const f of game.foes) {
        if (f.dead || f.hidden || done.has(f)) continue;
        const b = partOf(f, this), soft = b !== f;
        if (!this.reaches(f, b, m, kind)) continue;
        done.add(f);
        const r = f.hurt(soft ? dmg * PLAYER_CONFIG.soft : dmg, Math.atan2(b.y - this.y, b.x - this.x), {
          push: m.push,
          heavy: kind === "heavy",
          big: big || soft,
          source: this,
          kind,
          spot: soft ? b : null
        });
        if (r) {
          this.ammo = Math.min(this.ammoMax, this.ammo + (r === "block" ? 0.1 : 0.34));
          freezeTime(r === "kill" ? 0.085 : big || soft ? 0.075 : 0.042);
          shakeScreen(r === "kill" ? 2.4 : big ? 2 : 0.8, 0.16);
          pushCamera(this.dir, r === "kill" ? 5 : big ? 4 : 2);
          game.vib(big ? 26 : 14);
          if (r === "block") {
            this.velocityX -= Math.cos(this.dir) * 5;
            this.velocityY -= Math.sin(this.dir) * 5;
          }
        }
      }
      for (const s of game.shots) {
        if (s.mine || s.done || done.has(s)) continue;
        const dx = s.x - this.x, dy = s.y - this.y, d = Math.hypot(dx, dy);
        if (d > m.reach + 0.5 || Math.abs(s.z - this.z - 0.7) > 1.4) continue;
        if (Math.abs(angleDifference(this.dir, Math.atan2(dy, dx))) > m.half + 0.35) continue;
        done.add(s);
        deflectShot(s, this);
      }
      strikeObjects(this, m, big, done);
    }
    fire(I) {
      let a = I.aim !== null ? I.aim : I.tilt > 0.3 ? I.angle : this.dir, best = null, bs = 1e9, bz = 0;
      const cone = I.aim !== null ? 0.12 : 0.42;
      const cand = [
        ...game.foes.filter((f) => !f.dead && !f.hidden),
        ...shootableObjects().filter((t) => t.object.type !== "plank" || game.seen.catch)
      ];
      for (const f of cand) {
        const dx = f.x - this.x, dy = f.y - this.y, d = Math.hypot(dx, dy);
        if (d > 11) continue;
        const sa = Math.abs(angleDifference(a, Math.atan2(dy - f.z + this.z, dx))), da = I.aim !== null ? sa : Math.min(sa, Math.abs(angleDifference(a, Math.atan2(dy, dx))));
        if (da > cone + 0.35 / Math.max(d, 0.5) && !(I.aim === null && I.tilt <= 0.3 && f.alert && !f.lying)) continue;
        const zt = (f.fly ? [0] : [0.7, 1.2]).map((h) => f.z + h).find((z) => game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.6, f.x, f.y, z - 0.06));
        if (zt === void 0) continue;
        const s2 = d * 0.25 + da * 6;
        if (s2 < bs) {
          bs = s2;
          best = f;
          bz = zt;
        }
      }
      let vz = 0;
      const V = 19;
      if (best) {
        a = Math.atan2(best.y - this.y, best.x - this.x);
        const d = Math.hypot(best.y - this.y, best.x - this.x);
        vz = (bz - (this.z + 0.65)) / Math.max(0.4, d) * V;
      }
      this.dir = a;
      game.stats.shots = (game.stats.shots || 0) + 1;
      this.ammo -= 1;
      const c = Math.cos(a), s = Math.sin(a);
      game.shots.push({
        kind: "bolt",
        mine: 1,
        x: this.x + c * 0.5,
        y: this.y + s * 0.5,
        z: this.z + 0.65,
        velocityX: c * V,
        velocityY: s * V,
        velocityZ: vz,
        radius: 0.16,
        life: 0.62,
        damage: PLAYER_CONFIG.shotDamage * this.attackPower,
        age: 0
      });
      this.velocityX -= c * 3.4;
      this.velocityY -= s * 3.4;
      pushCamera(a + Math.PI, 1.5);
      game.sfx("shot", this.x, this.y, this.z);
      shakeScreen(1, 0.08);
      burstParticles(this.x + c * 0.7, this.y + s * 0.7, this.z + 0.65, 6, [16761694, 16773823], {
        speed: 4,
        upSpeed: 0.5,
        life: 0.2,
        dir: a,
        spread: 1,
        glow: 1,
        gravity: 0
      });
    }
    land(h) {
      const plunge = this.action === "plunge";
      const w = wadingDepth(this.x, this.y, this.z);
      this.fell = h;
      let dmg = fallDamage(h, this.x, this.y, this.z);
      if (plunge) {
        this.landed = 1;
        this.landTime = this.actionTime;
        let hit2 = 0;
        const R = 1.7, D = clamp(42 + 13 * h, 50, 120) * this.attackPower;
        for (const f of game.foes) {
          if (f.dead || f.hidden) continue;
          const d = Math.hypot(f.x - this.x, f.y - this.y);
          if (d - f.radius < R && Math.abs(f.z - this.z) < 2.4 && game.geometry.hasLineOfSight(this.x, this.y, this.z + 0.7, f.x, f.y, f.z + 0.7)) {
            const r = f.hurt(D, Math.atan2(f.y - this.y, f.x - this.x), {
              push: 7,
              heavy: 1,
              big: 1,
              plunge: h,
              source: this,
              kind: "plunge"
            });
            if (r) hit2 = 1;
          }
        }
        strikeObjects(this, { reach: R, half: 3.2 }, 1, /* @__PURE__ */ new Set());
        if (hit2) {
          dmg = 0;
          freezeTime(0.12);
          game.vib(50);
          pushCamera(Math.PI / 2, 5);
        } else dmg *= 0.7;
        addRing(this.x, this.y, this.z + 0.05, 1.9, 14483451, 0.28, 4);
        addEffect({ kind: "dust", x: this.x, y: this.y, z: this.z, radius: 2.1, life: 0.5 });
        addEffect({
          kind: "star",
          x: this.x,
          y: this.y,
          z: this.z + 0.3,
          color: 14483451,
          radius: hit2 ? 22 : 14,
          life: 0.15
        });
        shakeScreen(hit2 ? 6 : 3.6, 0.3);
        burstParticles(this.x, this.y, this.z + 0.1, 22, [14483451, 7336172, 9209764], {
          speed: 6,
          upSpeed: 3.4,
          life: 0.5
        });
        game.sfx("plungeHit", this.x, this.y, this.z);
      } else {
        game.sfx(h > 3.2 ? "landH" : "land", this.x, this.y, this.z, surfaceUnder(this));
        burstParticles(this.x, this.y, this.z, h > 2 ? 14 : 6, [10130096, 11972806], {
          speed: h > 2 ? 3.4 : 2,
          upSpeed: 1.2,
          life: 0.4
        });
        if (h > 2) shakeScreen(Math.min(5, h * 0.8), 0.2);
        if (w > 0.02) {
          game.sfx("splash", this.x, this.y, this.z);
          burstParticles(this.x, this.y, this.z + w, 18, [12180680, 16777215], { speed: 3, upSpeed: 5, life: 0.6 });
        }
        this.set("idle");
        this.velocityX *= 0.4;
        this.velocityY *= 0.4;
        if (h > 1.2) this.squash(1.25, 0.75, 0.1);
      }
      if (dmg > 1) {
        this.health -= Math.round(dmg);
        this.flash = 0.12;
        game.hurtFlash = clamp(dmg / 40, 0.3, 1);
        game.vib(60);
        game.stats.fall = (game.stats.fall || 0) + dmg;
        if (this.health <= 0) this.die("fall");
        else if (!plunge && dmg > 9) {
          this.set("hurt");
          this.offEdge = 0;
        }
      }
    }
    catchLedge() {
      let b = null, bd = 9;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU;
        for (const r of [0.25, 0.45, 0.62]) {
          const x = this.x + Math.cos(a) * r, y = this.y + Math.sin(a) * r, g = groundAt(x, y, this.z, 0.6);
          if (g > this.z - 0.5 && r + Math.abs(angleDifference(a, this.dashDir)) * 0.12 < bd && !game.geometry.isSolid(x, y, g + 0.5, g + 1.2)) {
            bd = r + Math.abs(angleDifference(a, this.dashDir)) * 0.12;
            b = [x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, g];
          }
        }
      }
      if (b) {
        this.x = b[0];
        this.y = b[1];
        this.z = b[2];
        this.air = 0;
        this.velocityX = this.velocityY = 0;
      }
    }
    hurt(d, dir, o = {}) {
      d *= PLAYER_CONFIG.blow * (1 + 0.3 * game.loop);
      if (this.dead || game.god || game.lock || game.grace > game.time) return false;
      if (this.invincible > 0 && !o.pierce) {
        if (this.action === "dash" && !this.perfectDone) {
          this.perfectDone = 1;
          game.stats.dodges = (game.stats.dodges || 0) + 1;
          if (this.actionTime < 0.125) {
            this.sharp = 0.9;
            this.stamina = Math.min(this.maxStamina, this.stamina + PLAYER_CONFIG.stamina.perfect);
            this.staminaDelay = 0;
            game.slow = Math.max(game.slow, 0.16);
            game.stats.perfect = (game.stats.perfect || 0) + 1;
            game.sfx("perfect", this.x, this.y, this.z);
            game.vib(20);
            addRing(this.x, this.y, this.z + 0.5, 1.5, 14483451, 0.3, 3);
            addEffect({ kind: "star", x: this.x, y: this.y, z: this.z + 0.8, color: 14483451, radius: 12, life: 0.2 });
          }
        }
        return false;
      }
      if (this.action === "climb") {
        this.leaveLadder();
        this.air = 1;
        this.fallStartZ = this.z;
      }
      this.health -= Math.round(d);
      this.lastHit = game.time;
      game.stats.taken = (game.stats.taken || 0) + d;
      game.stats.hits = (game.stats.hits || 0) + 1;
      this.flash = 0.14;
      this.charge = 0;
      this.bufferedButton = null;
      if (this.mask) wearMask(0);
      const p = o.push ?? 6;
      this.offEdge = !!o.edge;
      this.velocityX = Math.cos(dir) * p;
      this.velocityY = Math.sin(dir) * p;
      if (!this.air) {
        this.set("hurt");
        this.knockedDown = p >= PLAYER_CONFIG.down.push ? 1 : 0;
      }
      this.invincible = Math.max(
        0.55,
        this.action === "hurt" && this.knockedDown ? PLAYER_CONFIG.down.time + 0.12 : PLAYER_CONFIG.flinch.time + 0.1
      );
      this.dir = dir + Math.PI;
      game.hurtFlash = 1;
      freezeTime(0.09);
      shakeScreen(3.6, 0.26);
      pushCamera(dir, 5);
      game.vib(45);
      game.sfx("hurt", this.x, this.y, this.z);
      burstParticles(this.x, this.y, this.z + 0.8, 12, [16738972, 14689646, 16777215], {
        speed: 6,
        upSpeed: 2.5,
        life: 0.4,
        dir,
        spread: 1.8,
        glow: 1
      });
      if (this.health <= 0) this.die("hit", o.attacker);
      return true;
    }
    die(why, by) {
      if (this.dead) return;
      this.health = 0;
      this.dead = 1;
      this.deadTime = 0;
      this.deathCause = why;
      this.set("die");
      recordDeath(why, by);
    }
    startClimb(l, top) {
      this.set("climb");
      this.edge = this.look = null;
      this.edgeTime = 0;
      this.slide = 0;
      this.ladder = l;
      this.velocityX = this.velocityY = this.velocityZ = 0;
      this.air = 0;
      this.x = l.x + 0.5;
      this.y = l.y + 0.34;
      this.z = top ? l.topZ - 0.5 : l.bottomZ + 0.3;
      this.dir = -Math.PI / 2;
      game.sfx("grab", this.x, this.y, this.z);
    }
    leaveLadder() {
      this.ladder = null;
      this.set("idle");
    }
    climb(l, I, dt) {
      if (this.bufferedButton === "dash") {
        this.bufferedButton = null;
        this.slide = 1;
      }
      let v = 0;
      if (this.slide) {
        v = -11;
        if (I.tilt > 0.4 && Math.sin(I.angle) < -0.4) this.slide = 0;
      } else if (I.tilt > 0.25) v = -Math.sin(I.angle) * 4.6 * I.tilt;
      this.z += v * dt;
      this.stridePhase += Math.abs(v) * dt * 3.4;
      this.stepDistance += Math.abs(v) * dt;
      if (this.stepDistance > 0.55) {
        this.stepDistance = 0;
        game.sfx("rung", this.x, this.y, this.z);
      }
      this.x = l.x + 0.5;
      this.y = l.y + 0.34;
      this.velocityX = this.velocityY = 0;
      if (this.z >= l.topZ - 0.12) {
        this.slide = 0;
        this.y = l.y - 0.42;
        this.z = l.topZ;
        this.leaveLadder();
        this.velocityY = -2;
      } else if (this.z <= l.bottomZ + 0.04) {
        this.slide = 0;
        this.z = l.bottomZ;
        this.y = l.y + 0.5;
        this.leaveLadder();
        if (groundAt(this.x, this.y, this.z) > this.z - 0.5) game.sfx("land", this.x, this.y, this.z);
      }
      this.cloth(dt);
    }
    cloth(dt) {
      const S3 = this.scarf, fx = Math.cos(this.dir), fy = Math.sin(this.dir);
      const hx = this.x - fx * 0.12, hy = this.y - fy * 0.1, hz = this.z + (this.action === "rest" ? 0.55 : this.action === "die" ? 0.3 : 0.92);
      S3[0].x = hx;
      S3[0].y = hy;
      S3[0].z = hz;
      const seg = 0.15;
      const w = game.wind || 0.6;
      for (let i = 1; i < S3.length; i++) {
        const s = S3[i], p = S3[i - 1];
        s.velocityX += (Math.sin(game.time * 5.2 + i * 0.75) * 2.2 * w + w * 2.4) * dt * 3;
        s.velocityY += Math.cos(game.time * 4.1 + i * 0.6) * 1.5 * w * dt * 3;
        s.velocityZ -= 9 * dt;
        const k = Math.exp(-5.5 * dt);
        s.velocityX *= k;
        s.velocityY *= k;
        s.velocityZ *= k;
        let nx = s.x + s.velocityX * dt, ny = s.y + s.velocityY * dt, nz = s.z + s.velocityZ * dt;
        const dx = nx - p.x, dy = ny - p.y, dz = nz - p.z, d = Math.hypot(dx, dy, dz) || 1e-4;
        if (d > seg) {
          const q = seg / d;
          nx = p.x + dx * q;
          ny = p.y + dy * q;
          nz = p.z + dz * q;
        }
        if (nz < this.z + 0.08 && !this.air) nz = this.z + 0.08;
        if (i < 5 && Math.hypot(nx - this.x, ny - this.y) < 0.16) {
          nx -= fx * 0.03;
          ny -= fy * 0.03;
        }
        s.velocityX = (nx - s.x) / dt * 0.92;
        s.velocityY = (ny - s.y) / dt * 0.92;
        s.velocityZ = (nz - s.z) / dt * 0.92;
        s.x = nx;
        s.y = ny;
        s.z = nz;
      }
      const sp = 1 - Math.exp(-14 * dt);
      this.hem[0] = lerp(this.hem[0], clamp(-this.velocityX * 0.42, -3, 3), sp);
      this.hem[1] = lerp(this.hem[1], clamp(-this.velocityY * 0.2, -1.4, 1.4), sp);
    }
  };

  // src/rules/game.ts
  var DT = 1 / 60;
  var stepGame = (I, dt = DT) => {
    game.view = I.view || null;
    if (I.use) game.useTime = 0.2;
    game.frame++;
    game.realTime += dt;
    game.kickX = game.kickX * 0.6;
    game.kickY = game.kickY * 0.6;
    if (game.shakeTime > 0) {
      game.shakeTime -= dt;
      if (game.shakeTime <= 0) game.shake = 0;
    }
    game.hurtFlash = Math.max(0, game.hurtFlash - dt * 3.2);
    if (game.stop > 0) {
      game.stop -= dt;
      for (const k of ["attack", "dash", "shoot", "heal"]) if (I[k]) game.player.buffer(k);
      stepFx(dt * 0.25);
      return;
    }
    if (game.slow > 0) {
      game.slow -= dt;
      dt *= 0.3;
    }
    game.time += dt;
    game.telegraphs.length = 0;
    game.player.step(I, dt);
    updatePathsToPlayer(dt);
    stepFoes(dt);
    stepBossFight(dt);
    stepShots(dt);
    stepFlames(dt);
    stepFires(dt);
    stepHeads(dt);
    stepObjects(I, dt);
    stepFx(dt);
  };
  var blockUnderSolids = (geo) => {
    for (const l of game.solidsAt)
      if (l)
        for (const s of l) {
          const w = Math.ceil(s.radius - 0.6);
          for (let j = -w; j <= w; j++)
            for (let i = -w; i <= w; i++) {
              const n = geo.nodeAt(s.x + i, s.y + j, s.z, 0.7);
              if (n && Math.hypot(n.x + 0.5 - s.x, n.y + 0.5 - s.y) < s.radius + 0.22) {
                n.blocked = 1;
                if (s.prop) s.prop.node = n;
                if (s.free) s.free.push(n);
              }
            }
        }
  };
  var setUpGame = (L2, save) => {
    resetState();
    game.level = L2;
    const geo = game.geometry = L2.geometry;
    game.solidsAt = [];
    game.loop = save ? save.loop || 0 : 0;
    game.water = { z: new Float32Array(8), filled: new Float32Array(8), color: new Float32Array(24) };
    const wt = (i, z, c) => {
      game.water.z[i] = z;
      game.water.filled[i] = 1;
      game.water.color.set(c, i * 3);
    };
    wt(0, -11.78, [0.07, 0.54, 0.5]);
    wt(1, -11.79, [0.07, 0.54, 0.5]);
    wt(2, -9.75, [0.07, 0.26, 0.36]);
    wt(3, 1.94, [0.06, 0.42, 0.5]);
    for (const s of L2.solids) addSolid({ ...s });
    game.props = L2.props.map((p) => ({ ...p }));
    for (const p of game.props)
      if (p.breakable) {
        p.solid = addSolid({ x: p.x, y: p.y - 0.1, z: p.z, radius: 0.4, height: 1, prop: p });
      }
    game.objects = L2.objects.map((o) => ({ ...o }));
    for (const o of game.objects)
      if (o.type === "ladder" && o.rolled)
        o.stop = [0.05, 0.5, 0.95].map(
          (q) => addSolid({ x: o.x + q, y: o.y - 0.05, z: o.topZ, radius: 0.42, height: 0.9, free: [] })
        );
    game.objectById = {};
    game.gears = [];
    game.barrels = [];
    for (const o of game.objects) {
      if (o.id) game.objectById[o.id] = o;
      o.progress = 0;
      kindOf(o).setUp?.(o);
    }
    geo.buildNav();
    for (const o of game.objects) setPathBlocked(o, 1);
    blockUnderSolids(geo);
    game.items = L2.items.map((i) => ({ ...i }));
    game.player = new Player();
    game.player.place(L2.spawn.x, L2.spawn.y, L2.spawn.z, L2.spawn.dir);
    if (save) loadGame(save);
    spawnFoes(1);
    applyFlags();
    for (const o of [game.objectById.well, game.objectById.s4]) {
      const p = game.player;
      if (p.z < o.z && p.z > o.z - 1.8 && p.x > o.minX - 0.3 && p.x < o.maxX + 1.3 && p.y > o.minY - 0.3 && p.y < o.maxY + 1.3)
        p.place(p.x, p.y, o.z, p.dir);
    }
    if (game.loadSlain) {
      for (const k of game.loadSlain) game.slain[k] = 1;
      game.foes = game.foes.filter(
        (f) => !game.slain[game.level.enemies.indexOf(f.definition)] && (f.definition.once || Math.hypot(f.x - game.player.x, f.y - game.player.y) > 2.2)
      );
    }
  };
  var applyFlags = () => {
    const f = game.flags;
    delete f.fallLook;
    game.fallFlow = f.drain ? 0 : 1;
    if (f.dead_boss) f.bossDead = 1;
    for (const o of game.objects) {
      const on = o.flag && (f[o.flag] || o.flag === "s2" && f.s2lid);
      if (!on) continue;
      o.activated = 1;
      kindOf(o).restore?.(o);
    }
    if (f.s3) f.gateOpen = 1;
    if (f.s1) {
      game.objectById.s1.rolled = 0;
      game.objectById.s1.progress = 1;
      unstop(game.objectById.s1);
    }
    if (f.s3 && !f.s4) {
      const l = game.objectById.s4;
      l.z = l.stops[1];
      l.span.bottom = l.z - 0.3;
      l.span.top = l.z;
    }
    if (f.s4) {
      const l = game.objectById.s4;
      if (l.z > l.stops[1] / 2 && !l.keep) l.z = l.stops[1];
      l.span.bottom = l.z - 0.3;
      l.span.top = l.z;
    }
    if (f.s2 || f.s2lid) {
      const l = game.objectById.well;
      l.z = 0;
      l.span.bottom = -0.3;
      l.span.top = 0;
    }
    for (const k of ["s1", "s2", "s3", "s4", "s5"])
      if (f[k]) {
        game.grooves[k] = 1;
        game.objectById["a_" + k].activated = 1;
      }
    if (f.s5) {
      f.s5open = 1;
      game.water.filled[3] = game.water.filled[1] = 0;
    } else delete f.s5open;
    if (f.bossDead) {
      game.objectById.fog.span.ghost = 1;
      setPathBlocked(game.objectById.fog, 0);
    }
  };
  var loadGame = (save) => {
    const s = { got: [], sparks: 0, lost: null, lit: 1, ...save };
    const p = game.player;
    game.flags = { ...s.flags };
    for (const i of game.items) if (s.got.includes(i.id)) i.got = 1;
    game.ember = s.ember ?? PLAYER_CONFIG.ember.count;
    updateBelongings();
    game.loop = s.loop || 0;
    if (s.lv) p.upgrades = { health: s.lv.hp, stamina: s.lv.st, attack: s.lv.at };
    p.sparks = s.sparks;
    game.lost = s.lost && { x: s.lost.x, y: s.lost.y, z: s.lost.z, amount: s.lost.n, age: s.lost.t };
    game.lampLit = s.lit;
    game.stats = { ...game.stats, ...s.stats };
    game.path = s.path || [];
    game.deaths = s.deaths || [];
    game.seen = s.seen || {};
    p.health = p.maxHealth;
    p.stamina = p.maxStamina;
    p.drops = p.dropMax;
    p.ammo = p.ammoMax;
    if (game.lampLit) p.place(game.level.lamp.x, game.level.lamp.y + 1.3, 0, Math.PI / 2);
    const q = s.at;
    if (q && [q.x, q.y, q.z].every((v) => Math.abs(v) < 200) && q.hp > 0) {
      const ok = (x, y) => groundAt(x, y, q.z, 0.3) > q.z - 0.3, x0 = q.x, y0 = q.y;
      for (let i = 0; i < 90 && !ok(q.x, q.y); i++) {
        q.x = x0 + Math.cos(i * 0.7) * i * 0.01;
        q.y = y0 + Math.sin(i * 0.7) * i * 0.01;
      }
      const rock = groundAt(q.x, q.y, q.z, 0.3) < -60;
      if (!rock) p.place(q.x, q.y, q.z, q.dir);
      p.health = Math.min(p.maxHealth, q.hp);
      p.drops = Math.min(p.dropMax, q.drops);
      p.ammo = Math.min(p.ammoMax, q.ammo);
      game.loadSlain = q.slain;
      p.invincible = 1.2;
      game.safe = rock ? { x: p.x, y: p.y, z: p.z, dir: p.dir } : { x: q.x, y: q.y, z: q.z, dir: q.dir };
    }
  };

  // src/rules/player/level_up.ts
  var countStaminaActions = (max) => {
    const C2 = PLAYER_CONFIG, n = (f) => {
      let s = max, k = 0;
      while (s > 0 && k < 40) s -= f(k++);
      return k;
    };
    return [n((k) => C2.light[k % 3].cost), n(() => C2.dashCost)];
  };
  var levelUpCost = () => {
    const l = game.player.upgrades, n = l.health + l.stamina + l.attack;
    return Math.round((160 + n * 85 + n * n * 13) / 10) * 10;
  };
  var levelUp = (k) => {
    const c = levelUpCost(), p = game.player;
    if (p.sparks < c || p.upgrades[k] >= 12) return false;
    p.sparks -= c;
    p.upgrades[k]++;
    p.health = p.maxHealth;
    p.stamina = p.maxStamina;
    game.sfx("level", p.x, p.y, p.z);
    burstParticles(p.x, p.y, p.z + 0.6, 26, [16761694, 16773823], {
      speed: 3,
      upSpeed: 6,
      life: 0.9,
      gravity: -0.05,
      glow: 1,
      floor: 0
    });
    saveGame();
    return true;
  };

  // src/view/art/pixels.ts
  var vnoise = (x, y, s = 0, per = 0) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const w = (v2) => per ? (v2 % per + per) % per : v2;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(
      lerp(hash(w(x0), w(y0), s), hash(w(x0 + 1), w(y0), s), u),
      lerp(hash(w(x0), w(y0 + 1), s), hash(w(x0 + 1), w(y0 + 1), s), u),
      v
    );
  };
  var col = (hex, a = 255) => (a << 24 | (hex & 255) << 16 | hex & 65280 | hex >>> 16) >>> 0;
  var glow = (hex) => col(hex, 250);
  var half = (hex) => col(hex, 245);
  var mixHex = (a, b, t) => {
    const r = lerp(a >> 16 & 255, b >> 16 & 255, t), g = lerp(a >> 8 & 255, b >> 8 & 255, t), c = lerp(a & 255, b & 255, t);
    return Math.round(r) << 16 | Math.round(g) << 8 | Math.round(c);
  };
  var Pix = class {
    w;
    h;
    d;
    /** 書く位置に足す、原点のずれ */
    ox;
    oy;
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.d = new Uint32Array(w * h);
      this.ox = 0;
      this.oy = 0;
    }
    set(x, y, c) {
      x = x + this.ox | 0;
      y = y + this.oy | 0;
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    }
    get(x, y) {
      x = x + this.ox | 0;
      y = y + this.oy | 0;
      return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0;
    }
    // tint an existing pixel, keeps alpha
    mix(x, y, hex, t) {
      const c = this.get(x, y);
      if (!c) return;
      const r = lerp(c & 255, hex >> 16 & 255, t) | 0, g = lerp(c >> 8 & 255, hex >> 8 & 255, t) | 0, b = lerp(c >> 16 & 255, hex & 255, t) | 0;
      this.set(x, y, (c & 4278190080 | b << 16 | g << 8 | r) >>> 0);
    }
    rect(x, y, w, h, c) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    }
    hl(x, y, w, c) {
      for (let i = 0; i < w; i++) this.set(x + i, y, c);
    }
    vl(x, y, h, c) {
      for (let i = 0; i < h; i++) this.set(x, y + i, c);
    }
    frame(x, y, w, h, c) {
      this.hl(x, y, w, c);
      this.hl(x, y + h - 1, w, c);
      this.vl(x, y, h, c);
      this.vl(x + w - 1, y, h, c);
    }
    line(x0, y0, x1, y1, c, t = 1) {
      x0 = Math.round(x0);
      y0 = Math.round(y0);
      x1 = Math.round(x1);
      y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (let n = 0; n < 4e3; n++) {
        if (t <= 1) this.set(x0, y0, c);
        else {
          const o = t - 1 >> 1;
          this.rect(x0 - o, y0 - o, t, t, c);
        }
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e;
        if (e2 >= dy) {
          e += dy;
          x0 += sx;
        }
        if (e2 <= dx) {
          e += dx;
          y0 += sy;
        }
      }
    }
    disc(cx, cy, rx, ry, c) {
      ry = ry ?? rx;
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        const k = 1 - ((y - cy) / ry) ** 2;
        if (k < 0) continue;
        const w = rx * Math.sqrt(k);
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) this.set(x, y, c);
      }
    }
    ring(cx, cy, r, t, c, sq = 1) {
      for (let y = -r - 1; y <= r + 1; y++)
        for (let x = -r - 1; x <= r + 1; x++) {
          const d = Math.hypot(x, y / sq);
          if (d <= r + 0.3 && d > r - t + 0.3) this.set(cx + x, cy + y, c);
        }
    }
    poly(p, c) {
      let y0 = 1e9, y1 = -1e9;
      for (let i = 1; i < p.length; i += 2) {
        y0 = Math.min(y0, p[i]);
        y1 = Math.max(y1, p[i]);
      }
      for (let y = Math.floor(y0); y <= y1; y++) {
        const yy = y + 0.5, xs = [];
        for (let i = 0; i < p.length; i += 2) {
          const j = (i + 2) % p.length, ay = p[i + 1], by = p[j + 1];
          if (ay <= yy !== by <= yy) xs.push(p[i] + (yy - ay) / (by - ay) * (p[j] - p[i]));
        }
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2)
          for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c);
      }
    }
    // 1px outline around opaque pixels
    outline(c, diag = false) {
      const { w, h, d } = this, o = d.slice();
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (o[y * w + x]) continue;
          const g = (i, j) => i >= 0 && j >= 0 && i < w && j < h && o[j * w + i];
          if (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1) || diag && (g(x - 1, y - 1) || g(x + 1, y - 1) || g(x - 1, y + 1) || g(x + 1, y + 1)))
            d[y * w + x] = c;
        }
      return this;
    }
    // per pixel function: f(x,y,current) → colour | undefined
    each(f) {
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const r = f(x, y, this.d[y * this.w + x]);
          if (r !== void 0) this.d[y * this.w + x] = r;
        }
      return this;
    }
    bbox() {
      let a = this.w, b = this.h, c = -1, e = -1;
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++)
          if (this.d[y * this.w + x]) {
            a = Math.min(a, x);
            b = Math.min(b, y);
            c = Math.max(c, x);
            e = Math.max(e, y);
          }
      return [a, b, c - a + 1, e - b + 1];
    }
  };

  // src/view/art/tiles.ts
  var S2 = 128;
  var Atlas = class {
    pix;
    /** 高さの近い絵を並べる段 */
    shelf = [];
    y = 0;
    map = {};
    constructor(w, h) {
      this.pix = new Pix(w, h);
    }
    alloc(w, h) {
      let best = null;
      for (const s of this.shelf)
        if (s.h >= h && s.h <= h * 1.6 + 4 && s.x + w <= this.pix.w && (!best || s.h < best.h)) best = s;
      if (!best) {
        best = { x: 0, y: this.y, h };
        this.y += h;
        if (this.y > this.pix.h) throw new Error("atlas full");
        this.shelf.push(best);
      }
      const r = { x: best.x, y: best.y, w, h };
      best.x += w;
      return r;
    }
    add(name, src, o = {}) {
      const r = this.alloc(src.w + 1, src.h + 1);
      const p = this.pix;
      for (let j = 0; j < src.h; j++) p.d.set(src.d.subarray(j * src.w, (j + 1) * src.w), (r.y + j) * p.w + r.x);
      const e = { u: r.x, v: r.y, w: src.w, h: src.h, ax: o.ax ?? src.w / 2, ay: o.ay ?? src.h, ...o };
      this.map[name] = e;
      return e;
    }
  };
  var TPix = class extends Pix {
    // wrapping writes
    set(x, y, c) {
      x = ((x | 0) % this.w + this.w) % this.w;
      y = ((y | 0) % this.h + this.h) % this.h;
      this.d[y * this.w + x] = c;
    }
    get(x, y) {
      x = ((x | 0) % this.w + this.w) % this.w;
      y = ((y | 0) % this.h + this.h) % this.h;
      return this.d[y * this.w + x];
    }
  };
  var voro = (x, y, cell, seed, per) => {
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell), n = per / cell;
    let d1 = 1e9, d2 = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const gx = cx + i, gy = cy + j, wx = (gx % n + n) % n, wy = (gy % n + n) % n;
        const px2 = (gx + 0.15 + 0.7 * hash(wx, wy, seed)) * cell, py = (gy + 0.15 + 0.7 * hash(wx, wy, seed + 7)) * cell;
        const d = Math.hypot(px2 - x, (py - y) * 1.15);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          id = wy * 97 + wx;
          ox = px2 - x;
          oy = py - y;
        } else if (d < d2) d2 = d;
      }
    return [id, d1, d2, ox, oy];
  };
  var crack = (p, r, x, y, n, c, c2) => {
    let a = r.between(0, 6.28);
    for (let i = 0; i < n; i++) {
      p.set(x, y, c);
      if (c2) {
        const u = p.get(x, y + 1);
        if (u !== c) p.set(x, y + 1, c2);
      }
      a += r.between(-0.7, 0.7);
      x += Math.cos(a) * 1.2;
      y += Math.sin(a);
    }
  };
  var MATS = {};
  var def = (name, face, fn) => {
    MATS[name] = { name, face, fn, u: 0, v: 0 };
  };
  def("slab", 0, (p, r) => {
    const M2 = 8749198, L2 = 9538713, D = 7893891, seam = 5393762, hi = 11183537;
    for (let row = 0; row < 8; row++) {
      let x = r.integer(0, 20);
      const end = x + S2;
      while (x < end) {
        let w = r.pick([20, 24, 28, 32, 36]);
        if (end - x - w < 16) w = end - x;
        const c = r.pick([M2, M2, M2, L2, D]);
        const y = row * 16;
        p.rect(x, y, w, 16, col(c));
        p.hl(x, y, w - 1, col(mixHex(c, hi, 0.34)));
        p.vl(x, y, 15, col(mixHex(c, hi, 0.2)));
        p.hl(x, y + 15, w, col(seam));
        p.vl(x + w - 1, y, 16, col(seam));
        if (r.chance(0.4)) {
          const k = r.integer(1, 3);
          for (let i = 0; i < k; i++) for (let j = 0; j < k - i; j++) p.set(x + w - 2 - i, y + 14 - j, col(seam));
        }
        if (r.chance(0.22))
          crack(
            p,
            r,
            x + r.integer(4, w - 5),
            y + r.integer(3, 12),
            r.integer(5, 14),
            col(mixHex(c, seam, 0.75)),
            col(mixHex(c, hi, 0.25))
          );
        if (r.chance(0.12)) {
          const gx = x + (w >> 1) - 3, gy = y + 5;
          p.frame(gx, gy, 6, 6, col(mixHex(c, seam, 0.5)));
          p.set(gx + 2, gy + 2, col(mixHex(c, seam, 0.5)));
          p.set(gx + 3, gy + 3, col(mixHex(c, seam, 0.5)));
        }
        for (let i = 0; i < 3; i++)
          p.set(x + r.integer(2, w - 4), y + r.integer(2, 13), col(mixHex(c, r.chance(0.5) ? seam : hi, 0.22)));
        x += w;
      }
    }
  });
  def("street", 0, (p) => {
    const M2 = 7302012, L2 = 8157320, D = 6446704, seam = 4670295, hi = 9801887;
    p.each((x, y) => {
      const [id, d1, d2, ox, oy] = voro(x + 0.5, y + 0.5, 8, 11, S2);
      const h = hash(id, 3);
      let c = h < 0.25 ? L2 : h < 0.5 ? D : M2;
      if (d2 - d1 < 1.25) c = seam;
      else if (d2 - d1 < 2.6 && ox > 0 && oy > 0) c = mixHex(c, hi, 0.5);
      else if (d2 - d1 < 2.4 && oy < 0) c = mixHex(c, seam, 0.35);
      return col(c);
    });
  });
  def("grass", 0, (p, r) => {
    const M2 = 3112056, L2 = 3903362, D = 2583662, DD = 2120803, hi = 7653798;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 16, 5, 8) * 0.65 + vnoise(x / 8, y / 8, 9, 16) * 0.35 + (hash(x, y, 2) - 0.5) * 0.1;
      return col(n > 0.62 ? L2 : n > 0.42 ? M2 : n > 0.3 ? D : DD);
    });
    for (let i = 0; i < 210; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127), c = r.pick([hi, 5812374, 4890765]);
      p.set(x, y, col(mixHex(M2, c, 0.75)));
      p.set(x, y - 1, col(c));
      if (r.chance(0.45)) {
        p.set(x + 1, y, col(mixHex(M2, c, 0.5)));
        p.set(x + 1, y - 1, col(mixHex(M2, c, 0.7)));
        p.set(x + 1, y - 2, col(c));
      }
      p.set(x, y + 1, col(DD));
    }
    for (let i = 0; i < 14; i++) p.set(r.integer(0, 127), r.integer(0, 127), col(r.pick([15907014, 16245712, 15907014])));
  });
  def("roof", 0, (p) => {
    const M2 = 10243678, L2 = 12083816, D = 8273232, line = 5646399, hi = 14453374;
    p.each((x, y) => {
      const row = y >> 3, yy = y & 7, xx = x + (row & 1) * 4 & 7, t = hash(x + (row & 1) * 4 >> 3 & 15, row & 15, 4);
      let c = xx === 0 ? D : xx < 3 ? L2 : xx < 6 ? M2 : D;
      if (t < 0.09) c = mixHex(c, 4072768, 0.4);
      else if (t > 0.9) c = mixHex(c, hi, 0.35);
      if (yy === 7) c = line;
      else if (yy === 6) c = mixHex(c, line, 0.5);
      else if (yy === 0) c = mixHex(c, hi, xx > 0 && xx < 5 ? 0.5 : 0.15);
      return col(c);
    });
  });
  def("planky", 0, (p, r) => {
    const M2 = 8149852, L2 = 9399657, D = 6768975, line = 3482682, hi = 11569788;
    for (let i = 0; i < 16; i++) {
      const c = r.pick([M2, M2, L2, D]), x = i * 8;
      for (let y = 0; y < S2; y++) {
        p.hl(x, y, 8, col(c));
        p.set(x + 7, y, col(line));
        p.set(x, y, col(mixHex(c, hi, 0.4)));
      }
      for (let k = 0; k < 7; k++) {
        const gx = x + r.integer(2, 5), gy = r.integer(0, 127);
        p.vl(gx, gy, r.integer(5, 16), col(mixHex(c, line, 0.28)));
      }
      const cut = r.integer(0, 127);
      p.hl(x, cut, 8, col(line));
      p.hl(x, cut + 1, 7, col(mixHex(c, hi, 0.5)));
      p.set(x + 3, cut + 3, col(line));
      p.set(x + 3, cut - 3, col(line));
    }
  });
  def("plankx", 0, (p, r) => {
    const M2 = 8149852, L2 = 9399657, D = 6768975, line = 3482682, hi = 11569788;
    for (let i = 0; i < 16; i++) {
      const c = r.pick([M2, M2, L2, D]), y = i * 8;
      p.rect(0, y, S2, 8, col(c));
      p.hl(0, y + 7, S2, col(line));
      p.hl(0, y, S2, col(mixHex(c, hi, 0.4)));
      for (let k = 0; k < 7; k++)
        p.hl(r.integer(0, 127), y + r.integer(2, 5), r.integer(5, 16), col(mixHex(c, line, 0.28)));
      const cut = r.integer(0, 127);
      p.vl(cut, y, 8, col(line));
      p.set(cut + 3, y + 3, col(line));
      p.set(cut - 3, y + 3, col(line));
    }
  });
  def("rock", 0, (p, r) => {
    const M2 = 4935536, L2 = 5725310, D = 4211551, seam = 2829640, hi = 7765148;
    p.each((x, y) => {
      const wx = x + (vnoise(x / 8, y / 8, 3, 16) - 0.5) * 7, wy = y + (vnoise(x / 8, y / 8, 6, 16) - 0.5) * 7;
      const [id, d1, d2, , oy] = voro(wx, wy, 32, 21, S2);
      const h = hash(id, 5);
      let c = h < 0.3 ? L2 : h < 0.6 ? D : M2;
      if (d2 - d1 < 1 && hash(id, 8) < 0.7) c = seam;
      else if (d2 - d1 < 2.2 && oy > 0) c = mixHex(c, hi, 0.38);
      return col(c);
    });
    for (let i = 0; i < 60; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127), w = r.integer(1, 3);
      p.hl(x, y, w, col(hi));
      p.hl(x, y + 1, w, col(L2));
      p.hl(x, y + 2, w, col(seam));
    }
  });
  def("dirt", 0, (p, r) => {
    const M2 = 7034476, L2 = 7889530, D = 5982046, dd = 4666957, hi = 10125974;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 16, 15, 8) * 0.6 + vnoise(x / 8, y / 8, 19, 16) * 0.4 + (hash(x, y, 12) - 0.5) * 0.06;
      return col(n > 0.6 ? L2 : n > 0.36 ? M2 : D);
    });
    for (let i = 0; i < 70; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127), w = r.integer(1, 3);
      p.hl(x, y, w, col(hi));
      p.hl(x, y + 1, w, col(dd));
    }
  });
  def("mud", 0, (p, r) => {
    const M2 = 3812428, L2 = 4864604, D = 3023424;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 8, 35, 8);
      return col(n > 0.62 ? L2 : n > 0.4 ? M2 : D);
    });
    for (let i = 0; i < 40; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127);
      p.hl(x, y, r.integer(3, 7), col(7101056));
    }
  });
  def("intile", 0, (p, r) => {
    const A = 5657206, B = 5065324, line = 3420244, hi = 7433618, gold = 10254940;
    p.each((x, y) => {
      const tx = x >> 4, ty = y >> 4, xx = x & 15, yy = y & 15;
      let c = tx + ty & 1 ? A : B;
      const h = hash(tx, ty, 44);
      c = mixHex(c, h < 0.5 ? line : hi, Math.abs(h - 0.5) * 0.24);
      if (xx === 15 || yy === 15) c = line;
      else if (yy === 0) c = mixHex(c, hi, 0.4);
      if ((tx & 3) === 1 && (ty & 3) === 1) {
        const d = Math.abs(xx - 7) + Math.abs(yy - 7);
        if (d === 5 || d === 1 || d === 0) c = gold;
      }
      return col(c);
    });
    for (let i = 0; i < 9; i++) crack(p, r, r.integer(0, 127), r.integer(0, 127), r.integer(6, 18), col(line));
  });
  def("metal", 0, (p) => {
    const M2 = 5661564, L2 = 6846352, D = 4608617, line = 2765640, hi = 9412790, rust = 6707535;
    p.each((x, y) => {
      const xx = x & 31, yy = y & 31, tx = x >> 5, ty = y >> 5;
      let c = hash(tx, ty, 77) < 0.4 ? D : M2;
      if (xx === 31 || yy === 31) c = line;
      else if (xx === 0 || yy === 0) c = L2;
      else {
        const gx = x & 3, gy = y & 3;
        if (xx > 4 && xx < 27 && yy > 4 && yy < 27) {
          if (hash(tx, ty, 78) < 0.62) {
            if (gx < 2 && gy < 2) c = line;
            else c = mixHex(c, L2, gx === 2 ? 0.3 : 0);
          }
        }
        if ((xx === 2 || xx === 29) && (yy === 2 || yy === 29)) c = hi;
      }
      const n = vnoise(x / 16, y / 16, 31, 8);
      if (n > 0.7 && hash(x, y, 9) < (n - 0.66) * 5) c = mixHex(c, rust, 0.6);
      return col(c);
    });
  });
  def("grate", 0, (p) => {
    const M2 = 8358559, L2 = 10003122, D = 7108236, line = 2898e3;
    p.each((x, y) => {
      const xx = x & 31, yy = y & 31, t = hash(x >> 5, y >> 5, 77);
      let c = t < 0.35 ? D : M2;
      if (xx === 31 || yy === 31) c = line;
      else if (xx === 0 || yy === 0) c = L2;
      else if (t < 0.5 && xx > 5 && xx < 26 && yy > 5 && yy < 26 && (x & 3) < 2 && (y & 3) < 2) c = mixHex(c, line, 0.7);
      else if ((xx === 2 || xx === 29) && (yy === 2 || yy === 29)) c = L2;
      return col(c);
    });
  });
  def("sand", 0, (p, r) => {
    const M2 = 6119803, L2 = 6711940, D = 5527666, dd = 4672358, hi = 8817315;
    p.each((x, y) => {
      const n = vnoise(x / 32, y / 16, 51, 4) * 0.62 + vnoise(x / 16, y / 8, 52, 8) * 0.38, m = vnoise(x / 32, y / 32, 53, 4);
      let c = n > 0.6 ? L2 : n < 0.36 ? D : M2;
      if (m > 0.56) {
        const q = (y + vnoise(x / 32, y / 32, 54, 4) * 26 + 64) % 9;
        if (q < 1) c = mixHex(c, dd, 0.55);
        else if (q < 2) c = mixHex(c, hi, 0.28);
      }
      return col(c);
    });
    for (let i = 0; i < 46; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127), w = r.integer(1, 3);
      p.hl(x, y, w, col(hi));
      p.hl(x, y + 1, w, col(dd));
    }
    for (let i = 0; i < 5; i++)
      crack(p, r, r.integer(0, 127), r.integer(0, 127), r.integer(8, 16), col(dd), col(mixHex(M2, hi, 0.3)));
  });
  def("brick", 1, (p, r) => {
    const M2 = 5722992, L2 = 6446715, D = 4933475, seam = 3288649, hi = 8420245;
    for (let row = 0; row < 8; row++) {
      let x = r.integer(0, 24);
      const end = x + S2;
      while (x < end) {
        let w = r.pick([16, 20, 24, 28, 32]);
        if (end - x - w < 14) w = end - x;
        const c = r.pick([M2, M2, M2, L2, D]), y = row * 16;
        p.rect(x, y, w, 16, col(c));
        p.hl(x, y, w, col(mixHex(c, hi, 0.5)));
        p.vl(x, y, 16, col(mixHex(c, hi, 0.22)));
        p.hl(x, y + 14, w, col(mixHex(c, seam, 0.4)));
        p.hl(x, y + 15, w, col(seam));
        p.vl(x + w - 1, y, 16, col(seam));
        const t = r.next();
        if (t < 0.1) {
          p.rect(x + (w >> 1) - 4, y + 3, 8, 9, col(mixHex(c, seam, 0.55)));
          p.hl(x + (w >> 1) - 4, y + 12, 8, col(mixHex(c, hi, 0.5)));
          const gx = x + (w >> 1) - 2;
          p.frame(gx, y + 5, 4, 5, col(mixHex(c, hi, 0.4)));
        } else if (t < 0.3) crack(p, r, x + r.integer(3, w - 4), y + 2, r.integer(6, 14), col(mixHex(c, seam, 0.8)));
        if (r.chance(0.3)) {
          const k = r.integer(2, 4);
          for (let i = 0; i < k; i++) for (let j = 0; j < k - i; j++) p.set(x + i, y + 15 - j, col(seam));
        }
        x += w;
      }
    }
  });
  def("cliff", 1, (p, r) => {
    const M2 = 4144992, L2 = 5066097, D = 3355215, DD = 2565695, hi = 7171474;
    const edges = [];
    let x = 0;
    while (x < S2) {
      edges.push(x);
      x += r.integer(6, 15);
    }
    p.each((X, y) => {
      const wob = (vnoise(y / 32, 1, 61, 4) - 0.5) * 13 + (vnoise(y / 16, Math.floor(X / 32), 62, 8) - 0.5) * 3;
      const q = ((X + wob) % S2 + S2) % S2;
      let i = edges.length - 1;
      while (i > 0 && edges[i] > q) i--;
      const a = edges[i], b = edges[i + 1] ?? S2, t = (q - a) / (b - a);
      const h = hash(i, 0, 63);
      let c = h < 0.33 ? L2 : h < 0.66 ? M2 : D;
      const seg = Math.floor((y + h * 60) / (22 + h * 20));
      c = mixHex(c, hash(i, seg, 64) < 0.5 ? DD : hi, 0.12);
      if (q - a < 1.2) c = mixHex(c, hi, 0.55);
      else if (b - q < 1.6) c = DD;
      else if (t > 0.66) c = mixHex(c, DD, 0.4);
      return col(c);
    });
    for (let i = 0; i < 26; i++) {
      const X = r.integer(0, 127), y = r.integer(0, 127), w = r.integer(5, 16);
      p.hl(X, y, w, col(hi));
      p.hl(X, y + 1, w, col(L2));
      p.hl(X + 1, y + 2, w - 1, col(DD));
      p.hl(X + 2, y + 3, w - 3, col(DD));
    }
  });
  def("plaster", 1, (p, r) => {
    const M2 = 9207958, L2 = 10129058, D = 7892100, beam = 4600394, beamL = 6703196, seam = 2891574;
    p.each((x, y) => {
      const n = vnoise(x / 16, y / 16, 71, 8);
      return col(n > 0.62 ? L2 : n > 0.34 ? M2 : D);
    });
    for (let i = 0; i < 12; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127);
      crack(p, r, x, y, r.integer(8, 20), col(D));
    }
    for (let i = 0; i < 6; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127), w = r.integer(6, 14), h = r.integer(4, 9);
      for (let j = 0; j < h; j++) p.hl(x + r.integer(0, 2), y + j, w - r.integer(0, 3), col(6115688));
      for (let j = 1; j < h - 1; j += 3) p.hl(x + 2, y + j, w - 4, col(4800602));
    }
    for (const x of [0, 48, 96]) {
      p.rect(x, 0, 5, S2, col(beam));
      p.vl(x, 0, S2, col(beamL));
      p.vl(x + 4, 0, S2, col(seam));
    }
    for (const y of [0, 48, 96]) {
      p.rect(0, y, S2, 5, col(beam));
      p.hl(0, y, S2, col(beamL));
      p.hl(0, y + 4, S2, col(seam));
    }
  });
  def("woodf", 1, (p, r) => {
    const M2 = 6834511, L2 = 8084059, D = 5388356, line = 2890800;
    p.each((x, y) => col((y & 15) < 3 ? (y & 15) === 0 ? L2 : D : M2));
    for (let i = 0; i < 32; i++) {
      const x = i * 4, c = r.pick([M2, L2, D]);
      for (let y = 0; y < S2; y++)
        if ((y & 15) >= 3) {
          p.rect(x, y, 3, 1, col(c));
          p.set(x + 3, y, col(line));
        }
    }
    for (let y = 0; y < S2; y += 16) p.hl(0, y + 3, S2, col(line));
  });
  def("metalf", 1, (p) => {
    const M2 = 5003375, L2 = 6253958, D = 4015964, line = 2304830, hi = 8754603, rust = 6180937;
    p.each((x, y) => {
      const xx = x & 31, yy = y & 31;
      let c = hash(x >> 5, y >> 5, 81) < 0.4 ? D : M2;
      if (xx === 31 || yy === 31) c = line;
      else if (xx === 0 || yy === 0) c = L2;
      if ((xx === 3 || xx === 28) && (yy & 7) === 4) c = hi;
      const n = vnoise(x / 16, y / 32, 83, 8);
      if (n > 0.66) c = mixHex(c, rust, (n - 0.6) * 1.6);
      return col(c);
    });
  });
  def("inwall", 1, (p, r) => {
    const M2 = 4538728, L2 = 5394040, D = 3749208, line = 2433343, hi = 7301782, gold = 9268568;
    p.each((x, y) => {
      const xx = x & 31, yy = y & 63;
      let c = M2;
      if (yy < 4) c = yy === 0 ? hi : yy === 3 ? line : gold;
      else if (yy > 59) c = yy === 60 ? line : D;
      else if (xx < 3) c = xx === 0 ? hi : xx === 2 ? line : L2;
      else if (xx > 5 && xx < 28 && yy > 9 && yy < 54) {
        c = xx === 6 || yy === 10 ? line : xx === 27 || yy === 53 ? L2 : D;
        const d = Math.abs(xx - 16.5) + Math.abs(yy - 32) * 0.5;
        if (d > 6 && d < 7.2) c = L2;
      }
      return col(c);
    });
    for (let i = 0; i < 12; i++) crack(p, r, r.integer(0, 127), r.integer(0, 127), r.integer(8, 20), col(line));
  });
  def("cave", 1, (p) => {
    const M2 = 3158867, L2 = 4014436, D = 2500674, DD = 1776947, hi = 5791365;
    p.each((x, y) => {
      const wx = x + (vnoise(x / 8, y / 8, 91, 16) - 0.5) * 9, wy = y * 1 + (vnoise(x / 8, y / 8, 92, 16) - 0.5) * 9;
      const [id, d1, d2, , oy] = voro(wx, wy, 16, 93, S2);
      const h = hash(id, 94);
      let c = h < 0.3 ? L2 : h < 0.62 ? M2 : D;
      if (d2 - d1 < 1.3) c = DD;
      else if (d2 - d1 < 3 && oy > 1) c = mixHex(c, hi, 0.55);
      return col(c);
    });
  });
  def("cliff", 1, (p) => {
    const M2 = 4013148, L2 = 4671082, D = 3420753, DD = 2368058, hi = 6842e3;
    const B = [0, 30, 54, 92], n = B.length;
    const E3 = B.map((_, k) => {
      const e = [];
      let x = Math.floor(hash(k, 3, 60) * 9);
      while (x < S2 - 8) {
        e.push(x);
        x += 11 + Math.floor(hash(k, e.length, 61) * 17);
      }
      return e;
    });
    p.each((x, y) => {
      let k = n - 1, t = 0, i = 0, q = 0, W = 1;
      for (let g = 0; g < n; g++) {
        const kk = (n - 1 - g + n) % n, e = E3[kk];
        let j = e.length - 1;
        while (j >= 0 && e[j] > x) j--;
        const a = j < 0 ? e[e.length - 1] - S2 : e[j], b = j < 0 ? e[0] : e[j + 1] ?? e[0] + S2;
        const J = (j + e.length) % e.length, top = B[kk] + Math.floor(hash(J, kk, 62) * 9);
        const Y = y < B[0] + Math.floor(hash(J, 0, 62) * 9) && kk === n - 1 ? y + S2 : y;
        if (Y >= top) {
          k = kk;
          t = Y - top;
          i = J;
          q = x - a;
          W = b - a;
          break;
        }
      }
      const h = hash(i, k, 64);
      let c = h < 0.28 ? L2 : h < 0.7 ? M2 : D;
      const fold = W * (0.45 + 0.3 * hash(i, k, 65));
      if (q >= fold) c = mixHex(c, DD, 0.34);
      if (q < 1) c = mixHex(c, hi, 0.3);
      if (W - q <= 1) c = DD;
      if (t < 1) c = mixHex(c, hi, 0.75);
      else if (t < 3) c = mixHex(c, hi, q < fold ? 0.28 : 0.1);
      const m = vnoise(x / 16, y / 16, 66, 8);
      if (m > 0.7) c = mixHex(c, DD, 0.16);
      return col(c);
    });
    const r = new Random(5);
    for (let i = 0; i < 16; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 127), w = r.integer(3, 7);
      p.hl(x, y, w, col(mixHex(D, DD, 0.7)));
      p.hl(x, y + 1, w - 1, col(mixHex(M2, hi, 0.3)));
    }
  });
  var STEP2 = { M: 8749198, L: 9604507, D: 7170169, R: 4999005, hi: 12170176 };
  def("steps", 0, (p, r) => {
    const { M: M2, L: L2, D, R, hi } = STEP2;
    for (let y = 0; y < S2; y += 8)
      for (let x = 0; x < S2; x++) {
        const a = hash(x >> 5, y >> 3, 31), c = a < 0.3 ? D : a > 0.72 ? L2 : M2;
        for (let j = 0; j < 8; j++)
          p.set(x, y + j, col(j < 4 ? c : j === 4 ? mixHex(c, hi, 0.75) : j === 5 ? R : mixHex(R, D, 0.25)));
        if ((x & 31) === 31) for (let j = 0; j < 4; j++) p.set(x, y + j, col(mixHex(c, R, 0.6)));
      }
    for (let i = 0; i < 22; i++) {
      const x = r.integer(0, 127), y = r.integer(0, 15) * 8, w = r.integer(2, 5);
      p.hl(x, y + 4, w, col(R));
      p.hl(x, y + 3, w, col(mixHex(M2, hi, 0.3)));
    }
  });
  def("stepsx", 0, (p, r) => {
    const { M: M2, L: L2, D, R, hi } = STEP2;
    for (let x = 0; x < S2; x += 8)
      for (let y = 0; y < S2; y++) {
        const a = hash(y >> 5, x >> 3, 32), c = a < 0.3 ? D : a > 0.72 ? L2 : M2;
        for (let j = 0; j < 8; j++)
          p.set(x + j, y, col(j === 0 ? mixHex(c, hi, 0.7) : j < 6 ? c : j === 6 ? mixHex(c, R, 0.45) : R));
        if ((y & 31) === 31) for (let j = 1; j < 6; j++) p.set(x + j, y, col(mixHex(c, R, 0.5)));
      }
    for (let i = 0; i < 18; i++) {
      const x = r.integer(0, 15) * 8, y = r.integer(0, 127);
      p.vl(x, y, r.integer(2, 5), col(R));
    }
  });
  def("cope", 0, (p) => {
    const M2 = 6117745, L2 = 6775680, D = 5525608, seam = 3814992, hi = 9538982;
    p.each((x, y) => {
      const xx = x & 15, yy = y & 15, h = hash(x >> 4, y >> 4, 41), k = hash(x >> 4, y >> 4, 42);
      let c = h < 0.3 ? L2 : h < 0.65 ? M2 : D;
      if (xx === 0 || yy === 0) c = mixHex(c, hi, 0.42);
      else if (xx === 15 || yy === 15) c = seam;
      else if (k > 0.86) {
        const d = Math.max(Math.abs(xx - 7), Math.abs(yy - 7));
        if (d === 3) c = mixHex(c, seam, 0.6);
      } else if (k < 0.16 && xx + yy > 24) c = mixHex(c, seam, 0.5);
      return col(c);
    });
  });
  def("roofn", 0, (p) => {
    const M2 = 7025480, L2 = 8010832, D = 5580862, line = 3808307;
    p.each((x, y) => {
      const row = Math.floor(y / 5.34), yy = y - Math.floor(row * 5.34), xx = x + (row & 1) * 4 & 7;
      let c = xx === 0 ? D : xx < 3 ? L2 : xx < 6 ? M2 : D;
      const t = hash(x + (row & 1) * 4 >> 3 & 15, row, 4);
      if (t < 0.08) c = mixHex(c, line, 0.4);
      if (yy >= 4) c = line;
      return col(c);
    });
  });
  def("arenaf", 0, (p, r) => {
    const A = 9280146, B = 8621963, line = 5332072, hi = 11450028;
    p.each((x, y) => {
      const ty = y >> 5, X = x + (ty & 1) * 16 & 127, tx = X >> 5, xx = X & 31, yy = y & 31, h = hash(tx, ty, 46), n = vnoise(x / 16, y / 16, 47, 8);
      let c = h < 0.5 ? A : B;
      c = mixHex(c, n > 0.5 ? hi : line, Math.abs(n - 0.5) * 0.3);
      if (xx === 31 || yy === 31) c = line;
      else if (yy === 0 || xx === 0) c = mixHex(c, hi, 0.4);
      return col(c);
    });
    for (let i = 0; i < 9; i++)
      crack(p, r, r.integer(0, 127), r.integer(0, 127), r.integer(8, 22), col(line), col(mixHex(A, hi, 0.4)));
  });
  def("intile", 0, (p, r) => {
    const A = 5657206, B = 5262448, line = 4012380, hi = 7038860, gold = 10254940;
    p.each((x, y) => {
      const ty = y >> 5, X = x + (ty & 1) * 16 & 127, tx = X >> 5, xx = X & 31, yy = y & 31, h = hash(tx, ty, 44);
      let c = mixHex(h < 0.5 ? A : B, h < 0.25 ? hi : line, h < 0.25 ? 0.16 : h > 0.8 ? 0.22 : 0);
      if (xx === 31 || yy === 31) c = line;
      else if (yy === 0 || xx === 0) c = mixHex(c, hi, 0.35);
      return col(c);
    });
    for (const [x, y] of [
      [31, 32],
      [95, 32],
      [15, 96],
      [79, 96]
    ])
      for (let j = -5; j <= 5; j++)
        for (let i = -5; i <= 5; i++) {
          const d = Math.abs(i) + Math.abs(j);
          if (d === 5 || d < 2) p.set(x + i, y + j, col(gold));
          else if (d < 5) p.set(x + i, y + j, col(4670314));
        }
    for (let i = 0; i < 7; i++)
      crack(p, r, r.integer(0, 127), r.integer(0, 127), r.integer(8, 22), col(line), col(mixHex(A, hi, 0.3)));
  });
  var buildMaterials = (atlas) => {
    let k = 0;
    for (const n in MATS) {
      const m = MATS[n], p = new TPix(S2, S2);
      m.fn(p, new Random(1e3 + k * 77));
      k++;
      const r = atlas.alloc(S2, S2);
      m.u = r.x;
      m.v = r.y;
      for (let j = 0; j < S2; j++) atlas.pix.d.set(p.d.subarray(j * S2, (j + 1) * S2), (r.y + j) * atlas.pix.w + r.x);
    }
    return MATS;
  };

  // src/view/art/props.ts
  var St = [2762046, 4867428, 7038598, 9209764, 11972806];
  var Wd2 = [2496554, 4862526, 7163474, 9465448, 12228740];
  var Bn = [3813968, 7300482, 10984366, 14274002, 16183014];
  var Pk = [5449807, 9387883, 13000825, 15702678, 16765883];
  var Tl = [1129031, 1792867, 3114878, 6469271, 11986617];
  var Mt = [2107450, 3819100, 5925248, 8557738, 12176086];
  var Am = [10111518, 15501874, 16761694, 16773823];
  var Cy = [1335407, 2601152, 7336172, 14483451];
  var Mg = [8000592, 14689646, 16738972, 16765918];
  var RAMPS = { St, Wd: Wd2, Bn, Pk, Tl, Mt, Am, Cy, Mg };
  var C = col;
  var cyl = (p, x, y, w, h, R, f) => {
    for (let i = 0; i < w; i++) {
      const t = (i + 0.5) / w;
      const k = t < 0.12 ? 2 : t < 0.34 ? 4 : t < 0.62 ? 3 : t < 0.84 ? 2 : 1;
      for (let j = 0; j < h; j++) p.set(x + i, y + j, C(f ? f(R[k], i, j) : R[k]));
    }
  };
  var slab = (p, x, y, w, h, R) => {
    p.rect(x, y, w, h, C(R[2]));
    p.hl(x, y, w, C(R[4]));
    p.vl(x, y, h, C(R[3]));
    p.vl(x + w - 1, y, h, C(R[1]));
    p.hl(x, y + h - 1, w, C(R[1]));
  };
  var DEF = {};
  var prop = (n, w, h, f, o = {}) => {
    DEF[n] = { w, h, f, o };
  };
  var out = (p) => p.outline(C(1577256));
  var lantern = (lit) => (p) => {
    const R = St;
    slab(p, 5, 44, 22, 5, R);
    slab(p, 7, 40, 18, 4, R);
    cyl(p, 11, 26, 10, 14, R);
    p.hl(11, 32, 10, C(R[1]));
    p.hl(11, 33, 10, C(R[4]));
    slab(p, 6, 22, 20, 4, R);
    p.hl(8, 26, 16, C(R[0]));
    p.rect(9, 12, 14, 10, C(R[1]));
    p.rect(9, 12, 2, 10, C(R[3]));
    p.rect(21, 12, 2, 10, C(R[1]));
    p.rect(15, 12, 2, 10, C(R[2]));
    const w = lit ? [glow(Am[2]), glow(Am[3])] : [C(1774896), C(2366524)];
    for (const x of [11, 17]) {
      p.rect(x, 13, 4, 8, w[0]);
      p.rect(x + 1, 15, 2, 5, w[1]);
    }
    p.poly([2, 12, 30, 12, 24, 6, 8, 6], C(R[2]));
    p.hl(2, 11, 28, C(R[1]));
    p.hl(3, 10, 26, C(R[3]));
    p.hl(8, 6, 16, C(R[4]));
    p.set(1, 10, C(R[3]));
    p.set(1, 9, C(R[3]));
    p.set(30, 10, C(R[2]));
    p.set(30, 9, C(R[2]));
    p.set(2, 11, C(R[2]));
    p.rect(13, 3, 6, 3, C(R[2]));
    p.hl(13, 3, 6, C(R[4]));
    p.rect(14, 0, 4, 3, C(R[3]));
    p.vl(14, 0, 3, C(R[4]));
    if (lit) {
      for (const x of [8, 23]) p.vl(x, 13, 8, half(Am[1]));
    }
    p.set(9, 45, C(Tl[2]));
    p.set(10, 45, C(Tl[3]));
    p.hl(20, 46, 4, C(Tl[2]));
    out(p);
  };
  prop("lantern", 33, 51, lantern(false), { ax: 16, ay: 47 });
  prop("lantern_on", 33, 51, lantern(true), { ax: 16, ay: 47 });
  var post = (lit) => (p) => {
    cyl(p, 6, 6, 3, 34, Wd2);
    p.hl(5, 40, 5, C(Wd2[1]));
    p.line(7, 7, 14, 4, C(Wd2[2]), 1);
    p.line(7, 8, 14, 5, C(Wd2[1]), 1);
    p.vl(14, 5, 3, C(Wd2[0]));
    const g = lit ? [glow(Am[1]), glow(Am[2]), glow(Am[3])] : [C(5982812), C(7824502), C(9271944)];
    p.hl(12, 8, 5, C(2759728));
    p.rect(11, 9, 7, 8, g[0]);
    p.rect(12, 9, 5, 8, g[1]);
    p.rect(13, 10, 3, 6, g[2]);
    for (const y of [11, 13, 15]) p.hl(11, y, 7, lit ? half(14186540) : C(4996176));
    p.hl(12, 17, 5, C(2759728));
    p.set(14, 18, C(13000825));
    p.set(14, 19, C(13000825));
    out(p);
  };
  prop("post", 20, 43, post(false), { ax: 7, ay: 41 });
  prop("post_on", 20, 43, post(true), { ax: 7, ay: 41 });
  var toro = (lit) => (p) => {
    const R = St;
    slab(p, 2, 23, 13, 4, R);
    cyl(p, 6, 15, 5, 8, R);
    slab(p, 3, 12, 11, 3, R);
    p.rect(4, 6, 9, 6, C(R[1]));
    p.vl(4, 6, 6, C(R[3]));
    const w = lit ? [glow(Am[2]), glow(Am[3])] : [C(1774896), C(2366524)];
    p.rect(6, 7, 5, 5, w[0]);
    p.rect(7, 8, 3, 3, w[1]);
    p.poly([0, 6, 16, 6, 12, 2, 4, 2], C(R[2]));
    p.hl(1, 5, 15, C(R[1]));
    p.hl(2, 4, 13, C(R[3]));
    p.hl(4, 2, 9, C(R[4]));
    p.rect(7, 0, 3, 2, C(R[3]));
    p.set(4, 24, C(Tl[2]));
    p.set(5, 24, C(Tl[3]));
    p.set(12, 25, C(Tl[2]));
    out(p);
  };
  prop("toro", 17, 29, toro(false), { ax: 8, ay: 26 });
  prop("toro_on", 17, 29, toro(true), { ax: 8, ay: 26 });
  prop(
    "irori",
    36,
    28,
    (p) => {
      p.rect(1, 7, 34, 17, C(Wd2[3]));
      p.hl(1, 7, 34, C(Wd2[4]));
      p.vl(1, 7, 17, C(Wd2[4]));
      p.vl(34, 8, 16, C(Wd2[2]));
      p.rect(1, 24, 34, 3, C(Wd2[1]));
      p.hl(1, 24, 34, C(Wd2[2]));
      p.rect(5, 10, 26, 11, C(4996176));
      p.hl(5, 10, 26, C(2759728));
      p.hl(5, 11, 26, C(3812418));
      const r = new Random(5);
      for (let i = 0; i < 46; i++) p.set(r.integer(6, 29), r.integer(12, 20), C(r.chance(0.5) ? 7824502 : 5982812));
      p.disc(18, 16.5, 7, 3.2, half(Am[0]));
      p.disc(18, 16.5, 5, 2.2, glow(Am[1]));
      p.disc(18, 17, 2.8, 1.2, glow(Am[2]));
      p.rect(10, 16, 16, 2, C(2759728));
      p.line(11, 15, 24, 18, C(Wd2[1]));
      p.disc(18, 9, 5.6, 4.6, C(Mt[1]));
      p.disc(16.6, 8, 3.4, 2.8, C(Mt[2]));
      p.hl(14, 6, 3, C(Mt[3]));
      p.hl(13, 5, 10, C(Mt[0]));
      p.hl(16, 4, 4, C(Mt[2]));
      p.set(24, 8, C(Mt[1]));
      p.set(25, 7, C(Mt[2]));
      p.line(13, 5, 15, 1, C(Mt[1]));
      p.line(23, 5, 21, 1, C(Mt[1]));
      p.hl(15, 0, 7, C(Mt[1]));
      p.hl(14, 12, 8, half(Am[0]));
      out(p);
    },
    { ax: 18, ay: 17 }
  );
  prop(
    "futon",
    42,
    26,
    (p) => {
      p.rect(0, 1, 42, 24, C(11772072));
      p.rect(1, 1, 40, 22, C(14274002));
      p.hl(1, 1, 40, C(16183014));
      p.rect(33, 5, 6, 14, C(16183014));
      p.vl(38, 5, 14, C(11772072));
      p.rect(0, 2, 29, 22, C(2906758));
      p.vl(28, 2, 22, C(8300228));
      p.vl(27, 2, 22, C(4882600));
      p.hl(0, 23, 29, C(1916256));
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 5; i++) {
          const x = 3 + i * 5 + (j & 1) * 2, y = 5 + j * 5;
          p.set(x, y, C(10274012));
          p.set(x + 1, y + 1, C(10274012));
          p.set(x + 1, y - 1, C(10274012));
          p.set(x + 2, y, C(10274012));
        }
      p.line(2, 14, 14, 20, C(1916256));
    },
    { floor: 1 }
  );
  prop(
    "desk",
    26,
    17,
    (p) => {
      p.rect(1, 3, 24, 8, C(Wd2[3]));
      p.hl(1, 3, 24, C(Wd2[4]));
      p.rect(1, 11, 24, 2, C(Wd2[2]));
      p.rect(2, 13, 3, 3, C(Wd2[1]));
      p.rect(21, 13, 3, 3, C(Wd2[1]));
      p.rect(7, 4, 10, 6, C(16183014));
      for (const x of [9, 11, 14]) p.vl(x, 5, 4, C(4996176));
      p.line(19, 9, 22, 4, C(2759728));
      p.set(22, 4, C(14274002));
      out(p);
    },
    { ay: 13 }
  );
  {
    const K = {
      W: C(16183014),
      w: C(13615820),
      O: C(14715454),
      o: C(12083756),
      B: C(4471384),
      n: C(15702678),
      k: C(4862526),
      e: glow(11986617)
    }, art = (l) => (p) => {
      l.forEach((r, j) => [...r].forEach((q, i) => K[q] && p.set(i + 1, j + 1, K[q])));
      out(p);
    };
    const cat2 = [
      `
......WWOOOW....
....WWWOOOOWWW..
..WWWWWWOOWWWBBW
.WWWWWWWWWWWWBBB
OWWWWOWWWWWWWWBB
OOWWOOWWWWwwWWWW
WkkWWkkWwwwwwwWW
WWWnWWWwOOOOOwww
.WWWWWwOOOOOOoo.
...www.oooooo...`,
      `
................
......WWOOOW....
....WWWOOOOWWW..
..WWWWWWOOWWWBBW
OWWWWOWWWWWWWBBB
OOWWOOWWWWWWWWBB
WkkWWkkWWwwwwWWW
WWWnWWWwOOOOOwww
.WWWWWwOOOOOOoo.
...www.oooooo...`,
      `
O....O..........
OO..OO..........
OWWWWO.WWOOOW...
WeWWeWWWOOOOWWW.
WWWnWWWWWOOWWBBW
.WWWWWWWWWWWWBBB
..WWWWWWWWwwWWBB
..WWwWWWwwwwwWWW
..WWwWwOOOOOOwww
...wwwwoooooooo.`
    ];
    cat2.forEach(
      (s, i) => prop("cat" + i, 18, 12, art(s.trim().split("\n").length === 10 ? s.slice(1).split("\n") : s.split("\n")), {
        ax: 8,
        ay: 9
      })
    );
  }
  prop(
    "andon",
    14,
    20,
    (p) => {
      p.rect(3, 4, 8, 12, glow(Am[1]));
      p.rect(4, 5, 6, 10, glow(Am[2]));
      p.rect(5, 7, 4, 6, glow(Am[3]));
      p.frame(2, 3, 10, 14, C(Wd2[0]));
      p.vl(7, 4, 12, half(Am[0]));
      p.hl(1, 2, 12, C(Wd2[2]));
      p.vl(3, 16, 3, C(Wd2[1]));
      p.vl(10, 16, 3, C(Wd2[1]));
      out(p);
    },
    { ay: 18 }
  );
  prop(
    "crate",
    17,
    19,
    (p) => {
      p.rect(1, 1, 14, 6, C(Wd2[3]));
      p.hl(1, 1, 14, C(Wd2[4]));
      p.vl(5, 1, 6, C(Wd2[2]));
      p.vl(10, 1, 6, C(Wd2[2]));
      p.rect(1, 7, 14, 10, C(Wd2[2]));
      p.frame(1, 7, 14, 10, C(Wd2[1]));
      p.line(2, 8, 13, 15, C(Wd2[3]));
      p.line(2, 9, 13, 16, C(Wd2[1]));
      p.hl(1, 7, 14, C(Wd2[3]));
      out(p);
    },
    { ay: 16 }
  );
  prop(
    "barrel",
    15,
    20,
    (p) => {
      p.disc(7, 4, 5.5, 3, C(Wd2[3]));
      p.disc(7, 4, 3.6, 1.6, C(Wd2[1]));
      cyl(p, 1, 5, 12, 12, Wd2);
      p.hl(1, 7, 12, C(Mt[2]));
      p.hl(1, 14, 12, C(Mt[2]));
      p.disc(7, 4, 5.5, 3, C(Wd2[3]));
      p.disc(7, 4, 4, 1.8, C(Wd2[1]));
      p.hl(2, 17, 10, C(Wd2[0]));
      out(p);
    },
    { ay: 17 }
  );
  prop(
    "jar",
    13,
    17,
    (p) => {
      const R = [3089472, 5913946, 8738930, 11762310, 14922404];
      p.disc(6, 9, 5, 5.5, C(R[2]));
      p.disc(5, 8, 3.2, 3.6, C(R[3]));
      p.set(3, 6, C(R[4]));
      p.set(4, 5, C(R[4]));
      p.rect(3, 2, 7, 2, C(R[3]));
      p.hl(3, 1, 7, C(R[1]));
      p.hl(4, 4, 5, C(R[1]));
      p.hl(2, 10, 9, C(R[1]));
      p.disc(9, 11, 1.8, 2.6, C(R[1]));
      out(p);
    },
    { ay: 14 }
  );
  prop(
    "jar2",
    16,
    13,
    (p) => {
      const R = [2305604, 3493994, 5077129, 7776424, 12180680];
      p.disc(7.5, 6.5, 6.5, 4.6, C(R[2]));
      p.disc(6, 5.5, 4, 2.6, C(R[3]));
      p.hl(4, 1, 7, C(R[1]));
      p.hl(4, 2, 7, C(R[3]));
      p.hl(2, 8, 11, C(R[1]));
      p.set(4, 4, C(R[4]));
      out(p);
    },
    { ay: 10 }
  );
  var pillar = (h, brk) => (p) => {
    slab(p, 1, h - 6, 16, 6, St);
    cyl(p, 3, 8, 12, h - 14, St);
    for (let y = 16; y < h - 8; y += 13) {
      p.hl(3, y, 12, C(St[1]));
      p.hl(3, y + 1, 12, C(St[4]));
    }
    if (brk) {
      const r = new Random(h);
      for (let x = 2; x < 16; x++) {
        const c = 8 + r.integer(0, 6) + (x > 9 ? x - 9 : 0);
        for (let y = 0; y < c; y++) p.set(x, y, 0);
        p.set(x, c, C(St[4]));
      }
    } else {
      slab(p, 1, 3, 16, 5, St);
      p.hl(1, 2, 16, C(St[4]));
    }
    p.hl(4, h - 3, 5, C(Tl[2]));
    p.set(5, h - 4, C(Tl[3]));
    out(p);
  };
  prop("pillar_s", 19, 26, pillar(25, 1), { ay: 21 });
  prop("pillar_m", 19, 44, pillar(43, 1), { ay: 39 });
  prop("pillar_t", 19, 66, pillar(65, 0), { ay: 61 });
  for (let k = 1; k <= 3; k++)
    prop(
      "rubble" + k,
      14 + k * 6,
      8 + k * 3,
      (p) => {
        const r = new Random(k * 31);
        const w = p.w - 2, h = p.h - 2;
        for (let i = 0; i < 3 + k * 3; i++) {
          const s = r.integer(3, 4 + k * 2), x = r.integer(1, w - s), y = h - s + r.integer(-(k * 2), 0);
          const t = Math.max(1, y);
          p.poly([x, t + s, x, t + 2, x + s * 0.4, t, x + s, t + 1, x + s, t + s], C(St[2]));
          p.hl(x + 1, t + 1, Math.max(1, s - 2), C(St[4]));
          p.vl(x + s - 1, t + 2, s - 2, C(St[1]));
        }
        out(p);
      },
      { ay: 6 + k * 3 }
    );
  var tuft = (n, w, h, s, R) => (p) => {
    const r = new Random(s);
    for (let i = 0; i < n; i++) {
      const x = r.integer(2, w - 3), t = r.integer(1, h - 5), l = x + r.integer(-2, 2), c = r.pick([R[2], R[2], R[3], R[1]]);
      p.line(x, h - 1, l, t, C(c));
      p.set(l, t, C(R[4]));
      p.set(x, h - 1, C(R[1]));
    }
  };
  prop("grass1", 14, 10, tuft(6, 14, 10, 3, Tl), { ay: 9, sway: 1 });
  prop("grass2", 18, 13, tuft(9, 18, 13, 5, Tl), { ay: 12, sway: 1 });
  prop("grass3", 12, 8, tuft(5, 12, 8, 9, Tl), { ay: 7, sway: 1 });
  prop("grassp", 14, 11, tuft(6, 14, 11, 7, Pk), { ay: 10, sway: 1 });
  prop(
    "reed",
    16,
    28,
    (p) => {
      const r = new Random(4);
      for (let i = 0; i < 7; i++) {
        const x = r.integer(4, 11), t = r.integer(2, 12), l = x + r.integer(-3, 3);
        p.line(x, 27, l, t, C(r.pick([Tl[1], Tl[2], Tl[3]])));
        if (i < 4) {
          p.vl(l, t - 1, 5, C(8014416));
          p.set(l, t - 2, C(12225144));
        }
      }
    },
    { ay: 27, sway: 1 }
  );
  prop(
    "fern",
    24,
    16,
    (p) => {
      for (const [dx, dy] of [
        [-10, -6],
        [-8, -10],
        [-3, -12],
        [3, -12],
        [8, -10],
        [10, -5]
      ])
        for (let t = 0; t <= 1; t += 0.07) {
          const x = 12 + dx * t, y = 14 + dy * Math.sin(t * 2.2) * 0.95;
          p.set(x, y, C(Tl[2]));
          p.set(x, y + 1, C(t > 0.8 ? Tl[2] : Tl[1]));
          if ((t * 14 | 0) % 2) p.set(x, y - 1, C(Tl[3]));
        }
    },
    { ay: 14, sway: 1 }
  );
  prop(
    "bush",
    28,
    20,
    (p) => {
      p.disc(9, 12, 8, 6.5, C(Tl[1]));
      p.disc(18, 11, 8.5, 7, C(Tl[1]));
      p.disc(12, 8, 7, 5.5, C(Tl[2]));
      p.disc(19, 8, 6, 4.5, C(Tl[2]));
      const r = new Random(8);
      for (let i = 0; i < 26; i++) {
        const x = r.integer(3, 24), y = r.integer(3, 14);
        if (p.get(x, y)) {
          p.set(x, y, C(Tl[3]));
          p.set(x + 1, y, C(Tl[3]));
          if (r.chance(0.4)) p.set(x, y - 1, C(Tl[4]));
        }
      }
      out(p);
    },
    { ay: 17, sway: 1 }
  );
  var tree = (seed, w, h, R, dense) => (p) => {
    const r = new Random(seed), tips = [];
    const br = (x, y, a, l, t) => {
      const n = l | 0;
      for (let i = 0; i < n; i++) {
        x += Math.cos(a);
        y += Math.sin(a);
        a += r.between(-0.16, 0.16);
        const k = Math.max(1, Math.round(t * (1 - i / n * 0.4)));
        p.rect(Math.round(x - k / 2), Math.round(y), k, 1, C(Wd2[2]));
        p.set(Math.round(x - k / 2), Math.round(y), C(Wd2[3]));
        p.set(Math.round(x + k / 2 - 0.6), Math.round(y), C(Wd2[1]));
      }
      if (t > 1.6) {
        br(x, y, a - r.between(0.35, 0.8), l * r.between(0.55, 0.8), t * 0.6);
        br(x, y, a + r.between(0.35, 0.8), l * r.between(0.55, 0.8), t * 0.6);
        if (r.chance(0.4)) br(x, y, a + r.between(-0.3, 0.3), l * 0.6, t * 0.5);
      } else tips.push([x, y]);
    };
    br(w / 2, h - 3, -Math.PI / 2, h * 0.3, 6);
    p.line(w / 2 - 5, h - 2, w / 2 - 2, h - 7, C(Wd2[2]), 2);
    p.line(w / 2 + 5, h - 2, w / 2 + 2, h - 7, C(Wd2[1]), 2);
    if (dense) {
      const cl = tips.map(([x, y]) => [x, y, r.between(6, 11)]);
      for (const [x, y, q] of cl) p.disc(x, y + 2, q, q * 0.7, C(R[0]));
      for (const [x, y, q] of cl) p.disc(x - 1, y, q * 0.92, q * 0.62, C(R[1]));
      for (const [x, y, q] of cl) p.disc(x - 2, y - 2, q * 0.7, q * 0.45, C(R[2]));
      for (const [x, y, q] of cl) {
        for (let i = 0; i < q * 1.6; i++) {
          const X = x + r.between(-q, q * 0.6), Y = y + r.between(-q * 0.7, q * 0.3);
          if (p.get(X, Y)) {
            p.hl(X, Y, 2, C(r.chance(0.35) ? R[4] : R[3]));
          }
        }
        for (let i = 0; i < 4; i++) p.vl(x + r.between(-q, q), y + q * 0.3, r.integer(2, 5), C(R[1]));
      }
    }
    out(p);
  };
  prop("tree1", 84, 92, tree(12, 84, 92, Pk, 1), { ay: 88, sway: 0.25 });
  prop("tree2", 64, 74, tree(77, 64, 74, Pk, 0), { ay: 70 });
  prop("tree3", 78, 84, tree(5, 78, 84, Tl, 1), { ay: 80, sway: 0.25 });
  var mush = (s, n) => (p) => {
    const r = new Random(s);
    for (let i = 0; i < n; i++) {
      const x = r.integer(4, p.w - 6), h = r.integer(4, p.h - 6), y = p.h - 2;
      p.vl(x, y - h, h, C(9078456));
      p.set(x + 1, y - h + 1, C(5986192));
      const q = r.integer(2, 4);
      p.disc(x, y - h, q, q * 0.6, half(8361192));
      p.hl(x - q + 1, y - h - 1, q, glow(12372735));
      p.set(x, y - h + 1, C(5065350));
    }
  };
  prop("mush1", 16, 14, mush(3, 3), { ay: 12 });
  prop("mush2", 24, 20, mush(6, 5), { ay: 18 });
  prop("mush3", 14, 26, mush(9, 2), { ay: 24 });
  prop(
    "bigmush",
    44,
    52,
    (p) => {
      cyl(p, 18, 22, 8, 27, [2894418, 5591692, 8026292, 10329298, 13027568]);
      p.disc(22, 18, 20, 11, C(5134504));
      p.disc(20, 15, 17, 8, half(7636704));
      p.disc(16, 12, 9, 4, half(10465530));
      for (const [x, y] of [
        [10, 17],
        [20, 20],
        [30, 15],
        [34, 20],
        [25, 11]
      ])
        p.disc(x, y, 2, 1.4, glow(14213375));
      for (let x = 6; x < 39; x += 3) p.vl(x, 26, 2, C(3422844));
      p.hl(4, 25, 36, C(3422844));
      out(p);
    },
    { ay: 48 }
  );
  prop(
    "statue",
    28,
    54,
    (p) => {
      slab(p, 2, 44, 24, 8, St);
      p.poly([6, 44, 22, 44, 19, 18, 9, 18], C(St[2]));
      p.poly([6, 44, 12, 44, 12, 18, 9, 18], C(St[3]));
      for (const x of [10, 14, 17]) p.line(x, 22, x - 1 + (x > 13 ? 2 : 0), 43, C(St[1]));
      p.disc(14, 15, 7, 4, C(St[3]));
      p.poly([7, 16, 14, 26, 21, 16], C(St[2]));
      p.rect(11, 22, 6, 5, C(St[3]));
      p.hl(11, 22, 6, C(St[4]));
      p.hl(11, 11, 5, C(St[4]));
      p.hl(12, 10, 4, C(St[1]));
      p.hl(4, 45, 8, C(Tl[2]));
      p.set(6, 44, C(Tl[3]));
      out(p);
    },
    { ay: 48 }
  );
  prop(
    "statue2",
    30,
    40,
    (p) => {
      slab(p, 2, 31, 26, 7, St);
      p.poly([5, 31, 25, 31, 22, 16, 9, 14], C(St[2]));
      p.disc(15, 12, 6, 6, C(St[2]));
      p.disc(13, 11, 4.5, 4.5, C(St[3]));
      p.poly([9, 7, 21, 7, 15, 1], C(St[3]));
      p.hl(7, 8, 16, C(St[4]));
      p.hl(12, 12, 1, C(St[0]));
      p.hl(16, 12, 1, C(St[0]));
      p.line(7, 24, 15, 27, C(St[4]));
      p.hl(18, 32, 7, C(Tl[2]));
      out(p);
    },
    { ay: 34 }
  );
  prop(
    "tablet",
    18,
    22,
    (p) => {
      p.poly([2, 20, 16, 20, 15, 5, 11, 1, 6, 1, 3, 4], C(St[2]));
      p.vl(3, 5, 14, C(St[4]));
      p.hl(6, 1, 5, C(St[4]));
      p.vl(15, 6, 14, C(St[1]));
      for (const [y, a, b] of [
        [6, 6, 5],
        [9, 5, 7],
        [12, 6, 4],
        [15, 5, 6]
      ])
        p.hl(a, y, b, glow(Cy[1]));
      out(p);
    },
    { ay: 19 }
  );
  prop(
    "moor",
    12,
    20,
    (p) => {
      cyl(p, 3, 4, 6, 14, Wd2);
      p.disc(6, 4.5, 3, 1.6, C(Wd2[4]));
      for (const y of [8, 10]) {
        p.hl(2, y, 8, C(12032632));
        p.hl(3, y + 1, 7, C(8151888));
      }
      p.line(9, 10, 11, 15, C(10254940));
      out(p);
    },
    { ay: 17 }
  );
  prop(
    "coil",
    16,
    10,
    (p) => {
      p.disc(8, 5, 6.5, 3.6, C(8151888));
      p.disc(8, 4.4, 5.4, 2.8, C(12032632));
      p.disc(8, 4.6, 3.6, 1.7, C(8151888));
      p.disc(8, 4.6, 2.2, 1, C(3943480));
      p.line(13, 6, 15, 9, C(12032632));
      out(p);
    },
    { ay: 8 }
  );
  prop(
    "tide",
    16,
    14,
    (p) => {
      const r = new Random(31);
      for (const [y, c, k] of [
        [0, 11055304, 0.86],
        [1, 7305886, 0.7],
        [4, 8358576, 0.55],
        [8, 6055568, 0.42]
      ])
        for (let x = 0; x < 16; x++) if (r.next() < k) p.set(x, y + (r.next() < 0.18 ? 1 : 0), C(c));
      for (let i = 0; i < 5; i++) {
        const x = r.integer(1, 14);
        p.vl(x, 2, r.integer(2, 9), C(4881016));
      }
    },
    { face: 1 }
  );
  prop(
    "sign",
    18,
    24,
    (p) => {
      cyl(p, 8, 10, 2, 13, Wd2);
      p.rect(1, 3, 15, 8, C(Wd2[2]));
      p.hl(1, 3, 15, C(Wd2[4]));
      p.hl(1, 10, 15, C(Wd2[1]));
      p.line(4, 7, 11, 7, C(Bn[3]));
      p.line(9, 5, 11, 7, C(Bn[3]));
      p.line(9, 9, 11, 7, C(Bn[3]));
      out(p);
    },
    { ay: 22 }
  );
  prop(
    "torii",
    100,
    84,
    (p) => {
      cyl(p, 16, 20, 8, 62, [3938360, 7087688, 10501208, 13065314, 15243902]);
      cyl(p, 76, 20, 8, 62, [3938360, 7087688, 10501208, 13065314, 15243902]);
      p.rect(10, 26, 80, 6, C(10501208));
      p.hl(10, 26, 80, C(13660266));
      p.hl(10, 31, 80, C(6037568));
      p.poly([2, 8, 98, 6, 92, 17, 8, 17], C(9188434));
      p.hl(6, 16, 88, C(4987962));
      p.poly([0, 4, 50, 7, 100, 2, 98, 9, 50, 11, 2, 9], C(St[1]));
      p.line(2, 5, 50, 8, C(St[3]));
      p.line(50, 8, 98, 4, C(St[3]));
      p.rect(46, 17, 8, 9, C(7087688));
      p.rect(64, 6, 14, 26, 0);
      p.line(63, 8, 60, 31, C(4987962));
      slab(p, 13, 76, 14, 7, St);
      slab(p, 73, 76, 14, 7, St);
      out(p);
    },
    { ay: 80 }
  );
  var gateF = (H) => (p) => {
    const T = [3938360, 7087688, 10501208, 13065314, 15243902];
    for (const x of [8, 73]) {
      cyl(p, x, 15, 7, H - 21, T);
      slab(p, x - 2, H - 8, 11, 6, St);
      p.rect(x, H - 15, 7, 5, C(2761016));
      p.hl(x, H - 15, 7, C(5523818));
    }
    p.rect(3, 22, 82, 5, C(T[2]));
    p.hl(3, 22, 82, C(13660266));
    p.hl(3, 26, 82, C(6037568));
    p.poly([2, 7, 86, 7, 82, 14, 6, 14], C(9188434));
    p.hl(5, 13, 78, C(4987962));
    p.poly([0, 1, 10, 4, 78, 4, 88, 1, 86, 7, 2, 7], C(St[1]));
    p.line(1, 2, 10, 5, C(St[3]));
    p.hl(10, 4, 68, C(St[3]));
    p.line(78, 5, 86, 2, C(St[3]));
    p.rect(39, 14, 10, 8, C(3807796));
    p.rect(40, 14, 8, 7, C(13081186));
    p.vl(43, 15, 5, C(5913146));
    p.vl(45, 15, 5, C(5913146));
    for (const x of [22, 34, 54, 66]) {
      p.rect(x, 27, 3, 3, C(Bn[4]));
      p.rect(x + 1, 30, 3, 3, C(Bn[3]));
      p.set(x + 1, 33, C(Bn[2]));
    }
    out(p);
  };
  prop("torii2", 88, 66, gateF(66), { ay: 62 });
  prop("torii3", 88, 92, gateF(92), { ay: 88 });
  prop(
    "boat",
    78,
    36,
    (p) => {
      p.poly([2, 14, 14, 30, 60, 32, 76, 12, 66, 18, 14, 19], C(Wd2[2]));
      p.poly([2, 14, 14, 19, 66, 18, 76, 12, 62, 15, 16, 16], C(Wd2[1]));
      p.line(2, 14, 14, 19, C(Wd2[4]));
      p.line(14, 19, 66, 18, C(Wd2[4]));
      p.line(66, 18, 76, 12, C(Wd2[4]));
      p.line(8, 21, 66, 24, C(Wd2[1]));
      p.line(12, 26, 62, 28, C(Wd2[1]));
      p.poly([34, 22, 44, 21, 46, 30, 37, 31], C(Wd2[0]));
      p.line(30, 17, 40, 1, C(Wd2[3]), 2);
      p.line(39, 1, 54, 8, C(Wd2[2]));
      p.poly([40, 3, 54, 9, 46, 14], C(9075860));
      out(p);
    },
    { ay: 30 }
  );
  var FLG = [
    [1317950, 2109546, 3099284, 14274002],
    [5117744, 8266808, 11222084, 15785152]
  ];
  var FLM = ["..#..####", "#.#.#..#.", "#.##...#.", "..#....#.", ".#.#...#.", ".#..#..#.", "#...#.##."];
  var flagF = (k, g, ph) => (p) => {
    const [d, m, l, e] = FLG[k].map((h) => C(h)), H = 40, X = 6, Y = 56;
    p.rect(X - 1, Y - H - 10, 2, H + 10, C(Wd2[2]));
    p.vl(X - 1, Y - H - 10, H + 10, C(Wd2[4]));
    p.hl(X - 2, Y - H - 11, 4, C(Wd2[4]));
    p.hl(X, Y - H - 7, 13, C(Wd2[3]));
    for (let j = 0; j < H; j++) {
      const u = j / H, a = ph / 12 * 6.2832 - j * 0.21, o = g * 5 * u * u;
      for (let i = 0; i < 11; i++) {
        if (j > H - 7 && hash(i >> 1, k * 9 + 5, 4) * 7 < j - H + 7) continue;
        const q = a + i * 0.42, c = Math.cos(q), r = Math.hypot(i - 5, (j - 8) * 0.95), G = FLM[j - 18], mk = Math.abs(r - 3.4) < 0.7 || r < 1 || G && G[i - 1] === "#";
        p.set(
          X + 1 + i + Math.round(o * i / 10),
          Y - H - 6 + j + Math.round(Math.sin(q) * u * 1.7 * i / 10 - o * 0.5 * i / 10),
          mk ? e : c > 0.45 ? l : c < -0.4 ? d : m
        );
      }
    }
    out(p);
  };
  for (const k of [0, 1])
    for (let g = 0; g < 4; g++)
      for (let i = 0; i < 12; i++) prop("flag" + k + g + "_" + i, 26, 60, flagF(k, g / 3, i), { ax: 6, ay: 56 });
  prop(
    "skull",
    96,
    74,
    (p) => {
      p.disc(50, 32, 40, 28, C(Bn[2]));
      p.disc(46, 28, 36, 23, C(Bn[3]));
      p.disc(38, 20, 22, 11, C(Bn[4]));
      p.poly([18, 44, 84, 46, 76, 68, 28, 68], C(Bn[2]));
      p.poly([18, 44, 60, 46, 56, 66, 28, 66], C(Bn[3]));
      p.disc(34, 39, 10, 9, C(Bn[0]));
      p.disc(64, 40, 9, 8.5, C(Bn[0]));
      p.disc(36, 41, 6, 6, C(2300472));
      p.disc(65, 42, 6, 5.6, C(2300472));
      p.poly([48, 45, 53, 45, 55, 54, 46, 54], C(Bn[0]));
      for (let x = 30; x < 76; x += 6) {
        p.rect(x, 60, 5, 10, C(x < 58 ? Bn[4] : Bn[2]));
        p.vl(x + 5, 59, 11, C(Bn[0]));
      }
      const r = new Random(3);
      crack(p, r, 58, 6, 30, C(Bn[1]));
      crack(p, r, 24, 14, 16, C(Bn[1]));
      p.hl(10, 62, 18, C(Tl[2]));
      out(p);
    },
    { ay: 66 }
  );
  var rib = (f) => (p) => {
    for (let t = 0; t <= 1; t += 4e-3) {
      const a = -Math.PI * 0.5 - t * Math.PI * 0.62, x = 42 + Math.cos(a) * 34, y = 50 + Math.sin(a) * 46, w = 2.5 + 2.5 * Math.sin(t * 3.1);
      p.disc(x, y, w, w, C(Bn[2]));
    }
    for (let t = 0; t <= 1; t += 4e-3) {
      const a = -Math.PI * 0.5 - t * Math.PI * 0.62, x = 41 + Math.cos(a) * 34, y = 49 + Math.sin(a) * 46, w = 0.8 + 1.2 * Math.sin(t * 3.1);
      p.disc(x, y, w, w, C(Bn[4]));
    }
    if (f) {
      const q = p.d.slice();
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) p.d[y * p.w + x] = q[y * p.w + p.w - 1 - x];
    }
    out(p);
  };
  prop("rib", 48, 78, rib(0), { ax: 10, ay: 72 });
  prop("rib_r", 48, 78, rib(1), { ax: 38, ay: 72 });
  prop(
    "spine",
    26,
    18,
    (p) => {
      p.disc(13, 9, 11, 7, C(Bn[2]));
      p.disc(11, 8, 8, 4.6, C(Bn[4]));
      p.vl(13, 0, 7, C(Bn[3]));
      p.vl(14, 0, 7, C(Bn[1]));
      p.hl(4, 13, 18, C(Bn[1]));
      out(p);
    },
    { ay: 13 }
  );
  prop(
    "bones",
    22,
    12,
    (p) => {
      p.line(2, 9, 14, 5, C(Bn[3]), 2);
      p.disc(17, 6, 3.2, 3, C(Bn[3]));
      p.set(16, 6, C(Bn[0]));
      p.set(18, 6, C(Bn[0]));
      p.line(5, 4, 12, 10, C(Bn[2]), 2);
      out(p);
    },
    { ay: 9 }
  );
  prop(
    "corpse",
    26,
    13,
    (p) => {
      p.poly([2, 10, 6, 5, 15, 4, 22, 7, 23, 11, 5, 12], C(3947100));
      p.poly([6, 6, 14, 5, 18, 8, 9, 9], C(5526140));
      p.disc(20, 8, 3, 2.6, C(9271944));
      p.hl(18, 6, 4, C(11772072));
      p.line(3, 11, 0, 12, C(Bn[2]));
      p.line(12, 11, 16, 12, C(2762822));
      out(p);
    },
    { ay: 9 }
  );
  prop(
    "lever",
    16,
    22,
    (p) => {
      slab(p, 2, 14, 12, 7, Mt);
      p.line(8, 14, 3, 3, C(Mt[3]), 2);
      p.disc(3, 3, 2.2, 2.2, glow(Cy[1]));
      p.set(2, 2, glow(Cy[3]));
      p.hl(5, 16, 6, glow(Cy[1]));
      out(p);
    },
    { ay: 17 }
  );
  prop(
    "lever_dn",
    16,
    22,
    (p) => {
      slab(p, 2, 14, 12, 7, Mt);
      p.line(8, 14, 13, 6, C(Mt[3]), 2);
      p.disc(13, 5, 2.2, 2.2, glow(Am[1]));
      p.set(12, 4, glow(Am[3]));
      p.hl(5, 16, 6, glow(Am[1]));
      out(p);
    },
    { ay: 17 }
  );
  prop(
    "valve0",
    26,
    30,
    (p) => {
      cyl(p, 11, 16, 4, 12, Mt);
      slab(p, 5, 24, 16, 5, Mt);
      p.rect(9, 13, 8, 4, C(Mt[2]));
      p.hl(9, 13, 8, C(Mt[4]));
      p.hl(9, 16, 8, C(Mt[0]));
      p.rect(11, 6, 4, 7, C(Mt[3]));
      p.vl(11, 6, 7, C(Mt[4]));
      p.vl(14, 6, 7, C(Mt[1]));
      p.rect(12, 7, 2, 2, glow(Cy[2]));
      p.hl(11, 5, 4, C(Mt[4]));
      out(p);
    },
    { ay: 26 }
  );
  prop(
    "valve",
    26,
    30,
    (p) => {
      cyl(p, 11, 16, 4, 12, Mt);
      slab(p, 5, 24, 16, 5, Mt);
      p.ring(13, 11, 9, 3, C(11028558));
      p.ring(13, 10, 9, 1, C(14715510));
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        p.line(13, 11, 13 + Math.cos(a) * 7, 11 + Math.sin(a) * 7, C(11028558));
      }
      p.disc(13, 11, 2.2, 2.2, glow(Cy[2]));
      out(p);
    },
    { ay: 26 }
  );
  prop(
    "winch",
    24,
    20,
    (p) => {
      slab(p, 1, 13, 22, 6, Wd2);
      cyl(p, 4, 5, 3, 9, Wd2);
      cyl(p, 17, 5, 3, 9, Wd2);
      p.rect(5, 6, 14, 5, C(Wd2[3]));
      for (let x = 7; x < 17; x += 2) p.vl(x, 6, 5, C(Wd2[4]));
      p.disc(20, 8, 3, 3, C(Mt[2]));
      p.disc(20, 8, 1.2, 1.2, glow(Cy[2]));
      out(p);
    },
    { ay: 16 }
  );
  prop(
    "chainv",
    7,
    32,
    (p) => {
      for (let y = 0; y < 32; y += 8) {
        p.frame(1, y, 5, 5, C(Mt[2]));
        p.vl(1, y, 5, C(Mt[4]));
        p.vl(3, y + 4, 5, C(Mt[3]));
      }
    },
    { ax: 3, ay: 32 }
  );
  var gearF = (R, rot) => (p) => {
    const c = p.w / 2 - 0.5, k0 = R - 7;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.2832 + rot;
      for (let k = k0 - 2; k < R; k += 0.5)
        for (let w = -4; w <= 4; w += 0.5)
          p.set(
            c + Math.cos(a) * k - Math.sin(a) * w,
            c + Math.sin(a) * k + Math.cos(a) * w,
            C(k > R - 1.6 ? Mt[3] : Mt[2])
          );
    }
    p.disc(c, c, k0, k0, C(Mt[2]));
    p.ring(c, c, k0 - 0.3, 2, C(Mt[3]));
    p.disc(c, c, k0 - 5, k0 - 5, C(Mt[1]));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * 6.2832 + rot;
      for (let k = 4; k < k0 - 3; k += 0.5)
        for (let w = -3; w <= 3; w += 0.5)
          p.set(
            c + Math.cos(a) * k - Math.sin(a) * w,
            c + Math.sin(a) * k + Math.cos(a) * w,
            C(w < -1.6 ? Mt[3] : w > 1.6 ? 4609130 : Mt[2])
          );
    }
    p.disc(c, c, R * 0.24, R * 0.24, C(Mt[2]));
    p.ring(c, c, R * 0.24, 1.4, C(Mt[4]));
    p.disc(c, c, R * 0.1, R * 0.1, C(10512984));
  };
  var gearT = (R, rot) => (p) => {
    const q = new Pix(p.w, p.h);
    gearF(R, rot)(q);
    for (let k = 5; k > 0; k--)
      for (let y = 0; y < p.h - k; y++)
        for (let x = 0; x < p.w; x++) if (q.d[y * p.w + x]) p.d[(y + k) * p.w + x] = C(k > 3 ? 1317418 : 2305088);
    for (let i = 0; i < q.d.length; i++) if (q.d[i]) p.d[i] = q.d[i];
  };
  for (let i = 0; i < 8; i++) prop("gear" + i, 90, 90, gearT(41, i / 8 * 1.0472), { ax: 45, ay: 45 });
  prop("gear", 66, 66, gearF(32, 0.2), { ax: 33, ay: 33 });
  var wheelF = (rot) => (p) => {
    const c = 97.5;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 6.2832 + rot, ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 10; k < 86; k += 0.5)
        for (let w = -2; w <= 2; w += 0.5)
          p.set(c + ca * k - sa * w, c + sa * k + ca * w, C(w < -0.6 ? Wd2[3] : w > 1 ? Wd2[1] : Wd2[2]));
      for (let k = 78; k < 96; k += 0.5)
        for (let w = -9; w <= 1; w += 0.5)
          p.set(c + ca * k - sa * w, c + sa * k + ca * w, C(k > 93 || w < -7.4 || w > 0 ? Wd2[1] : Wd2[2]));
    }
    p.ring(97, 97, 88, 5, C(Wd2[2]));
    p.ring(97, 97, 88, 1, C(Wd2[4]));
    p.ring(97, 97, 84, 1, C(Wd2[0]));
    p.ring(97, 97, 62, 4, C(Wd2[2]));
    p.ring(97, 97, 62, 1, C(Wd2[3]));
    p.ring(97, 97, 59, 1, C(Wd2[0]));
    p.disc(c, c, 14, 14, C(Mt[1]));
    p.ring(97, 97, 14, 2, C(Mt[3]));
    p.disc(c, c, 5, 5, C(Mt[3]));
  };
  for (let i = 0; i < 6; i++) prop("wheel" + i, 196, 196, wheelF(i / 6 * 0.3927), { ax: 98, ay: 98 });
  var rail = (name, post2) => prop(
    name,
    16,
    17,
    (p) => {
      p.rect(0, 13, 16, 3, C(St[2]));
      p.hl(0, 13, 16, C(St[3]));
      p.hl(0, 16, 16, C(St[0]));
      for (const x of [2, 7, 12]) {
        p.rect(x, 7, 3, 6, C(St[1]));
        p.vl(x, 7, 6, C(St[2]));
        p.set(x + 1, 9, C(St[2]));
        p.hl(x, 7, 3, C(St[0]));
      }
      p.rect(0, 3, 16, 4, C(St[2]));
      p.hl(0, 3, 16, C(St[4]));
      p.hl(0, 4, 16, C(St[3]));
      p.hl(0, 6, 16, C(St[1]));
      if (post2) {
        p.rect(4, 0, 8, 17, C(St[2]));
        p.vl(4, 1, 15, C(St[3]));
        p.vl(11, 1, 15, C(St[1]));
        p.rect(3, 0, 10, 3, C(St[3]));
        p.hl(3, 0, 10, C(St[4]));
        p.hl(3, 2, 10, C(St[1]));
        p.hl(4, 16, 8, C(St[0]));
        p.set(7, 8, C(St[1]));
        p.set(8, 8, C(St[1]));
        p.set(7, 9, C(St[4]));
      }
    },
    { ax: 0, ay: 14 }
  );
  rail("rail", 0);
  rail("railpost", 1);
  prop(
    "footbridge",
    100,
    132,
    (p) => {
      const hx = 52, tx = 26, up2 = 74;
      for (let i = 0; i < 8; i++) {
        const y = up2 + 8 + i * 6, c = [Wd2[2], Wd2[3], Wd2[2], Wd2[1]][i & 3];
        p.poly([hx, y, hx, y + 5, tx, y + 5 - up2, tx, y - up2], C(c));
        p.line(hx, y, tx, y - up2, C(Wd2[3]), 1);
        p.line(hx, y + 5, tx, y + 5 - up2, C(Wd2[0]), 1);
      }
      p.poly([tx - 1, 8, tx + 1, 8, tx + 1, 54, tx - 1, 54], C(Wd2[4]));
      p.line(hx - 6, up2 + 0, hx - 6, up2 + 46, C(Mt[1]), 1);
      p.line(tx + 5, 2, tx + 5, 48, C(Mt[1]), 1);
      p.line(hx - 14, up2 - 24, hx - 14, up2 + 22, C(Mt[1]), 1);
      for (const y of [77, 119]) {
        cyl(p, 58, y - 26, 4, 32, Wd2);
        p.hl(57, y - 26, 6, C(Wd2[4]));
        p.rect(60, y - 20, 3, 2, C(Mt[2]));
        const y1 = y === 77 ? 9 : 52;
        for (let k = 0; k <= 46; k++) {
          const t = k / 46;
          p.set(tx + (59 - tx) * t, y1 + (y - 24 - y1) * t + Math.sin(t * Math.PI) * 6, C(k & 1 ? 14268810 : 10254940));
        }
      }
      out(p);
    },
    { ax: 52, ay: 131 }
  );
  prop(
    "trough",
    16,
    112,
    (p) => {
      p.rect(0, 0, 16, 112, C(Wd2[2]));
      p.rect(0, 0, 2, 112, C(Wd2[4]));
      p.vl(2, 0, 112, C(Wd2[0]));
      p.rect(14, 0, 2, 112, C(Wd2[3]));
      p.vl(13, 0, 112, C(Wd2[0]));
      p.rect(3, 0, 10, 112, C(2785166));
      const r = new Random(5);
      for (let i = 0; i < 46; i++) {
        const x = r.integer(4, 11), y = r.integer(0, 104);
        p.vl(x, y, r.integer(3, 9), C(r.chance(0.4) ? 11070698 : 5223355));
      }
      for (let y = 10; y < 112; y += 26) {
        p.rect(0, y, 16, 3, C(Wd2[3]));
        p.hl(0, y + 2, 16, C(Wd2[0]));
      }
    },
    { floor: 1 }
  );
  prop(
    "railw",
    16,
    14,
    (p) => {
      p.rect(0, 2, 16, 2, C(Wd2[3]));
      p.hl(0, 4, 16, C(Wd2[0]));
      p.rect(0, 8, 16, 1, C(Wd2[2]));
      cyl(p, 2, 1, 3, 12, Wd2);
    },
    { ax: 0, ay: 12 }
  );
  prop(
    "bars",
    80,
    80,
    (p) => {
      for (let x = 3; x < 80; x += 9) {
        cyl(p, x, 0, 3, 80, Mt);
      }
      for (const y of [10, 38, 66]) {
        p.rect(0, y, 80, 4, C(Mt[2]));
        p.hl(0, y, 80, C(Mt[4]));
        p.hl(0, y + 3, 80, C(Mt[0]));
        for (let x = 4; x < 80; x += 9) p.set(x, y + 1, C(Mt[4]));
      }
      for (let x = 3; x < 80; x += 9) {
        p.set(x, 79, C(Mt[4]));
        p.set(x + 1, 79, C(Mt[4]));
      }
    },
    { ax: 40, ay: 80 }
  );
  prop(
    "brazier",
    76,
    46,
    (p) => {
      const Z4 = [3023926, 5915728, 8808542, 12097132, 15257490];
      p.poly([4, 14, 72, 14, 58, 34, 18, 34], C(Z4[2]));
      p.poly([4, 14, 30, 14, 30, 34, 18, 34], C(Z4[3]));
      p.disc(37.5, 13, 35, 8, C(Z4[1]));
      p.disc(37.5, 13, 31, 6, C(1840424));
      p.ring(37, 13, 35, 1, C(Z4[4]), 0.23);
      p.hl(12, 24, 52, C(Z4[1]));
      p.hl(12, 25, 52, C(Z4[4]));
      p.rect(26, 34, 24, 6, C(Z4[2]));
      p.hl(26, 34, 24, C(Z4[4]));
      p.rect(20, 40, 36, 5, C(Z4[1]));
      p.hl(20, 40, 36, C(Z4[3]));
      for (const x of [16, 30, 45, 58]) p.disc(x, 19, 2, 2, C(Z4[4]));
      const r = new Random(3);
      for (let i = 0; i < 14; i++) p.rect(r.integer(14, 58), r.integer(9, 15), r.integer(2, 6), 2, C(3812412));
      out(p);
    },
    { ay: 42 }
  );
  prop(
    "maw",
    64,
    66,
    (p) => {
      const dk = C(722966);
      for (let y = 11; y < 44; y++)
        for (let x = 7; x < 57; x++) {
          const q = (y - 11) / 33, e = Math.min(x - 7, 56 - x) / 9, d = 1 - q * 1.15 + Math.max(0, 0.5 - e) * 0.5;
          if (((x & 1) * 2 + (y & 1) * 3 + ((x >> 1) + (y >> 1) & 1) * 0.5 + 0.4) / 6 < d) p.set(x, y, dk);
        }
      for (const x of [0, 56]) {
        for (let i = 0; i < 8; i++)
          for (let y = 9; y < 64; y++) p.set(x + i, y, C(St[i < 1 ? 3 : i < 3 ? 4 : i < 6 ? 2 : 1]));
        for (const y of [22, 37, 52]) {
          p.hl(x, y, 8, C(St[1]));
          p.hl(x, y + 1, 8, C(St[4]));
        }
        p.rect(x - 1, 59, 10, 6, C(St[2]));
        p.hl(x - 1, 59, 10, C(St[4]));
        p.hl(x - 1, 64, 10, C(St[0]));
      }
      slab(p, 0, 2, 64, 9, St);
      p.hl(0, 1, 64, C(St[4]));
      for (const x of [14, 29, 44]) {
        p.rect(x, 4, 6, 4, C(St[1]));
        p.hl(x, 8, 6, C(St[3]));
      }
      for (let x = 6; x < 58; x++) {
        const y = 13 + Math.sin((x - 6) / 52 * Math.PI) * 5 | 0;
        p.set(x, y, C(x >> 1 & 1 ? 14267002 : 10121288));
        p.set(x, y + 1, C(x >> 1 & 1 ? 10121288 : 14267002));
        p.set(x, y + 2, C(5913914));
      }
      for (const x of [15, 25, 37, 47]) {
        const y = 16 + Math.sin((x - 6) / 52 * Math.PI) * 5 | 0;
        p.rect(x, y, 3, 3, C(Bn[4]));
        p.rect(x - 1, y + 3, 3, 3, C(Bn[3]));
        p.rect(x, y + 6, 3, 3, C(Bn[4]));
      }
      out(p);
    },
    { ax: 32, ay: 64 }
  );
  prop(
    "wrail",
    18,
    14,
    (p) => {
      for (const y of [3, 8]) {
        p.hl(0, y, 17, C(Wd2[3]));
        p.hl(0, y + 1, 17, C(Wd2[1]));
      }
      for (const x of [1, 9]) {
        p.rect(x, 1, 2, 11, C(Wd2[2]));
        p.vl(x, 1, 11, C(Wd2[4]));
        p.hl(x, 0, 2, C(Wd2[4]));
      }
      out(p);
    },
    { ax: 0, ay: 11 }
  );
  prop(
    "bellF",
    74,
    52,
    (p) => {
      const B5 = [3023926, 5915728, 8808542, 12097132, 15257490], cx = 15, cy = 24, R = 21, L2 = 60, r = new Random(41);
      for (let y = 0; y < 52; y++)
        for (let x = 0; x < 74; x++) {
          for (let k = 0; k < 1; k++) {
            const v0 = (y - cy) / R;
            if (Math.abs(v0) >= 1) continue;
            const e0 = Math.sqrt(1 - v0 * v0) * 8, ax = x - e0;
            if (ax < cx - 8 || x < cx) continue;
            const t = (x - cx) / (L2 - cx);
            const rr2 = R * (1 - 0.16 * Math.pow(Math.max(0, t), 1.6)) * (t > 0.82 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.82) / 0.24, 2))) : 1);
            const v = (y - cy - (R - rr2) * 0.35) / rr2;
            if (Math.abs(v) >= 1 || t > 1.02) continue;
            const e = Math.sqrt(1 - v * v) * 8, s = x - e;
            const q = v + (vnoise(x * 0.16, y * 0.2, 5) - 0.5) * 0.16;
            let c = q < -0.86 ? 2 : q < -0.42 ? 4 : q < -0.05 ? 3 : q < 0.36 ? 2 : q < 0.74 ? 1 : 0;
            const band = [18, 21, 36, 39, 52].some((b) => Math.abs(s - b) < 0.8), hi = [19, 37, 53].some((b) => Math.abs(s - b) < 0.8);
            if (band) c = Math.max(0, c - 1);
            else if (hi) c = Math.min(4, c + 1);
            if (s > 40 && s < 51 && Math.floor(s) % 4 === 1 && Math.floor((v + 1) * 9) % 3 === 1) c = Math.min(4, c + 1);
            p.set(x, y, C(B5[c]));
          }
        }
      for (let y = 0; y < 52; y++)
        for (let x = 0; x < 30; x++) {
          const q = Math.hypot((x - cx) / 9, (y - cy) / (R + 1));
          if (q > 1) continue;
          const a = (y - cy) / R;
          p.set(
            x,
            y,
            C(
              q > 0.86 ? a < -0.1 ? B5[4] : a < 0.45 ? B5[3] : B5[2] : q > 0.76 ? B5[1] : x > cx + 2 && a > -0.3 ? 2760760 : x > cx - 2 ? 1906224 : 1314596
            )
          );
        }
      for (const [x, y] of [
        [22, 34],
        [23, 33],
        [24, 33],
        [25, 32],
        [26, 31],
        [27, 31],
        [28, 30],
        [29, 29],
        [30, 29],
        [31, 27],
        [32, 27],
        [33, 26],
        [34, 26],
        [35, 25]
      ]) {
        p.set(x, y, C(1314596));
        p.set(x, y + 1, C(B5[1]));
        p.set(x + 1, y - 1, C(B5[4]));
      }
      p.disc(20.5, 36, 3.2, 3.2, C(1314596));
      p.disc(21, 38, 1.8, 1.6, 0);
      p.rect(60, 18, 5, 12, C(B5[1]));
      p.rect(65, 15, 5, 5, C(B5[2]));
      p.rect(65, 28, 5, 5, C(B5[1]));
      p.rect(68, 19, 3, 10, C(B5[2]));
      p.hl(61, 18, 4, C(B5[3]));
      p.hl(65, 15, 5, C(B5[4]));
      for (let i = 0; i < 46; i++) {
        const x = r.integer(26, 58), y = 3 + Math.abs(x - 42) * 0.16 + r.integer(0, 5) | 0;
        p.set(x, y, C(Tl[r.integer(1, 3)]));
        p.set(x + 1, y, C(Tl[r.integer(1, 2)]));
      }
      for (const x of [31, 46, 53])
        for (let j = 0; j < 7 + x % 5; j++) p.set(x + (j % 3 === 2 ? 1 : 0), 7 + j, C(Tl[2]));
      p.poly([24, 47, 58, 44, 60, 48, 25, 51], C(Wd2[2]));
      p.line(25, 47, 58, 44, C(Wd2[4]));
      p.line(26, 50, 58, 47, C(Wd2[0]));
      p.poly([4, 46, 20, 44, 21, 48, 5, 50], C(Wd2[2]));
      p.line(5, 46, 20, 44, C(Wd2[3]));
      out(p);
    },
    { ax: 36, ay: 47 }
  );
  prop(
    "bellframe",
    92,
    84,
    (p) => {
      const post2 = (x, h, w = 6) => {
        for (let i = 0; i < w; i++)
          for (let y = 82 - h; y < 82; y++) p.set(x + i, y, C(Pk[i < 1 ? 1 : i < 3 ? 2 : i < 5 ? 1 : 0]));
        p.rect(x - 2, 77, w + 4, 6, C(St[2]));
        p.hl(x - 2, 77, w + 4, C(St[4]));
        p.hl(x - 2, 82, w + 4, C(St[0]));
      };
      post2(8, 66);
      post2(76, 44);
      for (let i = 0; i < 6; i++) p.vl(76 + i, 38, [3, 1, 4, 2, 5, 3][i], 0);
      p.poly([2, 14, 46, 21, 47, 28, 2, 20], C(Pk[1]));
      p.line(2, 14, 46, 21, C(Pk[3]), 1);
      p.line(3, 20, 46, 27, C(Pk[0]), 1);
      for (const [x, y] of [
        [46, 21],
        [47, 23],
        [48, 22],
        [49, 24],
        [47, 26],
        [48, 25]
      ])
        p.set(x, y, C(Wd2[3]));
      p.poly([0, 8, 26, 10, 27, 15, 0, 13], C(St[1]));
      p.hl(0, 8, 14, C(St[3]));
      p.line(0, 8, 26, 10, C(St[3]));
      p.rect(8, 40, 6, 3, C(Bn[2]));
      p.rect(8, 42, 6, 1, C(Bn[0]));
      p.vl(40, 28, 12, C(Mt[2]));
      p.vl(41, 28, 9, C(Mt[1]));
      for (let y = 29; y < 40; y += 3) p.set(40, y, C(Mt[4]));
      p.poly([50, 74, 84, 60, 86, 64, 53, 79], C(Pk[1]));
      p.line(50, 74, 84, 60, C(Pk[3]), 1);
      p.line(53, 79, 86, 64, C(Pk[0]), 1);
      out(p);
    },
    { ax: 46, ay: 80 }
  );
  prop(
    "bell",
    40,
    50,
    (p) => {
      cyl(p, 5, 14, 30, 30, [3023926, 5915728, 8808542, 12097132, 15257490]);
      p.disc(20, 14, 15, 11, C(8808542));
      p.disc(17, 12, 10, 7, C(12097132));
      p.hl(3, 43, 34, C(15257490));
      p.rect(3, 44, 34, 4, C(8808542));
      p.hl(3, 47, 34, C(3023926));
      p.hl(5, 28, 30, C(5915728));
      p.hl(5, 30, 30, C(15257490));
      p.rect(17, 0, 6, 4, C(5915728));
      for (const x of [9, 16, 23, 30]) for (const y of [20, 24]) p.set(x, y, C(15257490));
      out(p);
    },
    { ay: 48 }
  );
  var FG = C(724522);
  var FG2 = C(1251904);
  var FGL = C(3820686);
  var fgRim = (p) => {
    const q = p.d.slice();
    for (let y = 1; y < p.h; y++)
      for (let x = 1; x < p.w; x++)
        if (q[y * p.w + x] && (!q[(y - 1) * p.w + x] || !q[y * p.w + x - 1])) p.d[y * p.w + x] = FGL;
  };
  prop(
    "fg1",
    200,
    130,
    (p) => {
      for (const [x0, h, s] of [
        [30, 112, 1],
        [92, 126, 1.2],
        [150, 104, 0.9]
      ])
        for (let t = 0; t <= 1; t += 3e-3) {
          const a = -0.1 + t * 1.7, x = x0 + (1 - Math.cos(a)) * 34 * s, y = 132 - Math.sin(Math.min(1.57, a + 0.1)) * h, w = 10 * s * (1 - t * 0.7);
          p.disc(x, y, w, w, FG);
          if (w > 3) p.disc(x + w * 0.3, y, w * 0.45, w * 0.5, FG2);
        }
      fgRim(p);
    },
    { ay: 130 }
  );
  prop(
    "fg2",
    170,
    130,
    (p) => {
      const r = new Random(12);
      for (const [x, y, w] of [
        [44, 34, 30],
        [118, 62, 22]
      ]) {
        p.rect(x - 4, y, 9, 130 - y, FG);
        p.disc(x, y, w, w * 0.5, FG);
        p.disc(x + 4, y + 3, w * 0.6, w * 0.2, FG2);
      }
      for (let i = 0; i < 22; i++) {
        const x = r.integer(6, 164), t = r.integer(40, 96), l = x + r.integer(-9, 9);
        p.line(x, 129, l, t, FG, 2);
        p.line(l, t, l + r.integer(-3, 3), t - 6, FG, 1);
        if (i % 3 === 0) p.rect(l - 1, t - 2, 4, 10, FG);
      }
      fgRim(p);
    },
    { ay: 130, sway: 0.4 }
  );
  prop(
    "mural",
    224,
    160,
    (p) => {
      const cx = 111.5, cy = 79.5, ln2 = C(6050936), l2 = C(11183037), au = C(10517090);
      const ring = (r2, c, t = 1) => {
        for (let a = 0; a < 6.2832; a += 0.5 / r2)
          for (let k = 0; k < t; k++) p.set(cx + Math.cos(a) * (r2 - k), cy + Math.sin(a) * (r2 - k) * 0.72, c);
      };
      ring(108, ln2, 2);
      ring(105, l2);
      ring(96, ln2);
      ring(72, ln2, 2);
      ring(69, l2);
      ring(40, ln2, 2);
      ring(37, au);
      ring(22, ln2);
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * 6.2832;
        const f = (r2, c) => p.set(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.72, c);
        for (let r2 = 97; r2 < 104; r2++) f(r2, i % 4 ? ln2 : au);
        if (i % 4 === 0) for (let r2 = 41; r2 < 70; r2++) f(r2, ln2);
      }
      for (let i = 0; i < 16; i++) {
        const a = (i + 0.5) / 16 * 6.2832, x = Math.round(cx + Math.cos(a) * 84), y = Math.round(cy + Math.sin(a) * 84 * 0.72);
        p.frame(x - 3, y - 3, 7, 7, ln2);
        p.set(x, y, au);
        if (i % 2) {
          p.hl(x - 1, y - 1, 3, ln2);
          p.hl(x - 1, y + 1, 3, ln2);
        } else p.vl(x, y - 1, 3, au);
      }
      const r = new Random(5);
      for (let i = 0; i < 900; i++) {
        const x = r.integer(0, 223), y = r.integer(0, 159);
        if (vnoise(x / 14, y / 14, 3) > 0.56) p.rect(x, y, 3, 2, 0);
      }
    },
    { floor: 1 }
  );
  prop(
    "liftmark",
    48,
    48,
    (p) => {
      p.frame(0, 0, 48, 48, C(3946072));
      p.frame(1, 1, 46, 46, C(10722742));
      p.frame(4, 4, 40, 40, C(4998760));
      p.frame(9, 9, 30, 30, C(4998760));
      for (const [x, y] of [
        [4, 4],
        [36, 4],
        [4, 36],
        [36, 36]
      ]) {
        p.rect(x + 1, y + 1, 6, 6, C(6050936));
        p.rect(x + 2, y + 2, 4, 4, C(2597040));
      }
      for (let i = 0; i < 10; i++) {
        p.hl(23 - i, 14 + i, 2 * i + 2, C(i > 7 ? 3946072 : 6050936));
      }
      p.rect(20, 24, 8, 9, C(6050936));
    },
    { floor: 1 }
  );
  prop(
    "grate",
    48,
    48,
    (p) => {
      p.disc(23.5, 23.5, 23, 23, C(St[1]));
      p.disc(23.5, 23.5, 21, 21, C(1183010));
      p.disc(23.5, 27, 14, 13, half(1722972));
      p.disc(23.5, 29, 7, 6, half(2914952));
      for (let i = 4; i < 48; i += 8)
        for (let k = 0; k < 48; k++) {
          const f = (x, y, c) => {
            if (Math.hypot(x - 23.5, y - 23.5) < 21) p.set(x, y, c);
          };
          f(i, k, C(Mt[2]));
          f(i + 1, k, C(Mt[1]));
          f(k, i, C(Mt[3]));
          f(k, i + 1, C(Mt[1]));
        }
      p.ring(23, 23, 23, 3, C(St[2]));
      p.ring(23, 23, 23, 1, C(St[4]));
    },
    { floor: 1 }
  );
  prop(
    "grate_open",
    48,
    48,
    (p) => {
      p.disc(23.5, 23.5, 23, 23, C(St[1]));
      p.disc(23.5, 23.5, 21, 21, C(854296));
      p.ring(23, 23, 23, 3, C(St[2]));
      p.ring(23, 23, 23, 1, C(St[4]));
    },
    { floor: 1 }
  );
  for (let k = 1; k <= 4; k++)
    prop(
      "moss" + k,
      32 + k * 8,
      24 + k * 6,
      (p) => {
        const r = new Random(k * 9);
        p.each((x, y) => {
          const d = Math.hypot((x - p.w / 2) / p.w * 2, (y - p.h / 2) / p.h * 2);
          const n = vnoise(x / 7, y / 7, k * 5) * 0.8 + (hash(x, y, k) - 0.5) * 0.16;
          return n > 0.3 + d * 0.5 ? C(mixHex(n > 0.62 + d * 0.3 ? Tl[2] : Tl[1], 7302012, 0.34)) : 0;
        });
        for (let i = 0; i < 26; i++) {
          const x = r.integer(1, p.w - 2), y = r.integer(2, p.h - 2);
          if (p.get(x, y)) {
            p.set(x, y, C(Tl[3]));
            p.set(x, y - 1, C(r.chance(0.3) ? Tl[4] : Tl[3]));
          }
        }
      },
      { floor: 1 }
    );
  for (const [k, rx, ry] of [
    [1, 3.6, 1.7],
    [2, 2.8, 1.5],
    [3, 3.2, 1.6],
    [4, 3, 1.5],
    [5, 6.75, 4]
  ])
    prop(
      "mud" + k,
      Math.round(rx * 32),
      Math.round(ry * 32),
      (p) => {
        const f = (x, y) => k === 5 && y < 54 && x > 83 && x < 132 ? 0 : 1 - Math.hypot((x - p.w / 2) / p.w * 2, (y - p.h / 2) / p.h * 2) + (vnoise(x / 9 + k * 7, y / 7, k * 5) - 0.5) * 0.34;
        p.each((x, y) => {
          const v = f(x, y);
          if (v < 0.06) return 0;
          if (v < 0.12) return C(4801378);
          const n = vnoise(x / 14, y / 6, k * 3);
          return C(v < 0.17 ? 2497076 : n > 0.64 ? 4930134 : n > 0.38 ? 3877960 : 3220543);
        });
        const r = new Random(k * 41);
        for (let i = 0; i < 15 * rx; i++) {
          const x = r.integer(2, p.w - 8), y = r.integer(2, p.h - 3), w = r.integer(2, 6);
          if (f(x, y) > 0.2 && f(x + w, y) > 0.2) {
            p.hl(x, y, w, C(7692682));
            if (r.chance(0.35)) p.hl(x + 1, y - 1, w - 1, C(10521776));
          }
        }
        for (let i = 0; i < 5; i++) {
          const x = r.integer(8, p.w - 9), y = r.integer(5, p.h - 6);
          if (f(x, y) > 0.3) {
            p.ring(x, y, 3, 1, C(7692682));
            p.set(x - 1, y - 1, C(12035012));
          }
        }
      },
      { floor: 1 }
    );
  for (let k = 1; k <= 3; k++)
    prop(
      "crack" + k,
      40,
      28,
      (p) => {
        const r = new Random(k * 17);
        for (let i = 0; i < 3; i++) crack(p, r, 20, 14, 26, C(3946066), C(10130606));
      },
      { floor: 1 }
    );
  for (let k = 1; k <= 2; k++)
    prop(
      "petals" + k,
      48,
      40,
      (p) => {
        const r = new Random(k * 23);
        for (let i = 0; i < 70; i++) {
          const x = r.integer(0, 47), y = r.integer(0, 39);
          if (Math.hypot((x - 24) / 24, (y - 20) / 20) < r.next() * 1.2) {
            p.set(x, y, C(r.pick([Pk[2], Pk[3], Pk[4]])));
            if (r.chance(0.4)) p.set(x + 1, y, C(Pk[2]));
          }
        }
      },
      { floor: 1 }
    );
  prop(
    "beamx",
    16,
    5,
    (p) => {
      p.rect(0, 0, 16, 5, C(Wd2[3]));
      p.hl(0, 0, 16, C(Wd2[4]));
      p.hl(0, 1, 16, C(10517618));
      p.hl(0, 4, 16, C(Wd2[1]));
      p.vl(15, 0, 5, C(Wd2[2]));
      p.set(3, 2, C(Wd2[1]));
      p.set(11, 2, C(Wd2[1]));
      p.hl(5, 3, 4, C(Wd2[2]));
    },
    { floor: 1 }
  );
  prop(
    "beamy",
    5,
    16,
    (p) => {
      p.rect(0, 0, 5, 16, C(Wd2[3]));
      p.vl(0, 0, 16, C(Wd2[4]));
      p.vl(1, 0, 16, C(10517618));
      p.vl(4, 0, 16, C(Wd2[1]));
      p.hl(0, 15, 5, C(Wd2[2]));
      p.set(2, 3, C(Wd2[1]));
      p.set(2, 11, C(Wd2[1]));
      p.vl(3, 5, 4, C(Wd2[2]));
    },
    { floor: 1 }
  );
  prop(
    "rug",
    48,
    128,
    (p) => {
      const a = C(4534361), b = C(3285829), g = C(12620636);
      p.rect(0, 0, 48, 128, a);
      for (let y = 0; y < 128; y++) {
        p.set(0, y, b);
        p.set(47, y, b);
        p.set(3, y, g);
        p.set(44, y, g);
        if (y % 4 < 2) {
          p.set(5, y, g);
          p.set(42, y, g);
        }
      }
      for (let k = 0; k < 4; k++) {
        const y = 16 + k * 32;
        for (let i = 0; i < 12; i++) {
          p.set(23 - i, y - 12 + i, g);
          p.set(24 + i, y - 12 + i, g);
          p.set(23 - i, y + 12 - i, g);
          p.set(24 + i, y + 12 - i, g);
        }
        p.rect(21, y - 3, 6, 6, b);
        p.rect(22, y - 2, 4, 4, g);
      }
      const r = new Random(2);
      for (let i = 0; i < 26; i++) {
        const x = r.integer(6, 40), y = r.integer(0, 124);
        p.rect(x, y, r.integer(2, 6), r.integer(1, 3), b);
      }
      for (let i = 0; i < 14; i++) p.rect(r.chance(0.5) ? 0 : 44, r.integer(0, 125), 4, r.integer(1, 3), 0);
    },
    { floor: 1 }
  );
  prop(
    "arena",
    336,
    304,
    (p) => {
      const cx = 167.5, cy = 151.5, l = C(3091018), h = C(8025240), g = C(10122332), k = 0.9;
      const ring = (r2, c, t = 1) => {
        for (let a = 0; a < 6.2832; a += 0.4 / r2)
          for (let i = 0; i < t; i++) p.set(cx + Math.cos(a) * (r2 - i), cy + Math.sin(a) * (r2 - i) * k, c);
      };
      ring(160, l, 3);
      ring(156, g);
      ring(140, l, 2);
      ring(137, h);
      ring(96, l, 3);
      ring(92, g);
      ring(56, l, 2);
      ring(53, h);
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * 6.2832;
        for (let r2 = 141; r2 < 156; r2++)
          if (i % 2 || r2 > 150) p.set(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * k, i % 4 ? l : g);
      }
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.2832;
        for (let r2 = 97; r2 < 137; r2++)
          for (let w = -1; w < 1; w++)
            p.set(cx + Math.cos(a) * r2 - Math.sin(a) * w, cy + (Math.sin(a) * r2 + Math.cos(a) * w) * k, l);
        const b = a + 0.2618, X = cx + Math.cos(b) * 117, Y = cy + Math.sin(b) * 117 * k;
        for (let q = 0; q < 6.28; q += 0.08) {
          p.set(X + Math.cos(q) * 10, Y + Math.sin(q) * 9, l);
          p.set(X + Math.cos(q) * 7, Y + Math.sin(q) * 6, g);
        }
        p.disc(X, Y, 2, 2, g);
      }
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * 6.2832, a2 = a + 0.13;
        for (let t = 0; t <= 1; t += 0.02) {
          const r2 = 57 + t * 36, b = t < 0.5 ? a + (a2 - a) * t * 2 : a2 + (a - a2) * (t - 0.5) * 2;
          p.set(cx + Math.cos(b) * r2, cy + Math.sin(b) * r2 * k, i % 2 ? l : h);
        }
      }
      const r = new Random(5);
      for (let i = 0; i < 1500; i++) {
        const x = r.integer(0, 335), y = r.integer(0, 303);
        if (vnoise(x / 18, y / 18, 8) > 0.62) p.rect(x, y, 3, 2, 0);
      }
    },
    { floor: 1 }
  );
  prop(
    "scorch",
    40,
    30,
    (p) => {
      p.each((x, y) => {
        const d = Math.hypot((x - 20) / 20, (y - 15) / 15), n = vnoise(x / 5, y / 5, 3);
        return n > 0.25 + d * 0.7 ? C(2760504) : 0;
      });
    },
    { floor: 1 }
  );
  for (let k = 1; k <= 3; k++)
    prop(
      "lip" + k,
      16,
      14,
      (p) => {
        const r = new Random(k * 57);
        for (let x = 0; x < 16; x++) {
          const e = Math.min(x, 15 - x), l = 3 + Math.round(vnoise(x / 3.2, k * 3, 7) * 5) + (r.chance(0.22) ? 3 : 0) - (e < 1 ? 1 : 0);
          for (let y = 0; y < l; y++) p.set(x, y, C(y < 2 ? Tl[3] : y > l - 2 ? Tl[1] : r.chance(0.24) ? Tl[3] : Tl[2]));
          p.set(x, l, C(1386298));
          if (r.chance(0.5)) p.set(x, l + 1, C(1844288));
          if (r.chance(0.12)) p.set(x, 1, C(Tl[4]));
        }
      },
      { face: 1 }
    );
  prop(
    "ridge",
    16,
    11,
    (p) => {
      const R = [3086128, 5580862, 9060949, 11951974, 14916230];
      p.rect(0, 0, 16, 1, C(R[0]));
      p.rect(0, 1, 16, 1, C(R[4]));
      p.rect(0, 2, 16, 3, C(R[3]));
      p.rect(0, 5, 16, 2, C(R[2]));
      p.rect(0, 7, 16, 1, C(R[1]));
      p.rect(0, 8, 16, 3, C(R[0]));
      for (const x of [0, 8]) {
        p.vl(x, 1, 7, C(R[1]));
        p.vl(x + 1, 1, 6, C(R[4]));
      }
    },
    { floor: 1 }
  );
  prop(
    "ridgecap",
    11,
    16,
    (p) => {
      const R = [3086128, 5580862, 9060949, 11951974, 14916230];
      p.disc(5, 7, 5, 6.4, C(R[0]));
      p.disc(5, 6.4, 4, 5.2, C(R[2]));
      p.disc(4.4, 5.6, 2.8, 3.6, C(R[3]));
      p.ring(5, 6, 2, 1, C(R[1]));
      p.set(3, 2, C(R[4]));
      p.set(4, 2, C(R[4]));
      p.rect(1, 12, 9, 3, C(R[0]));
    },
    { floor: 1 }
  );
  prop(
    "eave",
    16,
    8,
    (p) => {
      const R = [2757680, 5580862, 9060949, 11951974, 14453374];
      p.rect(0, 0, 16, 2, C(R[1]));
      for (const x of [0, 8]) {
        p.rect(x + 1, 0, 6, 5, C(R[2]));
        p.rect(x + 2, 0, 3, 4, C(R[3]));
        p.set(x + 2, 1, C(R[4]));
        p.hl(x + 2, 5, 4, C(R[1]));
        p.vl(x + 7, 0, 5, C(R[0]));
        p.vl(x, 0, 5, C(R[0]));
      }
      p.rect(0, 6, 16, 2, C(R[0]));
    },
    { face: 1 }
  );
  prop(
    "noren",
    32,
    17,
    (p) => {
      const I = [1317950, 2109546, 3099284, 5010620];
      p.rect(0, 0, 32, 2, C(Wd2[3]));
      p.hl(0, 2, 32, C(Wd2[0]));
      for (const [x, w] of [
        [1, 9],
        [11, 10],
        [22, 9]
      ])
        for (let i = 0; i < w; i++) {
          const l = 12 - (i === 0 || i === w - 1 ? 1 : 0) + ((x + i) % 5 === 0 ? 1 : 0);
          p.vl(x + i, 3, l, C(i === 0 ? I[3] : i === w - 1 ? I[0] : i % 4 === 3 ? I[1] : I[2]));
        }
      p.ring(15.5, 8, 3.4, 1, C(Bn[4]));
      p.rect(15, 7, 2, 3, C(Bn[4]));
      for (const x of [5, 26]) {
        p.vl(x, 6, 5, C(Bn[3]));
        p.hl(x - 1, 8, 3, C(Bn[3]));
      }
    },
    { face: 1, sw: 1 }
  );
  prop(
    "jizo",
    14,
    21,
    (p) => {
      slab(p, 1, 15, 12, 4, St);
      p.poly([3, 15, 11, 15, 10, 8, 4, 8], C(St[2]));
      p.vl(4, 9, 6, C(St[3]));
      p.disc(6.5, 5, 3.6, 3.8, C(St[2]));
      p.disc(5.8, 4.4, 2.6, 2.8, C(St[3]));
      p.set(5, 3, C(St[4]));
      p.set(5, 5, C(St[0]));
      p.set(8, 5, C(St[0]));
      p.poly([3, 8, 11, 8, 9, 13, 5, 13], C(11546686));
      p.hl(3, 8, 8, C(14829628));
      p.hl(5, 13, 4, C(7610414));
      p.hl(2, 18, 4, C(Tl[2]));
      out(p);
    },
    { ay: 18 }
  );
  prop(
    "rope",
    112,
    26,
    (p) => {
      for (let x = 0; x < 112; x++) {
        const t = x / 111, y = 3 + Math.sin(t * Math.PI) * 8, w = 2.2 + Math.sin(t * Math.PI) * 2.6;
        for (let j = -w; j <= w; j++)
          p.set(
            x,
            y + j,
            C((x + Math.round(j)) % 5 < 2 ? 9071172 : j < -w * 0.3 ? 15784868 : j > w * 0.5 ? 7032378 : 13610610)
          );
      }
      for (const x of [18, 42, 68, 92]) {
        let y = 10 + Math.sin(x / 111 * Math.PI) * 4;
        for (let k = 0; k < 3; k++) {
          p.rect(x + (k & 1 ? 3 : 0), y, 4, 4, C(k & 1 ? Bn[3] : Bn[4]));
          p.hl(x + (k & 1 ? 3 : 0), y + 3, 4, C(Bn[2]));
          y += 4;
        }
      }
      for (const x of [30, 56, 80])
        for (let i = -2; i <= 2; i++)
          p.vl(x + i, 9 + Math.sin(x / 111 * Math.PI) * 5, 9 - Math.abs(i) * 2, C(i < 0 ? 13610610 : 9071172));
    },
    { face: 1, sw: 1 }
  );
  var stringF = (lit) => (p) => {
    const n = 6;
    for (let x = 0; x < p.w; x++) p.set(x, 2 + Math.sin(x / (p.w - 1) * Math.PI) * 9, C(2759728));
    for (let i = 0; i < n; i++) {
      const x = 8 + i * 18, y = Math.round(3 + Math.sin(x / (p.w - 1) * Math.PI) * 9), on = lit && (i === 1 || i === 4);
      const g = on ? [glow(Am[1]), glow(Am[2]), glow(Am[3])] : [C(5978700), C(9198178), C(12094084)];
      p.hl(x - 2, y, 4, C(2759728));
      p.rect(x - 4, y + 1, 8, 8, g[0]);
      p.rect(x - 3, y + 1, 5, 8, g[1]);
      p.rect(x - 2, y + 2, 2, 6, g[2]);
      for (const j of [3, 6]) p.hl(x - 4, y + j, 8, on ? half(14186540) : C(4993088));
      p.hl(x - 2, y + 9, 4, C(2759728));
      p.vl(x, y + 10, 2, C(13000825));
    }
  };
  prop("string", 112, 26, stringF(0), { ax: 56, ay: 26 });
  prop("string_on", 112, 26, stringF(1), { ax: 56, ay: 26 });
  var win = (lit) => (p) => {
    p.rect(1, 1, 14, 20, C(Wd2[1]));
    p.frame(1, 1, 14, 20, C(Wd2[0]));
    p.hl(1, 1, 14, C(Wd2[3]));
    const g = lit ? [glow(Am[1]), glow(Am[2])] : [C(1840432), C(2497854)];
    p.rect(3, 3, 10, 15, g[0]);
    p.rect(4, 4, 8, 10, g[1]);
    p.vl(7, 3, 15, C(Wd2[1]));
    p.vl(8, 3, 15, C(Wd2[0]));
    p.hl(3, 9, 10, C(Wd2[1]));
    p.hl(0, 21, 16, C(Wd2[2]));
    p.hl(0, 22, 16, C(Wd2[0]));
  };
  prop("win", 16, 23, win(0), { face: 1 });
  prop("win_on", 16, 23, win(1), { face: 1 });
  prop(
    "winbig",
    32,
    52,
    (p) => {
      p.rect(2, 8, 28, 42, C(1709104));
      p.disc(16, 10, 14, 9, C(1709104));
      p.ring(16, 10, 14, 1, C(St[3]));
      for (let y = 10; y < 50; y++) {
        p.set(2, y, C(St[3]));
        p.set(29, y, C(St[1]));
      }
      for (let y = 4; y < 50; y += 8) for (let x = 3; x < 29; x++) if (p.get(x, y)) p.set(x, y, C(Mt[1]));
      for (let x = 9; x < 29; x += 7) for (let y = 2; y < 50; y++) if (p.get(x, y)) p.set(x, y, C(Mt[1]));
      for (const [x, y] of [
        [4, 13],
        [18, 21],
        [11, 37],
        [25, 29]
      ]) {
        p.rect(x, y, 4, 6, half(4214906));
      }
      p.rect(0, 50, 32, 2, C(St[3]));
    },
    { face: 1 }
  );
  var door = (lit, bar2) => (p) => {
    p.rect(0, 0, 32, 40, C(Wd2[0]));
    p.rect(2, 2, 28, 38, C(Wd2[2]));
    for (let x = 2; x < 30; x += 7) {
      p.vl(x, 2, 38, C(Wd2[1]));
      p.vl(x + 1, 2, 38, C(Wd2[3]));
    }
    p.vl(15, 2, 38, C(Wd2[0]));
    p.vl(16, 2, 38, C(Wd2[0]));
    for (const y of [8, 28]) {
      p.rect(2, y, 28, 3, C(Mt[1]));
      p.hl(2, y, 28, C(Mt[3]));
    }
    p.rect(12, 18, 2, 4, C(Mt[3]));
    p.rect(18, 18, 2, 4, C(Mt[3]));
    if (lit) p.rect(14, 12, 4, 2, glow(Cy[1]));
    if (bar2) {
      p.rect(0, 20, 32, 5, C(Wd2[3]));
      p.hl(0, 20, 32, C(Wd2[4]));
      p.hl(0, 24, 32, C(Wd2[0]));
    }
  };
  prop("door", 32, 40, door(0, 0), { face: 1 });
  prop("door_bar", 32, 40, door(1, 1), { face: 1 });
  prop(
    "creeper",
    38,
    54,
    (p) => {
      const r = new Random(77), D = [2497066, 4074550, 6046274, 8019020, 9992282].map((h) => C(h));
      for (let k = 0; k < 15; k++) {
        let x = r.between(0, 37);
        const l = r.integer(34, 53), s = k & 1;
        for (let y = 0; y < l; y++) {
          x += Math.sin(y * 0.23 + k * 1.7) * 0.55 + r.between(-0.35, 0.35);
          p.set(x, y, D[1 + s]);
          p.set(x + 1, y, D[s ? 1 : 0]);
          if (r.chance(0.2)) {
            const q = r.chance(0.5) ? 1 : -1;
            p.set(x + q, y, D[3]);
            p.set(x + q * 2, y - 1, D[r.chance(0.4) ? 4 : 3]);
            p.set(x + q * 2, y, D[2]);
          }
        }
      }
      for (let k = 0; k < 9; k++) {
        let y = 3 + k * 5.6 + r.between(-2, 2);
        for (let x = 0; x < 38; x++) {
          y += Math.sin(x * 0.3 + k) * 0.45;
          p.set(x, y, D[k % 3 ? 1 : 2]);
          if (r.chance(0.14)) {
            p.set(x, y - 1, D[3]);
            p.set(x + 1, y - 1, D[4]);
          }
        }
      }
      p.rect(0, 0, 38, 2, D[1]);
      for (let x = 0; x < 38; x += 3) p.rect(x, 2, 2, r.integer(1, 4), D[2]);
    },
    { ax: 0, ay: 0 }
  );
  for (let k = 1; k <= 3; k++)
    prop(
      "vine" + k,
      26,
      34 + k * 12,
      (p) => {
        const r = new Random(k * 41);
        for (let i = 0; i < 7; i++) {
          let x = r.integer(2, 23);
          const l = r.integer(p.h * 0.3, p.h - 1);
          for (let y = 0; y < l; y++) {
            if (r.chance(0.25)) x += r.integer(-1, 1);
            p.set(x, y, C(y < l * 0.5 ? Tl[1] : Tl[2]));
            if (y % 3 === i % 3) {
              p.set(x - 1, y, C(Tl[2]));
              p.set(x + 1, y + 1, C(Tl[y > l * 0.6 ? 3 : 2]));
            }
          }
          p.set(x, l, C(Tl[3]));
        }
        p.rect(0, 0, 26, 2, C(Tl[1]));
        for (let x = 0; x < 26; x += 2) p.set(x, 0, C(Tl[3]));
      },
      { face: 1, sw: 2 }
    );
  prop(
    "banner",
    22,
    68,
    (p) => {
      const a = C(9055829), b = C(6561855), g = C(13081186);
      p.rect(1, 2, 20, 56, a);
      p.vl(18, 2, 56, b);
      p.vl(19, 2, 56, b);
      p.vl(20, 2, 56, b);
      p.poly([1, 58, 21, 58, 11, 68], a);
      p.rect(0, 0, 22, 3, C(Wd2[2]));
      p.hl(0, 0, 22, C(Wd2[4]));
      p.vl(3, 3, 54, g);
      p.vl(16, 3, 54, g);
      p.ring(10, 24, 6, 1, g);
      p.vl(10, 16, 17, g);
      p.disc(10, 24, 2, 3, g);
      p.hl(6, 38, 9, g);
      p.hl(7, 42, 7, g);
      const r = new Random(6);
      for (let i = 0; i < 9; i++) p.rect(r.integer(2, 17), r.integer(50, 64), r.integer(1, 3), r.integer(2, 6), 0);
    },
    { face: 1, sw: 2 }
  );
  prop(
    "gateframe",
    128,
    104,
    (p) => {
      const R = St;
      p.rect(0, 12, 128, 92, C(R[2]));
      for (let y = 12; y < 104; y += 14) {
        p.hl(0, y, 128, C(R[1]));
        p.hl(0, y + 1, 128, C(R[3]));
      }
      p.rect(8, 16, 112, 88, C(R[1]));
      p.rect(10, 18, 108, 86, C(R[2]));
      p.frame(16, 20, 96, 90, C(R[3]));
      p.frame(18, 22, 92, 90, C(R[1]));
      p.poly([0, 14, 128, 14, 118, 4, 10, 4], C(R[3]));
      p.hl(10, 4, 108, C(R[4]));
      p.hl(0, 13, 128, C(R[0]));
      p.poly([44, 4, 84, 4, 76, 0, 52, 0], C(R[2]));
      p.ring(64, 13, 8, 2, C(11569754));
      p.disc(64, 13, 3, 4, half(10117176));
      for (const x of [2, 108]) {
        p.rect(x + 2, 26, 14, 72, C(R[2]));
        p.vl(x + 2, 26, 72, C(R[4]));
        p.vl(x + 15, 26, 72, C(R[0]));
        for (let y = 32; y < 96; y += 16) {
          p.frame(x + 5, y, 8, 10, C(R[1]));
          p.frame(x + 7, y + 3, 4, 4, C(11569754));
          p.set(x + 8, y + 4, C(11569754));
        }
      }
      p.rect(24, 24, 80, 80, 0);
      p.vl(23, 24, 80, C(R[4]));
      p.vl(104, 24, 80, C(R[0]));
      p.hl(24, 23, 80, C(R[0]));
    },
    { face: 1 }
  );
  prop(
    "relief",
    176,
    176,
    (p) => {
      const a = C(4077913), b = C(8025240), g = C(10123868), cx = 87.5;
      const ring = (r2, c, t = 1, y = 88) => {
        for (let q = 0; q < 6.2832; q += 0.4 / r2)
          for (let k = 0; k < t; k++) p.set(cx + Math.cos(q) * (r2 - k), y + Math.sin(q) * (r2 - k), c);
      };
      ring(86, a, 3);
      ring(83, b);
      ring(72, a, 2);
      ring(70, g);
      for (let i = 0; i < 24; i++) {
        const q = i / 24 * 6.2832;
        for (let r2 = 73; r2 < 83; r2++) p.set(cx + Math.cos(q) * r2, 88 + Math.sin(q) * r2, i % 3 ? a : g);
      }
      p.poly([48, 70, 128, 70, 108, 44, 68, 44], a);
      p.poly([54, 67, 122, 67, 105, 47, 71, 47], C(6446462));
      p.hl(48, 70, 80, b);
      p.rect(58, 74, 60, 40, a);
      p.rect(62, 78, 52, 32, C(2300984));
      p.rect(80, 34, 16, 10, a);
      p.rect(50, 116, 76, 8, a);
      p.hl(50, 116, 76, b);
      p.rect(76, 126, 24, 28, a);
      p.vl(76, 126, 28, b);
      p.poly([87, 82, 96, 96, 92, 107, 84, 107, 79, 96], C(3943496));
      p.poly([87, 90, 91, 98, 89, 105, 85, 105, 83, 98], C(5652570));
      const r = new Random(9);
      for (let i = 0; i < 420; i++) {
        const x = r.integer(0, 175), y = r.integer(0, 175);
        if (vnoise(x / 12, y / 12, 4) > 0.64) p.rect(x, y, 3, 3, 0);
      }
    },
    { face: 1 }
  );
  prop(
    "liftrail",
    48,
    128,
    (p) => {
      p.rect(0, 0, 48, 128, C(2762050));
      p.rect(3, 0, 42, 128, C(3353934));
      for (const x of [2, 40]) {
        cyl(p, x, 0, 6, 128, Mt);
        for (let y = 4; y < 128; y += 16) {
          p.rect(x - 1, y, 8, 3, C(Mt[2]));
          p.hl(x - 1, y, 8, C(Mt[4]));
        }
      }
      for (let y = 0; y < 128; y += 32) {
        p.hl(8, y, 32, C(2301496));
        p.hl(8, y + 1, 32, C(4867174));
      }
      p.vl(0, 0, 128, C(St[3]));
      p.vl(47, 0, 128, C(St[0]));
    },
    { face: 1 }
  );
  prop(
    "niche",
    24,
    32,
    (p) => {
      p.disc(12, 10, 10, 9, C(1840690));
      p.rect(2, 10, 21, 20, C(1840690));
      p.ring(12, 10, 10, 1, C(St[3]));
      p.vl(1, 10, 20, C(St[3]));
      p.vl(23, 10, 20, C(St[1]));
      p.poly([7, 30, 17, 30, 15, 14, 9, 14], C(St[2]));
      p.vl(8, 19, 11, C(St[3]));
      p.vl(9, 15, 4, C(St[3]));
      p.disc(12, 11, 3.4, 3.4, C(St[3]));
      p.hl(10, 9, 3, C(St[4]));
      p.set(11, 11, C(St[1]));
      p.set(13, 11, C(St[1]));
      p.poly([8, 16, 16, 16, 14, 20, 10, 20], C(11022910));
      p.hl(9, 16, 7, C(14045260));
      for (const x of [4, 19]) {
        p.rect(x, 27, 2, 3, C(St[4]));
        p.set(x, 26, glow(Am[2]));
        p.set(x + 1, 26, glow(Am[1]));
        p.set(x, 25, glow(Am[3]));
      }
      p.hl(0, 30, 24, C(St[4]));
      p.hl(0, 31, 24, C(St[1]));
    },
    { face: 1 }
  );
  prop(
    "pipe",
    14,
    128,
    (p) => {
      cyl(p, 3, 0, 8, 128, Mt);
      for (let y = 10; y < 128; y += 40) {
        p.rect(1, y, 12, 5, C(Mt[2]));
        p.hl(1, y, 12, C(Mt[4]));
        p.hl(1, y + 4, 12, C(Mt[0]));
      }
      for (let y = 0; y < 128; y++) if (hash(y, 3) < 0.2) p.set(4 + (hash(y, 5) * 6 | 0), y, C(9067096));
    },
    { face: 1 }
  );
  prop(
    "drip",
    20,
    56,
    (p) => {
      const r = new Random(12);
      for (let i = 0; i < 12; i++) p.vl(r.integer(1, 18), 0, r.integer(10, 54), C(r.pick([3617370, 4209504])));
    },
    { face: 1 }
  );
  prop(
    "arch",
    96,
    64,
    (p) => {
      p.each((x, y) => {
        const d = Math.hypot((x - 47.5) / 47.5, (y - 64) / 58);
        return d > 1 ? C(d < 1.06 ? St[3] : d < 1.1 ? St[0] : ((y >> 3) + (x + (y >> 3 & 1) * 8 >> 4)) % 3 ? 5656948 : 4999017) : 0;
      });
    },
    { face: 1 }
  );
  prop(
    "ladder",
    16,
    16,
    (p) => {
      for (const x of [2, 12]) {
        p.vl(x, 0, 16, C(Wd2[4]));
        p.vl(x + 1, 0, 16, C(Wd2[2]));
      }
      for (const y of [2, 7, 12]) {
        p.hl(3, y, 10, C(Wd2[3]));
        p.hl(3, y + 1, 10, C(Wd2[1]));
      }
    },
    { face: 1 }
  );
  prop(
    "ladder_m",
    16,
    16,
    (p) => {
      for (const x of [2, 12]) {
        p.vl(x, 0, 16, C(Mt[4]));
        p.vl(x + 1, 0, 16, C(Mt[1]));
      }
      for (const y of [2, 7, 12]) {
        p.hl(3, y, 10, C(Mt[3]));
        p.hl(3, y + 1, 10, C(Mt[1]));
      }
    },
    { face: 1 }
  );
  prop(
    "ladder_roll",
    16,
    20,
    (p) => {
      for (let y = 1; y < 18; y += 4) {
        p.rect(1, y, 14, 3, C(Wd2[3]));
        p.hl(1, y, 14, C(Wd2[4]));
        p.hl(1, y + 2, 14, C(Wd2[1]));
      }
      p.vl(3, 0, 19, C(Wd2[0]));
      p.vl(12, 0, 19, C(Wd2[0]));
    },
    { face: 1 }
  );
  prop(
    "gateL",
    40,
    80,
    (p) => {
      p.rect(0, 0, 40, 80, C(Wd2[1]));
      for (let x = 0; x < 40; x += 8) {
        p.rect(x, 0, 7, 80, C(Wd2[2]));
        p.vl(x, 0, 80, C(Wd2[3]));
        p.vl(x + 7, 0, 80, C(Wd2[0]));
      }
      for (const y of [4, 36, 68]) {
        p.rect(0, y, 40, 7, C(Mt[1]));
        p.hl(0, y, 40, C(Mt[3]));
        p.hl(0, y + 6, 40, C(Mt[0]));
        for (let x = 3; x < 40; x += 8) {
          p.disc(x, y + 3, 1.6, 1.6, C(Mt[3]));
        }
      }
      p.vl(39, 0, 80, C(Wd2[0]));
      p.ring(40, 50, 12, 2, C(11569754));
      p.ring(40, 50, 8, 1, C(8150090));
    },
    { face: 1 }
  );
  prop(
    "gateR",
    40,
    80,
    (p) => {
      p.rect(0, 0, 40, 80, C(Wd2[1]));
      for (let x = 0; x < 40; x += 8) {
        p.rect(x, 0, 7, 80, C(Wd2[2]));
        p.vl(x, 0, 80, C(Wd2[3]));
        p.vl(x + 7, 0, 80, C(Wd2[0]));
      }
      for (const y of [4, 36, 68]) {
        p.rect(0, y, 40, 7, C(Mt[1]));
        p.hl(0, y, 40, C(Mt[3]));
        p.hl(0, y + 6, 40, C(Mt[0]));
        for (let x = 4; x < 40; x += 8) {
          p.disc(x, y + 3, 1.6, 1.6, C(Mt[3]));
        }
      }
      p.vl(0, 0, 80, C(Wd2[3]));
      p.ring(-1, 50, 12, 2, C(11569754));
      p.ring(-1, 50, 8, 1, C(8150090));
    },
    { face: 1 }
  );
  prop(
    "face_giant",
    128,
    112,
    (p) => {
      const R = [1319987, 2376271, 3826800, 6262672, 10865592], S5 = (a, b, v) => {
        const t = clamp((v - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
      }, g = (v, s) => Math.exp(-(v / s) * (v / s));
      const mouth = (x, y) => Math.max(Math.abs(x) - 15.5, y < 94 ? Math.hypot(x, (y - 94) * 1.5) - 15.5 : -99);
      const H = (x, y) => {
        x -= 63.5;
        const a = Math.abs(x), e = 1 - (x / 59) ** 2 - ((y - 58) / 62) ** 2;
        if (e <= 0) return 0;
        let h = 46 * Math.sqrt(e);
        h += 15 * g(x, 4.5 + Math.max(0, y - 44) * 0.16) * S5(34, 70, y) * (1 - S5(73, 79, y));
        h += 6.5 * g(y - (41 - 5 * Math.sin(Math.min(1, a / 46) * 3.1)), 3.4) * S5(5, 12, a) * (1 - S5(42, 52, a));
        h += 8 * g(a - 26, 13) * g(y - 53, 5.5);
        h -= 5 * g(a - 26, 15) * g(y - 61, 2.4);
        h += 5 * g(a - 34, 11) * g(y - 78, 11);
        const m = mouth(x, y);
        h += 7 * g(m - 4, 3);
        return h;
      };
      p.each((x, y) => {
        const X = x - 63.5, a = Math.abs(X), e = 1 - (X / 59) ** 2 - ((y - 58) / 62) ** 2;
        const ear = a > 55 && a < 63 && y > 38 && y < 98;
        if (e <= 0 && !ear) return 0;
        const m = mouth(X, y);
        if (m < 0) return 0;
        if (m < 1.2) return C(R[0]);
        if (ear && e <= 0) return C(a > 61 || y < 40 || y > 95 ? R[0] : a > 58 ? R[X < 0 ? 2 : 1] : R[1]);
        const hx = (H(x + 1, y) - H(x - 1, y)) / 2, hy = (H(x, y + 1) - H(x, y - 1)) / 2, d = (hx * 0.5 + hy * 0.66 + 0.56) / Math.sqrt(1 + hx * hx + hy * hy) + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.05;
        return C(d < 0.1 ? R[0] : d < 0.34 ? R[1] : d < 0.62 ? R[2] : d < 0.84 ? R[3] : R[4]);
      });
      for (const s of [-1, 1])
        for (let i = -15; i <= 15; i++) {
          const x = 63.5 + s * 26 + i, y = 58 + Math.round(3.4 * (1 - (i / 15) ** 2));
          p.set(x, y, C(R[0]));
          p.set(x, y + 1, C(R[1]));
          if (i % 5 === 0) p.set(x, y + 2, C(R[0]));
        }
      for (let i = 0; i < 6; i++) {
        const x = 51 + i * 4.4;
        if (i !== 3) p.rect(x, 84 + Math.abs(i - 2.6) * 1.3, 3, 5, C(i < 3 ? R[4] : R[3]));
      }
      p.disc(63, 24, 4, 4, C(R[0]));
      p.disc(63, 24, 2.6, 2.6, half(2914952));
      p.set(62, 23, half(7336172));
      const r = new Random(14);
      for (let i = 0; i < 5; i++) crack(p, r, r.integer(24, 104), r.integer(6, 70), r.integer(16, 40), C(R[0]), C(R[3]));
      for (let x = 4; x < 124; x++) {
        if (p.get(x, 21)) {
          p.mix(x, 21, 14481126, 0.5);
          if (hash(x, 2) < 0.5) p.mix(x, 22, 14481126, 0.25);
        }
      }
      for (let i = 0; i < 46; i++) {
        const x = r.integer(6, 121), l = r.integer(4, 26);
        for (let y = 22; y < 22 + l; y++) if (p.get(x, y)) p.set(x, y, C(y > 18 + l ? Tl[2] : Tl[1]));
      }
    },
    { face: 1 }
  );
  var buildProps = (atlas) => {
    for (const n in DEF) {
      const d = DEF[n];
      let p = new Pix(d.w, d.h);
      d.f(p);
      const m = d.o.sw ? d.o.sw * 2 : 0;
      if (m) {
        const q = new Pix(d.w + m * 2, d.h);
        for (let y = 0; y < d.h; y++) q.d.set(p.d.subarray(y * d.w, (y + 1) * d.w), y * q.w + m);
        p = q;
      }
      atlas.add(n, p, {
        pad: m,
        sw: d.o.sw || 0,
        ax: d.o.ax ?? d.w >> 1,
        ay: d.o.ay ?? d.h,
        sway: d.o.sway || 0,
        floor: d.o.floor,
        face: d.o.face
      });
    }
  };

  // src/view/art/characters.ts
  var { St: St2, Wd: Wd3, Am: Am2, Cy: Cy2, Mg: Mg2, Mt: Mt2 } = RAMPS;
  var OUT = col(1183008);
  var g3 = (a) => a.map(glow);
  var c3 = (a) => a.map((h) => col(h));
  var CPix = class extends Pix {
    // clipped writes into one cell of the live page
    /** 書いてよい範囲。左上 (a, b) から、(c, e) の手前まで */
    a = 0;
    b = 0;
    c;
    e;
    constructor(w, h) {
      super(w, h);
      this.c = w;
      this.e = h;
    }
    set(x, y, c) {
      x = Math.floor(x + this.ox);
      y = Math.floor(y + this.oy);
      if (x >= this.a && y >= this.b && x < this.c && y < this.e) this.d[y * this.w + x] = c;
    }
    get(x, y) {
      x = Math.floor(x + this.ox);
      y = Math.floor(y + this.oy);
      return x >= this.a && y >= this.b && x < this.c && y < this.e ? this.d[y * this.w + x] : 0;
    }
    rect(x, y, w, h, c) {
      x = Math.floor(x + this.ox);
      y = Math.floor(y + this.oy);
      const d = this.d, W = this.w, x0 = Math.max(this.a, x), x1 = Math.min(this.c, x + Math.ceil(w)), y1 = Math.min(this.e, y + Math.ceil(h));
      for (let j = Math.max(this.b, y); j < y1; j++) for (let i = j * W + x0, e = j * W + x1; i < e; i++) d[i] = c;
    }
    hl(x, y, w, c) {
      this.rect(x, y, w, 1, c);
    }
    vl(x, y, h, c) {
      this.rect(x, y, 1, h, c);
    }
    poly(p, c) {
      const n = p.length, d = this.d;
      let y0 = 1e9, y1 = -1e9;
      for (let i = 1; i < n; i += 2) {
        if (p[i] < y0) y0 = p[i];
        if (p[i] > y1) y1 = p[i];
      }
      const yb = Math.min(y1, this.e - 1 - this.oy);
      for (let y = Math.max(Math.floor(y0), this.b - this.oy); y <= yb; y++) {
        const yy = y + 0.5;
        let m = 0;
        for (let i = 0; i < n; i += 2) {
          const j = i + 2 < n ? i + 2 : 0, ay = p[i + 1], by = p[j + 1];
          if (ay <= yy !== by <= yy) {
            const v = p[i] + (yy - ay) / (by - ay) * (p[j] - p[i]);
            let k = m++;
            while (k > 0 && XS[k - 1] > v) {
              XS[k] = XS[k - 1];
              k--;
            }
            XS[k] = v;
          }
        }
        const r = (y + this.oy) * this.w + this.ox;
        for (let i = 0; i + 1 < m; i += 2)
          for (let x = Math.max(Math.round(XS[i]), this.a - this.ox), e = Math.min(Math.round(XS[i + 1]), this.c - this.ox); x < e; x++)
            d[r + x] = c;
      }
    }
  };
  var XS = new Float64Array(64);
  var OL = new Int32Array(236 * 210);
  var Stage = class {
    // shelf allocator, reset every frame
    p;
    /** 次に置く場所と、いまの段の高さ */
    x = 0;
    y = 0;
    rh = 0;
    constructor(w = 1024, h = 512) {
      this.p = new CPix(w, h);
    }
    reset() {
      this.x = 0;
      this.y = 0;
      this.rh = 0;
    }
    cell(w, h, ax, ay) {
      const p = this.p;
      if (this.x + w > p.w) {
        this.x = 0;
        this.y += this.rh;
        this.rh = 0;
      }
      if (this.y + h > p.h) return null;
      const x = this.x, y = this.y;
      this.x += w;
      this.rh = Math.max(this.rh, h);
      for (let j = 0; j < h; j++) p.d.fill(0, (y + j) * p.w + x, (y + j) * p.w + x + w);
      p.a = x;
      p.b = y;
      p.c = x + w;
      p.e = y + h;
      p.ox = x + ax;
      p.oy = y + ay;
      return { u: x, v: y, w, h, ox: -ax, oy: -ay };
    }
    get rows() {
      return this.y + this.rh;
    }
    outline(c, rim = 0) {
      const p = this.p, W = p.w, d = p.d;
      const o = OL;
      let n = 0;
      for (let y = p.b; y < p.e; y++)
        for (let x = p.a; x < p.c; x++) {
          const i = y * W + x;
          if (d[i]) continue;
          if (x > p.a && d[i - 1] || x < p.c - 1 && d[i + 1] || y > p.b && d[i - W] || y < p.e - 1 && d[i + W])
            o[n++] = i;
        }
      for (let k = 0; k < n; k++) d[o[k]] = c;
      if (rim) {
        for (let k = 0, i; k < n; k++)
          if (i = o[k], d[i + W] && d[i + W] !== c && d[i + W] !== rim || d[i + 1] && d[i + 1] !== c && d[i + 1] !== rim)
            d[i] = rim;
      }
    }
  };
  var Rig = class {
    p;
    c;
    s;
    L = [];
    constructor(p, a) {
      this.p = p;
      this.c = Math.cos(a);
      this.s = Math.sin(a);
    }
    pt(f, r, u) {
      const x = f * this.c - r * this.s, y = f * this.s + r * this.c;
      return [x, y - u, y + u * 0.6];
    }
    ball(f, r, u, R, C2, o = 0) {
      const [x, y, d] = this.pt(f, r, u);
      this.L.push([d + o, () => ball(this.p, x, y, R, C2)]);
      return this;
    }
    seg(a, b, C2, w = 1, o = 0) {
      const A = this.pt(...a), B = this.pt(...b);
      this.L.push([(A[2] + B[2]) / 2 + o, () => this.p.line(A[0], A[1], B[0], B[1], C2, w)]);
      return this;
    }
    add(d, f) {
      this.L.push([d, f]);
      return this;
    }
    draw() {
      this.L.sort((a, b) => a[0] - b[0]);
      for (const l of this.L) l[1]();
    }
  };
  var ball = (p, x, y, R, C2) => {
    const ry = R, X = Math.floor(x + p.ox), Y = Math.floor(y + p.oy), d = p.d;
    for (let j = Math.max(Math.ceil(-ry), p.b - Y); j <= ry && Y + j < p.e; j++) {
      const w = R * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)), r = (Y + j) * p.w + X;
      for (let i = Math.max(Math.ceil(-w), p.a - X), e = Math.min(w, p.c - 1 - X); i <= e; i++) {
        const k = (-i * 0.55 - j * 0.83) / R;
        d[r + i] = k > 0.62 && R > 2.4 ? C2[4] : k > 0.15 ? C2[3] : k > -0.35 ? C2[2] : k > -0.75 ? C2[1] : C2[0];
      }
    }
  };
  var robe = (p, x0, yh, wh, x1, yn, wn, C2, o) => {
    const n = yh - yn;
    for (let j = 0; j <= n; j++) {
      const t = j / n, cx = lerp(x0, x1, t), w = lerp(wh, wn, Math.pow(t, o.pow || 0.8));
      const y = yh - j, Y = Math.floor(y + p.oy);
      if (Y < p.b || Y >= p.e) continue;
      const r = Y * p.w + p.ox, fd = o.fold && t < 0.75, rc = Math.round(cx);
      for (let i = Math.max(Math.round(cx - w), p.a - p.ox), e = Math.min(Math.round(cx + w), p.c - 1 - p.ox); i <= e; i++) {
        const k = (i - cx) / (w + 0.01);
        if (o.rag && j < 3 && hash(i + (o.seed || 0), j, 5) < 0.28 - j * 0.08) continue;
        let c = k < -0.55 ? C2[3] : k < 0.15 ? C2[2] : k < 0.65 ? C2[1] : C2[0];
        if (fd && (i - rc + 40) % o.fold === 0) c = C2[k < 0.2 ? 1 : 0];
        p.d[r + i] = c;
      }
    }
  };
  var legs2 = (p, R, ph, amp, C2, hip = 6, w = 2) => {
    for (const s of [-1, 1]) {
      const sw = Math.sin(ph + (s > 0 ? Math.PI : 0)), lift = Math.max(0, Math.cos(ph + (s > 0 ? Math.PI : 0))) * amp;
      const [hx, hy] = R.pt(0, s * 1.8, hip), [fx, fy] = R.pt(sw * 3.6 * amp, s * 1.8, lift * 2.2);
      p.line(hx, hy, fx, fy, C2[s > 0 ? 1 : 2], w);
      const X = fx + Math.sign(R.c || 0.1) * (Math.abs(R.c) > 0.4 ? 1 : 0);
      p.set(X, fy, C2[0]);
    }
  };
  var PUP = {};
  var HAT = c3([7623230, 11240536, 14202496, 15916456, 16774872]);
  var CLK = c3([793148, 1257566, 1854086, 2911920, 8176860]);
  var SCF = [col(10232886), col(14829628), col(16747098)];
  var LEG = c3([1512234, 2761794, 3814488]);
  PUP.player = (p, s) => {
    const a = s.dir, R = new Rig(p, a), act2 = s.act, t = s.at || 0, fx = R.c, fy = R.s, H = s.has || {};
    let bob = 0, lean = 0, low2 = 0, amp = 0, hem = s.hem || [0, 0];
    const dn = s.down ?? -1;
    if (dn > 0.16 && dn < 0.62) return lying(p, s, fx, H);
    if (act2 === "idle") bob = Math.sin(s.time * 2.4) > 0.3 ? 1 : 0;
    if (act2 === "run") {
      amp = 1.1;
      const q = Math.abs(Math.sin(s.ph));
      bob = q > 0.8 ? 2 : q > 0.35 ? 1 : 0;
      lean = 2;
      hem = [hem[0] + Math.round(Math.sin(s.ph) * 1.6), hem[1]];
    }
    if (act2 === "dash") {
      lean = s.back ? -4 : 5;
      low2 = 3;
      amp = 1.2;
    }
    if (act2 === "attack" || act2 === "thrust" || act2 === "heavy") {
      const q = s.sw || 0;
      lean = q < 0 ? -2.4 : q < 0.07 ? 5 : Math.max(1.2, 5 - (q - 0.07) * 24);
      low2 = q < 0 ? 1 : q < 0.1 ? 3 : 2;
      amp = q < 0 ? 0.4 : 0.9;
    }
    if (act2 === "charge") {
      const q = s.chg || 0;
      lean = -1.6 - 1.4 * q;
      low2 = 2 + Math.round(q * 1.5);
      if (q > 0.75 && q < 1) lean += s.time * 40 & 1 ? 1 : -1;
    }
    if (act2 === "heal") {
      low2 = 1 + Math.round(3 * smoothstep(0, 0.3, t) * (1 - smoothstep(0.62, 0.8, t)));
    }
    if (act2 === "hurt") {
      lean = -3;
      low2 = 1;
      if (dn >= 0) {
        lean = dn < 0.3 ? -5.5 : 3 * (1 - dn) / 0.38;
        low2 = dn < 0.3 ? 4 : 9 * (1 - dn) / 0.38;
      }
    }
    if (act2 === "rest" || act2 === "home") {
      low2 = 6;
    }
    if (act2 === "die") {
      low2 = Math.min(11, t * 16);
      lean = 3 * t;
    }
    if (act2 === "fall" || act2 === "plunge") {
      bob = 0;
      amp = 0.5;
    }
    if (act2 === "kick") {
      lean = -2;
    }
    const bx = fx * lean * 0.8, by = fy * lean * 0.5;
    if (act2 !== "rest" && act2 !== "home" && !(act2 === "die" && t > 0.5)) {
      const ph = act2 === "run" ? s.ph : act2 === "fall" ? 1.1 : act2 === "dash" ? 1.4 : act2 === "attack" || act2 === "heavy" || act2 === "thrust" ? 1.3 : act2 === "climb" ? s.ph : 0;
      if (act2 === "climb") {
        for (const q of [-1, 1]) p.line(q * 2, -7, q * 2, -2 - Math.max(0, Math.sin(ph) * q) * 4, LEG[1], 2);
      } else if (act2 === "kick") {
        const k = t < 0.4 ? t / 0.4 : 1 - (t - 0.4) / 0.6;
        p.line(-1, -6, -1, 0, LEG[1], 2);
        const [kx, ky] = R.pt(2 + k * 8, 1, 6);
        p.line(1, -7, kx, ky, LEG[2], 2);
      } else legs2(p, R, ph, amp, LEG, 6 - low2 * 0.6);
    }
    const back = fy < -0.25;
    const lampSide = 1, held = !s.mask && !act2 || !s.mask && act2 === "idle" || !s.mask && act2 === "run" || act2 === "fall" || act2 === "kick" || act2 === "heal" || act2 === "light" || act2 === "hurt", up2 = act2 === "light" ? smoothstep(0, 0.4, t) * (1 - smoothstep(0.78, 1, t)) : 0, sw = held ? Math.round(Math.sin((s.ph || 0) + s.time * 2.2) * (act2 === "run" ? 1.2 : 0.6)) : 0;
    const vx = Math.abs(fx) < 0.3 ? fy > 0 ? -1 : 1 : Math.sign(fx), diag = Math.abs(fy) > 0.55;
    const [lx, ly] = !held ? R.pt(1.5, 5.2 * lampSide, 7 - low2 * 0.6) : diag ? [vx * (fy > 0 ? 9 : 10) - vx * up2 * 3, (fy > 0 ? -4 : -7) + low2 * 0.6 - up2 * 15] : [vx * 10 + vx * up2 * 2, -6.5 + low2 * 0.6 - up2 * 14];
    const drawLamp2 = () => {
      const gl = s.lampOut || s.mask ? c3([4207690, 5917276, 8153716]) : g3([Am2[1], Am2[2], Am2[3]]);
      if (held) {
        const ax = vx * 3.4, ay = -9.5 + low2 * 0.6, tx = lx, ty = ly - 7 + bob;
        p.line(bx, -11 + low2 + bob, ax, ay + bob, CLK[2], 2);
        p.line(ax, ay + bob, tx, ty, HAT[1], 1);
        p.set(tx, ty, HAT[3]);
        p.vl(tx, ty + 1, 3, OUT);
        p.rect(ax - 1, ay - 1 + bob, 2, 2, HAT[2]);
      }
      const L0 = held ? sw : 0;
      p.rect(lx - 2 + L0, ly - 2 + bob, 4, 5, gl[0]);
      p.rect(lx - 1 + L0, ly - 1 + bob, 2, 3, gl[2]);
      p.hl(lx - 2 + L0, ly - 3 + bob, 4, OUT);
      p.hl(lx - 2 + L0, ly + 3 + bob, 4, OUT);
    };
    const scarf = () => {
      if (!s.scarf) return;
      const n = s.scarf.length;
      for (let i = n - 1; i > 0; i--) {
        const A = s.scarf[i], B = s.scarf[i - 1], w = i < n * 0.35 ? 3 : i < n * 0.75 ? 3 : 2;
        p.line(A[0], A[1], B[0], B[1], i % 5 === 4 ? SCF[0] : i < 3 ? SCF[1] : SCF[1], w);
      }
      for (let i = n - 1; i > 0; i--) {
        const A = s.scarf[i], B = s.scarf[i - 1];
        p.line(A[0], A[1] - 1, B[0], B[1] - 1, i % 5 === 4 ? SCF[1] : SCF[2], 1);
      }
    };
    const lampFront = R.pt(0, 1, 0)[1] > -0.2;
    if (!lampFront) drawLamp2();
    if (!back) scarf();
    const hx = hem[0], hy = hem[1];
    const yH = Math.round(-3 + low2 * 0.55 + Math.max(-1, Math.min(1, hy))), yN = Math.round(-15 + low2 + bob), wide = act2 === "rest" || act2 === "home" ? 7.5 : act2 === "dash" ? 5 : 5.4;
    robe(p, hx, yH, wide, bx, yN + by, 2.8, CLK, { pow: 0.75, fold: 4 });
    p.hl(Math.round(hx - wide), yH, Math.round(wide * 2 + 1), CLK[4]);
    if (!back) {
      p.vl(Math.round(bx + fx * 1.5), yN + 4, Math.max(1, yH - yN - 5), CLK[0]);
    }
    if (lampFront) drawLamp2();
    if (back) scarf();
    p.rect(bx - 3, yN + by - 1, 7, 3, SCF[1]);
    p.hl(bx - 3, yN + by - 1, 7, SCF[2]);
    p.hl(bx - 2, yN + by + 1, 5, SCF[0]);
    const hX = Math.round(bx * 1.25), hY = Math.round(yN - 3 + by);
    if (!back) {
      p.rect(hX - 3, hY - 2, 7, 5, col(2036776));
      p.rect(hX - 2 + (fx > 0.3 ? 1 : fx < -0.3 ? -1 : 0), hY, 5, 2, col(6964296));
      const ex = Math.round(fx * 2.2), e = s.blink ? col(9071208) : glow(16774874);
      if (Math.abs(fx) < 0.85) {
        p.set(hX + ex - 1, hY, e);
        p.set(hX + ex + 1 + (Math.abs(fx) < 0.3 ? 0 : 0), hY, e);
      } else p.set(hX + ex, hY, e);
    }
    if (s.mask) {
      lantern2(p, hX, hY + 4, 11, 11, 0.86 + Math.sin(s.time * 7) * 0.06);
      slit(p, hX, hY - 1, fx, fy, 11, 1);
      p.poly([hX - fx * 5 - 5, yN + 4, hX - fx * 5 + 4, yN + 4, hX - fx * 5, yN - 1], HAT[1]);
      return;
    }
    const tilt = fx * 0.9 + bx * 0.2, rx = 8, ry = 3.4, cY = hY - 4;
    for (let j = -3; j <= 3; j++) {
      const w = rx * Math.sqrt(1 - (j / ry) ** 2 * 0.82);
      for (let i = Math.round(-w); i <= Math.round(w); i++)
        p.set(hX + i, cY + j, j > 1 ? HAT[1] : i < -3 ? HAT[3] : i > 4 ? HAT[1] : HAT[2]);
    }
    for (let j = 0; j <= 6; j++) {
      const w = lerp(6.4, 0.6, j / 6);
      const cx = hX - tilt * j * 0.12;
      for (let i = Math.round(cx - w); i <= Math.round(cx + w); i++) {
        const k = (i - cx) / (w + 0.3);
        p.set(i, cY - 1 - j, k < -0.45 ? HAT[4] : k < 0.15 ? HAT[3] : k < 0.6 ? HAT[2] : HAT[1]);
      }
    }
    p.set(hX - 5, cY + 1, HAT[1]);
    p.set(hX - 1, cY - 2, HAT[1]);
    p.set(hX + 3, cY, HAT[0]);
    p.set(hX - 3, cY - 1, HAT[2]);
    const B0 = glow(16777215), B1 = glow(Cy2[2]), B2 = glow(Cy2[1]);
    const blade = (az, el, len, hf = 3, hu = 9, c0 = B0, c1 = B1) => {
      const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
      const h = [ca * hf + bx, sa * hf - hu + low2 + by], q = [h[0] + ca * ce * len, h[1] + sa * ce * len - se * len];
      p.line(bx, -11 + low2 + by, h[0], h[1], CLK[2], 2);
      p.line(h[0], h[1], q[0], q[1], c1, 2);
      p.line(h[0], h[1], q[0], q[1], c0, 1);
      p.rect(h[0] - 1, h[1] - 1, 2, 2, HAT[2]);
      return q;
    };
    if (act2 === "attack" || act2 === "heavy")
      blade(
        a + (s.blade || 0),
        (s.sw || 0) < 0 ? 0.5 : 0.08,
        act2 === "heavy" ? 18 : 15,
        4,
        8,
        B0,
        s.amber ? glow(Am2[2]) : B1
      );
    else if (act2 === "charge") {
      const f = s.chg || 0;
      blade(a - 2.5 - 0.5 * f, 0.35 + 0.25 * f, 15 + f * 2, 2, 9, B0, f >= 1 ? glow(Am2[2]) : B1);
    } else if (act2 === "thrust") blade(a, 0.04, t < 0.75 ? 18 : 12, 6, 8, B0, s.amber ? glow(Am2[2]) : B1);
    else if (act2 === "plunge") {
      p.line(bx, -10, bx, 5, B1, 3);
      p.line(bx, -10, bx, 6, B0, 1);
      p.rect(bx - 3, -11, 7, 2, HAT[2]);
    } else if (act2 === "shoot") {
      const [ax, ay] = R.pt(8, 1, 10);
      p.line(bx, -11, ax, ay, CLK[2], 2);
      p.rect(ax - 1, ay - 1, 3, 3, Mtl(3));
      const [mx, my] = R.pt(11, 1, 10);
      p.line(ax, ay, mx, my, Mtl(4), 1);
      p.set(mx, my, glow(Am2[3]));
    } else if (act2 === "heal") {
      const up3 = smoothstep(0, 0.35, t) * (1 - smoothstep(0.85, 1, t));
      const [ax, ay] = R.pt(3, 0, 9 + up3 * 7);
      p.line(bx, -10 + low2, ax, ay, CLK[2], 2);
      p.rect(ax - 2, ay - 4, 5, 6, glow(Am2[1]));
      p.rect(ax - 1, ay - 3, 3, 4, glow(Am2[2]));
      p.set(ax, ay - 2, glow(Am2[3]));
      p.rect(ax - 1, ay - 6, 3, 2, HAT[1]);
    } else if (act2 === "home") {
      const [ax, ay] = R.pt(4.5, 0, 6), q = 1 + Math.round(1.5 * smoothstep(0.2, 1.4, t));
      p.line(bx, -8, ax, ay, CLK[3], 2);
      p.rect(ax - q, ay - q - 1, q * 2 + 1, q * 2 + 1, glow(Am2[2]));
      p.rect(ax - q + 1, ay - q, q * 2 - 1, q * 2 - 1, glow(16777215));
    } else if (act2 !== "die" && act2 !== "climb" && act2 !== "rest") {
      const A = R.pt(-2.5, -4, 13 - low2), Bb = R.pt(-3.5, 5, 4 - low2);
      if (back) {
        p.line(A[0], A[1], Bb[0], Bb[1], col(2761280), 2);
        p.set(A[0], A[1], HAT[2]);
        p.set(A[0], A[1] - 1, B2);
      } else {
        const q = R.pt(-3, -6, 14 - low2);
        p.line(q[0], q[1] + 3, q[0] + (fx > 0 ? -1 : 1), q[1], HAT[1], 1);
      }
    }
  };
  var lying = (p, s, fx, H) => {
    const d = fx < 0 ? -1 : 1;
    for (const y of [-2, 0]) {
      p.line(d * 3, y - 1, d * 9, y, LEG[1], 2);
      p.rect(d * 9, y - 1, 2, 2, LEG[0]);
    }
    if (s.scarf)
      for (let i = Math.min(5, s.scarf.length - 1); i > 0; i--)
        p.line(-d * (6 + i * 1.5), -3 + i * 0.8, -d * (4.5 + i * 1.5), -3 + (i - 1) * 0.8, SCF[i & 1], 2);
    for (let j = -6; j <= 1; j++) {
      const w = 6.6 * Math.sqrt(Math.max(0, 1 - ((j + 2.5) / 4.2) ** 2));
      for (let i = Math.round(-w); i <= Math.round(w); i++)
        p.set(i - d, j, j < -4 ? CLK[4] : j < -2 ? CLK[3] : j < 0 ? CLK[2] : CLK[1]);
    }
    p.hl(-d - 5, 1, 11, CLK[0]);
    p.line(d * 1, -1, d * 6, 2, CLK[2], 2);
    p.rect(-d * 8 - 2, -5, 5, 5, col(2036776));
    p.rect(-d * 8 - 1, -4, 3, 2, col(6964296));
    p.rect(-d * 5 - 1, -4, 2, 5, SCF[1]);
    for (let i = 0; i <= 7; i++) {
      const h = lerp(6.4, 0.6, i / 7), x = -d * (9 + i);
      for (let j = Math.round(-h); j <= Math.round(h); j++)
        p.set(x, j - 2, j < -h * 0.3 ? HAT[4] : j < h * 0.3 ? HAT[3] : j < h * 0.7 ? HAT[2] : HAT[1]);
    }
    const lx = d * 6, ly = 5;
    p.rect(lx - 2, ly - 2, 5, 4, glow(Am2[1]));
    p.rect(lx - 1, ly - 1, 3, 2, glow(Am2[3]));
    p.vl(lx + d * 3, ly - 2, 4, OUT);
  };
  var Mtl = (i) => col(Mt2[i]);
  var PAPER = c3([2892342, 4996690, 7232620, 9403526, 12035238]);
  var lantern2 = (p, x, y, w, h, lit, o = {}) => {
    if (lit > 1.5) {
      w += 2;
      h += 1;
    }
    const hot = lit > 0.02, W = w / 2;
    for (let j = 0; j < h; j++) {
      const t = (j + 0.5) / h, b = o.box ? 1 : o.round ? Math.sqrt(1 - (t * 2 - 1) ** 2 * 0.92) : 0.8 + 0.2 * Math.sin(t * Math.PI);
      const hw = W * b;
      for (let i = Math.round(-hw); i < Math.round(hw); i++) {
        const k = (i + 0.5) / hw;
        let c;
        if (hot) {
          const e = Math.hypot(k * 0.9, (t - 0.55) * 1.8);
          const v = lit * 1.02 - e;
          c = lit > 1.5 ? glow(16777215) : v > 0.5 ? glow(Mg2[3]) : v > 0.05 ? glow(Mg2[2]) : v > -0.5 ? glow(Mg2[1]) : half(Mg2[0]);
        } else c = k < -0.5 ? PAPER[3] : k < 0.2 ? PAPER[2] : k < 0.7 ? PAPER[1] : PAPER[0];
        if (j % 3 === 2 && !o.box) c = hot ? half(lit > 0.6 ? 11015248 : Mg2[0]) : PAPER[k < 0.2 ? 1 : 0];
        p.set(x + i, y - h + j, c);
      }
    }
    const cap = col(1839656), cl = col(4994116);
    p.hl(Math.round(x - W * 0.7), y - h - 1, Math.round(w * 0.7) + 1, cap);
    p.hl(Math.round(x - W * 0.7), y - h, Math.round(w * 0.7), cl);
    p.hl(Math.round(x - W * 0.7), y, Math.round(w * 0.7) + 1, cap);
    if (o.box) {
      p.vl(x - W, y - h, h, cap);
      p.vl(x + W - 1, y - h, h, cap);
      p.vl(x, y - h, h, hot ? half(Mg2[0]) : cap);
    }
  };
  var slit = (p, x, y, fx, fy, w, hot) => {
    if (fy < -0.3) return;
    const c = col(1378844), ex = Math.round(fx * w * 0.36);
    p.set(x + ex - 1 - (Math.abs(fx) < 0.5 ? 1 : 0), y - 2, c);
    if (Math.abs(fx) < 0.75) p.set(x + ex + 2, y - 2, c);
    for (let i = -1; i <= 2; i++) p.set(x + ex + i - (fx > 0.5 ? 1 : 0), y + (i & 1), c);
  };
  PUP.head = (p, s) => {
    const side = Math.abs(Math.sin(s.a)) > 0.7, box2 = s.k === "shield", w = s.k === "archer" ? 9 : s.k === "thrower" ? 13 : 11, h = s.k === "archer" ? 13 : 11;
    if (side) {
      for (let j = -5; j < 5; j++)
        for (let i = -6; i < 6; i++) {
          const e = Math.hypot(i / 6.5, j / 5.5);
          if (e > 1) continue;
          const hot = s.lit - e * 0.7;
          p.set(
            i,
            j,
            s.lit > 0.05 ? hot > 0.5 ? glow(Mg2[3]) : hot > 0.1 ? glow(Mg2[2]) : half(Mg2[0]) : (i + 9) % 3 === 0 ? PAPER[0] : j < -1 ? PAPER[3] : j < 2 ? PAPER[2] : PAPER[1]
          );
        }
      p.vl(-7, -3, 6, col(1839656));
      p.vl(6, -3, 6, col(1839656));
    } else lantern2(p, 0, 5, w, h, s.lit, { box: box2, round: s.k === "thrower" });
  };
  var ROBE = {
    soldier: c3([1906480, 3287109, 4864604, 6902901, 9271444]),
    shield: c3([1711156, 2830672, 4082284, 5926028, 8624302]),
    archer: c3([2364976, 4203583, 6173520, 8538722, 11562612]),
    thrower: c3([2759200, 4861744, 7161408, 9659472, 12619368]),
    watch: c3([1315359, 2368054, 3618382, 5658739, 10133684])
  };
  var steel = c3([3947088, 7039616, 10987960, 14672874]);
  var weapon = (R, az, el, len, o) => {
    const p = R.p, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el), hf = o.hf ?? 5, hu = o.hu ?? 11;
    const h = [ca * hf + (o.bx || 0), sa * hf - hu + (o.by || 0)], q = [h[0] + ca * ce * len, h[1] + sa * ce * len - se * len];
    const d = sa * 6 + (se > 0.5 ? 4 : 0);
    R.add(d + (o.o || 0), () => {
      p.line(o.bx || 0, -(o.sh ?? 14), h[0], h[1], o.arm || col(4864604), 2);
      if (o.pole) {
        const b = [h[0] - ca * ce * o.pole, h[1] - sa * ce * o.pole + se * o.pole];
        p.line(b[0], b[1], q[0], q[1], col(Wd3[2]), 1);
        const m = [lerp(h[0], q[0], 0.62), lerp(h[1], q[1], 0.62)];
        p.line(m[0], m[1], q[0], q[1], o.hot ? glow(16777215) : steel[2], 2);
        p.line(m[0], m[1], q[0], q[1], o.hot ? glow(16777215) : steel[3], 1);
      } else {
        p.line(h[0], h[1], q[0], q[1], o.hot ? glow(Mg2[3]) : steel[1], o.w || 2);
        p.line(h[0], h[1], q[0], q[1], o.hot ? glow(16777215) : steel[3], 1);
      }
    });
    return q;
  };
  var bowOf = (s) => s.phase || s.stun ? 0 : clamp(1.15 - s.lit * 1.9, 0, 1);
  var mantle = (p, bx, y, w0, w1, h, C2, seed) => {
    for (let j = 0; j < h; j++) {
      const t = j / (h - 1), w = lerp(w0, w1, Math.sqrt(t));
      for (let i = Math.round(bx - w); i <= Math.round(bx + w); i++) {
        const k = (i - bx) / (w + 0.01);
        if (j > h - 4 && hash(i + seed, j >> 1, 8) < (j - h + 4) * 0.24) continue;
        p.set(i, y + j, j === 0 ? C2[4] : k < -0.5 ? C2[4] : k < 0.1 ? C2[3] : k < 0.6 ? C2[2] : C2[1]);
      }
    }
  };
  var swing = (s, a, from, to) => {
    if (s.phase === "wind") return a + from * easeOut(clamp01(s.at * 1.6));
    if (s.phase === "hit") return a + lerp(from, to, easeOut(s.at));
    if (s.phase === "rec") return a + lerp(to, 1.3, smoothstep(0.4, 1, s.at));
    return a + 1.3;
  };
  PUP.soldier = (p, s) => {
    const R = new Rig(p, s.dir), a = s.dir, fx = R.c, fy = R.s, act2 = s.phase;
    const lean = act2 === "wind" ? -2.2 * clamp01(s.at * 2) : act2 === "hit" ? 4.5 : act2 === "rec" ? 3 * (1 - s.at) : s.stun ? -3 : s.mv * 1.4;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0 : Math.sin(s.time * 2 + s.seed) > 0.2 ? 1 : 0;
    const bx = fx * lean, by = fy * lean * 0.5;
    legs2(p, R, s.ph, s.mv, c3([1511466, 2891840, 4141142]), 7, 2);
    robe(p, 0, -3, 5.6, bx, -17 + bob, 3, ROBE.soldier, { rag: 1, seed: s.seed * 9 | 0, fold: 4 });
    p.hl(bx - 4, -8 + bob, 8, col(9263708));
    p.hl(bx - 3, -7 + bob, 7, col(4992832));
    mantle(p, bx, -18 + bob, 3.4, 7.4, 9, ROBE.soldier, s.seed * 40 | 0);
    const bow = bowOf(s);
    const el = act2 === "wind" ? s.k ? 0.75 : 1 * clamp01(s.at * 2.4) : act2 === "hit" ? 0.05 : act2 === "rec" ? -0.1 : -0.75;
    const hot = act2 === "wind" && s.at > 0.72;
    weapon(R, swing(s, a, s.k ? 1.9 : -2, s.k ? -1.2 : 1.2), el, act2 === "wind" ? 19 : 16, {
      bx,
      by,
      hot,
      w: act2 === "wind" ? 3 : 2,
      hu: act2 === "wind" ? 14 : 9
    });
    R.add(6, () => {
      const hx = Math.round(bx * 1.3 + fx * 3 * bow), hy = Math.round(-17 + bob + by + (fy > -0.3 ? 2.6 : 1) * bow);
      p.rect(hx - 1, hy - 1, 3, 2, OUT);
      lantern2(p, hx, hy - 1, 11, 12, s.lit);
      slit(p, hx, hy - 6, fx, fy, 11, s.lit);
    });
    R.draw();
  };
  PUP.shield = (p, s) => {
    const R = new Rig(p, s.dir), a = s.dir, fx = R.c, fy = R.s, act2 = s.phase;
    const bash = act2 === "wind" && !s.k ? clamp01(s.at * 3) : 0;
    const lean = act2 === "wind" ? (s.k ? -3 : -7) * clamp01(s.at * 2.4) : act2 === "hit" ? 6 : s.stun ? -4 : s.mv;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0 : Math.round(bash * 3);
    const bx = fx * lean, by = fy * lean * 0.5;
    legs2(p, R, s.ph, s.mv, c3([1316392, 2435652, 3554912]), 7, 2);
    robe(p, 0, -3, 6.6, bx, -18 + bob, 4, ROBE.shield, { fold: 5, seed: s.seed * 7 | 0 });
    const bow = bowOf(s);
    R.add(5, () => {
      const hx = Math.round(bx * 1.2 + fx * 2.4 * bow), hy = Math.round(-18 + bob + by + 2 * bow);
      lantern2(p, hx, hy, 12, 12, s.lit, { box: 1 });
      slit(p, hx, hy - 5, fx, fy, 11, s.lit);
    });
    const open = act2 === "wind" && s.k === 1 ? 0.9 : act2 === "hit" && s.k === 1 ? 1.1 : s.stun ? 1.2 : 0;
    const sa = a + open + (R.c > 0 ? 1 : -1) * 0.62 * Math.min(1, Math.abs(R.c) * 1.2) * (R.s > -0.4 ? 1 : 0), sf = 6 + (act2 === "hit" && s.k === 0 ? 5 : 0) - bash * 7;
    const S3 = new Rig(p, sa + bash * 0.35);
    const dn = s.stun ? 5 : bash * 3;
    R.add(Math.sin(sa) * 8 + 1, () => {
      const q = [
        [1.5, -8, 21 - dn],
        [1.5, 8, 21 - dn],
        [1.5, 8, 2 - dn],
        [1.5, -8, 2 - dn]
      ].map(([f, r, u]) => S3.pt(sf + f, r, u));
      const b = q.map((v) => [v[0] - S3.c * 3, v[1] - S3.s * 3]);
      const P = (l) => l.flatMap((v) => [v[0] + bx * 0.5, v[1]]);
      p.poly(P(b), col(Wd3[1]));
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        p.poly(P([q[i], q[j], b[j], b[i]]), col(i === 0 ? Wd3[3] : Wd3[1]));
      }
      const front = fy > -0.35 || Math.abs(fx) > 0.5;
      p.poly(P(q), col(front ? Wd3[2] : Wd3[1]));
      const m = (u, v) => {
        const A = q[0], B = q[1], D = q[3];
        return [A[0] + (B[0] - A[0]) * u + (D[0] - A[0]) * v + bx * 0.5, A[1] + (B[1] - A[1]) * u + (D[1] - A[1]) * v];
      };
      const L2 = (u0, v0, u1, v1, c) => {
        const A = m(u0, v0), B = m(u1, v1);
        p.line(A[0], A[1], B[0], B[1], c);
      };
      L2(0, 0, 1, 0, col(Wd3[4]));
      L2(0, 0, 0, 1, col(Wd3[3]));
      L2(1, 0, 1, 1, col(Wd3[0]));
      L2(0, 0.22, 1, 0.22, col(Mt2[3]));
      L2(0, 0.8, 1, 0.8, col(Mt2[3]));
      L2(0, 0.26, 1, 0.26, col(Mt2[1]));
      L2(0, 0.84, 1, 0.84, col(Mt2[1]));
      if (Math.sin(sa) > 0.2) {
        const c = m(0.5, 0.52);
        p.ring(c[0], c[1], 3, 1, s.lit > 0.1 ? glow(Mg2[1]) : col(11569754));
      }
    });
    if (act2 && s.k === 1)
      weapon(R, act2 === "wind" ? a - 0.5 : a, act2 === "wind" ? 0.3 : 0, act2 === "hit" ? 20 : 13, {
        bx,
        by,
        pole: 8,
        hot: act2 === "wind" && s.at > 0.72,
        hf: act2 === "hit" ? 8 : 2,
        o: 3
      });
    R.draw();
  };
  PUP.archer = (p, s) => {
    const R = new Rig(p, s.dir), fx = R.c, fy = R.s, act2 = s.phase;
    const lean = act2 === "hit" ? -2 : s.stun ? -3 : s.mv;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0 : Math.sin(s.time * 1.6 + s.seed) > 0.3 ? 1 : 0, bx = fx * lean, by = fy * lean * 0.5;
    legs2(p, R, s.ph, s.mv, c3([1839142, 3481144, 4860488]), 9, 2);
    robe(p, 0, -5, 4.4, bx, -21 + bob, 2.4, ROBE.archer, { rag: 1, seed: s.seed * 5 | 0, fold: 3 });
    mantle(p, bx, -22 + bob, 2.6, 6.2, 9, ROBE.archer, s.seed * 30 | 0);
    const bow = bowOf(s);
    R.add(4, () => {
      const hx = Math.round(bx * 1.2 + fx * 3 * bow), hy = Math.round(-21 + bob + by + 2.6 * bow);
      lantern2(p, hx, hy, 9, 15, s.lit);
      slit(p, hx, hy - 7, fx, fy, 9, s.lit);
    });
    const aim = act2 === "wind" || act2 === "hit";
    const f = aim ? 7 : 3, pull = act2 === "wind" ? clamp01(s.at * 1.5) * 5 : 0;
    R.add(fy * 7 + 1, () => {
      let prev = null;
      for (let i = 0; i <= 10; i++) {
        const t = i / 10 * 2 - 1, q = R.pt(f + (1 - t * t) * 5, aim ? 0 : 4, 13 + t * 12 - bob);
        if (prev) p.line(prev[0], prev[1], q[0], q[1], col(i > 3 && i < 8 ? Wd3[4] : Wd3[3]), i > 3 && i < 8 ? 2 : 1);
        prev = q;
      }
      const A = R.pt(f, aim ? 0 : 4, 25 - bob), B = R.pt(f, aim ? 0 : 4, 1 - bob), M2 = R.pt(f - pull, aim ? 0 : 4, 13 - bob);
      p.line(A[0], A[1], M2[0], M2[1], col(14274002));
      p.line(M2[0], M2[1], B[0], B[1], col(14274002));
      if (act2 === "wind") {
        const T = R.pt(f + 9 - pull, 0, 13 - bob);
        p.line(M2[0], M2[1], T[0], T[1], s.at > 0.75 ? glow(16777215) : glow(Mg2[2]), 1);
        p.disc(T[0], T[1], 1.4, 1.4, glow(Mg2[3]));
      }
      p.line(bx, -17, M2[0], M2[1], ROBE.archer[2], 2);
    });
    R.draw();
  };
  PUP.thrower = (p, s) => {
    const R = new Rig(p, s.dir), fx = R.c, fy = R.s, act2 = s.phase;
    const lean = act2 === "wind" ? -2.5 * clamp01(s.at * 2) : act2 === "hit" ? 4 : s.stun ? -3 : s.mv;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0 : Math.sin(s.time * 2.4 + s.seed) > 0 ? 1 : 0, bx = fx * lean, by = fy * lean * 0.5;
    legs2(p, R, s.ph, s.mv, c3([2102300, 3679274, 4994104]), 6, 2);
    robe(p, 0, -3, 7.4, bx, -14 + bob, 4.6, ROBE.thrower, { fold: 5, seed: s.seed * 3 | 0, pow: 1.4 });
    p.hl(bx - 6, -8, 13, col(2759200));
    for (const i of [-4, 0, 4]) p.disc(bx + i, -7, 1.6, 1.8, col(8738930));
    const bow = bowOf(s);
    R.add(4, () => {
      const hx = Math.round(bx * 1.2 + fx * 2.4 * bow), hy = Math.round(-14 + bob + by + 2 * bow);
      lantern2(p, hx, hy, 14, 13, s.lit, { round: 1 });
      slit(p, hx, hy - 6, fx, fy, 12, s.lit);
    });
    if (act2 !== "hit") {
      const up2 = act2 === "wind" ? clamp01(s.at * 1.8) : 0;
      const [jx, jy] = R.pt(lerp(6, -3, up2), 5, lerp(8, 24, up2));
      R.add(fy * 5 + up2 * 9, () => {
        p.line(bx + 2, -12, jx, jy + 2, ROBE.thrower[2], 2);
        ball(p, jx, jy, 4, c3([3089472, 5913946, 8738930, 11762310, 14922404]));
        p.rect(jx - 1, jy - 6, 3, 2, col(5913946));
        if (s.lit > 0.1) {
          p.set(jx, jy - 7, glow(Mg2[3]));
          p.set(jx + (s.time * 20 & 1), jy - 8, glow(Mg2[2]));
        }
      });
    }
    R.draw();
  };
  PUP.watch = (p, s) => {
    const R = new Rig(p, s.dir), a = s.dir, fx = R.c, fy = R.s, act2 = s.phase;
    const lean = act2 === "wind" ? -3 * clamp01(s.at * 2) : act2 === "hit" ? 6 : act2 === "rec" ? 3 * (1 - s.at) : s.stun ? -4 : s.mv * 2;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) > 0.5 ? 1 : 0 : 0, bx = fx * lean, by = fy * lean * 0.5;
    legs2(p, R, s.ph, s.mv, c3([986392, 1907500, 2894656]), 10, 2);
    const cp = s.cape || [0, 0];
    robe(p, cp[0], -3, 7.6, bx, -24 + bob, 4, ROBE.watch, { rag: 1, seed: 3, fold: 5, pow: 0.9 });
    p.poly([bx - 7, -25 + bob, bx + 7, -25 + bob, bx + 5, -18 + bob, bx - 5, -18 + bob], ROBE.watch[3]);
    p.hl(bx - 7, -25 + bob, 14, ROBE.watch[4]);
    p.hl(bx - 5, -12 + bob, 11, col(11569754));
    p.vl(bx, -18 + bob, 6, col(11569754));
    const bow = bowOf(s);
    R.add(8, () => {
      const hx = Math.round(bx * 1.2 + fx * 2.4 * bow), hy = Math.round(-25 + bob + by + 2 * bow);
      lantern2(p, hx, hy, 11, 13, s.lit);
      p.poly([hx - 6, hy - 13, hx + 6, hy - 13, hx + 3, hy - 18, hx - 3, hy - 18], ROBE.watch[2]);
      p.hl(hx - 8, hy - 13, 16, ROBE.watch[3]);
      p.vl(hx - 5, hy - 21, 8, col(11569754));
      p.vl(hx + 5, hy - 21, 8, col(11569754));
      slit(p, hx, hy - 6, fx, fy, 11, s.lit);
    });
    const th = s.k === 2;
    const az = th ? act2 === "wind" ? a : a : swing(s, a, s.k ? 2.2 : -2.3, s.k ? -1.5 : 1.5), el = act2 === "wind" ? th ? 0.1 : 0.8 : act2 === "hit" ? 0 : -0.2;
    weapon(R, act2 ? az : a + 1, act2 ? el : 0.9, th && act2 === "hit" ? 26 : 21, {
      bx,
      by,
      pole: 11,
      hot: act2 === "wind" && s.at > 0.7,
      hu: 13,
      hf: th && act2 === "hit" ? 9 : th && act2 === "wind" ? -3 : 4,
      sh: 19,
      arm: ROBE.watch[2]
    });
    R.draw();
  };
  PUP.moth = (p, s) => {
    const f = Math.abs(Math.sin(s.time * 22 + s.seed * 7)), w = 3 + f * 5, c = c3([3816034, 7106204, 10725068, 14474484]), hot = s.phase === "wind" || s.phase === "hit";
    const y = 0;
    for (const k of [-1, 1]) {
      p.poly([k, y - 1, k * w, y - 4 - f * 3, k * (w + 1), y, k * 2, y + 2], hot ? glow(Mg2[2]) : c[k < 0 ? 2 : 1]);
      p.poly([k, y, k * w * 0.7, y + 4, k * 1, y + 3], hot ? glow(Mg2[1]) : c[1]);
      p.set(k * (w - 2), y - 2, hot ? glow(16777215) : c[3]);
    }
    p.rect(-1, y - 2, 2, 6, col(2235448));
    const ex = Math.cos(s.dir) * 2;
    p.set(ex - 1, y - 2, glow(Mg2[2]));
    p.set(ex + 1, y - 2, glow(Mg2[2]));
    p.set(-2, y - 5, c[2]);
    p.set(2, y - 5, c[2]);
  };
  var FUR = c3([725030, 1384514, 2241630, 3494526, 7313332]);
  var BONE = c3([4536920, 8221328, 11773880, 14734808, 16446698]);
  PUP.angler = (p, s) => {
    const R = new Rig(p, s.dir), act2 = s.phase, cr = act2 === "wind" ? 3.4 * clamp01(s.at * 2) : 0, st = act2 === "hit" ? 6 : 0, gait = s.mv, hide = s.hide || 0, sink = hide * 7, u = 9 - cr * 0.7 + (act2 === "hit" ? 3 : 0) + (gait > 0.1 ? Math.abs(Math.sin(s.ph * 1.3)) * 1.2 : 0), br = Math.sin(s.time * 3 + s.seed * 9) * 0.4;
    const k = lerp(0.52, 1, Math.min(1, Math.abs(R.c) * 1.35)), wd = lerp(1.25, 1, Math.min(1, Math.abs(R.c) * 1.35)), P = (f, r, h) => R.pt(f * k, r * wd, h);
    for (const [f, r, o] of [
      [6, 5, 0],
      [6, -5, 3.1],
      [-8, 4.4, 3.4],
      [-8, -4.4, 0.3]
    ]) {
      if (hide > 0.5) break;
      const q = f > 0 ? 1 : -1, sw = Math.sin(s.ph * 1.3 + o) * 5 * gait + (act2 === "hit" ? q * 9 : act2 === "wind" ? q * 1.5 : 0), l = Math.max(0, Math.cos(s.ph * 1.3 + o)) * 3.4 * gait + (act2 === "hit" ? 2.5 : 0), J = [(f + sw * 0.4 - q) * k, r * 1.55 * wd, 4.6 + l * 0.4], T = [(f + sw + 1) * k, r * 1.5 * wd, l + 0.5];
      R.seg([f * k, r * wd, u - 1], J, FUR[2], 3).seg(J, T, FUR[1], 3);
      R.add(R.pt(...T)[2] + 1, () => {
        const z = R.pt(T[0] + 1.6, T[1], T[2]);
        p.hl(Math.round(z[0]) - 1, Math.round(z[1]), 3, BONE[2]);
      });
    }
    const tw = Math.sin(s.time * 5 + s.seed) * 3;
    R.seg([-12 * k, 0, u + 1 - sink], [-19 * k, tw, u + 6 - sink * 0.6], FUR[1], 3).ball(
      -19.5 * k,
      tw,
      u + 6.5 - sink * 0.6,
      2,
      FUR
    );
    R.ball(-8.5 * k, 0, u - 0.2 - sink + br, 5.2 * wd, FUR).ball(-1 * k, 0, u + 1.6 - sink + br, 6.6 * wd, FUR).ball(6 * k, 0, u + 2.6 - cr * 0.5 - sink, 6.4 * wd, FUR);
    for (let i = 0; i < 5; i++) {
      const f = -9 + i * 3.8, h = 3.2 + (i > 0 && i < 4 ? 1.8 : 0) + (act2 ? 1.4 : 0), z = u + 6.2 + (i > 1 ? 1.4 : 0) - sink;
      R.add(P(f, 0, u + 11)[2] + 3, () => {
        const q = P(f, 0, z), t = P(f - 2.6, 0, z + h);
        p.line(q[0], q[1], t[0], t[1], BONE[1], 2);
        p.set(t[0], t[1], BONE[3]);
      });
    }
    const jaw = act2 === "wind" ? 1.5 + 4 * clamp01(s.at * 1.5) : act2 === "hit" ? 5.5 : s.lit > 0.5 ? 1.6 : 0.4, hf = 12.5 + st, hu = u + 3.6 - cr * 0.5 - sink, hot = s.lit > 0.1;
    R.ball((hf + 2.5) * k, 0, hu - 5 - jaw * 0.75, 3.6 * wd, FUR, -2);
    R.add(P(hf + 5, 0, hu)[2] + 1, () => {
      if (jaw < 1) return;
      const q = P(hf + 4, 0, hu - 3.4 - jaw * 0.3);
      p.disc(q[0], q[1], 3.2 * wd, 1 + jaw * 0.5, hot ? glow(Mg2[1]) : col(1707812));
    });
    R.add(P(hf + 5, 0, hu)[2] + 4, () => {
      for (const r of [-4.4, 4.4]) {
        const h0 = P(hf - 2, r, hu + 4), h1 = P(hf - 7, r * 1.45, hu + 6.8);
        p.line(h0[0], h0[1], h1[0], h1[1], BONE[1], 2);
        p.set(h1[0], h1[1], BONE[3]);
      }
      const A = P(hf, 0, hu + 1), B = P(hf + 5.5, 0, hu - 1.4);
      ball(p, A[0], A[1], 5.8 * wd, BONE);
      ball(p, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.4, 4.9 * wd, BONE);
      ball(p, B[0], B[1], 4 * wd, BONE);
      if (R.s > -0.6)
        for (const r of [-3.4, 3.4]) {
          const e = P(hf + 3.4, r, hu + 0.8), n = P(hf + 8.8, r * 0.35, hu - 1);
          p.disc(e[0], e[1], 2, 1.8, OUT);
          if (hot) p.rect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 2, 2, glow(s.lit > 1.5 ? 16777215 : Mg2[2]));
          if (R.s > 0.2) p.set(n[0], n[1], OUT);
        }
      if (R.s > -0.5)
        for (const r of [-2.8, 0, 2.8]) {
          const t = P(hf + 7, r, hu - 4.4);
          p.vl(Math.round(t[0]), Math.round(t[1]), 2, BONE[4]);
        }
    });
    const L0 = P(hf - 1, 0, hu + 5.5), up2 = hide > 0.5 ? 7 : 12, sway = Math.sin(s.time * 1.9 + s.seed) * 2, L1 = P(hf + 4, sway, hu + up2), L2 = P(hf + 9.5, sway * 1.4, hu + up2 - 4.5);
    R.add(30, () => {
      p.line(L0[0], L0[1], L1[0], L1[1], FUR[3]);
      p.line(L1[0], L1[1], L2[0], L2[1], FUR[3]);
      const c = s.lit > 0.3 ? [glow(Mg2[1]), glow(Mg2[2]), glow(Mg2[3])] : [glow(Am2[1]), glow(Am2[2]), glow(Am2[3])];
      p.disc(L2[0], L2[1] + 1, 2.2, 2.4, c[0]);
      p.disc(L2[0], L2[1] + 1, 1.3, 1.5, c[1]);
      p.set(L2[0], L2[1] + 1, c[2]);
      p.hl(Math.round(L2[0]) - 1, Math.round(L2[1]) - 2, 3, OUT);
    });
    R.draw();
  };
  var STONE2 = c3(St2);
  PUP.golem = (p, s) => {
    const R = new Rig(p, s.dir), act2 = s.phase, up2 = s.rise ?? 1, k = s.k || 0;
    const lean = act2 === "wind" ? -3 * clamp01(s.at * 1.6) : act2 === "hit" ? 7 : act2 === "rec" ? 5 * (1 - s.at) : 0;
    const bob = s.mv > 0.1 ? Math.abs(Math.sin(s.ph)) * 2 : 0, h = lerp(0, 16, up2), bx = R.c * lean, by = R.s * lean * 0.5;
    for (const r of [-6, 6]) {
      const o = r > 0 ? Math.PI : 0, sw = Math.sin(s.ph + o) * 5 * s.mv, l = Math.max(0, Math.cos(s.ph + o)) * 4 * s.mv;
      if (up2 > 0.2) {
        R.seg([0, r, h], [sw, r * 1.2, 4 + l], STONE2[1], 7, -4);
        R.ball(sw + 1, r * 1.2, 3 + l, 5, STONE2, -3);
      }
    }
    const T = (x, y, w, hh, C2 = STONE2) => {
      p.rect(x, y, w, hh, C2[2]);
      p.hl(x, y, w, C2[4]);
      p.vl(x, y, hh, C2[3]);
      p.vl(x + 1, y, hh, C2[3]);
      p.vl(x + w - 1, y, hh, C2[1]);
      p.vl(x + w - 2, y, hh, C2[1]);
      p.hl(x, y + hh - 1, w, C2[1]);
    };
    R.add(3, () => {
      const X = Math.round(bx), Y = Math.round(-h - bob + by * 0.5);
      T(X - 10, Y - 5, 21, 6);
      T(X - 8, Y - 20, 17, 16);
      p.hl(X - 8, Y - 13, 17, STONE2[1]);
      T(X - 12, Y - 25, 25, 5);
    });
    R.add(9, () => {
      const X = Math.round(bx * 1.5), Y = Math.round(-h - bob - 25 + by);
      T(X - 8, Y - 12, 17, 12);
      const L2 = s.lit, a = s.fake ? [glow(16752714), glow(16767120)] : L2 > 1.5 ? [glow(16777215), glow(16777215)] : L2 > 0.1 ? [glow(Mg2[1]), glow(Mg2[3])] : [col(1774896), col(2366524)];
      p.rect(X - 6, Y - 10, 5, 8, a[0]);
      p.rect(X + 2, Y - 10, 5, 8, a[0]);
      p.rect(X - 5, Y - 8, 3, 5, a[1]);
      p.rect(X + 3, Y - 8, 3, 5, a[1]);
      p.poly([X - 16, Y - 12, X + 17, Y - 12, X + 9, Y - 19, X - 8, Y - 19], STONE2[2]);
      p.hl(X - 16, Y - 13, 33, STONE2[1]);
      p.hl(X - 14, Y - 14, 29, STONE2[3]);
      p.hl(X - 8, Y - 19, 17, STONE2[4]);
      T(X - 3, Y - 23, 7, 4);
      p.set(X - 17, Y - 14, STONE2[3]);
      p.set(X + 17, Y - 14, STONE2[2]);
      p.hl(X - 6, Y - 20, 5, col(3114878));
    });
    if (up2 > 0.3)
      for (const r of [-1, 1]) {
        const main = k === 1 ? r === 1 : true;
        let az = r * 1.25, el = -0.9, len = 13;
        if (act2 && main) {
          if (k === 0) {
            az = r * lerp(0.9, 0.25, act2 === "wind" ? clamp01(s.at * 2) : 1);
            el = act2 === "wind" ? lerp(-0.6, 1.35, easeOut(clamp01(s.at * 1.5))) : act2 === "hit" ? lerp(1.35, -0.5, easeOut(s.at)) : -0.55;
            len = 16;
          } else if (k === 1) {
            az = act2 === "wind" ? lerp(1.2, 2.5, clamp01(s.at * 1.5)) : act2 === "hit" ? lerp(2.5, -1.4, easeOut(s.at)) : -1.2;
            el = -0.15;
            len = 18;
          } else {
            el = act2 === "wind" ? 1.2 : -1.2;
          }
        }
        const ca = Math.cos(az), sa = Math.sin(az), sh = [lean * 0.8, r * 11, h + 18 + bob], el2 = [
          sh[0] + ca * Math.cos(el) * len * 0.5,
          sh[1] + sa * Math.cos(el) * len * 0.5,
          sh[2] + Math.sin(el) * len * 0.5
        ], hd = [sh[0] + ca * Math.cos(el) * len, sh[1] + sa * Math.cos(el) * len, sh[2] + Math.sin(el) * len];
        R.ball(sh[0], sh[1], sh[2], 4.6, STONE2);
        R.seg(sh, el2, STONE2[2], 5);
        R.seg(el2, hd, STONE2[1], 5);
        R.ball(hd[0], hd[1], hd[2], 6.4, STONE2, 2);
      }
    R.draw();
  };
  PUP.bird = (p, s) => {
    const c = c3([2761792, 5525614, 11051704]);
    if (s.fly) {
      const f = Math.sin(s.time * 26 + s.seed) > 0;
      p.rect(-1, -1, 3, 2, c[1]);
      if (f) {
        p.line(-1, -1, -4, -4, c[2]);
        p.line(1, -1, 4, -4, c[2]);
      } else {
        p.line(-1, 0, -4, 2, c[2]);
        p.line(1, 0, 4, 2, c[2]);
      }
    } else {
      const d = Math.cos(s.dir) > 0 ? 1 : -1, pk = s.peck ? 2 : 0;
      p.rect(-1, -4, 3, 3, c[1]);
      p.set(d * 2, -5 + pk, c[2]);
      p.set(d * 3, -5 + pk, col(15501874));
      p.set(-d * 2, -3, c[0]);
      p.set(0, -1, c[0]);
      p.set(1, -1, c[0]);
    }
  };

  // src/view/art/boss.ts
  var F2 = [920094, 1708854, 2760788, 4273532, 7496892].map((h) => col(h));
  var NKC = [1710680, 2832036, 4744938, 8365311, 13623551].map((h) => col(h));
  var LG = [2235448, 4011096, 6115964, 8747684, 11840456].map((h) => col(h));
  var BN = RAMPS.Bn.map((h) => col(h));
  var BZ = [3810352, 8016708, 11896408, 15254664].map((h) => col(h));
  var drawLegs = (p, s, R, c, sn, H, L2) => {
    s.feet.forEach((f, i) => {
      const sd = i ? 8 : -8, hip = R.pt(-1, sd, H - 3), ft = f;
      const dx = ft[0] - hip[0], dy = ft[1] - hip[1], d = Math.hypot(dx, dy), LEN = 25, bend = Math.sqrt(Math.max(0, LEN * LEN - d * d / 4));
      const mx = (hip[0] + ft[0]) / 2 - c * bend * 0.75, my = (hip[1] + ft[1]) / 2 - sn * bend * 0.35 - Math.abs(c) * 2;
      const dep = ft[2] * 16 * 0.06 + (i ? c : -c) * 3 + sn * 2;
      L2.push([
        dep - 6,
        () => {
          p.line(hip[0], hip[1], mx, my, LG[1], 6);
          p.line(hip[0] - 1, hip[1], mx - 1, my, LG[2], 3);
          p.line(mx, my, ft[0], ft[1] - 1, LG[2], 4);
          p.line(mx - 1, my, ft[0] - 1, ft[1] - 1, LG[3], 1);
          p.disc(mx, my, 3, 3, LG[3]);
          for (const t of [-0.6, 0, 0.6]) {
            const a = s.dir + t, tx = ft[0] + Math.cos(a) * 9, ty = ft[1] + Math.sin(a) * 7;
            p.line(ft[0], ft[1], tx, ty, LG[2], 3);
            p.line(tx, ty, tx + Math.cos(a) * 2, ty + Math.sin(a) * 2, BN[3], 2);
          }
          p.line(ft[0], ft[1], ft[0] - c * 5, ft[1] - sn * 4, LG[1], 2);
        }
      ]);
    });
  };
  var drawBelly = (p, s, R, c, sn, H, br) => {
    R.add(R.pt(12, 0, H + 2)[2] + 9, () => {
      const vis = clamp((sn + 0.8) / 0.5, 0, 1);
      if (vis < 0.05) return;
      const q = R.pt(14.5, 0, H - 1 + br), b = Math.min(1.35, s.belly), fl = 1 + Math.sin(s.time * 13) * 0.05 + Math.sin(s.time * 7.3) * 0.05, r = (6.2 + 4.2 * b) * vis * fl, x = q[0] - c * 1.5, y = q[1] + 1;
      p.disc(x, y, r, r * 0.95, half(RAMPS.Am[0]));
      p.disc(x, y + 0.5, r * 0.8, r * 0.76, glow(RAMPS.Am[1]));
      p.disc(x, y + 1, r * 0.56, r * 0.54, glow(RAMPS.Am[2]));
      if (b > 0.6) p.disc(x, y + 1.4, r * 0.3, r * 0.28, glow(RAMPS.Am[3]));
      for (let i = -2; i <= 2; i++) {
        const w = Math.sin(s.time * 5 + i * 1.7) * 0.9;
        p.line(x + i * r * 0.44, y - r * 0.95, x + i * r * 0.36 + w - c * 2, y + r * 0.55 + (i & 1) * 2, F2[1], 1);
        p.set(x + i * r * 0.36 + w - c * 2, y + r * 0.55 + (i & 1) * 2, F2[3]);
      }
    });
  };
  var drawFeathers = (p, s, R, H, L2, w, fk) => {
    for (let i = 0; i < 46; i++) {
      const h1 = hash(i, 1), h2 = hash(i, 2), f = (-26 + h1 * 38) * fk, r = (h2 - 0.5) * 30, u = H + 4 + (1 - Math.abs(h2 - 0.5) * 2) * 10;
      const len = 9 + hash(i, 3) * 11 + s.wing * 8;
      const A = R.pt(f, r, u), out2 = Math.sign(r || 1) * (3 + s.wing * 12), B = R.pt(f - 5 - w * 10 + Math.sin(s.time * 6 + i) * 1.2, r + out2, u - len + s.wing * 14);
      L2.push([
        (A[2] + B[2]) / 2 + 3,
        () => {
          const k = h2 < 0.3 ? 2 : h2 < 0.6 ? 1 : 3;
          p.line(A[0], A[1], B[0], B[1], F2[k], 2);
          p.set(B[0], B[1], F2[4]);
        }
      ]);
    }
  };
  var drawHarness = (p, s, R, H, fk) => {
    R.add(R.pt(8, 0, H + 12)[2] + 14, () => {
      for (let t = -1; t <= 1; t += 0.06) {
        const q2 = R.pt((9 + (1 - t * t) * 2) * fk, t * 12, H + 3 + Math.sqrt(1 - t * t) * 13);
        p.rect(q2[0] - 1, q2[1] - 1, 3, 3, BZ[2]);
        p.set(q2[0] - 1, q2[1] - 1, BZ[3]);
        p.set(q2[0] + 1, q2[1] + 1, BZ[1]);
      }
      const q = R.pt(12, 5, H - 1);
      for (let i = 0; i < 6; i++) p.set(q[0] + Math.sin(s.time * 4 + i * 0.5) * i * 0.5, q[1] + i * 2, BZ[3]);
    });
  };
  var drawNeck = (p, s, c, sn, L2) => {
    s.neck.forEach((q, i) => {
      const t = i / (NECK_JOINTS - 1), r = lerp(7.4, 4.2, t), o = s.neck[i - 1];
      if (o) {
        const n = Math.floor(Math.hypot(q[0] - o[0], q[1] - o[1]) / (r * 0.7));
        for (let j = 1; j <= n; j++) {
          const v = j / (n + 1);
          L2.push([
            lerp(o[2], q[2], v) * 16 * 0.1 + 9 + i,
            () => ball(p, lerp(o[0], q[0], v), lerp(o[1], q[1], v), r - 0.4, i < 2 ? F2 : NKC)
          ]);
        }
      }
      L2.push([
        q[2] * 16 * 0.1 + 10 + i,
        () => {
          ball(p, q[0], q[1], r, i < 2 ? F2 : NKC);
          if (i > 2 && i < 7 && sn > -0.3) p.rect(q[0] + c * r * 0.5 - 1, q[1] + 2, 2, 5, col(12592212));
          if (i % 2 && i > 1) p.hl(q[0] - 2, q[1] - r * 0.4, 3, NKC[4]);
        }
      ]);
    });
  };
  var drawHead = (p, s, c, sn, L2, hs) => {
    const e = s.neck[NECK_JOINTS - 1], pr = s.neck[NECK_JOINTS - 2];
    const hx = e[0] + c * 4, hy = e[1] + sn * 3;
    const down2 = clamp((e[1] - pr[1]) / 8, -1, 1.4);
    L2.push([
      e[2] * 16 * 0.1 + 40,
      () => {
        ball(p, e[0], e[1], 5.6 * hs, NKC);
        const bl = 13, op = s.beak * 4;
        const tx = hx + c * bl, ty = hy + sn * bl * 0.8 + down2 * 5 + 1;
        p.line(hx, hy - 1, tx, ty - op * 0.3, col(2760760), 4);
        p.line(hx, hy - 2, tx, ty - 1 - op * 0.3, col(5917288), 2);
        p.line(hx, hy + 2, tx - c * 3, ty + op, col(2760760), 3);
        if (s.beak > 0.2) {
          p.line(hx, hy + 1, tx - c * 3, ty + op * 0.4, glow(RAMPS.Am[2]), 2);
          p.set(tx - c * 4, ty + op * 0.4, glow(RAMPS.Am[3]));
        }
        const kh = 14 * hs, kw = 5 * hs;
        p.poly(
          [e[0] - kw, e[1] - 3, e[0] + kw, e[1] - 3, e[0] + 3 - c * 3, e[1] - kh - 1, e[0] - 2 - c * 5, e[1] - kh],
          BN[2]
        );
        p.poly([e[0] - kw, e[1] - 3, e[0], e[1] - 3, e[0] - c * 4, e[1] - kh, e[0] - 2 - c * 5, e[1] - kh], BN[3]);
        p.line(e[0] - 2 - c * 5, e[1] - kh, e[0] + 3 - c * 3, e[1] - kh - 1, BN[4]);
        if (sn > 0.3) p.vl(e[0], e[1] - kh + 2, kh - 6, BN[4]);
        const eye = s.staggered ? col(16777215) : glow(RAMPS.Mg[2]);
        if (sn > -0.7) {
          if (Math.abs(c) > 0.75) {
            p.rect(e[0] + c * 2 - 1, e[1] - 1, 3, 2, eye);
          } else {
            const eo = Math.round(3.4 * hs);
            p.rect(e[0] - eo - 1, e[1] - 1, 3, 2, eye);
            p.rect(e[0] + eo - 1, e[1] - 1, 3, 2, eye);
          }
        }
      }
    ]);
  };
  PUP.boss = (p, s) => {
    const R = new Rig(p, s.dir), c = R.c, sn = R.s, H = s.bodyHeight, L2 = R.L;
    const w = Math.min(1, Math.hypot(s.velocityX, s.velocityY) / 8), fk = lerp(0.6, 1, Math.min(1, Math.abs(c) * 1.3)), hs = 1 + 0.32 * clamp((sn - 0.35) * 1.8, 0, 1);
    drawLegs(p, s, R, c, sn, H, L2);
    const st = s.staggered ? 2 : 0, br = Math.sin(s.time * 3) * 0.6;
    const body = [
      [-23, 6, 8],
      [-16, 4, 12],
      [-7, 2, 15.5],
      [3, 1, 16],
      [12, 2, 13]
    ];
    for (const [f, u, r] of body) R.ball(f * fk, 0, H + u - st + br, r, F2, 0);
    drawBelly(p, s, R, c, sn, H, br);
    drawFeathers(p, s, R, H, L2, w, fk);
    drawHarness(p, s, R, H, fk);
    drawNeck(p, s, c, sn, L2);
    drawHead(p, s, c, sn, L2, hs);
    R.draw();
  };

  // src/view/art/folk.ts
  var G5 = (a) => a.map((h) => glow(h));
  var C5 = (a) => a.map((h) => col(h));
  var EMBER = {
    cl: G5([4857354, 8273168, 12084766, 15243834, 16764800]),
    c2: G5([5909004, 9850895, 13664292, 16166988, 16769184]),
    sk: G5([9062936, 12614192, 15773792, 16767128, 16773320]),
    hr: G5([3019270, 4857354, 7222286, 9719834, 12614192]),
    eye: glow(3019270),
    hi: glow(16774874),
    sash: glow(16769184),
    wd: G5([5909004, 9850895, 13664292]),
    core: glow(16777215),
    dim: G5([3807240, 5909004, 8273168])
  };
  var REAL = {
    cl: C5([5903400, 9184312, 12597828, 14835802, 16752778]),
    c2: C5([1854086, 2911920, 5018828, 8176860, 12643568]),
    sk: C5([9067088, 12092528, 15252636, 16768188, 16773340]),
    hr: C5([1182232, 2036776, 3417150, 5521502, 8021120]),
    eye: col(2036776),
    hi: col(16774874),
    sash: col(16766346),
    wd: C5([4860962, 8014900, 11040848]),
    core: glow(16774874),
    dim: C5([2761792, 4208732, 6050936])
  };
  var KIND = {
    // h height, w width of the hem, hd head
    man: { h: 1, w: 5, hd: 3, knot: 1 },
    woman: { h: 0.95, w: 5.4, hd: 3, bun: 1, long: 1, alt: 1 },
    girl: { h: 0.62, w: 4, hd: 2.9, bob: 1, long: 1 },
    teen: { h: 0.82, w: 4.6, hd: 2.9, bob: 1, long: 1 },
    keeper: { h: 1, w: 5.4, hd: 3, hat: 1 },
    old: { h: 0.86, w: 5, hd: 3, bald: 1, bent: 2 },
    watch: { h: 1.08, w: 5.4, hd: 3, band: 1, knot: 1 }
  };
  var POSE = {
    // low: how far the body sinks; lean: forwards; a, b: hands as [forwards, sideways, height] of a grown-up
    stand: { a: [1, 4.4, 7], b: [1, -4.4, 7] },
    crouch: { low: 5, lean: 1.6, a: [5.4, 1.6, 8.6], b: [5.4, -1.6, 8.6] },
    sit: { low: 6.5, a: [4, 3, 7.5], b: [4, -3, 7.5] },
    reach: { lean: 1.4, a: [8, 1, 11], b: [1, -4.4, 7] },
    low: { low: 3, lean: 2.4, a: [8, 1.5, 5], b: [7, -1.5, 5] },
    up: { a: [2.4, 2.6, 21], b: [2.4, -2.6, 21] },
    wave: { a: [1, 5.6, 20], b: [1, -4.4, 7] },
    hold: { a: [5, 1.4, 11], b: [5, -1.4, 11] },
    spread: { lean: 0.6, a: [2, 9.5, 14], b: [2, -9.5, 14] },
    bow: { low: 1, lean: 4.4, nod: 3, a: [2.4, 2.6, 6.5], b: [2.4, -2.6, 6.5] },
    droop: { low: 0.6, lean: 0.8, nod: 2.2, a: [0.6, 3.8, 6], b: [0.6, -3.8, 6] },
    hug: { lean: 1.6, nod: 1, a: [6, 3, 11], b: [6, -3, 11] },
    head: { a: [1.4, 3.6, 20], b: [1.4, -3.6, 20] },
    push: { lean: 3, a: [7, 2, 11.5], b: [7, -2, 11.5] },
    guard: { low: 1, lean: 1, a: [5, 2, 12], b: [3, -1.6, 9] },
    swing: { low: 2, lean: 3, a: [5, 2.4, 17], b: [3, 0, 15] }
  };
  var stance = (n) => POSE[n];
  var mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  PUP.folk = (p, s) => {
    const K = KIND[s.k], C2 = s.real ? REAL : EMBER, R = new Rig(p, s.dir), fx = R.c, fy = R.s, h = K.h, P = stance(s.pose) || POSE.stand, Q = stance(s.from) || P, k = s.pk ?? 1, v = (n) => lerp(Q[n] || 0, P[n] || 0, k);
    const mv = s.mv || 0, step4 = Math.abs(Math.sin(s.ph || 0));
    const low2 = v("low") * h, lean = v("lean") + mv * 1.2 + (K.bent || 0), nod = v("nod") + (K.bent || 0) * 0.5, bob = mv > 0.3 ? step4 > 0.7 ? 1 : 0 : Math.sin((s.time || 0) * 2.2 + (s.seed || 0) * 9) > 0.35 ? 1 : 0, back = fy < -0.3;
    const bx = fx * lean * 0.8, by = fy * lean * 0.5, yS = Math.round(-14 * h + low2 + bob * (mv > 0.3 ? 1 : 0.6) + by), cl = K.alt ? C2.c2 : C2.cl;
    if (!K.long || mv > 0.3) legs2(p, R, s.ph || 0, mv * (K.long ? 0.55 : 1), C2.hr, Math.max(1.5, 6 * h - low2 * 0.6));
    else if (low2 < 3) {
      p.rect(-2, -1, 1, 1, C2.sk[2]);
      p.rect(1, -1, 1, 1, C2.sk[2]);
    }
    const A = mix(Q.a, P.a, k), B = mix(Q.b, P.b, k);
    const hand = (q, sd) => {
      let [f, r2, u] = q;
      if (mv > 0.3 && (s.pose === "stand" || !s.pose)) f += Math.sin((s.ph || 0) + (sd > 0 ? Math.PI : 0)) * 3;
      if (s.pose === "dance") {
        const w = Math.sin((s.time || 0) * 5 + (sd > 0 ? 0 : Math.PI));
        f = 2;
        r2 = sd * 6;
        u = 13 + w * 7;
      }
      const [x, y] = R.pt(f * (h * 0.3 + 0.7), r2 * (h * 0.3 + 0.7), u * h - low2);
      return [x + bx * 0.4, y + bob * 0.6];
    };
    const hands = [hand(A, 1), hand(B, -1)];
    const arm = (i) => {
      const sd = i ? -1 : 1, [sx, sy] = R.pt(0, sd * 2.6 * (h * 0.4 + 0.6), 0), [x, y] = hands[i];
      p.line(sx + bx, yS + 2 + sy * 0.5, x, y, cl[i ? 1 : 3], 2);
      p.rect(Math.round(x), Math.round(y), 2, 2, C2.sk[3]);
    };
    const far = R.pt(0, 1, 0)[1] < 0 ? 0 : 1;
    const item = () => thing(p, C2, s, R, hands, h, yS, bx, back);
    arm(far);
    if (back) item();
    const yH = Math.round(-(K.long ? 1.4 : 2.6) * h + low2 * 0.5), wd = K.w * (h * 0.35 + 0.65) + (low2 > 3 ? 1.2 : 0);
    robe(p, 0, yH, wd, bx, yS + 1, 2.6 * (h * 0.3 + 0.7), cl, { pow: 0.8, fold: 4 });
    p.hl(Math.round(-wd), yH, Math.round(wd * 2 + 1), cl[4]);
    {
      const y = Math.round(lerp(yS, yH, 0.46)), w = Math.round(lerp(2.6, wd, 0.4)) + 1;
      p.rect(Math.round(bx * 0.6) - w, y, w * 2 + 1, h > 0.7 ? 2 : 1, C2.sash);
      if (back && K.long) p.rect(Math.round(bx * 0.6) - 2, y - 1, 5, 4, C2.sash);
    }
    if (K.bun || K.bob || K.hat) p.hl(Math.round(bx) - 2, yS + 1, 5, C2.hi);
    const r = K.hd, hx = Math.round(bx * 1.2 + fx * nod * 0.7), hy = Math.round(yS - r - 0.4 + nod * 0.7);
    const cap = s.cap || 0;
    if (cap < 1) {
      ball(p, hx, hy, r + 0.2, back ? C2.hr : C2.sk);
      if (!back) {
        const ex = Math.round(fx * 1.6), e = C2.eye;
        if (Math.abs(fx) < 0.85) {
          p.set(hx + ex - 1, hy + 1, e);
          p.set(hx + ex + 1, hy + 1, e);
        } else p.set(hx + ex, hy + 1, e);
      }
      if (K.hat) {
        for (let j = -2; j <= 2; j++) {
          const w = 7 * Math.sqrt(1 - (j / 3.1) ** 2);
          for (let i = Math.round(-w); i <= Math.round(w); i++)
            p.set(hx + i, hy - 2 + j, j > 0 ? C2.c2[1] : i < -2 ? C2.c2[4] : i > 3 ? C2.c2[1] : C2.c2[3]);
        }
        for (let j = 0; j <= 5; j++) {
          const w = lerp(5.4, 0.5, j / 5);
          for (let i = Math.round(-w); i <= Math.round(w); i++)
            p.set(hx + i, hy - 3 - j, i < -w * 0.3 ? C2.c2[4] : i > w * 0.4 ? C2.c2[1] : C2.c2[3]);
        }
      } else {
        if (!K.bald) {
          for (let j = -r - 1; j <= (back ? r - 1 : -1); j++) {
            const w = (r + 0.6) * Math.sqrt(Math.max(0, 1 - (j / (r + 1.2)) ** 2));
            for (let i = Math.round(-w); i <= Math.round(w); i++)
              if (back || j < -1 || Math.abs(i) > w - 1.4)
                p.set(hx + i, hy + j, i < -w * 0.4 && j < 0 ? C2.hr[3] : C2.hr[1]);
          }
        }
        if (K.knot) p.rect(hx - 1, hy - r - 3, 2, 2, C2.hr[2]);
        if (K.bun) {
          ball(p, hx - fx * 2.4, hy - r - 0.4 + (back ? 1 : 0), 1.9, C2.hr);
          p.set(hx - Math.round(fx * 2.4) + 1, hy - r - 1, C2.hi);
        }
        if (K.bob) {
          const w = r + 1;
          for (const q2 of [-1, 1]) if (back || q2 * fx < 0.5) p.vl(hx + q2 * w, hy - 1, 4, C2.hr[2]);
          if (back) p.rect(hx - r, hy + 1, r * 2 + 1, 2, C2.hr[1]);
          const q = fx > 0.2 ? -1 : 1;
          p.rect(hx + q * 2, hy - r - 2, 2, 2, C2.hi);
          p.set(hx + q * 4 - (q < 0 ? 0 : 0), hy - r - 1, C2.hi);
        }
        if (K.band) {
          p.hl(hx - r, hy - 1, r * 2 + 1, C2.hi);
        }
      }
    }
    if (cap > 0) {
      const y = lerp(hy - 9, hy + 3, smoothstep(0, 1, cap)), lit = s.lit ?? 1, W = 5;
      for (let j = 0; j < 10; j++) {
        const t = (j + 0.5) / 10, w = W * (0.8 + 0.2 * Math.sin(t * Math.PI));
        for (let i = Math.round(-w); i < Math.round(w); i++) {
          const e = Math.hypot((i + 0.5) / w * 0.9, (t - 0.55) * 1.8), q = lit * 1.05 - e, hot = s.hue === "bad" ? [glow(16756940), glow(16722542), glow(11015248)] : [C2.core, glow(16765040), glow(15501874)];
          p.set(
            hx + i,
            y - 10 + j,
            j % 3 === 2 ? C2.dim[lit > 0.3 ? 2 : 1] : q > 0.45 ? hot[0] : q > 0 ? hot[1] : q > -0.5 && lit > 0.05 ? hot[2] : C2.dim[i < 0 ? 2 : 1]
          );
        }
      }
      p.hl(hx - 3, y - 11, 7, C2.dim[0]);
      p.hl(hx - 3, y, 7, C2.dim[0]);
    }
    arm(1 - far);
    if (!back) item();
  };
  var thing = (p, C2, s, R, H, h, yS, bx, back) => {
    const n = s.hold;
    if (!n) return;
    const [a, b] = H, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L2 = s.lamp ?? 1, X = Math.round;
    const lamp = (x, y) => {
      x = X(x);
      y = X(y);
      p.set(x, y, C2.wd[2]);
      p.hl(x - 2, y + 1, 4, C2.dim[0]);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++)
          p.set(
            x - 2 + i,
            y + 2 + j,
            L2 > 0.06 ? i > 0 && i < 3 && j < 3 ? C2.core : glow(L2 > 0.5 ? 16762984 : 12084766) : C2.dim[1]
          );
      p.hl(x - 2, y + 6, 4, C2.dim[0]);
    };
    if (n === "lamp") lamp(a[0] + 1, a[1] + 1);
    else if (n === "lamps") {
      lamp(a[0] + 1, a[1] + 1);
      lamp(b[0] + 1, b[1] + 1);
    } else if (n === "egg") {
      const x = X(mid[0]) + 1, y = X(mid[1]) - 1;
      p.rect(x - 1, y - 3, 3, 1, C2.core);
      p.rect(x - 2, y - 2, 5, 3, C2.core);
      p.rect(x - 1, y + 1, 3, 1, C2.sk[3]);
      p.set(x + 1, y - 1, C2.sk[3]);
    } else if (n === "big") {
      const x = X(mid[0]), y = X(mid[1]) + 2;
      for (let j = 0; j < 9; j++) {
        const t = (j + 0.5) / 9, w = 4.6 * (0.8 + 0.2 * Math.sin(t * Math.PI));
        for (let i = Math.round(-w); i < Math.round(w); i++) {
          const q = 1.05 - Math.hypot((i + 0.5) / w * 0.9, (t - 0.55) * 1.8);
          p.set(x + i, y - 8 + j, j % 3 === 2 ? C2.dim[2] : q > 0.45 ? C2.core : q > 0 ? glow(16765040) : glow(15501874));
        }
      }
      p.hl(x - 3, y - 9, 7, C2.dim[0]);
      p.hl(x - 3, y + 1, 7, C2.dim[0]);
    } else if (n === "bundle") {
      const x = X(bx - R.c * 5), y = yS + 4;
      ball(p, x, y, 3.8, C2.c2);
      p.rect(x - 1, y - 5, 2, 2, C2.hi);
    } else if (n === "yoke") {
      const y = yS + 1;
      p.line(bx - 10, y - 1, bx + 10, y - 1, C2.wd[2], 1);
      for (const q of [-1, 1]) {
        const x = X(bx + q * 10);
        p.vl(x, y, 5, C2.wd[1]);
        p.rect(x - 2, y + 5, 5, 4, C2.wd[1]);
        p.hl(x - 2, y + 5, 5, L2 > 0.1 ? C2.core : C2.wd[2]);
      }
    } else if (n === "cask") {
      const x = X(mid[0] + 1), y = X(mid[1]);
      p.rect(x - 3, y - 4, 7, 6, C2.wd[1]);
      p.hl(x - 3, y - 4, 7, C2.wd[2]);
      p.hl(x - 3, y - 1, 7, C2.dim[0]);
    } else if (n === "snuff") {
      const [x, y] = b, tx = a[0] + R.c * 7 + (Math.abs(R.c) < 0.3 ? 5 : 0), ty = a[1] - 9 * (s.tip ?? 0.6);
      p.line(x, y, tx, ty, C2.wd[2], 1);
      p.rect(X(tx) - 1, X(ty), 3, 2, C2.dim[1]);
    } else if (n === "blade") {
      const u = s.tip ?? 0.7, sd = Math.sign(R.c) || 1, x = a[0], y = a[1], tx = x + sd * lerp(15, 3, u), ty = y - lerp(-1, 17, u);
      p.line(b[0], b[1], x, y, C2.wd[2], 1);
      p.line(x, y, tx, ty, C2.hi, 2);
    }
  };
  PUP.mbird = (p, s) => {
    const g = s.g, C2 = s.real ? REAL : EMBER, f = Math.abs(Math.cos(s.dir)) < 0.25 ? 0.25 * (Math.cos(s.dir) < 0 ? -1 : 1) : Math.cos(s.dir), sd = f < 0 ? -1 : 1, po = s.pose || "idle", k = s.pk ?? 1, was2 = s.from || "idle", T = s.time || 0;
    const amt = (n) => po === n ? was2 === n ? 1 : k : was2 === n ? 1 - k : 0, sit = amt("sit"), peck = amt("peck"), gulp = amt("gulp"), fl = amt("flap") + amt("glide") + amt("shield");
    const mv = s.mv || 0, bob = mv > 0.3 ? Math.abs(Math.sin(s.ph || 0)) * 1.4 * g : 0, leg = lerp(7.5, 1.4, sit) * g, bx = 0, by = -leg - 4.4 * g - bob + (amt("glide") ? Math.sin(T * 9) * 0.5 : 0), body = [C2.hr[1], C2.hr[2], C2.cl[1], C2.cl[2], C2.cl[3]];
    if (sit < 0.7 && !amt("glide"))
      for (const q of [-1, 1]) {
        const w = Math.sin((s.ph || 0) + (q > 0 ? Math.PI : 0)) * mv, x0 = q * 1.6 * g, x1 = x0 + w * 4 * g * sd + (q > 0 ? 1 : 0), up2 = Math.max(0, Math.cos((s.ph || 0) + (q > 0 ? Math.PI : 0))) * mv * 2 * g;
        p.line(x0, by + 3 * g, (x0 + x1) / 2 - sd * 1.2 * g, by + 3 * g + leg * 0.5, C2.sk[1], g > 0.7 ? 2 : 1);
        p.line((x0 + x1) / 2 - sd * 1.2 * g, by + 3 * g + leg * 0.5, x1, -up2, C2.sk[1], g > 0.7 ? 2 : 1);
        p.hl(Math.round(Math.min(x1, x1 + sd * 2.4 * g)), -up2, Math.max(1, Math.round(2.6 * g)), C2.sk[2]);
      }
    for (let i = 0; i < 5; i++) {
      const x = -sd * (2 + i * 1.3) * g, y = by - (1.6 - i * 0.5) * g, l = (5 + i * 0.9 + Math.sin(T * 2 + i) * 0.4) * g;
      p.line(x, y, x - sd * 1.6 * g, y + l * 0.8, body[i & 1 ? 1 : 2], g > 0.9 ? 2 : 1);
    }
    const wing = (q) => {
      const a = amt("glide") ? 0.15 + Math.sin(T * 7) * 0.06 : amt("shield") ? 0.5 : 0.35 + 0.55 * Math.sin(T * 17);
      for (let i = 0; i < 5; i++) {
        const l = (7 + i * 2.2) * g * fl, an = -a - i * 0.13, x = q * (2 + i * 0.5) * g;
        p.line(
          x,
          by - 2 * g,
          x + q * Math.cos(an) * l,
          by - 2 * g + Math.sin(an) * l + i * 0.9 * g,
          body[2 + (i & 1)],
          g > 0.7 ? 2 : 1
        );
      }
    };
    if (fl > 0.05) {
      wing(-1);
      wing(1);
    }
    ball(p, bx - sd * 0.8 * g, by, 5.6 * g, body);
    ball(p, bx + sd * 2.2 * g, by - 0.8 * g, 4.4 * g, body);
    if (s.fire > 0.02) {
      const r = (1.6 + 2 * s.fire) * g;
      ball(p, bx + sd * 1.4 * g, by + 0.6 * g, r + 1, [
        glow(15501874),
        glow(15501874),
        glow(16762984),
        glow(16762984),
        glow(16771248)
      ]);
      ball(p, bx + sd * 1.4 * g, by + 0.6 * g, r, [C2.core, C2.core, C2.core, C2.core, C2.core]);
    }
    const c0 = [bx + sd * 4.6 * g, by - 3 * g];
    let hd = [bx + sd * 7.4 * g, by - 11.5 * g + Math.sin(T * 1.7) * 0.5 * g];
    const to = (q, w) => {
      hd = [lerp(hd[0], q[0], w), lerp(hd[1], q[1], w)];
    };
    to([bx + sd * 5 * g, by - 3.4 * g], sit);
    to([bx + sd * 11 * g, -1.6 * g - (s.py || 0)], peck * (0.72 + 0.28 * Math.max(0, Math.sin(T * 11))));
    to([bx + sd * 5.6 * g, by - 14 * g], gulp);
    if (amt("shield")) to([bx + sd * 8.6 * g, by - 8 * g], amt("shield"));
    if (amt("glide")) to([bx + sd * 11 * g, by - 6 * g], amt("glide"));
    const m = [
      lerp(c0[0], hd[0], 0.5) + sd * (peck > 0.3 ? 2.6 : -1.2) * g,
      Math.min(c0[1], hd[1]) - (peck > 0.3 ? 1.5 : -3) * g
    ];
    let q0 = c0;
    for (let i = 1; i <= 6; i++) {
      const t = i / 6, a = (1 - t) ** 2, b = 2 * t * (1 - t), e = t * t, q = [c0[0] * a + m[0] * b + hd[0] * e, c0[1] * a + m[1] * b + hd[1] * e];
      p.line(
        q0[0],
        q0[1],
        q[0],
        q[1],
        s.fire > 0.02 && gulp > 0.2 && Math.abs(t - (1 - (s.gk ?? 1))) < 0.22 ? C2.core : C2.sk[1],
        Math.max(1, Math.round((3.4 - 1.6 * t) * g))
      );
      q0 = q;
    }
    ball(p, hd[0], hd[1], Math.max(1, 1.9 * g), C2.sk);
    p.line(
      hd[0] + sd * 1.4 * g,
      hd[1] + 0.3 * g,
      hd[0] + sd * 4.2 * g,
      hd[1] + 1 * g + (gulp > 0.3 ? -2 * g : 0),
      C2.hi,
      g > 0.9 ? 2 : 1
    );
    if (g > 0.5) {
      p.poly(
        [hd[0] - sd * 1.8 * g, hd[1] - 1 * g, hd[0] + sd * 1.6 * g, hd[1] - 1 * g, hd[0] - sd * 0.2 * g, hd[1] - 4.4 * g],
        C2.hi
      );
    }
    p.set(hd[0] + sd * 0.6 * g, hd[1] - 0.3 * g, C2.eye);
    if (g > 0.9) p.line(hd[0] - sd * 0.4 * g, hd[1] + 2 * g, hd[0] - sd * 0.6 * g, hd[1] + 4 * g, C2.cl[3], 1);
  };
  PUP.mthing = (p, s) => {
    const C2 = s.real ? REAL : EMBER, L2 = s.lamp ?? 1, T = s.time || 0;
    const flame = (x, y, r) => {
      if (r < 0.4) return;
      for (let j = 0; j < r * 2.6; j++) {
        const t = j / (r * 2.6), w = r * Math.sqrt(1 - t) * (0.75 + 0.25 * Math.sin(T * 13 + j * 1.3)), o = Math.sin(T * 9 + j * 0.7) * t * r * 0.5 + (s.wind || 0) * t * t * r * 2;
        for (let i = Math.round(-w); i <= Math.round(w); i++)
          p.set(
            x + i + o,
            y - j,
            Math.abs(i) < w * 0.45 && t < 0.6 ? C2.core : t < 0.75 ? glow(16765040) : glow(15501874)
          );
      }
    };
    if (s.k === "nest") {
      for (let i = -5; i <= 5; i++) {
        p.set(i, -1 - (Math.abs(i) > 3 ? 1 : 0), C2.wd[1]);
        p.set(i, 0, C2.wd[hash(i, 3) < 0.5 ? 1 : 2]);
      }
      if (s.n) {
        p.rect(-1, -5, 3, 1, C2.core);
        p.rect(-2, -4, 5, 3, C2.core);
        p.set(1, -3, C2.sk[3]);
      }
    } else if (s.k === "egg") {
      const q = Math.round(Math.sin(T * 30) * (s.shake || 0) * 1.4);
      p.rect(-1 + q, -5, 3, 1, C2.core);
      p.rect(-2 + q, -4, 5, 3, C2.core);
      p.rect(-1 + q, -1, 3, 1, C2.sk[3]);
      p.set(1 + q, -3, C2.sk[3]);
      if (s.n) {
        p.set(q, -4, C2.eye);
        p.set(1 + q, -3, C2.eye);
        p.set(q, -2, C2.eye);
      }
    } else if (s.k === "shell") {
      p.rect(-3, -1, 3, 1, C2.hi);
      p.set(-3, -2, C2.hi);
      p.set(1, 0, C2.hi);
      p.rect(2, -1, 2, 1, C2.hi);
      p.set(4, -2, C2.hi);
    } else if (s.k === "floorlamp") {
      p.hl(-3, -8, 6, C2.dim[0]);
      p.rect(-3, -7, 6, 6, L2 > 0.06 ? glow(L2 > 0.5 ? 16762984 : 12084766) : C2.dim[1]);
      if (L2 > 0.06) p.rect(-2, -6, 4, 4, C2.core);
      p.hl(-3, -1, 6, C2.dim[0]);
      p.set(0, -9, C2.wd[2]);
    } else if (s.k === "post") {
      p.vl(0, -19, 19, C2.wd[1]);
      p.hl(-2, 0, 5, C2.wd[0]);
      p.hl(-3, -26, 7, C2.dim[0]);
      p.rect(-3, -25, 7, 6, L2 > 0.06 ? glow(L2 > 0.5 ? 16762984 : 12084766) : C2.dim[1]);
      if (L2 > 0.06) p.rect(-2, -24, 5, 4, C2.core);
      p.hl(-3, -19, 7, C2.dim[0]);
    } else if (s.k === "bowl") {
      p.poly([-9, -8, 10, -8, 6, -3, -5, -3], C2.wd[1]);
      p.hl(-9, -8, 19, C2.wd[2]);
      p.rect(-3, -3, 7, 3, C2.wd[0]);
      flame(0, -9, 6.5 * L2);
    } else if (s.k === "crank") {
      const r = 8;
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * 6.283;
        p.set(Math.cos(a) * r, -12 + Math.sin(a) * r, C2.wd[2]);
        p.set(Math.cos(a) * (r - 1), -12 + Math.sin(a) * (r - 1), C2.wd[1]);
      }
      for (let i = 0; i < 4; i++) {
        const a = s.a + i * Math.PI / 2;
        p.line(0, -12, Math.cos(a) * (r + 2.4), -12 + Math.sin(a) * (r + 2.4), C2.wd[2], 1);
        p.rect(Math.cos(a) * (r + 2.4) - 1, -13 + Math.sin(a) * (r + 2.4), 2, 2, C2.hi);
      }
      p.rect(-1, -4, 3, 4, C2.wd[0]);
    } else if (s.k === "vat") {
      p.rect(-6, -9, 13, 9, C2.wd[1]);
      p.hl(-6, -9, 13, L2 > 0.1 ? C2.core : C2.wd[2]);
      p.hl(-5, -10, 11, C2.wd[2]);
      p.hl(-6, -5, 13, C2.dim[0]);
      p.hl(-6, -1, 13, C2.dim[0]);
      if (s.n) for (let j = 0; j < 9; j++) p.set(s.n + Math.sin(T * 20 + j) * 0.4, -18 + j, C2.core);
    } else if (s.k === "boat") {
      p.poly([-19, -7, 21, -7, 14, 0, -12, 0], C2.wd[1]);
      p.hl(-19, -7, 40, C2.wd[2]);
      p.hl(-16, -4, 32, C2.dim[0]);
      p.line(19, -8, 23, -15, C2.wd[2], 1);
    } else if (s.k === "flame") flame(0, 0, 5 * L2);
  };
  var FOLK = { KIND, POSE, EMBER, REAL };
  var isFolk = (k) => k in KIND;

  // src/view/webgl/mesh.ts
  var CH = 12;
  var Quads = class {
    // growing vertex store, 28 bytes per vertex
    /** 頂点の数と、置ける数 */
    n = 0;
    cap;
    buf;
    // buf を、値の種類ごとに読み書きする窓
    f;
    u16;
    i16;
    u8;
    constructor(n = 4096) {
      this.alloc(n);
    }
    alloc(n) {
      const b = new ArrayBuffer(n * 28);
      if (this.buf) new Uint8Array(b).set(new Uint8Array(this.buf));
      this.buf = b;
      this.f = new Float32Array(b);
      this.u16 = new Uint16Array(b);
      this.i16 = new Int16Array(b);
      this.u8 = new Uint8Array(b);
      this.cap = n;
    }
    v(x, y, z, u, v, tx, ty, kind, sky, z0, m1, m2, m3, zt, zb) {
      if (this.n >= this.cap) this.alloc(this.cap * 2);
      const i = this.n++, f = i * 7, h = i * 14, b = i * 28;
      this.f[f] = x;
      this.f[f + 1] = y;
      this.f[f + 2] = z;
      this.u16[h + 6] = u;
      this.u16[h + 7] = v;
      this.u8[b + 16] = tx;
      this.u8[b + 17] = ty;
      this.u8[b + 18] = kind;
      this.u8[b + 19] = clamp(sky * 255, 0, 255);
      this.u8[b + 20] = clamp(Math.round(z0 * 4) + 160, 0, 255);
      this.u8[b + 21] = m1;
      this.u8[b + 22] = m2;
      this.u8[b + 23] = m3;
      this.i16[h + 12] = Math.round(clamp(zt, -500, 500) * 64);
      this.i16[h + 13] = Math.round(clamp(zb, -500, 500) * 64);
    }
  };
  var topQuad = (q, x0, y0, x1, y1, z, u, v, uw, vh, tx, ty, kind, sky, z0, m1, m2) => {
    const zt = Math.max(z[0], z[1], z[2], z[3]);
    q.v(x0, y0, z[0], u, v, tx, ty, kind, sky[0], z0, m1, m2, 0, zt, z0);
    q.v(x1, y0, z[1], u + uw, v, tx, ty, kind, sky[1], z0, m1, m2, 0, zt, z0);
    q.v(x1, y1, z[2], u + uw, v + vh, tx, ty, kind, sky[2], z0, m1, m2, 0, zt, z0);
    q.v(x0, y1, z[3], u, v + vh, tx, ty, kind, sky[3], z0, m1, m2, 0, zt, z0);
  };
  var faceQuad = (q, x0, x1, y, zl, zr, zb, u, v, uw, vl, vr, tx, ty, kind, sky, z0, m1, zt, zbot) => {
    q.v(x0, y, zl, u, v, tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
    q.v(x1, y, zr, u + uw, v + (vl - vr), tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
    q.v(x1, y, zb, u + uw, v + vl, tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
    q.v(x0, y, zb, u, v + vl, tx, ty, kind, sky, z0, m1, 0, 0, zt, zbot);
  };
  var buildMesh = (geo, decals, atlas) => {
    const { width: W, height: H } = geo, chunks = [], CW = Math.ceil(W / CH), CHh = Math.ceil(H / CH);
    for (let i2 = 0; i2 < CW * CHh; i2++) chunks.push({ base: new Quads(1024), dec: new Quads(256), sh: [] });
    const chunkOf = (x, y) => chunks[Math.floor(clamp(y, 0, H - 1) / CH) * CW + Math.floor(clamp(x, 0, W - 1) / CH)];
    let shadow;
    const sq = (a, b, c, d) => {
      shadow.push(...a, ...b, ...c, ...a, ...c, ...d);
    };
    const skyC = /* @__PURE__ */ new Map();
    const skyAt2 = (x, y, z) => {
      const k = (y * W + x) * 1024 + Math.round((z + 40) * 4);
      let v2 = skyC.get(k);
      if (v2 === void 0) {
        v2 = geo.sky(x, y, z);
        skyC.set(k, v2);
      }
      return v2;
    };
    const relAt = (x, y, ex, ey, z) => {
      const c = geo.columnAt(x, y);
      let g = -FAR_AWAY;
      for (const s of c) {
        if (s.dynamic || s.ghost) continue;
        const t = geo.surfaceAt(s, ex, ey);
        if (s.bottom < z + 1.2 && t > z + 0.45) return 1;
        if (t <= z + 0.45 && t > g) g = t;
      }
      return g < z - 0.3 ? -1 : 0;
    };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = geo.columns[y * W + x];
        if (!c.length) continue;
        const ck = chunkOf(x, y), q = ck.base;
        shadow = ck.sh;
        for (let si = 0; si < c.length; si++) {
          const s = c[si];
          if (s.dynamic || s.ghost) continue;
          const z = [s.top, s.top + s.slopeX, s.top + s.slopeX + s.slopeY, s.top + s.slopeY], hi = Math.max(...z);
          let covered = false;
          for (const o2 of c)
            if (o2 !== s && !o2.dynamic && !o2.ghost && o2.bottom <= s.top + 0.01 && geo.surfaceAt(o2, 0.5, 0.5) > s.top + 0.01)
              covered = true;
          if (s.top > -33) {
            const m = MATS[s.topTile ?? "slab"] || MATS.slab, u = m.u + (x & 7) * 16, v2 = m.v + (y & 7) * 16;
            let d = 0, w = 0;
            const zc = geo.surfaceAt(s, 0.5, 0.5), N2 = relAt(x, y - 1, 0.5, 1, geo.surfaceAt(s, 0.5, 0)), E3 = relAt(x + 1, y, 0, 0.5, geo.surfaceAt(s, 1, 0.5)), S3 = relAt(x, y + 1, 0.5, 0, geo.surfaceAt(s, 0.5, 1)), Wt = relAt(x - 1, y, 1, 0.5, geo.surfaceAt(s, 0, 0.5));
            if (N2 < 0) d |= 1;
            if (E3 < 0) d |= 2;
            if (S3 < 0) d |= 4;
            if (Wt < 0) d |= 8;
            if (N2 > 0) w |= 1;
            if (E3 > 0) w |= 2;
            if (S3 > 0) w |= 4;
            if (Wt > 0) w |= 8;
            if (relAt(x - 1, y - 1, 1, 1, zc) > 0) w |= 16;
            if (relAt(x + 1, y - 1, 0, 1, zc) > 0) w |= 32;
            const k = [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1]
            ].map(([i2, j]) => {
              let a = 0, n = 0;
              for (let jj = -1; jj < 1; jj++)
                for (let ii = -1; ii < 1; ii++) {
                  const X = x + i2 + ii, Y = y + j + jj;
                  if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                  a += skyAt2(X, Y, zc);
                  n++;
                }
              return n ? a / n : 1;
            });
            topQuad(q, x, y, x + 1, y + 1, z, u, v2, 16, 16, x, y, 0, k, s.bottom < -32 ? -60 : s.bottom, d, w);
            if (!covered) sq([x, y, z[0]], [x + 1, y, z[1]], [x + 1, y + 1, z[2]], [x, y + 1, z[3]]);
          }
          const zl = z[3], zr = z[2];
          const nb = geo.columnAt(x, y + 1);
          let slant = Math.abs(zl - zr) > 0.01;
          let segs;
          if (!slant) {
            segs = [[Math.max(s.bottom, -33), zl]];
            for (const o2 of nb) {
              if (o2.dynamic || o2.ghost) continue;
              const ot = Math.min(o2.top, o2.top + o2.slopeX), nx = [];
              for (const [a, b] of segs) {
                if (o2.bottom >= b || ot <= a) {
                  nx.push([a, b]);
                  continue;
                }
                if (a < o2.bottom - 0.01) nx.push([a, o2.bottom]);
                if (ot < b - 0.01) nx.push([ot, b]);
              }
              segs = nx;
            }
          } else {
            let g = Math.max(s.bottom, -33);
            for (const o2 of nb)
              if (!o2.dynamic && !o2.ghost) {
                const o0 = o2.top, o1 = o2.top + o2.slopeX;
                if (Math.abs(o0 - zl) < 0.02 && Math.abs(o1 - zr) < 0.02) g = FAR_AWAY;
                else if (o2.bottom < Math.min(zl, zr)) g = Math.max(g, Math.min(o0, o1));
              }
            segs = g < Math.max(zl, zr) - 0.01 ? [[g, Math.max(zl, zr)]] : [];
            if (!segs.length) {
              slant = false;
              segs = [[Math.max(s.bottom, -33), Math.min(zl, zr)]];
              for (const o2 of nb) {
                if (o2.dynamic || o2.ghost) continue;
                const ot = Math.min(o2.top, o2.top + o2.slopeX), nx = [];
                for (const [a, b] of segs) {
                  if (o2.bottom >= b || ot <= a) {
                    nx.push([a, b]);
                    continue;
                  }
                  if (a < o2.bottom - 0.01) nx.push([a, o2.bottom]);
                  if (ot < b - 0.01) nx.push([ot, b]);
                }
                segs = nx;
              }
            }
          }
          const airS = geo.roomWalls.get((y + 1) * W + x);
          for (const [a, b] of segs) {
            if (b - a < 0.02) continue;
            let fname = s.sideTile;
            if (airS) {
              for (const q2 of airS) if (q2.bottom < (a + b) / 2 && q2.top > (a + b) / 2) fname = q2.sideTile;
            }
            const fm = MATS[fname ?? "brick"] || MATS.brick;
            let e = 0;
            const mid = (a + b) / 2;
            const side = (X) => {
              for (const o2 of geo.columnAt(X, y))
                if (!o2.dynamic && !o2.ghost && o2.bottom <= mid && geo.surfaceAt(o2, 0.5, 1) >= mid) {
                  let cov = false;
                  for (const n of geo.columnAt(X, y + 1))
                    if (!n.dynamic && !n.ghost && n.bottom <= mid && geo.surfaceAt(n, 0.5, 0) >= mid) cov = true;
                  return !cov;
                }
              return false;
            };
            if (!side(x - 1)) e |= 8;
            if (!side(x + 1)) e |= 2;
            const sky = 0.25 + 0.75 * skyAt2(x, Math.min(H - 1, y + 1), b - 0.6 > a ? Math.max(a, b - 2) : a);
            if (slant) {
              const L2 = b;
              const zb = a;
              const vv = (-L2 * 16 % 128 + 128) % 128;
              const v0 = fm.v + Math.min(vv, 128 - Math.min(128, (L2 - zb) * 16));
              faceQuad(
                q,
                x,
                x + 1,
                y + 1,
                zl,
                zr,
                zb,
                fm.u + (x & 7) * 16,
                v0 + Math.round((L2 - zl) * 16),
                16,
                Math.round((zl - zb) * 16),
                Math.round((zr - zb) * 16),
                x,
                y,
                1,
                sky,
                s.bottom < -32 ? -60 : s.bottom,
                e,
                L2,
                zb
              );
            } else {
              let t = b;
              while (t > a + 1e-3) {
                const nxt = Math.max(a, Math.ceil(t / 8 - 1e-6) * 8 - 8);
                const vv = Math.round((-t * 16 % 128 + 128) % 128);
                faceQuad(
                  q,
                  x,
                  x + 1,
                  y + 1,
                  t,
                  t,
                  nxt,
                  fm.u + (x & 7) * 16,
                  fm.v + vv,
                  16,
                  Math.round((t - nxt) * 16),
                  Math.round((t - nxt) * 16),
                  x,
                  y,
                  1,
                  sky,
                  s.bottom < -32 ? -60 : s.bottom,
                  e,
                  b,
                  a
                );
                t = nxt;
              }
            }
            sq([x, y + 1, zl], [x + 1, y + 1, zr], [x + 1, y + 1, a], [x, y + 1, a]);
          }
          {
            let g = Math.max(s.bottom, -33);
            for (const o2 of geo.columnAt(x - 1, y))
              if (!o2.dynamic && !o2.ghost && o2.bottom <= g + 0.01)
                g = Math.max(g, Math.min(o2.top + o2.slopeX, o2.top + o2.slopeX + o2.slopeY));
            if (g < hi - 0.02) sq([x, y, z[0]], [x, y + 1, z[3]], [x, y + 1, g], [x, y, g]);
          }
        }
      }
    for (const d of decals) {
      const a = atlas.map[d.name];
      if (!a) throw new Error("decal? " + d.name);
      const ah = d.heightPixels || a.h, hT = ah / 16, sk = d.sky ?? null;
      if (d.face) {
        let px2 = 0;
        while (px2 < a.w) {
          const X = d.x + (px2 - (a.pad || 0)) / 16, tx = Math.floor(X + 1e-4), n = Math.min(a.w - px2, Math.round((tx + 1 - X) * 16)) || 16;
          const ty = Math.round(d.y) - 1;
          const q = chunkOf(tx, ty).dec, sky = sk ?? 0.25 + 0.75 * skyAt2(clamp(tx, 0, W - 1), clamp(ty + 1, 0, H - 1), d.z - hT / 2);
          const zb = d.z - hT;
          const u0 = d.flip ? a.u + a.w - px2 : a.u + px2, du = d.flip ? -n : n;
          faceQuad(
            q,
            X,
            X + n / 16,
            d.y,
            d.z,
            d.z,
            zb,
            u0,
            a.v,
            du,
            ah,
            ah,
            clamp(tx, 0, W - 1),
            clamp(ty, 0, H - 1),
            3,
            sky,
            d.bottomZ ?? -60,
            a.sw || 0,
            d.z,
            zb
          );
          px2 += n;
        }
      } else {
        for (let py = 0; py < a.h; ) {
          const Y = d.y + py / 16, ty = Math.floor(Y + 1e-4), nh = Math.min(a.h - py, Math.round((ty + 1 - Y) * 16)) || 16;
          for (let px2 = 0; px2 < a.w; ) {
            const X = d.x + px2 / 16, tx = Math.floor(X + 1e-4), nw = Math.min(a.w - px2, Math.round((tx + 1 - X) * 16)) || 16;
            let sp = null;
            for (const s of geo.columnAt(tx, ty))
              if (!s.dynamic && Math.abs(geo.surfaceAt(s, 0.5, 0.5) - d.z) < 0.3) sp = s;
            if (sp || d.force) {
              const q = chunkOf(tx, ty).dec;
              const z = sp ? [
                [X, Y],
                [X + nw / 16, Y],
                [X + nw / 16, Y + nh / 16],
                [X, Y + nh / 16]
              ].map(([i2, j]) => geo.surfaceAt(sp, i2 - tx, j - ty)) : [d.z, d.z, d.z, d.z];
              const k = skyAt2(clamp(tx, 0, W - 1), clamp(ty, 0, H - 1), d.z);
              topQuad(
                q,
                X,
                Y,
                X + nw / 16,
                Y + nh / 16,
                z,
                a.u + px2,
                a.v + py,
                nw,
                nh,
                tx,
                ty,
                2,
                [k, k, k, k],
                sp ? sp.bottom < -32 ? -60 : sp.bottom : -60,
                0,
                0
              );
            }
            px2 += nw;
          }
          py += nh;
        }
      }
    }
    let nv = 0;
    for (const c of chunks) nv += c.base.n + c.dec.n;
    const out2 = new Uint8Array(nv * 28), idx = new Uint32Array(nv / 4 * 6), list = [];
    let v = 0, i = 0;
    for (const c of chunks) {
      const i0 = i, v0 = v;
      for (const q of [c.base, c.dec]) {
        out2.set(new Uint8Array(q.buf, 0, q.n * 28), v * 28);
        for (let k = 0; k < q.n; k += 4) {
          idx[i++] = v + k;
          idx[i++] = v + k + 1;
          idx[i++] = v + k + 2;
          idx[i++] = v + k;
          idx[i++] = v + k + 2;
          idx[i++] = v + k + 3;
        }
        v += q.n;
      }
      if (i > i0) {
        const f = new Float32Array(out2.buffer, v0 * 28, (v - v0) * 7);
        let ax = 1e9, bx = -1e9, as = 1e9, bs = -1e9;
        for (let k = 0; k < f.length; k += 7) {
          ax = Math.min(ax, f[k]);
          bx = Math.max(bx, f[k]);
          const s = f[k + 1] - f[k + 2];
          as = Math.min(as, s);
          bs = Math.max(bs, s);
        }
        list.push({ i: i0, n: i - i0, ax, bx, as, bs });
      }
    }
    const sh = new Float32Array(chunks.reduce((a, c) => a + c.sh.length, 0)), slist = [];
    let o = 0;
    for (const { sh: t } of chunks)
      if (t.length) {
        let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9;
        for (let k = 0; k < t.length; k += 3) {
          const X = t[k] + t[k + 2], Y = t[k + 1] - 1.25 * t[k + 2];
          ax = Math.min(ax, X);
          bx = Math.max(bx, X);
          ay = Math.min(ay, Y);
          by = Math.max(by, Y);
        }
        sh.set(t, o);
        slist.push({ i: o / 3, n: t.length / 3, ax, bx, ay, by });
        o += t.length;
      }
    return { verts: out2, idx, list, shadow: sh, slist, nv };
  };

  // src/view/webgl/shaders.ts
  var COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define DMIN -700.
#define DRANGE 3600.
float bayer(ivec2 p){ p&=3; int v=((p.x^p.y)&1)*8+((p.y&1))*4+(((p.x^p.y)>>1)&1)*2+((p.y>>1)&1); return (float(v)+.5)/16.; }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float gust(vec2 t,float s){ return smoothstep(.50,.78,vn(vec2(t.x*.10-s*.62,t.y*.05-s*.12))*.72+vn(t*.27-vec2(s*1.1,s*.3))*.28); } // one wind for grass, trees and cloth. t in tiles
`;
  var CLIP = `
uniform sampler2D uClipA,uClipB; uniform vec4 uWave;
vec3 clipAt(ivec2 t){ vec4 n=texelFetch(uClipA,t,0),o=texelFetch(uClipB,t,0); float d=distance(vec2(t)+.5,uWave.xy);
  float k=smoothstep(uWave.z-5.,uWave.z,d); return vec3((mix(n.r,o.r,k)*255.-128.)/4., mix(n.g,o.g,k), k<.5?n.b:o.b); }
int bitsAt(ivec2 t){ float d=distance(vec2(t)+.5,uWave.xy); float g=smoothstep(uWave.z-5.,uWave.z,d)<.5?texelFetch(uClipA,t,0).g:texelFetch(uClipB,t,0).g; return int(g*255.+.5)&7; }
float floorAt(ivec2 t){ float d=distance(vec2(t)+.5,uWave.xy); float a=smoothstep(uWave.z-5.,uWave.z,d)<.5?texelFetch(uClipA,t,0).a:texelFetch(uClipB,t,0).a; return (a*255.-128.)/4.; }
`;
  var STOREY = `
uniform vec4 uSt;
float lastRow(vec3 p,vec4 w){ vec2 s=distance(p.xy,w.xy)<w.z-2.5?uSt.xy:uSt.zw; return s.y>.5&&p.z<s.y-.6?s.x:1e6; }
`;
  var PROJ = `
uniform vec2 uCam,uView;
vec4 proj(float X,float S,float D){ return vec4((X-uCam.x)/uView.x*2.-1., 1.-(S-uCam.y)/uView.y*2., 1.-2.*(D-DMIN)/DRANGE, 1.); }
`;
  var HOLE = `
uniform vec4 uHole; uniform float uHoleZ;
bool holed(float D,float Z){ if(uHole.z<1.||D-Z<uHole.w+7.||Z<uHoleZ+12.) return false; vec2 d=gl_FragCoord.xy-uHole.xy; if(Z<uHoleZ+34.&&abs(d.x)>15.) return false; float q=length(d*vec2(1.,1.12)), b=bayer(ivec2(gl_FragCoord.xy)); if(q>=uHole.z-9.*b) return false; return q<uHole.z*.6-7.*b||b<.86; }
`;
  var SH = {};
  SH.levelV = COMMON + CLIP + PROJ + `
layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUV; layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in vec2 aC;
out vec2 vUV; out vec3 vW; flat out ivec4 vI; flat out vec2 vC; out vec2 vR; flat out float vZc; flat out int vEdge;
uniform float uLow; float rv(vec2 q){ return clipAt(ivec2(floor(q))).y; }
void main(){ vec3 p=aPos; vec3 c=clipAt(ivec2(aA.xy)); float kind=aA.z, z0=(aB.x-160.)*.25; int cut=0; vUV=aUV;
  vC=aC/64.; if(vC.x<uLow){ gl_Position=vec4(2,2,2,1); return; } if(p.z<uLow){ if(mod(kind,2.)>.5) vUV.y-=(uLow-p.z)*16.; p.z=uLow; } vZc=c.x; vEdge=int(c.z*255.+.5); int bt=bitsAt(ivec2(aA.xy)); if(mod(kind,2.)>.5&&((bt&1)==0||((bt&4)!=0&&vC.x<floorAt(ivec2(aA.xy))-.6))){ gl_Position=vec4(2,2,2,1); return; }
  if(z0>=c.x-.02 || (kind>1.5 && kind<3.5 && vC.x>c.x+.02 && mod(kind,2.)<.5)){ gl_Position=vec4(2,2,2,1); return; }
  if(p.z>c.x){ if(mod(kind,2.)<.5) cut=1; else vUV.y+=(p.z-c.x)*16.; p.z=c.x; }
  if(cut==0&&mod(kind,2.)<.5&&((bt&2)!=0||((bt&4)!=0&&p.z<floorAt(ivec2(aA.xy))-.6))) cut=2;
  if(mod(kind,2.)>.5 && vC.x>c.x) vC.x=c.x;
  vW=p; vI=ivec4(int(kind),int(aB.y),int(aB.z),cut); vec2 q=p.xy; float r4=(rv(q+vec2(-.1,-.1))+rv(q+vec2(.1,-.1))+rv(q+vec2(-.1,.1))+rv(q+vec2(.1,.1)))*.25; vR=vec2(aA.w/255.,min(c.y+.02,mod(kind,2.)>.5?c.y:r4));
  gl_Position=proj(p.x*16., (p.y-p.z)*16., (p.y+p.z)*16.+(kind>1.5?.6:0.)); }`;
  SH.levelF = COMMON + HOLE + STOREY + `
in vec2 vUV; in vec3 vW; flat in ivec4 vI; flat in vec2 vC; in vec2 vR; flat in float vZc; flat in int vEdge;
uniform sampler2D uAtlas; uniform float uTime,uWind; uniform vec3 uCutA,uCutB; uniform vec4 uGrass,uWave;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec4 uNat[4];
void main(){ int kind=vI.x; bool face=(kind&1)==1; vec3 P=vW*16.; float D=P.y+P.z;
  if(vI.w==2||holed(D,P.z)||vW.y-vW.z>lastRow(vW,uWave)) discard;
  float bite=0.; if(kind<2&&vI.w==0&&(vI.y&(kind==0?11:10))!=0){ bool nat=false; for(int i=0;i<4;i++) if(vUV.x>=uNat[i].x&&vUV.y>=uNat[i].y&&vUV.x<uNat[i].z&&vUV.y<uNat[i].w) nat=true;
    if(nat){ // earth and grass have no ruler edges: the free sides are bitten off a little and the corners rounded
      vec2 q=floor(P.xy); float X=mod(q.x,16.), t=kind==0?q.y:q.y+floor(vC.x*16.-P.z), c=floor(q.x/16.); float ex=min((vI.y&8)!=0?X:99.,(vI.y&2)!=0?15.-X:99.), ey=kind==0&&(vI.y&1)!=0?mod(q.y,16.):99.; float n=vn(vec2((ex<=ey?t:q.x)*.19,c*3.7+2.))*4.4+vn(vec2((ex<=ey?t:q.x)*.6,c))*1.2-.8, e=min(ex,ey); if(ex<8.&&ey<8.) e=8.-length(vec2(8.-ex,8.-ey)); bite=e<n?1.:e<n+1.?2.:0.; } }
  ivec2 uv=ivec2(vUV); if(kind==3&&vI.y>0&&vI.w==0){ float dn=(vC.x-vW.z)*16.; uv.x+=int(floor((sin(uTime*1.9+vW.x*1.3+vW.y-dn*.09)*.8+gust(vW.xy,uTime)*1.7)*min(dn*.045,1.)*float(vI.y)*uWind+.5)); }
  vec4 t=texelFetch(uAtlas,uv,0); if(t.a<.4) discard;
  vec3 a=t.rgb; if(kind==0&&vUV.x>=uGrass.x&&vUV.y>=uGrass.y&&vUV.x<uGrass.z&&vUV.y<uGrass.w){ float q=vn(P.xy*.0065+3.)*.7+vn(P.xy*.021+8.)*.3; q=floor(smoothstep(.25,.75,q)*4.)/4.; a*=mix(vec3(.82,.90,.97),vec3(1.08,1.06,.90),q); float g=floor(gust(P.xy/16.,uTime)*3.+.35)/3., g2=floor(gust(P.xy/16.+vec2(1.6,.3),uTime)*3.+.35)/3.; a=a*(1.+.36*g-.18*g2*(1.-g))+vec3(.020,.048,.028)*g; } float em=t.a>.99?0.:(t.a>.97?1.:.5); int lx=int(floor(P.x))&15, ly=int(floor(P.y))&15; float ao=1.;
  if(vI.w==1){ // section cut
    int hx=int(floor(P.x))+int(floor(P.y)); a=(hx&7)<1?uCutB:uCutA; em=0.; bool out_=uCutA.x>.2; if(out_){ /* cut off in the open: courses of stone, not a hatched hole */ int Y=int(floor(P.y)), X=int(floor(P.x))+((Y>>3)&1)*8; a=uCutA*((Y&7)==7||(X&15)==15?.66:(Y&7)==0?1.14:.92+.12*vn(floor(P.xy/vec2(16.,8.))*3.1)); }
    int e=vEdge; bool ed=((e&1)!=0&&ly<1)||((e&2)!=0&&lx>14)||((e&4)!=0&&ly>14)||((e&8)!=0&&lx<1); bool ed2=((e&1)!=0&&ly<2)||((e&2)!=0&&lx>13)||((e&4)!=0&&ly>13)||((e&8)!=0&&lx<2)
      ||((e&16)!=0&&ly<1&&lx<1)||((e&32)!=0&&ly<1&&lx>14)||((e&64)!=0&&ly>14&&lx>14)||((e&128)!=0&&ly>14&&lx<1);
    if(ed) a=uCutB*(out_?1.22:3.4); else if(ed2) a=uCutB*(out_?1.:1.7);
    o0=vec4(a,0.); o1=vec4(0.,.55,vR.y,1.); return; }
  if(kind==0){ int dr=vI.y, wa=vI.z;
    if((dr&4)!=0){ if(ly==15) a=a*1.34+.085; else if(ly==14) a=a*1.1+.02; }
    // walls that face east, west or north have no width in this projection: a raised floor gets a coping on that side, the lower floor a broad shadow
    bool gr=a.g>a.r*1.25; if((dr&1)!=0){ if(ly==0) a=a*1.36+.09; else if(ly<3) a=gr?a*1.1+.02:a*1.17+.035; else if(ly==3&&!gr) a*=.62; } for(int k=0;k<2;k++) if((dr&(k==0?8:2))!=0){ int e=k==0?lx:15-lx; if(e<1) a=a*1.36+.09; else if(e<3) a=gr?a*1.1+.02:a*1.17+.035; else if(e==3&&!gr) a*=.62; }
    if((wa&1)!=0) ao*=ly<1?.42:ly<3?.56:ly<5?.72:ly<8?.86:1.;
    for(int k=0;k<2;k++) if((wa&(k==0?8:2))!=0){ int e=k==0?lx:15-lx; // the wall itself shows as a narrow strip of masonry
      if(e<4){ int yy=int(floor(P.y)); a=vec3(.215,.165,.27)*(e<1?.6:e<3?1.:1.22)*((yy&7)==7?.66:(yy&7)==6?1.14:1.); em=0.; } else ao*=e<6?.46:e<8?.58:e<10?.71:e<13?.85:1.; }
    if((wa&16)!=0&&(wa&9)==0) ao*=lx+ly<3?.7:lx+ly<6?.86:1.; if((wa&32)!=0&&(wa&3)==0) ao*=(15-lx)+ly<3?.7:(15-lx)+ly<6?.86:1.;
  } else if(kind==1){ float ht=(vC.x-vW.z)*16., hb=(vW.z-vC.y)*16.; int e=vI.y;
    if(ht<1.) a=a*1.3+.05; else if(ht<3.) a*=.62; else if(ht<5.) a*=.8;
    if(hb<2.) ao*=.55; else if(hb<5.) ao*=.72; else if(hb<9.) ao*=.86;
    if((e&8)!=0&&lx==0) a=a*1.25+.03; if((e&2)!=0){ if(lx==15) a*=.6; else if(lx>12) a*=.84; }
    a*=1.-.22*smoothstep(2.,12.,ht/16.);
  }
  if(bite==1.){ a=vec3(.042,.036,.10); ao=1.; } else if(bite>1.) a=a*1.22+.03;
  o0=vec4(a*ao,em); o1=vec4(face?1.:0., vR.x, vR.y, 0.); }`;
  SH.spriteV = COMMON + CLIP + STOREY + PROJ + `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 iPos; layout(location=2) in vec4 iRect; layout(location=3) in vec2 iOff; layout(location=4) in vec4 iCol; layout(location=5) in vec4 iP; layout(location=6) in vec2 iS;
uniform float uTime,uWind,uLow;
out vec2 vUV; flat out vec4 vCol; flat out vec4 vP; flat out vec2 vR; out vec2 vDZ; flat out float vSky; flat out float vLast;
void main(){ ivec2 tl=ivec2(floor(iPos.xy)); vec3 c=clipAt(tl); int bt=bitsAt(tl); if(iPos.z<uLow||iPos.z>c.x+.1||c.y<.5||(bt&2)!=0||((bt&4)!=0&&iPos.z<floorAt(tl)-.8)){ gl_Position=vec4(2,2,2,1); return; }
  vLast=lastRow(iPos,uWave)*16.; float flip=mod(floor(iP.y),2.), flr=mod(floor(iP.y/2.),2.); vec2 sz=iRect.zw; vec2 l=iOff+aQ*sz*iS;
  float sway=iP.z/255.; if(sway>0.){ float gu=gust(iPos.xy,uTime); l.x+=floor((sin(uTime*1.7+iPos.x*1.3+iPos.y*.7)*(.75+.5*gu)+gu*1.5)*sway*3.2*(1.-aQ.y)*uWind+.5); }
  float X=floor(iPos.x*16.+.5)+l.x, S=floor((iPos.y-iPos.z)*16.+.5)+l.y;
  float D=(iPos.y+iPos.z)*16.+(flr>.5?l.y+.9:-l.y+5.); if(mod(floor(iP.y/4.),2.)>.5) D+=26.;
  vUV=iRect.xy+vec2(flip>.5?1.-aQ.x:aQ.x,aQ.y)*sz; vCol=iCol/255.; vP=iP; vR=vec2(c.y,iP.w/255.); vDZ=vec2(D,iPos.z*16.-l.y); vSky=iP.w/255.;
  gl_Position=proj(X,S,D); }`;
  SH.spriteF = COMMON + HOLE + `
in vec2 vUV; flat in vec4 vCol; flat in vec4 vP; flat in vec2 vR; in vec2 vDZ; flat in float vSky; flat in float vLast; uniform vec2 uCam,uView;
uniform sampler2D uAtlas; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ vec4 t=texelFetch(uAtlas,ivec2(vUV),0); if(t.a<.4||uView.y-gl_FragCoord.y+uCam.y>vLast) discard; if(vCol.a<.995){ ivec2 q=ivec2(gl_FragCoord.xy); if((mod(floor(vP.y/64.),2.)>.5?(float((q.y*3)&7)+.5)/8.:bayer(q))>vCol.a) discard; }
  if(mod(floor(vP.y/8.),2.)<.5 && holed(vDZ.x,vDZ.y)) discard;
  float em=t.a>.99?0.:(t.a>.97?1.:.5); float fl=vP.x/255.; if(mod(floor(vP.y/64.),2.)<.5) fl*=smoothstep(.10,.20,max(t.r,max(t.g,t.b))); vec3 a=t.rgb*(em>.2?vec3(1.):vCol.rgb*2.); if(em>.2) a*=clamp(vCol.rgb*2.,0.,1.); a=mix(a,mod(floor(vP.y/64.),2.)>.5?vCol.rgb*2.:vec3(1.,.92,.94),fl); em=max(em,fl*(mod(floor(vP.y/64.),2.)>.5?1.:.75));
  float flr=mod(floor(vP.y/2.),2.); o0=vec4(a,em); o1=vec4(flr>.5?0.:.5,vSky,vR.x,mod(floor(vP.y/32.),2.)>.5?.5:0.); }`;
  var SUN = `uniform vec4 uSm; uniform vec2 uSunK; vec4 sproj(vec3 p){ vec2 q=vec2(p.x-uSunK.x*p.z,p.y-uSunK.y*p.z)*16.; return vec4((q-uSm.xy)/uSm.zw*2.-1.,1.-2.*(p.z+44.)/88.,1.); }`;
  SH.shadowV = COMMON + SUN + `layout(location=0) in vec3 aPos; void main(){ gl_Position=sproj(aPos); }`;
  SH.shadowF = COMMON + `void main(){}`;
  SH.shadowSprV = COMMON + SUN + `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 iPos; layout(location=2) in vec4 iRect; layout(location=3) in vec2 iOff; layout(location=4) in vec4 iCol; layout(location=5) in vec4 iP; layout(location=6) in vec2 iS;
out vec2 vUV; flat out float vA; void main(){ float fb=floor(iP.y); if(mod(floor(fb/2.),2.)>.5||mod(floor(fb/16.),2.)>.5){ gl_Position=vec4(2,2,2,1); return; }
  vec2 l=iOff+aQ*iRect.zw*iS; vec2 ax=normalize(vec2(uSunK.y,-uSunK.x)); vUV=iRect.xy+vec2(mod(fb,2.)>.5?1.-aQ.x:aQ.x,aQ.y)*iRect.zw; vA=iCol.a/255.;
  gl_Position=sproj(vec3(iPos.xy+ax*l.x/16.,iPos.z-l.y/16.)); }`;
  SH.shadowSprF = COMMON + `in vec2 vUV; flat in float vA; uniform sampler2D uAtlas; void main(){ if(texelFetch(uAtlas,ivec2(vUV),0).a<.4||vA<.5) discard; }`;
  SH.quadV = `#version 300 es
precision highp float; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
  SH.lightF = COMMON + `
uniform sampler2D uG0,uG1,uDepth,uShadow,uClipA; uniform vec2 uCam,uView; uniform vec4 uSm; uniform vec2 uSunK; uniform float uTime,uPZ,uPY,uSunI,uDark,uBgMix,uBelow,uDeep; uniform vec3 uSunC,uAmb,uAmbLo,uFog,uBg0,uBg1,uVoid; uniform vec2 uFogR;
uniform int uN; uniform vec4 uL[28]; uniform vec4 uLC[28]; uniform float uLampSh,uCloud,uMist; uniform vec4 uWave; uniform vec2 uBgW; uniform ivec2 uMapWH; uniform vec2 uGround; uniform vec4 uSplit; uniform vec2 uSplitK; // the split under the bridge: where it is, how far the mist in it has parted, how full of mist it stands
// a sea of clouds: rows of puffs, every row covers the feet of the one behind it. returns colour, a = how far the nearest crest stands out
vec2 crest(float r,float x,float dy){ float W=104.,xx=x+h21(vec2(r,1.7))*W*5.+uTime*(1.4+2.6*h21(vec2(r,2.9))),b=5.+3.4*sin(xx*.043+r*5.)+1.7*sin(xx*.117+r*3.),n=0.; for(int k=-1;k<=1;k++){ float i=floor(xx/W)+float(k),s=h21(vec2(i,r*7.31+.5)),R=W*(.30+.44*s),d=(xx-(i+.5+(h21(vec2(i,r+.37))-.5)*.7)*W)/R; if(abs(d)<1.){ float h=sqrt(1.-d*d)*R*(.16+.50*s*s); if(h>b){ b=h; n=d; } } }
  float w=27.,c=b,g=b-dy; if(g>-14.&&g<17.) for(int k=-1;k<=1;k++){ float i=floor(xx/w)+float(k),s=h21(vec2(i,r*3.77+.2)),R=w*(.40+.36*s),d=(xx-(i+.5+(s-.5)*.5)*w)/R; if(abs(d)<1.){ float h=b*.80+sqrt(1.-d*d)*R*min(.62,b*.05); if(h>c){ c=h; n=mix(n,d,.5*(1.-smoothstep(5.,17.,g))); } } } return vec2(c,n); }
vec4 sea(vec2 q){ float H=33.,r0=floor(q.y/H),L=vn(q*vec2(.0055,.0085)+uTime*.012); for(int j=2;j>=-1;j--){ float r=r0+float(j),dy=r*H-q.y; if(dy>54.) continue; vec2 c=crest(r,q.x,dy); float t=c.x-dy; if(t<0.) continue; float v=.98-t/(H*1.55)-c.y*.22+(vn(q*vec2(.035,.075)+r*3.)-.5)*.30+(L-.5)*.75; v=floor(clamp(v,0.,1.)*6.)/6.; vec3 k=v>.8?vec3(1.12,.80,.62):v>.62?vec3(1.02,.66,.53):v>.45?vec3(.88,.52,.50):v>.28?vec3(.70,.42,.51):v>.12?vec3(.56,.35,.52):vec3(.46,.30,.50); if(t<1.5&&c.x>10.&&v>.4) k=k*1.12+vec3(.10,.10,.06); return vec4(k,c.x/40.); } return vec4(.46,.30,.50,0.); }
vec3 mistC(vec3 k){ return mix(vec3(.135,.140,.345),vec3(.43,.36,.60),smoothstep(.40,.88,(k.r+k.g+k.b)*.333)); } // the same puffs in evening blue: mist that fills the gorge under the aqueduct
out vec4 o;
float sunSh(vec3 P){ vec2 q=vec2(P.x-uSunK.x*P.z,P.y-uSunK.y*P.z)-uSm.xy; ivec2 i=ivec2(floor(q)); if(i.x<0||i.y<0||i.x>=int(uSm.z)||i.y>=int(uSm.w)) return 1.; float z=(1.-texelFetch(uShadow,i,0).r)*88.-44.; return z>P.z/16.+.14?0.:1.; }
// lamp visibility: walk the tile grid from the lit point to the lamp
float lampVis(vec3 a,vec3 b){ vec2 d=b.xy-a.xy; float L=length(d); if(L<.3) return 1.; vec2 r=d/L; vec2 t=floor(a.xy),s=sign(r),inv=1./max(abs(r),vec2(1e-4)); vec2 m=(s*(t-a.xy)+s*.5+.5)*inv; float cur=0.;
  for(int i=0;i<16;i++){ if(m.x<m.y){ cur=m.x; m.x+=inv.x; t.x+=s.x; } else { cur=m.y; m.y+=inv.y; t.y+=s.y; } if(cur>=L-.02) break; float top=(texelFetch(uClipA,ivec2(t),0).a*255.-128.)/4.; float z=mix(a.z,b.z,cur/L); if(top>max(z,b.z-.4)+.35) return 0.; } return 1.; }
vec3 abyss(float X,float S,float by){ vec2 q=vec2(X*.6,S*.6-uCam.y*.25); float g=clamp((gl_FragCoord.y/uView.y),0.,1.); vec3 c=mix(uBg1,uBg0,g);
  float n=vn(vec2(q.x*.012+uTime*.018,q.y*.05))*.6+vn(vec2(q.x*.03-uTime*.03,q.y*.11))*.4; float b=floor((n+by*.07)*7.)/7.; c=mix(c,uFog,smoothstep(.4,.8,b)*.75); if(uCloud>.01) c=mix(c,sea(vec2(X-uCam.x*.35,S-uCam.y*.35)).rgb,uCloud); if(uMist>.01) c=mix(c,mistC(sea(vec2(X-uCam.x*.25,S-uCam.y*.25)).rgb),uMist); return c; }
// what lies around a cut-open room: beds of earth with stones in them (uGround.x) or the night air around the tower (uGround.y)
vec3 voidC(vec2 q){ if(uBgMix<.01) return uVoid; float near=1.-smoothstep(30.,330.,length((q-vec2(uL[0].x,uL[0].y-uL[0].z)*16.)*vec2(1.,.8))); vec3 c=uVoid;
  if(uGround.x>.01){ float w=vn(q*vec2(.008,.013))*44.+vn(q*vec2(.05,.05)+7.)*4.; float b=(q.y+w)/21., i=floor(b), f=fract(b), h=h21(vec2(i,3.7)); float t=h<.36?.5:h<.7?1.:1.6; if(f<.05) t*=h>.5?1.7:.4;
    vec2 g=vec2((q.x+h*97.)/38.,b); float s=h21(vec2(floor(g.x),i)+.5), r=.10+.19*fract(s*7.3); vec2 e=vec2(fract(g.x)-.5-(s-.5)*.45,(f-.52)*.56); float d=length(e); if(s>.58&&d<r) t=e.y<-r*.45?3.1:e.x>r*.4?1.5:2.2; else if(s>.58&&d<r+.025) t=.25;
    c+=vec3(.017,.012,.028)*t*(.35+1.1*near)*uGround.x; }
  if(uGround.y>.01){ vec2 p=vec2(q.x-uCam.x*.7+uTime*6.,q.y-uCam.y*.7); float n=vn(p*vec2(.011,.030))*.6+vn(p*vec2(.030,.085)+5.)*.4; float k=floor(smoothstep(.36,.74,n)*4.+bayer(ivec2(gl_FragCoord.xy))*.25)/4.; c+=(vec3(.022,.014,.040)+vec3(.060,.026,.050)*k)*uGround.y*(.55+.45*near); }
  return c; }
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); float dep=texelFetch(uDepth,px,0).r; float S=uView.y-gl_FragCoord.y+uCam.y, X=gl_FragCoord.x+uCam.x; float by=bayer(px);
  if(dep>=.99999){ float bw=distance(vec2(X,S)/16.+vec2(0.,uPZ),uWave.xy)<uWave.z+(uBgW.x>uBgW.y?11.:-2.5)?uBgW.x:uBgW.y; /* what stood high above here is already gone when the wave is still some tiles off: no blue sky in its place */ o=vec4(bw>.5?voidC(vec2(X,S)):abyss(X,S,by),1.); return; } // the abyss below the city
  float D=(1.-dep)*DRANGE+DMIN; vec3 P=vec3(X,(S+D)*.5,(D-S)*.5); vec4 g0=texelFetch(uG0,px,0),g1=texelFetch(uG1,px,0);
  float face=g1.r; float sky=g1.g, rev=g1.b; vec3 T=P/16.;
  float below=clamp((uPZ-T.z)/14.,0.,1.); float deep=smoothstep(-13.,-3.,T.z);
  float sh=uSunI>.01?sunSh(P):0.; if(sh>0.&&uBgMix<.5){ float cs=vn(P.xy*vec2(.0045,.006)+uTime*vec2(.016,.007))*.7+vn(P.xy*vec2(.012,.016)+uTime*vec2(.03,.012)+5.)*.3; sh*=mix(1.,.58,floor(smoothstep(.50,.66,cs+by*.02)*4.+.5)/4.); } float ndl=face>.75?.62:face>.25?.9:1.; float sunk=sh*ndl*uSunI*mix(.38,1.,deep);
  vec3 L=mix(uAmbLo,uAmb,sky)*(face>.75?.86:1.)+uSunC*sunk;
  for(int i=0;i<uN;i++){ vec3 d=uL[i].xyz-T; if(face>.25&&face<.75) d.y*=.55; float r=uL[i].w, l=length(d); if(l>=r) continue; float a=1.-l/r; a=a*a*(1.+.6*a); if(face>.25&&face<.75) a=min(a,.62); float nd=face>.75?clamp(d.y/l*.75+.45,0.,1.):face>.25?.95:clamp(d.z/l*.6+.62,0.,1.); a*=nd;
    if(i==0&&uLampSh>.5&&a>.004){ a*=mix(1.,lampVis(vec3(T.xy+(face>.75?vec2(0.,.06):face>.25?vec2(0.,.3):vec2(0.)),T.z+.05),uL[0].xyz),uLampSh-.5+.5); }
    a=floor(a*22.+by)/22.; L+=uLC[i].rgb*a; }
  if(g1.a>.3&&g1.a<.7){ float lm=dot(L,vec3(.32,.42,.26)); L=mix(L,vec3(lm*1.04),.5); float hot=max(L.r,max(L.g,L.b)); L*=1./(1.+.5*max(0.,hot-1.08)); } vec3 c=g0.rgb*L; c=mix(c,g0.rgb*(1.25+.35*L),g0.a);
  if(g1.a>.9&&face<.25){ c=g0.rgb*mix(.75,1.1,rev); if(g0.b<.2&&uGround.x+uGround.y>.01) c=mix(c,voidC(vec2(X,S))*1.35,.85*uBgMix); } // the cut itself is earth too: on the well lift the beds slide past
  float mist=vn(vec2(P.x*.018+uTime*.05,P.y*.03-uTime*.02))*.5+vn(vec2(P.x*.05-uTime*.08,P.y*.07))*.25; float f=smoothstep(uFogR.x,uFogR.y,uPZ-T.z+mist*3.-1.), mm=uMist, op=0., pl=0., mc=0.; if(uSplitK.x+uSplitK.y>.01){ vec2 e=smoothstep(uSplit.xy-vec2(.5,.9),uSplit.xy+vec2(.3,-.1),T.xy)*(1.-smoothstep(uSplit.zw-vec2(.2,.4),uSplit.zw+vec2(.6,2.),T.xy)); float b=e.x*e.y, r=length((T.xy-(uSplit.xy+uSplit.zw)*.5)/(uSplit.zw-uSplit.xy))*1.5+mist*.6-.22; op=b*smoothstep(-.14,.14,uSplitK.x*1.9-r); pl=b*smoothstep(-.05,.6,-T.z)*uSplitK.y; f=max(f*(1.-op),pl); mm=max(mm*(1.-op),pl); } f=floor(f*24.+by)/24.; vec3 fc=uFog*(.82+.3*mist); if(uCloud>.01&&f>.01){ vec4 q=sea(vec2(X-uCam.x*.35,S-uCam.y*.35)); fc=mix(fc,q.rgb,uCloud); f=mix(f,smoothstep(.30,.42,f+q.a*.35),uCloud); } if(mm>.01&&f>.55){ vec4 q=sea(vec2(X-uCam.x*.25,S-uCam.y*.25)); float m=smoothstep(.80,.92,f+q.a*.18)*mm; mc=m; fc=mix(fc,mistC(q.rgb),m); f=mix(f,1.,m); } c=mix(c,fc,clamp(f,0.,1.)*mix(.86,1.,max(uCloud,pl*.9))*(1.-g0.a*.5*(1.-max(pl,mc))));
  c*=1.-uBelow*(1.-op)*smoothstep(.8,6.5,uPZ-T.z)*(1.-g0.a*.6); 
  // below the canyon floor every cliff dissolves into the void
  if(uBgMix<.5&&T.z<-12.6+uDeep){ float ab=smoothstep(-12.7,-18.5,T.z-uDeep-mist*1.6); ab=floor(ab*10.+by*.95)/10.; c=mix(c,abyss(X,S,by),clamp(ab,0.,1.)); }
  // what is higher than you is dimmed, and what is higher AND nearer to the viewer is foreground: it goes dark and loses colour, so it cannot be mistaken for ground at your own level
  float up=smoothstep(2.4,8.,T.z-uPZ), fg=smoothstep(1.7,3.4,T.z-uPZ)*smoothstep(.9,3.2,T.y-uPY)*(1.-smoothstep(12.,18.,T.y-uPY)*.4); float out1=(1.-uBgMix)*(1.-g0.a*.85); c=mix(c,vec3(dot(c,vec3(.3,.45,.25)))*vec3(.86,.84,1.2),fg*.45*out1); c*=mix(vec3(1.),vec3(.62,.58,.76),up*(1.-fg)*out1)*mix(vec3(1.),vec3(.46,.44,.58),fg*out1); float rv=floor(rev*8.+by*.8)/8.; if(rv<.99) c=mix(voidC(vec2(X,S)),c,clamp(rv,0.,1.));
  o=vec4(c,1.); }`;
  SH.waterV = COMMON + CLIP + STOREY + PROJ + `
layout(location=0) in vec2 aPos; layout(location=1) in vec4 aA; layout(location=2) in vec4 aF; uniform float uWZ[8]; uniform float uWOn[8]; uniform float uLow;
flat out vec4 vF; out vec2 vW; flat out vec4 vA; flat out vec2 vR; void main(){ int i=int(aA.x); float z=uWZ[i]; vec3 c=clipAt(ivec2(int(aA.y),int(aA.z))); if(z<uLow||z>c.x-.05||uWOn[i]<.5||c.y<.05||aA.z-z>lastRow(vec3(aA.yz,z),uWave)||(bitsAt(ivec2(int(aA.y),int(aA.z)))&6)!=0){ gl_Position=vec4(2,2,2,1); return; } vW=aPos; vF=aF; vA=vec4(aA.x,aA.w,z,0.); vR=vec2(c.y*c.y*c.y,0.); gl_Position=proj(aPos.x*16.,(aPos.y-z)*16.,(aPos.y+z)*16.+.2); }`;
  SH.waterF = COMMON + `
in vec2 vW; flat in vec4 vF; flat in vec4 vA; flat in vec2 vR; uniform float uTime,uPZ,uSunI; uniform vec3 uWCol[8]; uniform vec3 uAmb,uSunC,uVoid; uniform int uN; uniform vec4 uL[28]; uniform vec4 uLC[28]; uniform sampler2D uShadow; uniform vec4 uSm; uniform vec2 uSunK; uniform vec2 uFogR,uSplitK; uniform float uMist; uniform vec4 uSplit; out vec4 o;
void main(){ int id=int(vA.x); vec2 p=floor(vW*16.); int e=int(vA.y); ivec2 l=ivec2(p)&15; float z=vA.z; float t=floor(uTime*8.)/8.;
  vec3 b=uWCol[id]; float n=vn(vec2(p.x*.045+t*.12,p.y*.09)), m=vn(vec2(p.x*.06-t*.16+7.,p.y*.14+t*.05)); float w=abs(n-m); vec3 c=b; float a=.74; if(w<.035){ c=b*1.9+.08; a=.85; } else if(w<.075) c=b*1.35+.02; if(n*m>.42) c=b*.8;
  float tw=h21(vec2(floor(p.x/2.),floor(p.y))+floor(t*.5)*17.); if(tw>.9965){ c=vec3(.9,1.,1.); a=1.; }
  bool wetSand=false; if(id<2){ vec2 k=fract((p+.5)/16.); float f=mix(mix(vF.x,vF.y,k.x),mix(vF.w,vF.z,k.x),k.y); f+=(vn(p*.075)-.5)*.2+(vn(p*.21+9.)-.5)*.09; float fl=.5+.012*sin(t*1.8+p.x*.05); if(f<fl-.085+.02*bayer(ivec2(p))) discard; if(f<fl){ wetSand=true; c=vec3(.035,.06,.10); a=.42; } else if(f<fl+.022){ c=vec3(.80,1.,.96); a=.92; } else if(f<fl+.05) c=b*1.6+.05; else if(f<fl+.12) c*=1.12; }
  float fo=min(min((e&8)!=0?float(l.x):99.,(e&2)!=0?float(15-l.x):99.),min((e&1)!=0?float(l.y):99.,(e&4)!=0?float(15-l.y):99.)); float fw=1.6+1.4*sin(t*1.8+p.x*.21+p.y*.17); if(fo<fw){ c=mix(c,vec3(.75,.95,.95),.75); a=.95; } else if(fo<fw+2.) c=b*1.5+.04;
  vec3 P=vec3(p,z*16.); vec2 q=vec2(P.x-uSunK.x*P.z,P.y-uSunK.y*P.z)-uSm.xy; ivec2 i2=ivec2(floor(q)); float sh=1.; if(i2.x>=0&&i2.y>=0&&i2.x<int(uSm.z)&&i2.y<int(uSm.w)) sh=(1.-texelFetch(uShadow,i2,0).r)*88.-44.>z+.14?0.:1.;
  vec3 L=uAmb*1.05+uSunC*sh*uSunI*mix(.4,1.,smoothstep(-13.,-3.,z))*.8; vec3 R=vec3(0.); float br=vn(vec2(p.x*.09+t*.3,p.y*.55-t*.5)), sw=(n-m)*1.1;
  for(int i=0;i<uN;i++){ vec3 d=uL[i].xyz-vec3(vW,z); float r=uL[i].w,k=length(d); if(k<r){ float q=1.-k/r; L+=uLC[i].rgb*floor(q*q*8.+bayer(ivec2(gl_FragCoord.xy)))/8.; }
    float h=d.z; if(h>.15&&h<8.){ float dy=(vW.y-uL[i].y-h)/(.9+h*.62), dx=abs(d.x+sw)/(.20+.10*h+.10*max(dy,0.)); if(dx<1.&&abs(dy)<1.){ float s=(1.-dy*dy)*(1.-dx*dx); s=floor(clamp(s*1.25-(br-.42)*1.7,0.,1.)*4.+.4)/4.; R+=uLC[i].rgb*s; } } } // every light stands on its head in the water, broken by the waves
  if(wetSand){ L=vec3(1.); R=vec3(0.); } o=vec4(mix(uVoid,c*L,vR.x)*a+R*vR.x*vec3(.78,.66,.62),a); if(uMist>.01){ /* the mist lies over the river too */ float ms=vn(vec2(P.x*.018+uTime*.05,P.y*.03-uTime*.02))*.5+vn(vec2(P.x*.05-uTime*.08,P.y*.07))*.25, f=smoothstep(uFogR.x,uFogR.y,uPZ-z+ms*3.-1.); if(uSplitK.x>.01){ vec2 e2=smoothstep(uSplit.xy-1.,uSplit.xy,vW)*(1.-smoothstep(uSplit.zw+vec2(1.5,2.),uSplit.zw+vec2(4.,6.),vW)); f*=1.-uSplitK.x*e2.x*e2.y; } o*=1.-uMist*smoothstep(.5,.86,f); } }`;
  SH.fxV = COMMON + CLIP + STOREY + PROJ + `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 iPos; layout(location=2) in vec2 iSz; layout(location=3) in vec4 iCol; layout(location=4) in vec4 iA; layout(location=5) in vec4 iT;
out vec2 vL; flat out vec4 vCol; flat out vec4 vA; flat out vec4 vT; flat out vec2 vHalf; uniform float uPZ,uCloud;
uniform float uLow; void main(){ vec3 c=clipAt(ivec2(floor(iPos.xy))); if(iPos.z<uLow||(uCloud>.5&&iPos.z<uPZ-5.5)||iPos.z>c.x+.3||c.y<.05||iPos.y-iPos.z>lastRow(iPos,uWave)){ gl_Position=vec4(2,2,2,1); return; } vec2 l=(aQ*2.-1.)*iSz; vec2 ctr=vec2(floor(iPos.x*16.+.5),floor((iPos.y-iPos.z)*16.+.5)); if(iT.x<.5){ l=aQ*iSz*2.-floor(iSz); }
  vT=iT; vL=l; if(iT.x>13.5){ vL=l+(iPos.xy-iT.zw)*16.; vT=vec4(iT.x-10.,1.,1.4,.12); } /* one tile of a marked area: zw is the middle of the whole */ vHalf=iSz; vCol=iCol/255.; vCol.a*=smoothstep(.05,.7,c.y); vA=iA; float D=(iPos.y+iPos.z)*16.+(iT.y>.5?l.y:(iT.y<-.5?0.:-l.y))+vT.z; gl_Position=proj(ctr.x+l.x,ctr.y+l.y,D); }`;
  SH.fxF = COMMON + `
in vec2 vL; flat in vec4 vCol; flat in vec4 vA; flat in vec4 vT; flat in vec2 vHalf; uniform float uTime; out vec4 o;
float ad(float a,float b){ float d=mod(a-b+3.14159265,6.2831853)-3.14159265; return d; }
void main(){ int ty=int(vT.x); vec2 p=floor(vL)+.5; float add=vT.w; vec4 c=vCol; float by=bayer(ivec2(gl_FragCoord.xy));
  if(ty==0){ }
  else if(ty==1){ float d=length(p/vHalf); if(d>=1.) discard; float a=(1.-d); a=a*a; a=floor(a*7.+by)/7.; c.a*=a; }
  else if(ty==2){ // slash: A=(head angle, sweep(signed), life 0..1, inner ratio)
    float r=length(p), R=vHalf.x; float th=atan(p.y,p.x); float sw=vA.y; float d=ad(vA.x,th)*sign(sw); float k=d/abs(sw); if(k<0.||k>1.||r>R) discard; float wid=(1.-vA.w)*(1.-k*k)*(1.-vA.z*.55); float r1=R*(1.-.05*k), r0=R*(1.-wid); if(r<r0||r>r1) discard; float e=(r-r0)/max(r1-r0,.01); float fade=1.-k*.9-vA.z*1.1, st=h21(vec2(floor(r*.6),floor(R)+3.)); if(fade<st*.8-.06+(by-.5)*.1) discard; float core=step(.40+k*.35,e); c.rgb=mix(c.rgb*(1.05-.55*k),vec3(1.95,2.05,2.05),core*step(k,.86)); if(e<.17) c.rgb=vec3(.07,.06,.20); } // the tail frays into strokes along the cut, not into a screen of dots
  else if(ty==3){ float r=length(p); float R=vA.x, w=vA.y; if(r>R||r<R-w) discard; if(vA.z>0.){ float th=atan(p.y,p.x); if(fract((th/6.2831853+vA.w)*vA.z)>.5) discard; } else if(vA.z<0.&&abs(ad(atan(p.y,p.x),vA.w))<-vA.z) discard; }
  else if(ty==4){ // telegraph disc: A=(radius, fill 0..1, -, -)
    float r=length(p), R=vA.x; if(r>R) discard; float edge=step(R-1.3,r); float fill=step(r,R*vA.y); int hx=int(p.x+p.y+400.+uTime*14.)&7; float a=edge>.5?1.:fill>.5?.62:(hx<2?.55:.42); if(edge<.5&&fill<.5&&hx>1) c.rgb=vec3(.16,.02,.14); c.a*=a; }
  else if(ty==5){ // cone/arc telegraph: A=(angle, half width, radius, fill)
    float r=length(p), R=vA.z; float d=abs(ad(atan(p.y,p.x),vA.x)); if(r>R||d>vA.y) discard; float edge=max(step(R-1.4,r),step(vA.y-1.3/max(r,1.),d)); float fill=step(r,R*vA.w); int hx=int(p.x+p.y+400.+uTime*14.)&7; if(edge<.5&&fill<.5&&hx>1) c.rgb=vec3(.16,.02,.14); c.a*=edge>.5?1.:fill>.5?.62:(hx<2?.55:.42); }
  else if(ty==6){ // box telegraph along a direction: A=(angle, length, half width, fill)
    float cs=cos(vA.x),sn=sin(vA.x); vec2 q=vec2(p.x*cs+p.y*sn,-p.x*sn+p.y*cs); if(q.x<0.||q.x>vA.y||abs(q.y)>vA.z) discard; float edge=step(vA.z-1.2,abs(q.y)); float fill=step(q.x,vA.y*vA.w); int hx=int(q.x-uTime*30.+4000.)&7; if(edge<.5&&fill<.5&&hx>1) c.rgb=vec3(.16,.02,.14); c.a*=edge>.5?1.:fill>.5?.62:(hx<2?.55:.42); }
  else if(ty==7){ // light shaft
    vec2 q=p/vHalf; q.x=(q.x-vA.x*q.y)/(1.-abs(vA.x)); if(abs(q.x)>1.) discard; float a=min(1.,(1.-abs(q.x))*2.4)*(.55-.45*q.y); a*=.8+.2*sin((p.x-vA.x*p.y*vHalf.x/vHalf.y)*.55+uTime*.5); a=floor(a*6.+by)/6.; c.a*=max(a,0.); }
  else if(ty==8){ // puff
    vec2 q=p/vHalf; float d=length(q); float n=vn(p*.16+vA.xy); if(d+n*.55>vA.z) discard; c.a*=vA.w; if(d+n*.55>vA.z-.16) c.rgb*=.86; }
  else if(ty==9){ // falling water: A=(scroll seed)
    float n=vn(vec2(floor(p.x)*.31+vA.x,p.y*.035-uTime*2.2)); float m=vn(vec2(floor(p.x)*.7+vA.x+9.,p.y*.08-uTime*3.6)); float a=.42+.3*step(.55,n); if(m>.68){ c.rgb=vec3(.86,1.,1.); a=.9; } if(abs(p.x)>vHalf.x-1.5-2.*n) a*=.4; c.a*=a; }
  else if(ty==10){ // star spark
    float d=min(abs(p.x)*vA.x+abs(p.y),abs(p.x)+abs(p.y)*vA.x); if(d>vHalf.x) discard; c.rgb=mix(vec3(1.),c.rgb,smoothstep(.0,vHalf.x,d*1.2)); }
  else if(ty==11){ // fog wall
    vec2 q=p/vHalf; float sw=sin(uTime*.7+p.y*.09)*1.6; float n=vn(vec2((p.x+sw)*.13,p.y*.045+uTime*.55))*.55+vn(vec2((p.x-sw)*.3+7.,p.y*.09+uTime*1.1))*.45;
    float side=1.-smoothstep(.45,1.,abs(q.x)+(n-.5)*.35), top=smoothstep(-1.,-.15,q.y+(n-.5)*.7), core=1.-smoothstep(.0,.9,abs(q.x)); float a=side*top*(.45+.75*smoothstep(.3,.8,n)+.25*core); a=floor(clamp(a,0.,1.)*7.+by)/7.;
    c.rgb=mix(vec3(.86,.50,.62),c.rgb,clamp(core*.7+n*.6,0.,1.)); c.a*=a; }
  if(c.a<.01) discard; o=vec4(c.rgb*c.a,c.a*(1.-add)); }`;
  SH.brightF = COMMON + `uniform sampler2D uT,uG0; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy)*2; vec3 s=vec3(0.); for(int j=0;j<2;j++)for(int i=0;i<2;i++){ ivec2 q=p+ivec2(i,j); vec3 c=texelFetch(uT,q,0).rgb; float e=texelFetch(uG0,q,0).a; float l=max(c.r,max(c.g,c.b)); s+=c*max(smoothstep(1.3,2.2,l),e*.55); } o=vec4(s*.25,1.); }`;
  SH.blurF = COMMON + `uniform sampler2D uT; uniform vec2 uDir,uTx; uniform vec2 uMax; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*uTx; vec3 c=vec3(0.); float w[5]=float[5](.227,.194,.121,.054,.016); for(int i=-4;i<=4;i++){ c+=texture(uT,min(u+uDir*float(i),uMax)).rgb*w[abs(i)]; } o=vec4(c,1.); }`;
  SH.downF = COMMON + `uniform sampler2D uT; uniform vec2 uTx,uMax; out vec4 o; void main(){ o=texture(uT,min(gl_FragCoord.xy*uTx,uMax)); }`;
  SH.finalF = COMMON + `
uniform sampler2D uT,uB1,uB2,uB3; uniform vec2 uOut,uView,uFull; uniform float uTime,uBloom,uDesat,uVig,uFade,uAb,uGradK,uWhite,uLum; uniform vec3 uGrad0,uGrad1,uShT,uHiT,uFlash,uFadeC; uniform float uFlashK,uDead; out vec4 o;
vec3 tx(ivec2 i){ return texelFetch(uT,clamp(i,ivec2(0),ivec2(uView)-1),0).rgb; }
vec3 smp(vec2 g){ float s=uOut.x/uView.x; vec2 b=floor(g),f=clamp((g-b-.5)*s+.5,0.,1.); vec2 e=g-b; vec2 q=b-.5+.5; ivec2 i=ivec2(b); vec2 k=clamp((e-1.)*s+1.,0.,1.)*.5+clamp(e*s,0.,1.)*.5-.5; vec3 c=tx(i); if(k.x>.001) c=mix(c,tx(i+ivec2(1,0)),k.x); else if(k.x<-.001) c=mix(c,tx(i-ivec2(1,0)),-k.x); vec3 d=c; if(abs(k.y)>.001){ int o=k.y>0.?1:-1; d=tx(i+ivec2(0,o)); if(k.x>.001) d=mix(d,tx(i+ivec2(1,o)),k.x); else if(k.x<-.001) d=mix(d,tx(i+ivec2(-1,o)),-k.x); c=mix(c,d,abs(k.y)); } vec2 u=(vec2(i)+.5)/uFull; c+=(texture(uB1,u).rgb*.55+texture(uB2,u).rgb*.5+texture(uB3,u).rgb*.45)*uBloom; return c; }
void main(){ vec2 n=gl_FragCoord.xy/uOut; vec2 g=n*uView; vec3 c=smp(g); if(uAb>.01){ vec2 d=(n-.5)*uAb*6.; c.r=smp(g+d).r; c.b=smp(g-d).b; }
  float m=max(c.r,max(c.g,c.b)); c=mix(c,c/m*(1.-exp(-m*1.18)),smoothstep(.55,1.05,m)*step(.001,m)); float l=dot(c,vec3(.3,.55,.15));
  c+=uShT*(1.-smoothstep(0.,.5,l))*.5; c*=mix(vec3(1.),uHiT,smoothstep(.3,.9,l));
  vec3 gr=mix(uGrad1,uGrad0,n.y); vec3 ov=mix(2.*c*gr,1.-2.*(1.-c)*(1.-gr),step(.5,c)); c=mix(c,ov,uGradK);
  float v=length((n-.5)*vec2(1.05,1.))*1.35; c*=max(0.,1.-uVig*smoothstep(.45-.35*uDead,1.05-.25*uDead,v));
  l=dot(c,vec3(.3,.55,.15)); float q=1.-c.b/max(c.r,.01), amber=uDead*max(smoothstep(.5,.6,c.g/max(c.r,.01))*smoothstep(.36,.5,q)*smoothstep(.2,.35,c.r),smoothstep(.74,.86,c.r)*smoothstep(.06,.16,q)); c=mix(c,vec3(l)*vec3(.9,.88,1.05)*(1.-.30*uDead),uDesat*(1.-amber)); /* when the lamplighter falls only fire keeps its colour */ c=pow(max(c,0.),vec3(1./uLum)); c=mix(c,uFlash,uFlashK); c=mix(c,vec3(1.),uWhite); c=mix(c,uFadeC,uFade); o=vec4(c,1.); }`;

  // src/view/webgl/renderer.ts
  var MAXSPR = 2400;
  var MAXFX = 2600;
  var Gfx = class {
    cv;
    gl;
    /** 明るさを 1 より上まで持てるか */
    half;
    P;
    empty;
    spr;
    fxb;
    sun = [-1, 1.25];
    maxW = 0;
    maxH = 0;
    stats = {};
    dynTex;
    constructor(canvas) {
      this.cv = canvas;
      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false
      });
      if (!gl) throw new Error("webgl2");
      this.gl = gl;
      this.half = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
      gl.getExtension("OES_texture_float_linear");
      gl.disable(gl.DITHER);
      this.P = {};
      const pr = (n, v, f) => {
        this.P[n] = this.prog(v, f, n);
      };
      pr("level", SH.levelV, SH.levelF);
      pr("sprite", SH.spriteV, SH.spriteF);
      pr("shadow", SH.shadowV, SH.shadowF);
      pr("shadowSpr", SH.shadowSprV, SH.shadowSprF);
      pr("light", SH.quadV, SH.lightF);
      pr("water", SH.waterV, SH.waterF);
      pr("fx", SH.fxV, SH.fxF);
      pr("bright", SH.quadV, SH.brightF);
      pr("blur", SH.quadV, SH.blurF);
      pr("down", SH.quadV, SH.downF);
      pr("final", SH.quadV, SH.finalF);
      this.empty = gl.createVertexArray();
      this.spr = this.instanced(
        48,
        [
          [1, 3, gl.FLOAT, 0],
          [2, 4, gl.UNSIGNED_SHORT, 12],
          [3, 2, gl.FLOAT, 20],
          [4, 4, gl.UNSIGNED_BYTE, 28],
          [5, 4, gl.UNSIGNED_BYTE, 32],
          [6, 2, gl.FLOAT, 36]
        ],
        MAXSPR
      );
      this.fxb = this.instanced(
        56,
        [
          [1, 3, gl.FLOAT, 0],
          [2, 2, gl.FLOAT, 12],
          [3, 4, gl.UNSIGNED_BYTE, 20],
          [4, 4, gl.FLOAT, 24],
          [5, 4, gl.FLOAT, 40]
        ],
        MAXFX
      );
      this.dynTex = this.tex(1024, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
    }
    prog(v, f, name) {
      const gl = this.gl, mk = (t, s) => {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        return h;
      };
      const p = gl.createProgram(), sh = [mk(gl.VERTEX_SHADER, v), mk(gl.FRAGMENT_SHADER, f)];
      for (const s of sh) gl.attachShader(p, s);
      gl.linkProgram(p);
      return { p, u: {}, sh, name };
    }
    ready() {
      const gl = this.gl;
      for (const { p, u, sh, name } of Object.values(this.P)) {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
          throw new Error(name + ": " + [gl.getProgramInfoLog(p), ...sh.map((s) => gl.getShaderInfoLog(s))].join(" "));
        const n = Number(gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)) || 0;
        for (let i = 0; i < n; i++) {
          const a = gl.getActiveUniform(p, i);
          u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name);
        }
      }
    }
    tex(w, h, i, f, t, d, filt) {
      const gl = this.gl, x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, d);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return x;
    }
    fbo(cols, depth) {
      const gl = this.gl, f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      cols.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
      if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers(cols.length ? cols.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
      return f;
    }
    instanced(stride, attrs, max) {
      const gl = this.gl, vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const q = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, q);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, stride * max, gl.DYNAMIC_DRAW);
      for (const [l, n, t, o] of attrs) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, t, false, stride, o);
        gl.vertexAttribDivisor(l, 1);
      }
      gl.bindVertexArray(null);
      const d = new ArrayBuffer(stride * max);
      return {
        vao,
        b,
        stride,
        max,
        n: 0,
        buf: d,
        f: new Float32Array(d),
        u16: new Uint16Array(d),
        u8: new Uint8Array(d),
        attrs
      };
    }
    resize(vw, vh, maxZoom = 2) {
      const W = Math.ceil(vw * maxZoom / 2) * 2, H = Math.ceil(vh * maxZoom / 2) * 2;
      if (W === this.maxW && H === this.maxH) return;
      const gl = this.gl;
      this.maxW = W;
      this.maxH = H;
      for (const t of this.rt || []) gl.deleteTexture(t);
      for (const f of this.fb || []) gl.deleteFramebuffer(f);
      const N2 = gl.NEAREST, L2 = gl.LINEAR;
      this.g0 = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, N2);
      this.g1 = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, N2);
      this.dep = this.tex(W, H, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, N2);
      const hf = this.half ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
      this.lit = this.tex(W, H, ...hf, null, N2);
      this.fG = this.fbo([this.g0, this.g1], this.dep);
      this.fL = this.fbo([this.lit]);
      this.fF = this.fbo([this.lit], this.dep);
      this.bl = [];
      let w = W >> 1, h = H >> 1;
      for (let i = 0; i < 3; i++) {
        const a = this.tex(w, h, ...hf, null, L2), b = this.tex(w, h, ...hf, null, L2);
        this.bl.push({ w, h, a, b, fa: this.fbo([a]), fb: this.fbo([b]) });
        w = Math.max(1, w >> 1);
        h = Math.max(1, h >> 1);
      }
      this.sw = Math.min(4096, W + 640);
      this.sh = Math.min(4096, H + 200);
      this.smap = this.tex(this.sw, this.sh, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, N2);
      this.fS = this.fbo([], this.smap);
      this.rt = [this.g0, this.g1, this.dep, this.lit, this.smap, ...this.bl.flatMap((b) => [b.a, b.b])];
      this.fb = [this.fG, this.fL, this.fF, this.fS, ...this.bl.flatMap((b) => [b.fa, b.fb])];
    }
    setAtlas(pix) {
      const gl = this.gl;
      this.atlas = this.tex(pix.w, pix.h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(pix.d.buffer), gl.NEAREST);
    }
    levelVAO(vb, ib) {
      const gl = this.gl, vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      if (ib) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      const a = (l, n, t, o) => {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, t, false, 28, o);
      };
      a(0, 3, gl.FLOAT, 0);
      a(1, 2, gl.UNSIGNED_SHORT, 12);
      a(2, 4, gl.UNSIGNED_BYTE, 16);
      a(3, 4, gl.UNSIGNED_BYTE, 20);
      a(4, 2, gl.SHORT, 24);
      gl.bindVertexArray(null);
      return vao;
    }
    setLevel(mesh, W, H, water) {
      const gl = this.gl;
      this.W = W;
      this.H = H;
      this.mesh = mesh;
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW);
      const ib = gl.createBuffer();
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);
      this.lv = this.levelVAO(vb, ib);
      const sb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, sb);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.shadow, gl.STATIC_DRAW);
      this.sv = gl.createVertexArray();
      gl.bindVertexArray(this.sv);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      this.sn = mesh.shadow.length / 3;
      this.dq = new Quads(2048);
      this.dvb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dvb);
      gl.bufferData(gl.ARRAY_BUFFER, 2048 * 28, gl.DYNAMIC_DRAW);
      const di = new Uint16Array(2048 / 4 * 6);
      for (let k = 0, i = 0; k < 2048; k += 4) {
        di[i++] = k;
        di[i++] = k + 1;
        di[i++] = k + 2;
        di[i++] = k;
        di[i++] = k + 2;
        di[i++] = k + 3;
      }
      const dib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, di, gl.STATIC_DRAW);
      this.dv = this.levelVAO(this.dvb, dib);
      this.dsv = gl.createVertexArray();
      gl.bindVertexArray(this.dsv);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dvb);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dib);
      gl.bindVertexArray(null);
      const wv = new Float32Array(water.length * 6 * 10);
      let o = 0;
      for (const [x, y, id, e, a, b, c, d] of water)
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1]
        ]) {
          wv.set([x + i, y + j, id, x, y, e, a, b, c, d], o);
          o += 10;
        }
      const wb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, wb);
      gl.bufferData(gl.ARRAY_BUFFER, wv, gl.STATIC_DRAW);
      this.wv = gl.createVertexArray();
      gl.bindVertexArray(this.wv);
      for (const [l, n, q] of [
        [0, 2, 0],
        [1, 4, 8],
        [2, 4, 24]
      ]) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, q);
      }
      gl.bindVertexArray(null);
      this.wn = water.length * 6;
      const full = new Uint8Array(W * H * 4).fill(255);
      this.clipA = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, full, gl.NEAREST);
      this.clipB = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, full, gl.NEAREST);
    }
    setClip(cur, prev) {
      const gl = this.gl;
      for (const [t, d] of [
        [this.clipA, cur],
        [this.clipB, prev]
      ])
        if (d) {
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.W, this.H, gl.RGBA, gl.UNSIGNED_BYTE, d);
        }
    }
    uploadDyn(pix, rows) {
      const gl = this.gl;
      if (rows <= 0) return;
      gl.bindTexture(gl.TEXTURE_2D, this.dynTex);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        pix.w,
        Math.min(pix.h, rows),
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(pix.d.buffer, 0, pix.w * Math.min(pix.h, rows) * 4)
      );
    }
    // ---- per frame instance writers
    // o: {x,y,z, u,v,w,h, ox,oy, r,g,b,a (128 = neutral), flash, flags(1 flip 2 floor 4 front 8 nohole 16 noshadow), sway, sky, sx, sy}
    sprite(s) {
      const b = this.spr;
      if (b.n >= b.max) return;
      const i = b.n++, f = i * 12, h = i * 24, q = i * 48;
      b.f[f] = s.x;
      b.f[f + 1] = s.y;
      b.f[f + 2] = s.z;
      b.u16[h + 6] = s.u;
      b.u16[h + 7] = s.v;
      b.u16[h + 8] = s.w;
      b.u16[h + 9] = s.h;
      b.f[f + 5] = s.ox;
      b.f[f + 6] = s.oy;
      b.u8[q + 28] = s.r ?? 128;
      b.u8[q + 29] = s.g ?? 128;
      b.u8[q + 30] = s.b ?? 128;
      b.u8[q + 31] = s.a ?? 255;
      b.u8[q + 32] = s.flash || 0;
      b.u8[q + 33] = s.flags || 0;
      b.u8[q + 34] = s.sway || 0;
      b.u8[q + 35] = s.sky ?? 255;
      b.f[f + 9] = s.sx ?? 1;
      b.f[f + 10] = s.sy ?? 1;
      b.f[f + 11] = 0;
    }
    // type, x,y,z, half size px, colour, params, plane(0 vertical, 1 floor, -1 camera), bias, additive
    fx(t, x, y, z, w, h, r, g, b2, a, p0 = 0, p1 = 0, p2 = 0, p3 = 0, plane = -1, bias = 4, add = 0) {
      const b = this.fxb;
      if (b.n >= b.max) return;
      const i = b.n++, f = i * 14, q = i * 56;
      b.f[f] = x;
      b.f[f + 1] = y;
      b.f[f + 2] = z;
      b.f[f + 3] = w;
      b.f[f + 4] = h;
      b.u8[q + 20] = clamp(r, 0, 255);
      b.u8[q + 21] = clamp(g, 0, 255);
      b.u8[q + 22] = clamp(b2, 0, 255);
      b.u8[q + 23] = clamp(a, 0, 255);
      b.f[f + 6] = p0;
      b.f[f + 7] = p1;
      b.f[f + 8] = p2;
      b.f[f + 9] = p3;
      b.f[f + 10] = t;
      b.f[f + 11] = plane;
      b.f[f + 12] = bias;
      b.f[f + 13] = add;
    }
    begin() {
      this.spr.n = 0;
      this.fxb.n = 0;
      this.dq.n = 0;
    }
    uni(p, o) {
      const gl = this.gl, u = p.u;
      for (const k in o) {
        const l = u[k];
        if (!l) continue;
        const v = o[k];
        if (typeof v === "number") gl.uniform1f(l, v);
        else if (v.length === 2) gl.uniform2fv(l, v);
        else if (v.length === 3) gl.uniform3fv(l, v);
        else gl.uniform4fv(l, v);
      }
    }
    bindT(p, list) {
      const gl = this.gl;
      list.forEach(([n, t], i) => {
        if (!p.u[n]) return;
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.uniform1i(p.u[n], i);
      });
      gl.activeTexture(gl.TEXTURE0);
    }
    // 日の光の当たる所を調べるための深さの絵
    drawSunMap(gl, P, dn, nA, nD, sm) {
      let p = P.shadow;
      gl.useProgram(p.p);
      this.uni(p, { uSm: sm, uSunK: this.sun });
      gl.bindVertexArray(this.sv);
      const m = sm.map((v) => v / 16);
      let a = 0, n = 0;
      for (const c of this.mesh.slist) {
        if (c.bx < m[0] || c.ax > m[0] + m[2] || c.by < m[1] || c.ay > m[1] + m[3]) continue;
        if (c.i === a + n) n += c.n;
        else {
          if (n) gl.drawArrays(gl.TRIANGLES, a, n);
          a = c.i;
          n = c.n;
        }
      }
      if (n) gl.drawArrays(gl.TRIANGLES, a, n);
      if (dn) {
        gl.bindVertexArray(this.dsv);
        gl.drawElements(gl.TRIANGLES, dn / 4 * 6, gl.UNSIGNED_SHORT, 0);
      }
      p = P.shadowSpr;
      gl.useProgram(p.p);
      this.uni(p, { uSm: sm, uSunK: this.sun });
      this.drawSpr(p, nA, nD);
    }
    // 明るい所のにじみ
    drawBloom(gl, P, drop, vw, vh) {
      gl.bindVertexArray(this.empty);
      const B = this.bl;
      const vp = (k) => {
        const w = Math.ceil(vw / k), h = Math.ceil(vh / k);
        gl.viewport(0, 0, w, h);
        gl.scissor(0, 0, w, h);
        return [w, h];
      };
      let p = P.bright;
      gl.useProgram(p.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, B[0].fa);
      drop();
      vp(2);
      this.bindT(p, [
        ["uT", this.lit],
        ["uG0", this.g0]
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (let i = 0; i < 3; i++) {
        const b = B[i], k = 2 << i;
        if (i) {
          p = P.down;
          gl.useProgram(p.p);
          gl.bindFramebuffer(gl.FRAMEBUFFER, b.fa);
          drop();
          const [w, h] = vp(k);
          this.uni(p, { uTx: [1 / b.w * 0.5 * 2, 1 / b.h * 0.5 * 2], uMax: [(w - 0.5) / b.w, (h - 0.5) / b.h] });
          this.bindT(p, [["uT", B[i - 1].a]]);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        p = P.blur;
        gl.useProgram(p.p);
        for (let d = 0; d < 2; d++) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, d ? b.fa : b.fb);
          drop();
          const [w, h] = vp(k);
          this.uni(p, {
            uTx: [1 / b.w, 1 / b.h],
            uDir: d ? [0, 1 / b.h] : [1 / b.w, 0],
            uMax: [(w - 0.5) / b.w, (h - 0.5) / b.h]
          });
          this.bindT(p, [["uT", d ? b.b : b.a]]);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }
    }
    // s: scene {cam:[x,y], vw, vh, time, env, lights, wave, hole, holeZ, pz, lampSh, water, sprAtlas (count of atlas sprites first), ...post}
    render(s) {
      const gl = this.gl, { cam, vw, vh, env: env2 } = s, view2 = [vw, vh];
      const P = this.P;
      const upl = (b) => {
        if (!b.n) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(b.buf, 0, b.n * b.stride));
      };
      upl(this.spr);
      upl(this.fxb);
      const dn = Math.min(this.dq.n, 2048);
      if (dn) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.dvb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(this.dq.buf, 0, dn * 28));
      }
      const nA = s.sprAtlas, nD = this.spr.n - nA;
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      const sw = Math.min(this.sw, vw + 620), sh = Math.min(this.sh, vh + 180), sm = [Math.floor(cam[0] - 300), Math.floor(cam[1] - 90), sw, sh];
      this.sm = sm;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fS);
      gl.viewport(0, 0, sw, sh);
      gl.clearDepth(1);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (env2.sunI > 0.01) {
        this.drawSunMap(gl, P, dn, nA, nD, sm);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fG);
      gl.viewport(0, 0, vw, vh);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, vw, vh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const cm = {
        uCam: cam,
        uView: view2,
        uTime: s.time,
        uWave: s.wave,
        uSt: s.storey,
        uHole: s.hole,
        uHoleZ: s.holeZ,
        uWind: s.wind,
        uLow: s.low,
        uPZ: s.pz,
        uCloud: env2.cloud,
        uCutA: env2.cutA,
        uCutB: env2.cutB
      };
      let p = P.level;
      gl.useProgram(p.p);
      this.uni(p, cm);
      {
        const m = MATS.grass;
        gl.uniform4f(p.u.uGrass, m.u, m.v, m.u + 128, m.v + 128);
      }
      this.bindT(p, [
        ["uAtlas", this.atlas],
        ["uClipA", this.clipA],
        ["uClipB", this.clipB]
      ]);
      gl.uniform4fv(
        p.u.uNat,
        this.nat ??= new Float32Array(
          ["grass", "rock", "sand", "cliff"].flatMap((n2) => {
            const q = MATS[n2];
            return [q.u, q.v, q.u + 128, q.v + 128];
          })
        )
      );
      gl.bindVertexArray(this.lv);
      let dr = 0;
      const X0 = cam[0] / 16, X1 = (cam[0] + vw) / 16, S0 = cam[1] / 16, S1 = (cam[1] + vh) / 16;
      for (const c of this.mesh.list) {
        if (c.bx < X0 || c.ax > X1 || c.bs + 46 < S0 || c.as > S1) continue;
        if (c.bs < S0 && !s.clipped) continue;
        gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, c.i * 4);
        dr++;
      }
      if (dn) {
        gl.bindVertexArray(this.dv);
        gl.drawElements(gl.TRIANGLES, dn / 4 * 6, gl.UNSIGNED_SHORT, 0);
      }
      p = P.sprite;
      gl.useProgram(p.p);
      this.uni(p, cm);
      this.bindT(p, [
        ["uAtlas", this.atlas],
        ["uClipA", this.clipA],
        ["uClipB", this.clipB]
      ]);
      this.drawSpr(p, nA, nD);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fL);
      const drop = () => gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
      drop();
      gl.viewport(0, 0, vw, vh);
      gl.bindVertexArray(this.empty);
      const L2 = new Float32Array(112), C2 = new Float32Array(112), n = Math.min(28, s.lights.length);
      s.lights.slice(0, 28).forEach((l, i) => {
        L2.set([l.x, l.y, l.z, l.radius], i * 4);
        C2.set([l.color[0] * l.brightness, l.color[1] * l.brightness, l.color[2] * l.brightness, 0], i * 4);
      });
      const lu = {
        uCam: cam,
        uView: view2,
        uTime: s.time,
        uSm: sm,
        uSunK: this.sun,
        uPZ: s.pz,
        uPY: s.py,
        uSunI: env2.sunI,
        uSunC: env2.sun,
        uAmb: env2.amb,
        uAmbLo: env2.ambLo,
        uFog: env2.fog,
        uFogR: env2.fogR,
        uBg0: env2.bg0,
        uBg1: env2.bg1,
        uVoid: env2.void,
        uBgMix: s.bgMix,
        uBelow: env2.below,
        uDeep: s.deep,
        uL: L2,
        uLC: C2,
        uLampSh: s.lampSh,
        uGround: s.ground,
        uSplit: s.split,
        uSplitK: s.splitK,
        uCloud: env2.cloud,
        uMist: env2.mist,
        uWave: s.wave,
        uBgW: s.bgW
      };
      p = P.light;
      gl.useProgram(p.p);
      this.uni(p, lu);
      if (p.u.uN) gl.uniform1i(p.u.uN, n);
      this.bindT(p, [
        ["uG0", this.g0],
        ["uG1", this.g1],
        ["uDepth", this.dep],
        ["uShadow", this.smap],
        ["uClipA", this.clipA]
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fF);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (this.wn) {
        p = P.water;
        gl.useProgram(p.p);
        this.uni(p, { ...lu, uSt: s.storey, uLow: s.low });
        if (p.u.uN) gl.uniform1i(p.u.uN, n);
        gl.uniform1fv(p.u.uWZ, s.water.z);
        gl.uniform1fv(p.u.uWOn, s.water.filled);
        gl.uniform3fv(p.u.uWCol, s.water.color);
        this.bindT(p, [
          ["uClipA", this.clipA],
          ["uClipB", this.clipB],
          ["uShadow", this.smap]
        ]);
        gl.bindVertexArray(this.wv);
        gl.drawArrays(gl.TRIANGLES, 0, this.wn);
      }
      if (this.fxb.n) {
        p = P.fx;
        gl.useProgram(p.p);
        this.uni(p, cm);
        this.bindT(p, [
          ["uClipA", this.clipA],
          ["uClipB", this.clipB]
        ]);
        gl.bindVertexArray(this.fxb.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.fxb.n);
      }
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
      this.drawBloom(gl, P, drop, vw, vh);
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.cv.width, this.cv.height);
      p = P.final;
      gl.useProgram(p.p);
      this.uni(p, {
        uOut: [this.cv.width, this.cv.height],
        uView: view2,
        uFull: [this.maxW, this.maxH],
        uTime: s.time,
        uBloom: env2.bloom,
        uGrad0: env2.grad0,
        uGrad1: env2.grad1,
        uGradK: env2.gradK,
        uShT: env2.shT,
        uHiT: env2.hiT,
        uVig: env2.vig + s.dead * 0.62,
        uDesat: s.desat,
        uAb: s.ab,
        uFlash: s.flashC,
        uFlashK: s.flashK,
        uDead: s.dead,
        uWhite: s.white,
        uLum: s.lum || 1,
        uFade: s.fade,
        uFadeC: s.fadeC
      });
      this.bindT(p, [
        ["uT", this.lit],
        ["uB1", this.bl[0].a],
        ["uB2", this.bl[1].a],
        ["uB3", this.bl[2].a]
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.stats = { chunks: dr, spr: this.spr.n, fx: this.fxb.n };
    }
    drawSpr(p, nA, nD) {
      const gl = this.gl, b = this.spr;
      gl.bindVertexArray(b.vao);
      gl.activeTexture(gl.TEXTURE0);
      if (p.u.uAtlas) gl.uniform1i(p.u.uAtlas, 0);
      const at = (o) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
        for (const [l, n, t, of] of b.attrs) gl.vertexAttribPointer(l, n, t, false, b.stride, of + o * b.stride);
      };
      if (nA) {
        at(0);
        gl.bindTexture(gl.TEXTURE_2D, this.atlas);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nA);
      }
      if (nD) {
        at(nA);
        gl.bindTexture(gl.TEXTURE_2D, this.dynTex);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nD);
      }
    }
    // helper for lifts, doors: textured box in level vertex format
    box(x0, y0, x1, y1, a, b, top, face, sky = 1, z0 = null) {
      const T = top && MATS[top], F3 = MATS[face], q = this.dq;
      if (T)
        for (let y = Math.floor(y0); y < y1; y++)
          for (let x = Math.floor(x0); x < x1; x++) {
            const X0 = Math.max(x, x0), Y0 = Math.max(y, y0), X1 = Math.min(x + 1, x1), Y1 = Math.min(y + 1, y1);
            let d = 0;
            if (y === Math.floor(y0)) d |= 1;
            if (x + 1 >= x1) d |= 2;
            if (y + 1 >= y1) d |= 4;
            if (x === Math.floor(x0)) d |= 8;
            topQuad(
              q,
              X0,
              Y0,
              X1,
              Y1,
              [b, b, b, b],
              T.u + (x & 7) * 16,
              T.v + (y & 7) * 16,
              (X1 - X0) * 16,
              (Y1 - Y0) * 16,
              x,
              y,
              0,
              [sky, sky, sky, sky],
              z0 ?? a,
              d,
              0
            );
          }
      if (F3)
        for (let x = Math.floor(x0); x < x1; x++) {
          const X0 = Math.max(x, x0), X1 = Math.min(x + 1, x1);
          let t = b;
          while (t > a + 1e-3) {
            const n = Math.max(a, t - 7.9), l = Math.min(128, (t - n) * 16);
            faceQuad(
              q,
              X0,
              X1,
              y1,
              t,
              t,
              n,
              F3.u + (x & 7) * 16,
              F3.v + ((b - t) * 16 | 0) % 2,
              (X1 - X0) * 16,
              l,
              l,
              x,
              Math.max(0, Math.ceil(y1) - 1),
              1,
              sky,
              z0 ?? a,
              0,
              b,
              a
            );
            t = n;
          }
        }
    }
    quad(name, x, y, z, w, h, o = {}) {
      const a = this.parts.map[name], q = this.dq;
      if (o.face)
        faceQuad(
          q,
          x,
          x + w,
          y,
          z,
          z,
          z - h,
          a.u,
          a.v,
          a.w,
          a.h,
          a.h,
          Math.floor(x + w / 2),
          Math.max(0, Math.ceil(y) - 1),
          3,
          o.sky ?? 1,
          -60,
          0,
          z,
          z - h
        );
      else
        topQuad(
          q,
          x,
          y,
          x + w,
          y + h,
          [z, z, z, z],
          a.u,
          a.v,
          a.w,
          a.h,
          Math.floor(x + w / 2),
          Math.floor(y + h / 2),
          2,
          [1, 1, 1, 1].map(() => o.sky ?? 1),
          -60,
          0,
          0
        );
    }
  };

  // src/view/scene/view_state.ts
  var view = {
    t: 0,
    cam: { x: 0, y: 0, ox: 0, oy: 0, zoom: 1, to: 0 },
    baseW: 480,
    baseH: 270,
    big: 2.02,
    amb: [],
    quality: 2,
    shakeK: 1,
    lum: 1,
    override: null,
    lastTo: null,
    snap: 0,
    jump: 0,
    first: 0,
    still: 0,
    flat: 0,
    peek: [0, 0],
    peekT: 0,
    rcT: 0,
    built: 0,
    overClip: null,
    sliceClip: null,
    clips: {},
    warm: [],
    tick: 0,
    quick: 0,
    edgeUI: null,
    pcell: null,
    fade: 0,
    white: 0,
    memK: 0,
    near: 0,
    hole: 0,
    splitO: 0,
    splitP: 0,
    ovK: 0,
    deep: 0,
    bgm: 0,
    gnd: [0, 0],
    gateT: 99,
    beam: 1
  };
  var looks = /* @__PURE__ */ new WeakMap();
  var own = (o) => {
    let v = looks.get(o);
    if (!v) looks.set(o, v = {});
    return v;
  };
  var between = (e, al) => {
    const q = own(e);
    return [lerp(q.px ?? e.x, e.x, al), lerp(q.py ?? e.y, e.y, al), lerp(q.pz ?? e.z, e.z, al)];
  };
  var rememberPositions = () => {
    const s = (e) => {
      const o = own(e);
      o.px = e.x;
      o.py = e.y;
      o.pz = e.z;
    };
    s(game.player);
    for (const f of game.foes) s(f);
    for (const f of game.shots) s(f);
  };

  // src/view/scene/cut_away.ts
  var drawn = (x, y, z) => {
    const w = view.wave, X = Math.floor(x), Y = Math.floor(y), a = Math.hypot(X + 0.5 - w[0], Y + 0.5 - w[1]) < w[2] - 2.5 ? view.curClip : view.oldClip || view.curClip, i = (Y * game.level.width + X) * 4;
    return !(i >= 0 && i < a.length) || z < (a[i] - 128) / 4 + 0.1 && a[i + 1] >= 128 && !(a[i + 1] & 4 && z < (a[i + 3] - 128) / 4 - 0.8);
  };
  var occluded = (p) => {
    const fog = game.objectById.fog;
    for (const o of [0, -0.22, 0.22])
      for (const h of [0.4, 1.1])
        for (let t = 0.5; t < 15; t += 0.5) {
          const x = p.x + o, y = p.y + t, z = p.z + h + t;
          if (Math.floor(y) === fog.y && z > fog.z + 1.5 && x > fog.minX && x < fog.maxX + 1) continue;
          if (game.geometry.isSolid(x, y, z - 0.1, z + 0.1) && drawn(x, y, z))
            return true;
        }
    return false;
  };
  var OVER = { name: "over" };
  var beneath = (p) => {
    if (game.region || p.dead) return false;
    const on = view.region === OVER, m = on ? 0.9 : 0;
    const o = PLACES.overhead, [x0, x1, y0, y1] = o.plaza;
    if (p.z > o.pit[4] && p.z < o.pit[5]) return inBox(p, o.pit, m);
    if (p.z > o.below) return false;
    return inBox(p, [x0, x1, y0 - m * 0.6, y1], m) || inBox(p, [o.stairs[0] - m, o.stairs[1], o.stairs[2], o.stairs[3]]);
  };
  var overClip = () => {
    if (view.overClip) return view.overClip;
    const { width: W, height: H } = game.level, a = view.overClip = view.clip0.slice(), cut = new Uint8Array(W * H), enc = (z) => Math.floor(z * 4 + 128 + 1e-3), at = (i) => game.geometry.columns[i].some((s) => !s.dynamic && !s.ghost && s.bottom < 2 && s.top > 6);
    game.geometry.each(...PLACES.overhead.bridgeTiles, (x, y, c, i) => {
      cut[i] = at(i) ? 2 : 1;
      a[i * 4] = enc(c.some((s) => !s.dynamic && s.top > 2.5 && s.top < 6.5) ? 6.75 : 2.5);
    });
    game.geometry.each(...PLACES.overhead.stairTiles, (x, y, c, i) => {
      cut[i] = at(i) || y < PLACES.overhead.stairWall[1] && y > PLACES.overhead.stairWall[0] ? 2 : 1;
      a[i * 4] = enc(2.5);
    });
    for (let i = W; i < W * H - W; i++)
      if (cut[i] === 2) {
        const n = (k, b) => cut[k] === 2 ? 0 : b;
        a[i * 4 + 2] = n(i - W, 1) | n(i + 1, 2) | n(i + W, 4) | n(i - 1, 8) | n(i - W - 1, 16) | n(i - W + 1, 32) | n(i + W + 1, 64) | n(i + W - 1, 128);
      }
    return a;
  };
  var stateKey = () => {
    let k = "";
    for (const o of game.objects) if ("span" in o) k += o.span.ghost ? 1 : 0;
    return k + (game.flags.gateOpen ? 1 : 0) + (game.flags.s5open ? 1 : 0) + (game.flags.fallLook ? 1 : 0);
  };
  var clipOf = (r) => {
    const k = stateKey();
    if (view.clipK !== k) {
      view.clipK = k;
      view.clips = {};
      view.warm = game.geometry.regions.slice();
    }
    return view.clips[r.name] ||= game.geometry.clipMap(r, game.flags);
  };
  var isRoom = (r) => !!r && r !== OVER;
  var storey = (r) => isRoom(r) && r.floor ? [r.last + 1 - r.floor, r.floor] : [0, 0];
  var sliceClip = (geo, s, high) => {
    const z = s.z + 0.9, W = game.level.width * game.level.height, a = view.sliceClip ||= new Uint8Array(W * 4);
    const e = clamp(Math.floor(z * 4 + 128), 0, 255);
    for (let i = 0; i < W; i++) {
      a[i * 4] = e;
      a[i * 4 + 1] = 249;
      a[i * 4 + 2] = 0;
      a[i * 4 + 3] = 255;
    }
    for (const n of ["fallcave", "cist", "shaft", "grave"])
      if (!game.seen["r_" + n]) for (const i of geo.regionByName[n].cells.keys()) a[i * 4 + 1] = 0;
    if (high)
      for (const [x0, y0, x1, y1, top] of PLACES.closedHouses)
        for (let y = y0; y <= y1; y++) {
          const j = (y * game.level.width + x0) * 4;
          if (top) for (let x = 0; x <= x1 - x0; x++) a[j + x * 4] = Math.max(e, Math.floor(top * 4 + 128));
          else a.set(view.clip0.subarray(j, j + (x1 - x0 + 1) * 4), j);
        }
    view.g.setClip(a, a);
    view.wave = [0, 0, 9999, 0];
    view.region = "slice";
    view.clipped = true;
    view.curClip = view.oldClip = view.clip0;
  };
  var switchClip = (r) => {
    const at = game.reveal !== view.revealed ? game.reveal : null;
    const c = isRoom(r) ? clipOf(r) : r ? overClip() : view.clip0;
    if (r === view.region && !at) {
      view.curClip = c;
      view.g.setClip(c, null);
    } else {
      const p = game.player;
      view.oldClip = view.quick ? c : view.curClip;
      view.st1 = view.quick ? storey(r) : view.st0;
      view.bg1 = view.quick ? isRoom(r) : view.bg0;
      view.st0 = storey(r);
      view.bg0 = isRoom(r);
      view.g.setClip(c, view.oldClip);
      view.quick = 0;
      view.curClip = c;
      view.wave = at ? [...at, 0, 0] : [p.x, p.y, 0, 0];
      view.revealed = game.reveal;
      view.waveT = 0;
      if (view.jump) {
        view.wave[2] = 9999;
        view.g.setClip(c, c);
        view.oldClip = c;
        view.jump = 0;
      }
    }
    view.region = r;
    view.clipN = game.terrainVersion;
  };
  var regionClip = (dt) => {
    const geo = game.geometry, s = game.slice, high = !!s && !s.onLadder && s.z > -0.95;
    if (s && !(high && !s.rising && !game.sliceUp)) {
      return sliceClip(geo, s, high);
    }
    const r = game.region || (beneath(game.player) ? OVER : null);
    if (view.region === "slice") {
      view.region = void 0;
      view.quick = 1;
    }
    if (r !== view.region || game.terrainVersion !== view.clipN) {
      switchClip(r);
    } else if (view.jump) view.jump = 0;
    else {
      view.tick++;
      if (view.warm.length) {
        if (!(view.tick & 7)) clipOf(view.warm.pop());
      } else if (!(view.tick & 63) && view.clipK !== stateKey()) clipOf(geo.regions[0]);
    }
    if (view.wave[2] < 400) {
      view.waveT += dt;
      view.wave[2] += dt * (10 + view.waveT * 90);
    }
    view.clipped = !!r || view.wave[2] < 90;
  };
  var splitHouse = (lx, ly, lz, dt) => {
    const q = game.level.split, out2 = !game.region, ins = out2 && lx > q.minX - 0.3 && lx < q.maxX + 0.3 && ly > q.minY - 0.4 && ly < q.maxY + 3.2 && lz < 7.9, k = view.jumped ? 9 : dt;
    view.splitO = damp(view.splitO, ins || game.atBridgeEnd ? 1 : 0, ins ? 6 : 1.9, k);
    view.splitP = damp(view.splitP, out2 && !ins && lz > -1.6 && lz < 6.4 ? 1 : 0, 4, k);
  };

  // src/view/scene/mood.ts
  var E0 = {
    sunI: 1,
    sun: [1.02, 0.6, 0.38],
    amb: [0.3, 0.35, 0.66],
    ambLo: [0.21, 0.22, 0.42],
    fog: [0.2, 0.22, 0.46],
    fogR: [3.5, 19],
    bg0: [0.24, 0.14, 0.38],
    bg1: [0.08, 0.28, 0.4],
    void: [0.03, 0.02, 0.062],
    cutA: [0.045, 0.032, 0.085],
    cutB: [0.08, 0.058, 0.15],
    bloom: 1,
    grad0: [0.6, 0.46, 0.56],
    grad1: [0.42, 0.52, 0.6],
    gradK: 0.38,
    cloud: 0,
    mist: 0,
    shT: [0.015, 0, 0.06],
    hiT: [1.05, 1, 0.96],
    vig: 0.34,
    below: 0.3
  };
  var ENV = {
    // seen from the plaza, the causeway and the town the gorge is a sea of mist; only at the broken end of the bridge does it part
    plaza: { mist: 1, fogR: [3.5, 12] },
    town: { mist: 1, fogR: [4.5, 13], sun: [1.06, 0.62, 0.36], grad0: [0.62, 0.48, 0.5] },
    ledge: { mist: 1, fogR: [0.8, 6] },
    split: { fogR: [5, 22], fog: [0.07, 0.22, 0.3], amb: [0.29, 0.36, 0.62] },
    aqua: {
      mist: 1,
      sunI: 1.06,
      amb: [0.32, 0.37, 0.7],
      fogR: [3, 13],
      fog: [0.24, 0.22, 0.48],
      grad0: [0.6, 0.44, 0.6]
    },
    works: {
      sun: [1.02, 0.72, 0.52],
      amb: [0.34, 0.46, 0.74],
      fog: [0.12, 0.3, 0.44],
      fogR: [3, 15],
      grad0: [0.52, 0.48, 0.56],
      grad1: [0.36, 0.56, 0.6],
      bg0: [0.14, 0.16, 0.38],
      bg1: [0.06, 0.34, 0.42]
    },
    canyon: {
      sunI: 0.8,
      sun: [0.86, 0.66, 0.58],
      amb: [0.29, 0.35, 0.56],
      fog: [0.07, 0.22, 0.3],
      fogR: [2, 12],
      grad0: [0.42, 0.46, 0.6],
      grad1: [0.32, 0.52, 0.58],
      bg0: [0.05, 0.12, 0.28],
      bg1: [0.03, 0.16, 0.26],
      vig: 0.42
    },
    cave: {
      sun: [1.25, 0.82, 0.5],
      amb: [0.26, 0.3, 0.56],
      ambLo: [0.215, 0.215, 0.43],
      grad0: [0.46, 0.46, 0.6],
      grad1: [0.44, 0.48, 0.58],
      fogR: [5, 20],
      fog: [0.04, 0.06, 0.14],
      vig: 0.46,
      bloom: 1.15,
      below: 0.45
    },
    grave: {
      sun: [1.1, 0.8, 0.55],
      amb: [0.17, 0.2, 0.42],
      ambLo: [0.13, 0.14, 0.3],
      grad0: [0.46, 0.46, 0.6],
      grad1: [0.42, 0.46, 0.58],
      fogR: [4, 16],
      fog: [0.03, 0.04, 0.11],
      vig: 0.56,
      bloom: 1.3,
      below: 0.3
    },
    cist: {
      sun: [1.1, 0.8, 0.55],
      amb: [0.2, 0.3, 0.5],
      ambLo: [0.2, 0.32, 0.47],
      grad0: [0.46, 0.5, 0.58],
      grad1: [0.38, 0.54, 0.58],
      fogR: [1.5, 15],
      fog: [0.03, 0.17, 0.21],
      vig: 0.42,
      bloom: 1.15,
      below: 0.18
    },
    tower: {
      sun: [1.35, 0.84, 0.5],
      amb: [0.3, 0.28, 0.56],
      ambLo: [0.33, 0.27, 0.47],
      grad0: [0.6, 0.46, 0.54],
      grad1: [0.48, 0.45, 0.57],
      fogR: [2, 15],
      fog: [0.34, 0.11, 0.22],
      vig: 0.38,
      bloom: 1.1,
      below: 0.12
    },
    roof: {
      sunI: 1,
      sun: [1.12, 0.6, 0.38],
      amb: [0.32, 0.33, 0.66],
      fog: [0.92, 0.43, 0.34],
      fogR: [2.5, 11],
      bg0: [0.8, 0.34, 0.34],
      bg1: [0.98, 0.56, 0.36],
      grad0: [0.58, 0.44, 0.52],
      grad1: [0.5, 0.47, 0.56],
      gradK: 0.36,
      vig: 0.34,
      below: 0,
      cloud: 1
    },
    dawn: {
      sunI: 1.25,
      sun: [1.35, 1.02, 0.74],
      amb: [0.56, 0.56, 0.76],
      ambLo: [0.16, 0.14, 0.22],
      fog: [0.62, 0.56, 0.66],
      fogR: [8, 40],
      bg0: [0.62, 0.6, 0.78],
      bg1: [0.98, 0.76, 0.62],
      grad0: [0.6, 0.58, 0.6],
      grad1: [0.62, 0.54, 0.5],
      gradK: 0.3,
      vig: 0.22
    }
  };
  var env = JSON.parse(JSON.stringify({ ...E0, ...ENV.plaza }));
  view.env = env;
  var isInMist = (x, y, z) => {
    const q = game.level.split;
    return view.splitP > 0.4 && z < -1 && x > q.minX - 0.5 && x < q.maxX + 0.5 && y > q.minY && y < q.maxY + 3.2 || !game.region && env.mist > 0.5 && !(view.splitO > 0.3) && game.player.z - z > env.fogR[1] - 2;
  };
  var mixEnv = (k) => {
    const p = game.player;
    let z = game.dawn ? "dawn" : game.zone || "plaza";
    if (z === "plaza" && !game.region && p.z <= -2.5) z = p.x > PLACES.pastBridge || game.seen.canyon ? "split" : "ledge";
    const now = env, to = { ...E0, ...ENV[z] };
    for (const n in now) {
      const a = now[n], b = to[n];
      if (typeof a === "number") now[n] = lerp(a, b, k);
      else for (let i = 0; i < a.length; i++) a[i] = lerp(a[i], b[i], k);
    }
  };
  var AIR = { f1: 0.7, f2: 1.7, f3: 2.4, house: 0.8, shrine: 0.8 };
  var ground = (dt) => {
    const g = view.gnd, n = game.region && game.region.name, a = n ? AIR[n] || 0 : 0, k = view.jumped ? 1 : 1 - Math.exp(-4 * dt);
    if (n) {
      g[0] = lerp(g[0], a ? 0 : 1, k);
      g[1] = lerp(g[1], a, k);
    }
    return g;
  };
  var envNow = (dt) => {
    const ov = view.ovK = damp(view.ovK, view.region === OVER ? 1 : 0, 6, dt), mx = (a, b) => [lerp(a[0], b[0], ov), lerp(a[1], b[1], ov), lerp(a[2], b[2], ov)];
    return view.flat ? { ...env, vig: 0, gradK: 0 } : ov > 0.01 ? { ...env, cutA: mx(env.cutA, [0.4, 0.35, 0.52]), cutB: mx(env.cutB, [0.52, 0.46, 0.64]) } : env;
  };
  var tint = (p) => {
    const ld = game.dead ? game.dead.time : 0, low2 = p.health < p.maxHealth * 0.28 && !p.dead;
    return {
      dead: game.dead ? smoothstep(0.2, 1.7, ld) : 0,
      desat: game.dead ? smoothstep(0.3, 1.6, ld) * 0.92 : Math.max(0.4 * view.memK, low2 ? 0.18 + 0.1 * Math.sin(game.time * 5) : 0),
      ab: game.hurtFlash * 0.5,
      flashC: [1, 0.12, 0.36],
      flashK: game.hurtFlash * 0.26 + (low2 ? 0.05 + 0.03 * Math.sin(game.time * 5) : 0),
      fade: view.fade,
      fadeC: [0.02, 0.012, 0.04],
      white: view.white,
      lum: view.lum
    };
  };

  // src/view/scene/brushes.ts
  var rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255];
  var spr = (a, x, y, z, o = {}) => view.g.sprite({
    x,
    y,
    z,
    u: a.u,
    v: a.v,
    w: a.w,
    h: a.h,
    ox: -a.ax,
    oy: -a.ay,
    flags: 0,
    ...o
  });
  var px = (x, y, z, s, c, a = 255, add = 1, bias = 6) => {
    view.g.fx(0, x, y, z, s, s, c >> 16 & 255, c >> 8 & 255, c & 255, a, 0, 0, 0, 0, -1, bias, add);
  };
  var line3 = (x, y, z, dx, dy, dz, len, c, a, size = 1, stepPx = 2) => {
    const n = len * 16 / stepPx;
    for (let i = 0; i < n; i++) {
      const t = i * stepPx / 16;
      px(x + dx * t, y + dy * t, z + dz * t, size, c, a, 0.6, 5);
    }
  };
  var area = (ty, x, y, z, R, a, p0, p1, p2 = 0, p3 = 0) => {
    const geo = game.geometry;
    for (let j = Math.floor(y - R); j <= Math.floor(y + R); j++)
      for (let i = Math.floor(x - R); i <= Math.floor(x + R); i++) {
        const cx = i + 0.5, cy = j + 0.5, dx = cx - x, dy = cy - y;
        if (dx * dx + dy * dy > (R + 0.72) * (R + 0.72)) continue;
        if (ty === 6) {
          const c = Math.cos(p0), s = Math.sin(p0), u = dx * c + dy * s;
          if (u < -0.72 || Math.abs(dy * c - dx * s) > p2 / 16 + 0.72) continue;
        }
        let g = groundAt(cx, cy, z + 0.35, 0.8);
        if (Math.abs(g - z) > 1.15) continue;
        const sp = geo.lastSpan;
        if (sp) g += (Math.abs(sp.slopeX || 0) + Math.abs(sp.slopeY || 0)) / 2;
        if (geo.isSolid(cx, cy, g + 0.45, g + 1)) continue;
        view.g.fx(ty + 10, cx, cy, g + 0.03, 8, 8, 255, 50, 110, a, p0, p1, p2, p3, 1, x, y);
      }
  };
  var skyAt = (x, y, z) => Math.round(
    255 * game.geometry.sky(
      clamp(Math.floor(x), 0, game.level.width - 1),
      clamp(Math.floor(y), 0, game.level.height - 1),
      z
    )
  );
  var glowAt = (x, y, z, r, c, a, plane = -1, bias = 8) => {
    view.g.fx(1, x, y, z, r, r, c >> 16 & 255, c >> 8 & 255, c & 255, a, 0, 0, 0, 0, plane, bias, 1);
  };

  // src/view/scene/setup.ts
  var boot = (canvas) => {
    view.canvas = canvas;
    view.g = new Gfx(canvas);
    const at = view.at = view.g.parts = new Atlas(2048, 2048);
    return [
      () => buildMaterials(at),
      () => buildProps(at),
      () => {
        view.g.ready();
        view.g.setAtlas(at.pix);
        view.stage = new Stage(1024, 512);
        at.pix.d = new Uint32Array(0);
      }
    ];
  };
  var setUpView = (canvas) => {
    for (const f of boot(canvas)) f();
  };
  var setUpViewInSteps = async (canvas, breathe) => {
    for (const f of boot(canvas)) {
      await breathe();
      f();
    }
  };
  var showLevel = () => {
    const L2 = game.level;
    view.clipK = null;
    view.warm = [];
    if (!view.built) {
      view.g.setLevel(buildMesh(L2.geometry, L2.decals, view.at), L2.width, L2.height, L2.waters);
      view.built = 1;
    }
    view.amb = [];
    view.parts = [];
    view.view = null;
    view.clipN = 0;
    view.revealed = null;
    view.clip0 = L2.geometry.clipMap(null, {});
    view.curClip = view.oldClip = view.clip0;
    view.st0 = view.st1 = [0, 0];
    view.bg0 = view.bg1 = false;
    view.wave = [0, 0, 9999, 0];
    view.g.setClip(view.clip0, view.clip0);
    view.region = null;
    view.snap = 1;
    view.ambient = L2.moths.map((m, i) => ({ ...m, i }));
    view.birds = L2.birds.map((b, i) => ({ ...b, hx: b.x, hy: b.y, hz: b.z, i, fly: 0, dir: i }));
    const items = game.props.filter((p) => view.at.map[p.name]).map((p) => ({ p, a: view.at.map[p.name], sk: skyAt(p.x, p.y, p.z), mk: 0, on: 0 }));
    view.mems = items.filter((e) => e.p.oldLantern);
    view.memN = 0;
    view.blocks = [];
    for (const e of items) {
      const i = (e.p.x >> 3) + 32 * (e.p.y - e.p.z + 32 >> 3);
      (view.blocks[i] ||= []).push(e);
    }
  };
  var resizeView = (dw, dh, bw, bh) => {
    view.canvas.width = dw;
    view.canvas.height = dh;
    view.baseW = bw;
    view.baseH = bh;
    view.g.resize(bw, bh, view.big);
  };

  // src/view/scene/camera.ts
  var ZOOM = {
    plaza: 1.08,
    town: 1,
    aqua: 1.22,
    works: 1.22,
    canyon: 1.1,
    cave: 1,
    grave: 1.04,
    cist: 1.18,
    tower: 1.1,
    roof: 1.2
  };
  var lookAhead = (dt, p) => {
    let tx = 0, ty = -0.7;
    const sp = Math.hypot(p.velocityX, p.velocityY), calm = game.foes.some((f) => f.alert && !f.dead && !f.fly && Math.hypot(f.x - p.x, f.y - p.y) < 7) ? 0.35 : 1;
    if (sp > 1 && p.action !== "attack") {
      tx += p.velocityX / sp * 1.5 * Math.min(1, sp / 5.6) * calm;
      ty += p.velocityY / sp * 1.1 * Math.min(1, sp / 5.6) * calm;
    } else {
      tx += Math.cos(p.dir) * 0.5 * calm;
      ty += Math.sin(p.dir) * 0.4 * calm;
    }
    let n = 0, fx = 0, fy = 0;
    for (const f of game.foes)
      if (f.alert && !f.dead && !f.fly && f.type !== "boss") {
        const d = Math.hypot(f.x - p.x, f.y - p.y);
        if (d < 7) {
          n++;
          fx += f.x - p.x;
          fy += f.y - f.z - (p.y - p.z);
        }
      }
    if (n) {
      tx += clamp(fx / n * 0.22, -1.6, 1.6);
      ty += clamp(fy / n * 0.22, -1.4, 1.4);
    }
    if (game.bossOn && game.boss && !game.boss.dead) {
      const b = game.boss;
      tx += clamp((b.x - p.x) * 0.42, -5, 5);
      ty += clamp((b.y - p.y) * 0.42 - 0.9, -4.5, 4);
    }
    const e = p.edge || (p.calm ? p.look : null);
    if (e && !p.dead) {
      view.peekT = Math.min(1, view.peekT + dt * (p.edge ? 2.2 : 1.3));
      view.peek = [
        e.normalX * 1.8,
        e.normalY * 1.6 + clamp(e.drop, 0, 14) * 0.36 + (game.atBridgeEnd && e.drop > 8 ? 2.2 : 0)
      ];
    } else if (view.peekT > 0) view.peekT = Math.max(0, view.peekT - dt * 2.4);
    const k = smoothstep(0, 1, view.peekT);
    tx += view.peek[0] * k;
    ty += view.peek[1] * k;
    return [tx, ty];
  };
  var leanToRoom = (r, px2, py, pz, zoom0) => {
    const W = game.level.width, hw = view.baseW * zoom0 / 32, hh = view.baseH * zoom0 / 32;
    if (--view.rcT < 0 || view.snap || view.rcR !== r) {
      view.rcT = 12;
      view.rcR = r;
      const X = Math.floor(px2), Y = Math.floor(py);
      let n = 0, sx = 0, sy = 0;
      for (let j = -Math.ceil(hh); j <= hh; j++)
        for (let i = -Math.ceil(hw); i <= hw; i++) {
          const c = r.cells.get((Y + j) * W + X + i);
          if (c) {
            n++;
            sx += i;
            sy += j - c.floor + pz;
          }
        }
      view.rc = n ? [sx / n, sy / n] : [0, 0];
    }
    return [clamp(view.rc[0] * 0.7, -hw * 0.36, hw * 0.36), clamp(view.rc[1] * 0.45, -hh * 0.26, hh * 0.26)];
  };
  var camera = (dt, p, px2, py, pz) => {
    const c = view.cam;
    const zoom0 = (ZOOM[game.zone ?? ""] || 1) * (game.bossOn && game.boss && !game.boss.dead ? Math.max(1, 24 * 16 / view.baseW, 20 * 16 / view.baseH) / ZOOM.roof * lerp(1, 1.26, smoothstep(9, 15, Math.hypot(game.boss.x - p.x, game.boss.y - p.y))) : 1);
    let zm = zoom0;
    if (view.minTiles) zm = Math.max(zm, view.minTiles * 16 / view.baseW);
    let [tx, ty] = lookAhead(dt, p);
    if (game.region && !game.slice) {
      const [x, y] = leanToRoom(game.region, px2, py, pz, zoom0);
      tx += x;
      ty += y;
    }
    if (game.zone === "aqua" && view.baseW > view.baseH) ty += 1.2;
    if (p.action === "climb") ty += -0.4;
    const rate = view.snap ? 1 : 1 - Math.exp(-(game.bossOn ? 5 : 4.2) * dt);
    c.ox = lerp(c.ox, tx * 16, rate);
    c.oy = lerp(c.oy, ty * 16, rate);
    const ct = game.cameraTarget;
    c.to = damp(c.to, ct ? 1 : 0, 3.2, dt);
    if (ct) view.lastTo = ct;
    if (ct && ct.zoom) zm = ct.zoom < 1 ? zoom0 * ct.zoom : Math.max(zm, zoom0 * ct.zoom);
    c.zoom = view.snap ? zm : damp(c.zoom, zm, 2.2, dt);
    let bx = Math.round(px2 * 16) + c.ox, by = Math.round((py - pz) * 16) + c.oy;
    if (c.to > 1e-3 && view.lastTo) {
      const k = smoothstep(0, 1, c.to), q = view.lastTo;
      bx = lerp(bx, q.x * 16, k);
      by = lerp(by, (q.y - q.z) * 16, k);
    }
    if (view.override) {
      bx = view.override.x * 16;
      by = view.override.s * 16;
      c.zoom = view.override.zoom || c.zoom;
    }
    view.fx = bx;
    view.fy = by;
    view.snap = 0;
  };
  var cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  var moveTitleCamera = (time) => {
    const PATH = PLACES.titlePath, n = PATH.length, q = time / 9 + 1.6, i = Math.floor(q), t = q - i, P = (k) => PATH[((i + k) % n + n) % n];
    view.override = {
      x: cat(P(-1)[0], P(0)[0], P(1)[0], P(2)[0], t),
      s: cat(P(-1)[1], P(0)[1], P(1)[1], P(2)[1], t),
      zoom: Math.min(1.25, view.g.maxW / view.baseW)
    };
  };
  var inView = (x, s, m) => x * 16 > view.x0 - m && x * 16 < view.x0 + view.vw + m && s * 16 > view.y0 - m && s * 16 < view.y0 + view.vh + m;
  var placeWindow = () => {
    const c = view.cam;
    const vw = Math.min(view.g.maxW, Math.round(view.baseW * c.zoom / 2) * 2), vh = Math.min(view.g.maxH, Math.round(view.baseH * c.zoom / 2) * 2);
    view.vw = vw;
    view.vh = vh;
    const sk = (view.still ? 0 : game.shake) * view.shakeK * (game.shakeDuration ? clamp01(game.shakeTime / game.shakeDuration) : 0);
    view.x0 = Math.round(view.fx - vw / 2 + (sk ? (hash(game.frame, 1) - 0.5) * sk * 2 : 0));
    view.y0 = Math.round(view.fy - vh * 0.5 + (sk ? (hash(game.frame, 2) - 0.5) * sk * 2 : 0));
    view.x0 += Math.round(game.kickX);
    view.y0 += Math.round(game.kickY);
    view.view = [
      view.x0 / 16 + vw / 32,
      view.y0 / 16 + vh / 32,
      vw / 32,
      vh / 32
    ];
    return { vw, vh };
  };
  var toScreen = (x, y, z) => [
    (x * 16 - view.x0) / view.vw,
    ((y - z) * 16 - view.y0) / view.vh
  ];

  // src/view/scene/particles.ts
  var addParticle = (x, y, z, vx, vy, vz, life, size, c, o = {}) => {
    if (view.parts.length > 900) view.parts.shift();
    view.parts.push({
      x,
      y,
      z,
      vx,
      vy,
      vz,
      life,
      t: 0,
      size,
      c,
      g: o.gravity ?? 1,
      drag: o.drag ?? 1.5,
      em: o.glow ?? 0,
      floor: o.floor ?? 1,
      sway: o.sway || 0,
      fade: o.fade ?? 1,
      kind: o.kind
    });
  };
  var stepParticles = (dt) => {
    const P = view.parts, geo = game.geometry;
    let j = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      p.t += dt;
      if (p.t >= p.life) continue;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy *= k;
      p.vz -= GRAVITY * 0.75 * p.g * dt;
      if (p.sway) {
        p.vx += Math.sin(p.t * 5 + i) * p.sway * dt;
        p.vy += Math.cos(p.t * 4 + i * 2) * p.sway * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.floor && p.vz < 0) {
        const g = geo.ground(p.x, p.y, p.z + 0.3, 0.2);
        if (p.z < g) {
          p.z = g;
          p.vz *= -0.35;
          p.vx *= 0.55;
          p.vy *= 0.55;
          if (Math.abs(p.vz) < 0.6) p.vz = 0;
        }
      }
      P[j++] = p;
    }
    P.length = j;
  };
  var drawParts = (g) => {
    for (const q of view.parts) {
      if (!inView(q.x, q.y - q.z, 6)) continue;
      const u = q.t / q.life, k = rgb(q.kind === "fire" ? u < 0.18 ? 16773823 : u < 0.4 ? 16761694 : u < 0.68 ? 15497778 : 13117530 : q.c);
      if (q.kind === "fire") {
        const r = (2.5 + q.size * 0.8) * (1 + u * 2.6);
        g.fx(
          8,
          q.x,
          q.y,
          q.z + 0.1,
          r,
          r * 0.82,
          k[0],
          k[1],
          k[2],
          255,
          q.x * 3.1 + q.vx,
          u * 3 - game.time * 5,
          1.12 - u * 0.55,
          1 - u * u * u * 0.7,
          -1,
          5 + (1 - u) * 6,
          0.16
        );
        if ((q.vx * 97 | 0) % 5 === 0) glowAt(q.x, q.y, q.z, r * 2.4, u < 0.4 ? 16761694 : 15489586, 95 * (1 - u));
        continue;
      }
      g.fx(
        0,
        q.x,
        q.y,
        q.z,
        q.size,
        q.size,
        k[0],
        k[1],
        k[2],
        q.em ? 255 * (1 - u * u) : 255 * (q.fade ? 1 - u * u * 0.8 : 1),
        0,
        0,
        0,
        0,
        -1,
        5,
        q.em ? 0.55 : 0
      );
    }
  };

  // src/view/scene/lights.ts
  var L = [];
  var light = (x, y, z, r, c, k) => {
    L.push({ x, y, z, radius: r, color: c, brightness: k });
  };
  var AMB = [1, 0.6, 0.26];
  var MAG = [1, 0.16, 0.46];
  var CYA = [0.3, 0.9, 1];
  var sunbeams = () => {
    const wl = game.region && PLACES.windows[game.region.name];
    if (wl)
      for (const [x, y, z, f] of wl) {
        const s0 = y - z, h = z - f, len = 4.2 + h, s1 = s0 + len, k = 0.9 + 0.1 * Math.sin(game.time * 0.7 + x);
        if (!inView(x, s0 + len / 2, 110)) continue;
        const cx = x + 0.9, cy = y + 3.2;
        view.g.fx(7, cx, cy, cy - (s0 + s1) / 2, 30, len * 8, 255, 150, 120, 150 * k, 0.48, 0, 0, 0, 0, 0, 1);
        view.g.fx(1, x + 1.9, f + s1, f + 0.04, 30, 17, 255, 150, 110, 120 * k, 0, 0, 0, 0, 1, 1.4, 1);
        light(x + 1.8, f + s1 - 0.4, f + 1.6, 5.6, [1, 0.56, 0.44], 0.95 * k);
      }
    const gate = PLACES.greatGate;
    if (game.region && game.region.name === "f1" && game.objectById.great.progress > 0.03) {
      view.gateT = game.objectById.great.progress < 1 ? 0 : view.gateT + view.dt;
      const k = Math.min(1, game.objectById.great.progress * 1.15) * lerp(1, 0.55, smoothstep(3, 10, view.gateT)), w = 74 * Math.min(1, game.objectById.great.progress * 1.15);
      view.g.fx(7, ...gate.beams[0], w, -92, 255, 160, 112, 105 * k, 0.44, 0, 0, 0, 1, 1.3, 1);
      view.g.fx(7, ...gate.beams[1], w * 0.5, -112, 255, 206, 160, 62 * k, 0.5, 0, 0, 0, 1, 1.5, 1);
      light(...gate.lights[0], 9, [1, 0.6, 0.4], 0.85 * k);
      light(...gate.lights[1], 7, [1, 0.56, 0.42], 0.7 * k);
      if (game.frame % 4 === 0) {
        const q = hash(game.frame, 1) * 9;
        addParticle(
          gate.motes[0] + q * 0.55 + hash(game.frame, 3) * 3,
          gate.motes[1] - q,
          gate.motes[2] + hash(game.frame, 2) * 2.6,
          0.25,
          -0.35,
          0.12,
          2.6,
          1,
          16767152,
          { gravity: 0, glow: 1, floor: 0, sway: 1 }
        );
      }
    }
    const well = PLACES.well;
    if (game.region && game.region.name === "cave" && game.objectById.welllid.progress > 0.2) {
      const q = game.player, veiled = !game.slice && inBox(q, well.behind), k = game.objectById.welllid.progress * (game.slice ? 0.55 : 1), kb = k * (view.beam = damp(view.beam, veiled ? 0.22 : 1, 5, view.dt));
      view.g.fx(
        7,
        ...well.beam,
        25,
        100,
        255,
        190,
        120,
        235 * kb,
        0,
        0,
        0,
        0,
        0,
        0,
        1
      );
      view.g.fx(7, ...well.core, 12, 100, 255, 224, 170, 200 * kb, 0, 0, 0, 0, 0, 0, 1);
      view.g.fx(1, ...well.spot, 34, 26, 255, 206, 140, 190 * k, 0, 0, 0, 0, 1, 1.4, 1);
      light(...well.light, 7.5, [1, 0.74, 0.46], 1.5 * k);
      if (game.frame % 8 === 0)
        addParticle(
          well.motes[0] + (hash(game.frame, 1) - 0.5) * 2.4,
          well.motes[1],
          well.motes[2] + hash(game.frame, 2) * 6,
          0,
          0,
          0.15,
          2.4,
          1,
          16769200,
          { gravity: 0, glow: 1, floor: 0, sway: 0.8 }
        );
    }
    const pool = PLACES.pool;
    if (game.region && game.region.name === "cave" && game.objectById.pool.progress > 0.1) {
      const k = Math.min(1, game.objectById.pool.progress * 1.3);
      for (const [b, w, a] of [
        [pool.beams[0], 24, 235],
        [pool.beams[1], 11, 200]
      ])
        view.g.fx(7, ...b, w, 62, 255, 196, 124, a * k, 0, 0, 0, 0, 0, 0, 1);
      view.g.fx(1, ...pool.spot, 34, 22, 255, 206, 140, 180 * k, 0, 0, 0, 0, 1, 1.4, 1);
      light(...pool.lights[0], 8, [1, 0.74, 0.46], 1.5 * k);
      light(...pool.lights[1], 6, [1, 0.74, 0.46], 1.2 * k);
      if (game.frame % 8 === 0)
        addParticle(
          pool.motes[0] + (hash(game.frame, 1) - 0.5) * 2.4,
          pool.motes[1],
          pool.motes[2] + hash(game.frame, 2) * 4,
          0,
          0,
          0.15,
          2.4,
          1,
          16769200,
          {
            gravity: 0,
            glow: 1,
            floor: 0,
            sway: 0.8
          }
        );
    }
  };
  var fixedLights = () => {
    for (const l of game.level.lights)
      if (inView(l.x, l.y - l.z, 90)) {
        const k = l.flicker ? 0.92 + Math.sin(game.time * 9 + l.x * 7) * 0.05 + Math.sin(game.time * 15 + l.y) * 0.03 : 1;
        light(l.x, l.y, l.z, l.radius, l.color, l.brightness * k);
        if (l.flicker) glowAt(l.x, l.y, l.z, 9, 15501874, 70 * k);
      }
  };
  var sortLights = (vw, vh) => {
    const lamp = L.shift();
    const fx = view.x0 / 16 + vw / 32, fy = view.y0 / 16 + vh / 32;
    for (const l of L) l.d = Math.max(0, Math.abs(l.x - fx) + Math.abs(l.y - l.z - fy) * 1.3 - l.radius);
    L.sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
    if (view.quality < 1) L.length = Math.min(L.length, 13);
    L.unshift(lamp);
  };

  // src/view/art/icons.ts
  var PAL = {
    k: "#160e24",
    w: "#fff6da",
    W: "#ffffff",
    y: "#ffd58a",
    a: "#f39a45",
    r: "#b8562c",
    R: "#e2483c",
    d: "#8c2438",
    c: "#6ff0ec",
    C: "#2b9fb2",
    b: "#2f6fb4",
    B: "#1b3466",
    g: "#7cc79a",
    G: "#2f7a62",
    s: "#d3cde4",
    S: "#8f89aa",
    z: "#565074",
    n: "#f0cf94",
    N: "#b98a56",
    m: "#6c4630",
    p: "#ff6a9c",
    P: "#a81f58",
    e: "#e08a76",
    E: "#9c4c4a"
  };
  var ICON = {
    ember: `
................
.......y........
.......yy.......
......ayw.......
......awwa......
.....aywwya.....
.....aywwya.....
.....rawwar.....
......raar......
..nn...rr...nN..
..nnn......nnN..
..nnnnnnnnnnNN..
...nnnnnnnnNN...
....nnnnnnNN....
.....NNNNNN.....
................`,
    mask: `
.....kkkkkk.....
....kKKKKKKk....
...kpppPPPPPk...
...kpppPPPPPk...
...kKKKKKKKKk...
..kppPPPPPPPPk..
..kpkkkPPkkkPk..
..kKkRRkKkRRKk..
..kppkkPPPkkPk..
..kppPPPPPPPPk..
..kKKKKKKKKKKk..
...kpPkPkPkPk...
...kppPkPkPPk...
....kKKKKKKk....
.....kkkkkk.....
................`,
    drop: `
.......yy.......
.......wa.......
......ywaa......
.....ywwaaa.....
.....ywaaaa.....
....ywwaaaar....
....ywaaaaar....
....ywaaaarr....
.....aaaarr.....
..k...rrrr...k..
..nn........nN..
..nnnnnnnnnnNN..
...nnnnnnnNNN...
....NNNNNNNm....
.....mmmmmm.....
................`,
    flint: `
..........a.....
.......y..y..y..
........a.w.a...
.........ywy....
......aywwWwwya.
.........ywy....
....ss..a.w.a...
...sSSS...y..y..
..sSSSSSz.a.....
.sSSsSSSSz......
.SSsSSSSSSz.....
.SSSSSSSSzz.....
.SSSSSSSzzz.....
..zSSSzzzz......
...zzzzzz.......
................`,
    mirror: `
.....nnnnnn.....
...nnNNNNNNnn...
..nNNssssssNNm..
.nNssWWsssssSNm.
.nNsWWssssssSNm.
nNssWsssssscSSNm
nNsssssssssccSNm
nNssssssssccSSNm
nNsssssscccSSSNm
nNSssssccSSSSzNm
.nNSsssSSSSSzNm.
.nNSSSSSSSSzzNm.
..nNSSSSSSzzNm..
...mmNNNNNNmm...
.....mmRRmm.....
......RR.RR.....`,
    handle: `
......eeee......
....ee....EE....
...e...ee...E...
..e....eE....E..
..e....eE....E..
.e.....eE.....E.
.e.....cc.....E.
.eeeeecWWceeeEE.
.eEEEEcWWcEEEEE.
.e.....cc.....E.
.e.....eE.....E.
..e....eE....E..
..e....eE....E..
...e...eE...E...
....EE.EE.EE....
......EEEE......`
  };
  var cache = {};
  var iconOf = (n, dim) => {
    const key = n + (dim ? "-" : "");
    if (cache[key]) return cache[key];
    const r = ICON[n].trim().split("\n"), k = document.createElement("canvas");
    k.width = k.height = 18;
    const x = k.getContext("2d"), on = (i, j) => {
      const q = (r[j] || "")[i];
      return q && q !== "." && q !== " ";
    };
    for (let j = -1; j < 17; j++)
      for (let i = -1; i < 17; i++) {
        if (on(i, j)) {
          x.fillStyle = dim ? "#3a3056" : PAL[r[j][i]];
          x.fillRect(i + 1, j + 1, 1, 1);
        } else if (!dim && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) {
          x.fillStyle = "#120a1e";
          x.fillRect(i + 1, j + 1, 1, 1);
        }
      }
    return cache[key] = k;
  };

  // src/view/scene/objects.ts
  var ART = {};
  var lying2 = (k, x, y, z, b) => {
    const A = ART[k] ??= (ICON[k] || "").trim().split("\n").flatMap(
      (r, j) => [...r].flatMap((q, i) => PAL[q] ? [[i - 8, j - 16, half(parseInt(PAL[q].slice(1), 16))]] : [])
    ), c = A.length ? view.stage.cell(20, 21, 10, 18) : null;
    if (!c) return false;
    for (const [i, j, q] of A) view.stage.p.set(i, j, q);
    view.stage.outline(OUT);
    view.dyn.push({
      x,
      y,
      z: z + 0.26 + b,
      u: c.u,
      v: c.v,
      w: c.w,
      h: c.h,
      ox: c.ox,
      oy: c.oy,
      sky: Math.max(120, skyAt(x, y, z)),
      flags: 0
    });
    view.g.fx(1, x, y + 0.06, z + 0.03, 8, 4.4, 8, 3, 20, 150, 0, 0, 0, 0, 1, 1.3, 0);
    return true;
  };
  var glint2 = (x, y, z, kind, fake) => {
    const t = game.time * 2.2 + x, b = Math.sin(t) * 0.06, big = kind !== "spark";
    if (big && lying2(kind, x, y, z, b)) {
      glowAt(x, y, z + 0.7, 15, 10483455, 74);
      view.g.fx(3, x, y, z + 0.04, 14, 14, 159, 246, 255, 90, 8 + Math.sin(t) * 1.2, 1.1, 0, 0, 1, 1.3, 0.7);
      const s2 = 1.6 + Math.max(0, Math.sin(t * 0.9)) * 3.2;
      view.g.fx(10, x + 0.36, y, z + 1.12 + b, s2, s2, 220, 255, 251, 255, 4.5, 0, 0, 0, -1, 9, 0.8);
      light(x, y, z + 0.7, 2.8, CYA, 0.62);
      return;
    }
    const c = big ? 10483455 : 16761694;
    glowAt(x, y, z + 0.42 + b, big ? 13 : 9, c, big ? 110 : 90);
    const s = 2.4 + Math.abs(Math.sin(t * 1.3)) * (big ? 3.4 : 2.2);
    const k = rgb(c);
    view.g.fx(10, x, y, z + 0.42 + b, s, s, k[0], k[1], k[2], 255, 4.5, 0, 0, 0, -1, 7, 0.8);
    if (!fake) view.g.fx(3, x, y, z + 0.04, 14, 14, k[0], k[1], k[2], 70, 7 + Math.sin(t) * 1.2, 1.1, 0, 0, 1, 1.3, 0.7);
    light(x, y, z + 0.6, big ? 2.6 : 1.7, big ? CYA : AMB, big ? 0.5 : 0.36);
    if (big && game.frame % 14 === 0)
      addParticle(
        x + hash(game.frame, 1) * 0.6 - 0.3,
        y + hash(game.frame, 2) * 0.4 - 0.2,
        z + 0.2,
        0,
        0,
        0.8,
        0.9,
        1,
        c,
        {
          gravity: 0,
          glow: 1,
          floor: 0
        }
      );
  };
  var skullFire = (o, T, k) => {
    for (const e of [-0.86, 0.8]) {
      const x = o.x + e, y = o.y - 1.38, z = o.z + 1.62, n = game.time * 9 + e * 7;
      if (!o.activated) {
        const q = 0.5 + 0.5 * Math.sin(game.time * 2.1 + e * 3);
        px(x, y, z - 0.12, 2, 15501874, 110 + 90 * q, 0.9, 14);
        glowAt(x, y, z, 8, 15497778, 36 + 34 * q, -1, 14);
        continue;
      }
      glowAt(x, y, z, 17, 16756816, 150 * k, -1, 14);
      glowAt(x, y, z, 8, 16773312, 200 * k, -1, 15);
      for (let i = 0; i < 5; i++)
        px(
          x + Math.sin(n + i * 1.7) * 0.1 * (5 - i) / 5,
          y,
          z - 0.2 + i * 0.1,
          i < 3 ? 3 : 2,
          i < 2 ? 16773823 : i < 4 ? 16761694 : 15501874,
          255 * k,
          0.8,
          16
        );
      if ((game.frame + (e > 0 ? 7 : 0)) % 11 === 0)
        addParticle(x, y + 0.1, z + 0.2, (hash(game.frame, 1) - 0.5) * 0.4, 0, 1.3, 1.3, 1, 16761694, {
          gravity: -0.03,
          glow: 1,
          floor: 0,
          sway: 2
        });
    }
    if (o.activated) {
      const q = 1 + Math.sin(game.time * 7.3) * 0.05 + Math.sin(game.time * 12.9) * 0.03;
      light(o.x, o.y + 0.5, o.z + 1.5, 8.5 * k + 0.1, AMB, (1.15 + 0.8 * (1 - clamp01(T / 1.6))) * q);
    }
  };
  var drawLamp = (o, at) => {
    const on = game.lampLit;
    spr(at[on ? "lantern_on" : "lantern"], o.x, o.y, o.z, { sky: 255 });
    if (on) {
      const q = 1 + Math.sin(game.time * 6.1) * 0.04 + Math.sin(game.time * 13.7) * 0.03, k = smoothstep(0, 1.2, game.lampTime);
      light(o.x, o.y + 0.3, o.z + 1.9, 10 * k + 0.1, AMB, 1.25 * q);
      glowAt(o.x, o.y, o.z + 1.9, 36, 15501874, 88 * q);
      glowAt(o.x, o.y + 0.1, o.z + 1.9, 15, 16769696, 90);
      if (game.frame % 9 === 0)
        addParticle(
          o.x + hash(game.frame, 1) - 0.5,
          o.y + 0.2,
          o.z + 2,
          (hash(game.frame, 2) - 0.5) * 0.5,
          0,
          1.2 + hash(game.frame, 3),
          1.6,
          1,
          16761694,
          { gravity: -0.03, glow: 1, floor: 0, sway: 3 }
        );
    }
  };
  var drawPost = (o, at) => {
    if (!inView(o.x, o.y - o.z, 110)) return;
    const T = o.activated ? game.time - (o.litAt ?? -99) : 0, k = o.activated ? smoothstep(0, 0.5, T) : 0;
    if (o.skull) {
      skullFire(o, T, k);
      return;
    }
    const sky = own(o).sk ??= skyAt(o.x, o.y, o.z);
    if (o.auto) {
      spr(at[o.activated ? "toro_on" : "toro"], o.x, o.y, o.z, { sky });
      if (o.activated) {
        const q = 1 + Math.sin(game.time * 7.3 + o.x) * 0.04 + Math.sin(game.time * 12.9 + o.y) * 0.03, e = 1 - clamp01(T / 1.6);
        light(o.x, o.y + 0.2, o.z + 1.1, 4.8 * k + 3 * e * k + 0.1, AMB, 0.8 * q + 0.8 * e);
        glowAt(o.x, o.y, o.z + 1.05, 12, 16756816, 80 * k * q);
      }
      return;
    }
    spr(at[o.activated ? "post_on" : "post"], o.x, o.y, o.z, { sky });
    if (o.activated) {
      const q = 1 + Math.sin(game.time * 7.3 + o.x) * 0.04 + Math.sin(game.time * 12.9 + o.y) * 0.03;
      light(
        o.x + 0.4,
        o.y + 0.15,
        o.z + 1.9,
        5.4 * k + 3 * (1 - clamp01(T / 1.6)) * k + 0.1,
        AMB,
        0.8 * q + 0.8 * (1 - clamp01(T / 1.6))
      );
      glowAt(o.x + 0.42, o.y, o.z + 1.75, 13, 16756816, 70 * k * q);
    } else if (o.flag) {
      const q = 0.5 + 0.5 * Math.sin(game.time * 2.1 + o.x);
      px(o.x + 0.42, o.y + 0.05, o.z + 1.62, 2, 15501874, 120 + 90 * q, 0.9, 4);
      glowAt(o.x + 0.42, o.y, o.z + 1.65, 7, 15497778, 40 + 40 * q);
    }
  };
  var drawLadder = (o) => {
    const g = view.g;
    const h = o.topZ - o.bottomZ, n = Math.max(o.rolled ? 2 : 0, Math.ceil(h * (o.rolled ? o.progress : 1)));
    if (o.y - o.topZ > (view.y0 + view.vh) / 16 + 2 || o.y - o.bottomZ < view.y0 / 16 - 2) return;
    for (let i = 0; i < n; i++) g.quad("ladder", o.x, o.y + 0.06, o.topZ - i, 1, 1, { face: 1, sky: 0.9 });
    if (o.rolled) {
      g.quad("ladder_roll", o.x, o.y + 0.1, o.topZ + 0.1, 1, 1.25, { face: 1, sky: 1 });
      const q = 0.5 + 0.5 * Math.sin(game.time * 2.4);
      glowAt(o.x + 0.5, o.y + 0.1, o.topZ - 0.35, 9, 2601152, 70 + 60 * q);
      px(o.x + 0.5, o.y + 0.12, o.topZ - 0.3, 1, 14483451, 150 + 100 * q);
    }
  };
  var drawGate = (o, at, p) => {
    const g = view.g;
    if (o.kind === "great") {
      const w = o.progress * 2.55;
      if (o.progress < 1) {
        g.quad("gateL", o.minX - w, o.y + 0.5, 5, 2.5, 5, { face: 1, sky: 0.8 });
        g.quad("gateR", o.minX + 2.5 + w, o.y + 0.5, 5, 2.5, 5, { face: 1, sky: 0.8 });
      }
    } else if (o.kind === "door") {
      const w = 2 * (1 - o.progress);
      if (w > 0.06)
        g.quad(p.y < o.y + 0.5 ? "door_bar" : "door", o.minX, o.y + 1.02, o.topZ, w, o.topZ - o.bottomZ, {
          face: 1,
          sky: 0.9
        });
    } else if (o.progress < 1) g.quad("bars", o.minX, o.y + 0.6, o.topZ + o.progress * 4.7, 5, 5, { face: 1, sky: 0.5 });
  };
  var drawLid = (o) => {
    const g = view.g;
    if (o.progress >= 1 && o.kind !== "wood") return;
    if (o.kind === "wood") {
      const s = o.progress * 3.4;
      g.box(o.minX + s, o.minY + 0.02, o.maxX + 1 + s, o.maxY + 0.98, o.z, o.z + 0.22, "planky", "woodf", 0.95);
    } else
      g.box(
        o.minX,
        o.minY - o.progress * 6,
        o.maxX + 1,
        o.maxY + 1 - o.progress * 6,
        o.z - 0.3 - o.progress * 0.7,
        o.z - o.progress * 0.7,
        "slab",
        "brick",
        0.9
      );
  };
  var drawLift = (o, at) => {
    const g = view.g;
    const F3 = game.flags;
    const vis = o.id === "well" ? F3.s2lid || game.region?.name === "cave" : 1;
    if (!vis || !inView(o.minX + 1.5, o.minY + 1.5 - o.z, 120)) return;
    g.box(
      o.minX + 0.03,
      o.minY + 0.03,
      o.maxX + 0.97,
      o.maxY + 0.97,
      o.z - 0.3,
      o.z,
      o.id === "well" ? "planky" : "slab",
      o.id === "well" ? "woodf" : "metalf",
      o.id === "well" ? 0.5 : 1
    );
    if (o.id === "s4") g.quad("liftmark", o.minX, o.minY, o.z + 0.01, 3, 3, { sky: 1 });
    const top = o.id === "well" ? Math.min(1.5, o.z + 9) : PLACES.towerLift.chainTop, a = at.chainv;
    const n = Math.min(12, Math.ceil((top - o.z) / 2));
    for (const cx of o.id === "well" ? [o.minX + 0.35, o.maxX + 0.65] : [o.minX + 0.3, o.maxX + 0.7])
      for (let i = 0; i < n; i++)
        spr(a, cx, o.id === "well" ? o.minY + 0.15 : PLACES.towerLift.chainY, o.z + i * 2, { sky: 210, flags: 16 });
  };
  var drawPlank = (o, at) => {
    const g = view.g;
    const X = o.maxX + 1, n = X - o.minX + 0.1;
    if (!o.activated) {
      spr(at.footbridge, X, PLACES.drawbridge.y1, o.z, { sky: 255 });
      if (game.seen.catch) {
        const gx = o.catchX + 0.02, gy = o.catchY;
        glowAt(gx, gy - 0.1, o.z + 1.35, 9, 7336172, 120 + Math.sin(game.time * 4) * 40);
        view.g.fx(10, gx, gy, o.z + 1.35, 4, 4, 111, 240, 236, 255, 4, 0, 0, 0, -1, 9, 0.6);
        light(o.catchX, o.catchY, o.z + 1, 2.4, CYA, 0.5);
      }
      return;
    }
    const k = easeOut(o.progress), a = k * Math.PI / 2, w = Math.sin(a) * n + 0.22, h = Math.cos(a) * n + 0.22;
    g.box(X - w, PLACES.drawbridge.y0, X, PLACES.drawbridge.y1, o.z - 0.22, o.z - 0.22 + h, "planky", "woodf", 1);
    if (o.progress > 0.98)
      for (let x = o.minX; x < X; x++) {
        spr(at.wrail, x, PLACES.drawbridge.y0 + 0.02, o.z, { sky: 255 });
        spr(at.wrail, x, PLACES.drawbridge.y1 + 0.02, o.z, { sky: 255 });
      }
  };
  var drawVine = (o) => {
    const g = view.g;
    const t = game.time - (o.burnedAt ?? -9);
    if (o.activated && t > 0.8) return;
    const u = o.activated ? clamp01(t / 0.8) : 0, n = o.maxX - o.minX + 1, h = (o.topZ - o.bottomZ) * (1 - u);
    g.quad("creeper", o.minX - 0.15, o.y + 1.03, o.bottomZ + h + 0.1, n + 0.3, h + 0.1, { face: 1, sky: 0.55 });
    if (o.activated) light(o.minX + n / 2, o.y + 1.4, o.bottomZ + h * 0.6, 6, AMB, 1.8 * (1 - u));
  };
  var drawCrackwall = (o) => {
    const g = view.g;
    if (!o.activated) {
      g.box(o.minX, o.y, o.maxX + 1, o.y + 1, o.bottomZ, o.topZ, null, "inwall", 0.3);
      g.quad("crack1", o.minX - 0.4, o.y + 1.02, o.topZ - 0.3, 1.8, 1.6, { face: 1, sky: 0.4 });
    }
  };
  var drawGear = (o, at) => {
    const a = (o.angle % 1.0472 + 1.0472) % 1.0472, i = Math.floor(a / 1.0472 * 8) % 8;
    spr(at["gear" + i], o.x, o.y, o.z, { ox: -45, oy: -45, flags: 2, sky: 90 });
    view.g.fx(1, o.x, o.y + 0.2, 0.04, 44, 40, 4, 2, 16, 120, 0, 0, 0, 0, 1, 1, 0);
  };
  var drawWheel = (o, at) => {
    const i = Math.floor((o.angle % 0.3927 + 0.3927) % 0.3927 / 0.3927 * 6) % 6;
    if (inView(o.x, o.y - o.z, 120)) spr(at["wheel" + i], o.x, o.y, o.z, { ox: -98, oy: -98, sky: 220 });
  };
  var drawLever = (o, at) => {
    spr(at[o.activated && (o.swing || 0) > 0.5 ? "lever_dn" : "lever"], o.x, o.y, o.z, { sky: 200 });
    if (!o.activated) {
      glowAt(o.x - 0.3, o.y, o.z + 0.9, 9, 2601152, 90 + Math.sin(game.time * 4) * 30);
      light(o.x, o.y + 0.3, o.z + 0.9, 2.6, CYA, 0.5);
    }
  };
  var drawValve = (o, at, p) => {
    const has = p.has.handle || o.activated;
    spr(o.activated ? at.valve : at.valve0, o.x, o.y, o.z, {
      sky: 160,
      flags: o.activated ? Math.floor((o.turn || 0) * 1.5) & 1 : 0
    });
    if (!o.activated) {
      glowAt(o.x, o.y, o.z + 1.1, 9, 2601152, has ? 110 : 40);
      light(o.x, o.y + 0.3, o.z + 1, 2.6, CYA, 0.5);
    }
  };
  var drawCat = (o, at) => {
    if (!inView(o.x, o.y - o.z, 30)) return;
    const T = game.time - (o.pet ?? -99), up2 = T > 0.25 && T < 4.6;
    spr(up2 ? at.cat2 : Math.sin(game.time * 2.1) > 0 ? at.cat0 : at.cat1, o.x, o.y, o.z, { sky: 130 });
    view.g.fx(1, o.x, o.y + 0.05, o.z + 0.03, 11, 5, 8, 3, 20, 130, 0, 0, 0, 0, 1, 1.2, 0);
    if (up2 && T < 2.4 && game.frame % 24 === 0)
      addParticle(o.x + 0.1, o.y, o.z + 0.9, 0.12, 0, 0.8, 1.2, 2, 16752820, { gravity: -0.02, glow: 1, floor: 0 });
  };
  var drawBell = (o, at, p) => {
    if (o.fallen) {
      const s = Math.sin(game.time * 31) * o.swing * 1.6;
      spr(at.bellF, o.x + s / 16, o.y + 0.5, o.z, { sky: 255, flags: 0 });
      view.g.fx(1, o.x, o.y + 0.3, o.z + 0.03, 44, 15, 5, 2, 18, 190, 0, 0, 0, 0, 1, 1.2, 0);
    } else {
      const s = Math.sin(game.time * 5.5) * o.swing * 5;
      spr(at.bell, o.x + s / 16, o.y, o.z + 1.35, {
        sky: 120,
        flags: 0,
        a: p.z > o.z - 1 && p.z < o.z + 1 && Math.abs(p.x - o.x) < 1.5 && p.y < o.y + 0.2 && p.y > o.y - 3.6 ? 96 : 255
      });
      for (let i = 0; i < 2; i++) spr(at.chainv, o.x + s / 32, o.y - 0.05, o.z + 4.3 + i * 2, { sky: 90, flags: 16 });
      view.g.fx(1, o.x, o.y, o.z + 0.03, 20, 13, 5, 2, 18, 170, 0, 0, 0, 0, 1, 1.2, 0);
    }
  };
  var drawFog = (o) => {
    const F3 = game.flags;
    if (!F3.bossDead) {
      view.g.fx(11, o.minX + 1.5, o.y + 0.7, o.z + 1.8, 33, 31, 255, 214, 170, 235, 0, 0, 0, 0, 0, 4, 0.35);
      glowAt(o.minX + 1.5, o.y + 0.8, o.z + 1.2, 34, 16756874, 90);
      light(o.minX + 1.5, o.y + 1, o.z + 1, 5.5, [1, 0.7, 0.5], 0.8);
    }
  };
  var drawGreatlamp = (o, at) => {
    const [x, y, z] = PLACES.greatLamp.fire;
    const lit = o.lit || 0, q = 1 - 0.72 * (o.calm || 0);
    spr(at.brazier, ...PLACES.greatLamp.brazier, { sky: 255 });
    if (lit > 0) {
      light(x, y, z + 1, 26 * lit, AMB, 1.8 * lit * q);
      glowAt(x, y, z + 0.4, 90 * lit, 16755018, 150 * lit * q);
      glowAt(x, y, z + 0.2, 40 * lit, 16773823, 200 * lit * lerp(1, q, 0.5));
      for (let i = 0; i < 3 * lit; i++)
        addParticle(
          x + (hash(game.frame, i) - 0.5) * 2.6,
          y + 0.2,
          z - 0.4,
          0,
          0,
          3 + hash(game.frame, i, 2) * 4,
          0.7,
          3,
          [16761694, 15501874, 16773823][i % 3],
          { gravity: -0.1, glow: 1, floor: 0 }
        );
    }
  };
  var drawBarrels = (at) => {
    for (const b of game.barrels)
      if (!b.dead && inView(b.x, b.y - b.z, 30)) {
        spr(at.barrel, b.x, b.y, b.z + (b.still ? 0 : Math.abs(Math.sin(b.angle)) * 0.08), {
          sky: skyAt(b.x, b.y, b.z),
          flags: Math.floor(b.angle * 0.8) & 1,
          flash: b.fuse ? 160 : 0
        });
        if (b.burn) {
          light(b.x, b.y, b.z + 0.8, 3.4, b.mine ? AMB : MAG, 0.8);
          glowAt(b.x, b.y, b.z + 0.7, 15, b.mine ? 15501874 : 16730750, 100);
        }
      }
  };
  var drawItems = (at) => {
    for (const i of game.items)
      if (!i.got && !isInMist(i.x, i.y, i.z) && i.kind !== "mem" && !(i.after && !game.flags[i.after]) && !(i.kind === "mask" && game.memory) && inView(i.x, i.y - i.z, 40)) {
        if (i.body) spr(at.corpse, i.x - 0.5, i.y + 0.1, i.z, { sky: 200 });
        glint2(i.x, i.y, i.z, i.kind);
      }
  };
  var drawLost = () => {
    if (game.lost && inView(game.lost.x, game.lost.y - game.lost.z, 60)) {
      const l = game.lost, b = Math.sin(game.time * 3) * 0.1;
      glowAt(l.x, l.y, l.z + 0.7 + b, 20, 16755018, 130);
      glowAt(l.x, l.y, l.z + 0.7 + b, 8, 16773823, 220);
      light(l.x, l.y, l.z + 0.8, 4, AMB, 0.9);
      if (game.frame % 5 === 0)
        addParticle(l.x + hash(game.frame, 4) - 0.5, l.y, l.z + 0.2, 0, 0, 1.6, 1, 1, 16761694, {
          gravity: 0,
          glow: 1,
          floor: 0,
          sway: 3
        });
    }
  };
  var DRAW = {
    lamp: drawLamp,
    post: drawPost,
    ladder: drawLadder,
    gate: drawGate,
    lid: drawLid,
    lift: drawLift,
    plank: drawPlank,
    vine: drawVine,
    crackwall: drawCrackwall,
    gear: drawGear,
    wheel: drawWheel,
    lever: drawLever,
    valve: drawValve,
    cat: drawCat,
    bell: drawBell,
    fog: drawFog,
    greatlamp: drawGreatlamp
  };
  var drawObjs = (p) => {
    const at = view.at.map;
    for (const o of game.objects)
      DRAW[o.type]?.(o, at, p);
    drawBarrels(at);
    drawItems(at);
    drawLost();
  };
  var drawGrooves = () => {
    if (!inView(...PLACES.groovesMid, 160)) return;
    for (const k of Object.keys(game.grooves)) {
      const u = game.grooves[k] ?? 0;
      if (u <= 0) continue;
      const P = PLACES.grooves[k];
      let tot = 0;
      for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      let left = tot * smoothstep(0, 1, u), acc2 = 0;
      for (let i = 1; i < P.length && left > 0; i++) {
        const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay), m = Math.min(l, left), ux = (bx - ax) / l, uy = (by - ay) / l;
        for (let t = 0; t < m; t += 0.125) {
          const w = 0.62 + 0.38 * Math.sin(game.time * 3 - (acc2 + t) * 1.4);
          px(ax + ux * t, ay + uy * t, 0.02, 2, w > 0.9 ? 16769184 : 15501874, 120 + 110 * w, 0.35, 0.8);
        }
        acc2 += l;
        left -= l;
        if (left <= 0 && u < 1) {
          glowAt(ax + ux * m, ay + uy * m, 0.1, 16, 16761694, 200);
          light(ax + ux * m, ay + uy * m, 0.5, 3, AMB, 1);
        }
      }
    }
  };

  // src/view/scene/foes.ts
  var look = (cell, o = {}) => ({
    cell,
    hz: 1.45,
    light: 3.1,
    glow: 13,
    bar: [0.8, 18],
    ...o
  });
  var LOOK = {
    soldier: look([58, 60, 29, 45]),
    shield: look([58, 60, 29, 45]),
    archer: look([58, 64, 29, 48], { hz: 1.8 }),
    thrower: look([56, 60, 28, 45], { hz: 1.25 }),
    watch: look([88, 88, 44, 65], { bar: [1, 30] }),
    moth: look([30, 28, 15, 15], { hz: 0, light: 1.8, glow: 9 }),
    angler: look([80, 64, 40, 45]),
    golem: look([104, 100, 52, 79], { light: 5, glow: 22 }),
    boss: look([236, 210, 118, 168])
  };
  var RIM = half(5261958);
  var bossLights = (f, x, y, z) => {
    if (f.lampStun) {
      const q = 1 - clamp01(f.stateTime / f.stunLength);
      view.g.fx(
        2,
        x,
        y,
        z + 0.05,
        46,
        46,
        255,
        196,
        96,
        220,
        -Math.PI / 2 + TAU * q,
        TAU * q - 0.01,
        0,
        0.9,
        1,
        1.5,
        0.4
      );
    }
    const k = f.belly;
    light(x + Math.cos(f.dir) * 0.3, y + 0.5, z + 1.4, 5.5 + k * 1.4, AMB, 0.75 * k * (1 - clamp01(f.deadTime / 2 || 0)));
    glowAt(x + Math.cos(f.dir) * 0.3, y + 0.4, z + f.bodyHeight - 0.3, 26, 15501874, 60 * k);
    const h = f.neck[8];
    if (f.beak > 0.3) light(h.x, h.y, h.z, 4, AMB, f.beak * 0.8);
    view.g.fx(1, x, y, PLACES.greatLamp.z + 0.03, 34, 20, 10, 4, 24, f.jumpHeight > 1 ? 150 : 170, 0, 0, 0, 0, 1, 1.2, 0);
  };
  var foeLantern = (f, x, y, z) => {
    const look2 = LOOK[f.type], hz = z + (f.type === "golem" ? 2.4 * (f.rise || 0.4) + 0.3 : look2.hz);
    if (f.type === "golem" && f.fake) {
      light(x, y + 0.3, z + 1.9, 9.5, AMB, 1.2 + Math.sin(game.time * 7) * 0.06);
      glowAt(x, y, z + 1.5, 36, 15501874, 88);
      glowAt(x, y + 0.1, z + 1.5, 15, 16769696, 80);
      if (f.eye) {
        light(x, y + 0.4, z + 1.6, 6, MAG, 2.4);
        for (const e of [-0.2, 0.2]) {
          glowAt(x + e, y + 0.3, z + 1.62, 9, 16722542, 240, -1, 20);
          px(x + e, y + 0.3, z + 1.62, 3, 16777215, 255, 0.6, 21);
        }
      }
    } else if (f.lit > 0.2) {
      const w = f.lit > 1.5 ? 1.7 : f.lit;
      light(x, y + 0.15, hz, look2.light, MAG, w * (f.fly ? 0.4 : 0.62));
      glowAt(x, y, hz, look2.glow, f.lit > 1.5 ? 16777215 : 16722542, f.lit > 1.5 ? 130 : 54);
    }
    if (f.type === "angler" && !f.alert) light(x + Math.cos(f.dir) * 1.2, y + Math.sin(f.dir) * 1.2, z + 1, 2, AMB, 0.4);
    return hz;
  };
  var foeBehindWall = (f, x, y, z, hz) => {
    const o = own(f);
    if (!f.fly && f.type !== "boss" && f.lit > 0.2 && Math.abs(z - game.player.z) < 7 && Math.hypot(x - game.player.x, y - game.player.y) < 8) {
      if ((o.occT = (o.occT ?? f.seed * 0.12) - view.dt) < 0) {
        o.occT = 0.12;
        o.occ = occluded(f);
      }
      if (o.occ) {
        const b = clamp(1700 - (y + hz) * 16, 0, 640);
        view.g.fx(1, x, y, hz, 11, 11, 255, 42, 110, 170, 0, 0, 0, 0, -1, b, 1);
        px(x - 0.09, y, hz, 2, 16761044, 235, 0.6, b);
        px(x + 0.11, y, hz, 2, 16761044, 235, 0.6, b);
      }
    } else o.occ = false;
  };
  var footLook = (f) => {
    let at = 0;
    if (f.state === "camp") at = 0.82;
    else if (f.state === "drop") at = 0.2;
    else if (f.blow) {
      if (f.state === "wind") at = clamp01(f.stateTime / f.windupTime);
      else if (f.state === "hit") at = clamp01(f.stateTime / f.blow.active);
      else if (f.state === "rec") at = clamp01(f.stateTime / f.blow.recovery);
    }
    return {
      dir: f.dir,
      ph: f.stridePhase,
      mv: f.moveAmount,
      lit: f.flash > 0.05 && f.type !== "golem" ? 2 : f.lit,
      phase: f.state === "camp" ? "wind" : f.state === "drop" ? "hit" : f.state === "wind" || f.state === "hit" || f.state === "rec" ? f.state : null,
      at,
      k: f.blow ? f.blow.index : 0,
      stun: ["stun", "broken", "stag"].includes(f.state) ? 1 : 0,
      time: game.time,
      seed: f.seed,
      rise: f.rise,
      fake: f.fake,
      hide: f.hide,
      cape: [clamp(-f.velocityX * 0.5, -3, 3), 0]
    };
  };
  var drawFoe = (f, al) => {
    if (f.hidden) return;
    const c = LOOK[f.type].cell;
    const o = own(f), [x, y, z] = between(f, al);
    if (f.type === "boss" ? game.region || x * 16 < view.x0 - 124 || x * 16 > view.x0 + view.vw + 124 || (y - z) * 16 < view.y0 - 50 || (y - z) * 16 > view.y0 + view.vh + 172 : !inView(x, y - z, 90) || !drawn(x, y, z))
      return;
    if (f.state === "bait") {
      glint2(x + Math.sin(game.time * 1.6 + f.seed * 9) * 0.12, y, z, "spark", 1);
      view.g.fx(8, x, y + 0.05, z + 0.12, 15, 7, 58, 64, 98, 200, f.seed * 9, 0, 0.85, 0.55, -1, 1, 0);
      return;
    }
    const cl = view.stage.cell(...c);
    if (!cl) return;
    const shv = game.stop > 0 && f.flash > 0 ? (game.frame & 1 ? 1.5 : -1.5) / 16 : 0;
    if (f.type === "boss") PUP.boss(view.stage.p, f.pose());
    else {
      const s = footLook(f);
      if (f.kick > 0) {
        s.phase = "hit";
        s.at = 1 - f.kick / 0.4;
      }
      PUP[f.type](view.stage.p, s);
    }
    view.stage.outline(OUT, (o.sk ?? 255) < 110 && f.type !== "boss" ? RIM : 0);
    let a = 255, sx = 1, sy = 1;
    if (f.squashTime > 0 && f.type !== "boss") {
      const q = f.squashTime / 0.12, w = f.mass > 5 ? 0.3 : 1;
      sx = 1 + 0.22 * q * w;
      sy = 1 - 0.16 * q * w;
    }
    if (f.dead) {
      const u = clamp01(f.deadTime / (f.type === "boss" ? 2.4 : 0.5));
      a = 255 * (1 - u);
      sy = 1 - 0.45 * u;
      sx = 1 + 0.22 * u;
    }
    const sk = o.sk = o.skT === game.frame >> 4 ? o.sk : skyAt(x, y, z);
    o.skT = game.frame >> 4;
    view.dyn.push({
      x: x + shv,
      y,
      z,
      u: cl.u,
      v: cl.v,
      w: cl.w,
      h: cl.h,
      ox: cl.ox * sx,
      oy: cl.oy * sy,
      sx,
      sy,
      a,
      flash: f.flash > 0.04 ? 210 : 0,
      sky: sk,
      flags: 32 | (z - game.player.z < 1.6 && !(f.type === "boss" && view.overBird) ? 8 : 0) | (f.flash > 0.03 ? 4 : 0)
    });
    if (!f.fly && !f.air && f.type !== "boss")
      view.g.fx(1, x, y + 0.06, z + 0.03, f.radius * 26, f.radius * 15, 10, 4, 24, 120, 0, 0, 0, 0, 1, 1.2, 0);
    else if (f.type !== "moth") {
      const g = groundAt(x, y, z, 0.2);
      if (g > -30) view.g.fx(1, x, y, g + 0.03, f.radius * 24, f.radius * 14, 10, 4, 24, 150, 0, 0, 0, 0, 1, 1.2, 0);
    }
    if (isBoss(f)) {
      bossLights(f, x, y, z);
      return;
    }
    if (f.dead) return;
    const hz = foeLantern(f, x, y, z);
    foeBehindWall(f, x, y, z, hz);
    if (f.staggerImmunity > 0 && !f.fly)
      view.g.fx(3, x, y, z + 0.04, 18, 18, 255, 90, 150, 120, 11, 1.2, 6, game.time * 0.7, 1, 1.4, 0.4);
    const [above, width2] = LOOK[f.type].bar;
    if (f.type === "golem") {
      if (f.alert && f.state !== "rising") bar(x, y, z + 3.6, f.health / f.maxHealth, 40);
    } else if (f.healthBarTime > 0 && f.health < f.maxHealth)
      bar(x, y, z + f.height + above, f.health / f.maxHealth, width2);
  };
  var bar = (x, y, z, k, w) => {
    view.bars.push({ x, y, z, k: Math.max(0, k), w });
  };

  // src/view/scene/memories.ts
  var step2 = (L2, t, d) => {
    let v = d, was2 = d, t0 = -9;
    if (L2)
      for (const [q, x] of L2) {
        if (t < q) break;
        was2 = t0 < -8 ? x : v;
        v = x;
        t0 = q;
      }
    return [v, was2, t - t0];
  };
  var num = (L2, t, d) => {
    if (L2 === void 0) return d;
    if (typeof L2 === "number") return L2;
    if (t <= L2[0][0]) return L2[0][1];
    for (let i = 1; i < L2.length; i++)
      if (t < L2[i][0]) return lerp(L2[i - 1][1], L2[i][1], (t - L2[i - 1][0]) / (L2[i][0] - L2[i - 1][0]));
    return L2[L2.length - 1][1];
  };
  var where = (P, t) => {
    let s = 0;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], D = Math.hypot(b[1] - a[1], b[2] - a[2]);
      if (t < b[0]) {
        const u = clamp01((t - a[0]) / (b[0] - a[0]));
        return {
          x: lerp(a[1], b[1], u),
          y: lerp(a[2], b[2], u),
          z: lerp(a[3] || 0, b[3] || 0, u),
          v: t > a[0] ? D / (b[0] - a[0]) : 0,
          s: s + D * u,
          d: Math.atan2(b[2] - a[2], b[1] - a[1])
        };
      }
      s += D;
    }
    const q = P[P.length - 1], w = P.length > 1 ? P[P.length - 2] : null;
    return { x: q[1], y: q[2], z: q[3] || 0, v: 0, s, d: w ? Math.atan2(q[2] - w[2], q[1] - w[1]) : null };
  };
  var memPose = (o, t, time, seed) => {
    const w = where(o.path, t), mv = o.stepRate === 0 ? 0 : clamp01((w.v - 0.12) * 1.6), [dg] = step2(o.facing, t, void 0);
    const dir = o.face !== void 0 ? o.face : mv > 0.2 || dg === void 0 ? w.d ?? Math.PI / 2 : dg;
    const [a, from, at] = step2(o.stance, t, o.kind === "bird" ? "idle" : "stand"), [hold] = step2(o.held, t, null), g = o.scale ?? 1;
    return {
      x: w.x,
      y: w.y,
      z: w.z,
      s: {
        k: o.kind,
        dir,
        pose: a,
        from,
        pk: smoothstep(0, 0.26, at),
        ph: w.s * (o.kind === "bird" ? 3.4 / g : o.kind === "girl" ? 5.4 : 3.6),
        mv,
        hold,
        lamp: num(o.lamp, t, 1),
        lit: num(o.lit, t, 1),
        cap: num(o.cap, t, 0),
        tip: num(o.tip, t, void 0),
        g,
        fire: num(o.fire, t, 0),
        gk: num(o.gulp, t, 1),
        py: o.peckHeight || 0,
        n: step2(o.amount, t, 0)[0],
        shake: num(o.shake, t, 0),
        a: num(o.angle, t, 0),
        wind: num(o.wind, t, 0),
        hue: o.bad && t > o.bad ? "bad" : null,
        time,
        seed,
        real: o.real
      }
    };
  };
  var CELL = {
    folk: [46, 48, 23, 40],
    nest: [16, 10, 8, 8],
    egg: [12, 10, 6, 8],
    shell: [14, 8, 7, 6],
    floorlamp: [12, 14, 6, 12],
    post: [12, 32, 6, 29],
    bowl: [48, 46, 24, 42],
    crank: [28, 30, 14, 26],
    vat: [22, 26, 11, 23],
    boat: [50, 24, 22, 21],
    flame: [24, 30, 12, 27]
  };
  var memKind = (o) => o.kind === "bird" ? "mbird" : isFolk(o.kind) ? "folk" : "mthing";
  var memCell = (o) => {
    if (o.kind === "bird") {
      const g = o.scale ?? 1;
      return [Math.ceil(44 * g + 26), Math.ceil(30 * g + 14), Math.ceil(22 * g + 13), Math.ceil(25 * g + 9)];
    }
    return CELL[isFolk(o.kind) ? "folk" : o.kind];
  };
  var scene = (m, O, t, k, br, still) => {
    m.actors.forEach((o, i) => {
      let f = (o.appearAt === void 0 ? 1 : clamp01((t - o.appearAt) * 3.2)) * (o.leaveAt === void 0 ? 1 : clamp01((o.leaveAt - t) * 3.2)) * k;
      if (f < 0.02) return;
      const q = memPose(o, t, game.time, i * 0.37), x = O.x + q.x, y = O.y + q.y, z = O.z + q.z;
      const c = view.stage.cell(...memCell(o));
      if (!c) return;
      const bird = o.kind === "bird", L2 = q.s;
      PUP[memKind(o)](view.stage.p, L2);
      if (o.real) view.stage.outline(OUT);
      view.dyn.push({
        x,
        y,
        z,
        u: c.u,
        v: c.v,
        w: c.w,
        h: c.h,
        ox: c.ox,
        oy: c.oy,
        r: 128 * br,
        g: 128 * br,
        b: 128 * br,
        a: 255 * f,
        sky: 255,
        flags: 8 | 16
      });
      if (!o.real)
        view.g.fx(
          1,
          x,
          y + 0.1,
          z + (bird ? 0.9 * L2.g : 0.6),
          bird ? 26 * L2.g : 15,
          bird ? 24 * L2.g : 17,
          255,
          150,
          60,
          34 * f * br,
          0,
          0,
          0,
          0,
          -1,
          2,
          1
        );
      f *= still ? 0.42 : 1;
      if (L2.cap > 0.5 && L2.lit > 0.1) light(x, y + 0.2, z + 1.3, L2.hue ? 3 : 3.4, L2.hue ? MAG : AMB, 0.6 * f * L2.lit);
      else if (L2.hold === "lamp" || L2.hold === "lamps" || L2.hold === "big")
        light(x, y + 0.3, z + 0.8, L2.hold === "big" ? 3.4 : 4.6, AMB, (L2.hold === "big" ? 0.55 : 0.95) * f * L2.lamp);
      else if (o.kind === "post") light(x, y + 0.3, z + 1.4, 4, AMB, 0.85 * f * L2.lamp);
      else if (o.kind === "floorlamp") light(x, y + 0.3, z + 0.5, 3.6, AMB, 0.9 * f * L2.lamp);
      else if (o.kind === "bowl" || o.kind === "flame") light(x, y + 0.4, z + 1.2, 7.5, AMB, 1.5 * f * L2.lamp);
      else if (bird && L2.fire > 0.05) light(x, y + 0.3, z + 0.9 * L2.g, 3 + 3 * L2.g, AMB, 1.2 * f * L2.fire);
      if (memKind(o) === "folk" && !o.real) light(x, y + 0.3, z + 0.7, 1.9, AMB, 0.38 * f);
      if (!still && !o.real && game.frame % 5 === i % 5 && memKind(o) !== "mthing")
        addParticle(
          x + (hash(game.frame, i) - 0.5) * 0.5,
          y,
          z + hash(game.frame, i, 2) * 1.1,
          0,
          0,
          0.7 + hash(game.frame, i, 3) * 0.6,
          0.8,
          1,
          hash(game.frame, i, 4) < 0.5 ? 16761694 : 15501874,
          { gravity: -0.02, glow: 1, floor: 0, sway: 2 }
        );
    });
  };
  var drawMemories = (dt) => {
    const p = game.player;
    for (const i of game.items) {
      if (i.kind !== "mem" || i.got || i.after && !game.flags[i.after]) continue;
      const m = memOf(i.id);
      if (!m || Math.abs(i.x * 16 - view.x0 - view.vw / 2) > view.vw / 2 + 90 || Math.abs((i.y - i.z) * 16 - view.y0 - view.vh / 2) > view.vh / 2 + 90 || !drawn(i.x, i.y, i.z) || isInMist(i.x, i.y, i.z))
        continue;
      const d = Math.hypot(i.x - p.x, i.y - p.y), near2 = clamp01(1.6 - d / 5);
      const o = own(i);
      o.k = damp(o.k ?? 0, 1, 2, dt);
      const n = Math.sin(game.time * 1.9 + i.x) * 0.06 + (hash(game.frame >> 2, i.x | 0) < 0.05 ? -0.22 : 0);
      scene(m, i, 0, o.k, 0.5 + 0.22 * near2 + n, 1);
      view.g.fx(
        3,
        i.x,
        i.y + 0.1,
        i.z + 0.04,
        17,
        17,
        255,
        178,
        92,
        80,
        9 + Math.sin(game.time * 1.7) * 1.4,
        1.1,
        0,
        0,
        1,
        1.3,
        0.7
      );
      if (game.frame % 9 === 0)
        addParticle(
          i.x + (hash(game.frame, 1) - 0.5) * 1.6,
          i.y + (hash(game.frame, 2) - 0.5) * 0.7,
          i.z + 0.1,
          0,
          0,
          0.9,
          1.3,
          1,
          hash(game.frame, 3) < 0.5 ? 16761694 : 15501874,
          { gravity: -0.02, glow: 1, floor: 0, sway: 2 }
        );
    }
    const M2 = game.memory;
    if (M2) {
      const m = M2.scene, t = M2.time, k = clamp01(0.72 + t) * clamp01((M2.end - t) * 1.4);
      scene(m, M2.place, Math.min(t, m.length), k, lerp(0.7, 1, clamp01(t * 1.4)), 0);
      if (m.wind && t < m.wind)
        for (let i = 0; i < 2; i++)
          addParticle(
            M2.place.x - 6 + hash(game.frame, i) * 3,
            M2.place.y - 2.4 + hash(game.frame, i, 2) * 4.4,
            M2.place.z + hash(game.frame, i, 3) * 2.6,
            15,
            0.4,
            0.2,
            0.5,
            1,
            10137824,
            { gravity: 0, glow: 0, drag: 0.2, floor: 0 }
          );
      if (t > M2.end - 1 && game.frame % 2 === 0)
        for (const o of m.actors) {
          if (memKind(o) === "mthing" || o.real || o.leaveAt !== void 0 && o.leaveAt < m.length) continue;
          const w = where(o.path, m.length);
          addParticle(
            M2.place.x + w.x + (hash(game.frame, 7) - 0.5) * 0.7,
            M2.place.y + w.y,
            M2.place.z + w.z + hash(game.frame, 8) * 1.3,
            0,
            0,
            2.2,
            0.9,
            1,
            hash(game.frame, 9) < 0.5 ? 16769184 : 15501874,
            { gravity: -0.05, glow: 1, floor: 0, sway: 3 }
          );
        }
    }
    if (M2 && M2.scene === EPILOGUE) {
      const t = M2.time, u = clamp01(t / 4.2), x = M2.place.x + 0.1, y = M2.place.y + lerp(9.2, 2.5, smoothstep(0, 1, u)), a = t < 4.1 ? view.at.map["cat" + ((t * 7 | 0) & 1)] : view.at.map[t > 6.5 ? "cat2" : "cat0"];
      view.g.sprite({
        x,
        y,
        z: M2.place.z + (t < 4.1 ? Math.abs(Math.sin(t * 11)) * 0.06 : 0),
        u: a.u,
        v: a.v,
        w: a.w,
        h: a.h,
        ox: -a.ax,
        oy: -a.ay,
        flags: 0,
        sky: 255
      });
      view.g.fx(1, x, y + 0.05, M2.place.z + 0.03, 9, 4, 8, 3, 20, 110, 0, 0, 0, 0, 1, 1.2, 0);
      if (t > 5.2 && t < 10.4) light(M2.place.x + 1.4, M2.place.y + 1.2, M2.place.z + 1, 3.4, AMB, 0.7);
    }
    view.memK = damp(view.memK, M2 && M2.time < M2.end - 0.7 ? num(M2.scene.dark, M2.time, 0.8) : 0, 2.6, dt);
  };
  var darkenForMemory = (E3, k) => {
    const c = ([r, g, b], q) => [r * (1 - q * k), g * (1 - q * k), b * (1 - q * k)];
    return {
      ...E3,
      sunI: E3.sunI * (1 - 0.74 * k),
      amb: c(E3.amb, 0.48),
      ambLo: c(E3.ambLo, 0.4),
      fog: c(E3.fog, 0.5),
      bg0: c(E3.bg0, 0.55),
      bg1: c(E3.bg1, 0.55),
      vig: lerp(E3.vig, 0.7, k),
      bloom: lerp(E3.bloom, 1, k)
    };
  };

  // src/view/scene/background.ts
  var memories = (dt) => {
    const p = game.player;
    for (const e of view.mems) {
      const q = e.p;
      if (!inView(q.x, q.y - q.z, 60) || !drawn(q.x, q.y, q.z)) {
        e.mk = e.on = 0;
        continue;
      }
      const d = Math.hypot(q.x - p.x, q.y - p.y), near2 = !p.dead && Math.abs(q.z - p.z) < 2.5 && d < (e.on ? 3.4 : 2.7) && !game.foes.some((f) => f.state === "bait" && !f.dead && Math.hypot(f.x - q.x, f.y - q.y) < 2.4), stay = p.has.mirror && inBox(q, PLACES.mirrorRoom);
      if (near2 && !e.on && !(e.mk > 0.35)) game.sfx("memo", q.x, q.y, q.z, view.memN++);
      e.on = near2 ? 1 : 0;
      e.mk = damp(e.mk, near2 || stay ? 1 : 0, near2 || stay ? 7 : 0.9, dt);
      if (e.mk > 0.02) {
        const k = e.mk * (0.94 + Math.sin(game.time * 8 + q.x * 5) * 0.04 + Math.sin(game.time * 13 + q.y * 3) * 0.03);
        light(q.x, q.y + 0.3, q.z + 1.1, 3.6, AMB, 0.9 * k);
        glowAt(q.x, q.y + 0.1, q.z + 1.1, 15, 16756816, 120 * k);
      }
    }
  };
  var drift = (p, z, n, dt) => {
    const kind = z === "plaza" || z === "town" || z === "aqua" ? "petal" : z === "canyon" || z === "cave" ? "spore" : z === "works" || z === "cist" ? "mist" : z === "roof" ? "ember" : "dust";
    const want = kind === "mist" ? 14 : 22;
    while (n.length < want)
      n.push({
        x: view.x0 / 16 + hash(n.length, game.frame) * view.vw / 16,
        s: view.y0 / 16 + hash(n.length, game.frame, 2) * view.vh / 16,
        t: hash(n.length, 3) * 9,
        k: kind,
        l: 4 + hash(n.length, 5) * 5,
        h: hash(n.length, 7)
      });
    for (let i = n.length - 1; i >= 0; i--) {
      const a = n[i];
      a.t += dt;
      a.l -= dt;
      const c = a.k;
      if (c === "petal") {
        a.x += (1.1 + Math.sin(a.t * 1.3 + a.h * 9) * 0.7) * dt;
        a.s += (0.55 + Math.cos(a.t * 1.7) * 0.4) * dt;
      } else if (c === "ember") {
        a.x += (0.8 + Math.sin(a.t * 2)) * dt;
        a.s -= 1.1 * dt;
      } else {
        a.x += Math.sin(a.t * 0.6 + a.h * 9) * 0.3 * dt;
        a.s -= 0.16 * dt;
      }
      if (a.l < 0 || !inView(a.x, a.s, 20)) {
        n.splice(i, 1);
        continue;
      }
      const f = clamp01(a.l) * clamp01(a.t * 1.5);
      const zz = p.z + 1.4 + 4;
      const y = a.s + zz;
      if (c === "petal") {
        const w = Math.floor(a.t * 5 + a.h * 9) & 3, k = a.h < 0.4 ? 16167084 : a.h < 0.75 ? 14711434 : 12867706;
        px(a.x, y, zz, 1, k, 235 * f, 0, 30);
        if (w) px(a.x + (w > 1 ? 0.0625 : 0), y, zz + (w < 3 ? 0.0625 : 0), 1, k, 235 * f, 0, 30);
      } else if (c === "ember") px(a.x, y, zz, 1, 16757338, 255 * f, 0.7, 30);
      else if (c === "spore") {
        px(a.x, y, zz, 1, 11123455, 200 * f, 0.8, 30);
        glowAt(a.x, y, zz, 4, 8361192, 70 * f, -1, 30);
      } else if (c === "mist")
        view.g.fx(1, a.x, y, zz, 90 + a.h * 60, 20 + a.h * 12, 120, 170, 200, 34 * f, 0, 0, 0, 0, -1, 30, 0.3);
      else px(a.x, y, zz, 1, 14274002, 110 * f, 0.5, 30);
    }
  };
  var birds = (p, dt) => {
    for (const b of view.birds) {
      if (!inView(b.x, b.y - b.z, 60) && !b.fly) continue;
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (!b.fly && d < 3.1 && Math.abs(p.z - b.z) < 2 && Math.hypot(p.velocityX, p.velocityY) > 1.2) {
        b.fly = 0.01;
        b.dir = Math.atan2(b.y - p.y, b.x - p.x) + (hash(b.i, 3) - 0.5);
        game.sfx("bird", b.x, b.y, b.z);
      }
      if (b.fly) {
        b.fly += dt;
        const v = 6;
        b.x += Math.cos(b.dir) * v * dt;
        b.y += Math.sin(b.dir) * v * dt * 0.6;
        b.z += 4.5 * dt;
        if (b.fly > 5) {
          b.fly = 0;
          b.away = 1;
        }
      }
      if (b.away) {
        if (d > 24 || !inView(b.hx, b.hy - b.hz, 40)) {
          b.x = b.hx;
          b.y = b.hy;
          b.z = b.hz;
          b.away = 0;
        }
        continue;
      }
      const c = view.stage.cell(14, 14, 7, 11);
      if (!c) continue;
      PUP.bird(view.stage.p, {
        time: game.time,
        seed: b.i,
        dir: b.dir,
        fly: b.fly,
        peck: Math.sin(game.time * 3 + b.i * 2) > 0.7
      });
      view.dyn.push({ x: b.x, y: b.y, z: b.z, u: c.u, v: c.v, w: c.w, h: c.h, ox: c.ox, oy: c.oy, sky: 255, flags: 0 });
    }
  };
  var ambient = (dt) => {
    const p = game.player, z = game.zone, n = view.amb;
    drift(p, z, n, dt);
    const sm = game.level.smoke;
    if (sm && !game.region && game.frame % 11 === 0 && inView(sm[0], sm[1] - sm[2], 60))
      addParticle(
        sm[0] + hash(game.frame, 5) * 0.3,
        sm[1],
        sm[2],
        0.2 + hash(game.frame, 6) * 0.2,
        0,
        1 + hash(game.frame, 7) * 0.4,
        2.8,
        2 + (hash(game.frame, 8) > 0.6 ? 1 : 0),
        8221848,
        { gravity: -0.015, floor: 0, sway: 1.4 }
      );
    for (const m of view.ambient) {
      const t = game.time * 1.6 + m.i * 2, x = m.x + Math.cos(t) * 0.9 + Math.sin(t * 2.3) * 0.3, y = m.y + Math.sin(t * 1.2) * 0.8, z2 = m.z + Math.sin(t * 1.9) * 0.35;
      if (!inView(x, y - z2, 10)) continue;
      const w = Math.sin(game.time * 30 + m.i) > 0 ? 2 : 1;
      px(x - 0.06, y, z2, w, 14474484, 230, 0, 8);
      px(x + 0.08, y, z2 + (w > 1 ? 0.06 : 0), w, 10725068, 230, 0, 8);
    }
    birds(p, dt);
  };
  var fallingWater = () => {
    const pool = PLACES.pool;
    if (game.gush > 0.02) {
      const q = game.gush;
      view.g.fx(9, ...pool.sheet, 24, 17, 120, 205, 215, 235 * q, 3, 0, 0, 0, 0, 1, 0.1);
      for (const dx of [-1, 0, 1])
        view.g.fx(
          8,
          pool.foam[0] + dx,
          pool.foam[1],
          pool.foam[2],
          15,
          9,
          205,
          238,
          240,
          235 * q,
          game.time * 0.8 + dx,
          game.time * 0.3,
          1,
          0.36,
          -1,
          12,
          0.12
        );
    }
    for (const f of game.level.falls) {
      const q = f.gone ? game.fallFlow ?? 1 : 1;
      const on = (game.region ? game.region.name === (f.region || "fallcave") || f.gone && game.flags.fallLook : !f.region) ? 1 : 0;
      const o = own(f);
      o.v = view.jumped ? on : damp(o.v ?? on, on, on ? 5 : 16, view.dt);
      if (q < 0.02 || o.v < 0.03)
        continue;
      if (f.flag && !game.water.filled[3]) continue;
      const S3 = f.y, z0 = game.region && !f.region && game.region.name === "fallcave" ? Math.min(f.topZ, -6.05) : f.topZ;
      if (z0 < f.bottomZ + 0.5 || !inView(f.x, S3 - (z0 + f.bottomZ) / 2, 200))
        continue;
      const h = z0 - f.bottomZ;
      view.g.fx(
        9,
        f.x,
        S3,
        (z0 + f.bottomZ) / 2,
        f.width * 8 * (0.25 + 0.75 * q),
        h * 8,
        90,
        190,
        205,
        220 * Math.min(1, q * 1.6) * o.v,
        f.x,
        0,
        0,
        0,
        0,
        1,
        0.1
      );
      if (o.v > 0.5 && game.frame % 2 === 0)
        addParticle(
          f.x + (hash(game.frame, 1) - 0.5) * f.width,
          S3 + 0.3,
          f.bottomZ + 0.1,
          (hash(game.frame, 2) - 0.5) * 2.4,
          hash(game.frame, 3) * 1.6,
          1.6 + hash(game.frame, 4) * 2,
          0.5,
          2,
          14677748,
          { gravity: 0.5, floor: 0 }
        );
      view.g.fx(
        8,
        f.x,
        S3 + 0.4,
        f.bottomZ + 0.4,
        f.width * 13 * q,
        12,
        190,
        230,
        235,
        255 * q * o.v,
        game.time * 0.7,
        game.time * 0.2,
        1,
        0.28,
        -1,
        12,
        0.15
      );
    }
  };
  var NONE = [];
  var PS = { x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, h: 0, ox: 0, oy: 0, flags: 0, sway: 0, sky: 0 };
  var drawProps = (g, lx, ly, lz) => {
    let pocc = Math.abs(lx - game.level.lamp.x) < 0.8 && ly < 66 && ly > 63.6 && lz < 1 ? 1 : 0;
    const psx = lx * 16, psy = (ly - lz) * 16 - 11;
    for (let by = Math.max(0, view.y0 - 110 + 512 >> 7), b1 = view.y0 + view.vh + 110 + 512 >> 7; by <= b1; by++)
      for (let bx = Math.max(0, view.x0 - 110 >> 7), b2 = Math.min(31, view.x0 + view.vw + 110 >> 7); bx <= b2; bx++)
        for (const e of view.blocks[bx + 32 * by] || NONE) {
          const q = e.p;
          if (q.dead || !inView(q.x, q.y - q.z, 110)) continue;
          const a = e.mk > 0.3 ? view.at.map.toro_on : e.a;
          if (a.h > 34 && a.w > 20 && !q.down && q.y + q.z > ly + lz + 0.2) {
            const x0 = q.x * 16 - a.ax, y0 = (q.y - q.z) * 16 - a.ay;
            if (psx > x0 + 3 && psx < x0 + a.w - 3 && psy > y0 - 2 && psy < y0 + a.h - 6 && drawn(q.x, q.y, q.z))
              pocc = 1;
          }
          const o = PS;
          o.x = q.x;
          o.y = q.y;
          o.z = q.z;
          o.u = a.u;
          o.v = a.v;
          o.w = a.w;
          o.h = a.h;
          o.ox = -a.ax;
          o.oy = q.down ? 0 : -a.ay;
          o.flags = (q.flip ? 1 : 0) | (q.noShadow || q.rail ? 16 : 0);
          o.sway = Math.round((a.sway || 0) * 255);
          o.sky = e.sk;
          if (q.shakenAt !== void 0 && q.shakenAt > game.time - 1.2) {
            const t = game.time - q.shakenAt, k = (q.shakeStrength || 1) * Math.exp(-4.5 * t) * Math.cos(21 * t);
            o.sx = 1 + 0.2 * k;
            o.sy = 1 - 0.26 * k;
            o.ox *= o.sx;
            o.oy *= o.sy;
            g.sprite(o);
            o.sx = o.sy = 1;
          } else g.sprite(o);
        }
    return pocc;
  };
  var nearBank = (p, g, vw, vh, dt) => {
    {
      const mouth = PLACES.graveMouth;
      const want = game.zone === "canyon" && !game.dead && !(p.y > mouth.clear.y && Math.abs(p.x - mouth.x) < mouth.clear.half) ? 1 : 0;
      view.near = view.jumped ? want : damp(view.near, want, 2.4, dt);
      const bot = view.y0 + vh, top = Math.max(bot - 92, PLACES.nearBank * 16) + (1 - view.near) * 130;
      if (view.near > 0.03 && top < bot - 6) {
        const q = view.x0 * 0.4, z = -10;
        for (let i = Math.floor(q / 250) - 1; i < (q + vw) / 250 + 1; i++) {
          const a = view.at.map[hash(i, 31) < 0.55 ? "fg1" : "fg2"], X = view.x0 + i * 250 + hash(i, 32) * 60 - q, S3 = top + hash(i, 33) * 26, x = clamp(X / 16, 1, game.level.width - 2);
          g.sprite({
            x,
            y: S3 / 16 + z,
            z,
            u: a.u,
            v: a.v,
            w: a.w,
            h: a.h,
            ox: X - x * 16,
            oy: 0,
            flags: 16 | 8,
            sway: Math.round((a.sway || 0) * 255),
            sky: 150
          });
        }
      }
    }
  };
  var drawHeads = () => {
    for (const h of game.heads) {
      if (!inView(h.x, h.y - h.z, 20)) continue;
      const lit = h.age < 1.2 ? 1 - h.age / 1.2 : 0, c = view.stage.cell(22, 22, 11, 11);
      if (!c) break;
      PUP.head(view.stage.p, { k: h.foeType, a: h.angle, lit: h.age < 0.5 ? 1 : lit * 0.8 });
      view.stage.outline(OUT);
      view.dyn.push({
        x: h.x,
        y: h.y,
        z: h.z + 0.3,
        u: c.u,
        v: c.v,
        w: c.w,
        h: c.h,
        ox: c.ox,
        oy: c.oy,
        a: h.age > 7.5 ? 255 * (1 - (h.age - 7.5) / 1.5) : 255,
        sky: skyAt(h.x, h.y, h.z),
        flags: 0
      });
      if (lit > 0) light(h.x, h.y, h.z + 0.4, 2.6, MAG, 0.7 * lit);
    }
  };
  var drawFlags = (lx, ly, lz, dt) => {
    for (const f of game.level.flagPoles || []) {
      if (!inView(f.x, f.y - f.z - 1.5, 50)) continue;
      const t = game.time * 0.62, v = Math.sin(f.x * 0.33 - t * 3.1) * 0.5 + Math.sin(f.x * 0.13 - t * 1.7 + f.y * 0.1) * 0.5, g = smoothstep(-0.1, 0.9, v) * (game.wind ?? 0.6) * 1.5;
      const o = own(f);
      o.a = (o.a ?? f.seed * 9) + dt * (3.4 + g * 2.4);
      spr(
        view.at.map["flag" + f.kind + Math.min(3, Math.round(g * 3.3)) + "_" + (Math.floor(o.a / TAU * 12) % 12 + 12) % 12],
        f.x,
        f.y,
        f.z,
        {
          sky: o.sk ??= skyAt(f.x, f.y, f.z),
          a: f.y > ly && Math.abs(lx - f.x - 0.4) < 1.5 && ly - lz - (f.y - f.z) > -4.4 && ly - lz < f.y - f.z && Math.abs(f.z - lz) < 1.5 ? 80 : 255
        }
      );
    }
  };

  // src/view/scene/player.ts
  var playerShadow = (p, x, y, z) => {
    if (p.action !== "climb") {
      const g = p.air || p.float ? groundAt(x, y, z, 0.3) : z;
      if (g > -30) {
        const h = z - g;
        view.g.fx(
          1,
          x,
          y + 0.05,
          g + 0.03,
          10 - Math.min(4, h * 0.5),
          5.6 - Math.min(2, h * 0.3),
          8,
          3,
          20,
          170 - Math.min(70, h * 9),
          0,
          0,
          0,
          0,
          1,
          1.3,
          0
        );
        if (p.air && p.aimed > 0 && p.mushroom)
          view.g.fx(
            3,
            p.mushroom.x,
            p.mushroom.y,
            p.mushroom.z + 2,
            17,
            17,
            140,
            245,
            240,
            170,
            12,
            1.4,
            0,
            0,
            1,
            40,
            0.5
          );
        else if (p.air && h > 1) {
          const loss = fallDamage((p.fallStartZ ?? z) - g, x, y, g), k = loss >= p.health ? [255, 50, 100] : loss > 0 ? [255, 190, 90] : [140, 245, 240];
          view.g.fx(3, x, y, g + 0.04, 15, 15, ...k, 170, 11, 1.3, 0, 0, 1, 1.5, 0.5);
        }
      }
    }
  };
  var playerBreath = (p, x, y, z) => {
    if (p.action === "charge") {
      const q = p.charge, k = clamp(p.stamina / p.maxStamina, 0.02, 1), low2 = k < 0.34 && game.frame >> 3 & 1;
      view.g.fx(
        2,
        x,
        y + 0.04,
        z + 0.05,
        16,
        16,
        low2 ? 255 : k < 0.34 ? 255 : 130,
        low2 ? 230 : k < 0.34 ? 90 : 230,
        low2 ? 230 : k < 0.34 ? 130 : 200,
        235,
        -Math.PI / 2 + TAU * k,
        TAU * k - 0.01,
        0,
        0.78,
        1,
        1.5,
        0.15
      );
      view.g.fx(
        3,
        x,
        y + 0.04,
        z + 0.05,
        30,
        30,
        q >= 1 ? 255 : 120,
        q >= 1 ? 196 : 240,
        q >= 1 ? 96 : 240,
        210,
        lerp(26, 9, q),
        1.6 + q,
        0,
        0,
        1,
        1.5,
        0.4
      );
    }
    const D1 = PLAYER_CONFIG.dashCost;
    if (!p.dead && p.stamina >= D1 && p.stamina < D1 * 2 && !p.calm) {
      const q = clamp((p.stamina - D1) / D1, 0.05, 1);
      view.g.fx(
        2,
        x,
        y + 0.04,
        z + 0.05,
        13,
        13,
        130,
        230,
        200,
        230,
        Math.PI / 2 + Math.PI * q,
        TAU * q - 0.01,
        0,
        0.72,
        1,
        1.5,
        0.1
      );
    }
    if (!p.dead && p.stamina <= 0 && game.frame % 22 === 0)
      for (let i = 0; i < 3; i++)
        addParticle(
          x + Math.cos(p.dir) * 0.3 + (i - 1) * 0.08,
          y + 0.1,
          z + 0.95,
          Math.cos(p.dir) * 1.1 + (i - 1) * 0.2,
          0.1,
          0.35,
          0.7,
          2,
          14280430,
          { gravity: -0.1, drag: 2.4, floor: 0 }
        );
  };
  var edgeMark = (p) => {
    const over = p.edge || p.look;
    if (over && !p.dead && (over.drop > 0.7 || over.wet)) {
      const e = over, dim = p.edge ? 1 : 0.62;
      const hurt = e.loss > 0, dead2 = e.dead && !e.veil;
      const k = e.veil ? [152, 144, 190] : dead2 ? [255, 50, 100] : hurt ? [255, 190, 90] : [140, 245, 240];
      if (e.mushroom && !e.veil) {
        const u = game.time * (p.edge ? 7 : 3.2);
        view.g.fx(
          3,
          e.x,
          e.y,
          e.z + 0.05,
          20,
          20,
          236,
          255,
          252,
          255 * (p.edge ? 1 : 0.86),
          12.5 + Math.sin(u) * 1.6,
          2.6,
          6,
          game.time * 0.45,
          1,
          40,
          0.9
        );
        view.g.fx(3, e.x, e.y, e.z + 0.05, 8, 8, 236, 255, 252, 235, 4.4 - Math.sin(u) * 0.8, 1.8, 0, 0, 1, 40, 0.9);
      } else if (e.z > -25 && !e.veil) {
        view.g.fx(
          3,
          e.x,
          e.y,
          e.z + 0.05,
          16,
          16,
          ...k,
          210 * dim,
          9 + Math.sin(game.time * (p.edge ? 8 : 3)),
          1.6,
          8,
          game.time * 0.5,
          1,
          e.mushroom ? 40 : 1.6,
          0.5
        );
        view.g.fx(1, e.x, e.y, e.z + 0.05, 12, 12, ...k, 110 * dim, 0, 0, 0, 0, 1, e.mushroom ? 39 : 1.5, 1);
      }
      view.edgeUI = {
        x: p.x + e.normalX * 0.75,
        y: p.y + e.normalY * 0.75,
        z: p.z + 0.25,
        k: e.progress,
        c: k,
        dead: dead2,
        look: !p.edge,
        loss: e.veil ? 0 : e.loss
      };
    } else view.edgeUI = null;
  };
  var playerLantern = (p, x, y, z, sk) => {
    const dark = 1 - sk / 255, fl = 1 + Math.sin(game.time * 11) * 0.03 + Math.sin(game.time * 17.3) * 0.02;
    const cd = Math.cos(p.dir), sd = Math.sin(p.dir), lx = x + (Math.abs(cd) < 0.3 ? sd > 0 ? -1 : 1 : Math.sign(cd)) * 0.6, ly = y + sd * 0.3 + 0.12;
    view.lampDark = damp(view.lampDark ?? dark, dark, 4, view.dt);
    if (!p.dead || p.actionTime < 0.5) {
      const W = game.geometry.isSolid(lx, ly, z + 0.5, z + 1);
      L.unshift({
        x: W ? x : lx,
        y: W ? y + 0.02 : ly,
        z: z + 0.75,
        radius: lerp(4.2, 9.2, view.lampDark) * (p.action === "heal" ? lerp(1, 1.6, clamp01(p.actionTime / 0.6)) : p.action === "charge" ? lerp(1, 0.62, p.charge) : 1),
        color: p.mask ? MAG : AMB,
        brightness: lerp(0.42, 1.5, view.lampDark) * fl * (p.mask ? 0.8 : 1) * (p.action === "heal" ? lerp(1, 1.7, clamp01(p.actionTime / 0.6)) : 1)
      });
      glowAt(
        p.mask ? x : lx,
        p.mask ? y : ly,
        z + (p.mask ? 1.4 : 0.5),
        p.mask ? 13 : 8,
        p.mask ? 16722542 : 16755018,
        p.mask ? 70 : lerp(26, 80, view.lampDark)
      );
    } else L.unshift({ x, y, z, radius: 0.1, color: AMB, brightness: 0 });
  };
  var playerPuppet = (p, S3) => {
    const act2 = p.action === "plunge" && !p.air ? "heavy" : p.action;
    const m = p.blow, at = p.action === "attack" || p.action === "thrust" || p.action === "heavy" ? clamp01(p.actionTime / (m.windup + m.active + m.recovery * 0.6)) : p.action === "heal" ? p.actionTime / PLAYER_CONFIG.healTime : p.action === "shoot" ? p.actionTime / 0.2 : p.action === "die" ? Math.min(1, p.actionTime / 1.1) : p.action === "kick" ? p.actionTime / 0.5 : p.action === "light" ? p.actionTime / 0.8 : p.actionTime;
    let sw = 0, blade = 0;
    if (m && (act2 === "attack" || act2 === "heavy" || act2 === "thrust")) {
      sw = p.action === "plunge" ? 0.1 : p.actionTime - m.windup;
      const hv = act2 === "heavy", w = hv ? 2.05 : p.combo === 2 ? 1.75 : 1.32, sg = !hv && p.combo === 1 ? -1 : 1, e = easeOut(clamp01(sw / (hv ? 0.26 : 0.17) * 1.9));
      blade = sw < 0 ? -sg * (w + 0.35) : sg * (lerp(-w, w, e) - 0.14);
    }
    PUP.player(view.stage.p, {
      dir: p.dir,
      act: act2,
      at,
      sw,
      blade,
      amber: p.action === "heavy" ? p.full : p.sharp > 0,
      back: p.back && p.action === "dash",
      ph: p.stridePhase,
      combo: p.combo,
      chg: p.charge,
      scarf: S3,
      hem: p.hem,
      time: game.time,
      blink: (game.time * 0.31 + 3) % 1 < 0.04,
      lampOut: p.dead && p.actionTime > 0.5,
      has: p.has,
      mask: p.mask,
      down: p.action === "hurt" && p.knockedDown ? p.actionTime / PLAYER_CONFIG.down.time : -1
    });
    view.stage.outline(OUT);
  };
  var drawPlayer = (p, x, y, z) => {
    const c = view.stage.cell(80, 72, 40, 52);
    const S3 = p.scarf.map((s) => [(s.x - p.x) * 16, (s.y - p.y - (s.z - p.z)) * 16]);
    playerPuppet(p, S3);
    let a = 255;
    if (p.dead) a = 255 * (1 - smoothstep(1, 1.7, p.actionTime));
    else if (p.invincible > 0 && p.action !== "dash" && game.frame >> 2 & 1 && !game.lock) a = 150;
    const sk = skyAt(x, y, z), qk = p.squashTime > 0 ? p.squashTime / p.squashDuration : 0, sx = lerp(1, p.squashX || 1, qk), sy = lerp(1, p.squashY || 1, qk);
    const sink = own(p).sink = damp(own(p).sink || 0, !p.air && isInMud(x, y, z) ? 4 : 0, 14, view.dt), si = Math.round(sink);
    const o = {
      x,
      y,
      z,
      u: c.u,
      v: c.v,
      w: c.w,
      h: si ? c.oy - si + 1 : c.h,
      ox: c.ox * sx,
      oy: (c.oy - si) * sy,
      sx,
      sy,
      a,
      flash: p.flash > 0.03 ? 225 : 0,
      sky: sk,
      flags: 8 | 32
    };
    view.pcell = o;
    view.dyn.push(o);
    if (p.action === "plunge" && p.air && !(p.hang > 0)) {
      view.g.fx(7, x, y, z + 3.1, 7, 40, 190, 250, 255, 230, 0, 0, 0, 0, -1, 2, 0.8);
      view.g.fx(7, x, y, z + 2.2, 3, 26, 255, 255, 255, 255, 0, 0, 0, 0, -1, 3, 0.8);
    }
    playerShadow(p, x, y, z);
    playerBreath(p, x, y, z);
    edgeMark(p);
    playerLantern(p, x, y, z, sk);
  };

  // src/view/scene/effects.ts
  var fxSlash = (g, f, u) => {
    const s = f.source, sg = f.side, w = f.action === "thrust" ? 0 : f.action === "heavy" ? 2.05 : f.combo === 2 ? 1.75 : 1.32;
    const x = s.x, y = s.y, z = s.z + 0.5;
    const c = f.amber ? [255, 196, 96] : [120, 240, 240];
    if (f.action === "thrust") {
      const L0 = f.radius * 16 * (0.7 + 0.5 * easeOut(u));
      g.fx(6, x, y, z, L0 + 4, L0 + 4, 180, 250, 250, 220 * (1 - u), f.dir, L0, 3.4 * (1 - u * 0.6), 1, 1, 6, 0.5);
      return;
    }
    const h0 = f.dir - sg * w, h1 = f.dir + sg * w;
    const e = easeOut(clamp01(u * 1.9));
    const head = lerp(h0, h1, e), sw = sg * Math.min(f.action === "heavy" ? 3.5 : 2.5, Math.abs(head - h0) + 0.12);
    g.fx(
      2,
      x,
      y,
      z,
      f.radius * 16 + 3,
      f.radius * 16 + 3,
      ...c,
      255,
      head,
      sw,
      Math.max(0, u * 1.3 - 0.3),
      f.action === "heavy" ? 0.5 : 0.58,
      1,
      6,
      0.06
    );
    if (u < 0.4)
      light(x + Math.cos(f.dir), y + Math.sin(f.dir), z + 0.3, 3.6, f.amber ? AMB : [0.5, 0.95, 1], 0.8 * (1 - u * 2));
  };
  var fxFoeSlash = (g, f, u) => {
    const s = f.source, w = Math.min(3.1, f.half + 0.25), h0 = f.dir - f.side * w, h1 = f.dir + f.side * w, head = lerp(h0, h1, easeOut(clamp01(u * 1.8)));
    if (f.half < 0.4) {
      const L0 = f.radius * 16 * (0.8 + 0.3 * u);
      g.fx(
        6,
        s.x,
        s.y,
        s.z + 0.55,
        L0 + 4,
        L0 + 4,
        255,
        120,
        160,
        210 * (1 - u),
        f.dir,
        L0,
        3 * (1 - u * 0.6),
        1,
        1,
        6,
        0.5
      );
    } else
      g.fx(
        2,
        s.x,
        s.y,
        s.z + 0.55,
        f.radius * 16 + 2,
        f.radius * 16 + 2,
        255,
        40,
        110,
        250,
        head,
        f.side * Math.min(2.6, Math.abs(head - h0) + 0.1),
        Math.max(0, u * 1.3 - 0.3),
        0.66,
        1,
        6,
        0.25
      );
  };
  var fxRing = (g, f, u) => {
    const k = rgb(f.color), R = f.radius * 16 * easeOut(u);
    g.fx(
      3,
      f.x,
      f.y,
      f.z + 0.02,
      R + 3,
      R + 3,
      ...k,
      235 * (1 - u),
      R,
      Math.max(1.2, f.width * (1 - u)),
      0,
      0,
      1,
      2,
      0.6
    );
  };
  var fxBoom = (g, f, u) => {
    glowAt(f.x, f.y, f.z, f.radius * 30 * (0.6 + u * 0.6), 16757338, 230 * (1 - u));
    g.fx(
      8,
      f.x,
      f.y,
      f.z + u * 0.5,
      f.radius * 17,
      f.radius * 15,
      255,
      214,
      150,
      255,
      f.x * 3,
      u * 4,
      1.05 - u * 0.8,
      1 - u,
      -1,
      9,
      0.2
    );
    light(f.x, f.y, f.z + 0.8, f.radius * 4.5, AMB, 1.9 * (1 - u));
  };
  var fxStar = (g, f, u) => {
    const k = rgb(f.color), r = f.radius * (1 - u * 0.4);
    g.fx(10, f.x, f.y, f.z, r * 1.6, r * 1.6, ...k, 255, 7.5, 0, 0, 0, -1, 14, 0.3);
    glowAt(f.x, f.y, f.z, r * 1.6, f.color, 80 * (1 - u));
  };
  var fxGhost = (p, f, u) => {
    const o = view.pcell;
    if (!o) return;
    {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < 0.55 || f.y > p.y + 0.1 && d < 1.25) return;
    }
    view.dyn.push({
      ...o,
      sx: 1,
      sy: 1,
      ox: -40,
      oy: -52,
      x: f.x,
      y: f.y - 0.3,
      z: f.z - 0.3,
      a: u < 0.12 ? 255 : 235 * (1 - u),
      r: u < 0.3 ? 128 : lerp(124, 62, u),
      g: u < 0.3 ? 96 : lerp(52, 14, u),
      b: u < 0.3 ? 50 : lerp(40, 28, u),
      flash: 255,
      flags: 64 | 16 | 8
    });
  };
  var fxCut = (g, f, u) => {
    const l = f.radius * 16 * (0.7 + 0.5 * easeOut(u)), w = 1.7 * (1 - u * u), c = Math.cos(f.angle), s = Math.sin(f.angle);
    for (let i = -1; i <= 1; i += 0.06) {
      const t = i * l / 16, q = Math.max(1, w * 2 * (1 - i * i));
      g.fx(0, f.x + c * t, f.y, f.z - s * t * 0.8, q, q, 255, 255, 255, 255, 0, 0, 0, 0, -1, 22, 0.3);
    }
  };
  var fxDust = (g, f, u) => {
    const n = 9, R = f.radius * easeOut(u);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + f.x, k = 0.75 + 0.4 * hash(i, 5), s = (7 + 5 * hash(i, 9)) * (1 - u * 0.35);
      g.fx(
        8,
        f.x + Math.cos(a) * R * k,
        f.y + Math.sin(a) * R * k * 0.85,
        f.z + 0.2 + u * 0.35,
        s,
        s * 0.8,
        176,
        162,
        188,
        215,
        i * 3.1,
        u * 2,
        1 - u * 0.7,
        1 - u * u,
        -1,
        3,
        0
      );
    }
  };
  var fxOrb = (p, f, u) => {
    const e = u * u, x = lerp(f.x + f.velocityX * f.age * 0.5, p.x, e), y = lerp(f.y + f.velocityY * f.age * 0.5, p.y, e), z = lerp(f.z + f.velocityZ * f.age * 0.5, p.z + 0.8, e);
    px(x, y, z, 2, 16767120, 255, 0.4, 10);
    glowAt(x, y, z, 5, 15501874, 130);
  };
  var fxGlint = (g, f, u) => {
    const s = f.source, h = f.offsetZ || (s.type === "archer" ? 1.3 : s.type === "golem" ? 3 : 1.75), r = 8 * Math.sin(clamp01(u) * Math.PI) + 2;
    g.fx(10, s.x + Math.cos(s.dir) * 0.2, s.y, s.z + h, r * 1.5, r * 1.5, 255, 255, 255, 255, 6, 0, 0, 0, -1, 26, 0.4);
    glowAt(s.x, s.y, s.z + h, 18, 16777215, 120 * (1 - u));
  };
  var drawEffects = (g, p) => {
    for (const f of game.effects) {
      const u = f.age / f.life;
      switch (f.kind) {
        case "slash":
          fxSlash(g, f, u);
          break;
        case "eslash":
          fxFoeSlash(g, f, u);
          break;
        case "ring":
          fxRing(g, f, u);
          break;
        case "boom":
          fxBoom(g, f, u);
          break;
        case "star":
          fxStar(g, f, u);
          break;
        case "ghost":
          fxGhost(p, f, u);
          break;
        case "cut":
          fxCut(g, f, u);
          break;
        case "dust":
          fxDust(g, f, u);
          break;
        case "orb":
          fxOrb(p, f, u);
          break;
        case "glint":
          fxGlint(g, f, u);
          break;
      }
    }
  };
  var teleLaser = (t) => {
    let n = 0;
    const mx = t.length || 24, m = Math.hypot(1, t.slope), dx = Math.cos(t.dir) / m, dy = Math.sin(t.dir) / m, dz = t.slope / m;
    while (n < mx && !game.geometry.isSolid(t.x + dx * n, t.y + dy * n, t.z + dz * n - 0.03, t.z + dz * n + 0.03))
      n += 0.25;
    if (t.length)
      line3(
        t.x + dx,
        t.y + dy,
        t.z + dz,
        dx,
        dy,
        dz,
        Math.min(n, t.length),
        t.hot ? 16777215 : 16730750,
        250 * Math.min(1, t.opacity * 2),
        2,
        4
      );
    else
      line3(
        t.x + dx * 0.7,
        t.y + dy * 0.7,
        t.z + dz * 0.7,
        dx,
        dy,
        dz,
        n - 0.7,
        t.hot ? 16777215 : 16726644,
        240 * t.opacity,
        1,
        t.hot ? 1.5 : 2.5
      );
  };
  var drawWaves = (g) => {
    for (const w of game.waves || []) {
      const R = w.radius * 16, dx = PLACES.greatLamp.x - w.x, dy = PLACES.greatLamp.y - w.y, ga = Math.atan2(dy, dx);
      let gw = 0;
      if (w.radius > Math.hypot(dx, dy) - 1)
        for (const [i, j] of [
          [-1.5, -1.5],
          [1.5, -1.5],
          [-1.5, 1.5],
          [1.5, 1.5]
        ])
          gw = Math.max(gw, Math.abs(angleDifference(ga, Math.atan2(dy + j, dx + i))));
      g.fx(
        3,
        w.x,
        w.y,
        w.z + 0.1,
        R + 3,
        R + 3,
        255,
        96,
        140,
        240,
        R,
        7,
        -gw,
        ga,
        1,
        3,
        0.45
      );
      g.fx(3, w.x, w.y, w.z + 0.3, R + 1, R + 1, 255, 220, 190, 230, R - 1, 2, -gw, ga, 1, 4, 0.5);
    }
  };
  var drawPot = (s, x, y, z) => {
    if (s.fire) {
      px(x, y, z, 5, 16756816, 255, 0.8, 8);
      px(x, y, z, 3, 16773823, 255, 0.9, 9);
      glowAt(x, y, z, 15, 15501874, 190);
      for (let i = 0; i < 2; i++)
        addParticle(
          x + hash(game.frame, i + 40) * 0.3 - 0.15,
          y,
          z + hash(game.frame, i + 50) * 0.3 - 0.15,
          0,
          0,
          0.4,
          0.35,
          2,
          i ? 15501874 : 16761694,
          { gravity: -0.05, glow: 1, floor: 0 }
        );
    } else spr(view.at.map.jar, x, y, z - 0.3, { sky: 255, flags: 16 | Math.floor(s.age * 14) & 1 });
    glowAt(x, y, z + 0.2, 9, s.mine ? 16755018 : 16730750, 160);
    light(x, y, z, 2.6, s.mine ? AMB : MAG, 0.6);
    if (game.frame % 2 === 0)
      addParticle(x, y, z + 0.3, 0, 0, 0.5, 0.3, 1, s.mine ? 16761694 : 16738972, { gravity: 0, glow: 1, floor: 0 });
    if (!s.reflected) area(4, s.targetX, s.targetY, s.targetZ, 1.45, 230, 23, clamp01(s.age / s.flightTime));
  };
  var drawArrow = (s, x, y, z) => {
    const v = Math.hypot(s.velocityX, s.velocityY, s.velocityZ), dx = s.velocityX / v, dy = s.velocityY / v, dz = s.velocityZ / v;
    const c = s.kind === "bolt" ? 16767120 : s.reflected ? 10483455 : s.feather ? 10128112 : 16738972;
    const len = s.kind === "bolt" ? 0.55 : 0.95;
    for (let i = 0; i < len * 16; i += 1)
      px(
        x - dx * i / 16,
        y - dy * i / 16,
        z - dz * i / 16,
        i < 5 && s.kind === "bolt" ? 2 : i < 3 ? 2 : 1,
        i < 4 ? 16777215 : c,
        255 - i * 9,
        0.3,
        8
      );
    glowAt(x, y, z, 10, c, 150);
    light(x, y, z, 3, s.mine ? AMB : MAG, 0.6);
  };
  var drawFlames = (g) => {
    for (const f of game.flames) {
      const u = f.age / f.life, k = smoothstep(0, 0.1, u) * (1 - smoothstep(0.72, 1, u)), c = Math.cos(f.dir), s = Math.sin(f.dir);
      for (const q of [-1, 1]) {
        g.fx(
          2,
          f.x - c * 1.35,
          f.y - s * 1.35,
          f.z + 0.34,
          35,
          35,
          255,
          176,
          74,
          255 * k,
          f.dir,
          q * 0.82,
          0,
          0.7,
          1,
          6,
          0.4
        );
        g.fx(
          2,
          f.x - c * 1.3,
          f.y - s * 1.3,
          f.z + 0.42,
          33,
          33,
          255,
          244,
          200,
          230 * k,
          f.dir,
          q * 0.5,
          0,
          0.84,
          1,
          7,
          0.5
        );
      }
      glowAt(f.x, f.y, f.z + 0.5, 30, 16751164, 170 * k);
      light(f.x, f.y, f.z + 0.9, 5.6, AMB, 1.7 * k);
    }
  };
  var drawFires = (g) => {
    for (const f of game.fires) {
      const k = smoothstep(0, 0.15, f.age) * (1 - smoothstep(f.life - 0.4, f.life, f.age));
      g.fx(
        1,
        f.x,
        f.y,
        f.z + 0.05,
        f.radius * 19,
        f.radius * 17,
        f.mine ? 255 : 255,
        f.mine ? 150 : 90,
        f.mine ? 60 : 110,
        170 * k,
        0,
        0,
        0,
        0,
        1,
        1.6,
        0.8
      );
      light(f.x, f.y, f.z + 0.5, 3.2, f.mine ? AMB : [1, 0.4, 0.35], 0.85 * k);
    }
  };
  var drawOrb = () => {
    if (game.orb) {
      const o = game.orb, to = PLACES.greatLamp.orb;
      const t = own(o).t = (own(o).t || 0) + view.dt;
      const k = smoothstep(1.4, 5, t), x = lerp(o.x, to[0], k), y = lerp(o.y, to[1], k), z = lerp(o.z, to[2], k) + Math.sin(t * 2) * 0.2;
      if (!game.ended) {
        glowAt(x, y, z, 40, 15501874, 150);
        glowAt(x, y, z, 16, 16773823, 240);
        light(x, y, z, 9, AMB, 1.2);
        if (game.frame % 2 === 0)
          addParticle(x, y, z, hash(game.frame, 1) - 0.5, hash(game.frame, 2) - 0.5, 0.6, 0.9, 1, 16761694, {
            gravity: 0.1,
            glow: 1,
            floor: 0
          });
      }
    }
  };
  var drawFx = (al) => {
    const g = view.g, p = game.player;
    drawEffects(g, p);
    for (const t of game.telegraphs) {
      if (t.kind === "laser") teleLaser(t);
      else if (t.kind === "disc") area(4, t.x, t.y, t.z, t.radius, 230, t.radius * 16, t.progress);
      else if (t.kind === "cone") area(5, t.x, t.y, t.z, t.radius, 220, t.dir, t.half, t.radius * 16, t.progress);
      else if (t.kind === "line") area(6, t.x, t.y, t.z, t.length, 220, t.dir, t.length * 16, t.width * 16, t.progress);
    }
    drawWaves(g);
    for (const s of game.shots) {
      const [x, y, z] = between(s, al);
      if (s.kind === "pot") drawPot(s, x, y, z);
      else drawArrow(s, x, y, z);
    }
    drawFlames(g);
    drawFires(g);
    drawParts(g);
    drawOrb();
  };

  // src/view/scene/frame.ts
  var drawFrame = (dt, al) => {
    view.t += dt;
    view.dt = dt;
    const p = game.player, g = view.g;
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
    const b = game.boss;
    view.overBird = !!(game.bossOn && b && !b.dead && !p.dead && b.jumpHeight < 1) && Math.abs(lx - b.x) < 2.5 && ly < b.y + 0.2 && ly > b.y - 4.4;
    const wall = !p.dead && (pocc || occluded(p)) && !game.slice, occ = wall || view.overBird;
    view.hole = damp(view.hole, wall ? 52 : occ ? 27 : 0, occ ? 9 : 6, dt);
    const hx = lx * 16 - view.x0, hy = vh - ((ly - lz) * 16 - 11 - view.y0);
    splitHouse(lx, ly, lz, dt);
    const E3 = envNow(dt);
    g.render({
      cam: [view.x0, view.y0],
      vw,
      vh,
      time: game.time,
      env: view.memK > 0.01 ? darkenForMemory(E3, view.memK) : E3,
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
      deep: view.deep = damp(
        view.deep,
        lz < PLACES.graveMouth.z && !p.dead && (game.region ? game.region.name === "grave" : ly > PLACES.graveMouth.brink && Math.abs(lx - PLACES.graveMouth.x) < PLACES.graveMouth.half) ? Math.max(-9, lz + 12.2) : 0,
        5,
        view.jumped ? 9 : dt
      ),
      /* where one can climb down over the brink the haze gives way */
      clipped: view.clipped,
      bgMix: view.bgm = damp(view.bgm, game.region ? 1 : 0, 5, view.jumped ? 9 : dt),
      lampSh: game.region && (view.lampDark ?? 0) > 0.35 && view.quality > 0 ? 1 : 0,
      ground: ground(dt),
      sprAtlas: nA,
      low: game.region && /^f\d$/.test(game.region.name) ? -0.7 : -99,
      water: game.water,
      wind: game.wind,
      ...tint(p)
    });
  };

  // src/view/input.ts
  var In = {
    dev: "key",
    touch: false,
    press: {},
    pressUI: {},
    held: {},
    stick: null,
    gp: null,
    gq: null,
    pad: null,
    aimT: 0,
    mouse: { x: 0, y: 0 },
    aimFn: null,
    stickR: 52,
    haptic: 1,
    woke: false,
    any: null,
    uiDown: null
  };
  var KEY = {
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    KeyJ: "attack",
    KeyZ: "attack",
    KeyK: "dash",
    Space: "dash",
    ShiftLeft: "dash",
    ShiftRight: "dash",
    KeyL: "shoot",
    KeyC: "shoot",
    KeyX: "shoot",
    KeyR: "heal",
    KeyH: "heal",
    KeyQ: "heal",
    KeyE: "use",
    KeyF: "use",
    Enter: "use",
    Escape: "pause",
    KeyP: "pause",
    Backspace: "back"
  };
  var down = (k, dev) => {
    if (!In.held[k]) {
      In.press[k] = 1;
      In.pressUI[k] = 1;
    }
    In.held[k] = 1;
    In.dev = dev;
  };
  var up = (k) => {
    In.held[k] = 0;
  };
  var codes = /* @__PURE__ */ new Set();
  In.down = down;
  In.up = up;
  In.init = (root) => {
    addEventListener("keydown", (e) => {
      const k = KEY[e.code];
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      codes.add(e.code);
      if (!e.repeat) down(k, "key");
      if (e.code === "Space" && !e.repeat) In.pressUI.use = 1;
      if (!e.repeat) In.any?.();
    });
    for (const t of ["pointerup", "click", "keydown"]) addEventListener(t, () => In.any?.(), true);
    addEventListener("keyup", (e) => {
      const k = KEY[e.code];
      codes.delete(e.code);
      if (k && ![...codes].some((c) => KEY[c] === k)) up(k);
    });
    addEventListener("blur", () => {
      codes.clear();
      In.held = {};
      In.stick = null;
    });
    root.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        In.mouse.x = e.clientX;
        In.mouse.y = e.clientY;
        In.aimT = 2.5;
      }
    });
    root.addEventListener("mousedown", (e) => {
      In.mouse.x = e.clientX;
      In.mouse.y = e.clientY;
      In.aimT = 6;
      if (In.uiDown?.(e.clientX, e.clientY)) return;
      down(e.button === 2 ? "shoot" : "attack", "key");
      In.any?.();
    });
    addEventListener("mouseup", (e) => up(e.button === 2 ? "shoot" : "attack"));
    root.addEventListener("contextmenu", (e) => e.preventDefault());
  };
  In.initTouch = (pad, btns) => {
    const base = document.createElement("div"), knob = document.createElement("div");
    base.className = "stick";
    knob.className = "knob";
    base.appendChild(knob);
    pad.appendChild(base);
    let id = null, ox = 0, oy = 0, lx = 0, ly = 0, vx = 0, vy = 0;
    const rest2 = () => {
      const r = pad.getBoundingClientRect();
      if (id !== null) {
        ox = lx - r.left - vx;
        oy = ly - r.top - vy;
        base.style.left = ox + "px";
        base.style.top = oy + "px";
        return;
      }
      ox = r.width * (document.body.classList.contains("port") ? 0.5 : 0.33);
      oy = r.height * 0.56;
      base.style.left = ox + "px";
      base.style.top = oy + "px";
      knob.style.transform = "translate(-50%,-50%)";
      base.classList.remove("on");
    };
    In.stickRest = rest2;
    const mv = (e) => {
      const r = pad.getBoundingClientRect();
      let dx = e.clientX - r.left - ox, dy = e.clientY - r.top - oy;
      const d = Math.hypot(dx, dy), m = In.stickR;
      if (d > m * 1.35) {
        const k2 = (d - m * 1.35) / d;
        ox += dx * k2;
        oy += dy * k2;
        base.style.left = ox + "px";
        base.style.top = oy + "px";
        dx = e.clientX - r.left - ox;
        dy = e.clientY - r.top - oy;
      }
      lx = e.clientX;
      ly = e.clientY;
      vx = dx;
      vy = dy;
      const q = Math.hypot(dx, dy), c = Math.min(1, q / m);
      In.stick = { mag: c < 0.16 ? 0 : clamp((c - 0.16) / 0.62, 0, 1), ang: Math.atan2(dy, dx) };
      const k = Math.min(q, m) / (q || 1);
      knob.style.transform = `translate(calc(-50% + ${dx * k}px),calc(-50% + ${dy * k}px))`;
    };
    pad.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      In.any?.();
      In.dev = "touch";
      if (id !== null && pad.hasPointerCapture(id)) return;
      id = e.pointerId;
      pad.setPointerCapture(id);
      const r = pad.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      base.style.left = ox + "px";
      base.style.top = oy + "px";
      base.classList.add("on");
      mv(e);
    });
    pad.addEventListener("pointermove", (e) => {
      if (e.pointerId === id) mv(e);
    });
    const end = (e) => {
      if (e.pointerId === id) {
        id = null;
        In.stick = null;
        rest2();
      }
    };
    pad.addEventListener("pointerup", end);
    pad.addEventListener("pointercancel", end);
    rest2();
    const on = /* @__PURE__ */ new Map(), keyOf = (b) => b.dataset.k, over = (e, not) => btns.find((b) => {
      if (b === not || getComputedStyle(b).pointerEvents === "none") return false;
      const r = b.getBoundingClientRect();
      return r.width > 4 && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.42;
    });
    addEventListener("blur", () => {
      for (const c of on.values()) c.classList.remove("on");
      on.clear();
    });
    for (const b of btns) {
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        In.any?.();
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
        }
        on.set(e.pointerId, b);
        b.classList.add("on");
        down(keyOf(b), "touch");
      });
      b.addEventListener("pointermove", (e) => {
        const c = on.get(e.pointerId);
        if (!c) return;
        const n = over(e, c);
        if (n && keyOf(n) !== "pause") {
          on.set(e.pointerId, n);
          if (![...on.values()].includes(c)) {
            c.classList.remove("on");
            up(keyOf(c));
          }
          n.classList.add("on");
          down(keyOf(n), "touch");
        }
      });
      const off = (e) => {
        const c = on.get(e.pointerId) || b;
        on.delete(e.pointerId);
        if ([...on.values()].includes(c)) return;
        c.classList.remove("on");
        up(keyOf(c));
      };
      b.addEventListener("pointerup", off);
      b.addEventListener("pointercancel", off);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
    }
  };
  var GP = {
    0: "dash",
    1: "heal",
    2: "attack",
    3: "use",
    4: "shoot",
    5: "attack",
    6: "shoot",
    7: "shoot",
    9: "pause",
    8: "pause",
    12: "up",
    13: "down",
    14: "left",
    15: "right"
  };
  var gpPrev = {};
  In.poll = () => {
    let ps;
    try {
      ps = navigator.getGamepads ? navigator.getGamepads() : [];
    } catch {
      return;
    }
    In.gp = null;
    const alive = /* @__PURE__ */ new Set();
    for (const g of ps) {
      if (!g || !g.connected) continue;
      alive.add(String(g.index));
      const x = g.axes[0] || 0, y = g.axes[1] || 0, m = Math.hypot(x, y);
      if (m > 0.22) {
        In.gp = { mag: clamp((m - 0.22) / 0.68, 0, 1), ang: Math.atan2(y, x) };
        if (m > 0.4) In.dev = "pad";
      }
      const q = m < 0.6 ? null : Math.abs(x) > Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "down" : "up";
      if (q && q !== In.gq) In.pressUI[q] = 1;
      In.gq = q;
      g.buttons.forEach((b, i) => {
        const k = GP[i];
        if (!k) return;
        const p = b.pressed || b.value > 0.5, id = g.index + ":" + i;
        if (p && !gpPrev[id]) {
          down(k, "pad");
          if (i === 0) {
            In.pressUI.use = 1;
          }
          if (i === 1) In.pressUI.back = 1;
          In.any?.();
        }
        if (!p && gpPrev[id]) up(k);
        gpPrev[id] = p;
      });
      In.pad = g;
    }
    for (const id in gpPrev) {
      const [pad, button] = id.split(":");
      if (gpPrev[id] && !alive.has(pad)) {
        gpPrev[id] = false;
        up(GP[button]);
      }
    }
  };
  In.rumble = (ms, k = 0.6) => {
    const g = In.dev === "pad" && In.pad;
    try {
      if (g && g.vibrationActuator)
        void g.vibrationActuator.playEffect("dual-rumble", {
          duration: ms * 3,
          strongMagnitude: k,
          weakMagnitude: k * 0.7
        });
      else if (In.dev === "touch" && navigator.vibrate && In.haptic !== 0) navigator.vibrate(ms);
    } catch {
    }
  };
  In.sample = () => {
    const h = In.held, I = { tilt: 0, angle: 0, aim: null };
    const x = (h.right ? 1 : 0) - (h.left ? 1 : 0), y = (h.down ? 1 : 0) - (h.up ? 1 : 0);
    if (x || y) {
      I.tilt = 1;
      I.angle = Math.atan2(y, x);
    }
    if (In.gp && In.gp.mag > I.tilt) {
      I.tilt = In.gp.mag;
      I.angle = In.gp.ang;
    }
    if (In.stick) {
      I.tilt = In.stick.mag;
      I.angle = In.stick.ang;
    }
    if (In.dev === "key" && In.aimT > 0 && In.aimFn) I.aim = In.aimFn(In.mouse.x, In.mouse.y);
    for (const k of ["attack", "dash", "shoot", "heal", "use"]) I[k] = In.press[k] || 0;
    I.attackHeld = h.attack ? 1 : 0;
    if (In.dev === "touch") I.touch = true;
    In.press = {};
    return I;
  };
  In.takeUI = () => {
    const p = In.pressUI;
    In.pressUI = {};
    return p;
  };

  // src/view/ui/ui_state.ts
  var UI = {
    mode: "boot",
    sel: 0,
    w: 480,
    h: 270,
    s: 2,
    k: 1,
    hits: [],
    items: null,
    hpGhost: 100,
    t: 0,
    t0: 0,
    msg: null,
    pops: [],
    zoneName: null,
    bossName: null,
    bossWin: null,
    noSt: 0,
    opt: { vol: 0.8, mus: 0.8, shake: 1, hap: 1, lum: 0, q: -1, full: 0 },
    hasSave: false,
    noSave: false,
    won: 0,
    confirm: 0,
    seen0: 0,
    deaf: 0,
    from: null,
    hint: {},
    hn: null,
    hT: 0,
    teach: null,
    padTop: 0,
    hudS: -1,
    hudA: 0,
    calm: 0,
    br: 0,
    pr: 0,
    prL: null,
    cell: 0,
    mlast: null,
    mt: 0,
    back: () => {
    }
  };

  // src/view/ui/canvas.ts
  var context;
  var cache2 = /* @__PURE__ */ new Map();
  var dotG = /* @__PURE__ */ new Map();
  var dotOf = (ch) => {
    let g = dotG.get(ch);
    if (g) return g;
    const Q = 4, k = document.createElement("canvas");
    k.width = 20 * Q;
    k.height = 21 * Q;
    const x = k.getContext("2d", { willReadFrequently: true });
    x.font = 16 * Q + "px 'ZantoDot',monospace";
    const w = Math.max(1, Math.round(x.measureText(ch).width / Q));
    x.textBaseline = "alphabetic";
    x.fillStyle = "#fff";
    x.fillText(ch, Q, 16 * Q);
    const p = x.getImageData(0, 0, k.width, k.height).data, A = (X, Y) => X < 0 || Y < 0 || X >= k.width || Y >= k.height ? 0 : p[(Y * k.width + X) * 4 + 3];
    let best = [], bs = 1e9;
    for (const oy of [0, 2])
      for (const ox of [0, 2]) {
        let e = 0;
        const bits = [];
        for (let j = 0; j < 20; j++)
          for (let i = 0; i < 19; i++) {
            let n = 0;
            for (let v = 0; v < Q; v++) for (let u = 0; u < Q; u++) n += A(i * Q + u + ox, j * Q + v + oy) > 127 ? 1 : 0;
            e += Math.min(n, 16 - n);
            if (n > 8) bits.push([i, j]);
          }
        if (e < bs) {
          bs = e;
          best = bits;
        }
      }
    g = { w, bits: best };
    dotG.set(ch, g);
    return g;
  };
  var glyphs = (s, col2, size, font) => {
    const key = s + col2 + size + font;
    let g = cache2.get(key);
    if (g) return g;
    if (cache2.size > 500) cache2.clear();
    const k = document.createElement("canvas"), x = k.getContext("2d", { willReadFrequently: true });
    if (font !== "min" && size === 16) {
      const L2 = [...s].map(dotOf), w2 = L2.reduce((a, q) => a + q.w, 0) + 2;
      k.width = w2;
      k.height = 21;
      x.fillStyle = col2;
      let X = 0;
      for (const q of L2) {
        for (const [i, j] of q.bits) x.fillRect(X + i, j, 1, 1);
        X += q.w;
      }
      g = { k, w: w2, h: 21 };
      cache2.set(key, g);
      return g;
    }
    const f = `${size}px ${font === "min" ? "'ZantoMin'" : "'ZantoDot'"},monospace`;
    x.font = f;
    const w = Math.max(1, Math.ceil(x.measureText(s).width) + 2), h = Math.ceil(size * 1.3);
    k.width = w;
    k.height = h;
    x.font = f;
    x.textBaseline = "alphabetic";
    x.fillStyle = "#fff";
    x.fillText(s, 1, Math.round(size * 0.98));
    const d = x.getImageData(0, 0, w, h), p = d.data, r = parseInt(col2.slice(1, 3), 16), gg = parseInt(col2.slice(3, 5), 16), b = parseInt(col2.slice(5, 7), 16);
    const th = font === "min" ? 104 : 96;
    for (let i = 0; i < p.length; i += 4) {
      const a = p[i + 3] > th;
      p[i] = r;
      p[i + 1] = gg;
      p[i + 2] = b;
      p[i + 3] = a ? 255 : 0;
    }
    x.putImageData(d, 0, 0);
    g = { k, w, h };
    cache2.set(key, g);
    return g;
  };
  var text = (s, x, y, col2 = "#fff4e0", o = {}) => {
    const size = o.size || 16, sp = o.sp || 0, font = o.font || "dot";
    let w = 0;
    const parts = sp ? [...s].map((ch) => glyphs(ch, col2, size, font)) : [glyphs(s, col2, size, font)];
    for (const p of parts) w += p.w + sp - (sp ? 2 : 0);
    let X = Math.round(o.al === "c" ? x - w / 2 : o.al === "r" ? x - w : x);
    y = Math.round(y);
    const a = context.globalAlpha;
    const sh = o.sh === void 0 ? "#120d20" : o.sh;
    if (sh) {
      let q = X;
      for (const [i, ch] of (sp ? [...s] : [s]).entries()) {
        const g = glyphs(ch, sh, size, font);
        context.drawImage(g.k, q + 1, y + 1);
        context.drawImage(g.k, q, y + 1);
        q += parts[i].w + sp - (sp ? 2 : 0);
      }
    }
    context.globalAlpha = a;
    for (const p of parts) {
      context.drawImage(p.k, X, y);
      X += p.w + sp - (sp ? 2 : 0);
    }
    return w;
  };
  var width = (s, size = 16, font = "dot") => glyphs(s, "#ffffff", size, font).w;
  var rect = (x, y, w, h, col2) => {
    context.fillStyle = col2;
    context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  var box = (x, y, w, h, a = 0.82) => {
    const q = context.globalAlpha;
    context.globalAlpha = q * a;
    rect(x + 1, y, w - 2, h, "#120d20");
    rect(x, y + 1, w, h - 2, "#120d20");
    context.globalAlpha = q;
    rect(x + 2, y + 1, w - 4, 1, "#4a4170");
    rect(x + 2, y + h - 2, w - 4, 1, "#4a4170");
    rect(x + 1, y + 2, 1, h - 4, "#4a4170");
    rect(x + w - 2, y + 2, 1, h - 4, "#4a4170");
  };
  var icon = {
    // tiny pictures: '#' main '+' light '-' dark
    drop: ["...#...", "...#...", "..#+#..", "..#+#..", ".#++##.", ".#+###.", ".#####.", "..###.."],
    spark: ["...+...", "...+...", "..+#+..", "+++#+++", "..+#+..", "...+...", "...+..."],
    handle: ["..###..", ".#...#.", "#..+..#", "#.+++.#", "#..+..#", ".#...#.", "..###.."]
  };
  var pic = (n, x, y, m, l = "#fff2bf", d = "#5a3a30") => {
    const r = icon[n];
    for (let j = 0; j < r.length; j++)
      for (let i = 0; i < r[j].length; i++) {
        const q = r[j][i];
        if (q !== ".") rect(x + i, y + j, 1, 1, q === "#" ? m : q === "+" ? l : d);
      }
  };
  var setUpUi = (canvas) => {
    context = canvas.getContext("2d");
  };
  var resizeUi = (w, h, s) => {
    UI.w = w;
    UI.h = h;
    UI.s = s;
    context.canvas.width = w;
    context.canvas.height = h;
    context.imageSmoothingEnabled = false;
  };

  // src/view/ui/menu.ts
  var hit = (x, y, w, h, f) => {
    UI.hits.push({ x, y, w, h, f });
  };
  var tapUi = (x, y) => {
    for (let i = UI.hits.length - 1; i >= 0; i--) {
      const h = UI.hits[i];
      if (x >= h.x && y >= h.y && x < h.x + h.w && y < h.y + h.h) {
        h.f();
        return true;
      }
    }
    return false;
  };
  var rowH = (n, min = 22) => In.dev === "touch" ? clamp(Math.floor((UI.h - 62) / n), min, Math.round(42 / UI.k)) : min;
  var menu = (items, x, y, w, o = {}) => {
    const lh = o.lh || 22, mid = (lh - 22) / 2;
    items.forEach((it, i) => {
      const Y = y + i * lh, on = UI.sel === i;
      if (on) {
        rect(x, Y, w, lh - 2, "rgba(243,154,69,.2)");
        rect(x, Y, 2, lh - 2, "#f39a45");
      }
      text(it.s, x + 12, Y + 1 + mid, it.off ? "#8a7fa8" : on ? "#fff2d8" : "#c8bcdc");
      if (it.v !== void 0) text(it.v, x + w - 10, Y + 1 + mid, it.vc || (on ? "#ffd58a" : "#a89cc0"), { al: "r" });
      const go2 = (d) => () => {
        if (UI.sel === i || o.once !== 0) {
          UI.sel = i;
          act(it, d);
        } else {
          UI.sel = i;
          game.sfx("uiMove");
        }
      };
      if (it.adj && it.adj.length) {
        hit(x, Y, w - 104, lh, () => {
          UI.sel = i;
        });
        hit(x + w - 104, Y, 56, lh, go2(-1));
        hit(x + w - 48, Y, 48, lh, go2(1));
      } else hit(x, Y, w, lh, go2(1));
    });
    UI.items = items;
  };
  var act = (it, d) => {
    if (it.off) {
      game.sfx("empty");
      return;
    }
    if (it.adj) it.adj(d);
    else if (it.f) {
      game.sfx("uiOk");
      it.f();
    }
  };
  var openScreen = (m, sel = 0) => {
    if (m === "play" && UI.mode !== "play" && game.player && game.player.action === "charge" && !In.held.attack)
      game.player.set("idle");
    UI.from = m === "settings" ? UI.mode : UI.from;
    UI.mode = m;
    UI.sel = sel;
    UI.items = null;
    UI.t0 = UI.t;
  };
  var panel = (w, h, title2) => {
    const x = Math.round((UI.w - w) / 2), y = Math.max(Math.min(4, Math.round((UI.h - h) / 2)), Math.round((UI.h - h) / 2 - UI.padTop * 0.3));
    context.fillStyle = "rgba(10,6,20,.5)";
    context.fillRect(0, 0, UI.w, UI.h);
    box(x, y, w, h, 0.93);
    if (title2) {
      text(title2, UI.w / 2, y + 9, "#ffe2b8", { al: "c", font: "min", size: 20, sp: 4 });
      rect(x + 18, y + 38, w - 36, 1, "#5c4f86");
    }
    return [x, y];
  };

  // src/view/ui/notices.ts
  var KIND2 = { drop: "#ffb84e", handle: "#e08a76", spark: "#ffb84e" };
  var clearNotices = () => {
    UI.msg = null;
    UI.pops = [];
    UI.zoneName = UI.bossName = UI.bossWin = null;
    UI.noSt = 0;
  };
  var showNotice = (what, o) => {
    if (what === "zone" && o) UI.zoneName = { ...o, t: 0 };
    else if (what === "boss") UI.bossName = { t: 0 };
    else if (what === "bossWin") UI.bossWin = { t: 0 };
    else if (what === "breath") UI.noSt = 0.4;
  };
  var showGain = (a, b, kind) => {
    UI.pops.push({ a, b, kind, t: 0 });
  };
  var showMessage = (s, t = 3, at = null) => {
    UI.msg = { l: s.split("\n"), t: 0, d: t, at };
  };
  var keyName = () => In.dev === "pad" ? { use: "Y", attack: "X", dash: "A", shoot: "RT", heal: "B" } : { use: "E", attack: "J", dash: "Space", shoot: "L", heal: "R" };
  var prompt = (dt) => {
    const P = game.prompt;
    UI.pr = damp(UI.pr, P && !UI.msg ? 1 : 0, 14, dt);
    if (P) UI.prL = P;
    if (UI.pr < 0.03 || !UI.prL) return;
    const s = UI.prL.label, touch = In.dev === "touch";
    const k = touch ? "" : keyName().use, kw = k ? Math.max(15, width(k) + 5) : 0, w = width(s) + kw + 16, x = Math.round((UI.w - w) / 2), y = Math.round(low() - 22 + (1 - UI.pr) * 5);
    context.globalAlpha = UI.pr;
    box(x, y, w, 22);
    if (k) {
      rect(x + 6, y + 4, kw, 14, UI.prL.blocked ? "#5c5478" : "#6ff0ec");
      text(k, x + 6 + kw / 2, y + 1, "#120d20", { al: "c", sh: null });
    }
    text(s, x + kw + 10, y + 1, UI.prL.blocked ? "#8a7fa8" : "#fff4e0");
    context.globalAlpha = 1;
    if (touch)
      hit(x, y, w, 22, () => {
        In.press.use = 1;
      });
  };
  var low = () => UI.w > UI.h ? UI.h - (game.bossOn ? 38 : 8) : UI.h * 0.9;
  var saying = (m, dt) => {
    if (m && In.dev === "touch" && UI.w > UI.h && !m.cut) {
      m.cut = 1;
      m.l = m.l.flatMap((q) => {
        if (width(q) <= UI.w * 0.55) return [q];
        const S3 = [...q.matchAll(/[ \u3000]/g)].map((k) => k.index);
        if (!S3.length) return [q];
        const i = S3.reduce((a, b) => Math.abs(b - q.length / 2) < Math.abs(a - q.length / 2) ? b : a);
        return [q.slice(0, i), q.slice(i + 1)];
      });
    }
    if (m && m.at && Math.hypot(game.player.x - m.at[0], game.player.y - m.at[1]) > 2.6) m.d = Math.min(m.d, m.t + 0.4);
    if (m && game.memory) m.d = Math.min(m.d, m.t + 0.3);
    if (m) {
      m.t += dt;
      const a = clamp01(m.t * 6) * clamp01((m.d - m.t) * 3);
      if (m.t > m.d) UI.msg = null;
      else {
        const w = Math.max(...m.l.map((q) => width(q))) + 24, h = m.l.length * 19 + 10, x = (UI.w - w) / 2, y = Math.round(low() - h);
        context.globalAlpha = a;
        box(x, y, w, h);
        m.l.forEach((q, i) => text(q, UI.w / 2, y + 4 + i * 19, "#e8dcf4", { al: "c" }));
        context.globalAlpha = 1;
      }
    }
  };
  var messages = (dt) => {
    const m = UI.msg;
    saying(m, dt);
    let i = 0, j = 0;
    for (const p of UI.pops) {
      p.t += dt;
      if (p.a === "火の粉") {
        const q = p.t < 2 ? clamp01(p.t * 7) * clamp01((2 - p.t) * 3) : 0;
        context.globalAlpha = q;
        if (q > 0)
          text(p.b, UI.w - (In.dev === "touch" ? 28 : 10), 23 + j * 17 + (1 - easeOut(clamp01(p.t * 4))) * 8, "#ffc35e", {
            al: "r"
          });
        context.globalAlpha = 1;
        if (p.t < 2) j++;
        else p.t = 9;
        continue;
      }
      const a = clamp01(p.t * 6) * clamp01((3.4 - p.t) * 2.5);
      const w1 = width(p.a), w = Math.max(w1 + 16, p.b ? width(p.b) : 0) + 22, h = p.b ? 42 : 24, x = Math.round((UI.w - w) / 2 + (1 - easeOut(clamp01(p.t * 4))) * 14), y = Math.round(UI.h * 0.2 + i * 46);
      context.globalAlpha = a;
      box(x, y, w, h);
      pic(p.kind, x + 9, y + 8, KIND2[p.kind]);
      text(p.a, x + 22, y + 2, KIND2[p.kind]);
      if (p.b) text(p.b, x + 11, y + 21, "#e8dcf4");
      context.globalAlpha = 1;
      i++;
    }
    UI.pops = UI.pops.filter((p) => p.t < 3.4);
    const z = UI.zoneName;
    if (z && !z.t && z.zone !== game.zone) UI.zoneName = null;
    else if (z && !UI.pops.length && !game.dead && !game.bossOn && !game.memory && (z.t || !game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - game.player.x, f.y - game.player.y) < 6))) {
      z.t += dt;
      const a = clamp01((z.t - 0.1) * 1.6) * clamp01((3.6 - z.t) * 1.4);
      if (z.t > 3.7) UI.zoneName = null;
      else {
        const y = Math.round(UI.h * 0.24), bg = context.createLinearGradient(0, y - 8, 0, y + 50);
        bg.addColorStop(0, "rgba(12,6,20,0)");
        bg.addColorStop(0.4, "rgba(12,6,20,.62)");
        bg.addColorStop(0.66, "rgba(12,6,20,.62)");
        bg.addColorStop(1, "rgba(12,6,20,0)");
        context.globalAlpha = a;
        context.fillStyle = bg;
        context.fillRect(0, y - 8, UI.w, 58);
        const w = text(z.name, UI.w / 2, y, "#fff0dc", { al: "c", font: "min", size: 27, sp: 3 });
        const l = (w / 2 + 16) * easeOut(clamp01(z.t * 1.2));
        rect(UI.w / 2 - l, y + 38, l * 2, 1, "#f0b48a");
        rect(UI.w / 2 - 2, y + 37, 4, 3, "#f0b48a");
        context.globalAlpha = 1;
      }
    } else if (z) {
      if (z.t > 0.35) UI.zoneName = null;
      else z.t = 0;
    }
    const bn = UI.bossName;
    if (bn) {
      bn.t += dt;
      const a = clamp01(bn.t * 3) * clamp01((2.6 - bn.t) * 2);
      if (bn.t > 2.6) UI.bossName = null;
      else {
        context.globalAlpha = a;
        text("火喰鳥", UI.w / 2, UI.h * 0.3, "#ffdcb0", { al: "c", font: "min", size: 46, sp: 8 });
        context.globalAlpha = 1;
      }
    }
    const bw = UI.bossWin;
    if (bw) {
      bw.t += dt;
      const q = bw.t - 2.2, a = clamp01(q * 1.2) * clamp01((4.4 - q) * 1.4);
      if (q > 4.6) UI.bossWin = null;
      else if (a > 0) {
        context.globalAlpha = a;
        const y = UI.h * 0.36;
        rect(0, y - 6, UI.w, 60, "rgba(18,13,32,.5)");
        text("火を取り戻した", UI.w / 2, y + 4, "#ffdca0", { al: "c", font: "min", size: 30, sp: 4 });
        context.globalAlpha = 1;
      }
    }
  };
  var dead = () => {
    const d = game.dead;
    if (!d) return;
    const a = smoothstep(0.9, 1.9, d.time);
    if (a <= 0) return;
    const y = UI.h * 0.4;
    context.globalAlpha = a * 0.62;
    const g = context.createLinearGradient(0, y - 34, 0, y + 62);
    g.addColorStop(0, "rgba(12,6,20,0)");
    g.addColorStop(0.35, "rgba(12,6,20,1)");
    g.addColorStop(0.65, "rgba(12,6,20,1)");
    g.addColorStop(1, "rgba(12,6,20,0)");
    context.fillStyle = g;
    context.fillRect(0, y - 34, UI.w, 96);
    context.globalAlpha = a;
    text("灯が消えた", UI.w / 2, y - 8, "#e2486a", {
      al: "c",
      font: "min",
      size: Math.min(44, UI.w / 7.4 | 0),
      sp: 6 + d.time * 1.1
    });
    context.globalAlpha = 1;
  };
  var memo = (dt) => {
    const M2 = game.memory;
    if (!M2) return;
    const L2 = M2.scene.text.split("\n"), out2 = clamp01((M2.end - M2.time) * 1.6), size = UI.w < 300 ? 15 : 17, lh = size + 8, y = Math.round(UI.w > UI.h ? UI.h - 26 - L2.length * lh : UI.h * 0.74), g = context.createLinearGradient(0, y - 22, 0, y + L2.length * lh + 18);
    g.addColorStop(0, "rgba(12,6,20,0)");
    g.addColorStop(0.35, "rgba(12,6,20,.72)");
    g.addColorStop(0.7, "rgba(12,6,20,.72)");
    g.addColorStop(1, "rgba(12,6,20,0)");
    const d0 = M2.scene.textDelay || 0;
    context.globalAlpha = clamp01((M2.time - d0) * 1.6) * out2;
    context.fillStyle = g;
    context.fillRect(0, y - 22, UI.w, L2.length * lh + 40);
    L2.forEach((q, i) => {
      context.globalAlpha = clamp01((M2.time - d0 - 0.5 - i * 1.1) * 1.5) * out2;
      text(q, UI.w / 2, y + i * lh, "#ffe6bc", { al: "c", font: "min", size, sp: 1 });
    });
    context.globalAlpha = 1;
  };

  // src/view/ui/belongings.ts
  var GRID = ["ember", "mask", "flint", "mirror", "drop", "handle"];
  var openFoundItem = (k) => {
    openScreen("found");
    UI.fk = k;
    UI.back = () => {
      if (UI.t - UI.t0 > 1) {
        openScreen("play");
        game.sfx("uiBack");
        if ((k === "ember" || k === "mask") && isFirstTime("bag")) game.say("一時停止の「持ち物」で 選んで使う", 4);
      }
    };
  };
  var found = () => {
    const t = UI.t - UI.t0, k = UI.fk, W = UI.w, H = UI.h, cx = Math.round(W / 2), cy = Math.round(H * (W > H ? 0.36 : 0.34)), D = ITEM[k][1].split("\n"), h = 58 + D.length * 19, o = easeOut(clamp01(t * 4.5)), top = cy - 50 * o, hh = (50 + h) * o;
    context.globalAlpha = 0.3 * o;
    context.fillStyle = "#0a0614";
    context.fillRect(0, 0, W, H);
    context.globalAlpha = 1;
    const g = context.createLinearGradient(0, top - 16, 0, top + hh + 16);
    g.addColorStop(0, "rgba(12,6,20,0)");
    g.addColorStop(0.16, "rgba(12,6,20,.86)");
    g.addColorStop(0.84, "rgba(12,6,20,.86)");
    g.addColorStop(1, "rgba(12,6,20,0)");
    context.fillStyle = g;
    context.fillRect(0, top - 16, W, hh + 32);
    for (const q of [top + 2, top + hh - 3]) {
      const l = W * 0.32 * o;
      context.fillStyle = "#7a5a48";
      context.fillRect(Math.round(cx - l), Math.round(q), Math.round(l * 2), 1);
      rect(cx - 2, q - 1, 4, 3, "#f0b48a");
    }
    const iy = cy - 12, R = 17 + 27 * easeOut(clamp01(t * 2.2));
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2 + t * 0.22, L2 = R * (i & 1 ? 0.78 : 1);
      for (let r = 18; r < L2; r += 1.5) {
        context.globalAlpha = o * 0.5 * (1 - (r - 16) / (L2 - 14));
        rect(cx + Math.cos(a) * r, iy + Math.sin(a) * r, 2, 2, i & 1 ? "#ec8a32" : "#ffd58a");
      }
    }
    context.globalAlpha = o;
    const s = t < 0.12 ? 2 : t < 0.2 ? 4 : 3, b = t > 0.4 ? Math.round(Math.sin(t * 2.4)) : 0;
    if (t > 0.04) context.drawImage(iconOf(k), cx - 9 * s, iy - 9 * s + b, 18 * s, 18 * s);
    if (t < 0.26) {
      context.globalAlpha = 1 - t / 0.26;
      context.globalCompositeOperation = "lighter";
      context.drawImage(iconOf(k), cx - 9 * s, iy - 9 * s + b, 18 * s, 18 * s);
      context.globalCompositeOperation = "source-over";
    }
    context.globalAlpha = clamp01(t * 5 - 0.7);
    text(ITEM[k][0], cx + 2, cy + 18, "#ffe2b8", { al: "c", font: "min", size: 22, sp: 4 });
    context.globalAlpha = clamp01(t * 5 - 1.4);
    D.forEach((l, i) => text(l, cx, cy + 48 + i * 19, "#efe4f8", { al: "c" }));
    if (t > 1.4) {
      context.globalAlpha = clamp01((t - 1.4) * 3) * (0.62 + 0.38 * Math.sin(UI.t * 4));
      text(
        In.dev === "touch" ? "タップで つづける" : In.dev === "pad" ? "Aで つづける" : keyName().use + "で つづける",
        cx,
        top + hh + 14,
        "#c8bcdc",
        { al: "c" }
      );
    }
    context.globalAlpha = 1;
    hit(-9999, -9999, 29999, 29999, () => UI.back());
  };
  var placeOf = (i) => {
    const z = i && zoneOf(i);
    return z && game.seen[z] ? ZONE_NAMES[z] : null;
  };
  var bag = () => {
    const P = game.player, N2 = GRID.length, w = Math.min(300, UI.w - 12), cs = Math.min(46, Math.floor((w - 16) / N2)), lh = rowH(8.4, 24), nd = game.items.filter((i) => i.got && i.kind === "drop").length, own2 = (k2) => k2 === "drop" ? nd > 0 : !!P.has[k2];
    if (UI.sel < N2) UI.cell = UI.sel;
    const S3 = UI.cell, k = GRID[S3], has = own2(k), rows = [];
    let why = null;
    if (has && k === "ember") {
      why = whyCannotGoHome();
      rows.push({
        s: "使う",
        v: "残り " + game.ember,
        off: !!why,
        f: () => {
          openScreen("play");
          startGoingHome();
        }
      });
    }
    if (has && k === "mask")
      rows.push({
        s: P.mask ? "外す" : "かぶる",
        off: game.bossOn,
        f: () => {
          openScreen("play");
          wearMask(P.mask ? 0 : 1);
        }
      });
    const [mn, ma] = countMemories();
    rows.push(
      {
        s: "町の記憶",
        v: mn + " / " + ma,
        f: () => {
          openScreen(
            "mem",
            Math.max(
              0,
              MEMS.findIndex((m) => m.id === UI.mlast)
            )
          );
        }
      },
      { s: "戻る", f: () => UI.back() }
    );
    const h = 46 + cs + 70 + 3 * lh, [x, y] = panel(w, h, "持ち物"), gx = x + Math.round((w - N2 * cs) / 2), gy = y + 44;
    const items = [];
    GRID.forEach((k2, i) => {
      const X = gx + i * cs, on = S3 === i, hot = UI.sel === i;
      rect(X + 1, gy + 1, cs - 2, cs - 2, on ? "rgba(243,154,69,.26)" : "rgba(74,62,98,.26)");
      if (on) {
        const q = hot ? "#f39a45" : "#7a5a48";
        rect(X + 1, gy + 1, cs - 2, 1, q);
        rect(X + 1, gy + cs - 2, cs - 2, 1, q);
        rect(X + 1, gy + 1, 1, cs - 2, q);
        rect(X + cs - 2, gy + 1, 1, cs - 2, q);
      }
      if (own2(k2)) {
        const m = cs >= 40 ? 2 : 1.75;
        context.globalAlpha = k2 === "ember" && !game.ember ? 0.4 : 1;
        context.drawImage(iconOf(k2), Math.round(X + cs / 2 - 9 * m), Math.round(gy + cs / 2 - 9 * m), 18 * m, 18 * m);
        context.globalAlpha = 1;
        const n = k2 === "drop" ? nd + "/" + game.level.items.filter((i2) => i2.kind === "drop").length : k2 === "ember" ? "" + game.ember : "";
        if (n) text(n, X + cs - 3, gy + cs - 20, "#fff6da", { al: "r" });
      } else rect(X + cs / 2 - 1, gy + cs / 2 - 1, 3, 3, "#4a4170");
      items.push({
        s: "",
        f: own2(k2) && (k2 === "ember" || k2 === "mask") ? () => {
          if (rows[0].off) game.sfx("empty");
          else rows[0].f?.();
        } : null
      });
      hit(X, gy, cs, cs, () => {
        UI.sel = i;
        game.sfx("uiMove");
      });
    });
    const ty = gy + cs + 6;
    if (has) {
      text(ITEM[k][0], x + 14, ty, "#ffd58a");
      const L2 = ITEM[k][1].split("\n");
      (why ? [L2[0], why] : L2).forEach((l, i) => text(l, x + 14, ty + 20 + i * 19, why && i ? "#c08a9a" : "#e8dcf4"));
    } else {
      text("まだ 見つけていない", x + 14, ty, "#8a7fa8");
      const z = placeOf(game.level.items.find((i) => i.kind === k));
      if (z) text(z + "の どこかにある", x + 14, ty + 20, "#8a7fa8");
    }
    const by = y + h - rows.length * lh - 4, sel = UI.sel;
    UI.sel = sel - N2;
    menu(rows, x + 8, by, w - 16, { lh });
    for (const q of UI.hits.slice(-rows.length)) {
      const f = q.f;
      q.f = () => {
        f();
        if (UI.mode === "bag") UI.sel += N2;
      };
    }
    UI.sel = UI.mode === "bag" ? sel : UI.sel;
    UI.items = [...items, ...rows];
    UI.back = () => openScreen("pause", 1);
  };

  // src/view/ui/navigation.ts
  var navBag = (p, items) => {
    const N2 = GRID.length, m = items.length, s = UI.sel;
    let q = s;
    if (s < N2) {
      if (p.left) q = (s + N2 - 1) % N2;
      if (p.right) q = (s + 1) % N2;
      if (p.up) q = m - 1;
      if (p.down) q = N2;
    } else {
      if (p.up) q = s === N2 ? UI.cell : s - 1;
      if (p.down) q = s === m - 1 ? UI.cell : s + 1;
    }
    if (q !== s) {
      UI.sel = q;
      game.sfx("uiMove");
    }
    if (p.back || p.heal) {
      UI.back();
      return;
    }
    if (p.use || p.attack || p.dash && In.dev !== "key") {
      const it = items[UI.sel];
      if (it && it.f) act(it, 1);
    }
  };
  var navMem = (p) => {
    const n = MEMS.length;
    if (p.left || p.up) {
      UI.sel = (UI.sel + n - 1) % n;
      UI.mt = 0;
      game.sfx("uiMove");
    }
    if (p.right || p.down) {
      UI.sel = (UI.sel + 1) % n;
      UI.mt = 0;
      game.sfx("uiMove");
    }
    if (p.back || p.heal || p.use || p.attack || p.dash && In.dev !== "key") {
      game.sfx("uiOk");
      UI.back();
    }
  };
  var navigateMenu = (p) => {
    if (UI.mode === "found") {
      if (p.use || p.attack || p.dash || p.heal || p.shoot || p.back) UI.back();
      return;
    }
    if (UI.mode === "bag" && UI.items) {
      return navBag(p, UI.items);
    }
    if (UI.mode === "mem") {
      return navMem(p);
    }
    const n = UI.items ? UI.items.length : 0;
    if (!UI.items || !n) {
      if (UI.mode === "title" && (p.use || p.attack || p.dash)) UI.t0 = UI.t - 4;
      return;
    }
    if (p.up) {
      UI.sel = (UI.sel + n - 1) % n;
      game.sfx("uiMove");
    }
    if (p.down) {
      UI.sel = (UI.sel + 1) % n;
      game.sfx("uiMove");
    }
    const it = UI.items[UI.sel];
    if (!it) return;
    if (p.left && it.adj) {
      it.adj(-1);
      game.sfx("uiMove");
    }
    if (p.right && it.adj) {
      it.adj(1);
      game.sfx("uiMove");
    }
    if (p.use || p.attack || p.dash && In.dev !== "key") act(it, 1);
    if (p.back || p.heal) UI.back();
  };

  // src/view/ui/menus.ts
  var pct = (v) => "-  " + Math.round(v * 10) * 10 + "%  +";
  var step3 = (k, d) => {
    UI.opt[k] = clamp(Math.round((UI.opt[k] + d * 0.1) * 10) / 10, 0, 1);
    UI.saveOpt();
  };
  var settingItems = () => [
    { s: "全体の音量", v: pct(UI.opt.vol), adj: (d) => step3("vol", d) },
    { s: "音楽", v: pct(UI.opt.mus), adj: (d) => step3("mus", d) },
    {
      s: "明るさ",
      v: "-  " + UI.opt.lum + "  +",
      adj: (d) => {
        UI.opt.lum = clamp(UI.opt.lum + d, -2, 4);
        UI.saveOpt();
      }
    },
    { s: "画面の揺れ", v: pct(UI.opt.shake), adj: (d) => step3("shake", d) },
    {
      s: "振動",
      v: UI.opt.hap ? "あり" : "なし",
      adj: () => {
        UI.opt.hap = UI.opt.hap ? 0 : 1;
        UI.saveOpt();
      }
    },
    {
      s: "画質",
      v: "-  " + ["低", "中", "高", "自動"][UI.opt.q < 0 ? 3 : UI.opt.q] + "  +",
      adj: (d) => {
        UI.opt.q = ((UI.opt.q < 0 ? 3 : UI.opt.q) + d + 4) % 4;
        if (UI.opt.q === 3) UI.opt.q = -1;
        UI.saveOpt();
        UI.setQ?.();
      }
    },
    // 切り替えは src/app/screen.ts の fitScreen が、指を離した時に行う
    ...In.dev === "touch" && document.fullscreenEnabled ? [
      {
        s: "横持ちで全画面",
        v: UI.opt.full ? "あり" : "なし",
        adj: () => {
          UI.opt.full = UI.opt.full ? 0 : 1;
          UI.saveOpt();
        }
      }
    ] : [],
    {
      s: "戻る",
      f: () => {
        openScreen(UI.from || "pause");
      }
    }
  ];
  var rest = () => {
    const p = game.player, l = p.upgrades, co = levelUpCost(), can = p.sparks >= co;
    const w = Math.min(268, UI.w - 16), lh = rowH(4.8, 25), [x, y] = panel(w, 72 + lh * 4, "灯籠");
    const mk = (s, k, v) => ({
      s,
      v,
      vc: can ? void 0 : "#8a7fa8",
      off: !can || l[k] >= 12,
      f: () => {
        levelUp(k);
      }
    });
    const [cuts, dodges] = countStaminaActions(p.maxStamina), [moreCuts, moreDodges] = countStaminaActions(p.maxStamina + PLAYER_CONFIG.stamina.perUpgrade), change = (from, to) => from === to ? String(from) : from + "→" + to;
    text("火の粉", x + 14, y + 42, "#a89cc0");
    text(String(p.sparks), x + 22 + width("火の粉"), y + 42, "#ffd58a");
    text(String(co), x + w - 14, y + 42, can ? "#ffd58a" : "#ff9ab8", { al: "r" });
    text("必要", x + w - 22 - width(String(co)), y + 42, "#a89cc0", { al: "r" });
    menu(
      [
        mk("体力", "health", p.maxHealth + " → " + (p.maxHealth + 12)),
        // what an upgrade is worth: cuts in a row and dodges out of a full bar
        mk("持久力", "stamina", "剣 " + change(cuts, moreCuts) + "　回避 " + change(dodges, moreDodges)),
        mk(
          "剣の威力",
          "attack",
          Math.round(p.attackPower * 100) + "% → " + Math.round(p.attackPower / (1 + l.attack * 0.08) * (1 + (l.attack + 1) * 0.08) * 100) + "%"
        ),
        { s: "立ち上がる", f: leaveRest }
      ],
      x + 8,
      y + 64,
      w - 16,
      { lh, once: 0 }
    );
    UI.back = leaveRest;
  };
  var leaveRest = () => {
    game.player.set("idle");
    openScreen("play");
  };
  var openRest = () => {
    openScreen("rest", 3);
  };
  var CONTROLS = {
    touch: [
      ["左側をなぞる", "移動"],
      ["剣", "攻撃  長押しで溜め攻撃"],
      ["足", "回避  続けて剣で突き"],
      ["弾", "光弾"],
      ["雫", "回復"],
      ["手", "調べる・動かす"],
      ["飛び降りながら剣", "落下攻撃"]
    ],
    key: [
      ["WASD / 矢印", "移動"],
      ["J / 左クリック", "攻撃  長押しで溜め攻撃"],
      ["Space", "回避  続けて攻撃で突き"],
      ["L / 右クリック", "光弾"],
      ["R", "回復"],
      ["E", "調べる・動かす"],
      ["飛び降りながら攻撃", "落下攻撃"],
      ["Esc", "一時停止"]
    ],
    pad: [
      ["左スティック", "移動"],
      ["X", "攻撃  長押しで溜め攻撃"],
      ["A", "回避  続けて攻撃で突き"],
      ["RT", "光弾"],
      ["B", "回復"],
      ["Y", "調べる・動かす"],
      ["飛び降りながら攻撃", "落下攻撃"],
      ["Start", "一時停止"]
    ]
  };
  var pause2 = () => {
    const w = Math.min(260, UI.w - 16), lh = rowH(5), [x, y] = panel(w, 54 + lh * 5, "一時停止");
    menu(
      [
        { s: "つづける", f: () => openScreen("play") },
        { s: "持ち物", f: () => openScreen("bag") },
        { s: "操作", f: () => openScreen("controls") },
        { s: "設定", f: () => openScreen("settings") },
        {
          s: "タイトルへ",
          f: () => {
            saveGame();
            UI.toTitle();
          }
        }
      ],
      x + 8,
      y + 46,
      w - 16,
      { lh }
    );
    UI.back = () => openScreen("play");
  };
  var controls = () => {
    const L2 = CONTROLS[In.dev], lp = UI.h < 214 ? 16 : 18, lh = rowH(6, 22), w = Math.min(346, UI.w - 12), h = 48 + L2.length * lp + lh, [x, y] = panel(w, h, "操作");
    L2.forEach(([k, v], i) => {
      text(k, x + 14, y + 40 + i * lp, "#ffd58a");
      text(v, x + w - 14, y + 40 + i * lp, "#e0d6ee", { al: "r" });
    });
    UI.back = () => openScreen("pause", 2);
    menu([{ s: "戻る", f: UI.back }], x + 8, y + h - lh - 4, w - 16, { lh });
  };
  var settings = () => {
    const L2 = settingItems(), w = Math.min(280, UI.w - 16), lh = rowH(L2.length, L2.length > 7 ? 20 : 22), [x, y] = panel(w, 54 + lh * L2.length, "設定");
    menu(L2, x + 8, y + 46, w - 16, { lh });
    UI.back = () => openScreen(UI.from || "pause");
  };

  // src/view/ui/play_display.ts
  var hudLife = (p, x, y, hm, W, k) => {
    rect(x + 11, y - 1, W + 2, 9, "#120d20");
    rect(x + 12, y, W, 7, "#33264a");
    rect(x + 12, y, W * clamp(UI.hpGhost / hm, 0, 1), 7, "#ff3a74");
    const w = Math.max(p.health > 0 ? 1 : 0, Math.round(W * k));
    const low2 = k < 0.28;
    const mk = p.mask;
    rect(x + 12, y, w, 7, mk ? "#c8326e" : low2 && UI.t * 5 & 1 ? "#ff7a5a" : "#f39a45");
    rect(x + 12, y, w, 2, mk ? "#ff8ab0" : "#ffd58a");
    rect(x + 12, y + 6, w, 1, mk ? "#7a1846" : "#b8602e");
    if (w > 1) {
      rect(x + 11 + w, y, 1, 7, "#fff6da");
    }
    const le = p.edge;
    if (le && le.loss > 0) {
      const l = Math.min(w, Math.max(2, Math.round(W * le.loss / hm)));
      if (UI.t * 7 & 1) rect(x + 12 + w - l, y, l, 7, "#ff3a74");
      else {
        rect(x + 12 + w - l, y, l, 7, "#6a1f48");
        rect(x + 12 + w - l, y + 3, l, 1, "#f39a45");
      }
    }
    rect(x + 1, y - 2, 8, 1, "#8c87a4");
    rect(x + 2, y - 3, 6, 1, "#6b6686");
    rect(x + 1, y - 1, 8, 9, "#120d20");
    rect(x + 2, y - 1, 6, 9, low2 ? "#8a4030" : "#ec8a32");
    rect(x + 3, y + 1, 4, 5, low2 ? "#c0603a" : "#ffe2a0");
    rect(x + 1, y + 8, 8, 1, "#8c87a4");
  };
  var hudBreath = (p, a0, x, y, dt) => {
    const S3 = Math.round(66 + (p.maxStamina - 100) * 0.66);
    rect(x + 11, y + 9, S3 + 2, 5, "#120d20");
    rect(x + 12, y + 10, S3, 3, "#24304a");
    const sk = clamp(p.stamina / p.maxStamina, 0, 1);
    rect(x + 12, y + 10, S3 * sk, 3, p.stamina <= 0 ? "#b04a5a" : "#58c0a8");
    rect(x + 12, y + 10, S3 * sk, 1, "#b6e6b9");
    for (let q = PLAYER_CONFIG.dashCost; q < p.maxStamina - 4; q += PLAYER_CONFIG.dashCost)
      rect(x + 12 + Math.round(S3 * q / p.maxStamina), y + 10, 1, 3, "#120d20");
    if (UI.noSt > 0) {
      UI.noSt -= dt;
      context.globalAlpha = a0 * clamp01(UI.noSt * 5);
      rect(x + 11, y + 9, S3 + 2, 5, "#fff6da");
      context.globalAlpha = a0;
    }
  };
  var hudBag = (p, a0, x, y) => {
    for (let i = 0; i < p.dropMax; i++) {
      const q = x + 12 + i * 9;
      if (i < p.drops) pic("drop", q, y + 17, "#f39a45", "#fff2bf");
      else {
        context.globalAlpha = a0 * 0.55;
        pic("drop", q, y + 17, "#4a3e62", "#5c5078");
        context.globalAlpha = a0;
      }
    }
    const ax = x + 14 + p.dropMax * 9 + 3;
    for (let i = 0; i < p.ammoMax; i++) {
      const f = clamp(p.ammo - i, 0, 1);
      rect(ax + i * 5 - 1, y + 17, 4, 9, "#120d20");
      rect(ax + i * 5, y + 18, 2, 7, "#33264a");
      if (f > 0) rect(ax + i * 5, y + 18 + 7 * (1 - f), 2, 7 * f, f >= 1 ? "#ffe6a8" : "#8a7a8a");
    }
    const bx = ax + p.ammoMax * 5 + 5;
    if (p.has.handle && !game.flags.drain) pic("handle", bx, y + 17, "#e08a76", "#6ff0ec");
    UI.sp = UI.sp === void 0 ? p.sparks : UI.sp + clamp(
      p.sparks - UI.sp,
      -Math.max(1, Math.abs(p.sparks - UI.sp) * 0.12),
      Math.max(1, Math.abs(p.sparks - UI.sp) * 0.12)
    );
    const st = String(Math.round(UI.sp)), sw = text(st, UI.w - 10, 6, game.gainTime > 0 ? "#fff2bf" : "#f6cf9a", { al: "r" });
    pic("spark", UI.w - 20 - sw, 11, "#ffb84e");
  };
  var foeBars = () => {
    for (const b of view.bars) {
      const [u, v] = toScreen(b.x, b.y, b.z);
      const X = Math.round(u * UI.w), Y = Math.round(v * UI.h), q = b.w;
      rect(X - q / 2 - 1, Y - 1, q + 2, 4, "#120d20");
      rect(X - q / 2, Y, q, 2, "#4a2040");
      rect(X - q / 2, Y, Math.ceil(q * b.k), 2, "#ff4a7e");
    }
  };
  var breathAtFeet = (p, a0, dt) => {
    const q = p.stamina < PLAYER_CONFIG.dashCost && !p.dead && !game.lock ? 1 : 0;
    UI.br = damp(UI.br, q, q ? 20 : 8, dt);
    if (UI.br > 0.05) {
      const [u, v] = toScreen(p.x, p.y, p.z), X = Math.round(u * UI.w), Y = Math.round(v * UI.h) + 4;
      context.globalAlpha = a0 * UI.br;
      rect(X - 8, Y, 17, 4, "#120d20");
      rect(X - 7, Y + 1, 15, 2, p.stamina <= 0 ? "#7a3048" : "#24304a");
      rect(X - 7, Y + 1, 15 * clamp(p.stamina / PLAYER_CONFIG.dashCost, 0, 1), 2, "#58c0a8");
      context.globalAlpha = 1;
    }
  };
  var wayToLost = () => {
    if (game.lost && !game.dead) {
      const l = game.lost, [u, v] = toScreen(l.x, l.y, l.z + 0.6), m = 0.035;
      if (u < 0 || u > 1 || v < 0 || v > 1) {
        const dx = u - 0.5, dy = v - 0.5, k = (0.5 - m) / Math.max(Math.abs(dx), Math.abs(dy));
        const X = Math.round((0.5 + dx * k) * UI.w), Y = Math.round((0.5 + dy * k) * UI.h), b = Math.sin(UI.t * 5) > 0.2 ? 1 : 0;
        context.globalAlpha = 0.62 + 0.3 * Math.sin(UI.t * 3.1);
        for (let i = -3; i < 4; i++) rect(X + i, Y - (3 - Math.abs(i)), 1, 7 - 2 * Math.abs(i), "#e8862e");
        rect(X - 1, Y - 1, 3, 3, "#ffd58a");
        rect(X, Y - 4 - b, 1, 2, "#ffc35e");
        context.globalAlpha = 1;
      }
    }
  };
  var edgeArrow = () => {
    const e = view.edgeUI;
    if (e && (e.k > 0.04 || e.look)) {
      context.globalAlpha = e.look ? 0.72 : 1;
      const [u, v] = toScreen(e.x, e.y, e.z);
      const X = Math.round(u * UI.w), Y = Math.round(v * UI.h), col2 = `rgb(${e.c.join()})`;
      if (!e.look) {
        rect(X - 6, Y + 7, 13, 3, "#120d20");
        rect(X - 5, Y + 8, 11 * e.k, 1, col2);
        if (e.loss > 0 && !e.dead) text("-" + e.loss, X + 9, Y - 9, col2);
      }
      if (e.dead)
        for (let i = -3; i < 4; i++) {
          rect(X + i, Y + 1 + i, 2, 1, col2);
          rect(X + i, Y + 1 - i, 2, 1, col2);
        }
      else {
        rect(X - 1, Y - 1, 3, 4, col2);
        rect(X - 3, Y + 2, 7, 1, col2);
        rect(X - 2, Y + 3, 5, 1, col2);
        rect(X, Y + 4, 1, 1, col2);
      }
      context.globalAlpha = 1;
    }
  };
  var bossBar = (dt) => {
    const b = game.boss;
    if (b && game.bossOn && !b.dead) {
      UI.bh = UI.bh === void 0 ? 1 : UI.bh;
      const q = b.health / b.maxHealth;
      UI.bh = Math.max(q, UI.bh - dt * 0.14);
      const Wb = UI.padTop ? clamp(UI.w - 260, 120, 260) : Math.min(260, UI.w - 70), X = Math.round((UI.w - Wb) / 2), Y = UI.h - (UI.padTop ? 13 : 20);
      text("火喰鳥", X, Y - 19, "#ffd9b0");
      rect(X - 1, Y - 1, Wb + 2, 7, "#120d20");
      rect(X, Y, Wb, 5, "#33203c");
      rect(X, Y, Wb * UI.bh, 5, "#ffd9b0");
      rect(X, Y, Wb * q, 5, "#e0326e");
      rect(X, Y, Wb * q, 1, "#ff8ab0");
    } else UI.bh = void 0;
  };
  var hud = (dt) => {
    const p = game.player, sig = p.drops * 97 + Math.floor(p.ammo) * 13 + p.sparks, busy = p.health < p.maxHealth - 0.5 || p.stamina < p.maxStamina * 0.97 || p.edge || p.look || game.gainTime > 0 || game.bossOn || sig !== UI.hudS || game.foes.some((f) => f.alert && !f.dead && Math.hypot(f.x - p.x, f.y - p.y) < 14);
    UI.hudS = sig;
    UI.calm = busy ? 0 : UI.calm + dt;
    const a0 = UI.hudA = damp(
      UI.hudA,
      game.lock || game.ended || p.action === "rest" ? 0 : UI.calm > 5 ? 0.26 : 1,
      UI.calm > 5 ? 1.6 : 7,
      dt
    );
    if (a0 < 0.02) return;
    context.globalAlpha = a0;
    const x = 10, y = 9;
    const hm = p.maxHealth, W = Math.round(66 + (hm - 100) * 0.55), k = clamp(p.health / hm, 0, 1);
    UI.hpGhost = UI.hpGhost > p.health ? Math.max(p.health, UI.hpGhost - dt * (game.time - p.lastHit > 0.5 ? 60 : 0)) : p.health;
    hudLife(p, x, y, hm, W, k);
    hudBreath(p, a0, x, y, dt);
    hudBag(p, a0, x, y);
    context.globalAlpha = 1;
    foeBars();
    breathAtFeet(p, a0, dt);
    wayToLost();
    edgeArrow();
    bossBar(dt);
  };

  // src/view/ui/lessons.ts
  var HINT = {
    // key: [touch, keyboard, pad]
    move: ["左のスティックで移動", "WASDで移動", "左スティックで移動"],
    attack: ["剣のボタンで攻撃 長押しで溜め攻撃", "Jか左クリックで攻撃 長押しで溜め攻撃", "Xで攻撃 長押しで溜め攻撃"],
    dash: ["足のボタンで回避", "Spaceで回避", "Aで回避"],
    heal: ["雫のボタンで回復", "Rで回復", "Bで回復"],
    shoot: ["弾のボタンで光弾を撃つ", "Lか右クリックで光弾を撃つ", "RTで光弾を撃つ"],
    leap: ["回避で 狭い隙間を飛び越せる"],
    hop: ["崖に向かって歩き続けると 飛び降りる"],
    plunge: ["飛び降りながら斬ると 威力が増す"]
  };
  var showHint = (n, dt) => {
    if (n !== "move") {
      const h = UI.hint, e = n === "hop" || n === "plunge" || n === "leap";
      h[n + "S"] = (h[n + "S"] || 0) + dt;
      if (h[n + "S"] > (e ? 3 : 8)) {
        if (e || h[n + "R"]) h[n] = 2;
        else {
          h[n + "R"] = 1;
          h[n + "S"] = 2;
          h[n + "M"] = UI.t + 80;
        }
      }
    }
    const q = HINT[n], s = q[In.dev === "touch" ? 0 : In.dev === "pad" ? 2 : 1] || q[0], i = s.indexOf(" "), ls = In.dev === "touch" && UI.w > UI.h && i > 0 && width(s) > UI.w * 0.5 ? [s.slice(0, i), s.slice(i + 1)] : [s];
    context.globalAlpha = clamp01((UI.hT - 0.4) * 4) * 0.95;
    const w = Math.max(...ls.map((q2) => width(q2))) + 20, H = 3 + ls.length * 19, y = Math.round(low() - H);
    box((UI.w - w) / 2, y, w, H, 0.8);
    ls.forEach((q2, i2) => text(q2, UI.w / 2, y + 1 + i2 * 19, "#e6f6f8", { al: "c" }));
    context.globalAlpha = 1;
  };
  var hints = (dt) => {
    const p = game.player, h = UI.hint, S3 = game.stats, near2 = (r, f) => game.foes.some((q) => !q.dead && !q.hidden && q.alert && Math.hypot(q.x - p.x, q.y - p.y) < r && (!f || f(q)));
    if (p.action === "run" && S3.time > 0.8) h.move = 2;
    if (S3.swings) h.attack = 2;
    if (S3.dash) h.dash = 2;
    if (S3.heals) h.heal = 2;
    if (S3.shots) h.shoot = 2;
    if (S3.plunge) h.plunge = 2;
    if (S3.leap) h.leap = 2;
    if (p.action === "fall" && p.fallStartZ - p.z > 0.6) h.hop = 2;
    const hold = (k, on) => {
      if (h[k] === 2) return false;
      if (on) h[k + "E"] = UI.t + 4;
      return (h[k + "E"] || 0) > UI.t;
    };
    const leap = hold("leap", p.edge && p.edge.leap), hop = !leap && hold(
      "hop",
      [p.edge, p.look].some((e) => e && e.drop > 0.7 && !e.dead && !e.wet)
    ), plunge = hold(
      "plunge",
      !hop && h.hop === 2 && [p.edge, p.look].some(
        (e) => e && e.drop > 1.3 && !e.dead && !e.wet && game.foes.some(
          (f) => !f.dead && !f.hidden && f.z < p.z - 1.2 && Math.abs(f.z - e.z) < 1 && Math.hypot(f.x - e.x, f.y - e.y) < 2.4
        )
      )
    );
    const due = (k) => h[k] !== 2 && !((h[k + "M"] || 0) > UI.t);
    let n = null;
    if (h.move !== 2) n = "move";
    else if (game.bossOn) n = due("heal") && p.health < 55 && !p.dead && p.drops > 0 ? "heal" : null;
    else if (leap) n = "leap";
    else if (hop) n = "hop";
    else if (plunge) n = "plunge";
    else if (due("heal") && p.health < 55 && !p.dead && p.drops > 0) n = "heal";
    else if (due("attack") && p.x > 36) n = "attack";
    else if (due("dash") && (p.x > 48 || near2(6))) n = "dash";
    else if (due("shoot") && p.ammo >= 1 && near2(11, (q) => q.type === "thrower" || q.type === "archer")) n = "shoot";
    if (n !== UI.hn) {
      UI.hn = n;
      UI.hT = 0;
    }
    UI.hT += dt;
    UI.teach = !game.prompt && !UI.msg && !game.lock && UI.hT > 0.4 ? n : null;
    if (!n || !UI.teach) return;
    showHint(n, dt);
  };

  // src/view/ui/ending.ts
  var ending = () => {
    const e = game.ending;
    if (!e || !e.pictureDone) return;
    const a = clamp01((e.time - 9.4) * 0.7);
    if (a <= 0) return;
    context.globalAlpha = a;
    const s = game.stats, m = Math.floor(s.time / 60), sec = Math.floor(s.time % 60);
    const countFinds = (items) => items.filter((i) => i.kind !== "spark" && i.kind !== "mem").length, got = countFinds(game.items.filter((i) => i.got)), all = countFinds(game.level.items);
    const L2 = [
      [
        "時間",
        (game.loop ? "二三四五六七八九"[game.loop - 1] + "周目　" : "") + m + "分" + String(sec).padStart(2, "0") + "秒"
      ],
      ["倒れた回数", String(s.deaths)],
      ["町の記憶", countMemories().join(" / ")],
      ["見つけた物", got + " / " + all],
      [
        "開いた道",
        ["s1", "s2", "s3", "s4", "s5", "court", "plank", "shrine", "house"].filter((k) => game.flags[k]).length + " / 9"
      ],
      [
        "灯した明かり",
        game.objects.filter((o) => o.type === "post" && o.flag && o.activated).length + " / " + game.level.postCount
      ]
    ];
    const up2 = UI.w <= UI.h, w = up2 ? Math.min(UI.w - 10, 332) : 186, h = up2 ? 76 : 138, x = Math.round(up2 ? (UI.w - w) / 2 : UI.w - w - 14), y = UI.h - h - 26;
    if (up2) {
      if (game.loop) L2[0][0] = "";
      L2[5][0] = "明かり";
    }
    box(x, y, w, h, 0.8);
    L2.forEach((r, i) => {
      const q = up2 ? w / 2 : w, X = x + (up2 && i & 1 ? q : 0), Y = y + 6 + (up2 ? i >> 1 : i) * 21;
      text(r[0], X + 10, Y, "#c8bcdc");
      text(q < 150 ? r[1].replace(" / ", "/") : r[1], X + q - 10, Y, "#ffe2b0", { al: "r" });
    });
    if (e.time > 13) {
      context.globalAlpha = a * (0.6 + 0.4 * Math.sin(UI.t * 3));
      text(
        In.dev === "touch" ? "タップで タイトルへ" : In.dev === "pad" ? "Aで タイトルへ" : "Enterで タイトルへ",
        x + w / 2,
        y + h + 3,
        "#fff0d8",
        { al: "c" }
      );
      hit(0, 0, UI.w, UI.h, () => UI.toTitle());
      UI.items = [{ s: "", f: () => UI.toTitle() }];
    }
    context.globalAlpha = 1;
  };

  // src/view/ui/title.ts
  var LG2 = null;
  var logo = (cx, y, sz) => {
    if (!LG2 || LG2.sz !== sz) {
      const a = glyphs("残", "#fff0d8", sz, "min"), b = glyphs("灯", "#fff0d8", sz, "min"), sh = ["残", "灯"].map((ch) => glyphs(ch, "#3a1430", sz, "min"));
      const k = document.createElement("canvas");
      k.width = b.w;
      k.height = b.h;
      const q = k.getContext("2d");
      q.drawImage(b.k, 0, 0);
      const im = q.getImageData(0, 0, b.w, b.h), d = im.data, seen2 = new Uint8Array(b.w * b.h);
      for (let i = 0; i < seen2.length; i++) {
        if (seen2[i] || !d[i * 4 + 3]) continue;
        const st = [i], cells = [];
        seen2[i] = 1;
        let mx = 0;
        while (st.length) {
          const c0 = st.pop();
          cells.push(c0);
          const X2 = c0 % b.w, Y = c0 / b.w | 0;
          mx = Math.max(mx, X2);
          for (let v = -1; v < 2; v++)
            for (let u = -1; u < 2; u++) {
              const XX = X2 + u, YY = Y + v, n = YY * b.w + XX;
              if (XX >= 0 && YY >= 0 && XX < b.w && YY < b.h && !seen2[n] && d[n * 4 + 3]) {
                seen2[n] = 1;
                st.push(n);
              }
            }
        }
        if (mx < b.w * 0.72)
          for (const c0 of cells) {
            const t = (c0 / b.w | 0) / b.h;
            d[c0 * 4] = 255;
            d[c0 * 4 + 1] = Math.round(lerp(214, 122, t));
            d[c0 * 4 + 2] = Math.round(lerp(120, 44, t));
          }
      }
      q.putImageData(im, 0, 0);
      LG2 = { sz, a, b: k, sh };
    }
    const gap = 12, X = Math.round(cx - (LG2.a.w + gap + LG2.b.width) / 2), x2 = X + LG2.a.w + gap;
    const g = context.createRadialGradient(
      x2 + LG2.b.width * 0.34,
      y + sz * 0.62,
      2,
      x2 + LG2.b.width * 0.34,
      y + sz * 0.62,
      sz * 0.9
    ), al = context.globalAlpha;
    g.addColorStop(0, "rgba(255,150,60,.34)");
    g.addColorStop(1, "rgba(255,120,40,0)");
    context.globalAlpha = al * (0.86 + 0.14 * Math.sin(UI.t * 7) * Math.sin(UI.t * 2.3));
    context.fillStyle = g;
    context.fillRect(x2 - sz, y - sz * 0.4, sz * 2.6, sz * 2);
    context.globalAlpha = al;
    for (const [k, xx] of [
      [LG2.sh[0].k, X],
      [LG2.sh[1].k, x2]
    ]) {
      context.drawImage(k, xx + 1, y + 2);
      context.drawImage(k, xx + 2, y + 2);
    }
    context.drawImage(LG2.a.k, X, y);
    context.drawImage(LG2.b, x2, y);
  };
  var title = () => {
    const t = UI.t - UI.t0, W = UI.w, H = UI.h;
    const g = context.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(12,8,26,.45)");
    g.addColorStop(0.45, "rgba(12,8,26,.12)");
    g.addColorStop(1, "rgba(12,8,26,.72)");
    context.fillStyle = g;
    context.fillRect(0, 0, W, H);
    const port = H > W;
    const sz = Math.min(port ? 84 : 78, H * 0.3 | 0), y = Math.round(H * (port ? 0.16 : 0.13));
    context.globalAlpha = clamp01(t * 0.8);
    const lx = W / 2;
    logo(lx, y, sz);
    context.globalAlpha = clamp01(t * 0.8 - 0.4);
    text(
      UI.confirm === 2 ? "持ち物と成長は そのまま　敵は 強くなる" : UI.confirm ? "今の記録は消えます" : "Z A N T O",
      lx,
      y + sz * 1.22,
      "#f0a878",
      { al: "c" }
    );
    const l = 62 * easeOut(clamp01(t * 0.7 - 0.3));
    rect(lx - l, y + sz * 1.22 + 22, l * 2, 1, "#f0a878");
    context.globalAlpha = clamp01((t - (UI.seen0 ? 0 : 0.5)) * 2);
    if (t > 1.2) UI.seen0 = 1;
    if (context.globalAlpha > 0) {
      const nth = "二三四五六七八九"[(UI.won || 1) - 1] || "次の", items = UI.confirm === 2 ? [
        {
          s: nth + "周目を 始める",
          f: () => {
            UI.confirm = 0;
            UI.loop();
          }
        },
        {
          s: "やめる",
          f: () => {
            UI.confirm = 0;
            UI.sel = 0;
          }
        }
      ] : UI.confirm ? [
        {
          s: "はじめからやり直す",
          f: () => {
            UI.confirm = 0;
            UI.newGame();
          }
        },
        {
          s: "やめる",
          f: () => {
            UI.confirm = 0;
            UI.sel = 0;
          }
        }
      ] : [
        ...UI.hasSave ? [{ s: "つづきから", f: () => UI.cont() }] : [],
        ...UI.hasSave && UI.won ? [
          {
            s: nth + "周目へ",
            f: () => {
              UI.confirm = 2;
              UI.sel = 0;
            }
          }
        ] : [],
        {
          s: "はじめから",
          f: () => {
            if (UI.hasSave) {
              UI.confirm = 1;
              UI.sel = 1;
            } else UI.newGame();
          }
        },
        { s: "設定", f: () => openScreen("settings") }
      ];
      const w = UI.confirm ? 230 : 150, lh = rowH(items.length + (port ? 3 : 4), 22), my = Math.round(Math.min(Math.max(H * (port ? 0.56 : 0.6), y + sz * 1.22 + 30), H - lh * items.length - 6)), mx = Math.round((W - w) / 2);
      box(mx - 6, my - 4, w + 12, lh * items.length + 6, 0.62);
      menu(items, mx, my, w, { lh });
      if (UI.noSave) text("閉じると 記録は消えます", W / 2, 4, "#c8bcdc", { al: "c" });
    }
    context.globalAlpha = 1;
    if (In.dev === "key" && !document.hasFocus())
      text("クリックすると 操作できます", W / 2, H - 22, "#fff0d8", { al: "c" });
    UI.back = () => {
      UI.confirm = 0;
    };
  };

  // src/view/ui/memory_page.ts
  var MS = null;
  var show = (m, t) => {
    const W = 150, H = 58;
    if (!MS) {
      const k2 = document.createElement("canvas");
      k2.width = W;
      k2.height = H;
      const x = k2.getContext("2d");
      MS = { k: k2, x, st: new Stage(256, 160), im: x.createImageData(W, H) };
    }
    const d = new Uint32Array(MS.im.data.buffer), st = MS.st;
    d.fill(0);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const g = y > H - 22 ? 1 - Math.hypot((x - W / 2) / 78, (y - H + 13) / 15) : 0;
        if (g > 0 && (x * 7 + y * 13) % 11 / 11 < g * 0.8) d[y * W + x] = 4280949818;
      }
    const end = m.length + 0.6, k = clamp01(t * 2.2) * clamp01((end - t) * 1.6);
    m.actors.map((o, i) => {
      const q = memPose(o, clamp(t, 0, m.length), UI.t, i * 0.37), f = (o.appearAt === void 0 ? 1 : clamp01((t - o.appearAt) * 3.2)) * (o.leaveAt === void 0 ? 1 : clamp01((o.leaveAt - t) * 3.2)) * k;
      return { o, q, f };
    }).sort((a, b) => a.q.y + a.q.z * 0.5 - b.q.y - b.q.z * 0.5).forEach(({ o, q, f }) => {
      if (f < 0.05) return;
      st.reset();
      const e = st.cell(...memCell(o));
      if (!e) return;
      PUP[memKind(o)](st.p, q.s);
      const X = Math.round(W / 2 + q.x * 16 + e.ox), Y = Math.round(H - 14 + (q.y - q.z) * 16 + e.oy), P = st.p;
      for (let j = 0; j < e.h; j++) {
        const yy = Y + j;
        if (yy < 0 || yy >= H) continue;
        for (let i = 0; i < e.w; i++) {
          const xx = X + i;
          if (xx < 0 || xx >= W) continue;
          const v = P.d[(e.v + j) * P.w + e.u + i];
          if (v && (f > 0.98 || (i * 5 + j * 3 & 7) / 8 < f)) d[yy * W + xx] = v | 4278190080;
        }
      }
    });
    MS.x.putImageData(MS.im, 0, 0);
    return MS.k;
  };
  var memPage = (dt) => {
    const L2 = MEMS, n = L2.length, w = Math.min(316, UI.w - 8), sc = Math.max(1, Math.floor((w - 12) / 150)), big = UI.h < 250 ? 1.5 : sc, vw = Math.round(150 * big), vh = Math.round(58 * big), lh = rowH(8.4, 24), h = 46 + vh + 8 + 24 + 50 + lh, [x, y] = panel(w, h, "町の記憶"), [a, all] = countMemories();
    text(a + " / " + all, x + w - 12, y + 12, "#a89cc0", { al: "r" });
    const S3 = UI.sel % n, m = L2[S3], got = (i) => {
      const q = game.items.find((q2) => q2.id === L2[i].id);
      return q && q.got;
    };
    UI.mlast = m.id;
    UI.mt += dt;
    if (UI.mt > m.length + 1.2) UI.mt = 0;
    const X = Math.round(UI.w / 2 - vw / 2), Y = y + 43;
    rect(X, Y, vw, vh, "#0e0a1e");
    if (got(S3)) context.drawImage(show(m, UI.mt), X, Y, vw, vh);
    else {
      text("まだ 見つけていない", UI.w / 2, Y + vh / 2 - 20, "#6a608c", { al: "c" });
      const z = placeOf(game.level.items.find((i) => i.id === m.id));
      if (z) text(z + "の どこかにある", UI.w / 2, Y + vh / 2, "#6a608c", { al: "c" });
    }
    rect(X, Y, vw, 1, "#4a4170");
    rect(X, Y + vh - 1, vw, 1, "#4a4170");
    const cw = Math.floor((w - 16) / n), cx = Math.round(UI.w / 2 - cw * n / 2), cy = Y + vh + 5;
    L2.forEach((q, i) => {
      const on = i === S3, u = cx + i * cw + (cw >> 1);
      if (on) rect(u - (cw >> 1), cy - 1, cw, 21, "rgba(243,154,69,.26)");
      if (got(i)) {
        const b = on && UI.t * 6 & 1;
        rect(u - 1, cy + 3 - (b ? 1 : 0), 2, 3, "#ffd58a");
        rect(u - 2, cy + 6, 4, 6, "#f39a45");
        rect(u - 1, cy + 8, 2, 4, "#fff6da");
        rect(u - 3, cy + 13, 6, 2, "#6c4630");
      } else rect(u - 1, cy + 9, 2, 2, "#5c5078");
      hit(cx + i * cw, cy - 6, cw, 32, () => {
        UI.sel = i;
        UI.mt = 0;
        game.sfx("uiMove");
      });
    });
    if (got(S3))
      m.text.split("\n").forEach(
        (q, i) => text(q, UI.w / 2, cy + 24 + i * 22, "#ffe6bc", { al: "c", font: "min", size: w < 290 ? 14 : 16 })
      );
    hit(X, Y, vw / 2, vh, () => {
      UI.sel = (S3 + n - 1) % n;
      UI.mt = 0;
      game.sfx("uiMove");
    });
    hit(X + vw / 2, Y, vw / 2, vh, () => {
      UI.sel = (S3 + 1) % n;
      UI.mt = 0;
      game.sfx("uiMove");
    });
    const by = y + h - lh - 4;
    rect(x + 8, by, w - 16, lh - 2, "rgba(243,154,69,.12)");
    text("戻る", x + 20, by + 1 + (lh - 22) / 2, "#fff2d8");
    UI.back = () => {
      const q = UI.cell;
      openScreen("bag", GRID.length + ((GRID[q] === "ember" || GRID[q] === "mask") && game.player.has[GRID[q]] ? 1 : 0));
      UI.cell = q;
    };
    hit(x, by, w, lh, () => {
      game.sfx("uiOk");
      UI.back();
    });
    UI.items = L2.map((q) => ({ s: q.text }));
  };

  // src/view/ui/ui.ts
  var drawUi = (dt) => {
    UI.t += dt;
    UI.hits.length = 0;
    context.clearRect(0, 0, UI.w, UI.h);
    const m = UI.mode;
    UI.items = null;
    if (m === "play" || m === "rest" || m === "pause" || m === "controls" || m === "found" || m === "bag" || m === "mem" || m === "settings" && UI.from !== "title") {
      if (!game.ended) {
        hud(dt);
        if (m === "play") {
          if (game.memory) memo(dt);
          else {
            prompt(dt);
            hints(dt);
          }
          messages(dt);
        }
        dead();
      } else {
        if (game.memory) memo(dt);
        ending();
      }
    }
    if (m === "title") title();
    else if (m === "rest") rest();
    else if (m === "pause") pause2();
    else if (m === "bag") bag();
    else if (m === "mem") memPage(dt);
    else if (m === "found") found();
    else if (m === "settings") settings();
    else if (m === "controls") controls();
  };

  // src/view/audio/random.ts
  var TAU2 = Math.PI * 2;
  var mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  var rs = 523124044;
  var seedRandom = (seed) => {
    rs = seed | 0;
  };
  var rn = () => {
    rs ^= rs << 13;
    rs ^= rs >>> 17;
    rs ^= rs << 5;
    return rs * 4656612873077393e-25;
  };
  var r1 = () => rn() * 0.5 + 0.5;
  var rr = (a, b) => a + (b - a) * (rn() * 0.5 + 0.5);

  // src/view/audio/samples.ts
  var makers = (C2) => {
    const W = new Float32Array(32768);
    {
      let r = 625341585;
      for (let i = 0; i < 32768; i++) {
        r ^= r << 13;
        r ^= r >>> 17;
        r ^= r << 5;
        W[i] = r * 4656612873077393e-25;
      }
    }
    const mono = (n, sr, f0 = 0) => {
      const b = C2.createBuffer(1, n | 0, sr);
      b.f0 = f0;
      return b;
    };
    const norm = (d, fade = 200) => {
      const n = d.length;
      let m = 1e-9;
      for (let i = 0; i < n; i++) {
        const a = d[i];
        if (a > m) m = a;
        else if (-a > m) m = -a;
      }
      m = 1 / m;
      for (let i = 0; i < n; i++) d[i] *= m;
      for (let i = 0; i < fade; i++) d[n - 1 - i] *= i / fade;
    };
    const ring = (d, s, w, a, t) => {
      const n = Math.min(d.length, s + (t * 1.15 | 0)), r = Math.exp(-6.91 / t), c = 2 * r * Math.cos(w), q = -r * r;
      let y2 = 0, y1 = a * r * Math.sin(w);
      for (let i = s + 1; i < n; i++) {
        d[i] += y1;
        const y = c * y1 + q * y2;
        y2 = y1;
        y1 = y;
      }
    };
    const dust = (d, s, a, t, sm = 1) => {
      const w = W, n = Math.min(d.length, s + (t * 7 | 0)), k = Math.exp(-1 / t), o = s * 7 + 101 & 32767;
      let l = 0;
      for (let i = s; i < n; i++) {
        l += (w[i * 5 + o & 32767] - l) * sm;
        d[i] += l * a;
        a *= k;
      }
    };
    const body = (dur, modes, blow = 0.5, bt = 2e-3, f0 = 0, sr = 24e3) => {
      const b = mono(dur * sr, sr, f0), d = b.getChannelData(0);
      for (const [f, a, t] of modes) ring(d, 0, TAU2 * f / sr, a, t * sr);
      if (blow) dust(d, 0, blow, bt * sr);
      norm(d);
      return b;
    };
    const skin = (dur, f0, up2, tau, dec, ov, slap, st, dr, sr = 12e3, hr = 0, hl = 0, hd = 0.05) => {
      const n = dur * sr | 0, b = mono(n, sr, f0), d = b.getChannelData(0), w = W, kt = Math.exp(-1 / (tau * sr)), k1 = Math.exp(-1 / (dec * sr)), k2 = Math.exp(-1 / (dec * 0.36 * sr)), ks = Math.exp(-1 / (st * sr)), c = TAU2 / sr;
      let p = 0, u = up2, e1 = 1, e2 = ov, e3 = hl, s = slap, l = 0;
      const k3 = Math.exp(-1 / (hd * sr));
      for (let i = 0; i < n; i++) {
        p += c * (f0 + u);
        u *= kt;
        l += (w[i * 3 & 32767] * s - l) * 0.5;
        let x = dr * (Math.sin(p) * e1 + Math.sin(p * 1.593 + 0.4) * e2 + (e3 > 2e-3 ? Math.sin(p * hr) * e3 : 0) + l);
        e1 *= k1;
        e2 *= k2;
        e3 *= k3;
        s *= ks;
        x = x > 2.6 ? 2.6 : x < -2.6 ? -2.6 : x;
        const q = x * x;
        d[i] = x * (27 + q) / (27 + 9 * q);
      }
      norm(d);
      return b;
    };
    return {
      pink: () => {
        const n = 28800, b = mono(n, 24e3), d = b.getChannelData(0), W_ = W;
        let x = 0, y = 0, z = 0, j = 5;
        for (let i = -600; i < n; i++) {
          j = j + 7 & 32767;
          const w = W_[j];
          x = 0.99765 * x + w * 0.099046;
          y = 0.963 * y + w * 0.2965164;
          z = 0.57 * z + w * 1.0526913;
          if (i >= 0) d[i] = (x + y + z + w * 0.1848) * 0.3;
        }
        for (let i = 0; i < 500; i++) {
          const k = i / 500;
          d[n - 500 + i] = d[n - 500 + i] * (1 - k) + d[i] * k;
        }
        return b;
      },
      white: () => {
        const b = mono(32768, 32e3);
        b.getChannelData(0).set(W);
        return b;
      },
      // sparse grains: embers, grit, paper
      crk: () => {
        const n = 24e3, b = mono(n, 24e3), d = b.getChannelData(0), w = W;
        let j = 3, k = 0, a = 0, r = 0, l = 0, q = 0;
        for (let i = 0; i < n; i++) {
          if (i >= k) {
            const u = w[j++], v = w[j++] * 0.5 + 0.5;
            a = u * u * u;
            r = 1 - 1 / (3 + v * 9);
            q = 0.35 + v * 0.6;
            k = i + 2 - Math.log(w[j++] * 0.5 + 0.500001) * 118;
          }
          l += (w[i * 5 & 32767] - l) * q;
          d[i] = l * a;
          a *= r;
        }
        norm(d, 0);
        return b;
      },
      wood: () => body(
        0.24,
        [
          [262, 1, 0.15],
          [418, 0.72, 0.11],
          [655, 0.5, 0.085],
          [1010, 0.34, 0.06],
          [1530, 0.26, 0.045],
          [2240, 0.16, 0.03]
        ],
        0.7,
        18e-4
      ),
      wood2: () => body(
        0.26,
        [
          [214, 1, 0.17],
          [371, 0.8, 0.12],
          [548, 0.4, 0.1],
          [893, 0.42, 0.06],
          [1310, 0.2, 0.05],
          [2710, 0.16, 0.025]
        ],
        0.9,
        14e-4
      ),
      stone: () => body(
        0.16,
        [
          [388, 0.9, 0.06],
          [702, 0.8, 0.05],
          [1165, 0.7, 0.042],
          [1720, 0.55, 0.036],
          [2560, 0.4, 0.028],
          [3480, 0.3, 0.02]
        ],
        1.6,
        32e-4
      ),
      stone2: () => body(
        0.17,
        [
          [305, 0.9, 0.07],
          [610, 0.7, 0.055],
          [980, 0.75, 0.045],
          [1490, 0.5, 0.036],
          [2210, 0.45, 0.03],
          [4020, 0.3, 0.018]
        ],
        1.8,
        26e-4
      ),
      metal: () => body(
        0.75,
        [
          [571, 0.8, 0.62],
          [1213, 0.7, 0.5],
          [1337, 0.5, 0.44],
          [1893, 0.6, 0.4],
          [2684, 0.5, 0.32],
          [3541, 0.36, 0.24],
          [4460, 0.28, 0.17],
          [6120, 0.16, 0.1]
        ],
        0.8,
        12e-4
      ),
      tile: () => body(
        0.13,
        [
          [1240, 0.9, 0.085],
          [1985, 0.8, 0.07],
          [2930, 0.6, 0.055],
          [4310, 0.45, 0.04],
          [5720, 0.3, 0.025]
        ],
        1.1,
        12e-4
      ),
      // a shower of small stones, dense at first
      debris: () => {
        const n = 22e3, b = mono(n, 24e3), d = b.getChannelData(0), w = W;
        for (let g = 0; g < 46; g++) {
          const u = w[g * 3 + 500] * 0.5 + 0.5, v = w[g * 3 + 501] * 0.5 + 0.5, f = 420 + 2500 * (w[g * 3 + 502] * 0.5 + 0.5), s = u * Math.sqrt(u) * n * 0.92 | 0, a = v * v * (1.15 - u);
          ring(d, s, TAU2 * f / 24e3, a, 260 + 5e5 / f);
          dust(d, s, a * 0.9, 40, 0.6);
        }
        norm(d);
        return b;
      },
      // a paper lantern tearing: noise in jerks, each a little higher than the last
      paper: () => {
        const n = 7200, b = mono(n, 24e3), d = b.getChannelData(0), w = W;
        let g = 0, t = 0.7, l = 0, h = 0, nx = 60;
        for (let i = 0; i < n; i++) {
          const u = i / n;
          if (i > nx) {
            const r = w[i] * 0.5 + 0.5;
            t = r * Math.sqrt(r);
            nx = i + 40 + 200 * (w[i + 1] * 0.5 + 0.5);
          }
          g += (t - g) * 0.025;
          t *= 0.9985;
          l += (w[i * 5 & 32767] - l) * (0.35 + u * 0.5);
          h += (l - h) * 0.06;
          d[i] = (l - h) * (g + 0.06) * (1 - u * 0.6);
        }
        norm(d);
        return b;
      },
      // instruments
      kal: () => body(
        1.15,
        [
          [415.305, 1, 1.25],
          [832.5, 0.16, 0.5],
          [1246, 0.1, 0.26],
          [2255, 0.3, 0.12],
          [3702, 0.12, 0.05]
        ],
        0.26,
        12e-4,
        415.305
      ),
      mar: () => body(
        0.7,
        [
          [207.652, 1, 0.62],
          [830.6, 0.5, 0.22],
          [2010, 0.3, 0.08],
          [3300, 0.14, 0.035]
        ],
        0.6,
        16e-4,
        207.652
      ),
      bel: () => body(
        2.7,
        [
          [1108.73, 1, 2.8],
          [2219, 0.34, 1.6],
          [3318, 0.22, 0.9],
          [4668, 0.17, 0.5],
          [6021, 0.1, 0.3],
          [7540, 0.06, 0.16]
        ],
        0.12,
        8e-4,
        1108.73
      ),
      // a large bronze bell on B flat: hum, prime, minor third, fifth and a cloud above; the split pairs make it breathe
      bell: () => body(
        6,
        [
          [0.5, 0.5, 7.5],
          [0.5036, 0.3, 7.5],
          [1, 0.8, 5.2],
          [1.189, 0.8, 4.6],
          [1.1935, 0.5, 4.4],
          [1.5, 0.34, 2.6],
          [2, 1, 3],
          [2.007, 0.5, 2.8],
          [2.51, 0.34, 1.8],
          [2.66, 0.3, 1.5],
          [3.01, 0.6, 1.7],
          [4.17, 0.5, 1.1],
          [5.43, 0.36, 0.75],
          [6.79, 0.26, 0.55],
          [8.21, 0.18, 0.4]
        ].map(([r, a, t]) => [116.54 * r, a, t]),
        0,
        1e-3,
        116.54,
        8e3
      ),
      str: () => {
        const n = 26e3, P = 172, b = mono(n, 24e3, 24e3 / (P + 0.5)), d = b.getChannelData(0), w = W;
        let l = 0, a = 0;
        for (let i = 0; i < P; i++) {
          l += (w[i + 700] - l) * 0.3;
          d[i] = l;
        }
        for (let i = P - 1; i >= 31; i--) d[i] -= d[i - 31] * 0.85;
        for (let i = 0; i < P; i++) a += d[i] / P;
        for (let i = 0; i < P; i++) d[i] -= a;
        d[P] = d[0];
        for (let i = P + 1; i < n; i++) d[i] = (d[i - P] + d[i - P - 1]) * 0.49825;
        norm(d, 1200);
        return b;
      },
      taiko: () => skin(0.8, 64, 74, 0.028, 0.18, 0.6, 2.6, 0.014, 1.7, 12e3, 5.4, 0.75, 0.05),
      tom: () => skin(0.42, 122, 90, 0.02, 0.09, 0.6, 2, 0.01, 1.6, 12e3, 3.6, 0.7, 0.04),
      shime: () => skin(0.17, 472, 190, 0.012, 0.036, 0.6, 1.8, 9e-3, 1.4, 24e3),
      snr: () => {
        const b = skin(0.26, 182, 160, 8e-3, 0.034, 0.3, 0.8, 0.02, 1.3, 24e3), d = b.getChannelData(0), w = W, n = d.length;
        let l = 0, m = 0, e = 1.1, f = 0.3;
        for (let i = 0; i < n; i++) {
          const x = w[i * 5 + 9 & 32767];
          l += (x - l) * 0.22;
          m += (x - m) * 0.85;
          d[i] = d[i] * 0.6 + (m - l) * (e + f);
          e *= 0.99907;
          f *= 0.99962;
        }
        norm(d, 300);
        return b;
      },
      brush: () => {
        const n = 6e3, b = mono(n, 24e3), d = b.getChannelData(0), w = W;
        let l = 0, m = 0, e = 1;
        for (let i = 0; i < n; i++) {
          const x = w[i * 3 + 77 & 32767], u = (i - 3100) / 960;
          l += (x - l) * 0.3;
          m += (x - m) * 0.75;
          d[i] = (m - l) * (Math.min(1, i / 336) * e + 0.16 * Math.exp(-u * u)) * (0.75 + 0.25 * w[i]);
          e *= 0.99924;
        }
        norm(d, 300);
        return b;
      },
      hat: () => {
        const n = 1500, b = mono(n, 24e3), d = b.getChannelData(0), w = W;
        let l = 0, e = 1;
        for (let i = 0; i < n; i++) {
          const x = w[i * 3 + 7 & 32767];
          l += (x - l) * 0.5;
          d[i] = (x - l) * e * Math.min(1, i / 14);
          e *= 0.99697;
        }
        norm(d);
        return b;
      }
    };
  };
  var FIRST = ["pink", "white"];
  var render = (SR, n, f) => new Promise((ok, no) => {
    try {
      const O = new OfflineAudioContext(2, n, SR);
      f(O, O.createChannelMerger(2));
      O.oncomplete = (e) => ok(e.renderedBuffer);
      O.startRendering().catch(no);
    } catch (e) {
      no(e);
    }
  });
  var level = (b) => {
    let e = 0, n = 0;
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < d.length; i += 29) {
        e += d[i] * d[i];
        n++;
      }
    }
    return e / n;
  };
  var makeRoom = (SR, white) => render(SR, 1.75 * SR | 0, (O, m) => {
    const lp = O.createBiquadFilter(), w = O.createBuffer(2, 0.1 * SR | 0, SR), ws = O.createBufferSource(), wg = O.createGain(), tap = [0.0113, 0.5, 0.0191, -0.42, 0.0277, 0.36, 0.0369, -0.3, 0.0533, 0.26, 0.0713, -0.2];
    lp.type = "lowpass";
    lp.Q.value = -3;
    lp.frequency.setValueAtTime(7800, 0);
    lp.frequency.exponentialRampToValueAtTime(1500, 0.5);
    lp.frequency.exponentialRampToValueAtTime(620, 1.7);
    m.connect(lp);
    for (let c = 0; c < 2; c++) {
      const s = O.createBufferSource();
      s.buffer = white;
      s.loop = true;
      s.playbackRate.value = c ? 1.031 : 0.977;
      s.connect(m, 0, c);
      s.start(0, c ? 0.41 : 0.02);
      for (let i = 0; i < 12; i += 2) w.getChannelData(c)[tap[i] * (c ? 1.13 : 1) * SR | 0] = tap[i + 1];
    }
    for (const [v, t] of [
      [0.55, 0.55],
      [0.45, 1.75]
    ]) {
      const g = O.createGain(), p = g.gain;
      p.setValueAtTime(0, 0);
      p.setValueAtTime(0, 0.011);
      p.linearRampToValueAtTime(v, 0.024);
      p.exponentialRampToValueAtTime(v * 1e-3, 0.024 + t - 0.03);
      lp.connect(g);
      g.connect(O.destination);
    }
    ws.buffer = w;
    wg.gain.value = 13;
    ws.connect(wg);
    wg.connect(O.destination);
    ws.start(0);
  });
  var LOOP = 98304;
  var LEAD = 6144;
  var makeChoir = (SR) => render(SR, LEAD + LOOP, (O, m) => {
    const k0 = Math.round(207.652 * LOOP / SR), lp = O.createBiquadFilter(), l2 = O.createBiquadFilter();
    lp.type = l2.type = "lowpass";
    lp.frequency.value = 1500;
    l2.frequency.value = 4200;
    lp.Q.value = -5;
    l2.Q.value = -3;
    m.connect(lp);
    lp.connect(l2);
    l2.connect(O.destination);
    [
      [-7, 0.42],
      [-3, 0.6],
      [0, 1.15],
      [2, 0.62],
      [6, 0.42],
      [-6, 0.42],
      [-2, 0.62],
      [1, 1.15],
      [4, 0.6],
      [8, 0.38]
    ].forEach(([d, v], i) => {
      const o = O.createOscillator(), g = O.createGain();
      o.type = "sawtooth";
      o.frequency.value = (k0 + d) * SR / LOOP;
      g.gain.value = v;
      o.connect(g);
      g.connect(m, 0, i > 4 ? 1 : 0);
      o.start(i * 7919 % 1009 / 1009 * 0.05);
    });
  }).then((b) => {
    b.f0 = Math.round(207.652 * LOOP / SR) * SR / LOOP;
    b.k = 0.2 / Math.sqrt(level(b));
    return b;
  });

  // src/view/audio/scores.ts
  var prg = (...p) => Object.assign(p, { len: p.reduce((a, c) => a + c[0], 0) });
  var ln = (len, ...e) => {
    const r = Array.from({ length: len }, () => null);
    for (let i = 0; i < e.length; i += 3) (r[e[i]] ??= []).push([e[i + 1], e[i + 2]]);
    return Object.assign(r, { len });
  };
  var TD0 = 60 / 72 / 4;
  var TDB = 60 / 144 / 4;
  var TDC = 60 / 156 / 4;
  var TDD = 60 / 84 / 4;
  var M = [68, 73, 75, 80, 77, 75];
  var PLZ = prg(
    [32, 42, 49, 56, 58, 65],
    [16, 44, 49, 56, 58, 66],
    [16, 41, 48, 56, 63, 68],
    [32, 34, 49, 56, 60, 65],
    [16, 39, 49, 54, 58, 65],
    [8, 44, 49, 54, 58, 65],
    [8, 44, 48, 54, 58, 65],
    [16, 39, 54, 58, 61, 65],
    [16, 41, 51, 56, 60, 65],
    [16, 42, 49, 56, 58, 65],
    [16, 44, 49, 56, 58, 63],
    [16, 46, 53, 56, 61, 63],
    [16, 48, 53, 56, 58, 63],
    [32, 49, 54, 58, 61, 65]
  );
  var PLZ_EP = ln(
    256,
    6,
    68,
    0.5,
    8,
    73,
    0.55,
    10,
    75,
    0.6,
    14,
    80,
    0.74,
    19,
    77,
    0.6,
    22,
    75,
    0.56,
    100,
    78,
    0.55,
    102,
    77,
    0.5,
    106,
    73,
    0.46,
    112,
    75,
    0.5,
    196,
    73,
    0.5,
    198,
    75,
    0.55,
    200,
    80,
    0.7,
    208,
    77,
    0.58,
    211,
    75,
    0.54,
    226,
    73,
    0.6
  );
  var M_VAR = [M, M, [68, 73, 75, 82, 80, 77], [73, 75, 80, 84, 82, 80]];
  var M_AT = [6, 8, 10, 14, 19, 22];
  var PLZ_EP2 = ln(256, 54, 68, 0.45, 56, 75, 0.5, 58, 80, 0.6, 62, 84, 0.74, 67, 82, 0.56, 70, 80, 0.5);
  var PLZ_EP3 = ln(
    256,
    130,
    77,
    0.48,
    132,
    78,
    0.5,
    134,
    82,
    0.66,
    144,
    80,
    0.5,
    150,
    75,
    0.48,
    162,
    73,
    0.45,
    164,
    75,
    0.5,
    166,
    80,
    0.6,
    176,
    77,
    0.5,
    180,
    75,
    0.48
  );
  var PLZ_BEL = ln(
    256,
    34,
    82,
    0.4,
    37,
    85,
    0.45,
    42,
    87,
    0.55,
    50,
    84,
    0.42,
    78,
    89,
    0.5,
    81,
    87,
    0.42,
    86,
    84,
    0.5,
    92,
    85,
    0.4,
    118,
    90,
    0.45,
    122,
    89,
    0.4,
    126,
    87,
    0.45,
    138,
    85,
    0.4,
    147,
    84,
    0.42,
    156,
    87,
    0.4,
    172,
    84,
    0.45,
    186,
    82,
    0.4,
    190,
    85,
    0.4,
    204,
    87,
    0.42,
    217,
    84,
    0.4,
    232,
    85,
    0.4,
    235,
    89,
    0.45,
    238,
    92,
    0.5
  );
  var PLZ_AIR = prg(
    [64, 0, 92],
    [32, 0, 96],
    [16, 0, 97],
    [16, 0, 94],
    [16, 0, 94],
    [16, 0, 92],
    [16, 0, 96],
    [16, 0, 94],
    [16, 0, 92],
    [16, 0, 94],
    [32, 0, 97]
  );
  var PLZ_BAS = ln(
    256,
    0,
    42,
    0.9,
    8,
    49,
    0.5,
    11,
    54,
    0.6,
    16,
    42,
    0.8,
    26,
    49,
    0.5,
    32,
    44,
    0.9,
    40,
    51,
    0.5,
    43,
    56,
    0.6,
    48,
    41,
    0.9,
    59,
    48,
    0.6,
    64,
    46,
    0.9,
    72,
    53,
    0.5,
    75,
    56,
    0.6,
    80,
    46,
    0.8,
    90,
    44,
    0.6,
    96,
    39,
    0.9,
    104,
    46,
    0.5,
    107,
    49,
    0.6,
    112,
    44,
    0.9,
    120,
    48,
    0.7,
    128,
    39,
    0.9,
    140,
    46,
    0.5,
    144,
    41,
    0.9,
    156,
    48,
    0.5,
    160,
    42,
    0.9,
    172,
    49,
    0.5,
    176,
    44,
    0.9,
    188,
    51,
    0.5,
    192,
    46,
    0.9,
    204,
    53,
    0.5,
    208,
    48,
    0.9,
    220,
    44,
    0.5,
    224,
    49,
    0.9,
    240,
    49,
    0.6,
    250,
    44,
    0.6
  );
  var DWN = prg(
    [32, 42, 49, 56, 58, 65],
    [16, 41, 49, 56, 61, 68],
    [8, 42, 49, 58, 61, 65],
    [8, 42, 49, 57, 61, 63],
    [8, 44, 49, 54, 58, 63],
    [8, 44, 48, 54, 58, 63],
    [16, 37, 49, 53, 56, 63],
    [16, 36, 51, 56, 58, 63],
    [16, 34, 49, 53, 60, 65],
    [16, 32, 51, 56, 60, 63],
    [16, 42, 49, 56, 58, 65],
    [16, 41, 49, 56, 61, 65],
    [16, 39, 49, 54, 58, 65],
    [8, 44, 49, 54, 58, 63],
    [8, 44, 48, 54, 58, 63]
  );
  DWN.once = 1;
  var DWN_IN = prg([16, 42, 49, 56, 58, 65]);
  DWN_IN.once = 1;
  var CODA = prg(
    [32, 37, 49, 53, 56, 63],
    [32, 37, 49, 54, 58, 65],
    [32, 37, 48, 53, 56, 63],
    [32, 37, 49, 54, 58, 63]
  );
  var DWN_EP = ln(
    208,
    6,
    68,
    0.5,
    8,
    73,
    0.55,
    10,
    75,
    0.6,
    14,
    80,
    0.75,
    19,
    77,
    0.62,
    22,
    75,
    0.58,
    34,
    68,
    0.5,
    36,
    73,
    0.55,
    38,
    77,
    0.62,
    42,
    80,
    0.7,
    48,
    82,
    0.72,
    56,
    81,
    0.62,
    64,
    80,
    0.66,
    68,
    78,
    0.55,
    70,
    77,
    0.6,
    74,
    75,
    0.62,
    80,
    73,
    0.8,
    86,
    68,
    0.55,
    88,
    73,
    0.6,
    90,
    75,
    0.66,
    94,
    80,
    0.8,
    99,
    77,
    0.66,
    102,
    75,
    0.6,
    118,
    72,
    0.55,
    120,
    75,
    0.6,
    122,
    80,
    0.68,
    126,
    84,
    0.82,
    131,
    82,
    0.66,
    134,
    80,
    0.6,
    146,
    77,
    0.6,
    148,
    80,
    0.66,
    150,
    84,
    0.72,
    154,
    85,
    0.78,
    161,
    87,
    0.74,
    164,
    89,
    0.9,
    180,
    87,
    0.72,
    184,
    85,
    0.66,
    188,
    82,
    0.62,
    192,
    80,
    0.66,
    196,
    82,
    0.7,
    200,
    84,
    0.8
  );
  var CODA_EP = ln(
    128,
    0,
    85,
    0.8,
    6,
    80,
    0.5,
    20,
    80,
    0.5,
    23,
    77,
    0.48,
    26,
    75,
    0.46,
    32,
    73,
    0.55,
    70,
    68,
    0.42,
    72,
    73,
    0.46,
    74,
    75,
    0.5,
    78,
    80,
    0.6,
    84,
    77,
    0.5,
    88,
    75,
    0.46,
    96,
    73,
    0.55
  );
  var DWN_BEL = ln(
    208,
    26,
    82,
    0.4,
    29,
    85,
    0.45,
    35,
    89,
    0.4,
    44,
    92,
    0.45,
    52,
    85,
    0.4,
    60,
    85,
    0.4,
    72,
    87,
    0.45,
    81,
    85,
    0.5,
    83,
    89,
    0.5,
    85,
    92,
    0.55,
    96,
    92,
    0.5,
    105,
    89,
    0.45,
    108,
    87,
    0.45,
    113,
    89,
    0.5,
    128,
    87,
    0.45,
    138,
    92,
    0.5,
    144,
    89,
    0.45,
    158,
    92,
    0.5,
    166,
    97,
    0.5,
    176,
    94,
    0.5,
    185,
    89,
    0.45,
    194,
    87,
    0.5,
    202,
    90,
    0.5
  );
  var CODA_BEL = ln(
    128,
    1,
    89,
    0.5,
    3,
    92,
    0.5,
    36,
    89,
    0.35,
    40,
    85,
    0.3,
    60,
    92,
    0.35,
    98,
    85,
    0.35,
    102,
    89,
    0.35,
    106,
    92,
    0.4
  );
  var DWN_BAS = ln(
    208,
    32,
    41,
    0.8,
    42,
    44,
    0.5,
    48,
    42,
    0.8,
    64,
    44,
    0.85,
    76,
    44,
    0.6,
    80,
    37,
    1,
    88,
    44,
    0.5,
    91,
    49,
    0.6,
    96,
    36,
    0.95,
    104,
    44,
    0.5,
    107,
    48,
    0.6,
    112,
    34,
    0.95,
    120,
    41,
    0.5,
    123,
    46,
    0.6,
    128,
    32,
    0.95,
    136,
    44,
    0.5,
    139,
    39,
    0.6,
    144,
    42,
    1,
    152,
    49,
    0.5,
    155,
    54,
    0.6,
    160,
    41,
    0.95,
    168,
    49,
    0.5,
    171,
    53,
    0.6,
    176,
    39,
    0.95,
    184,
    46,
    0.5,
    187,
    51,
    0.6,
    192,
    44,
    1,
    200,
    44,
    0.8,
    204,
    48,
    0.7
  );
  var CODA_BAS = ln(
    128,
    0,
    37,
    1,
    10,
    44,
    0.5,
    32,
    37,
    0.8,
    42,
    49,
    0.45,
    64,
    37,
    0.85,
    74,
    44,
    0.5,
    96,
    37,
    0.8,
    108,
    49,
    0.45
  );
  var TWN = prg([40, 46, 53, 60, 65], [40, 42, 53, 60, 65], [40, 39, 54, 58, 65], [40, 41, 54, 58, 63]);
  var TWN_STR = ln(
    320,
    0,
    46,
    0.8,
    3,
    53,
    0.5,
    8,
    60,
    0.6,
    25,
    46,
    0.4,
    40,
    42,
    0.8,
    43,
    53,
    0.5,
    48,
    60,
    0.6,
    80,
    39,
    0.8,
    83,
    54,
    0.5,
    88,
    61,
    0.6,
    106,
    46,
    0.4,
    120,
    41,
    0.8,
    123,
    54,
    0.55,
    128,
    58,
    0.6,
    160,
    46,
    0.8,
    164,
    53,
    0.5,
    171,
    60,
    0.55,
    186,
    41,
    0.4,
    200,
    42,
    0.8,
    204,
    53,
    0.5,
    209,
    60,
    0.6,
    214,
    65,
    0.35,
    240,
    39,
    0.8,
    245,
    54,
    0.5,
    251,
    61,
    0.6,
    269,
    46,
    0.35,
    280,
    41,
    0.8,
    283,
    54,
    0.5,
    288,
    58,
    0.5,
    293,
    60,
    0.45
  );
  var TWN_KAL = ln(
    320,
    13,
    73,
    0.6,
    15,
    72,
    0.65,
    33,
    65,
    0.4,
    53,
    78,
    0.6,
    55,
    77,
    0.65,
    66,
    72,
    0.4,
    71,
    70,
    0.45,
    92,
    77,
    0.55,
    94,
    75,
    0.55,
    97,
    70,
    0.6,
    132,
    72,
    0.5,
    134,
    73,
    0.55,
    137,
    72,
    0.5,
    172,
    73,
    0.6,
    175,
    72,
    0.6,
    178,
    65,
    0.5,
    206,
    72,
    0.4,
    212,
    78,
    0.55,
    215,
    77,
    0.6,
    218,
    70,
    0.5,
    228,
    65,
    0.4,
    252,
    65,
    0.4,
    254,
    70,
    0.45,
    256,
    72,
    0.5,
    260,
    77,
    0.6,
    265,
    73,
    0.5,
    268,
    72,
    0.5,
    292,
    70,
    0.45,
    294,
    72,
    0.5,
    298,
    66,
    0.5,
    301,
    65,
    0.55
  );
  var AQU = prg(
    [24, 42, 61, 68, 75, 82],
    [24, 42, 60, 68, 75, 82],
    [24, 42, 61, 68, 77, 82],
    [24, 41, 60, 68, 75, 80],
    [24, 39, 61, 66, 77, 82],
    [24, 44, 61, 66, 75, 82],
    [24, 46, 61, 68, 77, 84],
    [24, 44, 63, 70, 77, 84]
  );
  var AQU_EP = ln(
    192,
    4,
    87,
    0.4,
    7,
    84,
    0.5,
    14,
    82,
    0.4,
    36,
    84,
    0.45,
    40,
    80,
    0.45,
    54,
    68,
    0.4,
    56,
    73,
    0.45,
    58,
    75,
    0.5,
    62,
    80,
    0.62,
    67,
    77,
    0.5,
    70,
    75,
    0.46,
    101,
    89,
    0.5,
    104,
    87,
    0.45,
    110,
    82,
    0.45,
    129,
    87,
    0.5,
    132,
    85,
    0.45,
    137,
    82,
    0.45,
    149,
    92,
    0.5,
    152,
    89,
    0.45,
    159,
    84,
    0.5,
    178,
    87,
    0.45,
    184,
    82,
    0.4
  );
  var AQU_KAL = ln(
    96,
    0,
    73,
    0.5,
    2,
    80,
    0.4,
    24,
    72,
    0.5,
    27,
    80,
    0.4,
    29,
    87,
    0.4,
    48,
    73,
    0.45,
    51,
    77,
    0.4,
    72,
    72,
    0.5,
    74,
    80,
    0.4,
    78,
    84,
    0.4
  );
  var WRK = prg(
    [28, 39, 54, 58, 61, 65],
    [28, 39, 54, 56, 60, 63],
    [28, 42, 53, 56, 58, 61],
    [28, 44, 54, 56, 58, 63]
  );
  var WRK_MAR = ln(
    112,
    0,
    51,
    0.8,
    4,
    58,
    0.55,
    8,
    61,
    0.6,
    11,
    68,
    0.5,
    14,
    51,
    0.75,
    18,
    58,
    0.5,
    22,
    65,
    0.6,
    25,
    63,
    0.5,
    28,
    51,
    0.8,
    32,
    56,
    0.55,
    36,
    60,
    0.6,
    39,
    66,
    0.5,
    42,
    51,
    0.75,
    46,
    56,
    0.5,
    50,
    63,
    0.6,
    53,
    60,
    0.5,
    56,
    49,
    0.8,
    60,
    58,
    0.55,
    64,
    61,
    0.6,
    67,
    65,
    0.5,
    70,
    49,
    0.75,
    74,
    58,
    0.5,
    78,
    65,
    0.6,
    81,
    63,
    0.5,
    84,
    56,
    0.8,
    88,
    60,
    0.55,
    92,
    63,
    0.6,
    95,
    66,
    0.5,
    98,
    56,
    0.75,
    102,
    58,
    0.5,
    106,
    63,
    0.6,
    109,
    61,
    0.5
  );
  var WRK_EP = ln(
    224,
    17,
    82,
    0.45,
    20,
    80,
    0.5,
    23,
    75,
    0.5,
    45,
    78,
    0.45,
    48,
    75,
    0.5,
    51,
    72,
    0.5,
    73,
    80,
    0.45,
    76,
    77,
    0.5,
    79,
    73,
    0.5,
    90,
    70,
    0.45,
    129,
    70,
    0.4,
    131,
    75,
    0.45,
    133,
    77,
    0.5,
    137,
    82,
    0.6,
    143,
    80,
    0.5,
    146,
    78,
    0.5,
    171,
    84,
    0.5,
    176,
    82,
    0.45,
    181,
    77,
    0.5,
    199,
    75,
    0.45,
    205,
    73,
    0.5
  );
  var CAN = prg([64, 34, 41, 53, 60], [48, 34, 42, 54, 61], [64, 34, 41, 56, 63], [48, 34, 42, 58, 60]);
  var CALLS = [
    [12, [65, 5, 68, 4, 63, 9]],
    [58, [60, 4, 65, 10]],
    [92, [70, 3, 68, 3, 65, 3, 63, 9]],
    [146, [58, 4, 63, 3, 60, 10]],
    [188, [72, 4, 70, 9]]
  ];
  var CAV = prg([112, 34, 41, 53], [80, 29, 41, 48], [64, 34, 42, 53]);
  var CIS = prg([48, 44, 51, 58, 61], [48, 44, 54, 58, 63], [48, 44, 53, 61, 65], [48, 44, 54, 58, 65]);
  var CIS_DROPS = [
    [4, [80, 87, 82, 85, 75]],
    [52, [78, 82, 75, 73]],
    [97, [89, 85, 80, 77, 73, 68]],
    [146, [82, 77, 75, 70]]
  ];
  var TOW = prg([32, 41, 51, 56, 60], [32, 41, 54, 58, 61], [32, 41, 56, 61, 65], [32, 41, 58, 63, 66]);
  var TOW_CELL = [
    [53, 60, 63, 68, 60],
    [54, 61, 65, 70, 61],
    [53, 61, 68, 73, 61],
    [54, 63, 70, 75, 66]
  ];
  var ROF = prg([80, 41, 54, 58, 60], [64, 41, 54, 58, 61], [80, 41, 53, 58, 60], [64, 41, 51, 58, 61]);
  var BOS = prg(
    [32, 0, 58, 61, 65, 72],
    [32, 0, 58, 61, 65, 70],
    [32, 0, 58, 61, 66, 73],
    [16, 0, 58, 63, 66, 72],
    [16, 0, 57, 63, 66, 72],
    [32, 0, 58, 61, 65, 72],
    [32, 0, 56, 60, 63, 70],
    [32, 0, 58, 61, 65, 68],
    [16, 0, 58, 61, 66, 70],
    [16, 0, 57, 60, 63, 66]
  );
  var BOS_ROOT = [
    [34, 32],
    [34, 37],
    [30, 37],
    [30, 41],
    [39, 37],
    [39, 34],
    [29, 36],
    [29, 33],
    [34, 32],
    [34, 29],
    [32, 39],
    [32, 36],
    [30, 37],
    [30, 34],
    [39, 37],
    [29, 33]
  ];
  var BOS_L1 = [
    0,
    65,
    3,
    3,
    70,
    3,
    6,
    72,
    6,
    12,
    77,
    6,
    18,
    73,
    4,
    22,
    72,
    12,
    38,
    70,
    5,
    44,
    68,
    4,
    48,
    65,
    6,
    54,
    61,
    9,
    64,
    66,
    3,
    67,
    70,
    3,
    70,
    73,
    6,
    76,
    78,
    6,
    82,
    77,
    4,
    86,
    75,
    12,
    102,
    72,
    5,
    108,
    75,
    4,
    112,
    78,
    6,
    118,
    75,
    5,
    124,
    69,
    4
  ];
  var BOS_L2 = [
    128,
    77,
    10,
    140,
    80,
    4,
    144,
    82,
    12,
    160,
    80,
    6,
    166,
    75,
    6,
    172,
    72,
    10,
    192,
    77,
    6,
    198,
    80,
    5,
    204,
    82,
    4,
    208,
    85,
    14,
    224,
    82,
    6,
    230,
    78,
    6,
    236,
    77,
    4,
    240,
    75,
    6,
    246,
    72,
    5,
    252,
    69,
    4
  ];
  var PLZ_AIR_LO = [87, 87, 89, 87, 87, 85, 87, 89];
  var TIT = prg([96, 0, 54, 61, 68], [48, 0, 53, 60, 68], [48, 0, 51, 58, 66]);
  var TIT_EP = ln(
    192,
    10,
    68,
    0.5,
    13,
    73,
    0.55,
    16,
    75,
    0.6,
    24,
    80,
    0.75,
    31,
    77,
    0.6,
    35,
    75,
    0.56,
    106,
    68,
    0.45,
    109,
    72,
    0.5,
    112,
    75,
    0.55,
    120,
    82,
    0.66,
    127,
    80,
    0.56,
    132,
    75,
    0.5
  );
  var DWN_AIR = prg(
    [48, 0, 92],
    [16, 0, 97],
    [16, 0, 94],
    [32, 0, 99],
    [32, 0, 96],
    [16, 0, 94],
    [16, 0, 97],
    [16, 0, 101],
    [16, 0, 99]
  );
  var CODA_AIR = prg([64, 0, 97], [32, 0, 96], [32, 0, 94]);
  DWN_AIR.once = 1;
  var BOS_LD = ln(256, ...BOS_L1, ...BOS_L2);

  // src/view/audio/mixer.ts
  var createMixer = (C2, opt) => {
    const playing = {
      TD: TD0,
      quiet: 0,
      warm: null,
      made: 0
    };
    if (opt.seed) seedRandom(opt.seed);
    const SR = C2.sampleRate, mkr = makers(C2), offline = "startRendering" in C2, B = {}, buf = (k) => B[k] ??= mkr[k]();
    for (const k of FIRST) buf(k);
    const queue = Object.keys(mkr).filter((k) => !B[k]);
    const E3 = { log: null, ctx: C2 };
    const G = (v, to) => {
      playing.made++;
      const g = C2.createGain();
      g.gain.value = v;
      if (to instanceof AudioParam) g.connect(to);
      else if (to) g.connect(to);
      return g;
    };
    const BQ = (type, f, q, to) => {
      playing.made++;
      const b = C2.createBiquadFilter();
      b.type = type;
      try {
        b.frequency.automationRate = "k-rate";
      } catch {
      }
      b.frequency.value = f;
      b.Q.value = q;
      if (to) b.connect(to);
      return b;
    };
    const PAN = (v, to) => {
      playing.made++;
      const p = C2.createStereoPanner();
      p.pan.value = v;
      p.connect(to);
      return p;
    };
    const OSC = (type, f) => {
      playing.made++;
      const o = C2.createOscillator();
      if (typeof type === "string") o.type = type;
      else o.setPeriodicWave(type);
      o.frequency.value = f;
      return o;
    };
    const SRC = (k, r) => {
      playing.made++;
      const s = C2.createBufferSource();
      s.buffer = typeof k === "string" ? buf(k) : k;
      s.playbackRate.value = r;
      return s;
    };
    const shape = (f) => {
      const c = new Float32Array(2049);
      for (let i = 0; i < 2049; i++) c[i] = f(i / 1024 - 1);
      const w = C2.createWaveShaper();
      w.curve = c;
      return w;
    };
    const knob = (p, v) => {
      p.value = v;
      return {
        v,
        to(x, tau) {
          if (Math.abs(x - this.v) < 0.015 * Math.abs(this.v) + 2e-4) return;
          this.v = x;
          p.setTargetAtTime(x, C2.currentTime, tau);
        }
      };
    };
    const pw = (h) => {
      const re = new Float32Array(h.length), im = new Float32Array(h);
      return C2.createPeriodicWave(re, im);
    };
    const lid = shape((x) => {
      const a = Math.abs(x);
      return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.26 * Math.tanh((a - 0.7) / 0.26));
    });
    lid.connect(C2.destination);
    const comp = C2.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 8;
    comp.ratio.value = 12;
    comp.attack.value = 3e-3;
    comp.release.value = 0.16;
    comp.connect(lid);
    const master = G(1, opt.raw ? C2.destination : comp), sVol = G(1, master), mVol = G(1, master);
    const drive = shape((x) => 0.92 * Math.tanh(2.4 * x)), cBus = G(0.42, sVol);
    drive.connect(cBus);
    const sBus = G(0.5, drive);
    const room = G(0.8, master), conv = C2.createConvolver();
    conv.normalize = false;
    const rG = G(0, room);
    conv.connect(rG);
    const rIn = BQ("highpass", 170, -3, conv), sRev = G(1, rIn), mRev = G(1, rIn), kRoom = knob(room.gain, 0.8);
    E3.ready = Promise.all([
      makeRoom(SR, buf("white")).then((b) => {
        conv.buffer = b;
        rG.gain.value = 1 / Math.sqrt(level(b) * b.length);
      }),
      makeChoir(SR).then((b) => {
        playing.warm = b;
      })
    ]).then(
      () => {
      },
      (e) => {
        E3.fail = String(e);
      }
    );
    const mSt = G(1, mVol), mDuck = G(1, mSt), mLP = BQ("lowpass", 15e3, -2, mDuck), tape = C2.createDelay(1.2), mus = G(1, tape);
    tape.delayTime.value = 0.024;
    tape.connect(mLP);
    const kLP = knob(mLP.frequency, 15e3), kSt = knob(mSt.gain, 1);
    for (const [f, d] of [
      [0.31, 115e-5],
      [0.83, 32e-5],
      [5.3, 18e-6]
    ]) {
      const o = OSC("sine", f);
      o.connect(G(d, tape.delayTime));
      o.start();
    }
    const dIn = G(1), dL = C2.createDelay(1.6), dR = C2.createDelay(1.6), dLP = BQ("lowpass", 2500, -3), dHP = BQ("highpass", 230, -3, dLP), dFb = G(0.5, dL), dO = G(1, mus), dX = G(0.7, dR);
    dIn.connect(dL);
    dL.connect(PAN(-0.72, dO));
    dL.connect(dX);
    dR.connect(PAN(0.72, dO));
    dR.connect(dHP);
    dLP.connect(dFb);
    dO.connect(G(0.3, mRev));
    dL.delayTime.value = dR.delayTime.value = 0.625;
    const dry = G(1, mDuck), amb = G(0.11, mDuck), loop = (k, r, to) => {
      const s = SRC(k, r);
      s.loop = true;
      s.connect(to);
      s.start(0, r1() * buf(k).duration * 0.9);
      return s;
    };
    const wB = BQ("bandpass", 420, 0.8), wH = BQ("bandpass", 1100, 11), aB = BQ("bandpass", 1300, 0.5), gW = G(0, amb), gH = G(0, amb), gA = G(0, amb);
    wB.connect(gW);
    wH.connect(gH);
    aB.connect(gA);
    {
      const l = PAN(-0.75, wB), r = PAN(0.75, wB);
      loop("pink", 0.71, l);
      loop("pink", 0.86, r);
      l.connect(wH);
      r.connect(wH);
      l.connect(aB);
      const x = PAN(0.8, aB);
      loop("pink", 1.21, x);
    }
    const kW = knob(gW.gain, 0), kWf = knob(wB.frequency, 420), kH = knob(gH.gain, 0), kHf = knob(wH.frequency, 1100), kA = knob(gA.gain, 0), kAf = knob(aB.frequency, 1300);
    const dng = G(0, mDuck), kD = knob(dng.gain, 0);
    let duckT = -1, duckV = 1;
    const duck = (v, hold, rel) => {
      const t = C2.currentTime;
      if (t < duckT && v > duckV) return;
      duckT = t + hold;
      duckV = v;
      const p = mDuck.gain;
      p.cancelScheduledValues(t);
      p.setTargetAtTime(v, t, 0.02);
      p.setTargetAtTime(1, t + hold, rel);
    };
    let vols = [1, 1, 1];
    const out2 = (v, tau) => {
      E3.mute = !v;
      const t = C2.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(v ? vols[0] : 0, t, tau);
    };
    const setVolume = (m, u, s) => {
      vols = [m, u, s].map((v, i) => clamp(v ?? vols[i], 0, 1));
      const t = C2.currentTime;
      master.gain.setTargetAtTime(vols[0], t, 0.03);
      mVol.gain.setTargetAtTime(vols[1], t, 0.03);
      mRev.gain.setTargetAtTime(vols[1], t, 0.03);
      sVol.gain.setTargetAtTime(vols[2], t, 0.03);
      sRev.gain.setTargetAtTime(vols[2], t, 0.03);
    };
    const S3 = {
      cuts: {},
      n: 0,
      lamp: 0,
      danger: 0,
      boss: 0,
      hp: 1
    };
    return {
      C: C2,
      pw,
      E: E3,
      SRC,
      SR,
      G,
      OSC,
      BQ,
      PAN,
      buf,
      S: S3,
      gA,
      aB,
      mus,
      dry,
      mRev,
      dIn,
      knob,
      dL,
      dR,
      dng,
      queue,
      offline,
      tape,
      mSt,
      kSt,
      kD,
      kLP,
      kWf,
      kHf,
      kW,
      kH,
      kA,
      kAf,
      kRoom,
      sRev,
      sBus,
      cBus,
      duck,
      playing,
      out: out2,
      setVolume
    };
  };

  // src/view/audio/instruments.ts
  var createInstruments = (mixer) => {
    const { playing, pw, E: E3, SRC, SR, G, OSC, BQ, PAN, buf } = mixer;
    const W = {
      bass: pw([0, 1, 0.62, 0.4, 0.26, 0.15, 0.1, 0.07, 0.05, 0.035]),
      soft: pw([0, 1, 0.22, 0.12, 0.05, 0.03])
    };
    const live = [];
    const L2 = (k, T, t, m, d, v) => {
      if (E3.log) E3.log.push({ k, tr: T.name, t: +t.toFixed(3), m, d: +d.toFixed(3), v: +v.toFixed(3) });
    };
    const keep2 = (T, n, t0, t1) => {
      n.start(t0);
      n.stop(t1);
      T.src.push({ n, end: t1 });
      return n;
    };
    const held = (w, m) => {
      const s = SRC(w, mf(m) / w.f0);
      s.loop = true;
      s.loopStart = LEAD / SR;
      s.loopEnd = (LEAD + LOOP) / SR;
      return s;
    };
    const pad = (T, t, d, m, v, o = {}) => {
      if (!playing.warm) return;
      const s = held(playing.warm, m), g = G(0, o.to || T.pad), a = Math.min(o.a ?? 1.5, d * 0.7), r = o.r ?? 2.2;
      v *= playing.warm.k;
      const p = g.gain;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v, t + a);
      p.setValueAtTime(v, t + d);
      p.setTargetAtTime(0, t + d, r / 4.5);
      s.connect(g);
      s.start(t, (LEAD + r1() * LOOP) / SR);
      s.stop(t + d + r * 1.4);
      T.src.push({ n: s, end: t + d + r * 1.4 });
      L2("pad", T, t, m, d, v / playing.warm.k);
    };
    const rise = (T, t, d, m, v) => {
      const f = mf(m), c = OSC("sine", f), b = OSC("sine", f + 0.3), i = G(0, c.frequency), g = G(0, T.plk), p = g.gain, e = t + d + 0.05;
      p.setValueAtTime(v * 3e-3, t);
      p.exponentialRampToValueAtTime(v * 0.4, t + d);
      p.linearRampToValueAtTime(0, t + d + 0.035);
      i.gain.setValueAtTime(f * 0.08, t);
      i.gain.exponentialRampToValueAtTime(f * (0.5 + v), t + d);
      b.connect(i);
      c.connect(g);
      keep2(T, c, t, e);
      keep2(T, b, t, e);
      L2("rise", T, t, m, d, v);
    };
    const vowel = (to, thru) => {
      const m = G(1);
      for (const [f, q, v] of [
        [560, 3.2, 1.5],
        [1020, 4.5, 1.6],
        [2500, 6, 0.9]
      ])
        m.connect(BQ("bandpass", f, q, G(v, to)));
      m.connect(G(0.35, thru));
      return m;
    }, vox = (T) => T.vx || (T.vx = vowel(T.air, T.pad)), far = (T) => T.fr || (T.fr = BQ("lowpass", 620, -2, T.plk));
    const hum = (T, t, a, q, v, end = 1e9) => {
      const e = a[q];
      if (!e) return;
      let g = 1;
      while (g < 14 && q + g < end && !a[(q + g) % a.len]) g++;
      for (const [m, w] of e)
        pad(T, t, (g - 0.4) * playing.TD, m >= 80 ? m - 12 : m, v * w, { a: 0.1, r: 0.55, to: vox(T) });
    };
    const glass = (T, t, d, m, v, o = {}) => {
      const f = mf(m), g = G(0, o.to || T.pad), p = g.gain, a = Math.min(o.a ?? 1.5, d * 0.7), r = o.r ?? 2.2, e = t + d + r * 1.4;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v, t + a);
      p.setValueAtTime(v, t + d);
      p.setTargetAtTime(0, t + d, r / 4.5);
      keep2(T, OSC("sine", f), t, e).connect(PAN(-0.35, g));
      keep2(T, OSC("sine", f * 1.0006 + 0.25), t, e).connect(G(0.42, PAN(0.8, g)));
      keep2(T, OSC("sine", f * 2.001), t, e).connect(G(0.16, g));
      L2("pad", T, t, m, d, v);
    };
    const ep = (T, t, m, v, o = {}) => {
      const f = mf(m), c = OSC("sine", f), b = OSC("sine", f + 0.4), x = OSC("sine", f * 7), i = G(0, c.frequency), y = G(0, c.frequency), g = G(0, o.to || T.plk), q = o.len || 2.4, id = o.ln || "a", pr = T.ln[id], e = t + 0.3 + q * 1.5;
      const s0 = pr && t - pr.t < 1.6 ? clamp(Math.pow(pr.f / f, 0.14), 0.955, 1.047) : 0.974;
      for (const [n, k] of [
        [c, 1],
        [b, 1],
        [x, 7]
      ]) {
        n.frequency.setValueAtTime(f * k * s0, t);
        n.frequency.setTargetAtTime(f * k + (n === b ? 0.4 : 0), t + 3e-3, 0.017);
      }
      i.gain.setValueAtTime(f * (0.35 + 1.5 * v) * (o.br || 1), t);
      i.gain.setTargetAtTime(f * 0.3, t, 0.13);
      y.gain.setValueAtTime(f * 0.7 * v * (o.br || 1), t);
      y.gain.setTargetAtTime(0, t, 0.014);
      const p = g.gain, A = v * 0.5;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(A, t + 6e-3);
      p.setTargetAtTime(A * 0.5, t + 6e-3, 0.14);
      p.setTargetAtTime(0, t + 0.3, q / 4.2);
      if (pr && pr.e > t) pr.p.setTargetAtTime(0, t, 0.1);
      T.ln[id] = { p, f, t, e };
      b.connect(i);
      x.connect(y);
      c.connect(g);
      keep2(T, c, t, e);
      keep2(T, b, t, e);
      keep2(T, x, t, t + 0.12);
      L2("ep", T, t, m, q, v);
    };
    const side = (T, to, p) => {
      const q = T.pn ??= {}, k = (to === T.prc) + ":" + p;
      return q[k] || (q[k] = PAN(p, to));
    };
    const smp = (k, T, t, m, v, o = {}) => {
      const b = buf(k), s = SRC(b, 1), g = G(v, o.pan ? side(T, T.plk, o.pan) : o.to || T.plk), r = mf(m) / b.f0, e = t + b.duration / r;
      if (o.bend) {
        s.playbackRate.setValueAtTime(r * o.bend, t);
        s.playbackRate.setTargetAtTime(r, t, o.bt || 0.03);
      } else s.playbackRate.value = r;
      if (o.damp) {
        g.gain.setValueAtTime(v, t);
        g.gain.setTargetAtTime(0, t + o.damp, 0.06);
      }
      s.connect(g);
      keep2(T, s, t, o.damp ? Math.min(e, t + o.damp + 0.4) : e);
      L2(k, T, t, m, 0.4, v);
    };
    const drum = (k, T, t, v, r = 1, o = {}) => {
      const s = SRC(k, r), g = G(v, o.pan ? side(T, T.prc, o.pan) : o.to || T.prc);
      s.connect(o.f ? BQ("lowpass", o.f, 0, g) : g);
      keep2(T, s, t, t + s.buffer.duration / r);
      if (E3.log && o.log !== 0) L2(k, T, t, 0, 0.1, v);
    };
    const bass = (T, t, m, d, v, o = {}) => {
      const f = mf(m), l = BQ("lowpass", 900, o.saw ? 6 : 1), g = G(0, T.low), k = o.c || 520, os = o.saw ? [OSC("sawtooth", f), OSC("square", f * 2.004)] : [OSC(W.bass, f)];
      os.forEach((c, i) => {
        if (T.bf) {
          const x = i ? 2.004 : 1;
          c.frequency.setValueAtTime(clamp(T.bf, f * 0.75, f * 1.33) * x, t);
          c.frequency.setTargetAtTime(f * x, t, 0.018);
        }
        c.connect(i ? G(0.4, l) : l);
        keep2(T, c, t, t + d + (o.saw ? 0.2 : 0.4));
      });
      T.bf = f;
      l.frequency.setValueAtTime(k * (1.3 + Math.min(v, 1.2) * (o.saw ? 2.4 : 1)), t);
      l.frequency.setTargetAtTime(k, t, o.saw ? 0.07 : 0.12);
      const p = g.gain;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v * 0.5, t + (o.saw ? 4e-3 : 0.012));
      p.setTargetAtTime(v * 0.34, t + 0.012, 0.2);
      p.setTargetAtTime(0, t + d, o.saw ? 0.032 : 0.06);
      l.connect(g);
      L2("bass", T, t, m, d, v);
    };
    const ember = (T, t, v) => {
      const s = SRC("crk", rr(0.6, 1.3)), f = BQ("bandpass", rr(1100, 3200), 0.9), g = G(v, PAN(rr(-0.4, 0.4), T.prc));
      s.connect(f);
      f.connect(g);
      s.start(t, r1() * 0.85, rr(0.03, 0.16));
      T.src.push({ n: s, end: t + 0.3 });
    };
    const breeze = (T, t, d, m, v) => {
      const s = SRC("pink", rr(0.8, 1.1)), f = BQ("bandpass", mf(m), 55), g = G(0, T.pad), p = g.gain;
      s.loop = true;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v, t + d * 0.45);
      p.linearRampToValueAtTime(0, t + d);
      s.connect(f);
      f.connect(g);
      s.start(t, r1() * 1.1);
      s.stop(t + d);
      T.src.push({ n: s, end: t + d });
      L2("air", T, t, m, d, v);
    };
    const lead = (T, t, m, d, v) => {
      const f = mf(m), l = BQ("lowpass", 500, 4), k = BQ("peaking", 1e3, 1.3, l), g = G(0, T.plk), vb = OSC("sine", 5.3), vg = G(0);
      k.gain.value = 7;
      l.connect(g);
      vb.connect(vg);
      vg.gain.setValueAtTime(0, t + 0.16);
      vg.gain.linearRampToValueAtTime(f * 85e-4, t + 0.5);
      for (const q of [0.9962, 1.0041]) {
        const a = OSC("sawtooth", f);
        a.frequency.setValueAtTime(f * q * 0.93, t);
        a.frequency.setTargetAtTime(f * q, t, 0.02);
        vg.connect(a.frequency);
        a.connect(k);
        keep2(T, a, t, t + d + 0.4);
      }
      keep2(T, vb, t, t + d + 0.4);
      l.frequency.setValueAtTime(420, t);
      l.frequency.linearRampToValueAtTime(1500 + 1500 * v, t + 0.06);
      l.frequency.setTargetAtTime(1250 + 500 * v, t + 0.06, 0.16);
      const p = g.gain;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v * 0.26, t + 0.026);
      p.setTargetAtTime(v * 0.19, t + 0.03, 0.12);
      p.setTargetAtTime(0, t + d, 0.055);
      L2("lead", T, t, m, d, v);
    };
    const call = (T, t, e, v) => {
      const c = OSC("triangle", 1), h2 = OSC("sine", 1), f = BQ("bandpass", 620, 1.1), g = G(0, T.plk), q = G(0.35, f), p = g.gain;
      let u = t;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v, t + 0.5);
      const n = SRC("pink", 1), nf = BQ("bandpass", 900, 14, g);
      n.loop = true;
      for (let i = 0; i < e.length; i += 2) {
        const x = mf(e[i]);
        for (const [o, k] of [
          [c, 1],
          [h2, 2.003]
        ]) {
          if (i) o.frequency.setTargetAtTime(x * k, u, 0.07);
          else {
            o.frequency.setValueAtTime(x * k * 0.94, t);
            o.frequency.setTargetAtTime(x * k, t, 0.12);
          }
        }
        nf.frequency.setTargetAtTime(x * 2, u, 0.1);
        L2("call", T, u, e[i], e[i + 1] * playing.TD, v);
        u += e[i + 1] * playing.TD;
      }
      p.setTargetAtTime(0, u - 0.7, 0.35);
      c.connect(f);
      h2.connect(q);
      f.connect(g);
      n.connect(nf);
      keep2(T, c, t, u + 1);
      keep2(T, h2, t, u + 1);
      keep2(T, n, t, u + 1);
    };
    const drip = (T, t, m, v) => {
      const f = mf(m), c = OSC("sine", f), g = G(0, T.plk), p = g.gain;
      c.frequency.setValueAtTime(f * 0.72, t);
      c.frequency.exponentialRampToValueAtTime(f, t + 0.035);
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(v, t + 4e-3);
      p.exponentialRampToValueAtTime(v * 1e-3, t + 0.22);
      c.connect(g);
      keep2(T, c, t, t + 0.24);
      L2("drip", T, t, m, 0.1, v);
    };
    const prog = (T, P, n, t, o) => {
      let at = n % P.len, i = 0;
      while (at >= P[i][0]) {
        at -= P[i][0];
        i++;
      }
      if (at && !T.fresh && at > T.skip) return;
      const c = P[i], pv = P[(i + P.length - 1) % P.length];
      for (let j = 1; j < c.length; j++) {
        const m = c[j], still = P.every((q) => q[j] === m);
        if (!m || !T.fresh && pv[j] === m && !((still || P.once) && !i)) continue;
        let d = c[0] - at;
        const ins = o.tab === "glass" ? glass : pad;
        for (let k = 1; k < P.length && !((still || P.once) && i + k >= P.length); k++) {
          const q = P[(i + k) % P.length];
          if (q[j] !== m) break;
          d += q[0];
        }
        ins(T, t + (j > 1 ? j * 0.03 : 0), d * playing.TD, m, j === 1 ? o.b : o.g * (o.v ? o.v[j - 2] : 1), o);
      }
    };
    const chordAt = (P, n) => {
      let at = n % P.len, i = 0;
      while (at >= P[i][0]) {
        at -= P[i][0];
        i++;
      }
      return P[i];
    };
    const line = (a, n, f) => {
      const e = a[n % a.len];
      if (e) for (const [m, v] of e) f(m, v);
    };
    const pump = (T, t, d) => {
      const p = T.pmp.gain;
      p.setTargetAtTime(d, t, 6e-3);
      p.setTargetAtTime(1, t + 0.07, 0.11);
    };
    const h = (a = 0.012) => r1() * a;
    return {
      breeze,
      glass,
      prog,
      line,
      ep,
      h,
      chordAt,
      bass,
      smp,
      hum,
      rise,
      ember,
      pad,
      pump,
      vox,
      drum,
      call,
      drip,
      far,
      lead,
      keep: keep2,
      live,
      vowel,
      held,
      W
    };
  };

  // src/view/audio/tracks.ts
  var createTracks = (mixer, instruments) => {
    const { playing, S: S3, gA, aB, SRC, BQ, G } = mixer;
    const {
      breeze,
      glass,
      prog,
      line,
      ep,
      h,
      chordAt,
      bass,
      smp,
      hum,
      rise,
      ember,
      pad,
      pump,
      vox,
      drum,
      call,
      drip,
      far,
      lead,
      keep: keep2
    } = instruments;
    const TRK = {
      dusk: {
        v: 0.278,
        g: [0.5, 0.5, 0],
        lp: 1800,
        rev: 0.6,
        dly: 0.3,
        amb: [0.3, 360, 0.1, 0, 900],
        room: 0.8,
        f(T, n, t) {
          const q = n % 128;
          if (q === 0) {
            breeze(T, t, 60 * playing.TD, 75, 0.5);
            breeze(T, t + 1.2, 52 * playing.TD, 68, 0.6);
          }
          if (q === 40) breeze(T, t, 60 * playing.TD, 70, 0.4);
          if (q === 70) {
            breeze(T, t, 56 * playing.TD, 68, 0.6);
            breeze(T, t + 1.5, 50 * playing.TD, 63, 0.45);
          }
          if (q % 64 === 0) glass(T, t, 60 * playing.TD, q ? 56 : 63, 0.1, { a: 5, r: 6 });
        }
      },
      title: {
        v: 0.125,
        g: [0.55, 0.75, 0],
        lp: 1700,
        rev: 0.7,
        dly: 0.5,
        amb: [0.24, 420, 0.09, 0, 900],
        room: 0.9,
        f(T, n, t) {
          const q = n % 192;
          prog(T, TIT, n, t, { g: 0.13, b: 0, a: 3.5, r: 5, tab: "glass" });
          line(TIT_EP, q, (m, v) => ep(T, t + h(), m, v * 1.25, { len: 3.4 }));
          if (q === 0) breeze(T, t, 70 * playing.TD, 73, 0.4);
          if (q === 90) breeze(T, t, 80 * playing.TD, 68, 0.45);
        }
      },
      plaza: {
        v: 0.285,
        g: [0.62, 0.6, 0.6],
        lp: 1500,
        rev: 0.5,
        dly: 0.42,
        amb: [0.13, 400, 0.05, 0, 900],
        room: 0.8,
        mix: (T) => {
          T.knob(0.74 + 0.24 * S3.lamp + 0.03 * S3.n, 1150 + 900 * S3.lamp + 190 * S3.n);
        },
        f(T, n, t) {
          const q = n & 255, k = q & 15, bar2 = q >> 4, c = S3.cuts;
          prog(T, PLZ, n, t, { g: 0.23, b: 0.2, v: [0.9, 0.85, 0.8, 1], a: 1.7, r: 2.6 });
          if (q === 0 || q === 50 || q === 96 || q === 128 || q === 160 || q === 192) T.ok = t + 1.2 > playing.quiet;
          if (T.ok) {
            const w = M_AT.indexOf(q), mv = M_VAR[n >> 8 & 3];
            line(PLZ_EP, n, (m, v) => ep(T, t + h(), w < 0 ? m : mv[w], v));
            if (S3.n > 0) line(PLZ_EP2, n, (m, v) => ep(T, t + h(), m, v));
            if (S3.n > 1) line(PLZ_EP3, n, (m, v) => ep(T, t + h(), m, v));
          }
          if (c.s1) arp(T, chordAt(PLZ, q), k, bar2, t, 0.4);
          if (c.s2) line(PLZ_BAS, n, (m, v) => bass(T, t + h(6e-3), m, (v > 0.7 ? 5.5 : 2.2) * playing.TD, v * 0.82));
          if (c.s3) line(PLZ_BEL, n, (m, v) => smp("bel", T, t + h(), m, v * 0.8, { pan: 0.25 }));
          if (c.s4) {
            const f = T.fresh;
            if (!T.s4) T.fresh = T.s4 = true;
            prog(T, PLZ_AIR, n, t, { g: 0.056, b: 0, a: 3, r: 4, tab: "glass", to: T.air });
            T.fresh = f;
            if (k === 0 && bar2 & 1)
              glass(T, t + 1, 14 * playing.TD, PLZ_AIR_LO[bar2 >> 1], 0.03, { a: 1.6, r: 2.5, to: T.air });
          }
          if (S3.n > 4 && q >= 196 && q < 230) hum(T, t, PLZ_EP, q, 0.5);
          if (S3.n && T.ok && q === 9) rise(T, t, 5 * playing.TD, M_VAR[n >> 8 & 3][3], 0.3);
          if (S3.n > 1 && q === 194) rise(T, t, 6 * playing.TD, 80, 0.24);
          if (c.s5) pulse(T, k, bar2, t, 1.1);
          if (r1() < 0.22 * S3.lamp) ember(T, t + r1() * 0.2, 0.5 * S3.lamp * S3.lamp * rr(0.4, 1));
        }
      },
      dawn: {
        v: 0.289,
        g: [0.8, 0.72, 0.8],
        lp: 2600,
        rev: 0.5,
        dly: 0.42,
        amb: [0.12, 520, 0.04, 0, 900],
        room: 0.95,
        mix: (T) => {
          T.knob(1, T.n < 96 ? 1400 + T.n * 15 : 3400);
        },
        f(T, n0, t) {
          const n = n0 - 16;
          if (n < 0) {
            if (!n0) prog(T, DWN_IN, 0, t, { g: 0.25, b: 0.24, a: 1.6, r: 1.6 });
            return;
          }
          if (n === 0 || n === 208) T.fresh = true;
          const main = n < 208, q = main ? n : (n - 208) % 128, k = n & 15, bar2 = n >> 4, P = main ? DWN : CODA, big = n >= 80 && main, late = Math.max(0, n - 336);
          prog(T, P, q, t, { g: big ? 0.3 : 0.25, b: 0.24, a: big ? 0.5 : 1.4, r: 2.4 });
          if (big) {
            const c = chordAt(P, q);
            if (q % 16 === 0 || q === 200)
              for (const m of c.slice(3))
                pad(T, t, (q >= 192 ? 7.5 : 15.5) * playing.TD, m + 12, 0.085, { a: 0.25, r: 1.2, to: T.air });
          }
          const v0 = main ? 1 : Math.max(0.55, 1 - late / 700);
          line(main ? DWN_EP : CODA_EP, q, (m, v) => ep(T, t + h(), m, v * v0, { len: 2.8 }));
          line(main ? DWN_BEL : CODA_BEL, q, (m, v) => smp("bel", T, t + h(), m, v * 0.56 * v0, { pan: 0.25 }));
          line(main ? DWN_BAS : CODA_BAS, q, (m, v) => bass(T, t, m, (v > 0.7 ? 6 : 2.4) * playing.TD, v * 0.66));
          if (n >= 32) arp(T, chordAt(P, q), k, bar2, t, (big ? 0.34 : 0.26) * v0);
          prog(T, main ? DWN_AIR : CODA_AIR, q, t, { g: 0.05, b: 0, a: 2.4, r: 4, tab: "glass", to: T.air });
          if (big) {
            pulse(T, k, bar2, t, 1.1);
            if (k === 0 || k === 10) pump(T, t, 0.55);
          } else if (n >= 48 && n < 464) pulse(T, k, bar2, t, main ? 0.6 : 0.5);
          if (main && n >= 86) hum(T, t, DWN_EP, q, 0.62, 208);
          if (n === 208) pad(T, t, 26 * playing.TD, 73, 0.5, { a: 0.1, r: 3, to: vox(T) });
          if (main && (n === 9 || n === 89)) rise(T, t, 5 * playing.TD, 80, 0.34);
          if (n === 159) rise(T, t, 5 * playing.TD, 89, 0.3);
          if (n === 72) swell(T, t, 8 * playing.TD, 0.5);
          if (n === 200) swell(T, t, 8 * playing.TD, 0.6);
        }
      },
      town: {
        v: 0.323,
        bar: 20,
        g: [0.42, 0.7, 0.5],
        lp: 900,
        rev: 0.55,
        dly: 0.36,
        amb: [0.1, 330, 0.05, 0, 900],
        room: 0.7,
        f(T, n, t) {
          prog(T, TWN, n, t, { g: 0.2, b: 0.16, v: [0.8, 1, 0.55], a: 3, r: 3.5 });
          line(TWN_STR, n, (m, v) => {
            if (v > 0.7 || r1() > 0.12) smp("str", T, t + h(0.018), m, v * 0.46);
          });
          line(TWN_KAL, n, (m, v) => ep(T, t + h(0.02), m, v * 0.8, { len: 1.5, br: 0.7 }));
        }
      },
      aqua: {
        v: 0.236,
        bar: 12,
        g: [0.5, 0.6, 0.5],
        lp: 2600,
        rev: 0.75,
        dly: 0.5,
        amb: [0.34, 620, 0.12, 0.03, 1500],
        room: 1,
        f(T, n, t) {
          prog(T, AQU, n, t, { g: 0.15, b: 0.13, v: [1, 0.9, 0.7, 0.55], a: 2.6, r: 3.6 });
          if (n % 24 === 0 || T.fresh) {
            const c = chordAt(AQU, n);
            glass(T, t + 0.4, 20 * playing.TD, c[4] + 12, 0.055, { a: 2.4, r: 3, to: T.air });
          }
          const q = n % 192, see = q > 53 && q < 71 ? 1 + 0.5 * S3.lamp : 1;
          line(AQU_EP, n, (m, v) => ep(T, t + h(), m, v * 0.8 * see, { len: 3, br: 0.8 }));
          line(AQU_KAL, n, (m, v) => smp("kal", T, t + h(), m, v * 0.3, { pan: -0.3 }));
        }
      },
      works: {
        v: 0.466,
        bar: 14,
        g: [0.42, 0.6, 0.75],
        lp: 1e3,
        rev: 0.4,
        dly: 0.3,
        amb: [0.06, 300, 0.03, -1, 950],
        room: 0.75,
        f(T, n, t) {
          const k = n % 14, bar2 = (n / 14 | 0) % 16;
          prog(T, WRK, n, t, { g: 0.19, b: 0.2, v: [0.9, 0.9, 0.8, 0.8], a: 2, r: 2.5 });
          line(WRK_MAR, n, (m, v) => smp("mar", T, t + h(0.01), m, v * 0.4));
          line(WRK_EP, n, (m, v) => ep(T, t + h(), m, v * 0.75, { len: 1.8 }));
          if (k === 0) {
            drum("wood2", T, t, 0.5, 0.42);
            drum("taiko", T, t, 0.2, 0.9, { f: 500 });
            const p = gA.gain;
            p.setTargetAtTime(0.36, t, 0.22);
            p.setTargetAtTime(0.15, t + 0.8, 0.5);
            aB.frequency.setTargetAtTime(1100, t, 0.3);
            aB.frequency.setTargetAtTime(700, t + 0.9, 0.6);
          }
          if (k === 4) drum("wood", T, t, 0.24, 0.62, { pan: -0.3 });
          if (k === 8) drum("wood", T, t, 0.3, 0.55, { pan: 0.3 });
          if (k === 11 && bar2 & 1) drum("wood2", T, t + 0.03, 0.16, 0.8, { pan: -0.2 });
        }
      },
      canyon: {
        v: 0.206,
        g: [0.75, 0.5, 0.4],
        lp: 620,
        rev: 0.8,
        dly: 0.4,
        amb: [0.2, 210, 0.07, 0.05, 700],
        room: 1.25,
        f(T, n, t) {
          prog(T, CAN, n, t, { g: 0.24, b: 0.34, v: [1, 0.8, 0.6], a: 4, r: 5 });
          for (const [at, e] of CALLS) if (n % 224 === at) call(T, t, e, 0.22);
          if (n % 224 === 128) drum("taiko", T, t, 0.22, 0.5, { f: 220, to: T.plk });
        }
      },
      cave: {
        v: 0.189,
        g: [0.6, 0.5, 0.3],
        lp: 380,
        rev: 0.9,
        dly: 0.5,
        amb: [0.05, 150, 0.015, 0.012, 600],
        room: 1.7,
        f(T, n, t) {
          prog(T, CAV, n, t, { g: 0.16, b: 0.36, v: [1, 0.7], a: 5, r: 6 });
          const q = n % 256;
          if (r1() < 0.045) drip(T, t + r1() * 0.2, [77, 80, 84, 85, 89, 92, 96][r1() * 7 | 0], rr(0.12, 0.32));
          const i = [120, 124, 128, 136, 146, 152].indexOf(q);
          if (i >= 0 && (i + (n >> 8)) % 4 !== 1) ep(T, t, M[i] - 12, 0.24, { to: far(T), len: 4, br: 0.3 });
        }
      },
      // the graves of the lanterns: hardly anything, so that the notes of the lanterns stand alone
      grave: {
        v: 0.15,
        g: [0.5, 0.4, 0.3],
        lp: 320,
        rev: 0.95,
        dly: 0.5,
        amb: [0.04, 130, 0.012, 8e-3, 520],
        room: 1.9,
        f(T, n, t) {
          prog(T, CAV, n, t, { g: 0.09, b: 0.32, v: [0.8, 0.5], a: 7, r: 8 });
          if (r1() < 0.01) drip(T, t + r1() * 0.2, [77, 80, 84, 85][r1() * 4 | 0], rr(0.06, 0.16));
        }
      },
      cist: {
        v: 0.214,
        g: [0.55, 0.62, 0.4],
        lp: 800,
        rev: 0.85,
        dly: 0.5,
        amb: [0.03, 200, 0.02, 0.09, 520],
        room: 1.6,
        f(T, n, t) {
          prog(T, CIS, n, t, { g: 0.18, b: 0.26, v: [1, 0.9, 0.8], a: 3.5, r: 4.5 });
          const q = n % 192;
          for (const [at, e] of CIS_DROPS) {
            let a = at;
            for (let i = 0; i < e.length; i++) {
              if (q === a)
                smp("bel", T, t + h(0.03), e[i], 0.24 - i * 0.025, {
                  bend: i & 1 ? 1.07 : 0.93,
                  bt: 0.045,
                  pan: (i % 3 - 1) * 0.5
                });
              a += 3 + i * 2;
            }
          }
          if (r1() < 0.03) drip(T, t + r1() * 0.2, [80, 82, 87, 92, 94][r1() * 5 | 0], 0.12);
        }
      },
      tower: {
        v: 0.31,
        g: [0.5, 0.55, 0.7],
        lp: 1300,
        rev: 0.45,
        dly: 0.26,
        amb: [0.05, 260, 0.03, 0, 900],
        room: 1.1,
        mix: (T) => {
          T.knob(1, 900 + Math.min(1, T.n / 320) * 1500);
        },
        f(T, n, t) {
          const u = Math.min(1, n / 256), q = n % 128, k = n & 3, cell = TOW_CELL[q >> 5];
          prog(T, TOW, n, t, { g: 0.12 + 0.1 * u, b: 0.3, v: [0.8, 0.9, 1], a: 1.6, r: 2.2 });
          if ((q & 31) === 0) bass(T, t, 29, 12 * playing.TD, 0.45, { c: 360 });
          drum("tile", T, t, k === 0 ? 0.2 : k === 2 ? 0.14 : 0.05, k === 0 ? 1.02 : k === 2 ? 0.82 : 1.3, {
            pan: k === 2 ? 0.3 : -0.3,
            log: 0
          });
          if (n % 16 === 8) drum("metal", T, t, 0.05, 0.74, { f: 2600 });
          if (n >= 64) {
            const i = n % 5, a = n % 15;
            ep(T, t + h(6e-3), cell[i], (i === 0 ? 0.42 : 0.26) + (a === 0 ? 0.1 : 0), {
              len: 0.55,
              br: 0.6 + u * 0.6,
              ln: "c"
            });
          }
          if (n >= 128 && n % 3 === 0) smp("kal", T, t, cell[(n / 3 | 0) % 5] + 24, 0.09 + 0.05 * u, { pan: 0.45 });
          if (n >= 192) {
            if (n % 8 === 0) drum("taiko", T, t, 0.3, 0.8, { f: 380 });
            if (n % 8 === 3) drum("taiko", T, t, 0.16, 0.8, { f: 300 });
          }
        }
      },
      roof: {
        v: 0.192,
        g: [0.6, 0.5, 0.4],
        lp: 1100,
        rev: 0.8,
        dly: 0.4,
        amb: [0.62, 480, 0.2, 0, 900],
        room: 0.9,
        f(T, n, t) {
          prog(T, ROF, n, t, { g: 0.17, b: 0.3, v: [1, 0.9, 1], a: 5, r: 5 });
          const q = n % 144;
          if (q === 20) glass(T, t, 60 * playing.TD, 84, 0.06, { a: 5, r: 5, to: T.air });
          if (q === 88) glass(T, t, 44 * playing.TD, 89, 0.05, { a: 4, r: 5, to: T.air });
          if (q === 64) drum("taiko", T, t, 0.3, 0.5, { f: 200, to: T.plk });
        }
      },
      boss: {
        v: 0.187,
        g: [0.62, 0.62, 0.9],
        lp: 2400,
        rev: 0.3,
        dly: 0.2,
        amb: [0.16, 420, 0.05, 0, 900],
        room: 0.8,
        mix: (T) => {
          T.knob(1, S3.boss === 2 ? 3200 : 2300);
        },
        f(T, n, t) {
          const p2 = S3.boss === 2;
          if (n < 32) {
            const e2 = { 0: 1, 12: 0.5, 16: 0.9, 22: 0.6, 26: 0.7, 28: 0.5, 29: 0.4, 30: 0.8, 31: 0.6 }[n];
            if (e2) drum("taiko", T, t, e2, n > 26 ? 1.12 : 0.86);
            if (n === 0) {
              pad(T, t, 30 * playing.TD, 34, 0.5, { a: 1.6, r: 0.4 });
              pad(T, t, 30 * playing.TD, 41, 0.34, { a: 2.4, r: 0.4 });
              pad(T, t + 0.8, 22 * playing.TD, 57, 0.2, { a: 2, r: 0.3, to: vox(T) });
            }
            if (n >= 16 && n % 2 === 0) drum("shime", T, t, 0.1 + (n - 16) * 0.018);
            if (n === 20) swell(T, t, 12 * playing.TD, 0.7);
            return;
          }
          const q = n - 32 & 255, bar2 = q >> 4, k = q & 15, e = k >> 1, cyc = n - 32 >> 8, fill = (bar2 & 3) === 3, [r, x] = BOS_ROOT[bar2], acc2 = k === 0 || k === 6 || k === 12;
          if (acc2) {
            drum("taiko", T, t, k ? 0.62 : 0.78, k === 12 ? 1.08 : 0.96);
            pump(T, t, 0.5);
          }
          if (k === 0 && (bar2 & 7) === 0) {
            drum("taiko", T, t, 0.8, 0.55);
            drum("snr", T, t, 0.5, 0.5);
          }
          if ((bar2 & 1 || p2) && (k === 3 || k === 9)) drum("tom", T, t, 0.3, k === 3 ? 0.8 : 0.95, { pan: -0.35 });
          if (k === 14 && bar2 & 1) drum("tom", T, t, 0.42, 1.12, { pan: 0.35 });
          if (p2 ? k === 4 || k === 12 : k === 8) {
            drum("snr", T, t, 0.95, 0.92);
            drum("tom", T, t, 0.4, 1.3);
          }
          if (fill && k > 11) {
            drum("snr", T, t, 0.3 + (k - 12) * 0.13, 1.05);
            drum("tom", T, t, 0.3 + (k - 12) * 0.08, 0.7 + (k - 12) * 0.13, { pan: (k - 13.5) * 0.3 });
          }
          const s = [0.5, 0, 0.26, 0.4, 0, 0.24, 0.5, 0, 0.26, 0.4, 0, 0.24, 0.5, 0, 0.34, 0.22][k];
          if (s) drum("shime", T, t, s * 0.8, 1 + k % 3 * 0.05, { pan: 0.4 });
          drum("hat", T, t, (k & 1 ? 0.16 : k & 2 ? 0.42 : 0.24) * (p2 ? 1.4 : 1), k & 1 ? 1.15 : 1, {
            pan: -0.2,
            log: 0
          });
          if (!(k & 1))
            bass(
              T,
              t,
              e >= 6 ? x : e === 2 ? r + 12 : e === 5 ? r + 7 : r,
              (acc2 ? 1.6 : 1.05) * playing.TD,
              acc2 ? 1.7 : 1.05,
              {
                saw: 1,
                c: p2 ? 600 : 460
              }
            );
          else if (p2 && k !== 13) bass(T, t, r + 12, 0.7 * playing.TD, 0.7, { saw: 1, c: 540 });
          const c = chordAt(BOS, q), sing = q < 128 || p2 || cyc & 1;
          prog(T, BOS, q, t, { g: p2 ? 0.36 : 0.3, b: 0, v: [1, 0.9, 0.9, 0.7], a: 0.3, r: 0.6, to: vox(T) });
          if (sing)
            line(BOS_LD, q, (m, d) => {
              lead(T, t, m, d * playing.TD * 0.92, q < 128 ? 0.9 : 0.82);
              if (p2) lead(T, t, m + 12, d * playing.TD * 0.9, 0.3);
            });
          else if (acc2 && bar2 & 1) for (const m of c.slice(2, 5)) lead(T, t, m, (k === 12 ? 3 : 1.8) * playing.TD, 0.5);
          if (p2 || q >= 128 && sing) {
            const i = [0, 2, 1, 3, 2, 1][n % 6];
            if (p2 || !(n & 1))
              smp("kal", T, t, c[2 + i] + 12, (n % 3 ? 0.2 : 0.34) * (p2 ? 1.1 : 0.9), { pan: n & 1 ? -0.3 : 0.3 });
          }
          if (q === 244) swell(T, t, 12 * playing.TD, p2 ? 0.8 : 0.5);
        }
      }
    };
    const arp = (T, c, k, bar2, t, v) => {
      const i = (bar2 & 1 ? [0, -1, -1, 2, -1, 4, -1, -1, 3, -1, 5, -1, -1, 4, -1, -1] : [1, -1, -1, 3, -1, -1, 4, -1, 2, -1, -1, 5, -1, -1, 6, -1])[k];
      if (i < 0) return;
      const p = [c[3], c[4], c[5], c[2] + 12, c[3] + 12, c[4] + 12, c[5] + 12, c[2] + 24].filter((m) => !c.some((q, j) => j && Math.abs(q - m) === 1)).sort((a, b) => a - b);
      smp("kal", T, t + h(0.014), p[Math.min(i, p.length - 1)], v * (k === 0 ? 1 : k & 1 ? 0.72 : 0.86), {
        pan: -0.28
      });
      if (k > 7 && r1() < 0.06)
        for (let j = 1; j < 4; j++)
          smp("kal", T, t + j * playing.TD / 3, p[Math.min(i, p.length - 1)] + (j > 1 ? 12 : 0), v * 0.5 / j, {
            pan: j * 0.25,
            damp: 0.05
          });
    };
    const pulse = (T, k, bar2, t, v) => {
      const sw = k & 1 ? 0.032 : 0;
      if (k === 0 || k === 10 || k === 7 && bar2 % 4 === 3) drum("taiko", T, t, (k ? 0.2 : 0.27) * v, 0.92, { f: 620 });
      if (k === 4 || k === 12) drum("brush", T, t + 8e-3, 0.3 * v, k === 4 ? 1 : 0.94, { pan: 0.15 });
      if (k === 15 || k === 9 && bar2 & 1) drum("brush", T, t + sw, 0.1 * v, 1.25, { pan: 0.15 });
      const s = [0, 0, 0.5, 0.2, 0, 0, 0.5, 0.24, 0, 0.2, 0.5, 0, 0, 0.22, 0.5, 0.3][k];
      if (s) drum("hat", T, t + sw, s * 0.16 * v, 0.9, { pan: -0.3, log: 0 });
    };
    const swell = (T, t, d, v) => {
      const s = SRC("white", 1), f = BQ("bandpass", 900, 0.8), g = G(0, T.plk), p = g.gain;
      s.loop = true;
      f.frequency.setValueAtTime(700, t);
      f.frequency.exponentialRampToValueAtTime(5200, t + d);
      p.setValueAtTime(5e-4, t);
      p.exponentialRampToValueAtTime(v * 0.22, t + d - 0.01);
      p.linearRampToValueAtTime(0, t + d + 0.04);
      s.connect(f);
      f.connect(g);
      keep2(T, s, t, t + d + 0.1);
    };
    return { TRK };
  };

  // src/view/audio/music.ts
  var createMusic = (mixer, instruments, tracks) => {
    const {
      C: C2,
      playing,
      G,
      mus,
      dry,
      BQ,
      mRev,
      dIn,
      knob,
      dL,
      dR,
      dng,
      S: S3,
      queue,
      buf,
      offline,
      tape,
      mSt,
      kSt,
      kD,
      kLP,
      kWf,
      kHf,
      kW,
      kH,
      kA,
      kAf,
      kRoom,
      E: E3
    } = mixer;
    const { live, pad, drum } = instruments;
    const { TRK } = tracks;
    let cur = "", lit = false, tk = 0, tkT = 0;
    const open = (name, t, tau) => {
      const d = TRK[name], f = [G(0, mus), G(0, mus), G(0, dry)], pmp = G(1, f[0]), pad2 = BQ("lowpass", d.lp, -1, pmp), air = G(1, pmp), low2 = G(1, f[0]), plk = BQ("highpass", 115, -3, f[1]), prc = G(1, f[2]), r = G(d.rev, mRev), q = G(d.rev * 0.4, mRev), e = G(d.dly, dIn);
      f[0].connect(r);
      f[1].connect(r);
      f[2].connect(q);
      f[1].connect(e);
      const T = {
        name,
        d,
        n: 0,
        fresh: true,
        skip: 0,
        src: [],
        ln: {},
        bf: 0,
        die: 0,
        end: 0,
        lev: 1,
        m: 1,
        fq: d.lp,
        tau,
        ft: t + 4,
        f,
        pmp,
        pad: pad2,
        air,
        low: low2,
        plk,
        prc,
        x: [r, q, e],
        k: f.map((g) => knob(g.gain, 0)),
        kf: knob(pad2.frequency, d.lp),
        knob: (g, f2) => {
          T.m = g;
          T.fq = f2;
        }
      };
      live.push(T);
      return T;
    };
    const retire = (T, t, tau, hold) => {
      if (T.lev || t + hold < T.die) {
        T.lev = 0;
        T.tau = tau;
        T.ft = t + 60;
        T.die = t + hold;
        T.end = t + hold + tau * 6;
      }
    };
    const close = (T, t) => {
      for (const { n, end } of T.src)
        if (end > t)
          try {
            n.stop(t);
          } catch {
          }
      for (const g of [...T.f, ...T.x]) g.disconnect();
      T.src.length = 0;
    };
    const go2 = (name, t) => {
      const was2 = cur;
      cur = name;
      const bos = name === "boss", wb = was2 === "boss";
      for (const T2 of live)
        if (T2.name !== name)
          retire(
            T2,
            t,
            bos ? 0.3 : wb ? 0.35 : name === "dawn" ? 0.7 : 1.1,
            bos || wb || name === "dawn" || was2 === "dawn" ? 0 : 2.2
          );
      const T = live.find((q) => q.name === name && !bos);
      if (T) {
        T.lev = 1;
        T.die = 0;
        T.end = 0;
        T.tau = 0.8;
        T.ft = t + 3;
      } else {
        const N2 = open(name, t, bos ? 0.02 : wb ? 2 : name === "dawn" ? 0.5 : was2 ? 1 : 0.8);
        if (was2 === "dusk" && name === "plaza") N2.n = 232;
      }
      const td = bos ? TDB : name === "dawn" ? TDD : TD0;
      if (bos || wb) {
        tk = 0;
        tkT = t + (bos ? 0.05 : 0.4);
      }
      if (td !== playing.TD) {
        playing.TD = td;
        for (const d of [dL, dR]) d.delayTime.setTargetAtTime(playing.TD * 3, t, 0.06);
      }
    };
    const DGR = { name: "danger", src: [], pad: dng, prc: dng }, HRT = { name: "heart", src: [], prc: dry };
    let dg = 0, dead2 = false, gT = 0, gu = 1;
    const threat = (t, k, B) => {
      const v = clamp(dg * 1.15, 0, 1);
      if (k === 0) {
        pad(DGR, t, (B - 1) * playing.TD, 41, 0.5, { a: 0.5, r: 0.8 });
        pad(DGR, t, (B - 1) * playing.TD, 54, 0.13, { a: 0.9, r: 0.8 });
      }
      const e = { 0: 0.95, 3: 0.42, 6: 0.7, 8: 0.3, 11: 0.5, 12: 0.6, 14: v > 0.6 ? 0.4 : 0, 16: 0.75, 19: 0.4 }[k];
      if (e) drum("taiko", DGR, t, e * 0.62, k === 0 ? 0.92 : 1.04);
      if (v > 0.45) {
        if (k % 2 === 0) drum("hat", DGR, t, k % 4 === 2 ? 0.16 : 0.08, 0.8, { pan: 0.3, log: 0 });
        if (k === 4 || k === 12 || k === 10) drum("tom", DGR, t, 0.26, 0.8, { pan: -0.3 });
        if (k === 7 || k === 15) drum("shime", DGR, t, 0.12, 0.82, { pan: 0.3 });
      }
    };
    const run = (t) => {
      if (!tkT) tkT = t + 0.06;
      else if (tkT < t + 0.01) {
        const k = Math.ceil((t + 0.05 - tkT) / playing.TD);
        tkT += k * playing.TD;
        tk += k;
        if (k > 10) {
          for (const T of live) retire(T, t, 0.15, 0);
          open(cur, t, 0.5);
        } else
          for (const T of live) {
            T.n += k;
            T.skip = k;
          }
      }
      for (let i = 0; tkT < t + 0.3 && i < 16; i++) {
        if (cur === "boss" && (tk & 15) === 0) playing.TD = S3.boss === 2 ? TDC : TDB;
        const here = live.find((T) => T.name === cur), B = here && here.d.bar || 16;
        if (cur !== "boss" && dg > 0.06) threat(tkT, here ? here.n % B : tk & 15, B);
        for (const T of live)
          if (!T.die || tkT < T.die) {
            T.d.f(T, T.n, tkT);
            T.n++;
            T.fresh = false;
            T.skip = 0;
          }
        if (S3.hp < 0.28 && !dead2 && cur !== "title" && (tk & 7) === 0) {
          drum("tom", HRT, tkT, 0.15, 0.6, { f: 700 });
          drum("tom", HRT, tkT + 0.17, 0.09, 0.55, { f: 600 });
        }
        tk++;
        tkT += playing.TD;
      }
    };
    const update = (dt, s) => {
      dt = dt > 0 && dt < 1 ? dt : 0.016;
      const next = queue.shift();
      if (next) buf(next);
      if (C2.state !== "running" && !offline) return;
      const t = C2.currentTime;
      S3.cuts = s.cuts || {};
      S3.n = 0;
      for (const on of Object.values(S3.cuts)) if (on) S3.n++;
      S3.lamp = clamp(s.lamp || 0, 0, 1);
      S3.danger = clamp(s.danger || 0, 0, 1);
      S3.boss = s.boss || 0;
      S3.hp = s.hp ?? 1;
      if (s.title) lit = false;
      else if (s.lit !== void 0) lit = !!s.lit;
      else if (S3.lamp > 1e-3) lit = true;
      const want = s.title ? "title" : s.dawn ? "dawn" : S3.boss ? "boss" : !s.zone || !TRK[s.zone] || s.zone === "plaza" ? lit ? "plaza" : "dusk" : s.zone;
      if (want !== cur) go2(want, t);
      if (!!s.dead !== dead2) {
        dead2 = !!s.dead;
        const d = tape.delayTime, g = mSt.gain;
        g.cancelScheduledValues(t);
        if (dead2) {
          d.setValueAtTime(0.024, t);
          d.linearRampToValueAtTime(0.6, t + 3.2);
          g.setTargetAtTime(0, t + 0.35, 0.85);
        } else {
          d.cancelScheduledValues(t);
          g.setTargetAtTime(0, t, 0.025);
          d.setValueAtTime(0.024, t + 0.16);
          g.setTargetAtTime(1, t + 0.2, 0.6);
          kSt.v = 1;
        }
      }
      dg += ((dead2 || cur === "boss" || cur === "title" || cur === "dawn" ? 0 : S3.danger) - dg) * (1 - Math.exp(-dt * (S3.danger > dg ? 2.6 : 0.55)));
      if (dg < 4e-3) dg = 0;
      kD.to(dg * 0.2, 0.25);
      if (!dead2) kSt.to(s.paused ? 0.5 : 1, 0.25);
      kLP.to(
        dead2 ? 170 : s.paused ? 750 : Math.min(S3.hp < 0.28 ? 5200 : 15e3, 15e3 * Math.pow(0.2, dg)),
        dead2 ? 0.6 : 0.35
      );
      for (let i = live.length - 1; i >= 0; i--) {
        const T = live[i];
        if (T.end && t > T.end) {
          live.splice(i, 1);
          close(T, t);
          continue;
        }
        if (T.d.mix) T.d.mix(T);
        const a2 = t < T.ft ? T.tau : 0.35;
        for (let j = 0; j < 3; j++) T.k[j].to(T.lev * T.m * T.d.v * T.d.g[j], a2);
        T.kf.to(T.fq, 0.5);
      }
      const a = TRK[cur].amb;
      if ((gT -= dt) <= 0) {
        gT = rr(0.8, 2.4);
        gu = rr(0.55, 1.05);
        kWf.to(a[1] * rr(0.78, 1.3), 0.9);
        kHf.to(a[1] * rr(2.1, 3.2), 1.1);
      }
      kW.to(a[0] * gu, 1.1);
      kH.to(a[2] * (gu * 1.6 - 0.7), 1);
      if (a[3] >= 0) {
        const w = (s.fall || 0) * 0.1;
        kA.to(Math.max(a[3], w), 0.7);
        kAf.to(w > a[3] ? 1150 : a[4], 0.7);
      } else kA.v = -1;
      kRoom.to(TRK[cur].room, 0.8);
      if (playing.warm || E3.fail) run(t);
      if ((tk & 31) === 0)
        for (const T of [...live, DGR, HRT]) {
          const q = T.src;
          let j = 0;
          for (const s2 of q) if (s2.end > t) q[j++] = s2;
          q.length = j;
        }
    };
    return { update, live };
  };

  // src/view/audio/effect_voices.ts
  var createEffectVoices = (mixer, instruments) => {
    const { playing, G, SRC, BQ, OSC, PAN, SR } = mixer;
    const { vowel, held } = instruments;
    const voice = {};
    const vs = [], lastT = {}, flips = {};
    const flip = (k) => flips[k] = !flips[k];
    const fin = (n, t1) => {
      n.stop(t1);
      voice.V.src.push(n);
      if (t1 > voice.V.end) {
        voice.V.end = t1;
        voice.V.last = n;
      }
      return n;
    };
    const env2 = (t, a, d, g, hold = 0, to) => {
      const n = G(0, to || voice.V.out), p = n.gain;
      g *= voice.V.l;
      p.setValueAtTime(0, t);
      p.linearRampToValueAtTime(g, t + a);
      if (hold) p.setValueAtTime(g, t + a + hold);
      p.exponentialRampToValueAtTime(g * 1e-3 + 1e-7, t + a + hold + d);
      return n;
    };
    const nz = (k, t, a, d, g, type, f0, f1 = f0, q = 0.8, o = {}) => {
      if (type === "bandpass" && k !== "white") g *= 2.2;
      const s = SRC(k, (o.r || 1) * rr(0.93, 1.07)), f = BQ(type, f0 * voice.V.p, q, env2(t, a, d, g, o.h, o.to)), p = f.frequency, h = o.h || 0;
      s.loop = true;
      if (o.m || f1 !== f0) {
        p.setValueAtTime(f0 * voice.V.p, t);
        if (o.m) p.exponentialRampToValueAtTime(o.m * voice.V.p, t + a);
        if (h) p.setValueAtTime((o.m || f0) * voice.V.p, t + a + h);
        p.exponentialRampToValueAtTime(f1 * voice.V.p, t + a + h + d * (o.k || 0.75));
      }
      s.connect(f);
      s.start(t, r1() * s.buffer.duration * 0.95);
      fin(s, t + a + h + d + 0.01);
    };
    const tn = (w, t, a, d, g, f0, f1 = f0, o = {}) => {
      const n = OSC(w, f0 * voice.V.p), p = n.frequency, h = o.h || 0;
      if (f1 !== f0) {
        p.setValueAtTime(f0 * voice.V.p, t);
        if (o.u) p.setTargetAtTime(f1 * voice.V.p, t, o.u);
        else p.exponentialRampToValueAtTime(f1 * voice.V.p, t + (o.s || a + h + d));
      }
      n.connect(env2(t, a, d, g, h, o.to));
      n.start(t);
      fin(n, t + a + h + d + 0.01);
      return n;
    };
    const nt = (w, t, a, d, g, m, o) => tn(w, t, a, d, g, mf(m), void 0, o);
    const sh = (k, t, g, r = 1, o = {}) => {
      const s = SRC(k, r * voice.V.p), e = G(g * voice.V.l, voice.V.out);
      s.connect(o.f ? BQ(o.ft || "lowpass", o.f, 0, e) : e);
      s.start(t);
      fin(s, t + s.buffer.duration / (r * voice.V.p));
      if (o.d) {
        e.gain.setValueAtTime(g * voice.V.l, t);
        e.gain.setTargetAtTime(0, t + 0.01, o.d);
      }
    };
    const click = (t, g, f = 2600) => nz("white", t, 4e-4, 0.013, g, "highpass", f);
    const chime = (t, m, g, o) => sh("bel", t, g, mf(m) / 1108.73, o);
    const bub = (t, f, g) => tn("sine", t, 4e-3, 0.075, g, f, f * 1.9, { s: 0.06 });
    const trem = (t, f, depth, dur, type = "sine") => {
      const g = G(1 - depth / 2, voice.V.out), o = OSC(type, f), k = G(depth / 2, g.gain);
      o.connect(k);
      o.start(t);
      fin(o, t + dur);
      return g;
    };
    const bpf = (t, f0, f1, s, q, to) => {
      const f = BQ("bandpass", f0 * voice.V.p, q, to || voice.V.out);
      if (f1 !== f0) {
        f.frequency.setValueAtTime(f0 * voice.V.p, t);
        f.frequency.exponentialRampToValueAtTime(f1 * voice.V.p, t + s);
      }
      return f;
    };
    const chord = (tab, t, a, h, d, g, ...ms) => {
      if (tab === "glass") {
        for (const m of ms) {
          const f = mf(m), e = env2(t, a, d, g, h);
          for (const [k, x, v] of [
            [1, -0.35, 1],
            [1.0009, 0.8, 0.42],
            [2.001, 0, 0.16]
          ]) {
            const o = OSC("sine", f * k);
            o.connect(PAN(x, G(v, e)));
            o.start(t);
            fin(o, t + a + h + d + 0.01);
          }
        }
        return;
      }
      if (!playing.warm) return;
      const to = tab === "vox" ? vowel(voice.V.out, voice.V.out) : voice.V.out;
      for (const m of ms) {
        const s = held(playing.warm, m);
        s.connect(env2(t, a, d, g * playing.warm.k, h, to));
        s.start(t, (LEAD + r1() * LOOP) / SR);
        fin(s, t + a + h + d + 0.01);
      }
    };
    const groan = (t, d, f0, f1, g, c = 420) => {
      const am = trem(t, rr(13, 19), 0.5, d + 0.1), b = bpf(t, c, c * 1.3, d, 3.2, am), o = tn("sawtooth", t, d * 0.3, d * 0.5, g * 3, f0, f1, { s: d, h: d * 0.2, to: b }), n = SRC("pink", 0.5), k = G(f0 * 0.16, o.frequency);
      n.loop = true;
      n.connect(k);
      n.start(t, r1());
      fin(n, t + d + 0.05);
    };
    const HEFT = {
      grass: 1.9,
      tile: 1.5,
      metal: 1.4,
      water: 1.2,
      dirt: 0.95,
      mud: 0.85,
      wood: 0.9
    };
    const foot = (t, m, k) => {
      k *= HEFT[m ?? ""] || 1;
      switch (m) {
        case "wood":
          sh("wood2", t, 0.55 * k, rr(0.72, 0.88));
          sh("wood", t + 2e-3, 0.4 * k, rr(0.95, 1.2));
          tn("sine", t, 2e-3, 0.07, 0.3 * k, 155, 90, { u: 0.015 });
          nz("pink", t, 1e-3, 0.03, 0.6 * k, "bandpass", 1300, 800, 0.8);
          break;
        case "metal":
          sh("metal", t, 0.16 * k, rr(0.66, 0.8), { d: 0.05 });
          tn("sine", t, 2e-3, 0.06, 0.4 * k, 190, 110, { u: 0.012 });
          nz("pink", t, 1e-3, 0.025, 0.5 * k, "bandpass", 2400, 1800, 1);
          break;
        case "grass":
          nz("white", t, 0.014, 0.08, 0.34 * k, "bandpass", 3600, 2500, 0.7);
          nz("crk", t + 8e-3, 0.01, 0.06, 0.5 * k, "bandpass", 4600, 3600, 0.7);
          tn("sine", t, 4e-3, 0.05, 0.25 * k, 130, 80, { u: 0.015 });
          break;
        case "dirt":
          nz("pink", t, 3e-3, 0.065, 1.4 * k, "lowpass", 1e3, 380);
          nz("crk", t, 2e-3, 0.07, 1.3 * k, "bandpass", 2300, 1700);
          nz("pink", t, 3e-3, 0.05, 0.4 * k, "bandpass", 1200, 700, 0.8);
          tn("sine", t, 3e-3, 0.06, 0.4 * k, 130, 74, { u: 0.015 });
          break;
        case "water":
          nz("white", t, 0.01, 0.15, 0.5 * k, "bandpass", 1700, 850, 0.8);
          bub(t + rr(0.02, 0.05), rr(420, 760), 0.3 * k);
          bub(t + rr(0.06, 0.1), rr(600, 1050), 0.2 * k);
          tn("sine", t, 3e-3, 0.06, 0.3 * k, 140, 84, { u: 0.015 });
          break;
        case "tile":
          sh("tile", t, 0.3 * k, rr(0.72, 0.92));
          nz("pink", t, 1e-3, 0.03, 0.7 * k, "bandpass", 1900, 1300, 0.9);
          tn("sine", t, 2e-3, 0.05, 0.35 * k, 210, 120, { u: 0.01 });
          break;
        case "mud":
          nz("pink", t, 0.02, 0.1, 1.5 * k, "bandpass", 240, 640, 2.6);
          nz("white", t + 0.03, 0.01, 0.05, 0.16 * k, "bandpass", 1500, 2300, 1.4);
          bub(t + 0.06, 230, 0.4 * k);
          break;
        default:
          nz("pink", t, 12e-4, 0.035, 1.2 * k, "bandpass", 1500, 950, 0.8);
          tn("sine", t, 2e-3, 0.055, 0.5 * k, 165, 88, { u: 0.011 });
          sh("stone", t, 0.16 * k, rr(0.85, 1.15));
      }
    };
    const blow = (t, k, f) => {
      click(t, 0.75 * k);
      tn("sine", t, 8e-4, 0.17 * f, 0.8 * k, 240 / Math.sqrt(f), 66 / Math.sqrt(f), { u: 0.017 * f });
      tn("triangle", t, 8e-4, 0.09 * f, 0.5 * k, 470 / Math.sqrt(f), 170 / Math.sqrt(f), { u: 0.013 * f });
    };
    const quake = (t, k, d) => {
      tn("sine", t, 1e-3, d, 1.4 * k, 145, 34, { u: 0.05 });
      tn("triangle", t, 1e-3, d * 0.3, 0.6 * k, 250, 68, { u: 0.03 });
      nz("pink", t, 2e-3, d * 0.6, 2.3 * k, "lowpass", 3400, 130);
    };
    const links = (t, n, d, g, lo = 0.8, hi = 1.5) => {
      for (let i = 0; i < n; i++)
        sh("metal", t + d * i / n + r1() * d / n * 0.7, g * rr(0.5, 1), rr(lo, hi), { d: 0.05 });
    };
    const rubble = (t, n, d, g, k = "stone") => {
      for (let i = 0; i < n; i++) {
        const u = r1();
        sh(k, t + d * Math.pow(u, 1.4), g * (1.1 - u) * rr(0.5, 1), rr(0.6, 1.7));
      }
    };
    const fire = (t, a, h, d, g, f = 1500) => {
      nz("pink", t, a, d, g, "lowpass", f * 0.3, f * 0.16, 1, { m: f, h });
      nz("crk", t + a * 0.5, a, d * 0.8, g * 0.5, "bandpass", 2300, 1700, 0.7, { h });
    };
    const key = (t, m, v, d) => {
      const f = mf(m), c = OSC("sine", f), b = OSC("sine", f + 0.5), i = G(0, c.frequency), e = env2(t, 4e-3, d, v, 0, voice.V.hp || (voice.V.hp = BQ("highpass", 130, -3, voice.V.out)));
      for (const n of [c, b]) {
        n.frequency.setValueAtTime(f * 0.975, t);
        n.frequency.setTargetAtTime(f, t + 2e-3, 0.015);
      }
      i.gain.setValueAtTime(f * (0.5 + v), t);
      i.gain.setTargetAtTime(f * 0.15, t, 0.12);
      b.connect(i);
      c.connect(e);
      c.start(t);
      b.start(t);
      fin(b, t + d);
      fin(c, t + d);
    };
    const scream = (t, d, g, p) => {
      const a = trem(t, 29, 0.4, d + 0.3, "triangle"), w = [bpf(t, 800, 1350, 0.13, 1.6, a), bpf(t, 1700, 2500, 0.15, 2.2, a)], lo = BQ("lowpass", 900, 0, a), n = SRC("pink", 1.3), k = G(30 * p), y = OSC("sine", 6.4), x = G(0);
      w[0].frequency.exponentialRampToValueAtTime(760, t + d);
      w[1].frequency.exponentialRampToValueAtTime(1500, t + d);
      n.loop = true;
      n.connect(k);
      n.start(t, r1());
      fin(n, t + d + 0.1);
      x.gain.setValueAtTime(0, t + 0.12);
      x.gain.linearRampToValueAtTime(34 * p, t + d * 0.6);
      y.connect(x);
      y.start(t);
      fin(y, t + d + 0.1);
      for (const [q, v, to] of [
        [1, 2.4, w[0]],
        [1.004, 2, w[1]],
        [1.122, 1.7, w[0]],
        [1.128, 1.5, w[1]],
        [0.5, 1, lo]
      ]) {
        const o = OSC("sawtooth", 300), f = o.frequency, m = p * q;
        f.setValueAtTime(330 * m, t);
        f.exponentialRampToValueAtTime(930 * m, t + 0.12);
        f.setTargetAtTime(800 * m, t + 0.12, 0.18);
        f.setValueAtTime(805 * m, t + d * 0.5);
        f.exponentialRampToValueAtTime(700 * m, t + d * 0.64);
        f.exponentialRampToValueAtTime(230 * m, t + d);
        k.connect(f);
        x.connect(f);
        o.connect(env2(t, 0.04, d * 0.5, v * g, d * 0.66, to));
        o.start(t);
        fin(o, t + d * 1.2 + 0.02);
      }
      nz("pink", t, 0.05, d * 0.5, 0.5 * g, "bandpass", 1100, 800, 0.8, { m: 2400, h: d * 0.35, to: a });
      tn("sine", t, 0.04, d * 0.7, 0.9 * g, 78 * p, 40 * p, { h: d * 0.3 });
      tn("triangle", t, 0.04, d * 0.6, 0.5 * g, 118 * p, 62 * p, { h: d * 0.3, to: a });
      quake(t + 0.02, 0.4 * g, 0.6);
    };
    return {
      trem,
      bpf,
      nz,
      tn,
      sh,
      bub,
      flip,
      click,
      quake,
      nt,
      blow,
      fire,
      rubble,
      foot,
      links,
      groan,
      chime,
      chord,
      fin,
      key,
      scream,
      lastT,
      vs,
      voice
    };
  };

  // src/view/audio/effects.ts
  var createEffects = (mixer, instruments, voices) => {
    const { C: C2, playing, BQ, SRC, G, S: S3, offline, sRev, sBus, cBus, PAN, duck } = mixer;
    const { W } = instruments;
    const {
      voice,
      trem,
      bpf,
      nz,
      tn,
      sh,
      bub,
      flip,
      click,
      quake,
      nt,
      blow,
      fire,
      rubble,
      foot,
      links,
      groan,
      chime,
      chord,
      fin,
      key,
      scream,
      lastT,
      vs
    } = voices;
    const WIND = {
      soldier: [
        0.865,
        (t) => {
          const a = trem(t, 37, 0.75, 0.36, "sawtooth"), b = bpf(t, 850, 1700, 0.26, 2, a);
          nz("pink", t, 0.21, 0.08, 0.9, "bandpass", 900, 1900, 1.4, { m: 2100, to: a });
          tn("sawtooth", t, 0.2, 0.08, 0.8, 233, 349, { s: 0.26, to: b });
          nz("crk", t, 0.2, 0.08, 1, "bandpass", 2600, 3400, 0.8);
        }
      ],
      // paper rasp
      shield: [
        1.28,
        (t) => {
          const a = trem(t, 16, 0.7, 0.4, "sawtooth"), b = bpf(t, 310, 500, 0.3, 2.6, a);
          tn("sawtooth", t, 0.2, 0.1, 2.2, 78, 117, { s: 0.3, to: b });
          nz("pink", t, 0.2, 0.1, 0.35, "bandpass", 380, 600, 2, { to: a });
          for (const [d, r, g] of [
            [0.02, 0.66, 0.5],
            [0.14, 0.74, 0.75],
            [0.22, 0.82, 1]
          ])
            sh("wood2", t + d, g, r);
        }
      ],
      // wood under strain
      watch: [
        0.579,
        (t) => {
          sh("metal", t, 0.3, 1.5, { d: 0.03 });
          nz("white", t, 0.24, 0.07, 0.8, "bandpass", 2400, 5400, 5);
          nz("pink", t, 0.22, 0.07, 0.5, "bandpass", 1500, 3e3, 4);
          for (const [f, g] of [
            [1175, 0.3],
            [2380, 0.2],
            [3560, 0.1]
          ])
            tn("sine", t, 0.22, 0.12, g, f, f * 1.19, { s: 0.28 });
        }
      ],
      // cold steel drawn
      golem: [
        0.757,
        (t) => {
          const a = trem(t, 11, 0.65, 0.5, "triangle");
          nz("pink", t, 0.26, 0.12, 0.9, "lowpass", 150, 260, 3, { to: a });
          nz("pink", t, 0.26, 0.12, 1.1, "bandpass", 420, 760, 1.2, { to: a });
          tn("sine", t, 0.26, 0.12, 0.42, 46, 70, { s: 0.34 });
          tn("triangle", t, 0.26, 0.12, 0.5, 92, 140, { s: 0.34, to: a });
          sh("stone2", t + 0.03, 0.6, 0.5);
          sh("stone", t + 0.17, 0.7, 0.56);
          sh("stone2", t + 0.27, 0.9, 0.62);
        }
      ],
      // stone turning on stone
      angler: [
        1.09,
        (t) => {
          const a = trem(t, 24, 0.8, 0.42, "sawtooth"), b = bpf(t, 460, 1250, 0.28, 1.8, a);
          for (const f of [82, 87]) tn("sawtooth", t, 0.2, 0.09, 1.6, f, f * 1.5, { s: 0.28, to: b });
          nz("pink", t, 0.2, 0.09, 0.5, "bandpass", 500, 1100, 1.6, { to: a });
          bub(t + 0.08, 300, 0.5);
          bub(t + 0.16, 390, 0.6);
          bub(t + 0.23, 500, 0.7);
        }
      ],
      // wet throat
      moth: [
        0.699,
        (t) => {
          const a = trem(t, 52, 0.95, 0.4, "triangle");
          nz("pink", t, 0.2, 0.08, 1.4, "bandpass", 2500, 4200, 2, { to: a });
          tn("triangle", t, 0.2, 0.08, 0.16, 1397, 1865, { s: 0.27, to: a });
        }
      ],
      // wings speeding up
      archer: [
        0.951,
        (t) => {
          const a = trem(t, 29, 0.6, 0.42, "sawtooth"), b = bpf(t, 1200, 2200, 0.3, 3.4, a);
          tn("sawtooth", t, 0.24, 0.06, 2.4, 262, 440, { s: 0.3, to: b });
          tn("triangle", t, 0.24, 0.06, 0.1, 262, 440, { s: 0.3 });
          nz("crk", t, 0.22, 0.07, 0.7, "bandpass", 1700, 2500, 2);
          sh("wood", t, 0.3, 1.5);
        }
      ],
      // a string drawn tight
      thrower: [
        1.34,
        (t) => {
          for (const [d, r, g] of [
            [0, 0.5, 0.45],
            [0.085, 0.56, 0.55],
            [0.155, 0.62, 0.7],
            [0.21, 0.7, 0.85],
            [0.255, 0.78, 1]
          ]) {
            sh("tile", t + d, g, r);
            tn("triangle", t + d, 1e-3, 0.05, 0.3 * g, 990 * r, 900 * r);
          }
          nz("crk", t, 0.2, 0.08, 0.8, "bandpass", 1500, 2200, 1);
        }
      ]
      // clay rattling in a hand
    };
    const SFX = {
      dash: [
        0.246,
        0.1,
        0.07,
        (t) => {
          nz("pink", t, 0.03, 0.19, 1.5, "bandpass", 480, 620, 0.9, { m: 2500 });
          nz("white", t + 0.01, 0.02, 0.1, 0.1, "highpass", 5e3);
          tn("sine", t, 4e-3, 0.1, 0.5, 165, 58, { u: 0.03 });
        }
      ],
      swing: [
        0.275,
        0.06,
        0.08,
        (t) => {
          const u = flip("sw");
          nz("pink", t, 0.042, 0.1, 1.7, "bandpass", u ? 950 : 1250, u ? 1500 : 850, 2.2, { m: 3500 });
          nz("pink", t, 0.035, 0.11, 0.8, "bandpass", 330, 240, 0.9, { m: 720 });
          nz("white", t + 0.025, 0.012, 0.05, 0.13, "highpass", 6200);
        }
      ],
      swing3: [
        0.242,
        0.1,
        0.06,
        (t) => {
          nz("pink", t, 0.06, 0.17, 1.9, "bandpass", 500, 620, 1.9, { m: 2900 });
          nz("pink", t, 0.05, 0.16, 1, "bandpass", 210, 150, 0.9, { m: 520 });
          nz("white", t + 0.035, 0.018, 0.08, 0.15, "highpass", 5600);
          tn("sine", t + 0.01, 0.02, 0.16, 0.6, 120, 52, { s: 0.16 });
        }
      ],
      swingH: [
        0.28,
        0.18,
        0.05,
        (t) => {
          nz("pink", t, 0.075, 0.3, 2.2, "bandpass", 260, 300, 1.5, { m: 2100 });
          nz("pink", t, 0.07, 0.3, 1.3, "lowpass", 160, 120, 2, { m: 620 });
          nz("white", t + 0.05, 0.025, 0.13, 0.2, "highpass", 5e3, 4200);
          tn("sine", t, 0.04, 0.32, 0.9, 96, 40, { s: 0.3 });
          tn("triangle", t + 0.02, 0.04, 0.2, 0.24, 240, 84, { s: 0.22 });
        }
      ],
      thrust: [
        0.464,
        0.08,
        0.07,
        (t) => {
          nz("pink", t, 0.014, 0.1, 1.9, "bandpass", 1300, 5200, 2.4, { k: 0.7 });
          nz("pink", t, 0.012, 0.09, 1, "bandpass", 420, 900, 1);
          nz("white", t + 0.012, 8e-3, 0.06, 0.16, "highpass", 6800);
          tn("triangle", t, 3e-3, 0.05, 0.24, 300, 640, { s: 0.05 });
        }
      ],
      plunge: [
        0.172,
        0.15,
        0.04,
        (t) => {
          tn("sine", t, 0.05, 0.4, 0.3, 1560, 380, { s: 0.5, h: 0.08 });
          tn("triangle", t, 0.05, 0.36, 0.1, 1572, 384, { s: 0.5, h: 0.08 });
          nz("pink", t, 0.3, 0.16, 1.4, "bandpass", 500, 1400, 1.1, { m: 2400 });
        }
      ],
      plungeHit: [
        1.31,
        0.3,
        0.04,
        (t) => {
          click(t, 0.9);
          quake(t, 1, 0.8);
          sh("stone", t, 0.9, 0.55);
          sh("stone2", t + 0.014, 0.7, 0.8);
          sh("debris", t + 0.03, 0.5, 0.9);
          nz("pink", t + 0.02, 0.03, 0.42, 1, "bandpass", 1500, 240, 1.2);
        },
        [0.5, 0.16, 0.28]
      ],
      chargeOk: [
        0.644,
        0.22,
        0,
        (t) => {
          nt("sine", t, 2e-3, 0.45, 0.42, 80);
          nt("sine", t + 0.05, 2e-3, 0.7, 0.42, 87);
          nt("sine", t + 0.05, 2e-3, 0.3, 0.1, 99);
          nt("triangle", t, 2e-3, 0.16, 0.16, 68);
          click(t, 0.14, 5e3);
        }
      ],
      hit: [
        0.937,
        0.1,
        0.07,
        (t) => {
          blow(t, 1, 1);
          nz("pink", t, 1e-3, 0.1, 2, "bandpass", 2400, 780, 0.8);
          nz("white", t, 8e-4, 0.045, 0.5, "bandpass", 4300, 3e3, 0.7);
          sh("wood", t, 0.6, 1.25);
          nz("crk", t + 8e-3, 2e-3, 0.12, 1.4, "bandpass", 2700, 2e3, 0.7);
        }
      ],
      hitH: [
        0.909,
        0.2,
        0.05,
        (t) => {
          blow(t, 1.1, 1.9);
          nz("pink", t, 1e-3, 0.19, 2.5, "bandpass", 2100, 460, 0.75);
          nz("white", t, 8e-4, 0.07, 0.6, "bandpass", 3800, 2400, 0.7);
          sh("wood", t, 0.85, 0.84);
          sh("stone2", t + 0.01, 0.7, 0.78);
          nz("crk", t + 0.012, 2e-3, 0.24, 1.6, "bandpass", 2300, 1500, 0.7);
        },
        [0.8, 0.05, 0.12]
      ],
      hitS: [
        1.35,
        0.1,
        0.08,
        (t) => {
          click(t, 0.3, 3600);
          tn("triangle", t, 1e-3, 0.075, 0.5, 1500, 400, { u: 0.014 });
          tn("sine", t, 1e-3, 0.1, 0.6, 260, 100, { u: 0.015 });
          nz("crk", t, 1e-3, 0.09, 0.9, "bandpass", 3400, 2600, 0.8);
        }
      ],
      kill: [
        0.721,
        0.22,
        0.07,
        (t) => {
          blow(t, 0.7, 1.2);
          sh("paper", t + 0.01, 0.95, rr(0.9, 1.15));
          nz("pink", t + 0.06, 0.03, 0.42, 1.8, "lowpass", 1900, 130, 1.5);
          tn("sine", t + 0.05, 0.02, 0.34, 0.2, 520, 124, { s: 0.32 });
          sh("wood", t + 0.11, 0.3, 1.5);
          sh("tile", t + 0.15, 0.14, 1.4);
        }
      ],
      killBig: [
        0.728,
        0.35,
        0.05,
        (t) => {
          blow(t, 1.1, 2.4);
          sh("paper", t + 0.01, 0.9, 0.72);
          sh("paper", t + 0.13, 0.6, 0.9);
          quake(t + 0.02, 0.6, 0.9);
          fire(t + 0.08, 0.06, 0.15, 0.8, 1.7, 2200);
          sh("debris", t + 0.1, 0.5, 0.8);
          for (const [d, r] of [
            [0.34, 0.5],
            [0.47, 0.72],
            [0.58, 0.62]
          ])
            sh("metal", t + d, 0.4, r, { d: 0.09 });
          tn("sine", t + 0.08, 0.03, 0.8, 0.24, 390, 70, { s: 0.75 });
        },
        [0.7, 0.3, 0.5]
      ],
      sneak: [
        1.05,
        0.3,
        1e-3,
        (t) => {
          blow(t, 1.05, 1.6);
          nt("sine", t + 4e-3, 1e-3, 0.55, 0.3, 92);
          nt("sine", t + 4e-3, 1e-3, 0.45, 0.22, 99);
          nt("sine", t + 0.03, 1e-3, 0.3, 0.1, 104);
          nz("white", t, 2e-3, 0.16, 0.5, "bandpass", 6200, 5200, 3);
          nz("pink", t, 1e-3, 0.12, 1.6, "bandpass", 2600, 700, 0.9);
          sh("paper", t + 0.02, 0.4, 1.3);
        },
        [0.7, 0.08, 0.2]
      ],
      clang: [
        0.936,
        0.22,
        0.05,
        (t) => {
          sh("metal", t, 0.95, rr(0.9, 1.05), { d: 0.13 });
          sh("metal", t + 3e-3, 0.4, 1.52, { d: 0.07 });
          sh("wood2", t, 0.8, 0.7);
          tn("sine", t, 1e-3, 0.13, 0.8, 200, 92, { u: 0.02 });
          click(t, 0.5, 3400);
        }
      ],
      guardbreak: [
        0.854,
        0.28,
        0.05,
        (t) => {
          blow(t, 1.1, 2);
          sh("wood2", t, 1, 0.66);
          sh("wood", t + 0.02, 0.8, 1.05);
          sh("metal", t, 0.7, 0.62, { d: 0.16 });
          nz("pink", t, 1e-3, 0.24, 2, "bandpass", 2500, 380, 0.8);
          rubble(t + 0.06, 6, 0.34, 0.7, "wood");
          sh("debris", t + 0.03, 0.3, 1.3);
          tn("triangle", t + 0.01, 0.01, 0.3, 0.2, 900, 210, { s: 0.28 });
        },
        [0.65, 0.1, 0.25]
      ],
      parry: [
        0.582,
        0.42,
        0,
        (t) => {
          click(t, 0.35, 4200);
          for (const [f, g, d] of [
            [1661.2, 0.34, 1.5],
            [1664.3, 0.22, 1.6],
            [2489, 0.26, 1.1],
            [3734, 0.1, 0.6],
            [5590, 0.05, 0.3]
          ])
            tn("sine", t, 1e-3, d, g, f * 0.985, f, { s: 0.012 });
          sh("wood", t, 0.3, 1.7);
          nz("white", t, 1e-3, 0.09, 0.22, "bandpass", 7e3, 6e3, 2.5);
        },
        [0.75, 0.1, 0.25]
      ],
      perfect: [
        0.366,
        0.5,
        0,
        (t) => {
          nz("pink", t, 0.1, 0.035, 1.5, "bandpass", 700, 2600, 1.3, { m: 3e3 });
          nz("white", t + 0.02, 0.08, 0.03, 0.3, "highpass", 5200);
          const q = t + 0.095;
          for (const [f, g, d] of [
            [1864.7, 0.3, 0.62],
            [1867.6, 0.3, 0.66],
            [3730, 0.05, 0.3],
            [932.3, 0.1, 0.4]
          ])
            tn("sine", q, 8e-3, d, g, f);
          for (const [d, g] of [
            [0, 1],
            [0.17, 0.62]
          ]) {
            tn("sine", t + d, 3e-3, 0.16, 0.95 * g, 104, 50, { u: 0.03 });
            tn("triangle", t + d, 3e-3, 0.08, 0.34 * g, 208, 116, { u: 0.02 });
          }
        },
        [0.5, 0.2, 0.25]
      ],
      hurt: [
        1.3,
        0.16,
        0.05,
        (t) => {
          click(t, 0.55);
          tn("sine", t, 8e-4, 0.24, 0.95, 175, 50, { u: 0.028 });
          tn("triangle", t, 8e-4, 0.1, 0.4, 330, 130, { u: 0.018 });
          nz("pink", t, 1e-3, 0.13, 2.1, "bandpass", 1250, 420, 0.8);
          const b = BQ("lowpass", 1900, 3, voice.V.out);
          b.frequency.setValueAtTime(1900, t);
          b.frequency.exponentialRampToValueAtTime(500, t + 0.22);
          tn("sawtooth", t, 3e-3, 0.24, 0.62, 233, 140, { s: 0.2, to: b });
          tn("sawtooth", t, 3e-3, 0.22, 0.56, 247, 149, { s: 0.2, to: b });
          nz("crk", t, 1e-3, 0.1, 1.6, "bandpass", 2300, 1500, 0.8);
        },
        [0.55, 0.12, 0.3]
      ],
      die: [
        0.887,
        0.45,
        1e-3,
        (t) => {
          blow(t, 1, 2.2);
          nz("pink", t, 2e-3, 0.3, 1.8, "lowpass", 1500, 120);
          const b = BQ("lowpass", 900, 2, voice.V.out);
          b.frequency.setValueAtTime(900, t);
          b.frequency.exponentialRampToValueAtTime(90, t + 1.9);
          tn("triangle", t, 0.03, 1.7, 0.5, 220, 43, { s: 1.7, h: 0.2, to: b });
          tn("triangle", t, 0.03, 1.7, 0.4, 233, 45, { s: 1.7, h: 0.2, to: b });
          sh("wood2", t + 0.33, 0.6, 0.5);
          tn("sine", t + 0.33, 2e-3, 0.3, 0.9, 110, 42, { u: 0.03 });
          sh("wood", t + 0.5, 0.3, 0.7);
          const f = trem(t + 0.7, 11, 0.8, 1.4);
          nz("pink", t + 0.7, 0.1, 0.8, 1.4, "lowpass", 1300, 160, 2, { to: f, h: 0.12 });
          nz("crk", t + 0.7, 0.1, 0.7, 0.7, "bandpass", 2400, 1500, 0.8);
          nt("sine", t + 0.6, 0.01, 1.5, 0.1, 68);
          tn("sine", t + 1.62, 4e-3, 0.12, 0.22, 340, 120, { s: 0.1 });
        },
        [0.3, 1.6, 0.9]
      ],
      step: [0.54, 0.05, 0.12, (t, o) => foot(t, o.mat, 0.34)],
      fstep: [
        0.194,
        0.06,
        0.14,
        (t) => {
          nz("pink", t, 0.012, 0.07, 1, "bandpass", 620, 420, 0.8);
          tn("sine", t, 4e-3, 0.07, 0.4, 105, 66, { u: 0.02 });
          nz("crk", t + 0.02, 0.01, 0.06, 0.5, "bandpass", 3200, 2600, 1);
          if (r1() < 0.5) sh("wood", t + 0.03, 0.07, 1.9);
        }
      ],
      land: [
        0.32,
        0.1,
        0.08,
        (t, o) => {
          foot(t, o.mat, 1.2);
          tn("sine", t, 1e-3, 0.11, 0.5, 160, 62, { u: 0.018 });
          nz("pink", t, 1e-3, 0.075, 0.9, "bandpass", 760, 330, 0.7);
        }
      ],
      landH: [
        0.434,
        0.2,
        0.06,
        (t, o) => {
          foot(t, o.mat, 1.6);
          tn("sine", t, 1e-3, 0.28, 0.9, 160, 44, { u: 0.028 });
          tn("triangle", t, 1e-3, 0.1, 0.45, 300, 110, { u: 0.018 });
          nz("pink", t, 1e-3, 0.18, 1.7, "bandpass", 1e3, 300, 0.7);
          sh("stone2", t, 0.8, 0.64);
          sh("debris", t + 0.02, 0.4, 1.2);
          click(t, 0.4);
        }
      ],
      hop: [
        0.234,
        0.04,
        0.08,
        (t) => {
          nz("pink", t, 0.02, 0.09, 1, "bandpass", 500, 900, 1, { m: 1500 });
          foot(t, "stone", 0.3);
        }
      ],
      splash: [
        0.628,
        0.2,
        0.07,
        (t) => {
          tn("sine", t, 2e-3, 0.16, 0.7, 170, 68, { u: 0.03 });
          nz("white", t, 8e-3, 0.42, 0.9, "bandpass", 1500, 650, 0.6);
          nz("white", t + 0.02, 0.03, 0.3, 0.22, "highpass", 3600);
          for (let i = 0; i < 6; i++) bub(t + 0.06 + r1() * 0.4, rr(380, 1200), rr(0.1, 0.3));
        }
      ],
      mud: [
        0.57,
        0.08,
        0.08,
        (t) => {
          nz("pink", t, 0.05, 0.15, 1.2, "bandpass", 230, 900, 2.4);
          nz("white", t + 0.07, 0.02, 0.09, 0.8, "bandpass", 1300, 2600, 1.4);
          nz("crk", t + 0.03, 0.03, 0.1, 0.8, "bandpass", 1500, 2100, 1);
          bub(t + 0.1, 260, 0.5);
          bub(t + 0.16, 340, 0.4);
        }
      ],
      grab: [
        0.472,
        0.06,
        0.1,
        (t) => {
          sh("wood2", t, 0.4, 0.9);
          nz("pink", t, 6e-3, 0.06, 0.9, "bandpass", 800, 1300, 1);
        }
      ],
      rung: [
        0.618,
        0.06,
        0.09,
        (t) => {
          const u = flip("ru");
          sh("wood", t, 0.42, u ? 1.08 : 0.92);
          tn("sine", t, 2e-3, 0.05, 0.3, u ? 210 : 186, 130, { u: 0.012 });
        }
      ],
      ladder: [
        0.815,
        0.24,
        0.04,
        (t) => {
          for (let i = 0; i < 9; i++)
            sh(i & 1 ? "wood" : "wood2", t + 0.46 * Math.pow(i / 9, 0.8), 0.3 + 0.05 * i, rr(0.9, 1.5));
          nz("pink", t, 0.34, 0.12, 0.9, "bandpass", 420, 900, 1, { m: 1500 });
          const q = t + 0.5;
          click(q, 0.6);
          sh("wood2", q, 1.1, 0.46);
          sh("wood", q + 6e-3, 0.9, 0.7);
          sh("stone", q, 0.9, 0.7);
          tn("sine", q, 1e-3, 0.4, 1.3, 130, 42, { u: 0.03 });
          nz("pink", q, 2e-3, 0.22, 1.8, "lowpass", 2600, 200);
          sh("wood2", q + 0.14, 0.55, 0.58);
          sh("wood", q + 0.23, 0.34, 0.64);
          sh("debris", q + 0.01, 0.3, 1.1);
        },
        [0.75, 0.6, 0.3]
      ],
      plank: [
        0.904,
        0.24,
        0.05,
        (t) => {
          click(t, 0.6);
          sh("wood2", t, 1.1, 0.5);
          sh("wood", t + 6e-3, 1, 0.74);
          tn("sine", t, 1e-3, 0.34, 1, 135, 44, { u: 0.03 });
          nz("pink", t, 1e-3, 0.16, 1.2, "bandpass", 1300, 420, 0.7);
          links(t + 0.05, 5, 0.4, 0.4, 0.8, 1.3);
          groan(t + 0.1, 0.4, 90, 122, 0.7, 620);
          sh("wood2", t + 0.16, 0.5, 0.62);
          sh("wood", t + 0.25, 0.3, 0.7);
        },
        [0.75, 0.1, 0.3]
      ],
      kick: [
        0.635,
        0.12,
        0.05,
        (t) => {
          nz("pink", t, 0.02, 0.05, 0.5, "bandpass", 700, 1500, 1.2);
          blow(t + 0.03, 0.7, 1.3);
          sh("wood2", t + 0.03, 1, 0.9);
          sh("wood", t + 0.036, 0.9, 0.72);
          nz("pink", t + 0.03, 1e-3, 0.08, 1.3, "bandpass", 1300, 560, 0.8);
          groan(t + 0.06, 0.18, 130, 190, 0.9, 900);
        }
      ],
      shot: [
        0.848,
        0.16,
        0.05,
        (t) => {
          click(t, 0.3, 4e3);
          tn("triangle", t, 1e-3, 0.13, 0.6, 1480, 420, { u: 0.028 });
          tn("sine", t, 1e-3, 0.11, 0.3, 2960, 840, { u: 0.028 });
          tn("sine", t, 1e-3, 0.12, 0.8, 190, 62, { u: 0.018 });
          nz("white", t, 1e-3, 0.1, 0.5, "bandpass", 3600, 1500, 1);
          chime(t + 0.01, 80, 0.07, { d: 0.12 });
        }
      ],
      empty: [
        1.35,
        0.04,
        0.05,
        (t) => {
          sh("wood", t, 0.34, 2.1);
          sh("tile", t + 0.055, 0.2, 1.4);
        }
      ],
      drink: [
        0.515,
        0.08,
        0.05,
        (t) => {
          sh("wood", t, 0.3, 1.7);
          tn("sine", t, 2e-3, 0.06, 0.3, 420, 760, { s: 0.05 });
          for (const [d, f] of [
            [0.14, 250],
            [0.31, 285],
            [0.47, 325]
          ]) {
            tn("sine", t + d, 0.02, 0.1, 0.55, f, f * 1.75, { s: 0.1 });
            nz("pink", t + d, 0.02, 0.08, 0.6, "bandpass", f * 2, f * 3.4, 3);
          }
        }
      ],
      heal: [
        0.407,
        0.4,
        0,
        (t) => {
          chord("warm", t, 0.14, 0.25, 1.1, 0.5, 58, 61, 65, 68);
          nz("pink", t, 0.18, 0.7, 0.7, "bandpass", 700, 900, 1.2, { m: 2200 });
          chime(t + 0.06, 80, 0.2);
          chime(t + 0.15, 85, 0.2);
          chime(t + 0.25, 89, 0.18);
          tn("sine", t, 0.06, 0.5, 0.5, 92.5, 116.5, { s: 0.4 });
        }
      ],
      notice: [
        0.94,
        0.18,
        0.05,
        (t) => {
          const a = trem(t, 52, 0.75, 0.5), b = bpf(t, 700, 2100, 0.2, 2.2, a);
          tn("sawtooth", t, 0.05, 0.22, 0.5, 174.6, 330, { s: 0.2, h: 0.04, to: b });
          tn("sawtooth", t, 0.05, 0.22, 0.42, 185, 349, { s: 0.2, h: 0.04, to: b });
          nz("pink", t + 0.12, 0.02, 0.16, 0.75, "bandpass", 520, 900, 1);
          nz("crk", t + 0.1, 0.01, 0.2, 0.7, "bandpass", 3300, 2600, 0.9);
          nt("sine", t + 0.17, 4e-3, 0.2, 0.16, 78);
        }
      ],
      headfall: [
        0.48,
        0.14,
        0.08,
        (t) => {
          for (const [d, g] of [
            [0, 1],
            [0.105, 0.34],
            [0.165, 0.15]
          ]) {
            const q = t + d;
            sh("wood", q, 0.5 * g, 1.3 + d);
            tn("triangle", q, 1e-3, 0.075, 0.5 * g, 430 + 300 * d, 385 + 300 * d);
            nz("crk", q, 1e-3, 0.05, 0.9 * g, "bandpass", 3200, 2600, 0.8);
            sh("stone", q, 0.14 * g, 1.7);
          }
          nz("crk", t + 0.05, 0.04, 0.16, 0.3, "bandpass", 2600, 2e3, 1);
        }
      ],
      // paper and thin wood on stone, one bounce a call
      ambush: [
        0.483,
        0.2,
        0.05,
        (t) => {
          nz("pink", t, 0.06, 0.12, 2, "bandpass", 600, 1800, 1.4, { m: 3600 });
          const a = trem(t, 34, 0.8, 0.5), b = bpf(t, 700, 420, 0.4, 1.8, a);
          tn("sawtooth", t + 0.02, 0.03, 0.32, 1, 118, 74, { s: 0.35, h: 0.05, to: b });
          tn("sine", t + 0.05, 2e-3, 0.16, 0.8, 170, 70, { u: 0.02 });
          sh("wood", t + 0.05, 0.4, 1.1);
          nt("sine", t + 0.07, 4e-3, 0.18, 0.18, 78);
          nt("sine", t + 0.07, 4e-3, 0.18, 0.16, 77);
        },
        [0.75, 0.1, 0.25]
      ],
      ewind: [
        1,
        0.12,
        0.03,
        (t, o) => {
          const w = WIND[o.mat ?? ""] || WIND.soldier;
          voice.V.l = w[0] * rr(0.95, 1.05);
          w[1](t);
        },
        [0.82, 0.16, 0.2]
      ],
      glint: [
        0.783,
        0.3,
        0.02,
        (t) => {
          tn("sine", t, 15e-4, 0.24, 0.4, 3400, 3560, { s: 0.03 });
          tn("sine", t, 15e-4, 0.18, 0.26, 5070, 5310, { s: 0.03 });
          tn("sine", t, 1e-3, 0.09, 0.12, 7300, 7600, { s: 0.02 });
          nz("white", t, 1e-3, 0.05, 0.2, "bandpass", 6400, 7400, 3);
        },
        [0.86, 0.04, 0.1]
      ],
      lock: [
        1,
        0.12,
        0,
        (t) => {
          for (const [d, f] of [
            [0, 2350],
            [0.075, 2794]
          ]) {
            tn("triangle", t + d, 1e-3, 0.05, 0.5, f);
            tn("sine", t + d, 1e-3, 0.03, 0.2, f * 2.01);
            click(t + d, 0.16, 5e3);
          }
        }
      ],
      arrow: [
        0.543,
        0.1,
        0.07,
        (t) => {
          sh("str", t, 0.5, rr(1.5, 1.7), { d: 0.05 });
          tn("triangle", t, 1e-3, 0.06, 0.4, 320, 180, { u: 0.01 });
          nz("pink", t, 0.012, 0.2, 1.4, "bandpass", 3400, 1100, 3.2);
          click(t, 0.2, 3e3);
        }
      ],
      throw: [
        0.24,
        0.08,
        0.07,
        (t) => {
          nz("pink", t, 0.06, 0.14, 1.6, "bandpass", 380, 420, 1.3, { m: 1300 });
          tn("sine", t, 0.02, 0.1, 0.3, 170, 240, { s: 0.08 });
        }
      ],
      eswing: [
        0.256,
        0.1,
        0.08,
        (t) => {
          nz("pink", t, 0.055, 0.14, 2, "bandpass", 380, 460, 1.6, { m: 1650 });
          nz("pink", t, 0.05, 0.12, 0.9, "bandpass", 180, 160, 1, { m: 400 });
          nz("crk", t + 0.02, 0.03, 0.1, 0.4, "bandpass", 2600, 2e3, 1);
        }
      ],
      golemSwing: [
        0.298,
        0.22,
        0.05,
        (t) => {
          nz("pink", t, 0.11, 0.28, 2.6, "bandpass", 170, 190, 1.2, { m: 1050 });
          nz("pink", t, 0.1, 0.26, 1.6, "lowpass", 120, 90, 2, { m: 420 });
          tn("sine", t, 0.07, 0.3, 0.8, 84, 38, { s: 0.34 });
          nz("crk", t, 0.1, 0.2, 0.6, "bandpass", 1200, 800, 1);
        }
      ],
      slam: [
        0.909,
        0.4,
        0.04,
        (t) => {
          click(t, 0.9, 2e3);
          quake(t, 1.25, 1.1);
          sh("stone", t, 1, 0.42);
          sh("stone2", t + 0.012, 0.9, 0.6);
          sh("stone", t + 0.05, 0.5, 0.8);
          sh("debris", t + 0.03, 0.7, 0.75);
          sh("debris", t + 0.09, 0.35, 1.15);
        },
        [0.4, 0.2, 0.35]
      ],
      stomp: [
        0.898,
        0.18,
        0.08,
        (t) => {
          tn("sine", t, 1e-3, 0.22, 0.9, 125, 40, { u: 0.022 });
          tn("triangle", t, 1e-3, 0.09, 0.5, 290, 110, { u: 0.016 });
          nz("pink", t, 1e-3, 0.12, 1, "bandpass", 900, 320, 0.7);
          sh("stone2", t, 0.8, 0.62);
          sh("stone", t + 0.014, 0.5, 1.3);
          nz("crk", t + 0.01, 2e-3, 0.1, 0.9, "bandpass", 2100, 1500, 0.8);
        }
      ],
      golemUp: [
        0.554,
        0.4,
        0.03,
        (t) => {
          const a = trem(t, 12, 0.8, 1.7, "triangle"), b = trem(t, 7.3, 0.7, 1.7, "sawtooth");
          nz("pink", t, 0.4, 0.5, 1.3, "bandpass", 210, 380, 1.2, { h: 0.6, to: a });
          nz("pink", t + 0.1, 0.4, 0.5, 1.1, "bandpass", 900, 1500, 1.4, { h: 0.5, to: b });
          tn("sine", t, 0.5, 0.6, 0.4, 36, 58, { s: 1.4, h: 0.4 });
          groan(t + 0.2, 1, 58, 84, 1.8, 380);
          rubble(t + 0.1, 14, 1.3, 0.9, "stone2");
          sh("debris", t + 0.5, 0.7, 0.8);
          quake(t + 1.18, 0.55, 0.6);
          sh("stone", t + 1.18, 1, 0.55);
          fire(t + 1.2, 0.06, 0.1, 0.5, 0.8, 1800);
        },
        [0.5, 1.3, 0.5]
      ],
      crack: [
        0.849,
        0.4,
        0.04,
        (t) => {
          click(t, 1, 2e3);
          quake(t, 0.9, 0.7);
          for (const [d, r, g] of [
            [0, 0.8, 1],
            [0.022, 1.1, 0.8],
            [0.05, 0.62, 0.9],
            [0.085, 1.3, 0.5]
          ])
            sh("stone", t + d, g, r);
          sh("tile", t + 0.01, 0.5, 0.7);
          sh("debris", t + 0.02, 0.9, 1.1);
          sh("debris", t + 0.1, 0.6, 0.75);
          nz("pink", t, 1e-3, 0.26, 2.2, "bandpass", 3e3, 600, 0.7);
          for (const f of [622, 933]) tn("sine", t, 1e-3, 0.5, 0.16, f);
        },
        [0.4, 0.2, 0.4]
      ],
      angler: [
        0.649,
        0.25,
        0.06,
        (t) => {
          const a = trem(t, 25, 0.85, 0.8, "sawtooth"), b = bpf(t, 480, 1050, 0.2, 2, a), c = bpf(t, 1500, 2300, 0.3, 2.6, a), lo = BQ("lowpass", 380, 2, a);
          for (const [f, v, to] of [
            [92, 3.2, b],
            [97, 3, c],
            [92.5, 1, lo]
          ]) {
            const o = tn("sawtooth", t, 0.05, 0.4, v, f, f * 0.7, { s: 0.5, h: 0.14, to }), n = SRC("pink", 0.8), k = G(9, o.frequency);
            n.loop = true;
            n.connect(k);
            n.start(t, r1());
            fin(n, t + 0.65);
          }
          nz("pink", t, 0.04, 0.36, 0.6, "bandpass", 620, 480, 1.6, { m: 1500, h: 0.08, to: a });
          nz("white", t, 0.03, 0.3, 0.12, "highpass", 3e3, 3e3, 0, { to: a });
          for (let i = 0; i < 6; i++) bub(t + 0.05 + r1() * 0.4, rr(240, 700), rr(0.3, 0.6));
        },
        [0.8, 0.15, 0.3]
      ],
      moth: [
        0.12,
        0.12,
        0.12,
        (t) => {
          const a = trem(t, rr(36, 46), 0.95, 0.5, "triangle");
          nz("pink", t, 0.04, 0.18, 2, "bandpass", 1500, 1300, 1.2, { m: 2300, h: 0.08, to: a });
          nz("crk", t, 0.03, 0.2, 0.8, "bandpass", 4200, 3400, 1, { to: a });
        }
      ],
      boom: [
        0.713,
        0.4,
        0.05,
        (t) => {
          click(t, 0.8, 1600);
          quake(t, 1.2, 1);
          nz("pink", t, 3e-3, 0.7, 2.6, "lowpass", 5200, 160);
          fire(t + 0.02, 0.02, 0.06, 0.6, 1.4, 2600);
          sh("debris", t + 0.04, 0.5, 0.9);
          sh("wood", t, 0.7, 0.5);
        },
        [0.45, 0.2, 0.4]
      ],
      barrel: [
        0.947,
        0.16,
        0.07,
        (t) => {
          sh("wood2", t, 1, 0.78);
          sh("wood", t + 6e-3, 0.9, 0.7);
          tn("sine", t, 1e-3, 0.16, 0.55, 150, 96, { u: 0.03 });
          tn("triangle", t, 1e-3, 0.1, 0.4, 330, 236, { u: 0.02 });
          nz("pink", t, 1e-3, 0.07, 0.9, "bandpass", 1100, 500, 0.8);
          sh("metal", t + 0.01, 0.2, 0.9, { d: 0.04 });
          click(t, 0.4, 2e3);
        }
      ],
      roll: [
        0.29,
        0.08,
        0.1,
        (t) => {
          nz("pink", t, 0.07, 0.17, 1.1, "lowpass", 330, 240, 2, { h: 0.06 });
          nz("pink", t, 0.07, 0.17, 0.9, "bandpass", 560, 420, 1.1, { h: 0.06, to: trem(t, rr(15, 21), 0.7, 0.35) });
          sh("wood2", t + rr(0.02, 0.1), 0.6, rr(0.6, 0.74));
          nz("crk", t, 0.05, 0.15, 0.8, "bandpass", 1500, 1200, 1, { h: 0.06 });
        }
      ],
      jar: [
        1.12,
        0.18,
        0.07,
        (t) => {
          sh("tile", t, 0.9, 0.7);
          sh("tile", t + 8e-3, 0.7, 1.05);
          tn("sine", t, 1e-3, 0.07, 0.5, 390, 280, { u: 0.02 });
          for (let i = 0; i < 8; i++) {
            const u = r1();
            sh("tile", t + 0.03 + u * 0.3, 0.55 * (1.1 - u), rr(0.8, 1.7));
          }
          nz("crk", t, 1e-3, 0.14, 1.4, "bandpass", 3e3, 2200, 0.7);
          nz("white", t, 1e-3, 0.05, 0.4, "bandpass", 4200, 3e3, 1);
        }
      ],
      crate: [
        0.835,
        0.16,
        0.07,
        (t) => {
          blow(t, 0.6, 1.2);
          sh("wood", t, 1, 0.8);
          sh("wood2", t + 0.015, 0.8, 1.02);
          rubble(t + 0.04, 6, 0.32, 0.75, "wood");
          nz("crk", t, 1e-3, 0.2, 1.8, "bandpass", 1500, 1e3, 0.7);
          nz("pink", t, 1e-3, 0.1, 1.1, "bandpass", 1300, 500, 0.8);
        }
      ],
      wallbreak: [
        0.692,
        0.4,
        0.05,
        (t) => {
          click(t, 0.7);
          quake(t, 1, 0.9);
          rubble(t, 10, 0.7, 0.9);
          rubble(t + 0.1, 6, 0.8, 0.7, "stone2");
          sh("debris", t + 0.02, 0.9, 0.8);
          sh("debris", t + 0.2, 0.6, 1.1);
          nz("pink", t + 0.05, 0.1, 0.8, 1.5, "lowpass", 1300, 200);
        },
        [0.5, 0.3, 0.4]
      ],
      crackhit: [
        1.19,
        0.2,
        0.06,
        (t) => {
          blow(t, 0.7, 1.1);
          sh("stone", t, 0.9, 0.9);
          sh("stone2", t + 0.01, 0.6, 1.2);
          sh("debris", t + 0.02, 0.4, 1.4);
        }
      ],
      tick: [
        1.03,
        0.1,
        0.1,
        (t) => {
          sh("wood", t, 0.5, 1.8);
          click(t, 0.24, 3400);
          tn("triangle", t, 1e-3, 0.04, 0.2, 980, 760, { s: 0.03 });
        }
      ],
      chain: [
        0.658,
        0.22,
        0.04,
        (t) => {
          links(t, 10, 0.5, 0.5);
          sh("metal", t + 0.5, 0.6, 0.6, { d: 0.12 });
          tn("sine", t + 0.5, 2e-3, 0.14, 0.5, 140, 78, { u: 0.02 });
        }
      ],
      bell: [
        0.934,
        0.55,
        6e-3,
        (t) => {
          sh("bell", t, 1.5, 1);
          sh("bell", t, 0.5, 1.0005, { ft: "highpass", f: 420 });
          sh("metal", t, 0.8, 0.42, { d: 0.12 });
          sh("wood2", t, 0.9, 0.62);
          tn("sine", t, 1e-3, 0.22, 0.6, 125, 58, { u: 0.03 });
          nz("pink", t, 1e-3, 0.1, 1, "bandpass", 1500, 700, 0.8);
        },
        [0.35, 1.2, 1.6]
      ],
      bellC: [
        1.01,
        0.5,
        6e-3,
        (t) => {
          sh("bell", t, 1.2, 0.8, { ft: "lowpass", f: 1500, d: 1.4 });
          sh("bell", t + 4e-3, 0.6, 0.846, { ft: "lowpass", f: 900, d: 1 });
          sh("metal", t, 0.9, 0.34, { d: 0.2 });
          nz("crk", t + 0.01, 2e-3, 0.34, 1, "bandpass", 760, 430, 2.4);
          sh("wood2", t, 0.9, 0.56);
          tn("sine", t, 1e-3, 0.22, 0.7, 108, 50, { u: 0.03 });
        },
        [0.35, 1.2, 1.6]
      ],
      // the fallen one: cracked, so it buzzes and dies early
      bellS: [
        0.95,
        0.5,
        0.01,
        (t) => {
          sh("bell", t, 0.5, 1.002, { ft: "highpass", f: 200, d: 0.7 });
          sh("metal", t, 0.2, 1.1, { d: 0.06 });
        }
      ],
      lever: [
        0.664,
        0.2,
        0.04,
        (t) => {
          groan(t, 0.2, 150, 210, 1.3, 800);
          sh("metal", t, 0.4, 0.72, { d: 0.04 });
          const q = t + 0.17;
          sh("wood2", q, 1, 0.8);
          sh("wood", q + 4e-3, 0.8, 0.66);
          sh("metal", q, 0.9, 0.56, { d: 0.1 });
          tn("sine", q, 1e-3, 0.16, 0.6, 160, 58, { u: 0.02 });
          nz("pink", q, 1e-3, 0.06, 1, "bandpass", 1500, 700, 0.8);
          click(q, 0.5);
        }
      ],
      gate: [
        0.579,
        0.5,
        0.02,
        (t) => {
          links(t, 8, 0.5, 0.7, 0.5, 0.95);
          quake(t + 0.06, 0.35, 0.5);
          const a = trem(t, 10.5, 0.55, 3.1, "triangle"), b = trem(t, 6.7, 0.75, 3.1, "sawtooth");
          nz("pink", t + 0.1, 0.5, 0.5, 1.6, "lowpass", 105, 95, 3, { h: 2, to: a });
          nz("pink", t + 0.15, 0.5, 0.5, 1.5, "bandpass", 330, 460, 1.1, { h: 1.9, to: b });
          nz("pink", t + 0.2, 0.5, 0.5, 0.8, "bandpass", 1050, 1500, 1.6, { h: 1.8, to: b });
          nz("crk", t + 0.3, 0.5, 0.6, 0.7, "bandpass", 2400, 1900, 0.9, { h: 1.6 });
          groan(t + 0.3, 1.1, 66, 92, 1.8, 420);
          groan(t + 1.4, 1.3, 58, 80, 2, 380);
          groan(t + 0.9, 0.8, 170, 215, 1, 900);
          links(t + 0.6, 11, 2.2, 0.4, 0.6, 1.2);
          const q = t + 3;
          quake(q, 0.9, 1.1);
          click(q, 0.8, 1600);
          sh("stone", q, 1, 0.4);
          sh("wood2", q + 8e-3, 1.1, 0.4);
          sh("stone2", q + 0.02, 0.8, 0.62);
          sh("debris", q + 0.04, 0.7, 0.8);
          links(q + 0.08, 5, 0.5, 0.34, 0.6, 1);
          tn("sine", t + 0.2, 0.8, 0.8, 0.3, 41, 47, { s: 2.6, h: 1.4 });
        },
        [0.35, 3.3, 0.9]
      ],
      bars: [
        0.461,
        0.35,
        0.03,
        (t) => {
          sh("metal", t, 0.6, 0.5, { d: 0.1 });
          const a = trem(t, 23, 0.8, 1.2, "sawtooth");
          nz("pink", t + 0.05, 0.2, 0.2, 2, "bandpass", 1500, 2300, 3, { h: 0.65, to: a });
          nz("pink", t + 0.05, 0.2, 0.2, 1.8, "bandpass", 320, 420, 2, { h: 0.65, to: a });
          links(t + 0.1, 9, 0.95, 0.3, 0.9, 1.3);
          const q = t + 1.1;
          sh("metal", q, 1, 0.4, { d: 0.2 });
          sh("metal", q + 0.01, 0.5, 0.61, { d: 0.15 });
          tn("sine", q, 1e-3, 0.3, 1, 130, 48, { u: 0.03 });
          sh("stone", q, 0.5, 0.7);
        },
        [0.6, 1, 0.4]
      ],
      bolt: [
        0.373,
        0.22,
        0.04,
        (t) => {
          nz("pink", t, 0.04, 0.08, 1.8, "bandpass", 1500, 2700, 4, { h: 0.12 });
          nz("pink", t, 0.04, 0.08, 1, "bandpass", 480, 640, 2, { h: 0.12 });
          const q = t + 0.24;
          sh("metal", q, 0.8, 0.55, { d: 0.08 });
          sh("wood2", q, 0.8, 0.7);
          tn("sine", q, 1e-3, 0.14, 0.8, 170, 74, { u: 0.02 });
          groan(t + 0.36, 0.62, 96, 150, 1.3, 620);
          sh("wood2", t + 1.02, 0.7, 0.42);
          tn("sine", t + 1.02, 1e-3, 0.2, 0.7, 110, 52, { u: 0.02 });
        }
      ],
      locked: [
        0.882,
        0.16,
        0.04,
        (t) => {
          for (const [d, g] of [
            [0, 1],
            [0.12, 0.8],
            [0.2, 0.4]
          ]) {
            sh("wood2", t + d, 0.8 * g, 0.74);
            sh("wood", t + d + 4e-3, 0.7 * g, 0.62);
            sh("metal", t + d + 6e-3, 0.5 * g, 0.84, { d: 0.035 });
            tn("sine", t + d, 1e-3, 0.09, 0.45 * g, 150, 84, { u: 0.02 });
            nz("pink", t + d, 1e-3, 0.05, 0.6 * g, "bandpass", 900, 500, 0.9);
          }
        }
      ],
      lid: [
        0.327,
        0.4,
        0.03,
        (t) => {
          sh("stone", t, 0.5, 0.5);
          const a = trem(t, 9, 0.6, 1.7, "triangle"), b = trem(t, 17, 0.7, 1.7, "sawtooth");
          nz("pink", t, 0.2, 0.2, 3, "bandpass", 210, 300, 1.4, { h: 1.15, to: a });
          nz("pink", t, 0.2, 0.2, 1.6, "bandpass", 760, 1050, 1.3, { h: 1.15, to: b });
          nz("crk", t, 0.2, 0.3, 0.8, "bandpass", 2100, 1700, 0.9, { h: 1.1 });
          tn("sine", t, 0.3, 0.4, 0.6, 44, 50, { h: 0.9 });
          const q = t + 1.55;
          quake(q, 0.85, 0.7);
          sh("stone", q, 0.9, 0.46);
          sh("stone2", q + 0.012, 0.6, 0.7);
          sh("debris", q + 0.03, 0.3, 1);
        },
        [0.55, 1.5, 0.5]
      ],
      winch: [
        0.377,
        0.3,
        0.04,
        (t) => {
          sh("wood2", t, 1, 0.7);
          sh("metal", t, 0.5, 0.5, { d: 0.08 });
          tn("sine", t, 1e-3, 0.16, 0.6, 130, 58, { u: 0.025 });
          for (let i = 0; i < 9; i++) {
            const q = t + 0.12 + 1.05 * Math.pow(i / 9, 0.8);
            sh("metal", q, 0.55, rr(0.8, 0.95), { d: 0.035 });
            sh("wood", q + 6e-3, 0.5, 0.9);
          }
          groan(t + 0.08, 0.95, 74, 118, 1.8, 560);
          nz("pink", t, 0.4, 0.5, 0.7, "lowpass", 260, 320, 2, { h: 0.3 });
          nz("pink", t, 0.3, 0.5, 0.5, "bandpass", 620, 820, 1.4, { h: 0.4 });
        }
      ],
      liftGo: [
        0.545,
        0.3,
        0.03,
        (t) => {
          sh("metal", t, 0.9, 0.52, { d: 0.1 });
          sh("wood2", t + 8e-3, 0.9, 0.66);
          sh("wood", t, 0.7, 0.9);
          tn("sine", t, 1e-3, 0.2, 0.7, 140, 50, { u: 0.025 });
          click(t, 0.4);
          nz("pink", t + 0.05, 0.4, 0.5, 0.9, "bandpass", 210, 360, 1.6, { h: 0.2 });
          nz("pink", t + 0.05, 0.4, 0.5, 0.5, "bandpass", 700, 1e3, 2, {
            h: 0.2,
            to: trem(t, 14, 0.7, 1.2, "sawtooth")
          });
          tn("triangle", t + 0.06, 0.3, 0.55, 0.22, 104, 156, { s: 0.8, h: 0.1 });
          links(t + 0.12, 6, 0.6, 0.4, 0.8, 1.2);
        }
      ],
      ratchet: [
        0.697,
        0.12,
        0.08,
        (t) => {
          sh("wood", t, 0.3, 1.15, { f: 2600 });
          sh("metal", t + 4e-3, 0.07, 1.2, { d: 0.02 });
          tn("sine", t, 2e-3, 0.05, 0.24, 160, 104, { u: 0.012 });
        }
      ],
      liftStop: [
        0.619,
        0.32,
        0.04,
        (t) => {
          quake(t, 0.6, 0.5);
          sh("metal", t, 0.8, 0.4, { d: 0.14 });
          sh("wood2", t + 8e-3, 0.9, 0.42);
          links(t + 0.08, 6, 0.4, 0.26, 0.8, 1.3);
          sh("debris", t + 0.03, 0.2, 1.2);
        }
      ],
      valve: [
        0.486,
        0.35,
        0.03,
        (t) => {
          for (const [d, f] of [
            [0, 1],
            [0.52, 1.09],
            [1.04, 1.17]
          ]) {
            const a = trem(t + d, 38, 0.45, 0.45, "triangle"), b = bpf(t + d, 1100 * f, 1500 * f, 0.35, 2, a), o = tn("sawtooth", t + d, 0.1, 0.14, 1.5, 296 * f, 372 * f, { s: 0.32, h: 0.12, to: b });
            const n = SRC("pink", 1), k = G(14, o.frequency);
            n.loop = true;
            n.connect(k);
            n.start(t + d, r1());
            fin(n, t + d + 0.4);
            tn("triangle", t + d, 0.1, 0.14, 0.2, 592 * f, 744 * f, { s: 0.32, h: 0.12, to: a });
            nz("pink", t + d, 0.08, 0.14, 0.5, "bandpass", 420, 560, 1.6, { h: 0.14 });
            sh("metal", t + d + 0.36, 0.7, 0.6, { d: 0.05 });
          }
          sh("metal", t + 1.5, 1, 0.42, { d: 0.16 });
          sh("wood2", t + 1.5, 0.8, 0.6);
          tn("sine", t + 1.5, 1e-3, 0.24, 0.8, 130, 50, { u: 0.025 });
          nz("pink", t + 1, 0.5, 0.4, 0.55, "bandpass", 500, 900, 0.8, { h: 0.1 });
        },
        [0.6, 1.4, 0.5]
      ],
      gush: [
        0.495,
        0.4,
        1e-3,
        (t) => {
          quake(t, 0.5, 0.5);
          nz("pink", t, 0.06, 0.9, 1.4, "lowpass", 240, 260, 1, { m: 1300, h: 0.8 });
          nz("white", t + 0.04, 0.08, 1.1, 1, "bandpass", 1500, 620, 0.5, { h: 0.7 });
          nz("white", t + 0.1, 0.12, 0.9, 0.22, "highpass", 3800, 3e3, 0, { h: 0.6 });
          nz("pink", t + 0.3, 0.4, 1, 0.7, "bandpass", 420, 210, 3, { h: 0.5 });
          for (let i = 0; i < 11; i++) {
            const u = i / 11;
            bub(t + 0.5 + 1.7 * u, 760 - 380 * u + rr(-60, 60), 0.3);
          }
        },
        [0.5, 1.8, 0.5]
      ],
      drain: [
        0.577,
        0.45,
        1e-3,
        (t) => {
          const a = trem(t, 1.7, 0.4, 5.2), b = trem(t, 2.9, 0.5, 5.2);
          nz("pink", t, 0.5, 1.3, 1, "lowpass", 520, 210, 1, { h: 3, to: a });
          nz("white", t, 0.6, 1.4, 1, "bandpass", 1150, 560, 0.5, { h: 2.6, to: b });
          nz("pink", t, 0.5, 1.3, 0.7, "bandpass", 640, 420, 0.8, { h: 2.8, to: a });
          nz("white", t, 0.5, 1.2, 0.2, "highpass", 4200, 3e3, 0, { h: 2.2, to: b });
          nz("pink", t, 0.4, 1, 0.6, "lowpass", 70, 58, 5, { h: 3 });
          nz("pink", t + 1.4, 1.2, 1, 0.8, "bandpass", 300, 150, 6, { m: 620, h: 0.8 });
          for (let i = 0; i < 13; i++) {
            const u = i / 13;
            bub(t + 3.2 + 1.7 * Math.pow(u, 0.85), 520 - 300 * u + rr(-30, 30), 0.3 + 0.3 * u);
          }
          nz("pink", t + 4.5, 0.16, 0.34, 1.2, "bandpass", 300, 130, 4, { m: 560 });
        },
        [0.45, 4, 0.9]
      ],
      groove: [
        0.469,
        0.6,
        0,
        (t) => {
          [73, 75, 80, 82, 85, 87, 92, 94, 97, 99].forEach((m, i) => {
            const q = t + 0.06 + i * 0.17;
            tn("sine", q, 0.05, 0.8, 0.16 - i * 8e-3, mf(m));
            tn("sine", q, 0.04, 0.4, 0.05 - i * 3e-3, mf(m) * 2.003);
          });
          const b = bpf(t, 750, 5200, 1.8, 5);
          nz("pink", t, 0.3, 0.5, 1.6, "highpass", 300, 300, 0, { h: 1.1, to: b });
          tn("sine", t, 0.4, 0.9, 0.3, 46.25, 92.5, { s: 1.8, h: 0.7 });
        },
        [0.7, 1.4, 0.8]
      ],
      // the reward: the hub's motif in full, over the hub's chord. It gains a voice with every shortcut, like the hub itself
      shortcut: [
        0.574,
        0.55,
        0,
        (t) => {
          const T0 = [0, 0.15, 0.3, 0.52, 0.8, 0.98];
          M.forEach((m, i) => {
            const q = t + 0.05 + T0[i], v = [0.6, 0.66, 0.74, 1, 0.8, 0.86][i];
            key(q, m, v * 0.55, i > 4 ? 2.6 : 1.5);
            chime(q, m + 12, v * (0.1 + 0.02 * S3.n));
            if (S3.n > 2) nt("sine", q, 3e-3, 0.9, 0.07, m + 24);
          });
          chord("warm", t, 0.3, 1.3, 2.2, 0.3, 49, 56, 58, 65);
          chord("warm", t + 0.9, 0.5, 0.5, 2, 0.2, 70, 75);
          chord("glass", t + 0.5, 0.8, 0.6, 2, 0.13, 80, 87);
          tn(W.bass, t, 0.03, 2.2, 0.34, mf(42), void 0, { h: 0.7 });
          if (S3.n > 1)
            for (const [i, m] of [
              [0, 61],
              [1, 65],
              [2, 68],
              [3, 73],
              [4, 77],
              [5, 80]
            ])
              sh("kal", t + 1.25 + i * 0.11, 0.2 - i * 0.015, mf(m) / 415.305);
          chime(t + 1.5, 99, 0.09);
          chime(t + 1.66, 104, 0.06);
        },
        [0.25, 2.1, 1.2]
      ],
      kindle: [
        0.441,
        0.5,
        0,
        (t) => {
          sh("tile", t, 0.5, 1.3);
          click(t, 0.4, 4e3);
          sh("tile", t + 0.09, 0.3, 1.5);
          const q = t + 0.16;
          nz("pink", q, 0.1, 0.8, 2.6, "lowpass", 200, 240, 1, { m: 1900 });
          tn("sine", q, 0.06, 0.6, 0.9, 58, 96, { s: 0.3 });
          fire(q + 0.1, 0.2, 0.7, 1.4, 0.9, 1300);
          chord("warm", q + 0.1, 0.6, 1.4, 2.4, 0.34, 49, 56, 58, 65);
          chord("warm", q + 0.5, 0.8, 0.8, 2.4, 0.2, 68, 73);
          chord("glass", q + 0.8, 0.9, 0.4, 2.2, 0.12, 80, 87);
          tn(W.bass, q + 0.05, 0.12, 2.6, 0.36, mf(42), void 0, { h: 1.1 });
          [68, 73, 75, 80].forEach((m, i) => key(q + 0.55 + i * 0.24, m, 0.3 + i * 0.05, 2.4));
          chime(q + 1.55, 92, 0.12);
          chime(q + 1.8, 87, 0.1);
        },
        [0.2, 2.2, 1.6]
      ],
      kindleS: [
        0.443,
        0.42,
        0.01,
        (t, o) => {
          click(t, 0.3, 4200);
          sh("tile", t, 0.22, 1.5);
          const q = t + 0.06, n = M[(((Number(o.mat) | 0) - 1) % 6 + 6) % 6];
          nz("pink", q, 0.05, 0.5, 1.7, "lowpass", 220, 240, 1, { m: 1700 });
          fire(q, 0.1, 0.3, 0.8, 0.7, 1200);
          chord("warm", q, 0.2, 0.5, 1.6, 0.34, 49, 56, n - 12);
          key(q + 0.1, n, 0.5, 2.2);
          chime(q + 0.1, n + 12, 0.12);
        },
        [0.6, 0.5, 0.6]
      ],
      // every lantern sings the next note of the motif
      rest: [
        0.443,
        0.45,
        0,
        (t) => {
          chord("warm", t, 0.25, 0.5, 1.6, 0.34, 49, 56, 63, 68);
          fire(t, 0.12, 0.3, 0.8, 0.5, 900);
          key(t + 0.1, 75, 0.34, 2.2);
          key(t + 0.34, 80, 0.3, 2.4);
          tn("sine", t, 0.05, 0.7, 0.3, 92, 104, { s: 0.4 });
          nz("pink", t, 0.06, 0.2, 0.6, "bandpass", 700, 1100, 1);
        }
      ],
      level: [
        0.328,
        0.5,
        0,
        (t) => {
          [65, 70, 73, 77, 80, 84].forEach((m, i) => {
            key(t + i * 0.075, m, 0.4 + i * 0.03, 1.5);
            chime(t + i * 0.075, m + 12, 0.08);
          });
          chord("warm", t + 0.1, 0.3, 0.5, 1.5, 0.3, 54, 61, 65, 68);
          chord("glass", t + 0.4, 0.3, 0.3, 1.4, 0.14, 84, 89);
          nz("pink", t, 0.4, 0.6, 1.1, "bandpass", 600, 1800, 1.2, { m: 4200 });
          tn("sine", t, 0.02, 0.5, 0.7, 92.5, 185, { s: 0.45 });
        }
      ],
      item: [
        0.569,
        0.3,
        0,
        (t) => {
          chime(t, 87, 0.4, { d: 0.12 });
          chime(t + 0.07, 92, 0.44, { d: 0.2 });
          nt("sine", t, 3e-3, 0.14, 0.22, 75);
          nt("sine", t + 0.07, 3e-3, 0.3, 0.22, 80);
        }
      ],
      itemBig: [
        0.352,
        0.5,
        0,
        (t) => {
          [73, 80, 87, 89].forEach((m, i) => {
            key(t + i * 0.095, m, 0.46, 1.9);
            chime(t + i * 0.095, m + 12, 0.11);
          });
          chord("warm", t + 0.1, 0.3, 0.6, 1.4, 0.3, 54, 61, 68);
          chord("glass", t + 0.3, 0.3, 0.5, 1.4, 0.13, 80, 87);
          tn(W.soft, t, 0.01, 1.1, 0.4, mf(42));
        },
        [0.6, 0.9, 0.7]
      ],
      // the finds: each rule has a sound of its own
      // a dead lantern remembers: every one that glows up beside you adds the next note of the song the lamp in the plaza sings
      memo: [
        0.297,
        0.75,
        0,
        (t, o) => {
          const m = [68, 73, 75, 80, 77, 75, 78, 77, 73, 75, 73, 75, 80, 77, 75, 73][(Number(o.mat) | 0) % 16];
          key(t, m, 0.4, 2.2);
          chime(t + 0.01, m + 12, 0.09);
          tn("sine", t, 0.012, 0.9, 0.1, mf(m) * 2);
        }
      ],
      mush: [
        0.478,
        0.25,
        0.05,
        (t) => {
          tn("sine", t, 4e-3, 0.3, 0.9, 140, 420, { s: 0.09 });
          tn("triangle", t + 0.06, 0.01, 0.26, 0.34, 420, 240, { s: 0.24 });
          nz("pink", t, 4e-3, 0.12, 1.4, "lowpass", 420, 160, 1.2);
          nz("pink", t + 0.02, 0.03, 0.3, 0.4, "bandpass", 900, 1700, 1.2);
        }
      ],
      cat: [
        0.181,
        0.15,
        0.04,
        (t) => {
          tn("triangle", t, 0.05, 0.14, 0.5, 560, 850, { s: 0.13, h: 0.05 });
          tn("sine", t + 0.2, 0.02, 0.2, 0.34, 850, 590, { s: 0.2 });
          nz("pink", t, 0.05, 0.2, 0.2, "bandpass", 1500, 2100, 4);
          const a = trem(t + 0.45, 25, 0.95, 1.7, "sawtooth");
          nz("pink", t + 0.5, 0.14, 0.3, 1.8, "bandpass", 210, 190, 1.2, { h: 1, to: a });
          nz("pink", t + 0.5, 0.14, 0.3, 1.2, "lowpass", 125, 115, 1, { h: 1, to: a });
        }
      ],
      wave: [
        0.196,
        0.3,
        0.04,
        (t) => {
          nz("pink", t, 0.05, 0.42, 2.4, "bandpass", 380, 300, 1, { m: 1900 });
          fire(t + 0.02, 0.06, 0.16, 0.3, 1.5, 2400);
          tn("sine", t, 0.02, 0.34, 0.7, 130, 52, { s: 0.3 });
          nz("white", t + 0.04, 0.05, 0.26, 0.2, "highpass", 4600, 3200);
        }
      ],
      breathe: [
        0.5,
        0.5,
        0.1,
        (t) => {
          nz("pink", t, 0.24, 0.34, 1.1, "bandpass", 520, 900, 2.2, { m: 1500 });
          nz("pink", t + 0.5, 0.1, 0.42, 0.9, "bandpass", 700, 380, 2, { m: 1300 });
          sh("wood", t + 0.46, 0.08, 0.7);
        }
      ],
      // somebody waits here
      maskOn: [
        0.45,
        0.4,
        0,
        (t) => {
          sh("paper", t, 0.8, 0.8);
          sh("wood", t + 0.03, 0.4, 0.8);
          nz("pink", t, 0.12, 0.4, 1, "lowpass", 420, 180, 1);
          chord("warm", t + 0.06, 0.1, 0.5, 1, 0.4, 46, 52, 58);
          tn("sawtooth", t + 0.05, 0.1, 0.5, 0.16, 92, 87, { s: 0.5 });
        }
      ],
      maskOff: [
        0.45,
        0.3,
        0,
        (t) => {
          sh("paper", t, 0.8, 1.15);
          nz("pink", t, 0.03, 0.24, 0.8, "bandpass", 700, 1700, 1.2);
          nt("sine", t + 0.04, 0.01, 0.3, 0.2, 80);
        }
      ],
      regain: [
        0.229,
        0.5,
        0,
        (t) => {
          nz("pink", t, 0.32, 0.16, 2, "bandpass", 500, 1500, 1.4, { m: 3400 });
          chord("warm", t, 0.34, 0.2, 1.3, 0.5, 56, 63, 68);
          tn("sine", t, 0.3, 0.5, 0.7, 70, 104, { s: 0.34 });
          [68, 75, 80].forEach((m, i) => key(t + 0.3 + i * 0.08, m, 0.5, 1.7));
          chime(t + 0.47, 92, 0.14);
          fire(t + 0.28, 0.05, 0.1, 0.5, 0.8, 1700);
        },
        [0.6, 0.6, 0.6]
      ],
      part: [
        0.34,
        0.6,
        0,
        (t) => {
          nz("pink", t, 0.55, 0.9, 1.7, "bandpass", 340, 980, 1.1);
          nz("white", t + 0.35, 0.6, 0.3, 1.5, "highpass", 2600, 4300, 0);
          chime(t + 0.55, 80, 0.07);
          chime(t + 0.85, 87, 0.06);
          chime(t + 1.2, 92, 0.04);
        }
      ],
      zone: [
        0.314,
        0.7,
        0,
        (t) => {
          chord("warm", t, 0.9, 0.5, 2, 0.42, 46, 53, 58, 65);
          chord("glass", t + 0.5, 0.9, 0.1, 1.8, 0.12, 77);
        }
      ],
      read: [
        0.246,
        0.12,
        0.06,
        (t) => {
          nz("pink", t, 0.03, 0.1, 0.8, "bandpass", 1900, 2600, 1);
          sh("stone", t, 0.16, 1.5);
          nz("crk", t + 0.02, 0.02, 0.1, 0.5, "bandpass", 3600, 3e3, 1);
          nt("sine", t + 0.02, 0.01, 0.3, 0.1, 80);
        }
      ],
      fog: [
        0.154,
        0.7,
        0,
        (t) => {
          nz("pink", t, 0.45, 0.8, 2.2, "bandpass", 380, 420, 1.5, { m: 1250 });
          nz("white", t + 0.1, 0.4, 0.7, 0.26, "bandpass", 3e3, 2e3, 1.2, { m: 5200 });
          chord("vox", t + 0.1, 0.4, 0.1, 1, 0.34, 53, 60, 66);
          tn("sine", t, 0.3, 0.9, 0.6, 62, 44);
        },
        [0.6, 0.8, 0.6]
      ],
      bird: [
        0.202,
        0.14,
        0.08,
        (t) => {
          for (let i = 0; i < 8; i++)
            nz("pink", t + i * (0.062 + i * 4e-3), 0.014, 0.055, 2 * (1 - i * 0.1), "bandpass", 900, 700, 1.1, {
              m: 1700 + 60 * i
            });
          tn("sine", t, 0.01, 0.06, 0.12, 1900, 2500, { s: 0.05 });
        }
      ],
      feather: [
        0.344,
        0.22,
        0.04,
        (t) => {
          for (let i = 0; i < 7; i++) {
            nz("white", t + i * 0.014, 4e-3, 0.09, 0.6, "bandpass", rr(3400, 5200), rr(1800, 2400), 3);
          }
          nz("pink", t, 0.03, 0.22, 2, "bandpass", 700, 420, 1.2, { m: 2e3 });
          tn("sine", t, 2e-3, 0.16, 0.14, 4186);
          tn("sine", t, 2e-3, 0.16, 0.7, 170, 66, { u: 0.025 });
        }
      ],
      flame: [
        0.276,
        0.14,
        0.1,
        (t) => {
          fire(t, 0.05, 0.05, 0.2, 1.5, 1900);
          nz("pink", t, 0.05, 0.2, 1.6, "lowpass", 240, 200, 2, { h: 0.05 });
        }
      ],
      peck: [
        1.44,
        0.26,
        0.05,
        (t) => {
          nz("pink", t, 0.012, 0.06, 1, "bandpass", 1800, 700, 1.2);
          const q = t + 8e-3;
          blow(q, 1.1, 1.5);
          sh("stone", q, 1, 0.72);
          sh("wood", q, 0.8, 1.45);
          sh("stone2", q + 0.012, 0.6, 1);
          sh("debris", q + 0.02, 0.36, 1.3);
        },
        [0.8, 0.05, 0.15]
      ],
      leap: [
        0.445,
        0.3,
        0.04,
        (t) => {
          quake(t, 0.5, 0.4);
          for (const [d, g] of [
            [0.02, 1],
            [0.2, 0.7]
          ]) {
            nz("pink", t + d, 0.07, 0.2, 2.6 * g, "bandpass", 260, 260, 1.1, { m: 1e3 });
            nz("pink", t + d, 0.06, 0.18, 2 * g, "lowpass", 130, 90, 3, { m: 300 });
          }
          sh("debris", t, 0.24, 1.1);
        }
      ],
      scrape: [
        0.218,
        0.16,
        0.1,
        (t) => {
          const a = trem(t, rr(58, 74), 0.85, 0.3, "sawtooth");
          nz("pink", t, 0.025, 0.07, 2.6, "bandpass", 1250, 1750, 1.5, { h: 0.06, to: a });
          nz("pink", t, 0.02, 0.07, 1.6, "bandpass", 360, 420, 1.4, { h: 0.06 });
          sh("stone", t + 0.02, 0.24, 1.3);
        }
      ],
      bossIntro: [
        0.523,
        0.5,
        1e-3,
        (t) => {
          nz("pink", t, 1, 0.25, 1.4, "lowpass", 60, 90, 3, { m: 260 });
          nz("pink", t, 1, 0.2, 0.9, "bandpass", 240, 420, 0.9, { m: 900 });
          nz("white", t + 0.2, 0.88, 0.12, 0.9, "bandpass", 700, 1500, 0.8, { m: 5200 });
          tn("sine", t, 0.9, 0.4, 0.5, 34, 58, { s: 1.1 });
          chord("vox", t, 0.95, 0.06, 0.4, 0.8, 41, 47, 53, 59);
          quake(t, 0.7, 1);
          sh("stone", t, 0.8, 0.5);
          quake(t + 0.56, 0.6, 0.8);
          sh("stone2", t + 0.56, 0.8, 0.55);
          links(t + 0.3, 5, 0.7, 0.3, 0.5, 0.8);
        },
        [0.6, 1.6, 0.5]
      ],
      bossScream: [
        0.295,
        0.7,
        0.03,
        (t) => {
          scream(t, 1.45, 1, 1);
        },
        [0.35, 1.1, 0.7]
      ],
      bossDie: [
        0.374,
        0.75,
        1e-3,
        (t) => {
          scream(t, 1.9, 1, 0.8);
          quake(t, 0.8, 1.2);
          for (let i = 0; i < 5; i++) {
            const q = t + 0.55 + i * 0.34;
            quake(q, 0.42 - i * 0.04, 0.6);
            sh("debris", q, 0.6, 0.8 + i * 0.1);
            sh("paper", q + 0.03, 0.6, 0.6 + i * 0.08);
          }
          fire(t + 1.3, 0.5, 0.4, 1.3, 0.8, 2200);
          tn("sine", t + 1.2, 0.3, 1.8, 0.6, 87, 34, { s: 2 });
          chord("warm", t + 2, 0.8, 0.8, 2.2, 0.62, 42, 49, 56, 58, 65);
          chord("glass", t + 2.2, 0.8, 0.6, 2, 0.2, 80, 87);
          [68, 73, 75].forEach((m, i) => {
            key(t + 2.6 + i * 0.3, m, 0.55, 2.4);
            chime(t + 2.6 + i * 0.3, m + 12, 0.16);
          });
        },
        [0.15, 3, 1.4]
      ],
      uiMove: [
        0.514,
        0.06,
        0,
        (t) => {
          sh("kal", t, 0.3, mf(80) / 415.305, { d: 0.03 });
          sh("wood", t, 0.1, 2.2);
        }
      ],
      uiOk: [
        0.402,
        0.16,
        0,
        (t) => {
          sh("kal", t, 0.5, mf(73) / 415.305, { d: 0.1 });
          sh("kal", t + 0.06, 0.55, mf(80) / 415.305, { d: 0.16 });
          tn("sine", t, 2e-3, 0.08, 0.2, 139);
        }
      ],
      uiBack: [
        0.299,
        0.12,
        0,
        (t) => {
          sh("kal", t, 0.5, mf(75) / 415.305, { d: 0.08 });
          sh("kal", t + 0.06, 0.5, mf(68) / 415.305, { d: 0.12 });
        }
      ],
      pause: [
        0.284,
        0.2,
        0,
        (t) => {
          sh("kal", t, 0.5, mf(68) / 415.305, { d: 0.12 });
          sh("kal", t + 0.05, 0.4, mf(61) / 415.305, { d: 0.16 });
          nz("pink", t, 0.02, 0.16, 1, "lowpass", 900, 200, 2);
        }
      ],
      ending: [
        0.553,
        0.75,
        0,
        (t) => {
          quake(t, 0.8, 1.4);
          nz("pink", t, 0.9, 1.1, 1.1, "lowpass", 140, 300, 1, { m: 3800 });
          nz("white", t + 0.2, 0.8, 0.7, 0.22, "bandpass", 1200, 2400, 0.8, { m: 6e3 });
          tn("sine", t, 0.8, 1.6, 0.8, 46, 92, { s: 1.1, h: 0.3 });
          fire(t + 0.7, 0.2, 1, 1.8, 0.5, 1800);
          chord("warm", t + 0.7, 0.6, 1.8, 2.8, 0.7, 42, 49, 56, 61, 68);
          chord("warm", t + 0.9, 0.7, 1.5, 2.8, 0.42, 73, 80);
          chord("glass", t + 1, 0.8, 1.2, 2.8, 0.2, 85, 92);
          tn(W.bass, t + 0.7, 0.5, 3, 0.5, mf(42), void 0, { h: 1.2 });
          [68, 73, 75, 80, 85, 87, 92, 97].forEach((m, i) => chime(t + 0.95 + i * 0.12, m, 0.5 - i * 0.035));
        },
        [0.4, 1.6, 1.6]
      ]
    };
    const DB = {};
    for (const [d, l] of Object.entries({
      9: "boom",
      10: "plungeHit slam crack",
      11: "bossDie ending",
      12: "hitH killBig guardbreak wallbreak bell bellC gate bossScream",
      13: "sneak hurt die bossIntro",
      14: "ladder plank golemUp lid drain gush kindle peck",
      15: "kill shortcut leap",
      16: "hit clang parry golemSwing angler bars liftStop",
      17: "ambush crate level regain kindleS",
      18: "maskOn swingH perfect ewind kick stomp barrel bolt liftGo valve itemBig",
      19: "wave landH jar crackhit lever winch feather",
      20: "chargeOk hitS shot heal glint mush",
      21: "splash arrow locked groove rest fog flame scrape",
      22: "swing3 notice bellS item",
      23: "maskOff thrust lock eswing chain",
      24: "dash plunge mud roll",
      25: "swing throw",
      26: "breathe land drink bird cat",
      27: "moth zone uiOk",
      28: "pause memo",
      29: "tick uiBack",
      30: "grab empty",
      31: "headfall hop read",
      32: "rung",
      33: "ratchet",
      34: "fstep uiMove",
      36: "step"
    }))
      for (const k of l.split(" ")) DB[k] = Math.pow(10, -Number(d) / 20);
    for (const k of ["ewind", "glint", "lock", "hurt", "shortcut"]) DB[k] *= 6;
    const sfx = (name, o = {}) => {
      const R = SFX[name];
      if (!R || C2.state !== "running" && !offline) return;
      const t = C2.currentTime, vol = clamp(o.vol ?? 1, 0, 1.5), id = name === "ewind" ? name + o.mat : name;
      if (vol < 0.012 || t - (lastT[id] ?? -9) < 0.035) return;
      let load2 = 0;
      for (let i = vs.length - 1; i >= 0; i--)
        if (vs[i].end < t) vs.splice(i, 1);
        else load2 += vs[i].src.length;
      while (vs.length >= 24 || load2 > 190) {
        let q = -1, m = vol * DB[name];
        vs.forEach((v3, i) => {
          const l = v3.lv * Math.exp(-3 * (t - v3.t0) / (v3.end - v3.t0));
          if (l < m) {
            m = l;
            q = i;
          }
        });
        if (q < 0) return;
        const v2 = vs.splice(q, 1)[0];
        load2 -= v2.src.length;
        v2.out.gain.setTargetAtTime(0, t, 8e-3);
        for (const n2 of v2.src)
          try {
            n2.stop(t + 0.05);
          } catch {
          }
      }
      lastT[id] = t;
      if (name === "shortcut" || name === "kindle") playing.quiet = t + 3.6;
      const lp = clamp(o.lp ?? 0, 0, 1), pan = clamp(o.pan ?? 0, -1, 1) * 0.8, out2 = G(vol * R[0] * (1 - 0.3 * lp));
      let n = out2;
      if (lp > 0.03) {
        n = BQ("lowpass", 15e3 * Math.pow(0.022, lp), -2);
        out2.connect(n);
      }
      const snd = G(R[1] * 0.42 * (1 + lp * 0.5), sRev);
      n.connect(snd);
      const bus = R[2] ? sBus : cBus;
      if (Math.abs(pan) > 0.02) {
        const p = PAN(pan, bus);
        n.connect(p);
        n = p;
      } else n.connect(bus);
      const v = {
        out: out2,
        src: [],
        end: 0,
        last: null,
        t0: t,
        lv: vol * DB[name],
        p: 1 + rn() * R[2],
        l: rr(0.9, 1.06)
      };
      voice.V = v;
      R[3](t + 4e-3, o);
      if (v.last)
        v.last.onended = () => {
          v.out.disconnect();
          snd.disconnect();
          n.disconnect();
        };
      vs.push(v);
      if (R[4] && vol > 0.25) duck(1 - (1 - R[4][0]) * Math.min(1, vol), R[4][1], R[4][2]);
    };
    return { sfx, SFX };
  };

  // src/view/audio/engine.ts
  var build = (C2, opt = {}) => {
    const mixer = createMixer(C2, opt);
    const instruments = createInstruments(mixer);
    const tracks = createTracks(mixer, instruments);
    const music = createMusic(mixer, instruments, tracks);
    const voices = createEffectVoices(mixer, instruments);
    const effects = createEffects(mixer, instruments, voices);
    return Object.assign(mixer.E, {
      ctx: C2,
      names: Object.keys(effects.SFX),
      out: mixer.out,
      setVolume: mixer.setVolume,
      update: music.update,
      sfx: effects.sfx,
      stats: () => ({
        voices: voices.vs.filter((v) => v.end > C2.currentTime).length,
        tracks: music.live.map((T) => T.name),
        src: music.live.reduce((a, T) => a + T.src.length, 0),
        made: mixer.playing.made,
        warm: mixer.queue.length
      })
    });
  };

  // src/view/audio/audio.ts
  var E2 = null;
  var failed = false;
  var safe = (f) => (...a) => {
    if (!E2) return void 0;
    try {
      return f(E2, ...a);
    } catch (e) {
      if (!failed) {
        failed = true;
        console.warn("audio", e);
      }
      return void 0;
    }
  };
  var Audio = {
    init() {
      if (E2) {
        Audio.resume();
        return;
      }
      if (typeof AudioContext === "undefined") return;
      try {
        const C2 = new AudioContext({ latencyHint: matchMedia("(pointer: coarse)").matches ? 0.028 : "interactive" });
        E2 = build(C2);
        Audio.resume();
        let on = false;
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) {
            on = C2.state === "running";
            Audio.suspend();
          } else if (on) Audio.resume();
        });
      } catch {
        E2 = null;
      }
    },
    sfx: safe((e, n, o) => e.sfx(n, o)),
    update: safe((e, dt, s) => e.update(dt, s)),
    setVolume: safe((e, m, u, s) => e.setVolume(m, u, s)),
    suspend: safe((e) => {
      clearTimeout(e.off);
      e.out(0, 0.012);
      e.off = setTimeout(() => {
        e.ctx.suspend().catch(() => {
        });
      }, 70);
    }),
    resume: safe((e) => {
      clearTimeout(e.off);
      if (e.mute) e.out(1, 0.02);
      if (e.ctx.state !== "running") e.ctx.resume().catch(() => {
      });
    }),
    stats: safe((e) => e.stats()),
    _build: build,
    _makers: makers,
    _first: FIRST,
    _names: () => build(new OfflineAudioContext(2, 128, 48e3)).names
  };

  // src/app/storage.ts
  var SAVE_KEY = "zanto.save.v1";
  var OPTIONS_KEY = "zanto.opt.v1";
  var mem = {};
  var store = {
    ok: true,
    get(k) {
      let a = null;
      const b = mem[k] ? JSON.parse(mem[k]) : null;
      try {
        a = JSON.parse(localStorage.getItem(k) ?? "null");
      } catch (e) {
        if (!(e instanceof SyntaxError)) store.ok = false;
      }
      return b && !(a && (a.t ?? 0) > (b.t ?? 0)) ? b : a;
    },
    set(k, v) {
      mem[k] = JSON.stringify(v);
      try {
        localStorage.setItem(k, mem[k]);
        store.ok = true;
      } catch {
        store.ok = false;
      }
    },
    del(k) {
      delete mem[k];
      try {
        localStorage.removeItem(k);
      } catch {
      }
    }
  };

  // src/view/page.ts
  var element = (id) => document.getElementById(id);

  // src/view/scene/ending_picture.ts
  var shot = null;
  var discardPicture = () => {
    shot = null;
    view.override = null;
  };
  var cancelUnfinishedPicture = () => {
    if (shot && !shot.done) discardPicture();
  };
  var isCapturingPicture = () => !!game.ending && game.ending.time > 4.4 && !shot?.done;
  var PX = { ...PLACES.picture, k: 0.5 };
  var capture = (e) => {
    const i = e.n++, cx = i % e.nx, cy = i / e.nx | 0;
    if (cy >= e.ny) {
      view.override = null;
      e.done = true;
      return;
    }
    const X = PX.x0 * 16 + cx * e.iw + e.iw / 2, Y = PX.s0 * 16 + cy * e.ih + e.ih / 2;
    view.override = { x: X / 16, s: Y / 16, zoom: 1 };
    view.still = view.flat = 1;
    drawFrame(0, 1);
    view.still = view.flat = 0;
    const k = view.canvas.width / view.vw;
    e.cx.drawImage(
      view.canvas,
      20 * k,
      20 * k,
      (view.vw - 40) * k,
      (view.vh - 40) * k,
      cx * e.iw * PX.k,
      cy * e.ih * PX.k,
      (view.vw - 40) * PX.k,
      (view.vh - 40) * PX.k
    );
  };
  var fadeEdges = (e) => {
    finishEndingPicture();
    const q = e.cx, W0 = e.cv.width, H0 = e.cv.height, F3 = 84;
    q.globalCompositeOperation = "destination-out";
    for (const [x0, y0, x1, y1] of [
      [0, 0, F3, 0],
      [W0, 0, W0 - F3, 0],
      [0, 0, 0, F3],
      [0, H0, 0, H0 - F3]
    ]) {
      const g = q.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      q.fillStyle = g;
      q.fillRect(0, 0, W0, H0);
    }
    q.globalCompositeOperation = "source-over";
  };
  var drawWay = (x, P, n, tx, ty) => {
    if (n > 1) {
      x.lineJoin = x.lineCap = "round";
      const way = (a, b) => {
        x.beginPath();
        let pr = null;
        for (let i = a; i < b; i++) {
          const q2 = P[i], X = tx(q2), Y = ty(q2);
          if (!pr || Math.hypot(q2[0] - pr[2], q2[1] - pr[3]) > 9) x.moveTo(X, Y);
          else x.quadraticCurveTo(pr[0], pr[1], (pr[0] + X) / 2, (pr[1] + Y) / 2);
          pr = [X, Y, q2[0], q2[1]];
        }
        if (pr) x.lineTo(pr[0], pr[1]);
        x.stroke();
      };
      x.lineWidth = 4.2 * view.dpr;
      x.strokeStyle = "rgba(255,150,60,.15)";
      way(0, n);
      x.lineWidth = 1.2 * view.dpr;
      const C2 = ["200,92,58", "222,120,64", "240,150,76", "252,182,98", "255,210,132", "255,234,184"], K = C2.length;
      for (let i = 0; i < K; i++) {
        const a = Math.floor(P.length * i / K), b = Math.min(n, Math.floor(P.length * (i + 1) / K) + 2);
        if (b - a > 1) {
          x.strokeStyle = "rgba(" + C2[i] + ",.9)";
          way(a, b);
        }
      }
      const q = P[n - 1];
      x.fillStyle = "#fff2cc";
      x.beginPath();
      x.arc(tx(q), ty(q), 3.4 * view.dpr * 0.7, 0, 7);
      x.fill();
    }
  };
  var drawDeaths = (t, x, tx, ty) => {
    if (t > 10)
      for (const d of game.deaths) {
        x.strokeStyle = "rgba(255,60,110,.9)";
        x.lineWidth = 1.6 * view.dpr * 0.7;
        const r = 3.2 * view.dpr * 0.7, a = tx(d), b = ty(d);
        x.beginPath();
        x.moveTo(a - r, b - r);
        x.lineTo(a + r, b + r);
        x.moveTo(a + r, b - r);
        x.lineTo(a - r, b + r);
        x.stroke();
      }
  };
  var showPicture = (e, t) => {
    const c = element("pic"), x = c.getContext("2d"), u = easeInOut(clamp01((t - 5.6) / 3.8));
    const W = c.width, H = c.height;
    const fit = Math.min(W / e.cv.width, H / e.cv.height) * 0.97, z0 = W / (view.baseW * PX.k) / Math.max(1, view.cam.zoom), z = Math.exp(lerp(Math.log(z0), Math.log(fit), u));
    const lx = (PLACES.greatLamp.look.x - PX.x0) * 16 * PX.k, ly = (PLACES.greatLamp.look.y - PLACES.greatLamp.look.z - PX.s0) * 16 * PX.k;
    const off = W > H * 1.2 ? Math.min(W * 0.15, (W - e.cv.width * fit) / 2 - 8) : 0, fx = lerp(lx, e.cv.width / 2, u) + off * u / z, fy = lerp(
      ly,
      e.cv.height / 2 + (W < H ? Math.max(0, Math.min((H - e.cv.height * fit) / 2 - 6, 53 * W / UI.w)) / z : 0),
      u
    );
    const sk = x.createLinearGradient(0, 0, 0, H);
    sk.addColorStop(0, "#c98f86");
    sk.addColorStop(0.45, "#6d4f74");
    sk.addColorStop(1, "#241a3e");
    x.fillStyle = sk;
    x.fillRect(0, 0, W, H);
    x.imageSmoothingEnabled = z < 3;
    x.drawImage(e.cv, W / 2 - fx * z, H / 2 - fy * z, e.cv.width * z, e.cv.height * z);
    const P = game.path, n = Math.floor(P.length * smoothstep(9.2, 18, t));
    const tx = (q) => W / 2 + ((q[0] - PX.x0) * 16 * PX.k - fx) * z, ty = (q) => H / 2 + ((q[1] - q[2] - PX.s0) * 16 * PX.k - fy) * z;
    drawWay(x, P, n, tx, ty);
    drawDeaths(t, x, tx, ty);
    const g = x.createRadialGradient(
      W / 2 + (lx - fx) * z,
      H / 2 + (ly - 10 - fy) * z,
      0,
      W / 2 + (lx - fx) * z,
      H / 2 + (ly - 10 - fy) * z,
      170 * z * 0.6
    );
    g.addColorStop(0, "rgba(255,214,140,.5)");
    g.addColorStop(1, "rgba(255,190,110,0)");
    x.globalCompositeOperation = "lighter";
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over";
  };
  var drawEnding = () => {
    const end = game.ending;
    if (!end) return false;
    const t = end.time;
    view.white = t > 3.4 ? 0 : 0.85 * smoothstep(0.7, 1.1, t) * (1 - smoothstep(1.1, 2.6, t));
    if (isCapturingPicture()) {
      if (!shot) {
        const q = element("pic"), qx = q.getContext("2d");
        drawFrame(0, 1);
        qx.imageSmoothingEnabled = false;
        qx.drawImage(view.canvas, 0, 0, q.width, q.height);
        q.style.opacity = "1";
        q.style.display = "block";
        const cv = document.createElement("canvas");
        cv.width = PX.w * 16 * PX.k;
        cv.height = PX.h * 16 * PX.k;
        const cx = cv.getContext("2d"), iw = Math.min(view.baseW, view.g.maxW) - 40, ih = Math.min(view.baseH, view.g.maxH) - 40;
        cx.imageSmoothingEnabled = true;
        shot = { cv, cx, n: 0, nx: Math.ceil(PX.w * 16 / iw), ny: Math.ceil(PX.h * 16 / ih), iw, ih, done: false };
      }
      for (let i = 0; i < 2 && !shot.done; i++) capture(shot);
      return true;
    }
    if (!shot) return false;
    if (!end.pictureDone) fadeEdges(shot);
    showPicture(shot, end.time);
    return true;
  };

  // src/view/audio/game_sound.ts
  var near = /* @__PURE__ */ new Set(["ratchet", "fstep", "stomp", "roll", "step"]);
  var playSoundAt = (n, x, y = 0, z = 0, mat) => {
    if (x === void 0) {
      Audio.sfx(n, { vol: 1, pan: 0, lp: 0 });
      return;
    }
    const p = game.player, dx = x - p.x, dy = y - p.y, dz = z - p.z, d = Math.hypot(dx, dy, dz * 1.25);
    if (d > 26) return;
    const v = 1 / (1 + (d / (near.has(n) ? 4 : 7)) ** 2);
    if (v < 0.05) return;
    const other = Math.abs(dz) > 3.2 ? clamp01((Math.abs(dz) - 3) / 7) : 0;
    Audio.sfx(n, { vol: v, pan: clamp(dx / 11, -0.8, 0.8), lp: Math.max(other * 0.8, d > 9 ? 0.35 : 0), mat });
  };
  var updateMusic = (dt) => {
    const p = game.player, L2 = game.level.lamp, dl = Math.hypot(p.x - L2.x, p.y - L2.y) + Math.abs(p.z) * 1.4;
    let dg = 0;
    for (const f2 of game.foes)
      if (f2.alert && !f2.dead && f2.state !== "return" && f2.type !== "boss") {
        const d = Math.hypot(f2.x - p.x, f2.y - p.y);
        if (d < 12) dg += f2.type === "golem" || f2.type === "watch" ? 1 : 0.4;
      }
    const f = game.flags, b = game.boss;
    let fall = 0;
    for (const w of game.level.falls) {
      if (w.void || w.width < 0.3 || w.gone && !game.fallFlow || w.flag && !game.water.filled[3] || game.region && game.region.name !== (w.region || "fallcave"))
        continue;
      const d = Math.hypot(w.x - p.x, w.y - p.y, p.z - clamp(p.z, w.bottomZ, w.topZ));
      fall = Math.max(fall, clamp01(1 - d / 13) * Math.min(1, 0.45 + w.width * 0.4));
    }
    Audio.update(dt, {
      fall: game.flags.fallLook ? 0.75 * game.fallFlow : fall * fall,
      zone: game.zone || "plaza",
      lamp: game.lampLit ? clamp01(1 - dl / 22) : 0,
      lit: !!game.lampLit,
      cuts: { s1: !!f.s1, s2: !!f.s2, s3: !!f.s3, s4: !!f.s4, s5: !!f.s5 },
      danger: clamp01(dg),
      boss: game.bossOn && b && !b.dead ? b.secondPhase ? 2 : 1 : 0,
      hp: p.health / p.maxHealth,
      dead: !!game.dead,
      dawn: !!game.dawn,
      title: UI.mode === "title",
      paused: UI.mode === "pause" || UI.mode === "settings" || UI.mode === "controls" || UI.mode === "bag"
    });
  };

  // src/app/screen.ts
  var touchLike = () => In.touch || matchMedia && matchMedia("(pointer: coarse)").matches;
  var layout = () => {
    const app = element("app"), W = innerWidth, H = innerHeight, d = Math.min(3.5, devicePixelRatio || 1), t = touchLike(), port = t && H > W * 1.12;
    document.body.classList.toggle("touch", t);
    document.body.classList.toggle("port", port);
    const gw = W;
    let gh = H;
    if (port) {
      gh = Math.round(Math.min(H - Math.max(230, H * 0.33), W * 1.5));
    }
    app.style.setProperty("--gh", gh + "px");
    const st = element("stage");
    st.style.width = gw + "px";
    st.style.height = gh + "px";
    const dw = Math.max(200, Math.round(gw * d)), dh = Math.max(160, Math.round(gh * d));
    const target = port ? dw / 336 : Math.min(dh / 270, dw / 330);
    let S3 = Math.max(1, Math.round(target));
    if (dw / S3 > 860) S3 = Math.ceil(dw / 860);
    const out2 = view.quality < 2 && S3 > 1 ? S3 / 2 : S3;
    const bw = Math.ceil(dw / S3), bh = Math.ceil(dh / S3);
    view.minTiles = bw < 420 ? 23 : 0;
    view.big = Math.min(2.02, 1500 / Math.max(bw, bh));
    resizeView(Math.round(bw * out2), Math.round(bh * out2), bw, bh);
    for (const c of [element("c"), element("u")]) {
      c.style.width = bw * S3 / d + "px";
      c.style.height = bh * S3 / d + "px";
    }
    const us = Math.max(S3, Math.round(S3 * (bw > 640 ? 1.35 : 1)));
    resizeUi(Math.ceil(bw * S3 / us), Math.ceil(bh * S3 / us), us);
    UI.k = us / d;
    UI.padTop = t && !port ? 26 : 0;
    In.stickR = port ? 56 : 50;
    In.stickRest?.();
    view.snap = 1;
    const p = element("pic");
    p.width = dw;
    p.height = dh;
    p.style.width = gw + "px";
    p.style.height = gh + "px";
    view.dpr = d;
    cancelUnfinishedPicture();
  };
  var turned = screen.orientation;
  var fitScreen = () => {
    if (!document.fullscreenEnabled) return;
    const wide = turned ? turned.type.startsWith("landscape") : innerWidth > innerHeight, want = !!UI.opt.full && touchLike() && wide;
    if (want === !!document.fullscreenElement) return;
    (want ? document.documentElement.requestFullscreen({ navigationUI: "hide" }) : document.exitFullscreen())?.then(
      fitScreen,
      () => {
      }
    );
  };

  // src/app/main.ts
  var last = 0;
  var acc = 0;
  var was = 0;
  var skipT = 0;
  var booted = false;
  var slow = [];
  var I0 = { tilt: 0, angle: 0, aim: null, attack: 0, attackHeld: 0, dash: 0, shoot: 0, heal: 0, use: 0 };
  var warped = 0;
  var applyOpt = () => {
    view.shakeK = UI.opt.shake;
    view.lum = 1 + 0.12 * UI.opt.lum;
    In.haptic = UI.opt.hap;
    Audio.setVolume(UI.opt.vol, UI.opt.mus, 1);
  };
  UI.saveOpt = () => {
    store.set(OPTIONS_KEY, UI.opt);
    applyOpt();
  };
  In.any = () => {
    if (!In.woke) {
      In.woke = true;
      try {
        Audio.init();
        applyOpt();
      } catch (e) {
        console.warn("audio", e);
      }
    }
    if (document.visibilityState !== "hidden") Audio.resume();
  };
  var shown = null;
  var world = (save) => {
    clearNotices();
    warped = 0;
    discardPicture();
    view.fade = 0;
    view.white = 0;
    element("pic").style.display = "none";
    setUpGame(makeLevel(), save);
    showLevel();
    shown = save?.t ?? null;
    view.first = 0;
    view.jump = 1;
    view.snap = 1;
  };
  var stale = false;
  var fresh = () => {
    if (stale && booted) {
      stale = false;
      UI.mode = "title";
      UI.toTitle();
    }
  };
  var keep = () => {
    if (booted && !stale && UI.mode !== "title" && game.player && !game.dead && !game.ended) saveGame();
  };
  UI.toTitle = () => {
    if (UI.mode === "pause") keep();
    const s = store.get(SAVE_KEY);
    UI.noSave = !store.ok;
    UI.hasSave = !!s;
    UI.won = s && s.flags && s.flags.won ? (s.loop || 0) + 1 : 0;
    try {
      world(s);
    } catch (e) {
      console.warn(e);
      UI.hasSave = false;
      world(null);
    }
    openScreen("title");
    UI.confirm = 0;
    view.fade = 1;
    UI.fade = 0;
  };
  UI.newGame = () => {
    store.del(SAVE_KEY);
    UI.hint = {};
    world(null);
    start();
  };
  UI.loop = () => {
    const old = store.get(SAVE_KEY);
    if (!old) return;
    const s = nextLoopSave(old);
    s.t = Date.now();
    store.set(SAVE_KEY, s);
    world(s);
    start();
  };
  UI.cont = () => {
    const s = store.get(SAVE_KEY);
    if (!s || !s.t || s.t !== shown) world(s);
    start();
  };
  var land = () => {
    updateRegion();
    view.jump = 1;
    view.snap = 1;
  };
  var start = () => {
    openScreen("play");
    view.fade = 1;
    UI.fade = 0;
    view.first = 0;
    land();
    In.press = {};
  };
  var play = (skip, dt) => {
    if (game.ended) {
      stepEnding(dt);
      skip = drawEnding();
    } else {
      acc = Math.min(acc + dt, 0.09);
      while (acc >= DT) {
        rememberPositions();
        stepGame({ ...UI.mode === "play" ? In.sample() : I0, view: view.view }, DT);
        acc -= DT;
      }
    }
    if (warped) {
      warped = 0;
      land();
      UI.fade = 0.3;
    }
    stepTowerPan(dt);
    if (game.dead && game.dead.time > 3.1) {
      view.fade = clamp01((game.dead.time - 3.1) * 2.4);
      if (game.dead.time > 3.7) {
        respawn();
        land();
        UI.fade = 0;
      }
    }
    return skip;
  };
  var menuInput = (ui) => {
    const m = UI.mode;
    if (m !== "play" || game.ended) {
      if (ui.pause && !game.ended && m !== "title") UI.back();
      else navigateMenu(ui);
      In.press = {};
    } else if (ui.pause && !game.dead && !game.ended && !game.sequence) {
      openScreen("pause");
      game.sfx("pause");
    }
  };
  var seen = { teach: null, drops: -1, ammo: -1 };
  var setCount = (id, n) => {
    const e = element(id);
    e.textContent = String(n);
    e.parentElement.classList.toggle("none", !n);
  };
  var updateButtons = () => {
    element("use").classList.toggle("show", !!game.prompt && UI.mode === "play");
    if (UI.teach !== seen.teach) {
      seen.teach = UI.teach;
      for (const b of document.querySelectorAll("#keys [data-k]"))
        b.classList.toggle("teach", b.dataset.k === UI.teach);
    }
    document.body.classList.toggle("menu", UI.mode !== "play" && UI.mode !== "found" || !!game.ended);
    if (game.player) {
      const a = game.player.drops, b = Math.floor(game.player.ammo + 1e-3);
      if (a !== seen.drops) setCount("nHeal", seen.drops = a);
      if (b !== seen.ammo) setCount("nShot", seen.ammo = b);
    }
  };
  var watchSpeed = (now, dt) => {
    if (UI.mode === "play" && !game.ended && !view.noAuto && !(UI.opt.q >= 0) && now > 6e3 && slow.push(dt) >= 60) {
      const m = slow.sort((a, b) => a - b)[30], set = (q) => {
        view.quality = q;
        layout();
      };
      slow.length = 0;
      if (skipT) skipT = 0;
      else if (was) {
        if (m > was * 0.9) {
          set(view.quality + 1);
          view.noAuto = 1;
        } else {
          UI.opt.qa = view.quality;
          UI.saveOpt();
        }
        was = 0;
      } else if (m > 0.0245 && view.quality > 0) {
        was = m;
        skipT = 1;
        set(view.quality - 1);
      }
    }
  };
  var failed2 = false;
  var frame = (now) => {
    requestAnimationFrame(frame);
    if (!booted) return;
    const dt = Math.min(0.1, (now - last) / 1e3 || 0.016);
    last = now;
    In.poll();
    In.aimT -= dt;
    const ui = In.takeUI();
    menuInput(ui);
    if (UI.fade !== void 0) {
      UI.fade += dt;
      view.fade = 1 - clamp01(UI.fade / 0.9);
      if (UI.fade > 0.9) UI.fade = void 0;
    }
    let skip = false;
    if (UI.mode === "play" || UI.mode === "rest") {
      skip = play(skip, dt);
    } else if (UI.mode === "title") {
      stepTitleScene(dt);
      moveTitleCamera(UI.t);
    }
    if (UI.mode !== "title" && !isCapturingPicture()) view.override = null;
    if (!skip)
      try {
        drawFrame(dt, UI.mode === "play" ? acc / DT : 1);
      } catch (err) {
        if (!failed2) {
          failed2 = true;
          console.error(err);
        }
      }
    drawUi(dt);
    updateMusic(dt);
    updateButtons();
    watchSpeed(now, dt);
  };
  var load = async () => {
    try {
      const f = document.fonts;
      if (f && f.load)
        await Promise.race([
          Promise.all([f.load("16px 'ZantoDot'", "残灯"), f.load("40px 'ZantoMin'", "残灯")]).catch(() => 0),
          new Promise((r) => setTimeout(r, 4e3))
        ]);
      const breathe = () => new Promise((r) => setTimeout(r, 0));
      await setUpViewInSteps(element("c"), breathe);
      await breathe();
      setUpUi(element("u"));
      UI.opt.lum = touchLike() ? 1 : 0;
      UI.opt.full = Math.min(screen.width, screen.height) < 600 ? 1 : 0;
      Object.assign(UI.opt, store.get(OPTIONS_KEY));
      view.quality = UI.opt.q >= 0 ? UI.opt.q : UI.opt.qa ?? 2;
      UI.setQ = () => {
        view.quality = UI.opt.q >= 0 ? UI.opt.q : UI.opt.qa ?? 2;
        layout();
      };
      applyOpt();
      In.init(element("stage"));
      In.initTouch(element("pad"), [...document.querySelectorAll("[data-k]")]);
      addEventListener(
        "touchstart",
        () => {
          if (!In.touch) {
            In.touch = true;
            In.dev = "touch";
            layout();
          }
        },
        { passive: true }
      );
      addEventListener("touchend", fitScreen);
      turned?.addEventListener("change", fitScreen);
      if (touchLike()) In.dev = "touch";
      In.aimFn = (cx, cy) => {
        const r = element("c").getBoundingClientRect(), [u, v] = toScreen(game.player.x, game.player.y, game.player.z + 0.6);
        return Math.atan2(cy - r.top - v * r.height, cx - r.left - u * r.width);
      };
      addEventListener("focus", () => {
        UI.deaf = performance.now() + 220;
      });
      In.uiDown = (cx, cy) => {
        if (UI.mode === "pause" && performance.now() < UI.deaf) return true;
        const r = element("u").getBoundingClientRect();
        return UI.mode !== "play" || game.ended ? tapUi((cx - r.left) / UI.k, (cy - r.top) / UI.k) || UI.mode !== "play" : false;
      };
      element("stage").addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse") return;
        e.preventDefault();
        In.any?.();
        In.dev = "touch";
        const r = element("u").getBoundingClientRect();
        tapUi((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
      });
      element("pad").addEventListener("pointerdown", (e) => {
        if (UI.mode !== "play" || game.ended) {
          const r = element("u").getBoundingClientRect();
          tapUi((e.clientX - r.left) / UI.k, (e.clientY - r.top) / UI.k);
        }
      });
      layout();
      let rt;
      const halt = () => {
        if (UI.mode === "play" && !game.dead && !game.ended && !game.sequence) openScreen("pause");
      };
      let tall = innerHeight > innerWidth;
      addEventListener("resize", () => {
        const q = innerHeight > innerWidth;
        if (q !== tall) {
          tall = q;
          halt();
        }
        clearTimeout(rt);
        rt = setTimeout(layout, 120);
      });
      addEventListener("blur", () => {
        if (In.dev !== "touch") halt();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          keep();
          Audio.suspend();
          if (UI.mode === "play" && !game.dead && !game.ended && !game.sequence) openScreen("pause");
        } else {
          fresh();
          if (In.woke) Audio.resume();
        }
      });
      element("c").addEventListener("webglcontextrestored", () => {
        try {
          setUpView(element("c"));
          view.built = 0;
          showLevel();
          layout();
          element("err").style.display = "none";
          booted = true;
          last = performance.now();
          if (UI.mode === "play" && !game.dead && !game.ended && !game.sequence) openScreen("pause");
        } catch {
          location.reload();
        }
      });
      element("c").addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        booted = false;
        element("err").textContent = "画面の描画が止まりました。ページを読み込み直してください。";
        element("err").style.display = "flex";
      });
      UI.toTitle();
      booted = true;
      element("load").remove();
      last = performance.now();
      try {
        const h = window.claude?.hot;
        if (h) {
          h.snapshot?.(() => {
            keep();
            return { save: store.get(SAVE_KEY), on: UI.mode !== "title" && !game.ended && !game.dead };
          });
          const back = (d) => {
            if (!d?.save || UI.mode !== "title") return;
            store.set(SAVE_KEY, d.save);
            if (d.on) {
              UI.cont();
              openScreen("pause");
            } else UI.toTitle();
          };
          if (h.ready) h.ready(back);
          else back(h.data);
        }
      } catch {
      }
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      console.error(e);
      element("load").style.display = "none";
      element("err").textContent = why === "webgl2" ? "この端末のブラウザは WebGL2 に対応していないため、遊べません。" : "起動に失敗しました: " + why;
      element("err").style.display = "flex";
    }
  };
  var connect = () => {
    game.sfx = playSoundAt;
    game.say = showMessage;
    game.pop = showGain;
    game.found = openFoundItem;
    game.openRest = openRest;
    game.addParticle = addParticle;
    game.stepParticles = stepParticles;
    game.memoryOf = memOf;
    game.show = (what, o) => {
      if (what === "warp") warped = 1;
      else showNotice(what, o);
    };
    game.vib = (ms) => {
      if (UI.opt.hap) In.rumble(Math.min(80, ms), ms > 40 ? 0.9 : 0.5);
    };
    game.onSave = (s) => {
      s.t = Date.now();
      store.set(SAVE_KEY, s);
      UI.hasSave = true;
    };
    addEventListener("storage", (e) => {
      if (e.key === SAVE_KEY && UI.mode !== "title") stale = true;
    });
    addEventListener("focus", fresh);
    addEventListener("pagehide", keep);
  };
  var boot2 = () => {
    connect();
    requestAnimationFrame(frame);
    setTimeout(load, 30);
  };
  return __toCommonJS(index_exports);
})();
