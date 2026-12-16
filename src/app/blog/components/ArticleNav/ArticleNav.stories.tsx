import { expect } from 'storybook/test';

import { BlogShell } from '../BlogShell';
import { followLink } from '../link.stories.helpers';

import { ArticleNav } from './ArticleNav';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the navigation that closes an essay */
const meta = {
  title: 'App/Blog/ArticleNav',
  component: ArticleNav,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: {
    tags: ['Memory', 'Agents'],
    links: [{ href: 'https://presetter.dev/', label: 'Explore Presetter' }],
    related: [
      { slug: 'newer', title: 'The Newer Essay', sharedWord: 'memory' },
    ],
    next: { slug: 'older', title: 'The Older Essay' },
  },
  argTypes: {
    tags: { control: 'object', description: 'theme tags' },
    links: { control: 'object', description: 'external sources' },
    related: { control: 'object', description: 'related essays' },
    next: { control: 'object', description: 'the essay to read next' },
  },
} satisfies Meta<typeof ArticleNav>;

export default meta;

type Story = StoryObj<typeof meta>;

/** themes, sources, related reading and the next essay */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('list', { name: 'Themes' }),
    ).toHaveTextContent('MemoryAgents');
    await expect(
      canvas.getByRole('navigation', { name: 'Essay sources' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('navigation', { name: 'Related reading' }),
    ).toBeVisible();
  },
};

/** a source opens in a new tab and says so */
export const SourceOpensInNewTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: /Explore Presetter/ });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(/\(opens in a new tab\)/);
  },
};

/** a related essay is labelled with the theme word it shares */
export const RelatedLinksSharedWord: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: /The Newer Essay/ });
    await expect(link).toHaveAttribute('href', '/blog/newer');
    await expect(link).toHaveTextContent('memory');
  },
};

/** the next essay is offered under Read next */
export const ReadNext: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await expect(
      context.canvas.getByRole('link', { name: /Read next.*The Older Essay/ }),
    ).toHaveAttribute('href', '/blog/older');
    await expect(await followLink(context, /Read next/)).toBe(true);
  },
};

/** an essay with only themes leaves the rest out */
export const ThemesOnly: Story = {
  args: { links: undefined, related: [], next: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Themes' })).toBeVisible();
    await expect(canvas.queryByRole('navigation')).toBeNull();
    await expect(canvas.queryByRole('link')).toBeNull();
  },
};

/** an empty list of sources is left out too */
export const EmptySources: Story = {
  args: { links: [] },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole('navigation', { name: 'Essay sources' }),
    ).toBeNull();
  },
};
