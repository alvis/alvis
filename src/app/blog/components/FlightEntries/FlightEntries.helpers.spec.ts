import { describe, expect, it } from 'vitest';

import { createEssay } from '../../blog.fixtures';

import {
  ALL_TOPIC,
  filterEntries,
  formatPieceCount,
  formatTabCount,
  getFlightEntries,
  getTopicTabs,
} from './FlightEntries.helpers';

const essays = [
  createEssay({
    slug: 'oldest',
    title: 'Oldest',
    date: 'Apr 16, 2025',
    category: 'Product',
  }),
  createEssay({
    slug: 'newest',
    title: 'Newest',
    date: 'Jun 27, 2026',
    category: 'Systems',
  }),
  createEssay({
    slug: 'middle',
    title: 'Middle',
    date: 'May 02, 2025',
    category: 'Systems',
  }),
];

describe('fn:getFlightEntries', () => {
  it('should list the newest essay first and number from the oldest', () => {
    expect(
      getFlightEntries(essays).map(({ slug, number }) => ({ slug, number })),
    ).toEqual([
      { slug: 'newest', number: '03' },
      { slug: 'middle', number: '02' },
      { slug: 'oldest', number: '01' },
    ]);
  });

  it('should prepare the printed date, link and plate of each row', () => {
    expect(getFlightEntries(essays)[1]).toEqual({
      slug: 'middle',
      href: '/blog/middle',
      title: 'Middle',
      number: '02',
      date: '2 May 2025',
      isoDate: '2025-05-02',
      topic: 'Systems',
      readingTime: '4 min',
      image: '/images/flight/lunch.webp',
    });
  });
});

describe('fn:getTopicTabs', () => {
  it('should put All first, then the topics alphabetically, each with its count', () => {
    expect(
      getTopicTabs(getFlightEntries(essays)).map(({ label, count }) => ({
        label,
        count,
      })),
    ).toEqual([
      { label: 'All', count: 3 },
      { label: 'Product', count: 1 },
      { label: 'Systems', count: 2 },
    ]);
  });

  it('should give each tab its own glyph and start over after the last one', () => {
    const many = Array.from({ length: 6 }, (_, index) =>
      createEssay({ slug: `essay-${index}`, category: `Topic ${index}` }),
    );

    expect(
      getTopicTabs(getFlightEntries(many)).map(({ symbol }) => symbol),
    ).toEqual(['✳', '✧', '⌂', '◇', '❧', '✳', '✧']);
  });
});

describe('fn:filterEntries', () => {
  const entries = getFlightEntries(essays);

  it('should keep every row for All', () => {
    expect(filterEntries(entries, ALL_TOPIC)).toEqual(entries);
  });

  it('should keep only the rows of the topic, in order', () => {
    expect(filterEntries(entries, 'Systems').map(({ slug }) => slug)).toEqual([
      'newest',
      'middle',
    ]);
  });

  it('should keep nothing for a topic without essays', () => {
    expect(filterEntries(entries, 'Life')).toEqual([]);
  });
});

describe('fn:formatPieceCount', () => {
  it('should use the singular for one piece', () => {
    expect(formatPieceCount(1)).toBe('1 piece');
  });

  it('should use the plural otherwise', () => {
    expect(formatPieceCount(7)).toBe('7 pieces');
  });
});

describe('fn:formatTabCount', () => {
  it('should pad a single digit to two', () => {
    expect(formatTabCount(4)).toBe('04');
  });

  it('should leave two digits as they are', () => {
    expect(formatTabCount(12)).toBe('12');
  });
});
