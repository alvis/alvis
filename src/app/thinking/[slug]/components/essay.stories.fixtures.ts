import { essays } from '#content';

import type { Essay } from '#content';

/**
 * locates a published essay by slug for story fixtures, failing loudly when
 * the slug is missing so a renamed essay breaks the story instead of
 * rendering an empty page
 * @param slug route identifier from the published content set
 * @returns the matching essay
 */
export function getStoryEssay(slug: string): Essay {
  const match = essays.find((essay) => essay.slug === slug);
  if (!match) {
    throw new Error(`story fixture: no essay found for slug "${slug}"`);
  }

  return match;
}
