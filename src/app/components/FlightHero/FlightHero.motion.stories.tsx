import { expect, spyOn, waitFor } from 'storybook/test';

import { FlightHero } from './FlightHero';
import {
  leaveElement,
  movePointer,
  sendPointer,
} from './FlightHero.stories.helpers';
import {
  prepare,
  withPaper,
  preferReducedMotion,
} from './FlightHero.stories.setup';

import type { Meta, StoryObj } from '@storybook/react-vite';

const LANDMARK = 'Introduction';
const SETTLE_TIMEOUT_MS = 4000;
const SETTLE_INTERVAL_MS = 150;
const FAR_RIGHT = { clientX: 1000, clientY: 200 };
const FAR_LEFT = { clientX: 10, clientY: 10 };
/** the homepage opening: remixable name, watercolour portrait with a sketch underlay, dots that become a plane and a signature */
const meta = {
  title: 'App/FlightHero/Motion',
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

/**
 * the picture the dust paints, to tell whether it moved
 * @param canvasElement the story's root
 * @returns the dust canvas as an image URL, empty when there is no canvas
 */
const readDust = (canvasElement: HTMLElement): string =>
  canvasElement
    .querySelector<HTMLCanvasElement>('canvas:not(button canvas)')
    ?.toDataURL() ?? '';

/**
 * where the lake is drifted to, in the CSS `translate` it was given
 * @param canvasElement the story's root
 * @returns the lake's `translate`, empty when it rests
 */
const readSeaTranslate = (canvasElement: HTMLElement): string =>
  canvasElement.querySelector('picture')?.parentElement?.style.translate ?? '';

/** wait for the next animation frame, so anything scheduled for it has run */
const nextFrame = async (): Promise<void> => {
  await new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
};

/**
 * wait until the dust stops moving
 * @param canvasElement the story's root
 */
const waitForDustToSettle = async (
  canvasElement: HTMLElement,
): Promise<void> => {
  let previous = '';

  await waitFor(
    async () => {
      const current = readDust(canvasElement);
      const isSettled = current === previous;

      previous = current;
      await expect(isSettled).toBe(true);
    },
    { interval: SETTLE_INTERVAL_MS, timeout: SETTLE_TIMEOUT_MS },
  );
};

/** the dust leans with the pointer and settles */
export const DustLeansWithPointer: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  play: async (context) => {
    const section = context.canvas.getByRole('region', { name: LANDMARK });

    await waitForDustToSettle(context.canvasElement);

    const resting = readDust(context.canvasElement);

    await movePointer(context, section, FAR_RIGHT);
    await movePointer(context, section, FAR_RIGHT);

    await waitFor(async () =>
      expect(readDust(context.canvasElement)).not.toBe(resting),
    );
    await waitForDustToSettle(context.canvasElement);
  },
};

/** once the pointer has gone, the wind drops and the dust eases back to rest */
export const DustLeansBackWhenPointerLeaves: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  play: async (context) => {
    const section = context.canvas.getByRole('region', { name: LANDMARK });

    await movePointer(context, section, FAR_RIGHT);
    await waitForDustToSettle(context.canvasElement);

    const leaning = readDust(context.canvasElement);

    await leaveElement(context, section);

    await waitFor(async () =>
      expect(readDust(context.canvasElement)).not.toBe(leaning),
    );
  },
};

/** the lake drifts with the mouse and rests when it leaves */
export const SeaDriftsWithMouse: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  play: async (context) => {
    const section = context.canvas.getByRole('region', { name: LANDMARK });

    await movePointer(context, section, FAR_LEFT);
    await expect(readSeaTranslate(context.canvasElement)).not.toBe('');

    await leaveElement(context, section);
    await expect(readSeaTranslate(context.canvasElement)).toBe('');
  },
};

/** a touch leans the dust but leaves the lake still */
export const TouchLeavesSeaStill: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  play: async (context) => {
    const section = context.canvas.getByRole('region', { name: LANDMARK });
    const resting = readDust(context.canvasElement);

    await sendPointer(section, 'pointerMove', {
      ...FAR_RIGHT,
      pointerType: 'touch',
    });

    await waitFor(async () =>
      expect(readDust(context.canvasElement)).not.toBe(resting),
    );
    await expect(readSeaTranslate(context.canvasElement)).toBe('');
  },
};

/** with reduced motion the dust and the lake stay still */
export const NothingLeansWithReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  beforeEach: () => {
    preferReducedMotion(true);
  },
  play: async (context) => {
    const section = context.canvas.getByRole('region', { name: LANDMARK });
    const resting = readDust(context.canvasElement);

    await movePointer(context, section, FAR_RIGHT);
    await leaveElement(context, section);
    await nextFrame();

    await expect(readDust(context.canvasElement)).toBe(resting);
    await expect(readSeaTranslate(context.canvasElement)).toBe('');
  },
};

/** when the canvas cannot be drawn on, the hero still reads and stays quiet */
export const WithoutCanvasSurface: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  beforeEach: () => {
    spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  },
  play: async (context) => {
    const section = context.canvas.getByRole('region', { name: LANDMARK });

    await movePointer(context, section, FAR_RIGHT);
    await nextFrame();

    await expect(
      context.canvas.getByRole('heading', { level: 1 }),
    ).toBeVisible();
  },
};
