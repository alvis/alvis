import { essays } from '#content';

import { AUTHOR_NAME, getBlogHref, toIsoDate } from './blog.helpers';

import type { Metadata } from 'next';

const SITE_SUFFIX = AUTHOR_NAME;
const INDEX_TITLE = `Flight log - ${SITE_SUFFIX}`;
const INDEX_DESCRIPTION =
  'Flight log: essays by Alvis Tang on context-aware AI, agents, provenance, meaningful work, and design, newest first.';
const MAX_DESCRIPTION_LENGTH = 160;
const DESCRIPTION_BODY_LENGTH = 159;

/**
 * shortens an essay summary to a search-snippet length at a word boundary
 * @param summary full essay summary
 * @returns the summary unchanged when short enough, otherwise trimmed to the
 * last whole word and closed with an ellipsis
 */
export function getEssayDescription(summary: string): string {
  return summary.length > MAX_DESCRIPTION_LENGTH
    ? `${summary.slice(0, summary.slice(0, DESCRIPTION_BODY_LENGTH).lastIndexOf(' '))}…`
    : summary;
}

/**
 * lists the route params of every published essay for static export
 * @returns one `{ slug }` entry per essay
 */
export function getEssayParams(): Array<{ slug: string }> {
  return essays.map((essay) => ({ slug: essay.slug }));
}

/**
 * metadata of the Flight log index; `/thinking` serves the same page, so both
 * routes declare the `/blog` path as canonical
 */
export const indexMetadata: Metadata = {
  title: INDEX_TITLE,
  description: INDEX_DESCRIPTION,
  alternates: { canonical: getBlogHref() },
  openGraph: {
    title: INDEX_TITLE,
    description: INDEX_DESCRIPTION,
    type: 'website',
    url: getBlogHref(),
  },
};

/**
 * metadata of one essay; `/thinking/[slug]` serves the same page, so both
 * routes declare the `/blog/[slug]` path as canonical
 * @param slug essay slug from the route
 * @returns Next.js metadata, a not-found title for an unknown slug
 */
export function getEssayMetadata(slug: string): Metadata {
  const essay = essays.find((item) => item.slug === slug);

  if (!essay) {
    return { title: `Essay not found - ${SITE_SUFFIX}` };
  }

  const title = `${essay.title} - ${SITE_SUFFIX}`;
  const description = getEssayDescription(essay.summary);

  return {
    title,
    description,
    keywords: essay.tags,
    alternates: { canonical: getBlogHref(slug) },
    openGraph: {
      title,
      description,
      type: 'article',
      url: getBlogHref(slug),
      publishedTime: toIsoDate(essay.date),
      authors: [AUTHOR_NAME],
      tags: essay.tags,
      images: [{ url: essay.image, alt: essay.imageAlt }],
    },
  };
}

/** route input used by Next for both canonical and legacy essay URLs */
export interface EssayRouteProps {
  readonly params: Promise<{ slug: string }>;
}

/**
 * resolve the route before emitting its search and social preview
 * @param props route parameters
 * @param props.params asynchronous slug supplied by Next
 * @returns metadata for the requested essay
 */
export async function getRouteMetadata({
  params,
}: EssayRouteProps): Promise<Metadata> {
  return getEssayMetadata((await params).slug);
}
