import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    ssr: 'src/index.ts',
    outDir: 'dist',
    emptyOutDir: true,
    target: 'node22',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
});
