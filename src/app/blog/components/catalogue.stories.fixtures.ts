import { createEssay } from '../blog.fixtures';

/** essay filed between the other two, carrying a theme shared with `newerEssay`, and an external source */
export const middleEssay = createEssay({
  slug: 'middle',
  title: 'The Middle Essay',
  date: 'May 02, 2025',
  category: 'Systems',
  readingTime: '8 min',
  imageAlt: 'Two friends at lunch.',
  tags: ['Memory', 'Agents'],
  links: [{ href: 'https://presetter.dev/', label: 'Explore Presetter' }],
});

/** the most recent essay */
export const newerEssay = createEssay({
  slug: 'newer',
  title: 'The Newer Essay',
  date: 'Jun 27, 2026',
  category: 'Product',
  readingTime: '6 min',
  tags: ['Memory'],
});

/** the oldest essay */
export const olderEssay = createEssay({
  slug: 'older',
  title: 'The Older Essay',
  date: 'Apr 16, 2025',
  category: 'Systems',
  tags: ['Design'],
});

/** three essays in no particular order */
export const catalogue = [olderEssay, middleEssay, newerEssay];
