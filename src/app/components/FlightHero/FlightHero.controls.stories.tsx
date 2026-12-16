import { expect, waitFor } from 'storybook/test';

import { FlightHero } from './FlightHero';
import {
  dragDots,
  findDots,
  pressOnDots,
  sendPointer,
  tapDots,
} from './FlightHero.stories.helpers';
import {
  prepare,
  withPaper,
  preferReducedMotion,
} from './FlightHero.stories.setup';

import type { Meta, StoryObj } from '@storybook/react-vite';

const TURN_TIMEOUT_MS = 3000;
const PLANE = /dots drawn as a paper plane/i;
const SCATTER = /dots drawn as a scatter/i;
const SIGNATURE = /dots drawn as my signature/i;
/** the homepage opening: remixable name, watercolour portrait with a sketch underlay, dots that become a plane and a signature */
const meta = {
  title: 'App/FlightHero/Controls',
  component: FlightHero,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [withPaper],
  beforeEach: prepare,
  argTypes: {
    'className': {
      control: 'text',
      description: 'extra class for the section, beside the hero’s own',
    },
    'aria-label': {
      control: 'text',
      description: 'names the section as a landmark when the page wants one',
    },
  },
} satisfies Meta<typeof FlightHero>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the dots start as the paper plane */
export const DotsStartAsPlane: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(findDots(canvas)).toHaveAccessibleName(PLANE);
  },
};

/** the right arrow turns the dots on to the signature */
export const DotsTurnRightWithArrow: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await pressOnDots(context, '{ArrowRight}');

    await waitFor(
      async () =>
        expect(findDots(context.canvas)).toHaveAccessibleName(SIGNATURE),
      { timeout: TURN_TIMEOUT_MS },
    );
  },
};

/** the left arrow turns the dots back to the scatter */
export const DotsTurnLeftWithArrow: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await pressOnDots(context, '{ArrowLeft}');

    await waitFor(
      async () =>
        expect(findDots(context.canvas)).toHaveAccessibleName(SCATTER),
      { timeout: TURN_TIMEOUT_MS },
    );
  },
};

/** other keys leave the dots as they are */
export const DotsIgnoreOtherKeys: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await pressOnDots(context, 'a');

    await expect(findDots(context.canvas)).toHaveAccessibleName(PLANE);
  },
};

/** keyboard activation shows the next shape */
export const DotsActivateWithKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await pressOnDots(context, '{Enter}');

    await waitFor(
      async () =>
        expect(findDots(context.canvas)).toHaveAccessibleName(SIGNATURE),
      { timeout: TURN_TIMEOUT_MS },
    );
  },
};

/** a tap shows the next shape, once */
export const DotsTurnOnTap: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await tapDots(context);

    await waitFor(
      async () =>
        expect(findDots(context.canvas)).toHaveAccessibleName(SIGNATURE),
      { timeout: TURN_TIMEOUT_MS },
    );
  },
};

/** dragging far to the right settles on the signature */
export const DotsDragToSignature: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await dragDots(context, findDots(context.canvas).clientWidth);

    await waitFor(
      async () =>
        expect(findDots(context.canvas)).toHaveAccessibleName(SIGNATURE),
      { timeout: TURN_TIMEOUT_MS },
    );
  },
};

/** dragging far to the left settles on the scatter */
export const DotsDragToScatter: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await dragDots(context, -findDots(context.canvas).clientWidth);

    await waitFor(
      async () =>
        expect(findDots(context.canvas)).toHaveAccessibleName(SCATTER),
      { timeout: TURN_TIMEOUT_MS },
    );
  },
};

/** losing the pointer mid-drag settles the dots on the nearest shape */
export const DotsSettleWhenPointerIsLost: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const dots = findDots(canvas);
    const pointer = { button: 0, clientX: 0, pointerId: 1 };

    await sendPointer(dots, 'pointerDown', pointer);
    await sendPointer(dots, 'pointerMove', {
      ...pointer,
      clientX: dots.clientWidth,
    });
    await sendPointer(dots, 'pointerCancel', pointer);

    await waitFor(async () => expect(dots).toHaveAccessibleName(SIGNATURE), {
      timeout: TURN_TIMEOUT_MS,
    });
  },
};

/** only the primary button starts a drag */
export const DotsIgnoreSecondaryButton: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const dots = findDots(canvas);
    const pointer = { button: 2, clientX: 0, pointerId: 1 };

    await sendPointer(dots, 'pointerDown', pointer);
    await sendPointer(dots, 'pointerUp', { ...pointer, clientX: 0 });

    await expect(dots).toHaveAccessibleName(PLANE);
  },
};

/** a second pointer cannot move or release another pointer's drag */
export const DotsIgnoreOtherPointers: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const dots = findDots(canvas);
    const pointer = { button: 0, clientX: 0, pointerId: 1 };
    const stranger = { ...pointer, clientX: dots.clientWidth, pointerId: 2 };

    await sendPointer(dots, 'pointerDown', pointer);
    await sendPointer(dots, 'pointerMove', stranger);
    await sendPointer(dots, 'pointerUp', stranger);

    await expect(dots).toHaveAccessibleName(PLANE);
  },
};

/** with reduced motion a tap changes the shape at once */
export const DotsTurnAtOnceWithReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    preferReducedMotion(true);
  },
  play: async (context) => {
    await tapDots(context);

    await expect(findDots(context.canvas)).toHaveAccessibleName(SIGNATURE);
  },
};
