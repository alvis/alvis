import { describe, expect, it, vi } from 'vitest';

import {
  DOT_CANVAS_HEIGHT_PX,
  DOT_CANVAS_WIDTH_PX,
  DOT_COUNT,
  MAX_PROJECTION,
} from './FlightHero.dotField.helpers';
import { paintDots } from './FlightHero.dotPaint.helpers';
import { createDots } from './FlightHero.dotPlane.helpers';
import { createRandom } from './FlightHero.random.helpers';

import type { Dot, DotSurface } from './FlightHero.dotField.helpers';

const SEED = 4;
const HALF_DENSITY = 0.5;
const EDGE_COLOR = '#172e4c';
const FIRST_FACE_COLOR = '#bd6a34';

const dots = createDots(createRandom(SEED));

const createSurface = () =>
  ({
    arc: vi.fn<DotSurface['arc']>(),
    beginPath: vi.fn<DotSurface['beginPath']>(),
    clearRect: vi.fn<DotSurface['clearRect']>(),
    fill: vi.fn<() => void>(),
    restore: vi.fn<DotSurface['restore']>(),
    rotate: vi.fn<DotSurface['rotate']>(),
    save: vi.fn<DotSurface['save']>(),
    translate: vi.fn<DotSurface['translate']>(),
    globalAlpha: 1,
    fillStyle: '',
  }) satisfies DotSurface;

const createDot = (overrides: Partial<Dot>): Dot => ({
  face: 0,
  isEdge: false,
  light: 1,
  radiusPx: 1,
  scatterX: 0,
  scatterY: 0,
  planeX: 0,
  planeY: 0,
  signatureX: 0,
  signatureY: 0,
  ...overrides,
});

describe('fn:paintDots', () => {
  it('should draw only the requested share of the dots', () => {
    const surface = createSurface();

    paintDots({ density: HALF_DENSITY, dots, projection: 100, surface });

    expect(surface.arc).toHaveBeenCalledTimes(DOT_COUNT * HALF_DENSITY);
  });

  it('should clear the whole canvas before drawing', () => {
    const surface = createSurface();

    paintDots({ density: HALF_DENSITY, dots, projection: 0, surface });

    expect(surface.clearRect.mock.calls).toEqual([
      [0, 0, DOT_CANVAS_WIDTH_PX, DOT_CANVAS_HEIGHT_PX],
    ]);
  });

  it('should leave the canvas state as it found it', () => {
    const surface = createSurface();

    paintDots({ density: HALF_DENSITY, dots, projection: 150, surface });

    expect(surface.restore).toHaveBeenCalledTimes(
      surface.save.mock.calls.length,
    );
  });

  it('should draw nothing at zero density', () => {
    const surface = createSurface();

    paintDots({ density: 0, dots, projection: 100, surface });

    expect(surface.arc).not.toHaveBeenCalled();
  });

  it('should enlarge the dots once the signature takes over', () => {
    const radiusOf = (projection: number): number | undefined => {
      const surface = createSurface();

      paintDots({ density: 1, dots, projection, surface });

      return surface.arc.mock.calls.map(([, , radius]) => radius).at(0);
    };

    expect(radiusOf(MAX_PROJECTION)).toBeGreaterThan(radiusOf(100) ?? 0);
  });

  it('should colour a face dot after its paper face', () => {
    const surface = createSurface();

    paintDots({
      density: 1,
      dots: [createDot({ face: 0 })],
      projection: 100,
      surface,
    });

    expect(surface.fillStyle).toBe(FIRST_FACE_COLOR);
  });

  it('should colour a fold dot with the edge ink', () => {
    const surface = createSurface();

    paintDots({
      density: 1,
      dots: [createDot({ isEdge: true })],
      projection: 100,
      surface,
    });

    expect(surface.fillStyle).toBe(EDGE_COLOR);
  });

  it('should fall back to the edge ink for a face with no colour', () => {
    const surface = createSurface();

    paintDots({
      density: 1,
      dots: [createDot({ face: 99 })],
      projection: 100,
      surface,
    });

    expect(surface.fillStyle).toBe(EDGE_COLOR);
  });

  it('should never draw a dot more than fully opaque', () => {
    const surface = createSurface();

    paintDots({
      density: 1,
      dots: [createDot({ light: 9 })],
      projection: 100,
      surface,
    });

    expect(surface.globalAlpha).toBe(1);
  });

  it('should draw every dot at full density', () => {
    const surface = createSurface();

    paintDots({ density: 1, dots, projection: MAX_PROJECTION, surface });

    expect(surface.arc).toHaveBeenCalledTimes(DOT_COUNT);
  });
});
