import { expect, userEvent, within } from 'storybook/test';

import { FlightHeader } from './FlightHeader';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Layout/FlightHeader',
  component: FlightHeader,
  tags: ['autodocs'],
} satisfies Meta<typeof FlightHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: /on X$/ })).toHaveAttribute(
      'href',
      'https://x.com/alvvst',
    );
    await expect(canvas.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/alvis',
    );
    await expect(
      canvas.getByRole('link', { name: 'Blog' }),
    ).not.toHaveAttribute('aria-current');
  },
};
export const Reading: Story = {
  parameters: { nextjs: { navigation: { pathname: '/blog' } } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
};
export const MobileMenu: Story = {
  parameters: { nextjs: { navigation: { pathname: '/thinking/essay' } } },
  decorators: [
    (Story) => (
      <div style={{ width: 'min(390px, 100%)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const open = canvas.getByRole('button', { name: 'Open menu' });
    await userEvent.click(open);
    const dialog = canvas.getByRole('dialog');
    const drawer = within(dialog);
    for (const href of [
      '/#story',
      '/#random',
      '/blog',
      '/#projects',
      '/#contact',
    ]) {
      await expect(
        drawer
          .getAllByRole('link')
          .some((link) => link.getAttribute('href') === href),
      ).toBe(true);
    }
    await userEvent.click(drawer.getByRole('button', { name: 'Close menu' }));
    await expect(open).toHaveFocus();
    await userEvent.click(open);
    const blog = drawer.getByRole('link', { name: 'Blog' });
    blog.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });
    await userEvent.click(blog);
    await expect(dialog).not.toBeVisible();
  },
};
