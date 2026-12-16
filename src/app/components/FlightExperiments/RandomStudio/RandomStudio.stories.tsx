import { expect, waitFor } from 'storybook/test';

import { reduceMotion } from '../motion.stories.helpers';
import { RandomStudio } from '../RandomStudio';
import { CROWD_SIZE } from '../RandomStudio.helpers';

import type { Meta, StoryObj } from '@storybook/react-vite';

const CROWD_DONE =
  '100 simulated flights. Each dot is a landing. Try again and watch the shape.';
const IDLE = 'One simulated flight. The dot marks where it lands.';

/** the "where will it land" experiment: one paper plane, or a hundred */
const meta = {
  title: 'App/FlightExperiments/RandomStudio',
  component: RandomStudio,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RandomStudio>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the quiet first flight, with the thesis link and both buttons */
export const Idle: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { name: /where will it land/i }),
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole('link', { name: /read my thesis/i }),
    ).toHaveAttribute('href', 'https://doi.org/10.25560/67877');
    await expect(canvas.getByRole('status')).toHaveTextContent(IDLE);
  },
};

/** pressing the primary button settles into a hundred landings */
export const FlyAHundred: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: /fly 100 planes/i }),
    );

    await expect(canvas.getByRole('status')).toHaveTextContent(
      'Tracing 100 flights…',
    );
    await waitFor(
      async () =>
        expect(canvas.getByRole('status')).toHaveTextContent(
          '100 simulated flights. Each dot is a landing.',
        ),
      { timeout: 4000 },
    );
    await expect(
      canvas.getByRole('button', { name: /fly another 100/i }),
    ).toBeEnabled();
    await expect(canvasElement.querySelectorAll('g > circle')).toHaveLength(
      CROWD_SIZE,
    );
  },
};

/** the secondary button returns to a single flight */
export const FlyOne: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /fly one/i }));

    await expect(canvas.getByRole('status')).toHaveTextContent('In flight…');
    await waitFor(
      async () =>
        expect(canvas.getByRole('status')).toHaveTextContent(
          'One simulated flight.',
        ),
      { timeout: 4000 },
    );
    await expect(canvasElement.querySelectorAll('g > circle')).toHaveLength(1);
  },
};

/** with reduced motion a hundred flights land at once */
export const FlyAHundredWithReducedMotion: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: /fly 100 planes/i }),
    );

    await expect(canvas.getByRole('status')).toHaveTextContent(CROWD_DONE);
    await expect(
      canvas.getByRole('button', { name: /fly another 100/i }),
    ).toBeEnabled();
    await expect(canvasElement.querySelectorAll('g > circle')).toHaveLength(
      CROWD_SIZE,
    );
  },
};

/** with reduced motion a single flight lands at once and the crowd button resets */
export const FlyOneWithReducedMotion: Story = {
  beforeEach: reduceMotion,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: /fly 100 planes/i }),
    );
    await userEvent.click(canvas.getByRole('button', { name: /fly one/i }));

    await expect(canvas.getByRole('status')).toHaveTextContent(IDLE);
    await expect(
      canvas.getByRole('button', { name: /fly 100 planes/i }),
    ).toBeEnabled();
    await expect(canvasElement.querySelectorAll('g > circle')).toHaveLength(1);
  },
};
