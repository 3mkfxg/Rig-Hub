// The 3D box on the item page: a small WebGL viewer with no outside library. Loaded only on item pages.
// Models are in millimetres with the front facing +z. A model has build(), and may have ink() with inkColor (lettering) and view (the first angle).

const norm = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Collects triangles. A material is { color: [r, g, b] from 0 to 1, metal: 0 to 1, rough: 0 to 1, grain: 0 to 1 }. */
export class Mesh {
  constructor() { this.v = []; this.i = []; this.n = 0; this.box = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]; }
  point(p, n, m, uv = [-1, -1]) {
    this.v.push(...p, ...n, ...m.color, m.metal, m.rough, m.grain || 0, ...uv);
    for (let k = 0; k < 3; k++) { this.box[0][k] = Math.min(this.box[0][k], p[k]); this.box[1][k] = Math.max(this.box[1][k], p[k]); }
    return this.n++;
  }
  /** A grid of points: at(u, v) gives { p, n, uv }, with u and v from 0 to 1. */
  grid(nu, nv, m, at) {
    const start = this.n;
    for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const q = at(a / nu, b / nv); this.point(q.p, q.n, m, q.uv); }
    for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const q = start + b * (nu + 1) + a, r = q + nu + 1; this.i.push(q, q + 1, r, q + 1, r + 1, r); }
  }
  /** A flat shape filled from its middle. */
  fan(points, n, m) {
    const mid = points.reduce((s, p) => s.map((v, k) => v + p[k] / points.length), [0, 0, 0]), c = this.point(mid, n, m), first = this.n;
    for (const p of points) this.point(p, n, m);
    points.forEach((_, k) => this.i.push(c, first + k, first + (k + 1) % points.length));
  }
}

/** Points around a rectangle with rounded corners, each with the direction it faces. */
export function outline(x0, x1, y0, y1, r, steps = 10) {
  const out = [];
  [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]].forEach(([cx, cy, q], side, all) => {
    for (let s = 0; s <= steps; s++) { const a = (q + s / steps) * Math.PI / 2, c = Math.cos(a), d = Math.sin(a); out.push({ x: cx + r * c, y: cy + r * d, nx: c, ny: d }); }
    const next = all[(side + 1) % 4], a = (q + 1) * Math.PI / 2, c = Math.cos(a), d = Math.sin(a); // points along the straight side, so it can be bent
    for (let s = 1; s < 24; s++) { const t = s / 24; out.push({ x: (cx + (next[0] - cx) * t) + r * c, y: (cy + (next[1] - cy) * t) + r * d, nx: c, ny: d }); }
  });
  return out;
}
/** Distance to the edge of a rounded rectangle, positive inside. */
export function inside(x, y, x0, x1, y0, y1, r) {
  const qx = Math.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, qy = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r;
  return r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0);
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The direction a surface faces, where f(x, y) is its height. */
export function slope(f, x, y, e = 0.03) { return norm([(f(x - e, y) - f(x + e, y)) / (2 * e), (f(x, y - e) - f(x, y + e)) / (2 * e), 1]); }

// A bank card is the same size everywhere (ISO 7810: 85.60 x 53.98 x 0.76 mm), so it shows how big an item really is.
function bankCard(y, z) {
  const m = new Mesh(), green = { color: [0.18, 0.4, 0.2], metal: 0, rough: 0.45 }, gold = { color: [0.85, 0.7, 0.36], metal: 0.8, rough: 0.35 }, pale = { color: [0.81, 0.88, 0.62], metal: 0, rough: 0.5 };
  const w = 85.6 / 2, h = 53.98 / 2, o = outline(-w, w, y - h, y + h, 3.18), flat = (points, at, up, c) => m.fan(points.map(p => [p.x, p.y, at]), [0, 0, up], c);
  flat(o, z + 0.76, 1, green); flat(o, z, -1, green);
  m.grid(o.length, 1, green, (u, v) => { const p = o[Math.round(u * o.length) % o.length]; return { p: [p.x, p.y, z + v * 0.76], n: [p.nx, p.ny, 0] }; });
  flat(outline(-w + 9, -w + 21, y - 2, y + 7, 1.5), z + 0.79, 1, gold);
  for (let k = 0; k < 4; k++) flat(outline(-w + 9 + k * 17, -w + 22 + k * 17, y - 12, y - 10, 0.9), z + 0.79, 1, pale);
  return m;
}

// ---------------------------------------------------------------- drawing
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec3 m; layout(location=4) in vec2 t;
uniform mat3 R; uniform vec3 mid; uniform vec4 cam; out vec3 N, C, M, P, V; out vec2 T;
void main() { vec3 q = R * (p - mid); q.z -= cam.x; N = R * n; C = c; M = m; P = p; V = q; T = t;
  gl_Position = vec4(q.x * cam.y, q.y * cam.z, (-q.z * cam.x - cam.x * cam.x + cam.w * cam.w) / cam.w, -q.z); }`;
const FS = `#version 300 es
precision highp float; in vec3 N, C, M, P, V; in vec2 T; uniform sampler2D ink; uniform vec3 inkColor; out vec4 o;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float lamp(vec3 d, vec3 at, float size, float blur) { return smoothstep(cos(size + blur), cos(max(size - blur, 0.)), dot(d, normalize(at))); }
// a photo studio: pale walls, a big light above, one on each side, darker below
float room(vec3 d, float blur) { float b = mix(.58, .84, smoothstep(-.9, .9, d.y));
  return b + .26 * lamp(d, vec3(-.35, .9, .75), .45, blur) + .4 * lamp(d, vec3(1., .15, .5), .3, blur) + .2 * lamp(d, vec3(-1., -.1, .6), .3, blur) + .1 * lamp(d, vec3(0., 0., 1.), .9, blur + .4); }
void main() {
  vec3 n = normalize(N), v = normalize(-V);
  float px = length(fwidth(P)), g = (hash(floor(P * 7.)) - .5) * M.z * clamp(.2 / max(px, .001), 0., 1.);
  float rough = M.y, up = dot(n, normalize(vec3(-.3, .75, .65))) * .5 + .5;
  vec3 base = C; float a = T.x < 0. ? 0. : texture(ink, T).a; base = mix(base, inkColor, a); float metal = M.x * (1. - a);
  float shine = room(reflect(-v, n), .15 + rough * .9), edge = pow(1. - max(dot(n, v), 0.), 5.);
  vec3 plain = base * (.35 + .75 * up) + (.035 + .3 * edge * (1. - rough)) * shine;
  vec3 steel = base * (.24 * up + .74 * shine) * (1. + g);
  if (M.x < -.5) { o = vec4(C * (.94 + .06 * shine), 1.); return; } // screens and lamps give their own light
  o = vec4(mix(plain * (1. + g * .5), steel, metal), 1.); }`;

const ANGLE = { yaw: -0.45, pitch: -0.6, zoom: 1 }, FIELD = 0.36;

/** Fills `box` (the .spin element) with the model and returns false when the browser cannot show 3D. */
export function show(box, model) {
  const canvas = box.querySelector('canvas'), gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return false;
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog) || 'The 3D view could not start'); return false; }
  gl.useProgram(prog); gl.enable(gl.DEPTH_TEST);
  const U = k => gl.getUniformLocation(prog, k), uR = U('R'), uMid = U('mid'), uCam = U('cam');

  const load = mesh => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.i), gl.STATIC_DRAW);
    [3, 3, 3, 3, 2].reduce((at, size, k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, size, gl.FLOAT, false, 56, at * 4); return at + size; }, 0);
    return { vao, count: mesh.i.length, box: mesh.box };
  };
  const start = { ...ANGLE, ...model.view }, item = load(model.build()), [low, high] = item.box, card = load(bankCard(low[1] - 8 - 53.98 / 2, low[2]));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, model.ink?.() || new ImageData(1, 1));
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
  const fine = gl.getExtension('EXT_texture_filter_anisotropic'); if (fine) gl.texParameteri(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.uniform3fv(U('inkColor'), model.inkColor || [0, 0, 0]);

  const now = { ...start }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let withCard = false, waiting = false, intro = calm ? 0 : performance.now();
  const draw = () => { if (!waiting) { waiting = true; requestAnimationFrame(paint); } };
  function paint(t) {
    waiting = false; if (!canvas.isConnected) return gl.getExtension('WEBGL_lose_context')?.loseContext(); // the page has moved on, so free the graphics memory
    const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio); if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    let yaw = now.yaw; if (intro) { const s = Math.min(1, Math.max(0, (t - intro) / 1400)); yaw += 1.5 * (1 - s) ** 3; if (s < 1) draw(); else intro = 0; }
    const lo = low.map((v, k) => withCard ? Math.min(v, card.box[0][k]) : v), hi = high.map((v, k) => withCard ? Math.max(v, card.box[1][k]) : v);
    const mid = lo.map((v, k) => (v + hi[k]) / 2), radius = Math.hypot(...hi.map((v, k) => v - lo[k])) / 2, f = 1 / Math.tan(FIELD / 2), aspect = w / h;
    const far = radius / Math.sin(FIELD / 2) / Math.min(1, aspect) / now.zoom * 0.94;
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(now.pitch), Math.sin(now.pitch)];
    // turn around the item's own upright side first, then tip it towards or away from the viewer
    gl.uniformMatrix3fv(uR, false, [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
    gl.uniform3fv(uMid, mid); gl.uniform4f(uCam, far, f / aspect, f, radius * 1.1);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const part of withCard ? [item, card] : [item]) { gl.bindVertexArray(part.vao); gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_INT, 0); }
  }
  const turn = (x, y) => { intro = 0; now.yaw += x; now.pitch = Math.max(-1.57, Math.min(1.57, now.pitch + y)); draw(); };
  const zoom = by => { intro = 0; now.zoom = Math.max(0.6, Math.min(4, now.zoom * by)); draw(); };

  const fingers = new Map(); const apart = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', e => { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const was = fingers.get(e.pointerId); if (!was) return;
    const before = fingers.size === 2 ? apart() : 0; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before) zoom(apart() / before); else if (fingers.size === 1) turn((e.clientX - was.x) * 0.011, (e.clientY - was.y) * 0.011);
  });
  for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, e => fingers.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.01)); } }, { passive: false }); // a plain wheel still scrolls the page
  canvas.addEventListener('keydown', e => {
    const move = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (move) turn(...move); else if (e.key === '+' || e.key === '=') zoom(1.2); else if (e.key === '-') zoom(1 / 1.2); else return;
    e.preventDefault();
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-spin]'); if (!b) return;
    if (b.dataset.spin === 'in') zoom(1.25); else if (b.dataset.spin === 'out') zoom(0.8);
    else if (b.dataset.spin === 'back') turn(Math.PI, 0);
    else if (b.dataset.spin === 'card') { withCard = !withCard; b.setAttribute('aria-pressed', withCard); intro = 0; draw(); }
    else { Object.assign(now, start); intro = 0; draw(); }
  });
  new ResizeObserver(draw).observe(canvas); draw();
  return true;
}
