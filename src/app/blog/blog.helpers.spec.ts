import { describe, expect, it } from 'vitest';

import { createEssay } from './blog.fixtures';
import {
  formatEssayDate,
  getBlogHref,
  getReadNextEssay,
  sortNewestFirst,
  toIsoDate,
} from './blog.helpers';

describe('fn:getBlogHref', () => {
  it('should point at the index without a slug', () => {
    expect(getBlogHref()).toBe('/blog');
  });

  it('should point at the essay under /blog with a slug', () => {
    expect(getBlogHref('the-polite-agent')).toBe('/blog/the-polite-agent');
  });
});

describe('fn:formatEssayDate', () => {
  it('should print the day, full month and year', () => {
    expect(formatEssayDate('Jun 27, 2026')).toBe('27 June 2026');
  });

  it('should drop the zero padding of the day', () => {
    expect(formatEssayDate('May 02, 2025')).toBe('2 May 2025');
  });

  it('should return a date it cannot parse unchanged', () => {
    expect(formatEssayDate('sometime in spring')).toBe('sometime in spring');
  });
});

describe('fn:toIsoDate', () => {
  it('should produce a zero-padded calendar date', () => {
    expect(toIsoDate('May 2, 2025')).toBe('2025-05-02');
  });

  it('should return a date it cannot parse unchanged', () => {
    expect(toIsoDate('Smarch 40, 2025')).toBe('Smarch 40, 2025');
  });
});

describe('fn:sortNewestFirst', () => {
  const oldest = createEssay({ slug: 'oldest', date: 'Apr 16, 2025' });
  const middle = createEssay({ slug: 'middle', date: 'May 02, 2025' });
  const newest = createEssay({ slug: 'newest', date: 'Jun 27, 2026' });

  it('should order essays from the newest to the oldest', () => {
    expect(sortNewestFirst([middle, newest, oldest])).toEqual([
      newest,
      middle,
      oldest,
    ]);
  });

  it('should not reorder the list it was given', () => {
    const given = [oldest, newest, middle];

    sortNewestFirst(given);

    expect(given).toEqual([oldest, newest, middle]);
  });

  it('should keep the given order for essays of the same day', () => {
    const twin = createEssay({ slug: 'twin', date: 'May 02, 2025' });

    expect(sortNewestFirst([twin, middle])).toEqual([twin, middle]);
  });
});

describe('fn:getReadNextEssay', () => {
  const newest = createEssay({ slug: 'newest' });
  const older = createEssay({ slug: 'older' });
  const oldest = createEssay({ slug: 'oldest' });

  it('should offer the essay published just before the current one', () => {
    expect(getReadNextEssay([newest, older, oldest], 'newest')).toEqual(older);
  });

  it('should wrap from the oldest essay back to the newest', () => {
    expect(getReadNextEssay([newest, older, oldest], 'oldest')).toEqual(newest);
  });

  it('should offer nothing when the essay stands alone', () => {
    expect(getReadNextEssay([newest], 'newest')).toBeUndefined();
  });

  it('should offer nothing for an unknown slug', () => {
    expect(getReadNextEssay([newest, older], 'missing')).toBeUndefined();
  });
});
