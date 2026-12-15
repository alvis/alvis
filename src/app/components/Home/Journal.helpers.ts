import { formatEssayDate, toIsoDate } from '../../blog/blog.helpers';

import type { Essay } from '#content';

import type { Feature } from './FeaturedWriting';

/** the part of a published essay that a featured piece reads */
export type FeaturedEssay = Pick<Essay, 'date' | 'slug' | 'title'>;

/** a featured essay slug with the passage that represents it */
export type FeatureQuote = readonly [slug: string, quote: string];

/**
 * Pair each curated passage with its published essay, in curated order.
 * A passage whose essay is not published is left out rather than shown
 * with a dead link.
 * @param essays published essays
 * @param quotes curated passages by essay slug
 * @returns featured pieces ready for the reading selector
 */
export function pickFeatures(
  essays: readonly FeaturedEssay[],
  quotes: readonly FeatureQuote[],
): Feature[] {
  return quotes.flatMap(([slug, quote]) => {
    const essay = essays.find((item) => item.slug === slug);

    return essay
      ? [
          {
            slug,
            quote,
            title: essay.title.replace(/:.*/su, ''),
            date: formatEssayDate(essay.date),
            isoDate: toIsoDate(essay.date),
          },
        ]
      : [];
  });
}
