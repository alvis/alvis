import {
  DOT_CANVAS_HEIGHT_PX,
  DOT_CANVAS_WIDTH_PX,
  DOT_COUNT,
  PLANE_TILT_RADIANS,
  getProjectionFrame,
  placeDot,
} from './FlightHero.dotField.helpers';

import type { Dot, DotSurface } from './FlightHero.dotField.helpers';

/** inputs for painting the dots */
export interface PaintDotsParams {
  /** share of the dots to draw, 0 to 1 */
  density: number;
  dots: readonly Dot[];
  /** position between the stops, 0 (scatter) to 200 (signature) */
  projection: number;
  surface: DotSurface;
}

const PAIR = 2;
const HALF = 0.5;
const FULL_CIRCLE_RADIANS = Math.PI * PAIR;

/** how the dots are drawn */
const LOOK = {
  edgeColor: '#172e4c',
  faceColors: ['#bd6a34', '#365a75', '#112a49', '#236083'],
  /** added to every radius before the boost */
  radiusGrowth: 1.28,
  /** radius multiplier for the scatter and the plane */
  defaultBoost: 1.4,
  /** radius multiplier once the signature takes over */
  signatureBoost: 1.6,
  /** the projection past which the signature boost applies */
  signatureBoostFrom: 150,
  /** opacity of a dot at the scatter, before the fold adds to it */
  restingAlpha: 0.78,
  /** opacity the full fold adds */
  foldedAlpha: 0.17,
} as const;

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
    projection > LOOK.signatureBoostFrom
      ? LOOK.signatureBoost
      : LOOK.defaultBoost;
  const count = Math.round(DOT_COUNT * density);

  surface.clearRect(0, 0, DOT_CANVAS_WIDTH_PX, DOT_CANVAS_HEIGHT_PX);
  surface.save();
  surface.translate(DOT_CANVAS_WIDTH_PX * HALF, DOT_CANVAS_HEIGHT_PX * HALF);
  surface.rotate(PLANE_TILT_RADIANS * frame.fold);

  for (const dot of dots.slice(0, count)) {
    const { x, y } = placeDot(dot, frame);

    surface.fillStyle = dot.isEdge
      ? LOOK.edgeColor
      : (LOOK.faceColors[dot.face] ?? LOOK.edgeColor);
    surface.globalAlpha = Math.min(
      1,
      dot.light * (LOOK.restingAlpha + LOOK.foldedAlpha * frame.fold),
    );
    surface.beginPath();
    surface.arc(
      x,
      y,
      (dot.radiusPx + LOOK.radiusGrowth) * radiusBoost,
      0,
      FULL_CIRCLE_RADIANS,
    );
    surface.fill();
  }

  surface.restore();
};
