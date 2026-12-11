'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

import type {
  FC,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  RefObject,
} from 'react';

/** one category tab: its label and how many essays it holds */
export interface CategoryTab {
  /** category name, also the value passed to `onSelect` */
  label: string;
  /** zero-padded essay count shown beside the label */
  countLabel: string;
}

/** props accepted by `CategoryTabs` */
export type CategoryTabsProps = {
  /** id prefix for the tab elements, shared with the controlled panel */
  idBase: string;
  /** id of the tab panel every tab controls */
  panelId: string;
  /** tabs in display order */
  tabs: readonly CategoryTab[];
  /** label of the selected tab */
  activeCategory: string;
  /** called with the label of the tab the reader picks */
  onSelect: (category: string) => void;
};

/** moves the selection for each supported key, wrapping at either end */
const stepByKey: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const MARK_SIZE_PX = 12;

/**
 * underline tablist that filters the essay ledger. an accent underline with a
 * dot slides to the selected tab, a ghost underline follows the pointer, and
 * the strip scrolls horizontally on narrow screens with the selected tab kept
 * in view. follows the WAI-ARIA tabs pattern with automatic activation
 * @param props component props
 * @param props.idBase id prefix for the tab elements
 * @param props.panelId id of the controlled tab panel
 * @param props.tabs tabs in display order
 * @param props.activeCategory label of the selected tab
 * @param props.onSelect selection callback
 * @returns the tab strip
 */
export const CategoryTabs: FC<CategoryTabsProps> = ({
  idBase,
  panelId,
  tabs,
  activeCategory,
  onSelect,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const shouldFocusRef = useRef(false);

  useSelectedTabMarker(listRef, markerRef, activeCategory);
  useSelectedTabInView(scrollerRef, shouldFocusRef, activeCategory);

  const select = (category: string): void => {
    hideOverlay(ghostRef.current);
    if (category !== activeCategory) {
      onSelect(category);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const step = stepByKey[event.key];
    const index = tabs.findIndex(({ label }) => label === activeCategory);
    const next = step && tabs[step(index, tabs.length)];
    if (next) {
      event.preventDefault();
      shouldFocusRef.current = true;
      select(next.label);
    }
  };

  const handleTabEnter = (event: MouseEvent<HTMLButtonElement>): void =>
    event.currentTarget.getAttribute('aria-selected') === 'true'
      ? hideOverlay(ghostRef.current)
      : placeOverlay(ghostRef.current, event.currentTarget);

  return (
    <div
      className="ledger-tabs"
      ref={scrollerRef}
      onMouseLeave={() => hideOverlay(ghostRef.current)}>
      <div
        aria-label="Filter essays by theme"
        className="ledger-tablist"
        ref={listRef}
        role="tablist"
        onKeyDown={handleKeyDown}>
        <span aria-hidden="true" className="ledger-tab-ghost" ref={ghostRef} />
        <span
          aria-hidden="true"
          className="ledger-tab-marker"
          ref={markerRef}
        />
        {tabs.map((tab, index) => {
          const isSelected = tab.label === activeCategory;

          return (
            <button
              aria-controls={panelId}
              aria-selected={isSelected}
              className="ledger-tab"
              id={getTabId(idBase, index)}
              key={tab.label}
              role="tab"
              tabIndex={isSelected ? 0 : -1}
              type="button"
              onClick={() => select(tab.label)}
              onMouseEnter={handleTabEnter}>
              {renderTabMark(index)}
              <span>{tab.label}</span>
              <span className="ledger-tab-count">{tab.countLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * derives the element id of a tab, so the panel can reference its label
 * @param idBase id prefix shared by the tablist and its panel
 * @param index position of the tab
 * @returns the tab element id
 */
export function getTabId(idBase: string, index: number): string {
  return `${idBase}-tab-${index}`;
}

/**
 * keep the sliding marker over the selected tab, re-measuring whenever the
 * selection changes or the strip resizes (e.g. once webfonts load)
 * @param listRef the tablist
 * @param markerRef the sliding marker
 * @param activeCategory label of the selected tab
 */
function useSelectedTabMarker(
  listRef: RefObject<HTMLDivElement | null>,
  markerRef: RefObject<HTMLSpanElement | null>,
  activeCategory: string,
): void {
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return undefined;
    }

    const place = (): void =>
      placeOverlay(
        markerRef.current,
        list.querySelector<HTMLElement>('[aria-selected="true"]'),
      );
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);

    return () => observer.disconnect();
  }, [listRef, markerRef, activeCategory]);
}

/**
 * centre the selected tab in an overflowing strip and, after a keyboard
 * selection, move focus onto it
 * @param scrollerRef the horizontally scrolling strip
 * @param shouldFocusRef whether the selection came from the keyboard
 * @param activeCategory label of the selected tab
 */
function useSelectedTabInView(
  scrollerRef: RefObject<HTMLDivElement | null>,
  shouldFocusRef: RefObject<boolean>,
  activeCategory: string,
): void {
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !tab) {
      return;
    }

    if (scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollTo({
        left: tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2,
        behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches
          ? 'auto'
          : 'smooth',
      });
    }
    if (shouldFocusRef.current) {
      shouldFocusRef.current = false;
      tab.focus();
    }
  }, [scrollerRef, shouldFocusRef, activeCategory]);
}

/**
 * size and move an overlay (marker or ghost) onto a tab
 * @param overlay the absolutely positioned overlay
 * @param tab the tab to cover
 */
function placeOverlay(
  overlay: HTMLElement | null,
  tab: HTMLElement | null,
): void {
  if (overlay && tab) {
    overlay.style.width = `${tab.offsetWidth}px`;
    overlay.style.height = `${tab.offsetHeight}px`;
    overlay.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
    overlay.style.opacity = '1';
  }
}

/**
 * fade an overlay out without moving it
 * @param overlay the overlay to hide
 */
function hideOverlay(overlay: HTMLElement | null): void {
  if (overlay) {
    overlay.style.opacity = '0';
  }
}

/**
 * small geometric mark that distinguishes each tab, cycling through six shapes
 * @param index position of the tab
 * @returns decorative svg mark
 */
function renderTabMark(index: number): ReactElement {
  return (
    <svg
      aria-hidden="true"
      className="ledger-tab-mark"
      height={MARK_SIZE_PX}
      viewBox="0 0 12 12"
      width={MARK_SIZE_PX}>
      {renderMarkShape(index)}
    </svg>
  );
}

/**
 * pick the shape for a tab mark
 * @param index position of the tab
 * @returns the svg primitive for that position
 */
function renderMarkShape(index: number): ReactElement {
  const stroked = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 };
  const shapes: ReactElement[] = [
    <circle cx={6} cy={6} fill="currentColor" key="dot" r={3.6} />,
    <rect height={7.6} key="square" width={7.6} x={2.2} y={2.2} {...stroked} />,
    <path d="M6,1.2 L10.8,6 L6,10.8 L1.2,6 Z" key="diamond" {...stroked} />,
    <circle cx={6} cy={6} key="ring" r={4} {...stroked} />,
    <path d="M1.5,10 L6,2 L10.5,10 Z" key="triangle" {...stroked} />,
    <path d="M1.5,6 H10.5 M6,1.5 V10.5" key="cross" {...stroked} />,
  ];

  return shapes[index % shapes.length] ?? <></>;
}
