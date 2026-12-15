import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Landing } from './index';

const { pathname } = vi.hoisted(() => ({ pathname: vi.fn(() => '/blog') }));
vi.mock('next/navigation', () => ({ usePathname: pathname }));

describe('layout:Landing', () => {
  it('provides a skip link, the flight route and both social profiles', () => {
    const html = renderToStaticMarkup(
      <Landing>
        <main id="main-content">Hello</main>
      </Landing>,
    );
    expect(html).toContain('href="#main-content"');
    for (const href of [
      '/#story',
      '/#random',
      '/blog',
      '/#projects',
      '/#contact',
      'https://x.com/alvvst',
      'https://github.com/alvis',
    ]) {
      expect(html).toContain('href="' + href + '"');
    }
    expect(html).toContain('aria-current="page"');
  });
  it('keeps secondary routes discoverable from the journal', () => {
    const html = renderToStaticMarkup(
      <Landing>
        <main>Journal</main>
      </Landing>,
    );
    expect(html).toContain('<footer');
    for (const href of ['/now', '/work', '/about']) {
      expect(html).toContain('href="' + href + '"');
    }
  });
  it('leaves room for the interactive footer on the homepage', () => {
    pathname.mockReturnValueOnce('/').mockReturnValueOnce('/');
    const html = renderToStaticMarkup(
      <Landing>
        <main>Home</main>
        <footer>Contact</footer>
      </Landing>,
    );
    expect(html.match(/<footer/g)).toHaveLength(1);
  });
});
