import { expect } from 'storybook/test';

import { NowPage } from './NowPage';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Pages/NowPage',
  component: NowPage,
  tags: ['autodocs'],
} satisfies Meta<typeof NowPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toHaveAttribute(
      'id',
      'main-content',
    );
    await expect(canvas.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      canvas.getAllByRole('heading', { level: 2 }).length,
    ).toBeGreaterThan(0);
  },
};
