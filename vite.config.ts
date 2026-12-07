import { defineConfig } from 'vite';

export default defineConfig({
  base: '/marquee-studio-95/',
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false
  }
});
