/* eslint-disable @typescript-eslint/no-magic-numbers -- tuned artwork constants ported from the approved hero; naming each would hide the geometry */
import signatureDots from './signatureDots.json';

import type { Random } from './random';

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

/** minimal drawing surface the painter needs, satisfied by a 2D canvas context */
export interface DotSurface {
  // eslint-disable-next-line max-params -- mirrors CanvasRenderingContext2D.arc
  arc: (
    x: number,
    y: number,
    radius: number,
    start: number,
    end: number,
  ) => void;
  beginPath: () => void;
  // eslint-disable-next-line max-params -- mirrors CanvasRenderingContext2D.clearRect
  clearRect: (x: number, y: number, width: number, height: number) => void;
  fill: () => void;
  restore: () => void;
  rotate: (angle: number) => void;
  save: () => void;
  translate: (x: number, y: number) => void;
  globalAlpha: number;
  fillStyle: string | CanvasGradient | CanvasPattern;
}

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

/** inputs for painting the dots */
export interface PaintDotsParams {
  /** share of the dots to draw, 0 to 1 */
  density: number;
  dots: readonly Dot[];
  /** position between the stops, 0 (scatter) to 200 (signature) */
  projection: number;
  surface: DotSurface;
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

/** a point on the folded plane */
interface PlanePoint extends DotOffset {
  face: number;
  isEdge: boolean;
}

/** inputs for placing a dot along a triangle */
interface BarycentreParams {
  /** coordinate along the first side of the triangle */
  alongBase: number;
  isEdge: boolean;
  random: Random;
  /** coordinate towards the triangle's apex */
  towardsApex: number;
}

/** the three places the dots can rest, as projection positions */
export type ProjectionStop = 0 | 1 | 2;

export const DOT_CANVAS_WIDTH_PX = 880;
export const DOT_CANVAS_HEIGHT_PX = 540;
export const DOT_COUNT = 1760;
export const DEFAULT_DENSITY = 0.9;
export const PLANE_STOP: ProjectionStop = 1;
export const STOP_POSITION_STEP = 100;
export const MAX_PROJECTION = 200;

/** how the dots are named for assistive technology, in stop order */
export const STOP_NAMES = [
  'a scatter',
  'a paper plane',
  'my signature',
] as const;

const STOPS: readonly ProjectionStop[] = [0, 1, 2];
const TILT_RADIANS = -0.095;
const PLANE_SCALE = 8.2;
const PLANE_CENTER_X = 582;
const PLANE_CENTER_Y = 345;
const SCATTER_SPREAD_X = 493;
const SCATTER_SPREAD_Y = 275;
const EDGE_SHARE = 0.245;
const EDGE_COLOR = '#172e4c';
const FACE_COLORS = ['#bd6a34', '#365a75', '#112a49', '#236083'] as const;
const FACE_TRIANGLES = [
  [0, 1, 2],
  [2, 1, 3],
  [3, 4, 1],
  [4, 1, 5],
] as const;
const FACE_CUMULATIVE_SHARES = [0.41, 0.49, 0.59] as const;
const PLANE_CORNERS = [
  [4, 13],
  [105, 6],
  [29, 36],
  [36, 67],
  [41, 41],
  [65, 65],
] as const;
const ORIGIN = [0, 0] as const;
const DOT_RADIUS_GROWTH = 1.28;
const SIGNATURE_RADIUS_BOOST = 1.6;
const DEFAULT_RADIUS_BOOST = 1.4;
const SIGNATURE_BOOST_FROM = 150;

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
  const firstLayout = projection < STOP_POSITION_STEP ? 0 : 2;
  const theta = ((projection - firstLayout * 50) * Math.PI) / MAX_PROJECTION;
  const earlier = Math.cos(theta);
  const later = Math.sin(theta);

  return {
    earlier,
    later,
    firstLayout,
    fold: 1 - Math.abs(projection - STOP_POSITION_STEP) / STOP_POSITION_STEP,
    scale: 0.76 - 0.21 * (2 * earlier * later) ** 2,
  };
};

/**
 * where a dot sits for a projection frame
 * @param dot dot to place
 * @param frame blend weights from `getProjectionFrame`
 * @returns offset from the canvas centre, before the tilt
 */
export const placeDot = (dot: Dot, frame: ProjectionFrame): DotOffset => {
  const isEarlyPair = frame.firstLayout === 0;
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
  STOPS[clamp(Math.round(index), 0, STOPS.length - 1)] ?? PLANE_STOP;

/**
 * the stop the dots rest on after the next tap
 * @param projection current position between the stops
 * @returns the following stop, wrapping from the signature back to the scatter
 */
export const getNextStop = (projection: number): ProjectionStop =>
  toStop((Math.round(projection / STOP_POSITION_STEP) + 1) % STOPS.length);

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
    0,
    MAX_PROJECTION,
  );

/**
 * accessible name for the dots switch
 * @param stop the stop the dots currently rest on
 * @returns a sentence naming the shape and what a tap shows next
 */
export const describeStop = (stop: ProjectionStop): string =>
  `Dots drawn as ${STOP_NAMES[stop]}. Show ${STOP_NAMES[getNextStop(stop * STOP_POSITION_STEP)]}.`;

/**
 * draw the dots for a projection position
 * @param params painting inputs
 * @param params.density share of the dots to draw
 * @param params.dots dots to draw
 * @param params.projection position between the stops
 * @param params.surface canvas context to draw on
 */
export const paintDots = ({
  density,
  dots,
  projection,
  surface,
}: PaintDotsParams): void => {
  const frame = getProjectionFrame(projection);
  const radiusBoost =
    projection > SIGNATURE_BOOST_FROM
      ? SIGNATURE_RADIUS_BOOST
      : DEFAULT_RADIUS_BOOST;
  const count = Math.round(DOT_COUNT * density);

  surface.clearRect(0, 0, DOT_CANVAS_WIDTH_PX, DOT_CANVAS_HEIGHT_PX);
  surface.save();
  surface.translate(DOT_CANVAS_WIDTH_PX / 2, DOT_CANVAS_HEIGHT_PX / 2);
  surface.rotate(TILT_RADIANS * frame.fold);

  for (const dot of dots.slice(0, count)) {
    const { x, y } = placeDot(dot, frame);

    surface.fillStyle = dot.isEdge
      ? EDGE_COLOR
      : (FACE_COLORS[dot.face] ?? EDGE_COLOR);
    surface.globalAlpha = Math.min(1, dot.light * (0.78 + 0.17 * frame.fold));
    surface.beginPath();
    surface.arc(
      x,
      y,
      (dot.radiusPx + DOT_RADIUS_GROWTH) * radiusBoost,
      0,
      Math.PI * 2,
    );
    surface.fill();
  }

  surface.restore();
};

/**
 * build the dots: a hazy scatter, the folded paper plane, and the signature
 * @param random seeded generator so the picture is reproducible
 * @returns the dots in drawing order
 */
export const createDots = (random: Random): Dot[] => {
  const corners = createPlaneVertices();

  return Array.from({ length: DOT_COUNT }, (_, index) => {
    const plane = pickPlanePoint(random, corners);
    const isEdge = plane.isEdge;
    const [signatureX = 0, signatureY = 0] = signatureDots[index] ?? [];

    return {
      face: plane.face,
      isEdge,
      light: (isEdge ? 0.63 : 0.34) + random() * 0.43,
      radiusPx: random() ** 2 * 1.8 + 0.85,
      scatterX: haze(random) * SCATTER_SPREAD_X,
      scatterY: haze(random) * SCATTER_SPREAD_Y,
      planeX: plane.x,
      planeY: plane.y,
      signatureX,
      signatureY,
    };
  });
};

/**
 * the six folded-paper corners, scaled and centred on the canvas
 * @returns vertices in canvas space
 */
const createPlaneVertices = (): Array<[number, number]> => {
  const xs = PLANE_CORNERS.map(([x]) => x);
  const ys = PLANE_CORNERS.map(([, y]) => y);
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;

  return PLANE_CORNERS.map(([x, y]) => [
    PLANE_CENTER_X + (x - centerX) * PLANE_SCALE,
    PLANE_CENTER_Y + (y - centerY) * PLANE_SCALE,
  ]);
};

/**
 * a random point on one of the plane's four paper faces, or on a fold line
 * @param random seeded generator
 * @param vertices plane corners in canvas space
 * @returns the tilted point relative to the canvas centre
 */
const pickPlanePoint = (
  random: Random,
  vertices: ReadonlyArray<readonly [number, number]>,
): PlanePoint => {
  const pick = random();
  const matchedFace = FACE_CUMULATIVE_SHARES.findIndex((share) => pick < share);
  const faceIndex =
    matchedFace === -1 ? FACE_CUMULATIVE_SHARES.length : matchedFace;
  const triangle = FACE_TRIANGLES[faceIndex] ?? FACE_TRIANGLES[0];
  const [ax, ay] = vertices[triangle[0]] ?? ORIGIN;
  const [bx, by] = vertices[triangle[1]] ?? ORIGIN;
  const [cx, cy] = vertices[triangle[2]] ?? ORIGIN;
  const isEdge = random() < EDGE_SHARE;
  const first = random();
  const second = isEdge ? 0 : random();
  const isFolded = first + second > 1;
  const [alongBase, towardsApex] = pickBarycentre({
    alongBase: isFolded ? 1 - first : first,
    isEdge,
    random,
    towardsApex: isFolded ? 1 - second : second,
  });
  const offsetX =
    ax + (bx - ax) * alongBase + (cx - ax) * towardsApex - PLANE_CENTER_X;
  const offsetY =
    ay + (by - ay) * alongBase + (cy - ay) * towardsApex - PLANE_CENTER_Y;

  return {
    face: faceIndex,
    isEdge,
    x: offsetX * Math.cos(TILT_RADIANS) - offsetY * Math.sin(TILT_RADIANS),
    y: offsetX * Math.sin(TILT_RADIANS) + offsetY * Math.cos(TILT_RADIANS),
  };
};

/**
 * snap an edge dot onto one of the triangle's three sides
 * @param params starting coordinates
 * @param params.alongBase coordinate along the first side
 * @param params.isEdge whether the dot belongs on a fold line
 * @param params.random seeded generator
 * @param params.towardsApex coordinate towards the apex
 * @returns coordinates `[alongBase, towardsApex]`
 */
const pickBarycentre = ({
  alongBase,
  isEdge,
  random,
  towardsApex,
}: BarycentreParams): [number, number] => {
  if (!isEdge) {
    return [alongBase, towardsApex];
  }

  const side = random();

  if (side < 0.333) {
    return [alongBase, 1 - alongBase];
  }

  return side < 0.666 ? [0, alongBase] : [alongBase, towardsApex];
};

/**
 * roughly bell-shaped random offset in about [-1.1, 1.1]
 * @param random seeded generator
 * @returns the offset
 */
const haze = (random: Random): number =>
  (random() - 0.5) * 1.55 + (random() - 0.5) * 0.48 + (random() - 0.5) * 0.25;

/* eslint-enable @typescript-eslint/no-magic-numbers */
