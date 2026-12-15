const DESKTOP_BREAKPOINT_PX = 700;
const DESKTOP_FILL = 0.899;

/**
 * how much room the name has on one line
 * @param titleWidthPx width of the heading's column
 * @param viewportWidthPx width of the window
 * @returns the width the name may take; a desktop layout leaves a margin
 */
export const getAvailableWidthPx = (
  titleWidthPx: number,
  viewportWidthPx: number,
): number =>
  titleWidthPx * (viewportWidthPx > DESKTOP_BREAKPOINT_PX ? DESKTOP_FILL : 1);

/**
 * whether the name is too wide for its room and must shrink
 * @param availablePx width the name may take
 * @param actualPx width the name takes
 * @returns false when there is no room to measure against or the name fits
 */
export const isOverflowing = (availablePx: number, actualPx: number): boolean =>
  availablePx > 0 && actualPx > availablePx;

/**
 * the font size at which the name fills its room exactly
 * @param fontSizePx the font size the name is currently set in
 * @param availablePx width the name may take
 * @param actualPx width the name takes at the current font size
 * @returns the smaller font size, in pixels
 */
export const getFittedFontSizePx = (
  fontSizePx: number,
  availablePx: number,
  actualPx: number,
): number => (fontSizePx * availablePx) / actualPx;
