import type { Gl, Tex } from './gl.ts';
import atlas from '../assets/atlas.json';
import ui from '../assets/ui.png?inline';
import stage1 from '../assets/stage1.png?inline';
import faces from '../assets/faces.png?inline';
import fx from '../assets/fx.png?inline';
import newton from '../assets/newton.png?inline';
import anning from '../assets/anning.png?inline';
const SRC: Record<string, string> = { ui, stage1, faces, fx, newton, anning };
export type Frame = [number, number, number, number, number, number];
export interface CharAtlas { size: number[]; frames: Frame[]; anims: Record<string, { n: number; loop: boolean; t: number[]; f: number[] }>; alt: [number[], number[]][] }
export interface Meta { newton: CharAtlas; anning: CharAtlas; fx: { frames: Frame[]; anims: Record<string, [number, number]> }; stage1: { frames: Frame[]; names: Record<string, number> }; faces: { frames: Frame[]; names: Record<string, number> }; ui: { frames: Frame[]; names: Record<string, number> } }
const img = (n: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('图片加载失败：' + n)); i.src = SRC[n]; });

export class Assets {
  meta!: Meta; pic: Record<string, HTMLImageElement> = {}; tex: Record<string, Tex> = {}; private url: Record<string, string> = {};
  async load(gl: Gl, tick: (k: number) => void) {
    this.meta = atlas as unknown as Meta; tick(.15); let k = 0; const names = Object.keys(SRC);
    await Promise.all(names.map(async (n) => { this.pic[n] = await img(n); this.tex[n] = gl.texture(this.pic[n]); tick(.15 + .85 * ++k / names.length); }));
  }
  /** Second colours for mirror matches: exact palette entries are swapped, so nothing else changes. */
  alt(gl: Gl, id: 'newton' | 'anning'): Tex { return (this.tex[id + '2'] ??= gl.texture(this.recolor(this.pic[id], id))); }
  private recolor(src: HTMLImageElement, id: 'newton' | 'anning') {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = new Uint32Array(d.data.buffer), m = new Map(this.meta[id].alt.map(([a, b]) => [(255 << 24 | a[2] << 16 | a[1] << 8 | a[0]) >>> 0, (255 << 24 | b[2] << 16 | b[1] << 8 | b[0]) >>> 0]));
    for (let i = 0; i < p.length; i++) { const v = m.get(p[i]); if (v !== undefined) p[i] = v; } x.putImageData(d, 0, 0); return c;
  }
  uiUrl(name: string): string { const k = 'ui:' + name; if (this.url[k]) return this.url[k]; const f = this.meta.ui.frames[this.meta.ui.names[name]], c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d')!.drawImage(this.pic.ui, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return (this.url[k] = c.toDataURL()); }
  /** A picture as a data URL for the menus. */
  face(name: string, alt = false): string {
    const k = name + (alt ? '2' : ''); if (this.url[k]) return this.url[k]; const f = this.meta.faces.frames[this.meta.faces.names[name]], id = name.split('_')[0] as 'newton' | 'anning', s = alt ? this.recolor(this.pic.faces, id) : this.pic.faces, c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d')!.drawImage(s, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return (this.url[k] = c.toDataURL());
  }
}
