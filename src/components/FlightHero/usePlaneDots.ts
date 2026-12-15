'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  DEFAULT_DENSITY,
  PLANE_STOP,
  STOP_POSITION_STEP,
  clamp,
  createDots,
  describeStop,
  getDraggedProjection,
  getNearestStop,
  getNextStop,
  paintDots,
  toStop,
} from './dotField';
import { createRandom } from './random';

import type { KeyboardEvent, MouseEvent, PointerEvent, RefObject } from 'react';

import type { Dot, ProjectionStop } from './dotField';

/** inputs for `usePlaneDots` */
export interface UsePlaneDotsParams {
  /** skip every animation and jump straight to the paper plane */
  isReducedMotion: boolean;
}

/** props to spread on the element that turns the dots */
export interface PlaneDotsHandlers {
  onClick: (event: MouseEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
}

/** what a component needs to render and drive the dots */
export interface PlaneDotsControls {
  /** attach to the canvas the dots are drawn on */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** accessible name describing the current shape and the next one */
  description: string;
  handlers: PlaneDotsHandlers;
}

/** a pointer drag in progress */
interface Drag {
  fromProjection: number;
  pointerId: number;
  startX: number;
}

/** the dots' position between the stops, and how to move it */
interface DotsTurn {
  /** the animation frame of the turn in progress, 0 when idle */
  frameRef: RefObject<number>;
  /** draw the dots at the current position */
  paint: () => void;
  /** the dots' position between the stops */
  projectionRef: RefObject<number>;
  /** the stop the dots last settled on */
  stop: ProjectionStop;
  /** animate (or jump, when instant) to a stop */
  turnTo: (target: ProjectionStop, isInstant: boolean) => void;
}

/** inputs for the handler builders */
interface HandlerParams {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  dragRef: RefObject<Drag | null>;
  turn: DotsTurn;
}

const DOTS_SEED = 20_260_101;
const TAP_DISTANCE_PX = 5;
const TURN_BASE_MS = 550;
const TURN_MS_PER_STEP = 3.8;

/**
 * how long a turn between two positions takes
 * @param fromProjection position the turn starts from
 * @param toProjection position the turn ends on
 * @returns the duration in milliseconds
 */
const getTurnDurationMs = (
  fromProjection: number,
  toProjection: number,
): number =>
  TURN_BASE_MS + Math.abs(fromProjection - toProjection) * TURN_MS_PER_STEP;

/**
 * where the dots are part-way through a turn, easing in and out
 * @param fromProjection position the turn starts from
 * @param toProjection position the turn ends on
 * @param progress how far through the turn, 0 to 1
 * @returns the position between the two
 */
const getTurnPosition = (
  fromProjection: number,
  toProjection: number,
  progress: number,
): number =>
  fromProjection +
  ((toProjection - fromProjection) * (1 - Math.cos(progress * Math.PI))) / 2;

/** the dots, where they are, and how to draw them */
interface DotsPaint {
  /** draw the dots at the current position */
  paint: () => void;
  /** the dots' position between the stops */
  projectionRef: RefObject<number>;
  /** attach once the dots exist */
  dotsRef: RefObject<readonly Dot[]>;
}

/**
 * hold the dots and their position, and draw them on a canvas
 * @param canvasRef the canvas the dots are drawn on
 * @returns the dots, their position and a way to draw them
 */
const useDotsPaint = (
  canvasRef: RefObject<HTMLCanvasElement | null>,
): DotsPaint => {
  const dotsRef = useRef<readonly Dot[]>([]);
  const projectionRef = useRef(PLANE_STOP * STOP_POSITION_STEP);

  const paint = useCallback((): void => {
    const surface = canvasRef.current?.getContext('2d');

    if (surface) {
      paintDots({
        density: DEFAULT_DENSITY,
        dots: dotsRef.current,
        projection: projectionRef.current,
        surface,
      });
    }
  }, [canvasRef]);

  return useMemo(() => ({ dotsRef, paint, projectionRef }), [paint]);
};

/**
 * hold the dots' position and animate it between the stops
 * @param params hook inputs
 * @param params.canvasRef the canvas the dots are drawn on
 * @param params.isReducedMotion skip animations when true
 * @returns the position, the current stop and the means to move them
 */
const useDotsTurn = ({
  canvasRef,
  isReducedMotion,
}: UsePlaneDotsParams & {
  canvasRef: RefObject<HTMLCanvasElement | null>;
}): DotsTurn => {
  const { dotsRef, paint, projectionRef } = useDotsPaint(canvasRef);
  const frameRef = useRef(0);
  const [stop, setStop] = useState<ProjectionStop>(PLANE_STOP);

  const turnTo = useCallback(
    (target: ProjectionStop, isInstant: boolean): void => {
      cancelAnimationFrame(frameRef.current);

      const targetProjection = target * STOP_POSITION_STEP;
      const fromProjection = projectionRef.current;
      const durationMs = getTurnDurationMs(fromProjection, targetProjection);
      const startedAtMs = performance.now();

      const step = (nowMs: number): void => {
        const progress =
          isInstant || isReducedMotion || targetProjection === fromProjection
            ? 1
            : clamp((nowMs - startedAtMs) / durationMs);

        projectionRef.current = getTurnPosition(
          fromProjection,
          targetProjection,
          progress,
        );
        paint();

        if (progress < 1) {
          frameRef.current = requestAnimationFrame(step);
        } else {
          setStop(target);
        }
      };

      step(startedAtMs);
    },
    [isReducedMotion, paint, projectionRef],
  );

  useEffect(() => {
    dotsRef.current = createDots(createRandom(DOTS_SEED));
    // the dots gather into the plane on arrival, unless motion is reduced
    projectionRef.current = isReducedMotion
      ? PLANE_STOP * STOP_POSITION_STEP
      : 0;
    turnTo(PLANE_STOP, isReducedMotion);

    return () => cancelAnimationFrame(frameRef.current);
  }, [dotsRef, isReducedMotion, projectionRef, turnTo]);

  return useMemo(
    () => ({ frameRef, paint, projectionRef, stop, turnTo }),
    [paint, projectionRef, stop, turnTo],
  );
};

/**
 * keyboard and assistive-technology activation of the dots
 * @param params handler inputs
 * @param params.turn the dots' position and how to move it
 * @returns the click and key handlers
 */
const createKeyHandlers = ({
  turn,
}: HandlerParams): Pick<PlaneDotsHandlers, 'onClick' | 'onKeyDown'> => ({
  onClick: (event) => {
    // a detail of 0 marks keyboard or assistive-technology activation;
    // pointer taps are handled on pointer up. Advance from the named stop
    // even if the initial scatter is still gathering into the plane.
    if (event.detail === 0) {
      turn.turnTo(getNextStop(turn.stop * STOP_POSITION_STEP), false);
    }
  },
  onKeyDown: (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }

    event.preventDefault();

    const direction = event.key === 'ArrowRight' ? 1 : -1;
    turn.turnTo(toStop(turn.stop + direction), false);
  },
});

/**
 * drag, tap and cancel handling of the dots
 * @param params handler inputs
 * @param params.canvasRef the canvas whose width scales a drag into a turn
 * @param params.dragRef where the drag in progress is remembered
 * @param params.turn the dots' position and how to move it
 * @returns the handlers that turn the dots by pointer
 */
const createPointerHandlers = ({
  canvasRef,
  dragRef,
  turn,
}: HandlerParams): Omit<PlaneDotsHandlers, 'onClick' | 'onKeyDown'> => ({
  onPointerCancel: () => {
    dragRef.current = null;
    turn.turnTo(getNearestStop(turn.projectionRef.current), false);
  },
  onPointerDown: (event) => {
    if (event.button !== 0) {
      return;
    }

    cancelAnimationFrame(turn.frameRef.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      fromProjection: turn.projectionRef.current,
      pointerId: event.pointerId,
      startX: event.clientX,
    };
  },
  onPointerMove: (event) => {
    const drag = dragRef.current;

    if (drag?.pointerId !== event.pointerId) {
      return;
    }

    turn.projectionRef.current = getDraggedProjection({
      fromProjection: drag.fromProjection,
      travelPx: event.clientX - drag.startX,
      widthPx: Math.max(canvasRef.current?.clientWidth ?? 1, 1),
    });
    turn.paint();
  },
  onPointerUp: (event) => {
    const drag = dragRef.current;

    if (drag?.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;
    turn.turnTo(
      Math.abs(event.clientX - drag.startX) < TAP_DISTANCE_PX
        ? getNextStop(turn.stop * STOP_POSITION_STEP)
        : getNearestStop(turn.projectionRef.current),
      false,
    );
  },
});

/**
 * drive the dots that gather from a scatter into a paper plane (and on to a
 * signature): draw them, turn them on tap, drag or arrow key, and describe
 * the current shape for assistive technology
 * @param params hook inputs
 * @param params.isReducedMotion skip animations when true
 * @returns the canvas ref, accessible description and event handlers
 */
export const usePlaneDots = ({
  isReducedMotion,
}: UsePlaneDotsParams): PlaneDotsControls => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const turn = useDotsTurn({ canvasRef, isReducedMotion });

  const handlers = useMemo<PlaneDotsHandlers>(() => {
    const params = { canvasRef, dragRef, turn };

    return { ...createKeyHandlers(params), ...createPointerHandlers(params) };
  }, [turn]);

  const description = describeStop(turn.stop);

  return useMemo(
    () => ({ canvasRef, description, handlers }),
    [description, handlers],
  );
};
