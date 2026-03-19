import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  base: '/insertion-sort-visualizer/',
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  server: {
    port: 3000,
    open: true
  },
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/js/**'],
      reporter: ['text', 'json', 'html'],
      thresholds: { global: { statements: 70 } }
    }
  }
})
