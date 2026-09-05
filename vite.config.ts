import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  server: {
    port: Number(process.env.PORT) || 3000,
    host: '0.0.0.0',
  },
  plugins: [react()],
  // Pre-bundle the lazy 3D deps up front. Discovering them on first lazy import mid-session
  // makes Vite re-optimize and hand the scene a second copy of React ("Invalid hook call").
  optimizeDeps: {
    include: ['three', '@react-three/fiber'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    }
  },
  build: {
    // three.js is ~650 kB minified. It lives in its own vendor chunk and is only
    // lazy-loaded on the homepage (see components/three/SceneLoader.tsx).
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
