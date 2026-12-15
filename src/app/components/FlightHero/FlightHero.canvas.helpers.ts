/** the part of a canvas element that hands out a 2D drawing surface */
export interface DrawableCanvas {
  getContext: (contextId: '2d') => CanvasRenderingContext2D | null;
}

/** the part of a canvas element whose pixel grid follows its displayed size */
export interface FittableCanvas extends DrawableCanvas {
  /** displayed height in CSS pixels */
  clientHeight: number;
  /** displayed width in CSS pixels */
  clientWidth: number;
  /** height of the pixel grid */
  height: number;
  /** width of the pixel grid */
  width: number;
}

/** a canvas together with the surface to draw on it */
export interface CanvasTarget<Canvas extends DrawableCanvas> {
  canvas: Canvas;
  surface: CanvasRenderingContext2D;
}

/** the part of a drawing surface that maps CSS pixels onto the pixel grid */
export type FittableSurface = Pick<CanvasRenderingContext2D, 'setTransform'>;

const MAX_PIXEL_RATIO = 2;

/**
 * pair a canvas with its 2D surface
 * @param canvas the canvas element, or null before it has mounted
 * @returns the canvas and its surface, or null when either is unavailable
 */
export const getCanvasTarget = <Canvas extends DrawableCanvas>(
  canvas: Canvas | null,
): CanvasTarget<Canvas> | null => {
  if (!canvas) {
    return null;
  }

  const surface = canvas.getContext('2d');

  return surface ? { canvas, surface } : null;
};

/**
 * how many canvas pixels to draw for each CSS pixel
 * @param devicePixelRatio the screen's ratio, which some environments report as 0
 * @returns the ratio, at least 1 and at most two canvas pixels per CSS pixel
 */
export const getPixelRatio = (devicePixelRatio: number): number =>
  Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1);

/**
 * size a canvas's pixel grid to its displayed size, so drawing stays sharp
 * @param canvas the canvas to size
 * @param surface the surface that draws on it
 * @param pixelRatio canvas pixels for each CSS pixel
 */
export const fitCanvas = (
  canvas: FittableCanvas,
  surface: FittableSurface,
  pixelRatio: number,
): void => {
  canvas.width = Math.round(canvas.clientWidth * pixelRatio);
  canvas.height = Math.round(canvas.clientHeight * pixelRatio);
  surface.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
};
