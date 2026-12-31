import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@remotion-studio': path.resolve(__dirname, '../remotion/src'),
      // Ensure shared remotion files resolve React & deps from frontend/node_modules
      react: path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom'),
      remotion: path.resolve(__dirname, 'node_modules/remotion'),
      gsap: path.resolve(__dirname, 'node_modules/gsap'),
      three: path.resolve(__dirname, 'node_modules/three'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8765',
        changeOrigin: true,
      },
      '/media': {
        target: 'http://127.0.0.1:8765',
        changeOrigin: true,
      },
    },
    fs: {
      allow: [path.resolve(__dirname, '..')],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
