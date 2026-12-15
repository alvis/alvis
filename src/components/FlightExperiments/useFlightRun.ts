'use client';

import { useCallback, useLayoutEffect, useReducer } from 'react';

import { prefersReducedMotion } from './motion';
import {
  CROWD_SIZE,
  createInitialFlight,
  dartFrame,
  dartTransform,
  runDuration,
  simulateFlights,
  trailFraction,
} from './RandomStudio.helpers';

import type { RefObject } from 'react';

import type { Flight } from './RandomStudio.helpers';

/** state of the experiment from the first idle flight to the latest run */
export interface FlightRunState {
  /** increments with every run so stale animations can be told apart */
  id: number;
  /** planes in the run */
  count: number;
  /** the flights being shown */
  flights: Flight[];
  /** true once every trail is fully drawn */
  settled: boolean;
  /** true for the quiet flight shown before any interaction */
  initial: boolean;
  /** text announced to assistive technology */
  status: string;
  /** label of the crowd button */
  launchLabel: string;
}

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

type FlightRunAction =
  | { type: 'start'; count: number; flights: Flight[]; reduced: boolean }
  | { type: 'settle'; id: number };

const IDLE_STATUS = 'One simulated flight. The dot marks where it lands.';
const CROWD_DONE_STATUS =
  '100 simulated flights. Each dot is a landing. Try again and watch the shape.';
const CROWD_LABEL = 'Fly 100 planes';
const AGAIN_LABEL = 'Fly another 100';

const INITIAL_RUN: FlightRunState = {
  id: 0,
  count: 1,
  flights: [createInitialFlight()],
  settled: true,
  initial: true,
  status: IDLE_STATUS,
  launchLabel: CROWD_LABEL,
};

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
    const dartElement = dart.current;
    if (run.settled || !last || !dartElement) {
      return undefined;
    }

    const trailElements = Array.from(trails.current?.children ?? []);
    const landingElements = Array.from(landings.current?.children ?? []);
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

  return { run, fly };
}

/**
 * move the run forward when a flight starts or settles
 *
 * a settle for an earlier run is ignored, so a late timer cannot end a newer
 * run
 * @param state the current run
 * @param action what happened
 * @returns the next run
 */
function reduceRun(
  state: FlightRunState,
  action: FlightRunAction,
): FlightRunState {
  if (action.type === 'settle') {
    return action.id === state.id && !state.settled
      ? { ...state, ...finishedText(state.count), settled: true }
      : state;
  }

  const started: FlightRunState = {
    id: state.id + 1,
    count: action.count,
    flights: action.flights,
    settled: action.reduced,
    initial: false,
    status:
      action.count === 1 ? 'In flight…' : `Tracing ${CROWD_SIZE} flights…`,
    launchLabel: state.launchLabel,
  };

  return action.reduced
    ? { ...started, ...finishedText(action.count) }
    : started;
}

/**
 * the status line and button label to show once a run has settled
 * @param count how many flights the run had
 * @returns the status text and the launch label
 */
function finishedText(
  count: number,
): Pick<FlightRunState, 'status' | 'launchLabel'> {
  return count === 1
    ? { status: IDLE_STATUS, launchLabel: CROWD_LABEL }
    : { status: CROWD_DONE_STATUS, launchLabel: AGAIN_LABEL };
}
