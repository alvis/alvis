import { expect } from 'storybook/test';

import { LostPage } from './LostPage';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Pages/LostPage',
  component: LostPage,
  tags: ['autodocs'],
} satisfies Meta<typeof LostPage>;
export default meta;

export const BrokenBookmark: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /home/i })).toHaveAttribute(
      'href',
      '/',
    );
    await expect(
      canvas.getByRole('link', { name: /flight log/i }),
    ).toHaveAttribute('href', '/blog');
  },
};
