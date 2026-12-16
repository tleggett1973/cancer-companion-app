import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the build works at a subpath such as GitHub Pages' /cancer-companion-app/.
  base: './',
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom'], mui: ['@mui/material', '@emotion/react', '@emotion/styled'] } },
    },
  },
});
