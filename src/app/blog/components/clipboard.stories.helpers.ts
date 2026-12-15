import { fn, spyOn } from 'storybook/test';

import type { StoryContext } from '@storybook/react-vite';

import type { ClipboardWriter } from './CopyableCode/CopyableCode.helpers';

/** the part of the story context that drives the canvas */
type Interaction = Pick<StoryContext, 'canvas' | 'userEvent'>;

/** records what the page asks the clipboard to write */
export const clipboard = { writeText: fn<ClipboardWriter['writeText']>() };

/** lets the page write to the clipboard and records the text */
export const allowClipboard = (): void => {
  clipboard.writeText.mockResolvedValue(undefined);
  spyOn(navigator.clipboard, 'writeText').mockImplementation(
    clipboard.writeText,
  );
};

/** makes the browser refuse every clipboard write */
export const refuseClipboard = (): void => {
  clipboard.writeText.mockRejectedValue(
    new DOMException('denied', 'NotAllowedError'),
  );
  spyOn(navigator.clipboard, 'writeText').mockImplementation(
    clipboard.writeText,
  );
};

/**
 * clicks the copy button of a code listing, whatever it currently says
 * @param interaction canvas and user events of the story
 * @param interaction.canvas canvas of the story
 * @param interaction.userEvent user events of the story
 * @param caption caption of the listing, to tell listings apart on one canvas
 */
export const clickCopy = async (
  { canvas, userEvent }: Interaction,
  caption?: string,
): Promise<void> => {
  await userEvent.click(
    canvas.getByRole('button', { name: /^cop(y|ied)/i, description: caption }),
  );
};

/**
 * reaches the copy button with the keyboard and activates it
 * @param interaction user events of the story
 * @param interaction.userEvent user events of the story
 */
export const copyWithKeyboard = async ({
  userEvent,
}: Pick<StoryContext, 'userEvent'>): Promise<void> => {
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
};
