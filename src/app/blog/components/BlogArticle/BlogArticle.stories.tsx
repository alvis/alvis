import { expect } from 'storybook/test';

import { BlogShell } from '../BlogShell';
import {
  catalogue,
  middleEssay,
  olderEssay,
} from '../catalogue.stories.fixtures';

import { BlogArticle } from './BlogArticle';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** one essay in the Horizon layout */
const meta = {
  title: 'App/Blog/BlogArticle',
  component: BlogArticle,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: { essay: middleEssay, essays: catalogue },
  argTypes: {
    essay: { control: false, description: 'essay to render' },
    essays: { control: false, description: 'every published essay' },
  },
} satisfies Meta<typeof BlogArticle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the head, the watercolour, the prose and the closing navigation */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'The Middle Essay',
    );
    await expect(
      canvas.getByRole('img', { name: 'Two friends at lunch.' }),
    ).toBeVisible();
  },
};

/** the page leads with a way back to the index */
export const LeadsWithWayBack: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole('link', { name: /All writing/ })[0],
    ).toHaveAttribute('href', '/blog');
  },
};

/** the head names the topic, date, reading time and author */
export const HeadDetails: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('2 May 2025')).toHaveAttribute(
      'datetime',
      '2025-05-02',
    );
    await expect(canvas.getByText(/Systems/)).toBeVisible();
    await expect(canvas.getByText(/8 min read/)).toBeVisible();
    await expect(canvas.getByText('By Alvis Tang')).toBeVisible();
  },
};

/** a topic takes the place of the category when the essay has one */
export const TopicOverCategory: Story = {
  args: { essay: { ...middleEssay, topic: 'Design' } },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Design/, { selector: 'p' })).toBeVisible();
  },
};

/** related essays and the next essay come from the catalogue */
export const OffersRelatedAndNext: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /memory.*The Newer Essay/ }),
    ).toHaveAttribute('href', '/blog/newer');
    await expect(
      canvas.getByRole('link', { name: /Read next.*The Older Essay/ }),
    ).toHaveAttribute('href', '/blog/older');
  },
};

/** the oldest essay wraps around to the newest under Read next */
export const OldestWrapsToNewest: Story = {
  args: { essay: olderEssay },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /Read next.*The Newer Essay/ }),
    ).toBeVisible();
  },
};

/** the only essay has nothing to read next */
export const SingleEssay: Story = {
  args: { essays: [middleEssay] },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('link', { name: /Read next/ })).toBeNull();
  },
};

/** the closing row links back and out to X */
export const ClosesWithBookEnd: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /Follow on X/ }),
    ).toHaveAttribute('href', 'https://x.com/alvvst');
  },
};
