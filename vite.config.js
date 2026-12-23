import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite root is client/. Build goes to ./dist at the project root.
export default defineConfig({
  root: 'client',
  plugins: [
    react(),
    {
      name: 'async-css',
      transformIndexHtml(html) {
        return html.replace(
          /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/,
          '<link rel="preload" href="$1" as="style" onload="this.onload=null;this.rel=\'stylesheet\'" crossorigin>\n  <noscript><link rel="stylesheet" href="$1" crossorigin></noscript>'
        );
      }
    }
  ],
  publicDir: 'public',
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000'
    }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true
  }
});