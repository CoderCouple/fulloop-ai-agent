#!/usr/bin/env node
// Renders docs/diagrams/*.octodraw (OctoDraw diagram-as-code) to light and dark SVGs for the README.
//
//   cd frontend && node scripts/render-diagrams.mjs [--png]
//
// Uses the vendored @octonote/octodraw renderer in headless Chromium (Playwright) so text is measured
// with real fonts; Inter / JetBrains Mono (Latin subset) are embedded in each SVG, open icons only.
// --png also writes <name>.light.png previews (useful for checking the output by eye).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const frontend = resolve(here, '..');
const diagramsDir = resolve(frontend, '../docs/diagrams');
const wantPng = process.argv.includes('--png');

const sources = readdirSync(diagramsDir).filter((f) => f.endsWith('.octodraw'));
if (sources.length === 0) {
  console.error(`No .octodraw files in ${diagramsDir}`);
  process.exit(1);
}

// A throwaway Vite server rooted at frontend/ so the page can import packages from node_modules.
// It reuses the app's vite.config.ts (aliases and dependency handling for octodraw/elkjs).
const server = await createServer({
  root: frontend,
  logLevel: 'error',
  server: { port: 0, host: '127.0.0.1', strictPort: false, proxy: {} },
});
await server.listen();
const address = server.httpServer.address();
const base = `http://127.0.0.1:${address.port}`;

// Playwright's bundled Chromium if installed (`npx playwright install chromium`), else the local Google Chrome.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
let failed = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`${base}/scripts/render-diagrams.html`);
  await page.waitForFunction(() => window.rendererReady === true, null, { timeout: 60_000 });

  mkdirSync(diagramsDir, { recursive: true });
  for (const file of sources) {
    const name = basename(file, '.octodraw');
    const source = readFileSync(join(diagramsDir, file), 'utf8');
    for (const scheme of ['light', 'dark']) {
      try {
        const out = await page.evaluate(([src, s]) => window.renderDiagram(src, s), [source, scheme]);
        const target = join(diagramsDir, `${name}.${scheme}.svg`);
        writeFileSync(target, out.svg);
        console.log(`✓ ${name}.${scheme}.svg  ${Math.round(out.width)}×${Math.round(out.height)}  ${(out.svg.length / 1024).toFixed(0)} KB`);
        if (wantPng && scheme === 'light') {
          const png = await browser.newPage({ viewport: { width: Math.ceil(out.width), height: Math.ceil(out.height) } });
          await png.setContent(`<html><body style="margin:0">${out.svg}</body></html>`);
          await png.screenshot({ path: join(diagramsDir, `${name}.light.png`), fullPage: true });
          await png.close();
        }
      } catch (e) {
        failed++;
        console.error(`✗ ${name} (${scheme}): ${e.message}`);
      }
    }
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
