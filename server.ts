import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { ViteDevServer } from 'vite';
import { createSsrApp } from './server-app.ts';
import type { InitialPageData } from './src/types/movie.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);

async function loadDevCssTag(vite: ViteDevServer): Promise<string> {
  try {
    const transformed = await vite.transformRequest('/src/index.css?direct');
    if (transformed?.code && !transformed.code.includes('__vite__updateStyle')) {
      const safeCss = transformed.code.replace(/<\/style/gi, '<\\/style');
      return `<style id="ssr-dev-css">${safeCss}</style>`;
    }
  } catch {
    // ignore and fallback below
  }
  return '<link rel="stylesheet" href="/src/index.css?direct" />';
}

async function startServer() {
  let vite: ViteDevServer | null = null;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
  }

  const app = await createSsrApp({
    rootDir: __dirname,
    setupMiddleware: (expressApp) => {
      if (vite) {
        expressApp.use(vite.middlewares);
      } else {
        expressApp.use(
          express.static(path.resolve(__dirname, 'dist/client'), {
            index: false,
            maxAge: '7d',
          })
        );
      }
    },
    loadRenderer: vite
      ? async (url: string) => {
          let template = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf-8');
          template = await vite!.transformIndexHtml(url, template);
          const extraAssets = await loadDevCssTag(vite!);
          const ssrModule = (await vite!.ssrLoadModule('/src/entry-server.tsx')) as {
            render: (data: InitialPageData, url?: string) => string;
          };
          return { template, render: ssrModule.render, extraAssets };
        }
      : undefined,
    fixStacktrace: vite ? (err: Error) => vite!.ssrFixStacktrace(err) : undefined,
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Xóm Phim SSR server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
