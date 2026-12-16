import type { Essay } from '#content';

/**
 * builds an essay for tests, overriding only what a case cares about
 * @param overrides fields that differ from the plain essay
 * @returns a complete essay
 */
export function createEssay(overrides: Partial<Essay> = {}): Essay {
  return {
    slug: 'plain-essay',
    title: 'A Plain Essay',
    date: 'Jun 27, 2026',
    category: 'Systems',
    summary: 'A short summary.',
    image: '/images/flight/lunch.webp',
    imageAlt: 'Lunch by the lake.',
    readingTime: '4 min',
    tags: ['Memory'],
    body: [{ kind: 'paragraph', text: 'Every essay opens somewhere.' }],
    ...overrides,
  };
}
