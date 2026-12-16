'use client';

import { useEffect } from 'react';

import {
  getAvailableWidthPx,
  getFittedFontSizePx,
  isOverflowing,
} from './FlightHero.fitName.helpers';

import type { RefObject } from 'react';

/** inputs for `useFitName` */
export interface UseFitNameParams {
  /** remeasure when the selected typefaces change */
  remixIndex: number;
  /** wrapper whose `--name-size` custom property carries the name's font size */
  nameRef: RefObject<HTMLElement | null>;
  /** the heading that must not overflow its column */
  titleRef: RefObject<HTMLElement | null>;
}

/**
 * shrink the name only as far as needed so the heading never overflows its
 * column, whichever fonts are in play. The stylesheet's own size is used
 * whenever it already fits.
 * @param params hook inputs
 * @param params.remixIndex current letter combination
 * @param params.nameRef wrapper that owns `--name-size`
 * @param params.titleRef heading to measure
 */
export const useFitName = ({
  nameRef,
  titleRef,
  remixIndex,
}: UseFitNameParams): void => {
  useEffect(() => {
    const name = nameRef.current;
    const title = titleRef.current;

    if (!name || !title) {
      return undefined;
    }

    const measurement = document.createRange();

    const fit = (): void => {
      name.style.removeProperty('--name-size');
      measurement.selectNodeContents(title);

      const availablePx = getAvailableWidthPx(
        title.clientWidth,
        window.innerWidth,
      );
      const actualPx = measurement.getBoundingClientRect().width;

      if (isOverflowing(availablePx, actualPx)) {
        const fontSizePx = Number.parseFloat(getComputedStyle(title).fontSize);

        name.style.setProperty(
          '--name-size',
          `${getFittedFontSizePx(fontSizePx, availablePx, actualPx)}px`,
        );
      }
    };
    // Resizing the letters can change the wrapper height. Measure on the
    // next frame so we never change layout inside the observer callback.
    let frame = 0;
    const scheduleFit = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const observer = new ResizeObserver(scheduleFit);

    observer.observe(name);
    fit();
    document.fonts.addEventListener('loadingdone', scheduleFit);

    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', scheduleFit);
      cancelAnimationFrame(frame);
    };
  }, [nameRef, titleRef, remixIndex]);
};
