'use client';

import { useEffect, useState } from 'react';

import {
  measureReadingPosition,
  readStopBoundaries,
} from './ReadingLedger.helpers';

import type { RefObject } from 'react';

/** share of the viewport height where the reading line sits */
const READING_LINE_RATIO = 0.5;

/**
 * tracks which rail stop the reader is on while the page scrolls. measuring
 * is throttled to one pass per animation frame. progress is handed to
 * `renderProgress` on every pass so callers can paint it straight onto the
 * DOM without re-rendering; only a change of stop updates React state
 * @param rootRef element containing the essay prose
 * @param renderProgress paints the passed fraction of the rail, from 0 to 1; keep it referentially stable
 * @returns index of the rail stop being read
 */
export function useReadingPosition(
  rootRef: RefObject<HTMLElement | null>,
  renderProgress: (progress: number) => void,
): number {
  const [stopIndex, setStopIndex] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }

    // NOTE: holds the pending frame so scroll bursts schedule one measurement
    let frame = 0;
    const measure = (): void => {
      frame = 0;
      const boundaries = readStopBoundaries(root);
      if (!boundaries.length) {
        return;
      }

      const position = measureReadingPosition(
        boundaries,
        window.innerHeight * READING_LINE_RATIO,
      );
      renderProgress(position.progress);
      setStopIndex(position.stopIndex);
    };
    const schedule = (): void => {
      frame ||= requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [rootRef, renderProgress]);

  return stopIndex;
}
