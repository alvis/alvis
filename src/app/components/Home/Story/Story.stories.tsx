import { expect } from 'storybook/test';

import { Story } from '../Story';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the personal story that leads into the project pitches */
const meta = {
  title: 'App/Home/Story',
  component: Story,
  tags: ['autodocs'],
} satisfies Meta<typeof Story>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the story beside its lunch watercolour */
export const Default: Story = {};

/** the story hands over to the Work for Future pitch */
export const LinksToFuturePitch: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Work for Future' }),
    ).toHaveAttribute('href', '#future');
  },
};

/** the signature leads to the about page */
export const SignatureLinksToAbout: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /a little more about me/i }),
    ).toHaveAttribute('href', '/about');
  },
};

/** the lunch watercolour is described for people who cannot see it */
export const DescribesTheLunch: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: /two friends talking over lunch/i }),
    ).toBeVisible();
  },
};
