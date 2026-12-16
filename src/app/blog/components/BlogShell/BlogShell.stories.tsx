import { expect } from 'storybook/test';

import { BlogShell } from './BlogShell';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the main landmark shared by the Flight log index and every essay */
const meta = {
  title: 'App/Blog/BlogShell',
  component: BlogShell,
  tags: ['autodocs'],
  args: { children: <p>Page content sits in the reading measure.</p> },
  argTypes: {
    children: { control: false, description: 'page content' },
  },
} satisfies Meta<typeof BlogShell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the one main landmark the skip link jumps to */
export const Default: Story = {
  play: async ({ canvas }) => {
    const main = canvas.getByRole('main');
    await expect(main).toHaveAttribute('id', 'main-content');
    await expect(main).toHaveAttribute('tabindex', '-1');
    await expect(main).toHaveTextContent(
      'Page content sits in the reading measure.',
    );
  },
};
