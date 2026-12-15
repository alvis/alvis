import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { createEssay } from '../../blog.fixtures';

import { BlogArticle } from './BlogArticle';

const essay = createEssay({
  slug: 'middle',
  title: 'The Middle Essay',
  date: 'May 02, 2025',
  category: 'Systems',
  readingTime: '8 min',
  imageAlt: 'Two friends at lunch.',
  tags: ['Memory', 'Agents'],
  links: [{ href: 'https://presetter.dev/', label: 'Explore Presetter' }],
});
const newer = createEssay({
  slug: 'newer',
  title: 'The Newer Essay',
  date: 'Jun 27, 2026',
  tags: ['Memory'],
});
const older = createEssay({
  slug: 'older',
  title: 'The Older Essay',
  date: 'Apr 16, 2025',
  tags: ['Design'],
});
const essays = [older, essay, newer];

const html = renderToStaticMarkup(
  <BlogArticle essay={essay} essays={essays} />,
);

describe('rc:BlogArticle', () => {
  it('should lead with a way back to the index', () => {
    expect(html).toMatch(/<a[^>]*href="\/blog"[^>]*>.*All writing/);
  });

  it('should head the page with topic, date, reading time, title and byline', () => {
    expect(html).toContain('Systems');
    expect(html).toContain('dateTime="2025-05-02"');
    expect(html).toContain('2 May 2025');
    expect(html).toContain('8 min read');
    expect(html).toMatch(/<h1[^>]*>The Middle Essay<\/h1>/);
    expect(html).toContain('By Alvis Tang');
  });

  it('should show the watercolour with its own description', () => {
    expect(html).toMatch(/<img[^>]*alt="Two friends at lunch\."/);
    expect(html).toContain('images%2Fflight%2Flunch.webp');
  });

  it('should list the themes and open external sources in a new tab', () => {
    expect(html).toContain('aria-label="Themes"');
    expect(html).toMatch(
      /<a[^>]*href="https:\/\/presetter\.dev\/"[^>]*rel="noopener noreferrer"[^>]*target="_blank"/,
    );
    expect(html).toContain('(opens in a new tab)');
  });

  it('should link related essays by a shared theme word to their /blog pages', () => {
    expect(html).toContain('Related reading');
    expect(html).toMatch(/<a[^>]*href="\/blog\/newer"[^>]*>.*memory/s);
  });

  it('should offer the next older essay under Read next', () => {
    expect(html).toMatch(
      /<a[^>]*href="\/blog\/older"[^>]*>.*Read next.*The Older Essay/s,
    );
  });

  it('should close with a way back and a link to X', () => {
    expect(html).toContain('href="https://x.com/alvvst"');
    expect(html.match(/href="\/blog"/g)).toHaveLength(2);
  });
});
