'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { useReveal } from '#hooks';

import { CategoryTabs, getTabId } from '../CategoryTabs';
import { EssayPreview } from '../EssayPreview';
import { LedgerRow } from '../LedgerRow';

import {
  ALL_CATEGORY,
  categoryDescriptionByLabel,
  listCategoryTabs,
  padCount,
  toLedgerEntries,
  toLedgerRows,
} from './EssayLedger.helpers';

import type { FC, FocusEvent, MouseEvent, RefObject } from 'react';

import type { Essay } from '#content';

/** props accepted by `EssayLedger` */
export type EssayLedgerProps = {
  /** essays to list, newest first */
  essays: readonly Essay[];
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const CAPTION_KEYFRAMES: Keyframe[] = [
  { opacity: 0, transform: 'translateY(6px)', filter: 'blur(3px)' },
  { opacity: 1, transform: 'none', filter: 'blur(0)' },
];
const CAPTION_TIMING: KeyframeAnimationOptions = {
  duration: 520,
  easing: 'cubic-bezier(.22,1,.36,1)',
};
/** the window follows the pointer at this fraction of its travel */
const FOLLOW_RATIO = 0.6;
/** pointer offset from the aside's top at which the window rests */
const FOLLOW_ORIGIN_PX = 200;
const FOLLOW_MIN_PX = -20;
const FOLLOW_MAX_PX = 260;

/**
 * the essay ledger: underline category tabs with a caption, the ledger rows,
 * and a sticky preview window that mirrors the hovered or focused row.
 * owns the selected category and the hot row; rows and the preview are
 * presentational
 * @param props component props
 * @param props.essays essays to list
 * @returns the filterable ledger
 */
export const EssayLedger: FC<EssayLedgerProps> = ({ essays }) => {
  const idBase = useId();
  const panelId = `${idBase}-panel`;
  const rootRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState(ALL_CATEGORY);
  const [hotSlug, setHotSlug] = useState<string | null>(null);
  const entries = useMemo(() => toLedgerEntries(essays), [essays]);
  const tabs = useMemo(() => listCategoryTabs(essays), [essays]);
  const rows = toLedgerRows(entries, category);
  const matches = rows.filter(({ isMatch }) => isMatch);
  const previewEntry =
    entries.find(({ slug }) => slug === hotSlug) ??
    matches[0]?.entry ??
    entries[0];

  useReveal(rootRef);
  useCaptionReplay(captionRef, category);

  const selectCategory = (next: string): void => {
    setCategory(next);
    setHotSlug(null);
  };
  const clearHot = (): void => {
    setHotSlug(null);
    windowRef.current?.style.removeProperty('transform');
  };
  const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      clearHot();
    }
  };
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>): void =>
    followPointer(windowRef.current, event.clientY);

  return (
    <div className="ledger" ref={rootRef}>
      <section className="site-shell" data-d={900} data-reveal="up">
        <CategoryTabs
          activeCategory={category}
          idBase={idBase}
          panelId={panelId}
          tabs={tabs}
          onSelect={selectCategory}
        />
        <div aria-live="polite" className="ledger-caption" ref={captionRef}>
          <p className="ledger-caption-text">
            {categoryDescriptionByLabel[category]}
          </p>
          <p className="ledger-caption-count">
            {padCount(matches.length)} of {padCount(entries.length)} notes
          </p>
        </div>
      </section>

      <section
        aria-labelledby={getTabId(
          idBase,
          tabs.findIndex(({ label }) => label === category),
        )}
        className="ledger-panel site-shell"
        id={panelId}
        role="tabpanel">
        <div
          className="ledger-rows"
          onBlur={handleBlur}
          onMouseLeave={clearHot}
          onMouseMove={handleMouseMove}>
          {rows.map(({ entry, isMatch, isFirstOfYear }) => (
            <LedgerRow
              entry={entry}
              isDimmed={hotSlug !== null && hotSlug !== entry.slug}
              isFirstOfYear={isFirstOfYear}
              isHot={hotSlug === entry.slug}
              isMatch={isMatch}
              key={entry.slug}
              onActivate={setHotSlug}
            />
          ))}
        </div>
        {previewEntry && (
          <EssayPreview
            active={previewEntry}
            entries={entries}
            ref={windowRef}
          />
        )}
      </section>
    </div>
  );
};

/**
 * replay the caption's entrance whenever the category changes (not on mount)
 * @param captionRef the caption row
 * @param category selected category label
 */
function useCaptionReplay(
  captionRef: RefObject<HTMLDivElement | null>,
  category: string,
): void {
  const shownCategoryRef = useRef(category);

  useEffect(() => {
    const caption = captionRef.current;
    if (shownCategoryRef.current === category) {
      return undefined;
    }

    shownCategoryRef.current = category;
    if (!caption || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      return undefined;
    }

    const animation = caption.animate(CAPTION_KEYFRAMES, CAPTION_TIMING);

    return () => animation.cancel();
  }, [captionRef, category]);
}

/**
 * slide the preview window toward the pointer's height within its aside; the
 * stylesheet pins it in place under reduced motion
 * @param previewWindow the moving window
 * @param pointerY pointer position in viewport coordinates
 */
function followPointer(
  previewWindow: HTMLElement | null,
  pointerY: number,
): void {
  const aside = previewWindow?.parentElement;
  if (previewWindow && aside) {
    const travel =
      (pointerY - aside.getBoundingClientRect().top - FOLLOW_ORIGIN_PX) *
      FOLLOW_RATIO;
    const offset = Math.min(FOLLOW_MAX_PX, Math.max(FOLLOW_MIN_PX, travel));
    previewWindow.style.transform = `translateY(${Math.round(offset)}px)`;
  }
}
