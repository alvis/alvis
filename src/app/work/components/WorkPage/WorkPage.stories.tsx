import { expect } from 'storybook/test';

import { WorkPage } from './WorkPage';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Pages/WorkPage',
  component: WorkPage,
  tags: ['autodocs'],
} satisfies Meta<typeof WorkPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toHaveAttribute(
      'id',
      'main-content',
    );
    await expect(canvas.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(canvas.getAllByRole('link').length).toBeGreaterThan(0);
  },
};
