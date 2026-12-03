/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Teruskan permintaan /api ke server Node.js lokal (Sprint 2, US-07).
  server: {
    proxy: { '/api': 'http://localhost:3001' },
  },
  // Sama untuk npm run preview, supaya hasil build lokal juga bisa memanggil server.
  preview: {
    proxy: { '/api': 'http://localhost:3001' },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
    exclude: ['**/node_modules/**', 'dist/**', 'server/**'], // tes server memakai node:test
  },
});
