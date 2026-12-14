import { defineConfig } from 'vite';

// `base` = the URL subpath GitHub Pages serves this repo from.
export default defineConfig({
  base: '/project-01-tumble/',
  build: { chunkSizeWarningLimit: 800 }, // Three.js alone is ~600 kB; that's expected
});
