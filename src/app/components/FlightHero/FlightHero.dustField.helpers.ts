import { clamp } from './FlightHero.dotField.helpers';

import type { Random } from './FlightHero.random.helpers';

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

/** the drawing calls the painter makes, taken from a 2D canvas context */
export type DustSurface = Pick<
  CanvasRenderingContext2D,
  'arc' | 'beginPath' | 'clearRect' | 'fill' | 'fillStyle' | 'globalAlpha'
>;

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

/** how the visible band of specks is shaped for one layout */
interface BandShape {
  /** where the band sits across the field */
  centre: number;
  /** how far from the centre the band reaches, at the top */
  reach: number;
  /** how much of the reach is lost further down */
  reachLoss: number;
  /** the position along the swept axis where the band starts to show */
  showFrom: number;
  /** how quickly the band shows after that position */
  showSlope: number;
  /** how much of the top fade the layout keeps */
  topGain: number;
  /** whether the band shows along the vertical axis, rather than the horizontal */
  isVertical: boolean;
}

export const DUST_COUNT = 1880;
export const WIND_EASING = 0.095;
export const WIND_SETTLED_DISTANCE = 0.003;

const WAVE_COUNT = 1300;
const WAVE_COLUMNS = 100;
const WAVE_ROWS = 12;
const REFERENCE_WIDTH_PX = 1170;
const DESKTOP_BREAKPOINT_PX = 700;
const PAIR = 2;
const HALF = 0.5;
const FULL_CIRCLE_RADIANS = Math.PI * PAIR;

/** the pigments, and the hues that pick them */
const PIGMENT = {
  rust: '#b44924',
  ochre: '#ab722c',
  blue: '#245989',
  green: '#2d746e',
  /** hues above this are rust */
  rustAbove: 0.83,
  /** hues below this are ochre */
  ochreBelow: 0.2,
  /** hues above this, and not rust, are blue */
  blueAbove: 0.43,
} as const;

/** how the visible band of specks is shaped on each layout */
const BANDS: Record<'desktop' | 'mobile', BandShape> = {
  desktop: {
    centre: 0.711,
    reach: 0.118,
    reachLoss: 0.097,
    showFrom: 0.47,
    showSlope: 16,
    topGain: 0.58,
    isVertical: false,
  },
  mobile: {
    centre: 0.545,
    reach: 0.16,
    reachLoss: 0.12,
    showFrom: 0.14,
    showSlope: 6,
    topGain: 0,
    isVertical: true,
  },
};

/** where the band narrows, fades at the top, and fades at the bottom */
const MASK = {
  /** where the reach starts to narrow */
  narrowFrom: 0.41,
  /** how quickly the reach narrows */
  narrowSlope: 3,
  /** how quickly the edges of the band fade */
  edgeSlope: 20,
  /** the top fade applies above this height */
  topBelow: 0.45,
  /** where the top fade starts to show */
  topFrom: 0.25,
  /** how quickly the top fade shows */
  topSlope: 8,
  /** the bottom fade applies below this height */
  bottomAbove: 0.78,
  /** the height at which the bottom has faded out */
  bottomEnd: 0.9,
  /** how quickly the bottom fades */
  bottomSlope: 9,
} as const;

/** how the field maps on to the canvas */
const FIELD = {
  /** where the field starts on a desktop canvas */
  desktopLeft: 0.42,
  /** how much of a desktop canvas the field spans */
  desktopSpan: 0.61,
  /** the smallest and largest scales a speck is drawn at */
  scaleMin: 0.7,
  scaleMax: 1.25,
  /** how far a speck's jitter moves it sideways, in pixels */
  jitterPx: 1.8,
} as const;

/** the wavy sheet of ink */
const WAVE = {
  base: 0.61,
  broadAmplitude: 0.135,
  broadFrequency: 8,
  broadWindShare: 0.5,
  broadSpread: 1.85,
  tilt: 0.142,
  fineAmplitude: 0.055,
  fineFrequency: 12,
  finePhase: 1,
  fineSpread: 2.3,
  jitter: 0.014,
} as const;

/** the looser cloud around the sheet */
const CLOUD = {
  top: 0.054,
  depth: 0.819,
  /** how far the wind moves a loose speck down the canvas */
  windDrift: 0.032,
  /** opacity of a loose speck, before its hue adds to it */
  alphaFloor: 0.29,
  alphaHue: 0.58,
  /** opacity of a speck in the sheet, before its hue adds to it */
  sheetAlphaFloor: 0.28,
  sheetAlphaHue: 0.48,
  /** the smallest and largest radius of a loose speck, in pixels */
  radiusFloor: 0.45,
  radiusRange: 2.45,
  radiusPower: 4,
  /** the smallest and largest radius of a speck in the sheet, in pixels */
  sheetRadiusFloor: 0.65,
  sheetRadiusRange: 0.75,
} as const;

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
  if (hue > PIGMENT.rustAbove) {
    return PIGMENT.rust;
  }

  if (hue < PIGMENT.ochreBelow) {
    return PIGMENT.ochre;
  }

  return hue > PIGMENT.blueAbove ? PIGMENT.blue : PIGMENT.green;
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
  const band = isMobile ? BANDS.mobile : BANDS.desktop;
  const reach =
    band.reach -
    clamp((y - MASK.narrowFrom) * MASK.narrowSlope) * band.reachLoss;
  const shown = clamp(
    ((band.isVertical ? y : x) - band.showFrom) * band.showSlope,
  );
  const sideways =
    shown * clamp((Math.abs(x - band.centre) - reach) * MASK.edgeSlope);
  const upper =
    y < MASK.topBelow
      ? clamp((y - MASK.topFrom) * MASK.topSlope) * band.topGain
      : 1;
  const lower =
    y > MASK.bottomAbove ? clamp((MASK.bottomEnd - y) * MASK.bottomSlope) : 1;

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
  const scale = clamp(
    widthPx / REFERENCE_WIDTH_PX,
    FIELD.scaleMin,
    FIELD.scaleMax,
  );

  surface.clearRect(0, 0, widthPx, heightPx);

  for (const speck of dust) {
    const { hue, isLoose, jitter, u, v } = speck;
    const offset = v - HALF;
    const x = isMobile ? u : FIELD.desktopLeft + FIELD.desktopSpan * u;
    const wave =
      WAVE.base +
      WAVE.broadAmplitude *
        Math.cos(
          u * WAVE.broadFrequency +
            wind * WAVE.broadWindShare +
            offset * WAVE.broadSpread,
        ) +
      WAVE.tilt * offset +
      WAVE.fineAmplitude *
        Math.sin(
          u * WAVE.fineFrequency -
            WAVE.finePhase +
            wind +
            offset * WAVE.fineSpread,
        ) +
      jitter * WAVE.jitter;
    const y = isLoose ? CLOUD.top + v * CLOUD.depth : wave;
    const strength = getSpeckStrength({ isMobile, x, y });

    if (strength <= 0) {
      continue;
    }

    surface.globalAlpha =
      strength *
      (isLoose
        ? CLOUD.alphaFloor + hue * CLOUD.alphaHue
        : CLOUD.sheetAlphaFloor + hue * CLOUD.sheetAlphaHue);
    surface.fillStyle = getSpeckColor(hue);
    surface.beginPath();
    surface.arc(
      x * widthPx + jitter * FIELD.jitterPx,
      (y + (isLoose ? wind * CLOUD.windDrift * jitter : 0)) * heightPx,
      speck.radiusPx * scale,
      0,
      FULL_CIRCLE_RADIANS,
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
      jitter: random() - HALF,
      isLoose,
      radiusPx: isLoose
        ? CLOUD.radiusFloor + random() ** CLOUD.radiusPower * CLOUD.radiusRange
        : CLOUD.sheetRadiusFloor + random() * CLOUD.sheetRadiusRange,
      u: isLoose ? random() : (index % WAVE_COLUMNS) / (WAVE_COLUMNS - 1),
      v: isLoose ? random() : Math.floor(index / WAVE_COLUMNS) / WAVE_ROWS,
    };
  });
