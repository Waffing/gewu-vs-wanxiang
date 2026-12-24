/** Small batched WebGL2 sprite renderer. Pixels stay sharp at any zoom. */
const VS = `#version 300 es
in vec2 p; in vec2 t; in vec4 c; in vec4 m; in vec4 r; uniform vec4 v; out vec2 uv; out vec4 col; out vec4 fx; flat out vec4 rc;
void main(){ uv=t; col=c; fx=m; rc=r; gl_Position=vec4(p.x*v.x+v.z, p.y*v.y+v.w, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; in vec4 col; in vec4 fx; flat in vec4 rc; uniform sampler2D s; uniform vec2 z; out vec4 o;
void main(){ vec2 w=max(fwidth(uv),vec2(1e-4)); vec2 k0=floor(uv+.5); vec2 q=clamp(k0+clamp((uv-k0)/w,-.5,.5),rc.xy,rc.zw);
 vec4 a=texture(s,q/z); if(a.a<.004) discard; vec3 k=a.a>0.?a.rgb/a.a:a.rgb; k=mix(k,fx.rgb,fx.a); o=vec4(k*col.rgb,1.)*(a.a*col.a); }`;
export interface Tex { t: WebGLTexture; w: number; h: number }
const MAX = 2400;

export class Gl {
  g: WebGL2RenderingContext; cv: HTMLCanvasElement; w = 1; h = 1; draws = 0; quads = 0; lost = false;
  private vb: WebGLBuffer; private d = new Float32Array(MAX * 4 * 16); private n = 0; private tex: Tex | null = null; private add = false; private uv4!: WebGLUniformLocation; private uz!: WebGLUniformLocation;
  v = [1, 1, 0, 0]; private pr!: WebGLProgram; private vao!: WebGLVertexArrayObject; white!: Tex; private store: [HTMLCanvasElement | HTMLImageElement | ImageBitmap, Tex][] = []; private live: Tex[] = [];
  constructor(cv: HTMLCanvasElement) {
    this.cv = cv;
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!g) throw new Error('这个浏览器不支持 WebGL2'); this.g = g; this.vb = g.createBuffer()!; this.init();
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    cv.addEventListener('webglcontextrestored', () => { this.vb = g.createBuffer()!; this.init(); for (const [src, t] of this.store) t.t = this.up(src); for (const t of this.live) t.t = this.blank(t.w, t.h); this.lost = false; });
  }
  private init() {
    const g = this.g, sh = (t: number, s: string) => { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x) ?? 'shader'); return x; };
    const p = (this.pr = g.createProgram()!); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); ['p', 't', 'c', 'm', 'r'].forEach((a, i) => g.bindAttribLocation(p, i, a)); g.linkProgram(p); g.useProgram(p);
    this.uv4 = g.getUniformLocation(p, 'v')!; this.uz = g.getUniformLocation(p, 'z')!; this.vao = g.createVertexArray()!; g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferData(g.ARRAY_BUFFER, this.d.byteLength, g.DYNAMIC_DRAW);
    [2, 2, 4, 4, 4].reduce((o, k, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, k, g.FLOAT, false, 64, o * 4); return o + k; }, 0);
    const ix = new Uint16Array(MAX * 6); for (let i = 0; i < MAX; i++) ix.set([0, 1, 2, 0, 2, 3].map((k) => k + i * 4), i * 6); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    g.enable(g.BLEND); g.disable(g.DEPTH_TEST); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.tex = null; this.n = 0; const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); if (this.white) this.white.t = this.up(c); else this.white = { t: this.up(c), w: 4, h: 4 };
  }
  private up(src: TexImageSource) {
    const g = this.g, t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); this.tex = null; return t;
  }
  /** Loading a texture unbinds the current one, so what is waiting has to be drawn first. */
  texture(src: HTMLCanvasElement | HTMLImageElement): Tex { this.flush(); const t = { t: this.up(src), w: src.width, h: src.height }; this.store.push([src, t]); return t; }
  private blank(w: number, h: number) { const g = this.g, t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w, h); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); this.tex = null; return t; }
  /** A picture that is redrawn while the game runs. */
  canvas(w: number, h: number): Tex { this.flush(); const t = { t: this.blank(w, h), w, h }; this.live.push(t); return t; }
  /** Copies the rectangle x0..x1, y0..y1 of a pixel buffer of width bw to (x0+dx, y0+dy). Alpha is 0 or 255 only. */
  put(t: Tex, px: Uint8Array, bw: number, x0: number, y0: number, x1: number, y1: number, dx = 0, dy = 0) { if (x1 <= x0 || y1 <= y0) return; if (this.tex === t) this.flush(); const g = this.g; g.bindTexture(g.TEXTURE_2D, t.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_ROW_LENGTH, bw); g.texSubImage2D(g.TEXTURE_2D, 0, x0 + dx, y0 + dy, x1 - x0, y1 - y0, g.RGBA, g.UNSIGNED_BYTE, px, (y0 * bw + x0) * 4); g.pixelStorei(g.UNPACK_ROW_LENGTH, 0); }
  drop(t: Tex) { if (this.tex === t) this.flush(); this.g.deleteTexture(t.t); this.live = this.live.filter((q) => q !== t); this.store = this.store.filter((q) => q[1] !== t); if (this.tex === t) this.tex = null; }
  /** Somebody else has bound a texture of their own. */
  forget() { this.tex = null; }
  begin(w: number, h: number) { const g = this.g; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.w = w; this.h = h; g.viewport(0, 0, w, h); g.clearColor(.08, .07, .13, 1); g.clear(g.COLOR_BUFFER_BIT); this.draws = this.quads = 0; }
  /** View: units per half screen and offset, with y up. */
  view(sx: number, sy: number, ox: number, oy: number) { this.flush(); this.v = [sx, sy, ox, oy]; }
  /** Draws a quad from texture rectangle (tx,ty,tw,th). (x,y) is the origin, (ox,oy) its place inside the picture. */
  quad(t: Tex, tx: number, ty: number, tw: number, th: number, x: number, y: number, ox: number, oy: number, o: { sx?: number; sy?: number; r?: number; a?: number; tint?: number[]; mix?: number[]; add?: boolean; k?: number } = {}) {
    const add = !!o.add; if (t !== this.tex || add !== this.add || this.n >= MAX) { this.flush(); this.tex = t; this.add = add; }
    const sx = o.sx ?? 1, sy = o.sy ?? 1, c = o.r ? Math.cos(o.r) : 1, s = o.r ? Math.sin(o.r) : 0, k = o.tint, m = o.mix, a = o.a ?? 1; let i = this.n++ * 64;
    for (let q = 0; q < 4; q++) { const u = q === 1 || q === 2 ? 1 : 0, v = q > 1 ? 1 : 0, px = (u * tw - ox) * sx, py = (oy - v * th) * sy, d = this.d; d[i++] = x + px * c - py * s; d[i++] = y + px * s + py * c + px * (o.k ?? 0); d[i++] = tx + u * tw; d[i++] = ty + v * th; d[i++] = k ? k[0] : 1; d[i++] = k ? k[1] : 1; d[i++] = k ? k[2] : 1; d[i++] = a; d[i++] = m ? m[0] : 0; d[i++] = m ? m[1] : 0; d[i++] = m ? m[2] : 0; d[i++] = m ? m[3] : 0; d[i++] = tx + .5; d[i++] = ty + .5; d[i++] = tx + tw - .5; d[i++] = ty + th - .5; }
  }
  /** A strip of a picture whose top and bottom edges have different widths: ground seen in perspective. */
  strip(t: Tex, tx: number, ty: number, tw: number, th: number, y1: number, x0: number, x1: number, y0: number, x2: number, x3: number, c: number[]) {
    if (t !== this.tex || this.add || this.n >= MAX) { this.flush(); this.tex = t; this.add = false; } let i = this.n++ * 64; for (const [x, y, u, v] of [[x0, y1, tx, ty], [x1, y1, tx + tw, ty], [x3, y0, tx + tw, ty + th], [x2, y0, tx, ty + th]]) { this.d.set([x, y, u, v, c[0], c[1], c[2], 1, 0, 0, 0, 0, tx + .5, ty + .5, tx + tw - .5, ty + th - .5], i); i += 16; }
  }
  rect(x: number, y: number, w: number, h: number, c: number[], a = 1, add = false) { this.quad(this.white, 1, 1, 2, 2, x, y, 0, 2, { sx: w / 2, sy: h / 2, tint: c, a, add }); }
  /** Free quad in world space, for slanted bands and beams. */
  poly(p: [number, number][], c: number[], a = 1) { if (this.white !== this.tex || this.add || this.n >= MAX) { this.flush(); this.tex = this.white; this.add = false; } let i = this.n++ * 64; for (const [x, y] of p) { this.d.set([x, y, 2, 2, c[0], c[1], c[2], a, 0, 0, 0, 0, 1, 1, 3, 3], i); i += 16; } }
  flush() {
    if (!this.n || !this.tex) { this.n = 0; return; } const g = this.g; g.useProgram(this.pr); g.bindVertexArray(this.vao); g.bindTexture(g.TEXTURE_2D, this.tex.t); g.uniform2f(this.uz, this.tex.w, this.tex.h); g.uniform4f(this.uv4, this.v[0], this.v[1], this.v[2], this.v[3]); g.blendFunc(g.ONE, this.add ? g.ONE : g.ONE_MINUS_SRC_ALPHA);
    g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferSubData(g.ARRAY_BUFFER, 0, this.d.subarray(0, this.n * 64)); g.drawElements(g.TRIANGLES, this.n * 6, g.UNSIGNED_SHORT, 0); this.draws++; this.quads += this.n; this.n = 0;
  }
}
