import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Emit a classic script so index.html also works when opened from disk (file://)
const classicScript = {
  name: 'classic-script', enforce: 'post', apply: 'build',
  transformIndexHtml: html => html.replace(/ crossorigin/g, '').replace('type="module"', 'defer')
};
export default defineConfig({
  base: './',
  plugins: [react(), classicScript],
  build: { modulePreload: false, rollupOptions: { output: { format: 'iife' } } }
});
