import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { playgroundRelease } from './playground/release-site.js';

export default defineConfig({
  plugins: [playgroundRelease({ homepage: true })],
  build: {
    rollupOptions: {
      input: {
        gallery: fileURLToPath(new URL('./gallery/index.html', import.meta.url)),
        playground: fileURLToPath(new URL('./playground/index.html', import.meta.url)),
      },
    },
    license: { fileName: 'third-party-notices.txt' },
  },
});
