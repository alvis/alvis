import { fireEvent } from 'storybook/test';

import type { StoryContext } from '@storybook/react-vite';

/** the part of the story context that drives the canvas */
type Interaction = Pick<StoryContext, 'canvas' | 'userEvent'>;

/**
 * Follows in-page fragment links without unloading the browser test frame.
 * A real fragment navigation reloads the story iframe, so the click is
 * handled after every page listener has seen it: the address and the
 * `hashchange` event move exactly as the browser would move them.
 * @returns cleanup that stops following and clears the fragment
 */
export const holdFragmentNavigation = (): (() => void) => {
  const follow = (event: MouseEvent): void => {
    const link =
      event.target instanceof Element
        ? event.target.closest('a[href^="#"]')
        : null;
    if (!link) {
      return;
    }
    event.preventDefault();
    if (
      !event.ctrlKey &&
      !event.metaKey &&
      link.getAttribute('href') !== window.location.hash
    ) {
      window.history.pushState(null, '', link.getAttribute('href'));
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  };
  window.addEventListener('click', follow);

  return () => {
    window.removeEventListener('click', follow);
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search,
    );
  };
};

/**
 * clicks a link by its accessible name
 * @param interaction canvas and user events of the story
 * @param interaction.canvas canvas of the story
 * @param interaction.userEvent user events of the story
 * @param name accessible name of the link
 */
export const clickLink = async (
  { canvas, userEvent }: Interaction,
  name: RegExp | string,
): Promise<void> => {
  await userEvent.click(canvas.getByRole('link', { name }));
};

/**
 * clicks the summary that opens or closes a project
 * @param interaction canvas and user events of the story
 * @param interaction.canvas canvas of the story
 * @param interaction.userEvent user events of the story
 * @param name accessible name of the summary
 */
export const toggleProject = async (
  { canvas, userEvent }: Interaction,
  name: RegExp | string,
): Promise<void> => {
  await userEvent.click(
    canvas.getByText(name, { selector: 'summary, summary *' }),
  );
};

/**
 * picks a featured writing by its title
 * @param interaction canvas and user events of the story
 * @param interaction.canvas canvas of the story
 * @param interaction.userEvent user events of the story
 * @param title accessible name of the writing's button
 */
export const selectWriting = async (
  { canvas, userEvent }: Interaction,
  title: RegExp | string,
): Promise<void> => {
  await userEvent.click(canvas.getByRole('button', { name: title }));
};

/**
 * focuses a sun control and sets its time of day. The test driver cannot step
 * a range input by arrow key, so the step the browser would make is applied
 * as the control's own change event.
 * @param interaction canvas of the story
 * @param interaction.canvas canvas of the story
 * @param scene landscape that names the sun control
 * @param time new time of day, from 0 to 100
 */
export const adjustSun = async (
  { canvas }: Pick<StoryContext, 'canvas'>,
  scene: string,
  time: number,
): Promise<void> => {
  const slider = canvas.getByRole('slider', {
    name: 'Move the sun over the ' + scene,
  });
  slider.focus();
  await fireEvent.change(slider, { target: { value: String(time) } });
};
