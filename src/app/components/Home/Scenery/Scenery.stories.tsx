import { expect } from 'storybook/test';

import { adjustSun } from '../Home.stories.helpers';
import { Scenery } from '../Scenery';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** time of day just past noon, before sunset */
const AFTERNOON = 60;

/** time of day after sunset */
const EVENING = 80;

/** a watercolour landscape whose hidden range input sets the sun by pointer, touch or keyboard */
const meta = {
  title: 'App/Home/Scenery',
  component: Scenery,
  tags: ['autodocs'],
  argTypes: {
    scene: {
      control: 'select',
      options: ['harbour', 'forest', 'inlet'],
      description:
        'landscape that sets the artwork and the initial time of day',
    },
  },
} satisfies Meta<typeof Scenery>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the harbour starts with the sun low on the right, already setting */
export const Harbour: Story = {
  args: { scene: 'harbour' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('slider', { name: 'Move the sun over the harbour' }),
    ).toHaveValue('72');
  },
};

/** the forest starts with the sun before noon */
export const Forest: Story = {
  args: { scene: 'forest' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('slider', { name: 'Move the sun over the forest' }),
    ).toHaveValue('42');
  },
};

/** the inlet starts with the sun before noon */
export const Inlet: Story = {
  args: { scene: 'inlet' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('slider', { name: 'Move the sun over the inlet' }),
    ).toHaveValue('37');
  },
};

/** the keyboard reaches the sun control */
export const KeyboardReachesSun: Story = {
  args: { scene: 'forest' },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(
      canvas.getByRole('slider', { name: 'Move the sun over the forest' }),
    ).toHaveFocus();
  },
};

/** the sun follows an adjustment and keeps its amber light before sunset */
export const SunFollowsAdjustment: Story = {
  args: { scene: 'forest' },
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await adjustSun(context, 'forest', AFTERNOON);

    await expect(context.canvas.getByRole('slider')).toHaveValue('60');
    const sun = context.canvasElement.querySelector('[data-scene] > span');

    await expect(sun).toHaveAttribute(
      'style',
      expect.stringContaining('left: 56.5%'),
    );
    await expect(sun).toHaveStyle({ color: 'rgb(231, 162, 88)' });
  },
};

/** the sun turns red once it has passed sunset */
export const SunReddensAfterSunset: Story = {
  args: { scene: 'forest' },
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await adjustSun(context, 'forest', EVENING);

    await expect(
      context.canvasElement.querySelector('[data-scene] > span'),
    ).toHaveStyle({ color: 'rgb(212, 109, 73)' });
  },
};

/** the hint hops to the far side of the sun once it passes noon */
export const HintCrossesNoon: Story = {
  args: { scene: 'forest' },
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const hint = context.canvas.getByText(/move the sun/i);

    await expect(hint).toHaveAttribute('style', 'left: 73%;');

    await adjustSun(context, 'forest', AFTERNOON);

    await expect(hint).toHaveAttribute('style', 'left: 30%;');
  },
};
