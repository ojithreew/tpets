import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite 5 + React (JavaScript). Phaser dipakai sebagai game engine di src/game.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200
  }
});
