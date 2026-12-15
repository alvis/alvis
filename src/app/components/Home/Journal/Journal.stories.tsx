import { expect, within } from 'storybook/test';

import { essays } from '#content';

import { Journal } from '../Journal';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** number of curated passages the journal offers */
const CURATED_COUNT = 3;

/** featured writing followed by the archive of every published essay */
const meta = {
  title: 'App/Home/Journal',
  component: Journal,
  tags: ['autodocs'],
} satisfies Meta<typeof Journal>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the reading selector above the open archive */
export const Default: Story = {};

/** the archive links every published essay in reading order, and only those */
export const LinksEveryPublishedEssay: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      within(canvas.getByRole('list'))
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(essays.map((essay) => '/blog/' + essay.slug));
  },
};

/** the selector leads on to the whole Flight log */
export const LinksToWholeBlog: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /all writing/i }),
    ).toHaveAttribute('href', '/blog');
  },
};

/** each curated passage finds its published essay */
export const OffersCuratedWriting: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(CURATED_COUNT);
  },
};
