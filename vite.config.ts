import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'esnext',
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          pdf: ['pdfjs-dist'],
          docx: ['mammoth'],
          markdown: ['marked']
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true
  }
});
