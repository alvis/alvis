import { describe, expect, it } from 'vitest';

import {
  MAX_PROJECTION,
  PLANE_STOP,
  STOP_NAMES,
  clamp,
  describeStop,
  getDraggedProjection,
  getNearestStop,
  getNextStop,
  getProjectionFrame,
  placeDot,
  toStop,
} from './FlightHero.dotField.helpers';

import type { Dot } from './FlightHero.dotField.helpers';

const SIGNATURE_STOP = 2;
const DRAG_WIDTH_PX = 440;

const dot: Dot = {
  face: 0,
  isEdge: false,
  light: 1,
  radiusPx: 1,
  scatterX: 10,
  scatterY: 20,
  planeX: 30,
  planeY: 40,
  signatureX: 50,
  signatureY: 60,
};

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

describe('fn:placeDot', () => {
  it('should sit on the scatter layout at the first stop', () => {
    const frame = getProjectionFrame(0);

    expect(placeDot(dot, frame)).toEqual({
      x: dot.scatterX * frame.scale,
      y: dot.scatterY * frame.scale,
    });
  });

  it('should sit on the plane layout at the middle stop', () => {
    const frame = getProjectionFrame(100);

    expect(placeDot(dot, frame)).toEqual({
      x: dot.planeX * frame.scale,
      y: dot.planeY * frame.scale,
    });
  });

  it('should blend the plane into the signature past the middle stop', () => {
    const frame = getProjectionFrame(MAX_PROJECTION);
    const { x, y } = placeDot(dot, frame);

    expect(x).toBeCloseTo(dot.signatureX * frame.scale);
    expect(y).toBeCloseTo(dot.signatureY * frame.scale);
  });
});
