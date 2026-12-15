import type { StoryContext } from '@storybook/react-vite';

/** the part of the story context that drives the canvas */
type Interaction = Pick<StoryContext, 'canvas' | 'userEvent'>;

/**
 * clicks a link by its accessible name while keeping the browser from leaving
 * the story, and reports whether the link took the click over for client-side
 * navigation
 * @param interaction canvas and user events of the story
 * @param interaction.canvas canvas of the story
 * @param interaction.userEvent user events of the story
 * @param name accessible name of the link
 * @returns `true` when the link handled the click itself, `false` when it left
 * the browser to follow the href
 */
export const followLink = async (
  { canvas, userEvent }: Interaction,
  name: RegExp | string,
): Promise<boolean> => {
  let handled = false;
  const record = (event: MouseEvent): void => {
    handled = event.defaultPrevented;
    event.preventDefault();
  };

  document.addEventListener('click', record, { once: true });
  await userEvent.click(canvas.getByRole('link', { name }));

  return handled;
};
