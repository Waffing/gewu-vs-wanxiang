import { defineConfig, type Plugin } from 'vite';
/** Puts script and style into index.html, so the game is one file that also opens by double click. */
const single = (): Plugin => ({ name: 'single-file', enforce: 'post', generateBundle(_o, b) {
  const h = b['index.html']; if (!h || h.type !== 'asset') return; let s = String(h.source);
  for (const [k, f] of Object.entries(b)) {
    if (f.type === 'chunk') { s = s.replace(/<script type="module"[^>]*><\/script>/, ''); s = s.replace('</body>', () => `<script type="module">${f.code.replace(/<\/script/g, '<\\/script')}</script>\n</body>`); delete b[k]; }
    else if (k.endsWith('.css')) { s = s.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${f.source}</style>`); delete b[k]; }
  } h.source = s;
} });
export default defineConfig({ base: './', plugins: [single()], build: { target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000, modulePreload: false, cssCodeSplit: false } });
