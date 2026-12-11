import { describe, expect, it } from 'vitest';

import {
  ALL_CATEGORY,
  listCategoryTabs,
  padCount,
  toLedgerEntries,
  toLedgerRows,
} from './EssayLedger.helpers';

import type { Essay } from '#content';

const makeEssay = (overrides: Partial<Essay> & Pick<Essay, 'slug'>): Essay => ({
  title: `Title of ${overrides.slug}`,
  date: 'Jan 01, 2026',
  category: 'Systems',
  summary: 'A summary.',
  image: `/images/blog/${overrides.slug}.webp`,
  imageAlt: 'An illustration.',
  readingTime: '5 min',
  tags: [],
  body: [],
  ...overrides,
});

const essays: Essay[] = [
  makeEssay({ slug: 'a', date: 'Jun 27, 2026', category: 'Open source' }),
  makeEssay({ slug: 'b', date: 'May 18, 2026', category: 'Systems' }),
  makeEssay({ slug: 'c', date: 'Apr 02, 2026', category: 'Agents' }),
  makeEssay({ slug: 'd', date: 'May 19, 2025', category: 'Systems' }),
  makeEssay({ slug: 'e', date: 'May 02, 2025', category: 'Agents' }),
];

describe('fn:padCount', () => {
  it('should pad single digits to two places', () => {
    expect(padCount(7)).toBe('07');
  });

  it('should leave two-digit counts unchanged', () => {
    expect(padCount(12)).toBe('12');
  });
});

describe('fn:toLedgerEntries', () => {
  it('should number entries in list order and derive year, thumb and figure', () => {
    const result = toLedgerEntries(essays.slice(0, 2));

    expect(result).toEqual([
      expect.objectContaining({
        slug: 'a',
        number: '01',
        year: '2026',
        thumb: '/images/blog/thumbs/a-thumb.webp',
        assetKey: 'a-thumb',
        figure: expect.stringMatching(/^Fig\. 1 — /),
      }),
      expect.objectContaining({
        slug: 'b',
        number: '02',
        year: '2026',
        figure: expect.stringMatching(/^Fig\. 2 — /),
      }),
    ]);
  });
});

describe('fn:listCategoryTabs', () => {
  it('should list All first, then categories in order of first appearance with counts', () => {
    expect(listCategoryTabs(essays)).toEqual([
      { label: ALL_CATEGORY, countLabel: '05' },
      { label: 'Open source', countLabel: '01' },
      { label: 'Systems', countLabel: '02' },
      { label: 'Agents', countLabel: '02' },
    ]);
  });
});

describe('fn:toLedgerRows', () => {
  const entries = toLedgerEntries(essays);

  it('should match every row and mark the first row of each year under All', () => {
    const rows = toLedgerRows(entries, ALL_CATEGORY);

    expect(
      rows.map(({ entry, isMatch, isFirstOfYear }) => [
        entry.slug,
        isMatch,
        isFirstOfYear,
      ]),
    ).toEqual([
      ['a', true, true],
      ['b', true, false],
      ['c', true, false],
      ['d', true, true],
      ['e', true, false],
    ]);
  });

  it('should mark year openers among matching rows only when filtered', () => {
    const rows = toLedgerRows(entries, 'Agents');

    expect(
      rows.map(({ entry, isMatch, isFirstOfYear }) => [
        entry.slug,
        isMatch,
        isFirstOfYear,
      ]),
    ).toEqual([
      ['a', false, false],
      ['b', false, false],
      ['c', true, true],
      ['d', false, false],
      ['e', true, true],
    ]);
  });

  it('should keep a year opener when an earlier same-year row is filtered out', () => {
    const rows = toLedgerRows(entries, 'Systems');

    expect(rows.find(({ entry }) => entry.slug === 'b')?.isFirstOfYear).toBe(
      true,
    );
  });
});
