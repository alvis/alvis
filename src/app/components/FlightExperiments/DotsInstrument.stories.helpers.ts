import type { StoryContext } from '@storybook/react-vite';

type Interaction = Pick<StoryContext, 'userEvent'>;

const PRESS_FRACTION = 0.3;

/**
 * press on the dots, drag across them and let go
 * @param interaction the story's `userEvent`
 * @param interaction.userEvent drives the pointer
 * @param element the canvas to drag across
 * @param fraction how far to drag, as a fraction of the canvas width
 */
export const dragAcross = async (
  { userEvent }: Interaction,
  element: HTMLElement,
  fraction: number,
): Promise<void> => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const clientY = top + height / 2;
  const from = { clientX: left + width * PRESS_FRACTION, clientY };
  const to = { clientX: from.clientX + width * fraction, clientY };

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: element, coords: from },
    { target: element, coords: to },
    { keys: '[/MouseLeft]', target: element, coords: to },
  ]);
};

/**
 * press and release on the dots without moving
 * @param interaction the story's `userEvent`
 * @param interaction.userEvent drives the pointer
 * @param element the canvas to tap
 */
export const tap = async (
  { userEvent }: Interaction,
  element: HTMLElement,
): Promise<void> => {
  await userEvent.pointer({ keys: '[MouseLeft]', target: element });
};

/**
 * move the pointer over the dots without pressing
 * @param interaction the story's `userEvent`
 * @param interaction.userEvent drives the pointer
 * @param element the canvas to hover
 */
export const hoverOver = async (
  { userEvent }: Interaction,
  element: HTMLElement,
): Promise<void> => {
  await userEvent.pointer({ target: element });
};

/**
 * whether nothing has been drawn on a canvas
 * @param element the canvas to read
 * @returns true when it matches an empty canvas of the same size
 */
export const isBlank = (element: HTMLCanvasElement): boolean => {
  const empty = document.createElement('canvas');
  empty.width = element.width;
  empty.height = element.height;

  return element.toDataURL() === empty.toDataURL();
};

/**
 * wait for a short while, for stories that prove something does not happen
 * @param milliseconds how long to wait
 */
export const pause = async (milliseconds: number): Promise<void> => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });
};
