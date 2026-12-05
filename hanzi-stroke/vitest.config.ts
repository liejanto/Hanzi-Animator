import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Canvas rendering in CalligraphyCanvas / App / Studio is exercised by the
    // in-app browser smoke checks, so coverage is scoped to the testable logic.
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/hooks/**', 'src/components/StudioControls.tsx'],
      exclude: ['src/**/*.d.ts', 'src/test/**'],
      reporter: ['text', 'lcov', 'html'],
      thresholds: {
        lines: 75,
        functions: 75,
        statements: 75,
        branches: 68,
      },
    },
  },
});
