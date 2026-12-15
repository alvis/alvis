/** one dot that travels between a scatter, a paper plane and a signature */
export interface Dot {
  /** which paper face of the plane the dot belongs to */
  face: number;
  /** whether the dot sits on a folded edge of the plane */
  isEdge: boolean;
  /** brightness of the dot, 0 to 1 */
  light: number;
  /** dot radius before the projection scale, in canvas pixels */
  radiusPx: number;
  /** x offset on the scatter layout */
  scatterX: number;
  /** y offset on the scatter layout */
  scatterY: number;
  /** x offset on the paper plane layout */
  planeX: number;
  /** y offset on the paper plane layout */
  planeY: number;
  /** x offset on the signature layout */
  signatureX: number;
  /** y offset on the signature layout */
  signatureY: number;
}

/** the drawing calls the painter makes, taken from a 2D canvas context */
export type DotSurface = Pick<
  CanvasRenderingContext2D,
  | 'arc'
  | 'beginPath'
  | 'clearRect'
  | 'fill'
  | 'fillStyle'
  | 'globalAlpha'
  | 'restore'
  | 'rotate'
  | 'save'
  | 'translate'
>;

/** how far through the three layouts the dots are */
export interface ProjectionFrame {
  /** weight of the earlier layout */
  earlier: number;
  /** weight of the later layout */
  later: number;
  /** 0 for scatter-to-plane, 2 for plane-to-signature; index into the layout pairs */
  firstLayout: number;
  /** 1 when the dots form the plane, falling to 0 at the other two stops */
  fold: number;
  /** uniform scale pulling the dots inwards mid-turn */
  scale: number;
}

/** a dot's offset from the canvas centre */
export interface DotOffset {
  x: number;
  y: number;
}

/** measurements of a horizontal drag across the dots */
export interface DragParams {
  /** position when the drag began */
  fromProjection: number;
  /** pointer travel, positive to the right */
  travelPx: number;
  /** width of the dragged surface */
  widthPx: number;
}

/** the three places the dots can rest, as projection positions */
export type ProjectionStop = (typeof STOP)[keyof typeof STOP];

/** the places the dots rest, as positions along the projection */
export const STOP = { scatter: 0, plane: 1, signature: 2 } as const;

export const DOT_CANVAS_WIDTH_PX = 880;
export const DOT_CANVAS_HEIGHT_PX = 540;
export const DOT_COUNT = 1760;
export const DEFAULT_DENSITY = 0.9;
export const PLANE_TILT_RADIANS = -0.095;
export const PLANE_STOP: ProjectionStop = STOP.plane;
export const STOP_POSITION_STEP = 100;
export const MAX_PROJECTION = 200;

/** how the dots are named for assistive technology, in stop order */
export const STOP_NAMES = [
  'a scatter',
  'a paper plane',
  'my signature',
] as const;

const STOP_COUNT = Object.keys(STOP).length;
/** the numbers that two of something take */
const PAIR = 2;

/** the layouts blended either side of the plane stop */
const LAYOUT = {
  /** the pair that blends the scatter into the plane */
  scatterToPlane: 0,
  /** the pair that blends the plane into the signature */
  planeToSignature: 2,
  /** projection distance between the two pairs' starting positions */
  pairOffset: 50,
} as const;

/** the scale the dots are pulled in by while turning */
const TURN_SCALE = {
  /** the scale when the dots rest on a stop */
  resting: 0.76,
  /** how much the scale shrinks halfway between stops */
  pinch: 0.21,
} as const;

/**
 * clamp a number into a range
 * @param value number to clamp
 * @param min lower bound
 * @param max upper bound
 * @returns the value limited to [min, max]
 */
export const clamp = (value: number, min = 0, max = 1): number =>
  Math.max(min, Math.min(value, max));

/**
 * weights for blending two neighbouring layouts at a projection position
 * @param projection position between the stops, 0 to 200
 * @returns blend weights and the global fold amount
 */
export const getProjectionFrame = (projection: number): ProjectionFrame => {
  const firstLayout =
    projection < STOP_POSITION_STEP
      ? LAYOUT.scatterToPlane
      : LAYOUT.planeToSignature;
  const theta =
    ((projection - firstLayout * LAYOUT.pairOffset) * Math.PI) / MAX_PROJECTION;
  const earlier = Math.cos(theta);
  const later = Math.sin(theta);

  return {
    earlier,
    later,
    firstLayout,
    fold: 1 - Math.abs(projection - STOP_POSITION_STEP) / STOP_POSITION_STEP,
    scale:
      TURN_SCALE.resting - TURN_SCALE.pinch * (PAIR * earlier * later) ** PAIR,
  };
};

/**
 * where a dot sits for a projection frame
 * @param dot dot to place
 * @param frame blend weights from `getProjectionFrame`
 * @returns offset from the canvas centre, before the tilt
 */
export const placeDot = (dot: Dot, frame: ProjectionFrame): DotOffset => {
  const isEarlyPair = frame.firstLayout === LAYOUT.scatterToPlane;
  const earlierX = isEarlyPair ? dot.scatterX : dot.planeX;
  const earlierY = isEarlyPair ? dot.scatterY : dot.planeY;
  const laterX = isEarlyPair ? dot.planeX : dot.signatureX;
  const laterY = isEarlyPair ? dot.planeY : dot.signatureY;

  return {
    x: (frame.earlier * earlierX + frame.later * laterX) * frame.scale,
    y: (frame.earlier * earlierY + frame.later * laterY) * frame.scale,
  };
};

/**
 * the stop an index names
 * @param index any number; rounded and limited to the available stops
 * @returns the matching stop
 */
export const toStop = (index: number): ProjectionStop =>
  // the index is clamped to the stops, so it is always one of them
  clamp(Math.round(index), STOP.scatter, STOP.signature) as ProjectionStop;

/**
 * the stop the dots rest on after the next tap
 * @param projection current position between the stops
 * @returns the following stop, wrapping from the signature back to the scatter
 */
export const getNextStop = (projection: number): ProjectionStop =>
  toStop((Math.round(projection / STOP_POSITION_STEP) + 1) % STOP_COUNT);

/**
 * the stop nearest to a projection position
 * @param projection current position between the stops
 * @returns the stop the dots should settle on
 */
export const getNearestStop = (projection: number): ProjectionStop =>
  toStop(Math.round(projection / STOP_POSITION_STEP));

/**
 * projection position after dragging horizontally
 * @param params drag measurements
 * @param params.fromProjection position when the drag began
 * @param params.travelPx pointer travel, positive to the right
 * @param params.widthPx width of the dragged surface
 * @returns new position, limited to the stops' range
 */
export const getDraggedProjection = ({
  fromProjection,
  travelPx,
  widthPx,
}: DragParams): number =>
  clamp(
    fromProjection + (MAX_PROJECTION * travelPx) / widthPx,
    STOP.scatter,
    MAX_PROJECTION,
  );

/**
 * accessible name for the dots switch
 * @param stop the stop the dots currently rest on
 * @returns a sentence naming the shape and what a tap shows next
 */
export const describeStop = (stop: ProjectionStop): string =>
  `Dots drawn as ${STOP_NAMES[stop]}. Show ${STOP_NAMES[getNextStop(stop * STOP_POSITION_STEP)]}.`;
