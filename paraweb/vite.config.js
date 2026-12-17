import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const page = path => fileURLToPath(new URL(path, import.meta.url));
export default defineConfig({
  build: {
    rollupOptions: {input: {index:page('./index.html'), playground:page('./playground/index.html')}},
    license: {fileName:'third-party-notices.txt'}
  },
});
