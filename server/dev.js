import { readFileSync } from 'node:fs';
import { loadEnv } from 'vite';
import { handle } from './app.js';

/** Gives `npm run dev` and `npm run preview` the same routes as Vercel. */
export default function portfolioServer() {
  const attach = (production) => (server) => {
    for (const [name, value] of Object.entries(loadEnv(server.config.mode, process.cwd(), ''))) process.env[name] ??= value;
    // the production security headers apply to `npm run preview` as well
    const [{ headers }] = JSON.parse(readFileSync('vercel.json', 'utf8')).headers; const cloud = process.env.CLOUDINARY_API_BASE;
    server.middlewares.use((req, res, next) => {
      const path = req.url.split('?')[0];
      if (path === '/api' || path.startsWith('/api/')) return handle(req, res);
      if (path === '/admin' || path.startsWith('/admin/')) {
        req.url = '/admin.html';
        if (production) headers.forEach(({ key, value }) => res.setHeader(key, cloud ? value.replace(/https:\/\/(api|res)\.cloudinary\.com/g, cloud) : value));
      }
      return next();
    });
  };
  return { name: 'portfolio-server', configureServer: attach(false), configurePreviewServer: attach(true) };
}
