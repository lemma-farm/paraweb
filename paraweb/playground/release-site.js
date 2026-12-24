// Vite plugin shared by the standalone Pages playground and the Harvest viewer.
import { cp, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { playgroundVersion, publishedVersions } from './release.js';

function landingPage(base) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>ParaWeb playground</title>
<script>
  const requested = /^#scene=(v[1-9]\\d*)\\./.exec(location.hash)?.[1];
  const version = ${JSON.stringify(publishedVersions)}.includes(requested) ? requested : '${playgroundVersion}';
  location.replace('${base}' + version + '/' + location.search + location.hash);
</script></head><body><a href="${base}${playgroundVersion}/">Open ParaWeb ${playgroundVersion}</a></body></html>\n`;
}

export function playgroundRelease({ homepage = false } = {}) {
  let root, out;
  return {
    name: 'versioned-playground',
    configResolved(config) {
      root = config.root;
      out = resolve(root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url?.split('?')[0];
        let html;
        try {
          if (homepage && ['/', '/index.html'].includes(path)) html = landingPage('./');
          else if (['/playground/', '/playground/index.html'].includes(path)) html = landingPage('../');
          else if (['/' + playgroundVersion + '/', '/' + playgroundVersion + '/index.html'].includes(path)) {
            const source = await readFile(resolve(root, 'playground/index.html'), 'utf8');
            html = await server.transformIndexHtml(path, source.replace('src="./main.js"', 'src="/playground/main.js"'));
          } else return next();
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        } catch (error) { next(error); }
      });
    },
    async writeBundle() {
      const dir = resolve(out, playgroundVersion);
      await mkdir(dir, { recursive: true });
      const entry = resolve(out, 'playground/index.html');
      const html = await readFile(entry, 'utf8');
      await writeFile(resolve(dir, 'index.html'), html.replaceAll('../assets/', './assets/'));
      const assets = resolve(out, 'assets');
      if (homepage) {
        // The public build keeps shared chunks with the matching v1 engine.
        const gallery = resolve(out, 'gallery/index.html');
        const page = await readFile(gallery, 'utf8');
        await writeFile(gallery, page.replaceAll('../assets/', '../' + playgroundVersion + '/assets/'));
        await rename(assets, resolve(dir, 'assets'));
      }
      else await cp(assets, resolve(dir, 'assets'), { recursive: true });
      await rename(resolve(out, 'polyfem-engine'), resolve(dir, 'polyfem-engine'));
      await cp(resolve(out, 'third-party-notices.txt'), resolve(dir, 'third-party-notices.txt'));
      await writeFile(entry, landingPage('../'));
      if (homepage) await writeFile(resolve(out, 'index.html'), landingPage('./'));
    },
  };
}
