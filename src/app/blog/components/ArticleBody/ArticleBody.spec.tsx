import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ArticleBody } from './ArticleBody';

import type { ContentBlock } from '#content';

const blocks: ContentBlock[] = [
  { kind: 'paragraph', text: 'Every essay opens somewhere.' },
  {
    kind: 'heading',
    level: 2,
    text: 'Memory is a product',
    emphasis: 'product',
  },
  { kind: 'heading', level: 2, text: 'Plain heading' },
  { kind: 'pull', text: 'Fewer unexplained decisions.' },
  {
    kind: 'code',
    language: 'typescript',
    caption: 'config.ts — one stack',
    source: 'export default {};',
  },
  { kind: 'paragraph', text: 'A second paragraph.' },
];

const html = renderToStaticMarkup(<ArticleBody blocks={blocks} />);

describe('rc:ArticleBody', () => {
  it('should number the section headings so they can be linked', () => {
    expect(html).toMatch(/<h2[^>]*id="section-1"/);
    expect(html).toMatch(/<h2[^>]*id="section-2"/);
  });

  it('should italicise the emphasised words of a heading and leave others plain', () => {
    expect(html).toMatch(/Memory is a <em[^>]*>product<\/em>/);
    expect(html).toContain('>Plain heading</h2>');
  });

  it('should render pull quotes as blockquotes', () => {
    expect(html).toMatch(
      /<blockquote[^>]*>Fewer unexplained decisions\.<\/blockquote>/,
    );
  });

  it('should render code verbatim in a focusable, labelled region with a copy button', () => {
    expect(html).toContain('<code>export default {};</code>');
    expect(html).toMatch(/<pre[^>]*role="region"[^>]*tabindex="0"/);
    expect(html).toContain('aria-labelledby="code-4-caption"');
    expect(html).toMatch(/<button[^>]*type="button"[^>]*>Copy<\/button>/);
  });

  it('should set the first paragraph apart from the following ones', () => {
    const classes = [...html.matchAll(/<p( class="[^"]*")?>/g)].map(
      ([, className]) => className,
    );

    expect(classes).toHaveLength(2);
    expect(classes[0]).toBeDefined();
    expect(classes[1]).toBeUndefined();
  });
});
