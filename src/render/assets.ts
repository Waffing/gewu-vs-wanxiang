import type { Gl, Tex } from './gl.ts';
import atlas from '../assets/atlas.json';
import ui from '../assets/ui.png?inline';
import stage1 from '../assets/stage1.png?inline';
import stage2 from '../assets/stage2.png?inline';
import stage3 from '../assets/stage3.png?inline';
import stage4 from '../assets/stage4.png?inline';
import stage5 from '../assets/stage5.png?inline';
import faces from '../assets/faces.png?inline';
import fx from '../assets/fx.png?inline';
const SRC: Record<string, string> = { ui, stage1, stage2, stage3, stage4, stage5, faces, fx };
export type Frame = [number, number, number, number, number, number];
interface Sheet { frames: Frame[]; names: Record<string, number> }
type Alts = Record<'newton' | 'anning' | 'faraday' | 'mozi' | 'galileo' | 'zhangheng' | 'davinci' | 'archimedes' | 'franklin' | 'alhazen' | 'lovelace' | 'mendeleev', { alt: [number[], number[]][] }>;
export interface Meta extends Alts { fx: { frames: Frame[]; anims: Record<string, [number, number]> }; stage1: Sheet; stage2: Sheet; stage3: Sheet; stage4: Sheet; stage5: Sheet; faces: Sheet; ui: Sheet }
const img = (n: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('图片加载失败：' + n)); i.src = SRC[n]; });

export class Assets {
  meta!: Meta; pic: Record<string, HTMLImageElement> = {}; tex: Record<string, Tex> = {}; private url: Record<string, string> = {};
  async load(gl: Gl, tick: (k: number) => void) {
    this.meta = atlas as unknown as Meta; tick(.15); let k = 0; const names = Object.keys(SRC);
    await Promise.all(names.map(async (n) => { this.pic[n] = await img(n); this.tex[n] = gl.texture(this.pic[n]); tick(.15 + .85 * ++k / names.length); }));
  }
  /** Second colours for mirror matches: exact palette entries are swapped, so nothing else changes. */
  private recolor(src: HTMLImageElement, id: keyof Alts) {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = new Uint32Array(d.data.buffer), m = new Map(this.meta[id].alt.map(([a, b]) => [(255 << 24 | a[2] << 16 | a[1] << 8 | a[0]) >>> 0, (255 << 24 | b[2] << 16 | b[1] << 8 | b[0]) >>> 0]));
    for (let i = 0; i < p.length; i++) { const v = m.get(p[i]); if (v !== undefined) p[i] = v; } x.putImageData(d, 0, 0); return c;
  }
  uiUrl(name: string): string { const k = 'ui:' + name; if (this.url[k]) return this.url[k]; const f = this.meta.ui.frames[this.meta.ui.names[name]], c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d')!.drawImage(this.pic.ui, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return (this.url[k] = c.toDataURL()); }
  /** A picture as a data URL for the menus. */
  face(name: string, alt = false): string {
    const k = name + (alt ? '2' : ''); if (this.url[k]) return this.url[k]; const f = this.meta.faces.frames[this.meta.faces.names[name]], id = name.split('_')[0] as keyof Alts, s = alt ? this.recolor(this.pic.faces, id) : this.pic.faces, c = document.createElement('canvas'); c.width = f[2]; c.height = f[3]; c.getContext('2d')!.drawImage(s, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return (this.url[k] = c.toDataURL());
  }
}
