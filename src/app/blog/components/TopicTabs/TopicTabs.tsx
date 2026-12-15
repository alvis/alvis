'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

import {
  formatPieceCount,
  formatTabCount,
} from '../FlightEntries/FlightEntries.helpers';

import { getTabId, getTabIndexForKey } from './TopicTabs.helpers';
import styles from './TopicTabs.module.css';

import type { FC, KeyboardEvent, RefObject } from 'react';

import type { TopicTab } from '../FlightEntries/FlightEntries.helpers';

/** props accepted by `TopicTabs` */
export type TopicTabsProps = {
  /** id prefix of the tab elements, shared with the panel they control */
  idBase: string;
  /** id of the tab panel every tab controls */
  panelId: string;
  /** tabs in display order */
  tabs: readonly TopicTab[];
  /** label of the selected tab */
  activeTopic: string;
  /** number of essays on show under the selected tab */
  visibleCount: number;
  /** called with the label of the tab the reader picks */
  onSelect: (topic: string) => void;
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * classic underline tabs that filter the Flight log by topic. each tab shows a
 * glyph, its label and a zero-padded count; a rust marker with a dot slides to
 * the selected tab, and the strip scrolls sideways on narrow screens. follows
 * the WAI-ARIA tabs pattern with automatic activation: the selected tab is the
 * only tab stop, arrows wrap around, Home and End jump to either end. a live
 * count announces how many pieces the selection shows
 * @param props component props
 * @param props.idBase id prefix of the tab elements
 * @param props.panelId id of the controlled tab panel
 * @param props.tabs tabs in display order
 * @param props.activeTopic label of the selected tab
 * @param props.visibleCount number of essays on show
 * @param props.onSelect selection callback
 * @returns the tab bar
 */
export const TopicTabs: FC<TopicTabsProps> = ({
  idBase,
  panelId,
  tabs,
  activeTopic,
  visibleCount,
  onSelect,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useMarkerOnSelectedTab(listRef, activeTopic);
  useSelectedTabInView(listRef, activeTopic);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const current = tabs.findIndex(({ label }) => label === activeTopic);
    const target = getTabIndexForKey(event.key, current, tabs.length);
    const next = target === undefined ? undefined : tabs[target];

    if (target !== undefined && next) {
      event.preventDefault();
      tabRefs.current[target]?.focus({ preventScroll: true });
      onSelect(next.label);
    }
  };

  return (
    <div className={styles.bar}>
      <div
        aria-label="Filter writing by topic"
        className={styles.list}
        ref={listRef}
        role="tablist"
        onKeyDown={handleKeyDown}>
        {tabs.map((tab, index) => {
          const isSelected = tab.label === activeTopic;

          return (
            <button
              aria-controls={panelId}
              aria-selected={isSelected}
              className={styles.tab}
              id={getTabId(idBase, index)}
              key={tab.label}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              role="tab"
              tabIndex={isSelected ? 0 : -1}
              type="button"
              onClick={() => onSelect(tab.label)}>
              <i aria-hidden="true" className={styles.symbol}>
                {tab.symbol}
              </i>
              {tab.label}
              <sup aria-hidden="true" className={styles.count}>
                {formatTabCount(tab.count)}
              </sup>
              <span className={styles.srOnly}>
                {` ${tab.count} ${tab.count === 1 ? 'essay' : 'essays'}`}
              </span>
            </button>
          );
        })}
        <span aria-hidden="true" className={styles.runway} />
      </div>
      <p aria-live="polite" className={styles.status} role="status">
        {formatPieceCount(visibleCount)}
      </p>
    </div>
  );
};

/**
 * keeps the sliding marker under the selected tab, measuring again whenever
 * the selection changes or the strip resizes (for instance once webfonts load)
 * @param listRef the tablist that holds the tabs and the marker
 * @param activeTopic label of the selected tab
 */
function useMarkerOnSelectedTab(
  listRef: RefObject<HTMLDivElement | null>,
  activeTopic: string,
): void {
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return undefined;
    }

    const place = (): void => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (tab) {
        list.style.setProperty(
          '--marker',
          `${tab.offsetLeft + tab.offsetWidth / 2}px`,
        );
        list.style.setProperty('--span', `${tab.offsetWidth}px`);
        list.dataset.ready = 'true';
      }
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);

    return () => observer.disconnect();
  }, [listRef, activeTopic]);
}

/**
 * centres the selected tab when the strip overflows, so a tab picked on a
 * narrow screen never hides behind the edge
 * @param listRef the tablist
 * @param activeTopic label of the selected tab
 */
function useSelectedTabInView(
  listRef: RefObject<HTMLDivElement | null>,
  activeTopic: string,
): void {
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>('[aria-selected="true"]');

    if (list && tab && list.scrollWidth > list.clientWidth) {
      list.scrollTo({
        left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
        behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches
          ? 'auto'
          : 'smooth',
      });
    }
  }, [listRef, activeTopic]);
}
