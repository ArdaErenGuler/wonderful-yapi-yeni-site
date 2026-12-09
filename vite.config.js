import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, basename } from 'node:path';

const root = import.meta.dirname;
const partialsDir = resolve(root, 'partials');

// Kök klasördeki her .html dosyası ayrı bir sayfa olarak derlenir.
const pages = Object.fromEntries(
  readdirSync(root).filter((f) => f.endsWith('.html')).map((f) => [basename(f, '.html'), resolve(root, f)]),
);

// Ortak parçalar: sayfalarda <!-- @header --> gibi işaretler partials/header.html ile değiştirilir.
// Menüde bulunulan sayfa, data-page="<sayfa adı>" eşleşmesiyle aria-current="page" alır.
function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const page = basename(ctx.filename, '.html');
        const inject = (src) => src.replace(/<!--\s*@([\w-]+)\s*-->/g, (_, name) =>
          inject(readFileSync(resolve(partialsDir, name + '.html'), 'utf8')));
        return inject(html).replaceAll(`data-page="${page}"`, `data-page="${page}" aria-current="page"`);
      },
    },
    configureServer(server) {
      server.watcher.add(partialsDir);
      server.watcher.on('change', (f) => {
        if (resolve(f).startsWith(partialsDir)) server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

// GitHub Pages alt klasörde yayınlar (/wonderful-yapi-yeni-site/); yerelde kök (/) kullanılır.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  appType: 'mpa',
  plugins: [htmlPartials()],
  build: { rollupOptions: { input: pages } },
});
