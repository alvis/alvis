import { expect } from 'storybook/test';

import { essays } from '#content';

import { BlogIndexPage } from './BlogIndexPage';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the Flight log index page, shared by `/blog` and its `/thinking` alias */
const meta = {
  title: 'App/Blog/BlogIndexPage',
  component: BlogIndexPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof BlogIndexPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the one main landmark holds every published essay once */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('main')).toHaveLength(1);
    await expect(canvas.getByRole('main')).toHaveAttribute(
      'id',
      'main-content',
    );
    await expect(canvas.getAllByRole('listitem')).toHaveLength(essays.length);
  },
};
