/** inputs for deciding whether a turn skips its animation */
export interface TurnSkipParams {
  /** position the turn starts from */
  fromProjection: number;
  /** whether the caller wants the dots to jump */
  isInstant: boolean;
  /** whether the viewer asked for less motion */
  isReducedMotion: boolean;
  /** position the turn ends on */
  targetProjection: number;
}

/** inputs for where the dots are part-way through a turn */
export interface TurnPositionParams {
  /** how far through the turn, 0 to 1 */
  progress: number;
  /** position the turn starts from */
  fromProjection: number;
  /** position the turn ends on */
  toProjection: number;
}

/** what the horizontal arrow keys do to the dots */
export type ArrowDirection = -1 | 0 | 1;

/** the horizontal travel under which a press counts as a tap, in pixels */
const TAP_DISTANCE_PX = 5;
const TURN_BASE_MS = 550;
const TURN_MS_PER_STEP = 3.8;
const HALF = 0.5;

/**
 * how long a turn between two positions takes
 * @param fromProjection position the turn starts from
 * @param toProjection position the turn ends on
 * @returns the duration in milliseconds
 */
export const getTurnDurationMs = (
  fromProjection: number,
  toProjection: number,
): number =>
  TURN_BASE_MS + Math.abs(fromProjection - toProjection) * TURN_MS_PER_STEP;

/**
 * where the dots are part-way through a turn, easing in and out
 * @param params the turn's ends and progress
 * @param params.progress how far through the turn, 0 to 1
 * @param params.fromProjection position the turn starts from
 * @param params.toProjection position the turn ends on
 * @returns the position between the two
 */
export const getTurnPosition = ({
  progress,
  fromProjection,
  toProjection,
}: TurnPositionParams): number =>
  fromProjection +
  (toProjection - fromProjection) * ((1 - Math.cos(progress * Math.PI)) * HALF);

/**
 * whether a turn should land at once instead of animating
 * @param params the turn and the viewer's motion preference
 * @param params.fromProjection position the turn starts from
 * @param params.isInstant whether the caller wants the dots to jump
 * @param params.isReducedMotion whether the viewer asked for less motion
 * @param params.targetProjection position the turn ends on
 * @returns true when there is nothing to animate or animation is unwelcome
 */
export const isTurnInstant = ({
  fromProjection,
  isInstant,
  isReducedMotion,
  targetProjection,
}: TurnSkipParams): boolean =>
  isInstant || isReducedMotion || targetProjection === fromProjection;

/**
 * which way an arrow key turns the dots
 * @param key the pressed key's name
 * @returns 1 for right, -1 for left, and 0 for every other key
 */
export const getArrowDirection = (key: string): ArrowDirection => {
  if (key === 'ArrowRight') {
    return 1;
  }

  return key === 'ArrowLeft' ? -1 : 0;
};

/**
 * whether a press that travelled this far was a tap rather than a drag
 * @param travelPx horizontal pointer travel, either direction
 * @returns true when the pointer barely moved
 */
export const isTap = (travelPx: number): boolean =>
  Math.abs(travelPx) < TAP_DISTANCE_PX;

/**
 * the width a drag is measured against
 * @param canvas the canvas the dots are drawn on, before it has mounted it is null
 * @returns its displayed width, at least 1 so a drag never divides by zero
 */
export const getDragWidthPx = (
  canvas: Pick<HTMLElement, 'clientWidth'> | null,
): number => Math.max(canvas?.clientWidth ?? 1, 1);
