import { expect } from 'storybook/test';

import { BlogShell } from '../BlogShell';
import { followLink } from '../link.stories.helpers';

import { BookEnd } from './BookEnd';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the closing row under the index and every essay */
const meta = {
  title: 'App/Blog/BookEnd',
  component: BookEnd,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: { backHref: '/blog', backLabel: 'All writing' },
  argTypes: {
    backHref: { control: 'text', description: 'path the back link leads to' },
    backLabel: { control: 'text', description: 'words of the back link' },
  },
} satisfies Meta<typeof BookEnd>;

export default meta;

type Story = StoryObj<typeof meta>;

/** a way back and a link out to X */
export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', {
      name: 'Writing and social links',
    });
    await expect(nav).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: /All writing/ }),
    ).toHaveAttribute('href', '/blog');
  },
};

/** the back link can lead to the home page */
export const BackToHome: Story = {
  args: { backHref: '/', backLabel: 'Alvis Tang' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /Alvis Tang/ }),
    ).toHaveAttribute('href', '/');
  },
};

/** the X profile opens in a new tab and says so */
export const OpensXInNewTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: /Follow on X/ });
    await expect(link).toHaveAttribute('href', 'https://x.com/alvvst');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(/\(opens in a new tab\)/);
  },
};

/** following the way back navigates to its path */
export const NavigatesBack: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await expect(await followLink(context, /All writing/)).toBe(true);
  },
};
