/** source of randomness in `[0, 1)`, injectable for tests */
export type Random = () => number;

/** one simulated paper plane flight */
export interface Flight {
  /** landing column, 0 to 24 */
  bin: number;
  /** landing x position in the 640 by 335 sky */
  x: number;
  /** landing y position, raised by every plane already in the column */
  y: number;
  /** arc height control */
  height: number;
  /** launch angle skew control */
  angle: number;
}

/** position and heading of the plane along a flight */
export interface PlanePose {
  /** x position in the sky */
  x: number;
  /** y position in the sky */
  y: number;
  /** degrees, ready for an svg rotate transform */
  rotation: number;
}

/** how the plane glyph is shown at a moment of the animation */
export interface DartFrame {
  /** fraction of the flight completed, 0 to 1 */
  progress: number;
  /** glyph opacity */
  opacity: number;
  /** glyph scale */
  scale: number;
}

/** a position in the sky */
interface Point {
  /** horizontal position */
  x: number;
  /** vertical position */
  y: number;
}

type Quad = readonly [number, number, number, number];

/** number of planes in the multi-flight run */
export const CROWD_SIZE = 100;

/** frame of the plane frozen mid flight while idle */
export const INITIAL_DART: DartFrame = {
  progress: 0.53,
  opacity: 1,
  scale: 1,
};

const SKY = {
  launchX: 28,
  launchY: 218,
  groundY: 277,
  stackBaseY: 276,
  stackStep: 10,
  firstColumnX: 155,
  columnWidth: 19,
  lastBin: 24,
} as const;

const DRIFT = {
  samples: 6,
  initial: 0.57,
  breezeRange: 0.095,
} as const;

const ARC = {
  minHeight: 17,
  heightRange: 122,
  angleRange: 80,
  initialHeight: 34,
  breezeHeight: 15,
  apexDrop: 35,
  firstControlX: 0.28,
  secondControlX: 0.73,
} as const;

const TIMING = {
  singleMs: 1400,
  crowdMs: 2250,
  stagger: 0.0075,
  staggerSpeed: 4,
  maxProgress: 0.985,
} as const;

const DART = {
  crowdScale: 0.72,
  singleFade: 9,
  crowdFade: 8,
  headingOffset: 30,
} as const;

const TANGENT_STEP = 0.001;
const HALF = 0.5;
const HALF_TURN_DEGREES = 180;
const RADIANS_TO_DEGREES = HALF_TURN_DEGREES / Math.PI;

/**
 * the quiet flight shown before anyone presses a button
 * @param breeze sideways nudge between -1 and 1
 * @returns a single settled flight
 */
export function createInitialFlight(breeze = 0): Flight {
  const bin = Math.round(
    SKY.lastBin * (DRIFT.initial + breeze * DRIFT.breezeRange),
  );

  return {
    bin,
    x: columnX(bin),
    y: SKY.stackBaseY,
    height: ARC.initialHeight + ARC.breezeHeight * breeze,
    angle: 0,
  };
}

/**
 * simulate flights whose landing spots pile up into a bell shaped heap
 * @param count how many planes to throw
 * @param random source of randomness
 * @returns the flights in launch order
 */
export function simulateFlights(count: number, random: Random): Flight[] {
  return Array.from({ length: count }).reduce<Flight[]>((flights) => {
    const drift =
      Array.from({ length: DRIFT.samples }, () => random()).reduce(
        (sum, sample) => sum + sample,
        0,
      ) / DRIFT.samples;
    const bin = Math.round(SKY.lastBin * drift);
    const stacked = flights.filter((flight) => flight.bin === bin).length;

    return [
      ...flights,
      {
        bin,
        x: columnX(bin),
        y: SKY.stackBaseY - stacked * SKY.stackStep,
        height: ARC.minHeight + random() * ARC.heightRange,
        angle: (random() - HALF) * ARC.angleRange,
      },
    ];
  }, []);
}

/**
 * svg path of a flight, from the launch point to the ground
 * @param flight the flight to trace
 * @returns a cubic bezier path
 */
export function flightPath(flight: Flight): string {
  const [, first, second] = controlPoints(flight);

  return `M${SKY.launchX} ${SKY.launchY} C${first.x} ${first.y} ${second.x} ${second.y} ${flight.x} ${SKY.groundY}`;
}

/**
 * where the plane is along its path and which way it faces
 * @param flight the landing and drift that shape the path
 * @param progress fraction of the flight completed, 0 to 1
 * @returns position and heading of the plane
 */
export function planePose(flight: Flight, progress: number): PlanePose {
  const now = clamp(progress);
  const start = Math.min(now, 1 - TANGENT_STEP);
  const from = pointAt(flight, start);
  const to = pointAt(flight, start + TANGENT_STEP);

  return {
    ...pointAt(flight, now),
    rotation:
      Math.atan2(to.y - from.y, to.x - from.x) * RADIANS_TO_DEGREES +
      DART.headingOffset,
  };
}

/**
 * how long a run of this size lasts
 * @param count number of planes thrown
 * @returns milliseconds
 */
export function runDuration(count: number): number {
  return count === 1 ? TIMING.singleMs : TIMING.crowdMs;
}

/**
 * how much of one trail is drawn
 * @param count number of planes thrown
 * @param index position of the flight in the run
 * @param time normalised run time, 0 to 1
 * @returns fraction of the trail drawn, 0 to 1
 */
export function trailFraction(
  count: number,
  index: number,
  time: number,
): number {
  return count === 1
    ? time
    : clamp((time - index * TIMING.stagger) * TIMING.staggerSpeed);
}

/**
 * how the travelling plane glyph looks at a moment of the run
 * @param count number of planes thrown
 * @param time normalised run time, 0 to 1
 * @returns progress, opacity and scale of the glyph
 */
export function dartFrame(count: number, time: number): DartFrame {
  if (count === 1) {
    return {
      progress: Math.min(TIMING.maxProgress, time),
      opacity: clamp((1 - time) * DART.singleFade),
      scale: 1,
    };
  }

  const last = trailFraction(count, count - 1, time);

  return {
    progress: Math.min(TIMING.maxProgress, last),
    opacity: last > 0 ? Math.min(1, (1 - last) * DART.crowdFade) : 0,
    scale: DART.crowdScale,
  };
}

/**
 * svg transform placing the glyph on a flight
 * @param flight the flight being followed
 * @param frame how the glyph is shown
 * @returns the transform attribute value
 */
export function dartTransform(flight: Flight, frame: DartFrame): string {
  const { x, y, rotation } = planePose(flight, frame.progress);

  return `translate(${x} ${y}) rotate(${rotation}) scale(${frame.scale})`;
}

/**
 * x position of a landing column
 * @param bin landing column, 0 to 24
 * @returns x position in the sky
 */
function columnX(bin: number): number {
  return SKY.firstColumnX + bin * SKY.columnWidth;
}

/**
 * the four bezier points of a flight
 * @param flight the flight to trace
 * @returns launch point, two control points and landing point
 */
function controlPoints(flight: Flight): readonly [Point, Point, Point, Point] {
  return [
    { x: SKY.launchX, y: SKY.launchY },
    { x: flight.x * ARC.firstControlX, y: flight.height + flight.angle },
    { x: flight.x * ARC.secondControlX, y: flight.height - ARC.apexDrop },
    { x: flight.x, y: SKY.groundY },
  ];
}

/**
 * a point along the flight path
 * @param flight the flight to follow
 * @param t fraction of the path, 0 to 1
 * @returns the point on the curve
 */
function pointAt(flight: Flight, t: number): Point {
  const [a, b, c, d] = controlPoints(flight);
  const axis = (pick: (point: Point) => number): number =>
    bezier([pick(a), pick(b), pick(c), pick(d)], t);

  return { x: axis(({ x }) => x), y: axis(({ y }) => y) };
}

/**
 * evaluate a cubic bezier on one axis by repeated interpolation
 * @param points the four control values
 * @param t fraction of the curve, 0 to 1
 * @returns the value at `t`
 */
function bezier(points: Quad, t: number): number {
  const [a, b, c, d] = points;
  const ab = lerp(a, b, t);
  const bc = lerp(b, c, t);
  const cd = lerp(c, d, t);

  return lerp(lerp(ab, bc, t), lerp(bc, cd, t), t);
}

/**
 * linear interpolation
 * @param from value at 0
 * @param to value at 1
 * @param t position between the two
 * @returns the interpolated value
 */
function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/**
 * keep a number inside a range
 * @param value the number to limit
 * @param min lowest allowed value
 * @param max highest allowed value
 * @returns the limited number
 */
function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(value, max));
}
