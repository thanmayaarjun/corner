import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { LEGAL } from './src/shared/data/legal.ts';

/**
 * Dev-only endpoint used by /dev/bake to write rendered thumbnails into
 * public/thumbnails. It does not exist in production builds.
 */
function thumbnailBake(): Plugin {
  return {
    name: 'corner-thumbnail-bake',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__bake', (req, res) => {
        const match = /^\/(assets|worlds)\/([a-z0-9-]+)\.webp$/.exec(req.url ?? '');
        if (req.method !== 'POST' || !match) {
          res.statusCode = 400;
          res.end('bad request');
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          const dir = resolve(import.meta.dirname, 'public/thumbnails', match[1]);
          await mkdir(dir, { recursive: true });
          await writeFile(resolve(dir, `${match[2]}.webp`), Buffer.concat(chunks));
          res.end('ok');
        });
      });
    },
  };
}

/** The legal pages stay drafts until their facts are filled in. */
function legalCheck(): Plugin {
  return {
    name: 'corner-legal-check',
    apply: 'build',
    buildStart() { if (Object.values(LEGAL).includes('')) this.warn('The legal pages are still drafts. Fill in src/shared/data/legal.ts before publishing.'); },
  };
}

/** `npm run preview` sends the same security headers as the live site, so a blocked file shows up before publishing. */
const hosting = JSON.parse(readFileSync(resolve(import.meta.dirname, 'vercel.json'), 'utf8')) as { headers: { headers: { key: string; value: string }[] }[] };
const securityHeaders = Object.fromEntries(hosting.headers[0].headers.map((h) => [h.key, h.value]));

export default defineConfig({
  plugins: [react(), thumbnailBake(), legalCheck()],
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  server: { port: 5173 },
  preview: { headers: securityHeaders },
  build: { chunkSizeWarningLimit: 900 },
});
