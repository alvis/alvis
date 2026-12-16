import { expect } from 'storybook/test';

import { ProjectMark } from '../ProjectMark';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'App/Home/ProjectMark',
  component: ProjectMark,
  tags: ['autodocs'],
  argTypes: {
    id: {
      control: 'select',
      options: ['amino', 'contexta', 'future', 'presetter'],
    },
  },
} satisfies Meta<typeof ProjectMark>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Decorative: Story = {
  args: { id: 'amino' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('presentation')).toHaveAttribute('alt', '');
  },
};
