import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = path => fileURLToPath(new URL(path, import.meta.url));
const root = page('./index.html');
const playground = page('./playground/index.html');

export default defineConfig({
  plugins: [{
    name: 'playground-homepage',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        if (context.filename !== root) return html;
        return readFileSync(playground, 'utf8').replace('src="./main.js"', 'src="./playground/main.js"');
      },
    },
  }],
  build: {
    rollupOptions: { input: { index: root, playground } },
    license: { fileName: 'third-party-notices.txt' },
  },
});
