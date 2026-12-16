import { describe, expect, it, vi } from 'vitest';

import { useFitName } from './useFitName';

vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  useEffect: (effect: () => void): void => {
    effect();
  },
}));

describe('hk:useFitName', () => {
  it('should leave the name alone before its elements have mounted', () => {
    // without its elements the effect must stop before it touches the document, which does not exist here
    expect(() => {
      useFitName({
        nameRef: { current: null },
        remixIndex: 0,
        titleRef: { current: null },
      });
    }).not.toThrow();
  });
});
