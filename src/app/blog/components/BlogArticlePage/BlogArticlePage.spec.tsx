import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { essays } from '#content';

import { BlogArticlePage } from './BlogArticlePage';

describe('rc:BlogArticlePage', () => {
  it('should render the essay of a known slug inside the main landmark', () => {
    const [essay] = essays;
    const html = renderToStaticMarkup(
      <BlogArticlePage slug={essay?.slug ?? ''} />,
    );

    expect(html).toMatch(/<main[^>]*id="main-content"[^>]*tabindex="-1"/);
    expect(html).toContain(essay?.title.replace(/&/g, '&amp;'));
  });

  it('should hand an unknown slug to the not-found page', () => {
    expect(() =>
      renderToStaticMarkup(<BlogArticlePage slug="missing" />),
    ).toThrow();
  });
});
