import { describe, expect, it } from 'vitest';

import { essays } from '#content';

import {
  getEssayDescription,
  getEssayMetadata,
  getEssayParams,
  getRouteMetadata,
  indexMetadata,
} from './blog.metadata';

describe('fn:getEssayDescription', () => {
  it('should keep a summary that fits a search snippet', () => {
    expect(getEssayDescription('A short summary.')).toBe('A short summary.');
  });

  it('should cut a long summary at a word boundary and close with an ellipsis', () => {
    const summary = `${'word '.repeat(60)}end`;
    const description = getEssayDescription(summary);

    expect(description).toBe(`${'word '.repeat(30)}word…`);
  });
});

describe('fn:getEssayParams', () => {
  it('should list one static route per published essay', () => {
    expect(getEssayParams()).toEqual(essays.map(({ slug }) => ({ slug })));
  });
});

describe('article previews', () => {
  it('should use a distinct cover for each published route', () => {
    const covers = getEssayParams().map(
      ({ slug }) => getEssayMetadata(slug).openGraph?.images,
    );
    expect(new Set(covers.map((images) => JSON.stringify(images))).size).toBe(
      covers.length,
    );
  });
});

describe('archive canonical', () => {
  it('should declare /blog as the canonical URL', () => {
    expect(indexMetadata.alternates).toEqual({ canonical: '/blog' });
  });
});

describe('fn:getEssayMetadata', () => {
  const [essay] = essays;

  it('should resolve route parameters to the canonical /blog URL, also for its /thinking alias', async () => {
    const metadata = await getRouteMetadata({
      params: Promise.resolve({ slug: essay?.slug ?? '' }),
    });
    expect(metadata.alternates).toEqual({
      canonical: `/blog/${essay?.slug}`,
    });
  });

  it('should publish the essay as an article by the author with its plate as image', () => {
    expect(getEssayMetadata(essay?.slug ?? '').openGraph).toMatchObject({
      type: 'article',
      authors: ['Alvis Tang'],
      images: [
        {
          url: `/images/flight/${essay?.slug}.webp`,
          alt: essay?.imageAlt,
        },
      ],
    });
  });

  it('should title an unknown slug as not found without a canonical URL', () => {
    expect(getEssayMetadata('missing')).toEqual({
      title: 'Essay not found - Alvis Tang',
    });
  });
});
