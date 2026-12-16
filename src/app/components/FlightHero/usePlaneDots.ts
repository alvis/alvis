'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getCanvasTarget } from './FlightHero.canvas.helpers';
import {
  DEFAULT_DENSITY,
  PLANE_STOP,
  STOP_POSITION_STEP,
  clamp,
  describeStop,
  getDraggedProjection,
  getNearestStop,
  getNextStop,
  toStop,
} from './FlightHero.dotField.helpers';
import { paintDots } from './FlightHero.dotPaint.helpers';
import { createDots } from './FlightHero.dotPlane.helpers';
import {
  getArrowDirection,
  getDragWidthPx,
  getTurnDurationMs,
  getTurnPosition,
  isTap,
  isTurnInstant,
} from './FlightHero.planeDots.helpers';
import { createRandom } from './FlightHero.random.helpers';

import type { KeyboardEvent, MouseEvent, PointerEvent, RefObject } from 'react';

import type { Dot, ProjectionStop } from './FlightHero.dotField.helpers';

/** inputs for `usePlaneDots` */
export interface UsePlaneDotsParams {
  /** skip every animation and jump straight to the paper plane */
  isReducedMotion: boolean;
}

/** props to spread on the element that turns the dots */
export interface PlaneDotsHandlers {
  /** turns the dots on keyboard or assistive-technology activation */
  onClick: (event: MouseEvent<HTMLElement>) => void;
  /** turns the dots to the previous or next shape on an arrow key */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  /** settles the dots when the pointer is taken away mid-drag */
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
  /** starts a drag or a tap */
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  /** follows a drag in progress */
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  /** ends a drag or a tap */
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
}

/** what a component needs to render and drive the dots */
export interface PlaneDotsControls {
  /** attach to the canvas the dots are drawn on */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** accessible name describing the current shape and the next one */
  description: string;
  /** props to spread on the element that turns the dots */
  handlers: PlaneDotsHandlers;
}

/** a pointer drag in progress */
interface Drag {
  /** the dots' position when the drag began */
  fromProjection: number;
  /** the pointer that started the drag */
  pointerId: number;
  /** where the pointer started, across the screen */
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

/** the dots, where they are, and how to draw them */
interface DotsPaint {
  /** draw the dots at the current position */
  paint: () => void;
  /** the dots' position between the stops */
  projectionRef: RefObject<number>;
  /** attach once the dots exist */
  dotsRef: RefObject<readonly Dot[]>;
}

/** inputs for `useDotsTurn` */
interface DotsTurnParams extends UsePlaneDotsParams {
  /** the canvas the dots are drawn on */
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

/** inputs for the handler builders */
interface HandlerParams {
  /** the canvas whose width scales a drag into a turn */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** where the drag in progress is remembered */
  dragRef: RefObject<Drag | null>;
  /** the dots' position and how to move it */
  turn: DotsTurn;
}

const DOTS_SEED = 20_260_101;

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
}: DotsTurnParams): DotsTurn => {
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
      const isStill = isTurnInstant({
        fromProjection,
        isInstant,
        isReducedMotion,
        targetProjection,
      });

      const step = (nowMs: number): void => {
        const progress = isStill
          ? 1
          : clamp((nowMs - startedAtMs) / durationMs);

        projectionRef.current = getTurnPosition({
          progress,
          fromProjection,
          toProjection: targetProjection,
        });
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
    const target = getCanvasTarget(canvasRef.current);

    if (target) {
      paintDots({
        density: DEFAULT_DENSITY,
        dots: dotsRef.current,
        projection: projectionRef.current,
        surface: target.surface,
      });
    }
  }, [canvasRef]);

  return useMemo(() => ({ dotsRef, paint, projectionRef }), [paint]);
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
    const direction = getArrowDirection(event.key);

    if (direction === 0) {
      return;
    }

    event.preventDefault();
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
      widthPx: getDragWidthPx(canvasRef.current),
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
      isTap(event.clientX - drag.startX)
        ? getNextStop(turn.stop * STOP_POSITION_STEP)
        : getNearestStop(turn.projectionRef.current),
      false,
    );
  },
});
