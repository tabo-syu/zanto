'use strict';
// WebGL2 renderer. Draws one frame from a plain "scene" object; knows nothing about game rules.
(() => {
  const { SH, clamp } = Z;
  const MAXSPR = 2400,
    MAXFX = 2600;

  class Gfx {
    constructor(canvas) {
      this.cv = canvas;
      const gl = (this.gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }));
      if (!gl) throw new Error('webgl2');
      this.half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
      gl.getExtension('OES_texture_float_linear');
      gl.disable(gl.DITHER);
      this.P = {};
      const pr = (n, v, f) => {
        this.P[n] = this.prog(v, f, n);
      };
      pr('level', SH.levelV, SH.levelF);
      pr('sprite', SH.spriteV, SH.spriteF);
      pr('shadow', SH.shadowV, SH.shadowF);
      pr('shadowSpr', SH.shadowSprV, SH.shadowSprF);
      pr('light', SH.quadV, SH.lightF);
      pr('water', SH.waterV, SH.waterF);
      pr('fx', SH.fxV, SH.fxF);
      pr('bright', SH.quadV, SH.brightF);
      pr('blur', SH.quadV, SH.blurF);
      pr('down', SH.quadV, SH.downF);
      pr('final', SH.quadV, SH.finalF);
      this.empty = gl.createVertexArray();
      this.spr = this.instanced(
        48,
        [
          [1, 3, gl.FLOAT, 0],
          [2, 4, gl.UNSIGNED_SHORT, 12],
          [3, 2, gl.FLOAT, 20],
          [4, 4, gl.UNSIGNED_BYTE, 28],
          [5, 4, gl.UNSIGNED_BYTE, 32],
          [6, 2, gl.FLOAT, 36],
        ],
        MAXSPR,
      );
      this.fxb = this.instanced(
        56,
        [
          [1, 3, gl.FLOAT, 0],
          [2, 2, gl.FLOAT, 12],
          [3, 4, gl.UNSIGNED_BYTE, 20],
          [4, 4, gl.FLOAT, 24],
          [5, 4, gl.FLOAT, 40],
        ],
        MAXFX,
      );
      this.sun = [-1.0, 1.25];
      this.maxW = 0;
      this.maxH = 0;
      this.stats = {};
      this.dynTex = this.tex(1024, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
    }
    prog(v, f, name) {
      const gl = this.gl,
        mk = (t, s) => {
          const h = gl.createShader(t);
          gl.shaderSource(h, s);
          gl.compileShader(h);
          return h;
        };
      const p = gl.createProgram(),
        sh = [mk(gl.VERTEX_SHADER, v), mk(gl.FRAGMENT_SHADER, f)];
      for (const s of sh) gl.attachShader(p, s);
      gl.linkProgram(p);
      return { p, u: {}, sh, name };
    }
    ready() {
      // asking for the state of a shader waits for the compiler, so this comes last
      const gl = this.gl;
      for (const k in this.P) {
        const { p, u, sh, name } = this.P[k];
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
          throw new Error(name + ': ' + [gl.getProgramInfoLog(p), ...sh.map((s) => gl.getShaderInfoLog(s))].join(' '));
        const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
        for (let i = 0; i < n; i++) {
          const a = gl.getActiveUniform(p, i);
          u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
        }
      }
    }
    tex(w, h, i, f, t, d, filt) {
      const gl = this.gl,
        x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, d);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return x;
    }
    fbo(cols, depth) {
      const gl = this.gl,
        f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      cols.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
      if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers(cols.length ? cols.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
      return f;
    }
    instanced(stride, attrs, max) {
      const gl = this.gl,
        vao = gl.createVertexArray();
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
        attrs,
      };
    }
    resize(vw, vh, maxZoom = 2) {
      // game pixels
      const W = Math.ceil((vw * maxZoom) / 2) * 2,
        H = Math.ceil((vh * maxZoom) / 2) * 2;
      if (W === this.maxW && H === this.maxH) return;
      const gl = this.gl;
      this.maxW = W;
      this.maxH = H;
      for (const t of this.rt || []) gl.deleteTexture(t);
      for (const f of this.fb || []) gl.deleteFramebuffer(f);
      const N = gl.NEAREST,
        L = gl.LINEAR;
      this.g0 = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, N);
      this.g1 = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, N);
      this.dep = this.tex(W, H, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, N);
      const hf = this.half ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
      this.lit = this.tex(W, H, ...hf, null, N);
      this.fG = this.fbo([this.g0, this.g1], this.dep);
      this.fL = this.fbo([this.lit]);
      this.fF = this.fbo([this.lit], this.dep);
      this.bl = [];
      let w = W >> 1,
        h = H >> 1;
      for (let i = 0; i < 3; i++) {
        const a = this.tex(w, h, ...hf, null, L),
          b = this.tex(w, h, ...hf, null, L);
        this.bl.push({ w, h, a, b, fa: this.fbo([a]), fb: this.fbo([b]) });
        w = Math.max(1, w >> 1);
        h = Math.max(1, h >> 1);
      }
      this.sw = Math.min(4096, W + 640);
      this.sh = Math.min(4096, H + 200);
      this.smap = this.tex(this.sw, this.sh, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, N);
      this.fS = this.fbo([], this.smap);
      this.rt = [this.g0, this.g1, this.dep, this.lit, this.smap, ...this.bl.flatMap((b) => [b.a, b.b])];
      this.fb = [this.fG, this.fL, this.fF, this.fS, ...this.bl.flatMap((b) => [b.fa, b.fb])];
    }
    setAtlas(pix) {
      const gl = this.gl;
      this.atlas = this.tex(
        pix.w,
        pix.h,
        gl.RGBA8,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(pix.d.buffer),
        gl.NEAREST,
      );
    }
    levelVAO(vb, ib) {
      const gl = this.gl,
        vao = gl.createVertexArray();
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
      // dynamic solids share the level vertex format
      this.dq = new Z.Quads(2048);
      this.dvb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dvb);
      gl.bufferData(gl.ARRAY_BUFFER, 2048 * 28, gl.DYNAMIC_DRAW);
      const di = new Uint16Array((2048 / 4) * 6);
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
      // water: list of tiles [x, y, body, edgeMask, four corner values of the shore field]
      const wv = new Float32Array(water.length * 6 * 10);
      let o = 0;
      for (const [x, y, id, e, a, b, c, d] of water)
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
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
        [2, 4, 24],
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
        [this.clipB, prev],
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
        new Uint8Array(pix.d.buffer, 0, pix.w * Math.min(pix.h, rows) * 4),
      );
    }
    // ---- per frame instance writers
    // o: {x,y,z, u,v,w,h, ox,oy, r,g,b,a (128 = neutral), flash, flags(1 flip 2 floor 4 front 8 nohole 16 noshadow), sway, sky, sx, sy}
    sprite(s) {
      const b = this.spr;
      if (b.n >= b.max) return;
      const i = b.n++,
        f = i * 12,
        h = i * 24,
        q = i * 48;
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
      const i = b.n++,
        f = i * 14,
        q = i * 56;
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
      const gl = this.gl,
        u = p.u;
      for (const k in o) {
        const l = u[k];
        if (!l) continue;
        const v = o[k];
        if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v.i !== undefined) {
          if (v.length === 2) gl.uniform2i(l, v[0], v[1]);
          else gl.uniform1i(l, v.i);
        } else if (v.length === 2) gl.uniform2fv(l, v);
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
      let a = 0,
        n = 0;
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
        gl.drawElements(gl.TRIANGLES, (dn / 4) * 6, gl.UNSIGNED_SHORT, 0);
      }
      p = P.shadowSpr;
      gl.useProgram(p.p);
      this.uni(p, { uSm: sm, uSunK: this.sun });
      this.drawSpr(p, nA, nD);
    }

    // 明るい所のにじみ
    drawBloom(gl, P, drop, vw, vh) {
      // --- bloom
      gl.bindVertexArray(this.empty);
      const B = this.bl;
      const vp = (b, k) => {
        const w = Math.ceil(vw / k),
          h = Math.ceil(vh / k);
        gl.viewport(0, 0, w, h);
        gl.scissor(0, 0, w, h);
        return [w, h];
      };
      let p = P.bright;
      gl.useProgram(p.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, B[0].fa);
      drop();
      vp(B[0], 2);
      this.bindT(p, [
        ['uT', this.lit],
        ['uG0', this.g0],
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (let i = 0; i < 3; i++) {
        const b = B[i],
          k = 2 << i;
        if (i) {
          p = P.down;
          gl.useProgram(p.p);
          gl.bindFramebuffer(gl.FRAMEBUFFER, b.fa);
          drop();
          const [w, h] = vp(b, k);
          this.uni(p, { uTx: [(1 / b.w) * 0.5 * 2, (1 / b.h) * 0.5 * 2], uMax: [(w - 0.5) / b.w, (h - 0.5) / b.h] });
          this.bindT(p, [['uT', B[i - 1].a]]);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        p = P.blur;
        gl.useProgram(p.p);
        for (let d = 0; d < 2; d++) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, d ? b.fa : b.fb);
          drop();
          const [w, h] = vp(b, k);
          this.uni(p, {
            uTx: [1 / b.w, 1 / b.h],
            uDir: d ? [0, 1 / b.h] : [1 / b.w, 0],
            uMax: [(w - 0.5) / b.w, (h - 0.5) / b.h],
          });
          this.bindT(p, [['uT', d ? b.b : b.a]]);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
      }
    }
    // s: scene {cam:[x,y], vw, vh, time, env, lights, wave, hole, holeZ, pz, lampSh, water, sprAtlas (count of atlas sprites first), ...post}
    render(s) {
      const gl = this.gl,
        { cam, vw, vh, env } = s,
        view = [vw, vh];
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
      const nA = s.sprAtlas ?? this.spr.n,
        nD = this.spr.n - nA;
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      // --- sun map
      const sw = Math.min(this.sw, vw + 620),
        sh = Math.min(this.sh, vh + 180),
        sm = [Math.floor(cam[0] - 300), Math.floor(cam[1] - 90), sw, sh];
      this.sm = sm;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fS);
      gl.viewport(0, 0, sw, sh);
      gl.clearDepth(1);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (env.sunI > 0.01) {
        this.drawSunMap(gl, P, dn, nA, nD, sm);
      }
      // --- G buffer
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fG);
      gl.viewport(0, 0, vw, vh);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, vw, vh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const cm = {
        uCam: cam,
        uView: view,
        uTime: s.time,
        uWave: s.wave,
        uSt: s.storey,
        uHole: s.hole,
        uHoleZ: s.holeZ,
        uWind: s.wind ?? 1,
        uLow: s.low ?? -99,
        uPZ: s.pz,
        uCloud: env.cloud || 0,
        uCutA: env.cutA,
        uCutB: env.cutB,
      };
      let p = P.level;
      gl.useProgram(p.p);
      this.uni(p, cm);
      {
        const m = Z.MATS.grass;
        gl.uniform4f(p.u.uGrass, m.u, m.v, m.u + 128, m.v + 128);
      }
      this.bindT(p, [
        ['uAtlas', this.atlas],
        ['uClipA', this.clipA],
        ['uClipB', this.clipB],
      ]);
      gl.uniform4fv(
        p.u.uNat,
        (this.nat ??= new Float32Array(
          ['grass', 'rock', 'sand', 'cliff'].flatMap((n) => {
            const q = Z.MATS[n];
            return [q.u, q.v, q.u + 128, q.v + 128];
          }),
        )),
      );
      gl.bindVertexArray(this.lv);
      let dr = 0;
      const X0 = cam[0] / 16,
        X1 = (cam[0] + vw) / 16,
        S0 = cam[1] / 16,
        S1 = (cam[1] + vh) / 16;
      for (const c of this.mesh.list) {
        if (c.bx < X0 || c.ax > X1 || c.bs + 46 < S0 || c.as > S1) continue;
        if (c.bs < S0 && !s.clipped) continue;
        gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, c.i * 4);
        dr++;
      }
      if (dn) {
        gl.bindVertexArray(this.dv);
        gl.drawElements(gl.TRIANGLES, (dn / 4) * 6, gl.UNSIGNED_SHORT, 0);
      }
      p = P.sprite;
      gl.useProgram(p.p);
      this.uni(p, cm);
      this.bindT(p, [
        ['uAtlas', this.atlas],
        ['uClipA', this.clipA],
        ['uClipB', this.clipB],
      ]);
      this.drawSpr(p, nA, nD);
      // --- light
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fL);
      const drop = () => gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]);
      drop();
      gl.viewport(0, 0, vw, vh);
      gl.bindVertexArray(this.empty);
      const L = new Float32Array(112),
        C = new Float32Array(112),
        n = Math.min(28, s.lights.length);
      s.lights.slice(0, 28).forEach((l, i) => {
        L.set([l.x, l.y, l.z, l.r], i * 4);
        C.set([l.c[0] * l.k, l.c[1] * l.k, l.c[2] * l.k, 0], i * 4);
      });
      const lu = {
        uCam: cam,
        uView: view,
        uTime: s.time,
        uSm: sm,
        uSunK: this.sun,
        uPZ: s.pz,
        uPY: s.py,
        uSunI: env.sunI,
        uSunC: env.sun,
        uAmb: env.amb,
        uAmbLo: env.ambLo,
        uFog: env.fog,
        uFogR: env.fogR,
        uBg0: env.bg0,
        uBg1: env.bg1,
        uVoid: env.void,
        uBgMix: s.bgMix || 0,
        uBelow: env.below ?? 0.3,
        uDeep: s.deep || 0,
        uL: L,
        uLC: C,
        uLampSh: s.lampSh || 0,
        uGround: s.ground || [0, 0],
        uSplit: s.split || [0, 0, 1, 1],
        uSplitK: s.splitK || [0, 0],
        uCloud: env.cloud || 0,
        uMist: env.mist || 0,
        uWave: s.wave,
        uBgW: s.bgW,
      };
      p = P.light;
      gl.useProgram(p.p);
      this.uni(p, lu);
      if (p.u.uN) gl.uniform1i(p.u.uN, n);
      this.bindT(p, [
        ['uG0', this.g0],
        ['uG1', this.g1],
        ['uDepth', this.dep],
        ['uShadow', this.smap],
        ['uClipA', this.clipA],
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // --- transparent
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fF);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (this.wn) {
        p = P.water;
        gl.useProgram(p.p);
        this.uni(p, { ...lu, uSt: s.storey, uLow: s.low ?? -99 });
        if (p.u.uN) gl.uniform1i(p.u.uN, n);
        gl.uniform1fv(p.u.uWZ, s.water.z);
        gl.uniform1fv(p.u.uWOn, s.water.on);
        gl.uniform3fv(p.u.uWCol, s.water.col);
        this.bindT(p, [
          ['uClipA', this.clipA],
          ['uClipB', this.clipB],
          ['uShadow', this.smap],
        ]);
        gl.bindVertexArray(this.wv);
        gl.drawArrays(gl.TRIANGLES, 0, this.wn);
      }
      if (this.fxb.n) {
        p = P.fx;
        gl.useProgram(p.p);
        this.uni(p, cm);
        this.bindT(p, [
          ['uClipA', this.clipA],
          ['uClipB', this.clipB],
        ]);
        gl.bindVertexArray(this.fxb.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.fxb.n);
      }
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
      this.drawBloom(gl, P, drop, vw, vh);
      gl.disable(gl.SCISSOR_TEST);
      // --- to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.cv.width, this.cv.height);
      p = P.final;
      gl.useProgram(p.p);
      this.uni(p, {
        uOut: [this.cv.width, this.cv.height],
        uView: view,
        uFull: [this.maxW, this.maxH],
        uTime: s.time,
        uBloom: env.bloom ?? 1,
        uGrad0: env.grad0,
        uGrad1: env.grad1,
        uGradK: env.gradK,
        uShT: env.shT,
        uHiT: env.hiT,
        uVig: (env.vig ?? 0.35) + (s.dead || 0) * 0.62,
        uDesat: s.desat || 0,
        uAb: s.ab || 0,
        uFlash: s.flashC || [1, 0, 0.4],
        uFlashK: s.flashK || 0,
        uDead: s.dead || 0,
        uWhite: s.white || 0,
        uLum: s.lum || 1,
        uFade: s.fade || 0,
        uFadeC: s.fadeC || [0, 0, 0],
      });
      this.bindT(p, [
        ['uT', this.lit],
        ['uB1', this.bl[0].a],
        ['uB2', this.bl[1].a],
        ['uB3', this.bl[2].a],
      ]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.stats = { chunks: dr, spr: this.spr.n, fx: this.fxb.n };
    }
    drawSpr(p, nA, nD) {
      // atlas sprites first in the buffer, live-drawn puppets after
      const gl = this.gl,
        b = this.spr;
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
      const T = Z.MATS[top],
        F = Z.MATS[face],
        q = this.dq;
      if (T)
        for (let y = Math.floor(y0); y < y1; y++)
          for (let x = Math.floor(x0); x < x1; x++) {
            const X0 = Math.max(x, x0),
              Y0 = Math.max(y, y0),
              X1 = Math.min(x + 1, x1),
              Y1 = Math.min(y + 1, y1);
            let d = 0;
            if (y === Math.floor(y0)) d |= 1;
            if (x + 1 >= x1) d |= 2;
            if (y + 1 >= y1) d |= 4;
            if (x === Math.floor(x0)) d |= 8;
            Z.topQuad(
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
              0,
            );
          }
      if (F)
        for (let x = Math.floor(x0); x < x1; x++) {
          const X0 = Math.max(x, x0),
            X1 = Math.min(x + 1, x1);
          let t = b;
          while (t > a + 0.001) {
            const n = Math.max(a, t - 7.9),
              l = Math.min(128, (t - n) * 16);
            Z.faceQuad(
              q,
              X0,
              X1,
              y1,
              t,
              t,
              n,
              F.u + (x & 7) * 16,
              F.v + ((((b - t) * 16) | 0) % 2),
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
              a,
            );
            t = n;
          }
        }
    }
    quad(name, x, y, z, w, h, o = {}) {
      const a = o.e || Z.atlas.map[name],
        q = this.dq;
      if (o.face)
        Z.faceQuad(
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
          o.z0 ?? -60,
          0,
          z,
          z - h,
        );
      else
        Z.topQuad(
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
          o.z0 ?? -60,
          0,
          0,
        );
    }
  }
  Z.Gfx = Gfx;
})();
