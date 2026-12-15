import { expect } from 'storybook/test';

import { ArrowIcon } from '../ArrowIcon';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** decorative arrow glyph used by calls to action */
const meta = {
  title: 'App/FlightExperiments/ArrowIcon',
  component: ArrowIcon,
  tags: ['autodocs'],
  argTypes: {
    direction: {
      control: 'select',
      options: ['right', 'out', 'up'],
      description: 'where the arrow points',
    },
    className: { control: 'text', description: 'class applied to the svg' },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ArrowIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

/** pointing right, which needs no rotation */
export const Right: Story = {
  play: async ({ canvasElement }) => {
    const arrow = canvasElement.querySelector('svg');

    await expect(arrow).toHaveAttribute('aria-hidden', 'true');
    await expect(arrow).not.toHaveAttribute('style');
  },
};

/** pointing up and to the right, for links that leave the site */
export const Out: Story = {
  args: { direction: 'out' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveAttribute(
      'style',
      'transform: rotate(-45deg);',
    );
  },
};

/** pointing up, for the way back to the top */
export const Up: Story = {
  args: { direction: 'up' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveAttribute(
      'style',
      'transform: rotate(-90deg);',
    );
  },
};

/** the class reaches the svg root */
export const WithClassName: Story = {
  args: { className: 'icon' },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveClass('icon');
  },
};
