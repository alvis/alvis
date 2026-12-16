import { expect } from 'storybook/test';

import { FlightFooter } from './FlightFooter';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Layout/FlightFooter',
  component: FlightFooter,
  tags: ['autodocs'],
} satisfies Meta<typeof FlightFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Journal: Story = {
  parameters: { nextjs: { navigation: { pathname: '/blog' } } },
  play: async ({ canvas }) => {
    for (const href of ['/about', '/now', '/work', '/blog', '#top', '/']) {
      await expect(
        canvas
          .getAllByRole('link')
          .some((link) => link.getAttribute('href') === href),
      ).toBe(true);
    }
  },
};

export const Home: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('contentinfo')).not.toBeInTheDocument();
  },
};

export const CurrentPage: Story = {
  parameters: { nextjs: { navigation: { pathname: '/now' } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveAttribute(
      'href',
      '/now',
    );
  },
};
