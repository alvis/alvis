import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { TopicTabs } from './TopicTabs';

import type { TopicTab } from '../FlightEntries/FlightEntries.helpers';

const TAB_COUNT = 3;

const tabs: TopicTab[] = [
  { label: 'All', count: 3, symbol: '✳' },
  { label: 'Systems', count: 2, symbol: '✧' },
  { label: 'Product', count: 1, symbol: '⌂' },
];

const render = (activeTopic: string, visibleCount = TAB_COUNT): string =>
  renderToStaticMarkup(
    <TopicTabs
      activeTopic={activeTopic}
      idBase="topic"
      panelId="panel"
      tabs={tabs}
      visibleCount={visibleCount}
      onSelect={vi.fn()}
    />,
  );

describe('rc:TopicTabs', () => {
  it('should expose a labelled tablist with one tab per topic', () => {
    const html = render('All');

    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Filter writing by topic"');
    expect(html.match(/role="tab"/g)).toHaveLength(TAB_COUNT);
  });

  it('should make the selected tab the only tab stop', () => {
    const html = render('Systems');

    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html.match(/tabindex="-1"/g)).toHaveLength(2);
    expect(html).toMatch(/aria-selected="true"[^>]*id="topic-tab-1"/);
  });

  it('should tie every tab to the panel it controls', () => {
    expect(render('All').match(/aria-controls="panel"/g)).toHaveLength(
      TAB_COUNT,
    );
  });

  it('should show the zero-padded count of each tab and word it for screen readers', () => {
    const html = render('All');

    expect(html).toContain('>03</sup>');
    expect(html).toContain(' 2 essays');
    expect(html).toContain(' 1 essay<');
  });

  it('should announce how many pieces the selection shows in a polite status', () => {
    expect(render('Product', 1)).toMatch(
      /<p[^>]*aria-live="polite"[^>]*role="status"[^>]*>1 piece<\/p>/,
    );
  });
});
