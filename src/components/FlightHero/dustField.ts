/* eslint-disable @typescript-eslint/no-magic-numbers -- tuned artwork constants ported from the approved hero; naming each would hide the palette and motion curves */
import { clamp } from './dotField';

import type { Random } from './random';

/** one speck of pigment around the portrait */
export interface Speck {
  /** 0 to 1; picks the pigment and how opaque the speck is */
  hue: number;
  /** small random sideways offset, -0.5 to 0.5 */
  jitter: number;
  /** whether the speck drifts freely instead of following a wave */
  isLoose: boolean;
  radiusPx: number;
  /** horizontal position along the field, 0 to 1 */
  u: number;
  /** vertical position across the field, 0 to 1 */
  v: number;
}

/** minimal drawing surface the painter needs, satisfied by a 2D canvas context */
export interface DustSurface {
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
  globalAlpha: number;
  fillStyle: string | CanvasGradient | CanvasPattern;
}

/** inputs for painting the dust */
export interface PaintDustParams {
  dust: readonly Speck[];
  heightPx: number;
  /** whether the narrow-screen layout is in use */
  isMobile: boolean;
  surface: DustSurface;
  widthPx: number;
  /** sideways lean of the waves, about -1 to 1 */
  wind: number;
}

/** where a speck sits in the field */
export interface SpeckPlace {
  /** whether the narrow-screen layout is in use */
  isMobile: boolean;
  /** horizontal position, 0 to 1 */
  x: number;
  /** vertical position, 0 to 1 */
  y: number;
}

/** how far the wind eases towards its target each frame */
export interface WindStep {
  /** wind after this frame */
  wind: number;
  /** whether another frame is needed to settle */
  isSettling: boolean;
}

export const DUST_COUNT = 1880;
export const WIND_EASING = 0.095;
export const WIND_SETTLED_DISTANCE = 0.003;

const WAVE_COUNT = 1300;
const WAVE_COLUMNS = 100;
const WAVE_ROWS = 12;
const REFERENCE_WIDTH_PX = 1170;
const DESKTOP_BREAKPOINT_PX = 700;

/**
 * ease the wind towards a target
 * @param wind current wind
 * @param target wind to reach
 * @returns the next wind and whether it still needs frames to settle
 */
export const stepWind = (wind: number, target: number): WindStep => {
  const next = wind + (target - wind) * WIND_EASING;

  return {
    wind: next,
    isSettling: Math.abs(target - next) > WIND_SETTLED_DISTANCE,
  };
};

/**
 * pigment for a speck
 * @param hue speck hue, 0 to 1
 * @returns the CSS colour
 */
export const getSpeckColor = (hue: number): string => {
  if (hue > 0.83) {
    return '#b44924';
  }

  if (hue < 0.2) {
    return '#ab722c';
  }

  return hue > 0.43 ? '#245989' : '#2d746e';
};

/**
 * how visible a speck is at a place in the field
 * @param params position of the speck
 * @param params.isMobile whether the narrow-screen layout is in use
 * @param params.x horizontal position, 0 to 1
 * @param params.y vertical position, 0 to 1
 * @returns strength from 0 (hidden) to 1
 */
export const getSpeckStrength = ({ isMobile, x, y }: SpeckPlace): number => {
  const centre = isMobile ? 0.545 : 0.711;
  const reach =
    (isMobile ? 0.16 : 0.118) -
    clamp((y - 0.41) * 3) * (isMobile ? 0.12 : 0.097);
  const base = isMobile ? clamp((y - 0.14) * 6) : clamp((x - 0.47) * 16);
  const sideways = base * clamp((Math.abs(x - centre) - reach) * 20);
  const upper = y < 0.45 ? (isMobile ? 0 : clamp((y - 0.25) * 8) * 0.58) : 1;
  const lower = y > 0.78 ? clamp((0.9 - y) * 9) : 1;

  return sideways * upper * lower;
};

/**
 * draw the dust
 * @param params painting inputs
 * @param params.dust specks to draw
 * @param params.heightPx canvas height in CSS pixels
 * @param params.isMobile whether the narrow-screen layout is in use
 * @param params.surface canvas context to draw on
 * @param params.widthPx canvas width in CSS pixels
 * @param params.wind sideways lean of the waves
 */
export const paintDust = ({
  dust,
  heightPx,
  isMobile,
  surface,
  widthPx,
  wind,
}: PaintDustParams): void => {
  const scale = clamp(widthPx / REFERENCE_WIDTH_PX, 0.7, 1.25);

  surface.clearRect(0, 0, widthPx, heightPx);

  for (const speck of dust) {
    const { hue, isLoose, jitter, u, v } = speck;
    const offset = v - 0.5;
    const x = isMobile ? u : 0.42 + 0.61 * u;
    const wave =
      0.61 +
      0.135 * Math.cos(u * 8 + wind * 0.5 + offset * 1.85) +
      0.142 * offset +
      0.055 * Math.sin(u * 12 - 1 + wind + offset * 2.3) +
      jitter * 0.014;
    const y = isLoose ? 0.054 + v * 0.819 : wave;
    const strength = getSpeckStrength({ isMobile, x, y });

    if (strength <= 0) {
      continue;
    }

    surface.globalAlpha =
      strength * (isLoose ? 0.29 + hue * 0.58 : 0.28 + hue * 0.48);
    surface.fillStyle = getSpeckColor(hue);
    surface.beginPath();
    surface.arc(
      x * widthPx + jitter * 1.8,
      (y + (isLoose ? wind * 0.032 * jitter : 0)) * heightPx,
      speck.radiusPx * scale,
      0,
      Math.PI * 2,
    );
    surface.fill();
  }
};

/**
 * whether the narrow-screen layout applies
 * @param viewportWidthPx current window width in CSS pixels
 * @returns true at or below the mobile breakpoint
 */
export const isMobileViewport = (viewportWidthPx: number): boolean =>
  viewportWidthPx <= DESKTOP_BREAKPOINT_PX;

/**
 * scatter specks: a wavy sheet of ink plus a looser cloud around it
 * @param random seeded generator so the picture is reproducible
 * @returns the specks in drawing order
 */
export const createDust = (random: Random): Speck[] =>
  Array.from({ length: DUST_COUNT }, (_, index) => {
    const isLoose = index >= WAVE_COUNT;

    return {
      hue: random(),
      jitter: random() - 0.5,
      isLoose,
      radiusPx: isLoose ? 0.45 + random() ** 4 * 2.45 : 0.65 + random() * 0.75,
      u: isLoose ? random() : (index % WAVE_COLUMNS) / (WAVE_COLUMNS - 1),
      v: isLoose ? random() : Math.floor(index / WAVE_COLUMNS) / WAVE_ROWS,
    };
  });

/* eslint-enable @typescript-eslint/no-magic-numbers */
