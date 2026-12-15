import { expect, userEvent } from 'storybook/test';

import { Landing } from './Landing';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Layout/Landing',
  component: Landing,
  tags: ['autodocs'],
  parameters: { nextjs: { navigation: { pathname: '/blog' } } },
} satisfies Meta<typeof Landing>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SkipNavigation: Story = {
  args: {
    children: (
      <main id="main-content" tabIndex={-1}>
        Flight log
      </main>
    ),
  },
  play: async ({ canvas }) => {
    const skip = canvas.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toHaveAttribute('href', '#main-content');
    await userEvent.tab();
    await expect(skip).toHaveFocus();
    await expect(canvas.getByRole('main')).toHaveAttribute(
      'id',
      'main-content',
    );
    await expect(canvas.getAllByRole('contentinfo')).toHaveLength(1);
  },
};
