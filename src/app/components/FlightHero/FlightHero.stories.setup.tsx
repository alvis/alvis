import { spyOn } from 'storybook/test';

import type { Decorator } from '@storybook/react-vite';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion)';
const PAPER_FRAME = {
  background: 'var(--flight-paper)',
  color: 'var(--flight-ink)',
  minHeight: '100vh',
  paddingTop: 70,
};

// whether the visitor asked for less motion, as the page's media query reports it
const motionPreference = { isReduced: false };
const motionListeners = new Set<() => void>();
const reducedMotionQuery = {
  addEventListener: (_type: string, listener: () => void): void => {
    motionListeners.add(listener);
  },
  removeEventListener: (_type: string, listener: () => void): void => {
    motionListeners.delete(listener);
  },
  /** the visitor's current preference */
  get matches(): boolean {
    return motionPreference.isReduced;
  },
} as MediaQueryList;

/**
 * answer the page's reduced-motion query with the visitor's preference
 * @param isReduced whether the visitor asked for less motion
 */
export const preferReducedMotion = (isReduced: boolean): void => {
  const original = window.matchMedia.bind(window);

  spyOn(window, 'matchMedia').mockImplementation((query) =>
    query === REDUCED_MOTION_QUERY ? reducedMotionQuery : original(query),
  );
  motionPreference.isReduced = isReduced;
  motionListeners.forEach((listener) => {
    listener();
  });
};

/** synthetic pointers have no capture to claim, so the browser would refuse them */
const allowSyntheticPointers = (): void => {
  spyOn(Element.prototype, 'setPointerCapture').mockImplementation(
    () => undefined,
  );
};

/** every story starts with full motion and pointers the browser accepts */
export const prepare = (): void => {
  allowSyntheticPointers();
  preferReducedMotion(false);
};

/**
 * the hero as the page sets it: on paper, below the header
 * @param Story the story to frame
 * @returns the framed story
 */
export const withPaper: Decorator = (Story) => (
  <div style={PAPER_FRAME}>
    <Story />
  </div>
);
