import { describe, expect, it, vi } from 'vitest';

import { joinClasses, prefersReducedMotion } from './motion';

describe('fn:joinClasses', () => {
  it('should join the class names that exist', () => {
    expect(joinClasses('a', undefined, 'b', '')).toBe('a b');
  });
});

describe('fn:prefersReducedMotion', () => {
  it.each([true, false])(
    'should report a visitor preference of %s',
    (matches) => {
      const matchMedia = vi.fn<(query: string) => { matches: boolean }>(() => ({
        matches,
      }));
      vi.stubGlobal('window', { matchMedia });

      expect(prefersReducedMotion()).toBe(matches);
      expect(matchMedia.mock.calls).toEqual([
        ['(prefers-reduced-motion: reduce)'],
      ]);
    },
  );
});
