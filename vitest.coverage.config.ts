import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';

import stories from './vitest.sto.config';

// Use Chromium for both suites so V8 maps shared functions to the same
// source coordinates and counts them once.
const nodeTests = ['src/**/*.node.spec.ts'];

export default mergeConfig(
  stories,
  defineConfig({
    test: {
      projects: [
        // DOM boundary tests substitute whole globals that are read-only in browsers.
        {
          test: {
            name: 'alvis:NODE',
            include: nodeTests,
            unstubGlobals: true,
            mockReset: true,
          },
        },
        {
          test: {
            name: 'alvis:UNIT',
            include: ['src/**/*.spec.{ts,tsx}'],
            exclude: nodeTests,
            mockReset: true,
            browser: {
              enabled: true,
              headless: true,
              provider: playwright(),
              instances: [{ browser: 'chromium' }],
            },
            unstubEnvs: true,
            unstubGlobals: true,
          },
        },
      ],
      coverage: {
        reportOnFailure: true,
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
          'src/**/*.stories.{ts,tsx}',
          'src/**/*.stories.helpers.ts',
          'src/**/*.stories.setup.tsx',
          // Only static route entrypoints. Browser journeys exercise their composition.
          'src/app/{template,layout,page}.tsx',
          'src/app/{about,now,work}/page.tsx',
          'src/app/blog/[[]slug[]]/page.tsx',
          'src/**/*.spec.{ts,tsx}',
          'src/**/*.d.ts',
          'src/**/index.ts',
          'src/**/*.fixtures.ts',
        ],
        reporter: ['text', 'json', 'html'],
        thresholds: {
          branches: 100,
          functions: 100,
          statements: 100,
          lines: 100,
        },
      },
    },
  }),
);
