import type { Random } from './RandomStudio.helpers';

/** the drawing operations the dots need from a canvas context */
export interface DotsPen {
  /** add a circle to the current path */
  // eslint-disable-next-line max-params -- mirrors CanvasRenderingContext2D.arc
  arc: (
    x: number,
    y: number,
    radius: number,
    startAngle: number,
    endAngle: number,
  ) => void;
  /** start a new path */
  beginPath: () => void;
  /** erase a rectangle */
  // eslint-disable-next-line max-params -- mirrors CanvasRenderingContext2D.clearRect
  clearRect: (x: number, y: number, width: number, height: number) => void;
  /** fill the current path */
  fill: () => void;
  /** colour of the next fill */
  fillStyle: CanvasRenderingContext2D['fillStyle'];
  /** opacity of the next fill */
  globalAlpha: number;
}

/** a position in the 1200 by 700 drawing space */
export interface Point {
  /** horizontal position */
  x: number;
  /** vertical position */
  y: number;
}

/** which triangle of the folded plane a dot lies on */
export type Face = 0 | 1 | 2 | 3;

/**
 * one dot, fixed in six dimensions
 *
 * every dot owns three positions: one random, one on the folded plane and one
 * inside the signature. A view mixes two of them.
 */
export interface Star {
  /** triangle of the plane the dot belongs to */
  face: Face;
  /** whether the dot sits on a fold line */
  edge: boolean;
  /** where the dot lies in the scatter view */
  scatter: Point;
  /** where the dot lies on the folded plane */
  plane: Point;
  /** where the dot lies inside the signature */
  signature: Point;
  /** fill colour */
  colour: string;
  /** dot radius */
  size: number;
  /** base opacity */
  light: number;
}

/** a speck of background grain */
export interface GrainSpeck {
  /** x position */
  x: number;
  /** y position */
  y: number;
  /** speck radius */
  radius: number;
}

/** everything the canvas draws */
export interface DotsScene {
  /** the dots */
  stars: readonly Star[];
  /** background grain */
  grain: readonly GrainSpeck[];
}

/** a named position of the view slider */
export interface ViewChoice {
  /** slider value */
  value: number;
  /** visible and announced name */
  label: string;
}

/** accessible description of a slider value */
export interface ViewDescription {
  /** the choice the value sits on, when it sits on one */
  snapped: ViewChoice | undefined;
  /** text for `aria-valuetext` */
  valueText: string;
}

/** the angle a scene is drawn from */
export interface DotsLook {
  /** slider value, 0 for scatter, 100 for plane, 200 for signature */
  view: number;
  /** peak enlargement of the dots on narrow screens, 1 for none */
  boost: number;
}

type Triangle = readonly [Point, Point, Point];

/** width of the drawing space */
export const CANVAS_WIDTH = 1200;
/** height of the drawing space */
export const CANVAS_HEIGHT = 700;
/** slider value of the random scatter */
export const SCATTER: ViewChoice = { value: 0, label: 'Scatter' };
/** slider value of the folded paper plane */
export const PLANE: ViewChoice = { value: 100, label: 'Paper plane' };
/** slider value of the signature */
export const SIGNATURE: ViewChoice = { value: 200, label: 'Signature' };
/** the three named views, in slider order */
export const VIEW_CHOICES: readonly ViewChoice[] = [SCATTER, PLANE, SIGNATURE];
/** the distance between two named views on the slider */
export const VIEW_SPAN = PLANE.value;

const COUNTS = { stars: 5100, grain: 630 } as const;
const PLANE_CENTRE: Point = { x: 582, y: 345 };
const PLANE_TILT = -0.095;
const HALF = 0.5;
const EDGE_CHANCE = 0.245;
const EDGE_SIDES = { first: 0.333, second: 0.666 } as const;
const HAZE_WEIGHTS = { broad: 1.55, middle: 0.48, fine: 0.25 } as const;
const SCATTER_SPREAD = { x: 493, y: 275 } as const;
const STAR_SIZE = { min: 0.85, range: 1.8 } as const;
const STAR_LIGHT = { edge: 0.63, face: 0.34, range: 0.43 } as const;
const GRAIN = {
  radius: 0.48,
  radiusRange: 1.95,
  fadeDistance: 94,
  curve: 5,
} as const;
const LAST_FACE: Face = 3;
const GRAIN_ALPHA = { base: 0.23, perRadius: 0.14 } as const;
const GRAIN_COLOUR = '#f6dfb1';
const EDGE_COLOUR = '#fff0c5';
const SIGNATURE_SCALE = 1.28;
const SIGNATURE_BLEND_VIEW = 150;
const BOOST_REACH = 50;
const SQUASH = 0.235;
const QUARTER_TURN_VIEW = 2 * VIEW_SPAN;
const FACE_ODDS = [
  { face: 0, below: 0.41 },
  { face: 1, below: 0.49 },
  { face: 2, below: 0.59 },
] as const;
const FACE_COLOURS: Record<Face, string> = {
  0: '#fae9c5',
  1: '#599ccd',
  2: '#ed955f',
  3: '#aecfe1',
};
const TRIANGLES: Record<Face, Triangle> = {
  0: [
    { x: 145, y: 206 },
    { x: 1035, y: 102 },
    { x: 402, y: 350 },
  ],
  1: [
    { x: 402, y: 350 },
    { x: 1035, y: 102 },
    { x: 439, y: 588 },
  ],
  2: [
    { x: 439, y: 588 },
    { x: 500, y: 389 },
    { x: 1035, y: 102 },
  ],
  3: [
    { x: 500, y: 389 },
    { x: 1035, y: 102 },
    { x: 699, y: 550 },
  ],
};
const TAU = Math.PI * 2;

/**
 * scatter dots over the folded plane and the grain around them
 *
 * signatures are placed later, once the signature font has loaded
 * @param random source of randomness
 * @returns the scene to draw
 */
export function createScene(random: Random): DotsScene {
  const stars = Array.from({ length: COUNTS.stars }, () => createStar(random));
  const grain = Array.from({ length: COUNTS.grain }, () => ({
    x: random() * CANVAS_WIDTH,
    y: random() * CANVAS_HEIGHT,
    radius: random() ** GRAIN.curve * GRAIN.radiusRange + GRAIN.radius,
  }));

  return { stars, grain };
}

/**
 * move every dot onto a random pixel of the signature
 * @param scene the scene to update
 * @param places pixel indices covered by the signature, row by row
 * @param random source of randomness
 * @returns a scene whose dots rest inside the signature
 */
export function applySignature(
  scene: DotsScene,
  places: readonly number[],
  random: Random,
): DotsScene {
  if (places.length === 0) {
    return scene;
  }

  return {
    ...scene,
    stars: scene.stars.map((star) => {
      const place = places[Math.floor(random() * places.length)] ?? 0;

      return {
        ...star,
        signature: {
          x: (place % CANVAS_WIDTH) - CANVAS_WIDTH / 2,
          y: Math.floor(place / CANVAS_WIDTH) - CANVAS_HEIGHT / 2,
        },
      };
    }),
  };
}

/**
 * draw the dots as seen from one angle between two of their positions
 * @param pen the canvas to draw on
 * @param scene the scene to draw
 * @param look the angle to draw from
 */
export function drawScene(
  pen: DotsPen,
  scene: DotsScene,
  look: DotsLook,
): void {
  const { view } = look;
  pen.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  pen.fillStyle = GRAIN_COLOUR;
  for (const { x, y, radius } of scene.grain) {
    const edge = Math.min(x, CANVAS_WIDTH - x, y, CANVAS_HEIGHT - y);
    pen.globalAlpha =
      clamp(edge / GRAIN.fadeDistance) *
      (GRAIN_ALPHA.base + radius * GRAIN_ALPHA.perRadius);
    speck(pen, { x, y }, radius);
  }

  const { a, b, squash } = mixture(view);
  const boost = boostFor(look);
  const size = view > SIGNATURE_BLEND_VIEW ? SIGNATURE_SCALE : boost;
  for (const star of scene.stars) {
    const from = view < PLANE.value ? star.scatter : star.plane;
    const to = view < PLANE.value ? star.plane : star.signature;
    pen.fillStyle = star.colour;
    pen.globalAlpha = Math.min(1, star.light * boost);
    speck(
      pen,
      {
        x: CANVAS_WIDTH / 2 + (a * from.x + b * to.x) * squash,
        y: CANVAS_HEIGHT / 2 + (a * from.y + b * to.y) * squash,
      },
      star.size * size,
    );
  }
}

/**
 * how a slider value is named for people
 * @param view slider value
 * @returns the snapped choice and the spoken description
 */
export function describeView(view: number): ViewDescription {
  const snapped = VIEW_CHOICES.find(
    (choice) => Math.abs(choice.value - view) < HALF,
  );
  const [lower, upper] =
    view < PLANE.value ? [SCATTER, PLANE] : [PLANE, SIGNATURE];

  return {
    snapped,
    valueText: snapped
      ? snapped.label
      : `Between ${lower.label} and ${upper.label}`,
  };
}

/**
 * keep a slider value inside the track
 * @param value any number
 * @returns the value limited to 0 to 200
 */
export function clampView(value: number): number {
  return clamp(value, SCATTER.value, SIGNATURE.value);
}

/**
 * the view a tap on the dots moves to
 * @param view slider value when the tap began
 * @returns the next named view, wrapping from signature to scatter
 */
export function nextView(view: number): number {
  return ((Math.round(view / VIEW_SPAN) + 1) % VIEW_CHOICES.length) * VIEW_SPAN;
}

/**
 * the named view closest to a slider value
 * @param view slider value
 * @returns 0, 100 or 200
 */
export function nearestView(view: number): number {
  return Math.round(view / VIEW_SPAN) * VIEW_SPAN;
}

/**
 * create one dot with its three fixed positions
 * @param random source of randomness
 * @returns the dot
 */
function createStar(random: Random): Star {
  const { face, edge, point } = sampleFold(random);
  const haze = (): number =>
    Object.values(HAZE_WEIGHTS).reduce(
      (sum, weight) => sum + (random() - HALF) * weight,
      0,
    );

  return {
    face,
    edge,
    scatter: { x: haze() * SCATTER_SPREAD.x, y: haze() * SCATTER_SPREAD.y },
    plane: point,
    signature: { x: 0, y: 0 },
    colour: edge ? EDGE_COLOUR : FACE_COLOURS[face],
    size: random() ** 2 * STAR_SIZE.range + STAR_SIZE.min,
    light:
      (edge ? STAR_LIGHT.edge : STAR_LIGHT.face) + random() * STAR_LIGHT.range,
  };
}

/**
 * pick a random spot on a face or a fold line of the plane
 * @param random source of randomness
 * @returns the face, whether it is a fold line, and the tilted position
 */
function sampleFold(random: Random): {
  face: Face;
  edge: boolean;
  point: Point;
} {
  const face = pickFace(random());
  const [origin, second, third] = TRIANGLES[face];
  const edge = random() < EDGE_CHANCE;
  const first = random();
  const other = edge ? 0 : random();
  const [t, s] = first + other > 1 ? [1 - first, 1 - other] : [first, other];
  const [u, v] = edge ? onEdge(t, s, random()) : [t, s];
  const x = origin.x + (second.x - origin.x) * u + (third.x - origin.x) * v;
  const y = origin.y + (second.y - origin.y) * u + (third.y - origin.y) * v;
  const dx = x - PLANE_CENTRE.x;
  const dy = y - PLANE_CENTRE.y;

  return {
    face,
    edge,
    point: {
      x: dx * Math.cos(PLANE_TILT) - dy * Math.sin(PLANE_TILT),
      y: dx * Math.sin(PLANE_TILT) + dy * Math.cos(PLANE_TILT),
    },
  };
}

/**
 * move a point of a triangle onto one of its three sides
 * @param t first barycentric weight
 * @param s second barycentric weight
 * @param side random number choosing the side
 * @returns the weights of a point on that side
 */
function onEdge(t: number, s: number, side: number): readonly [number, number] {
  if (side < EDGE_SIDES.first) {
    return [t, 1 - t];
  }

  return side < EDGE_SIDES.second ? [0, t] : [t, s];
}

/**
 * choose a face, the two nearest the wings more often
 * @param roll random number in `[0, 1)`
 * @returns the number of the chosen triangle
 */
function pickFace(roll: number): Face {
  return FACE_ODDS.find(({ below }) => roll < below)?.face ?? LAST_FACE;
}

/**
 * how much of each of the two positions a view shows
 * @param view slider value
 * @returns weights of the first and second position, and the shrink between
 */
function mixture(view: number): { a: number; b: number; squash: number } {
  const theta = ((view % VIEW_SPAN) * Math.PI) / QUARTER_TURN_VIEW;
  const signature = view === SIGNATURE.value;
  const a = signature ? 0 : Math.cos(theta);
  const b = signature ? 1 : Math.sin(theta);

  return { a, b, squash: 1 - SQUASH * (2 * a * b) ** 2 };
}

/**
 * enlargement of the dots, strongest on the plane
 * @param look the angle being drawn
 * @returns a multiplier of 1 or more
 */
function boostFor(look: DotsLook): number {
  const { view, boost } = look;

  return (
    1 + (boost - 1) * clamp(1 - Math.abs(view - PLANE.value) / BOOST_REACH)
  );
}

/**
 * draw one filled circle
 * @param pen the canvas to draw on
 * @param centre where the circle is centred
 * @param radius circle radius
 */
function speck(pen: DotsPen, centre: Point, radius: number): void {
  pen.beginPath();
  pen.arc(centre.x, centre.y, radius, 0, TAU);
  pen.fill();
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
