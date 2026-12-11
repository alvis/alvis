import { describe, expect, it } from 'vitest';

import { measureReadingPosition } from './ReadingLedger.helpers';

// prose top, two section tops, prose bottom: four stops, three stretches
const BOUNDARIES = [100, 400, 700, 1000];

describe('fn:measureReadingPosition', () => {
  it('should hold at the opening stop before the reading line reaches the prose', () => {
    expect(measureReadingPosition(BOUNDARIES, 50)).toEqual({
      stopIndex: 0,
      progress: 0,
    });
  });

  it('should advance progress linearly within a stretch', () => {
    expect(measureReadingPosition(BOUNDARIES, 250)).toEqual({
      stopIndex: 0,
      progress: 0.5 / 3,
    });
  });

  it('should move to a section stop once the reading line passes its boundary', () => {
    expect(measureReadingPosition(BOUNDARIES, 550)).toEqual({
      stopIndex: 1,
      progress: 1.5 / 3,
    });
  });

  it('should settle on the closing stop with full progress past the prose end', () => {
    expect(measureReadingPosition(BOUNDARIES, 1200)).toEqual({
      stopIndex: 3,
      progress: 1,
    });
  });

  it('should not divide by zero when two boundaries coincide', () => {
    expect(measureReadingPosition([100, 100, 400], 100)).toEqual({
      stopIndex: 1,
      progress: 0.5,
    });
  });
});
