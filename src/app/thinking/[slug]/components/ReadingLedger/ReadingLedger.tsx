'use client';

import Link from 'next/link';
import { useCallback, useRef } from 'react';

import { EssayPlate } from '#components';
import { useReveal } from '#hooks';

import { readStopBoundaries } from './ReadingLedger.helpers';
import { useReadingPosition } from './useReadingPosition';

import type { FC, MouseEvent, PropsWithChildren } from 'react';

import type { EssaySection } from '#content';

/** props accepted by `ReadingLedger` */
export type ReadingLedgerProps = PropsWithChildren<{
  /** essay slug selecting the rail plate */
  slug: string;
  /** engraved caption under the rail plate, e.g. `Fig. 3 — the loop` */
  figureCaption: string;
  /**
   * rail stops in reading order: the opening, each section, the themes. the
   * children must render a `[data-prose]` element holding one
   * `[data-section]` per section, and an element id for every stop anchor
   */
  stops: readonly EssaySection[];
}>;

/** where a jump puts the target, measured down from the reading line */
const JUMP_OFFSET_PX = 8;

/** multiplier turning a 0–1 progress into a percentage */
const PERCENT = 100;

/** decimal digits kept in the fill transform scale */
const SCALE_DIGITS = 4;

/**
 * reading shell of an essay page. on wide screens a sticky left rail carries
 * the back link, the essay's plate and caption, and the section stops with a
 * scroll-driven fill and percentage read; on narrow screens a sticky top bar
 * shows the current section and progress, and the back link sits above the
 * essay. also reveals every `[data-reveal]` descendant as it scrolls in
 * @param props inputs listed below
 * @param props.slug essay slug selecting the rail plate
 * @param props.figureCaption caption under the rail plate
 * @param props.stops rail stops in reading order
 * @param props.children essay column content
 * @returns essay reading layout
 */
export const ReadingLedger: FC<ReadingLedgerProps> = ({
  slug,
  figureCaption,
  stops,
  children,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const railPercentRef = useRef<HTMLParagraphElement>(null);
  const barFillRef = useRef<HTMLSpanElement>(null);
  const barPercentRef = useRef<HTMLSpanElement>(null);

  useReveal(rootRef);

  const renderProgress = useCallback((progress: number): void => {
    const percent = `${Math.round(progress * PERCENT)}%`;
    const scale = progress.toFixed(SCALE_DIGITS);
    railFillRef.current?.style.setProperty('transform', `scaleY(${scale})`);
    barFillRef.current?.style.setProperty('transform', `scaleX(${scale})`);
    railPercentRef.current?.replaceChildren(percent);
    barPercentRef.current?.replaceChildren(percent);
  }, []);

  const readingIndex = useReadingPosition(rootRef, renderProgress);
  const activeIndex = Math.min(readingIndex, stops.length - 1);

  const jumpToStop = (
    event: MouseEvent<HTMLAnchorElement>,
    index: number,
    anchor: string,
  ): void => {
    const root = rootRef.current;
    const boundary = root ? readStopBoundaries(root)[index] : undefined;
    if (boundary === undefined) {
      return;
    }

    event.preventDefault();
    const isReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.scrollBy({
      top: boundary - window.innerHeight / 2 + JUMP_OFFSET_PX,
      behavior: isReducedMotion ? 'instant' : 'smooth',
    });
    document.getElementById(anchor)?.focus({ preventScroll: true });
    // NOTE: keeps the section link shareable, which the prevented default would have done
    window.history.replaceState(null, '', `#${anchor}`);
  };

  return (
    <div ref={rootRef}>
      <div aria-hidden="true" className="ledger-progress-bar">
        <span className="ledger-progress-bar-label">
          {stops[activeIndex]?.title}
        </span>
        <span className="ledger-progress-bar-track">
          <span className="ledger-progress-bar-fill" ref={barFillRef} />
        </span>
        <span className="ledger-progress-bar-percent" ref={barPercentRef} />
      </div>

      <div className="ledger-article-shell">
        <aside aria-label="Reading rail" className="ledger-rail">
          <Link className="ledger-back" href="/thinking">
            <span aria-hidden="true">←</span> The ledger
          </Link>
          <div className="ledger-rail-plate">
            <EssayPlate active slug={slug} />
          </div>
          <p className="ledger-rail-caption">{figureCaption}</p>

          <nav aria-label="Essay sections" className="ledger-rail-stops">
            <span aria-hidden="true" className="ledger-rail-track" />
            <span
              aria-hidden="true"
              className="ledger-rail-fill"
              ref={railFillRef}
            />
            <ol>
              {stops.map(({ anchor, title }, index) => (
                <li key={anchor}>
                  <a
                    aria-current={
                      index === activeIndex ? 'location' : undefined
                    }
                    className="ledger-rail-stop"
                    data-state={describeStop(index, activeIndex)}
                    href={`#${anchor}`}
                    onClick={(event) => jumpToStop(event, index, anchor)}>
                    <span aria-hidden="true" className="ledger-rail-dot" />
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <p
            aria-hidden="true"
            className="ledger-rail-percent"
            ref={railPercentRef}
          />
        </aside>

        <div className="ledger-article-column">
          <Link className="ledger-back" href="/thinking">
            <span aria-hidden="true">←</span> The ledger
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * names a rail stop's state relative to the stop being read
 * @param index position of the stop on the rail
 * @param activeIndex position of the stop being read
 * @returns `current`, `passed`, or `ahead`
 */
function describeStop(
  index: number,
  activeIndex: number,
): 'current' | 'passed' | 'ahead' {
  if (index === activeIndex) {
    return 'current';
  }

  return index < activeIndex ? 'passed' : 'ahead';
}
