import { expect } from 'storybook/test';

import { FooterRow } from './FooterRow';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Layout/FooterRow',
  component: FooterRow,
  tags: ['autodocs'],
} satisfies Meta<typeof FooterRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Alvis Tang' }),
    ).toHaveAttribute('href', '#top');
    await expect(canvas.getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'href',
      '/blog',
    );
  },
};

export const LegacyIndex: Story = {
  parameters: { nextjs: { navigation: { pathname: '/thinking' } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAttribute(
      'href',
      '/blog',
    );
  },
};
