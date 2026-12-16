import { describe, expect, it } from 'vitest';

import { getRelatedEssays, getSectionAnchor } from './navigation';

import type { Essay } from './essays';

// --- CONSTANTS --- //

const BASE_ESSAY: Essay = {
  slug: 'base',
  title: 'Base',
  date: 'May 1, 2026',
  category: 'Systems',
  summary: 'summary',
  image: '/images/flight/lunch.webp',
  imageAlt: 'alt',
  readingTime: '5 min',
  tags: [],
  body: [],
};

const HARNESS: Essay = {
  ...BASE_ESSAY,
  slug: 'harness',
  title: 'Harness',
  category: 'Notebook',
  tags: ['Agents', 'Engineering'],
  body: [
    { kind: 'paragraph', text: 'Lede.' },
    { kind: 'heading', level: 2, text: 'I. The loop' },
    { kind: 'pull', text: 'Quote.' },
    { kind: 'heading', level: 2, text: 'II. Memory', emphasis: 'Memory' },
  ],
};

const DEMOS: Essay = {
  ...BASE_ESSAY,
  slug: 'demos',
  title: 'Demos',
  category: 'Agents',
  tags: ['Reliability', 'Engineering'],
};

const TOOLS: Essay = {
  ...BASE_ESSAY,
  slug: 'tools',
  title: 'Tools',
  category: 'Product',
  tags: ['Open source', 'Design work'],
};

const POLITE: Essay = {
  ...BASE_ESSAY,
  slug: 'polite',
  title: 'Polite',
  category: 'Agents',
  tags: ['Agent design'],
};

// --- TEST SUITES --- //

describe('fn:getSectionAnchor', () => {
  it('should number section anchors from one', () => {
    expect(getSectionAnchor(0)).toBe('section-1');
    expect(getSectionAnchor(4)).toBe('section-5');
  });
});

describe('fn:getRelatedEssays', () => {
  it('should relate essays that share a singularised theme word from tags or category', () => {
    const related = getRelatedEssays([HARNESS, DEMOS, POLITE], 'harness');

    expect(related).toEqual([
      { slug: 'demos', title: 'Demos', sharedWord: 'agent' },
      { slug: 'polite', title: 'Polite', sharedWord: 'agent' },
    ]);
  });

  it('should label a pair with the first shared word of the earlier essay', () => {
    const forwards = getRelatedEssays([HARNESS, DEMOS], 'harness');
    const backwards = getRelatedEssays([HARNESS, DEMOS], 'demos');

    expect(forwards[0]?.sharedWord).toBe('agent');
    expect(backwards[0]?.sharedWord).toBe('agent');
  });

  it('should ignore generic and short words such as work, open, and source', () => {
    const related = getRelatedEssays(
      [TOOLS, { ...POLITE, tags: ['Open work', 'Source'] }],
      'tools',
    );

    expect(related).toEqual([]);
  });

  it('should order related essays by their position in the catalog', () => {
    const related = getRelatedEssays([DEMOS, HARNESS, POLITE], 'harness');

    expect(related.map(({ slug }) => slug)).toEqual(['demos', 'polite']);
  });

  it('should return no related essays for an unknown slug', () => {
    expect(getRelatedEssays([HARNESS, DEMOS], 'missing')).toEqual([]);
  });
});
