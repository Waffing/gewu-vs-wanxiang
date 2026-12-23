/** Renders each fighter's bust from the live model: node art/bust.mjs out-dir. portrait.py paints the face on top. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { MODELS } from '../src/render/body/chars.ts';
import { Raster } from '../src/render/body/raster.ts';
import { BASE, NC, Soft, joints, put } from '../src/render/body/rig.ts';
const W = 200, H = 150, K = 4.1, out = process.argv[2]; mkdirSync(out, { recursive: true });
const POSE = {
  newton: { hy: 43.5, lean: 10, yaw: 46, nh: [21, -3, 14], w: 64, fh: [-14, 2, -9], nf: [15, 0, 6], ff: [-19, 0, -6], fe: [-1, -.3, -.6] },
  anning: { hy: 41, lean: 8, yaw: 44, nh: [24, -5, 13], fh: [8, -15, 4], w: 62, pull: -16, nf: [14, 0, 6], ff: [-17, 0, -6], fe: [.2, -1, -.3], ne: [-1, -.6, .5] },
  faraday: { hy: 42, lean: 10, yaw: 46, nh: [23, 1, 14], fh: [-12, -4, -9], w: 62, nf: [15, 0, 6], ff: [-18, 0, -6], ne: [-.5, -1, .4] },
  galileo: { hy: 43.5, lean: 6, yaw: 46, nh: [24, 4, 14], w: 58, fh: [-14, 0, -9], nf: [14, 0, 6], ff: [-17, 0, -6], fe: [-1, -.4, -.6] },
  zhangheng: { hy: 42, lean: 6, yaw: 44, nh: [25, 4, 14], w: 62, fh: [-13, -6, -9], nf: [14, 0, 6], ff: [-17, 0, -6], ne: [-.8, -.6, .6] },
  davinci: { hy: 44, lean: 8, yaw: 46, nh: [23, 0, 14], w: 66, fh: [-14, 2, -10], pull: 44, nf: [14, 0, 6], ff: [-17, 0, -6], fe: [-1, -.3, -.6] },
  archimedes: { hy: 42, lean: 6, yaw: 44, nh: [22, -6, 14], fh: [10, -14, 2], w: 66, pull: -20, nf: [14, 0, 6], ff: [-17, 0, -6], fe: [.2, -1, -.3], ne: [-1, -.6, .5] },
  franklin: { hy: 42.5, lean: 6, yaw: 46, nh: [24, 2, 14], w: 64, fh: [-13, 0, -9], nf: [14, 0, 6], ff: [-17, 0, -6], ne: [-.8, -.6, .6] },
  alhazen: { hy: 43, lean: 6, yaw: 44, nh: [24, 0, 14], w: 66, fh: [-13, -4, -9], nf: [14, 0, 6], ff: [-17, 0, -6], ne: [-.8, -.6, .6] },
  lovelace: { hy: 42, lean: 6, yaw: 46, nh: [23, -2, 14], fh: [8, -14, 4], w: 64, nf: [13, 0, 6], ff: [-16, 0, -6], fe: [.2, -1, -.3], ne: [-1, -.6, .5] },
  mendeleev: { hy: 43.5, lean: 8, yaw: 46, nh: [23, 2, 14], w: 62, fh: [-13, -2, -9], nf: [14, 0, 6], ff: [-17, 0, -6], ne: [-.8, -.6, .6] },
  mozi: { hy: 43, lean: 4, yaw: 44, nh: [22, 1, 14], fh: [-10, -10, -8], w: 72, nf: [13, 0, 6], ff: [-16, 0, -6], ne: [-.8, -.6, .6] },
};
/** Locks that would hang across the painted eyes. */
const SKIP = { anning: [1], mozi: [1], galileo: [1], zhangheng: [1], davinci: [1], franklin: [1] };
/** The same volumes, k times as large. */
class Big extends Raster {
  constructor(k, ox, oy) { super(W, H, ox, oy); this.k = k; this.Q = new Float32Array(3e3); }
  s(p) { return [p[0] * this.k, p[1] * this.k, p[2] * this.k]; }
  cap(a, b, ra, rb, m, sq) { super.cap(this.s(a), this.s(b), ra * this.k, rb * this.k, m, sq); }
  ell(c, rx, ry, rz, m, rot) { super.ell(this.s(c), rx * this.k, ry * this.k, rz * this.k, m, rot); }
  box(c, u, hu, hv, hw, m) { this.raw = true; super.box(this.s(c), u, hu * this.k, hv * this.k, hw * this.k, m); this.raw = false; }
  tri(P, N, a, b, c, m, back) { if (this.raw) return super.tri(P, N, a, b, c, m, back); for (const i of [a, b, c]) for (let d = 0; d < 3; d++) this.Q[i * 3 + d] = P[i * 3 + d] * this.k; super.tri(this.Q, N, a, b, c, m, back); }
}
const info = {};
for (const [id, pose] of Object.entries(POSE)) for (const [mood, wind] of [['cut', 8], ['sel', 2]]) {
  const M = MODELS[id], p = put(put(new Float64Array(NC), BASE), pose), J = joints(p, M.dim), S = new Soft(M.rings, M.strands.filter((_, i) => !(SKIP[id] ?? []).includes(i))); for (let i = 0; i < 90; i++) S.step(J, 0, 0, -wind * .5, 0);
  const c = new Big(K, 84 - J.hd[0] * K, 66 + J.hd[1] * K); M.draw(c, J, p, S); c.shade(M.pal, M.flat | 4, 1, K); writeFileSync(`${out}/${id}_${mood}.raw`, c.bytes);
  info[id] = { hd: J.hd, a: J.rot - J.ha, ox: c.ox, oy: c.oy, k: K, skin: M.pal[2 * 4], swap: [...M.pal].flatMap((v, i) => v !== M.alt[i] ? [[v, M.alt[i]]] : []) };
}
writeFileSync(`${out}/info.json`, JSON.stringify(info));
