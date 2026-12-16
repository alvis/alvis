import { expect } from 'storybook/test';

import { holdFragmentNavigation, toggleProject } from '../Home.stories.helpers';
import { Projects } from '../Projects';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the project pitches, each opening on its own so several can be read side by side */
const meta = {
  title: 'App/Home/Projects',
  component: Projects,
  tags: ['autodocs'],
  beforeEach: holdFragmentNavigation,
} satisfies Meta<typeof Projects>;

export default meta;

type Story = StoryObj<typeof meta>;

/** four closed pitches */
export const Default: Story = {};

/** choosing a project opens its pitch and the way to visit it */
export const OpensChosenPitch: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await toggleProject(context, 'Amino.ai');

    const visit = context.canvas.getByRole('link', { name: /meet amino/i });

    await expect(visit).toBeVisible();
    await expect(visit).toHaveAttribute('href', 'https://amino.ai/');
  },
};

/** opening a second pitch leaves the first one open */
export const KeepsOtherPitchesOpen: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await toggleProject(context, 'Amino.ai');
    await toggleProject(context, 'Contexta');

    await expect(
      context.canvas.getByRole('link', { name: /meet amino/i }),
    ).toBeVisible();
    await expect(
      context.canvas.getByRole('link', { name: /explore contexta/i }),
    ).toBeVisible();
    await expect(
      context.canvas.getByRole('link', { name: /find a cause/i }),
    ).not.toBeVisible();
  },
};

/** the section leads on to the wider work page */
export const LinksToMoreWork: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /explore all my projects/i }),
    ).toHaveAttribute('href', '/work');
  },
};
