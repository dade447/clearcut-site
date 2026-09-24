/* ClearCut Web — topographic contour field (raw WebGL, no library).
   Draws survey-style contour lines from layered noise. The pointer raises a hill.
   Every 5th line is a thicker "index contour", as on a real survey map. */
(function () {
  'use strict';

  var VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

  var FRAG = [
    '#extension GL_OES_standard_derivatives : enable',
    'precision highp float;',
    'uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uLift;',
    'uniform vec3 uColor; uniform float uDensity; uniform float uAlpha; uniform float uSeed;',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);',
    '  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y); }',
    'float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
    '  for (int i = 0; i < 4; i++){ v += a * noise(p); p = m * p + vec2(3.1, 1.7); a *= 0.5; } return v; }',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes.y;',
    '  vec2 m = uMouse / uRes.y;',
    '  float t = uTime * 0.018;',
    '  vec2 q = uv * 1.35 + vec2(uSeed, uSeed * 0.37);',
    '  vec2 warp = vec2(sin(q.y * 1.7 + t * 3.0), cos(q.x * 1.3 - t * 2.0)) * 0.22;',
    '  float h = fbm(q + warp + vec2(t, t * 0.6));',
    '  float d = distance(uv, m);',
    '  h += uLift * 0.30 * exp(-d * d * 14.0);',
    '  float lv = h * uDensity;',
    '  float f = fract(lv);',
    '  float dist = min(f, 1.0 - f);',
    '  float w = fwidth(lv);',
    '  float idx = mod(floor(lv + 0.5), 5.0);',
    '  float isIndex = 1.0 - step(0.5, idx);',
    '  float thick = mix(0.75, 1.7, isIndex);',
    '  float line = 1.0 - smoothstep(w * thick * 0.5, w * thick * 0.5 + w, dist);',
    '  float a = line * mix(0.34, 0.85, isIndex);',
    '  a += line * uLift * 0.55 * exp(-d * d * 22.0);',
    '  vec2 s = gl_FragCoord.xy / uRes;',
    '  float fade = smoothstep(0.0, 0.28, s.y) * smoothstep(1.02, 0.7, s.y) * (0.45 + 0.55 * smoothstep(0.05, 0.75, s.x));',
    '  a *= fade * uAlpha;',
    '  gl_FragColor = vec4(uColor * a, a);',
    '}'
  ].join('\n');

  function hexToRgb(hex) {
    var n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  function Field(canvas, opts) {
    this.canvas = canvas;
    this.opts = opts || {};
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) { this.ok = false; return; }
    var ext = gl.getExtension('OES_standard_derivatives');
    if (!ext) { this.ok = false; return; }
    this.gl = gl;
    var prog = this.program(VERT, FRAG);
    if (!prog) { this.ok = false; return; }
    this.prog = prog;
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    ['uRes', 'uTime', 'uMouse', 'uLift', 'uColor', 'uDensity', 'uAlpha', 'uSeed'].forEach(function (n) { this.u[n] = gl.getUniformLocation(prog, n); }, this);
    var c = hexToRgb(opts.color || '#10B981');
    gl.uniform3f(this.u.uColor, c[0], c[1], c[2]);
    gl.uniform1f(this.u.uDensity, opts.density || 22);
    gl.uniform1f(this.u.uSeed, opts.seed || 0);
    this.alpha = 0; this.alphaTarget = 1;
    this.mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    this.lift = 0; this.liftTarget = 0;
    this.visible = true; this.running = false; this.t0 = performance.now();
    this.ok = true;
    this.resize();
  }

  Field.prototype.program = function (vs, fs) {
    var gl = this.gl;
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    var p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    return p;
  };

  Field.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, this.opts.maxDpr || 1.5) * (this.quality || 1);
    var r = this.canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.dpr = dpr; this.rect = r;
    this.gl.viewport(0, 0, w, h);
    this.gl.uniform2f(this.u.uRes, w, h);
  };

  Field.prototype.pointer = function (clientX, clientY, inside) {
    var r = this.canvas.getBoundingClientRect();
    this.mouse.tx = (clientX - r.left) * this.dpr;
    this.mouse.ty = (r.height - (clientY - r.top)) * this.dpr;
    if (this.mouse.x < -9000) { this.mouse.x = this.mouse.tx; this.mouse.y = this.mouse.ty; }
    this.liftTarget = inside ? 1 : 0;
  };

  Field.prototype.frame = function (now) {
    var gl = this.gl, m = this.mouse;
    m.x += (m.tx - m.x) * 0.08; m.y += (m.ty - m.y) * 0.08;
    this.lift += (this.liftTarget - this.lift) * 0.05;
    this.alpha += (this.alphaTarget - this.alpha) * 0.04;
    if (this.opts.wander && this.liftTarget === 0) {
      var t = now / 1000, w = this.canvas.width, h = this.canvas.height;
      m.tx = w * (0.62 + 0.18 * Math.sin(t * 0.21)); m.ty = h * (0.55 + 0.2 * Math.cos(t * 0.17));
      this.lift += (0.6 - this.lift) * 0.02;
    }
    gl.uniform1f(this.u.uTime, (now - this.t0) / 1000 + (this.opts.timeOffset || 0));
    gl.uniform2f(this.u.uMouse, m.x, m.y);
    gl.uniform1f(this.u.uLift, this.lift);
    gl.uniform1f(this.u.uAlpha, this.alpha);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  Field.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    var self = this, last = performance.now(), slow = 0, count = 0;
    (function loop(now) {
      if (!self.running) return;
      var dt = now - last; last = now;
      if (count < 90) { count++; if (dt > 28) slow++; if (count === 90 && slow > 45 && (self.quality || 1) > 0.5) { self.quality = (self.quality || 1) * 0.6; self.resize(); count = 0; slow = 0; } }
      self.frame(now);
      self.raf = requestAnimationFrame(loop);
    })(performance.now());
  };
  Field.prototype.stop = function () { this.running = false; cancelAnimationFrame(this.raf); };
  Field.prototype.still = function () { this.alpha = 1; this.alphaTarget = 1; this.lift = 0; this.frame(performance.now()); };

  window.CCContours = {
    mount: function (canvas, opts) {
      opts = opts || {};
      var f = new Field(canvas, opts);
      if (!f.ok) { canvas.classList.add('gl--off'); return null; }
      if (opts.still) { f.still(); window.addEventListener('resize', function () { f.resize(); f.still(); }); return f; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { f.inView = e.isIntersecting; if (e.isIntersecting && !document.hidden) f.start(); else f.stop(); });
      }, { rootMargin: '100px' });
      io.observe(canvas);
      document.addEventListener('visibilitychange', function () { if (document.hidden) f.stop(); else if (f.inView) f.start(); });
      var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { f.resize(); }, 120); });
      return f;
    }
  };
})();
