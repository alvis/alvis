import { expect, within } from 'storybook/test';

import { Writing } from './index';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Sections/Writing',
  component: Writing,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof Writing>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FeaturedEssayLinks: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [article] = canvas.getAllByRole('article');
    const preview = within(article!);
    const title = preview.getByRole('heading', { level: 3 });
    const link = within(title).getByRole('link');
    const actions = preview.getAllByRole('link', {
      name: `Read ${link.textContent}`,
    });

    await expect(actions).toHaveLength(2);
    await expect(actions[0]).toHaveAttribute('href', link.getAttribute('href'));
    await expect(actions[1]).toHaveAttribute('href', link.getAttribute('href'));
    await expect(preview.queryByRole('img')).not.toBeInTheDocument();
  },
};
