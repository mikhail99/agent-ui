import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3003,
    proxy: {
      '/api': {
        target: 'http://localhost:3004',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: [
      {
        find: '@agent-ui/core/styles.css',
        replacement: path.resolve(__dirname, '../../packages/core/src/styles/global.css'),
      },
      {
        find: '@agent-ui/core',
        replacement: path.resolve(__dirname, '../../packages/core/src/index.ts'),
      },
      {
        find: '@agent-ui/deepworkflow-ui',
        replacement: path.resolve(__dirname, '../../packages/deepworkflow-ui/src/index.ts'),
      },
    ],
  },
  optimizeDeps: {
    exclude: ['@agent-ui/core', '@agent-ui/deepworkflow-ui'],
  },
});

