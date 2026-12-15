import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { createEssay } from '../../blog.fixtures';

import { FlightLog } from './FlightLog';

const essays = [
  createEssay({
    slug: 'oldest',
    title: 'The Oldest Essay',
    date: 'Apr 16, 2025',
    category: 'Product',
    readingTime: '6 min',
  }),
  createEssay({
    slug: 'newest',
    image: '/images/flight/the-polite-agent.webp',
    title: 'The Newest Essay',
    date: 'Jun 27, 2026',
    category: 'Systems',
    readingTime: '8 min',
  }),
];

const TAB_COUNT = 3;

const html = renderToStaticMarkup(<FlightLog essays={essays} />);

describe('rc:FlightLog', () => {
  it('should title the page Flight log', () => {
    expect(html).toMatch(/<h1[^>]*>Flight <em[^>]*>log\.<\/em><\/h1>/);
  });

  it('should list every essay as a link to its /blog page, newest first', () => {
    expect(
      [...html.matchAll(/<a[^>]*href="(\/blog\/[^"]+)"/g)].map(
        ([, href]) => href,
      ),
    ).toEqual(['/blog/newest', '/blog/oldest']);
  });

  it('should name each row link after its title and describe it by date and topic', () => {
    expect(html).toContain('aria-labelledby="flight-newest-title"');
    expect(html).toContain(
      'aria-describedby="flight-newest-date flight-newest-info"',
    );
    expect(html).toContain('<time');
    expect(html).toContain('dateTime="2026-06-27"');
    expect(html).toContain('27 June 2026');
    expect(html).toContain('Systems · 8 min');
  });

  it('should hide the folio numbers and arrows from assistive technology', () => {
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/aria-hidden="true"[^>]*>02<\/span>/);
    expect(html).toMatch(/aria-hidden="true"[^>]*>↗<\/span>/);
  });

  it('should add tabs for All and each topic with their counts', () => {
    expect(html.match(/role="tab"/g)).toHaveLength(TAB_COUNT);
    expect(html).toContain('>02</sup>');
    expect(html).toContain('2 pieces');
  });

  it('should put the watercolour plate of the lead row on the first essay only', () => {
    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html).toContain('images%2Fflight%2Fthe-polite-agent.webp');
  });

  it('should link back to the home page and out to X', () => {
    expect(html).toContain('href="/"');
    expect(html).toContain('href="https://x.com/alvvst"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
