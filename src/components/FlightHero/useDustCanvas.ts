'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';

import { createDust, isMobileViewport, paintDust, stepWind } from './dustField';
import { createRandom } from './random';

import type { RefObject } from 'react';

import type { Speck } from './dustField';

/** inputs for `useDustCanvas` */
export interface UseDustCanvasParams {
  /** keep the dust still when true */
  isReducedMotion: boolean;
}

/** what a component needs to render and steer the dust */
export interface DustCanvasControls {
  /** attach to the canvas the dust is drawn on */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** lean the waves towards a wind, about -1 (left) to 1 (right) */
  leanTowards: (wind: number) => void;
}

const DUST_SEED = 20_260_102;
const MAX_PIXEL_RATIO = 2;

/** how to steer the wind, and how to stop easing it */
interface WindLean {
  /** lean the waves towards a wind, about -1 (left) to 1 (right) */
  leanTowards: (wind: number) => void;
  /** cancel the easing in progress */
  stop: () => void;
}

/** inputs for `useWindLean` */
interface WindLeanParams extends UseDustCanvasParams {
  /** redraw the dust at the current wind */
  paint: () => void;
  /** the wind the dust is drawn with */
  windRef: RefObject<number>;
}

/**
 * ease the wind towards a target, one frame at a time, until it settles
 * @param params hook inputs
 * @param params.isReducedMotion keep the dust still when true
 * @param params.paint redraw the dust at the current wind
 * @param params.windRef the wind the dust is drawn with
 * @returns a function to steer the wind and one to stop easing
 */
const useWindLean = ({
  isReducedMotion,
  paint,
  windRef,
}: WindLeanParams): WindLean => {
  const targetRef = useRef(0);
  const frameRef = useRef(0);

  const leanTowards = useCallback(
    (wind: number): void => {
      if (isReducedMotion) {
        return;
      }

      targetRef.current = wind;

      if (frameRef.current) {
        return;
      }

      const step = (): void => {
        const next = stepWind(windRef.current, targetRef.current);

        windRef.current = next.wind;
        paint();
        frameRef.current = next.isSettling ? requestAnimationFrame(step) : 0;
      };

      frameRef.current = requestAnimationFrame(step);
    },
    [isReducedMotion, paint, windRef],
  );

  const stop = useCallback((): void => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
  }, []);

  return useMemo(() => ({ leanTowards, stop }), [leanTowards, stop]);
};

/**
 * draw the pigment dust behind the portrait and let it lean with the pointer
 * @param params hook inputs
 * @param params.isReducedMotion keep the dust still when true
 * @returns the canvas ref and a function to steer the wind
 */
export const useDustCanvas = ({
  isReducedMotion,
}: UseDustCanvasParams): DustCanvasControls => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dustRef = useRef<readonly Speck[]>([]);
  const windRef = useRef(0);

  const paint = useCallback((): void => {
    const canvas = canvasRef.current;
    const surface = canvas?.getContext('2d');

    if (canvas && surface) {
      paintDust({
        dust: dustRef.current,
        heightPx: canvas.clientHeight,
        isMobile: isMobileViewport(window.innerWidth),
        surface,
        widthPx: canvas.clientWidth,
        wind: windRef.current,
      });
    }
  }, []);

  const wind = useWindLean({ isReducedMotion, paint, windRef });

  const fit = useCallback((): void => {
    const canvas = canvasRef.current;
    const surface = canvas?.getContext('2d');

    if (!canvas || !surface) {
      return;
    }

    const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);

    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    surface.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  }, [paint]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return undefined;
    }

    dustRef.current = createDust(createRandom(DUST_SEED));
    fit();

    const observer = new ResizeObserver(fit);

    observer.observe(canvas);

    return () => {
      observer.disconnect();
      wind.stop();
    };
  }, [fit, wind]);

  const { leanTowards } = wind;

  return useMemo(() => ({ canvasRef, leanTowards }), [leanTowards]);
};
