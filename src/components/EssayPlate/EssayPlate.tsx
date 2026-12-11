'use client';

import { useEffect, useRef, useState } from 'react';

import { getEssayPlate } from './diagrams';

import type { CSSProperties, FC, ReactElement } from 'react';

import type { PlateShape } from './diagrams';

/** props accepted by `EssayPlate` */
export type EssayPlateProps = {
  /** essay slug selecting the diagram */
  slug: string;
  /** whether dashed strokes flow and nodes pulse */
  active?: boolean;
  /** extra wait in milliseconds before the drawing starts once visible */
  delay?: number;
};

const DEFAULT_DELAY_MS = 120;
const STROKE_STAGGER_MS = 80;
const NODE_OFFSET_MS = 250;
const PULSE_STAGGER_MS = 120;
const VISIBILITY_THRESHOLD = 0.3;
/** show the drawing anyway if the observer never reports (e.g. offscreen render) */
const FAILSAFE_MS = 1600;

/**
 * hand-drawn line diagram for an essay: strokes draw themselves once the
 * plate scrolls into view, `active` makes dashed strokes flow and nodes pulse,
 * and the stylesheet disables motion under `prefers-reduced-motion`
 * @param props component props
 * @param props.slug essay slug selecting the diagram
 * @param props.active whether the plate animates continuously
 * @param props.delay wait before drawing once visible
 * @returns decorative svg diagram
 */
export const EssayPlate: FC<EssayPlateProps> = ({
  slug,
  active = false,
  delay = DEFAULT_DELAY_MS,
}) => {
  const ref = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) {
      return undefined;
    }

    // NOTE: reassigned by the observer and the failsafe timer
    let seen = false;
    let drawTimer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        seen = true;
        if (entry?.isIntersecting) {
          observer.disconnect();
          drawTimer = setTimeout(() => setDrawn(true), delay);
        }
      },
      { threshold: VISIBILITY_THRESHOLD },
    );
    observer.observe(svg);
    const failsafe = setTimeout(() => {
      if (!seen) {
        setDrawn(true);
      }
    }, FAILSAFE_MS);

    return () => {
      observer.disconnect();
      clearTimeout(drawTimer);
      clearTimeout(failsafe);
    };
  }, [delay]);

  const { shapes } = getEssayPlate(slug);

  return (
    <svg
      aria-hidden="true"
      className="essay-plate"
      data-active={active || undefined}
      data-drawn={drawn || undefined}
      fill="none"
      ref={ref}
      viewBox="0 0 200 150">
      {shapes.map((shape, index) => renderShape(shape, index))}
    </svg>
  );
};

/**
 * render one plate primitive with its stagger index exposed to CSS
 * @param shape primitive to render
 * @param index draw order, used for stagger
 * @returns svg element
 */
function renderShape(shape: PlateShape, index: number): ReactElement {
  const drawDelay = index * STROKE_STAGGER_MS;
  const style: CSSProperties = {
    transitionDelay: `${shape.tone === 'node' ? drawDelay + NODE_OFFSET_MS : drawDelay}ms`,
    animationDelay: `${index * PULSE_STAGGER_MS}ms`,
  };
  const common = {
    className: `essay-plate-${shape.tone}`,
    // strokes draw via dash offset; dashed signal strokes keep their own pattern
    pathLength:
      shape.tone === 'signal' || shape.tone === 'node' ? undefined : 1,
    style,
  };

  switch (shape.kind) {
    case 'path':
      return <path {...common} d={shape.d} key={index} />;
    case 'circle':
      return (
        <circle
          {...common}
          cx={shape.cx}
          cy={shape.cy}
          key={index}
          r={shape.r}
        />
      );
    case 'ellipse':
      return (
        <ellipse
          {...common}
          cx={shape.cx}
          cy={shape.cy}
          key={index}
          rx={shape.rx}
          ry={shape.ry}
        />
      );
    default:
      return (
        <rect
          {...common}
          height={shape.height}
          key={index}
          rx={3}
          width={shape.width}
          x={shape.x}
          y={shape.y}
        />
      );
  }
}
