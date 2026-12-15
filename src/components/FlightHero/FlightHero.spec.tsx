import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FlightHero } from './FlightHero';

const CONSUMER_CLASS = 'consumer';

const markup = renderToStaticMarkup(<FlightHero />);
const customised = renderToStaticMarkup(
  <FlightHero aria-label="Introduction" className={CONSUMER_CLASS} />,
);

const getTags = (html: string, tagName: string): string[] =>
  [...html.matchAll(new RegExp(`<${tagName}\\b[^>]*>`, 'g'))].map(
    ([tag]) => tag,
  );

describe('rc:FlightHero', () => {
  describe('heading', () => {
    it('should render a single page heading', () => {
      expect(getTags(markup, 'h1')).toHaveLength(1);
    });

    it('should read as the greeting with the name for assistive tech', () => {
      const heading = /<h1\b[\s\S]*?<\/h1>/.exec(markup)?.[0] ?? '';

      expect(heading).toEqual(
        expect.stringMatching(/Hi, I’m[\s\S]*<span[^>]*>Alvis\.<\/span>/),
      );
    });

    it('should hide the decorative remixed letters from assistive tech', () => {
      expect(markup).toEqual(
        expect.stringMatching(/<span aria-hidden="true"[^>]*><b[^>]*>A<\/b>/),
      );
    });
  });

  describe('links', () => {
    it('should send the story call to action to the home story anchor', () => {
      expect(getTags(markup, 'a')).toEqual(
        expect.arrayContaining([expect.stringContaining('href="/#story"')]),
      );
    });

    it('should open X in a new tab without leaking the opener', () => {
      const link = getTags(markup, 'a').find((tag) =>
        tag.includes('https://x.com/alvvst'),
      );

      expect(link).toEqual(
        expect.stringMatching(/rel="noopener noreferrer"[^>]*target="_blank"/),
      );
    });

    it('should announce that X opens in a new tab', () => {
      expect(markup).toEqual(expect.stringContaining('X (opens in a new tab)'));
    });

    it('should link the two ventures it names', () => {
      expect(getTags(markup, 'a')).toEqual(
        expect.arrayContaining([
          expect.stringContaining('href="https://amino.ai/"'),
          expect.stringContaining('href="#future"'),
        ]),
      );
    });
  });

  describe('portrait', () => {
    it('should describe the watercolour portrait', () => {
      expect(getTags(markup, 'img')).toEqual(
        expect.arrayContaining([
          expect.stringContaining('alt="Watercolour portrait of Alvis Tang'),
        ]),
      );
    });

    it('should treat the sketch layer as decoration', () => {
      const sketch = getTags(markup, 'img').find((tag) =>
        tag.includes('portrait-sketch'),
      );

      expect(sketch).toEqual(expect.stringContaining('alt=""'));
    });

    it('should offer the sketch toggle in its resting state', () => {
      expect(getTags(markup, 'button')).toEqual(
        expect.arrayContaining([
          expect.stringContaining('aria-pressed="false"'),
        ]),
      );
    });
  });

  describe('dots', () => {
    it('should name the dots control after the shape it shows', () => {
      expect(getTags(markup, 'button')).toEqual(
        expect.arrayContaining([
          expect.stringContaining('aria-label="Dots drawn as'),
        ]),
      );
    });

    it('should keep both canvases out of the accessibility tree', () => {
      const canvases = getTags(markup, 'canvas');

      expect(canvases).toHaveLength(2);
      expect(canvases.every((tag) => tag.includes('aria-hidden="true"'))).toBe(
        true,
      );
    });
  });
});

describe('FlightHero output and props', () => {
  describe('output', () => {
    it('should embed no frame and ship no script', () => {
      expect([getTags(markup, 'iframe'), getTags(markup, 'script')]).toEqual([
        [],
        [],
      ]);
    });
  });

  describe('props', () => {
    it('should add a consumer class next to its own', () => {
      expect(getTags(customised, 'section')).toEqual([
        expect.stringMatching(/class="\S+ consumer"/),
      ]);
    });

    it('should forward section attributes', () => {
      expect(getTags(customised, 'section')).toEqual([
        expect.stringContaining('aria-label="Introduction"'),
      ]);
    });

    it('should not invent a class when the consumer gives none', () => {
      expect(getTags(markup, 'section')).toEqual([
        expect.stringMatching(/class="\S+"/),
      ]);
    });
  });
});
