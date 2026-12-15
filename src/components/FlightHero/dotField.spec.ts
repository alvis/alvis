import { describe, expect, it, vi } from 'vitest';

import {
  DOT_CANVAS_HEIGHT_PX,
  DOT_CANVAS_WIDTH_PX,
  DOT_COUNT,
  MAX_PROJECTION,
  PLANE_STOP,
  STOP_NAMES,
  clamp,
  createDots,
  describeStop,
  getDraggedProjection,
  getNearestStop,
  getNextStop,
  getProjectionFrame,
  paintDots,
  toStop,
} from './dotField';
import { createRandom } from './random';

import type { DotSurface } from './dotField';

const SEED = 4;
const HALF_DENSITY = 0.5;
const SIGNATURE_STOP = 2;
const DRAG_WIDTH_PX = 440;

const dots = createDots(createRandom(SEED));

const createSurface = () =>
  ({
    arc: vi.fn<DotSurface['arc']>(),
    beginPath: vi.fn<DotSurface['beginPath']>(),
    clearRect: vi.fn<DotSurface['clearRect']>(),
    fill: vi.fn<DotSurface['fill']>(),
    restore: vi.fn<DotSurface['restore']>(),
    rotate: vi.fn<DotSurface['rotate']>(),
    save: vi.fn<DotSurface['save']>(),
    translate: vi.fn<DotSurface['translate']>(),
    globalAlpha: 1,
    fillStyle: '',
  }) satisfies DotSurface;

describe('fn:clamp', () => {
  it('should limit a value to the given range', () => {
    expect([clamp(-1), clamp(0.4), clamp(3), clamp(9, 2, 5)]).toEqual([
      0, 0.4, 1, 5,
    ]);
  });
});

describe('fn:toStop', () => {
  it('should round to the nearest stop', () => {
    expect(toStop(0.6)).toBe(PLANE_STOP);
  });

  it('should limit indexes below the first stop', () => {
    expect(toStop(-4)).toBe(0);
  });

  it('should limit indexes above the last stop', () => {
    expect(toStop(9)).toBe(SIGNATURE_STOP);
  });
});

describe('fn:getNextStop', () => {
  it('should move from the plane to the signature', () => {
    expect(getNextStop(PLANE_STOP * 100)).toBe(SIGNATURE_STOP);
  });

  it('should wrap from the signature back to the scatter', () => {
    expect(getNextStop(MAX_PROJECTION)).toBe(0);
  });
});

describe('fn:getNearestStop', () => {
  it('should snap to the scatter below the first midpoint', () => {
    expect(getNearestStop(40)).toBe(0);
  });

  it('should snap to the plane around the middle', () => {
    expect(getNearestStop(149)).toBe(PLANE_STOP);
  });

  it('should snap to the signature past the second midpoint', () => {
    expect(getNearestStop(151)).toBe(SIGNATURE_STOP);
  });
});

describe('fn:getDraggedProjection', () => {
  it('should move in proportion to the pointer travel', () => {
    expect(
      getDraggedProjection({
        fromProjection: 0,
        travelPx: 110,
        widthPx: DRAG_WIDTH_PX,
      }),
    ).toBe(50);
  });

  it('should never go past the signature', () => {
    expect(
      getDraggedProjection({
        fromProjection: 100,
        travelPx: 900,
        widthPx: DRAG_WIDTH_PX,
      }),
    ).toBe(MAX_PROJECTION);
  });

  it('should never go before the scatter', () => {
    expect(
      getDraggedProjection({
        fromProjection: 20,
        travelPx: -900,
        widthPx: DRAG_WIDTH_PX,
      }),
    ).toBe(0);
  });
});

describe('fn:getProjectionFrame', () => {
  it('should rest on the scatter, unfolded, at the first stop', () => {
    expect(getProjectionFrame(0)).toEqual(
      expect.objectContaining({ earlier: 1, later: 0, fold: 0 }),
    );
  });

  it('should rest on the plane, fully folded, at the middle stop', () => {
    expect(getProjectionFrame(100)).toEqual(
      expect.objectContaining({ earlier: 1, later: 0, fold: 1 }),
    );
  });

  it('should rest on the signature at the last stop', () => {
    expect(getProjectionFrame(MAX_PROJECTION)).toEqual(
      expect.objectContaining({
        earlier: expect.closeTo(0),
        later: expect.closeTo(1),
        fold: 0,
      }),
    );
  });

  it('should blend two layouts evenly halfway between stops', () => {
    const frame = getProjectionFrame(50);

    expect(frame.earlier).toBeCloseTo(frame.later);
  });
});

describe('fn:describeStop', () => {
  it('should name the current shape and the one a tap shows next', () => {
    expect(describeStop(PLANE_STOP)).toEqual(
      expect.stringContaining(STOP_NAMES[SIGNATURE_STOP]),
    );
  });

  it('should point the last stop back to the first', () => {
    expect(describeStop(SIGNATURE_STOP)).toEqual(
      expect.stringContaining(STOP_NAMES[0]),
    );
  });
});

describe('fn:createDots', () => {
  it('should build the full set of dots', () => {
    expect(dots).toHaveLength(DOT_COUNT);
  });

  it('should build the same picture for the same seed', () => {
    expect(createDots(createRandom(SEED))).toEqual(dots);
  });

  it('should build a different picture for another seed', () => {
    expect(createDots(createRandom(SEED + 1))).not.toEqual(dots);
  });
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
});
