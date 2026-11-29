import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base: the build works both from a local preview and from the
  // GitHub Pages subpath (/ClevinMWilson/) with nothing hardcoded.
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          // Keep the 3D stack out of the critical path entirely.
          if (/three|@react-three|maath/.test(id)) return 'three';
          if (/gsap|lenis/.test(id)) return 'motion';
          if (/react|scheduler/.test(id)) return 'react';
        },
      },
    },
  },
});
