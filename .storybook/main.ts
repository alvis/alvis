import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: '@storybook/nextjs-vite',
  features: {
    // Required for Next.js App Router Server Components to render inside
    // the Storybook preview + the vitest browser runner.
    experimentalRSC: true,
  },
  staticDirs: ['../public'],
  addons: [
    '@storybook/addon-themes',
    'storybook-addon-pseudo-states',
    '@storybook/addon-vitest',
  ],
};

export default config;
