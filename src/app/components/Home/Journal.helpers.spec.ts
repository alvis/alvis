import { describe, expect, it } from 'vitest';

import { pickFeatures } from './Journal.helpers';

const essays = [
  { slug: 'first', title: 'First: a subtitle', date: 'Jun 27, 2026' },
  { slug: 'second', title: 'Second', date: 'May 02, 2025' },
] as const;

describe('fn:pickFeatures', () => {
  it('should pair each passage with its essay in curated order', () => {
    expect(
      pickFeatures(essays, [
        ['second', 'a second passage'],
        ['first', 'a first passage'],
      ]),
    ).toEqual([
      {
        slug: 'second',
        quote: 'a second passage',
        title: 'Second',
        date: '2 May 2025',
        isoDate: '2025-05-02',
      },
      {
        slug: 'first',
        quote: 'a first passage',
        title: 'First',
        date: '27 June 2026',
        isoDate: '2026-06-27',
      },
    ]);
  });

  it('should leave out a passage whose essay is not published', () => {
    expect(pickFeatures(essays, [['draft', 'unpublished passage']])).toEqual(
      [],
    );
  });
});
