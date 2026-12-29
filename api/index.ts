import type { IncomingMessage, ServerResponse } from 'node:http';
import { createRequire } from 'node:module';
import { createSsrApp } from '../dist/server/server-app.mjs';

const require = createRequire(import.meta.url);
// Ép Vercel/Node nhận diện gói react & react-dom trong môi trường runtime
require.resolve('react');
require.resolve('react-dom/server');

let appPromise: ReturnType<typeof createSsrApp> | null = null;

function getApp() {
  if (!appPromise) {
    appPromise = createSsrApp({ rootDir: process.cwd() });
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const app = await getApp();
    await new Promise<void>((resolve) => {
      res.once('finish', () => resolve());
      res.once('close', () => resolve());
      app(req, res);
    });
  } catch (err) {
    appPromise = null;
    console.error('[Vercel SSR Init Error]', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(
        '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Lỗi máy chủ | Xóm Phim</title></head><body style="background:#050505;color:#fff;font-family:sans-serif;text-align:center;padding:60px"><h1>Không thể khởi tạo trang</h1><p>Vui lòng tải lại sau ít phút.</p><a href="/" style="color:#a855f7">Về trang chủ Xóm Phim</a></body></html>'
      );
    }
  }
}
