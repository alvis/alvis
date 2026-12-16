import { useId } from 'react';

import { PlaneArt } from '../PlaneArt';
import {
  INITIAL_DART,
  dartTransform,
  flightPath,
} from '../RandomStudio.helpers';
import styles from '../RandomStudio.module.css';

import type { FC, RefObject } from 'react';

import type { DartFrame } from '../RandomStudio.helpers';
import type { FlightRunState } from '../RandomStudio.run.helpers';

/** props accepted by `FlightSky` */
export type FlightSkyProps = {
  /** the run to draw */
  run: FlightRunState;
  /** group that receives the animated trails */
  trails: RefObject<SVGGElement | null>;
  /** group that receives the animated landings */
  landings: RefObject<SVGGElement | null>;
  /** group that receives the animated paper plane */
  dart: RefObject<SVGGElement | null>;
};

const HIDDEN_DART: DartFrame = { ...INITIAL_DART, opacity: 0, progress: 0 };
const GROUND_LINE = 'M8 283Q258 282 631 283';
const SINGLE_RADIUS = 6;
const CROWD_RADIUS = 4.35;
const ACCENT_EVERY = 5;
const ACCENT_OFFSET = 1;

/**
 * the sky the planes fly through: a dot grid, the ground, the trails, the
 * landings and the plane itself
 *
 * the trails, landings and plane are animated by writing to their attributes
 * directly, so React only re-renders when a run starts or settles
 * @param props the run and the elements to animate
 * @param props.run the run to draw
 * @param props.trails group that receives the animated trails
 * @param props.landings group that receives the animated landings
 * @param props.dart group that receives the animated paper plane
 * @returns a decorative svg hidden from assistive technology
 */
export const FlightSky: FC<FlightSkyProps> = ({
  run,
  trails,
  landings,
  dart,
}) => {
  const gridId = useId().replaceAll(':', '');
  const lastFlight = run.flights.at(-1);
  const look = trailLook(run.count);
  const resting = restingDart(run);

  return (
    <svg aria-hidden="true" className={styles.skies} viewBox="0 0 640 335">
      <defs>
        <pattern
          height="23"
          id={gridId}
          patternUnits="userSpaceOnUse"
          width="23">
          <circle cx="1" cy="1" fill="#6a7a83" opacity=".32" r="1" />
        </pattern>
      </defs>
      <rect fill={`url(#${gridId})`} height="261" width="640" x="0" y="22" />
      <path d={GROUND_LINE} fill="none" stroke="#717d80" />
      <g key={`trails-${run.id}`} ref={trails}>
        {run.flights.map((flight, index) => (
          <path
            d={flightPath(flight)}
            fill="none"
            key={index}
            pathLength={1}
            stroke={look.stroke}
            strokeDasharray={trailDash(run)}
            strokeLinecap="round"
            strokeOpacity={look.strokeOpacity}
            strokeWidth={look.strokeWidth}
          />
        ))}
      </g>
      <g key={`landings-${run.id}`} ref={landings}>
        {run.flights.map((flight, index) => (
          <circle
            cx={flight.x}
            cy={flight.y}
            fill={landingFill(run.count, index)}
            key={index}
            opacity={run.settled ? 1 : 0}
            r={run.count === 1 ? SINGLE_RADIUS : CROWD_RADIUS}
          />
        ))}
      </g>
      <g
        opacity={resting.opacity}
        ref={dart}
        transform={lastFlight ? dartTransform(lastFlight, resting) : undefined}>
        <svg
          height="56"
          overflow="visible"
          viewBox="0 0 110 76"
          width="82"
          x="-41"
          y="-28">
          <PlaneArt />
        </svg>
      </g>
    </svg>
  );
};

/**
 * the dash pattern of every trail
 *
 * trails start undrawn, then a crowd shows whole lines and a single flight
 * shows dots along its line
 * @param run the run being drawn
 * @returns the `stroke-dasharray` value
 */
function trailDash(run: FlightRunState): string {
  if (!run.settled) {
    return '0 1.1';
  }

  return run.count === 1 ? '.012 .014' : '1 1.1';
}

/**
 * how the trails are inked: boldly for one flight, faintly for a crowd
 * @param count how many flights are drawn
 * @returns stroke colour, opacity and width
 */
function trailLook(count: number): {
  stroke: string;
  strokeOpacity: number;
  strokeWidth: number;
} {
  return count === 1
    ? { stroke: '#42627b', strokeOpacity: 0.86, strokeWidth: 1.9 }
    : { stroke: '#234d70', strokeOpacity: 0.105, strokeWidth: 1.15 };
}

/**
 * the colour of a landing dot, with an occasional lighter one in a crowd
 * @param count how many flights are drawn
 * @param index position of the flight among them
 * @returns the fill colour
 */
function landingFill(count: number, index: number): string {
  if (count === 1) {
    return '#b24c29';
  }

  return index % ACCENT_EVERY === ACCENT_OFFSET ? '#cc7241' : '#ad4a29';
}

/**
 * the plane's pose before any animation has run
 *
 * only the quiet first flight shows its plane at rest
 * @param run the run being drawn
 * @returns the frame to render
 */
function restingDart(run: FlightRunState): DartFrame {
  return run.initial && run.settled ? INITIAL_DART : HIDDEN_DART;
}
