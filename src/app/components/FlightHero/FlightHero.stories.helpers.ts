import { fireEvent } from 'storybook/test';

import type { StoryContext } from '@storybook/react-vite';

/** what an interaction helper drives the hero with */
export type Interaction = Pick<StoryContext, 'canvas' | 'userEvent'>;

/** the pointer events a helper can send straight to an element */
export type PointerEventName =
  'pointerCancel' | 'pointerDown' | 'pointerMove' | 'pointerUp';

/** where a pointer is, in the page */
export interface PointerPlace {
  /** across the window, in CSS pixels */
  clientX: number;
  /** down the window, in CSS pixels */
  clientY: number;
}

/**
 * the control that turns the dots
 * @param canvas the story's queries
 * @returns the dots button
 */
export const findDots = (canvas: Interaction['canvas']): HTMLElement =>
  canvas.getByRole('button', { name: /dots drawn as/i });

/**
 * click the button that remixes the name
 * @param context the story's queries and user
 * @param context.canvas the queries that find the hero's parts
 * @param context.userEvent the user that drives them
 */
export const remixName = async ({
  canvas,
  userEvent,
}: Interaction): Promise<void> => {
  await userEvent.click(canvas.getByRole('button', { name: /remix my name/i }));
};

/**
 * click the button that swaps the portrait for its sketch
 * @param context the story's queries and user
 * @param context.canvas the queries that find the hero's parts
 * @param context.userEvent the user that drives them
 */
export const toggleSketch = async ({
  canvas,
  userEvent,
}: Interaction): Promise<void> => {
  await userEvent.click(canvas.getByRole('button', { name: /sketch/i }));
};

/**
 * focus the dots, then press keys
 * @param context the story's queries and user
 * @param context.canvas the queries that find the hero's parts
 * @param context.userEvent the user that drives them
 * @param keys keys in user-event notation, such as `{ArrowRight}`
 */
export const pressOnDots = async (
  { canvas, userEvent }: Interaction,
  keys: string,
): Promise<void> => {
  findDots(canvas).focus();
  await userEvent.keyboard(keys);
};

/**
 * tap the dots with the mouse
 * @param context the story's queries and user
 * @param context.canvas the queries that find the hero's parts
 * @param context.userEvent the user that drives them
 */
export const tapDots = async ({
  canvas,
  userEvent,
}: Interaction): Promise<void> => {
  await userEvent.click(findDots(canvas));
};

/**
 * press on the dots, drag sideways and let go
 * @param context the story's queries and user
 * @param context.canvas the queries that find the hero's parts
 * @param context.userEvent the user that drives them
 * @param travelPx how far to drag, positive to the right
 */
export const dragDots = async (
  { canvas, userEvent }: Interaction,
  travelPx: number,
): Promise<void> => {
  const dots = findDots(canvas);
  const { left, top } = dots.getBoundingClientRect();
  const start = { clientX: left, clientY: top };

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: dots, coords: start },
    { coords: { ...start, clientX: start.clientX + travelPx } },
    { keys: '[/MouseLeft]' },
  ]);
};

/**
 * send a pointer event straight to an element
 * @param target the element to send it to
 * @param name which pointer event
 * @param init the event's details
 */
export const sendPointer = async (
  target: Element,
  name: PointerEventName,
  init: PointerEventInit,
): Promise<void> => {
  await fireEvent[name](target, init);
};

/**
 * move the mouse over an element
 * @param context the story's user
 * @param context.userEvent the user that drives the pointer
 * @param target the element to move over
 * @param place where the pointer is
 */
export const movePointer = async (
  { userEvent }: Pick<Interaction, 'userEvent'>,
  target: Element,
  place: PointerPlace,
): Promise<void> => {
  await userEvent.pointer({ target, coords: place });
};

/**
 * take the mouse off an element
 * @param context the story's user
 * @param context.userEvent the user that drives the pointer
 * @param target the element to leave
 */
export const leaveElement = async (
  { userEvent }: Pick<Interaction, 'userEvent'>,
  target: Element,
): Promise<void> => {
  await userEvent.unhover(target);
};
