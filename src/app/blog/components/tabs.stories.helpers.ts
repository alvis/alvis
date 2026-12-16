import type { StoryContext } from '@storybook/react-vite';

/** the part of the story context that drives the canvas */
type Interaction = Pick<StoryContext, 'canvas' | 'userEvent'>;

/**
 * clicks a topic tab
 * @param interaction canvas and user events of the story
 * @param interaction.canvas canvas of the story
 * @param interaction.userEvent user events of the story
 * @param name accessible name of the tab
 */
export const clickTab = async (
  { canvas, userEvent }: Interaction,
  name: RegExp | string,
): Promise<void> => {
  await userEvent.click(canvas.getByRole('tab', { name }));
};

/**
 * moves the focus onto the selected tab, the only tab stop of the tablist
 * @param interaction user events of the story
 * @param interaction.userEvent user events of the story
 */
export const focusSelectedTab = async ({
  userEvent,
}: Pick<StoryContext, 'userEvent'>): Promise<void> => {
  await userEvent.tab();
};

/**
 * presses a key on whatever holds the focus
 * @param interaction user events of the story
 * @param interaction.userEvent user events of the story
 * @param key key sequence in `userEvent.keyboard` notation, e.g. `{Home}`
 */
export const pressKey = async (
  { userEvent }: Pick<StoryContext, 'userEvent'>,
  key: string,
): Promise<void> => {
  await userEvent.keyboard(key);
};
