import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { essays } from '#content';

import { BlogIndexPage } from './BlogIndexPage';

const html = renderToStaticMarkup(<BlogIndexPage />);

describe('rc:BlogIndexPage', () => {
  it('should provide the one main landmark the skip link targets', () => {
    expect(html).toMatch(/<main[^>]*id="main-content"[^>]*tabindex="-1"/);
    expect(html.match(/<main/g)).toHaveLength(1);
  });

  it('should list every published essay once', () => {
    expect(html.match(/href="\/blog\/[^"]+"/g)).toHaveLength(essays.length);
  });
});
