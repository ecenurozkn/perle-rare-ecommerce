import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'lilea-local-api-fallback',
      configureServer(server) {
        server.middlewares.use('/api/products', (_req, res) => {
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              source: 'fallback-required',
              count: 0,
              products: [],
            })
          );
        });
      },
    },
  ],
  server: {
    port: 5173,
  },
});
