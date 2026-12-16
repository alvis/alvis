import { expect } from 'storybook/test';

import { PlaneArt } from '../PlaneArt';

import type { Meta, StoryObj } from '@storybook/react-vite';

const PLANE_FACES = 10;

/** the folded paper plane drawing, a group to embed in any svg */
const meta = {
  title: 'App/FlightExperiments/PlaneArt',
  component: PlaneArt,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <svg height="152" viewBox="0 0 110 76" width="220">
        <Story />
      </svg>
    ),
  ],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PlaneArt>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the plane faces, folds and the red tail marking */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('svg > g > path')).toHaveLength(
      PLANE_FACES,
    );
  },
};
