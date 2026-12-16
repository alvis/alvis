'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  PLANE,
  SCATTER,
  applySignature,
  clampView,
  createScene,
  drawScene,
  nearestView,
  nextView,
} from './FlightContact.helpers';
import {
  loadSignaturePlaces,
  readSignatureFamily,
} from './FlightContact.signature.helpers';
import { prefersReducedMotion } from './motion';

import type {
  ChangeEvent,
  FocusEventHandler,
  KeyboardEventHandler,
  PointerEventHandler,
  RefObject,
} from 'react';

import type { DotsPen, DotsScene } from './FlightContact.helpers';

/** handlers that let the canvas be dragged or tapped */
export interface DotsCanvasHandlers {
  /** begin a drag */
  onPointerDown: PointerEventHandler<HTMLCanvasElement>;
  /** follow a drag */
  onPointerMove: PointerEventHandler<HTMLCanvasElement>;
  /** end a drag or a tap */
  onPointerUp: PointerEventHandler<HTMLCanvasElement>;
  /** abandon a drag */
  onPointerCancel: PointerEventHandler<HTMLCanvasElement>;
}

/** handlers that record the first sign the visitor is using the instrument */
export interface DotsTouchHandlers {
  /** pointer use */
  onPointerDownCapture: PointerEventHandler<HTMLElement>;
  /** keyboard use */
  onKeyDownCapture: KeyboardEventHandler<HTMLElement>;
  /** focus arriving by any route */
  onFocusCapture: FocusEventHandler<HTMLElement>;
}

/** what `useDotsView` returns */
export interface UseDotsViewResult {
  /** current slider value, 0 to 200 */
  view: number;
  /** ref callback to hand to the canvas the dots are drawn on */
  canvasRef: (element: HTMLCanvasElement | null) => void;
  /** glide to a view, or jump when motion is reduced */
  rotateTo: (target: number) => void;
  /** follow the slider while it is being moved */
  onSliderChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** pointer handlers for the canvas */
  canvasHandlers: DotsCanvasHandlers;
  /** use detectors for the instrument wrapper */
  touchHandlers: DotsTouchHandlers;
}

interface ViewMotion {
  view: number;
  show: (next: number) => void;
  rotateTo: (target: number) => void;
  halt: () => void;
}

interface DragState {
  start: number;
  position: number;
  id: number;
}

interface Drawing {
  element: HTMLCanvasElement;
  pen: DotsPen;
  scene: DotsScene;
}

const NARROW_CANVAS_PX = 520;
const NARROW_BOOST = 1.24;
const DRAG_RANGE = 235;
const TAP_DISTANCE_PX = 4;
const ARRIVAL_THRESHOLD = 0.33;
const ARRIVAL_RATIO = 0.32;
const MIN_TWEEN_MS = 390;
const TWEEN_MS_PER_UNIT = 5;
const HALF = 0.5;

/**
 * drive the dots: one view value, painted to a canvas and shared with the
 * slider, buttons and drag gestures
 *
 * the canvas is painted directly on every change, so no animation loop runs
 * while the instrument is at rest
 * @returns a ref for the canvas, the view value, a way to change it, and
 * gesture handlers
 */
export function useDotsView(): UseDotsViewResult {
  const [canvas, canvasRef] = useState<HTMLCanvasElement | null>(null);
  const latest = useRef(PLANE.value);
  const touched = useRef(false);
  const paint = useDotsPainter(canvas, latest);
  const motion = useViewMotion(latest, paint);
  useArrival(canvas, touched, motion);
  const canvasHandlers = useCanvasGestures(latest, motion);

  const { view, show, rotateTo, halt } = motion;
  const onSliderChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      halt();
      show(Number(event.currentTarget.value));
    },
    [show, halt],
  );
  const touchHandlers = useMemo<DotsTouchHandlers>(() => {
    const markTouched = (): void => {
      touched.current = true;
    };

    return {
      onPointerDownCapture: markTouched,
      onKeyDownCapture: markTouched,
      onFocusCapture: markTouched,
    };
  }, []);

  return useMemo(
    () => ({
      view,
      canvasRef,
      rotateTo,
      onSliderChange,
      canvasHandlers,
      touchHandlers,
    }),
    [view, canvasRef, rotateTo, onSliderChange, canvasHandlers, touchHandlers],
  );
}

/**
 * own the scene and paint it, then bring the signature in once its font loads
 * @param canvas the canvas the dots are drawn on, once it exists
 * @param latest the view currently shown
 * @returns a function that paints the scene at a view
 */
function useDotsPainter(
  canvas: HTMLCanvasElement | null,
  latest: RefObject<number>,
): (view: number) => void {
  const drawing = useRef<Drawing | null>(null);

  const paint = useCallback((view: number) => {
    const current = drawing.current;
    if (!current) {
      return;
    }

    const { element, pen, scene } = current;
    const narrow =
      element.clientWidth > 0 && element.clientWidth < NARROW_CANVAS_PX;
    drawScene(pen, scene, { view, boost: narrow ? NARROW_BOOST : 1 });
  }, []);

  useEffect(() => {
    const state = { cancelled: false };
    const pen = canvas?.getContext('2d');
    if (!canvas || !pen) {
      return undefined;
    }

    const scene = createScene(Math.random);
    drawing.current = { element: canvas, pen, scene };
    paint(latest.current);

    void loadSignaturePlaces(readSignatureFamily(canvas)).then((places) => {
      if (state.cancelled) {
        return;
      }
      drawing.current = {
        element: canvas,
        pen,
        scene: applySignature(scene, places, Math.random),
      };
      paint(latest.current);
    });

    return () => {
      state.cancelled = true;
    };
  }, [canvas, latest, paint]);

  return paint;
}

/**
 * hold the view value and move it, gliding unless motion is reduced
 * @param latest the view currently shown, updated synchronously
 * @param paint paints the scene at a view
 * @returns the view and the ways to change it
 */
function useViewMotion(
  latest: RefObject<number>,
  paint: (view: number) => void,
): ViewMotion {
  const [view, setView] = useState(PLANE.value);
  const frame = useRef(0);

  const halt = useCallback(() => cancelAnimationFrame(frame.current), []);
  const show = useCallback(
    (next: number) => {
      latest.current = next;
      paint(next);
      setView(next);
    },
    [latest, paint],
  );
  const rotateTo = useCallback(
    (target: number) => {
      halt();
      const from = latest.current;
      if (prefersReducedMotion() || target === from) {
        show(target);

        return;
      }

      const origin = performance.now();
      const duration =
        Math.abs(target - from) * TWEEN_MS_PER_UNIT + MIN_TWEEN_MS;
      const step = (now: number): void => {
        const progress = Math.min(1, (now - origin) / duration);
        const eased = HALF - HALF * Math.cos(Math.PI * progress);
        show(from + (target - from) * eased);
        if (progress < 1) {
          frame.current = requestAnimationFrame(step);
        }
      };
      frame.current = requestAnimationFrame(step);
    },
    [halt, latest, show],
  );

  useEffect(() => halt, [halt]);

  return useMemo(
    () => ({ view, show, rotateTo, halt }),
    [view, show, rotateTo, halt],
  );
}

/**
 * the first time the dots are mostly on screen, fly in from the scatter
 * unless the visitor already used the instrument or prefers less motion
 * @param canvas the canvas that must come into view, once it exists
 * @param touched whether the visitor already used the instrument
 * @param motion the view motion to drive
 */
function useArrival(
  canvas: HTMLCanvasElement | null,
  touched: RefObject<boolean>,
  motion: ViewMotion,
): void {
  const { show, rotateTo } = motion;

  useEffect(() => {
    if (!canvas) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio > ARRIVAL_RATIO)) {
          return;
        }
        observer.disconnect();
        if (touched.current || prefersReducedMotion()) {
          return;
        }
        show(SCATTER.value);
        rotateTo(PLANE.value);
      },
      { threshold: [ARRIVAL_THRESHOLD] },
    );
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [canvas, touched, show, rotateTo]);
}

/**
 * drag the canvas to turn the dots, or tap it to jump to the next view
 * @param latest the view currently shown
 * @param motion the view motion to drive
 * @returns pointer handlers for the canvas
 */
function useCanvasGestures(
  latest: RefObject<number>,
  motion: ViewMotion,
): DotsCanvasHandlers {
  const drag = useRef<DragState | null>(null);
  const { show, rotateTo, halt } = motion;

  return useMemo<DotsCanvasHandlers>(
    () => ({
      onPointerDown: (event) => {
        halt();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          start: event.clientX,
          position: latest.current,
          id: event.pointerId,
        };
      },
      onPointerMove: (event) => {
        const gesture = drag.current;
        if (gesture?.id !== event.pointerId) {
          return;
        }
        const travelled = event.clientX - gesture.start;
        show(
          clampView(
            gesture.position +
              (DRAG_RANGE * travelled) / event.currentTarget.clientWidth,
          ),
        );
      },
      onPointerUp: (event) => {
        const gesture = drag.current;
        if (gesture?.id !== event.pointerId) {
          return;
        }
        drag.current = null;
        const tap = Math.abs(gesture.start - event.clientX) < TAP_DISTANCE_PX;
        rotateTo(
          tap ? nextView(gesture.position) : nearestView(latest.current),
        );
      },
      onPointerCancel: () => {
        drag.current = null;
      },
    }),
    [halt, latest, show, rotateTo],
  );
}
