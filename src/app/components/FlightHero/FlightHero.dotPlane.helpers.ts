import { PLANE_TILT_RADIANS } from './FlightHero.dotField.helpers';
import signatureDots from './signatureDots.json';

import type { Dot, DotOffset } from './FlightHero.dotField.helpers';
import type { Random } from './FlightHero.random.helpers';

/** a point on the folded plane */
interface PlanePoint extends DotOffset {
  face: number;
  isEdge: boolean;
}

/** a point in canvas space */
interface Vertex {
  x: number;
  y: number;
}

/** the names of the six corners of the folded paper */
type CornerName = keyof typeof PLANE_CORNERS;

/** the corners of one paper face, in drawing order */
type Triangle = readonly [CornerName, CornerName, CornerName];

/** one of the plane's paper faces */
interface PlaneFace {
  /** the corners that bound the face */
  triangle: Triangle;
  /** index into the face colours */
  index: number;
}

/** a paper face picked while the random pick is below its limit */
interface PlaneFaceBand extends PlaneFace {
  /** the highest random pick, exclusive, that lands on the face */
  below: number;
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

const SIGNATURE_PLACES: ReadonlyArray<readonly [number, number]> =
  signatureDots as Array<[number, number]>;

const PAIR = 2;
const HALF = 0.5;

/** the paper plane's geometry, in canvas pixels */
const PLANE = {
  centerX: 582,
  centerY: 345,
  scale: 8.2,
} as const;

/** the six folded-paper corners, in the artwork's own units */
const PLANE_CORNERS = {
  a: { x: 4, y: 13 },
  b: { x: 105, y: 6 },
  c: { x: 29, y: 36 },
  d: { x: 36, y: 67 },
  e: { x: 41, y: 41 },
  f: { x: 65, y: 65 },
} as const;

/** the plane's paper faces, picked by a random draw against `below` */
const PLANE_FACE_BANDS: readonly PlaneFaceBand[] = [
  { index: 0, triangle: ['a', 'b', 'c'], below: 0.41 },
  { index: 1, triangle: ['c', 'b', 'd'], below: 0.49 },
  { index: 2, triangle: ['d', 'e', 'b'], below: 0.59 },
];
/** the face that takes every draw the bands above leave */
const PLANE_REMAINING_FACE: PlaneFace = {
  index: 3,
  triangle: ['e', 'b', 'f'],
};

/** how the dots are lit and sized when they are made */
const LOOK = {
  /** the share of the dots that sit on a folded edge */
  edgeShare: 0.245,
  /** brightness of an edge dot, before its random share */
  edgeLight: 0.63,
  /** brightness of a face dot, before its random share */
  faceLight: 0.34,
  /** how much brightness the random share adds */
  lightRange: 0.43,
  /** how much radius the random share adds */
  radiusRange: 1.8,
  /** radius every dot starts from */
  radiusFloor: 0.85,
} as const;

/** how a scatter dot is spread out around the canvas centre */
const SCATTER = {
  spreadX: 493,
  spreadY: 275,
  /** the width each of the three random draws in the haze spans */
  haze: { broad: 1.55, medium: 0.48, fine: 0.25 },
} as const;

/** the side of a triangle an edge dot is snapped to, by random pick */
const EDGE_SIDE_BELOW = { diagonal: 0.333, base: 0.666 } as const;

/**
 * build the dots: a hazy scatter, the folded paper plane, and the signature
 * @param random seeded generator so the picture is reproducible
 * @returns the dots in drawing order
 */
export const createDots = (random: Random): Dot[] => {
  const vertices = createPlaneVertices();

  return SIGNATURE_PLACES.map(([signatureX, signatureY]) => {
    const plane = pickPlanePoint(random, vertices);
    const { isEdge } = plane;

    return {
      face: plane.face,
      isEdge,
      light:
        (isEdge ? LOOK.edgeLight : LOOK.faceLight) + random() * LOOK.lightRange,
      radiusPx: random() ** PAIR * LOOK.radiusRange + LOOK.radiusFloor,
      scatterX: haze(random) * SCATTER.spreadX,
      scatterY: haze(random) * SCATTER.spreadY,
      planeX: plane.x,
      planeY: plane.y,
      signatureX,
      signatureY,
    };
  });
};

/**
 * the six folded-paper corners, scaled and centred on the canvas
 * @returns vertices in canvas space, by corner name
 */
const createPlaneVertices = (): Record<CornerName, Vertex> => {
  const corners = Object.values(PLANE_CORNERS);
  const xs = corners.map(({ x }) => x);
  const ys = corners.map(({ y }) => y);
  const centerX = (Math.min(...xs) + Math.max(...xs)) * HALF;
  const centerY = (Math.min(...ys) + Math.max(...ys)) * HALF;
  const place = ({ x, y }: Vertex): Vertex => ({
    x: PLANE.centerX + (x - centerX) * PLANE.scale,
    y: PLANE.centerY + (y - centerY) * PLANE.scale,
  });

  return {
    a: place(PLANE_CORNERS.a),
    b: place(PLANE_CORNERS.b),
    c: place(PLANE_CORNERS.c),
    d: place(PLANE_CORNERS.d),
    e: place(PLANE_CORNERS.e),
    f: place(PLANE_CORNERS.f),
  };
};

/**
 * a random point on one of the plane's four paper faces, or on a fold line
 * @param random seeded generator
 * @param vertices plane corners in canvas space
 * @returns the tilted point relative to the canvas centre
 */
const pickPlanePoint = (
  random: Random,
  vertices: Record<CornerName, Vertex>,
): PlanePoint => {
  const pick = random();
  const face =
    PLANE_FACE_BANDS.find(({ below }) => pick < below) ?? PLANE_REMAINING_FACE;
  const [first, second, third] = face.triangle;
  const { x: ax, y: ay } = vertices[first];
  const { x: bx, y: by } = vertices[second];
  const { x: cx, y: cy } = vertices[third];
  const isEdge = random() < LOOK.edgeShare;
  const alongFirst = random();
  const alongSecond = isEdge ? 0 : random();
  const isFolded = alongFirst + alongSecond > 1;
  const [alongBase, towardsApex] = pickBarycentre({
    alongBase: isFolded ? 1 - alongFirst : alongFirst,
    isEdge,
    random,
    towardsApex: isFolded ? 1 - alongSecond : alongSecond,
  });
  const offsetX =
    ax + (bx - ax) * alongBase + (cx - ax) * towardsApex - PLANE.centerX;
  const offsetY =
    ay + (by - ay) * alongBase + (cy - ay) * towardsApex - PLANE.centerY;

  return {
    face: face.index,
    isEdge,
    x:
      offsetX * Math.cos(PLANE_TILT_RADIANS) -
      offsetY * Math.sin(PLANE_TILT_RADIANS),
    y:
      offsetX * Math.sin(PLANE_TILT_RADIANS) +
      offsetY * Math.cos(PLANE_TILT_RADIANS),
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

  if (side < EDGE_SIDE_BELOW.diagonal) {
    return [alongBase, 1 - alongBase];
  }

  return side < EDGE_SIDE_BELOW.base
    ? [0, alongBase]
    : [alongBase, towardsApex];
};

/**
 * roughly bell-shaped random offset in about [-1.1, 1.1]
 * @param random seeded generator
 * @returns the offset
 */
const haze = (random: Random): number =>
  Object.values(SCATTER.haze).reduce(
    (total, span) => total + (random() - HALF) * span,
    0,
  );
