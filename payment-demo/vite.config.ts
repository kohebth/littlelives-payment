import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@littlelives/payment-core': fileURLToPath(
        new URL('../payment-core/src/index.ts', import.meta.url)
      ),
    },
  },
  server: {
    port: 5173,
  },
});
