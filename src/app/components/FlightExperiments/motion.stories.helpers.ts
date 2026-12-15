import { spyOn } from 'storybook/test';

/** make the page report that the visitor asked for less motion */
export const reduceMotion = (): void => {
  const original = window.matchMedia.bind(window);

  spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...original(query),
    matches: true,
  }));
};
