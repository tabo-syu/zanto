import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'unit', include: ['src/**/*.test.ts'], testTimeout: 30_000 } },
      {
        test: {
          name: 'rules',
          include: ['e2e/rules/**/*.test.ts'],
          globalSetup: 'e2e/setup.ts',
          testTimeout: 600_000,
          diff: { truncateThreshold: 40 },
        },
      },
      {
        test: {
          name: 'page',
          include: ['e2e/page/**/*.test.ts'],
          exclude: ['e2e/page/performance.test.ts'],
          globalSetup: ['e2e/setup.ts', 'e2e/page/setup.ts'],
          testTimeout: 600_000,
          maxConcurrency: 3,
          sequence: { groupOrder: 1 },
        },
      },
      {
        // 時間を測るので、ほかのテストが終わってから 1 つだけ動かす
        test: {
          name: 'performance',
          include: ['e2e/page/performance.test.ts'],
          globalSetup: ['e2e/setup.ts', 'e2e/page/setup.ts'],
          testTimeout: 300_000,
          sequence: { groupOrder: 2 },
        },
      },
    ],
  },
});
