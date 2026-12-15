import { expect, waitFor } from 'storybook/test';

import { FlightContact } from './FlightContact';
import { reduceMotion } from './motion.stories.helpers';
import { RandomStudio } from './RandomStudio';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the two homepage experiments in reading order: the flights, then the closing dots */
const meta = {
  title: 'Demos/FlightExperiments/Composition',
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  render: () => (
    <>
      <RandomStudio />
      <FlightContact />
    </>
  ),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** both experiments run side by side without disturbing each other */
export const HomepageEnding: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await userEvent.click(
      canvas.getByRole('button', { name: /fly 100 planes/i }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Signature' }));

    await expect(canvas.getByRole('status')).toHaveTextContent(
      '100 simulated flights.',
    );
    await expect(slider).toHaveAttribute('aria-valuetext', 'Signature');
  },
};

/** with motion, the flights trace and the dots glide in the same page */
export const HomepageEndingWithMotion: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /fly one/i }));
    await userEvent.click(canvas.getByRole('button', { name: 'Signature' }));

    await waitFor(
      async () =>
        expect(canvas.getByRole('status')).toHaveTextContent(
          'One simulated flight.',
        ),
      { timeout: 4000 },
    );
    await waitFor(
      async () =>
        expect(canvas.getByRole('slider')).toHaveAttribute(
          'aria-valuetext',
          'Signature',
        ),
      { timeout: 3000 },
    );
  },
};
