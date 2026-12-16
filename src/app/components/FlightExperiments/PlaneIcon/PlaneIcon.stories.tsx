import { expect } from 'storybook/test';

import { PlaneIcon } from '../PlaneIcon';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** small standalone folded plane */
const meta = {
  title: 'App/FlightExperiments/PlaneIcon',
  component: PlaneIcon,
  tags: ['autodocs'],
  args: { width: 110, height: 76 },
  argTypes: {
    width: { control: 'number', description: 'rendered width in pixels' },
    height: { control: 'number', description: 'rendered height in pixels' },
    className: { control: 'text', description: 'class applied to the svg' },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PlaneIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the plane, hidden from assistive technology */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const plane = canvasElement.querySelector('svg');

    await expect(plane).toHaveAttribute('aria-hidden', 'true');
    await expect(plane).toHaveAttribute('viewBox', '0 0 110 76');
  },
};

/** svg attributes such as the class reach the root */
export const WithClassName: Story = {
  args: { className: 'plane' },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveClass('plane');
  },
};
