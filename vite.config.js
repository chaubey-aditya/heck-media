import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite root is client/. Build goes to ./dist at the project root.
export default defineConfig({
  root: 'client',
  plugins: [
    react()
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