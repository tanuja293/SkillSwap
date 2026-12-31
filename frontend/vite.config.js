
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const classicScript = {
  name: 'classic-script',
  enforce: 'post',
  apply: 'build',
  transformIndexHtml: html =>
    html.replace(/ crossorigin/g, '').replace('type="module"', 'defer')
};

export default defineConfig({
  base: './',
  plugins: [react(), classicScript],

  server: {
    host: '0.0.0.0',
    port: 5176,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      }
    }
  },

  build: {
    modulePreload: false,
    rollupOptions: {
      output: { format: 'iife' }
    }
  }
});
