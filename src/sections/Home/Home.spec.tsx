import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { essays } from '#content';

import { Journal } from './Journal';
import { ProjectBar, Projects } from './Projects';
import { Scenery } from './Scenery';
import { Story } from './Story';

describe('Personal homepage', () => {
  it('links every published essay in reading order and only published essays', () => {
    const html = renderToStaticMarkup(<Journal />);
    const archive = html.split('<ol>')[1] ?? '';
    const links = [...archive.matchAll(/href="\/blog\/([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(links).toEqual(essays.map((essay) => essay.slug));
    expect(html).toContain('href="/blog"');
  });
  it('connects the work bar and personal story to the project pitches', () => {
    const html = renderToStaticMarkup(
      <>
        <ProjectBar />
        <Story />
        <Projects />
      </>,
    );
    for (const id of ['amino', 'contexta', 'future', 'presetter']) {
      expect(html).toContain('href="#' + id + '"');
      expect(html).toContain('<details id="' + id + '"');
    }
    expect(html).toContain('Two friends talking over lunch');
  });
  it('offers three separately labelled sun controls', () => {
    for (const scene of ['harbour', 'forest', 'inlet'] as const) {
      const html = renderToStaticMarkup(<Scenery scene={scene} />);
      expect(html).toContain('type="range"');
      expect(html).toContain('Move the sun over the ' + scene);
    }
  });
});
