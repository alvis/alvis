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

export const FieldNoteThumbnails: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.queryAllByRole('img')).toHaveLength(0);
    for (const article of canvas.getAllByRole('article')) {
      const preview = within(article);
      const title = preview.getByRole('heading');
      const thumbnail = preview.getByRole('presentation');
      await expect(thumbnail).toHaveAttribute('alt', '');
      await expect(thumbnail.closest('a')).toHaveAttribute(
        'href',
        within(title).getByRole('link').getAttribute('href'),
      );
    }
    await expect(canvasElement.querySelector('.writing-watermark')).toBeNull();
    await expect(canvasElement.querySelector('[class*="outline"]')).toBeNull();
  },
};
