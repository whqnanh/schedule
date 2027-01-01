import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const CACHE_FILE = path.resolve('.schedule-sync.json');

function scheduleSyncPlugin() {
  return {
    name: 'schedule-sync-api',
    configureServer(server) {
      server.middlewares.use('/api/schedule', (req, res) => {
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          if (fs.existsSync(CACHE_FILE)) {
            res.end(fs.readFileSync(CACHE_FILE, 'utf8'));
          } else {
            res.end('[]');
          }
          return;
        }
        if (req.method === 'DELETE') {
          if (fs.existsSync(CACHE_FILE)) {
            fs.unlinkSync(CACHE_FILE);
          }
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body || '[]');
              fs.writeFileSync(CACHE_FILE, JSON.stringify(parsed), 'utf8');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false }));
            }
          });
          return;
        }
        res.statusCode = 405;
        res.end();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), scheduleSyncPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
