/** Software rasteriser for the fighters: posed volumes in, pixels with hard tones and black lines out. One unit is one pixel at k = 1. */
export type V = [number, number, number];
export type Tone = [number, number, number];
export type Pal = Tone[][];                                   // material -> dark, mid, light
/** What a figure is drawn with. Models only know this. */
export interface Pen {
  k: number;
  cap(a: V, b: V, ra: number, rb: number, m: number, sq?: number): void;
  ell(c: V, rx: number, ry: number, rz: number, m: number, rot?: number): void;
  box(c: V, u: V, hu: number, hv: number, hw: number, m: number): void;
  tri(P: Float32Array, N: Float32Array, a: number, b: number, c: number, m: number, back: number): void;
  /** Everything until the next grp() is scaled about c. */ grp(c?: V, s?: number): void;
}
const FAR = -9999;
/** Shiny surfaces: h hair, m metal, k silk, g glass get a glint; everything else (c) stays matt. */
export const KIND = 'chmkg', MATS = 20;
/** Light from the upper left, a little in front. */
export const LIGHT: V = [-.46, .72, .52];
const rgba = (c: Tone, k = 1) => (255 << 24 | Math.floor(c[2] * k) << 16 | Math.floor(c[1] * k) << 8 | Math.floor(c[0] * k)) >>> 0, INK = rgba([14, 10, 22]);
/** Five colours for a material: shade, body, light, line, glint. Shades are pulled down and enriched so that a small figure reads from afar. */
export function pack(p: Pal): Uint32Array {
  const o = new Uint32Array(MATS * 5), cl = (v: number) => Math.max(0, Math.min(255, v)), sat = (c: Tone, s: number, k: number): Tone => { const l = c[0] * .3 + c[1] * .59 + c[2] * .11; return c.map((v) => cl((l + (v - l) * s) * k)) as Tone; };
  p.forEach((t, i) => { const d = sat(t[0], 1.22, .8); [d, sat(t[1], 1.12, 1), sat(t[2], 1.06, 1.02), sat(d, 1.05, .4), t[2].map((v) => v + (255 - v) * .72) as Tone].forEach((c, q) => { o[i * 5 + q] = rgba(c); }); }); return o;
}

export class Raster implements Pen {
  w: number; h: number; ox: number; oy: number; z: Float32Array; nx: Float32Array; ny: Float32Array; nz: Float32Array; m: Uint8Array; px: Uint32Array; bytes: Uint8Array; mat = new Uint8Array(MATS);
  x0 = 0; x1 = 0; y0 = 0; y1 = 0; private px0 = 0; private px1 = 0; private py0 = 0; private py1 = 0; private gc: V = [0, 0, 0]; private gs = 1;
  /** Units to pixels: the build of the figure. */ k = 1;
  constructor(w = 300, h = 230, ox = 130, oy = 196) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; const n = w * h; this.z = new Float32Array(n).fill(FAR); this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.nz = new Float32Array(n); this.m = new Uint8Array(n); this.px = new Uint32Array(n); this.bytes = new Uint8Array(this.px.buffer); this.x1 = w; this.y1 = h; this.clear(); }
  clear() { const { w } = this; for (let y = this.y0; y < this.y1; y++) { const i = y * w; this.z.fill(FAR, i + this.x0, i + this.x1); this.px.fill(0, i + this.x0, i + this.x1); } this.x0 = this.w; this.y0 = this.h; this.x1 = this.y1 = 0; this.gs = 1; }
  kinds(s: string) { for (let i = 0; i < MATS; i++) this.mat[i] = Math.max(0, KIND.indexOf(s[i] ?? 'c')); }
  grp(c?: V, s = 1) { this.gs = c ? s : 1; if (c) this.gc = c; }
  private to(p: V): V { const g = this.gs, c = this.gc, k = this.k; return g === 1 ? [p[0] * k, p[1] * k, p[2] * k] : [(c[0] + (p[0] - c[0]) * g) * k, (c[1] + (p[1] - c[1]) * g) * k, (c[2] + (p[2] - c[2]) * g) * k]; }
  private win(ax: number, bx: number, ay: number, by: number) {
    const x0 = Math.max(1, Math.floor(ax + this.ox)), x1 = Math.min(this.w - 1, Math.ceil(bx + this.ox) + 1), y0 = Math.max(1, Math.floor(this.oy - by)), y1 = Math.min(this.h - 1, Math.ceil(this.oy - ay) + 1); if (x0 >= x1 || y0 >= y1) return false;
    this.px0 = x0; this.px1 = x1; this.py0 = y0; this.py1 = y1; if (x0 < this.x0) this.x0 = x0; if (x1 > this.x1) this.x1 = x1; if (y0 < this.y0) this.y0 = y0; if (y1 > this.y1) this.y1 = y1; return true;
  }
  /** Tapered capsule; sq flattens it in depth. */
  cap(A: V, B: V, ra: number, rb: number, m: number, sq = 1) {
    const K = this.k * this.gs; A = this.to(A); B = this.to(B); ra *= K; rb *= K; const r = Math.max(ra, rb) + .5, ax = A[0], ay = A[1], az = A[2], bx = B[0], by = B[1], dx = bx - ax, dy = by - ay, dz = B[2] - az; if (!this.win(Math.min(ax, bx) - r, Math.max(ax, bx) + r, Math.min(ay, by) - r, Math.max(ay, by) + r)) return;
    const L2 = dx * dx + dy * dy, L = Math.sqrt(L2 + dz * dz), flat = L2 < .04, inv = flat ? 0 : 1 / L2, kz = flat ? 0 : dz / (Math.sqrt(L2) * L), dr = rb - ra, { z, w } = this, x1 = this.px1, y1 = this.py1, r2 = r * r, top = Math.max(az, B[2]) + Math.max(ra, rb) * sq, { nx, ny, nz } = this;
    for (let j = this.py0; j < y1; j++) {
      // only the stretch of the row that the shape can reach
      const Y = this.oy - j - .5 - ay; let u0 = 0, u1 = 1; if (dy > .01 || dy < -.01) { const a = (Y - r) / dy, b = (Y + r) / dy; u0 = Math.max(0, Math.min(1, Math.min(a, b))); u1 = Math.max(0, Math.min(1, Math.max(a, b))); } const xa = dx * u0, xb = dx * u1, i0 = Math.max(this.px0, Math.floor((xa < xb ? xa : xb) - r + ax + this.ox)), i1 = Math.min(x1, Math.ceil((xa > xb ? xa : xb) + r + ax + this.ox) + 1);
      for (let i = i0, q = j * w + i; i < i1; i++, q++) {
        if (z[q] >= top) continue; const X = i + .5 - this.ox - ax, t0 = flat ? (dz > 0 ? 1 : 0) : (X * dx + Y * dy) * inv, c0 = t0 < 0 ? 0 : t0 > 1 ? 1 : t0; let ex = X - dx * c0, ey = Y - dy * c0; const d2 = ex * ex + ey * ey; if (d2 > r2) continue;
        let R = ra + dr * c0, t = c0, h2 = R * R - d2; if (kz !== 0) { const p2 = X * X + Y * Y - t0 * t0 * L2, qq = R * R - p2; if (qq > 0) { let t1 = t0 + kz * Math.sqrt(qq); t1 = t1 < 0 ? 0 : t1 > 1 ? 1 : t1; const fx = X - dx * t1, fy = Y - dy * t1, R1 = ra + dr * t1, g2 = R1 * R1 - fx * fx - fy * fy; if (g2 > 0) { t = t1; ex = fx; ey = fy; R = R1; h2 = g2; } } } if (h2 <= 0) continue;
        const h = Math.sqrt(h2), zz = az + dz * t + h * sq; if (zz <= z[q]) continue; const k = 1 / R; z[q] = zz; nx[q] = ex * k; ny[q] = ey * k; nz[q] = h * k; this.m[q] = m;
      }
    }
  }
  /** Ellipsoid turned in the picture plane. */
  ell(c: V, rx: number, ry: number, rz: number, m: number, rot = 0) {
    const K = this.k * this.gs, { nx, ny, nz } = this; c = this.to(c); rx *= K; ry *= K; rz *= K; const R = Math.max(rx, ry) + 1; if (!this.win(c[0] - R, c[0] + R, c[1] - R, c[1] + R)) return; const co = Math.cos(rot), si = Math.sin(rot), ix = 1 / (rx * rx), iy = 1 / (ry * ry), iz = 1 / (rz * rz), top = c[2] + rz, { z, w } = this;
    for (let j = this.py0; j < this.py1; j++) { const Y = this.oy - j - .5 - c[1]; for (let i = this.px0, q = j * w + i; i < this.px1; i++, q++) { if (z[q] >= top) continue; const X = i + .5 - this.ox - c[0], u = X * co + Y * si, v = Y * co - X * si, k = 1 - u * u * ix - v * v * iy; if (k <= 0) continue; const h = Math.sqrt(k) * rz, zz = c[2] + h; if (zz <= z[q]) continue; const nu = u * ix, nv = v * iy, c3 = h * iz, a = nu * co - nv * si, b = nu * si + nv * co, l = 1 / Math.sqrt(a * a + b * b + c3 * c3); z[q] = zz; nx[q] = a * l; ny[q] = b * l; nz[q] = c3 * l; this.m[q] = m; } }
  }
  /** Smooth triangle from vertex arrays (three numbers each). back is the material of the reverse side. */
  tri(P: Float32Array, N: Float32Array, a: number, b: number, c: number, m: number, back: number) {
    a *= 3; b *= 3; c *= 3; const g = this.gs, k = this.k * g, o = this.gc, h = this.k * (1 - g), hx = o[0] * h, hy = o[1] * h, hz = o[2] * h, ax = P[a] * k + hx, ay = P[a + 1] * k + hy, az = P[a + 2] * k + hz, bx = P[b] * k + hx, by = P[b + 1] * k + hy, bz = P[b + 2] * k + hz, cx = P[c] * k + hx, cy = P[c + 1] * k + hy, cz = P[c + 2] * k + hz, d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-4) return;
    if (!this.win(Math.min(ax, bx, cx) - .5, Math.max(ax, bx, cx) + .5, Math.min(ay, by, cy) - .5, Math.max(ay, by, cy) + .5)) return; const id = 1 / d, e0 = (by - cy) * id, e1 = (cx - bx) * id, e2 = (cy - ay) * id, e3 = (ax - cx) * id, top = Math.max(az, bz, cz) + 1, { z, nx, ny, nz, w } = this;
    for (let j = this.py0; j < this.py1; j++) { const Y = this.oy - j - .5 - cy, f0 = e1 * Y, f1 = e3 * Y; for (let i = this.px0, q = j * w + i; i < this.px1; i++, q++) { if (z[q] >= top) continue; const X = i + .5 - this.ox - cx, u = e0 * X + f0, v = e2 * X + f1, t = 1 - u - v; if (u < -.02 || v < -.02 || t < -.02) continue; const zz = u * az + v * bz + t * cz; if (zz <= z[q]) continue;
      const n0 = u * N[a] + v * N[b] + t * N[c], n1 = u * N[a + 1] + v * N[b + 1] + t * N[c + 1], n2 = u * N[a + 2] + v * N[b + 2] + t * N[c + 2], l = (n2 < 0 ? -1 : 1) / Math.max(1e-4, Math.sqrt(n0 * n0 + n1 * n1 + n2 * n2)); z[q] = zz; nx[q] = n0 * l; ny[q] = n1 * l; nz[q] = n2 * l; this.m[q] = n2 < 0 ? back : m; } }
  }
  private bp = new Float32Array(12); private bn = new Float32Array(12);
  /** Block with sharp edges. u and v are unit directions in the picture plane, the third side points at the viewer. */
  box(c: V, u: V, hu: number, hv: number, hw: number, m: number) {
    const l = Math.hypot(u[0], u[1]) || 1, ux = u[0] / l, uy = u[1] / l, A: V[] = [[ux * hu * l, uy * hu * l, u[2] * hu], [-uy * hv, ux * hv, -.18 * hv], [.16 * hw, .2 * hw, hw]], P = this.bp, N = this.bn;
    for (let k = 0; k < 3; k++) for (const g of [1, -1]) { const n = A[k], z = n[2] * g; if (z <= 0 && k < 2 && !(n[0] * g * .16 + n[1] * g * .2 < 0)) continue; if (k === 2 && g < 0) continue; const L = Math.hypot(...n), a = A[(k + 1) % 3], b = A[(k + 2) % 3]; for (let q = 0; q < 4; q++) { const s = q === 1 || q === 2 ? 1 : -1, t = q > 1 ? 1 : -1; for (let d = 0; d < 3; d++) { P[q * 3 + d] = c[d] + n[d] * g + a[d] * s + b[d] * t; N[q * 3 + d] = n[d] * g / L; } } for (let q = 2; q < 12; q += 3) N[q] = Math.max(N[q], .25); this.tri(P, N, 0, 1, 2, m, m); this.tri(P, N, 0, 2, 3, m, m); }
  }
  /** Hard tones, one cast shadow, dark lines between the parts and a black outline. dir keeps the light at the left when the figure is mirrored. */
  shade(pal: Uint32Array, dir: 1 | -1 = 1) {
    const { w, z, px, m, mat, nx, ny, nz } = this, k = this.k, lx = LIGHT[0] * dir, [, LY, LZ] = LIGHT, S = [2.4, 5, 9, 14.5].map((t) => t * k), off = S.map((t) => Math.round(-LY * t) * w + Math.round(lx * t)), lim = S.map((t) => LZ * t + 1.9 * k), mx = S.map((t) => Math.round(lx * t)), my = S.map((t) => Math.round(-LY * t)), ed = 3 * k, dn = w + (dir > 0 ? 1 : -1);
    const x0 = Math.max(1, this.x0), x1 = Math.min(w - 1, this.x1), y0 = Math.max(1, this.y0), y1 = Math.min(this.h - 1, this.y1);
    for (let j = y0; j < y1; j++) for (let i = x0, q = j * w + i; i < x1; i++, q++) {
      const zz = z[q]; if (zz < -9000) continue; let tone = 0; const mt = m[q], kd = mat[mt], li = nx[q] * lx + ny[q] * LY + nz[q] * LZ; if (li > (mt === 2 ? .08 : .3)) { tone = li > (kd === 1 ? .74 : .78) ? 2 : 1; for (let s = 0; s < 4; s++) { const X = i + mx[s], Y = j + my[s]; if (X >= 0 && X < w && Y >= 0) { const d = z[q + off[s]] - zz; if (d > lim[s] && d < 30 * k) { tone = 0; break; } } } if (tone === 2 && kd > 0 && li > (kd === 1 ? .955 : .93)) tone = 4; }
      // lines: under every part that lies in front of another, and round everything
      const e = zz + ed; if (z[q - 1] > e || z[q + 1] > e || z[q - w] > e || z[q + w] > e) tone = 3; else if (tone === 1 && z[q + dn] > zz + ed * .45) tone = 0;
      px[q] = pal[mt * 5 + tone];
    }
    this.x0 = Math.max(0, this.x0 - 1); this.y0 = Math.max(0, this.y0 - 1); this.x1 = Math.min(w, this.x1 + 1); this.y1 = Math.min(this.h, this.y1 + 1);
    for (let j = Math.max(1, this.y0); j < Math.min(this.h - 1, this.y1); j++) for (let i = Math.max(1, this.x0), q = j * w + i; i < Math.min(w - 1, this.x1); i++, q++) if (z[q] < -9000 && (z[q - 1] > -9000 || z[q + 1] > -9000 || z[q - w] > -9000 || z[q + w] > -9000)) px[q] = INK;
  }
  grow(x0: number, y0: number, x1: number, y1: number) { this.x0 = Math.min(this.x0, x0); this.y0 = Math.min(this.y0, y0); this.x1 = Math.max(this.x1, x1); this.y1 = Math.max(this.y1, y1); }
}

const TR: Record<string, number[]> = { w: ([[255, 255, 255], [255, 255, 255], [178, 226, 255], [70, 150, 236]] as Tone[]).map((c) => rgba(c)), o: ([[255, 255, 255], [255, 250, 220], [255, 206, 104], [236, 120, 44]] as Tone[]).map((c) => rgba(c)) };
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
/** Crescent behind the weapon. seg holds base x,y, tip x,y and life (0..1) from oldest to newest. */
export function trail(r: Raster, seg: number[][], col: 'w' | 'o') {
  const n = seg.length - 1; if (n < 2) return; const { w, h, z, px } = r, C = TR[col];
  const one = (a: number[], b: number[], c: number[]) => {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-3) return; const x0 = Math.max(1, Math.floor(Math.min(a[0], b[0], c[0]) + r.ox)), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0]) + r.ox) + 1), y0 = Math.max(1, Math.floor(r.oy - Math.max(a[1], b[1], c[1]))), y1 = Math.min(h - 1, Math.ceil(r.oy - Math.min(a[1], b[1], c[1])) + 1); if (x0 >= x1 || y0 >= y1) return; r.grow(x0, y0, x1, y1);
    for (let j = y0; j < y1; j++) { const Y = r.oy - j - .5 - c[1]; for (let i = x0, q = j * w + i; i < x1; i++, q++) { if (z[q] > -9000) continue; const X = i + .5 - r.ox - c[0], u = ((b[1] - c[1]) * X + (c[0] - b[0]) * Y) / d, v = ((c[1] - a[1]) * X + (a[0] - c[0]) * Y) / d, t = 1 - u - v; if (u < -.02 || v < -.02 || t < -.02) continue;
      const age = Math.max(0, Math.min(1, u * a[3] + v * b[3] + t * c[3])), al = u * a[2] + v * b[2] + t * c[2], th = .08 + .78 * age ** 1.1, k = (al - 1 + th) / Math.max(th, .01); if (k <= 0 || age * 1.15 + .02 <= BY[(j & 3) * 4 + (i & 3)] * .55) continue; const s = k * .75 + age * .5; px[q] = C[s > .8 ? 0 : s > .5 ? 1 : s > .28 ? 2 : 3]; } }
  };
  for (let i = 0; i < n; i++) { const p = seg[i], q = seg[i + 1], a0 = [p[0], p[1], 0, p[4]], t0 = [p[2], p[3], 1, p[4]], a1 = [q[0], q[1], 0, q[4]], t1 = [q[2], q[3], 1, q[4]]; one(a0, t0, t1); one(a0, t1, a1); }
}
