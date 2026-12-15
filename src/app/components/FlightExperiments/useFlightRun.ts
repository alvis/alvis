'use client';

import { useCallback, useLayoutEffect, useMemo, useReducer } from 'react';

import { prefersReducedMotion } from './motion';
import {
  dartFrame,
  dartTransform,
  runDuration,
  simulateFlights,
  trailFraction,
} from './RandomStudio.helpers';
import { INITIAL_RUN, reduceRun } from './RandomStudio.run.helpers';

import type { RefObject } from 'react';

import type { FlightRunState } from './RandomStudio.run.helpers';

/** elements the animation writes to directly, to avoid re-rendering per frame */
export interface FlightRunTargets {
  /** group holding one trail path per flight */
  trails: RefObject<SVGGElement | null>;
  /** group holding one landing dot per flight */
  landings: RefObject<SVGGElement | null>;
  /** group holding the travelling plane */
  dart: RefObject<SVGGElement | null>;
}

/** what `useFlightRun` returns */
export interface UseFlightRunResult {
  /** current experiment state */
  run: FlightRunState;
  /** throw a number of planes */
  fly: (count: number) => void;
}

/**
 * drive the one or hundred flights experiment
 *
 * trails, landings and the plane are written straight to the DOM every frame,
 * so React renders only when a run starts or settles
 * @param targets elements the animation moves
 * @returns the run state and a function to start a run
 */
export function useFlightRun(targets: FlightRunTargets): UseFlightRunResult {
  const [run, dispatch] = useReducer(reduceRun, INITIAL_RUN);
  const { trails, landings, dart } = targets;

  // a layout effect applies the first frame before the browser paints
  useLayoutEffect(() => {
    const last = run.flights.at(-1);
    const trailGroup = trails.current;
    const landingGroup = landings.current;
    const dartElement = dart.current;
    if (run.settled || !last || !trailGroup || !landingGroup || !dartElement) {
      return undefined;
    }

    const trailElements = Array.from(trailGroup.children);
    const landingElements = Array.from(landingGroup.children);
    const duration = runDuration(run.count);
    const origin = performance.now();
    const frame = { id: 0 };

    const paint = (now: number): void => {
      const time = Math.min(1, (now - origin) / duration);
      trailElements.forEach((trail, index) => {
        const fraction = trailFraction(run.count, index, time);
        trail.setAttribute('stroke-dasharray', `${fraction} 1.1`);
        landingElements[index]?.setAttribute(
          'opacity',
          fraction === 1 ? '1' : '0',
        );
      });
      const glyph = dartFrame(run.count, time);
      dartElement.setAttribute('transform', dartTransform(last, glyph));
      dartElement.setAttribute('opacity', String(glyph.opacity));

      if (time < 1) {
        frame.id = requestAnimationFrame(paint);
      } else {
        dispatch({ type: 'settle', id: run.id });
      }
    };

    paint(origin);

    return () => cancelAnimationFrame(frame.id);
  }, [run, trails, landings, dart]);

  const fly = useCallback((count: number) => {
    dispatch({
      type: 'start',
      count,
      flights: simulateFlights(count, Math.random),
      reduced: prefersReducedMotion(),
    });
  }, []);

  return useMemo(() => ({ run, fly }), [run, fly]);
}
